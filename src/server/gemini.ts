import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import type { HouseholdProfile, LiveAirCheckResult, SmogPlan } from '../types/air.ts';
import { buildSmogPlanPrompt, parseSmogPlanResponse, SMOG_PLAN_SCHEMA } from './planSchema.ts';
import { isSafeHttpUrl } from './security.ts';

const MODEL_NAME = 'gemini-4-hydrogen';

let cachedClient: { apiKey: string; client: GoogleGenAI } | null = null;

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey.trim() === '' || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error(
      'GEMINI_API_KEY is not configured. Add your key in Settings > Secrets to run live AI plan generation.'
    );
  }
  if (cachedClient && cachedClient.apiKey === apiKey) {
    return cachedClient.client;
  }
  const client = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
  cachedClient = { apiKey, client };
  return client;
}

/**
 * Extracts approximate AQI and PM2.5 numbers from a plain-text air quality summary.
 */
export function extractLiveAirMetrics(summary: string): {
  estimatedAqi: number | null;
  estimatedPm25: number | null;
} {
  const aqiMatch = summary.match(/\bAQI\s*(?:of|around|is|near|:)?\s*(\d{2,3})\b/i);
  const pmMatch = summary.match(/\bPM2\.5\s*(?:of|around|is|near|:)?\s*(\d{1,3}(?:\.\d+)?)\b/i);
  const estimatedAqi = aqiMatch ? Number(aqiMatch[1]) : null;
  const estimatedPm25 = pmMatch ? Number(pmMatch[1]) : null;

  return {
    estimatedAqi:
      estimatedAqi !== null && estimatedAqi >= 10 && estimatedAqi <= 999 ? estimatedAqi : null,
    estimatedPm25:
      estimatedPm25 !== null && estimatedPm25 >= 1 && estimatedPm25 <= 999 ? estimatedPm25 : null,
  };
}

export async function generateTailoredSmogPlan(profile: HouseholdProfile): Promise<SmogPlan> {
  const ai = getAiClient();
  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: buildSmogPlanPrompt(profile),
    config: {
      systemInstruction:
        'You are ClearAir, an urban air quality scientist and low-emission household advisor. Give specific, actionable, empathetic, scientifically accurate guidance tailored to winter thermal inversions and urban smog. Avoid generic fluff and clearly explain cause-and-effect impact.',
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      responseMimeType: 'application/json',
      responseSchema: SMOG_PLAN_SCHEMA,
    },
  });

  const rawText = (response.text ?? '').trim();
  if (!rawText) {
    throw new Error('The AI model returned an empty response. Please try again.');
  }

  return parseSmogPlanResponse(rawText, profile.city);
}

export async function checkLocalWinterAir(city: string): Promise<LiveAirCheckResult> {
  const ai = getAiClient();
  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: `Check the latest winter air quality index (AQI), PM2.5 levels, and local weather inversion / smog drivers for ${city}. Provide:
1) A short 2-sentence plain summary of current or typical late-November/winter smog conditions in ${city}.
2) If reported, mention the approximate numeric AQI and PM2.5 (ug/m3).
3) One sentence on local wind/temperature inversion behavior affecting when outdoor ventilation is safest.`,
    config: {
      tools: [{ googleSearch: {} }],
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
    },
  });

  const summary = (response.text ?? '').trim();
  const rawChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
  const sources = rawChunks
    .map((chunk) => {
      const web = (chunk as { web?: { title?: string; uri?: string } }).web;
      if (!web?.uri || !isSafeHttpUrl(web.uri)) return null;
      return {
        title: web.title || web.uri,
        uri: web.uri,
      };
    })
    .filter((item): item is { title: string; uri: string } => item !== null)
    .slice(0, 4);

  const { estimatedAqi, estimatedPm25 } = extractLiveAirMetrics(summary);

  return {
    city,
    summary: summary || `Retrieved latest winter air quality overview for ${city}.`,
    estimatedAqi,
    estimatedPm25,
    inversionNote:
      'Use mid-afternoon thermal lift windows for brief cross-ventilation and keep filters running overnight.',
    sources,
  };
}

export async function askSmogAssistant(
  question: string,
  profile: HouseholdProfile,
  adoptedTitles: string[]
): Promise<string> {
  const ai = getAiClient();
  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: `User question: ${question}`,
    config: {
      systemInstruction: `You are ClearAir, a warm, practical air quality and low-emission family advisor.
Active Household Context:
- Location: ${profile.city} (AQI ${profile.aqi}, PM2.5 ~${profile.pm25} ug/m3)
- Household: ${profile.householdType} (${profile.householdSize} people), Sensitivity: ${profile.sensitivity}
- Commute: ${profile.commuteMode}, Heating/Cooking: ${profile.heatingSource}
- Already adopted actions: ${adoptedTitles.length > 0 ? adoptedTitles.join('; ') : 'None selected yet'}

Answer in 3–5 concise, well-structured sentences or brief bullet points without markdown clutter. Always include:
1. A concrete action tailored to their household and current AQI.
2. A clear explanation of the direct impact (both personal exposure reduction and community emissions avoided).`,
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
    },
  });

  const text = (response.text ?? '').trim();
  if (!text) {
    throw new Error('No response generated by the assistant. Please try rephrasing your question.');
  }
  return text;
}
