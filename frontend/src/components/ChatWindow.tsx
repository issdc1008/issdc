import {
  ArrowUpRight,
  Eraser,
  Minus,
  RotateCcw,
  Sparkles,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { OFFICIAL_SITE, SUGGESTED_QUESTIONS, WELCOME_MESSAGE } from "../lib/constants";
import { useLanguage } from "../lib/i18n";
import type { ChatMessage, HealthResponse } from "../lib/types";
import { cn, formatTime } from "../lib/utils";
import { IsroLogo } from "./Brand";
import { Composer } from "./Composer";
import { MessageBubble } from "./MessageBubble";
import { TypingIndicator } from "./TypingIndicator";

interface ChatWindowProps {
  messages: ChatMessage[];
  busy: boolean;
  health: HealthResponse | null;
  unread: number;
  onSend: (value: string) => void;
  onStop: () => void;
  onClear: () => void;
  onMinimize: () => void;
  onClose: () => void;
  onRetry?: () => void;
}

export function ChatWindow({
  messages,
  busy,
  health,
  unread,
  onSend,
  onStop,
  onClear,
  onMinimize,
  onClose,
  onRetry,
}: ChatWindowProps) {
  const { t } = useLanguage();
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const lastScrolledKey = useRef<string>("");
  const [confirmClear, setConfirmClear] = useState(false);

  const hasUserMessage = messages.some((message) => message.role === "user");
  const showSuggestions = !hasUserMessage && !busy;
  const unavailable = health ? !health.llm.configured : false;
  const localMode = health?.llm.mode === "local";

  useEffect(() => {
    const node = scrollRef.current;
    if (!node) return;
    const last = messages[messages.length - 1];
    const key = `${last?.id ?? "welcome"}:${busy ? "b" : "i"}:${messages.length}`;
    if (lastScrolledKey.current === key) return;
    lastScrolledKey.current = key;

    window.requestAnimationFrame(() => {
      const lastEl = node.querySelector<HTMLElement>("[data-last-message='true']");
      if (last?.role === "user" && lastEl) {
        // Bring the user's question to the top so the answer is readable below it.
        lastEl.scrollIntoView({ block: "start", behavior: messages.length > 1 ? "smooth" : "auto" });
      } else if (busy) {
        // Keep typing indicator / streaming answer in view.
        node.scrollTo({ top: node.scrollHeight, behavior: "smooth" });
      } else {
        node.scrollTo({ top: node.scrollHeight, behavior: messages.length > 2 ? "smooth" : "auto" });
      }
    });
  }, [messages, busy]);

  useEffect(() => {
    if (!confirmClear) return;
    const timer = window.setTimeout(() => setConfirmClear(false), 15000);
    return () => window.clearTimeout(timer);
  }, [confirmClear]);

  return (
    <section
      role="dialog"
      aria-modal="false"
      aria-label={t("Chat ISSDC")}
      className={cn(
        "glass-strong flex w-[calc(100vw-1.5rem)] flex-col overflow-hidden rounded-2xl shadow-glow",
        "animate-slide-up",
        "h-[min(78vh,660px)] max-h-[calc(100dvh-6.5rem)]",
        "sm:w-[400px] md:w-[420px]",
      )}
    >
      {/* ------------------------------------------------ header */}
      <header className="relative flex items-center gap-2.5 border-b border-white/10 bg-gradient-to-r from-space-850/95 via-space-900/90 to-space-850/95 px-3.5 py-3">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-aurora-400/50 to-transparent" />
        <div className="relative shrink-0">
          <IsroLogo className="h-10 w-10" />
          <span
            className={cn(
              "absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-space-900",
              unavailable ? "bg-saffron-400" : "bg-emerald-400",
            )}
            aria-hidden="true"
          />
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="truncate font-display text-[13.5px] font-semibold leading-tight text-white">
            Chat ISSDC
          </h2>
          <p className="mt-0.5 flex items-center gap-1.5 truncate font-mono text-[9.5px] uppercase tracking-[0.13em] text-slate-500">
            <span className={cn("h-1.5 w-1.5 rounded-full", unavailable ? "bg-saffron-400" : "bg-emerald-400")} />
            {health === null
              ? t("Connecting…")
              : unavailable
                ? t("Assistant unavailable")
                : localMode
                  ? ""
                  : `${t("Online")} · ${health.llm.model ?? t("AI model")}`}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-0.5">
          <button
            type="button"
            onClick={() => setConfirmClear((value) => !value)}
            disabled={messages.length <= 1 || busy}
            className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 transition-colors hover:bg-white/10 hover:text-slate-100 disabled:cursor-not-allowed disabled:opacity-30"
            aria-label={t("Clear chat")}
            title={t("Clear chat")}
          >
            <Eraser className="h-[15px] w-[15px]" />
          </button>
          <button
            type="button"
            onClick={onMinimize}
            className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 transition-colors hover:bg-white/10 hover:text-slate-100"
            aria-label={t("Minimize chat")}
            title={t("Minimize")}
          >
            <Minus className="h-[16px] w-[16px]" />
          </button>
          <button
            type="button"
            onClick={onClose}
            className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 transition-colors hover:bg-rose-500/20 hover:text-rose-200"
            aria-label={t("Close chat")}
            title={t("Close")}
          >
            <X className="h-[16px] w-[16px]" />
          </button>
        </div>
      </header>

      {confirmClear && (
        <div className="flex animate-fade-up items-center gap-2 border-b border-rose-500/20 bg-rose-500/10 px-3.5 py-2 text-[11.5px] text-rose-100">
          <span className="flex-1">{t("Clear this conversation?")}</span>
          <button
            type="button"
            onClick={() => {
              onClear();
              setConfirmClear(false);
            }}
            className="rounded-md bg-rose-500/90 px-2 py-1 text-[11px] font-semibold text-white transition-colors hover:bg-rose-500"
          >
            {t("Clear")}
          </button>
          <button
            type="button"
            onClick={() => setConfirmClear(false)}
            className="rounded-md px-2 py-1 text-[11px] text-rose-100/80 transition-colors hover:bg-white/10"
          >
            {t("Cancel")}
          </button>
        </div>
      )}

      {/* ------------------------------------------------ messages */}
      <div
        ref={scrollRef}
        className="chat-scroll flex-1 space-y-3.5 overflow-y-auto overscroll-contain px-3.5 py-4 sm:px-4"
      >
        <WelcomeCard />

        {messages
          .filter((message) => message.role !== "assistant" || message.id !== "welcome")
          .map((message, index, arr) => (
            <div key={message.id} data-last-message={index === arr.length - 1 ? "true" : undefined}>
              <MessageBubble message={message} onRetry={onRetry} />
            </div>
          ))}

        {busy && <TypingIndicator />}

        {showSuggestions && (
          <div className="animate-fade-up pt-1">
            <p className="mb-2 flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.16em] text-slate-500">
              <Sparkles className="h-3 w-3 text-saffron-400" />
              {t("Suggested questions")}
            </p>
            <div className="grid gap-1.5">
              {SUGGESTED_QUESTIONS.map((question) => (
                <button
                  key={question}
                  type="button"
                  onClick={() => onSend(question)}
                  className="group flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.035] px-3 py-2 text-left text-[12.5px] leading-snug text-slate-300 transition-all hover:border-aurora-400/35 hover:bg-aurora-400/[0.07] hover:text-white"
                >
                  <span>{t(question)}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-slate-600 transition-colors group-hover:text-aurora-300" />
                </button>
              ))}
            </div>
          </div>
        )}

        {unread > 0 && (
          <span className="sr-only">
            {unread} {t("new message")}
          </span>
        )}
      </div>

      {/* ------------------------------------------------ composer */}
      <Composer onSend={onSend} onStop={onStop} busy={busy} disabled={health === null} />

      <footer className="flex items-center justify-between gap-2 border-t border-white/10 bg-space-950/70 px-3.5 py-1.5 text-[9.5px] text-slate-600">
        <span className="truncate">
          {t("AI assistant · verify with")}{" "}
          <a
            href={OFFICIAL_SITE}
            target="_blank"
            rel="noopener noreferrer"
            className="text-slate-500 underline decoration-white/20 underline-offset-2 transition-colors hover:text-aurora-300"
          >
            issdc.gov.in
          </a>
        </span>
        <span className="shrink-0 font-mono uppercase tracking-[0.12em]">
          {health?.knowledge.chunks ? `${health.knowledge.chunks} ${t("chunks")}` : "RAG"}
        </span>
      </footer>
    </section>
  );
}

function WelcomeCard() {
  const { t } = useLanguage();
  const now = Date.now();
  return (
    <div className="flex animate-fade-up items-start gap-2">
      <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center">
        <IsroLogo className="h-9 w-9" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="rounded-2xl rounded-bl-md border border-white/10 bg-gradient-to-br from-white/[0.07] to-white/[0.03] px-3.5 py-3">
          <p className="mb-1 font-display text-[11px] font-semibold uppercase tracking-[0.1em] text-aurora-300">
            {t("Chat ISSDC")}
          </p>
          <p className="text-[13px] leading-relaxed text-slate-200">{t(WELCOME_MESSAGE)}</p>
        </div>
        <div className="mt-1 flex items-center gap-2 pl-1">
          <time
            dateTime={new Date(now).toISOString()}
            className="font-mono text-[10px] tracking-wide text-slate-500"
          >
            {formatTime(now)}
          </time>
        </div>
      </div>
    </div>
  );
}

export function ResetBanner({ onReset }: { onReset: () => void }) {
  const { t } = useLanguage();
  return (
    <button
      type="button"
      onClick={onReset}
      className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-1 text-[10.5px] text-slate-400 transition-colors hover:text-slate-200"
    >
      <RotateCcw className="h-3 w-3" />
      {t("Reset conversation")}
    </button>
  );
}
