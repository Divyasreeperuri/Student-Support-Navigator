import React from 'react';
import { ArrowLeft, BookOpen, Cpu, ShieldCheck } from 'lucide-react';
import { SUPPORT_CATALOG } from '../data/supportCatalog';
import { CLARIFICATION_RULES } from '../data/clarificationRules';

interface RoutingRulesPageProps {
  onStartTriage: () => void;
}

export const RoutingRulesPage: React.FC<RoutingRulesPageProps> = ({ onStartTriage }) => {
  return (
    <div className="space-y-8 py-2">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-3xl">
            <div className="mb-2 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700">
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              Configurable Triage &amp; Routing Catalog
            </div>
            <h1 className="text-2xl font-bold text-[#0F2942]">
              How Support Departments &amp; Routing Rules Work
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Student Support Navigator separates its deterministic local classification logic from
              any future AI provider via an explicit provider interface. Every category below has
              configurable keywords, contextual patterns, disambiguation rules, and transparent
              explanations.
            </p>
          </div>

          <button
            type="button"
            onClick={onStartTriage}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Try Triage Submission
          </button>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-3 text-xs">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center gap-2 font-bold text-[#0F2942] mb-1">
              <Cpu className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              1. Clause Segmentation
            </div>
            <p className="text-slate-600">
              Compound messages are split across clauses so primary and secondary issues are
              evaluated independently without silently dropping a second request.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center gap-2 font-bold text-[#0F2942] mb-1">
              <ShieldCheck className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              2. Ambiguity &amp; Confidence Gate
            </div>
            <p className="text-slate-600">
              Broad terms like &ldquo;registration&rdquo; or &ldquo;portal&rdquo; trigger
              contextual clarification rather than forcing an inaccurate department guess.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center gap-2 font-bold text-[#0F2942] mb-1">
              <BookOpen className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              3. Human-Support Fallback
            </div>
            <p className="text-slate-600">
              Weak signals, unsupported text, or sensitive wellbeing topics safely route to
              General Student Services without automated guessing or diagnosis.
            </p>
          </div>
        </div>
      </section>

      {/* Support Catalog Grid */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-[#0F2942]">
          Configured Support Categories ({SUPPORT_CATALOG.length})
        </h2>

        <div className="grid gap-4 md:grid-cols-2">
          {SUPPORT_CATALOG.map((cat) => (
            <article
              key={cat.id}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-xs font-semibold text-emerald-700">{cat.name}</span>
                  <h3 className="text-base font-bold text-[#0F2942]">{cat.departmentName}</h3>
                </div>
                <span className="rounded-md bg-slate-100 px-2 py-1 font-mono text-[11px] font-semibold text-slate-600">
                  {cat.departmentCode}
                </span>
              </div>

              <p className="text-xs leading-relaxed text-slate-600">{cat.description}</p>

              <div>
                <div className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Sample Trigger Signals
                </div>
                <div className="flex flex-wrap gap-1">
                  {cat.strongPhrases.slice(0, 6).map((phrase) => (
                    <span
                      key={phrase}
                      className="rounded bg-slate-100 px-2 py-0.5 text-[11px] text-slate-700"
                    >
                      {phrase}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Routing Rules
                </div>
                <ul className="list-disc space-y-1 pl-4 text-xs text-slate-600">
                  {cat.routingRules.map((rule, idx) => (
                    <li key={idx}>{rule}</li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Clarification Rules */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-[#0F2942]">
          Contextual Clarification Rules ({CLARIFICATION_RULES.length})
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          {CLARIFICATION_RULES.map((rule) => (
            <div
              key={rule.id}
              className="rounded-xl border border-amber-200 bg-amber-50/40 p-5 space-y-2"
            >
              <div className="text-xs font-bold uppercase tracking-wider text-amber-800">
                Triggers on: {rule.triggerTerms.join(', ')}
              </div>
              <h3 className="text-sm font-bold text-slate-900">{rule.question}</h3>
              <p className="text-xs text-slate-600">{rule.rationale}</p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {rule.options.map((opt) => (
                  <span
                    key={opt.id}
                    className="rounded-md border border-amber-200 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-700"
                  >
                    {opt.label}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
