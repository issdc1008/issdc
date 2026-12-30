import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown, ChevronRight, Home } from "lucide-react";
import { useId, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { translateNode, useLanguage } from "../../lib/i18n";
import { cn } from "../../lib/utils";

export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export interface Crumb {
  label: string;
  to?: string;
}

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  const { t } = useLanguage();
  return (
    <nav aria-label={t("Breadcrumb")} className="mb-5 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-400">
      <Link to="/" className="flex items-center gap-1 transition-colors hover:text-sci-300">
        <Home className="h-3 w-3" />
        <span className="sr-only">{t("Home")}</span>
      </Link>
      {items.map((item) => (
        <span key={item.label} className="flex items-center gap-1.5">
          <ChevronRight className="h-3 w-3 text-slate-600" />
          {item.to ? (
            <Link to={item.to} className="transition-colors hover:text-sci-300">
              {t(item.label)}
            </Link>
          ) : (
            <span className="text-slate-300">{t(item.label)}</span>
          )}
        </span>
      ))}
    </nav>
  );
}

export function PageHero({
  eyebrow,
  title,
  description,
  crumbs,
  actions,
  aside,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  description: ReactNode;
  crumbs: Crumb[];
  actions?: ReactNode;
  aside?: ReactNode;
  children?: ReactNode;
}) {
  const { t } = useLanguage();
  return (
    <section className="relative overflow-hidden border-b border-white/[0.07]">
      <div className="pointer-events-none absolute inset-0 site-grid opacity-70" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -right-28 -top-24 h-80 w-80 rounded-full bg-sci-500/15 blur-3xl"
        aria-hidden="true"
      />
      <div className="site-container relative py-10 sm:py-14 lg:py-16">
        <Breadcrumbs items={crumbs} />
        <div className={cn("grid gap-8", aside ? "lg:grid-cols-[1.25fr_0.75fr] lg:items-end" : "")}>
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className="site-eyebrow">{t(eyebrow)}</p>
            <h1 className="mt-3 text-balance font-site text-[32px] font-semibold leading-[1.08] tracking-[-0.025em] text-white sm:text-[42px] lg:text-[48px]">
              {translateNode(title, t)}
            </h1>
            <div className="mt-4 max-w-2xl text-[14px] leading-relaxed text-slate-300/80 sm:text-[15px]">
              {translateNode(description, t)}
            </div>
            {actions && <div className="mt-6 flex flex-wrap items-center gap-2.5">{actions}</div>}
          </motion.div>
          {aside && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            >
              {aside}
            </motion.div>
          )}
        </div>
        {children}
      </div>
    </section>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  align = "left",
  light = false,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  align?: "left" | "center";
  light?: boolean;
}) {
  const { t } = useLanguage();
  return (
    <div
      className={cn(
        "flex flex-wrap items-end justify-between gap-4",
        align === "center" && "flex-col items-center text-center",
      )}
    >
      <div className={cn("max-w-2xl", align === "center" && "mx-auto")}>
        {eyebrow && <p className={cn("site-eyebrow", light && "text-sci-600")}>{t(eyebrow)}</p>}
        <h2
          className={cn(
            "mt-2 text-balance font-site text-[24px] font-semibold tracking-[-0.02em] sm:text-[30px]",
            light ? "text-navy-900" : "text-white",
          )}
        >
          {translateNode(title, t)}
        </h2>
        {description && (
          <div
            className={cn(
              "mt-2.5 text-[13.5px] leading-relaxed",
              light ? "text-navy-800/70" : "text-slate-300/75",
            )}
          >
            {translateNode(description, t)}
          </div>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export type Tone = "info" | "success" | "warning" | "neutral" | "danger" | "teal";

const TONE_CLASSES: Record<Tone, string> = {
  info: "border-sci-400/25 bg-sci-400/10 text-sci-200",
  success: "border-emerald-400/25 bg-emerald-400/10 text-emerald-200",
  warning: "border-amber-400/25 bg-amber-400/10 text-amber-200",
  neutral: "border-white/10 bg-white/[0.04] text-slate-300",
  danger: "border-rose-400/25 bg-rose-400/10 text-rose-200",
  teal: "border-teal-400/25 bg-teal-400/10 text-teal-200",
};

export function StatusPill({
  children,
  tone = "neutral",
  dot = false,
  className,
}: {
  children: ReactNode;
  tone?: Tone;
  dot?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em]",
        TONE_CLASSES[tone],
        className,
      )}
    >
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}

const STATUS_TONE: Record<string, Tone> = {
  Published: "success",
  Accepted: "success",
  Approved: "success",
  Active: "teal",
  "Under review": "info",
  "In review": "info",
  "In progress": "info",
  Submitted: "info",
  Processing: "info",
  Draft: "neutral",
  "Action required": "warning",
  "Revision requested": "warning",
  "Awaiting data": "warning",
  Shortlisted: "teal",
  Rejected: "danger",
  Archived: "neutral",
  Completed: "success",
};

export function statusTone(status: string): Tone {
  return STATUS_TONE[status] ?? "neutral";
}

export function IconTile({
  children,
  tone = "blue",
  size = "md",
  className,
}: {
  children: ReactNode;
  tone?: "blue" | "teal" | "saffron" | "neutral";
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const tones = {
    blue: "border-sci-400/25 bg-sci-400/10 text-sci-300",
    teal: "border-teal-400/25 bg-teal-400/10 text-teal-300",
    saffron: "border-saffron-400/25 bg-saffron-400/10 text-saffron-300",
    neutral: "border-white/10 bg-white/[0.04] text-slate-300",
  };
  const sizes = {
    sm: "h-8 w-8 rounded-lg [&>svg]:h-4 [&>svg]:w-4",
    md: "h-10 w-10 rounded-xl [&>svg]:h-[18px] [&>svg]:w-[18px]",
    lg: "h-12 w-12 rounded-2xl [&>svg]:h-5 [&>svg]:w-5",
  };
  return (
    <span className={cn("grid shrink-0 place-items-center border", tones[tone], sizes[size], className)}>
      {children}
    </span>
  );
}

export function InlineNotice({
  children,
  tone = "info",
  icon,
  className,
}: {
  children: ReactNode;
  tone?: Tone;
  icon?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-[11.5px] leading-relaxed",
        TONE_CLASSES[tone],
        className,
      )}
    >
      {icon && <span className="mt-0.5 shrink-0">{icon}</span>}
      <div className="min-w-0">{children}</div>
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  const { t } = useLanguage();
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-12 text-center">
      {icon && <IconTile tone="neutral" size="lg">{icon}</IconTile>}
      <p className="mt-3 font-site text-[15px] font-semibold text-white">{t(title)}</p>
      {description && <p className="mt-1 max-w-md text-[12.5px] leading-relaxed text-slate-400">{t(description)}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Accordion({
  items,
  defaultOpen = 0,
  light = false,
}: {
  items: { question: string; answer: string }[];
  defaultOpen?: number | null;
  light?: boolean;
}) {
  const { t } = useLanguage();
  const [open, setOpen] = useState<number | null>(defaultOpen);
  return (
    <div className={cn("divide-y", light ? "divide-navy-900/10" : "divide-white/[0.08]")}>
      {items.map((item, index) => {
        const isOpen = open === index;
        const id = `accordion-${index}`;
        return (
          <div key={item.question}>
            <button
              type="button"
              className={cn(
                "flex w-full items-center justify-between gap-4 py-3.5 text-left text-[13px] font-semibold transition-colors",
                light ? "text-navy-900 hover:text-sci-600" : "text-slate-200 hover:text-white",
              )}
              aria-expanded={isOpen}
              aria-controls={id}
              onClick={() => setOpen(isOpen ? null : index)}
            >
              <span>{t(item.question)}</span>
              <ChevronDown
                className={cn(
                  "h-4 w-4 shrink-0 transition-transform",
                  isOpen && "rotate-180",
                  light ? "text-navy-800/50" : "text-slate-500",
                )}
              />
            </button>
            <div className="accordion-panel" data-open={isOpen} id={id} role="region">
              <div className="accordion-inner">
                <p
                  className={cn(
                    "pb-4 pr-8 text-[12.5px] leading-relaxed",
                    light ? "text-navy-800/75" : "text-slate-400",
                  )}
                >
                  {translateNode(item.answer, t)}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function SegmentedTabs<T extends string>({
  options,
  value,
  onChange,
  light = false,
  className,
}: {
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
  light?: boolean;
  className?: string;
}) {
  const { t } = useLanguage();
  const id = useId();
  return (
    <div
      className={cn(
        "inline-flex flex-wrap items-center gap-1 rounded-xl border p-1",
        light ? "border-navy-900/10 bg-navy-900/[0.03]" : "border-white/10 bg-white/[0.03]",
        className,
      )}
      role="tablist"
      aria-label={t("Filter")}
    >
      {options.map((option) => (
        <button
          key={option}
          type="button"
          role="tab"
          id={`${id}-${option}`}
          aria-selected={value === option}
          onClick={() => onChange(option)}
          className={cn(
            "rounded-lg px-3 py-1.5 text-[11.5px] font-semibold transition-colors",
            value === option
              ? light
                ? "bg-navy-900 text-white shadow-sm"
                : "bg-sci-500 text-white shadow-sm"
              : light
                ? "text-navy-800/60 hover:bg-navy-900/[0.05] hover:text-navy-900"
                : "text-slate-400 hover:bg-white/[0.05] hover:text-white",
          )}
        >
          {t(option)}
        </button>
      ))}
    </div>
  );
}

export function AnimatedNumber({ value, suffix = "" }: { value: string; suffix?: string }) {
  return (
    <span>
      {value}
      {suffix}
    </span>
  );
}

export function FadePresence({ show, children }: { show: boolean; children: ReactNode }) {
  return (
    <AnimatePresence initial={false}>
      {show && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.25 }}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
