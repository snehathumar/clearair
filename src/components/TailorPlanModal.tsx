import React, { useEffect, useState } from 'react';
import { Loader2, X } from 'lucide-react';
import { useAccessibleDialog } from '../hooks/useAccessibleDialog';
import type {
  CommuteMode,
  HeatingSource,
  HouseholdProfile,
  HouseholdType,
  SensitivityLevel,
} from '../types/air';
import { estimatePm25FromAqi, validateProfileInput } from '../utils/impactCalculator';

interface TailorPlanModalProps {
  isOpen: boolean;
  initialProfile: HouseholdProfile;
  isGenerating: boolean;
  serverError: string | null;
  onClose: () => void;
  onSubmit: (profile: HouseholdProfile) => Promise<void>;
}

const HOUSEHOLD_TYPES: HouseholdType[] = [
  'Parents & Young Kids',
  'Multi-Gen with Seniors',
  'School-Age Family',
  'Couple / Single',
];

const COMMUTE_MODES: CommuteMode[] = [
  'Car / SUV',
  'Two-Wheeler',
  'Public Transit',
  'Walk / Cycle',
  'Work From Home',
];

const HEATING_SOURCES: HeatingSource[] = [
  'Natural Gas',
  'Electric / Heat Pump',
  'Wood / Coal / Solid Fuel',
  'Space Heaters',
];

const SENSITIVITY_LEVELS: SensitivityLevel[] = [
  'Standard',
  'Asthma / Respiratory',
  'Young Infants / Seniors',
];

export function TailorPlanModal({
  isOpen,
  initialProfile,
  isGenerating,
  serverError,
  onClose,
  onSubmit,
}: TailorPlanModalProps) {
  const [city, setCity] = useState(initialProfile.city);
  const [aqi, setAqi] = useState(String(initialProfile.aqi));
  const [householdType, setHouseholdType] = useState<HouseholdType>(initialProfile.householdType);
  const [householdSize, setHouseholdSize] = useState(String(initialProfile.householdSize));
  const [commuteMode, setCommuteMode] = useState<CommuteMode>(initialProfile.commuteMode);
  const [heatingSource, setHeatingSource] = useState<HeatingSource>(initialProfile.heatingSource);
  const [sensitivity, setSensitivity] = useState<SensitivityLevel>(initialProfile.sensitivity);
  const [lifestyleNotes, setLifestyleNotes] = useState(initialProfile.lifestyleNotes);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const dialogRef = useAccessibleDialog(isOpen, onClose);

  useEffect(() => {
    if (isOpen) {
      setCity(initialProfile.city);
      setAqi(String(initialProfile.aqi));
      setHouseholdType(initialProfile.householdType);
      setHouseholdSize(String(initialProfile.householdSize));
      setCommuteMode(initialProfile.commuteMode);
      setHeatingSource(initialProfile.heatingSource);
      setSensitivity(initialProfile.sensitivity);
      setLifestyleNotes(initialProfile.lifestyleNotes);
      setFieldErrors({});
    }
  }, [isOpen, initialProfile]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericAqi = Number(aqi);
    const numericSize = Number(householdSize);
    const check = validateProfileInput({
      city,
      aqi: numericAqi,
      householdSize: numericSize,
    });

    if (!check.valid) {
      setFieldErrors(check.errors);
      return;
    }

    setFieldErrors({});
    await onSubmit({
      city: city.trim(),
      aqi: Math.round(numericAqi),
      pm25: estimatePm25FromAqi(numericAqi),
      householdType,
      householdSize: Math.round(numericSize),
      commuteMode,
      heatingSource,
      sensitivity,
      lifestyleNotes: lifestyleNotes.trim(),
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="tailor-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl border border-slate-200 bg-white p-6 focus:outline-none"
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h2 id="tailor-modal-title" className="font-display text-xl font-bold text-slate-900">
              Tailor Your Household Smog Plan
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              ClearAir generates a custom routine, indoor filtration guide, and impact ledger for
              your location and lifestyle.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close tailor plan dialog"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="profile-city" className="block text-xs font-medium text-slate-700">
                City or Neighborhood
              </label>
              <input
                id="profile-city"
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g., Delhi NCR, Lahore, Milan"
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
              />
              {fieldErrors.city && (
                <p role="alert" className="mt-1 text-xs text-rose-700">
                  {fieldErrors.city}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="profile-aqi" className="block text-xs font-medium text-slate-700">
                Current Local AQI (10–999)
              </label>
              <input
                id="profile-aqi"
                type="number"
                min={10}
                max={999}
                value={aqi}
                onChange={(e) => setAqi(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono-tabular text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
              />
              {fieldErrors.aqi && (
                <p role="alert" className="mt-1 text-xs text-rose-700">
                  {fieldErrors.aqi}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="profile-household-type"
                className="block text-xs font-medium text-slate-700"
              >
                Household Composition
              </label>
              <select
                id="profile-household-type"
                value={householdType}
                onChange={(e) => setHouseholdType(e.target.value as HouseholdType)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
              >
                {HOUSEHOLD_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="profile-size" className="block text-xs font-medium text-slate-700">
                Household Size (People)
              </label>
              <input
                id="profile-size"
                type="number"
                min={1}
                max={20}
                value={householdSize}
                onChange={(e) => setHouseholdSize(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono-tabular text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
              />
              {fieldErrors.householdSize && (
                <p role="alert" className="mt-1 text-xs text-rose-700">
                  {fieldErrors.householdSize}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="profile-commute" className="block text-xs font-medium text-slate-700">
                Primary Daily Commute
              </label>
              <select
                id="profile-commute"
                value={commuteMode}
                onChange={(e) => setCommuteMode(e.target.value as CommuteMode)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
              >
                {COMMUTE_MODES.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="profile-heating" className="block text-xs font-medium text-slate-700">
                Heating & Cooking Fuel
              </label>
              <select
                id="profile-heating"
                value={heatingSource}
                onChange={(e) => setHeatingSource(e.target.value as HeatingSource)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
              >
                {HEATING_SOURCES.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="profile-sensitivity" className="block text-xs font-medium text-slate-700">
              Respiratory Sensitivity
            </label>
            <select
              id="profile-sensitivity"
              value={sensitivity}
              onChange={(e) => setSensitivity(e.target.value as SensitivityLevel)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
            >
              {SENSITIVITY_LEVELS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="profile-notes" className="block text-xs font-medium text-slate-700">
              Lifestyle & Schedule Notes (Optional)
            </label>
            <textarea
              id="profile-notes"
              rows={2}
              value={lifestyleNotes}
              onChange={(e) => setLifestyleNotes(e.target.value)}
              placeholder="e.g., 7:30 AM school walk, ground floor apartment, toddler naps at noon..."
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
            />
          </div>

          {serverError && (
            <div
              role="alert"
              className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800"
            >
              {serverError}
            </div>
          )}

          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isGenerating}
              className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-5 py-2 text-sm font-medium text-white hover:bg-teal-800 disabled:opacity-60"
            >
              {isGenerating && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              <span>{isGenerating ? 'Generating AI Plan...' : 'Generate Tailored Plan'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
