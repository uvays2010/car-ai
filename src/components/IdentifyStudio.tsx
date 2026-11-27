import {
  AlertCircle,
  CarFront,
  CheckCircle2,
  ImagePlus,
  Loader2,
  RefreshCw,
  ScanLine,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import { ChangeEvent, DragEvent, useRef, useState } from 'react';
import { TRANSLATIONS } from '../i18n/translations.ts';
import type { CarIdentificationResult, Language, PublicConfig } from '../types/car.ts';
import { ResultCard } from './ResultCard.tsx';

interface QueuedPhoto {
  id: string;
  name: string;
  mimeType: string;
  sizeKb: number;
  dataUrl: string;
  base64: string;
  status: 'pending' | 'analyzing' | 'done' | 'error';
  result?: CarIdentificationResult;
  error?: string;
}

interface IdentifyStudioProps {
  lang: Language;
  config: PublicConfig;
  onIdentified: () => void;
  onAddToCompare: (result: CarIdentificationResult) => void;
}

const SAMPLE_CARS = [
  {
    id: 'sample-w213',
    label: 'Mercedes-Benz E-Class W213',
    url: '/src/assets/images/hero_car_studio_1795805091110.jpg',
  },
  {
    id: 'sample-g30',
    label: 'BMW 5 Series G30',
    url: '/src/assets/images/sample_bmw_g30_1795805092035.jpg',
  },
  {
    id: 'sample-w124',
    label: 'Mercedes-Benz W124',
    url: '/src/assets/images/sample_mercedes_w124_1795805091321.jpg',
  },
  {
    id: 'sample-992',
    label: 'Porsche 911 (992)',
    url: '/src/assets/images/sample_porsche_992_1795805091487.jpg',
  },
  {
    id: 'sample-j300',
    label: 'Toyota Land Cruiser J300',
    url: '/src/assets/images/sample_toyota_lc300_1795805092147.jpg',
  },
];

export function IdentifyStudio({
  lang,
  config,
  onIdentified,
  onAddToCompare,
}: IdentifyStudioProps) {
  const t = TRANSLATIONS[lang];
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const replaceInputRef = useRef<HTMLInputElement | null>(null);

  const [queue, setQueue] = useState<QueuedPhoto[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isBatchRunning, setIsBatchRunning] = useState(false);

  const activeItem = queue.find((q) => q.id === selectedId) || queue[0] || null;

  const readFileAsPhoto = (file: File): Promise<QueuedPhoto> => {
    return new Promise((resolve, reject) => {
      const rawMime = file.type.toLowerCase();
      const lowerName = file.name.toLowerCase();
      const isAllowedExt =
        lowerName.endsWith('.jpg') ||
        lowerName.endsWith('.jpeg') ||
        lowerName.endsWith('.jfif') ||
        lowerName.endsWith('.png') ||
        lowerName.endsWith('.webp') ||
        lowerName.endsWith('.avif');
      const normalizedMime =
        rawMime === 'image/jpg' || rawMime === 'image/jfif'
          ? 'image/jpeg'
          : rawMime || (lowerName.endsWith('.png') ? 'image/png' : lowerName.endsWith('.webp') ? 'image/webp' : 'image/jpeg');

      if (!config.allowedFormats.includes(normalizedMime) && !isAllowedExt) {
        reject(new Error(t.upload.invalidFormat));
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        const rawDataUrl = String(reader.result || '');
        const img = new Image();
        img.onload = () => {
          const maxDim = 1600;
          const needsResize =
            img.width > maxDim ||
            img.height > maxDim ||
            file.size > 2.5 * 1024 * 1024 ||
            !config.allowedFormats.includes(normalizedMime);

          let finalDataUrl = rawDataUrl;
          let finalMime = config.allowedFormats.includes(normalizedMime) ? normalizedMime : 'image/jpeg';

          if (needsResize) {
            const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
            const canvas = document.createElement('canvas');
            canvas.width = Math.max(1, Math.round(img.width * scale));
            canvas.height = Math.max(1, Math.round(img.height * scale));
            const ctx = canvas.getContext('2d');
            if (ctx) {
              ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
              finalMime = 'image/jpeg';
              finalDataUrl = canvas.toDataURL('image/jpeg', 0.9);
            }
          }

          const base64 = finalDataUrl.split(',')[1] || '';
          const approxBytes = Math.round((base64.length * 3) / 4);
          const maxBytes = config.maxUploadMb * 1024 * 1024;
          if (approxBytes > maxBytes) {
            reject(new Error(`${t.upload.fileTooLarge} (${config.maxUploadMb} MB)`));
            return;
          }

          resolve({
            id: `photo-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            name: file.name,
            mimeType: finalMime,
            sizeKb: Math.max(1, Math.round(approxBytes / 1024)),
            dataUrl: finalDataUrl,
            base64,
            status: 'pending',
          });
        };
        img.onerror = () => reject(new Error(t.upload.invalidFormat));
        img.src = rawDataUrl;
      };
      reader.onerror = () => reject(new Error('Failed to read selected file.'));
      reader.readAsDataURL(file);
    });
  };

  const handleFilesAdded = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploadError(null);
    const added: QueuedPhoto[] = [];
    for (const file of Array.from(files)) {
      try {
        const item = await readFileAsPhoto(file);
        added.push(item);
      } catch (err: unknown) {
        setUploadError(err instanceof Error ? err.message : t.upload.invalidFormat);
      }
    }
    if (added.length > 0) {
      setQueue((prev) => [...prev, ...added]);
      setSelectedId(added[0].id);
    }
  };

  const handleReplaceFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !activeItem) return;
    setUploadError(null);
    try {
      const replacement = await readFileAsPhoto(file);
      setQueue((prev) =>
        prev.map((q) => (q.id === activeItem.id ? { ...replacement, id: activeItem.id } : q))
      );
    } catch (err: unknown) {
      setUploadError(err instanceof Error ? err.message : t.upload.invalidFormat);
    }
  };

  const handleLoadSample = async (sample: (typeof SAMPLE_CARS)[number]) => {
    setUploadError(null);
    try {
      const resp = await fetch(sample.url);
      const blob = await resp.blob();
      const file = new File([blob], `${sample.id}.jpg`, { type: 'image/jpeg' });
      const item = await readFileAsPhoto(file);
      item.name = sample.label;
      setQueue((prev) => [...prev, item]);
      setSelectedId(item.id);
    } catch {
      setUploadError('Could not load sample vehicle image.');
    }
  };

  const handleRemoveItem = (id: string) => {
    setQueue((prev) => {
      const filtered = prev.filter((q) => q.id !== id);
      if (selectedId === id) {
        setSelectedId(filtered[0]?.id || null);
      }
      return filtered;
    });
  };

  const analyzeSingleItem = async (item: QueuedPhoto) => {
    setQueue((prev) =>
      prev.map((q) => (q.id === item.id ? { ...q, status: 'analyzing', error: undefined } : q))
    );
    try {
      const res = await fetch('/api/identify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: item.base64,
          mimeType: item.mimeType,
          language: lang,
          saveToHistory: true,
        }),
      });
      const data = (await res.json()) as CarIdentificationResult & { error?: string };
      if (!res.ok) {
        throw new Error(data.error || 'Server error while identifying vehicle.');
      }
      setQueue((prev) =>
        prev.map((q) => (q.id === item.id ? { ...q, status: 'done', result: data } : q))
      );
      onIdentified();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unable to reach AI identification service.';
      setQueue((prev) =>
        prev.map((q) => (q.id === item.id ? { ...q, status: 'error', error: msg } : q))
      );
    }
  };

  const handleAnalyzeSelected = async () => {
    if (!activeItem || activeItem.status === 'analyzing') return;
    await analyzeSingleItem(activeItem);
  };

  const handleAnalyzeAll = async () => {
    if (isBatchRunning) return;
    setIsBatchRunning(true);
    const pendingItems = queue.filter((q) => q.status === 'pending' || q.status === 'error');
    for (const item of pendingItems) {
      setSelectedId(item.id);
      await analyzeSingleItem(item);
    }
    setIsBatchRunning(false);
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    void handleFilesAdded(e.dataTransfer.files);
  };

  return (
    <div className="space-y-10">
      {/* Hero + Studio split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Left: Editorial Hero & Sample Vehicles */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-6">
          <div>
            <p className="text-xs font-mono tracking-wider text-blue-600 dark:text-blue-400">
              {t.motto}
            </p>
            <h1 className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white leading-tight [text-wrap:balance]">
              {t.heroTitle}
            </h1>
            <p className="mt-4 text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              {t.heroSubtitle}
            </p>
          </div>

          {/* Showcase studio visual */}
          <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900 relative aspect-[16/9]">
            <img
              src="/src/assets/images/hero_car_studio_1795805091110.jpg"
              alt="Mercedes-Benz E-Class W213 Vision Recognition Studio"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent flex items-end p-4">
              <div className="text-xs text-slate-200 flex items-center gap-2 font-mono">
                <span>Mercedes-Benz E-Class</span>
                <span aria-hidden="true">·</span>
                <span className="text-blue-400">W213</span>
                <span aria-hidden="true">·</span>
                <span>2016–2023</span>
              </div>
            </div>
          </div>

          {/* Instant sample test cars */}
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2.5">
              {t.upload.samplesTitle}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-2">
              {SAMPLE_CARS.slice(1).map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => void handleLoadSample(sample)}
                  className="group flex items-center gap-2.5 p-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1221] hover:border-blue-500 dark:hover:border-blue-500 transition-colors text-left cursor-pointer"
                >
                  <img
                    src={sample.url}
                    alt={sample.label}
                    referrerPolicy="no-referrer"
                    className="w-11 h-9 rounded object-cover shrink-0 bg-slate-800"
                  />
                  <span className="text-xs font-medium text-slate-700 dark:text-slate-200 truncate group-hover:text-blue-600 dark:group-hover:text-blue-400">
                    {sample.label}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Interactive Upload & Preview Console */}
        <div className="lg:col-span-7 flex flex-col rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1221] overflow-hidden">
          {config.maintenanceMode && (
            <div className="px-6 py-4 bg-amber-50 dark:bg-amber-950/30 border-b border-amber-200 dark:border-amber-900/60 flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-amber-900 dark:text-amber-200">
                  {t.upload.maintenanceTitle}
                </p>
                <p className="text-xs text-amber-800 dark:text-amber-300">
                  {t.upload.maintenanceDesc}
                </p>
              </div>
            </div>
          )}

          <div className="p-6 flex-1 flex flex-col justify-between gap-5">
            {/* Hidden file inputs */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              className="hidden"
              onChange={(e) => {
                void handleFilesAdded(e.target.files);
                e.target.value = '';
              }}
            />
            <input
              ref={replaceInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => void handleReplaceFile(e)}
            />

            {/* Dropzone or Active Preview */}
            {!activeItem ? (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={onDrop}
                onClick={() => fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click();
                }}
                className={`flex-1 min-h-[320px] rounded-xl border-2 border-dashed transition-colors flex flex-col items-center justify-center p-8 text-center cursor-pointer ${
                  isDragging
                    ? 'border-blue-500 bg-blue-50/70 dark:bg-blue-950/30'
                    : 'border-slate-300 dark:border-slate-700 hover:border-blue-500 dark:hover:border-blue-500 bg-slate-50/70 dark:bg-[#070C17]'
                }`}
              >
                <div className="w-14 h-14 rounded-xl bg-blue-600/10 dark:bg-blue-500/15 flex items-center justify-center text-blue-600 dark:text-blue-400 mb-4">
                  <Upload className="w-7 h-7" />
                </div>
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                  {t.upload.title}
                </h2>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300 max-w-md">
                  {t.upload.subtitle}
                </p>
                <div className="mt-5">
                  <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors">
                    <ImagePlus className="w-4 h-4" />
                    {t.upload.browseBtn}
                  </span>
                </div>
                <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
                  {t.upload.formatsHint} · Max {config.maxUploadMb} MB
                </p>
                <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
                  {t.upload.galleryHint}
                </p>
              </div>
            ) : (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={onDrop}
                className="space-y-4"
              >
                {/* Preview viewport */}
                <div className="relative aspect-[16/10] w-full rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-950">
                  <img
                    src={activeItem.dataUrl}
                    alt={activeItem.name}
                    className="w-full h-full object-contain"
                  />

                  {/* Optical Scan Animation during analysis */}
                  {activeItem.status === 'analyzing' && (
                    <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-[2px] flex flex-col items-center justify-center p-6 text-center">
                      <div className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-blue-500/40 via-sky-400/20 to-transparent border-t-2 border-blue-400 animate-scan-sweep pointer-events-none" />
                      <Loader2 className="w-8 h-8 text-blue-400 animate-spin mb-3" />
                      <p className="text-sm font-semibold text-white">{t.upload.analyzing}</p>
                      <p className="mt-1 text-xs text-slate-300 max-w-sm">
                        {t.upload.analyzingSub}
                      </p>
                    </div>
                  )}

                  {/* Top-right replace / delete controls */}
                  {activeItem.status !== 'analyzing' && (
                    <div className="absolute top-3 right-3 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => replaceInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900/85 hover:bg-slate-900 text-white text-xs font-medium backdrop-blur-sm transition-colors cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        {t.upload.replaceBtn}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveItem(activeItem.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-600/90 hover:bg-rose-600 text-white text-xs font-medium backdrop-blur-sm transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        {t.upload.removeBtn}
                      </button>
                    </div>
                  )}

                  <div className="absolute bottom-3 left-3 px-3 py-1.5 rounded-lg bg-slate-950/80 text-xs text-slate-200 font-mono tabular-nums backdrop-blur-sm">
                    {activeItem.name} · {activeItem.sizeKb} KB
                  </div>
                </div>

                {/* Multi-image queue strip */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 overflow-x-auto py-1">
                    {queue.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedId(item.id)}
                        className={`relative w-16 h-12 rounded-lg overflow-hidden border-2 transition-all shrink-0 cursor-pointer ${
                          item.id === activeItem.id
                            ? 'border-blue-600 dark:border-blue-400'
                            : 'border-slate-200 dark:border-slate-700 opacity-75 hover:opacity-100'
                        }`}
                      >
                        <img
                          src={item.dataUrl}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                        {item.status === 'done' && (
                          <span className="absolute bottom-1 right-1 w-4 h-4 rounded-full bg-emerald-500 text-white flex items-center justify-center">
                            <CheckCircle2 className="w-3 h-3" />
                          </span>
                        )}
                        {item.status === 'analyzing' && (
                          <span className="absolute inset-0 bg-slate-950/60 flex items-center justify-center">
                            <Loader2 className="w-4 h-4 text-blue-400 animate-spin" />
                          </span>
                        )}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3 h-12 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <ImagePlus className="w-4 h-4" />
                      {t.upload.addMoreBtn}
                    </button>
                  </div>
                </div>

                {activeItem.error && (
                  <div className="p-3.5 rounded-lg bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/60 text-xs text-rose-800 dark:text-rose-200 flex items-center gap-2.5">
                    <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                    <span>{activeItem.error}</span>
                  </div>
                )}
              </div>
            )}

            {uploadError && (
              <div className="p-3.5 rounded-lg bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/60 text-xs text-rose-800 dark:text-rose-200 flex items-center gap-2.5">
                <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                <span>{uploadError}</span>
              </div>
            )}

            {/* Primary Action Footer */}
            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <ShieldCheck className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                <span>{t.upload.privacyNote}</span>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 ml-auto">
                {queue.length > 1 && (
                  <button
                    type="button"
                    disabled={isBatchRunning || config.maintenanceMode}
                    onClick={() => void handleAnalyzeAll()}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <CarFront className="w-4 h-4" />
                    {t.upload.identifyAllBtn} ({queue.length})
                  </button>
                )}

                <button
                  type="button"
                  disabled={!activeItem || activeItem.status === 'analyzing' || config.maintenanceMode}
                  onClick={() => void handleAnalyzeSelected()}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold tracking-wide transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {activeItem?.status === 'analyzing' ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <ScanLine className="w-4 h-4" />
                  )}
                  {t.upload.identifyBtn}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Active Result Display */}
      {activeItem?.result && (
        <ResultCard
          result={activeItem.result}
          previewUrl={activeItem.dataUrl}
          lang={lang}
          confidenceThreshold={config.confidenceThreshold}
          onAddToCompare={onAddToCompare}
        />
      )}

      {/* Additional completed results from queue if multiple images were analyzed separately */}
      {queue.filter((q) => q.result && q.id !== activeItem?.id).length > 0 && (
        <div className="space-y-6">
          {queue
            .filter((q) => q.result && q.id !== activeItem?.id)
            .map((item) =>
              item.result ? (
                <ResultCard
                  key={item.id}
                  result={item.result}
                  previewUrl={item.dataUrl}
                  lang={lang}
                  confidenceThreshold={config.confidenceThreshold}
                  onAddToCompare={onAddToCompare}
                />
              ) : null
            )}
        </div>
      )}
    </div>
  );
}
