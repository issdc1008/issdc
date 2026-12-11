import { useLanguage } from "../lib/i18n";
import { AssistantAvatar } from "./Brand";

export function TypingIndicator() {
  const { t } = useLanguage();
  return (
    <div className="flex animate-fade-up items-end gap-2">
      <AssistantAvatar />
      <div
        className="flex items-center gap-1.5 rounded-2xl rounded-bl-md border border-white/10 bg-white/[0.05] px-3.5 py-3"
        role="status"
        aria-label={t("Assistant is typing")}
      >
        <span className="h-1.5 w-1.5 animate-blink rounded-full bg-aurora-300 [animation-delay:-0.32s]" />
        <span className="h-1.5 w-1.5 animate-blink rounded-full bg-aurora-300 [animation-delay:-0.16s]" />
        <span className="h-1.5 w-1.5 animate-blink rounded-full bg-aurora-300" />
        <span className="sr-only">{t("Assistant is typing…")}</span>
      </div>
    </div>
  );
}
