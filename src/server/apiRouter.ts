import express, { type Express, type RequestHandler } from 'express';
import { PROFILE_BOUNDS } from '../constants/aqi.ts';
import type { HouseholdProfile, LiveAirCheckResult, SmogPlan } from '../types/air.ts';
import { validateProfileInput } from '../utils/sanitization.ts';
import {
  askSmogAssistant,
  checkLocalWinterAir,
  generateTailoredSmogPlan,
} from './gemini.ts';
import {
  createRateLimiter,
  normalizeProfilePayload,
  sanitizeInputText,
} from './security.ts';

/** Injectable server AI handler signatures for testability. */
export interface AiServiceHandlers {
  generateTailoredSmogPlan: (profile: HouseholdProfile) => Promise<SmogPlan>;
  checkLocalWinterAir: (city: string) => Promise<LiveAirCheckResult>;
  askSmogAssistant: (
    question: string,
    profile: HouseholdProfile,
    adoptedTitles: string[]
  ) => Promise<string>;
}

/** Configuration options for `createApiApp`. */
export interface ApiAppOptions {
  aiHandlers?: AiServiceHandlers;
  rateLimitMax?: number;
  rateLimitWindowMs?: number;
}

function mapAiErrorResponse(err: unknown, fallbackMessage: string): {
  status: number;
  message: string;
} {
  const raw = err instanceof Error ? err.message : fallbackMessage;
  if (raw.includes('GEMINI_API_KEY')) {
    return { status: 503, message: raw };
  }
  return { status: 502, message: fallbackMessage };
}

/**
 * Builds the configured Express API application with security headers,
 * strict input validation, and per-IP rate limiting.
 */
export function createApiApp(options: ApiAppOptions = {}): Express {
  const handlers: AiServiceHandlers = options.aiHandlers ?? {
    generateTailoredSmogPlan,
    checkLocalWinterAir,
    askSmogAssistant,
  };

  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');
    next();
  });

  const aiRateLimiter = createRateLimiter({
    windowMs: options.rateLimitWindowMs ?? 60_000,
    maxRequests: options.rateLimitMax ?? 25,
  });

  const enforceAiRateLimit: RequestHandler = (req, res, next) => {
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
      const body = (req.body ?? {}) as Partial<HouseholdProfile>;
      const cleanCity = sanitizeInputText(body.city, PROFILE_BOUNDS.maxCityLength);
      const validation = validateProfileInput({ ...body, city: cleanCity });
      if (!validation.valid) {
        return res.status(400).json({
          error: 'Invalid household profile input.',
          details: validation.errors,
        });
      }

      const profile = normalizeProfilePayload(body, cleanCity);
      const plan = await handlers.generateTailoredSmogPlan(profile);
      return res.json({ plan });
    } catch (err) {
      const mapped = mapAiErrorResponse(err, 'Failed to generate tailored smog plan.');
      return res.status(mapped.status).json({ error: mapped.message });
    }
  });

  app.post('/api/air-check', enforceAiRateLimit, async (req, res) => {
    try {
      const city = sanitizeInputText(req.body?.city, PROFILE_BOUNDS.maxCityLength);
      if (city.length < PROFILE_BOUNDS.minCityLength) {
        return res.status(400).json({ error: 'Please provide a valid city name (2–100 chars).' });
      }
      const result = await handlers.checkLocalWinterAir(city);
      return res.json({ result });
    } catch (err) {
      const mapped = mapAiErrorResponse(err, 'Failed to check local air quality.');
      return res.status(mapped.status).json({ error: mapped.message });
    }
  });

  app.post('/api/assistant', enforceAiRateLimit, async (req, res) => {
    try {
      const question = sanitizeInputText(req.body?.question, 800);
      if (question.length < 3) {
        return res.status(400).json({ error: 'Enter a question between 3 and 800 characters.' });
      }
      const rawProfile = req.body?.profile as Partial<HouseholdProfile> | undefined;
      const cleanCity = sanitizeInputText(rawProfile?.city, PROFILE_BOUNDS.maxCityLength);
      if (!rawProfile || !validateProfileInput({ ...rawProfile, city: cleanCity }).valid) {
        return res.status(400).json({ error: 'Invalid or missing active household profile.' });
      }

      const safeProfile = normalizeProfilePayload(rawProfile, cleanCity);
      const adoptedTitles = Array.isArray(req.body?.adoptedTitles)
        ? req.body.adoptedTitles
            .map((t: unknown) => sanitizeInputText(t, 120))
            .filter(Boolean)
            .slice(0, 20)
        : [];

      const answer = await handlers.askSmogAssistant(question, safeProfile, adoptedTitles);
      return res.json({ answer });
    } catch (err) {
      const mapped = mapAiErrorResponse(err, 'Assistant request failed.');
      return res.status(mapped.status).json({ error: mapped.message });
    }
  });

  return app;
}
