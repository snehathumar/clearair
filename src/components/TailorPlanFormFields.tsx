import {
  COMMUTE_MODES,
  HEATING_SOURCES,
  HOUSEHOLD_TYPES,
  SENSITIVITY_LEVELS,
} from '../constants/options.ts';
import type {
  CommuteMode,
  HeatingSource,
  HouseholdType,
  SensitivityLevel,
} from '../types/air.ts';
import { SelectField } from './SelectField.tsx';

export interface TailorFormValues {
  city: string;
  aqi: string;
  householdType: HouseholdType;
  householdSize: string;
  commuteMode: CommuteMode;
  heatingSource: HeatingSource;
  sensitivity: SensitivityLevel;
  lifestyleNotes: string;
}

interface TailorPlanFormFieldsProps {
  values: TailorFormValues;
  fieldErrors: Record<string, string>;
  onChange: <K extends keyof TailorFormValues>(field: K, value: TailorFormValues[K]) => void;
}

const INPUT_CLASS =
  'mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-1';

/**
 * Controlled form fields for household location, AQI, commute, fuel, and sensitivity inputs.
 */
export function TailorPlanFormFields({
  values,
  fieldErrors,
  onChange,
}: TailorPlanFormFieldsProps) {
  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="profile-city" className="block text-xs font-medium text-slate-700">
            City or Neighborhood
          </label>
          <input
            id="profile-city"
            type="text"
            value={values.city}
            onChange={(e) => onChange('city', e.target.value)}
            placeholder="e.g., Delhi NCR, Lahore, Milan"
            className={INPUT_CLASS}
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
            value={values.aqi}
            onChange={(e) => onChange('aqi', e.target.value)}
            className={`${INPUT_CLASS} font-mono-tabular`}
          />
          {fieldErrors.aqi && (
            <p role="alert" className="mt-1 text-xs text-rose-700">
              {fieldErrors.aqi}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <SelectField
          id="profile-household-type"
          label="Household Composition"
          value={values.householdType}
          options={HOUSEHOLD_TYPES}
          onChange={(v) => onChange('householdType', v)}
          className={INPUT_CLASS}
        />

        <div>
          <label htmlFor="profile-size" className="block text-xs font-medium text-slate-700">
            Household Size (People)
          </label>
          <input
            id="profile-size"
            type="number"
            min={1}
            max={20}
            value={values.householdSize}
            onChange={(e) => onChange('householdSize', e.target.value)}
            className={`${INPUT_CLASS} font-mono-tabular`}
          />
          {fieldErrors.householdSize && (
            <p role="alert" className="mt-1 text-xs text-rose-700">
              {fieldErrors.householdSize}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <SelectField
          id="profile-commute"
          label="Primary Daily Commute"
          value={values.commuteMode}
          options={COMMUTE_MODES}
          onChange={(v) => onChange('commuteMode', v)}
          className={INPUT_CLASS}
        />
        <SelectField
          id="profile-heating"
          label="Heating & Cooking Fuel"
          value={values.heatingSource}
          options={HEATING_SOURCES}
          onChange={(v) => onChange('heatingSource', v)}
          className={INPUT_CLASS}
        />
      </div>

      <SelectField
        id="profile-sensitivity"
        label="Respiratory Sensitivity"
        value={values.sensitivity}
        options={SENSITIVITY_LEVELS}
        onChange={(v) => onChange('sensitivity', v)}
        className={INPUT_CLASS}
      />

      <div>
        <label htmlFor="profile-notes" className="block text-xs font-medium text-slate-700">
          Lifestyle & Schedule Notes (Optional)
        </label>
        <textarea
          id="profile-notes"
          rows={2}
          value={values.lifestyleNotes}
          onChange={(e) => onChange('lifestyleNotes', e.target.value)}
          placeholder="e.g., 7:30 AM school walk, ground floor apartment, toddler naps at noon..."
          className={INPUT_CLASS}
        />
      </div>
    </>
  );
}
