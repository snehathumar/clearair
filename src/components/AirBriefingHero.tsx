import React, { useState } from 'react';
import { ExternalLink, Globe, Loader2, MessageSquare, SlidersHorizontal, Wind } from 'lucide-react';
import type { HouseholdProfile, LiveAirCheckResult, SmogPlan } from '../types/air';
import { classifyAqi, type ImpactSummary } from '../utils/impactCalculator';

interface AirBriefingHeroProps {
  compact?: boolean;
  profile: HouseholdProfile;
  plan: SmogPlan;
  impact: ImpactSummary;
  presetCities: string[];
  onSelectPresetCity: (city: string) => void;
  onOpenTailorModal: () => void;
  onOpenAssistant: () => void;
  onCheckLiveAir: () => void;
  liveAirLoading: boolean;
  liveAirError: string | null;
  liveAirResult: LiveAirCheckResult | null;
  onApplyLiveAqi: (aqi: number, pm25?: number | null) => void;
}

const HERO_IMAGE_PATH = '/src/assets/images/hero_winter_air_1795790588582.jpg';

export function AirBriefingHero({
  compact = false,
  profile,
  plan,
  impact,
  presetCities,
  onSelectPresetCity,
  onOpenTailorModal,
  onOpenAssistant,
  onCheckLiveAir,
  liveAirLoading,
  liveAirError,
  liveAirResult,
  onApplyLiveAqi,
}: AirBriefingHeroProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const aqiInfo = classifyAqi(profile.aqi);

  const toneTextClass =
    aqiInfo.tone === 'good'
      ? 'text-emerald-700'
      : aqiInfo.tone === 'moderate'
        ? 'text-amber-700'
        : aqiInfo.tone === 'caution'
          ? 'text-amber-800'
          : 'text-rose-700';

  if (compact) {
    return (
      <section aria-label="Active household air summary" className="mx-auto max-w-6xl px-4 pt-6 pb-5 sm:px-6">
        <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:px-5">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
            <span className="font-display text-sm font-semibold text-slate-900">{profile.city}</span>
            <span className={`font-mono-tabular font-semibold ${toneTextClass}`}>
              AQI {profile.aqi} ({aqiInfo.label})
            </span>
            <span className="font-mono-tabular">
              Indoor PM2.5: <strong className="text-slate-900">{impact.projectedIndoorPm25} ug/m3</strong> (-{impact.indoorPm25ReductionPct}%)
            </span>
            <span className="font-mono-tabular">
              Monthly CO2e Saved: <strong className="text-slate-900">{impact.monthlyCo2SavedKg} kg</strong>
            </span>
            <span className="font-mono-tabular">
              Window: <strong className="text-slate-900">{plan.ventilationWindow}</strong>
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenAssistant}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Ask Assistant</span>
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section aria-label="Air quality briefing" className="mx-auto max-w-6xl px-4 pt-8 pb-6 sm:px-6">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
        {/* Left Briefing Column */}
        <div className="flex flex-col justify-between lg:col-span-7">
          <div>
            {/* Unboxed metadata line — zero pills, zero pulsing dots */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-slate-500">
              <span className="text-slate-900">{profile.city}</span>
              <span className={`font-mono-tabular font-semibold ${toneTextClass}`}>
                AQI {profile.aqi} ({aqiInfo.label})
              </span>
              <span className="font-mono-tabular">PM2.5 {profile.pm25} ug/m3</span>
              <span>{profile.householdType}</span>
            </div>

            <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-slate-900 text-balance sm:text-4xl">
              Navigate winter smog with measurable daily choices.
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600">
              {plan.cityBrief}
            </p>

            {/* City Presets & Live Grounded Lookup */}
            <div className="mt-6 flex flex-wrap items-center gap-2">
              <div
                role="group"
                aria-label="Preset winter cities"
                className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 bg-white p-1"
              >
                {presetCities.map((city) => {
                  const isCurrent = profile.city.toLowerCase() === city.toLowerCase();
                  return (
                    <button
                      key={city}
                      type="button"
                      onClick={() => onSelectPresetCity(city)}
                      className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 ${
                        isCurrent
                          ? 'bg-slate-900 text-white'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                      }`}
                    >
                      {city}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={onCheckLiveAir}
                disabled={liveAirLoading}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors duration-150 hover:border-slate-300 hover:bg-slate-50 disabled:opacity-60 whitespace-nowrap shrink-0"
              >
                {liveAirLoading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Globe className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                )}
                <span>{liveAirLoading ? 'Checking Local Air...' : 'Check Live Local Air'}</span>
              </button>
            </div>

            {liveAirError && (
              <div
                role="alert"
                className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800"
              >
                {liveAirError}
              </div>
            )}

            {liveAirResult && (
              <div className="mt-3 rounded-lg border border-teal-200 bg-teal-50/60 p-3.5 text-xs text-slate-700">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-slate-900">
                    Live Air Briefing · {liveAirResult.city}
                  </span>
                  {liveAirResult.estimatedAqi !== null && (
                    <button
                      type="button"
                      onClick={() =>
                        onApplyLiveAqi(
                          liveAirResult.estimatedAqi!,
                          liveAirResult.estimatedPm25
                        )
                      }
                      className="font-medium text-teal-800 underline underline-offset-2 hover:text-teal-950"
                    >
                      Sync AQI {liveAirResult.estimatedAqi} to Plan
                    </button>
                  )}
                </div>
                <p className="mt-1.5 leading-relaxed text-slate-700">{liveAirResult.summary}</p>
                {liveAirResult.sources.length > 0 && (
                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-teal-200/70 pt-2">
                    <span className="text-slate-500">Sources:</span>
                    {liveAirResult.sources.map((src) => (
                      <a
                        key={src.uri}
                        href={src.uri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-teal-800 hover:underline"
                      >
                        <span className="max-w-[180px] truncate">{src.title}</span>
                        <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                      </a>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onOpenAssistant}
              className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-slate-800 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
            >
              <MessageSquare className="h-4 w-4" aria-hidden="true" />
              <span>Ask ClearAir Assistant</span>
            </button>

            <button
              type="button"
              onClick={onOpenTailorModal}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors duration-150 hover:bg-slate-50 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              <span>Edit Household Profile</span>
            </button>
          </div>
        </div>

        {/* Right Visual Anchor with Ventilation Window Scrim */}
        <div className="lg:col-span-5">
          <div className="relative h-64 w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-200 lg:h-full lg:min-h-[300px]">
            {!imgFailed ? (
              <img
                src={HERO_IMAGE_PATH}
                alt="Bright winter living room with an air purifier and indoor plants beside tall windows"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-200 via-slate-100 to-teal-50 p-6 text-slate-600">
                <Wind className="h-10 w-10 text-teal-700" aria-hidden="true" />
                <p className="mt-2 text-sm font-medium">Protected Winter Indoor Microclimate</p>
              </div>
            )}

            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/95 via-slate-950/75 to-transparent px-5 pt-12 pb-5 text-white">
              <p className="text-xs font-medium text-slate-200">
                Safest Ventilation Window · {profile.city}
              </p>
              <p className="mt-1 font-mono-tabular text-xl font-semibold tracking-tight text-white">
                {plan.ventilationWindow}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-100">
                {plan.ventilationRationale}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Full-width 4-Column Impact Strip directly below the hero split */}
      <div className="mt-8 grid grid-cols-2 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white sm:divide-y-0 sm:divide-x lg:grid-cols-4">
        <div className="p-4 sm:p-5">
          <p className="text-xs font-medium text-slate-500">Projected Indoor PM2.5</p>
          <p className="mt-1.5 font-mono-tabular text-2xl font-semibold text-slate-900">
            {impact.projectedIndoorPm25} <span className="text-sm font-normal text-slate-500">ug/m3</span>
          </p>
          <p className="mt-1 font-mono-tabular text-xs text-slate-500">
            Down from {impact.baselineIndoorPm25} ug/m3 unfiltered
          </p>
        </div>

        <div className="p-4 sm:p-5">
          <p className="text-xs font-medium text-slate-500">Indoor Exposure Cut</p>
          <p className="mt-1.5 font-mono-tabular text-2xl font-semibold text-teal-800">
            -{impact.indoorPm25ReductionPct}%
          </p>
          <p className="mt-1 text-xs text-slate-500">{aqiInfo.guidance}</p>
        </div>

        <div className="p-4 sm:p-5">
          <p className="text-xs font-medium text-slate-500">Monthly CO2e Avoided</p>
          <p className="mt-1.5 font-mono-tabular text-2xl font-semibold text-slate-900">
            {impact.monthlyCo2SavedKg} <span className="text-sm font-normal text-slate-500">kg</span>
          </p>
          <p className="mt-1 font-mono-tabular text-xs text-slate-500">
            {impact.dailyPm25AvoidedGrams} g soot avoided / day
          </p>
        </div>

        <div className="p-4 sm:p-5">
          <p className="text-xs font-medium text-slate-500">Adopted Household Choices</p>
          <p className="mt-1.5 font-mono-tabular text-2xl font-semibold text-slate-900">
            {impact.adoptedCount}{' '}
            <span className="text-sm font-normal text-slate-500">/ {impact.totalAvailableCount}</span>
          </p>
          <p className="mt-1 font-mono-tabular text-xs text-slate-500">
            {impact.equivalentTreesMonthly} urban tree-months / mo
          </p>
        </div>
      </div>
    </section>
  );
}
