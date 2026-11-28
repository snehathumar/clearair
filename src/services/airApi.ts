import type { HouseholdProfile, LiveAirCheckResult, SmogPlan } from '../types/air';

async function postJson<TResponse>(url: string, payload: unknown): Promise<TResponse> {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = (await response.json()) as Record<string, unknown>;
  if (!response.ok) {
    const message =
      typeof data?.error === 'string' && data.error.trim().length > 0
        ? data.error
        : 'Request failed. Please try again.';
    throw new Error(message);
  }
  return data as TResponse;
}

export async function requestTailoredPlan(profile: HouseholdProfile): Promise<SmogPlan> {
  const data = await postJson<{ plan: SmogPlan }>('/api/generate-plan', profile);
  return data.plan;
}

export async function requestLiveAirCheck(city: string): Promise<LiveAirCheckResult> {
  const data = await postJson<{ result: LiveAirCheckResult }>('/api/air-check', { city });
  return data.result;
}

export async function requestAssistantReply(
  question: string,
  profile: HouseholdProfile,
  adoptedTitles: string[]
): Promise<string> {
  const data = await postJson<{ answer: string }>('/api/assistant', {
    question,
    profile,
    adoptedTitles,
  });
  return String(data.answer);
}
