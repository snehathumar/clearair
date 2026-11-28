import React, { useMemo } from 'react';
import { Check, RotateCcw } from 'lucide-react';
import type { SustainableSwap } from '../types/air';
import type { ImpactLedgerItem, ImpactSummary } from '../utils/impactCalculator';

interface ImpactLedgerViewProps {
  swaps: SustainableSwap[];
  ledgerItems: ImpactLedgerItem[];
  adoptedIds: string[];
  impact: ImpactSummary;
  onToggleAdopt: (id: string) => void;
  onAdoptRecommended: () => void;
  onResetAdopted: () => void;
}

export function ImpactLedgerView({
  swaps,
  ledgerItems,
  adoptedIds,
  impact,
  onToggleAdopt,
  onAdoptRecommended,
  onResetAdopted,
}: ImpactLedgerViewProps) {
  const adoptedSet = useMemo(() => new Set(adoptedIds), [adoptedIds]);

  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
      {/* Impact Explanation Banner */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
              Choice Impact & Sustainable Alternatives
            </h2>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-600">
              Every daily habit alters two things at once: your family's immediate fine-particulate
              (PM2.5) inhalation indoors and the primary emissions released into your neighborhood's
              winter inversion layer.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onAdoptRecommended}
              className="rounded-lg bg-teal-700 px-3.5 py-2 text-xs font-medium text-white transition-colors duration-150 hover:bg-teal-800 whitespace-nowrap shrink-0"
            >
              Adopt All High-Impact Choices
            </button>
            <button
              type="button"
              onClick={onResetAdopted}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors duration-150 hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear Selections</span>
            </button>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-100 pt-5 sm:grid-cols-3">
          <div>
            <p className="text-xs text-slate-500">Annual CO2e Projection</p>
            <p className="mt-1 font-mono-tabular text-xl font-semibold text-slate-900">
              {impact.yearlyCo2SavedKg} kg / year
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              Based on {impact.dailyCo2SavedKg} kg CO2e saved daily
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Direct Soot / PM2.5 Avoided</p>
            <p className="mt-1 font-mono-tabular text-xl font-semibold text-slate-900">
              {(impact.dailyPm25AvoidedGrams * 30).toFixed(1)} g / month
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              Prevented from entering local winter fog
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Indoor Breathing Air</p>
            <p className="mt-1 font-mono-tabular text-xl font-semibold text-teal-800">
              {impact.projectedIndoorPm25} ug/m3
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              WHO 24-hour guideline target is 15 ug/m3
            </p>
          </div>
        </div>
      </div>

      {/* Sustainable Swaps Comparison */}
      <div className="mt-10">
        <h3 className="font-display text-lg font-bold text-slate-900">
          Sustainable Lifestyle Alternatives
        </h3>
        <div className="mt-4 space-y-3">
          {swaps.map((swap) => {
            const isAdopted = adoptedSet.has(swap.id);
            return (
              <div
                key={swap.id}
                className={`rounded-xl border p-5 transition-colors duration-150 ${
                  isAdopted ? 'border-teal-300 bg-teal-50/35' : 'border-slate-200 bg-white'
                }`}
              >
                <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                  <div className="grid flex-1 grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                      <p className="text-xs font-medium text-slate-500">
                        Current Habit · {swap.domain}
                      </p>
                      <p className="mt-1 text-sm text-slate-600">{swap.currentHabit}</p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-teal-800">
                        Sustainable Swap · {swap.monthlySavingsLabel}
                      </p>
                      <p className="mt-1 text-sm font-semibold text-slate-900">
                        {swap.sustainableAlternative}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    aria-pressed={isAdopted}
                    aria-label={
                      isAdopted
                        ? `Remove swap "${swap.sustainableAlternative}"`
                        : `Adopt swap "${swap.sustainableAlternative}"`
                    }
                    onClick={() => onToggleAdopt(swap.id)}
                    className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 ${
                      isAdopted
                        ? 'bg-teal-700 text-white hover:bg-teal-800'
                        : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {isAdopted && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                    <span>{isAdopted ? 'Swap Active' : 'Adopt Swap'}</span>
                  </button>
                </div>

                <p className="mt-3 border-t border-slate-100 pt-3 text-xs leading-relaxed text-slate-600">
                  <span className="font-semibold text-slate-800">Direct Impact: </span>
                  {swap.directImpactExplanation}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* High-Density Tabular Impact Ledger */}
      <div className="mt-10">
        <h3 className="font-display text-lg font-bold text-slate-900">
          Complete Choice Impact Ledger
        </h3>
        <p className="mt-1 text-xs text-slate-500">
          Toggle any row to include or exclude it from your household's live projection.
        </p>

        <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full min-w-[720px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <th scope="col" className="px-4 py-3 font-semibold">
                  Status
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Choice & Category
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Why It Matters
                </th>
                <th scope="col" className="px-4 py-3 text-right font-semibold">
                  CO2e / Day
                </th>
                <th scope="col" className="px-4 py-3 text-right font-semibold">
                  Soot / Day
                </th>
                <th scope="col" className="px-4 py-3 text-right font-semibold">
                  Indoor Drop
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {ledgerItems.map((item) => {
                const isAdopted = adoptedSet.has(item.id);
                return (
                  <tr
                    key={item.id}
                    className={`transition-colors duration-100 hover:bg-slate-50 ${
                      isAdopted ? 'bg-teal-50/30' : ''
                    }`}
                  >
                    <td className="px-4 py-3 align-top">
                      <button
                        type="button"
                        aria-pressed={isAdopted}
                        aria-label={`Toggle "${item.title}"`}
                        onClick={() => onToggleAdopt(item.id)}
                        className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap ${
                          isAdopted
                            ? 'bg-teal-700 text-white'
                            : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {isAdopted ? 'Active' : 'Enable'}
                      </button>
                    </td>
                    <td className="px-4 py-3 align-top">
                      <p className="font-medium text-slate-900">{item.title}</p>
                      <p className="mt-0.5 text-slate-500">{item.kind}</p>
                    </td>
                    <td className="max-w-md px-4 py-3 align-top leading-relaxed text-slate-600">
                      {item.directImpactExplanation}
                    </td>
                    <td className="px-4 py-3 text-right align-top font-mono-tabular font-medium text-slate-900">
                      {item.co2SavedKgPerDay.toFixed(1)} kg
                    </td>
                    <td className="px-4 py-3 text-right align-top font-mono-tabular font-medium text-slate-900">
                      {item.pm25AvoidedGramsPerDay.toFixed(1)} g
                    </td>
                    <td className="px-4 py-3 text-right align-top font-mono-tabular font-medium text-teal-800">
                      {item.indoorPm25ReductionPct > 0 ? `-${item.indoorPm25ReductionPct}%` : '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
