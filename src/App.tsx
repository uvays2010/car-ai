import { Moon, Sun } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { AdminView } from './components/AdminView.tsx';
import { CatalogView } from './components/CatalogView.tsx';
import { CompareItem, CompareView } from './components/CompareView.tsx';
import { HistoryView } from './components/HistoryView.tsx';
import { IdentifyStudio } from './components/IdentifyStudio.tsx';
import { TRANSLATIONS } from './i18n/translations.ts';
import type {
  CarIdentificationResult,
  CatalogVehicle,
  HistoryEntry,
  Language,
  PublicConfig,
} from './types/car.ts';

type ActiveView = 'identify' | 'catalog' | 'compare' | 'history' | 'admin';

export default function App() {
  const [view, setView] = useState<ActiveView>('identify');
  const [lang, setLang] = useState<Language>('uz');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  const [config, setConfig] = useState<PublicConfig>({
    maxUploadMb: 8,
    allowedFormats: ['image/jpeg', 'image/png', 'image/webp'],
    confidenceThreshold: 65,
    maintenanceMode: false,
    defaultLanguage: 'uz',
  });

  const [catalog, setCatalog] = useState<CatalogVehicle[]>([]);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [compareItems, setCompareItems] = useState<CompareItem[]>([]);
  const [adminToken, setAdminToken] = useState<string | null>(null);

  const t = TRANSLATIONS[lang];

  // Sync theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  const loadPublicConfig = useCallback(async () => {
    try {
      const res = await fetch('/api/config');
      if (res.ok) {
        const data = (await res.json()) as PublicConfig;
        setConfig(data);
      }
    } catch {
      // Keep default config
    }
  }, []);

  const loadCatalog = useCallback(async () => {
    try {
      const res = await fetch('/api/catalog');
      if (res.ok) {
        setCatalog((await res.json()) as CatalogVehicle[]);
      }
    } catch {
      // Non-fatal
    }
  }, []);

  const loadHistory = useCallback(async () => {
    try {
      const res = await fetch('/api/history');
      if (res.ok) {
        setHistory((await res.json()) as HistoryEntry[]);
      }
    } catch {
      // Non-fatal
    }
  }, []);

  useEffect(() => {
    void loadPublicConfig();
    void loadCatalog();
    void loadHistory();
  }, [loadPublicConfig, loadCatalog, loadHistory]);

  const handleDeleteHistory = async (id: string) => {
    const res = await fetch(`/api/history/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setHistory((prev) => prev.filter((h) => h.id !== id));
    }
  };

  const handleClearHistory = async () => {
    const res = await fetch('/api/history', { method: 'DELETE' });
    if (res.ok) {
      setHistory([]);
    }
  };

  const handleAddResultToCompare = (res: CarIdentificationResult) => {
    const item: CompareItem = {
      id: res.id,
      brand: res.brand,
      model: res.model,
      generation: res.generation,
      years: res.productionYear,
      bodyType: res.bodyType,
      engines: res.catalogMatch ? res.catalogMatch.engines.join(', ') : res.engine,
      transmission: res.catalogMatch
        ? res.catalogMatch.transmissions.join(', ')
        : res.transmission,
      drivetrain: res.catalogMatch ? res.catalogMatch.drivetrains.join(', ') : res.drivetrain,
      fuelType: res.catalogMatch ? res.catalogMatch.fuelTypes.join(', ') : res.fuelType,
      facelift: res.catalogMatch ? res.catalogMatch.faceliftNotes : res.faceliftStatus,
    };
    setCompareItems((prev) => {
      if (prev.some((p) => p.id === item.id)) return prev;
      return [...prev, item].slice(0, 3);
    });
  };

  const handleAddCatalogToCompare = (v: CatalogVehicle) => {
    const item: CompareItem = {
      id: v.id,
      brand: v.brand,
      model: v.model,
      generation: v.generation,
      years: v.years,
      bodyType: v.bodyTypes.join(', '),
      engines: v.engines.join(', '),
      transmission: v.transmissions.join(', '),
      drivetrain: v.drivetrains.join(', '),
      fuelType: v.fuelTypes.join(', '),
      facelift: v.faceliftNotes,
    };
    setCompareItems((prev) => {
      if (prev.some((p) => p.id === item.id)) return prev;
      return [...prev, item].slice(0, 3);
    });
    setView('compare');
  };

  const navItems: { id: ActiveView; label: string }[] = [
    { id: 'identify', label: t.nav.identify },
    { id: 'catalog', label: t.nav.catalog },
    {
      id: 'compare',
      label: compareItems.length > 0 ? `${t.nav.compare} (${compareItems.length})` : t.nav.compare,
    },
    { id: 'history', label: t.nav.history },
    { id: 'admin', label: t.nav.admin },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-[#060911] dark:text-slate-100 transition-colors">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-slate-800/90 bg-white/90 dark:bg-[#060911]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element Brand Wordmark */}
          <button
            type="button"
            onClick={() => setView('identify')}
            className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.brand}
          </button>

          {/* Zone 2: Clean single-line navigation links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            {navItems.map((item) => {
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setView(item.id)}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                    active
                      ? 'border-blue-600 dark:border-blue-400 text-slate-900 dark:text-white'
                      : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setView('identify')}
              className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.nav.cta}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Strip + Workspace Controls (Language & Theme) */}
      <div className="border-b border-slate-200/80 dark:border-slate-800/60 bg-white/60 dark:bg-[#080D19]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
          {/* Mobile nav */}
          <div className="flex md:hidden items-center gap-3 overflow-x-auto">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setView(item.id)}
                className={`text-xs font-medium whitespace-nowrap shrink-0 px-2.5 py-1 rounded-md cursor-pointer ${
                  view === item.id
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <span className="hidden md:inline text-xs font-mono text-slate-500 dark:text-slate-400">
            {t.motto}
          </span>

          {/* Workspace Preferences: Language & Theme Switch */}
          <div className="flex items-center gap-3 ml-auto">
            <div className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-100 dark:bg-[#0B1221] border border-slate-200 dark:border-slate-800">
              {(['uz', 'ru', 'en'] as Language[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLang(code)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium uppercase transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    lang === code
                      ? 'bg-white dark:bg-blue-600 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1221] text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                  <span>{t.theme.light}</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-blue-600" />
                  <span>{t.theme.dark}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {view === 'identify' && (
          <IdentifyStudio
            lang={lang}
            config={config}
            onIdentified={() => void loadHistory()}
            onAddToCompare={handleAddResultToCompare}
          />
        )}

        {view === 'catalog' && (
          <CatalogView
            vehicles={catalog}
            lang={lang}
            onAddToCompare={handleAddCatalogToCompare}
          />
        )}

        {view === 'compare' && (
          <CompareView
            items={compareItems}
            catalog={catalog}
            lang={lang}
            onAddCatalogItem={handleAddCatalogToCompare}
            onRemoveItem={(id) => setCompareItems((prev) => prev.filter((p) => p.id !== id))}
            onClear={() => setCompareItems([])}
            onGoToCatalog={() => setView('catalog')}
          />
        )}

        {view === 'history' && (
          <HistoryView
            entries={history}
            lang={lang}
            confidenceThreshold={config.confidenceThreshold}
            onDeleteEntry={(id) => void handleDeleteHistory(id)}
            onClearAll={() => void handleClearHistory()}
            onAddToCompare={handleAddResultToCompare}
          />
        )}

        {view === 'admin' && (
          <AdminView
            lang={lang}
            token={adminToken}
            onTokenChange={setAdminToken}
            catalog={catalog}
            onCatalogUpdated={() => void loadCatalog()}
            onSettingsUpdated={() => void loadPublicConfig()}
          />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800/80 py-6 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-800 dark:text-slate-200">CAR AI</span>
            <span aria-hidden="true">·</span>
            <span>{t.motto}</span>
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setView('catalog')}
              className="hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              {t.nav.catalog}
            </button>
            <button
              type="button"
              onClick={() => setView('history')}
              className="hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              {t.nav.history}
            </button>
            <button
              type="button"
              onClick={() => setView('admin')}
              className="hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              {t.nav.admin}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
