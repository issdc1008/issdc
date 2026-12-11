import {
  ArrowRight,
  ArrowUpRight,
  Database,
  ExternalLink,
  Layers,
  Moon,
  Radar,
  Rocket,
  Satellite,
  Search,
  ShieldCheck,
  Sparkles,
  Sun,
  Telescope,
} from "lucide-react";
import { OFFICIAL_SITE } from "../lib/constants";
import { askAssistant } from "../lib/utils";
import { HeroOrbit, OrbitMark } from "./Brand";
import { OfficialHeader } from "./OfficialHeader";

const MISSIONS = [
  {
    name: "Chandrayaan-3",
    icon: Moon,
    tag: "Lunar",
    blurb:
      "Follow-on to Chandrayaan-2, designed to demonstrate end-to-end capability in safe landing and roving on the lunar surface.",
    url: "https://www.issdc.gov.in/chandrayaan3.html",
  },
  {
    name: "Chandrayaan-2",
    icon: Moon,
    tag: "Lunar",
    blurb:
      "Launched 22 July 2019 by GSLV MkIII-M1 from SDSC Sriharikota; the orbiter continues to study the Moon.",
    url: "https://www.issdc.gov.in/chandrayaan2.html",
  },
  {
    name: "Chandrayaan-1",
    icon: Moon,
    tag: "Lunar",
    blurb:
      "India's first mission to the Moon, launched 22 October 2008 from Satish Dhawan Space Centre, Sriharikota.",
    url: "https://www.issdc.gov.in/chandrayaan1.html",
  },
  {
    name: "AstroSat",
    icon: Telescope,
    tag: "Astronomy",
    blurb:
      "India's first dedicated multi-wavelength space observatory, enabling simultaneous observations with a single satellite.",
    url: "https://www.issdc.gov.in/astro.html",
  },
  {
    name: "Aditya-L1",
    icon: Sun,
    tag: "Solar",
    blurb:
      "Solar mission data hosted on PRADAN, alongside mission brochures and payload documentation on the ISSDC portal.",
    url: "https://pradan1.issdc.gov.in/al1",
  },
  {
    name: "Mars Orbiter Mission",
    icon: Rocket,
    tag: "Planetary",
    blurb:
      "ISRO's maiden interplanetary mission, launched 5 November 2013 and inserted into Martian orbit on 24 September 2014.",
    url: "https://www.issdc.gov.in/marsmission.html",
  },
];

const DATA_ROUTES = [
  {
    name: "PRADAN",
    icon: Database,
    kicker: "Search · browse · download",
    blurb:
      "Policy based data Retrieval, Analytics, Dissemination And Notification system — ISSDC's web application for serving archived data, with single sign-on across hosted datasets.",
    points: ["Search and browse before downloading", "Single sign-on across datasets", "Chandrayaan, AstroSat, Aditya-L1 and more"],
    url: "https://pradan.issdc.gov.in/",
  },
  {
    name: "ISDA",
    icon: Layers,
    kicker: "Long-term science archive",
    blurb:
      "ISRO Science Data Archive — the repository of science data from Indian science missions starting from Chandrayaan-1, following Planetary Data System (PDS) standards.",
    points: ["Raw and reduced data products", "Calibration and auxiliary data", "Documentation and software"],
    url: "https://www.issdc.gov.in/isda.html",
  },
  {
    name: "Mission portals",
    icon: Search,
    kicker: "Browse by mission",
    blurb:
      "Mission pages link to dedicated tools such as AstroBrowse for AstroSat, plus payload guides, data-usage documents and proposal systems.",
    points: ["AstroBrowse for AstroSat", "Payload and proposal documentation", "Data product descriptions"],
    url: "https://www.issdc.gov.in/sitemap.html",
  },
];

const CAPABILITIES = [
  {
    icon: Search,
    title: "Navigation help",
    text: "Find the right mission page, data product, or document without hunting through menus.",
  },
  {
    icon: Database,
    title: "Data access guidance",
    text: "Understand how PRADAN and ISDA work, and what you need before downloading.",
  },
  {
    icon: Satellite,
    title: "Mission context",
    text: "Ask about payloads, objectives, and background for ISRO space-science missions.",
  },
];

const SAMPLE_QUESTIONS = [
  "What is ISSDC?",
  "How can I access scientific data?",
  "What is PRADAN?",
  "Tell me about Chandrayaan missions.",
];

export function PortalPage() {
  return (
    <div className="starfield relative min-h-screen overflow-x-hidden">
      <div className="pointer-events-none absolute inset-0 grid-fade" aria-hidden="true" />

      {/* Official ISSDC-style header */}
      <OfficialHeader />

      {/* Demo concept notice */}
      <div className="border-b border-amber-400/20 bg-amber-500/10">
        <div className="mx-auto flex max-w-7xl items-start gap-2 px-4 py-2 text-[11.5px] leading-relaxed text-amber-100/90 sm:px-6">
          <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
          <p>
            <strong className="font-semibold text-amber-50">Concept demonstration:</strong> this is an unofficial AI
            assistant prototype for exploring ISSDC information. It is not the official ISRO/ISSDC website — always
            verify details on the{" "}
            <a href={OFFICIAL_SITE} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-white">
              official ISSDC portal
            </a>.
          </p>
          <button
            type="button"
            onClick={() => askAssistant()}
            className="ml-auto hidden shrink-0 items-center gap-1.5 rounded-lg bg-[#17a2b8] px-3 py-1.5 text-[11.5px] font-semibold text-white transition-colors hover:bg-[#138496] sm:flex"
          >
            <Sparkles className="h-3 w-3" /> Ask Assistant
          </button>
        </div>
      </div>

      <main id="main_content" className="relative mx-auto max-w-6xl px-4 sm:px-6">
        {/* ------------------------------------------------------------ hero */}
        <section id="overview" className="grid items-center gap-10 pb-14 pt-12 sm:pt-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8 lg:pb-20">
          <div className="animate-fade-up">
            <p className="inline-flex items-center gap-2 rounded-full border border-aurora-400/25 bg-aurora-400/[0.07] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-aurora-300">
              <span className="h-1.5 w-1.5 rounded-full bg-aurora-300" />
              AI-powered concept portal
            </p>

            <h1 className="mt-5 text-balance font-display text-[34px] font-semibold leading-[1.08] tracking-tight text-white sm:text-[46px] lg:text-[52px]">
              India&rsquo;s space science data,
              <span className="block bg-gradient-to-r from-saffron-400 via-saffron-500 to-aurora-300 bg-clip-text text-transparent">
                easier to explore.
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-[14.5px] leading-relaxed text-slate-400 sm:text-[15.5px]">
              A demonstration portal for the <strong className="font-medium text-slate-200">Indian Space Science
              Data Center (ISSDC)</strong> — the primary data centre for payload data archives of Indian space
              science missions, located at the IDSN Byalalu campus of ISTRAC/ISRO. Ask the assistant to find
              missions, archives, and documentation.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => askAssistant()}
                className="group flex items-center gap-2 rounded-xl bg-gradient-to-br from-saffron-500 to-saffron-600 px-4 py-2.5 text-[13.5px] font-semibold text-white shadow-saffron transition-transform hover:scale-[1.02]"
              >
                Open the assistant
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </button>
              <a
                href="#data"
                className="flex items-center gap-2 rounded-xl border border-white/12 bg-white/[0.04] px-4 py-2.5 text-[13.5px] font-medium text-slate-200 transition-colors hover:border-white/20 hover:bg-white/[0.07]"
              >
                Explore data access
              </a>
              <a
                href={OFFICIAL_SITE}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-1 py-2 text-[12.5px] text-slate-500 transition-colors hover:text-aurora-300"
              >
                Official portal
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>

            <dl className="mt-9 grid max-w-lg grid-cols-3 gap-3">
              {[
                { value: "Ingest", label: "Acquire mission payload data" },
                { value: "Archive", label: "Preserve with PDS standards" },
                { value: "Disseminate", label: "Serve the science community" },
              ].map((item) => (
                <div key={item.value} className="rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2.5">
                  <dt className="font-display text-[13px] font-semibold text-white">{item.value}</dt>
                  <dd className="mt-1 text-[10.5px] leading-snug text-slate-500">{item.label}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="animate-fade-up [animation-delay:120ms]">
            <HeroOrbit />
          </div>
        </section>

        {/* ------------------------------------------------------------ missions */}
        <section id="missions" className="scroll-mt-20 border-t border-white/[0.07] py-14 sm:py-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-saffron-400">Mission archive</p>
              <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                Missions with data at ISSDC
              </h2>
              <p className="mt-2 max-w-2xl text-[13.5px] leading-relaxed text-slate-400">
                Mission pages on the official portal link to payload descriptions, data products, proposals, and
                browse/download tools. Open a mission to see the archived source.
              </p>
            </div>
            <a
              href="https://www.issdc.gov.in/sitemap.html"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-[12.5px] font-medium text-aurora-300 transition-colors hover:text-aurora-400"
            >
              Full mission sitemap
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>

          <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {MISSIONS.map((mission) => {
              const Icon = mission.icon;
              return (
                <article
                  key={mission.name}
                  className="group relative overflow-hidden rounded-2xl border border-white/[0.09] bg-gradient-to-b from-white/[0.05] to-white/[0.015] p-4 transition-all hover:-translate-y-0.5 hover:border-aurora-400/25 hover:shadow-glow"
                >
                  <div className="flex items-start justify-between">
                    <span className="grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-space-800 text-aurora-300">
                      <Icon className="h-4 w-4" strokeWidth={1.8} />
                    </span>
                    <span className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-slate-500">
                      {mission.tag}
                    </span>
                  </div>
                  <h3 className="mt-3 font-display text-[14.5px] font-semibold text-white">{mission.name}</h3>
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-slate-400">{mission.blurb}</p>
                  <div className="mt-3.5 flex items-center gap-3">
                    <a
                      href={mission.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-[11.5px] font-medium text-aurora-300 transition-colors hover:text-aurora-400"
                    >
                      Official mission page
                      <ExternalLink className="h-3 w-3" />
                    </a>
                    <button
                      type="button"
                      onClick={() => askAssistant(`Tell me about ${mission.name}.`)}
                      className="ml-auto flex items-center gap-1 text-[11.5px] text-slate-500 transition-colors hover:text-slate-200"
                    >
                      Ask AI
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* ------------------------------------------------------------ data access */}
        <section id="data" className="scroll-mt-20 border-t border-white/[0.07] py-14 sm:py-16">
          <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-saffron-400">Data access</p>
              <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                Three ways into the archive
              </h2>
              <p className="mt-3 text-[13.5px] leading-relaxed text-slate-400">
                ISSDC provides ingestion, processing, archival and dissemination services for ISRO science
                missions. The exact access route depends on the mission and data product.
              </p>

              <div className="mt-5 space-y-3">
                {CAPABILITIES.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.title} className="flex gap-3">
                      <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-white/10 bg-white/[0.04] text-aurora-300">
                        <Icon className="h-3.5 w-3.5" />
                      </span>
                      <div>
                        <p className="text-[12.5px] font-medium text-slate-200">{item.title}</p>
                        <p className="mt-0.5 text-[12px] leading-relaxed text-slate-500">{item.text}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3">
              {DATA_ROUTES.map((route) => {
                const Icon = route.icon;
                return (
                  <article
                    key={route.name}
                    className="rounded-2xl border border-white/[0.09] bg-gradient-to-br from-white/[0.05] to-white/[0.015] p-4 sm:p-5"
                  >
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="grid h-10 w-10 place-items-center rounded-xl border border-aurora-400/25 bg-aurora-400/[0.08] text-aurora-300">
                        <Icon className="h-[18px] w-[18px]" strokeWidth={1.8} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <h3 className="font-display text-[15px] font-semibold text-white">{route.name}</h3>
                        <p className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-slate-500">
                          {route.kicker}
                        </p>
                      </div>
                      <a
                        href={route.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-[11.5px] text-slate-300 transition-colors hover:border-aurora-400/30 hover:text-white"
                      >
                        Visit
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                    <p className="mt-3 text-[12.5px] leading-relaxed text-slate-400">{route.blurb}</p>
                    <ul className="mt-3 grid gap-1.5 sm:grid-cols-2">
                      {route.points.map((point) => (
                        <li key={point} className="flex items-start gap-1.5 text-[11.5px] text-slate-500">
                          <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-saffron-400" />
                          {point}
                        </li>
                      ))}
                    </ul>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------------ assistant */}
        <section id="assistant" className="scroll-mt-20 border-t border-white/[0.07] py-14 sm:py-16">
          <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-space-850/90 via-space-900/80 to-space-950/90 p-6 sm:p-9">
            <div
              className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-saffron-500/10 blur-3xl"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-aurora-400/10 blur-3xl"
              aria-hidden="true"
            />

            <div className="relative grid gap-8 lg:grid-cols-[1fr_1fr] lg:items-center">
              <div>
                <p className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[0.16em] text-slate-400">
                  <Sparkles className="h-3 w-3 text-saffron-400" />
                  Retrieval-augmented assistant
                </p>
                <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight text-white sm:text-[28px]">
                  Ask questions in plain language
                </h2>
                <p className="mt-2.5 max-w-lg text-[13.5px] leading-relaxed text-slate-400">
                  The assistant retrieves passages from indexed ISSDC and ISRO pages, then answers with citations
                  you can open. It is designed to say when something isn&rsquo;t verifiable rather than invent a
                  portal or URL.
                </p>

                <div className="mt-5 grid gap-2 sm:grid-cols-2">
                  {SAMPLE_QUESTIONS.map((question) => (
                    <button
                      key={question}
                      type="button"
                      onClick={() => askAssistant(question)}
                      className="group flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-left text-[12px] text-slate-300 transition-all hover:border-aurora-400/35 hover:bg-aurora-400/[0.07] hover:text-white"
                    >
                      {question}
                      <ArrowUpRight className="h-3 w-3 shrink-0 text-slate-600 transition-colors group-hover:text-aurora-300" />
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5 rounded-2xl border border-white/[0.09] bg-space-950/50 p-4">
                <div className="flex items-center gap-2 border-b border-white/[0.07] pb-3">
                  <span className="grid h-8 w-8 place-items-center rounded-full border border-white/10 bg-space-800">
                    <OrbitMark className="h-7 w-7" />
                  </span>
                  <div>
                    <p className="font-display text-[12px] font-semibold text-white">Chat ISSDC</p>
                    <p className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.12em] text-slate-500">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                      Grounded in official sources
                    </p>
                  </div>
                </div>
                <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-gradient-to-br from-saffron-500 to-saffron-600 px-3 py-2 text-[12px] leading-relaxed text-white">
                  How do I find AstroSat data?
                </div>
                <div className="max-w-[92%] rounded-2xl rounded-bl-md border border-white/10 bg-white/[0.05] px-3 py-2.5 text-[12px] leading-relaxed text-slate-300">
                  Open the chat to ask this question. Answers are grounded in official ISSDC pages and show their
                  sources.
                </div>
                <button
                  type="button"
                  onClick={() => askAssistant()}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-white/[0.06] py-2 text-[12px] font-medium text-slate-200 transition-colors hover:bg-white/10"
                >
                  Open the chat
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------------ notes */}
        <section className="border-t border-white/[0.07] py-10">
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              {
                icon: ShieldCheck,
                title: "Source-first answers",
                text: "Citations link to the official ISSDC or ISRO page the answer was drawn from.",
              },
              {
                icon: Radar,
                title: "RAG over official pages",
                text: "Mission pages, ISDA/PRADAN documentation, and selected official PDFs are indexed.",
              },
              {
                icon: Layers,
                title: "Re-runnable ingestion",
                text: "The knowledge base can be refreshed when the official documentation changes.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
                  <Icon className="h-4 w-4 text-aurora-300" />
                  <p className="mt-2 text-[12.5px] font-medium text-slate-200">{item.title}</p>
                  <p className="mt-1 text-[11.5px] leading-relaxed text-slate-500">{item.text}</p>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* ------------------------------------------------------------ footer */}
      <footer className="relative mt-4 border-t border-white/[0.07] bg-space-950/60">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-7 sm:px-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-2.5">
            <OrbitMark className="h-8 w-8" />
            <div>
              <p className="font-display text-[12.5px] font-semibold text-slate-200">Chat ISSDC</p>
              <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-slate-600">
                Unofficial demonstration concept
              </p>
            </div>
          </div>

          <p className="max-w-xl text-[11px] leading-relaxed text-slate-600">
            This is a concept interface built to demonstrate an AI assistant for ISSDC. It is not an official
            ISRO/ISSDC website and may not reflect the current portal. Always verify details on the{" "}
            <a
              href={OFFICIAL_SITE}
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-400 underline decoration-white/20 underline-offset-2 hover:text-aurora-300"
            >
              official ISSDC portal
            </a>
            .
          </p>

          <div className="flex items-center gap-3 text-[11px] text-slate-500">
            <a
              href="https://www.isro.gov.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-slate-200"
            >
              ISRO
            </a>
            <span className="h-3 w-px bg-white/10" />
            <a
              href="https://www.istrac.gov.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-slate-200"
            >
              ISTRAC
            </a>
            <span className="h-3 w-px bg-white/10" />
            <a
              href="https://www.issdc.gov.in/contactus.html"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-slate-200"
            >
              Contact
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
