import React from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Home,
  Info,
  LayoutList,
  MapPin,
} from 'lucide-react';
import { DepartmentCard } from '../components/DepartmentCard';
import type { RoutedRequestRecord } from '../types/triage';

interface RoutingResultPageProps {
  record: RoutedRequestRecord;
  onTrackRequest: (requestId: string) => void;
  onOpenDashboard: () => void;
  onStartNew: () => void;
  onBackHome: () => void;
}

export const RoutingResultPage: React.FC<RoutingResultPageProps> = ({
  record,
  onTrackRequest,
  onOpenDashboard,
  onStartNew,
  onBackHome,
}) => {
  return (
    <div className="space-y-6">
      {/* Confirmation Banner */}
      <section className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-col gap-4 border-b border-slate-100 pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
              <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
            </div>
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                Routing Confirmed · Saved Locally
              </div>
              <h1 className="mt-1 text-2xl font-bold text-[#0F2942]">
                Your request has been directed to the right support
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                {record.humanFallbackUsed
                  ? 'Routed to Student Services Human Triage Desk so a coordinator can review and assist personally.'
                  : record.multiTeamRouting
                    ? 'Your multiple support needs have been preserved and routed to the relevant specialist teams.'
                    : 'Your problem description and triage context are ready for the recommended support team.'}
              </p>
            </div>
          </div>

          <div className="shrink-0 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-left sm:text-right">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Request ID
            </div>
            <div className="mt-0.5 font-mono text-lg font-bold text-[#0F2942]">
              {record.requestId}
            </div>
            <div className="mt-0.5 text-[11px] font-medium text-sky-700">
              {record.currentStatusLabel}
            </div>
          </div>
        </div>

        {/* Tracking Quick Action */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sky-200 bg-sky-50/70 px-4 py-3.5">
          <div className="flex items-center gap-2.5 text-xs text-slate-700">
            <MapPin className="h-4 w-4 shrink-0 text-[#0F2942]" aria-hidden="true" />
            <span>
              Track your routing milestones live or simulate destination acknowledgement in Demo Mode.
            </span>
          </div>
          <button
            type="button"
            onClick={() => onTrackRequest(record.requestId)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F2942] px-4 py-2 text-xs font-semibold text-white hover:bg-[#173a5e]"
          >
            <MapPin className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
            View Request Tracking
          </button>
        </div>

        {/* Submitted Information Summary */}
        <div className="mt-6 rounded-xl border border-slate-200 bg-white p-5 space-y-3">
          <h2 className="text-sm font-bold text-slate-900">Information Submitted</h2>
          <div className="grid gap-3 text-sm sm:grid-cols-3">
            <div className="sm:col-span-2">
              <div className="mb-1 text-xs font-semibold text-slate-500">Student Description</div>
              <p className="text-slate-800">&ldquo;{record.originalText}&rdquo;</p>
            </div>
            <div>
              <div className="mb-1 text-xs font-semibold text-slate-500">Input Language</div>
              <p className="font-medium text-slate-800">{record.language}</p>
              <div className="mb-0.5 mt-2 text-xs font-semibold text-slate-500">Timestamp</div>
              <p className="text-xs text-slate-600">
                {new Date(record.createdAt).toLocaleString()}
              </p>
            </div>
          </div>

          {record.clarificationSummary && (
            <div className="border-t border-slate-100 pt-3 text-xs text-slate-700">
              <span className="font-semibold text-slate-900">Clarification Answered:</span>{' '}
              {record.clarificationSummary.question} &rarr;{' '}
              <strong>{record.clarificationSummary.selectedAnswer}</strong>
              {record.clarificationSummary.additionalDetails
                ? ` (${record.clarificationSummary.additionalDetails})`
                : ''}
            </div>
          )}
        </div>

        {/* Dedicated Department Recommendation Cards with Direct Links */}
        <div className="mt-6 space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
            Selected Support Department{record.needs.length > 1 ? 's' : ''} &amp; Direct Links
          </h2>
          {record.needs.map((need, idx) => (
            <DepartmentCard
              key={need.needId}
              categoryId={need.finalCategoryId}
              recommendationReason={need.explanation}
              issueLabel={
                record.needs.length > 1
                  ? `Issue #${idx + 1} · ${need.finalCategoryName}`
                  : need.finalCategoryName
              }
            />
          ))}
        </div>

        {/* Next Steps */}
        <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50/50 p-5">
          <div className="mb-3 flex items-center gap-2">
            <ClipboardCheck className="h-5 w-5 text-emerald-700" aria-hidden="true" />
            <h2 className="text-base font-bold text-[#0F2942]">Your Next Steps</h2>
          </div>
          <ol className="list-decimal space-y-2 pl-5 text-sm text-slate-700">
            {record.nextSteps.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
        </div>

        {/* Prototype transparency note */}
        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#0F2942]" aria-hidden="true" />
          <span>
            <strong>Prototype Scope Notice:</strong> This is a Track 01 Student Triage &amp;
            Routing prototype. Your demonstration request is saved locally in browser
            LocalStorage, and department links use configurable demonstration placeholders.
          </span>
        </div>

        {/* Actions */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <Home className="h-4 w-4" aria-hidden="true" />
              Back to Home
            </button>
            <button
              type="button"
              onClick={onOpenDashboard}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <LayoutList className="h-4 w-4" aria-hidden="true" />
              My Requests Dashboard
            </button>
          </div>

          <button
            type="button"
            onClick={onStartNew}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-emerald-700"
          >
            Submit Another Request
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
};
