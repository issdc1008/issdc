
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  Eye,
  EyeOff,
  GraduationCap,
  LayoutDashboard,
  Lock,
  Mail,
  Microscope,
  ShieldCheck,
  Sparkles,
  UserRound,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ROLE_HOME, isEmail } from "../lib/site";
import { isGatedRole, ROLE_PORTALS } from "../lib/rolePortals";
import { signIn } from "../lib/auth";
import { setSessionUser } from "../lib/sessionStore";
import type { PortalRole } from "../data/portal";
import { useDemoSession } from "../lib/useDemoSession";
import { InlineNotice, StatusPill } from "../components/site/ui";
import { ThemeToggle } from "../components/ThemeToggle";
import { cn } from "../lib/utils";

const ROLES: {
  id: PortalRole;
  label: string;
  icon: typeof GraduationCap;
  entry: string;
}[] = [
  { id: "student", label: "Student", icon: GraduationCap, entry: "GYAAN" },
  { id: "author", label: "Author", icon: BookOpen, entry: "VIGYAAN" },
  {
    id: "scientist",
    label: "Scientist",
    icon: Microscope,
    entry: "Research & Collaboration",
  },
  {
    id: "admin",
    label: "Administration",
    icon: ShieldCheck,
    entry: "Administration",
  },
];

const HIGHLIGHTS = [
  ["One workspace", "Applications, learning progress and notifications in one place."],
  ["Role-aware views", "Student, author, scientist and administrator dashboards."],
  ["Transparent status", "See where a submission or request is, stage by stage."],
  ["Secure access", "Server-side sessions and role-based workspaces."],
];

type Step = "role" | "credentials";

export function LoginPage() {
  const [params] = useSearchParams();
  const requestedRole = params.get("role");

  const initialRole: PortalRole =
    requestedRole === "admin" || isGatedRole(requestedRole)
      ? requestedRole
      : "student";

  const [role, setRole] = useState<PortalRole>(initialRole);
  const [step, setStep] = useState<Step>(
    requestedRole ? "credentials" : "role",
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);

  const roleMenuRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const session = useDemoSession();
  const reduce = useReducedMotion();

  useEffect(() => {
    if (!roleMenuOpen) return;

    const onPointerDown = (event: PointerEvent) => {
      if (
        roleMenuRef.current &&
        !roleMenuRef.current.contains(event.target as Node)
      ) {
        setRoleMenuOpen(false);
      }
    };

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setRoleMenuOpen(false);
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKey);

    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [roleMenuOpen]);

  const active = ROLES.find((item) => item.id === role) ?? ROLES[0];

  const chooseRole = (next: PortalRole) => {
    setRole(next);
    setEmail("");
    setPassword("");
    setErrors({});
    setRoleMenuOpen(false);
    setStep("credentials");
  };

  const changeWorkspace = () => {
    setStep("role");
    setEmail("");
    setPassword("");
    setErrors({});
  };

  const startSSOLogin = () => {
    window.location.href = "/api/auth/oidc/login";
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();

    const next: Record<string, string> = {};

    if (!isEmail(email)) {
      next.email = "Enter a valid email address.";
    }

    if (password.length < 6) {
      next.password = "Password must be at least 6 characters.";
    }

    setErrors(next);

    if (Object.keys(next).length > 0) return;

    setBusy(true);
    setFormError("");

    try {
      const user = await signIn(email, password, role);

      setSessionUser(user);

      const portal = isGatedRole(role) ? ROLE_PORTALS[role] : null;

      navigate(
        portal
          ? `${ROLE_HOME[role]}?focus=${portal.focus}`
          : ROLE_HOME[role],
        { replace: true },
      );
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "Sign-in failed. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="site-container py-8 sm:py-12">
      <div className="flex items-center justify-between gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-[11px] text-slate-400 hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to ISSDC
        </Link>

        <div className="flex items-center gap-2">
          <ThemeToggle className="h-8 w-8 p-0" />
          <StatusPill tone="warning">Demo authentication</StatusPill>
        </div>
      </div>

      <div className="mt-7 grid items-center gap-9 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.5,
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          <div className="flex items-center gap-3">
            <img
              src="/issdc/images/logos/Indian-Emblem-orig.png"
              alt="Government of India"
              className="h-12 w-auto"
            />

            <div className="h-8 w-px bg-white/10" />

            <img
              src="/issdc/images/logos/isro-logo-1X.png"
              alt="ISRO"
              className="h-10 w-auto"
            />
          </div>

          <p className="site-eyebrow mt-6">ISSDC portal concept</p>

          <h1 className="mt-2 text-balance font-site text-[34px] font-semibold leading-[1.06] tracking-[-0.03em] text-white sm:text-[44px]">
            One account for
            <span className="block text-sci-300">
              learning, data and collaboration.
            </span>
          </h1>

          <p className="mt-4 max-w-lg text-[13px] leading-relaxed text-slate-400">
            Pick a workspace from the arrow in the sign-in box, then enter
            your account credentials. Access is verified by the server with
            a secure session.
          </p>

          <div className="mt-6 grid gap-2 sm:grid-cols-2">
            {HIGHLIGHTS.map(([title, body]) => (
              <div
                key={title}
                className="rounded-xl border border-white/[0.08] bg-white/[0.025] p-3"
              >
                <p className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-200">
                  <CheckCircle2 className="h-3 w-3 text-teal-300" />
                  {title}
                </p>

                <p className="mt-0.5 text-[10px] leading-relaxed text-slate-500">
                  {body}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-6 flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-3.5">
            <img
              src="/issdc/images/Aditya/aditya_payload.jpg"
              alt=""
              className="h-14 w-20 shrink-0 rounded-lg object-cover"
            />

            <div>
              <p className="text-[10.5px] font-semibold text-white">
                Grounded in the ISSDC archive
              </p>

              <p className="mt-0.5 text-[9.5px] leading-relaxed text-slate-500">
                Mission imagery and institutional identity reference the
                official ISSDC website. All dashboard data is illustrative.
              </p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={reduce ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.55,
            delay: 0.08,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="site-panel overflow-visible"
        >
          <div className="flex items-start justify-between gap-3 border-b border-white/[0.08] p-4 sm:p-5">
            <div className="min-w-0">
              <p className="font-site text-[19px] font-semibold text-white">
                Sign in to {active.entry}
              </p>

              <p className="mt-1 text-[11px] text-slate-500">
                {step === "role"
                  ? "Choose your workspace from the menu."
                  : "Enter the credentials for this workspace."}
              </p>
            </div>

            <div className="relative shrink-0" ref={roleMenuRef}>
              <button
                type="button"
                onClick={() => setRoleMenuOpen((value) => !value)}
                aria-expanded={roleMenuOpen}
                aria-haspopup="true"
                aria-label="Choose sign-in role"
                title="Choose sign-in role"
                className="grid h-9 w-9 place-items-center rounded-lg border border-white/10 bg-white/[0.04] text-slate-300 transition-colors hover:border-white/20 hover:text-white"
              >
                <ChevronDown
                  className={cn(
                    "h-4 w-4 transition-transform",
                    roleMenuOpen && "rotate-180",
                  )}
                />
              </button>

              {roleMenuOpen && (
                <div
                  role="listbox"
                  aria-label="Sign-in role"
                  className="absolute right-0 top-full z-50 mt-2 w-56 overflow-hidden rounded-xl border border-white/10 bg-[#23282d] py-1.5 shadow-2xl"
                >
                  {ROLES.map((item) => {
                    const Icon = item.icon;
                    const selected = item.id === role;

                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        onClick={() => chooseRole(item.id)}
                        className={cn(
                          "flex w-full items-center gap-2.5 px-3 py-2 text-left text-[12px] transition-colors",
                          selected
                            ? "bg-sci-500/15 text-white"
                            : "text-slate-300 hover:bg-white/[0.06] hover:text-white",
                        )}
                      >
                        <Icon
                          className={cn(
                            "h-4 w-4 shrink-0",
                            selected ? "text-sci-300" : "text-slate-500",
                          )}
                        />

                        <span className="flex-1">{item.label}</span>

                        {selected && (
                          <Check className="h-3.5 w-3.5 text-sci-300" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="p-4 sm:p-5">
            {session && (
              <InlineNotice
                tone="teal"
                className="mb-4"
                icon={<Sparkles className="h-4 w-4" />}
              >
                You are already signed in as{" "}
                <strong className="font-semibold">{session.name}</strong>.
                Signing in again replaces the session.
              </InlineNotice>
            )}

            {step === "role" ? (
              <div className="rounded-xl border border-white/[0.08] bg-white/[0.025] px-4 py-5 text-center">
                <span className="mx-auto grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-sci-300">
                  <UserRound className="h-4 w-4" />
                </span>

                <p className="mt-2.5 text-[12px] font-semibold text-white">
                  Select your workspace
                </p>

                <p className="mx-auto mt-1 max-w-xs text-[10px] leading-relaxed text-slate-500">
                  Use the arrow at the top right to choose Student, Author,
                  Scientist or Administration, then sign in.
                </p>

                <button
                  type="button"
                  onClick={() => setRoleMenuOpen(true)}
                  className="btn-primary mt-4 w-full"
                >
                  Choose a role
                  <ChevronDown className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <form onSubmit={submit} className="space-y-3.5" noValidate>
                {formError && (
                  <p className="rounded-xl border border-rose-400/20 bg-rose-400/[0.08] px-3 py-2 text-[10.5px] text-rose-200">
                    {formError}
                  </p>
                )}

                <div>
                  <label htmlFor="login-email" className="site-label">
                    Email address
                  </label>

                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />

                    <input
                      id="login-email"
                      type="email"
                      value={email}
                      onChange={(event) => {
                        setEmail(event.target.value);
                        setErrors((current) => ({
                          ...current,
                          email: "",
                        }));
                      }}
                      className="site-input-dark pl-9"
                      autoComplete="username"
                      placeholder="you@example.com"
                      aria-invalid={Boolean(errors.email)}
                    />
                  </div>

                  {errors.email && (
                    <p className="mt-1 text-[10px] text-rose-300">
                      {errors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="login-password" className="site-label">
                    Password
                  </label>

                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />

                    <input
                      id="login-password"
                      type={show ? "text" : "password"}
                      value={password}
                      onChange={(event) => {
                        setPassword(event.target.value);
                        setErrors((current) => ({
                          ...current,
                          password: "",
                        }));
                      }}
                      className="site-input-dark pl-9 pr-10"
                      autoComplete="current-password"
                      placeholder="Your password"
                      aria-invalid={Boolean(errors.password)}
                    />

                    <button
                      type="button"
                      onClick={() => setShow((value) => !value)}
                      className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded text-slate-500 hover:bg-white/10 hover:text-white"
                      aria-label={show ? "Hide password" : "Show password"}
                    >
                      {show ? (
                        <EyeOff className="h-3.5 w-3.5" />
                      ) : (
                        <Eye className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>

                  {errors.password && (
                    <p className="mt-1 text-[10px] text-rose-300">
                      {errors.password}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  className="btn-primary w-full disabled:opacity-60"
                  disabled={busy}
                >
                  <UserRound className="h-4 w-4" />
                  {busy
                    ? "Signing in…"
                    : `Sign in as ${active.label.toLowerCase()}`}
                </button>
              </form>
            )}

            {/* Authentik single sign-on */}
            <div className="mt-5 border-t border-white/[0.08] pt-4">
              <div className="mb-3 text-center">
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                  Or use institutional access
                </p>
              </div>

              <button
                type="button"
                onClick={startSSOLogin}
                className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-sci-400/30 bg-sci-500/[0.10] px-4 py-3 text-[12px] font-semibold text-sci-200 transition-colors hover:border-sci-300/60 hover:bg-sci-500/[0.18] hover:text-white"
              >
                <ShieldCheck className="h-4 w-4" />
                Continue with ISSDC SSO
                <ArrowRight className="h-3.5 w-3.5" />
              </button>

              <p className="mt-2 text-center text-[9.5px] leading-relaxed text-slate-500">
                Sign in using your authorized institutional account.
                Your workspace access is determined by your assigned role.
              </p>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] pt-3.5 text-[10.5px]">
              <button
                type="button"
                onClick={changeWorkspace}
                className="inline-flex items-center gap-1 text-slate-500 hover:text-white"
              >
                <ArrowLeft className="h-3 w-3" />
                Change workspace
              </button>

              <Link
                to="/register"
                className="inline-flex items-center gap-1 font-semibold text-sci-300 hover:text-white"
              >
                Create a demo account
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </div>
        </motion.div>
      </div>

      <div className="mt-8 flex flex-col items-center justify-between gap-2 rounded-2xl border border-white/[0.07] bg-white/[0.02] px-4 py-3 text-[9.5px] text-slate-600 sm:flex-row">
        <p className="flex items-center gap-1.5">
          <ShieldCheck className="h-3 w-3 text-teal-400" />
          Credentials are verified by the server; only an HttpOnly session
          cookie is kept in this browser.
        </p>

        <Link
          to="/portal"
          className="inline-flex items-center gap-1 hover:text-slate-400"
        >
          <LayoutDashboard className="h-3 w-3" />
          Browse the portal without signing in
        </Link>
      </div>
    </div>
  );
}
