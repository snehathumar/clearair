import { Check } from 'lucide-react';
import type { IaqHack } from '../types/air.ts';

interface IndoorHackCardProps {
  hack: IaqHack;
  isAdopted: boolean;
  onToggleAdopt: (id: string) => void;
}

/**
 * Displays a single indoor air quality engineering hack with cost tier and scientific mechanism.
 */
export function IndoorHackCard({ hack, isAdopted, onToggleAdopt }: IndoorHackCardProps) {
  return (
    <article
      className={`flex flex-col justify-between rounded-xl border p-5 transition-colors duration-150 ${
        isAdopted ? 'border-teal-300 bg-teal-50/35' : 'border-slate-200 bg-white'
      }`}
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="font-medium text-slate-700">{hack.costTier}</span>
            <span aria-hidden="true">·</span>
            <span>{hack.roomFocus}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular text-teal-800">
              -{hack.indoorPm25ReductionPct}% indoor PM2.5
            </span>
          </div>
        </div>

        <h3 className="mt-2 font-display text-base font-semibold text-slate-900">{hack.title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-slate-700">{hack.steps}</p>
      </div>

      <div className="mt-4 border-t border-slate-100 pt-3">
        <p className="text-xs leading-relaxed text-slate-600">
          <span className="font-semibold text-slate-800">How It Protects You: </span>
          {hack.scienceMechanism}
        </p>
        <div className="mt-4 flex justify-end">
          <button
            type="button"
            aria-pressed={isAdopted}
            aria-label={isAdopted ? `Remove "${hack.title}"` : `Adopt "${hack.title}"`}
            onClick={() => onToggleAdopt(hack.id)}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2 ${
              isAdopted
                ? 'bg-teal-700 text-white hover:bg-teal-800'
                : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {isAdopted && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
            <span>{isAdopted ? 'Active in Home' : 'Adopt Hack'}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
