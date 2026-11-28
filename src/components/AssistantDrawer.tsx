import React, { useEffect, useRef, useState } from 'react';
import { Send, X } from 'lucide-react';
import { useAccessibleDialog } from '../hooks/useAccessibleDialog.ts';
import type { ChatMessage, HouseholdProfile } from '../types/air.ts';
import { sanitizeInputText } from '../utils/sanitization.ts';
import { AssistantMessageList } from './AssistantMessageList.tsx';

interface AssistantDrawerProps {
  isOpen: boolean;
  profile: HouseholdProfile;
  messages: ChatMessage[];
  isSending: boolean;
  error: string | null;
  onClose: () => void;
  onSendQuestion: (question: string) => Promise<void>;
}

/**
 * Accessible slide-over conversational drawer grounded in the active household smog context.
 */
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
    if (isSending) return;
    const trimmed = sanitizeInputText(input, 800);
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
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-1"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <AssistantMessageList
          messages={messages}
          isSending={isSending}
          error={error}
          onSelectStarter={onSendQuestion}
          logEndRef={logEndRef}
        />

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
              className="flex-1 rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-1"
            />
            <button
              type="submit"
              disabled={isSending}
              aria-label="Send question"
              className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2"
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
