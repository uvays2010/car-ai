import { GitCompareArrows, Plus, Trash2, X } from 'lucide-react';
import { localizeUnknown, TRANSLATIONS } from '../i18n/translations.ts';
import type { CatalogVehicle, Language } from '../types/car.ts';

export interface CompareItem {
  id: string;
  brand: string;
  model: string;
  generation: string;
  years: string;
  bodyType: string;
  engines: string;
  transmission: string;
  drivetrain: string;
  fuelType: string;
  facelift: string;
}

interface CompareViewProps {
  items: CompareItem[];
  catalog: CatalogVehicle[];
  lang: Language;
  onAddCatalogItem: (vehicle: CatalogVehicle) => void;
  onRemoveItem: (id: string) => void;
  onClear: () => void;
  onGoToCatalog: () => void;
}

export function CompareView({
  items,
  catalog,
  lang,
  onAddCatalogItem,
  onRemoveItem,
  onClear,
  onGoToCatalog,
}: CompareViewProps) {
  const t = TRANSLATIONS[lang];

  const rows: { key: keyof CompareItem; label: string; mono?: boolean }[] = [
    { key: 'brand', label: t.compare.rows.brand },
    { key: 'model', label: t.compare.rows.model },
    { key: 'generation', label: t.compare.rows.generation, mono: true },
    { key: 'years', label: t.compare.rows.years, mono: true },
    { key: 'bodyType', label: t.compare.rows.bodyType },
    { key: 'engines', label: t.compare.rows.engines },
    { key: 'transmission', label: t.compare.rows.transmission },
    { key: 'drivetrain', label: t.compare.rows.drivetrain },
    { key: 'fuelType', label: t.compare.rows.fuelType },
    { key: 'facelift', label: t.compare.rows.facelift },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            {t.compare.title}
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            {t.compare.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {items.length < 3 && (
            <div className="relative">
              <select
                value=""
                onChange={(e) => {
                  const found = catalog.find((c) => c.id === e.target.value);
                  if (found) onAddCatalogItem(found);
                }}
                className="pl-3 pr-8 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1221] text-xs font-medium text-slate-800 dark:text-slate-100 focus:outline-none focus:border-blue-600 cursor-pointer"
              >
                <option value="" disabled>
                  + {t.compare.selectVehicle}
                </option>
                {catalog.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.brand} {v.model} ({v.generation})
                  </option>
                ))}
              </select>
            </div>
          )}

          {items.length > 0 && (
            <button
              type="button"
              onClick={onClear}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              {t.compare.clearAll}
            </button>
          )}
        </div>
      </div>

      {items.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1221] p-12 text-center">
          <GitCompareArrows className="w-8 h-8 text-blue-600 dark:text-blue-400 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">
            {t.compare.emptyTitle}
          </h3>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            {t.compare.emptyDesc}
          </p>
          <button
            type="button"
            onClick={onGoToCatalog}
            className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {t.compare.goToCatalog}
          </button>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1221] overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[640px]">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800">
                <th className="p-4 text-xs font-semibold text-slate-500 dark:text-slate-400 w-44">
                  Spec
                </th>
                {items.map((item) => (
                  <th key={item.id} className="p-4 align-top">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-sm font-bold text-slate-900 dark:text-white">
                          {localizeUnknown(item.brand, lang)} {localizeUnknown(item.model, lang)}
                        </div>
                        <div className="font-mono text-xs text-blue-600 dark:text-blue-400 mt-0.5">
                          {localizeUnknown(item.generation, lang)}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.id)}
                        className="p-1 rounded text-slate-400 hover:text-rose-500 cursor-pointer"
                        aria-label="Remove from comparison"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {rows.map((row) => (
                <tr key={row.key} className="hover:bg-slate-50/70 dark:hover:bg-slate-900/30">
                  <td className="p-4 text-xs font-medium text-slate-500 dark:text-slate-400 align-top">
                    {row.label}
                  </td>
                  {items.map((item) => (
                    <td
                      key={`${item.id}-${row.key}`}
                      className={`p-4 text-xs text-slate-800 dark:text-slate-200 align-top leading-relaxed ${
                        row.mono ? 'font-mono tabular-nums' : ''
                      }`}
                    >
                      {localizeUnknown(item[row.key], lang)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
