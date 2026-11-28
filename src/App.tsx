import React, { useEffect, useMemo, useState } from 'react';
import { AirBriefingHero } from './components/AirBriefingHero';
import { AssistantDrawer } from './components/AssistantDrawer';
import { CommunityView } from './components/CommunityView';
import { DailyPlannerView } from './components/DailyPlannerView';
import { ImpactLedgerView } from './components/ImpactLedgerView';
import { IndoorAirView } from './components/IndoorAirView';
import { TailorPlanModal } from './components/TailorPlanModal';
import { TopBar, type WorkspaceTab } from './components/TopBar';
import { CITY_PRESETS } from './data/presets';
import type { ChatMessage, HouseholdProfile, LiveAirCheckResult, SmogPlan } from './types/air';
import {
  buildImpactLedgerItems,
  calculateHouseholdImpact,
  estimatePm25FromAqi,
} from './utils/impactCalculator';

const STORAGE_KEY = 'clearair_winter_state_v1';

interface PersistedState {
  profile: HouseholdProfile;
  plan: SmogPlan;
  adoptedIds: string[];
}

function loadInitialState(): PersistedState {
  const defaultPreset = CITY_PRESETS['Delhi NCR'];
  const defaultAdopted = [
    defaultPreset.plan.routines[0]?.id,
    defaultPreset.plan.routines[1]?.id,
    defaultPreset.plan.iaqHacks[0]?.id,
  ].filter((id): id is string => Boolean(id));

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        profile: defaultPreset.profile,
        plan: defaultPreset.plan,
        adoptedIds: defaultAdopted,
      };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    if (parsed.profile && parsed.plan && Array.isArray(parsed.adoptedIds)) {
      return {
        profile: parsed.profile,
        plan: parsed.plan,
        adoptedIds: parsed.adoptedIds,
      };
    }
  } catch {
    // Fall back to default preset if localStorage is malformed
  }

  return {
    profile: defaultPreset.profile,
    plan: defaultPreset.plan,
    adoptedIds: defaultAdopted,
  };
}

export default function App() {
  const initial = useMemo(() => loadInitialState(), []);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('planner');
  const [profile, setProfile] = useState<HouseholdProfile>(initial.profile);
  const [plan, setPlan] = useState<SmogPlan>(initial.plan);
  const [adoptedIds, setAdoptedIds] = useState<string[]>(initial.adoptedIds);

  const [isTailorOpen, setIsTailorOpen] = useState(false);
  const [isGeneratingPlan, setIsGeneratingPlan] = useState(false);
  const [planError, setPlanError] = useState<string | null>(null);

  const [isAssistantOpen, setIsAssistantOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isSendingChat, setIsSendingChat] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);

  const [liveAirLoading, setLiveAirLoading] = useState(false);
  const [liveAirError, setLiveAirError] = useState<string | null>(null);
  const [liveAirResult, setLiveAirResult] = useState<LiveAirCheckResult | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ profile, plan, adoptedIds })
      );
    } catch {
      // Ignore storage quota issues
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

  const handleToggleAdopt = (id: string) => {
    setAdoptedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSelectPresetCity = (cityName: string) => {
    const preset = CITY_PRESETS[cityName];
    if (!preset) return;
    setProfile(preset.profile);
    setPlan(preset.plan);
    setLiveAirResult(null);
    setLiveAirError(null);
    setAdoptedIds(
      [
        preset.plan.routines[0]?.id,
        preset.plan.routines[1]?.id,
        preset.plan.iaqHacks[0]?.id,
      ].filter((id): id is string => Boolean(id))
    );
  };

  const handleGenerateTailoredPlan = async (nextProfile: HouseholdProfile) => {
    setIsGeneratingPlan(true);
    setPlanError(null);
    try {
      const response = await fetch('/api/generate-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(nextProfile),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'Could not generate a tailored plan.');
      }
      const nextPlan = data.plan as SmogPlan;
      setProfile(nextProfile);
      setPlan(nextPlan);
      setAdoptedIds(
        [
          nextPlan.routines[0]?.id,
          nextPlan.iaqHacks[0]?.id,
          nextPlan.swaps[0]?.id,
        ].filter((id): id is string => Boolean(id))
      );
      setLiveAirResult(null);
      setIsTailorOpen(false);
    } catch (err) {
      setPlanError(err instanceof Error ? err.message : 'Unable to generate AI plan right now.');
    } finally {
      setIsGeneratingPlan(false);
    }
  };

  const handleCheckLiveAir = async () => {
    setLiveAirLoading(true);
    setLiveAirError(null);
    try {
      const response = await fetch('/api/air-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ city: profile.city }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'Could not retrieve live local air briefing.');
      }
      setLiveAirResult(data.result as LiveAirCheckResult);
    } catch (err) {
      setLiveAirError(
        err instanceof Error ? err.message : 'Unable to check live local air conditions.'
      );
    } finally {
      setLiveAirLoading(false);
    }
  };

  const handleApplyLiveAqi = (aqi: number, pm25?: number | null) => {
    setProfile((prev) => ({
      ...prev,
      aqi: Math.round(aqi),
      pm25: pm25 && pm25 > 0 ? pm25 : estimatePm25FromAqi(aqi),
    }));
  };

  const handleSendAssistantQuestion = async (question: string) => {
    const nowLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMessage: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: question,
      timestamp: nowLabel,
    };
    setMessages((prev) => [...prev, userMessage]);
    setIsSendingChat(true);
    setChatError(null);

    try {
      const adoptedTitles = ledgerItems
        .filter((item) => adoptedIds.includes(item.id))
        .map((item) => item.title);

      const response = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question,
          profile,
          adoptedTitles,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'Assistant could not answer right now.');
      }

      const aiMessage: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: String(data.answer),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, aiMessage]);
    } catch (err) {
      setChatError(err instanceof Error ? err.message : 'Assistant request failed.');
    } finally {
      setIsSendingChat(false);
    }
  };

  return (
    <div id="top" className="min-h-screen bg-slate-50 text-slate-900">
      <TopBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenTailorModal={() => {
          setPlanError(null);
          setIsTailorOpen(true);
        }}
      />

      <main>
        <AirBriefingHero
          compact={activeTab !== 'planner'}
          profile={profile}
          plan={plan}
          impact={impactSummary}
          presetCities={Object.keys(CITY_PRESETS)}
          onSelectPresetCity={handleSelectPresetCity}
          onOpenTailorModal={() => {
            setPlanError(null);
            setIsTailorOpen(true);
          }}
          onOpenAssistant={() => {
            setChatError(null);
            setIsAssistantOpen(true);
          }}
          onCheckLiveAir={handleCheckLiveAir}
          liveAirLoading={liveAirLoading}
          liveAirError={liveAirError}
          liveAirResult={liveAirResult}
          onApplyLiveAqi={handleApplyLiveAqi}
        />

        {activeTab === 'planner' && (
          <DailyPlannerView
            profile={profile}
            routines={plan.routines}
            swaps={plan.swaps}
            adoptedIds={adoptedIds}
            onToggleAdopt={handleToggleAdopt}
            onJumpToImpact={() => setActiveTab('impact')}
          />
        )}

        {activeTab === 'indoor' && (
          <IndoorAirView
            city={profile.city}
            ventilationWindow={plan.ventilationWindow}
            hacks={plan.iaqHacks}
            adoptedIds={adoptedIds}
            onToggleAdopt={handleToggleAdopt}
          />
        )}

        {activeTab === 'impact' && (
          <ImpactLedgerView
            swaps={plan.swaps}
            ledgerItems={ledgerItems}
            adoptedIds={adoptedIds}
            impact={impactSummary}
            onToggleAdopt={handleToggleAdopt}
            onAdoptRecommended={() => setAdoptedIds(ledgerItems.map((i) => i.id))}
            onResetAdopted={() => setAdoptedIds([])}
          />
        )}

        {activeTab === 'community' && (
          <CommunityView
            city={profile.city}
            actions={plan.communityActions}
            pledgeText={plan.shareablePledgeText}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-2 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:px-6">
          <span>ClearAir · Winter Smog & Low-Emission Family Guidance</span>
          <span className="font-mono-tabular">
            Active plan: {plan.city} ({plan.generatedAt})
          </span>
        </div>
      </footer>

      <TailorPlanModal
        isOpen={isTailorOpen}
        initialProfile={profile}
        isGenerating={isGeneratingPlan}
        serverError={planError}
        onClose={() => setIsTailorOpen(false)}
        onSubmit={handleGenerateTailoredPlan}
      />

      <AssistantDrawer
        isOpen={isAssistantOpen}
        profile={profile}
        messages={messages}
        isSending={isSendingChat}
        error={chatError}
        onClose={() => setIsAssistantOpen(false)}
        onSendQuestion={handleSendAssistantQuestion}
      />
    </div>
  );
}
