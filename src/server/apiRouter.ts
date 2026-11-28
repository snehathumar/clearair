import express, { type Express, type RequestHandler } from 'express';
import type { HouseholdProfile, LiveAirCheckResult, SmogPlan } from '../types/air.ts';
import { validateProfileInput } from '../utils/impactCalculator.ts';
import {
  askSmogAssistant,
  checkLocalWinterAir,
  generateTailoredSmogPlan,
} from './gemini.ts';
import { createRateLimiter, sanitizeInputText } from './security.ts';

export interface AiServiceHandlers {
  generateTailoredSmogPlan: (profile: HouseholdProfile) => Promise<SmogPlan>;
  checkLocalWinterAir: (city: string) => Promise<LiveAirCheckResult>;
  askSmogAssistant: (
    question: string,
    profile: HouseholdProfile,
    adoptedTitles: string[]
  ) => Promise<string>;
}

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
 * strict input validation, and rate limiting.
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
      const cleanCity = sanitizeInputText(body.city, 100);
      const validation = validateProfileInput({ ...body, city: cleanCity });
      if (!validation.valid) {
        return res.status(400).json({
          error: 'Invalid household profile input.',
          details: validation.errors,
        });
      }

      const profile: HouseholdProfile = {
        city: cleanCity,
        aqi: Number(body.aqi),
        pm25: Number(body.pm25) || 50,
        householdType: body.householdType || 'Parents & Young Kids',
        householdSize: Number(body.householdSize) || 3,
        commuteMode: body.commuteMode || 'Car / SUV',
        heatingSource: body.heatingSource || 'Natural Gas',
        sensitivity: body.sensitivity || 'Standard',
        lifestyleNotes: sanitizeInputText(body.lifestyleNotes, 400),
      };

      const plan = await handlers.generateTailoredSmogPlan(profile);
      return res.json({ plan });
    } catch (err) {
      const mapped = mapAiErrorResponse(err, 'Failed to generate tailored smog plan.');
      return res.status(mapped.status).json({ error: mapped.message });
    }
  });

  app.post('/api/air-check', enforceAiRateLimit, async (req, res) => {
    try {
      const city = sanitizeInputText(req.body?.city, 100);
      if (city.length < 2) {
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
      const cleanCity = sanitizeInputText(rawProfile?.city, 100);
      if (!rawProfile || !validateProfileInput({ ...rawProfile, city: cleanCity }).valid) {
        return res.status(400).json({ error: 'Invalid or missing active household profile.' });
      }

      const safeProfile: HouseholdProfile = {
        city: cleanCity,
        aqi: Number(rawProfile.aqi),
        pm25: Number(rawProfile.pm25) || 50,
        householdType: rawProfile.householdType || 'Parents & Young Kids',
        householdSize: Number(rawProfile.householdSize) || 3,
        commuteMode: rawProfile.commuteMode || 'Car / SUV',
        heatingSource: rawProfile.heatingSource || 'Natural Gas',
        sensitivity: rawProfile.sensitivity || 'Standard',
        lifestyleNotes: sanitizeInputText(rawProfile.lifestyleNotes, 400),
      };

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
