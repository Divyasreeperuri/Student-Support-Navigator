import React from 'react';
import { ArrowRight, Sparkles, X } from 'lucide-react';
import { DEMO_SCENARIOS } from '../data/demoScenarios';
import type { DemoScenario } from '../types/triage';

interface DemoScenariosModalProps {
  open: boolean;
  onClose: () => void;
  onSelectScenario: (scenario: DemoScenario, autoAnalyze: boolean) => void;
}

const BADGE_STYLES: Record<DemoScenario['expectedOutcome'], string> = {
  'Clear classification': 'bg-emerald-50 text-emerald-800 border-emerald-200',
  'Ambiguous classification': 'bg-amber-50 text-amber-800 border-amber-200',
  'Multiple identified needs': 'bg-sky-50 text-sky-800 border-sky-200',
  'Low-confidence classification': 'bg-rose-50 text-rose-800 border-rose-200',
  'Multilingual starter input': 'bg-indigo-50 text-indigo-800 border-indigo-200',
};

export const DemoScenariosModal: React.FC<DemoScenariosModalProps> = ({
  open,
  onClose,
  onSelectScenario,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="demo-modal-title"
    >
      <div className="flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-start justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 id="demo-modal-title" className="text-lg font-bold text-slate-900">
                Demonstration Scenarios
              </h2>
              <p className="text-xs text-slate-500">
                Load realistic student descriptions to test clear, ambiguous, multi-need, and low-confidence triage.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close demo scenarios"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-6 space-y-3">
          {DEMO_SCENARIOS.map((scenario) => (
            <div
              key={scenario.id}
              className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 transition-colors hover:border-slate-300 hover:bg-white"
            >
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-[#0F2942]">{scenario.title}</h3>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                    BADGE_STYLES[scenario.expectedOutcome]
                  }`}
                >
                  {scenario.badge}
                </span>
              </div>
              <p className="mb-2 text-sm text-slate-700 italic">
                &ldquo;{scenario.promptText}&rdquo;
              </p>
              <p className="mb-3 text-xs text-slate-500">{scenario.outcomeSummary}</p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onSelectScenario(scenario, false);
                    onClose();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                >
                  Load into Editor
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSelectScenario(scenario, true);
                    onClose();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F2942] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#173a5e]"
                >
                  Load &amp; Analyze
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
