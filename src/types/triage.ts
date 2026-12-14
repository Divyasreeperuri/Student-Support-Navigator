export type SupportCategoryId =
  | 'academic-support'
  | 'examination-support'
  | 'financial-aid'
  | 'fee-payment'
  | 'technical-it'
  | 'admissions-enrollment'
  | 'accommodation-support'
  | 'student-admin'
  | 'general-services';

export type ConfidenceLevel = 'high' | 'moderate' | 'low';

export type AppPage =
  | 'landing'
  | 'submit'
  | 'clarify'
  | 'recommend'
  | 'result'
  | 'tracking'
  | 'dashboard'
  | 'rules';

export type SupportedLanguage = 'English' | 'Telugu' | 'Hindi';

export interface DepartmentContactConfig {
  categoryId: SupportCategoryId;
  departmentName: string;
  departmentCode: string;
  shortDescription: string;
  isPlaceholderDemoConfig: boolean;
  officialWebsiteUrl?: string;
  supportPortalUrl?: string;
  contactEmail?: string;
  phoneNumber?: string;
  appointmentUrl?: string;
  visitButtonLabel: string;
}

export interface SupportCategoryDefinition {
  id: SupportCategoryId;
  name: string;
  departmentName: string;
  departmentCode: string;
  description: string;
  /** High-precision phrases that strongly indicate this category */
  strongPhrases: string[];
  /** Individual keywords or stems associated with this category */
  keywords: string[];
  /** Contextual patterns (regex strings) for nuanced phrasing */
  contextualPatterns: Array<{
    pattern: string;
    label: string;
    weight: number;
  }>;
  /** Keywords that reduce confidence or belong elsewhere if isolated */
  disambiguationHints: string[];
  /** Human-readable rules shown in the transparency inspector */
  routingRules: string[];
  /** Representative student requests */
  exampleRequests: string[];
  /** Clear next steps displayed on the routing result page */
  nextSteps: string[];
  /** What information helps this team resolve requests faster */
  helpfulContextHint: string;
}

export interface ClarificationOption {
  id: string;
  label: string;
  description: string;
  targetCategoryId?: SupportCategoryId;
  additionalKeywords: string[];
}

export interface ClarificationRule {
  id: string;
  triggerTerms: string[];
  /** Optional condition: trigger only if these specific disambiguators are absent */
  absentSpecificTerms: string[];
  question: string;
  rationale: string;
  options: ClarificationOption[];
}

export interface SignalMatch {
  type: 'phrase' | 'keyword' | 'pattern' | 'clarification';
  term: string;
  weight: number;
  segmentText: string;
}

export interface AlternativeRecommendation {
  categoryId: SupportCategoryId;
  categoryName: string;
  departmentName: string;
  departmentCode: string;
  confidenceScore: number;
  reason: string;
}

export interface IdentifiedNeed {
  id: string;
  segmentText: string;
  categoryId: SupportCategoryId;
  categoryName: string;
  departmentName: string;
  departmentCode: string;
  confidenceScore: number; // 0 to 100
  confidenceLevel: ConfidenceLevel;
  matchedSignals: SignalMatch[];
  explanation: string;
  additionalInfoNeeded?: string;
  isPrimary: boolean;
  wasCorrected?: boolean;
  originalCategoryId?: SupportCategoryId;
}

export interface SafetyNotice {
  type: 'sensitive-wellbeing' | 'unsupported-input' | 'low-confidence-fallback';
  title: string;
  message: string;
  recommendedAction: string;
}

export interface ClarificationPrompt {
  ruleId: string;
  question: string;
  rationale: string;
  options: ClarificationOption[];
  triggeredByTerms: string[];
}

export interface ClarificationResponse {
  selectedOptionId: string;
  selectedOptionLabel: string;
  additionalDetails: string;
  appliedCategoryId?: SupportCategoryId;
}

export interface TriageSnapshot {
  status: 'clear' | 'needs-clarification' | 'low-confidence' | 'multi-need';
  overallConfidenceScore: number;
  overallConfidenceLevel: ConfidenceLevel;
  uncertaintyReason?: string;
  alternativeRecommendations: AlternativeRecommendation[];
  needs: IdentifiedNeed[];
  clarificationPrompt: ClarificationPrompt | null;
  safetyNotice: SafetyNotice | null;
  clausesAnalyzed: string[];
  multiTeamCoordinationNote: string | null;
  engineNotes: string[];
}

export interface TriageAnalysisResult {
  engineName: string;
  engineMode: 'deterministic-local';
  analyzedAt: string;
  submittedAt: string;
  originalText: string;
  normalizedText: string;
  language: SupportedLanguage;
  current: TriageSnapshot;
  /** Preserved before clarification so the UI can show how clarification changed the recommendation */
  beforeClarification?: TriageSnapshot;
  clarificationResponse?: ClarificationResponse;
}

export type TrackingStageId =
  | 'request-submitted'
  | 'problem-analysed'
  | 'category-identified'
  | 'recommendation-confirmed'
  | 'request-routed'
  | 'destination-acknowledged';

export interface TrackingStageEntry {
  id: TrackingStageId;
  order: number;
  title: string;
  description: string;
  status: 'completed' | 'current' | 'upcoming';
  timestamp?: string;
  isSimulated?: boolean;
}

export interface RoutedRequestRecord {
  requestId: string;
  createdAt: string;
  lastUpdatedAt: string;
  originalText: string;
  language: SupportedLanguage;
  currentStatusLabel: string;
  currentStageId: TrackingStageId;
  destinationAcknowledged: boolean;
  isDemoSimulated?: boolean;
  timeline: TrackingStageEntry[];
  needs: Array<{
    needId: string;
    segmentText: string;
    finalCategoryId: SupportCategoryId;
    finalCategoryName: string;
    departmentName: string;
    departmentCode: string;
    confidenceLevel: ConfidenceLevel;
    confidenceScore: number;
    explanation: string;
    wasCorrected: boolean;
    originalCategoryName?: string;
  }>;
  clarificationSummary?: {
    question: string;
    selectedAnswer: string;
    additionalDetails?: string;
  };
  multiTeamRouting: boolean;
  humanFallbackUsed: boolean;
  nextSteps: string[];
}

export type NotificationEventType =
  | 'request-submitted'
  | 'analysis-completed'
  | 'clarification-required'
  | 'recommendation-ready'
  | 'request-routed'
  | 'destination-acknowledged';

export interface AppNotification {
  id: string;
  type: NotificationEventType;
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
  relatedRequestId?: string;
  isSimulated?: boolean;
}

export interface DemoScenario {
  id: string;
  title: string;
  badge: string;
  expectedOutcome:
    | 'Clear classification'
    | 'Ambiguous classification'
    | 'Multiple identified needs'
    | 'Low-confidence classification'
    | 'Multilingual starter input';
  outcomeSummary: string;
  language: SupportedLanguage;
  promptText: string;
}
