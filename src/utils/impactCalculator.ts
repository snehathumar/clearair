import type { HouseholdProfile, IaqHack, RoutineStep, SustainableSwap, TimeBlock } from '../types/air.ts';

export interface AqiClassification {
  label: 'Good' | 'Moderate' | 'Sensitive Groups' | 'Unhealthy' | 'Very Unhealthy' | 'Hazardous';
  tone: 'good' | 'moderate' | 'caution' | 'alert' | 'severe';
  guidance: string;
}

export function classifyAqi(aqi: number): AqiClassification {
  const safeAqi = Number.isFinite(aqi) ? Math.max(0, Math.round(aqi)) : 0;
  if (safeAqi <= 50) {
    return {
      label: 'Good',
      tone: 'good',
      guidance: 'Outdoor ventilation is safe throughout daylight hours.',
    };
  }
  if (safeAqi <= 100) {
    return {
      label: 'Moderate',
      tone: 'moderate',
      guidance: 'Sensitive individuals should limit prolonged heavy exertion near traffic.',
    };
  }
  if (safeAqi <= 150) {
    return {
      label: 'Sensitive Groups',
      tone: 'caution',
      guidance: 'Children, seniors, and asthma households should shorten outdoor rush-hour trips.',
    };
  }
  if (safeAqi <= 200) {
    return {
      label: 'Unhealthy',
      tone: 'alert',
      guidance: 'Keep windows sealed during morning inversion; run indoor filtration.',
    };
  }
  if (safeAqi <= 300) {
    return {
      label: 'Very Unhealthy',
      tone: 'severe',
      guidance: 'Shift exercise indoors, wear N95/FFP2 masks outside, and avoid combustion.',
    };
  }
  return {
    label: 'Hazardous',
    tone: 'severe',
    guidance: 'Strict indoor shelter recommended with continuous HEPA/MERV-13 filtration.',
  };
}

/**
 * Inverse US EPA AQI piecewise linear estimate for PM2.5 (ug/m3).
 */
export function estimatePm25FromAqi(aqi: number): number {
  const clamped = Math.max(0, Math.min(500, Math.round(aqi)));
  const breakpoints: Array<[number, number, number, number]> = [
    [0, 50, 0, 12.0],
    [51, 100, 12.1, 35.4],
    [101, 150, 35.5, 55.4],
    [151, 200, 55.5, 150.4],
    [201, 300, 150.5, 250.4],
    [301, 500, 250.5, 500.4],
  ];

  for (const [iLow, iHigh, cLow, cHigh] of breakpoints) {
    if (clamped >= iLow && clamped <= iHigh) {
      const pm = ((clamped - iLow) / (iHigh - iLow || 1)) * (cHigh - cLow) + cLow;
      return Math.round(pm * 10) / 10;
    }
  }
  return 350;
}

export interface ImpactLedgerItem {
  id: string;
  title: string;
  kind: 'Routine' | 'Indoor Hack' | 'Sustainable Swap';
  directImpactExplanation: string;
  co2SavedKgPerDay: number;
  pm25AvoidedGramsPerDay: number;
  indoorPm25ReductionPct: number;
}

export interface ImpactSummary {
  adoptedCount: number;
  totalAvailableCount: number;
  dailyCo2SavedKg: number;
  monthlyCo2SavedKg: number;
  yearlyCo2SavedKg: number;
  dailyPm25AvoidedGrams: number;
  baselineIndoorPm25: number;
  indoorPm25ReductionPct: number;
  projectedIndoorPm25: number;
  equivalentTreesMonthly: number;
}

export function buildImpactLedgerItems(
  routines: RoutineStep[],
  iaqHacks: IaqHack[],
  swaps: SustainableSwap[]
): ImpactLedgerItem[] {
  return [
    ...routines.map((r) => ({
      id: r.id,
      title: r.title,
      kind: 'Routine' as const,
      directImpactExplanation: r.directImpactExplanation,
      co2SavedKgPerDay: r.co2SavedKgPerDay,
      pm25AvoidedGramsPerDay: r.pm25AvoidedGramsPerDay,
      indoorPm25ReductionPct: r.indoorPm25ReductionPct,
    })),
    ...iaqHacks.map((h) => ({
      id: h.id,
      title: h.title,
      kind: 'Indoor Hack' as const,
      directImpactExplanation: h.scienceMechanism,
      co2SavedKgPerDay: h.co2SavedKgPerDay,
      pm25AvoidedGramsPerDay: h.pm25AvoidedGramsPerDay,
      indoorPm25ReductionPct: h.indoorPm25ReductionPct,
    })),
    ...swaps.map((s) => ({
      id: s.id,
      title: s.sustainableAlternative,
      kind: 'Sustainable Swap' as const,
      directImpactExplanation: s.directImpactExplanation,
      co2SavedKgPerDay: s.co2SavedKgPerDay,
      pm25AvoidedGramsPerDay: s.pm25AvoidedGramsPerDay,
      indoorPm25ReductionPct: s.indoorPm25ReductionPct,
    })),
  ];
}

export function calculateHouseholdImpact(
  outdoorPm25: number,
  items: ImpactLedgerItem[],
  adoptedIds: string[]
): ImpactSummary {
  const safeOutdoorPm25 = Number.isFinite(outdoorPm25) ? Math.max(5, outdoorPm25) : 50;
  // Unfiltered urban winter homes typically retain ~65% of ambient outdoor PM2.5 due to infiltration
  const baselineIndoorPm25 = Math.round(safeOutdoorPm25 * 0.65 * 10) / 10;

  const adoptedSet = new Set(adoptedIds);
  const adoptedItems = items.filter((item) => adoptedSet.has(item.id));

  let dailyCo2SavedKg = 0;
  let dailyPm25AvoidedGrams = 0;
  let remainingIndoorFraction = 1;

  for (const item of adoptedItems) {
    dailyCo2SavedKg += Math.max(0, item.co2SavedKgPerDay);
    dailyPm25AvoidedGrams += Math.max(0, item.pm25AvoidedGramsPerDay);
    const pct = Math.max(0, Math.min(90, item.indoorPm25ReductionPct));
    if (pct > 0) {
      remainingIndoorFraction *= 1 - pct / 100;
    }
  }

  // Cap combined indoor PM2.5 reduction at 92% for realistic physical filtration ceilings
  const rawReductionPct = (1 - remainingIndoorFraction) * 100;
  const indoorPm25ReductionPct = Math.min(92, Math.round(rawReductionPct));
  const projectedIndoorPm25 =
    Math.round(baselineIndoorPm25 * (1 - indoorPm25ReductionPct / 100) * 10) / 10;

  const roundedDailyCo2 = Math.round(dailyCo2SavedKg * 10) / 10;
  const monthlyCo2SavedKg = Math.round(roundedDailyCo2 * 30 * 10) / 10;
  const yearlyCo2SavedKg = Math.round(roundedDailyCo2 * 365);
  const equivalentTreesMonthly = Math.round((monthlyCo2SavedKg / 1.8) * 10) / 10;

  return {
    adoptedCount: adoptedItems.length,
    totalAvailableCount: items.length,
    dailyCo2SavedKg: roundedDailyCo2,
    monthlyCo2SavedKg,
    yearlyCo2SavedKg,
    dailyPm25AvoidedGrams: Math.round(dailyPm25AvoidedGrams * 10) / 10,
    baselineIndoorPm25,
    indoorPm25ReductionPct,
    projectedIndoorPm25,
    equivalentTreesMonthly,
  };
}

export function validateProfileInput(input: Partial<HouseholdProfile>): {
  valid: boolean;
  errors: Record<string, string>;
} {
  const errors: Record<string, string> = {};
  const city = (input.city ?? '').trim();
  if (city.length < 2) {
    errors.city = 'Enter a city or neighborhood (at least 2 characters).';
  }
  const aqi = Number(input.aqi);
  if (!Number.isFinite(aqi) || aqi < 10 || aqi > 999) {
    errors.aqi = 'Enter a valid AQI between 10 and 999.';
  }
  const size = Number(input.householdSize);
  if (!Number.isFinite(size) || size < 1 || size > 20) {
    errors.householdSize = 'Household size must be between 1 and 20 people.';
  }
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function filterRoutines(
  routines: RoutineStep[],
  timeFilter: 'All' | TimeBlock,
  searchQuery: string
): RoutineStep[] {
  const q = searchQuery.trim().toLowerCase();
  return routines.filter((r) => {
    const matchesTime = timeFilter === 'All' || r.timeBlock === timeFilter;
    if (!matchesTime) return false;
    if (!q) return true;
    return (
      r.title.toLowerCase().includes(q) ||
      r.action.toLowerCase().includes(q) ||
      r.directImpactExplanation.toLowerCase().includes(q) ||
      r.category.toLowerCase().includes(q)
    );
  });
}
