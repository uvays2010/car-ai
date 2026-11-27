import crypto from 'crypto';
import dotenv from 'dotenv';
import express, { NextFunction, Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { identifyVehicleFromImage, testAiConnection } from './server/ai.ts';
import {
  addHistoryEntry,
  addLog,
  addUser,
  bootstrapAdminPasscode,
  clearHistory,
  deleteCatalogVehicle,
  deleteHistoryEntry,
  getAdminStats,
  getCatalog,
  getHistory,
  getLogs,
  getSettings,
  getUsers,
  isEnvPasscodeConfigured,
  issueAdminToken,
  requiresAdminBootstrap,
  updateSettings,
  updateUserStatus,
  upsertCatalogVehicle,
  verifyAdminPasscode,
  verifyAdminToken,
} from './server/store.ts';
import type { Language } from './src/types/car.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

function validateImageMagicBytes(buf: Buffer, mimeType: string): boolean {
  if (buf.length < 12) return false;
  if (mimeType === 'image/jpeg') {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (mimeType === 'image/png') {
    return (
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47 &&
      buf[4] === 0x0d &&
      buf[5] === 0x0a &&
      buf[6] === 0x1a &&
      buf[7] === 0x0a
    );
  }
  if (mimeType === 'image/webp') {
    return (
      buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buf.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }
  return false;
}

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required.' });
  }
  const token = auth.slice(7).trim();
  if (!verifyAdminToken(token)) {
    return res.status(401).json({ error: 'Invalid or expired administrator session.' });
  }
  next();
}

async function startServer() {
  const app = express();

  app.use(express.json({ limit: '16mb' }));

  // Public runtime configuration
  app.get('/api/config', (_req, res) => {
    const s = getSettings();
    res.json({
      maxUploadMb: s.maxUploadMb,
      allowedFormats: s.allowedFormats,
      confidenceThreshold: s.confidenceThreshold,
      maintenanceMode: s.maintenanceMode,
      defaultLanguage: s.defaultLanguage,
    });
  });

  // Vehicle Recognition Endpoint (in-memory only — never persists raw user images)
  app.post('/api/identify', async (req, res) => {
    const startedAt = Date.now();
    const settings = getSettings();

    if (settings.maintenanceMode) {
      return res.status(503).json({
        error: 'Platform is temporarily in maintenance mode. Please check back shortly.',
      });
    }

    try {
      const body = req.body as {
        imageBase64?: unknown;
        mimeType?: unknown;
        language?: unknown;
        saveToHistory?: unknown;
      };

      const rawBase64 = typeof body.imageBase64 === 'string' ? body.imageBase64.trim() : '';
      const rawMime = typeof body.mimeType === 'string' ? body.mimeType.trim().toLowerCase() : '';
      const mimeType = rawMime === 'image/jpg' ? 'image/jpeg' : rawMime;
      const langRaw = typeof body.language === 'string' ? body.language : 'uz';
      const language: Language =
        langRaw === 'ru' || langRaw === 'en' || langRaw === 'uz' ? langRaw : 'uz';
      const saveToHistory = body.saveToHistory !== false;

      if (!rawBase64 || !mimeType) {
        return res.status(400).json({ error: 'Image payload and MIME type are required.' });
      }

      if (!settings.allowedFormats.includes(mimeType)) {
        return res.status(400).json({
          error: `Unsupported format (${mimeType}). Supported: JPG, JPEG, PNG, WEBP.`,
        });
      }

      const cleanedBase64 = rawBase64.replace(/^data:[^;]+;base64,/, '');
      const buffer = Buffer.from(cleanedBase64, 'base64');
      const sizeKb = Math.round(buffer.length / 1024);
      const maxBytes = settings.maxUploadMb * 1024 * 1024;

      if (buffer.length === 0 || buffer.length > maxBytes) {
        return res.status(400).json({
          error: `Image size (${(buffer.length / (1024 * 1024)).toFixed(2)} MB) exceeds the ${settings.maxUploadMb} MB limit.`,
        });
      }

      if (!validateImageMagicBytes(buffer, mimeType)) {
        return res.status(400).json({
          error: 'File content does not match a valid JPG, PNG, or WEBP image.',
        });
      }

      const result = await identifyVehicleFromImage(cleanedBase64, mimeType, language);

      const label =
        result.isVehicle && result.brand !== 'Unknown'
          ? `${result.brand} ${result.model}${result.generation !== 'Unknown' ? ` (${result.generation})` : ''}`
          : 'Unidentified / Non-Vehicle';

      addLog({
        id: `log-${crypto.randomUUID().slice(0, 8)}`,
        timestamp: new Date().toISOString(),
        status: !result.isVehicle || result.imageQuality === 'poor' ? 'warning' : 'success',
        detectedLabel: label,
        confidence: result.confidenceScore,
        latencyMs: result.latencyMs,
        errorMessage: result.visibilityWarning || undefined,
        imageMime: mimeType,
        imageSizeKb: sizeKb,
      });

      if (saveToHistory && result.isVehicle) {
        addHistoryEntry({
          id: result.id,
          analyzedAt: result.analyzedAt,
          brand: result.brand,
          model: result.model,
          generation: result.generation,
          productionYear: result.productionYear,
          bodyType: result.bodyType,
          color: result.color,
          confidenceScore: result.confidenceScore,
          imageQuality: result.imageQuality,
          result,
        });
      }

      res.json(result);
    } catch (err: unknown) {
      const rawMsg = err instanceof Error ? err.message : 'Vehicle identification failed.';
      const langRaw = typeof req.body?.language === 'string' ? req.body.language : 'uz';
      const isBusy =
        rawMsg.includes('503') ||
        rawMsg.includes('UNAVAILABLE') ||
        rawMsg.includes('high demand') ||
        rawMsg.includes('429');

      const friendlyMsg = isBusy
        ? langRaw === 'ru'
          ? 'Сервер ИИ сейчас перегружен. Пожалуйста, повторите попытку через пару секунд.'
          : langRaw === 'en'
          ? 'The AI recognition service is experiencing high demand. Please retry in a moment.'
          : 'AI tahlil serveri hozir band. Iltimos, bir necha soniyadan so‘ng qayta urinib ko‘ring.'
        : rawMsg;

      addLog({
        id: `log-${crypto.randomUUID().slice(0, 8)}`,
        timestamp: new Date().toISOString(),
        status: 'error',
        detectedLabel: 'Analysis Failed',
        confidence: 0,
        latencyMs: Date.now() - startedAt,
        errorMessage: rawMsg,
        imageMime: typeof req.body?.mimeType === 'string' ? req.body.mimeType : 'unknown',
        imageSizeKb: 0,
      });
      res.status(502).json({ error: friendlyMsg });
    }
  });

  // Public Catalog
  app.get('/api/catalog', (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q : undefined;
    const brand = typeof req.query.brand === 'string' ? req.query.brand : undefined;
    res.json(getCatalog(q, brand));
  });

  // Public History (anonymized identification records, no raw images)
  app.get('/api/history', (_req, res) => {
    res.json(getHistory());
  });

  app.delete('/api/history/:id', (req, res) => {
    const ok = deleteHistoryEntry(req.params.id);
    if (!ok) return res.status(404).json({ error: 'History item not found.' });
    res.json({ ok: true });
  });

  app.delete('/api/history', (_req, res) => {
    clearHistory();
    res.json({ ok: true });
  });

  // --- Admin Auth Endpoints ---
  app.get('/api/admin/auth/status', (req, res) => {
    const auth = req.headers.authorization;
    const token = auth && auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
    res.json({
      authenticated: token ? verifyAdminToken(token) : false,
      requiresBootstrap: requiresAdminBootstrap(),
      envConfigured: isEnvPasscodeConfigured(),
    });
  });

  app.post('/api/admin/auth/bootstrap', (req, res) => {
    if (!requiresAdminBootstrap()) {
      return res.status(409).json({ error: 'Administrator password is already configured.' });
    }
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (passcode.length < 6) {
      return res.status(400).json({ error: 'Passcode must be at least 6 characters.' });
    }
    const ok = bootstrapAdminPasscode(passcode);
    if (!ok) {
      return res.status(409).json({ error: 'Administrator setup is locked.' });
    }
    const token = issueAdminToken();
    res.json({ token });
  });

  app.post('/api/admin/auth/login', (req, res) => {
    if (requiresAdminBootstrap()) {
      return res.status(400).json({ error: 'Please complete first-run administrator setup first.' });
    }
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (!passcode || !verifyAdminPasscode(passcode)) {
      return res.status(401).json({ error: 'Invalid administrator passcode.' });
    }
    const token = issueAdminToken();
    res.json({ token });
  });

  // --- Protected Admin Endpoints ---
  app.get('/api/admin/stats', requireAdmin, (_req, res) => {
    res.json(getAdminStats());
  });

  app.get('/api/admin/logs', requireAdmin, (_req, res) => {
    res.json(getLogs());
  });

  app.post('/api/admin/catalog', requireAdmin, (req, res) => {
    const body = req.body as Record<string, unknown>;
    if (!body.brand || !body.model || !body.generation) {
      return res.status(400).json({ error: 'Brand, model, and generation are required.' });
    }
    const toList = (v: unknown): string[] =>
      Array.isArray(v)
        ? v.map((s) => String(s).trim()).filter(Boolean)
        : typeof v === 'string'
        ? v.split(',').map((s) => s.trim()).filter(Boolean)
        : [];

    const created = upsertCatalogVehicle({
      id: typeof body.id === 'string' ? body.id : undefined,
      brand: String(body.brand).trim(),
      manufacturer: String(body.manufacturer || body.brand).trim(),
      model: String(body.model).trim(),
      generation: String(body.generation).trim(),
      years: String(body.years || 'Unknown').trim(),
      bodyTypes: toList(body.bodyTypes),
      engines: toList(body.engines),
      transmissions: toList(body.transmissions),
      drivetrains: toList(body.drivetrains),
      fuelTypes: toList(body.fuelTypes),
      faceliftNotes: String(body.faceliftNotes || '').trim(),
      visualCues: toList(body.visualCues),
      overview: String(body.overview || '').trim(),
      imageUrl: typeof body.imageUrl === 'string' && body.imageUrl.trim() ? body.imageUrl.trim() : undefined,
      popularityScore: Number(body.popularityScore || 80),
    });
    res.json(created);
  });

  app.delete('/api/admin/catalog/:id', requireAdmin, (req, res) => {
    const ok = deleteCatalogVehicle(String(req.params.id));
    if (!ok) return res.status(404).json({ error: 'Vehicle not found.' });
    res.json({ ok: true });
  });

  app.get('/api/admin/users', requireAdmin, (_req, res) => {
    res.json(getUsers());
  });

  app.post('/api/admin/users', requireAdmin, (req, res) => {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim() : '';
    const roleRaw = req.body?.role;
    const role = roleRaw === 'admin' || roleRaw === 'analyst' ? roleRaw : 'member';
    if (!name || !email || !email.includes('@')) {
      return res.status(400).json({ error: 'Valid name and email are required.' });
    }
    res.json(addUser({ name, email, role, status: 'active' }));
  });

  app.patch('/api/admin/users/:id', requireAdmin, (req, res) => {
    const status = req.body?.status === 'suspended' ? 'suspended' : 'active';
    const updated = updateUserStatus(String(req.params.id), status);
    if (!updated) return res.status(404).json({ error: 'User not found.' });
    res.json(updated);
  });

  app.get('/api/admin/settings', requireAdmin, (_req, res) => {
    res.json(getSettings());
  });

  app.put('/api/admin/settings', requireAdmin, (req, res) => {
    const body = req.body as Record<string, unknown>;
    const updated = updateSettings({
      maxUploadMb: typeof body.maxUploadMb === 'number' ? body.maxUploadMb : undefined,
      confidenceThreshold:
        typeof body.confidenceThreshold === 'number' ? body.confidenceThreshold : undefined,
      maintenanceMode:
        typeof body.maintenanceMode === 'boolean' ? body.maintenanceMode : undefined,
      defaultLanguage:
        body.defaultLanguage === 'uz' || body.defaultLanguage === 'ru' || body.defaultLanguage === 'en'
          ? body.defaultLanguage
          : undefined,
    });
    res.json(updated);
  });

  app.post('/api/admin/test-ai', requireAdmin, async (_req, res) => {
    const result = await testAiConnection();
    res.json(result);
  });

  // Frontend serving (Vite middleware in dev, static dist in production)
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Production build not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CAR AI server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server error:', err);
  process.exit(1);
});
