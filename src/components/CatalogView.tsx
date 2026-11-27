import { Car, ChevronRight, GitCompareArrows, Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { TRANSLATIONS } from '../i18n/translations.ts';
import type { CatalogVehicle, Language } from '../types/car.ts';

interface CatalogViewProps {
  vehicles: CatalogVehicle[];
  lang: Language;
  onAddToCompare: (vehicle: CatalogVehicle) => void;
}

export function CatalogView({ vehicles, lang, onAddToCompare }: CatalogViewProps) {
  const t = TRANSLATIONS[lang];
  const [query, setQuery] = useState('');
  const [brandFilter, setBrandFilter] = useState('ALL');
  const [selected, setSelected] = useState<CatalogVehicle | null>(null);

  const brands = useMemo(() => {
    const set = new Set<string>();
    vehicles.forEach((v) => set.add(v.brand));
    return ['ALL', ...Array.from(set)];
  }, [vehicles]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return vehicles.filter((v) => {
      if (brandFilter !== 'ALL' && v.brand !== brandFilter) return false;
      if (!q) return true;
      return (
        v.brand.toLowerCase().includes(q) ||
        v.model.toLowerCase().includes(q) ||
        v.generation.toLowerCase().includes(q) ||
        v.years.toLowerCase().includes(q) ||
        v.visualCues.some((c) => c.toLowerCase().includes(q))
      );
    });
  }, [vehicles, brandFilter, query]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            {t.catalog.title}
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            {t.catalog.subtitle}
          </p>
        </div>

        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.catalog.searchPlaceholder}
            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1221] text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-blue-600"
          />
        </div>
      </div>

      {/* Brand Filter Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-slate-100 dark:bg-[#0B1221] border border-slate-200 dark:border-slate-800 w-fit">
        {brands.map((brand) => {
          const active = brandFilter === brand;
          return (
            <button
              key={brand}
              type="button"
              onClick={() => setBrandFilter(brand)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-white dark:bg-blue-600 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {brand === 'ALL' ? t.catalog.allBrands : brand}
            </button>
          );
        })}
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1221] p-12 text-center">
          <Car className="w-8 h-8 text-slate-400 mx-auto mb-3" />
          <p className="text-sm text-slate-600 dark:text-slate-400">{t.catalog.empty}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((vehicle) => (
            <article
              key={vehicle.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1221] overflow-hidden flex flex-col justify-between hover:border-blue-500/60 dark:hover:border-blue-500/60 transition-colors"
            >
              <div>
                {vehicle.imageUrl ? (
                  <div className="aspect-[16/10] w-full bg-slate-900 overflow-hidden border-b border-slate-200 dark:border-slate-800">
                    <img
                      src={vehicle.imageUrl}
                      alt={`${vehicle.brand} ${vehicle.model} ${vehicle.generation}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="aspect-[16/10] w-full bg-gradient-to-br from-slate-100 to-slate-200 dark:from-[#091122] dark:to-[#0F1B33] border-b border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between">
                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                      <span>{vehicle.brand}</span>
                      <span className="font-mono tabular-nums">{vehicle.years}</span>
                    </div>
                    <div>
                      <div className="font-mono text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                        {vehicle.generation}
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                        {vehicle.model} · {vehicle.bodyTypes[0] || 'Sedan'}
                      </div>
                    </div>
                  </div>
                )}

                <div className="p-5">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                      {vehicle.brand} {vehicle.model}
                    </h3>
                    <span className="font-mono text-sm font-semibold text-blue-600 dark:text-blue-400 shrink-0">
                      {vehicle.generation}
                    </span>
                  </div>

                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    <span>{vehicle.years}</span>
                    <span aria-hidden="true">·</span>
                    <span>{vehicle.bodyTypes.join(', ')}</span>
                  </div>

                  <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300 line-clamp-2">
                    {vehicle.overview}
                  </p>
                </div>
              </div>

              <div className="px-5 py-3.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onAddToCompare(vehicle)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <GitCompareArrows className="w-3.5 h-3.5" />
                  {t.catalog.compareBtn}
                </button>
                <button
                  type="button"
                  onClick={() => setSelected(vehicle)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>{t.catalog.visualCues}</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Detail Modal / Inspector */}
      {selected && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1221] p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
              <div>
                <p className="text-xs font-mono text-blue-600 dark:text-blue-400">
                  {selected.manufacturer} · {selected.years}
                </p>
                <h3 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
                  {selected.brand} {selected.model}{' '}
                  <span className="font-mono text-blue-600 dark:text-blue-400">
                    {selected.generation}
                  </span>
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label={t.catalog.closeBtn}
                className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {selected.imageUrl && (
              <div className="aspect-[16/9] rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800">
                <img
                  src={selected.imageUrl}
                  alt={selected.generation}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {selected.overview}
            </p>

            <div className="space-y-2">
              <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                {t.catalog.visualCues}
              </h4>
              <ul className="space-y-1.5">
                {selected.visualCues.map((cue, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300"
                  >
                    <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-blue-600 dark:bg-blue-400 shrink-0" />
                    <span>{cue}</span>
                  </li>
                ))}
              </ul>
            </div>

            {selected.faceliftNotes && (
              <div className="space-y-1.5 pt-3 border-t border-slate-200 dark:border-slate-800">
                <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                  {t.catalog.faceliftNotes}
                </h4>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {selected.faceliftNotes}
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-slate-200 dark:border-slate-800 text-xs">
              <div>
                <span className="text-slate-500 dark:text-slate-400">Engines: </span>
                <span className="text-slate-900 dark:text-slate-100 font-medium">
                  {selected.engines.join(', ')}
                </span>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400">Transmissions: </span>
                <span className="text-slate-900 dark:text-slate-100 font-medium">
                  {selected.transmissions.join(', ')}
                </span>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400">Drivetrain: </span>
                <span className="text-slate-900 dark:text-slate-100 font-medium">
                  {selected.drivetrains.join(', ')}
                </span>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400">Fuel: </span>
                <span className="text-slate-900 dark:text-slate-100 font-medium">
                  {selected.fuelTypes.join(', ')}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => {
                  onAddToCompare(selected);
                  setSelected(null);
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
              >
                <GitCompareArrows className="w-3.5 h-3.5" />
                {t.catalog.compareBtn}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
