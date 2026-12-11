import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Bot,
  CheckCircle2,
  Database,
  MessageSquare,
  Orbit,
  ShieldAlert,
  Sparkles,
  Telescope,
} from "lucide-react";
import { Link } from "react-router-dom";
import { DemoBanner, Panel, PortalPageHeader } from "../../components/portal/PortalUI";
import { InlineNotice, StatusPill } from "../../components/site/ui";
import { askAssistant } from "../../lib/utils";

const QUESTIONS = [
  "What is PRADAN and how do I use it?",
  "Where can I find Chandrayaan-2 data?",
  "What instruments does Aditya-L1 carry?",
  "How do I read a Planetary Data System label?",
  "What is the difference between ISDA and PRADAN?",
  "How should I acknowledge ISSDC data?",
];

const CAPABILITIES = [
  { icon: Telescope, title: "Mission context", body: "Instruments, objectives and archive routes." },
  { icon: Database, title: "Data services", body: "PRADAN, ISDA and mission browsers." },
  { icon: BookOpen, title: "Documentation", body: "Handbooks, guides and where to find them." },
  { icon: Orbit, title: "Navigation", body: "Finding the right page or service." },
];

export function PortalAssistantPage() {
  return (
    <div>
      <PortalPageHeader
        eyebrow="Virtual assistant"
        title={
          <>
            Ask the archive
            <span className="block text-teal-300">a question.</span>
          </>
        }
        description="The floating assistant is available throughout the portal. Use this page to see what it can help with and start from a suggested question."
        actions={
          <>
            <button type="button" onClick={() => askAssistant()} className="btn-teal py-2 text-[11.5px]">
              <MessageSquare className="h-3.5 w-3.5" /> Open the assistant
            </button>
            <Link to="/assistant" className="btn-ghost py-2 text-[11.5px]">
              How it works <ArrowUpRight className="h-3 w-3" />
            </Link>
          </>
        }
        aside={
          <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-3 text-center">
            <StatusPill tone="teal" dot>
              Source-grounded
            </StatusPill>
            <p className="mt-1.5 font-mono text-[8px] uppercase tracking-[0.12em] text-slate-500">Official-page index</p>
          </div>
        }
      />

      <DemoBanner>
        The assistant uses its own indexed knowledge base. It does not authenticate users, access this demo's mock
        records, submit forms or retrieve data files.
      </DemoBanner>

      <div className="grid gap-4 xl:grid-cols-[1fr_0.8fr]">
        <Panel title="Suggested questions" description="Click a question to open the chat with it pre-filled">
          <div className="grid gap-2 sm:grid-cols-2">
            {QUESTIONS.map((question) => (
              <button
                key={question}
                type="button"
                onClick={() => askAssistant(question)}
                className="group flex items-start justify-between gap-2 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3 text-left transition-colors hover:border-teal-400/25 hover:bg-teal-500/[0.06]"
              >
                <span className="flex items-start gap-2 text-[10.5px] leading-snug text-slate-300 group-hover:text-white">
                  <Sparkles className="mt-0.5 h-3 w-3 shrink-0 text-teal-300" /> {question}
                </span>
                <ArrowRight className="mt-0.5 h-3 w-3 shrink-0 text-slate-600 group-hover:text-teal-300" />
              </button>
            ))}
          </div>

          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {CAPABILITIES.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="flex items-start gap-2 rounded-xl border border-white/[0.06] bg-white/[0.015] p-2.5">
                  <Icon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sci-300" />
                  <div>
                    <p className="text-[10px] font-semibold text-slate-200">{item.title}</p>
                    <p className="text-[9px] text-slate-500">{item.body}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </Panel>

        <div className="space-y-4">
          <div className="site-panel overflow-hidden">
            <div className="flex items-center gap-2 border-b border-white/[0.08] px-4 py-3">
              <span className="grid h-8 w-8 place-items-center rounded-full border border-teal-400/25 bg-teal-400/10">
                <Bot className="h-4 w-4 text-teal-300" />
              </span>
              <div>
                <p className="text-[11px] font-semibold text-white">Chat ISSDC</p>
                <p className="font-mono text-[8px] uppercase tracking-[0.12em] text-slate-500">Preview</p>
              </div>
              <StatusPill tone="success" className="ml-auto">
                Ready
              </StatusPill>
            </div>
            <div className="p-4">
              <div className="ml-auto max-w-[88%] rounded-2xl rounded-br-md bg-sci-500 px-3 py-2 text-[10.5px] leading-relaxed text-white">
                What is the difference between ISDA and PRADAN?
              </div>
              <div className="mt-2 max-w-[94%] rounded-2xl rounded-bl-md border border-white/10 bg-white/[0.05] px-3 py-2.5 text-[10.5px] leading-relaxed text-slate-300">
                Select the button below to ask this question in the chat and see sourced official answers.
              </div>
              <button
                type="button"
                onClick={() => askAssistant("What is the difference between ISDA and PRADAN?")}
                className="mt-3 w-full rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-2 text-[9.5px] text-slate-400 hover:border-teal-400/30 hover:text-white"
              >
                Try this question in the chat
              </button>
            </div>
          </div>

          <Panel title="Keep in mind" description="Limits of an AI discovery aid">
            <ul className="space-y-2 text-[10px] leading-relaxed text-slate-400">
              {[
                "Answers can be incomplete or wrong — verify official details.",
                "It cannot approve access, applications or submissions.",
                "It does not see your demo session or mock records.",
                "Use the official contact page for binding requests.",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <ShieldAlert className="mt-0.5 h-3 w-3 shrink-0 text-amber-300" />
                  {item}
                </li>
              ))}
            </ul>
            <InlineNotice tone="teal" className="mt-3" icon={<CheckCircle2 className="h-3.5 w-3.5" />}>
              Prefer sources? Open the public{" "}
              <Link to="/assistant" className="underline">
                assistant explainer
              </Link>{" "}
              or the{" "}
              <Link to="/documents" className="underline">
                document archive
              </Link>
              .
            </InlineNotice>
          </Panel>
        </div>
      </div>
    </div>
  );
}
