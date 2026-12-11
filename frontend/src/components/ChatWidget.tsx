import { Maximize2, MessagesSquare, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { fetchHealth, streamChat } from "../lib/api";
import { useLanguage } from "../lib/i18n";
import type { ChatMessage, HealthResponse } from "../lib/types";
import { cn, makeId } from "../lib/utils";
import { IsroLogo } from "./Brand";
import { ChatWindow } from "./ChatWindow";

const STORAGE_KEY = "issdc-assistant-chat-v1";
const MAX_STORED_MESSAGES = 40;

type WidgetState = "closed" | "open" | "minimized";

function loadMessages(): ChatMessage[] {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is ChatMessage =>
          Boolean(item) &&
          typeof item === "object" &&
          typeof (item as ChatMessage).id === "string" &&
          ((item as ChatMessage).role === "user" || (item as ChatMessage).role === "assistant") &&
          typeof (item as ChatMessage).content === "string",
      )
      .slice(-MAX_STORED_MESSAGES);
  } catch {
    /* storage may be full or unavailable */
  }
  return [];
}

function saveMessages(messages: ChatMessage[]): void {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-MAX_STORED_MESSAGES)));
  } catch {
    /* storage may be full or unavailable */
  }
}

export function ChatWidget() {
  const { t } = useLanguage();
  const [state, setState] = useState<WidgetState>("closed");
  const [messages, setMessages] = useState<ChatMessage[]>(loadMessages);
  const [busy, setBusy] = useState(false);
  const [unread, setUnread] = useState(0);
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const messagesRef = useRef(messages);
  const stateRef = useRef(state);
  const healthRequested = useRef(false);

  messagesRef.current = messages;
  stateRef.current = state;

  useEffect(() => {
    saveMessages(messages);
  }, [messages]);

  // Load backend/knowledge-base status once, and retry if it failed.
  useEffect(() => {
    if (healthRequested.current) return;
    healthRequested.current = true;
    let cancelled = false;
    fetchHealth()
      .then((data) => {
        if (!cancelled) setHealth(data);
      })
      .catch(() => {
        window.setTimeout(() => {
          if (cancelled) return;
          fetchHealth()
            .then((data) => {
              if (!cancelled) setHealth(data);
            })
            .catch(() => undefined);
        }, 1000);
      });
    return () => {
      cancelled = true;
      healthRequested.current = false;
    };
  }, []);

  const openWidget = useCallback(() => {
    setState("open");
    setUnread(0);
  }, []);

  const closeWidget = useCallback(() => {
    abortRef.current?.abort();
    setState("closed");
  }, []);

  const clearChat = useCallback(() => {
    abortRef.current?.abort();
    setBusy(false);
    setMessages([]);
    setUnread(0);
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
  }, []);

  const send = useCallback(
    async (raw: string, baseMessages?: ChatMessage[]) => {
      const content = raw.trim();
      if (!content || abortRef.current) return;

      const userMessage: ChatMessage = {
        id: makeId(),
        role: "user",
        content,
        createdAt: Date.now(),
      };
      const nextMessages = baseMessages ?? [...messagesRef.current, userMessage];
      setMessages(nextMessages);
      setBusy(true);

      const controller = new AbortController();
      abortRef.current = controller;
      const assistantId = makeId();

      setMessages((current) => [
        ...current,
        {
          id: assistantId,
          role: "assistant" as const,
          content: "",
          createdAt: Date.now(),
        },
      ]);

      try {
        const result = await streamChat(
          nextMessages,
          (delta) => {
            setMessages((current) =>
              current.map((message) =>
                message.id === assistantId ? { ...message, content: message.content + delta } : message,
              ),
            );
          },
          controller.signal,
        );
        if (stateRef.current === "minimized") {
          setUnread((count) => count + 1);
        }
        setMessages((current) =>
          current.map((message) =>
            message.id === assistantId
              ? {
                  ...message,
                  content: result.answer || message.content || "I couldn't generate an answer. Please try again.",
                  sources: result.sources,
                  mode: result.mode,
                }
              : message,
          ),
        );
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }
        const message =
          error instanceof Error && error.message
            ? error.message
            : "I couldn't reach the assistant service. Please check that the backend is running and try again.";
        setMessages((current) =>
          current.map((messageItem) =>
            messageItem.id === assistantId ? { ...messageItem, content: message, error: true } : messageItem,
          ),
        );
      } finally {
        abortRef.current = null;
        setBusy(false);
      }
    },
    [],
  );

  const retryLastMessage = useCallback(() => {
    if (busy) return;
    const current = messagesRef.current;
    const lastUserIndex = [...current].reverse().findIndex((m) => m.role === "user");
    if (lastUserIndex === -1) return;
    const userIndex = current.length - 1 - lastUserIndex;
    const trimmed = current.slice(0, userIndex + 1);
    void send(current[userIndex].content, trimmed);
  }, [busy, send]);

  const stop = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setBusy(false);
  }, []);

  // Integration point for the portal page: open + optionally ask a question.
  useEffect(() => {
    const handler = (event: Event) => {
      const question = (event as CustomEvent<{ question?: string }>).detail?.question;
      openWidget();
      if (question) {
        void send(question);
      }
    };
    window.addEventListener("issdc:ask", handler as EventListener);
    return () => window.removeEventListener("issdc:ask", handler as EventListener);
  }, [openWidget, send]);

  // Escape closes the window; focus the input when it opens.
  useEffect(() => {
    if (state !== "open") return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setState("closed");
      }
    };
    document.addEventListener("keydown", onKeyDown);
    const timer = window.setTimeout(() => {
      document.getElementById("chat-input")?.focus();
    }, 180);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      window.clearTimeout(timer);
    };
  }, [state]);

  return (
    <div className="fixed bottom-4 right-4 z-[60] flex flex-col items-end gap-2.5 font-sans sm:bottom-5 sm:right-5">
      {state === "open" && (
        <ChatWindow
          messages={messages}
          busy={busy}
          health={health}
          unread={unread}
          onSend={send}
          onStop={stop}
          onClear={clearChat}
          onMinimize={() => setState("minimized")}
          onClose={closeWidget}
          onRetry={retryLastMessage}
        />
      )}

      {state === "minimized" && (
        <div className="glass-strong flex animate-slide-up items-center gap-2 rounded-full py-1.5 pl-2.5 pr-1.5 shadow-glow">
          <span className="grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br from-saffron-500 to-saffron-600">
            <MessagesSquare className="h-3.5 w-3.5 text-white" />
          </span>
          <div className="pr-1">
            <p className="font-display text-[11.5px] font-semibold leading-none text-white">
              {t("ISSDC Assistant")}
            </p>
            <p className="mt-0.5 font-mono text-[8.5px] uppercase tracking-[0.12em] text-slate-500">
              {busy ? t("Thinking…") : unread > 0 ? `${unread} ${t("new message")}` : t("Minimized")}
            </p>
          </div>
          <button
            type="button"
            onClick={openWidget}
            className="grid h-8 w-8 place-items-center rounded-full text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
            aria-label={t("Expand chat")}
            title={t("Expand")}
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={closeWidget}
            className="grid h-8 w-8 place-items-center rounded-full text-slate-400 transition-colors hover:bg-white/10 hover:text-rose-200"
            aria-label={t("Close chat")}
            title={t("Close")}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <button
        type="button"
        onClick={() => (state === "open" ? setState("minimized") : openWidget())}
        className={cn(
          "group relative grid h-14 w-14 place-items-center rounded-full transition-all duration-300",
          "bg-gradient-to-br from-saffron-400 via-saffron-500 to-saffron-600 text-white",
          "shadow-[0_10px_36px_-8px_rgba(255,138,61,0.75)] hover:scale-105 hover:shadow-[0_14px_44px_-8px_rgba(255,138,61,0.85)]",
          state === "open" && "h-12 w-12",
        )}
        aria-label={state === "open" ? t("Minimize Chat ISSDC") : t("Open Chat ISSDC")}
        aria-expanded={state === "open"}
      >
        {state !== "open" && (
          <span className="pointer-events-none absolute inset-0 rounded-full bg-saffron-400/50 animate-pulse-ring" aria-hidden="true" />
        )}
        {state === "open" ? (
          <X className="h-5 w-5" strokeWidth={2.2} />
        ) : (
          <IsroLogo className="h-9 w-9" />
        )}
        {unread > 0 && state !== "open" && (
          <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full border-2 border-space-950 bg-aurora-400 px-1 font-mono text-[10px] font-bold text-space-950">
            {unread}
          </span>
        )}
        <span className="sr-only">{t("Chat ISSDC")}</span>
      </button>
    </div>
  );
}