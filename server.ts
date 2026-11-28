import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  askSmogAssistant,
  checkLocalWinterAir,
  generateTailoredSmogPlan,
} from './src/server/gemini.ts';
import { createRateLimiter } from './src/server/security.ts';
import { validateProfileInput } from './src/utils/impactCalculator.ts';
import type { HouseholdProfile } from './src/types/air.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '1mb' }));

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });

  const aiRateLimiter = createRateLimiter({ windowMs: 60_000, maxRequests: 25 });
  const enforceAiRateLimit: express.RequestHandler = (req, res, next) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    const check = aiRateLimiter(clientIp);
    if (!check.allowed) {
      res.setHeader('Retry-After', String(check.retryAfterSeconds));
      return res.status(429).json({
        error: 'Too many AI requests. Please wait a moment before trying again.',
      });
    }
    return next();
  };

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      hasGeminiKey: Boolean(
        process.env.GEMINI_API_KEY &&
          process.env.GEMINI_API_KEY.trim() !== '' &&
          process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'
      ),
    });
  });

  app.post('/api/generate-plan', enforceAiRateLimit, async (req, res) => {
    try {
      const body = req.body as Partial<HouseholdProfile>;
      const validation = validateProfileInput(body);
      if (!validation.valid) {
        return res.status(400).json({
          error: 'Invalid household profile input.',
          details: validation.errors,
        });
      }

      const profile: HouseholdProfile = {
        city: String(body.city).trim(),
        aqi: Number(body.aqi),
        pm25: Number(body.pm25) || 50,
        householdType: body.householdType || 'Parents & Young Kids',
        householdSize: Number(body.householdSize) || 3,
        commuteMode: body.commuteMode || 'Car / SUV',
        heatingSource: body.heatingSource || 'Natural Gas',
        sensitivity: body.sensitivity || 'Standard',
        lifestyleNotes: String(body.lifestyleNotes ?? '').slice(0, 400),
      };

      const plan = await generateTailoredSmogPlan(profile);
      return res.json({ plan });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to generate plan.';
      const status = message.includes('GEMINI_API_KEY') ? 503 : 502;
      return res.status(status).json({ error: message });
    }
  });

  app.post('/api/air-check', enforceAiRateLimit, async (req, res) => {
    try {
      const city = String(req.body?.city ?? '').trim();
      if (city.length < 2 || city.length > 100) {
        return res.status(400).json({ error: 'Please provide a valid city name (2–100 chars).' });
      }
      const result = await checkLocalWinterAir(city);
      return res.json({ result });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to check local air quality.';
      const status = message.includes('GEMINI_API_KEY') ? 503 : 502;
      return res.status(status).json({ error: message });
    }
  });

  app.post('/api/assistant', enforceAiRateLimit, async (req, res) => {
    try {
      const question = String(req.body?.question ?? '').trim();
      if (question.length < 3 || question.length > 800) {
        return res.status(400).json({ error: 'Enter a question between 3 and 800 characters.' });
      }
      const profile = req.body?.profile as HouseholdProfile | undefined;
      if (!profile || !validateProfileInput(profile).valid) {
        return res.status(400).json({ error: 'Invalid or missing active household profile.' });
      }
      const adoptedTitles = Array.isArray(req.body?.adoptedTitles)
        ? req.body.adoptedTitles.map((t: unknown) => String(t)).slice(0, 20)
        : [];

      const answer = await askSmogAssistant(question, profile, adoptedTitles);
      return res.json({ answer });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Assistant request failed.';
      const status = message.includes('GEMINI_API_KEY') ? 503 : 502;
      return res.status(status).json({ error: message });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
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
        res.status(404).send('Build output not found.');
      }
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`ClearAir server listening on http://localhost:${port}`);
  });
}

createApp();
