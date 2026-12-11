import { ExternalLink, FileText, Globe2 } from "lucide-react";
import { useLanguage } from "../lib/i18n";
import type { Source } from "../lib/types";
import { truncate } from "../lib/utils";

export function SourceList({ sources }: { sources: Source[] }) {
  const { t } = useLanguage();
  if (!sources.length) return null;

  return (
    <div className="mt-3 border-t border-white/10 pt-2.5">
      <p className="mb-1.5 flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.16em] text-slate-500">
        <Globe2 className="h-3 w-3" />
        {t("Sources from official pages")}
      </p>
      <ul className="space-y-1">
        {sources.map((source, index) => {
          const isPdf = source.doc_type === "pdf" || source.url.toLowerCase().endsWith(".pdf");
          return (
            <li key={`${source.url}-${index}`}>
              <a
                href={source.url}
                target="_blank"
                rel="noopener noreferrer"
                title={source.snippet || source.title}
                className="group flex items-start gap-2 rounded-lg px-1.5 py-1.5 text-[11.5px] leading-snug text-slate-400 transition-colors hover:bg-white/[0.05] hover:text-slate-200"
              >
                <span className="mt-px grid h-[18px] w-[18px] shrink-0 place-items-center rounded-md border border-white/10 bg-white/[0.04] font-mono text-[9px] text-aurora-300">
                  {index + 1}
                </span>
                {isPdf ? (
                  <FileText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" />
                ) : (
                  <Globe2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" />
                )}
                <span className="min-w-0 flex-1">
                  {truncate(source.title || t("ISSDC source"), 78)}
                  {isPdf && (
                    <span className="ml-1.5 rounded bg-white/5 px-1 py-0.5 font-mono text-[8.5px] uppercase tracking-wider text-slate-500">
                      PDF
                    </span>
                  )}
                </span>
                <ExternalLink className="mt-0.5 h-3 w-3 shrink-0 text-slate-600 transition-colors group-hover:text-aurora-300" />
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
