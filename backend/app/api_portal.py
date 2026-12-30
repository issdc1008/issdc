"""Real, database-backed portal APIs.

Every record in this router is persisted in the configured database.  There
are database-backed and server-authoritative.
"""

from __future__ import annotations

from datetime import datetime, timedelta, timezone
from typing import Literal, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, Request
from pydantic import BaseModel, Field
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from . import auth
from .db import (
    Application,
    ApplicationStage,
    AuditLog,
    AuthorSubmission,
    ContentItem,
    DataRequest,
    LearningProgress,
    Notification,
    Publication,
    ResearchProject,
    User,
    get_db,
    utcnow,
)
from .deps import admin_user, require_csrf, require_roles, require_user

router = APIRouter(prefix="/api/portal", tags=["portal"])

APPLICATION_STATUSES = {
    "Submitted",
    "Under review",
    "Action required",
    "Shortlisted",
    "Approved",
    "Rejected",
    "Completed",
}
SUBMISSION_STATUSES = {"Draft", "In review", "Revision requested", "Accepted", "Published", "Rejected"}
SUBMISSION_TYPES = {"Research paper", "Conference paper", "Technical note"}
SUBMISSION_EDITABLE_STATUSES = {"Draft", "Revision requested"}
CONTENT_STATUSES = {"Draft", "In review", "Published", "Archived"}
NOTIFICATION_KINDS = {"application", "data", "publication", "event", "system"}


def _iso(value: Optional[datetime]) -> str:
    return value.isoformat() if value else ""


def _date(value: Optional[datetime]) -> str:
    return value.date().isoformat() if value else ""


def _next_id(db: Session, model, column, prefix: str, width: int = 4) -> str:
    year = datetime.now(timezone.utc).year
    full_prefix = f"{prefix}-{year}-"
    last = db.scalar(
        select(column)
        .where(column.like(full_prefix + "%"))
        .order_by(column.desc())
        .limit(1)
    )
    number = 1
    if last:
        try:
            number = int(str(last).rsplit("-", 1)[-1]) + 1
        except ValueError:
            number = 1
    return f"{full_prefix}{number:0{width}d}"


def _notify(
    db: Session,
    user_id: str,
    title: str,
    body: str,
    kind: str = "system",
    href: str = "/portal",
) -> None:
    db.add(
        Notification(
            user_id=user_id,
            title=title,
            body=body,
            kind=kind if kind in NOTIFICATION_KINDS else "system",
            href=href,
        )
    )


def _notify_admins(db: Session, title: str, body: str, href: str = "/portal/submissions") -> None:
    admins = db.scalars(
        select(User).where(User.role == "admin", User.is_active.is_(True))
    ).all()
    for admin in admins:
        _notify(db, admin.id, title, body, "publication", href)


def _audit(db: Session, actor_id: Optional[str], action: str, entity: str, entity_id: str, detail: str = "") -> None:
    db.add(
        AuditLog(
            actor_id=actor_id,
            action=action,
            entity=entity,
            entity_id=entity_id,
            detail=detail,
        )
    )


def _application_out(application: Application) -> dict:
    return {
        "id": application.id,
        "programme": application.programme,
        "role": application.role.title(),
        "submitted": _date(application.submitted_at),
        "status": application.status,
        "stageIndex": application.stage_index,
        "stages": [
            {
                "label": stage.label,
                "detail": stage.detail,
                "date": stage.date_label,
                "state": stage.state,
            }
            for stage in application.stages
        ],
        "details": application.details or {},
    }


def _notification_out(notification: Notification) -> dict:
    return {
        "id": notification.id,
        "title": notification.title,
        "body": notification.body,
        "date": _iso(notification.created_at),
        "kind": notification.kind,
        "unread": notification.read_at is None,
        "href": notification.href,
    }


def _submission_out(
    submission: AuthorSubmission, author: Optional[User] = None
) -> dict:
    data = {
        "id": submission.id,
        "title": submission.title,
        "type": submission.submission_type,
        "mission": submission.mission,
        "abstract": submission.abstract,
        "submitted": _date(submission.submitted_at),
        "status": submission.status,
        "reviewers": submission.reviewers,
        "lastUpdate": _date(submission.last_update),
    }
    if author is not None:
        data["author"] = author.name
        data["authorEmail"] = author.email
        data["authorAffiliation"] = author.affiliation or ""
    return data


def _project_out(project: ResearchProject) -> dict:
    return {
        "id": project.id,
        "title": project.title,
        "mission": project.mission,
        "role": project.project_role,
        "status": project.status,
        "collaborators": project.collaborators,
        "progress": project.progress,
        "description": project.description,
        "updated": _date(project.updated_at),
    }


def _data_request_out(request: DataRequest) -> dict:
    return {
        "id": request.id,
        "dataset": request.dataset,
        "mission": request.mission,
        "purpose": request.purpose,
        "requested": _date(request.requested_at),
        "status": request.status,
    }


def _content_out(item: ContentItem) -> dict:
    return {
        "id": item.id,
        "title": item.title,
        "type": item.content_type,
        "status": item.status,
        "owner": item.owner,
        "mission": item.mission,
        "summary": item.summary,
        "body": item.body,
        "updated": _date(item.updated_at),
    }


def _stage_template(role: str) -> list[tuple[str, str]]:
    if role == "author":
        return [
            ("Profile created", "Author profile and affiliation submitted."),
            ("Metadata check", "The editorial team checks identifiers, abstract and manuscript metadata."),
            ("Editorial screening", "The submission is checked for scope and completeness."),
            ("Peer review", "Reviewers are assigned after editorial screening."),
        ]
    if role == "scientist":
        return [
            ("Request submitted", "Collaboration request and research plan received."),
            ("Scientific review", "The proposed science case is reviewed."),
            ("Data access approval", "Access to the requested archive products is assessed."),
            ("Onboarding", "Workspace activation and data handover."),
        ]
    return [
        ("Application submitted", "Your application and supporting documents were received."),
        ("Eligibility review", "Academic details and statement of purpose are reviewed."),
        ("Mentor matching", "Shortlisted candidates are matched with a research theme and mentor."),
        ("Offer and onboarding", "Final offers and joining instructions are issued."),
    ]


# --------------------------------------------------------------------- summary


@router.get("/summary")
def summary(request: Request, db: Session = Depends(get_db)) -> dict:
    user = require_user(request)
    unread = db.scalar(
        select(func.count(Notification.id)).where(
            Notification.user_id == user["id"], Notification.read_at.is_(None)
        )
    ) or 0
    recent = db.scalars(
        select(Notification)
        .where(Notification.user_id == user["id"])
        .order_by(Notification.created_at.desc())
        .limit(3)
    ).all()

    data: dict = {"role": user["role"], "unread": unread, "recentNotifications": [_notification_out(n) for n in recent]}

    if user["role"] == "student":
        application = db.scalar(
            select(Application)
            .where(Application.user_id == user["id"])
            .order_by(Application.submitted_at.desc())
            .limit(1)
        )
        progress = db.scalars(
            select(LearningProgress).where(LearningProgress.user_id == user["id"])
        ).all()
        data["application"] = _application_out(application) if application else None
        data["learning"] = [
            {"pathId": row.path_id, "progress": row.progress} for row in progress
        ]
    elif user["role"] == "author":
        submissions = db.scalars(
            select(AuthorSubmission).where(AuthorSubmission.user_id == user["id"])
        ).all()
        data["submissionCounts"] = {
            status: sum(1 for row in submissions if row.status == status)
            for status in SUBMISSION_STATUSES
        }
    elif user["role"] == "scientist":
        projects = db.scalars(
            select(ResearchProject).where(ResearchProject.user_id == user["id"])
        ).all()
        requests = db.scalars(
            select(DataRequest).where(DataRequest.user_id == user["id"])
        ).all()
        data["projectCounts"] = {
            status: sum(1 for row in projects if row.status == status)
            for status in {"Active", "Awaiting data", "In review", "Completed"}
        }
        data["dataRequestCount"] = len(requests)
    elif user["role"] == "admin":
        data["admin"] = {
            "users": db.scalar(select(func.count(User.id))) or 0,
            "applications": db.scalar(select(func.count(Application.id))) or 0,
            "submissions": db.scalar(select(func.count(AuthorSubmission.id))) or 0,
            "content": db.scalar(select(func.count(ContentItem.id))) or 0,
        }
    return data


# ---------------------------------------------------------------- applications


class ApplicationCreate(BaseModel):
    programme: str = Field(..., min_length=3, max_length=200)
    details: dict = Field(default_factory=dict)


class ApplicationUpdate(BaseModel):
    status: Optional[str] = Field(default=None, max_length=40)
    stageIndex: Optional[int] = Field(default=None, ge=0, le=10)
    note: Optional[str] = Field(default=None, max_length=1000)


@router.get("/applications")
def list_applications(
    request: Request,
    application_id: Optional[str] = Query(default=None, alias="id"),
    db: Session = Depends(get_db),
) -> list[dict]:
    user = require_user(request)
    query = select(Application).order_by(Application.submitted_at.desc())
    if user["role"] != "admin":
        query = query.where(Application.user_id == user["id"])
    if application_id:
        query = query.where(Application.id == application_id.strip().upper())
    rows = db.scalars(query).all()
    return [_application_out(row) for row in rows]


@router.post("/applications", status_code=201)
def create_application(
    payload: ApplicationCreate, request: Request, db: Session = Depends(get_db)
) -> dict:
    user = require_roles(request, "student", "author", "scientist")
    require_csrf(request)
    application = Application(
        id=_next_id(db, Application, Application.id, "ISSDC"),
        user_id=user["id"],
        programme=payload.programme.strip(),
        role=user["role"],
        status="Submitted",
        stage_index=0,
        submitted_at=utcnow(),
        details=payload.details,
    )
    for position, (label, detail) in enumerate(_stage_template(user["role"])):
        application.stages.append(
            ApplicationStage(
                position=position,
                label=label,
                detail=detail,
                date_label="Submitted" if position == 0 else "Pending",
                state="current" if position == 0 else "upcoming",
            )
        )
    db.add(application)
    _notify(
        db,
        user["id"],
        "Application received",
        f"Your application {application.id} for {application.programme} has been received.",
        "application",
        "/portal/applications",
    )
    _audit(db, user["id"], "create", "application", application.id, application.programme)
    db.commit()
    db.refresh(application)
    return _application_out(application)


@router.patch("/applications/{application_id}")
def update_application(
    application_id: str,
    payload: ApplicationUpdate,
    request: Request,
    db: Session = Depends(get_db),
) -> dict:
    admin = admin_user(request)
    require_csrf(request)
    application = db.get(Application, application_id.strip().upper())
    if not application:
        raise HTTPException(status_code=404, detail="Application not found.")
    if payload.status is not None:
        if payload.status not in APPLICATION_STATUSES:
            raise HTTPException(status_code=400, detail="Unknown application status.")
        application.status = payload.status
    if payload.stageIndex is not None:
        application.stage_index = min(payload.stageIndex, max(0, len(application.stages) - 1))
        for position, stage in enumerate(application.stages):
            if position < application.stage_index:
                stage.state = "complete"
            elif position == application.stage_index:
                stage.state = "current"
            else:
                stage.state = "upcoming"
            if position <= application.stage_index and stage.date_label in {"", "Pending", "Submitted"}:
                stage.date_label = "Completed" if position < application.stage_index else "In progress"
    if payload.note:
        application.details = {**(application.details or {}), "adminNote": payload.note}
    _notify(
        db,
        application.user_id,
        f"Application {application.id} updated",
        f"Status: {application.status}. Stage: {application.stages[application.stage_index].label if application.stages else 'Updated'}.",
        "application",
        "/portal/applications",
    )
    _audit(db, admin["id"], "update", "application", application.id, application.status)
    db.commit()
    db.refresh(application)
    return _application_out(application)


# --------------------------------------------------------------- notifications


@router.get("/notifications")
def list_notifications(request: Request, db: Session = Depends(get_db)) -> list[dict]:
    user = require_user(request)
    rows = db.scalars(
        select(Notification)
        .where(Notification.user_id == user["id"])
        .order_by(Notification.created_at.desc())
        .limit(100)
    ).all()
    return [_notification_out(row) for row in rows]


@router.patch("/notifications/{notification_id}/read")
def read_notification(notification_id: str, request: Request, db: Session = Depends(get_db)) -> dict:
    user = require_user(request)
    require_csrf(request)
    row = db.get(Notification, notification_id)
    if not row or row.user_id != user["id"]:
        raise HTTPException(status_code=404, detail="Notification not found.")
    row.read_at = row.read_at or utcnow()
    db.commit()
    return _notification_out(row)


@router.post("/notifications/read-all")
def read_all_notifications(request: Request, db: Session = Depends(get_db)) -> dict:
    user = require_user(request)
    require_csrf(request)
    rows = db.scalars(
        select(Notification).where(
            Notification.user_id == user["id"], Notification.read_at.is_(None)
        )
    ).all()
    now = utcnow()
    for row in rows:
        row.read_at = now
    db.commit()
    return {"updated": len(rows)}


# ------------------------------------------------------------------ submissions


def _sync_published_submission(db: Session, row: AuthorSubmission, author: Optional[User]) -> None:
    """Keep the public publication record aligned with a Published submission."""
    pub_id = f"pub-{row.id.lower()}"
    public_row = db.get(Publication, pub_id)
    if row.status != "Published":
        if public_row is not None:
            db.delete(public_row)
        return
    pub_type = row.submission_type if row.submission_type in SUBMISSION_TYPES else "Research paper"
    if public_row is None:
        public_row = Publication(
            id=pub_id,
            title=row.title,
            authors=author.name if author else "",
            venue="VIGYAAN · ISSDC",
            year=datetime.now(timezone.utc).year,
            mission=row.mission,
            summary=row.abstract,
            doi="",
            url="",
            pub_type=pub_type,
            is_official=False,
        )
        db.add(public_row)
        return
    public_row.title = row.title
    if author is not None:
        public_row.authors = author.name
    public_row.mission = row.mission
    public_row.summary = row.abstract
    public_row.pub_type = pub_type


class SubmissionCreate(BaseModel):
    title: str = Field(..., min_length=10, max_length=400)
    type: str = Field(default="Research paper", max_length=80)
    mission: str = Field(default="", max_length=120)
    abstract: str = Field(default="", max_length=5000)


class SubmissionUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=10, max_length=400)
    abstract: Optional[str] = Field(default=None, max_length=5000)
    type: Optional[str] = Field(default=None, max_length=80)
    mission: Optional[str] = Field(default=None, max_length=120)
    status: Optional[str] = Field(default=None, max_length=40)
    reviewers: Optional[int] = Field(default=None, ge=0, le=10)


@router.get("/submissions")
def list_submissions(request: Request, db: Session = Depends(get_db)) -> list[dict]:
    user = require_roles(request, "author", "admin")
    query = select(AuthorSubmission).order_by(AuthorSubmission.last_update.desc())
    if user["role"] != "admin":
        query = query.where(AuthorSubmission.user_id == user["id"])
    rows = db.scalars(query).all()
    if user["role"] != "admin":
        return [_submission_out(row) for row in rows]
    author_ids = {row.user_id for row in rows}
    authors = (
        {
            author.id: author
            for author in db.scalars(select(User).where(User.id.in_(author_ids))).all()
        }
        if author_ids
        else {}
    )
    return [_submission_out(row, authors.get(row.user_id)) for row in rows]


@router.post("/submissions", status_code=201)
def create_submission(
    payload: SubmissionCreate, request: Request, db: Session = Depends(get_db)
) -> dict:
    user = require_roles(request, "author")
    require_csrf(request)
    submission_type = payload.type.strip()
    if submission_type not in SUBMISSION_TYPES:
        raise HTTPException(
            status_code=400,
            detail="Choose Research paper, Conference paper or Technical note.",
        )
    title = payload.title.strip()
    if len(title) < 10:
        raise HTTPException(
            status_code=400,
            detail="Use a manuscript title of at least 10 characters.",
        )
    row = AuthorSubmission(
        id=_next_id(db, AuthorSubmission, AuthorSubmission.id, "VIG"),
        user_id=user["id"],
        title=title,
        submission_type=submission_type,
        mission=payload.mission.strip(),
        abstract=payload.abstract.strip(),
        status="Draft",
        reviewers=0,
        submitted_at=utcnow(),
        last_update=utcnow(),
    )
    db.add(row)
    _notify(
        db,
        user["id"],
        "Draft created",
        f"{row.title} was saved as a draft submission.",
        "publication",
        "/portal/author",
    )
    _audit(db, user["id"], "create", "submission", row.id, row.title)
    db.commit()
    db.refresh(row)
    return _submission_out(row)


@router.patch("/submissions/{submission_id}")
def update_submission(
    submission_id: str,
    payload: SubmissionUpdate,
    request: Request,
    db: Session = Depends(get_db),
) -> dict:
    user = require_roles(request, "author", "admin")
    require_csrf(request)
    row = db.get(AuthorSubmission, submission_id.strip().upper())
    if not row:
        raise HTTPException(status_code=404, detail="Submission not found.")
    is_admin = user["role"] == "admin"
    if not is_admin and row.user_id != user["id"]:
        raise HTTPException(status_code=403, detail="You cannot edit this submission.")
    previous_status = row.status

    content_changed = any(
        value is not None
        for value in (payload.title, payload.abstract, payload.type, payload.mission)
    )
    if content_changed and not is_admin and row.status not in SUBMISSION_EDITABLE_STATUSES:
        raise HTTPException(
            status_code=409,
            detail=(
                "This manuscript is locked while it is in editorial review. "
                "You can edit it again if a revision is requested."
            ),
        )

    if payload.title is not None:
        title = payload.title.strip()
        if len(title) < 10:
            raise HTTPException(
                status_code=400,
                detail="Use a manuscript title of at least 10 characters.",
            )
        row.title = title
    if payload.abstract is not None:
        row.abstract = payload.abstract.strip()
    if payload.type is not None:
        submission_type = payload.type.strip()
        if submission_type not in SUBMISSION_TYPES:
            raise HTTPException(
                status_code=400,
                detail="Choose Research paper, Conference paper or Technical note.",
            )
        row.submission_type = submission_type
    if payload.mission is not None:
        row.mission = payload.mission.strip()

    if payload.status is not None:
        if is_admin:
            if payload.status not in SUBMISSION_STATUSES:
                raise HTTPException(status_code=400, detail="Unknown submission status.")
            row.status = payload.status
            if payload.status != previous_status:
                _notify(
                    db,
                    row.user_id,
                    f"Submission {row.id} updated",
                    f"{row.title} is now marked {row.status}.",
                    "publication",
                    "/vigyaan" if payload.status == "Published" else "/portal/author",
                )
        else:
            if payload.status != "In review" or row.status not in SUBMISSION_EDITABLE_STATUSES:
                raise HTTPException(
                    status_code=403,
                    detail="Only editors can change review status.",
                )
            if not row.mission.strip():
                raise HTTPException(
                    status_code=400,
                    detail="Select the mission this manuscript relates to before submitting.",
                )
            if len(row.abstract.strip()) < 40:
                raise HTTPException(
                    status_code=400,
                    detail="Add an abstract of at least 40 characters before submitting for review.",
                )
            row.status = "In review"
            _notify_admins(
                db,
                f"New VIGYAAN submission {row.id}",
                f"{user['name']} submitted “{row.title}” for editorial review.",
            )

    if payload.reviewers is not None:
        if not is_admin:
            raise HTTPException(status_code=403, detail="Only editors can assign reviewers.")
        row.reviewers = payload.reviewers

    if is_admin and (previous_status == "Published" or row.status == "Published"):
        _sync_published_submission(db, row, db.get(User, row.user_id))

    row.last_update = utcnow()
    action = "submit" if payload.status is not None and not is_admin else "update"
    _audit(db, user["id"], action, "submission", row.id, row.title if action == "submit" else row.status)
    db.commit()
    db.refresh(row)
    return _submission_out(row)


# --------------------------------------------------------------------- projects


class ProjectCreate(BaseModel):
    title: str = Field(..., min_length=4, max_length=400)
    mission: str = Field(default="", max_length=120)
    description: str = Field(default="", max_length=4000)


class ProjectUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=4, max_length=400)
    status: Optional[str] = Field(default=None, max_length=40)
    progress: Optional[int] = Field(default=None, ge=0, le=100)
    collaborators: Optional[int] = Field(default=None, ge=0, le=1000)
    description: Optional[str] = Field(default=None, max_length=4000)


@router.get("/projects")
def list_projects(request: Request, db: Session = Depends(get_db)) -> list[dict]:
    user = require_roles(request, "scientist", "admin")
    query = select(ResearchProject).order_by(ResearchProject.updated_at.desc())
    if user["role"] != "admin":
        query = query.where(ResearchProject.user_id == user["id"])
    return [_project_out(row) for row in db.scalars(query).all()]


@router.post("/projects", status_code=201)
def create_project(
    payload: ProjectCreate, request: Request, db: Session = Depends(get_db)
) -> dict:
    user = require_roles(request, "scientist")
    require_csrf(request)
    row = ResearchProject(
        id=_next_id(db, ResearchProject, ResearchProject.id, "PRJ"),
        user_id=user["id"],
        title=payload.title.strip(),
        mission=payload.mission.strip(),
        description=payload.description.strip(),
        project_role="Principal investigator",
        status="Active",
        collaborators=1,
        progress=0,
    )
    db.add(row)
    _audit(db, user["id"], "create", "project", row.id, row.title)
    db.commit()
    db.refresh(row)
    return _project_out(row)


@router.patch("/projects/{project_id}")
def update_project(
    project_id: str,
    payload: ProjectUpdate,
    request: Request,
    db: Session = Depends(get_db),
) -> dict:
    user = require_roles(request, "scientist", "admin")
    require_csrf(request)
    row = db.get(ResearchProject, project_id.strip().upper())
    if not row:
        raise HTTPException(status_code=404, detail="Project not found.")
    if user["role"] != "admin" and row.user_id != user["id"]:
        raise HTTPException(status_code=403, detail="You cannot edit this project.")
    for field in ("title", "description"):
        value = getattr(payload, field)
        if value is not None:
            setattr(row, field, value.strip())
    if payload.status is not None:
        row.status = payload.status
    if payload.progress is not None:
        row.progress = payload.progress
    if payload.collaborators is not None:
        row.collaborators = payload.collaborators
    _audit(db, user["id"], "update", "project", row.id, row.status)
    db.commit()
    db.refresh(row)
    return _project_out(row)


# ----------------------------------------------------------------- data requests


class DataRequestCreate(BaseModel):
    dataset: str = Field(..., min_length=3, max_length=300)
    mission: str = Field(default="", max_length=120)
    purpose: str = Field(default="", max_length=3000)


class DataRequestUpdate(BaseModel):
    status: Optional[str] = Field(default=None, max_length=40)
    purpose: Optional[str] = Field(default=None, max_length=3000)


@router.get("/data-requests")
def list_data_requests(request: Request, db: Session = Depends(get_db)) -> list[dict]:
    user = require_roles(request, "scientist", "admin")
    query = select(DataRequest).order_by(DataRequest.requested_at.desc())
    if user["role"] != "admin":
        query = query.where(DataRequest.user_id == user["id"])
    return [_data_request_out(row) for row in db.scalars(query).all()]


@router.post("/data-requests", status_code=201)
def create_data_request(
    payload: DataRequestCreate, request: Request, db: Session = Depends(get_db)
) -> dict:
    user = require_roles(request, "scientist")
    require_csrf(request)
    row = DataRequest(
        id=_next_id(db, DataRequest, DataRequest.id, "DR"),
        user_id=user["id"],
        dataset=payload.dataset.strip(),
        mission=payload.mission.strip(),
        purpose=payload.purpose.strip(),
        status="Submitted",
        requested_at=utcnow(),
    )
    db.add(row)
    _notify(
        db,
        user["id"],
        "Data request submitted",
        f"{row.dataset} has been submitted for review.",
        "data",
        "/portal/scientist",
    )
    _audit(db, user["id"], "create", "data_request", row.id, row.dataset)
    db.commit()
    db.refresh(row)
    return _data_request_out(row)


@router.patch("/data-requests/{request_id}")
def update_data_request(
    request_id: str,
    payload: DataRequestUpdate,
    request: Request,
    db: Session = Depends(get_db),
) -> dict:
    user = require_roles(request, "scientist", "admin")
    require_csrf(request)
    row = db.get(DataRequest, request_id.strip().upper())
    if not row:
        raise HTTPException(status_code=404, detail="Data request not found.")
    if user["role"] != "admin" and row.user_id != user["id"]:
        raise HTTPException(status_code=403, detail="You cannot edit this request.")
    if payload.status is not None:
        if user["role"] != "admin":
            raise HTTPException(status_code=403, detail="Only administrators can change request status.")
        row.status = payload.status
        _notify(
            db,
            row.user_id,
            f"Data request {row.id} updated",
            f"{row.dataset} is now marked {row.status}.",
            "data",
            "/portal/scientist",
        )
    if payload.purpose is not None:
        row.purpose = payload.purpose.strip()
    _audit(db, user["id"], "update", "data_request", row.id, row.status)
    db.commit()
    db.refresh(row)
    return _data_request_out(row)


# ---------------------------------------------------------------------- content


class ContentCreate(BaseModel):
    title: str = Field(..., min_length=4, max_length=300)
    type: str = Field(default="Mission page", max_length=80)
    status: Literal["Draft", "In review", "Published", "Archived"] = "Draft"
    mission: str = Field(default="", max_length=120)
    summary: str = Field(default="", max_length=2000)
    body: str = Field(default="", max_length=20000)


class ContentUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=4, max_length=300)
    type: Optional[str] = Field(default=None, max_length=80)
    status: Optional[Literal["Draft", "In review", "Published", "Archived"]] = None
    mission: Optional[str] = Field(default=None, max_length=120)
    summary: Optional[str] = Field(default=None, max_length=2000)
    body: Optional[str] = Field(default=None, max_length=20000)


@router.get("/content")
def list_content(request: Request, db: Session = Depends(get_db)) -> list[dict]:
    admin_user(request)
    rows = db.scalars(select(ContentItem).order_by(ContentItem.updated_at.desc())).all()
    return [_content_out(row) for row in rows]


@router.post("/content", status_code=201)
def create_content(
    payload: ContentCreate, request: Request, db: Session = Depends(get_db)
) -> dict:
    admin = admin_user(request)
    require_csrf(request)
    row = ContentItem(
        id=_next_id(db, ContentItem, ContentItem.id, "CNT", width=3),
        title=payload.title.strip(),
        content_type=payload.type,
        status=payload.status,
        owner=admin["name"],
        mission=payload.mission.strip(),
        summary=payload.summary.strip(),
        body=payload.body.strip(),
        created_by=admin["id"],
    )
    db.add(row)
    _audit(db, admin["id"], "create", "content", row.id, row.title)
    db.commit()
    db.refresh(row)
    return _content_out(row)


@router.patch("/content/{content_id}")
def update_content(
    content_id: str,
    payload: ContentUpdate,
    request: Request,
    db: Session = Depends(get_db),
) -> dict:
    admin = admin_user(request)
    require_csrf(request)
    row = db.get(ContentItem, content_id.strip().upper())
    if not row:
        raise HTTPException(status_code=404, detail="Content item not found.")
    for field in ("title", "type", "status", "mission", "summary", "body"):
        value = getattr(payload, field)
        if value is not None:
            if field == "type":
                row.content_type = value
            else:
                setattr(row, field, value.strip() if isinstance(value, str) else value)
    row.owner = admin["name"]
    _audit(db, admin["id"], "update", "content", row.id, row.status)
    db.commit()
    db.refresh(row)
    return _content_out(row)


@router.delete("/content/{content_id}")
def delete_content(content_id: str, request: Request, db: Session = Depends(get_db)) -> dict:
    admin = admin_user(request)
    require_csrf(request)
    row = db.get(ContentItem, content_id.strip().upper())
    if not row:
        raise HTTPException(status_code=404, detail="Content item not found.")
    db.delete(row)
    _audit(db, admin["id"], "delete", "content", content_id, row.title)
    db.commit()
    return {"deleted": True}


# ------------------------------------------------------------------------ users


class UserUpdate(BaseModel):
    role: Optional[Literal["student", "author", "scientist", "admin"]] = None
    is_active: Optional[bool] = None


@router.get("/users")
def list_portal_users(request: Request, db: Session = Depends(get_db)) -> list[dict]:
    admin_user(request)
    rows = db.scalars(select(User).order_by(User.created_at.desc())).all()
    return [
        {
            "id": row.id,
            "email": row.email,
            "name": row.name,
            "role": row.role,
            "affiliation": row.affiliation,
            "isActive": row.is_active,
            "createdAt": _date(row.created_at),
        }
        for row in rows
    ]


@router.patch("/users/{user_id}")
def update_portal_user(
    user_id: str, payload: UserUpdate, request: Request, db: Session = Depends(get_db)
) -> dict:
    admin = admin_user(request)
    require_csrf(request)
    row = db.get(User, user_id)
    if not row:
        raise HTTPException(status_code=404, detail="User not found.")
    if row.id == admin["id"] and payload.is_active is False:
        raise HTTPException(status_code=400, detail="You cannot deactivate your own account.")
    if payload.role is not None:
        row.role = payload.role
    if payload.is_active is not None:
        row.is_active = payload.is_active
        if not payload.is_active:
            auth.delete_user_sessions(row.id)
    _audit(db, admin["id"], "update", "user", row.id, f"role={row.role} active={row.is_active}")
    db.commit()
    return {
        "id": row.id,
        "email": row.email,
        "name": row.name,
        "role": row.role,
        "affiliation": row.affiliation,
        "isActive": row.is_active,
        "createdAt": _date(row.created_at),
    }


# --------------------------------------------------------------------- activity


@router.get("/activity")
def list_activity(request: Request, db: Session = Depends(get_db)) -> list[dict]:
    admin_user(request)
    rows = db.scalars(select(AuditLog).order_by(AuditLog.created_at.desc()).limit(50)).all()
    actors = {row.id: row.name for row in db.scalars(select(User)).all()}
    return [
        {
            "id": row.id,
            "actor": actors.get(row.actor_id or "", "System"),
            "action": f"{row.action} {row.entity}",
            "detail": row.detail,
            "time": _iso(row.created_at),
        }
        for row in rows
    ]


@router.get("/metrics")
def portal_metrics(request: Request, db: Session = Depends(get_db)) -> dict:
    admin_user(request)
    now = utcnow()
    start = now - timedelta(days=7)
    logs = db.scalars(select(AuditLog).where(AuditLog.created_at >= start)).all()
    days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
    weekly = []
    for offset in range(6, -1, -1):
        day = (now - timedelta(days=offset)).date()
        weekly.append(
            {
                "day": days[day.weekday()],
                "value": sum(1 for row in logs if row.created_at.date() == day),
            }
        )
    return {
        "users": db.scalar(select(func.count(User.id))) or 0,
        "applications": db.scalar(select(func.count(Application.id))) or 0,
        "submissions": db.scalar(select(func.count(AuthorSubmission.id))) or 0,
        "content": db.scalar(select(func.count(ContentItem.id))) or 0,
        "openReviews": db.scalar(
            select(func.count(ContentItem.id)).where(ContentItem.status == "In review")
        )
        or 0,
        "submissionReviews": db.scalar(
            select(func.count(AuthorSubmission.id)).where(
                AuthorSubmission.status.in_(["In review", "Revision requested"])
            )
        )
        or 0,
        "weekly": weekly,
    }


# -------------------------------------------------------------------- learning


class LearningUpdate(BaseModel):
    progress: int = Field(..., ge=0, le=100)


@router.get("/learning")
def list_learning(request: Request, db: Session = Depends(get_db)) -> list[dict]:
    user = require_roles(request, "student")
    rows = db.scalars(
        select(LearningProgress).where(LearningProgress.user_id == user["id"])
    ).all()
    return [{"pathId": row.path_id, "progress": row.progress} for row in rows]


@router.put("/learning/{path_id}")
def update_learning(
    path_id: str, payload: LearningUpdate, request: Request, db: Session = Depends(get_db)
) -> dict:
    user = require_roles(request, "student")
    require_csrf(request)
    row = db.scalar(
        select(LearningProgress).where(
            LearningProgress.user_id == user["id"], LearningProgress.path_id == path_id
        )
    )
    if row:
        row.progress = payload.progress
    else:
        row = LearningProgress(
            user_id=user["id"], path_id=path_id, progress=payload.progress
        )
        db.add(row)
    db.commit()
    return {"pathId": path_id, "progress": payload.progress}
