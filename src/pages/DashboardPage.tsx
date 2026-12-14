import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { RoutedRequestRecord } from '../types/triage';

interface DashboardPageProps {
  records: RoutedRequestRecord[];
  onViewTracking: (requestId: string) => void;
  onStartNewRequest: () => void;
  onSeedSampleRequest: () => void;
  onClearHistory: () => void;
}

type DashboardFilter = 'all' | 'active' | 'completed';

export const DashboardPage: React.FC<DashboardPageProps> = ({
  records,
  onViewTracking,
  onStartNewRequest,
  onSeedSampleRequest,
  onClearHistory,
}) => {
  const [filter, setFilter] = useState<DashboardFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Active = in progress before final destination acknowledgement; Completed = routed or acknowledged
  const activeRequests = records.filter((r) => !r.destinationAcknowledged);
  const completedRoutingRequests = records.filter(
    (r) => r.currentStageId === 'request-routed' || r.destinationAcknowledged
  );

  const baseList =
    filter === 'active'
      ? activeRequests
      : filter === 'completed'
        ? completedRoutingRequests
        : records;

  const query = searchQuery.trim().toLowerCase();
  const filteredRecords = baseList.filter((rec) => {
    if (!query) return true;
    return (
      rec.requestId.toLowerCase().includes(query) ||
      rec.originalText.toLowerCase().includes(query) ||
      rec.needs.some(
        (n) =>
          n.finalCategoryName.toLowerCase().includes(query) ||
          n.departmentName.toLowerCase().includes(query)
      )
    );
  });

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              My Requests · Local Persistence
            </div>
            <h1 className="mt-1 text-2xl font-bold text-[#0F2942]">
              Student Routing &amp; Tracking Dashboard
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Review your active requests, recently completed routing confirmations, and open any
              Request ID to view its step-by-step timeline.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onSeedSampleRequest}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-[#0F2942] hover:bg-slate-50"
            >
              <Sparkles className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              Add Sample Tracked Request
            </button>

            <button
              type="button"
              onClick={onStartNewRequest}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              New Support Request
            </button>
          </div>
        </div>

        {/* Summary Counters */}
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="text-xs font-semibold text-slate-500">My Requests</div>
            <div className="mt-1 text-2xl font-bold text-[#0F2942]">{records.length}</div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="text-xs font-semibold text-slate-500">
              Active (Awaiting Acknowledgement)
            </div>
            <div className="mt-1 text-2xl font-bold text-sky-700">{activeRequests.length}</div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="text-xs font-semibold text-slate-500">
              Recently Completed Routing
            </div>
            <div className="mt-1 text-2xl font-bold text-emerald-700">
              {completedRoutingRequests.length}
            </div>
          </div>
        </div>

        {/* Filter Tabs + Request ID Search */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
            {(
              [
                { id: 'all', label: `All (${records.length})` },
                { id: 'active', label: `Active Requests (${activeRequests.length})` },
                {
                  id: 'completed',
                  label: `Completed Routing (${completedRoutingRequests.length})`,
                },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  filter === tab.id
                    ? 'bg-[#0F2942] text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Request ID, issue, team..."
              aria-label="Search requests by Request ID or keyword"
              className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-600"
            />
          </div>
        </div>
      </section>

      {/* Request Cards */}
      {filteredRecords.length === 0 ? (
        <section className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center space-y-3">
          <Clock className="mx-auto h-8 w-8 text-slate-400" aria-hidden="true" />
          <h2 className="text-base font-bold text-slate-900">
            {records.length === 0
              ? 'You have not routed any requests yet'
              : 'No requests match your current search or filter'}
          </h2>
          <p className="mx-auto max-w-md text-xs text-slate-500">
            {records.length === 0
              ? 'Submit a student problem to receive a Request ID, or add a sample tracked request to explore the tracking timeline.'
              : 'Try clearing the search query or switching to the All tab.'}
          </p>
        </section>
      ) : (
        <div className="space-y-3">
          {filteredRecords.map((rec) => (
            <article
              key={rec.requestId}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs transition-colors hover:border-slate-300"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 font-mono text-sm font-bold text-[#0F2942]">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                      {rec.requestId}
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                        rec.destinationAcknowledged
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                          : 'border-sky-200 bg-sky-50 text-sky-800'
                      }`}
                    >
                      {rec.currentStatusLabel}
                    </span>
                    {rec.multiTeamRouting && (
                      <span className="rounded-full border border-slate-200 bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                        Multi-team ({rec.needs.length})
                      </span>
                    )}
                  </div>

                  <p className="text-sm text-slate-800 line-clamp-2">&ldquo;{rec.originalText}&rdquo;</p>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                    <span>
                      <strong>Destination:</strong>{' '}
                      {rec.needs.map((n) => n.departmentName).join(' + ')}
                    </span>
                    <span>
                      <strong>Updated:</strong> {new Date(rec.lastUpdatedAt).toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onViewTracking(rec.requestId)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F2942] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#173a5e]"
                  >
                    View Tracking
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          ))}

          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={onClearHistory}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Clear Saved Requests
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
