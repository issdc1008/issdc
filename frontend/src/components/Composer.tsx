import { ArrowUp, Mic, Square } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { useLanguage } from "../lib/i18n";
import { useSpeechRecognition } from "../lib/useSpeechRecognition";
import { cn } from "../lib/utils";

interface ComposerProps {
  onSend: (value: string) => void;
  onStop: () => void;
  busy: boolean;
  disabled?: boolean;
}

const MAX_LENGTH = 2000;

export function Composer({ onSend, onStop, busy, disabled }: ComposerProps) {
  const { t, language } = useLanguage();
  const [value, setValue] = useState("");
  const [speechLanguage, setSpeechLanguage] = useState<"en" | "hi">(language === "hi" ? "hi" : "en");
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const handleTranscript = useCallback((spoken: string) => {
    setValue((current) => {
      const next = current.trim() ? `${current.trim()} ${spoken}` : spoken;
      return next.slice(0, MAX_LENGTH);
    });
    // Adapt the next dictation to the script the user actually spoke.
    setSpeechLanguage(/[\u0900-\u097F]/.test(spoken) ? "hi" : "en");
    textareaRef.current?.focus();
  }, []);

  const speech = useSpeechRecognition(handleTranscript, speechLanguage);
  const voiceMessage = speech.error
    ? speech.error === "unsupported"
      ? t("Voice input is not supported in this browser")
      : t("Microphone access was denied")
    : "";

  useEffect(() => {
    const node = textareaRef.current;
    if (!node) return;
    node.style.height = "auto";
    node.style.height = `${Math.min(node.scrollHeight, 132)}px`;
  }, [value]);

  const submit = () => {
    const trimmed = value.trim();
    if (!trimmed || busy || disabled) return;
    onSend(trimmed);
    setValue("");
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      submit();
    }
  };

  return (
    <div className="border-t border-white/10 bg-space-900/60 px-3 pb-3 pt-2.5 sm:px-4">
      <div
        className={cn(
          "flex items-end gap-2 rounded-2xl border bg-white/[0.04] px-2.5 py-2 transition-colors",
          "border-white/12 focus-within:border-aurora-400/45 focus-within:bg-white/[0.06]",
        )}
      >
        <label htmlFor="chat-input" className="sr-only">
          {t("Ask Chat ISSDC")}
        </label>
        <textarea
          id="chat-input"
          ref={textareaRef}
          rows={1}
          value={value}
          maxLength={MAX_LENGTH}
          disabled={disabled}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={t("Ask about ISSDC, data access, or a mission…")}
          className="chat-scroll max-h-[132px] min-h-[24px] flex-1 resize-none bg-transparent py-1 text-[13.5px] leading-relaxed text-slate-100 placeholder:text-slate-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
        />
        <button
          type="button"
          onClick={() => setSpeechLanguage((current) => (current === "en" ? "hi" : "en"))}
          disabled={busy || disabled}
          className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/[0.04] font-mono text-[10px] font-semibold text-slate-300 transition-colors hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
          aria-label={t(speechLanguage === "en" ? "Speech language: English" : "Speech language: Hindi")}
          title={t(speechLanguage === "en" ? "Speech language: English" : "Speech language: Hindi")}
        >
          {speechLanguage === "en" ? "EN" : "HI"}
        </button>

        <button
          type="button"
          onClick={speech.listening ? speech.stop : speech.start}
          disabled={busy || disabled}
          className={cn(
            "grid h-9 w-9 shrink-0 place-items-center rounded-xl border transition-colors",
            speech.listening
              ? "border-rose-400/30 bg-rose-500/15 text-rose-200"
              : "border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/10 hover:text-white",
            (busy || disabled) && "cursor-not-allowed opacity-50",
          )}
          aria-label={speech.listening ? t("Stop voice input") : t("Start voice input")}
          title={speech.listening ? t("Stop voice input") : t("Start voice input")}
          aria-pressed={speech.listening}
        >
          <Mic className={cn("h-4 w-4", speech.listening && "animate-pulse")} />
        </button>

        {busy ? (
          <button
            type="button"
            onClick={onStop}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/10 text-slate-200 transition-colors hover:bg-white/20"
            aria-label={t("Stop generating")}
            title={t("Stop generating")}
          >
            <Square className="h-3.5 w-3.5 fill-current" />
          </button>
        ) : (
          <button
            type="button"
            onClick={submit}
            disabled={!value.trim() || disabled}
            className={cn(
              "grid h-9 w-9 shrink-0 place-items-center rounded-xl transition-all",
              value.trim() && !disabled
                ? "bg-gradient-to-br from-saffron-500 to-saffron-600 text-white shadow-saffron hover:brightness-110"
                : "cursor-not-allowed bg-white/[0.06] text-slate-600",
            )}
            aria-label={t("Send message")}
            title={t("Send message (Enter)")}
          >
            <ArrowUp className="h-4 w-4" strokeWidth={2.4} />
          </button>
        )}
      </div>
      <p className="mt-1.5 flex items-center justify-between px-1 text-[10px] text-slate-600">
        {voiceMessage ? (
          <span className="text-rose-300">{voiceMessage}</span>
        ) : (
          <span className="hidden sm:inline">
          <kbd className="rounded border border-white/10 bg-white/[0.04] px-1 font-mono text-[9px]">Enter</kbd>{" "}
          {t("to send ·")}{" "}
          <kbd className="rounded border border-white/10 bg-white/[0.04] px-1 font-mono text-[9px]">Shift</kbd>+
          <kbd className="rounded border border-white/10 bg-white/[0.04] px-1 font-mono text-[9px]">Enter</kbd>{" "}
          {t("for a new line")}
          </span>
        )}
        <span className="ml-auto font-mono tabular-nums">
          {value.length > MAX_LENGTH - 200 ? `${value.length}/${MAX_LENGTH}` : ""}
        </span>
      </p>
    </div>
  );
}
