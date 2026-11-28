import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { CITY_PRESETS } from '../data/presets.ts';
import { createApiApp, type AiServiceHandlers } from './apiRouter.ts';

async function withTestServer(
  options: Parameters<typeof createApiApp>[0],
  run: (baseUrl: string) => Promise<void>
) {
  const app = createApiApp(options);
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  assert.ok(address && typeof address === 'object');
  const baseUrl = `http://127.0.0.1:${address.port}`;
  try {
    await run(baseUrl);
  } finally {
    await new Promise<void>((resolve, reject) =>
      server.close((err) => (err ? reject(err) : resolve()))
    );
  }
}

const stubHandlers: AiServiceHandlers = {
  async generateTailoredSmogPlan(profile) {
    return {
      ...CITY_PRESETS['Delhi NCR'].plan,
      city: profile.city,
      source: 'ai',
    };
  },
  async checkLocalWinterAir(city) {
    return {
      city,
      summary: `Moderate winter haze in ${city} with AQI around 145.`,
      estimatedAqi: 145,
      estimatedPm25: 53.5,
      inversionNote: 'Ventilate briefly around 14:00.',
      sources: [{ title: 'AirNow', uri: 'https://www.airnow.gov/' }],
    };
  },
  async askSmogAssistant(question, profile) {
    return `For ${profile.city} (AQI ${profile.aqi}): answer to "${question}".`;
  },
};

test('API health endpoint sets security headers and omits X-Powered-By', async () => {
  await withTestServer({ aiHandlers: stubHandlers }, async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(res.headers.get('referrer-policy'), 'strict-origin-when-cross-origin');
    assert.equal(res.headers.get('x-powered-by'), null);
    const body = (await res.json()) as { ok: boolean };
    assert.equal(body.ok, true);
  });
});

test('POST /api/generate-plan validates inputs and returns tailored plan', async () => {
  await withTestServer({ aiHandlers: stubHandlers }, async (baseUrl) => {
    const badRes = await fetch(`${baseUrl}/api/generate-plan`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ city: ' ', aqi: 9999, householdSize: 0 }),
    });
    assert.equal(badRes.status, 400);

    const goodRes = await fetch(`${baseUrl}/api/generate-plan`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        city: 'Lahore\u0000',
        aqi: 290,
        householdSize: 4,
        commuteMode: 'Car / SUV',
      }),
    });
    assert.equal(goodRes.status, 200);
    const data = (await goodRes.json()) as { plan: { city: string; source: string } };
    assert.equal(data.plan.city, 'Lahore');
    assert.equal(data.plan.source, 'ai');
  });
});

test('POST /api/air-check and /api/assistant enforce validation and rate limiting', async () => {
  await withTestServer({ aiHandlers: stubHandlers, rateLimitMax: 3 }, async (baseUrl) => {
    const badAir = await fetch(`${baseUrl}/api/air-check`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ city: 'x' }),
    });
    assert.equal(badAir.status, 400);

    const airRes = await fetch(`${baseUrl}/api/air-check`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ city: 'Milan' }),
    });
    assert.equal(airRes.status, 200);

    const chatRes = await fetch(`${baseUrl}/api/assistant`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        question: 'Is morning walking safe?',
        profile: CITY_PRESETS['Milan'].profile,
        adoptedTitles: ['Bedroom HEPA Zone'],
      }),
    });
    assert.equal(chatRes.status, 200);

    // 3rd valid request exceeds rateLimitMax=2
    const limited = await fetch(`${baseUrl}/api/air-check`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ city: 'Delhi NCR' }),
    });
    assert.equal(limited.status, 429);
    assert.ok(limited.headers.get('retry-after'));
  });
});

test('API surfaces 503 when GEMINI_API_KEY is missing without leaking internal errors', async () => {
  const missingKeyHandlers: AiServiceHandlers = {
    async generateTailoredSmogPlan() {
      throw new Error('GEMINI_API_KEY is not configured.');
    },
    async checkLocalWinterAir() {
      throw new Error('upstream stack trace secret');
    },
    async askSmogAssistant() {
      throw new Error('unexpected failure');
    },
  };

  await withTestServer({ aiHandlers: missingKeyHandlers }, async (baseUrl) => {
    const r503 = await fetch(`${baseUrl}/api/generate-plan`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(CITY_PRESETS['Milan'].profile),
    });
    assert.equal(r503.status, 503);

    const r502 = await fetch(`${baseUrl}/api/air-check`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ city: 'Milan' }),
    });
    assert.equal(r502.status, 502);
    const body = (await r502.json()) as { error: string };
    assert.equal(body.error, 'Failed to check local air quality.');
  });
});
