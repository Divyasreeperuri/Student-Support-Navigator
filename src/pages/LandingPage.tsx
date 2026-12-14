import React from 'react';
import {
  ArrowRight,
  Compass,
  GitBranch,
  HelpCircle,
  Lock,
  MapPin,
  MessageSquareText,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

interface LandingPageProps {
  onGetSupport: () => void;
  onOpenDemos: () => void;
  onOpenTracking: () => void;
  onOpenRules: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onGetSupport,
  onOpenDemos,
  onOpenTracking,
  onOpenRules,
}) => {
  return (
    <div className="space-y-12 py-4 sm:py-8">
      {/* Hero section */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-10">
        <div className="max-w-3xl">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
            <Compass className="h-3.5 w-3.5" aria-hidden="true" />
            Track 01 · Student Triage &amp; Routing Prototype
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-[#0F2942] sm:text-4xl lg:text-[2.6rem] lg:leading-[1.15]">
            Help students reach the right support quickly.
          </h1>

          <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
            You should not have to know university department structures or administrative jargon
            just to ask for help. Describe your problem in everyday language—even if you have
            more than one issue—and Student Support Navigator understands your needs, asks quick
            clarification when needed, gives you direct department links, and lets you track your
            routing progress by Request ID.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onGetSupport}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-emerald-700"
            >
              Get Support
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onOpenDemos}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-[#0F2942] transition-colors hover:bg-slate-50"
            >
              <Sparkles className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              Try Demo Scenarios
            </button>

            <button
              type="button"
              onClick={onOpenTracking}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
            >
              <MapPin className="h-4 w-4 text-[#0F2942]" aria-hidden="true" />
              Track a Request ID
            </button>

            <button
              type="button"
              onClick={onOpenRules}
              className="inline-flex items-center gap-1.5 px-3 py-3 text-sm font-medium text-slate-600 hover:text-[#0F2942]"
            >
              View Routing Logic &rarr;
            </button>
          </div>
        </div>
      </section>

      {/* How the system works — 3 simple steps */}
      <section aria-labelledby="how-it-works-heading" className="space-y-5">
        <div>
          <h2 id="how-it-works-heading" className="text-xl font-bold text-[#0F2942]">
            How Student Support Navigator Works
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Designed around how students actually describe problems—without forcing you to guess
            departmental forms.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="mb-4 flex items-center justify-between">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#0F2942]/10 text-[#0F2942]">
                <MessageSquareText className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Step 1
              </span>
            </div>
            <h3 className="text-base font-bold text-slate-900">Describe your problem</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Write what happened in plain, everyday words. Mention multiple issues in a single
              note if they are connected.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="mb-4 flex items-center justify-between">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                <GitBranch className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Step 2
              </span>
            </div>
            <h3 className="text-base font-bold text-slate-900">
              Let the system understand your needs
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              The triage engine detects one or multiple support needs, checks confidence, and asks
              a focused question instead of guessing when details are ambiguous.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="mb-4 flex items-center justify-between">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#0F2942]/10 text-[#0F2942]">
                <HelpCircle className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Step 3
              </span>
            </div>
            <h3 className="text-base font-bold text-slate-900">Reach the right support</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Review direct department portal links, confirm your recommendation, and track your
              Request ID through every routing stage.
            </p>
          </div>
        </div>
      </section>

      {/* Privacy & Responsible-use section */}
      <section
        aria-labelledby="responsible-use-heading"
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8"
      >
        <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div className="max-w-2xl space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              Privacy &amp; Responsible Triage
            </div>
            <h2 id="responsible-use-heading" className="text-lg font-bold text-[#0F2942]">
              Built for safe, transparent student routing
            </h2>
            <p className="text-sm leading-relaxed text-slate-600">
              This prototype evaluates your description locally in your browser using deterministic,
              inspectable routing rules. No external AI APIs, personal student records, or
              institutional logins are required.
            </p>
          </div>

          <div className="grid gap-3 text-xs text-slate-600 sm:grid-cols-2 md:max-w-lg">
            <div className="flex items-start gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3">
              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#0F2942]" aria-hidden="true" />
              <span>
                <strong>Minimal data:</strong> No student ID, password, or personal details are
                requested.
              </span>
            </div>
            <div className="flex items-start gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
              <span>
                <strong>No silent guessing:</strong> Uncertain or sensitive issues route to human
                support or ask for clarification.
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
