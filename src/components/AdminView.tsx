import {
  Activity,
  AlertCircle,
  CheckCircle2,
  Database,
  FileWarning,
  KeyRound,
  Loader2,
  LogOut,
  Plus,
  Settings,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import { FormEvent, useCallback, useEffect, useState } from 'react';
import { TRANSLATIONS } from '../i18n/translations.ts';
import type {
  AdminAuthStatus,
  AdminStats,
  AnalysisLog,
  CatalogVehicle,
  Language,
  PlatformUser,
  SiteSettings,
} from '../types/car.ts';

interface AdminViewProps {
  lang: Language;
  token: string | null;
  onTokenChange: (token: string | null) => void;
  catalog: CatalogVehicle[];
  onCatalogUpdated: () => void;
  onSettingsUpdated: () => void;
}

type AdminTab = 'overview' | 'database' | 'logs' | 'users' | 'settings';

export function AdminView({
  lang,
  token,
  onTokenChange,
  catalog,
  onCatalogUpdated,
  onSettingsUpdated,
}: AdminViewProps) {
  const t = TRANSLATIONS[lang];

  const [authStatus, setAuthStatus] = useState<AdminAuthStatus | null>(null);
  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [tab, setTab] = useState<AdminTab>('overview');
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [logs, setLogs] = useState<AnalysisLog[]>([]);
  const [logFilter, setLogFilter] = useState<'all' | 'success' | 'issues'>('all');
  const [users, setUsers] = useState<PlatformUser[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [settingsSaved, setSettingsSaved] = useState(false);

  const [apiTestResult, setApiTestResult] = useState<{
    ok: boolean;
    model: string;
    latencyMs: number;
    message: string;
  } | null>(null);
  const [testingApi, setTestingApi] = useState(false);

  // Add catalog form state
  const [newVehicle, setNewVehicle] = useState({
    brand: '',
    model: '',
    generation: '',
    years: '',
    bodyTypes: 'Sedan',
    engines: '',
    visualCues: '',
    overview: '',
  });
  const [savingVehicle, setSavingVehicle] = useState(false);

  // Add user form state
  const [newUser, setNewUser] = useState({ name: '', email: '', role: 'analyst' as 'admin' | 'analyst' | 'member' });

  const authHeaders = useCallback(
    () => ({
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    }),
    [token]
  );

  const checkAuthStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/auth/status', {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const data = (await res.json()) as AdminAuthStatus;
      setAuthStatus(data);
      if (!data.authenticated && token) {
        onTokenChange(null);
      }
    } catch {
      setAuthStatus({ authenticated: false, requiresBootstrap: false, envConfigured: false });
    }
  }, [token, onTokenChange]);

  const fetchAdminData = useCallback(async () => {
    if (!token) return;
    try {
      const [statsRes, logsRes, usersRes, settingsRes] = await Promise.all([
        fetch('/api/admin/stats', { headers: authHeaders() }),
        fetch('/api/admin/logs', { headers: authHeaders() }),
        fetch('/api/admin/users', { headers: authHeaders() }),
        fetch('/api/admin/settings', { headers: authHeaders() }),
      ]);
      if (statsRes.status === 401) {
        onTokenChange(null);
        return;
      }
      if (statsRes.ok) setStats((await statsRes.json()) as AdminStats);
      if (logsRes.ok) setLogs((await logsRes.json()) as AnalysisLog[]);
      if (usersRes.ok) setUsers((await usersRes.json()) as PlatformUser[]);
      if (settingsRes.ok) setSettings((await settingsRes.json()) as SiteSettings);
    } catch {
      // Keep UI interactive
    }
  }, [token, authHeaders, onTokenChange]);

  useEffect(() => {
    void checkAuthStatus();
  }, [checkAuthStatus]);

  useEffect(() => {
    if (token && authStatus?.authenticated) {
      void fetchAdminData();
    }
  }, [token, authStatus?.authenticated, fetchAdminData]);

  const handleBootstrap = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (passcode.length < 6) {
      setAuthError('Minimum 6 characters required.');
      return;
    }
    if (passcode !== confirmPasscode) {
      setAuthError('Passcodes do not match.');
      return;
    }
    setAuthLoading(true);
    try {
      const res = await fetch('/api/admin/auth/bootstrap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        throw new Error(data.error || 'Setup failed.');
      }
      setPasscode('');
      setConfirmPasscode('');
      onTokenChange(data.token);
      setAuthStatus({ authenticated: true, requiresBootstrap: false, envConfigured: false });
    } catch (err: unknown) {
      setAuthError(err instanceof Error ? err.message : 'Setup failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const res = await fetch('/api/admin/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        throw new Error(data.error || 'Invalid passcode.');
      }
      setPasscode('');
      onTokenChange(data.token);
      setAuthStatus((prev) =>
        prev ? { ...prev, authenticated: true } : { authenticated: true, requiresBootstrap: false, envConfigured: false }
      );
    } catch (err: unknown) {
      setAuthError(err instanceof Error ? err.message : 'Invalid passcode.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleTestAi = async () => {
    setTestingApi(true);
    try {
      const res = await fetch('/api/admin/test-ai', {
        method: 'POST',
        headers: authHeaders(),
      });
      const data = (await res.json()) as {
        ok: boolean;
        model: string;
        latencyMs: number;
        message: string;
      };
      setApiTestResult(data);
    } catch {
      setApiTestResult({
        ok: false,
        model: 'gemini-4-hydrogen',
        latencyMs: 0,
        message: 'Failed to reach server diagnostic route.',
      });
    } finally {
      setTestingApi(false);
    }
  };

  const handleAddVehicle = async (e: FormEvent) => {
    e.preventDefault();
    if (!newVehicle.brand || !newVehicle.model || !newVehicle.generation) return;
    setSavingVehicle(true);
    try {
      const res = await fetch('/api/admin/catalog', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({
          ...newVehicle,
          manufacturer: newVehicle.brand,
          transmissions: ['Automatic'],
          drivetrains: ['AWD / RWD'],
          fuelTypes: ['Petrol'],
          faceliftNotes: '',
        }),
      });
      if (res.ok) {
        setNewVehicle({
          brand: '',
          model: '',
          generation: '',
          years: '',
          bodyTypes: 'Sedan',
          engines: '',
          visualCues: '',
          overview: '',
        });
        onCatalogUpdated();
        void fetchAdminData();
      }
    } finally {
      setSavingVehicle(false);
    }
  };

  const handleDeleteVehicle = async (id: string) => {
    const res = await fetch(`/api/admin/catalog/${id}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    if (res.ok) {
      onCatalogUpdated();
      void fetchAdminData();
    }
  };

  const handleAddUser = async (e: FormEvent) => {
    e.preventDefault();
    if (!newUser.name || !newUser.email) return;
    const res = await fetch('/api/admin/users', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(newUser),
    });
    if (res.ok) {
      setNewUser({ name: '', email: '', role: 'analyst' });
      void fetchAdminData();
    }
  };

  const handleToggleUserStatus = async (user: PlatformUser) => {
    const nextStatus = user.status === 'active' ? 'suspended' : 'active';
    const res = await fetch(`/api/admin/users/${user.id}`, {
      method: 'PATCH',
      headers: authHeaders(),
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      void fetchAdminData();
    }
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    const res = await fetch('/api/admin/settings', {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(settings),
    });
    if (res.ok) {
      setSettings((await res.json()) as SiteSettings);
      setSettingsSaved(true);
      onSettingsUpdated();
      setTimeout(() => setSettingsSaved(false), 2200);
    }
  };

  // Unauthenticated gate
  if (!token || !authStatus?.authenticated) {
    const isBootstrap = Boolean(authStatus?.requiresBootstrap);
    return (
      <div className="max-w-md mx-auto py-8">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1221] p-7 space-y-5">
          <div className="w-11 h-11 rounded-lg bg-blue-600/10 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center">
            <KeyRound className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              {isBootstrap ? t.admin.setupTitle : t.admin.loginTitle}
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              {isBootstrap ? t.admin.setupDesc : t.admin.loginDesc}
            </p>
          </div>

          <form onSubmit={isBootstrap ? handleBootstrap : handleLogin} className="space-y-4">
            <input
              type="password"
              required
              minLength={isBootstrap ? 6 : 1}
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder={t.admin.passcodePlaceholder}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#070C17] text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
            />
            {isBootstrap && (
              <input
                type="password"
                required
                minLength={6}
                value={confirmPasscode}
                onChange={(e) => setConfirmPasscode(e.target.value)}
                placeholder={t.admin.confirmPlaceholder}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#070C17] text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
              />
            )}

            {authError && (
              <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/60 text-xs text-rose-700 dark:text-rose-200 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              {authLoading ? '...' : isBootstrap ? t.admin.setupBtn : t.admin.loginBtn}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const filteredLogs = logs.filter((l) => {
    if (logFilter === 'success') return l.status === 'success';
    if (logFilter === 'issues') return l.status !== 'success';
    return true;
  });

  const tabs: { id: AdminTab; label: string; icon: typeof Activity }[] = [
    { id: 'overview', label: t.admin.tabs.overview, icon: Activity },
    { id: 'database', label: t.admin.tabs.database, icon: Database },
    { id: 'logs', label: t.admin.tabs.logs, icon: FileWarning },
    { id: 'users', label: t.admin.tabs.users, icon: Users },
    { id: 'settings', label: t.admin.tabs.settings, icon: Settings },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            {t.admin.title}
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{t.admin.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => onTokenChange(null)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap shrink-0"
        >
          <LogOut className="w-3.5 h-3.5" />
          {t.admin.logoutBtn}
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-slate-100 dark:bg-[#0B1221] border border-slate-200 dark:border-slate-800 w-fit">
        {tabs.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-white dark:bg-blue-600 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Tab 1: Overview & API Health */}
      {tab === 'overview' && stats && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { label: t.admin.stats.totalAnalyses, value: String(stats.totalAnalyses) },
              { label: t.admin.stats.activeUsers, value: `${stats.activeUsers}/${stats.totalUsers}` },
              { label: t.admin.stats.successRate, value: `${stats.successRate}%` },
              { label: t.admin.stats.avgConfidence, value: `${stats.avgConfidence}%` },
              { label: t.admin.stats.avgLatency, value: `${stats.avgLatencyMs} ms` },
              { label: t.admin.stats.catalogSize, value: String(stats.catalogCount) },
            ].map((kpi) => (
              <div
                key={kpi.label}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1221] p-4"
              >
                <div className="text-xs text-slate-500 dark:text-slate-400">{kpi.label}</div>
                <div className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                  {kpi.value}
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Top Brands */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1221] p-6">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">
                {t.admin.stats.topBrands}
              </h3>
              {stats.topBrands.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">{t.admin.logs.empty}</p>
              ) : (
                <div className="space-y-3">
                  {stats.topBrands.map((b) => (
                    <div key={b.brand} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="font-medium text-slate-800 dark:text-slate-200">{b.brand}</span>
                        <span className="font-mono tabular-nums text-slate-500">{b.count}</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className="h-full bg-blue-600 rounded-full"
                          style={{
                            width: `${Math.min(100, Math.round((b.count / Math.max(1, stats.totalAnalyses)) * 100))}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Top Generations */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1221] p-6">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">
                {t.admin.stats.topGenerations}
              </h3>
              {stats.topGenerations.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">{t.admin.logs.empty}</p>
              ) : (
                <div className="space-y-3">
                  {stats.topGenerations.map((g) => (
                    <div key={g.label} className="flex items-center justify-between text-xs py-1.5 border-b border-slate-100 dark:border-slate-800/70">
                      <span className="font-medium text-slate-800 dark:text-slate-200">{g.label}</span>
                      <span className="font-mono tabular-nums font-semibold text-blue-600 dark:text-blue-400">
                        {g.count}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* API Diagnostics */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1221] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                <ShieldCheck className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span>{t.admin.stats.apiStatus}</span>
              </div>
              {apiTestResult && (
                <p
                  className={`text-xs flex items-center gap-1.5 ${
                    apiTestResult.ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {apiTestResult.ok ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
                  <span>
                    {apiTestResult.model} · {apiTestResult.latencyMs} ms · {apiTestResult.message}
                  </span>
                </p>
              )}
            </div>
            <button
              type="button"
              disabled={testingApi}
              onClick={() => void handleTestAi()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
            >
              {testingApi && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              {testingApi ? t.admin.stats.testingAi : t.admin.stats.testAiBtn}
            </button>
          </div>
        </div>
      )}

      {/* Tab 2: Vehicle Database CRUD */}
      {tab === 'database' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleAddVehicle}
            className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1221] p-5 space-y-3.5 h-fit"
          >
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              {t.admin.dbForm.addBtn}
            </h3>
            <input
              required
              placeholder={t.admin.dbForm.brand}
              value={newVehicle.brand}
              onChange={(e) => setNewVehicle({ ...newVehicle, brand: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#070C17] text-xs text-slate-900 dark:text-white"
            />
            <input
              required
              placeholder={t.admin.dbForm.model}
              value={newVehicle.model}
              onChange={(e) => setNewVehicle({ ...newVehicle, model: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#070C17] text-xs text-slate-900 dark:text-white"
            />
            <div className="grid grid-cols-2 gap-2.5">
              <input
                required
                placeholder={t.admin.dbForm.generation}
                value={newVehicle.generation}
                onChange={(e) => setNewVehicle({ ...newVehicle, generation: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#070C17] text-xs text-slate-900 dark:text-white"
              />
              <input
                required
                placeholder={t.admin.dbForm.years}
                value={newVehicle.years}
                onChange={(e) => setNewVehicle({ ...newVehicle, years: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#070C17] text-xs text-slate-900 dark:text-white"
              />
            </div>
            <input
              placeholder={t.admin.dbForm.bodyTypes}
              value={newVehicle.bodyTypes}
              onChange={(e) => setNewVehicle({ ...newVehicle, bodyTypes: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#070C17] text-xs text-slate-900 dark:text-white"
            />
            <input
              placeholder={t.admin.dbForm.engines}
              value={newVehicle.engines}
              onChange={(e) => setNewVehicle({ ...newVehicle, engines: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#070C17] text-xs text-slate-900 dark:text-white"
            />
            <input
              placeholder={t.admin.dbForm.visualCues}
              value={newVehicle.visualCues}
              onChange={(e) => setNewVehicle({ ...newVehicle, visualCues: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#070C17] text-xs text-slate-900 dark:text-white"
            />
            <textarea
              rows={2}
              placeholder={t.admin.dbForm.overview}
              value={newVehicle.overview}
              onChange={(e) => setNewVehicle({ ...newVehicle, overview: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#070C17] text-xs text-slate-900 dark:text-white"
            />
            <button
              type="submit"
              disabled={savingVehicle}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              {t.admin.dbForm.saveBtn}
            </button>
          </form>

          <div className="lg:col-span-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1221] overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <th className="p-3.5">{t.admin.dbForm.brand}</th>
                  <th className="p-3.5">{t.admin.dbForm.model}</th>
                  <th className="p-3.5">{t.admin.dbForm.generation}</th>
                  <th className="p-3.5">{t.admin.dbForm.years}</th>
                  <th className="p-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {catalog.map((v) => (
                  <tr key={v.id}>
                    <td className="p-3.5 font-semibold text-slate-900 dark:text-white">{v.brand}</td>
                    <td className="p-3.5 text-slate-700 dark:text-slate-300">{v.model}</td>
                    <td className="p-3.5 font-mono text-blue-600 dark:text-blue-400">{v.generation}</td>
                    <td className="p-3.5 font-mono tabular-nums text-slate-500">{v.years}</td>
                    <td className="p-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => void handleDeleteVehicle(v.id)}
                        className="p-1.5 rounded text-slate-400 hover:text-rose-500 cursor-pointer"
                        aria-label={t.admin.dbForm.deleteBtn}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Logs */}
      {tab === 'logs' && (
        <div className="space-y-4">
          <div className="flex items-center gap-1.5 p-1 rounded-lg bg-slate-100 dark:bg-[#0B1221] border border-slate-200 dark:border-slate-800 w-fit">
            {(['all', 'success', 'issues'] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setLogFilter(f)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
                  logFilter === f
                    ? 'bg-white dark:bg-blue-600 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {t.admin.logs[f]}
              </button>
            ))}
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1221] overflow-x-auto">
            {filteredLogs.length === 0 ? (
              <p className="p-8 text-center text-xs text-slate-500">{t.admin.logs.empty}</p>
            ) : (
              <table className="w-full text-left border-collapse text-xs min-w-[680px]">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5">Detected</th>
                    <th className="p-3.5 text-right">Confidence</th>
                    <th className="p-3.5 text-right">Latency</th>
                    <th className="p-3.5">Image</th>
                    <th className="p-3.5">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {filteredLogs.map((l) => (
                    <tr key={l.id}>
                      <td className="p-3.5 font-mono">
                        <span
                          className={
                            l.status === 'success'
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : l.status === 'warning'
                              ? 'text-amber-600 dark:text-amber-400'
                              : 'text-rose-600 dark:text-rose-400'
                          }
                        >
                          {l.status.toUpperCase()}
                        </span>
                      </td>
                      <td className="p-3.5 text-slate-800 dark:text-slate-200">
                        <div>{l.detectedLabel}</div>
                        {l.errorMessage && (
                          <div className="text-rose-600 dark:text-rose-400 mt-0.5">{l.errorMessage}</div>
                        )}
                      </td>
                      <td className="p-3.5 text-right font-mono tabular-nums">{l.confidence}%</td>
                      <td className="p-3.5 text-right font-mono tabular-nums">{l.latencyMs} ms</td>
                      <td className="p-3.5 font-mono text-slate-500">
                        {l.imageMime} · {l.imageSizeKb} KB
                      </td>
                      <td className="p-3.5 font-mono tabular-nums text-slate-500">
                        {new Date(l.timestamp).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* Tab 4: Users */}
      {tab === 'users' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleAddUser}
            className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1221] p-5 space-y-3.5 h-fit"
          >
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              {t.admin.users.addUser}
            </h3>
            <input
              required
              placeholder={t.admin.users.name}
              value={newUser.name}
              onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#070C17] text-xs text-slate-900 dark:text-white"
            />
            <input
              required
              type="email"
              placeholder={t.admin.users.email}
              value={newUser.email}
              onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#070C17] text-xs text-slate-900 dark:text-white"
            />
            <select
              value={newUser.role}
              onChange={(e) =>
                setNewUser({ ...newUser, role: e.target.value as 'admin' | 'analyst' | 'member' })
              }
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#070C17] text-xs text-slate-900 dark:text-white"
            >
              <option value="analyst">Analyst</option>
              <option value="member">Member</option>
              <option value="admin">Admin</option>
            </select>
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5" />
              {t.admin.users.addUser}
            </button>
          </form>

          <div className="lg:col-span-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1221] overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <th className="p-3.5">{t.admin.users.name}</th>
                  <th className="p-3.5">{t.admin.users.email}</th>
                  <th className="p-3.5">{t.admin.users.role}</th>
                  <th className="p-3.5">{t.admin.users.status}</th>
                  <th className="p-3.5 text-right">{t.admin.users.toggleStatus}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="p-3.5 font-semibold text-slate-900 dark:text-white">{u.name}</td>
                    <td className="p-3.5 font-mono text-slate-500">{u.email}</td>
                    <td className="p-3.5 uppercase font-mono text-slate-600 dark:text-slate-300">
                      {u.role}
                    </td>
                    <td className="p-3.5 font-mono">
                      <span
                        className={
                          u.status === 'active'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-rose-600 dark:text-rose-400'
                        }
                      >
                        {u.status}
                      </span>
                    </td>
                    <td className="p-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => void handleToggleUserStatus(u)}
                        className="px-2.5 py-1 rounded border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        {u.status === 'active' ? 'Suspend' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 5: Settings */}
      {tab === 'settings' && settings && (
        <form
          onSubmit={handleSaveSettings}
          className="max-w-xl rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1221] p-6 space-y-5"
        >
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              {t.admin.settings.maxUploadMb}
            </label>
            <input
              type="number"
              min={1}
              max={20}
              value={settings.maxUploadMb}
              onChange={(e) => setSettings({ ...settings, maxUploadMb: Number(e.target.value) })}
              className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#070C17] text-sm font-mono tabular-nums"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              {t.admin.settings.confidenceThreshold}
            </label>
            <input
              type="number"
              min={20}
              max={95}
              value={settings.confidenceThreshold}
              onChange={(e) =>
                setSettings({ ...settings, confidenceThreshold: Number(e.target.value) })
              }
              className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#070C17] text-sm font-mono tabular-nums"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              {t.admin.settings.defaultLanguage}
            </label>
            <select
              value={settings.defaultLanguage}
              onChange={(e) =>
                setSettings({ ...settings, defaultLanguage: e.target.value as Language })
              }
              className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#070C17] text-sm"
            >
              <option value="uz">O‘zbekcha</option>
              <option value="ru">Русский</option>
              <option value="en">English</option>
            </select>
          </div>

          <label className="flex items-center justify-between gap-4 pt-2 cursor-pointer">
            <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
              {t.admin.settings.maintenanceMode}
            </span>
            <input
              type="checkbox"
              checked={settings.maintenanceMode}
              onChange={(e) => setSettings({ ...settings, maintenanceMode: e.target.checked })}
              className="w-4 h-4 accent-blue-600"
            />
          </label>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
            >
              {t.admin.settings.saveSettings}
            </button>
            {settingsSaved && (
              <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                {t.admin.settings.saved}
              </span>
            )}
          </div>
        </form>
      )}
    </div>
  );
}
