import type {
  ClarificationResponse,
  SupportCategoryId,
  SupportedLanguage,
  TriageAnalysisResult,
} from '../types/triage';
import {
  analyzeStudentProblem,
  applyManualCategoryCorrection,
  reanalyzeWithClarification,
} from './triageEngine';

/**
 * Clean abstraction separating the UI workflow from the underlying triage implementation.
 * The prototype uses a transparent local deterministic engine (`localDeterministicTriageProvider`),
 * while future deployments can swap in an enterprise LLM / ServiceNow Now Assist adapter
 * without changing page components.
 */
export interface ITriageProvider {
  readonly id: string;
  readonly label: string;
  readonly isExternalAI: boolean;
  analyze(problemText: string, language: SupportedLanguage): TriageAnalysisResult;
  reanalyzeWithClarification(
    previous: TriageAnalysisResult,
    response: ClarificationResponse
  ): TriageAnalysisResult;
  overrideCategory(
    result: TriageAnalysisResult,
    needId: string,
    newCategoryId: SupportCategoryId
  ): TriageAnalysisResult;
}

export const localDeterministicTriageProvider: ITriageProvider = {
  id: 'deterministic-local-v1',
  label: 'Local Deterministic Triage Engine (Rule & Context Matching)',
  isExternalAI: false,
  analyze: analyzeStudentProblem,
  reanalyzeWithClarification,
  overrideCategory: applyManualCategoryCorrection,
};
