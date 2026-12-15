import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { RotatingEarth } from "../components/site/RotatingEarth";
import { HOME_SLIDES, HOME_TILES, type HomeTile } from "../data/officialHome";
import { OFFICIAL } from "../data/site";
import { useSiteContent } from "../lib/content";
import { useAccessibility } from "../lib/accessibility";
import { useLanguage } from "../lib/i18n";

const SLIDE_INTERVAL = 5000;

/* ------------------------------------------------------------------ carousel */

function OfficialCarousel() {
  const { t } = useLanguage();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();
  const { settings } = useAccessibility();
  const stopMotion = settings.features["no-videos"];
  const slide = HOME_SLIDES[index];

  useEffect(() => {
    if (paused || reduce || stopMotion) return;
    const timer = window.setTimeout(
      () => setIndex((value) => (value + 1) % HOME_SLIDES.length),
      SLIDE_INTERVAL,
    );
    return () => window.clearTimeout(timer);
  }, [index, paused, reduce, stopMotion]);

  const move = (step: number) =>
    setIndex((value) => (value + step + HOME_SLIDES.length) % HOME_SLIDES.length);

  return (
    <section
      aria-roledescription="carousel"
      aria-label={t("ISSDC mission slides")}
      className="relative w-full bg-black"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div className="relative mx-auto w-full max-w-[1440px] overflow-hidden">
        <div className="relative aspect-[1092/277] w-full overflow-hidden bg-black">
          <motion.img
            key={slide.image}
            src={slide.image}
            alt={slide.caption}
            initial={{ opacity: 0.2 }}
            animate={{ opacity: 1 }}
            transition={{ duration: reduce ? 0 : 0.5, ease: "easeOut" }}
            className="absolute inset-0 h-full w-full object-cover"
            loading={index === 0 ? "eager" : "lazy"}
          />

          <Link
            to={slide.to}
            aria-label={`${t("Open")} ${t(slide.caption)}`}
            className="absolute inset-0 z-10"
          />

          <button
            type="button"
            onClick={() => move(-1)}
            aria-label={t("Previous slide")}
            className="absolute left-2 top-1/2 z-20 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-black/25 text-white/80 transition-colors hover:bg-black/60 hover:text-white sm:left-4 sm:h-12 sm:w-12"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
          <button
            type="button"
            onClick={() => move(1)}
            aria-label={t("Next slide")}
            className="absolute right-2 top-1/2 z-20 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-black/25 text-white/80 transition-colors hover:bg-black/60 hover:text-white sm:right-4 sm:h-12 sm:w-12"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        </div>

        <div className="bg-black py-3 text-center">
          <Link
            to={slide.to}
            className="font-site text-[19px] font-medium text-[#37d67a] transition-colors hover:text-[#74efa9] sm:text-[22px]"
          >
            {t(slide.caption)}
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------- mission tiles */

function OfficialMissionTile({ tile }: { tile: HomeTile }) {
  const { t } = useLanguage();
  const className = "group flex h-full flex-col";
  const content = (
    <>
      <h3 className="text-center font-site text-[21px] font-normal leading-snug text-[#FFC0CB] transition-colors group-hover:text-white sm:text-[23px] lg:text-[24px]">
        {t(tile.name)}
      </h3>
      <div className="mx-auto mt-3 h-[200px] w-[200px] overflow-hidden rounded-[42px] bg-black sm:h-[220px] sm:w-[220px] sm:rounded-[46px] lg:h-[240px] lg:w-[240px] lg:rounded-[50px]">
        <img
          src={tile.image}
          alt={t(tile.name)}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.12]"
          loading="lazy"
        />
      </div>
      <p
        className={
          (tile.centeredDescription ? "text-center " : "text-left sm:text-justify ") +
          "mt-5 text-[15px] leading-relaxed text-[#4fd1d9] sm:text-[16px]"
        }
      >
        {t(tile.description)}
      </p>
      <div className="mt-auto pt-4">
        <span className="inline-flex items-center gap-1.5 rounded bg-[#17a2b8] px-3 py-1.5 text-[13px] font-normal text-white transition-colors group-hover:bg-[#138496]">
          {t("View details")}
          <ArrowRight className="h-3.5 w-3.5" />
        </span>
      </div>
    </>
  );

  if (tile.external) {
    return (
      <a
        href={tile.to}
        target="_blank"
        rel="noopener noreferrer"
        className={className}
      >
        {content}
      </a>
    );
  }

  return (
    <Link to={tile.to} className={className}>
      {content}
    </Link>
  );
}

/* ------------------------------------------------------------- announcements */

function OfficialAnnouncements() {
  const { t } = useLanguage();
  const { announcements, loading } = useSiteContent();
  return (
    <section className="mx-auto mt-12 w-full max-w-[1140px] px-4 pb-2 sm:px-6">
      <div className="list-group overflow-hidden rounded border border-[#dfe3e6] bg-white text-[#212529] shadow-[0_16px_45px_rgba(0,0,0,0.35)]">
        <h5 className="border-b border-[#dfe3e6] px-4 py-3 text-center font-site text-[18px] font-medium text-[#1a8a3c] sm:text-[19px]">
          {t("Announcements / Upcoming Events")}
        </h5>

        {loading && (
          <div className="border-b border-[#e6e9ec] px-4 py-6 text-center font-site text-[13px] text-[#6c757d]">
            Loading announcements…
          </div>
        )}

        {announcements.slice(0, 8).map((item) => (
          <div key={item.id} className="border-b border-[#e6e9ec] px-4 py-3">
            <p className="font-site text-[14px] leading-relaxed">
              {t(item.summary)}{" "}
              <a
                href={item.href}
                target={item.href.startsWith("http") ? "_blank" : undefined}
                rel={item.href.startsWith("http") ? "noopener noreferrer" : undefined}
                className="text-[#0b63b8] underline-offset-2 hover:underline"
              >
                {t("Read the announcement")}
              </a>
            </p>
            <p className="mt-1 text-right font-site text-[11.5px] italic text-[#6c757d]">
              {t("Posted on:")} {new Date(item.date).toLocaleDateString("en-GB").split("/").join("-")}
            </p>
          </div>
        ))}

        <div className="px-4 py-2.5 text-right">
          <a
            href={`${OFFICIAL.issdc}/archive_announcements.html`}
            target="_blank"
            rel="noopener noreferrer"
            className="font-site text-[13px] text-[#0b63b8] hover:underline"
          >
            {t("More")}
          </a>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------------- page */

export function HomePage() {
  const { t } = useLanguage();
  return (
    <div className="relative overflow-hidden font-site">
      <RotatingEarth />
      <div className="relative z-10">
        <OfficialCarousel />

        <section className="mx-auto w-full max-w-[1140px] px-4 sm:px-6">
          <h2 className="mt-10 text-left font-site text-[22px] font-normal text-[#FFC0CB] sm:text-[26px] lg:text-[28px]">
            {t("Indian Space Science Data Center (ISSDC)")}
          </h2>

          <ul className="mt-5 list-disc space-y-2.5 pl-6 text-left text-[15.5px] leading-relaxed text-[#4fd1d9] sm:text-justify sm:text-[16.5px]">
            <li>
              {t("ISSDC is the primary data center for the payload data archives of Indian Space Science Missions.")}
            </li>
            <li>
              {t(
                "This data center, located at the IDSN campus in Bangalore, is responsible for the Ingest, Processing, Archive, and Dissemination of the payload data and related ancillary data for Space Science missions like Chandrayaan-1, Mars Orbiter Mission, Astrosat, etc.",
              )}
            </li>
            <li>
              {t(
                "The primary users of this facility will be the principal investigators of the science payloads. In addition to them, the data will be made accessible to scientists from other institutions and also to the general public.",
              )}
            </li>
          </ul>

          <div className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {HOME_TILES.map((tile) => (
              <OfficialMissionTile key={tile.name} tile={tile} />
            ))}
          </div>
        </section>

        <OfficialAnnouncements />

        <div className="h-12" aria-hidden="true" />
      </div>
    </div>
  );
}
