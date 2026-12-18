import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  Mail,
  Microscope,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import type { PortalRole } from "../data/portal";
import { isEmail, ROLE_HOME } from "../lib/site";
import { register } from "../lib/auth";
import { setSessionUser } from "../lib/sessionStore";
import { isGatedRole, ROLE_PORTALS } from "../lib/rolePortals";
import { InlineNotice, StatusPill } from "../components/site/ui";
import { ThemeToggle } from "../components/ThemeToggle";
import { cn } from "../lib/utils";

const ROLES: { id: PortalRole; label: string; icon: typeof GraduationCap }[] = [
  { id: "student", label: "Student", icon: GraduationCap },
  { id: "author", label: "Author", icon: BookOpen },
  { id: "scientist", label: "Scientist", icon: Microscope },
];

const BENEFITS = [
  "Role-specific dashboards",
  "Track applications and manuscripts",
  "Receive notifications and editorial updates",
  "Manage your profile and workspace",
];

export function RegisterPage() {
  const [params] = useSearchParams();
  const requestedRole = params.get("role");
  const initialRole: PortalRole =
    requestedRole === "author" || requestedRole === "student" || requestedRole === "scientist"
      ? requestedRole
      : "student";
  const [form, setForm] = useState({
    name: "",
    email: "",
    affiliation: "",
    role: initialRole,
    password: "",
    confirm: "",
    terms: false,
  });
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const reduce = useReducedMotion();

  const update = (key: keyof typeof form, value: string | boolean) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: "" }));
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const next: Record<string, string> = {};
    if (form.name.trim().length < 2) next.name = "Please enter your full name.";
    if (!isEmail(form.email)) next.email = "Enter a valid email address.";
    if (form.password.length < 8) next.password = "Use at least 8 characters.";
    if (form.confirm !== form.password) next.confirm = "The passwords do not match.";
    if (!form.terms) next.terms = "Please acknowledge the notice.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setBusy(true);
    setFormError("");
    try {
      const user = await register(form.name, form.email, form.password, form.role);
      setSessionUser(user);
      const portal = isGatedRole(form.role) ? ROLE_PORTALS[form.role] : null;
      navigate(portal ? `${ROLE_HOME[form.role]}?focus=${portal.focus}` : ROLE_HOME[form.role]);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Registration failed. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="site-container py-8 sm:py-12">
      <div className="flex items-center justify-between gap-3">
        <Link to="/login" className="inline-flex items-center gap-1.5 text-[11px] text-slate-400 hover:text-white">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to sign in
        </Link>
        <div className="flex items-center gap-2">
          <ThemeToggle className="h-8 w-8 p-0" />
          <StatusPill tone="success">Account registration</StatusPill>
        </div>
      </div>

      <div className="mt-7 grid gap-9 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="lg:pt-4"
        >
          <div className="flex items-center gap-3">
            <img src="/issdc/images/logos/Indian-Emblem-orig.png" alt="Government of India" className="h-12 w-auto" />
            <div className="h-8 w-px bg-white/10" />
            <img src="/issdc/images/logos/isro-logo-1X.png" alt="ISRO" className="h-10 w-auto" />
          </div>
          <p className="site-eyebrow mt-6">Create an account</p>
          <h1 className="mt-2 text-balance font-site text-[32px] font-semibold leading-[1.07] tracking-[-0.03em] text-white sm:text-[40px]">
            Choose your role.
            <span className="block text-teal-300">Explore the workspace.</span>
          </h1>
          <p className="mt-3 max-w-md text-[12.5px] leading-relaxed text-slate-400">
            Create a portal account with a role-based workspace. Your password is hashed on the server and your
            session is kept in a secure cookie.
          </p>

          <div className="mt-6 space-y-2">
            {BENEFITS.map((benefit) => (
              <div key={benefit} className="flex items-center gap-2 text-[11px] text-slate-300">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-teal-300" /> {benefit}
              </div>
            ))}
          </div>

          <div className="mt-6 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4">
            <p className="text-[10.5px] font-semibold text-white">What happens on submit?</p>
            <p className="mt-1 text-[10px] leading-relaxed text-slate-500">
              Your password is hashed and stored on the server. A secure HttpOnly session cookie is issued, then you are
              redirected to the matching dashboard.
            </p>
          </div>
        </motion.div>

        <motion.div
          initial={reduce ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="site-panel overflow-hidden"
        >
          <div className="border-b border-white/[0.08] p-4 sm:p-5">
            <p className="font-site text-[19px] font-semibold text-white">Create your portal account</p>
            <p className="mt-1 text-[11px] text-slate-500">All fields marked * are required.</p>
          </div>

          <form onSubmit={submit} className="space-y-3.5 p-4 sm:p-5" noValidate>
            <div>
              <span className="site-label">I am joining as *</span>
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                {ROLES.map((role) => {
                  const Icon = role.icon;
                  const selected = form.role === role.id;
                  return (
                    <button
                      key={role.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => update("role", role.id)}
                      className={cn(
                        "flex flex-col items-center gap-1.5 rounded-xl border px-2 py-2.5 text-[10px] font-semibold transition-colors",
                        selected
                          ? "border-teal-400/35 bg-teal-400/15 text-white"
                          : "border-white/[0.08] bg-white/[0.02] text-slate-400 hover:border-white/20 hover:text-white",
                      )}
                    >
                      <Icon className={cn("h-4 w-4", selected ? "text-teal-300" : "text-slate-500")} />
                      {role.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2">
              <div>
                <label htmlFor="reg-name" className="site-label">
                  Full name *
                </label>
                <div className="relative">
                  <UserRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <input
                    id="reg-name"
                    value={form.name}
                    onChange={(event) => update("name", event.target.value)}
                    className="site-input-dark pl-9"
                    placeholder="Your name"
                    autoComplete="name"
                    aria-invalid={Boolean(errors.name)}
                  />
                </div>
                {errors.name && <p className="mt-1 text-[10px] text-rose-300">{errors.name}</p>}
              </div>

              <div>
                <label htmlFor="reg-email" className="site-label">
                  Email *
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <input
                    id="reg-email"
                    type="email"
                    value={form.email}
                    onChange={(event) => update("email", event.target.value)}
                    className="site-input-dark pl-9"
                    placeholder="you@example.org"
                    autoComplete="email"
                    aria-invalid={Boolean(errors.email)}
                  />
                </div>
                {errors.email && <p className="mt-1 text-[10px] text-rose-300">{errors.email}</p>}
              </div>
            </div>

            <div>
              <label htmlFor="reg-affiliation" className="site-label">
                Institution or affiliation <span className="font-normal text-slate-600">(optional)</span>
              </label>
              <div className="relative">
                <Building2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  id="reg-affiliation"
                  value={form.affiliation}
                  onChange={(event) => update("affiliation", event.target.value)}
                  className="site-input-dark pl-9"
                  placeholder="University, research centre or school"
                  autoComplete="organization"
                />
              </div>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2">
              <div>
                <label htmlFor="reg-password" className="site-label">
                  Password *
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <input
                    id="reg-password"
                    type={show ? "text" : "password"}
                    value={form.password}
                    onChange={(event) => update("password", event.target.value)}
                    className="site-input-dark pl-9 pr-10"
                    placeholder="8+ characters"
                    autoComplete="new-password"
                    aria-invalid={Boolean(errors.password)}
                  />
                  <button
                    type="button"
                    onClick={() => setShow((value) => !value)}
                    className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded text-slate-500 hover:bg-white/10 hover:text-white"
                    aria-label={show ? "Hide passwords" : "Show passwords"}
                  >
                    {show ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  </button>
                </div>
                {errors.password && <p className="mt-1 text-[10px] text-rose-300">{errors.password}</p>}
              </div>
              <div>
                <label htmlFor="reg-confirm" className="site-label">
                  Confirm password *
                </label>
                <input
                  id="reg-confirm"
                  type={show ? "text" : "password"}
                  value={form.confirm}
                  onChange={(event) => update("confirm", event.target.value)}
                  className="site-input-dark"
                  placeholder="Repeat password"
                  autoComplete="new-password"
                  aria-invalid={Boolean(errors.confirm)}
                />
                {errors.confirm && <p className="mt-1 text-[10px] text-rose-300">{errors.confirm}</p>}
              </div>
            </div>

            <label className="flex items-start gap-2 rounded-xl border border-white/[0.08] bg-white/[0.02] p-3 text-[10px] leading-relaxed text-slate-400">
              <input
                type="checkbox"
                checked={form.terms}
                onChange={(event) => update("terms", event.target.checked)}
                className="mt-0.5 h-3.5 w-3.5 rounded border-white/20 bg-white/10"
                aria-invalid={Boolean(errors.terms)}
              />
              <span>
                I understand that account registration does not by itself grant data access or programme approval.
              </span>
            </label>
            {errors.terms && <p className="text-[10px] text-rose-300">{errors.terms}</p>}

            {formError && (
              <p className="rounded-xl border border-rose-400/20 bg-rose-400/[0.08] px-3 py-2 text-[10.5px] text-rose-200">
                {formError}
              </p>
            )}

            <button type="submit" className="btn-teal w-full disabled:opacity-60" disabled={busy}>
              <UserRound className="h-4 w-4" /> {busy ? "Creating account…" : "Create account"}
            </button>

            <InlineNotice tone="info">
              Already have an account?{" "}
              <Link to={`/login?role=${form.role}`} className="underline">
                Sign in
              </Link>{" "}
              to switch roles, or open a dashboard directly from the{" "}
              <Link to="/portal" className="underline">
                portal home
              </Link>
              .
            </InlineNotice>

            <p className="flex items-center justify-center gap-1.5 text-[9px] text-slate-600">
              <ShieldCheck className="h-3 w-3 text-teal-400" /> Password hashed on the server · secure session cookie
            </p>
          </form>
        </motion.div>
      </div>

      <div className="mt-8 flex justify-center">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-[10.5px] text-slate-500 hover:text-slate-300"
        >
          Continue to the public ISSDC site <ArrowRight className="h-3 w-3" />
        </Link>
      </div>
    </div>
  );
}
