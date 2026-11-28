import {
  DEFAULT_OUTDOOR_PM25_UG_M3,
  INDOOR_INFILTRATION_RATIO,
  MAX_INDOOR_REDUCTION_PCT,
  MAX_SINGLE_ITEM_REDUCTION_PCT,
  MIN_OUTDOOR_PM25_UG_M3,
  TREE_MONTHLY_CO2_KG,
} from '../constants/aqi.ts';
import type {
  IaqHack,
  ImpactLedgerItem,
  ImpactSummary,
  RoutineStep,
  SustainableSwap,
  TimeBlock,
} from '../types/air.ts';

/**
 * Combines routines, IAQ hacks, and lifestyle swaps into a unified impact ledger list.
 */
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

/**
 * Calculates cumulative household indoor PM2.5 exposure drops and emission savings
 * using a multiplicative diminishing-returns model capped at 92%.
 */
export function calculateHouseholdImpact(
  outdoorPm25: number,
  items: ImpactLedgerItem[],
  adoptedIds: string[]
): ImpactSummary {
  const safeOutdoorPm25 = Number.isFinite(outdoorPm25)
    ? Math.max(MIN_OUTDOOR_PM25_UG_M3, outdoorPm25)
    : DEFAULT_OUTDOOR_PM25_UG_M3;
  const baselineIndoorPm25 = Math.round(safeOutdoorPm25 * INDOOR_INFILTRATION_RATIO * 10) / 10;

  const adoptedSet = new Set(adoptedIds);
  const adoptedItems = items.filter((item) => adoptedSet.has(item.id));

  let dailyCo2SavedKg = 0;
  let dailyPm25AvoidedGrams = 0;
  let remainingIndoorFraction = 1;

  for (const item of adoptedItems) {
    const safeCo2 = Number.isFinite(item.co2SavedKgPerDay) ? Math.max(0, item.co2SavedKgPerDay) : 0;
    const safePm = Number.isFinite(item.pm25AvoidedGramsPerDay)
      ? Math.max(0, item.pm25AvoidedGramsPerDay)
      : 0;
    dailyCo2SavedKg += safeCo2;
    dailyPm25AvoidedGrams += safePm;

    const rawPct = Number.isFinite(item.indoorPm25ReductionPct) ? item.indoorPm25ReductionPct : 0;
    const pct = Math.max(0, Math.min(MAX_SINGLE_ITEM_REDUCTION_PCT, rawPct));
    if (pct > 0) {
      remainingIndoorFraction *= 1 - pct / 100;
    }
  }

  const rawReductionPct = (1 - remainingIndoorFraction) * 100;
  const indoorPm25ReductionPct = Math.min(MAX_INDOOR_REDUCTION_PCT, Math.round(rawReductionPct));
  const projectedIndoorPm25 =
    Math.round(baselineIndoorPm25 * (1 - indoorPm25ReductionPct / 100) * 10) / 10;

  const roundedDailyCo2 = Math.round(dailyCo2SavedKg * 10) / 10;
  const monthlyCo2SavedKg = Math.round(roundedDailyCo2 * 30 * 10) / 10;
  const yearlyCo2SavedKg = Math.round(roundedDailyCo2 * 365);
  const equivalentTreesMonthly = Math.round((monthlyCo2SavedKg / TREE_MONTHLY_CO2_KG) * 10) / 10;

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

/**
 * Filters routine steps by time-of-day block and case-insensitive search query.
 */
export function filterRoutines(
  routines: RoutineStep[],
  timeFilter: 'All' | TimeBlock,
  searchQuery: string
): RoutineStep[] {
  const query = searchQuery.trim().toLowerCase();
  return routines.filter((step) => {
    const matchesTime = timeFilter === 'All' || step.timeBlock === timeFilter;
    if (!matchesTime) return false;
    if (!query) return true;
    return (
      step.title.toLowerCase().includes(query) ||
      step.action.toLowerCase().includes(query) ||
      step.directImpactExplanation.toLowerCase().includes(query) ||
      step.category.toLowerCase().includes(query)
    );
  });
}

/**
 * Formats daily soot grams avoided into a monthly gram total string.
 */
export function formatMonthlySootGrams(dailyGrams: number): string {
  const safe = Number.isFinite(dailyGrams) ? Math.max(0, dailyGrams) : 0;
  return `${(safe * 30).toFixed(1)} g / month`;
}
