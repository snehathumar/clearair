import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CITY_PRESETS, getStarterAdoptedIds } from '../constants/presets.ts';
import { askAssistant, checkLocalAir, generateTailoredPlan } from '../services/aiService.ts';
import type { ChatMessage, HouseholdProfile, LiveAirCheckResult, SmogPlan } from '../types/air.ts';
import { estimatePm25FromAqi } from '../utils/aqiUtils.ts';
import { sanitizeInputText, sanitizeProfileInput } from '../utils/sanitization.ts';
import { useAqiImpact } from './useAqiImpact.ts';
import { loadWorkspaceState, saveWorkspaceState } from './workspaceStorage.ts';

/**
 * Central React hook managing ClearAir household state, persistence, AQI impact math,
 * and deduplicated AI service requests.
 */
export function useClearAirWorkspace() {
  const initial = useMemo(() => loadWorkspaceState(), []);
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

  const planInFlightRef = useRef(false);
  const airInFlightRef = useRef(false);
  const chatInFlightRef = useRef(false);

  useEffect(() => {
    saveWorkspaceState({ profile, plan, adoptedIds });
  }, [profile, plan, adoptedIds]);

  const { aqiClassification, ledgerItems, impactSummary } = useAqiImpact(profile, plan, adoptedIds);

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
    setAdoptedIds(getStarterAdoptedIds(preset.plan));
  }, []);

  const generatePlan = useCallback(async (nextProfile: HouseholdProfile): Promise<boolean> => {
    if (planInFlightRef.current) return false;
    planInFlightRef.current = true;
    const safeProfile = sanitizeProfileInput(nextProfile);
    setIsGeneratingPlan(true);
    setPlanError(null);
    try {
      const nextPlan = await generateTailoredPlan(safeProfile);
      setProfile(safeProfile);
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
      planInFlightRef.current = false;
      setIsGeneratingPlan(false);
    }
  }, []);

  const checkLiveAir = useCallback(async () => {
    if (airInFlightRef.current) return;
    airInFlightRef.current = true;
    setLiveAirLoading(true);
    setLiveAirError(null);
    try {
      const result = await checkLocalAir(profile.city);
      setLiveAirResult(result);
    } catch (err) {
      setLiveAirError(
        err instanceof Error ? err.message : 'Unable to check live local air conditions.'
      );
    } finally {
      airInFlightRef.current = false;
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
      const cleanQuestion = sanitizeInputText(question, 800);
      if (cleanQuestion.length < 3 || chatInFlightRef.current) return;
      chatInFlightRef.current = true;
      const nowLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const userMsg: ChatMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        text: cleanQuestion,
        timestamp: nowLabel,
      };
      setMessages((prev) => [...prev, userMsg]);
      setIsSendingChat(true);
      setChatError(null);
      try {
        const adoptedTitles = ledgerItems
          .filter((item) => adoptedIds.includes(item.id))
          .map((item) => item.title);
        const answer = await askAssistant(cleanQuestion, profile, adoptedTitles);
        setMessages((prev) => [
          ...prev,
          { id: `a-${Date.now()}`, role: 'assistant', text: answer, timestamp: nowLabel },
        ]);
      } catch (err) {
        setChatError(err instanceof Error ? err.message : 'Assistant request failed.');
      } finally {
        chatInFlightRef.current = false;
        setIsSendingChat(false);
      }
    },
    [adoptedIds, ledgerItems, profile]
  );

  return {
    profile,
    plan,
    adoptedIds,
    aqiClassification,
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
