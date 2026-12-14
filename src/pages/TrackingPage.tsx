import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  FlaskConical,
  Play,
  RotateCcw,
  Search,
  Sparkles,
} from 'lucide-react';
import { DepartmentCard } from '../components/DepartmentCard';
import type { RoutedRequestRecord } from '../types/triage';

interface TrackingPageProps {
  records: RoutedRequestRecord[];
  selectedRequestId: string | null;
  demoModeEnabled: boolean;
  onSelectRequestId: (requestId: string) => void;
  onToggleDemoMode: (enabled: boolean) => void;
  onCreateSampleTrackingRequest: () => void;
  onAdvanceDemoStage: (requestId: string) => void;
  onResetSimulatedAcknowledgement: (requestId: string) => void;
  onBackToDashboard: () => void;
  onStartNewRequest: () => void;
}

export const TrackingPage: React.FC<TrackingPageProps> = ({
  records,
  selectedRequestId,
  demoModeEnabled,
  onSelectRequestId,
  onToggleDemoMode,
  onCreateSampleTrackingRequest,
  onAdvanceDemoStage,
  onResetSimulatedAcknowledgement,
  onBackToDashboard,
  onStartNewRequest,
}) => {
  const [lookupInput, setLookupInput] = useState<string>(selectedRequestId ?? '');
  const [lookupError, setLookupError] = useState<string | null>(null);

  const activeRecord =
    records.find((r) => r.requestId === selectedRequestId) ?? records[0] ?? null;

  const handleLookupSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const cleaned = lookupInput.trim().toUpperCase();
    if (!cleaned) {
      setLookupError('Enter a Request ID (for example, SSN-2026-1042) to track.');
      return;
    }
    const found = records.find((r) => r.requestId.toUpperCase() === cleaned);
    if (!found) {
      setLookupError(
        `No saved demonstration request found with ID "${cleaned}". Check Saved Requests or create a sample request in Demo Mode.`
      );
      return;
    }
    setLookupError(null);
    onSelectRequestId(found.requestId);
  };

  const completedStages = activeRecord
    ? activeRecord.timeline.filter((s) => s.status === 'completed')
    : [];
  const currentStage = activeRecord
    ? activeRecord.timeline.find((s) => s.status === 'current')
    : undefined;
  const upcomingStages = activeRecord
    ? activeRecord.timeline.filter((s) => s.status === 'upcoming')
    : [];

  const nextPendingStage = currentStage ?? upcomingStages[0];

  return (
    <div className="space-y-6">
      {/* Lookup & Quick Select Header */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              Request Tracking
            </div>
            <h1 className="mt-1 text-2xl font-bold text-[#0F2942]">
              Track Your Support Routing Status
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Enter or choose your Request ID to inspect each milestone from submission to routing.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onBackToDashboard}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              My Requests Dashboard
            </button>
          </div>
        </div>

        <form onSubmit={handleLookupSubmit} className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              value={lookupInput}
              onChange={(e) => {
                setLookupInput(e.target.value);
                if (lookupError) setLookupError(null);
              }}
              placeholder="Enter Request ID (e.g., SSN-2026-1042)"
              aria-label="Enter Request ID"
              className="w-full rounded-xl border border-slate-300 bg-slate-50/50 py-2.5 pl-10 pr-4 font-mono text-sm text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F2942] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#173a5e]"
          >
            Track Request
          </button>
        </form>

        {lookupError && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800"
          >
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{lookupError}</span>
          </div>
        )}

        {records.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-xs font-semibold text-slate-500">Saved IDs:</span>
            {records.slice(0, 6).map((rec) => {
              const isSelected = activeRecord?.requestId === rec.requestId;
              return (
                <button
                  key={rec.requestId}
                  type="button"
                  onClick={() => {
                    setLookupInput(rec.requestId);
                    setLookupError(null);
                    onSelectRequestId(rec.requestId);
                  }}
                  className={`rounded-lg border px-2.5 py-1 font-mono text-xs font-semibold transition-colors ${
                    isSelected
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {rec.requestId}
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Interactive Tracking Demo Mode Controls */}
      <section className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-800">
              <FlaskConical className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm font-bold text-slate-900">
                  Demo Mode: Interactive Tracking Simulation
                </h2>
                <span className="rounded-full border border-amber-300 bg-white px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-800">
                  Simulated Updates Only
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-700">
                Normal requests stop at <strong>Request successfully routed</strong> until a real
                destination acknowledges them. Enable Demo Mode to simulate stage progression or
                destination acknowledgement for judges.
              </p>
            </div>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-amber-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800">
            <input
              type="checkbox"
              checked={demoModeEnabled}
              onChange={(e) => onToggleDemoMode(e.target.checked)}
              className="h-4 w-4 accent-emerald-600"
            />
            Enable Tracking Demo Mode
          </label>
        </div>

        {demoModeEnabled && (
          <div className="flex flex-wrap items-center gap-2.5 border-t border-amber-200/80 pt-3">
            <button
              type="button"
              onClick={onCreateSampleTrackingRequest}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#0F2942] hover:bg-slate-50"
            >
              <Sparkles className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
              Create Sample Tracking Request (Stage 1)
            </button>

            {activeRecord && !activeRecord.destinationAcknowledged && (
              <button
                type="button"
                onClick={() => onAdvanceDemoStage(activeRecord.requestId)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                {activeRecord.currentStageId === 'request-routed'
                  ? 'Simulate Destination Acknowledgement (Stage 6)'
                  : 'Advance to Next Stage (Simulated)'}
              </button>
            )}

            {activeRecord && activeRecord.destinationAcknowledged && (
              <button
                type="button"
                onClick={() => onResetSimulatedAcknowledgement(activeRecord.requestId)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset Simulated Acknowledgement
              </button>
            )}
          </div>
        )}
      </section>

      {/* Active Request Details + Visual Timeline */}
      {!activeRecord ? (
        <section className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center space-y-3">
          <Clock className="mx-auto h-8 w-8 text-slate-400" aria-hidden="true" />
          <h2 className="text-lg font-bold text-slate-900">No Routed Request Selected</h2>
          <p className="mx-auto max-w-md text-sm text-slate-600">
            Submit a student problem to generate a unique Request ID, or turn on{' '}
            <strong>Tracking Demo Mode</strong> above to create a sample tracked request.
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={onStartNewRequest}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              Submit a Problem Now
            </button>
          </div>
        </section>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Timeline Column */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-2 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-lg font-bold text-[#0F2942]">
                    {activeRecord.requestId}
                  </span>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                      activeRecord.destinationAcknowledged
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                        : 'border-sky-200 bg-sky-50 text-sky-800'
                    }`}
                  >
                    {activeRecord.currentStatusLabel}
                  </span>
                </div>
                <p className="mt-1.5 text-sm text-slate-700">
                  &ldquo;{activeRecord.originalText}&rdquo;
                </p>
              </div>
            </div>

            {/* Key Summary Grid */}
            <div className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs sm:grid-cols-2">
              <div>
                <span className="font-semibold text-slate-500">Identified Category(s)</span>
                <div className="mt-0.5 font-bold text-slate-900">
                  {activeRecord.needs.map((n) => n.finalCategoryName).join(' + ')}
                </div>
              </div>
              <div>
                <span className="font-semibold text-slate-500">Recommended Department(s)</span>
                <div className="mt-0.5 font-bold text-[#0F2942]">
                  {activeRecord.needs.map((n) => n.departmentName).join(' + ')}
                </div>
              </div>
              <div>
                <span className="font-semibold text-slate-500">Submitted Timestamp</span>
                <div className="mt-0.5 text-slate-800">
                  {new Date(activeRecord.createdAt).toLocaleString()}
                </div>
              </div>
              <div>
                <span className="font-semibold text-slate-500">Last Updated</span>
                <div className="mt-0.5 text-slate-800">
                  {new Date(activeRecord.lastUpdatedAt).toLocaleString()}
                </div>
              </div>
              <div>
                <span className="font-semibold text-slate-500">Completed Stages</span>
                <div className="mt-0.5 font-semibold text-emerald-700">
                  {completedStages.length} of {activeRecord.timeline.length} completed
                </div>
              </div>
              <div>
                <span className="font-semibold text-slate-500">Current / Pending Stage</span>
                <div className="mt-0.5 font-semibold text-slate-800">
                  {activeRecord.destinationAcknowledged
                    ? 'All stages complete (Simulated acknowledgement)'
                    : nextPendingStage?.title ?? 'Completed'}
                </div>
              </div>
            </div>

            {/* Delivery-style Vertical Visual Timeline */}
            <div>
              <h2 className="mb-4 text-sm font-bold uppercase tracking-wider text-slate-500">
                Routing Progress Timeline
              </h2>
              <ol className="relative space-y-5 pl-6 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                {activeRecord.timeline.map((stage) => {
                  const isDone = stage.status === 'completed';
                  const isCurrent = stage.status === 'current';

                  return (
                    <li key={stage.id} className="relative pl-4">
                      <span
                        className={`absolute -left-[22px] top-0.5 flex h-6 w-6 items-center justify-center rounded-full border-2 ${
                          isDone
                            ? 'border-emerald-600 bg-emerald-600 text-white'
                            : isCurrent
                              ? 'border-[#0F2942] bg-[#0F2942] text-white ring-4 ring-emerald-100'
                              : 'border-slate-300 bg-white text-slate-400'
                        }`}
                      >
                        {isDone ? (
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <span className="text-[10px] font-bold">{stage.order}</span>
                        )}
                      </span>

                      <div
                        className={`rounded-xl border p-3.5 ${
                          isCurrent
                            ? 'border-[#0F2942]/30 bg-slate-50'
                            : isDone
                              ? 'border-slate-200 bg-white'
                              : 'border-dashed border-slate-200 bg-slate-50/40 opacity-80'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-bold text-slate-900">
                              {stage.order}. {stage.title}
                            </span>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                                isDone
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : isCurrent
                                    ? 'bg-[#0F2942] text-white'
                                    : 'bg-slate-200 text-slate-600'
                              }`}
                            >
                              {isDone ? 'Completed' : isCurrent ? 'Current Stage' : 'Pending'}
                            </span>
                            {stage.isSimulated && (
                              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                                Simulated Demo
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] text-slate-500">
                            {stage.timestamp
                              ? new Date(stage.timestamp).toLocaleString()
                              : 'Pending'}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-600">{stage.description}</p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>
          </section>

          {/* Direct Department Links Column */}
          <aside className="space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
              Destination Department Links
            </h2>
            {activeRecord.needs.map((need, idx) => (
              <DepartmentCard
                key={need.needId}
                categoryId={need.finalCategoryId}
                recommendationReason={need.explanation}
                issueLabel={
                  activeRecord.needs.length > 1 ? `Issue #${idx + 1}` : undefined
                }
              />
            ))}
          </aside>
        </div>
      )}
    </div>
  );
};
