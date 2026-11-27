import { Clock, Eye, ShieldCheck, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { localizeUnknown, TRANSLATIONS } from '../i18n/translations.ts';
import type { CarIdentificationResult, HistoryEntry, Language } from '../types/car.ts';
import { ResultCard } from './ResultCard.tsx';

interface HistoryViewProps {
  entries: HistoryEntry[];
  lang: Language;
  confidenceThreshold: number;
  onDeleteEntry: (id: string) => void;
  onClearAll: () => void;
  onAddToCompare: (result: CarIdentificationResult) => void;
}

export function HistoryView({
  entries,
  lang,
  confidenceThreshold,
  onDeleteEntry,
  onClearAll,
  onAddToCompare,
}: HistoryViewProps) {
  const t = TRANSLATIONS[lang];
  const [selected, setSelected] = useState<HistoryEntry | null>(null);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            {t.history.title}
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            {t.history.subtitle}
          </p>
        </div>

        {entries.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setSelected(null);
              onClearAll();
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Trash2 className="w-3.5 h-3.5" />
            {t.history.clearAll}
          </button>
        )}
      </div>

      <div className="px-4 py-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1221] flex items-center gap-2.5 text-xs text-slate-600 dark:text-slate-400">
        <ShieldCheck className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
        <span>{t.history.privacyBanner}</span>
      </div>

      {entries.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1221] p-12 text-center">
          <Clock className="w-8 h-8 text-slate-400 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">
            {t.history.emptyTitle}
          </h3>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            {t.history.emptyDesc}
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1221] overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400">
                <th className="p-4">{t.result.fields.brand} / {t.result.fields.model}</th>
                <th className="p-4">{t.result.fields.generation}</th>
                <th className="p-4">{t.result.fields.productionYear}</th>
                <th className="p-4">{t.result.fields.color}</th>
                <th className="p-4 text-right">{t.result.fields.confidenceScore}</th>
                <th className="p-4 text-right">Date</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
              {entries.map((entry) => (
                <tr
                  key={entry.id}
                  className="hover:bg-slate-50/70 dark:hover:bg-slate-900/30 transition-colors"
                >
                  <td className="p-4 font-semibold text-slate-900 dark:text-white">
                    {localizeUnknown(entry.brand, lang)} {localizeUnknown(entry.model, lang)}
                  </td>
                  <td className="p-4 font-mono text-xs text-blue-600 dark:text-blue-400">
                    {localizeUnknown(entry.generation, lang)}
                  </td>
                  <td className="p-4 font-mono text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                    {localizeUnknown(entry.productionYear, lang)}
                  </td>
                  <td className="p-4 text-xs text-slate-600 dark:text-slate-300">
                    {localizeUnknown(entry.color, lang)}
                  </td>
                  <td className="p-4 text-right font-mono text-xs font-semibold tabular-nums text-slate-800 dark:text-slate-200">
                    {entry.confidenceScore}%
                  </td>
                  <td className="p-4 text-right font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    {new Date(entry.analyzedAt).toLocaleString()}
                  </td>
                  <td className="p-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setSelected(entry)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        {t.history.viewResult}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (selected?.id === entry.id) setSelected(null);
                          onDeleteEntry(entry.id);
                        }}
                        className="p-1.5 rounded-md text-slate-400 hover:text-rose-500 cursor-pointer"
                        aria-label={t.history.deleteBtn}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selected && (
        <ResultCard
          result={selected.result}
          lang={lang}
          confidenceThreshold={confidenceThreshold}
          onAddToCompare={onAddToCompare}
        />
      )}
    </div>
  );
}
