import { Check } from 'lucide-react';
import type { RoutineStep } from '../types/air.ts';

interface RoutineCardProps {
  step: RoutineStep;
  isAdopted: boolean;
  onToggleAdopt: (id: string) => void;
}

/**
 * Displays a single low-emission daily routine action with its direct impact explanation.
 */
export function RoutineCard({ step, isAdopted, onToggleAdopt }: RoutineCardProps) {
  return (
    <article
      className={`rounded-xl border p-5 transition-colors duration-150 ${
        isAdopted ? 'border-teal-300 bg-teal-50/35' : 'border-slate-200 bg-white'
      }`}
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div className="min-w-0 flex-1">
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
                <span className="font-mono-tabular">-{step.co2SavedKgPerDay} kg CO2e/day</span>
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
          className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2 ${
            isAdopted
              ? 'bg-teal-700 text-white hover:bg-teal-800'
              : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          {isAdopted && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
          <span>{isAdopted ? 'Adopted' : 'Adopt Routine'}</span>
        </button>
      </div>

      <div className="mt-4 border-t border-slate-100 pt-3">
        <p className="text-xs leading-relaxed text-slate-600">
          <span className="font-semibold text-slate-800">Direct Impact: </span>
          {step.directImpactExplanation}
        </p>
      </div>
    </article>
  );
}
