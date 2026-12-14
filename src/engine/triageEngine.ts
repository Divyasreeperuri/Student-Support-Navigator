import { CLARIFICATION_RULES } from '../data/clarificationRules';
import { SUPPORT_CATALOG, SUPPORT_CATALOG_BY_ID } from '../data/supportCatalog';
import type {
  AlternativeRecommendation,
  ClarificationPrompt,
  ClarificationResponse,
  ConfidenceLevel,
  IdentifiedNeed,
  SignalMatch,
  SupportCategoryDefinition,
  SupportCategoryId,
  SupportedLanguage,
  TriageAnalysisResult,
  TriageSnapshot,
} from '../types/triage';
import {
  containsTerm,
  detectSafetyOrInputIssue,
  normalizeStudentText,
  segmentIntoClauses,
} from './textProcessor';

interface CategoryScore {
  category: SupportCategoryDefinition;
  score: number;
  matches: SignalMatch[];
  bestSegment: string;
}

function scoreSegmentForCategory(
  segmentText: string,
  category: SupportCategoryDefinition
): CategoryScore {
  let score = 0;
  const matches: SignalMatch[] = [];
  const seenTerms = new Set<string>();

  for (const phrase of category.strongPhrases) {
    if (containsTerm(segmentText, phrase) && !seenTerms.has(phrase)) {
      seenTerms.add(phrase);
      score += 28;
      matches.push({
        type: 'phrase',
        term: phrase,
        weight: 28,
        segmentText,
      });
    }
  }

  for (const ctxPattern of category.contextualPatterns) {
    const regex = new RegExp(ctxPattern.pattern, 'i');
    if (regex.test(segmentText) && !seenTerms.has(ctxPattern.label)) {
      seenTerms.add(ctxPattern.label);
      score += ctxPattern.weight;
      matches.push({
        type: 'pattern',
        term: ctxPattern.label,
        weight: ctxPattern.weight,
        segmentText,
      });
    }
  }

  for (const keyword of category.keywords) {
    if (containsTerm(segmentText, keyword) && !seenTerms.has(keyword)) {
      const coveredByPhrase = matches.some(
        (m) => m.type === 'phrase' && m.term.toLowerCase().includes(keyword.toLowerCase())
      );
      if (!coveredByPhrase) {
        seenTerms.add(keyword);
        score += 12;
        matches.push({
          type: 'keyword',
          term: keyword,
          weight: 12,
          segmentText,
        });
      }
    }
  }

  const hasStrongSelfPhrase = matches.some((m) => m.type === 'phrase' || m.type === 'pattern');
  for (const hint of category.disambiguationHints) {
    if (containsTerm(segmentText, hint) && !hasStrongSelfPhrase) {
      score = Math.max(0, score - 18);
    }
  }

  return {
    category,
    score,
    matches,
    bestSegment: segmentText,
  };
}

function toConfidenceLevel(score: number): ConfidenceLevel {
  if (score >= 70) return 'high';
  if (score >= 42) return 'moderate';
  return 'low';
}

function calibrateConfidenceScore(
  rawScore: number,
  matches: SignalMatch[],
  isAmbiguous: boolean
): number {
  const hasPhraseOrPattern = matches.some(
    (m) => m.type === 'phrase' || m.type === 'pattern' || m.type === 'clarification'
  );
  let calibrated = Math.min(96, Math.round(22 + rawScore * 1.15));

  if (!hasPhraseOrPattern && matches.length <= 2) {
    calibrated = Math.min(calibrated, 58);
  }
  if (matches.length === 0) {
    calibrated = 18;
  }
  if (isAmbiguous) {
    calibrated = Math.min(calibrated, 44);
  }

  return Math.max(12, calibrated);
}

function buildExplanation(
  category: SupportCategoryDefinition,
  matches: SignalMatch[],
  isAmbiguous: boolean,
  clarificationApplied?: string
): string {
  if (matches.length === 0) {
    return `No specific departmental signals were matched confidently. ${category.departmentName} is recommended as a safe human-triage starting point so your issue is reviewed without guesswork.`;
  }

  const topTerms = matches
    .slice(0, 4)
    .map((m) => `"${m.term}"`)
    .join(', ');

  if (clarificationApplied) {
    return `Based on your clarification ("${clarificationApplied}") and matched terms (${topTerms}), this issue aligns with ${category.name} and should be handled by ${category.departmentName}.`;
  }

  if (isAmbiguous) {
    return `The phrase(s) ${topTerms} suggest ${category.name} as one possibility, but the description is too broad to route confidently without quick clarification.`;
  }

  return `Matched ${topTerms} in your description, which directly maps to ${category.name} (${category.departmentName}).`;
}

function buildAlternativeRecommendations(
  holisticScores: CategoryScore[],
  primaryCategoryIds: Set<SupportCategoryId>,
  clarificationPrompt: ClarificationPrompt | null
): AlternativeRecommendation[] {
  const alternatives: AlternativeRecommendation[] = [];
  const seen = new Set<SupportCategoryId>(primaryCategoryIds);

  // Add scored candidates that were not already selected as primary
  for (const scored of holisticScores) {
    if (seen.has(scored.category.id)) continue;
    if (scored.score < 10) continue;
    seen.add(scored.category.id);
    const matchedTerms = scored.matches
      .slice(0, 2)
      .map((m) => `"${m.term}"`)
      .join(', ');
    alternatives.push({
      categoryId: scored.category.id,
      categoryName: scored.category.name,
      departmentName: scored.category.departmentName,
      departmentCode: scored.category.departmentCode,
      confidenceScore: calibrateConfidenceScore(scored.score, scored.matches, false),
      reason: matchedTerms
        ? `Partial signal match on ${matchedTerms}.`
        : scored.category.description,
    });
    if (alternatives.length >= 3) break;
  }

  // If clarification options map to specific categories, surface those as structured alternatives too
  if (clarificationPrompt && alternatives.length < 3) {
    for (const option of clarificationPrompt.options) {
      if (!option.targetCategoryId || seen.has(option.targetCategoryId)) continue;
      const cat = SUPPORT_CATALOG_BY_ID[option.targetCategoryId];
      seen.add(cat.id);
      alternatives.push({
        categoryId: cat.id,
        categoryName: cat.name,
        departmentName: cat.departmentName,
        departmentCode: cat.departmentCode,
        confidenceScore: 38,
        reason: `Possible match if your issue relates to: ${option.label}.`,
      });
      if (alternatives.length >= 3) break;
    }
  }

  // When confidence is low and no specific alternatives scored, offer common student hubs transparently
  if (alternatives.length === 0) {
    const commonFallbackIds: SupportCategoryId[] = [
      'academic-support',
      'fee-payment',
      'technical-it',
    ];
    for (const catId of commonFallbackIds) {
      if (seen.has(catId)) continue;
      const cat = SUPPORT_CATALOG_BY_ID[catId];
      alternatives.push({
        categoryId: cat.id,
        categoryName: cat.name,
        departmentName: cat.departmentName,
        departmentCode: cat.departmentCode,
        confidenceScore: 22,
        reason: `Select if your issue involves ${cat.name.toLowerCase()}.`,
      });
    }
  }

  return alternatives.slice(0, 3);
}

function findClarificationPrompt(
  normalizedText: string,
  topCategories: Array<{ categoryId: SupportCategoryId; rawScore: number }>
): ClarificationPrompt | null {
  for (const rule of CLARIFICATION_RULES) {
    const triggeredByTerms = rule.triggerTerms.filter((term) =>
      containsTerm(normalizedText, term)
    );
    if (triggeredByTerms.length === 0) continue;

    const hasSpecificTerm = rule.absentSpecificTerms.some((term) =>
      containsTerm(normalizedText, term)
    );
    if (!hasSpecificTerm) {
      return {
        ruleId: rule.id,
        question: rule.question,
        rationale: rule.rationale,
        options: rule.options,
        triggeredByTerms,
      };
    }
  }

  if (topCategories.length >= 2) {
    const [first, second] = topCategories;
    const closeCompetition =
      first.rawScore >= 18 &&
      first.rawScore < 40 &&
      Math.abs(first.rawScore - second.rawScore) <= 8;
    if (closeCompetition) {
      const catA = SUPPORT_CATALOG_BY_ID[first.categoryId];
      const catB = SUPPORT_CATALOG_BY_ID[second.categoryId];
      return {
        ruleId: `competing-${catA.id}-${catB.id}`,
        question: 'Your request touches two possible areas. Which best describes your main goal?',
        rationale: `We noticed signals related to both ${catA.name} and ${catB.name}. Confirming your intent ensures we route accurately on the first try.`,
        triggeredByTerms: [catA.name, catB.name],
        options: [
          {
            id: `pick-${catA.id}`,
            label: catA.name,
            description: catA.description,
            targetCategoryId: catA.id,
            additionalKeywords: catA.strongPhrases.slice(0, 2),
          },
          {
            id: `pick-${catB.id}`,
            label: catB.name,
            description: catB.description,
            targetCategoryId: catB.id,
            additionalKeywords: catB.strongPhrases.slice(0, 2),
          },
          {
            id: 'pick-both',
            label: 'Both apply to my situation',
            description: 'Route both needs clearly so neither issue is missed.',
            additionalKeywords: [],
          },
          {
            id: 'pick-other',
            label: 'Neither / Route to Human Triage Desk',
            description: 'Let Student Services review my note directly.',
            targetCategoryId: 'general-services',
            additionalKeywords: [],
          },
        ],
      };
    }
  }

  return null;
}

function evaluateSnapshot(
  rawText: string,
  normalizedText: string,
  language: SupportedLanguage,
  clarificationResponse?: ClarificationResponse
): TriageSnapshot {
  const engineNotes: string[] = [
    `Normalized input (${language}) and segmented into clauses for multi-need detection.`,
  ];

  const safetyNotice = detectSafetyOrInputIssue(rawText, normalizedText);
  if (safetyNotice) {
    const generalCat = SUPPORT_CATALOG_BY_ID['general-services'];
    const fallbackNeed: IdentifiedNeed = {
      id: 'need-1',
      segmentText: rawText.trim(),
      categoryId: generalCat.id,
      categoryName: generalCat.name,
      departmentName: generalCat.departmentName,
      departmentCode: generalCat.departmentCode,
      confidenceScore: 25,
      confidenceLevel: 'low',
      matchedSignals: [],
      explanation:
        safetyNotice.type === 'sensitive-wellbeing'
          ? 'Detected personal or wellbeing-related terms. Following responsible support rules, no diagnostic assumptions are made and Student Services Human Support is recommended.'
          : 'Input lacked enough clear departmental signals, so no specialist team was guessed.',
      additionalInfoNeeded: generalCat.helpfulContextHint,
      isPrimary: true,
    };

    const alternatives =
      safetyNotice.type === 'unsupported-input'
        ? buildAlternativeRecommendations([], new Set(['general-services']), null)
        : [];

    return {
      status: 'low-confidence',
      overallConfidenceScore: 25,
      overallConfidenceLevel: 'low',
      uncertaintyReason: safetyNotice.message,
      alternativeRecommendations: alternatives,
      needs: [fallbackNeed],
      clarificationPrompt: null,
      safetyNotice,
      clausesAnalyzed: [rawText.trim()],
      multiTeamCoordinationNote: null,
      engineNotes: [
        ...engineNotes,
        `Safety/input guardrail triggered (${safetyNotice.type}); defaulted to human triage fallback.`,
      ],
    };
  }

  const clauses = segmentIntoClauses(normalizedText);
  engineNotes.push(`Detected ${clauses.length} clause(s) to check for single or multiple support needs.`);

  const specializedCatalog = SUPPORT_CATALOG.filter((c) => c.id !== 'general-services');

  const perClauseBest = clauses.map((clause) => {
    const scores = specializedCatalog
      .map((cat) => scoreSegmentForCategory(clause, cat))
      .filter((s) => s.score > 0)
      .sort((a, b) => b.score - a.score);
    return { clause, scores };
  });

  const holisticScores = specializedCatalog
    .map((cat) => scoreSegmentForCategory(normalizedText, cat))
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score);

  const aggregatedByCat = new Map<
    SupportCategoryId,
    {
      category: SupportCategoryDefinition;
      bestRawScore: number;
      combinedScore: number;
      segments: Set<string>;
      matches: SignalMatch[];
    }
  >();

  for (const { clause, scores } of perClauseBest) {
    const topForClause = scores[0];
    if (!topForClause || topForClause.score < 16) continue;

    const clauseWinners = scores.filter(
      (s, idx) => idx === 0 || (s.score >= 28 && s.score >= topForClause.score * 0.75)
    );

    for (const winner of clauseWinners) {
      const existing = aggregatedByCat.get(winner.category.id);
      if (existing) {
        existing.bestRawScore = Math.max(existing.bestRawScore, winner.score);
        existing.combinedScore += winner.score;
        existing.segments.add(clause);
        for (const match of winner.matches) {
          if (!existing.matches.some((m) => m.term === match.term && m.segmentText === match.segmentText)) {
            existing.matches.push(match);
          }
        }
      } else {
        aggregatedByCat.set(winner.category.id, {
          category: winner.category,
          bestRawScore: winner.score,
          combinedScore: winner.score,
          segments: new Set([clause]),
          matches: [...winner.matches],
        });
      }
    }
  }

  if (aggregatedByCat.size === 0 && holisticScores.length > 0 && holisticScores[0].score >= 12) {
    const top = holisticScores[0];
    aggregatedByCat.set(top.category.id, {
      category: top.category,
      bestRawScore: top.score,
      combinedScore: top.score,
      segments: new Set([rawText.trim()]),
      matches: top.matches,
    });
  }

  if (clarificationResponse) {
    const targetId = clarificationResponse.appliedCategoryId;
    if (targetId && targetId !== 'general-services') {
      const targetCat = SUPPORT_CATALOG_BY_ID[targetId];
      const existing = aggregatedByCat.get(targetId);
      const clarSignal: SignalMatch = {
        type: 'clarification',
        term: clarificationResponse.selectedOptionLabel,
        weight: 42,
        segmentText: clarificationResponse.additionalDetails || rawText.trim(),
      };
      if (existing) {
        existing.bestRawScore += 42;
        existing.combinedScore += 42;
        existing.matches.unshift(clarSignal);
      } else {
        aggregatedByCat.set(targetId, {
          category: targetCat,
          bestRawScore: 54,
          combinedScore: 54,
          segments: new Set([rawText.trim()]),
          matches: [clarSignal],
        });
      }
      engineNotes.push(
        `Applied student clarification ("${clarificationResponse.selectedOptionLabel}") boosting ${targetCat.name}.`
      );
    } else if (targetId === 'general-services') {
      const generalCat = SUPPORT_CATALOG_BY_ID['general-services'];
      const clarNeed: IdentifiedNeed = {
        id: 'need-1',
        segmentText: rawText.trim(),
        categoryId: generalCat.id,
        categoryName: generalCat.name,
        departmentName: generalCat.departmentName,
        departmentCode: generalCat.departmentCode,
        confidenceScore: 76,
        confidenceLevel: 'high',
        matchedSignals: [
          {
            type: 'clarification',
            term: clarificationResponse.selectedOptionLabel,
            weight: 40,
            segmentText: rawText.trim(),
          },
        ],
        explanation:
          'You selected General Student Services during clarification, so a Student Services triage coordinator will review your request directly.',
        additionalInfoNeeded: generalCat.helpfulContextHint,
        isPrimary: true,
      };
      return {
        status: 'clear',
        overallConfidenceScore: 76,
        overallConfidenceLevel: 'high',
        alternativeRecommendations: [],
        needs: [clarNeed],
        clarificationPrompt: null,
        safetyNotice: null,
        clausesAnalyzed: clauses,
        multiTeamCoordinationNote: null,
        engineNotes: [
          ...engineNotes,
          'Student opted for General Student Services human triage during clarification.',
        ],
      };
    }
  }

  const rankedCandidates = Array.from(aggregatedByCat.values()).sort(
    (a, b) => b.combinedScore - a.combinedScore
  );

  const clarificationPrompt =
    clarificationResponse
      ? null
      : findClarificationPrompt(
          normalizedText,
          holisticScores.map((s) => ({ categoryId: s.category.id, rawScore: s.score }))
        );

  if (clarificationPrompt) {
    engineNotes.push(
      `Ambiguity detected (${clarificationPrompt.ruleId}); pausing for contextual clarification instead of guessing.`
    );
  }

  if (rankedCandidates.length === 0 || rankedCandidates[0].bestRawScore < 20) {
    const generalCat = SUPPORT_CATALOG_BY_ID['general-services'];
    const weakBest = rankedCandidates[0];
    const fallbackMatches = weakBest?.matches ?? [];
    const fallbackNeed: IdentifiedNeed = {
      id: 'need-1',
      segmentText: rawText.trim(),
      categoryId: generalCat.id,
      categoryName: generalCat.name,
      departmentName: generalCat.departmentName,
      departmentCode: generalCat.departmentCode,
      confidenceScore: weakBest
        ? calibrateConfidenceScore(weakBest.bestRawScore, fallbackMatches, true)
        : 24,
      confidenceLevel: 'low',
      matchedSignals: fallbackMatches,
      explanation: weakBest
        ? `Only weak signals (${fallbackMatches.map((m) => `"${m.term}"`).join(', ')}) were found for ${weakBest.category.name}. Rather than guessing, we recommend clarifying or routing to ${generalCat.departmentName}.`
        : 'No specific departmental keywords or patterns matched your description. General Student Services can review your request and route you personally.',
      additionalInfoNeeded: generalCat.helpfulContextHint,
      isPrimary: true,
    };

    const alternatives = buildAlternativeRecommendations(
      holisticScores,
      new Set(['general-services']),
      clarificationPrompt
    );

    const uncertaintyReason = weakBest
      ? `Only partial or weak signal (${fallbackMatches.map((m) => `"${m.term}"`).join(', ')}) matched ${weakBest.category.name}, which is below our specialist routing threshold.`
      : 'Your description uses broad language without department-specific terms (e.g., exam hall ticket, fee payment, course add/drop, hostel, or login).';

    return {
      status: clarificationPrompt ? 'needs-clarification' : 'low-confidence',
      overallConfidenceScore: fallbackNeed.confidenceScore,
      overallConfidenceLevel: 'low',
      uncertaintyReason,
      alternativeRecommendations: alternatives,
      needs: [fallbackNeed],
      clarificationPrompt,
      safetyNotice: clarificationPrompt
        ? null
        : {
            type: 'low-confidence-fallback',
            title: 'Low Classification Confidence — Avoiding Guesswork',
            message:
              'Your description does not strongly match a single specialized department. Review the possible alternative categories below, add details, or route safely to our Student Services Human Triage Desk.',
            recommendedAction:
              'Choose an alternative category below, click Request Clarification, or route to Human Support fallback.',
          },
      clausesAnalyzed: clauses,
      multiTeamCoordinationNote: null,
      engineNotes: [
        ...engineNotes,
        'Top candidate score below confidence threshold (<20); holding back specialist routing.',
      ],
    };
  }

  const significantNeeds = rankedCandidates.filter(
    (candidate, index) => index === 0 || candidate.bestRawScore >= 24
  );

  const isAmbiguous = Boolean(clarificationPrompt);
  const identifiedNeeds: IdentifiedNeed[] = significantNeeds.map((candidate, index) => {
    const score = calibrateConfidenceScore(
      candidate.combinedScore,
      candidate.matches,
      isAmbiguous
    );
    const level = toConfidenceLevel(score);
    const segmentText = Array.from(candidate.segments).join(' — ');

    return {
      id: `need-${index + 1}`,
      segmentText,
      categoryId: candidate.category.id,
      categoryName: candidate.category.name,
      departmentName: candidate.category.departmentName,
      departmentCode: candidate.category.departmentCode,
      confidenceScore: score,
      confidenceLevel: level,
      matchedSignals: candidate.matches,
      explanation: buildExplanation(
        candidate.category,
        candidate.matches,
        isAmbiguous,
        clarificationResponse?.selectedOptionLabel
      ),
      additionalInfoNeeded: candidate.category.helpfulContextHint,
      isPrimary: index === 0,
    };
  });

  const minConfidence = Math.min(...identifiedNeeds.map((n) => n.confidenceScore));
  const avgConfidence = Math.round(
    identifiedNeeds.reduce((sum, n) => sum + n.confidenceScore, 0) / identifiedNeeds.length
  );
  const overallScore = identifiedNeeds.length > 1 ? minConfidence : avgConfidence;
  const overallLevel = toConfidenceLevel(overallScore);

  const status: TriageSnapshot['status'] = clarificationPrompt
    ? 'needs-clarification'
    : identifiedNeeds.length > 1
      ? 'multi-need'
      : overallLevel === 'low'
        ? 'low-confidence'
        : 'clear';

  const primaryIds = new Set(identifiedNeeds.map((n) => n.categoryId));
  const alternativeRecommendations =
    overallLevel !== 'high' || isAmbiguous
      ? buildAlternativeRecommendations(holisticScores, primaryIds, clarificationPrompt)
      : [];

  const uncertaintyReason = isAmbiguous
    ? clarificationPrompt?.rationale
    : overallLevel !== 'high'
      ? 'Matched keywords indicate a likely area, but adding a specific detail (like course code, fee receipt, or error text) would increase routing certainty.'
      : undefined;

  const multiTeamCoordinationNote =
    identifiedNeeds.length > 1
      ? `We detected ${identifiedNeeds.length} distinct support needs in your message. Because different specialist offices handle ${identifiedNeeds
          .map((n) => n.categoryName)
          .join(' and ')}, both destinations are preserved so your secondary issue is not lost.`
      : null;

  if (identifiedNeeds.length > 1) {
    engineNotes.push(
      `Multi-need routing activated: ${identifiedNeeds.map((n) => n.departmentCode).join(' + ')}.`
    );
  }

  return {
    status,
    overallConfidenceScore: overallScore,
    overallConfidenceLevel: overallLevel,
    uncertaintyReason,
    alternativeRecommendations,
    needs: identifiedNeeds,
    clarificationPrompt,
    safetyNotice: null,
    clausesAnalyzed: clauses,
    multiTeamCoordinationNote,
    engineNotes,
  };
}

export function analyzeStudentProblem(
  rawText: string,
  language: SupportedLanguage = 'English'
): TriageAnalysisResult {
  const now = new Date().toISOString();
  const normalizedText = normalizeStudentText(rawText, language);
  const current = evaluateSnapshot(rawText, normalizedText, language);

  return {
    engineName: 'Deterministic Rule & Context Triage Engine v2.0',
    engineMode: 'deterministic-local',
    submittedAt: now,
    analyzedAt: new Date().toISOString(),
    originalText: rawText.trim(),
    normalizedText,
    language,
    current,
  };
}

export function reanalyzeWithClarification(
  previousResult: TriageAnalysisResult,
  clarificationResponse: ClarificationResponse
): TriageAnalysisResult {
  const selectedRuleOption = previousResult.current.clarificationPrompt?.options.find(
    (opt) => opt.id === clarificationResponse.selectedOptionId
  );

  const extraKeywordText = selectedRuleOption?.additionalKeywords.join(' ') ?? '';
  const combinedRawText = [
    previousResult.originalText,
    clarificationResponse.additionalDetails.trim(),
  ]
    .filter(Boolean)
    .join(' ');

  const enrichedNormalized = normalizeStudentText(
    [previousResult.normalizedText, extraKeywordText, clarificationResponse.additionalDetails]
      .filter(Boolean)
      .join(' '),
    previousResult.language
  );

  const updatedResponse: ClarificationResponse = {
    ...clarificationResponse,
    appliedCategoryId: selectedRuleOption?.targetCategoryId,
  };

  const updatedSnapshot = evaluateSnapshot(
    combinedRawText,
    enrichedNormalized,
    previousResult.language,
    updatedResponse
  );

  return {
    ...previousResult,
    analyzedAt: new Date().toISOString(),
    originalText: combinedRawText,
    normalizedText: enrichedNormalized,
    beforeClarification: previousResult.beforeClarification ?? previousResult.current,
    clarificationResponse: updatedResponse,
    current: updatedSnapshot,
  };
}

export function applyManualCategoryCorrection(
  result: TriageAnalysisResult,
  needId: string,
  newCategoryId: SupportCategoryId
): TriageAnalysisResult {
  const newCategory = SUPPORT_CATALOG_BY_ID[newCategoryId];
  const updatedNeeds = result.current.needs.map((need) => {
    if (need.id !== needId) return need;
    const originalCategoryId = need.originalCategoryId ?? need.categoryId;
    const isActuallyChanged = newCategoryId !== originalCategoryId;
    return {
      ...need,
      categoryId: newCategory.id,
      categoryName: newCategory.name,
      departmentName: newCategory.departmentName,
      departmentCode: newCategory.departmentCode,
      wasCorrected: isActuallyChanged,
      originalCategoryId,
      additionalInfoNeeded: newCategory.helpfulContextHint,
      explanation: isActuallyChanged
        ? `Updated by you from ${SUPPORT_CATALOG_BY_ID[originalCategoryId].name} to ${newCategory.name} (${newCategory.departmentName}).`
        : need.explanation,
    };
  });

  return {
    ...result,
    current: {
      ...result.current,
      needs: updatedNeeds,
      status: updatedNeeds.length > 1 ? 'multi-need' : 'clear',
      safetyNotice:
        newCategoryId === 'general-services' ? result.current.safetyNotice : null,
      engineNotes: [
        ...result.current.engineNotes,
        `Student corrected ${needId} to ${newCategory.name} (${newCategory.departmentCode}).`,
      ],
    },
  };
}
