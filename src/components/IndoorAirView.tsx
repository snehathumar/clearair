import React, { useMemo, useState } from 'react';
import { Check, Wind } from 'lucide-react';
import type { IaqHack } from '../types/air';

interface IndoorAirViewProps {
  city: string;
  ventilationWindow: string;
  hacks: IaqHack[];
  adoptedIds: string[];
  onToggleAdopt: (id: string) => void;
}

const DIY_FILTER_IMAGE = '/src/assets/images/guide_diy_filter_1795790588000.jpg';
const COST_FILTERS: Array<'All' | 'Free' | 'Low Cost' | 'DIY'> = ['All', 'Free', 'Low Cost', 'DIY'];

export function IndoorAirView({
  city,
  ventilationWindow,
  hacks,
  adoptedIds,
  onToggleAdopt,
}: IndoorAirViewProps) {
  const [costFilter, setCostFilter] = useState<'All' | 'Free' | 'Low Cost' | 'DIY'>('All');
  const [imgFailed, setImgFailed] = useState(false);

  const adoptedSet = useMemo(() => new Set(adoptedIds), [adoptedIds]);
  const filteredHacks = useMemo(
    () => (costFilter === 'All' ? hacks : hacks.filter((h) => h.costTier === costFilter)),
    [hacks, costFilter]
  );

  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
      {/* DIY Clean Air Engineering Spotlight */}
      <div className="grid grid-cols-1 gap-8 rounded-xl border border-slate-200 bg-white p-6 lg:grid-cols-12 lg:items-stretch">
        <div className="lg:col-span-5">
          <div className="h-56 w-full overflow-hidden rounded-lg border border-slate-200 bg-slate-100 lg:h-full">
            {!imgFailed ? (
              <img
                src={DIY_FILTER_IMAGE}
                alt="DIY Corsi-Rosenthal air purifier cube built from pleated MERV-13 filters and a box fan"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center p-6 text-slate-500">
                <Wind className="h-8 w-8 text-teal-700" aria-hidden="true" />
                <p className="mt-2 text-xs font-medium">MERV-13 Cube Filtration Blueprint</p>
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col justify-between lg:col-span-7">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span>Indoor Air Engineering</span>
              <span aria-hidden="true">·</span>
              <span>{city}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">Window timing {ventilationWindow}</span>
            </div>

            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900">
              Build a High-Flow MERV-13 Room Scrubber & Seal Thermal Leaks
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              During winter thermal inversions, up to 65% of outdoor PM2.5 infiltrates through window
              sashes, door sills, and kitchen vents. Combining basic weatherstripping with a four-sided
              MERV-13 filter cube cleans a 400 sq ft living room every 12 minutes at a fraction of
              proprietary HEPA cartridge costs.
            </p>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 sm:grid-cols-3">
            <div>
              <p className="text-xs text-slate-500">Target Filter Grade</p>
              <p className="mt-0.5 font-mono-tabular text-sm font-semibold text-slate-900">
                MERV-13 / F7+
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Typical Build Time</p>
              <p className="mt-0.5 font-mono-tabular text-sm font-semibold text-slate-900">
                20 minutes
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Single-Pass Capture</p>
              <p className="mt-0.5 font-mono-tabular text-sm font-semibold text-teal-800">
                85%+ PM2.5 soot
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* IAQ Hacks Filter & Grid */}
      <div className="mt-10 flex flex-col justify-between gap-4 border-b border-slate-200 pb-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="font-display text-xl font-bold tracking-tight text-slate-900">
            Tailored Indoor Air Quality Hacks
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Toggle any household hack to simulate its cumulative drop in indoor PM2.5 concentration.
          </p>
        </div>

        <div
          role="group"
          aria-label="Filter indoor air hacks by cost"
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-1"
        >
          {COST_FILTERS.map((tier) => {
            const active = costFilter === tier;
            return (
              <button
                key={tier}
                type="button"
                onClick={() => setCostFilter(tier)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-teal-700 text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {tier}
              </button>
            );
          })}
        </div>
      </div>

      {filteredHacks.length === 0 ? (
        <div className="mt-6 rounded-xl border border-slate-200 bg-white p-8 text-center">
          <p className="text-sm font-medium text-slate-900">
            No hacks found for the "{costFilter}" tier in this plan.
          </p>
          <button
            type="button"
            onClick={() => setCostFilter('All')}
            className="mt-3 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            Show All Hacks
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
          {filteredHacks.map((hack) => {
            const isAdopted = adoptedSet.has(hack.id);
            return (
              <article
                key={hack.id}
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

                  <h3 className="mt-2 font-display text-base font-semibold text-slate-900">
                    {hack.title}
                  </h3>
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
                      className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 ${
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
          })}
        </div>
      )}
    </div>
  );
}
