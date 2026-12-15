import type { ReactNode } from "react";
import { Info, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "../../lib/utils";
import { InlineNotice, StatusPill } from "../site/ui";

export function PortalPageHeader({
  eyebrow,
  title,
  description,
  actions,
  aside,
}: {
  eyebrow: string;
  title: ReactNode;
  description: ReactNode;
  actions?: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-col gap-4 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4 sm:p-5 lg:flex-row lg:items-end lg:justify-between">
      <div className="max-w-2xl">
        <p className="site-eyebrow">{eyebrow}</p>
        <h1 className="mt-1.5 text-balance font-site text-[22px] font-semibold tracking-[-0.02em] text-white sm:text-[28px]">
          {title}
        </h1>
        <div className="mt-1.5 text-[11.5px] leading-relaxed text-slate-400">{description}</div>
        {actions && <div className="mt-3.5 flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
      {aside && <div className="shrink-0">{aside}</div>}
    </div>
  );
}

export function RecordNotice({
  message,
  tone,
  onDismiss,
}: {
  message: string;
  tone: "success" | "error";
  onDismiss: () => void;
}) {
  return (
    <InlineNotice
      tone={tone === "success" ? "teal" : "warning"}
      className="mb-4"
      icon={<ShieldCheck className="h-4 w-4" />}
    >
      <span className="flex items-start justify-between gap-3">
        <span>{message}</span>
        <button type="button" onClick={onDismiss} className="underline underline-offset-2">
          Dismiss
        </button>
      </span>
    </InlineNotice>
  );
}

export function StatCard({
  icon,
  label,
  value,
  delta,
  tone = "blue",
}: {
  icon: ReactNode;
  label: string;
  value: string;
  delta?: string;
  tone?: "blue" | "teal" | "saffron" | "neutral";
}) {
  const tones = {
    blue: "border-sci-400/20 bg-sci-500/10 text-sci-300",
    teal: "border-teal-400/20 bg-teal-400/10 text-teal-300",
    saffron: "border-saffron-400/20 bg-saffron-400/10 text-saffron-300",
    neutral: "border-white/10 bg-white/[0.04] text-slate-300",
  };
  return (
    <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4">
      <div className="flex items-start justify-between gap-2">
        <span className={cn("grid h-8 w-8 place-items-center rounded-lg border", tones[tone])}>{icon}</span>
        {delta && <span className="text-right text-[8.5px] text-slate-500">{delta}</span>}
      </div>
      <p className="mt-3 font-site text-[22px] font-semibold leading-none text-white">{value}</p>
      <p className="mt-1.5 font-mono text-[8.5px] uppercase tracking-[0.13em] text-slate-500">{label}</p>
    </div>
  );
}

export function Panel({
  id,
  title,
  description,
  action,
  children,
  className,
}: {
  id?: string;
  title: ReactNode;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section id={id} className={cn("rounded-2xl border border-white/[0.08] bg-white/[0.025]", className)}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] px-4 py-3">
        <div>
          <h2 className="text-[12.5px] font-semibold text-white">{title}</h2>
          {description && <p className="mt-0.5 text-[10px] text-slate-500">{description}</p>}
        </div>
        {action}
      </div>
      <div className="p-4">{children}</div>
    </section>
  );
}

export function ProgressBar({ value, label }: { value: number; label?: string }) {
  const safe = Math.min(100, Math.max(0, value));
  return (
    <div>
      {label && (
        <div className="mb-1 flex items-center justify-between text-[9.5px] text-slate-500">
          <span>{label}</span>
          <span className="font-mono text-slate-400">{safe}%</span>
        </div>
      )}
      <div className="metric-track">
        <div className="metric-fill" style={{ width: `${safe}%` }} />
      </div>
    </div>
  );
}

export function SessionHint({ signedIn, role }: { signedIn: boolean; role: string }) {
  return (
    <div className="flex items-center gap-2 text-[10px] text-slate-500">
      <Info className="h-3.5 w-3.5 shrink-0 text-sci-300" />
      {signedIn ? (
        <span>
          Viewing as <StatusPill tone="teal">{role}</StatusPill>
        </span>
      ) : (
        <span>
          Not signed in —{" "}
          <Link to="/login" className="text-sci-300 underline underline-offset-2 hover:text-white">
            sign in
          </Link>{" "}
          to open your workspace.
        </span>
      )}
    </div>
  );
}
