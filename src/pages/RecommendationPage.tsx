import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Compass,
  Edit3,
  GitMerge,
  HelpCircle,
  Info,
  Layers,
  LifeBuoy,
  ShieldAlert,
} from 'lucide-react';
import { SUPPORT_CATALOG } from '../data/supportCatalog';
import type { SupportCategoryId, TriageAnalysisResult } from '../types/triage';
import { ConfidenceBadge } from '../components/ConfidenceBadge';
import { DepartmentCard } from '../components/DepartmentCard';
import { TriageInspector } from '../components/TriageInspector';

interface RecommendationPageProps {
  analysisResult: TriageAnalysisResult;
  onConfirmRoute: () => void;
  onCorrectCategory: (needId: string, newCategoryId: SupportCategoryId) => void;
  onRequestClarification: () => void;
  onEditProblem: () => void;
  onRouteHumanFallback: () => void;
}

export const RecommendationPage: React.FC<RecommendationPageProps> = ({
  analysisResult,
  onConfirmRoute,
  onCorrectCategory,
  onRequestClarification,
  onEditProblem,
  onRouteHumanFallback,
}) => {
  const { current, beforeClarification, clarificationResponse } = analysisResult;
  const [editingNeedId, setEditingNeedId] = useState<string | null>(null);

  const isMultiNeed = current.needs.length > 1;
  const isUncertain =
    current.overallConfidenceLevel === 'low' &&
    !current.needs.some((n) => n.wasCorrected);
  const uniqueDepartments = Array.from(
    new Set(current.needs.map((n) => n.departmentName))
  );

  const primaryNeedId = current.needs[0]?.id ?? 'need-1';
  const showAlternativesCard =
    (current.overallConfidenceLevel !== 'high' || current.alternativeRecommendations.length > 0) &&
    current.alternativeRecommendations.length > 0 &&
    !current.needs.some((n) => n.wasCorrected);

  return (
    <div className="space-y-6">
      {/* Before vs After Clarification Comparison */}
      {beforeClarification && clarificationResponse && (
        <section
          aria-label="Clarification reclassification summary"
          className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5"
        >
          <div className="flex items-start gap-3">
            <GitMerge className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
            <div className="w-full space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                Clarification Applied · Recommendation Updated
              </div>
              <p className="text-sm text-slate-800">
                You clarified: <strong>{clarificationResponse.selectedOptionLabel}</strong>
                {clarificationResponse.additionalDetails
                  ? ` ("${clarificationResponse.additionalDetails}")`
                  : ''}
              </p>

              <div className="grid gap-3 pt-1 sm:grid-cols-2">
                <div className="rounded-xl border border-emerald-200/80 bg-white/80 p-3 text-xs">
                  <div className="mb-1 font-semibold text-slate-500">Before Clarification</div>
                  <div className="font-semibold text-slate-800">
                    {beforeClarification.status === 'needs-clarification'
                      ? 'Held as Ambiguous (Avoided Guessing)'
                      : beforeClarification.needs[0]?.categoryName}
                  </div>
                  <div className="mt-1 text-slate-500">
                    Confidence: {beforeClarification.overallConfidenceScore}% (
                    {beforeClarification.overallConfidenceLevel})
                  </div>
                </div>

                <div className="rounded-xl border border-emerald-300 bg-white p-3 text-xs">
                  <div className="mb-1 font-semibold text-emerald-700">After Clarification</div>
                  <div className="font-bold text-[#0F2942]">
                    {current.needs.map((n) => n.departmentName).join(' + ')}
                  </div>
                  <div className="mt-1 font-medium text-emerald-700">
                    Confidence: {current.overallConfidenceScore}% ({current.overallConfidenceLevel})
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Safety / Low-confidence Notice */}
      {current.safetyNotice && (
        <section role="status" className="rounded-2xl border border-amber-300 bg-amber-50 p-5">
          <div className="flex items-start gap-3">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-800" aria-hidden="true" />
            <div className="space-y-1">
              <h2 className="text-base font-bold text-amber-950">{current.safetyNotice.title}</h2>
              <p className="text-sm text-amber-900">{current.safetyNotice.message}</p>
              <p className="text-xs font-medium text-amber-800">
                Recommended action: {current.safetyNotice.recommendedAction}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Multiple-Need Banner */}
      {isMultiNeed && (
        <section className="rounded-2xl border border-sky-200 bg-sky-50/80 p-5">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sky-100 text-sky-800">
              <Layers className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-sky-800">
                Multiple Support Needs Identified ({current.needs.length})
              </div>
              <h2 className="mt-0.5 text-base font-bold text-slate-900">
                {uniqueDepartments.length > 1
                  ? `${uniqueDepartments.length} different support teams are relevant to your message`
                  : 'Multiple related items detected for one support team'}
              </h2>
              <p className="mt-1 text-sm text-slate-700">{current.multiTeamCoordinationNote}</p>
            </div>
          </div>
        </section>
      )}

      {/* Main Recommendation & Confirmation Summary */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
          <div>
            <h1 className="text-2xl font-bold text-[#0F2942]">
              {isMultiNeed
                ? 'Recommended Support Routing Plan'
                : 'Recommended Support Destination'}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Review why {isMultiNeed ? 'these departments were' : 'this department was'} selected,
              access direct department links below, and confirm to generate your tracking Request ID.
            </p>
          </div>
          <ConfidenceBadge
            level={current.overallConfidenceLevel}
            score={current.overallConfidenceScore}
          />
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm">
          <div className="mb-1 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <span>Submitted Problem ({analysisResult.language})</span>
            <button
              type="button"
              onClick={onEditProblem}
              className="inline-flex items-center gap-1 font-semibold normal-case text-[#0F2942] hover:underline"
            >
              <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
              Edit Original Problem
            </button>
          </div>
          <p className="text-slate-800">&ldquo;{analysisResult.originalText}&rdquo;</p>
        </div>

        {/* Smart Alternative Recommendations when uncertain */}
        {showAlternativesCard && (
          <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-5 space-y-3">
            <div className="flex items-start gap-2.5">
              <Compass className="mt-0.5 h-5 w-5 shrink-0 text-amber-800" aria-hidden="true" />
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Uncertain Classification · Smart Alternative Recommendations
                </h2>
                {current.uncertaintyReason && (
                  <p className="mt-1 text-xs leading-relaxed text-slate-700">
                    <strong>Why uncertain:</strong> {current.uncertaintyReason}
                  </p>
                )}
              </div>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-3">
              {current.alternativeRecommendations.map((alt) => (
                <div
                  key={alt.categoryId}
                  className="flex flex-col justify-between rounded-xl border border-amber-200 bg-white p-3.5 text-xs"
                >
                  <div>
                    <div className="font-bold text-[#0F2942]">{alt.categoryName}</div>
                    <div className="text-[11px] font-medium text-slate-500">
                      {alt.departmentName}
                    </div>
                    <p className="mt-1.5 text-[11px] leading-relaxed text-slate-600">
                      {alt.reason}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onCorrectCategory(primaryNeedId, alt.categoryId)}
                    className="mt-3 inline-flex w-full items-center justify-center rounded-lg border border-emerald-600 bg-emerald-50 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-800 hover:bg-emerald-100"
                  >
                    Switch to {alt.categoryName}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Individual Identified Need Cards + Category Override */}
        <div className="space-y-4">
          {current.needs.map((need, idx) => {
            const isEditing = editingNeedId === need.id;
            return (
              <article
                key={need.id}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs"
              >
                <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {isMultiNeed && (
                        <span className="rounded-md bg-[#0F2942] px-2 py-0.5 text-[11px] font-bold text-white">
                          Issue #{idx + 1} · {need.isPrimary ? 'Primary' : 'Secondary'}
                        </span>
                      )}
                      <span className="rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                        Category: {need.categoryName}
                      </span>
                      {need.wasCorrected && (
                        <span className="rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700">
                          Updated by Student
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <Building2 className="h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />
                      <h3 className="text-lg font-bold text-[#0F2942]">{need.departmentName}</h3>
                      <span className="font-mono text-xs text-slate-400">
                        [{need.departmentCode}]
                      </span>
                    </div>
                  </div>

                  <ConfidenceBadge level={need.confidenceLevel} score={need.confidenceScore} />
                </div>

                {isMultiNeed && (
                  <div className="mb-3 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-700">
                    <strong className="text-slate-900">Identified issue segment:</strong> &ldquo;
                    {need.segmentText}&rdquo;
                  </div>
                )}

                <p className="text-sm leading-relaxed text-slate-700">{need.explanation}</p>

                {need.additionalInfoNeeded && (
                  <div className="mt-3 flex items-start gap-2 rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs text-slate-600">
                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#0F2942]" aria-hidden="true" />
                    <span>
                      <strong>Helpful to keep handy:</strong> {need.additionalInfoNeeded}
                    </span>
                  </div>
                )}

                {/* Inline Category Correction Control */}
                <div className="mt-4 border-t border-slate-100 pt-3">
                  {!isEditing ? (
                    <button
                      type="button"
                      onClick={() => setEditingNeedId(need.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F2942] hover:text-emerald-700"
                    >
                      <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                      Wrong category? Correct this department
                    </button>
                  ) : (
                    <div className="flex flex-wrap items-center gap-2">
                      <label
                        htmlFor={`correct-cat-${need.id}`}
                        className="text-xs font-semibold text-slate-700"
                      >
                        Choose support category:
                      </label>
                      <select
                        id={`correct-cat-${need.id}`}
                        value={need.categoryId}
                        onChange={(e) => {
                          onCorrectCategory(need.id, e.target.value as SupportCategoryId);
                          setEditingNeedId(null);
                        }}
                        className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800"
                      >
                        {SUPPORT_CATALOG.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.name} — {cat.departmentName}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => setEditingNeedId(null)}
                        className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-100"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        {/* Low-confidence warning so uncertain issues are never routed as if certain */}
        {isUncertain && (
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
            <span>
              Because classification confidence is low, we will not route this silently as a
              specialist match. You can <strong>select an alternative category above</strong>,{' '}
              <strong>request clarification</strong>, or{' '}
              <strong>route safely to the Human Triage Desk</strong>.
            </span>
          </div>
        )}

        {/* Confirmation & Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onEditProblem}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Edit Problem
            </button>

            <button
              type="button"
              onClick={onRequestClarification}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <HelpCircle className="h-4 w-4 text-[#0F2942]" aria-hidden="true" />
              Request Clarification
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isUncertain ? (
              <button
                type="button"
                onClick={onRouteHumanFallback}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0F2942] px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#173a5e]"
              >
                <LifeBuoy className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                Route to Human Triage Desk
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onConfirmRoute}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-emerald-700"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                {uniqueDepartments.length > 1
                  ? `Confirm & Route to ${uniqueDepartments.length} Teams`
                  : 'Confirm & Route Request'}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Dedicated Direct Department Links Section (Feature 1) */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-bold text-[#0F2942]">
            Direct Support Department Links &amp; Contacts
          </h2>
          <p className="text-xs text-slate-600">
            Visit the recommended department directly or view configured portal and contact details
            below.
          </p>
        </div>

        <div className="grid gap-4 lg:grid-cols-1">
          {current.needs.map((need, idx) => (
            <DepartmentCard
              key={`dept-card-${need.id}`}
              categoryId={need.categoryId}
              recommendationReason={need.explanation}
              issueLabel={isMultiNeed ? `Issue #${idx + 1} · ${need.categoryName}` : undefined}
            />
          ))}
        </div>
      </section>

      <TriageInspector result={analysisResult} />
    </div>
  );
};
