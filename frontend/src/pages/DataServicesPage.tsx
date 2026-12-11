import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Database,
  FileText,
  GraduationCap,
  Layers,
  Lock,
  Search,
  Server,
  ShieldCheck,
  Telescope,
  Unlock,
  Users,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { FAQS, OFFICIAL, PILLARS } from "../data/site";
import {
  Accordion,
  InlineNotice,
  PageHero,
  Reveal,
  SectionHeading,
  SegmentedTabs,
  StatusPill,
} from "../components/site/ui";

const SERVICES = [
  {
    name: "PRADAN",
    tag: "Primary data portal",
    description:
      "ISSDC's web application for searching, browsing and downloading archived mission data, with single sign-on across hosted datasets and bulk download for selected missions.",
    href: OFFICIAL.pradan,
    icon: Database,
    accent: "teal" as const,
  },
  {
    name: "ISDA",
    tag: "Long-term archive",
    description:
      "The ISRO Science Data Archive preserves science data from Indian space missions using Planetary Data System (PDS) standards and IPDA guidelines.",
    href: OFFICIAL.isda,
    icon: Layers,
    accent: "blue" as const,
  },
  {
    name: "CHBrowse",
    tag: "Chandrayaan-1 browser",
    description:
      "A dedicated browser for exploring and downloading Chandrayaan-1 lunar data products and supporting documentation.",
    href: OFFICIAL.chBrowse,
    icon: Search,
    accent: "blue" as const,
  },
  {
    name: "MOM data services",
    tag: "Mars archive",
    description:
      "Browse Mars Orbiter Mission products, including imagery and atmospheric measurements, through the mission's data interface.",
    href: OFFICIAL.momBrowse,
    icon: Telescope,
    accent: "saffron" as const,
  },
  {
    name: "AstroSat data access",
    tag: "Astronomy",
    description:
      "Access AstroSat payload data and proposal resources through PRADAN, the AstroSat proposal system and supporting tools.",
    href: OFFICIAL.pradanAs1,
    icon: Telescope,
    accent: "teal" as const,
  },
  {
    name: "XPoSat data access",
    tag: "X-ray polarimetry",
    description:
      "Browse XPoSat observations and proposal information through PRADAN and the XPoSat payload portal.",
    href: OFFICIAL.pradanXpo,
    icon: Database,
    accent: "blue" as const,
  },
];

const AUDIENCE_GUIDE = {
  Students: {
    icon: GraduationCap,
    title: "Start with context, then explore",
    body: "Begin with GYAAN learning pathways and mission explainers. When you are ready, use mission pages and public documentation to understand data products. Some downloads require a PRADAN account or proposal approval.",
    links: [
      { label: "Explore GYAAN", to: "/gyaan" },
      { label: "Student dashboard", to: "/portal/student" },
    ],
  },
  Researchers: {
    icon: Users,
    title: "Check the proposal and access route",
    body: "Each mission has its own proposal or data-access process. Read the payload handbook, data guidelines and announcement of opportunity before requesting products. PRADAN provides the main retrieval route for archived data.",
    links: [
      { label: "Research & collaboration", to: "/research" },
      { label: "Scientist dashboard", to: "/portal/scientist" },
    ],
  },
  "General public": {
    icon: BookOpen,
    title: "Mission information is open to everyone",
    body: "Public mission pages, brochures, posters and selected image products can be browsed without an account. For research-grade data, follow the mission-specific access conditions described in the archive documentation.",
    links: [
      { label: "Browse missions", to: "/missions" },
      { label: "Document archive", to: "/documents" },
    ],
  },
} as const;

const AUDIENCE_OPTIONS = ["Students", "Researchers", "General public"] as const;

const PRODUCT_LEVELS = [
  {
    level: "Level 0",
    name: "Raw / packet data",
    body: "Reconstructed instrument telemetry with minimal processing. Primarily for instrument teams and calibration work.",
    access: "Restricted",
  },
  {
    level: "Level 1",
    name: "Calibrated products",
    body: "Basic radiometric and geometric calibration applied; often the starting point for scientific analysis.",
    access: "Mission-dependent",
  },
  {
    level: "Level 2",
    name: "Derived science products",
    body: "Higher-level quantities such as maps, spectra, light curves and atmospheric retrievals.",
    access: "Often public",
  },
  {
    level: "Level 3",
    name: "Analysis-ready / mosaics",
    body: "Combined or resampled products intended for direct scientific or educational use.",
    access: "Varies",
  },
];

const ACCESS_STEPS = [
  {
    title: "Identify the mission and instrument",
    body: "Use the mission archive to find the payload and the type of observation you need.",
  },
  {
    title: "Read the documentation",
    body: "Payload handbooks and data guides describe product levels, formats, calibration and caveats.",
  },
  {
    title: "Choose the access route",
    body: "Use PRADAN, ISDA, a mission-specific browser or a proposal system depending on the dataset.",
  },
  {
    title: "Sign in or request access",
    body: "Some products are open; others need a PRADAN account, proposal approval or a defined lock-in period.",
  },
  {
    title: "Download, use and cite",
    body: "Follow the mission's data usage guidelines and acknowledge ISSDC/ISRO and the instrument team.",
  },
];

export function DataServicesPage() {
  const [audience, setAudience] = useState<(typeof AUDIENCE_OPTIONS)[number]>("Students");
  const guide = AUDIENCE_GUIDE[audience];
  const GuideIcon = guide.icon;

  return (
    <div>
      <PageHero
        eyebrow="Data & services"
        title={
          <>
            From observation
            <span className="block text-sci-300">to analysis-ready data.</span>
          </>
        }
        description={
          <p>
            ISSDC acquires, processes, archives and disseminates data from Indian space science missions. This page
            maps the services, the access routes and the standards that make the archive usable.
          </p>
        }
        crumbs={[{ label: "Data & Services" }]}
        actions={
          <>
            <a href={OFFICIAL.pradan} target="_blank" rel="noopener noreferrer" className="btn-primary">
              Open PRADAN <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
            <Link to="/documents" className="btn-ghost">
              Data guides & handbooks
            </Link>
          </>
        }
        aside={
          <div className="site-panel p-5">
            <p className="site-eyebrow">Before you download</p>
            <h2 className="mt-1.5 font-site text-[17px] font-semibold text-white">Access is mission-specific</h2>
            <ul className="mt-3 space-y-2">
              {[
                "Some data is openly browsable.",
                "Some requires a PRADAN sign-in.",
                "Some needs proposal approval or a lock-in period.",
                "Usage guidelines apply to every product.",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2 text-[11px] leading-relaxed text-slate-400">
                  <CheckCircle2 className="mt-0.5 h-3 w-3 shrink-0 text-teal-300" />
                  {item}
                </li>
              ))}
            </ul>
            <a
              href={OFFICIAL.contact}
              target="_blank"
              rel="noopener noreferrer"
              className="site-link-arrow mt-4 text-[10.5px]"
            >
              Ask the official data center <ArrowUpRight className="h-3 w-3" />
            </a>
          </div>
        }
      />

      {/* services */}
      <section className="site-container py-12 sm:py-14">
        <SectionHeading
          eyebrow="Services"
          title="The routes into the archive"
          description="Each service serves a different need. The same mission can appear in more than one place depending on the product and access conditions."
        />
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((service, index) => {
            const Icon = service.icon;
            const accent =
              service.accent === "teal"
                ? "border-teal-400/20 bg-teal-400/10 text-teal-300"
                : service.accent === "saffron"
                  ? "border-saffron-400/20 bg-saffron-400/10 text-saffron-300"
                  : "border-sci-400/20 bg-sci-500/10 text-sci-300";
            return (
              <Reveal key={service.name} delay={index * 0.04}>
                <a
                  href={service.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group card-hover flex h-full flex-col rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className={`grid h-10 w-10 place-items-center rounded-xl border ${accent}`}>
                      <Icon className="h-[18px] w-[18px]" />
                    </span>
                    <StatusPill tone="neutral">{service.tag}</StatusPill>
                  </div>
                  <p className="mt-3 font-site text-[15px] font-semibold text-white">{service.name}</p>
                  <p className="mt-1.5 flex-1 text-[11.5px] leading-relaxed text-slate-400">{service.description}</p>
                  <span className="mt-3 flex items-center gap-1.5 text-[10.5px] font-semibold text-sci-300">
                    Open service
                    <ArrowUpRight className="h-3 w-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </span>
                </a>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* audience guide */}
      <section className="border-y border-white/[0.06] bg-[#030a13]/50">
        <div className="site-container py-12 sm:py-14">
          <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
            <div>
              <SectionHeading
                eyebrow="Choose your route"
                title="Where to begin depends on who you are"
                description="The archive serves principal investigators, scientists, students and the public with different levels of access."
              />
              <div className="mt-4">
                <SegmentedTabs options={AUDIENCE_OPTIONS} value={audience} onChange={setAudience} />
              </div>
            </div>
            <div className="rounded-2xl border border-white/[0.08] bg-navy-900/60 p-5 sm:p-6">
              <div className="flex items-start gap-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-teal-400/20 bg-teal-400/10 text-teal-300">
                  <GuideIcon className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-site text-[17px] font-semibold text-white">{guide.title}</p>
                  <p className="mt-1.5 text-[12px] leading-relaxed text-slate-400">{guide.body}</p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {guide.links.map((link) => (
                  <Link key={link.to} to={link.to} className="btn-ghost py-2 text-[11.5px]">
                    {link.label} <ArrowRight className="h-3 w-3" />
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* access steps */}
      <section className="site-container py-12 sm:py-14">
        <SectionHeading
          eyebrow="Access workflow"
          title="Five steps from question to dataset"
          description="A general route for new users. Always confirm the current process on the official mission page or PRADAN."
        />
        <div className="mt-6 grid gap-3 md:grid-cols-2 lg:grid-cols-5">
          {ACCESS_STEPS.map((step, index) => (
            <Reveal key={step.title} delay={index * 0.04}>
              <div className="relative h-full rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4">
                <span className="font-mono text-[10px] font-semibold tracking-[0.16em] text-teal-300">
                  0{index + 1}
                </span>
                <p className="mt-2 text-[12px] font-semibold leading-snug text-white">{step.title}</p>
                <p className="mt-1.5 text-[10.5px] leading-relaxed text-slate-500">{step.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* product levels */}
      <section className="border-y border-white/[0.06] bg-[#030a13]/50">
        <div className="site-container py-12 sm:py-14">
          <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
            <div>
              <SectionHeading
                eyebrow="Understanding products"
                title="What data product levels mean"
                description="Specific definitions vary by mission. These are common conventions used across planetary and space science archives."
              />
              <div className="mt-5 overflow-hidden rounded-2xl border border-white/[0.08]">
                <div className="hidden grid-cols-[110px_1fr_120px] gap-4 border-b border-white/[0.08] bg-white/[0.04] px-4 py-2.5 font-mono text-[8.5px] uppercase tracking-[0.14em] text-slate-500 sm:grid">
                  <span>Level</span>
                  <span>Description</span>
                  <span>Typical access</span>
                </div>
                {PRODUCT_LEVELS.map((product) => (
                  <div
                    key={product.level}
                    className="grid gap-2 border-b border-white/[0.06] px-4 py-3 last:border-0 sm:grid-cols-[110px_1fr_120px] sm:items-center sm:gap-4"
                  >
                    <div>
                      <span className="font-mono text-[10px] font-semibold text-sci-200">{product.level}</span>
                      <span className="ml-2 text-[10px] text-slate-500 sm:ml-0 sm:mt-0.5 sm:block">{product.name}</span>
                    </div>
                    <p className="text-[11px] leading-relaxed text-slate-400">{product.body}</p>
                    <div className="sm:text-right">
                      <span className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[9px] text-slate-400">
                        {product.access}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <Reveal delay={0.06}>
              <div className="site-panel h-full p-5">
                <p className="site-eyebrow">Archive lifecycle</p>
                <h3 className="mt-1.5 font-site text-[18px] font-semibold text-white">What happens to the data</h3>
                <div className="mt-4 space-y-3">
                  {PILLARS.map((pillar, index) => (
                    <div key={pillar.key} className="flex gap-3">
                      <span className="flex flex-col items-center">
                        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-sci-400/25 bg-sci-500/10 font-mono text-[9px] text-sci-200">
                          {index + 1}
                        </span>
                        {index < PILLARS.length - 1 && <span className="my-1 w-px flex-1 bg-white/10" />}
                      </span>
                      <div className={index < PILLARS.length - 1 ? "pb-1" : ""}>
                        <p className="text-[11.5px] font-semibold text-slate-100">{pillar.title}</p>
                        <p className="mt-0.5 text-[10.5px] leading-relaxed text-slate-500">{pillar.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-4 rounded-xl border border-white/[0.08] bg-white/[0.025] p-3">
                  <p className="flex items-center gap-2 text-[10.5px] font-semibold text-slate-200">
                    <ShieldCheck className="h-3.5 w-3.5 text-teal-300" /> Standards
                  </p>
                  <p className="mt-1 text-[10px] leading-relaxed text-slate-500">
                    PDS conventions, IPDA guidance and documented metadata support long-term preservation and reuse.
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* access conditions + faq */}
      <section className="site-container py-12 sm:py-14">
        <div className="grid gap-9 lg:grid-cols-[0.85fr_1.15fr] lg:gap-12">
          <div>
            <SectionHeading
              eyebrow="Access & use"
              title="What you should know before downloading"
              description="A short checklist for a smooth experience with the archive."
            />
            <div className="mt-5 space-y-2.5">
              {[
                {
                  icon: Unlock,
                  title: "Open resources",
                  body: "Mission overviews, brochures, posters and some documentation are openly available.",
                },
                {
                  icon: Lock,
                  title: "Account-based access",
                  body: "PRADAN and mission tools may require sign-in; proposal-based data may need scientific approval.",
                },
                {
                  icon: FileText,
                  title: "Usage guidelines",
                  body: "Every dataset carries usage and acknowledgement expectations. Read them before publishing.",
                },
                {
                  icon: Server,
                  title: "Large downloads",
                  body: "Selected archives support bulk download. Check sizes and formats in the data guide first.",
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="flex items-start gap-3 rounded-xl border border-white/[0.08] bg-white/[0.025] p-3.5"
                  >
                    <Icon className="mt-0.5 h-4 w-4 shrink-0 text-teal-300" />
                    <div>
                      <p className="text-[11.5px] font-semibold text-slate-100">{item.title}</p>
                      <p className="mt-0.5 text-[10.5px] leading-relaxed text-slate-500">{item.body}</p>
                    </div>
                  </div>
                );
              })}
            </div>
            <InlineNotice tone="warning" className="mt-4" icon={<ShieldCheck className="h-4 w-4" />}>
              This concept site does not host or mirror mission data. All downloads open the official ISSDC service.
            </InlineNotice>
          </div>

          <div className="site-panel p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="site-eyebrow">Help</p>
                <h3 className="mt-1.5 font-site text-[19px] font-semibold text-white">Frequently asked questions</h3>
              </div>
              <Link to="/contact" className="site-link-arrow text-[10.5px]">
                Contact <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            <div className="mt-4">
              <Accordion items={FAQS} />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
