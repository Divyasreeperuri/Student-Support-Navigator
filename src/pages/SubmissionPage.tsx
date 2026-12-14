import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Globe,
  Info,
  Loader2,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { DEMO_SCENARIOS } from '../data/demoScenarios';
import { LANGUAGE_SUPPORT_CATALOG } from '../engine/textProcessor';
import type { DemoScenario, SupportedLanguage } from '../types/triage';

interface SubmissionPageProps {
  problemText: string;
  language: SupportedLanguage;
  isAnalyzing: boolean;
  onChangeProblemText: (value: string) => void;
  onChangeLanguage: (language: SupportedLanguage) => void;
  onSubmit: () => void;
  onLoadScenario: (scenario: DemoScenario, autoAnalyze: boolean) => void;
}

export const SubmissionPage: React.FC<SubmissionPageProps> = ({
  problemText,
  language,
  isAnalyzing,
  onChangeProblemText,
  onChangeLanguage,
  onSubmit,
  onLoadScenario,
}) => {
  const [validationError, setValidationError] = useState<string | null>(null);

  const selectedLanguageInfo =
    LANGUAGE_SUPPORT_CATALOG.find((l) => l.language === language) ??
    LANGUAGE_SUPPORT_CATALOG[0];

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = problemText.trim();
    if (!trimmed) {
      setValidationError('Please describe your problem in a few words before continuing.');
      return;
    }
    if (trimmed.length < 8) {
      setValidationError(
        'Please write a slightly longer description (at least 8 characters) so the triage engine can understand what happened.'
      );
      return;
    }
    setValidationError(null);
    onSubmit();
  };

  return (
    <div className="space-y-8">
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main problem description card */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-2 sm:p-8">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-[#0F2942]">
              Describe what you need help with
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              Write in natural, everyday language. You do not need to pick a university department
              or know any internal category names.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <div>
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="student-problem-input"
                  className="text-sm font-semibold text-slate-800"
                >
                  Your Problem Description
                </label>

                <div className="flex items-center gap-2">
                  <Globe className="h-4 w-4 text-slate-400" aria-hidden="true" />
                  <label htmlFor="preferred-language" className="text-xs font-medium text-slate-600">
                    Input Language:
                  </label>
                  <select
                    id="preferred-language"
                    value={language}
                    onChange={(e) => onChangeLanguage(e.target.value as SupportedLanguage)}
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 hover:border-slate-400"
                  >
                    {LANGUAGE_SUPPORT_CATALOG.map((lang) => (
                      <option key={lang.language} value={lang.language}>
                        {lang.nativeLabel}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <textarea
                id="student-problem-input"
                rows={6}
                value={problemText}
                onChange={(e) => {
                  onChangeProblemText(e.target.value);
                  if (validationError) setValidationError(null);
                }}
                placeholder="Example: I paid my examination fee, but the payment is still pending and I cannot download my hall ticket."
                className="w-full rounded-xl border border-slate-300 bg-slate-50/40 p-4 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white"
              />

              {/* Honest language capability indicator */}
              <div className="mt-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600">
                <div className="flex items-start gap-2">
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0F2942]" aria-hidden="true" />
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span>
                        <strong>{selectedLanguageInfo.nativeLabel}:</strong>{' '}
                        <span className="font-semibold text-emerald-700">
                          {selectedLanguageInfo.supportScope}
                        </span>
                      </span>
                      <span className="text-slate-400">
                        {problemText.trim().length} characters
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      {selectedLanguageInfo.honestNote}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {validationError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{validationError}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  onChangeProblemText('');
                  setValidationError(null);
                }}
                disabled={!problemText || isAnalyzing}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Clear
              </button>

              <button
                type="submit"
                disabled={isAnalyzing}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-emerald-700 disabled:cursor-wait disabled:opacity-75"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Analyzing Description...
                  </>
                ) : (
                  <>
                    Analyze My Request
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </>
                )}
              </button>
            </div>
          </form>
        </section>

        {/* Example prompts & Demo scenarios sidebar */}
        <aside className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="mb-3 flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-emerald-600" aria-hidden="true" />
            <h2 className="text-base font-bold text-[#0F2942]">Load Demo Scenario</h2>
          </div>
          <p className="mb-4 text-xs text-slate-500">
            Click any scenario below to populate the editor (English, Telugu, and Hindi starter
            examples included).
          </p>

          <div className="space-y-2.5 max-h-[520px] overflow-y-auto pr-1">
            {DEMO_SCENARIOS.map((scenario) => (
              <button
                key={scenario.id}
                type="button"
                onClick={() => {
                  setValidationError(null);
                  onLoadScenario(scenario, false);
                }}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-left transition-colors hover:border-emerald-300 hover:bg-emerald-50/40"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#0F2942]">{scenario.title}</span>
                  <span className="shrink-0 rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                    {scenario.badge}
                  </span>
                </div>
                <p className="mt-1 line-clamp-2 text-xs text-slate-600">
                  &ldquo;{scenario.promptText}&rdquo;
                </p>
              </button>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
};
