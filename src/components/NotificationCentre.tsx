import React from 'react';
import {
  ArrowRight,
  Bell,
  CheckCheck,
  CheckCircle2,
  HelpCircle,
  Send,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import type { AppNotification, NotificationEventType } from '../types/triage';

interface NotificationCentreProps {
  open: boolean;
  notifications: AppNotification[];
  onClose: () => void;
  onMarkAsRead: (id: string) => void;
  onMarkAllRead: () => void;
  onClearAll: () => void;
  onOpenTrackingForRequest: (requestId: string) => void;
}

const ICON_BY_TYPE: Record<NotificationEventType, React.ElementType> = {
  'request-submitted': Send,
  'analysis-completed': Sparkles,
  'clarification-required': HelpCircle,
  'recommendation-ready': CheckCircle2,
  'request-routed': CheckCircle2,
  'destination-acknowledged': CheckCheck,
};

export const NotificationCentre: React.FC<NotificationCentreProps> = ({
  open,
  notifications,
  onClose,
  onMarkAsRead,
  onMarkAllRead,
  onClearAll,
  onOpenTrackingForRequest,
}) => {
  if (!open) return null;

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="notifications-drawer-title"
    >
      <div className="flex h-full w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0F2942]/10 text-[#0F2942]">
              <Bell className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <h2 id="notifications-drawer-title" className="text-base font-bold text-slate-900">
                Notification Centre
              </h2>
              <p className="text-xs text-slate-500">
                {unreadCount > 0
                  ? `${unreadCount} unread status update${unreadCount > 1 ? 's' : ''}`
                  : 'All notifications read'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close notifications"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {notifications.length > 0 && (
          <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-5 py-2.5 text-xs">
            <button
              type="button"
              onClick={onMarkAllRead}
              disabled={unreadCount === 0}
              className="inline-flex items-center gap-1 font-semibold text-[#0F2942] hover:text-emerald-700 disabled:opacity-40"
            >
              <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Mark all read
            </button>
            <button
              type="button"
              onClick={onClearAll}
              className="inline-flex items-center gap-1 font-medium text-slate-500 hover:text-rose-700"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Clear history
            </button>
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {notifications.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center">
              <Bell className="mx-auto mb-2 h-6 w-6 text-slate-400" aria-hidden="true" />
              <p className="text-sm font-medium text-slate-700">No notifications yet</p>
              <p className="mt-1 text-xs text-slate-500">
                Real-time notifications appear here as you submit, analyze, clarify, route, or
                simulate tracking updates.
              </p>
            </div>
          ) : (
            notifications.map((item) => {
              const Icon = ICON_BY_TYPE[item.type] ?? Bell;
              return (
                <div
                  key={item.id}
                  className={`rounded-xl border p-3.5 transition-colors ${
                    item.read
                      ? 'border-slate-200 bg-white'
                      : 'border-emerald-200 bg-emerald-50/50'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <div
                      className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                        item.read
                          ? 'bg-slate-100 text-slate-600'
                          : 'bg-emerald-100 text-emerald-700'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-900">{item.title}</span>
                        {!item.read && (
                          <span
                            className="h-2 w-2 shrink-0 rounded-full bg-emerald-600"
                            title="Unread"
                          />
                        )}
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">{item.message}</p>
                      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                        <span>{new Date(item.createdAt).toLocaleString()}</span>
                        <div className="flex items-center gap-2">
                          {item.isSimulated && (
                            <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                              Simulated Demo
                            </span>
                          )}
                          {!item.read && (
                            <button
                              type="button"
                              onClick={() => onMarkAsRead(item.id)}
                              className="font-semibold text-[#0F2942] hover:underline"
                            >
                              Mark read
                            </button>
                          )}
                          {item.relatedRequestId && (
                            <button
                              type="button"
                              onClick={() => {
                                onMarkAsRead(item.id);
                                onOpenTrackingForRequest(item.relatedRequestId!);
                                onClose();
                              }}
                              className="inline-flex items-center gap-0.5 font-semibold text-emerald-700 hover:underline"
                            >
                              Track {item.relatedRequestId}
                              <ArrowRight className="h-3 w-3" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
