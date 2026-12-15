import { AlertCircle, Copy, Check, RotateCw } from "lucide-react";
import { useState } from "react";
import { useLanguage } from "../lib/i18n";
import type { ChatMessage } from "../lib/types";
import { cn, formatTime } from "../lib/utils";
import { AssistantAvatar } from "./Brand";
import { Markdown } from "./Markdown";
import { SourceList } from "./SourceList";

interface MessageBubbleProps {
  message: ChatMessage;
  onRetry?: () => void;
}

export function MessageBubble({ message, onRetry }: MessageBubbleProps) {
  const { t } = useLanguage();
  const [copied, setCopied] = useState(false);
  const isUser = message.role === "user";

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard may be unavailable (non-secure context) */
    }
  };

  if (isUser) {
    return (
      <div className="flex animate-fade-up flex-col items-end gap-1">
        <div className="max-w-[86%] rounded-2xl rounded-br-md bg-gradient-to-br from-saffron-500 to-saffron-600 px-3.5 py-2.5 text-[13.5px] leading-relaxed text-white shadow-saffron">
          <p className="whitespace-pre-wrap break-words">{message.content}</p>
        </div>
        <time
          dateTime={new Date(message.createdAt).toISOString()}
          className="pr-1 font-mono text-[10px] tracking-wide text-slate-500"
        >
          {formatTime(message.createdAt)}
        </time>
      </div>
    );
  }

  return (
    <div className="group flex animate-fade-up items-start gap-2">
      <AssistantAvatar className="mt-0.5" />
      <div className="min-w-0 flex-1">
        <div
          className={cn(
            "rounded-2xl rounded-bl-md border px-3.5 py-2.5",
            message.error
              ? "border-rose-500/30 bg-rose-500/10 text-rose-100"
              : "border-white/10 bg-white/[0.045] text-slate-200",
          )}
        >
          {message.error ? (
            <p className="flex items-start gap-2 text-[13px] leading-relaxed">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
              <span>{message.content}</span>
            </p>
          ) : (
            <Markdown content={message.content} />
          )}
          {!message.error && message.sources && message.sources.length > 0 && (
            <SourceList sources={message.sources} />
          )}
          {message.error && message.role === "assistant" && (
            <div className="mt-2 flex items-center gap-2 border-t border-rose-500/20 pt-2">
              <button
                type="button"
                onClick={onRetry}
                className="flex items-center gap-1.5 rounded-md bg-rose-500/25 px-2 py-1 text-[10.5px] font-semibold text-rose-100 transition-colors hover:bg-rose-500/40"
              >
                <RotateCw className="h-3 w-3" />
                {t("Retry")}
              </button>
              <span className="text-[10px] text-rose-200/60">
                {t("Your question was kept in the chat history.")}
              </span>
            </div>
          )}
        </div>

        <div className="mt-1 flex items-center gap-2 pl-1">
          <time
            dateTime={new Date(message.createdAt).toISOString()}
            className="font-mono text-[10px] tracking-wide text-slate-500"
          >
            {formatTime(message.createdAt)}
          </time>
          {message.mode && message.mode !== "openai" && message.mode !== "local" && !message.error && (
            <span
              className="rounded border border-white/10 bg-white/[0.04] px-1 py-px font-mono text-[8.5px] uppercase tracking-[0.14em] text-slate-500"
              title={t("The local model was unavailable for this response")}
            >
              {t("Unavailable")}
            </span>
          )}
          <button
            type="button"
            onClick={copy}
            className="ml-auto flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] text-slate-500 opacity-0 transition-opacity hover:text-slate-300 focus-visible:opacity-100 group-hover:opacity-100"
            aria-label={t("Copy answer")}
          >
            {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
            {copied ? t("Copied") : t("Copy")}
          </button>
        </div>
      </div>
    </div>
  );
}
