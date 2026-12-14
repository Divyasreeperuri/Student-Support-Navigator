import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Cpu, Layers, Tag } from 'lucide-react';
import type { TriageAnalysisResult } from '../types/triage';

interface TriageInspectorProps {
  result: TriageAnalysisResult;
}

export const TriageInspector: React.FC<TriageInspectorProps> = ({ result }) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <section className="rounded-xl border border-slate-200 bg-white shadow-xs">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className="flex w-full items-center justify-between px-5 py-4 text-left hover:bg-slate-50 rounded-xl transition-colors"
        aria-expanded={expanded}
      >
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0F2942]/10 text-[#0F2942]">
            <Cpu className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              How the Triage Engine Reached This Result
            </h3>
            <p className="text-xs text-slate-500">
              Inspect clauses analyzed, matched signals, and deterministic rule trace
            </p>
          </div>
        </div>
        {expanded ? (
          <ChevronUp className="h-5 w-5 text-slate-500" />
        ) : (
          <ChevronDown className="h-5 w-5 text-slate-500" />
        )}
      </button>

      {expanded && (
        <div className="border-t border-slate-200 px-5 py-4 space-y-5 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600">
            <span>
              <strong>Engine:</strong> {result.engineName}
            </span>
            <span className="rounded bg-slate-200/80 px-2 py-0.5 font-mono text-[11px] text-slate-700">
              Mode: {result.engineMode} (No external AI API)
            </span>
          </div>

          <div>
            <h4 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              Clauses Segmented ({result.current.clausesAnalyzed.length})
            </h4>
            <ul className="space-y-1.5">
              {result.current.clausesAnalyzed.map((clause, index) => (
                <li
                  key={`${clause}-${index}`}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700"
                >
                  <span className="mr-2 font-semibold text-[#0F2942]">#{index + 1}</span>
                  &ldquo;{clause}&rdquo;
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <Tag className="h-3.5 w-3.5" aria-hidden="true" />
              Matched Signals per Identified Need
            </h4>
            <div className="space-y-3">
              {result.current.needs.map((need) => (
                <div
                  key={need.id}
                  className="rounded-lg border border-slate-200 p-3"
                >
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-slate-900">
                      {need.categoryName} &rarr; {need.departmentCode}
                    </span>
                    <span className="text-xs font-medium text-slate-500">
                      Score: {need.confidenceScore}% ({need.confidenceLevel})
                    </span>
                  </div>
                  {need.matchedSignals.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {need.matchedSignals.map((sig, i) => (
                        <span
                          key={`${sig.term}-${i}`}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs text-slate-700"
                        >
                          <span className="font-semibold text-emerald-700">{sig.type}</span>
                          <span>&ldquo;{sig.term}&rdquo;</span>
                          <span className="text-slate-400">+{sig.weight}</span>
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500">
                      No direct category signals matched; human triage fallback applied.
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div>
            <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Decision Trace
            </h4>
            <ul className="list-disc space-y-1 pl-5 text-xs text-slate-600">
              {result.current.engineNotes.map((note, idx) => (
                <li key={idx}>{note}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
};
