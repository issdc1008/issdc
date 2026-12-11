import { Link } from "react-router-dom";
import { OFFICIAL } from "../../data/site";
import { useLanguage } from "../../lib/i18n";
import { lastUpdatedEnglish, lastUpdatedHindi } from "../../lib/lastUpdated";

const MISSION_LINKS = [
  { label: "Home", to: "/" },
  { label: "Aditya-L1", to: "/missions/aditya-l1" },
  { label: "AstroSat", to: "/missions/astrosat" },
  { label: "Chandrayaan-1", to: "/missions/chandrayaan-1" },
  { label: "Chandrayaan-2", to: "/missions/chandrayaan-2" },
  { label: "Chandrayaan-3", to: "/missions/chandrayaan-3" },
  { label: "MarsOrbiterMission(MOM)", to: "/missions/mars-orbiter-mission" },
  { label: "Megha-Tropiques", to: "/missions/megha-tropiques" },
];

const SITE_LINKS = [
  { label: "XpoSat", to: "/missions/xposat" },
  { label: "Youthsat", to: "/missions/youthsat" },
  { label: "Upcoming Missions", to: "/missions" },
  { label: "Other Missions", to: "/missions" },
  { label: "ISDA", to: "/data" },
  { label: "About Us", to: "/about" },
  { label: "Contact Us", to: "/contact" },
  { label: "Feedback", to: "/contact" },
];

const POLICY_LINKS = [
  { label: "Site Map", href: `${OFFICIAL.issdc}/sitemap.html` },
  { label: "Hyperlinking Policy", href: `${OFFICIAL.issdc}/Hyperlinking_policy.html` },
  { label: "Privacy Policy", href: `${OFFICIAL.issdc}/privacy_policy.html` },
  { label: "Copyright Policy", href: `${OFFICIAL.issdc}/copyright.html` },
  { label: "Terms & Conditions", href: `${OFFICIAL.issdc}/terms_conditions.html` },
  { label: "Help", href: `${OFFICIAL.issdc}/help.html` },
];

function linkClass() {
  return "text-[#f2d36b] transition-colors hover:text-white hover:underline";
}

export function SiteFooter() {
  const { t } = useLanguage();
  // Computed on render: always today's date, no manual footer edits needed.
  const lastUpdatedEn = lastUpdatedEnglish();
  const lastUpdatedHi = lastUpdatedHindi();
  return (
    <footer data-theme="dark" className="footer-div mt-12 bg-[#33383C] text-slate-200">
      <div className="mx-auto w-full max-w-[1140px] px-4 py-9 sm:px-6">
        <div className="grid gap-8 text-left sm:grid-cols-2 lg:grid-cols-[1.05fr_1.05fr_auto]">
          <section>
            <ul className="space-y-1.5 font-site text-[13px]">
              {MISSION_LINKS.map((link) => (
                <li key={link.label}>
                  <Link to={link.to} className={linkClass()}>
                    {t(link.label)}
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <ul className="space-y-1.5 font-site text-[13px]">
              {SITE_LINKS.map((link) => (
                <li key={link.label}>
                  <Link to={link.to} className={linkClass()}>
                    {t(link.label)}
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section className="lg:text-right">
            <ul className="space-y-2 font-site text-[13px]">
              <li>
                <a
                  href={OFFICIAL.isro}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={linkClass()}
                >
                  ISRO
                </a>
              </li>
              <li>
                <a
                  href={OFFICIAL.istrac}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={linkClass()}
                >
                  ISTRAC
                </a>
              </li>
              <li>
                <a
                  href={OFFICIAL.india}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={t("Government of India")}
                  className="inline-block"
                >
                  <img
                    src="/issdc/images/logos/india_logo.jpg"
                    alt={t("Government of India")}
                    className="inline-block h-auto w-[126px] bg-white"
                    loading="lazy"
                  />
                </a>
              </li>
            </ul>
            <p className="mt-4 font-site text-[12px] text-slate-300">
              {t(lastUpdatedEn, lastUpdatedHi)}
            </p>
          </section>
        </div>

        <div className="mt-8 border-t border-white/10 pt-4 text-center">
          <p className="font-site text-[12px] leading-7 text-orange-300">
            |
            {POLICY_LINKS.map((link) => (
              <span key={link.label}>
                {" "}
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-1 transition-colors hover:text-orange-100 hover:underline"
                >
                  {t(link.label)}
                </a>
                |
              </span>
            ))}
          </p>
        </div>

        <div className="mt-3 text-center font-site text-[11.5px] text-slate-400">
          {t("Best viewed in Firefox 46/Chrome 53/IE 7.5 & above")}
        </div>
        <div className="mt-1 text-center font-site text-[11.5px] text-slate-400">
          {t("© 2008-2025 Copyright:")}{" "}
          <a
            href={OFFICIAL.istrac}
            target="_blank"
            rel="noopener noreferrer"
            className="text-orange-300 hover:text-orange-100 hover:underline"
          >
            ISTRAC
          </a>{" "}
          /{" "}
          <a
            href={OFFICIAL.isro}
            target="_blank"
            rel="noopener noreferrer"
            className="text-orange-300 hover:text-orange-100 hover:underline"
          >
            ISRO
          </a>
        </div>
      </div>
    </footer>
  );
}
