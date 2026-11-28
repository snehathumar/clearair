import React, { useEffect, useRef, useState } from 'react';
import { Loader2, Send, X } from 'lucide-react';
import { useAccessibleDialog } from '../hooks/useAccessibleDialog';
import type { ChatMessage, HouseholdProfile } from '../types/air';

interface AssistantDrawerProps {
  isOpen: boolean;
  profile: HouseholdProfile;
  messages: ChatMessage[];
  isSending: boolean;
  error: string | null;
  onClose: () => void;
  onSendQuestion: (question: string) => Promise<void>;
}

const STARTER_PROMPTS = [
  'Is it safe for young children to walk to school at 8:00 AM?',
  'How do we cook indoors without spiking PM2.5 in a small kitchen?',
  'Which low-cost weatherstripping steps give the biggest indoor air drop?',
];

export function AssistantDrawer({
  isOpen,
  profile,
  messages,
  isSending,
  error,
  onClose,
  onSendQuestion,
}: AssistantDrawerProps) {
  const [input, setInput] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const dialogRef = useAccessibleDialog(isOpen, onClose);
  const logEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [isOpen, messages.length, isSending]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (trimmed.length < 3) {
      setValidationError('Enter at least 3 characters to ask the assistant.');
      return;
    }
    setValidationError(null);
    setInput('');
    await onSendQuestion(trimmed);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="assistant-drawer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/40"
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="flex h-full w-full max-w-lg flex-col border-l border-slate-200 bg-white focus:outline-none"
      >
        {/* Drawer Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4">
          <div>
            <h2 id="assistant-drawer-title" className="font-display text-lg font-bold text-slate-900">
              ClearAir Winter Assistant
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Context: {profile.city} · AQI {profile.aqi} · {profile.householdType}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close ClearAir assistant"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Conversation Area */}
        <div
          role="log"
          aria-live="polite"
          aria-busy={isSending}
          className="flex-1 space-y-4 overflow-y-auto p-5"
        >
          {messages.length === 0 && (
            <div className="space-y-3">
              <p className="text-sm leading-relaxed text-slate-600">
                Ask any practical question about winter smog, safe outdoor timing, indoor air
                filtration, or lower-emission swaps for your household. Every answer explains both
                what to do and its direct measurable impact.
              </p>
              <div className="space-y-2 pt-2">
                <p className="text-xs font-medium text-slate-500">Suggested questions</p>
                {STARTER_PROMPTS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    disabled={isSending}
                    onClick={() => onSendQuestion(q)}
                    className="block w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-left text-xs font-medium text-slate-700 transition-colors hover:border-teal-300 hover:bg-teal-50/40"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`rounded-xl p-4 text-sm leading-relaxed ${
                msg.role === 'user'
                  ? 'ml-8 bg-slate-900 text-white'
                  : 'mr-4 border border-slate-200 bg-slate-50 text-slate-800'
              }`}
            >
              <div className="mb-1 flex items-center justify-between gap-2 text-[11px] opacity-70">
                <span>{msg.role === 'user' ? 'You' : 'ClearAir'}</span>
                <span className="font-mono-tabular">{msg.timestamp}</span>
              </div>
              <p className="whitespace-pre-line">{msg.text}</p>
            </div>
          ))}

          {isSending && (
            <div className="mr-4 flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600">
              <Loader2 className="h-4 w-4 animate-spin text-teal-700" aria-hidden="true" />
              <span>Analyzing local air impact and household options...</span>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800"
            >
              {error}
            </div>
          )}
          <div ref={logEndRef} />
        </div>

        {/* Input Form */}
        <form onSubmit={handleSubmit} className="border-t border-slate-200 p-4">
          {validationError && (
            <p role="alert" className="mb-2 text-xs text-rose-700">
              {validationError}
            </p>
          )}
          <div className="flex items-center gap-2">
            <label htmlFor="assistant-question-input" className="sr-only">
              Ask a winter smog question
            </label>
            <input
              id="assistant-question-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about masks, vents, commute swaps..."
              className="flex-1 rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none"
            />
            <button
              type="submit"
              disabled={isSending}
              aria-label="Send question"
              className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 disabled:opacity-60"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>Ask</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
