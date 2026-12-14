import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  HelpCircle,
  LifeBuoy,
} from 'lucide-react';
import type { ClarificationResponse, TriageAnalysisResult } from '../types/triage';
import { TriageInspector } from '../components/TriageInspector';

interface ClarificationPageProps {
  analysisResult: TriageAnalysisResult;
  onSubmitClarification: (response: ClarificationResponse) => void;
  onSkipToHumanSupport: () => void;
  onEditOriginal: () => void;
}

export const ClarificationPage: React.FC<ClarificationPageProps> = ({
  analysisResult,
  onSubmitClarification,
  onSkipToHumanSupport,
  onEditOriginal,
}) => {
  const prompt = analysisResult.current.clarificationPrompt;
  const [selectedOptionId, setSelectedOptionId] = useState<string>(
    analysisResult.clarificationResponse?.selectedOptionId ?? ''
  );
  const [additionalDetails, setAdditionalDetails] = useState<string>(
    analysisResult.clarificationResponse?.additionalDetails ?? ''
  );
  const [error, setError] = useState<string | null>(null);

  if (!prompt) {
    return null;
  }

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const chosen = prompt.options.find((opt) => opt.id === selectedOptionId);
    if (!chosen) {
      setError('Please choose one of the clarification options above so we do not guess.');
      return;
    }
    setError(null);
    onSubmitClarification({
      selectedOptionId: chosen.id,
      selectedOptionLabel: chosen.label,
      additionalDetails: additionalDetails.trim(),
      appliedCategoryId: chosen.targetCategoryId,
    });
  };

  return (
    <div className="space-y-6">
      {/* Why clarification is needed */}
      <section className="rounded-2xl border border-amber-200 bg-amber-50/70 p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
            <HelpCircle className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-amber-800">
              Contextual Clarification Needed · Avoiding Guesswork
            </div>
            <h1 className="mt-1 text-xl font-bold text-slate-900">{prompt.question}</h1>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{prompt.rationale}</p>

            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-600">
              <span className="font-semibold">Your description:</span>
              <span className="rounded-lg border border-amber-200 bg-white px-2.5 py-1 italic text-slate-800">
                &ldquo;{analysisResult.originalText}&rdquo;
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Selectable clarification choices */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 space-y-6"
      >
        <div>
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-3">
            Select the option that best matches your issue
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {prompt.options.map((option) => {
              const isSelected = selectedOptionId === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => {
                    setSelectedOptionId(option.id);
                    if (error) setError(null);
                  }}
                  aria-pressed={isSelected}
                  className={`rounded-xl border p-4 text-left transition-all ${
                    isSelected
                      ? 'border-emerald-600 bg-emerald-50/60 ring-2 ring-emerald-600/20'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[#0F2942]">{option.label}</span>
                    <span
                      className={`h-4 w-4 rounded-full border flex items-center justify-center ${
                        isSelected ? 'border-emerald-600 bg-emerald-600' : 'border-slate-300'
                      }`}
                    >
                      {isSelected && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    {option.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label
            htmlFor="clarification-extra-details"
            className="block text-sm font-semibold text-slate-800 mb-1.5"
          >
            Add any extra details (optional)
          </label>
          <textarea
            id="clarification-extra-details"
            rows={3}
            value={additionalDetails}
            onChange={(e) => setAdditionalDetails(e.target.value)}
            placeholder="For example: course code, portal error message, or deadline..."
            className="w-full rounded-xl border border-slate-300 bg-slate-50/40 p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white"
          />
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
          >
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onEditOriginal}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Edit Original Problem
            </button>
            <button
              type="button"
              onClick={onSkipToHumanSupport}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              <LifeBuoy className="h-4 w-4 text-[#0F2942]" aria-hidden="true" />
              Route to Human Triage Desk
            </button>
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-emerald-700 transition-colors"
          >
            Reanalyze &amp; Update Recommendation
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </form>

      <TriageInspector result={analysisResult} />
    </div>
  );
};
