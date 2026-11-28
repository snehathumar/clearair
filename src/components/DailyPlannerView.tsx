import React, { useMemo, useState } from 'react';
import { Check, Search } from 'lucide-react';
import type { HouseholdProfile, RoutineStep, SustainableSwap, TimeBlock } from '../types/air';
import { filterRoutines } from '../utils/impactCalculator';

interface DailyPlannerViewProps {
  profile: HouseholdProfile;
  routines: RoutineStep[];
  swaps: SustainableSwap[];
  adoptedIds: string[];
  onToggleAdopt: (id: string) => void;
  onJumpToImpact: () => void;
}

const TIME_FILTERS: Array<'All' | TimeBlock> = ['All', 'Morning', 'Midday', 'Evening'];

export function DailyPlannerView({
  profile,
  routines,
  swaps,
  adoptedIds,
  onToggleAdopt,
  onJumpToImpact,
}: DailyPlannerViewProps) {
  const [timeFilter, setTimeFilter] = useState<'All' | TimeBlock>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const adoptedSet = useMemo(() => new Set(adoptedIds), [adoptedIds]);
  const visibleRoutines = useMemo(
    () => filterRoutines(routines, timeFilter, searchQuery),
    [routines, timeFilter, searchQuery]
  );

  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
      {/* Section Header & Filter Bar */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-end">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            Low-Emission Daily Routine
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Tailored for {profile.householdSize} people ({profile.householdType}) commuting via{' '}
            {profile.commuteMode} with {profile.heatingSource}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Segmented Time Filter */}
          <div
            role="group"
            aria-label="Filter routines by time of day"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-1"
          >
            {TIME_FILTERS.map((tf) => {
              const active = timeFilter === tf;
              return (
                <button
                  key={tf}
                  type="button"
                  onClick={() => setTimeFilter(tf)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-teal-700 text-white'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {tf}
                </button>
              );
            })}
          </div>

          {/* Search input */}
          <div className="relative w-full sm:w-56">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label="Search daily routine steps"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search routines or impact..."
              className="w-full rounded-lg border border-slate-200 bg-white py-2 pr-3 pl-8 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Routine List */}
      {visibleRoutines.length === 0 ? (
        <div className="mt-6 rounded-xl border border-slate-200 bg-white p-8 text-center">
          <p className="text-sm font-medium text-slate-900">No routine steps match your filter.</p>
          <p className="mt-1 text-xs text-slate-500">
            Clear your search query or switch back to All times of day.
          </p>
          <button
            type="button"
            onClick={() => {
              setTimeFilter('All');
              setSearchQuery('');
            }}
            className="mt-4 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            Reset Routine Filters
          </button>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {visibleRoutines.map((step) => {
            const isAdopted = adoptedSet.has(step.id);
            return (
              <article
                key={step.id}
                className={`rounded-xl border p-5 transition-colors duration-150 ${
                  isAdopted
                    ? 'border-teal-300 bg-teal-50/35'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div className="min-w-0 flex-1">
                    {/* Clean unboxed metadata */}
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-medium text-slate-700">{step.timeBlock}</span>
                      <span aria-hidden="true">·</span>
                      <span>{step.category}</span>
                      {step.indoorPm25ReductionPct > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono-tabular text-teal-800">
                            -{step.indoorPm25ReductionPct}% indoor PM2.5
                          </span>
                        </>
                      )}
                      {step.co2SavedKgPerDay > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono-tabular">
                            -{step.co2SavedKgPerDay} kg CO2e/day
                          </span>
                        </>
                      )}
                    </div>

                    <h3 className="mt-1.5 font-display text-base font-semibold text-slate-900">
                      {step.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{step.action}</p>
                  </div>

                  <button
                    type="button"
                    aria-pressed={isAdopted}
                    aria-label={isAdopted ? `Remove "${step.title}"` : `Adopt "${step.title}"`}
                    onClick={() => onToggleAdopt(step.id)}
                    className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 ${
                      isAdopted
                        ? 'bg-teal-700 text-white hover:bg-teal-800'
                        : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {isAdopted && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                    <span>{isAdopted ? 'Adopted' : 'Adopt Routine'}</span>
                  </button>
                </div>

                {/* Direct Impact Explanation */}
                <div className="mt-4 border-t border-slate-100 pt-3">
                  <p className="text-xs leading-relaxed text-slate-600">
                    <span className="font-semibold text-slate-800">Direct Impact: </span>
                    {step.directImpactExplanation}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* High-Leverage Sustainable Alternatives Snapshot */}
      <div className="mt-12 border-t border-slate-200 pt-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold tracking-tight text-slate-900">
              High-Leverage Lifestyle Swaps
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Comparing everyday winter habits against lower-emission alternatives.
            </p>
          </div>
          <button
            type="button"
            onClick={onJumpToImpact}
            className="text-xs font-medium text-teal-800 underline underline-offset-4 hover:text-teal-950 whitespace-nowrap shrink-0"
          >
            Open Full Impact Ledger
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
          {swaps.map((swap) => {
            const isAdopted = adoptedSet.has(swap.id);
            return (
              <div
                key={swap.id}
                className={`flex flex-col justify-between rounded-xl border p-5 ${
                  isAdopted ? 'border-teal-300 bg-teal-50/35' : 'border-slate-200 bg-white'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span>{swap.domain}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular text-teal-800">{swap.monthlySavingsLabel}</span>
                  </div>

                  <p className="mt-2 text-xs text-slate-500 line-through">{swap.currentHabit}</p>
                  <h3 className="mt-1 font-display text-sm font-semibold text-slate-900">
                    {swap.sustainableAlternative}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    {swap.directImpactExplanation}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                  <span className="font-mono-tabular text-xs font-medium text-slate-700">
                    -{swap.co2SavedKgPerDay} kg CO2e/day
                  </span>
                  <button
                    type="button"
                    aria-pressed={isAdopted}
                    aria-label={
                      isAdopted
                        ? `Remove swap "${swap.sustainableAlternative}"`
                        : `Adopt swap "${swap.sustainableAlternative}"`
                    }
                    onClick={() => onToggleAdopt(swap.id)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 ${
                      isAdopted
                        ? 'bg-teal-700 text-white hover:bg-teal-800'
                        : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {isAdopted ? 'Active Swap' : 'Adopt Swap'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
