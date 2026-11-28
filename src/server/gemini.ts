import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type { HouseholdProfile, LiveAirCheckResult, SmogPlan } from '../types/air.ts';
import { isSafeHttpUrl } from './security.ts';

const MODEL_NAME = 'gemini-4-hydrogen';

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey.trim() === '' || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error(
      'GEMINI_API_KEY is not configured. Add your key in Settings > Secrets to run live AI plan generation.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export async function generateTailoredSmogPlan(profile: HouseholdProfile): Promise<SmogPlan> {
  const ai = getAiClient();

  const prompt = `Create a practical, science-grounded winter smog and low-emission household plan for the following family profile:
- City / Neighborhood: ${profile.city}
- Current AQI: ${profile.aqi} (approx PM2.5: ${profile.pm25} ug/m3)
- Household Composition: ${profile.householdType} (${profile.householdSize} people)
- Primary Daily Commute: ${profile.commuteMode}
- Home Heating & Cooking Fuel: ${profile.heatingSource}
- Respiratory Sensitivity: ${profile.sensitivity}
- Additional Lifestyle Context: ${profile.lifestyleNotes || 'Standard urban winter schedule'}

Requirements:
1. Suggest 6 tailored low-emission daily routine actions across Morning, Midday, and Evening. Each must explicitly explain the direct impact of the choice (both health exposure reduction and emissions avoided).
2. Suggest 4 practical Indoor Air Quality (IAQ) hacks suited to their heating fuel and budget (include DIY, Low Cost, and Free options) with clear scientific mechanisms.
3. Suggest 3 high-leverage sustainable lifestyle swaps comparing their current habit to a low-emission alternative, with realistic daily CO2e kg saved, PM2.5 grams avoided, indoor PM2.5 reduction %, and monthly cost/benefit label.
4. Suggest 3 concrete neighborhood/community actions and a short shareable pledge paragraph.
Keep numbers realistic and grounded in environmental engineering.`;

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: prompt,
    config: {
      systemInstruction:
        'You are ClearAir, an urban air quality scientist and low-emission household advisor. Give specific, actionable, empathetic, scientifically accurate guidance tailored to winter thermal inversions and urban smog. Avoid generic fluff and clearly explain cause-and-effect impact.',
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          cityBrief: { type: Type.STRING },
          ventilationWindow: { type: Type.STRING },
          ventilationRationale: { type: Type.STRING },
          routines: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                timeBlock: { type: Type.STRING },
                category: { type: Type.STRING },
                title: { type: Type.STRING },
                action: { type: Type.STRING },
                directImpactExplanation: { type: Type.STRING },
                co2SavedKgPerDay: { type: Type.NUMBER },
                pm25AvoidedGramsPerDay: { type: Type.NUMBER },
                indoorPm25ReductionPct: { type: Type.NUMBER },
              },
              required: [
                'id',
                'timeBlock',
                'category',
                'title',
                'action',
                'directImpactExplanation',
                'co2SavedKgPerDay',
                'pm25AvoidedGramsPerDay',
                'indoorPm25ReductionPct',
              ],
            },
          },
          iaqHacks: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                title: { type: Type.STRING },
                costTier: { type: Type.STRING },
                roomFocus: { type: Type.STRING },
                steps: { type: Type.STRING },
                scienceMechanism: { type: Type.STRING },
                indoorPm25ReductionPct: { type: Type.NUMBER },
                co2SavedKgPerDay: { type: Type.NUMBER },
                pm25AvoidedGramsPerDay: { type: Type.NUMBER },
              },
              required: [
                'id',
                'title',
                'costTier',
                'roomFocus',
                'steps',
                'scienceMechanism',
                'indoorPm25ReductionPct',
                'co2SavedKgPerDay',
                'pm25AvoidedGramsPerDay',
              ],
            },
          },
          swaps: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                domain: { type: Type.STRING },
                currentHabit: { type: Type.STRING },
                sustainableAlternative: { type: Type.STRING },
                directImpactExplanation: { type: Type.STRING },
                co2SavedKgPerDay: { type: Type.NUMBER },
                pm25AvoidedGramsPerDay: { type: Type.NUMBER },
                indoorPm25ReductionPct: { type: Type.NUMBER },
                monthlySavingsLabel: { type: Type.STRING },
              },
              required: [
                'id',
                'domain',
                'currentHabit',
                'sustainableAlternative',
                'directImpactExplanation',
                'co2SavedKgPerDay',
                'pm25AvoidedGramsPerDay',
                'indoorPm25ReductionPct',
                'monthlySavingsLabel',
              ],
            },
          },
          communityActions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                title: { type: Type.STRING },
                participantsTarget: { type: Type.STRING },
                description: { type: Type.STRING },
                neighborhoodImpact: { type: Type.STRING },
              },
              required: ['id', 'title', 'participantsTarget', 'description', 'neighborhoodImpact'],
            },
          },
          shareablePledgeText: { type: Type.STRING },
        },
        required: [
          'cityBrief',
          'ventilationWindow',
          'ventilationRationale',
          'routines',
          'iaqHacks',
          'swaps',
          'communityActions',
          'shareablePledgeText',
        ],
      },
    },
  });

  const rawText = (response.text ?? '').trim();
  if (!rawText) {
    throw new Error('The AI model returned an empty response. Please try again.');
  }

  const parsed = JSON.parse(rawText);

  const normalizeTimeBlock = (val: string): 'Morning' | 'Midday' | 'Evening' => {
    if (val === 'Morning' || val === 'Midday' || val === 'Evening') return val;
    if (/midday|afternoon|noon/i.test(val)) return 'Midday';
    if (/evening|night/i.test(val)) return 'Evening';
    return 'Morning';
  };

  const normalizeCategory = (
    val: string
  ): 'Commute' | 'Indoor Air' | 'Outdoor Timing' | 'Energy' => {
    if (val === 'Commute' || val === 'Indoor Air' || val === 'Outdoor Timing' || val === 'Energy') {
      return val;
    }
    if (/commute|travel|car|transit/i.test(val)) return 'Commute';
    if (/outdoor|vent|window/i.test(val)) return 'Outdoor Timing';
    if (/energy|heat|cook/i.test(val)) return 'Energy';
    return 'Indoor Air';
  };

  const normalizeCostTier = (val: string): 'Free' | 'Low Cost' | 'DIY' => {
    if (val === 'Free' || val === 'Low Cost' || val === 'DIY') return val;
    if (/free/i.test(val)) return 'Free';
    if (/diy/i.test(val)) return 'DIY';
    return 'Low Cost';
  };

  const normalizeDomain = (
    val: string
  ): 'Mobility' | 'Home Heat & Cooking' | 'Waste & Community' => {
    if (val === 'Mobility' || val === 'Home Heat & Cooking' || val === 'Waste & Community') {
      return val;
    }
    if (/mobil|commute|car|transport/i.test(val)) return 'Mobility';
    if (/waste|community|burn/i.test(val)) return 'Waste & Community';
    return 'Home Heat & Cooking';
  };

  return {
    city: profile.city,
    generatedAt: `AI Tailored · ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
    source: 'ai',
    cityBrief: String(parsed.cityBrief ?? ''),
    ventilationWindow: String(parsed.ventilationWindow ?? '13:30 – 15:00'),
    ventilationRationale: String(parsed.ventilationRationale ?? ''),
    routines: Array.isArray(parsed.routines)
      ? parsed.routines.map((r: Record<string, unknown>, idx: number) => ({
          id: `ai-r-${idx}-${String(r.id ?? idx)}`,
          timeBlock: normalizeTimeBlock(String(r.timeBlock ?? 'Morning')),
          category: normalizeCategory(String(r.category ?? 'Indoor Air')),
          title: String(r.title ?? 'Routine Action'),
          action: String(r.action ?? ''),
          directImpactExplanation: String(r.directImpactExplanation ?? ''),
          co2SavedKgPerDay: Math.max(0, Number(r.co2SavedKgPerDay) || 0),
          pm25AvoidedGramsPerDay: Math.max(0, Number(r.pm25AvoidedGramsPerDay) || 0),
          indoorPm25ReductionPct: Math.min(80, Math.max(0, Number(r.indoorPm25ReductionPct) || 0)),
        }))
      : [],
    iaqHacks: Array.isArray(parsed.iaqHacks)
      ? parsed.iaqHacks.map((h: Record<string, unknown>, idx: number) => ({
          id: `ai-h-${idx}-${String(h.id ?? idx)}`,
          title: String(h.title ?? 'Indoor Air Hack'),
          costTier: normalizeCostTier(String(h.costTier ?? 'Low Cost')),
          roomFocus: String(h.roomFocus ?? 'Living Area'),
          steps: String(h.steps ?? ''),
          scienceMechanism: String(h.scienceMechanism ?? ''),
          indoorPm25ReductionPct: Math.min(80, Math.max(0, Number(h.indoorPm25ReductionPct) || 0)),
          co2SavedKgPerDay: Math.max(0, Number(h.co2SavedKgPerDay) || 0),
          pm25AvoidedGramsPerDay: Math.max(0, Number(h.pm25AvoidedGramsPerDay) || 0),
        }))
      : [],
    swaps: Array.isArray(parsed.swaps)
      ? parsed.swaps.map((s: Record<string, unknown>, idx: number) => ({
          id: `ai-s-${idx}-${String(s.id ?? idx)}`,
          domain: normalizeDomain(String(s.domain ?? 'Mobility')),
          currentHabit: String(s.currentHabit ?? ''),
          sustainableAlternative: String(s.sustainableAlternative ?? ''),
          directImpactExplanation: String(s.directImpactExplanation ?? ''),
          co2SavedKgPerDay: Math.max(0, Number(s.co2SavedKgPerDay) || 0),
          pm25AvoidedGramsPerDay: Math.max(0, Number(s.pm25AvoidedGramsPerDay) || 0),
          indoorPm25ReductionPct: Math.min(80, Math.max(0, Number(s.indoorPm25ReductionPct) || 0)),
          monthlySavingsLabel: String(s.monthlySavingsLabel ?? 'Emission reduction'),
        }))
      : [],
    communityActions: Array.isArray(parsed.communityActions)
      ? parsed.communityActions.map((c: Record<string, unknown>, idx: number) => ({
          id: `ai-c-${idx}-${String(c.id ?? idx)}`,
          title: String(c.title ?? 'Community Action'),
          participantsTarget: String(c.participantsTarget ?? 'Neighborhood group'),
          description: String(c.description ?? ''),
          neighborhoodImpact: String(c.neighborhoodImpact ?? ''),
        }))
      : [],
    shareablePledgeText: String(parsed.shareablePledgeText ?? ''),
  };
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

  const aqiMatch = summary.match(/\bAQI\s*(?:of|around|is|near|:)?\s*(\d{2,3})\b/i);
  const pmMatch = summary.match(/\bPM2\.5\s*(?:of|around|is|near|:)?\s*(\d{1,3}(?:\.\d+)?)\b/i);

  return {
    city,
    summary: summary || `Retrieved latest winter air quality overview for ${city}.`,
    estimatedAqi: aqiMatch ? Number(aqiMatch[1]) : null,
    estimatedPm25: pmMatch ? Number(pmMatch[1]) : null,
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
