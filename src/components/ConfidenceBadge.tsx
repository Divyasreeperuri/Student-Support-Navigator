import React from 'react';
import { AlertTriangle, CheckCircle2, HelpCircle } from 'lucide-react';
import type { ConfidenceLevel } from '../types/triage';

interface ConfidenceBadgeProps {
  level: ConfidenceLevel;
  score: number;
  compact?: boolean;
}

export const ConfidenceBadge: React.FC<ConfidenceBadgeProps> = ({
  level,
  score,
  compact = false,
}) => {
  const styles: Record<
    ConfidenceLevel,
    { bg: string; text: string; border: string; label: string; Icon: React.ElementType }
  > = {
    high: {
      bg: 'bg-emerald-50',
      text: 'text-emerald-800',
      border: 'border-emerald-200',
      label: 'High Confidence',
      Icon: CheckCircle2,
    },
    moderate: {
      bg: 'bg-amber-50',
      text: 'text-amber-800',
      border: 'border-amber-200',
      label: 'Moderate Confidence',
      Icon: HelpCircle,
    },
    low: {
      bg: 'bg-rose-50',
      text: 'text-rose-800',
      border: 'border-rose-200',
      label: 'Low Confidence',
      Icon: AlertTriangle,
    },
  };

  const cfg = styles[level];
  const Icon = cfg.Icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${cfg.bg} ${cfg.text} ${cfg.border}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{cfg.label}</span>
      {!compact && <span className="opacity-75">({score}%)</span>}
    </span>
  );
};
