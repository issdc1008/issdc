import { ChevronDown, ChevronUp, Menu, Search, X } from "lucide-react";
import { useState } from "react";
import { OFFICIAL_SITE } from "../lib/constants";
import { useLanguage } from "../lib/i18n";
import { cn } from "../lib/utils";

const MISSION_LINKS = [
  { label: "Aditya-L1", href: "https://www.issdc.gov.in/adityal1.html" },
  { label: "AstroSat", href: "https://www.issdc.gov.in/astro.html" },
  { label: "Chandrayaan-1", href: "https://www.issdc.gov.in/chandrayaan1.html" },
  { label: "Chandrayaan-2", href: "https://www.issdc.gov.in/chandrayaan2.html" },
  { label: "Chandrayaan-3", href: "https://www.issdc.gov.in/chandrayaan3.html" },
  { label: "Mars Orbiter Mission (MOM)", href: "https://www.issdc.gov.in/marsmission.html" },
  { label: "Megha-Tropiques", href: "https://www.issdc.gov.in/megha.html" },
  { label: "XPoSat", href: "https://www.issdc.gov.in/xposat.html" },
  { label: "YouthSat", href: "https://www.issdc.gov.in/youthsat.html" },
];

export function OfficialHeader() {
  const { language, toggleLanguage } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [missionsOpen, setMissionsOpen] = useState(false);
  const [fontScale, setFontScale] = useState(1);

  const applyFont = (scale: number) => {
    const next = Math.min(1.2, Math.max(0.85, scale));
    setFontScale(next);
    document.documentElement.style.fontSize = `${next * 100}%`;
  };

  return (
    <header className="relative z-40 w-full">
      <a
        href="#main_content"
        className="sr-only z-50 rounded bg-black px-3 py-1.5 text-sm text-yellow-300 ring-1 ring-yellow-400/40 focus:not-sr-only focus:absolute focus:right-3 focus:top-2"
      >
        Skip to main content
      </a>

      {/* Top branding strip - official ISSDC style (dark, flag-colored text) */}
      <div
        className="text-[#FF9933]"
        style={{
          backgroundColor: "#000000",
          backgroundImage:
            "radial-gradient(1px 1px at 15% 20%, rgba(255,255,255,0.8), transparent),"
            + "radial-gradient(1px 1px at 55% 65%, rgba(255,255,255,0.6), transparent),"
            + "radial-gradient(1.5px 1.5px at 78% 30%, rgba(255,255,255,0.55), transparent),"
            + "radial-gradient(1px 1px at 32% 78%, rgba(255,255,255,0.5), transparent),"
            + "radial-gradient(1.5px 1.5px at 90% 80%, rgba(255,255,255,0.5), transparent),"
            + "radial-gradient(1px 1px at 65% 15%, rgba(255,255,255,0.45), transparent)",
          backgroundSize: "480px 480px",
        }}
      >
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-3 py-2 sm:px-5">
          <a
            href="https://www.india.gov.in"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center"
            title="Government of India"
          >
            <img
              src="https://www.issdc.gov.in/images/logos/Indian-Emblem-orig.png"
              alt="Government of India"
              className="h-12 w-auto sm:h-16"
              loading="eager"
            />
          </a>

          <div className="flex-1 text-center leading-tight">
            <a
              href={OFFICIAL_SITE}
              className="block font-sans text-[11px] font-semibold text-[#FF9933] transition-colors hover:text-[#ffb066] sm:text-[13px]"
            >
              भारतीय अंतरिक्ष विज्ञान आँकड़ा केंद्र (आई.एस.एस.डी.सी)
            </a>
            <a
              href="https://www.istrac.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-0.5 block font-sans text-[10px] text-[#FFFFFF] transition-colors hover:text-[#e6e6e6] sm:text-[11.5px]"
            >
              इसरो दूरमिति, अनुवर्तन तथा आदेश संचारजाल (इस्ट्रैक)
            </a>
            <a
              href={OFFICIAL_SITE}
              className="mt-1 block font-sans text-[17px] font-bold tracking-tight text-[#FF9933] transition-colors hover:text-[#ffb066] sm:text-[22px]"
            >
              Indian Space Science Data Center (ISSDC)
            </a>
            <a
              href="https://www.istrac.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              className="block font-sans text-[11px] font-medium text-[#FFFFFF] transition-colors hover:text-[#e6e6e6] sm:text-[13px]"
            >
              ISRO Telemetry, Tracking and Command Network (ISTRAC)
            </a>
            <p className="mt-0.5 text-[10px] text-[#138808] sm:text-[11px]">
              <a
                href="https://www.isro.gov.in"
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-[#1aad0d] hover:underline"
              >
                Department of Space,
              </a>
              &nbsp;&nbsp;
              <a
                href="https://www.india.gov.in"
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-[#1aad0d] hover:underline"
              >
                Government of India
              </a>
            </p>
          </div>

          <a
            href="https://www.isro.gov.in"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center"
            title="ISRO"
          >
            <img
              src="https://www.issdc.gov.in/images/logos/isro%20logo-1X.png"
              alt="ISRO"
              className="h-12 w-auto sm:h-16"
              loading="eager"
            />
          </a>
        </div>
      </div>

      {/* Navigation bar - Bootstrap bg-dark like the official site */}
      <nav className="bg-[#343a40] text-white shadow-md" aria-label="Primary">
        <div className="mx-auto flex max-w-7xl items-center px-2 sm:px-4">
          <button
            type="button"
            className="my-1.5 grid h-9 w-10 place-items-center rounded border border-white/20 text-white lg:hidden"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <div
            className={cn(
              "w-full lg:flex lg:items-center lg:justify-between",
              mobileOpen ? "block pb-2" : "hidden lg:flex",
            )}
          >
            <ul className="flex flex-col lg:flex-row lg:items-center">
              <li>
                <a href={OFFICIAL_SITE} className="block px-3 py-2.5 text-[13.5px] hover:bg-white/10 lg:py-3">
                  Home
                </a>
              </li>

              <li className="relative">
                <button
                  type="button"
                  className="flex w-full items-center justify-between gap-1 px-3 py-2.5 text-left text-[13.5px] hover:bg-white/10 lg:py-3"
                  onClick={() => setMissionsOpen((v) => !v)}
                  onMouseEnter={() => {
                    if (window.matchMedia("(min-width: 1024px)").matches) setMissionsOpen(true);
                  }}
                  onMouseLeave={() => {
                    if (window.matchMedia("(min-width: 1024px)").matches) setMissionsOpen(false);
                  }}
                  aria-expanded={missionsOpen}
                >
                  Missions
                  {missionsOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                </button>
                {missionsOpen && (
                  <div
                    className="z-50 border-t border-white/10 bg-[#343a40] lg:absolute lg:left-0 lg:top-full lg:min-w-[240px] lg:border lg:border-white/10 lg:shadow-xl"
                    onMouseEnter={() => {
                      if (window.matchMedia("(min-width: 1024px)").matches) setMissionsOpen(true);
                    }}
                    onMouseLeave={() => {
                      if (window.matchMedia("(min-width: 1024px)").matches) setMissionsOpen(false);
                    }}
                  >
                    {MISSION_LINKS.map((item) => (
                      <a
                        key={item.href}
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block px-4 py-2 text-[12.5px] text-slate-100 hover:bg-[#17a2b8]/25 hover:text-white"
                        onClick={() => {
                          setMissionsOpen(false);
                          setMobileOpen(false);
                        }}
                      >
                        {item.label}
                      </a>
                    ))}
                    <div className="my-1 border-t border-white/10" />
                    <a
                      href="https://www.issdc.gov.in/others.html"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block px-4 py-2 text-[12.5px] text-slate-100 hover:bg-[#17a2b8]/25 hover:text-white"
                      onClick={() => {
                        setMissionsOpen(false);
                        setMobileOpen(false);
                      }}
                    >
                      Other Missions
                    </a>
                  </div>
                )}
              </li>

              {[
                { label: "ISDA", href: "https://www.issdc.gov.in/isda.html" },
                { label: "About", href: "https://www.issdc.gov.in/about.html" },
                { label: "Contact Us", href: "https://www.issdc.gov.in/contactus.html" },
                { label: "Feedback", href: "https://www.issdc.gov.in/feedback.html" },
              ].map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block px-3 py-2.5 text-[13.5px] hover:bg-white/10 lg:py-3"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>

            <div className="mt-1 flex items-center gap-1 border-t border-white/10 px-2 pt-2 lg:mt-0 lg:border-0 lg:px-0 lg:pt-0">
              <button
                type="button"
                title="Increase font size"
                className="rounded px-2 py-1 text-[12px] hover:bg-white/10"
                onClick={() => applyFont(fontScale + 0.1)}
              >
                A+
              </button>
              <button
                type="button"
                title="Default font size"
                className="rounded px-2 py-1 text-[12px] hover:bg-white/10"
                onClick={() => applyFont(1)}
              >
                A
              </button>
              <button
                type="button"
                title="Decrease font size"
                className="rounded px-2 py-1 text-[12px] hover:bg-white/10"
                onClick={() => applyFont(fontScale - 0.1)}
              >
                A-
              </button>
              <button
                type="button"
                className="ml-1 rounded px-2 py-1 text-[12px] text-amber-200 hover:bg-white/10"
                onClick={toggleLanguage}
                title={language === "hi" ? "Switch to English" : "हिंदी में देखें"}
                aria-label={language === "hi" ? "Switch to English" : "Switch to Hindi"}
                aria-pressed={language === "hi"}
              >
                {language === "hi" ? "English" : "हिंदी"}
              </button>
            </div>
          </div>
        </div>
      </nav>
      <div id="main_content" />
    </header>
  );
}
