import React, { useEffect, useState } from 'react';
import { Loader2, X } from 'lucide-react';
import { useAccessibleDialog } from '../hooks/useAccessibleDialog.ts';
import type { HouseholdProfile } from '../types/air.ts';
import { estimatePm25FromAqi } from '../utils/aqiUtils.ts';
import { sanitizeInputText, validateProfileInput } from '../utils/sanitization.ts';
import { TailorPlanFormFields, type TailorFormValues } from './TailorPlanFormFields.tsx';

interface TailorPlanModalProps {
  isOpen: boolean;
  initialProfile: HouseholdProfile;
  isGenerating: boolean;
  serverError: string | null;
  onClose: () => void;
  onSubmit: (profile: HouseholdProfile) => Promise<void>;
}

function toFormValues(profile: HouseholdProfile): TailorFormValues {
  return {
    city: profile.city,
    aqi: String(profile.aqi),
    householdType: profile.householdType,
    householdSize: String(profile.householdSize),
    commuteMode: profile.commuteMode,
    heatingSource: profile.heatingSource,
    sensitivity: profile.sensitivity,
    lifestyleNotes: profile.lifestyleNotes,
  };
}

/**
 * Accessible modal dialog allowing households to customize their city, AQI,
 * commute, and heating fuel to generate a tailored winter smog plan.
 */
export function TailorPlanModal({
  isOpen,
  initialProfile,
  isGenerating,
  serverError,
  onClose,
  onSubmit,
}: TailorPlanModalProps) {
  const [values, setValues] = useState<TailorFormValues>(() => toFormValues(initialProfile));
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const dialogRef = useAccessibleDialog(isOpen, onClose);

  useEffect(() => {
    if (isOpen) {
      setValues(toFormValues(initialProfile));
      setFieldErrors({});
    }
  }, [isOpen, initialProfile]);

  if (!isOpen) return null;

  const handleFieldChange = <K extends keyof TailorFormValues>(
    field: K,
    value: TailorFormValues[K]
  ) => {
    setValues((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isGenerating) return;

    const cleanCity = sanitizeInputText(values.city, 100);
    const numericAqi = Number(values.aqi);
    const numericSize = Number(values.householdSize);
    const check = validateProfileInput({
      city: cleanCity,
      aqi: numericAqi,
      householdSize: numericSize,
    });

    if (!check.valid) {
      setFieldErrors(check.errors);
      return;
    }

    setFieldErrors({});
    await onSubmit({
      city: cleanCity,
      aqi: Math.round(numericAqi),
      pm25: estimatePm25FromAqi(numericAqi),
      householdType: values.householdType,
      householdSize: Math.round(numericSize),
      commuteMode: values.commuteMode,
      heatingSource: values.heatingSource,
      sensitivity: values.sensitivity,
      lifestyleNotes: sanitizeInputText(values.lifestyleNotes, 400),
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
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-1"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          <TailorPlanFormFields
            values={values}
            fieldErrors={fieldErrors}
            onChange={handleFieldChange}
          />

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
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isGenerating}
              className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-5 py-2 text-sm font-medium text-white hover:bg-teal-800 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2"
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
