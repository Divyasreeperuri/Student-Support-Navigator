import React from 'react';
import { Check } from 'lucide-react';
import type { AppPage } from '../types/triage';

interface StepProgressProps {
  currentPage: AppPage;
  clarificationUsed: boolean;
}

export const StepProgress: React.FC<StepProgressProps> = ({
  currentPage,
  clarificationUsed,
}) => {
  const steps = [
    { id: 'submit', label: '1. Describe Problem' },
    { id: 'clarify', label: '2. Clarify Context' },
    { id: 'recommend', label: '3. Review & Confirm' },
    { id: 'result', label: '4. Routing Result' },
  ];

  const order: Record<string, number> = {
    submit: 0,
    clarify: 1,
    recommend: 2,
    result: 3,
  };

  const activeIdx = order[currentPage] ?? 0;

  return (
    <nav aria-label="Support routing progress" className="mb-6">
      <ol className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
        {steps.map((step, idx) => {
          const isCurrent = idx === activeIdx;
          const isClarifySkipped = step.id === 'clarify' && activeIdx > 1 && !clarificationUsed;
          const isDone = idx < activeIdx && !isClarifySkipped;

          return (
            <li
              key={step.id}
              className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs sm:text-sm font-medium transition-colors ${
                isCurrent
                  ? 'border-[#0F2942] bg-[#0F2942] text-white shadow-sm'
                  : isDone
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                    : isClarifySkipped
                      ? 'border-slate-200 bg-slate-100 text-slate-400'
                      : 'border-slate-200 bg-white text-slate-500'
              }`}
            >
              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                  isCurrent
                    ? 'bg-emerald-500 text-white'
                    : isDone
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-200 text-slate-600'
                }`}
              >
                {isDone ? <Check className="h-3 w-3" aria-hidden="true" /> : idx + 1}
              </span>
              <span className="truncate">
                {step.label.replace(/^\d+\.\s*/, '')}
                {isClarifySkipped ? ' (Not needed)' : ''}
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
};
