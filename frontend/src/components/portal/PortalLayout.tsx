import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  Bell,
  BookOpen,
  Bot,
  ChevronRight,
  FileCheck2,
  FileStack,
  GraduationCap,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Microscope,
  Search,
  ShieldCheck,
  UserRound,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { ROLE_LABELS } from "../../lib/site";
import { useSession } from "../../lib/useSession";
import { signOut as requestSignOut } from "../../lib/auth";
import { setSessionUser } from "../../lib/sessionStore";
import { portalApi } from "../../lib/portalApi";
import { useApiResource } from "../../lib/hooks";
import type { PortalRole } from "../../data/portal";
import { cn } from "../../lib/utils";
import { GlobalSearch } from "../site/GlobalSearch";
import { ThemeToggle } from "../ThemeToggle";

const NAV_GROUPS: {
  label: string;
  items: { label: string; to: string; icon: typeof LayoutDashboard; badged?: boolean; role?: PortalRole }[];
}[] = [
  {
    label: "Overview",
    items: [
      { label: "Portal home", to: "/portal", icon: LayoutDashboard },
      { label: "Notifications", to: "/portal/notifications", icon: Bell, badged: true },
    ],
  },
  {
    label: "Dashboards",
    items: [
      { label: "Student", to: "/portal/student", icon: GraduationCap, role: "student" },
      { label: "Author", to: "/portal/author", icon: BookOpen, role: "author" },
      { label: "Scientist", to: "/portal/scientist", icon: Microscope, role: "scientist" },
      { label: "Administration", to: "/portal/admin", icon: ShieldCheck, role: "admin" },
    ],
  },
  {
    label: "Workspace",
    items: [
      { label: "My learning", to: "/portal/learning", icon: GraduationCap, role: "student" },
      { label: "Application tracking", to: "/portal/applications", icon: Search },
      { label: "Submission review", to: "/portal/submissions", icon: FileCheck2, role: "admin" },
      { label: "Content management", to: "/portal/content", icon: FileStack, role: "admin" },
      { label: "Virtual assistant", to: "/portal/assistant", icon: Bot },
    ],
  },
];

const TITLES: Record<string, string> = {
  "/portal": "Portal overview",
  "/portal/student": "Student dashboard",
  "/portal/learning": "My learning",
  "/portal/author": "Author dashboard",
  "/portal/scientist": "Scientist collaboration",
  "/portal/admin": "Administration",
  "/portal/applications": "Application tracking",
  "/portal/notifications": "Notification centre",
  "/portal/submissions": "Submission review",
  "/portal/content": "Content management",
  "/portal/assistant": "Virtual assistant",
};

function PortalNav({
  onNavigate,
  sessionRole,
  unread,
}: {
  onNavigate?: () => void;
  sessionRole: PortalRole | null;
  unread: number;
}) {
  const visibleGroups = NAV_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) =>
      sessionRole ? !item.role || item.role === sessionRole : !item.role,
    ),
  }));

  return (
    <nav className="space-y-5">
      {visibleGroups.map((group) => (
        <div key={group.label}>
          <p className="px-3 font-mono text-[8.5px] uppercase tracking-[0.2em] text-slate-600">{group.label}</p>
          <div className="mt-1.5 space-y-0.5">
            {group.items.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === "/portal"}
                  onClick={onNavigate}
                  className={({ isActive }) =>
                    cn("portal-nav-link", isActive && "bg-sci-500/15 text-white ring-1 ring-inset ring-sci-400/25")
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="flex-1">{item.label}</span>
                  {item.badged && unread > 0 && (
                    <span className="rounded-full bg-teal-400/15 px-1.5 py-0.5 font-mono text-[8px] text-teal-200">
                      {unread}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );
}

export function PortalLayout() {
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const session = useSession();
  const location = useLocation();
  const navigate = useNavigate();
  const reduce = useReducedMotion();

  const { data: summary, reload: reloadSummary } = useApiResource(
    () => (session ? portalApi.summary() : Promise.resolve(null)),
    [session?.id],
  );
  const unread = summary?.unread ?? 0;

  useEffect(() => {
    const refresh = () => reloadSummary();
    window.addEventListener("issdc:notifications-changed", refresh);
    return () => window.removeEventListener("issdc:notifications-changed", refresh);
  }, [reloadSummary]);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const title =
    TITLES[location.pathname] ??
    (location.pathname.startsWith("/portal/learning/certificates/") ? "Certificate" : "Portal");

  const signOut = async () => {
    await requestSignOut();
    setSessionUser(null);
    navigate("/login");
  };

  const sidebar = (
    <div className="flex h-full flex-col">
      <Link to="/" className="flex items-center gap-2.5 border-b border-white/[0.07] px-3 pb-4 pt-1">
        <img src="/issdc/images/logos/Indian-Emblem-1X.png" alt="" className="h-9 w-auto" />
        <div>
          <p className="font-site text-[13px] font-bold tracking-tight text-white">ISSDC Portal</p>
          <p className="text-[9px] text-slate-500">Department of Space</p>
        </div>
      </Link>

      <div className="mt-4 flex-1 overflow-y-auto">
        <PortalNav sessionRole={session?.role ?? null} unread={unread} />
      </div>

      <div className="mt-4 space-y-2 border-t border-white/[0.07] pt-4">
        <div className="rounded-xl border border-white/[0.08] bg-white/[0.025] p-3">
          <p className="flex items-center gap-1.5 font-mono text-[8px] uppercase tracking-[0.12em] text-amber-200/80">
            <ShieldCheck className="h-3 w-3" /> Secure session
          </p>
          <p className="mt-1 text-[9.5px] leading-relaxed text-slate-500">
            Sign-in, applications, submissions and content changes are stored on the server.
          </p>
        </div>
        <Link
          to="/"
          className="flex items-center gap-2 rounded-xl px-3 py-2 text-[11px] text-slate-400 transition-colors hover:bg-white/[0.04] hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to the website
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#030a13]/60">
      <div className="mx-auto flex max-w-[1600px]">
        <aside className="sticky top-0 hidden h-screen w-[248px] shrink-0 border-r border-white/[0.07] bg-[#050e1a]/90 p-3 backdrop-blur-md lg:block">
          {sidebar}
        </aside>

        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#050e1a]/90 backdrop-blur-md">
            <div className="flex items-center gap-2 px-3 py-2.5 sm:px-5">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="grid h-9 w-9 place-items-center rounded-lg border border-white/10 text-slate-200 lg:hidden"
                aria-label="Open portal menu"
              >
                <Menu className="h-4 w-4" />
              </button>

              <div className="min-w-0 flex-1">
                <p className="truncate font-site text-[13px] font-semibold text-white sm:text-[14px]">{title}</p>
                <p className="hidden truncate text-[9.5px] text-slate-500 sm:block">
                  Indian Space Science Data Center · portal workspace
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="hidden items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1.5 text-[10.5px] text-slate-400 transition-colors hover:text-white sm:flex"
              >
                <Search className="h-3.5 w-3.5" /> Search
                <kbd className="rounded border border-white/10 bg-black/30 px-1 py-0.5 font-mono text-[8px] text-slate-600">
                  ⌘K
                </kbd>
              </button>

              <ThemeToggle className="h-9 w-9 p-0" />

              <Link
                to="/portal/notifications"
                className="relative grid h-9 w-9 place-items-center rounded-lg border border-white/10 text-slate-300 hover:text-white"
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4" />
                {unread > 0 && (
                  <span className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-teal-500 px-1 font-mono text-[8px] font-bold text-navy-950">
                    {unread > 9 ? "9+" : unread}
                  </span>
                )}
              </Link>

              <div className="flex items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.025] py-1 pl-1 pr-2">
                <span className="grid h-7 w-7 place-items-center rounded-md bg-sci-500/20 text-sci-200">
                  <UserRound className="h-3.5 w-3.5" />
                </span>
                <div className="hidden leading-tight sm:block">
                  <p className="max-w-[120px] truncate text-[10px] font-semibold text-white">
                    {session?.name ?? "Guest"}
                  </p>
                  <p className="text-[8.5px] uppercase tracking-[0.08em] text-slate-500">
                    {session ? ROLE_LABELS[session.role] : "Not signed in"}
                  </p>
                </div>
                {session ? (
                  <button
                    type="button"
                    onClick={signOut}
                    className="flex items-center gap-1 rounded px-1 py-1 text-[8.5px] font-medium text-slate-400 transition-colors hover:bg-white/10 hover:text-white sm:px-1.5"
                    aria-label="Sign out"
                    title="Sign out"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Sign out</span>
                  </button>
                ) : (
                  <Link
                    to="/login"
                    className="grid h-6 w-6 place-items-center rounded text-slate-500 hover:bg-white/10 hover:text-white"
                    aria-label="Sign in"
                    title="Sign in"
                  >
                    <LogIn className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>
            </div>
          </header>

          <main className="px-3 py-5 sm:px-5 sm:py-6 lg:px-7">
            {reduce ? (
              <Outlet />
            ) : (
              <motion.div
                key={location.pathname}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              >
                <Outlet />
              </motion.div>
            )}

            <footer className="mt-8 flex flex-col gap-2 border-t border-white/[0.07] pt-4 text-[9.5px] text-slate-600 sm:flex-row sm:items-center sm:justify-between">
              <p>ISSDC portal · server-verified sessions · database-backed workspaces</p>
              <Link to="/contact" className="flex items-center gap-1 hover:text-slate-400">
                Contact & help <ChevronRight className="h-3 w-3" />
              </Link>
            </footer>
          </main>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="fixed inset-0 z-[70] lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <button
              type="button"
              className="absolute inset-0 bg-black/70 backdrop-blur-sm"
              onClick={() => setMobileOpen(false)}
              aria-label="Close portal menu"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="relative h-full w-[270px] overflow-y-auto border-r border-white/10 bg-[#050e1a] p-3"
            >
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="absolute right-3 top-3 z-10 grid h-8 w-8 place-items-center rounded-lg border border-white/10 text-slate-300"
                aria-label="Close menu"
              >
                <X className="h-4 w-4" />
              </button>
              {sidebar}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      <GlobalSearch open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
