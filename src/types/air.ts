export type HouseholdType =
  | 'Parents & Young Kids'
  | 'Multi-Gen with Seniors'
  | 'School-Age Family'
  | 'Couple / Single';

export type CommuteMode =
  | 'Car / SUV'
  | 'Two-Wheeler'
  | 'Public Transit'
  | 'Walk / Cycle'
  | 'Work From Home';

export type HeatingSource =
  | 'Natural Gas'
  | 'Electric / Heat Pump'
  | 'Wood / Coal / Solid Fuel'
  | 'Space Heaters';

export type SensitivityLevel = 'Standard' | 'Asthma / Respiratory' | 'Young Infants / Seniors';

export interface HouseholdProfile {
  city: string;
  aqi: number;
  pm25: number;
  householdType: HouseholdType;
  householdSize: number;
  commuteMode: CommuteMode;
  heatingSource: HeatingSource;
  sensitivity: SensitivityLevel;
  lifestyleNotes: string;
}

export type TimeBlock = 'Morning' | 'Midday' | 'Evening';

export interface RoutineStep {
  id: string;
  timeBlock: TimeBlock;
  category: 'Commute' | 'Indoor Air' | 'Outdoor Timing' | 'Energy';
  title: string;
  action: string;
  directImpactExplanation: string;
  co2SavedKgPerDay: number;
  pm25AvoidedGramsPerDay: number;
  indoorPm25ReductionPct: number;
}

export interface IaqHack {
  id: string;
  title: string;
  costTier: 'Free' | 'Low Cost' | 'DIY';
  roomFocus: string;
  steps: string;
  scienceMechanism: string;
  indoorPm25ReductionPct: number;
  co2SavedKgPerDay: number;
  pm25AvoidedGramsPerDay: number;
}

export interface SustainableSwap {
  id: string;
  domain: 'Mobility' | 'Home Heat & Cooking' | 'Waste & Community';
  currentHabit: string;
  sustainableAlternative: string;
  directImpactExplanation: string;
  co2SavedKgPerDay: number;
  pm25AvoidedGramsPerDay: number;
  indoorPm25ReductionPct: number;
  monthlySavingsLabel: string;
}

export interface CommunityAction {
  id: string;
  title: string;
  participantsTarget: string;
  description: string;
  neighborhoodImpact: string;
}

export interface SmogPlan {
  city: string;
  generatedAt: string;
  source: 'preset' | 'ai';
  cityBrief: string;
  ventilationWindow: string;
  ventilationRationale: string;
  routines: RoutineStep[];
  iaqHacks: IaqHack[];
  swaps: SustainableSwap[];
  communityActions: CommunityAction[];
  shareablePledgeText: string;
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface LiveAirCheckResult {
  city: string;
  summary: string;
  estimatedAqi: number | null;
  estimatedPm25: number | null;
  inversionNote: string;
  sources: GroundingSource[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
}
