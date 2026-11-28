import { useState } from 'react';
import { Check, Copy, Users } from 'lucide-react';
import type { CommunityAction } from '../types/air.ts';

interface CommunityViewProps {
  city: string;
  actions: CommunityAction[];
  pledgeText: string;
}

/**
 * Neighborhood & Community Actions view featuring organizer commitments
 * and a clipboard-ready community pledge brief.
 */
export function CommunityView({ city, actions, pledgeText }: CommunityViewProps) {
  const [copied, setCopied] = useState(false);
  const [joinedIds, setJoinedIds] = useState<string[]>([]);

  const toggleJoin = (id: string) => {
    setJoinedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(pledgeText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section aria-label="Neighborhood and community actions" className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
      <div className="border-b border-slate-200 pb-5">
        <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
          Neighborhood & Community Actions · {city}
        </h2>
        <p className="mt-1 max-w-2xl text-sm text-slate-600">
          Winter smog pools across blocks, school gates, and apartment courtyards. Coordinating a
          handful of neighbors multiplies air-quality gains beyond any single household.
        </p>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
        {actions.map((item) => {
          const joined = joinedIds.includes(item.id);
          return (
            <article
              key={item.id}
              className={`flex flex-col justify-between rounded-xl border p-5 transition-colors duration-150 ${
                joined ? 'border-teal-300 bg-teal-50/35' : 'border-slate-200 bg-white'
              }`}
            >
              <div>
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <Users className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                  <span>{item.participantsTarget}</span>
                </div>
                <h3 className="mt-2 font-display text-base font-semibold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">{item.description}</p>
              </div>

              <div className="mt-4 border-t border-slate-100 pt-3">
                <p className="text-xs leading-relaxed text-slate-600">
                  <span className="font-semibold text-slate-800">Block Impact: </span>
                  {item.neighborhoodImpact}
                </p>

                <button
                  type="button"
                  aria-pressed={joined}
                  onClick={() => toggleJoin(item.id)}
                  className={`mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2 ${
                    joined
                      ? 'bg-teal-700 text-white hover:bg-teal-800'
                      : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {joined && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                  <span>{joined ? 'Committed to Organize' : 'Commit to This Action'}</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>

      <div className="mt-10 rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-display text-lg font-bold text-slate-900">
              Shareable Neighborhood & School Group Brief
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Copy this ready-to-send summary for your apartment group, PTA chat, or block association.
            </p>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white transition-colors duration-150 hover:bg-slate-800 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copied to Clipboard</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy Community Brief</span>
              </>
            )}
          </button>
        </div>

        <blockquote className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-700">
          {pledgeText}
        </blockquote>
        <p role="status" aria-live="polite" className="sr-only">
          {copied ? 'Community brief copied to clipboard.' : ''}
        </p>
      </div>
    </section>
  );
}
