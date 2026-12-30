"""Create or update an administrator account from the command line.

Usage:
    python -m app.create_admin --email admin@example.org --name "Administrator"
    python -m app.create_admin --email admin@example.org --password 'strong-password'
"""

from __future__ import annotations

import argparse
import getpass
import secrets

from sqlalchemy import select

from . import auth
from .db import SessionLocal, User, init_db


def main() -> None:
    parser = argparse.ArgumentParser(description="Create an ISSDC portal administrator")
    parser.add_argument("--email", required=True)
    parser.add_argument("--name", default="Portal Administrator")
    parser.add_argument("--password", default="")
    parser.add_argument("--affiliation", default="")
    args = parser.parse_args()

    password = args.password or getpass.getpass("Admin password (min 12 characters): ")
    if len(password) < 12:
        raise SystemExit("Password must be at least 12 characters.")
    email = args.email.strip().lower()
    if "@" not in email:
        raise SystemExit("Enter a valid email address.")

    init_db()
    with SessionLocal() as db:
        user = db.scalar(select(User).where(User.email == email))
        if user:
            user.password_hash = auth.hash_password(password)
            user.role = "admin"
            user.name = args.name.strip() or user.name
            user.affiliation = args.affiliation.strip() or user.affiliation
            user.is_active = True
            print(f"[admin] updated {email}")
        else:
            db.add(
                User(
                    id=secrets.token_hex(12),
                    email=email,
                    password_hash=auth.hash_password(password),
                    name=args.name.strip() or "Portal Administrator",
                    role="admin",
                    affiliation=args.affiliation.strip() or None,
                )
            )
            print(f"[admin] created {email}")
        db.commit()


if __name__ == "__main__":
    main()
