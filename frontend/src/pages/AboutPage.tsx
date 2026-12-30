import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  Cpu,
  Database,
  Globe2,
  HardDrive,
  Layers,
  MapPin,
  Network,
  ShieldCheck,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";
import { CONTACT, OFFICIAL, PILLARS } from "../data/site";
import { useSiteContent } from "../lib/content";
import { InlineNotice, PageHero, Reveal, SectionHeading, StatusPill } from "../components/site/ui";

const CAPABILITIES = [
  {
    icon: Cpu,
    title: "High computation",
    body: "Processing pipelines that turn raw payload telemetry into calibrated, science-ready products.",
  },
  {
    icon: HardDrive,
    title: "High-capacity storage",
    body: "Long-term archival of mission data, documentation and ancillary products for future reuse.",
  },
  {
    icon: Network,
    title: "High-bandwidth network",
    body: "Secure connectivity for data transfer between mission operations, science teams and users.",
  },
  {
    icon: ShieldCheck,
    title: "Secure hosting",
    body: "Resilient, scalable hosting for a variety of applications supporting planetary and space science.",
  },
];

const AUDIENCES = [
  {
    icon: Users,
    title: "Principal investigators",
    body: "The primary users of the facility: payload teams who need calibrated data, documentation and analysis support.",
  },
  {
    icon: Globe2,
    title: "Scientific community",
    body: "Researchers from other institutions can access archived products through PRADAN, ISDA and mission browsers.",
  },
  {
    icon: Database,
    title: "Students & public",
    body: "Mission information, explainers and selected public data make the archive approachable beyond specialist teams.",
  },
];

const MILESTONES = [
  { year: "2008", title: "Chandrayaan-1 archive", body: "India's first lunar mission establishes a lasting planetary data archive." },
  { year: "2011", title: "Megha-Tropiques & YouthSat", body: "Earth-science and student-built mission data join the center's portfolio." },
  { year: "2014", title: "Mars Orbiter Mission", body: "Data from India's first interplanetary mission is archived and served." },
  { year: "2015", title: "AstroSat", body: "The multi-wavelength observatory begins producing data for the astronomy community." },
  { year: "2023", title: "Chandrayaan-3 & Aditya-L1", body: "Lunar surface science and continuous solar observation expand the archive." },
  { year: "2024", title: "XPoSat", body: "India's first dedicated X-ray polarimetry mission adds a new data stream." },
];

export function AboutPage() {
  const { missions } = useSiteContent();
  return (
    <div>
      <PageHero
        eyebrow="About the center"
        title={
          <>
            The data center behind India&rsquo;s
            <span className="block text-sci-300">space science missions.</span>
          </>
        }
        description={
          <p>
            The Indian Space Science Data Center (ISSDC) provides data ingestion, processing, archival and
            dissemination services to the global science community for the science missions of ISRO. It is located at
            the Indian Deep Space Network (IDSN) Byalalu campus of ISTRAC/ISRO.
          </p>
        }
        crumbs={[{ label: "About ISSDC" }]}
        actions={
          <>
            <Link to="/data" className="btn-primary">
              Explore data services <ArrowRight className="h-4 w-4" />
            </Link>
            <a href={OFFICIAL.about} target="_blank" rel="noopener noreferrer" className="btn-ghost">
              Official about page <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </>
        }
        aside={
          <div className="site-panel overflow-hidden">
            <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-3">
              <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-slate-500">At a glance</span>
              <StatusPill tone="teal" dot>
                Operational archive
              </StatusPill>
            </div>
            <dl className="grid grid-cols-2 gap-px bg-white/[0.06]">
              {[
                { label: "Location", value: "Byalalu, Bengaluru" },
                { label: "Parent body", value: "ISTRAC / ISRO" },
                { label: "Missions listed", value: String(missions.length) },
                { label: "Archive lifecycle", value: "4 stages" },
              ].map((item) => (
                <div key={item.label} className="bg-navy-900 p-4">
                  <dt className="font-mono text-[8.5px] uppercase tracking-[0.14em] text-slate-500">{item.label}</dt>
                  <dd className="mt-1.5 font-site text-[13.5px] font-semibold text-white">{item.value}</dd>
                </div>
              ))}
            </dl>
            <div className="px-4 py-3">
              <p className="flex items-start gap-2 text-[10.5px] leading-relaxed text-slate-500">
                <MapPin className="mt-0.5 h-3 w-3 shrink-0 text-teal-300" />
                IDSN Byalalu campus, near Chandrappa Circle, Bengaluru 562130.
              </p>
            </div>
          </div>
        }
      />

      {/* mandate */}
      <section className="site-container py-12 sm:py-14">
        <div className="grid gap-9 lg:grid-cols-[1.1fr_0.9fr] lg:gap-12">
          <div>
            <SectionHeading
              eyebrow="Mandate"
              title="One home for mission data, documentation and long-term reuse"
              description="ISSDC is designed to support all planetary, lunar and space science missions of ISRO, with an architecture that stays scalable and resilient as missions accumulate."
            />
            <div className="site-prose mt-5">
              <p>
                The center covers the complete data lifecycle: acquiring payload and ancillary data, converting it into
                usable products, preserving it for the long term, and making it available to the science community.
              </p>
              <p>
                Its multi-layered architecture is built around the varied dimensions of mission requirements. Each layer
                is scalable, resilient and flexible enough to serve current and future planetary and space science
                missions.
              </p>
              <p>
                The primary users of the facility are the principal investigators of science payloads. In addition, data
                is made accessible to scientists from other institutions and to the general public.
              </p>
            </div>
            <InlineNotice tone="info" className="mt-5" icon={<ShieldCheck className="h-4 w-4" />}>
              Institutional text on this page is adapted from the official ISSDC About page. Always verify current
              service availability on{" "}
              <a href={OFFICIAL.issdc} target="_blank" rel="noopener noreferrer" className="underline">
                issdc.gov.in
              </a>
              .
            </InlineNotice>
          </div>

          <Reveal delay={0.08}>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {CAPABILITIES.map((capability) => {
                const Icon = capability.icon;
                return (
                  <div
                    key={capability.title}
                    className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4 transition-colors hover:border-sci-400/25 hover:bg-white/[0.04]"
                  >
                    <span className="grid h-9 w-9 place-items-center rounded-xl border border-sci-400/20 bg-sci-500/10 text-sci-300">
                      <Icon className="h-4 w-4" />
                    </span>
                    <p className="mt-3 font-site text-[13px] font-semibold text-white">{capability.title}</p>
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-400">{capability.body}</p>
                  </div>
                );
              })}
            </div>
          </Reveal>
        </div>
      </section>

      {/* lifecycle */}
      <section className="border-y border-white/[0.06] bg-[#030a13]/50">
        <div className="site-container py-12 sm:py-14">
          <SectionHeading
            eyebrow="The archive lifecycle"
            title="From instrument telemetry to open science"
            description="Each stage adds context, quality and usability — while preserving the original observation."
          />
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {PILLARS.map((pillar, index) => (
              <Reveal key={pillar.key} delay={index * 0.05}>
                <div className="group relative h-full overflow-hidden rounded-2xl border border-white/[0.08] bg-navy-900/60 p-5">
                  <span className="font-mono text-[10px] font-semibold tracking-[0.16em] text-teal-300">
                    0{index + 1}
                  </span>
                  <p className="mt-3 font-site text-[16px] font-semibold text-white">{pillar.title}</p>
                  <p className="mt-1.5 text-[11.5px] leading-relaxed text-slate-400">{pillar.description}</p>
                  <span className="absolute bottom-0 left-5 right-5 h-px bg-gradient-to-r from-sci-500/50 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* audiences */}
      <section className="site-container py-12 sm:py-14">
        <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
          <SectionHeading
            eyebrow="Who it serves"
            title="Built for science teams, open to the community"
            description="Access conditions vary by mission and product, but the center's purpose is consistent: make Indian space science data usable and reusable."
          />
          <div className="space-y-2.5">
            {AUDIENCES.map((audience, index) => {
              const Icon = audience.icon;
              return (
                <Reveal key={audience.title} delay={index * 0.05}>
                  <div className="flex items-start gap-3.5 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-teal-400/20 bg-teal-400/10 text-teal-300">
                      <Icon className="h-[18px] w-[18px]" />
                    </span>
                    <div>
                      <p className="text-[13px] font-semibold text-white">{audience.title}</p>
                      <p className="mt-1 text-[11.5px] leading-relaxed text-slate-400">{audience.body}</p>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* milestones + location */}
      <section className="border-y border-white/[0.06] bg-[#030a13]/50">
        <div className="site-container grid gap-9 py-12 sm:py-14 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <SectionHeading
              eyebrow="Selected milestones"
              title="A growing scientific record"
              description="Launch dates are taken from official mission information. This is a selected timeline, not a complete institutional history."
            />
            <ol className="mt-6 space-y-0">
              {MILESTONES.map((milestone, index) => (
                <li key={milestone.year} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <span className="grid h-10 w-14 shrink-0 place-items-center rounded-lg border border-sci-400/20 bg-sci-500/10 font-mono text-[11px] font-semibold text-sci-200">
                      {milestone.year}
                    </span>
                    {index < MILESTONES.length - 1 && <span className="my-1 w-px flex-1 bg-white/10" />}
                  </div>
                  <div className={index < MILESTONES.length - 1 ? "pb-5" : ""}>
                    <p className="text-[12.5px] font-semibold text-slate-100">{milestone.title}</p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">{milestone.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <Reveal delay={0.06}>
            <div className="site-panel overflow-hidden">
              <div className="relative h-36 overflow-hidden border-b border-white/[0.08]">
                <img
                  src="/issdc/images/home/idsn_1.5.jpg"
                  alt="Indian Deep Space Network campus illustration"
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#030a13] via-transparent to-transparent" />
                <div className="on-image absolute bottom-3 left-4">
                  <StatusPill tone="teal">IDSN Byalalu campus</StatusPill>
                </div>
              </div>
              <div className="p-5">
                <div className="flex items-start gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-teal-400/20 bg-teal-400/10 text-teal-300">
                    <Building2 className="h-[18px] w-[18px]" />
                  </span>
                  <div>
                    <p className="font-site text-[15px] font-semibold text-white">Where the archive lives</p>
                    <p className="mt-1 text-[11.5px] leading-relaxed text-slate-400">
                      ISSDC shares the Indian Deep Space Network campus at Byalalu with ISTRAC/ISRO — connecting mission
                      operations with long-term science data services.
                    </p>
                  </div>
                </div>
                <div className="mt-4 space-y-1.5 rounded-xl border border-white/[0.08] bg-white/[0.025] p-3.5 text-[11px] leading-relaxed text-slate-400">
                  {CONTACT.address.map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                </div>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <Link to="/contact" className="btn-ghost py-2 text-[11.5px]">
                    Contact & help
                  </Link>
                  <a
                    href={OFFICIAL.isda}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-ghost py-2 text-[11.5px]"
                  >
                    ISDA <ArrowUpRight className="h-3 w-3" />
                  </a>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* standards */}
      <section className="site-container py-12 sm:py-14">
        <div className="grid gap-4 lg:grid-cols-3">
          {[
            {
              icon: Layers,
              title: "PDS standards",
              body: "Products are organised with Planetary Data System conventions so labels, formats and documentation remain understandable over time.",
            },
            {
              icon: Database,
              title: "IPDA guidelines",
              body: "Long-term preservation practices follow International Planetary Data Alliance guidance for archive quality and interoperability.",
            },
            {
              icon: CheckCircle2,
              title: "Documented access",
              body: "Mission pages, handbooks and data guides explain product levels, usage conditions and the route to the archive.",
            },
          ].map((item, index) => {
            const Icon = item.icon;
            return (
              <Reveal key={item.title} delay={index * 0.05}>
                <div className="h-full rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5">
                  <Icon className="h-5 w-5 text-teal-300" />
                  <p className="mt-3 font-site text-[14px] font-semibold text-white">{item.title}</p>
                  <p className="mt-1.5 text-[11.5px] leading-relaxed text-slate-400">{item.body}</p>
                </div>
              </Reveal>
            );
          })}
        </div>
        <div className="mt-8 flex flex-col items-start justify-between gap-3 rounded-2xl border border-teal-400/15 bg-teal-500/[0.06] p-5 sm:flex-row sm:items-center">
          <div>
            <p className="font-site text-[15px] font-semibold text-white">Looking for a specific dataset?</p>
            <p className="mt-0.5 text-[11.5px] text-slate-400">
              Start with the mission, then follow the access route to PRADAN, ISDA or a mission browser.
            </p>
          </div>
          <Link to="/data" className="btn-teal shrink-0 py-2 text-[12px]">
            Data & services <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>
    </div>
  );
}
