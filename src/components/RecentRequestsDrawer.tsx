import React from 'react';
import { CheckCircle2, Clock, Trash2, X } from 'lucide-react';
import type { RoutedRequestRecord } from '../types/triage';

interface RecentRequestsDrawerProps {
  open: boolean;
  records: RoutedRequestRecord[];
  onClose: () => void;
  onSelectRecord: (record: RoutedRequestRecord) => void;
  onClearHistory: () => void;
}

export const RecentRequestsDrawer: React.FC<RecentRequestsDrawerProps> = ({
  open,
  records,
  onClose,
  onSelectRecord,
  onClearHistory,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="history-drawer-title"
    >
      <div className="flex h-full w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h2 id="history-drawer-title" className="text-base font-bold text-slate-900">
              Saved Demo Requests
            </h2>
            <p className="text-xs text-slate-500">
              Stored locally in your browser (LocalStorage)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close saved requests"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {records.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center">
              <Clock className="mx-auto mb-2 h-6 w-6 text-slate-400" aria-hidden="true" />
              <p className="text-sm font-medium text-slate-700">No routed requests yet</p>
              <p className="mt-1 text-xs text-slate-500">
                Complete a student support routing flow to see your demonstration confirmation ID saved here.
              </p>
            </div>
          ) : (
            records.map((record) => (
              <button
                key={record.requestId}
                type="button"
                onClick={() => {
                  onSelectRecord(record);
                  onClose();
                }}
                className="w-full rounded-xl border border-slate-200 bg-white p-4 text-left transition-colors hover:border-emerald-300 hover:bg-emerald-50/30"
              >
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-[#0F2942]">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                    {record.requestId}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    {new Date(record.createdAt).toLocaleString()}
                  </span>
                </div>
                <p className="line-clamp-2 text-xs text-slate-700 mb-2">
                  &ldquo;{record.originalText}&rdquo;
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {record.needs.map((need) => (
                    <span
                      key={need.needId}
                      className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                    >
                      {need.departmentName}
                    </span>
                  ))}
                </div>
              </button>
            ))
          )}
        </div>

        {records.length > 0 && (
          <div className="border-t border-slate-200 px-5 py-3">
            <button
              type="button"
              onClick={onClearHistory}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 transition-colors"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Clear Local Demo History
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
