import { useCallback, useEffect, useMemo, useState } from 'react';
import { CITY_PRESETS } from '../data/presets';
import {
  requestAssistantReply,
  requestLiveAirCheck,
  requestTailoredPlan,
} from '../services/airApi';
import type { ChatMessage, HouseholdProfile, LiveAirCheckResult, SmogPlan } from '../types/air';
import {
  buildImpactLedgerItems,
  calculateHouseholdImpact,
  estimatePm25FromAqi,
} from '../utils/impactCalculator';

const STORAGE_KEY = 'clearair_winter_state_v1';

interface PersistedState {
  profile: HouseholdProfile;
  plan: SmogPlan;
  adoptedIds: string[];
}

function getDefaultStarterAdopted(plan: SmogPlan): string[] {
  return [plan.routines[0]?.id, plan.routines[1]?.id, plan.iaqHacks[0]?.id].filter(
    (id): id is string => Boolean(id)
  );
}

function loadInitialState(): PersistedState {
  const defaultPreset = CITY_PRESETS['Delhi NCR'];
  const defaultAdopted = getDefaultStarterAdopted(defaultPreset.plan);

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (parsed.profile && parsed.plan && Array.isArray(parsed.adoptedIds)) {
        return {
          profile: parsed.profile,
          plan: parsed.plan,
          adoptedIds: parsed.adoptedIds,
        };
      }
    }
  } catch {
    // Fall back to default preset when localStorage is unavailable or malformed
  }

  return {
    profile: defaultPreset.profile,
    plan: defaultPreset.plan,
    adoptedIds: defaultAdopted,
  };
}

export function useClearAirWorkspace() {
  const initial = useMemo(() => loadInitialState(), []);
  const [profile, setProfile] = useState<HouseholdProfile>(initial.profile);
  const [plan, setPlan] = useState<SmogPlan>(initial.plan);
  const [adoptedIds, setAdoptedIds] = useState<string[]>(initial.adoptedIds);

  const [isGeneratingPlan, setIsGeneratingPlan] = useState(false);
  const [planError, setPlanError] = useState<string | null>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isSendingChat, setIsSendingChat] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);

  const [liveAirLoading, setLiveAirLoading] = useState(false);
  const [liveAirError, setLiveAirError] = useState<string | null>(null);
  const [liveAirResult, setLiveAirResult] = useState<LiveAirCheckResult | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ profile, plan, adoptedIds }));
    } catch {
      // Ignore storage quota errors
    }
  }, [profile, plan, adoptedIds]);

  const ledgerItems = useMemo(
    () => buildImpactLedgerItems(plan.routines, plan.iaqHacks, plan.swaps),
    [plan.routines, plan.iaqHacks, plan.swaps]
  );

  const impactSummary = useMemo(
    () => calculateHouseholdImpact(profile.pm25, ledgerItems, adoptedIds),
    [profile.pm25, ledgerItems, adoptedIds]
  );

  const toggleAdopt = useCallback((id: string) => {
    setAdoptedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const adoptAll = useCallback(() => {
    setAdoptedIds(ledgerItems.map((item) => item.id));
  }, [ledgerItems]);

  const clearAdopted = useCallback(() => {
    setAdoptedIds([]);
  }, []);

  const selectPresetCity = useCallback((cityName: string) => {
    const preset = CITY_PRESETS[cityName];
    if (!preset) return;
    setProfile(preset.profile);
    setPlan(preset.plan);
    setLiveAirResult(null);
    setLiveAirError(null);
    setAdoptedIds(getDefaultStarterAdopted(preset.plan));
  }, []);

  const generatePlan = useCallback(async (nextProfile: HouseholdProfile): Promise<boolean> => {
    setIsGeneratingPlan(true);
    setPlanError(null);
    try {
      const nextPlan = await requestTailoredPlan(nextProfile);
      setProfile(nextProfile);
      setPlan(nextPlan);
      setAdoptedIds(
        [nextPlan.routines[0]?.id, nextPlan.iaqHacks[0]?.id, nextPlan.swaps[0]?.id].filter(
          (id): id is string => Boolean(id)
        )
      );
      setLiveAirResult(null);
      return true;
    } catch (err) {
      setPlanError(err instanceof Error ? err.message : 'Unable to generate AI plan right now.');
      return false;
    } finally {
      setIsGeneratingPlan(false);
    }
  }, []);

  const checkLiveAir = useCallback(async () => {
    setLiveAirLoading(true);
    setLiveAirError(null);
    try {
      const result = await requestLiveAirCheck(profile.city);
      setLiveAirResult(result);
    } catch (err) {
      setLiveAirError(
        err instanceof Error ? err.message : 'Unable to check live local air conditions.'
      );
    } finally {
      setLiveAirLoading(false);
    }
  }, [profile.city]);

  const applyLiveAqi = useCallback((aqi: number, pm25?: number | null) => {
    setProfile((prev) => ({
      ...prev,
      aqi: Math.round(aqi),
      pm25: pm25 && pm25 > 0 ? pm25 : estimatePm25FromAqi(aqi),
    }));
  }, []);

  const sendAssistantQuestion = useCallback(
    async (question: string) => {
      const userMessage: ChatMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        text: question,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, userMessage]);
      setIsSendingChat(true);
      setChatError(null);

      try {
        const adoptedTitles = ledgerItems
          .filter((item) => adoptedIds.includes(item.id))
          .map((item) => item.title);
        const answer = await requestAssistantReply(question, profile, adoptedTitles);

        const aiMessage: ChatMessage = {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: answer,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setMessages((prev) => [...prev, aiMessage]);
      } catch (err) {
        setChatError(err instanceof Error ? err.message : 'Assistant request failed.');
      } finally {
        setIsSendingChat(false);
      }
    },
    [adoptedIds, ledgerItems, profile]
  );

  return {
    profile,
    plan,
    adoptedIds,
    ledgerItems,
    impactSummary,
    isGeneratingPlan,
    planError,
    setPlanError,
    messages,
    isSendingChat,
    chatError,
    setChatError,
    liveAirLoading,
    liveAirError,
    liveAirResult,
    toggleAdopt,
    adoptAll,
    clearAdopted,
    selectPresetCity,
    generatePlan,
    checkLiveAir,
    applyLiveAqi,
    sendAssistantQuestion,
  };
}
