import { PROFILE_BOUNDS } from '../constants/aqi.ts';
import type { HouseholdProfile } from '../types/air.ts';
import { isSafeHttpUrl, sanitizeInputText } from '../utils/sanitization.ts';

export { isSafeHttpUrl, sanitizeInputText };

/** Decision returned by the per-key fixed-window rate limiter. */
export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

/**
 * Creates a bounded in-memory per-key fixed-window rate limiter.
 */
export function createRateLimiter(options: { windowMs: number; maxRequests: number }) {
  const { windowMs, maxRequests } = options;
  const buckets = new Map<string, { count: number; resetAt: number }>();

  return function checkLimit(key: string, now = Date.now()): RateLimitResult {
    if (buckets.size > 500) {
      for (const [k, entry] of buckets.entries()) {
        if (entry.resetAt <= now) {
          buckets.delete(k);
        }
      }
    }

    const existing = buckets.get(key);
    if (!existing || existing.resetAt <= now) {
      buckets.set(key, { count: 1, resetAt: now + windowMs });
      return {
        allowed: true,
        remaining: Math.max(0, maxRequests - 1),
        retryAfterSeconds: 0,
      };
    }

    if (existing.count >= maxRequests) {
      return {
        allowed: false,
        remaining: 0,
        retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
      };
    }

    existing.count += 1;
    return {
      allowed: true,
      remaining: Math.max(0, maxRequests - existing.count),
      retryAfterSeconds: 0,
    };
  };
}

/**
 * Normalizes and sanitizes an untrusted household profile payload on the server.
 */
export function normalizeProfilePayload(
  raw: Partial<HouseholdProfile>,
  cleanCity: string
): HouseholdProfile {
  return {
    city: cleanCity,
    aqi: Number(raw.aqi),
    pm25: Number(raw.pm25) || 50,
    householdType: raw.householdType || 'Parents & Young Kids',
    householdSize: Number(raw.householdSize) || 3,
    commuteMode: raw.commuteMode || 'Car / SUV',
    heatingSource: raw.heatingSource || 'Natural Gas',
    sensitivity: raw.sensitivity || 'Standard',
    lifestyleNotes: sanitizeInputText(raw.lifestyleNotes, PROFILE_BOUNDS.maxNotesLength),
  };
}
