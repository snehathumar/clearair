import type { SustainableSwap } from '../types/air.ts';

interface SwapCardProps {
  swap: SustainableSwap;
  isAdopted: boolean;
  onToggleAdopt: (id: string) => void;
}

/**
 * Displays a compact habit-vs-sustainable-alternative comparison card.
 */
export function SwapCard({ swap, isAdopted, onToggleAdopt }: SwapCardProps) {
  return (
    <article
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
          className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2 ${
            isAdopted
              ? 'bg-teal-700 text-white hover:bg-teal-800'
              : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          {isAdopted ? 'Active Swap' : 'Adopt Swap'}
        </button>
      </div>
    </article>
  );
}
