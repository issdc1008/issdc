import {
  ArrowLeft,
  Award,
  CalendarDays,
  CheckCircle2,
  Download,
  GraduationCap,
  ShieldCheck,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { EmptyState } from "../../components/site/ui";
import { useApiResource } from "../../lib/hooks";
import { lmsApi } from "../../lib/lmsApi";
import { formatDate } from "../../lib/site";

export function PortalCertificatePage() {
  const { id = "" } = useParams();
  const { data: certificate, loading, error, reload } = useApiResource(
    () => lmsApi.certificate(id),
    [id],
  );

  if (loading) {
    return <div className="h-[520px] animate-pulse rounded-2xl border border-white/[0.08] bg-white/[0.03]" />;
  }

  if (error || !certificate) {
    return (
      <EmptyState
        icon={<Award className="h-5 w-5" />}
        title="Certificate could not be loaded"
        description={error || "This certificate does not exist or belongs to another account."}
        action={
          <div className="flex flex-wrap justify-center gap-2">
            <button type="button" className="btn-ghost py-2 text-[12px]" onClick={reload}>
              Try again
            </button>
            <Link to="/portal/learning" className="btn-teal py-2 text-[12px]">
              My learning
            </Link>
          </div>
        }
      />
    );
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link to="/portal/learning" className="btn-ghost py-2 text-[11px]">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to my learning
        </Link>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn-teal py-2 text-[11px]" onClick={() => window.print()}>
            <Download className="h-3.5 w-3.5" /> Print / save as PDF
          </button>
        </div>
      </div>

      <article className="mx-auto max-w-4xl overflow-hidden rounded-3xl border border-saffron-400/25 bg-gradient-to-br from-[#091523] via-[#07111e] to-[#030a13] p-2 shadow-[0_30px_90px_-30px_rgba(0,0,0,0.8)] print:border-saffron-500/40 print:bg-white">
        <div className="relative overflow-hidden rounded-[20px] border border-white/10 p-6 sm:p-10 print:border-[#b58a3a]">
          <div className="pointer-events-none absolute inset-0 opacity-60 print:hidden">
            <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-saffron-400/10 blur-3xl" />
            <div className="absolute -bottom-28 -left-20 h-72 w-72 rounded-full bg-teal-400/10 blur-3xl" />
            <div className="absolute inset-0 site-grid opacity-30" />
          </div>

          <div className="relative text-center">
            <div className="flex items-center justify-center gap-3">
              <img
                src="/issdc/images/logos/Indian-Emblem-1X.png"
                alt=""
                className="h-14 w-auto print:h-12"
              />
              <div className="text-left">
                <p className="font-site text-[13px] font-semibold text-white print:text-navy-900">
                  Indian Space Science Data Center
                </p>
                <p className="text-[9px] uppercase tracking-[0.16em] text-slate-500 print:text-slate-600">
                  ISRO · Department of Space
                </p>
              </div>
            </div>

            <div className="mx-auto mt-8 flex items-center justify-center gap-2 text-saffron-300 print:text-saffron-700">
              <span className="h-px w-12 bg-saffron-400/40" />
              <Award className="h-5 w-5" />
              <span className="h-px w-12 bg-saffron-400/40" />
            </div>
            <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.3em] text-saffron-200/80 print:text-saffron-700">
              Certificate of completion
            </p>
            <p className="mt-4 text-[11.5px] text-slate-400 print:text-slate-600">This certifies that</p>
            <h1 className="mt-2 font-site text-[30px] font-semibold tracking-[-0.02em] text-white sm:text-[38px] print:text-navy-900">
              {certificate.learnerName}
            </h1>
            <p className="mx-auto mt-3 max-w-xl text-[11.5px] leading-relaxed text-slate-400 print:text-slate-600">
              has successfully completed all lessons and the end-of-course assessment for
            </p>
            <h2 className="mx-auto mt-2 max-w-2xl text-balance font-site text-[22px] font-semibold leading-snug text-teal-100 sm:text-[26px] print:text-navy-800">
              {certificate.courseTitle}
            </h2>
            <p className="mt-2 text-[10.5px] text-slate-500 print:text-slate-600">
              {certificate.courseLevel} · {certificate.courseDuration} · {certificate.instructor}
            </p>

            <div className="mx-auto mt-8 grid max-w-2xl gap-3 sm:grid-cols-3 print:grid-cols-3">
              {[
                { icon: CalendarDays, label: "Issued", value: formatDate(certificate.issuedAt) },
                { icon: CheckCircle2, label: "Status", value: "Completed" },
                { icon: ShieldCheck, label: "Certificate ID", value: certificate.code },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    className="rounded-xl border border-white/[0.08] bg-white/[0.025] px-3 py-2.5 print:border-slate-300 print:bg-white"
                  >
                    <p className="flex items-center justify-center gap-1 font-mono text-[8px] uppercase tracking-[0.12em] text-slate-500 print:text-slate-600">
                      <Icon className="h-3 w-3" /> {item.label}
                    </p>
                    <p className="mt-1 text-[10.5px] font-semibold text-slate-200 print:text-navy-900">
                      {item.value}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="mx-auto mt-10 flex max-w-xl items-end justify-between gap-6 text-left">
              <div>
                <p className="font-site text-[12px] italic text-slate-300 print:text-navy-900">
                  ISSDC Learning Team
                </p>
                <div className="mt-1 h-px w-36 bg-white/20 print:bg-slate-400" />
                <p className="mt-1 font-mono text-[8px] uppercase tracking-[0.12em] text-slate-500 print:text-slate-600">
                  Learning portal
                </p>
              </div>
              <div className="text-right">
                <p className="font-mono text-[8px] uppercase tracking-[0.12em] text-slate-500 print:text-slate-600">
                  Verify with
                </p>
                <p className="mt-1 font-mono text-[9.5px] text-slate-300 print:text-navy-900">
                  {certificate.code}
                </p>
              </div>
            </div>

            <p className="mx-auto mt-8 max-w-xl text-[8px] leading-relaxed text-slate-600 print:text-slate-500">
              This certificate records completion of a GYAAN learning course on the ISSDC portal. It is not an
              academic degree or professional certification.
            </p>
          </div>
        </div>
      </article>

      <div className="mx-auto mt-4 flex max-w-4xl flex-wrap items-center justify-between gap-2 text-[10px] text-slate-500 print:hidden">
        <Link to={`/gyaan/${certificate.courseSlug}`} className="flex items-center gap-1.5 text-sci-300 hover:text-white">
          <GraduationCap className="h-3.5 w-3.5" /> Review the course
        </Link>
        <span>Certificate ID: {certificate.certificateId}</span>
      </div>
    </div>
  );
}
