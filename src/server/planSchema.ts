import { Type } from '@google/genai';
import type {
  CommunityAction,
  HouseholdProfile,
  IaqHack,
  RoutineStep,
  SmogPlan,
  SustainableSwap,
} from '../types/air.ts';

export const SMOG_PLAN_SCHEMA = {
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
};

export function buildSmogPlanPrompt(profile: HouseholdProfile): string {
  return `Create a practical, science-grounded winter smog and low-emission household plan for the following family profile:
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
}

function normalizeTimeBlock(val: string): RoutineStep['timeBlock'] {
  if (val === 'Morning' || val === 'Midday' || val === 'Evening') return val;
  if (/midday|afternoon|noon/i.test(val)) return 'Midday';
  if (/evening|night/i.test(val)) return 'Evening';
  return 'Morning';
}

function normalizeCategory(val: string): RoutineStep['category'] {
  if (val === 'Commute' || val === 'Indoor Air' || val === 'Outdoor Timing' || val === 'Energy') {
    return val;
  }
  if (/commute|travel|car|transit/i.test(val)) return 'Commute';
  if (/outdoor|vent|window/i.test(val)) return 'Outdoor Timing';
  if (/energy|heat|cook/i.test(val)) return 'Energy';
  return 'Indoor Air';
}

function normalizeCostTier(val: string): IaqHack['costTier'] {
  if (val === 'Free' || val === 'Low Cost' || val === 'DIY') return val;
  if (/free/i.test(val)) return 'Free';
  if (/diy/i.test(val)) return 'DIY';
  return 'Low Cost';
}

function normalizeDomain(val: string): SustainableSwap['domain'] {
  if (val === 'Mobility' || val === 'Home Heat & Cooking' || val === 'Waste & Community') {
    return val;
  }
  if (/mobil|commute|car|transport/i.test(val)) return 'Mobility';
  if (/waste|community|burn/i.test(val)) return 'Waste & Community';
  return 'Home Heat & Cooking';
}

function clampNonNegative(value: unknown, max = 500): number {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  return Math.min(max, Math.max(0, Math.round(num * 10) / 10));
}

function clampPct(value: unknown): number {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  return Math.min(80, Math.max(0, Math.round(num)));
}

export function parseSmogPlanResponse(rawJson: string, city: string, timestampLabel?: string): SmogPlan {
  const parsed = JSON.parse(rawJson) as Record<string, unknown>;

  const routines: RoutineStep[] = Array.isArray(parsed.routines)
    ? parsed.routines.map((item: Record<string, unknown>, idx: number) => ({
        id: `ai-r-${idx}-${String(item.id ?? idx)}`,
        timeBlock: normalizeTimeBlock(String(item.timeBlock ?? 'Morning')),
        category: normalizeCategory(String(item.category ?? 'Indoor Air')),
        title: String(item.title ?? 'Routine Action'),
        action: String(item.action ?? ''),
        directImpactExplanation: String(item.directImpactExplanation ?? ''),
        co2SavedKgPerDay: clampNonNegative(item.co2SavedKgPerDay, 100),
        pm25AvoidedGramsPerDay: clampNonNegative(item.pm25AvoidedGramsPerDay, 100),
        indoorPm25ReductionPct: clampPct(item.indoorPm25ReductionPct),
      }))
    : [];

  const iaqHacks: IaqHack[] = Array.isArray(parsed.iaqHacks)
    ? parsed.iaqHacks.map((item: Record<string, unknown>, idx: number) => ({
        id: `ai-h-${idx}-${String(item.id ?? idx)}`,
        title: String(item.title ?? 'Indoor Air Hack'),
        costTier: normalizeCostTier(String(item.costTier ?? 'Low Cost')),
        roomFocus: String(item.roomFocus ?? 'Living Area'),
        steps: String(item.steps ?? ''),
        scienceMechanism: String(item.scienceMechanism ?? ''),
        indoorPm25ReductionPct: clampPct(item.indoorPm25ReductionPct),
        co2SavedKgPerDay: clampNonNegative(item.co2SavedKgPerDay, 100),
        pm25AvoidedGramsPerDay: clampNonNegative(item.pm25AvoidedGramsPerDay, 100),
      }))
    : [];

  const swaps: SustainableSwap[] = Array.isArray(parsed.swaps)
    ? parsed.swaps.map((item: Record<string, unknown>, idx: number) => ({
        id: `ai-s-${idx}-${String(item.id ?? idx)}`,
        domain: normalizeDomain(String(item.domain ?? 'Mobility')),
        currentHabit: String(item.currentHabit ?? ''),
        sustainableAlternative: String(item.sustainableAlternative ?? ''),
        directImpactExplanation: String(item.directImpactExplanation ?? ''),
        co2SavedKgPerDay: clampNonNegative(item.co2SavedKgPerDay, 100),
        pm25AvoidedGramsPerDay: clampNonNegative(item.pm25AvoidedGramsPerDay, 100),
        indoorPm25ReductionPct: clampPct(item.indoorPm25ReductionPct),
        monthlySavingsLabel: String(item.monthlySavingsLabel ?? 'Emission reduction'),
      }))
    : [];

  const communityActions: CommunityAction[] = Array.isArray(parsed.communityActions)
    ? parsed.communityActions.map((item: Record<string, unknown>, idx: number) => ({
        id: `ai-c-${idx}-${String(item.id ?? idx)}`,
        title: String(item.title ?? 'Community Action'),
        participantsTarget: String(item.participantsTarget ?? 'Neighborhood group'),
        description: String(item.description ?? ''),
        neighborhoodImpact: String(item.neighborhoodImpact ?? ''),
      }))
    : [];

  const generatedLabel =
    timestampLabel ??
    `AI Tailored · ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;

  return {
    city,
    generatedAt: generatedLabel,
    source: 'ai',
    cityBrief: String(parsed.cityBrief ?? ''),
    ventilationWindow: String(parsed.ventilationWindow ?? '13:30 – 15:00'),
    ventilationRationale: String(parsed.ventilationRationale ?? ''),
    routines,
    iaqHacks,
    swaps,
    communityActions,
    shareablePledgeText: String(parsed.shareablePledgeText ?? ''),
  };
}
