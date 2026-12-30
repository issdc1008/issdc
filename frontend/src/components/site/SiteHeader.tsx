import {
  Bell,
  ChevronDown,
  ExternalLink,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { NAV_ITEMS, OFFICIAL, PORTAL_LINKS } from "../../data/site";
import { FONT_DEFAULT, FONT_STEP, useAccessibility } from "../../lib/accessibility";
import { signOut as requestSignOut } from "../../lib/auth";
import { useLanguage } from "../../lib/i18n";
import { setSessionUser } from "../../lib/sessionStore";
import { useSession } from "../../lib/useSession";
import { cn } from "../../lib/utils";
import { AccessibilityBadgeIcon } from "../AccessibilityBadgeIcon";
import { ThemeToggle } from "../ThemeToggle";

const linkBase =
  "relative flex items-center gap-1 px-3 py-3 text-[12.5px] font-medium text-slate-200 transition-colors hover:text-white";

function TopBrandingStrip() {
  return (
    <div
      data-theme="dark"
      className="official-strip border-b border-white/[0.06] bg-black"
      style={{
        backgroundImage:
          "radial-gradient(1px 1px at 12% 24%, rgba(255,255,255,0.65), transparent)," +
          "radial-gradient(1px 1px at 48% 70%, rgba(255,255,255,0.4), transparent)," +
          "radial-gradient(1.5px 1.5px at 78% 28%, rgba(255,255,255,0.45), transparent)," +
          "radial-gradient(1px 1px at 90% 74%, rgba(255,255,255,0.4), transparent)",
        backgroundSize: "420px 420px",
      }}
    >
      <div className="site-container flex flex-col md:flex-row items-center md:justify-between gap-3 md:gap-4 py-2 sm:py-3">
        <a
          href={OFFICIAL.india}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0"
          title="Government of India"
        >
          <img
            src="/issdc/images/logos/Indian-Emblem-orig.png"
            alt="Government of India"
            className="h-20 w-auto sm:h-24 lg:h-28"
            loading="eager"
          />
        </a>

        {/* Hindi text block — 3 stacked lines, left-aligned */}
        <div className="flex min-w-0 flex-col items-center justify-center leading-[1.3] font-site md:flex-1 md:items-start" lang="hi">
          <a
            href={OFFICIAL.issdc}
            target="_blank"
            rel="noopener noreferrer"
            className="text-center text-[16px] font-semibold text-[#FF9933] transition-colors hover:text-[#ffb066] sm:text-[18px] md:text-left lg:text-[20px]"
          >
            भारतीय अंतरिक्ष विज्ञान आँकड़ा केंद्र (आई.एस.एस.डी.सी )
          </a>
          <a
            href={OFFICIAL.istrac}
            target="_blank"
            rel="noopener noreferrer"
            className="text-center text-[13px] text-white transition-colors hover:text-white/80 sm:text-[15px] md:text-left lg:text-[17px]"
          >
            इसरो दूरमिति, अनुवर्तन तथा आदेश संचारजाल (इस्ट्रैक)
          </a>
          <p className="text-center text-[11px] text-[#138808] sm:text-[13px] md:text-left lg:text-[15px]">
            <a
              href={OFFICIAL.isro}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-[#1aad0d] hover:underline"
            >
              अंतरिक्ष विभाग ,
            </a>
            &nbsp;
            <a
              href={OFFICIAL.india}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-[#1aad0d] hover:underline"
            >
              भारत सरकार
            </a>
          </p>
        </div>

        {/* English text block — always visible, matching the official site. */}
        <div className="flex min-w-0 flex-col items-center justify-center leading-[1.3] font-site md:flex-1 md:items-start">
          <Link
            to="/"
            className="text-center text-[16px] font-semibold text-[#FF9933] transition-colors hover:text-[#ffb066] sm:text-[18px] md:text-left lg:text-[20px]"
          >
            Indian Space Science Data Center (ISSDC)
          </Link>
          <a
            href={OFFICIAL.istrac}
            target="_blank"
            rel="noopener noreferrer"
            className="text-center text-[13px] text-white transition-colors hover:text-white/80 sm:text-[15px] md:text-left lg:text-[17px]"
          >
            ISRO Telemetry, Tracking and Command Network (ISTRAC)
          </a>
          <p className="text-center text-[11px] text-[#138808] sm:text-[13px] md:text-left lg:text-[15px]">
            <a
              href={OFFICIAL.isro}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-[#1aad0d] hover:underline"
            >
              Department of Space,
            </a>
            &nbsp;&nbsp;
            <a
              href={OFFICIAL.india}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-[#1aad0d] hover:underline"
            >
              Government of India
            </a>
          </p>
        </div>

        <a
          href={OFFICIAL.isro}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0"
          title="ISRO"
        >
          <img
            src="/issdc/images/logos/isro-logo-1X.png"
            alt="ISRO"
            className="h-20 w-auto sm:h-24 lg:h-28"
            loading="eager"
          />
        </a>
      </div>
    </div>
  );
}

function DesktopDropdown({
  label,
  items,
  onNavigate,
}: {
  label: string;
  items: { label: string; to: string }[];
  onNavigate?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div
      className="relative"
      ref={ref}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        className={cn(linkBase, open && "text-white")}
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen(true)}
      >
        {label}
        <ChevronDown className={cn("h-3.5 w-3.5 text-slate-400 transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <div className="absolute left-0 top-full z-50 min-w-[250px] overflow-hidden rounded-b-xl border border-white/10 bg-[#23282d] py-1.5 shadow-2xl">
          {items.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => {
                setOpen(false);
                onNavigate?.();
              }}
              className="block px-4 py-2.5 text-[12.5px] text-slate-200 transition-colors hover:bg-sci-500/20 hover:text-white"
            >
              {item.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export function SiteHeader() {
  const { t, language, toggleLanguage } = useLanguage();
  const { settings, setFontScale, stepFont } = useAccessibility();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const session = useSession();
  const fontPercent = settings.fontScale;

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const openAccessibility = () => {
    window.dispatchEvent(new Event("issdc:toggle-accessibility"));
  };

  const signOut = async () => {
    setMobileOpen(false);
    try {
      await requestSignOut();
    } catch {
      // Clear the local workspace even if the sign-out request cannot reach the server.
    }
    setSessionUser(null);
    navigate("/login");
  };

  return (
    <header className="relative z-40">
      <a
        href="#site-main"
        className="sr-only z-50 rounded bg-black px-3 py-1.5 text-sm text-yellow-300 ring-1 ring-yellow-400/40 focus:not-sr-only focus:absolute focus:left-3 focus:top-2"
      >
        {t("Skip to main content")}
      </a>

      <TopBrandingStrip />

      <nav className="sticky top-0 z-40 border-t border-white/[0.06] bg-[#343a40]/95 text-white shadow-lg backdrop-blur-md">
        <div className="site-container flex items-center gap-2">
          <button
            type="button"
            className="my-1.5 grid h-9 w-9 place-items-center rounded border border-white/15 text-white lg:hidden"
            onClick={() => setMobileOpen((value) => !value)}
            aria-expanded={mobileOpen}
            aria-label={t("Toggle navigation")}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <div className="hidden min-w-0 flex-1 items-center lg:flex">
            <ul className="flex flex-1 items-center">
              {NAV_ITEMS.map((item) =>
                "children" in item && item.children ? (
                  <li key={item.label}>
                    <DesktopDropdown
                      label={t(item.label)}
                      items={item.children.map((child) => ({ ...child, label: t(child.label) }))}
                    />
                  </li>
                ) : (
                  <li key={item.label}>
                    <NavLink
                      to={item.to!}
                      end={item.to === "/"}
                      className={({ isActive }) =>
                        cn(
                          linkBase,
                          isActive
                            ? "text-white after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:rounded-full after:bg-teal-400"
                            : "text-slate-200",
                        )
                      }
                    >
                      {t(item.label)}
                    </NavLink>
                  </li>
                ),
              )}
            </ul>

            <div className="flex items-center gap-1 border-l border-white/10 pl-2">
              <div className="ml-1 flex items-center gap-0.5 text-[11px]" aria-label={t("Accessibility controls")}>
                <button
                  type="button"
                  data-a11y-trigger
                  title={t("Accessibility tools")}
                  aria-label={t("Open accessibility tools")}
                  aria-controls="accessibility-tools-panel"
                  aria-haspopup="dialog"
                  onClick={openAccessibility}
                  className="mr-0.5 grid h-8 w-8 place-items-center rounded hover:bg-white/10"
                >
                  <AccessibilityBadgeIcon className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  title={t("Increase font size")}
                  aria-label={`${t("Increase font size")} (${fontPercent}%)`}
                  onClick={() => stepFont(FONT_STEP)}
                  className="rounded px-1.5 py-1 text-slate-300 hover:bg-white/10 hover:text-white"
                >
                  A+
                </button>
                <button
                  type="button"
                  title={t("Default font size")}
                  aria-label={`${t("Default font size")} (${FONT_DEFAULT}%)`}
                  onClick={() => setFontScale(FONT_DEFAULT)}
                  className="rounded px-1.5 py-1 text-slate-300 hover:bg-white/10 hover:text-white"
                >
                  A
                </button>
                <button
                  type="button"
                  title={t("Decrease font size")}
                  aria-label={`${t("Decrease font size")} (${fontPercent}%)`}
                  onClick={() => stepFont(-FONT_STEP)}
                  className="rounded px-1.5 py-1 text-slate-300 hover:bg-white/10 hover:text-white"
                >
                  A−
                </button>
                <button
                  type="button"
                  onClick={toggleLanguage}
                  title={language === "hi" ? "Switch to English" : "हिंदी में देखें"}
                  aria-label={language === "hi" ? "Switch to English" : "Switch to Hindi"}
                  aria-pressed={language === "hi"}
                  className="ml-1 rounded px-1.5 py-1 font-site text-[11.5px] text-slate-200 hover:bg-white/10 hover:text-white"
                >
                  {language === "hi" ? "English" : "हिंदी"}
                </button>
                <ThemeToggle className="ml-1 h-8 w-8 p-0" />
              </div>

              {session && (
                <button
                  type="button"
                  onClick={signOut}
                  title={`${t("Sign out")} — ${session.name}`}
                  className="ml-1 flex items-center gap-1.5 whitespace-nowrap rounded-md border border-white/15 px-2.5 py-1.5 text-[11px] font-semibold text-slate-200 transition-colors hover:border-teal-300/40 hover:bg-white/10 hover:text-white"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  {t("Sign out")}
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-1 items-center justify-end gap-2 py-1.5 lg:hidden">
            <ThemeToggle className="h-9 w-9 p-0" />
            <Link
              to="/portal/notifications"
              className="relative grid h-9 w-9 place-items-center rounded border border-white/10 text-slate-200"
              aria-label={t("Notifications")}
            >
              <Bell className="h-4 w-4" />
              <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-teal-400" />
            </Link>
            {session && (
              <button
                type="button"
                onClick={signOut}
                aria-label={t("Sign out")}
                title={`${t("Sign out")} — ${session.name}`}
                className="grid h-9 w-9 place-items-center rounded border border-white/10 text-slate-200 transition-colors hover:border-teal-300/40 hover:text-white"
              >
                <LogOut className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {mobileOpen && (
          <div className="border-t border-white/10 bg-[#23282d] lg:hidden">
            <div className="site-container py-2">
              <ul className="divide-y divide-white/[0.06]">
                {NAV_ITEMS.map((item) =>
                  "children" in item && item.children ? (
                    <li key={item.label} className="py-1">
                      <p className="px-2 pb-1 pt-2 font-mono text-[9px] uppercase tracking-[0.18em] text-slate-500">
                        {t(item.label)}
                      </p>
                      {item.children.map((child) => (
                        <Link
                          key={child.to}
                          to={child.to}
                          className="block rounded-lg px-2 py-2 text-[13px] text-slate-200 hover:bg-white/[0.05] hover:text-white"
                        >
                          {t(child.label)}
                        </Link>
                      ))}
                    </li>
                  ) : (
                    <li key={item.label}>
                      <NavLink
                        to={item.to!}
                        end={item.to === "/"}
                        className={({ isActive }) =>
                          cn(
                            "block px-2 py-2.5 text-[13px] hover:text-white",
                            isActive ? "font-semibold text-teal-300" : "text-slate-200",
                          )
                        }
                      >
                        {t(item.label)}
                      </NavLink>
                    </li>
                  ),
                )}
              </ul>

              <div className="mt-2 grid grid-cols-2 gap-1.5 border-t border-white/10 pt-2">
                {PORTAL_LINKS.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    className="rounded-lg border border-white/10 px-2 py-2 text-[11.5px] text-slate-300 hover:bg-white/[0.05] hover:text-white"
                  >
                    {t(item.label)}
                  </Link>
                ))}
              </div>

              {session && (
                <button
                  type="button"
                  onClick={signOut}
                  className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg border border-white/10 px-2 py-2 text-[11.5px] text-slate-300 transition-colors hover:border-teal-300/40 hover:bg-white/[0.05] hover:text-white"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  {t("Sign out")}
                </button>
              )}

              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    data-a11y-trigger
                    onClick={() => {
                      setMobileOpen(false);
                      openAccessibility();
                    }}
                    className="flex items-center gap-1.5 rounded border border-white/10 px-2 py-1 text-[12px] text-slate-300 hover:bg-white/10 hover:text-white"
                  >
                    <AccessibilityBadgeIcon className="h-4 w-4" /> {t("Accessibility")}
                  </button>
                  <button type="button" title={t("Increase font size")} aria-label={`${t("Increase font size")} (${fontPercent}%)`} onClick={() => stepFont(FONT_STEP)} className="rounded px-2 py-1 text-[12px] text-slate-300 hover:bg-white/10">
                    A+
                  </button>
                  <button type="button" title={t("Default font size")} aria-label={`${t("Default font size")} (${FONT_DEFAULT}%)`} onClick={() => setFontScale(FONT_DEFAULT)} className="rounded px-2 py-1 text-[12px] text-slate-300 hover:bg-white/10">
                    A
                  </button>
                  <button type="button" title={t("Decrease font size")} aria-label={`${t("Decrease font size")} (${fontPercent}%)`} onClick={() => stepFont(-FONT_STEP)} className="rounded px-2 py-1 text-[12px] text-slate-300 hover:bg-white/10">
                    A−
                  </button>
                  <button
                    type="button"
                    onClick={toggleLanguage}
                    className="rounded border border-white/10 px-2 py-1 font-site text-[12px] text-slate-200 hover:bg-white/10 hover:text-white"
                    aria-label={language === "hi" ? "Switch to English" : "Switch to Hindi"}
                  >
                    {language === "hi" ? "English" : "हिंदी"}
                  </button>
                  <ThemeToggle className="h-8 w-8 p-0" />
                </div>
                <a
                  href={OFFICIAL.issdc}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-[11px] text-slate-400 hover:text-white"
                >
                  Official ISSDC <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
