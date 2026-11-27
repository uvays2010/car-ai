import {
  AlertTriangle,
  Award,
  Box,
  Building2,
  Calendar,
  Car,
  Check,
  Cog,
  Compass,
  Copy,
  Download,
  Fuel,
  Gauge,
  GitCompareArrows,
  Layers,
  Palette,
  RefreshCw,
  ShieldAlert,
  SlidersHorizontal,
  Target,
} from 'lucide-react';
import { useState } from 'react';
import { localizeUnknown, TRANSLATIONS } from '../i18n/translations.ts';
import type { CarIdentificationResult, Language } from '../types/car.ts';
import { exportIdentificationPdf } from '../utils/pdfExport.ts';

interface ResultCardProps {
  result: CarIdentificationResult;
  previewUrl?: string;
  lang: Language;
  confidenceThreshold: number;
  onAddToCompare: (result: CarIdentificationResult) => void;
}

export function ResultCard({
  result,
  previewUrl,
  lang,
  confidenceThreshold,
  onAddToCompare,
}: ResultCardProps) {
  const t = TRANSLATIONS[lang];
  const [copied, setCopied] = useState(false);
  const [addedCompare, setAddedCompare] = useState(false);

  const showWarning =
    !result.isVehicle ||
    result.imageQuality !== 'good' ||
    Boolean(result.visibilityWarning) ||
    result.confidenceScore < confidenceThreshold;

  const handleCopy = async () => {
    const lines = [
      t.result.header,
      `${t.result.fields.brand}: ${localizeUnknown(result.brand, lang)}`,
      `${t.result.fields.model}: ${localizeUnknown(result.model, lang)}`,
      `${t.result.fields.generation}: ${localizeUnknown(result.generation, lang)}`,
      `${t.result.fields.productionYear}: ${localizeUnknown(result.productionYear, lang)}`,
      `${t.result.fields.bodyType}: ${localizeUnknown(result.bodyType, lang)}`,
      `${t.result.fields.fuelType}: ${localizeUnknown(result.fuelType, lang)}`,
      `${t.result.fields.engine}: ${localizeUnknown(result.engine, lang)}`,
      `${t.result.fields.transmission}: ${localizeUnknown(result.transmission, lang)}`,
      `${t.result.fields.color}: ${localizeUnknown(result.color, lang)}`,
      `${t.result.fields.confidenceScore}: ${result.confidenceScore}%`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked in restricted context
    }
  };

  const handleCompare = () => {
    onAddToCompare(result);
    setAddedCompare(true);
    setTimeout(() => setAddedCompare(false), 2200);
  };

  const specs = [
    { icon: Building2, label: t.result.fields.manufacturer, value: localizeUnknown(result.manufacturer, lang), mono: false },
    { icon: Award, label: t.result.fields.brand, value: localizeUnknown(result.brand, lang), mono: false },
    { icon: Car, label: t.result.fields.model, value: localizeUnknown(result.model, lang), mono: false },
    { icon: Layers, label: t.result.fields.generation, value: localizeUnknown(result.generation, lang), mono: true },
    { icon: Calendar, label: t.result.fields.productionYear, value: localizeUnknown(result.productionYear, lang), mono: true },
    { icon: Box, label: t.result.fields.bodyType, value: localizeUnknown(result.bodyType, lang), mono: false },
    { icon: SlidersHorizontal, label: t.result.fields.trim, value: localizeUnknown(result.trim, lang), mono: false },
    { icon: Fuel, label: t.result.fields.fuelType, value: localizeUnknown(result.fuelType, lang), mono: false },
    { icon: Cog, label: t.result.fields.engine, value: localizeUnknown(result.engine, lang), mono: false },
    { icon: Gauge, label: t.result.fields.transmission, value: localizeUnknown(result.transmission, lang), mono: false },
    { icon: Compass, label: t.result.fields.drivetrain, value: localizeUnknown(result.drivetrain, lang), mono: false },
    { icon: Palette, label: t.result.fields.color, value: localizeUnknown(result.color, lang), mono: false },
    { icon: RefreshCw, label: t.result.fields.faceliftStatus, value: localizeUnknown(result.faceliftStatus, lang), mono: false },
    { icon: Target, label: t.result.fields.confidenceScore, value: `${result.confidenceScore}%`, mono: true },
  ];

  return (
    <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1221] overflow-hidden">
      {/* Header strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-5 border-b border-slate-200 dark:border-slate-800">
        <div>
          <p className="text-xs font-mono tracking-wider text-blue-600 dark:text-blue-400">
            {t.result.header}
          </p>
          <h3 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {result.isVehicle
              ? `${localizeUnknown(result.brand, lang)} ${localizeUnknown(result.model, lang)}`
              : t.result.nonVehicleTitle}
            {result.isVehicle && result.generation !== 'Unknown' && (
              <span className="ml-2.5 font-mono text-lg font-semibold text-blue-600 dark:text-blue-400">
                {result.generation}
              </span>
            )}
          </h3>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            <span>{localizeUnknown(result.productionYear, lang)}</span>
            <span aria-hidden="true">·</span>
            <span>{localizeUnknown(result.bodyType, lang)}</span>
            <span aria-hidden="true">·</span>
            <span>{result.latencyMs} ms</span>
            {result.catalogMatch && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                  {t.result.catalogVerified}
                </span>
              </>
            )}
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => exportIdentificationPdf(result, lang)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium bg-blue-600 hover:bg-blue-700 text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            {t.result.actions.savePdf}
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? t.result.actions.copied : t.result.actions.copyResult}
          </button>
          {result.isVehicle && (
            <button
              type="button"
              onClick={handleCompare}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <GitCompareArrows className="w-3.5 h-3.5 text-blue-500" />
              {addedCompare ? t.result.actions.addedToCompare : t.result.actions.compare}
            </button>
          )}
        </div>
      </div>

      {/* Warning banner if image quality or visibility is degraded */}
      {showWarning && (
        <div className="px-6 py-3.5 bg-amber-50 dark:bg-amber-950/30 border-b border-amber-200 dark:border-amber-900/60 flex items-start gap-3">
          {result.isVehicle ? (
            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 mt-0.5 shrink-0" />
          ) : (
            <ShieldAlert className="w-4 h-4 text-rose-600 dark:text-rose-400 mt-0.5 shrink-0" />
          )}
          <div className="text-xs leading-relaxed text-amber-900 dark:text-amber-200">
            <span className="font-semibold">
              {result.isVehicle ? t.result.qualityWarningTitle : t.result.nonVehicleTitle}:
            </span>{' '}
            {result.visibilityWarning || t.result.disclaimer}
          </div>
        </div>
      )}

      {/* Main grid: preview + specifications */}
      <div className="grid grid-cols-1 lg:grid-cols-12 border-b border-slate-200 dark:border-slate-800">
        {previewUrl && (
          <div className="lg:col-span-5 p-6 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-4 bg-slate-50/70 dark:bg-[#070C17]">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-900">
              <img
                src={previewUrl}
                alt={`${result.brand} ${result.model}`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>

            {result.summary && (
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {result.summary}
              </p>
            )}
          </div>
        )}

        <div className={`${previewUrl ? 'lg:col-span-7' : 'lg:col-span-12'} p-6`}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
            {specs.map((item) => {
              const Icon = item.icon;
              const isUnknown = item.value === t.result.unknown;
              return (
                <div
                  key={item.label}
                  className="flex items-start gap-3 py-2 border-b border-slate-100 dark:border-slate-800/70"
                >
                  <Icon className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs text-slate-500 dark:text-slate-400">{item.label}</div>
                    <div
                      className={`mt-0.5 text-sm font-semibold truncate ${
                        item.mono ? 'font-mono tabular-nums' : ''
                      } ${
                        isUnknown
                          ? 'text-slate-400 dark:text-slate-500 font-normal'
                          : 'text-slate-900 dark:text-slate-100'
                      }`}
                      title={item.value}
                    >
                      {item.value}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">{t.result.disclaimer}</p>
        </div>
      </div>

      {/* Bottom 2-column analysis: Candidate Probabilities + Visual Design Elements */}
      <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800">
        {/* Candidate Probabilities */}
        <div className="p-6">
          <h4 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">
            {t.result.candidatesTitle}
          </h4>
          {result.candidates.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">{t.result.unknown}</p>
          ) : (
            <div className="space-y-4">
              {result.candidates.map((cand, idx) => (
                <div key={`${cand.brand}-${cand.model}-${cand.generation}-${idx}`} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="font-medium text-slate-900 dark:text-slate-100">
                      <span className="font-mono text-slate-400 mr-2">{idx + 1}.</span>
                      {localizeUnknown(cand.brand, lang)} {localizeUnknown(cand.model, lang)}{' '}
                      {cand.generation !== 'Unknown' && (
                        <span className="font-mono text-blue-600 dark:text-blue-400">
                          {cand.generation}
                        </span>
                      )}
                    </span>
                    <span className="font-mono tabular-nums text-xs font-semibold text-slate-700 dark:text-slate-200 shrink-0">
                      {cand.confidence}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        idx === 0 ? 'bg-blue-600 dark:bg-blue-500' : 'bg-slate-400 dark:bg-slate-600'
                      }`}
                      style={{ width: `${Math.min(100, Math.max(4, cand.confidence))}%` }}
                    />
                  </div>
                  {cand.reasoning && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      {cand.yearRange !== 'Unknown' ? `${cand.yearRange} · ` : ''}
                      {cand.reasoning}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Observed Design Elements + Catalog Match Guide */}
        <div className="p-6 space-y-5">
          <div>
            <h4 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">
              {t.result.designElementsTitle}
            </h4>
            {result.designElements.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">{t.result.unknown}</p>
            ) : (
              <ul className="space-y-2">
                {result.designElements.map((el, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300"
                  >
                    <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-blue-600 dark:bg-blue-400 shrink-0" />
                    <span>{el}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {result.catalogMatch && (
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
              <h4 className="text-sm font-semibold text-slate-900 dark:text-white mb-1.5">
                {t.result.overviewTitle} ({result.catalogMatch.generation})
              </h4>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300 mb-2">
                {result.catalogMatch.overview}
              </p>
              {result.catalogMatch.faceliftNotes && (
                <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    {t.result.faceliftGuide}:{' '}
                  </span>
                  {result.catalogMatch.faceliftNotes}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
