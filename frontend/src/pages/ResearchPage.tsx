import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Database,
  FileText,
  Layers,
  Moon,
  Orbit,
  Satellite,
  Sun,
  Telescope,
  Users,
  Waves,
} from "lucide-react";
import { Link } from "react-router-dom";
import { OFFICIAL, RESEARCH_AREAS } from "../data/site";
import { useSiteContent } from "../lib/content";
import { PageHero, Reveal, SectionHeading, StatusPill } from "../components/site/ui";

const ICONS = {
  moon: Moon,
  telescope: Telescope,
  sun: Sun,
  orbit: Orbit,
  waves: Waves,
  satellite: Satellite,
};

const PATHWAYS = [
  {
    icon: Users,
    title: "Principal investigator",
    body: "Payload teams work with ISSDC on ingestion, calibration, archive preparation and release of their data.",
    cta: "Data & services",
    to: "/data",
  },
  {
    icon: Telescope,
    title: "Collaborating scientist",
    body: "Scientists from other institutions can propose or request access to mission data for a defined research case.",
    cta: "Scientist dashboard",
    to: "/portal/scientist",
  },
  {
    icon: Layers,
    title: "Institutional collaboration",
    body: "Universities and laboratories can build long-term research programmes around archived mission data.",
    cta: "Contact & help",
    to: "/contact",
  },
  {
    icon: BookOpen,
    title: "Student research",
    body: "Students can begin with guided pathways, then explore public documentation and research questions.",
    cta: "GYAAN pathways",
    to: "/gyaan",
  },
];

const PROPOSAL_STEPS = [
  {
    title: "Define the science question",
    body: "Identify the mission, instrument and data products that can address your question.",
  },
  {
    title: "Check the announcement of opportunity",
    body: "Proposal cycles and eligibility vary by mission. Aditya-L1 and AstroSat, for example, publish their own calls.",
  },
  {
    title: "Prepare the proposal",
    body: "Follow the mission's proposal guide and include the required scientific and technical justification.",
  },
  {
    title: "Submit and track",
    body: "Use the mission's proposal system. The scientist dashboard shows how application status is tracked.",
  },
  {
    title: "Access and acknowledge",
    body: "Approved proposals receive access instructions. Follow the data usage guidelines in resulting work.",
  },
];

const OPPORTUNITIES = [
  {
    id: "OPP-AL1-01",
    title: "Aditya-L1 Announcement of Opportunity — First Cycle",
    mission: "Aditya-L1",
    type: "Announcement of opportunity",
    status: "Official document",
    detail: "First-cycle announcement, January 2026, Science Programme Office, ISRO HQ, Bengaluru.",
    url: "https://www.issdc.gov.in/docs/Aditya/AdityaL1_first_Cycle_AO.pdf",
  },
  {
    id: "OPP-AS1-02",
    title: "AstroSat Proposers Guide",
    mission: "AstroSat",
    type: "Proposal guide",
    status: "Official document",
    detail: "Version 1.2, 16 January 2018, prepared by the AstroSat Science Support Cell (ASSC), IUCAA, Pune.",
    url: "https://www.issdc.gov.in/docs/as1/AstroSat_proposers_guide_16jan2018.pdf",
  },
  {
    id: "OPP-XP-03",
    title: "XPoSat proposal portal",
    mission: "XPoSat",
    type: "Proposal portal",
    status: "Official portal",
    detail: "Check the official portal for current cycles, formats and deadlines.",
    url: OFFICIAL.xpps,
  },
];

export function ResearchPage() {
  const { publications } = useSiteContent();
  return (
    <div>
      <PageHero
        eyebrow="Research & collaboration"
        title={
          <>
            Science that starts
            <span className="block text-teal-300">with the archive.</span>
          </>
        }
        description={
          <p>
            ISSDC data supports lunar and planetary science, high-energy astrophysics, solar physics, Earth observation
            and archive engineering. Explore research themes, collaboration routes and the proposal process.
          </p>
        }
        crumbs={[{ label: "Research & Collaboration" }]}
        actions={
          <>
            <Link to="/portal/scientist" className="btn-teal">
              Scientist dashboard <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <a href={OFFICIAL.pradan} target="_blank" rel="noopener noreferrer" className="btn-ghost">
              PRADAN <ArrowUpRight className="h-3 w-3" />
            </a>
          </>
        }
        aside={
          <div className="grid grid-cols-2 gap-2">
            {[
              { value: String(RESEARCH_AREAS.length), label: "Research themes" },
              { value: String(publications.length), label: "Indexed papers" },
              { value: "PDS", label: "Archive standard" },
              { value: "ISDA", label: "Science archive" },
            ].map((stat) => (
              <div key={stat.label} className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4">
                <p className="font-site text-[19px] font-semibold text-white">{stat.value}</p>
                <p className="mt-0.5 font-mono text-[8px] uppercase tracking-[0.13em] text-slate-500">{stat.label}</p>
              </div>
            ))}
          </div>
        }
      />

      {/* research areas */}
      <section className="site-container py-12 sm:py-14">
        <SectionHeading
          eyebrow="Research themes"
          title="Six windows into the archive"
          description="Each theme connects a set of missions, instruments and data products to open scientific questions."
        />
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {RESEARCH_AREAS.map((area, index) => {
            const Icon = ICONS[area.icon];
            return (
              <Reveal key={area.title} delay={Math.min(index * 0.04, 0.2)}>
                <div className="group h-full rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5 transition-colors hover:border-sci-400/25 hover:bg-white/[0.04]">
                  <div className="flex items-start justify-between gap-3">
                    <span className="grid h-10 w-10 place-items-center rounded-xl border border-sci-400/20 bg-sci-500/10 text-sci-300">
                      <Icon className="h-[18px] w-[18px]" />
                    </span>
                    <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-slate-600">
                      0{index + 1}
                    </span>
                  </div>
                  <h3 className="mt-3 font-site text-[15px] font-semibold text-white">{area.title}</h3>
                  <p className="mt-1.5 text-[11.5px] leading-relaxed text-slate-400">{area.description}</p>
                  <div className="mt-3 flex flex-wrap gap-1">
                    {area.missions.map((mission) => {
                      const slug = mission.toLowerCase().replace(/\s+/g, "-");
                      const isLinked = ["chandrayaan-1", "chandrayaan-2", "chandrayaan-3", "astrosat", "xposat", "aditya-l1", "mars-orbiter-mission", "megha-tropiques"].includes(slug);
                      return isLinked ? (
                        <Link
                          key={mission}
                          to={`/missions/${slug}`}
                          className="rounded-full border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 text-[9px] text-slate-400 hover:border-sci-400/30 hover:text-sci-200"
                        >
                          {mission}
                        </Link>
                      ) : (
                        <span
                          key={mission}
                          className="rounded-full border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 text-[9px] text-slate-500"
                        >
                          {mission}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* pathways */}
      <section className="border-y border-white/[0.06] bg-[#030a13]/50">
        <div className="site-container py-12 sm:py-14">
          <SectionHeading
            eyebrow="Collaboration"
            title="Four ways to work with the archive"
            description="The right route depends on your role, the mission and the level of data access you need."
          />
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {PATHWAYS.map((pathway, index) => {
              const Icon = pathway.icon;
              return (
                <Reveal key={pathway.title} delay={index * 0.04}>
                  <div className="flex h-full flex-col rounded-2xl border border-white/[0.08] bg-navy-900/60 p-5">
                    <Icon className="h-5 w-5 text-teal-300" />
                    <h3 className="mt-3 font-site text-[14px] font-semibold text-white">{pathway.title}</h3>
                    <p className="mt-1.5 flex-1 text-[11px] leading-relaxed text-slate-400">{pathway.body}</p>
                    <Link to={pathway.to} className="site-link-arrow mt-3 text-[10.5px]">
                      {pathway.cta} <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* proposal process */}
      <section className="site-container py-12 sm:py-14">
        <div className="grid gap-9 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <SectionHeading
              eyebrow="Proposal process"
              title="From science question to approved access"
              description="This is a general route. Each mission publishes its own announcements, eligibility rules and deadlines."
            />
            <div className="mt-5 rounded-2xl border border-amber-400/15 bg-amber-400/[0.04] p-4">
              <p className="flex items-center gap-2 text-[11px] font-semibold text-amber-200">
                <FileText className="h-3.5 w-3.5" /> Verify before you submit
              </p>
              <p className="mt-1 text-[10.5px] leading-relaxed text-amber-100/70">
                Proposal cycles change. Always use the official mission page and proposal system for current calls,
                formats and deadlines.
              </p>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <a
                href={OFFICIAL.pradan}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary py-2 text-[11.5px]"
              >
                PRADAN <ArrowUpRight className="h-3 w-3" />
              </a>
              <a
                href={OFFICIAL.apps}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ghost py-2 text-[11.5px]"
              >
                ISSDC applications <ArrowUpRight className="h-3 w-3" />
              </a>
            </div>
          </div>

          <div className="site-panel p-5">
            <ol className="space-y-0">
              {PROPOSAL_STEPS.map((step, index) => (
                <li key={step.title} className="flex gap-3.5">
                  <div className="flex flex-col items-center">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-sci-400/25 bg-sci-500/10 font-mono text-[10px] font-semibold text-sci-200">
                      {index + 1}
                    </span>
                    {index < PROPOSAL_STEPS.length - 1 && <span className="my-1 w-px flex-1 bg-white/10" />}
                  </div>
                  <div className={index < PROPOSAL_STEPS.length - 1 ? "pb-4" : ""}>
                    <p className="text-[12px] font-semibold text-white">{step.title}</p>
                    <p className="mt-0.5 text-[10.5px] leading-relaxed text-slate-500">{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* opportunities */}
      <section className="border-y border-white/[0.06] bg-[#030a13]/50">
        <div className="site-container py-12 sm:py-14">
          <SectionHeading
            eyebrow="Opportunities"
            title="Current proposal calls and guides"
            description="Official proposal documents and portals are linked below. Check each source for current cycles and deadlines."
          />
          <div className="mt-5 space-y-2.5">
            {OPPORTUNITIES.map((opportunity) => (
              <div
                key={opportunity.id}
                className="flex flex-col gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4 sm:flex-row sm:items-center"
              >
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-sci-400/20 bg-sci-500/10 text-sci-300">
                    <BookOpen className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-[12px] font-semibold text-white">{opportunity.title}</p>
                      <StatusPill tone="warning">{opportunity.status}</StatusPill>
                    </div>
                    <p className="mt-1 text-[10.5px] leading-relaxed text-slate-500">{opportunity.detail}</p>
                    <p className="mt-1 font-mono text-[8.5px] uppercase tracking-[0.12em] text-slate-600">
                      {opportunity.mission} · {opportunity.type} · {opportunity.id}
                    </p>
                  </div>
                </div>
                <a
                  href={opportunity.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-ghost shrink-0 py-2 text-[10.5px]"
                >
                  Official reference <ArrowUpRight className="h-3 w-3" />
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* papers */}
      <section className="site-container py-12 sm:py-14">
        <SectionHeading
          eyebrow="From the archive"
          title="Research using Indian mission data"
          description="Selected official papers hosted by ISSDC. The full browse experience lives in VIGYAAN."
          action={
            <Link to="/vigyaan" className="site-link-arrow">
              Browse VIGYAAN <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          }
        />
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {publications.slice(0, 4).map((paper) => (
              <a
                key={paper.id}
                href={paper.url || "/vigyaan"}
                target={paper.url ? "_blank" : undefined}
                rel={paper.url ? "noopener noreferrer" : undefined}
                className="group rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4 transition-colors hover:border-sci-400/25 hover:bg-white/[0.04]"
              >
                <div className="flex items-center gap-2">
                  <StatusPill tone="info">{paper.type}</StatusPill>
                  <span className="text-[9.5px] text-slate-500">
                    {paper.venue} · {paper.year}
                  </span>
                </div>
                <p className="mt-2 text-[12px] font-semibold leading-snug text-slate-100 group-hover:text-white">
                  {paper.title}
                </p>
                <p className="mt-1 font-mono text-[8.5px] uppercase tracking-[0.12em] text-slate-600">
                  {paper.mission}
                </p>
              </a>
            ))}
        </div>
      </section>

      <section className="site-container pb-12 sm:pb-14">
        <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-teal-400/15 bg-teal-500/[0.06] p-5 sm:flex-row sm:items-center">
          <div>
            <p className="font-site text-[16px] font-semibold text-white">Have a collaboration idea?</p>
            <p className="mt-0.5 text-[11.5px] text-slate-400">
              Use the scientist workspace to create a project, request archived data and follow proposal status.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <Link to="/portal/scientist" className="btn-teal py-2 text-[11.5px]">
              Scientist dashboard
            </Link>
            <Link to="/contact" className="btn-ghost py-2 text-[11.5px]">
              Contact ISSDC
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
