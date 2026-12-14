import type {
  AppNotification,
  AppPage,
  RoutedRequestRecord,
  SupportedLanguage,
  TriageAnalysisResult,
} from '../types/triage';

const SESSION_KEY = 'ssn_active_session_v2';
const HISTORY_KEY = 'ssn_routed_requests_v2';
const NOTIFICATIONS_KEY = 'ssn_notifications_v2';

export interface PersistedSessionState {
  currentPage: AppPage;
  problemText: string;
  language: SupportedLanguage;
  analysisResult: TriageAnalysisResult | null;
  activeRequestId: string | null;
  demoModeEnabled: boolean;
}

export function loadSessionState(): PersistedSessionState | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PersistedSessionState;
    if (!parsed || typeof parsed.currentPage !== 'string') return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveSessionState(state: PersistedSessionState): void {
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in restricted contexts
  }
}

export function loadRoutedHistory(): RoutedRequestRecord[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as RoutedRequestRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveRoutedHistory(records: RoutedRequestRecord[]): void {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(records.slice(0, 30)));
  } catch {
    // Ignore
  }
}

export function upsertRoutedRecord(record: RoutedRequestRecord): RoutedRequestRecord[] {
  const existing = loadRoutedHistory();
  const updated = [record, ...existing.filter((r) => r.requestId !== record.requestId)].slice(0, 30);
  saveRoutedHistory(updated);
  return updated;
}

export function clearRoutedHistory(): void {
  try {
    localStorage.removeItem(HISTORY_KEY);
  } catch {
    // Ignore
  }
}

export function loadNotifications(): AppNotification[] {
  try {
    const raw = localStorage.getItem(NOTIFICATIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as AppNotification[]) : [];
  } catch {
    return [];
  }
}

export function saveNotifications(notifications: AppNotification[]): void {
  try {
    localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(notifications.slice(0, 40)));
  } catch {
    // Ignore
  }
}
