import { Satellite } from "lucide-react";
import { cn } from "../lib/utils";

export function OrbitMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className={cn("h-9 w-9", className)}
    >
      <defs>
        <linearGradient id="orbit-core" x1="16" y1="14" x2="34" y2="36" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFB86B" />
          <stop offset="1" stopColor="#F4761F" />
        </linearGradient>
        <linearGradient id="orbit-bg" x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
          <stop stopColor="#12243C" />
          <stop offset="1" stopColor="#060C18" />
        </linearGradient>
      </defs>
      <circle cx="24" cy="24" r="23" fill="url(#orbit-bg)" stroke="rgba(148,163,184,0.25)" />
      <ellipse
        cx="24"
        cy="24"
        rx="16.5"
        ry="6.5"
        transform="rotate(-30 24 24)"
        stroke="#4FD1C5"
        strokeWidth="1.6"
        strokeOpacity="0.85"
      />
      <circle cx="24" cy="24" r="5.5" fill="url(#orbit-core)" />
      <circle cx="37.6" cy="14.6" r="2.1" fill="#7EF0E2" />
      <circle cx="10.6" cy="33.2" r="1.4" fill="#FFA14A" />
    </svg>
  );
}

export function IsroLogo({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "grid shrink-0 place-items-center overflow-hidden rounded-full bg-white ring-1 ring-white/20",
        className,
      )}
      aria-hidden="true"
    >
      <img
        src="/issdc/images/logos/isro-logo-1X.png"
        alt=""
        className="h-full w-full object-contain p-[7%]"
        draggable={false}
      />
    </span>
  );
}

export function AssistantAvatar({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "grid h-8 w-8 shrink-0 place-items-center rounded-full border border-white/15 bg-space-800 shadow-sm",
        className,
      )}
      aria-hidden="true"
    >
      <Satellite className="h-[15px] w-[15px] text-aurora-300" strokeWidth={2} />
    </span>
  );
}

export function HeroOrbit() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[420px]">
      <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_50%_45%,rgba(79,209,197,0.16),transparent_60%)] blur-2xl" />
      <div className="absolute inset-[8%] rounded-full border border-white/[0.06]" />
      <div className="absolute inset-[17%] rounded-full border border-white/[0.09]" />
      <div className="absolute inset-[27%] rounded-full border border-dashed border-aurora-400/25" />

      {/* The planet */}
      <div className="absolute left-1/2 top-1/2 h-[46%] w-[46%] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-full border border-white/10 bg-[radial-gradient(circle_at_32%_28%,#245786,#0a1a2e_55%,#040a14_100%)] shadow-[inset_-18px_-24px_60px_rgba(0,0,0,0.65),0_0_80px_rgba(59,130,246,0.12)]">
        <div className="absolute inset-0 opacity-40 [background-image:radial-gradient(ellipse_at_30%_25%,rgba(126,240,226,0.35),transparent_45%),radial-gradient(ellipse_at_70%_65%,rgba(255,138,61,0.18),transparent_45%)]" />
        <div className="absolute -left-6 top-1/3 h-3 w-[120%] -rotate-12 rounded-full bg-gradient-to-r from-transparent via-cyan-200/20 to-transparent blur-sm" />
        <div className="absolute -left-6 top-1/2 h-2 w-[120%] -rotate-12 rounded-full bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      </div>

      {/* Orbiting satellite */}
      <div className="absolute inset-[13%] animate-orbit">
        <div className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2">
          <span className="grid h-11 w-11 place-items-center rounded-2xl border border-aurora-300/30 bg-space-800/90 text-aurora-300 shadow-[0_0_30px_rgba(79,209,197,0.25)] backdrop-blur">
            <Satellite className="h-5 w-5" strokeWidth={1.7} />
          </span>
        </div>
      </div>

      {/* Floating telemetry chips */}
      <div className="absolute right-0 top-[14%] rounded-xl border border-white/10 bg-space-900/80 px-3 py-2 backdrop-blur-md">
        <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-slate-500">Archive</p>
        <p className="mt-0.5 font-display text-xs font-medium text-slate-200">AstroSat · UVIT</p>
      </div>
      <div className="absolute bottom-[16%] left-0 rounded-xl border border-white/10 bg-space-900/80 px-3 py-2 backdrop-blur-md">
        <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-slate-500">Mission</p>
        <p className="mt-0.5 font-display text-xs font-medium text-slate-200">Chandrayaan-3</p>
      </div>
      <div className="absolute -bottom-2 right-[18%] flex items-center gap-2 rounded-full border border-white/10 bg-space-900/85 px-3 py-1.5 backdrop-blur-md">
        <span className="relative flex h-1.5 w-1.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
        </span>
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-400">
          Data online
        </span>
      </div>
    </div>
  );
}
