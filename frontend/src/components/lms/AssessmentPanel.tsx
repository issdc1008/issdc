import {
  Award,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  RotateCcw,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import type { LmsAssessmentResult, LmsCourseDetail, LmsCourseState } from "../../data/lms";
import { lmsApi } from "../../lib/lmsApi";
import { cn } from "../../lib/utils";
import { InlineNotice, StatusPill } from "../site/ui";

export function AssessmentPanel({
  course,
  state,
  signedIn,
  onResult,
  onSignIn,
}: {
  course: LmsCourseDetail;
  state: LmsCourseState | null;
  signedIn: boolean;
  onResult: (result: LmsAssessmentResult) => void;
  onSignIn: () => void;
}) {
  const [answers, setAnswers] = useState<number[]>([]);
  const [result, setResult] = useState<LmsAssessmentResult | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);

  if (course.assessment.length === 0) {
    return (
      <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-4 text-[11px] text-slate-500">
        No assessment is attached to this course yet.
      </div>
    );
  }

  const choose = (index: number, option: number) => {
    setAnswers((current) => {
      const next = [...current];
      next[index] = option;
      return next;
    });
  };

  const submit = async () => {
    if (!signedIn) {
      onSignIn();
      return;
    }
    if (answers.filter((value) => value >= 0).length < course.assessment.length) {
      setError("Answer every question before submitting the assessment.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const next = await lmsApi.submitAssessment(course.slug, answers);
      setResult(next);
      onResult(next);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "The assessment could not be submitted.");
    } finally {
      setSubmitting(false);
    }
  };

  const reset = () => {
    setResult(null);
    setAnswers([]);
    setError("");
  };

  if (!open) {
    return (
      <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-saffron-400/25 bg-saffron-400/10 text-saffron-300">
              <ClipboardCheck className="h-5 w-5" />
            </span>
            <div>
              <p className="font-site text-[15px] font-semibold text-white">End-of-course assessment</p>
              <p className="mt-0.5 text-[10.5px] leading-relaxed text-slate-500">
                {course.assessment.length} questions · pass mark {course.passScore}% · unlimited attempts
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {state?.bestScore != null && (
              <StatusPill tone={state.passedAssessment ? "success" : "warning"}>
                Best {state.bestScore}%
              </StatusPill>
            )}
            {state?.certificate ? (
              <Link to={`/portal/learning/certificates/${state.certificate.id}`} className="btn-teal py-2 text-[11px]">
                <Award className="h-3.5 w-3.5" /> View certificate
              </Link>
            ) : (
              <button type="button" className="btn-teal py-2 text-[11px]" onClick={() => setOpen(true)}>
                Start assessment <ChevronRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
        {!state?.allLessonsComplete && !state?.certificate && (
          <p className="mt-3 flex items-start gap-2 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2 text-[10px] leading-relaxed text-slate-500">
            <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sci-300" />
            You can attempt the assessment at any time. A certificate is issued after every lesson is complete and
            the pass mark is reached.
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-white/[0.1] bg-white/[0.03] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="site-eyebrow">Assessment</p>
          <h3 className="mt-1 font-site text-[18px] font-semibold text-white">{course.title}</h3>
          <p className="mt-0.5 text-[10px] text-slate-500">
            {course.assessment.length} questions · pass mark {course.passScore}%
          </p>
        </div>
        <button type="button" className="text-[10px] text-slate-500 hover:text-white" onClick={() => setOpen(false)}>
          Close
        </button>
      </div>

      {error && (
        <InlineNotice tone="warning" className="mt-3">
          {error}
        </InlineNotice>
      )}

      {result ? (
        <div className="mt-4">
          <div
            className={cn(
              "flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4",
              result.passed
                ? "border-emerald-400/25 bg-emerald-400/[0.08]"
                : "border-amber-400/25 bg-amber-400/[0.08]",
            )}
          >
            <div className="flex items-center gap-3">
              <span
                className={cn(
                  "grid h-11 w-11 place-items-center rounded-xl border",
                  result.passed
                    ? "border-emerald-400/30 bg-emerald-400/15 text-emerald-200"
                    : "border-amber-400/30 bg-amber-400/15 text-amber-200",
                )}
              >
                {result.passed ? <Award className="h-5 w-5" /> : <RotateCcw className="h-5 w-5" />}
              </span>
              <div>
                <p className="font-site text-[18px] font-semibold text-white">
                  {result.score}% · {result.passed ? "Passed" : "Keep practising"}
                </p>
                <p className="text-[10px] text-slate-400">
                  {result.correctCount} of {result.total} correct · pass mark {result.passScore}%
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {result.certificate ? (
                <Link
                  to={`/portal/learning/certificates/${result.certificate.id}`}
                  className="btn-teal py-2 text-[11px]"
                >
                  <Award className="h-3.5 w-3.5" /> Certificate
                </Link>
              ) : result.passed && !result.allLessonsComplete ? (
                <StatusPill tone="warning">Complete every lesson to unlock the certificate</StatusPill>
              ) : null}
              <button type="button" className="btn-ghost py-2 text-[11px]" onClick={reset}>
                <RotateCcw className="h-3.5 w-3.5" /> Try again
              </button>
            </div>
          </div>

          <div className="mt-3 space-y-2">
            {result.results.map((item, index) => (
              <div key={item.question} className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
                <div className="flex items-start gap-2">
                  {item.correct ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
                  ) : (
                    <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
                  )}
                  <div className="min-w-0">
                    <p className="text-[11.5px] font-semibold text-slate-200">
                      {index + 1}. {item.question}
                    </p>
                    <p className="mt-1 text-[10px] text-slate-500">
                      Correct answer:{" "}
                      <span className="text-emerald-200">{item.options[item.correctIndex]}</span>
                      {!item.correct && item.selected >= 0 && (
                        <>
                          {" "}
                          · Your answer: <span className="text-rose-200">{item.options[item.selected]}</span>
                        </>
                      )}
                    </p>
                    {item.explanation && (
                      <p className="mt-1 text-[10px] leading-relaxed text-slate-400">{item.explanation}</p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          {course.assessment.map((item, index) => (
            <fieldset key={item.question} className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3.5">
              <legend className="px-1 text-[11.5px] font-semibold text-slate-200">
                {index + 1}. {item.question}
              </legend>
              <div className="mt-2 grid gap-1.5">
                {item.options.map((option, optionIndex) => (
                  <label
                    key={option}
                    className={cn(
                      "flex cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2 text-[10.5px] transition-colors",
                      answers[index] === optionIndex
                        ? "border-teal-400/30 bg-teal-400/10 text-white"
                        : "border-white/[0.07] bg-white/[0.02] text-slate-400 hover:border-white/15 hover:text-slate-200",
                    )}
                  >
                    <input
                      type="radio"
                      name={`question-${index}`}
                      className="accent-teal-400"
                      checked={answers[index] === optionIndex}
                      onChange={() => choose(index, optionIndex)}
                    />
                    {option}
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[10px] text-slate-500">
              A certificate is issued when all lessons are complete and you score at least {course.passScore}%.
            </p>
            <button
              type="button"
              className="btn-teal py-2 text-[11px]"
              onClick={submit}
              disabled={submitting}
            >
              {submitting ? "Checking answers…" : signedIn ? "Submit assessment" : "Sign in to submit"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
