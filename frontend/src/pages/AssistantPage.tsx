import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Bot,
  CheckCircle2,
  Database,
  FileSearch,
  Info,
  MessageSquare,
  Orbit,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Telescope,
} from "lucide-react";
import { Link } from "react-router-dom";
import { InlineNotice, PageHero, Reveal, SectionHeading, StatusPill } from "../components/site/ui";
import { askAssistant } from "../lib/utils";

const CAPABILITIES = [
  {
    icon: Telescope,
    title: "Mission questions",
    body: "Ask what a mission studies, which instruments it carries, or how its data is organised.",
  },
  {
    icon: Database,
    title: "Data access",
    body: "Understand PRADAN, ISDA, mission browsers and the general route from a mission to a dataset.",
  },
  {
    icon: FileSearch,
    title: "Portal navigation",
    body: "Find the page, document or service that matches what you are trying to do.",
  },
  {
    icon: BookOpen,
    title: "Learning support",
    body: "Get plain-language explanations of mission concepts, then follow links to deeper material.",
  },
];

const SAMPLE_QUESTIONS = [
  "What is ISSDC?",
  "How can I access Chandrayaan-1 data?",
  "What is the difference between PRADAN and ISDA?",
  "Tell me about the Aditya-L1 payloads.",
  "Where can I find the AstroSat handbook?",
  "How do I cite ISSDC data?",
];

const PRINCIPLES = [
  {
    title: "Grounded in official sources",
    body: "The assistant retrieves passages from an indexed knowledge base of official ISSDC and ISRO pages, then answers from those passages.",
  },
  {
    title: "Shows where answers come from",
    body: "Responses list their sources so you can verify the underlying page or document before relying on a detail.",
  },
  {
    title: "Admits uncertainty",
    body: "If the indexed sources do not cover a question, the assistant should say so rather than invent an official policy.",
  },
  {
    title: "Separate from portal data",
    body: "The assistant is a discovery aid. It does not authenticate users, approve proposals or download datasets.",
  },
];

export function AssistantPage() {
  return (
    <div>
      <PageHero
        eyebrow="Chat ISSDC"
        title={
          <>
            Ask in plain language.
            <span className="block text-teal-300">Verify at the source.</span>
          </>
        }
        description={
          <p>
            The virtual assistant helps you explore ISSDC missions, data services and portal navigation. It is grounded
            in indexed official material and cites its sources. It is a discovery aid, not an official authority.
          </p>
        }
        crumbs={[{ label: "Chat ISSDC" }]}
        actions={
          <>
            <button type="button" onClick={() => askAssistant()} className="btn-teal">
              <MessageSquare className="h-4 w-4" /> Open the assistant
            </button>
            <Link to="/data" className="btn-ghost">
              Data & services <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </>
        }
        aside={
          <div className="site-panel overflow-hidden">
            <div className="flex items-center gap-2 border-b border-white/[0.08] px-4 py-3">
              <span className="grid h-8 w-8 place-items-center rounded-full border border-teal-400/25 bg-teal-400/10">
                <Orbit className="h-4 w-4 text-teal-300" />
              </span>
              <div>
                <p className="text-[11.5px] font-semibold text-white">Chat ISSDC</p>
                <p className="flex items-center gap-1 font-mono text-[8px] uppercase tracking-[0.12em] text-slate-500">
                  <span className="h-1 w-1 rounded-full bg-emerald-400" /> Source-grounded
                </p>
              </div>
              <StatusPill tone="teal" className="ml-auto">
                Live demo
              </StatusPill>
            </div>
            <div className="p-4">
              <div className="ml-auto max-w-[88%] rounded-2xl rounded-br-md bg-sci-500 px-3 py-2 text-[11px] leading-relaxed text-white">
                How do I access AstroSat data?
              </div>
              <div className="mt-2 max-w-[94%] rounded-2xl rounded-bl-md border border-white/10 bg-white/[0.05] px-3 py-2.5 text-[11px] leading-relaxed text-slate-300">
                Select the button below to ask this question in the chat and see sourced official answers.
              </div>
              <button
                type="button"
                onClick={() => askAssistant("How do I access AstroSat data?")}
                className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-2 text-[10px] text-slate-400 transition-colors hover:border-teal-400/30 hover:text-white"
              >
                Try this question <ArrowRight className="h-3 w-3" />
              </button>
            </div>
          </div>
        }
      />

      <section className="site-container py-12 sm:py-14">
        <SectionHeading
          eyebrow="What it can help with"
          title="A guide to the archive, not a replacement for it"
          description="Use the assistant to find your bearings, then follow the source links to official pages and documents."
        />
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {CAPABILITIES.map((capability, index) => {
            const Icon = capability.icon;
            return (
              <Reveal key={capability.title} delay={index * 0.04}>
                <div className="h-full rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4">
                  <span className="grid h-9 w-9 place-items-center rounded-xl border border-teal-400/20 bg-teal-400/10 text-teal-300">
                    <Icon className="h-4 w-4" />
                  </span>
                  <p className="mt-3 font-site text-[13.5px] font-semibold text-white">{capability.title}</p>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-slate-400">{capability.body}</p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      <section className="border-y border-white/[0.06] bg-[#030a13]/50">
        <div className="site-container py-12 sm:py-14">
          <div className="grid gap-9 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
            <div>
              <SectionHeading
                eyebrow="How it works"
                title="Retrieval first, then a careful answer"
                description="The assistant is designed to keep answers close to the indexed source material rather than relying on general memory."
              />
              <ol className="mt-5 space-y-0">
                {[
                  ["Your question", "You ask in natural language from the chat panel on any page."],
                  ["Retrieval", "Relevant passages are found in a knowledge base built from official ISSDC/ISRO pages and documents."],
                  ["Answer", "A response is generated from those passages, with sources listed for verification."],
                  ["Follow-up", "You can ask for clarification or open the original page and read further."],
                ].map(([title, body], index) => (
                  <li key={title} className="flex gap-3.5">
                    <div className="flex flex-col items-center">
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-sci-400/25 bg-sci-500/10 font-mono text-[10px] font-semibold text-sci-200">
                        {index + 1}
                      </span>
                      {index < 3 && <span className="my-1 w-px flex-1 bg-white/10" />}
                    </div>
                    <div className={index < 3 ? "pb-5" : ""}>
                      <p className="text-[12px] font-semibold text-white">{title}</p>
                      <p className="mt-0.5 text-[10.5px] leading-relaxed text-slate-500">{body}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="space-y-2.5">
              {PRINCIPLES.map((principle, index) => (
                <Reveal key={principle.title} delay={index * 0.05}>
                  <div className="flex items-start gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-300" />
                    <div>
                      <p className="text-[11.5px] font-semibold text-slate-100">{principle.title}</p>
                      <p className="mt-0.5 text-[10.5px] leading-relaxed text-slate-500">{principle.body}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="site-container py-12 sm:py-14">
        <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr]">
          <div>
            <SectionHeading
              eyebrow="Good questions"
              title="Start with something specific"
              description="Questions that name a mission, service or task tend to produce the most useful answers."
            />
            <div className="mt-5 space-y-2">
              {SAMPLE_QUESTIONS.map((question) => (
                <button
                  key={question}
                  type="button"
                  onClick={() => askAssistant(question)}
                  className="group flex w-full items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-white/[0.025] px-3.5 py-2.5 text-left text-[11.5px] text-slate-300 transition-colors hover:border-teal-400/30 hover:bg-teal-500/[0.06] hover:text-white"
                >
                  <span className="flex items-center gap-2">
                    <Sparkles className="h-3.5 w-3.5 shrink-0 text-teal-300" /> {question}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-600 group-hover:text-teal-300" />
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <div className="site-panel p-5">
              <p className="flex items-center gap-2 font-site text-[15px] font-semibold text-white">
                <ShieldAlert className="h-4 w-4 text-amber-300" /> Important limitations
              </p>
              <ul className="mt-3 space-y-2 text-[11px] leading-relaxed text-slate-400">
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-amber-300" />
                  AI-generated answers can be incomplete or wrong. Verify every official detail at the source.
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-amber-300" />
                  The assistant cannot approve applications, grant data access or reset accounts.
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-amber-300" />
                  Live mission status and deadlines can change after the knowledge base is indexed.
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-amber-300" />
                  For binding information, use the official ISSDC website and contact channels.
                </li>
              </ul>
            </div>

            <div className="rounded-2xl border border-sci-400/15 bg-sci-500/[0.06] p-5">
              <p className="flex items-center gap-2 text-[12px] font-semibold text-white">
                <ShieldCheck className="h-4 w-4 text-sci-300" /> The assistant is part of this concept interface
              </p>
              <p className="mt-1.5 text-[10.5px] leading-relaxed text-slate-400">
                It is not an official ISSDC service or an official channel for requests. The rest of the portal is
                frontend-only mock data; the assistant answers from a separate indexed knowledge base.
              </p>
            </div>

            <div className="flex flex-col gap-2 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-[12px] font-semibold text-white">Need a human answer?</p>
                <p className="mt-0.5 text-[10.5px] text-slate-500">Use the official ISSDC contact directory.</p>
              </div>
              <div className="flex gap-2">
                <Link to="/contact" className="btn-ghost py-2 text-[10.5px]">
                  Contact
                </Link>
                <a
                  href="https://www.issdc.gov.in/contactus.html"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary py-2 text-[10.5px]"
                >
                  Official <ArrowUpRight className="h-3 w-3" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-white/[0.06] bg-[#030a13]/55">
        <div className="site-container flex flex-col items-start justify-between gap-3 py-5 sm:flex-row sm:items-center">
          <p className="flex items-start gap-2 text-[10.5px] text-slate-500">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sci-300" />
            The floating chat button is available throughout the portal. You can ask a question from any page.
          </p>
          <button type="button" onClick={() => askAssistant()} className="btn-teal shrink-0 py-2 text-[11px]">
            <Bot className="h-3.5 w-3.5" /> Open chat
          </button>
        </div>
      </section>
    </div>
  );
}
