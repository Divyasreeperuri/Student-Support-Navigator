import { useEffect, useState } from 'react';
import { Bell, X } from 'lucide-react';
import { DemoScenariosModal } from './components/DemoScenariosModal';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { NotificationCentre } from './components/NotificationCentre';
import { StepProgress } from './components/StepProgress';
import { SUPPORT_CATALOG_BY_ID } from './data/supportCatalog';
import { localDeterministicTriageProvider } from './engine/triageProvider';
import { ClarificationPage } from './pages/ClarificationPage';
import { DashboardPage } from './pages/DashboardPage';
import { LandingPage } from './pages/LandingPage';
import { RecommendationPage } from './pages/RecommendationPage';
import { RoutingResultPage } from './pages/RoutingResultPage';
import { RoutingRulesPage } from './pages/RoutingRulesPage';
import { SubmissionPage } from './pages/SubmissionPage';
import { TrackingPage } from './pages/TrackingPage';
import type {
  AppNotification,
  AppPage,
  ClarificationResponse,
  DemoScenario,
  NotificationEventType,
  RoutedRequestRecord,
  SupportCategoryId,
  SupportedLanguage,
  TriageAnalysisResult,
} from './types/triage';
import { generateRequestId } from './utils/idGenerator';
import {
  clearRoutedHistory,
  loadNotifications,
  loadRoutedHistory,
  loadSessionState,
  saveNotifications,
  saveRoutedHistory,
  saveSessionState,
  upsertRoutedRecord,
} from './utils/storage';
import {
  advanceRecordStageInDemo,
  buildInitialTrackingTimeline,
  createSampleDemoTrackingRecord,
  getStatusLabelForStage,
  resetRecordToRouted,
} from './utils/trackingBuilder';

function buildFallbackClarificationPrompt(result: TriageAnalysisResult) {
  const topNeeds = result.current.needs;
  const candidateIds = new Set<SupportCategoryId>(topNeeds.map((n) => n.categoryId));
  const popularIds: SupportCategoryId[] = [
    'academic-support',
    'examination-support',
    'fee-payment',
    'financial-aid',
    'technical-it',
    'accommodation-support',
  ];
  for (const id of popularIds) {
    if (candidateIds.size >= 3) break;
    candidateIds.add(id);
  }

  const options = Array.from(candidateIds)
    .slice(0, 3)
    .map((id) => {
      const cat = SUPPORT_CATALOG_BY_ID[id];
      return {
        id: `manual-${cat.id}`,
        label: cat.name,
        description: cat.description,
        targetCategoryId: cat.id,
        additionalKeywords: cat.strongPhrases.slice(0, 2),
      };
    });

  options.push({
    id: 'manual-general',
    label: 'Other / Speak with Student Services Triage Desk',
    description: SUPPORT_CATALOG_BY_ID['general-services'].description,
    targetCategoryId: 'general-services',
    additionalKeywords: [],
  });

  return {
    ruleId: 'student-requested-clarification',
    question: 'Which area best matches what you need help with?',
    rationale:
      'You requested additional clarification. Selecting the closest area or adding more context below will update your recommended support destination.',
    options,
    triggeredByTerms: ['student-requested'],
  };
}

export function App() {
  const initialSession = loadSessionState();
  const [history, setHistory] = useState<RoutedRequestRecord[]>(() =>
    loadRoutedHistory()
  );
  const [notifications, setNotifications] = useState<AppNotification[]>(() =>
    loadNotifications()
  );

  const [currentPage, setCurrentPage] = useState<AppPage>(() => {
    if (!initialSession) return 'landing';
    if (
      (initialSession.currentPage === 'clarify' ||
        initialSession.currentPage === 'recommend') &&
      !initialSession.analysisResult
    ) {
      return 'submit';
    }
    if (initialSession.currentPage === 'result' && !initialSession.activeRequestId) {
      return 'submit';
    }
    return initialSession.currentPage;
  });

  const [problemText, setProblemText] = useState<string>(
    initialSession?.problemText ?? ''
  );
  const [language, setLanguage] = useState<SupportedLanguage>(
    initialSession?.language ?? 'English'
  );
  const [analysisResult, setAnalysisResult] = useState<TriageAnalysisResult | null>(
    initialSession?.analysisResult ?? null
  );
  const [activeRequestId, setActiveRequestId] = useState<string | null>(
    initialSession?.activeRequestId ?? null
  );
  const [demoModeEnabled, setDemoModeEnabled] = useState<boolean>(
    initialSession?.demoModeEnabled ?? false
  );

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [demosOpen, setDemosOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [toastNotification, setToastNotification] = useState<AppNotification | null>(null);

  const latestRoutedRecord =
    history.find((r) => r.requestId === activeRequestId) ?? history[0] ?? null;

  useEffect(() => {
    saveSessionState({
      currentPage,
      problemText,
      language,
      analysisResult,
      activeRequestId,
      demoModeEnabled,
    });
  }, [currentPage, problemText, language, analysisResult, activeRequestId, demoModeEnabled]);

  useEffect(() => {
    saveNotifications(notifications);
  }, [notifications]);

  useEffect(() => {
    if (!toastNotification) return;
    const timer = window.setTimeout(() => setToastNotification(null), 4500);
    return () => window.clearTimeout(timer);
  }, [toastNotification]);

  const pushNotification = (
    type: NotificationEventType,
    title: string,
    message: string,
    options?: { relatedRequestId?: string; isSimulated?: boolean; showToast?: boolean }
  ) => {
    const entry: AppNotification = {
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type,
      title,
      message,
      createdAt: new Date().toISOString(),
      read: false,
      relatedRequestId: options?.relatedRequestId,
      isSimulated: options?.isSimulated,
    };
    setNotifications((prev) => [entry, ...prev].slice(0, 40));
    if (options?.showToast !== false) {
      setToastNotification(entry);
    }
  };

  const runAnalysis = (textToAnalyze: string, lang: SupportedLanguage) => {
    setIsAnalyzing(true);
    pushNotification(
      'request-submitted',
      'Request submitted',
      `Your ${lang} problem description was submitted to the triage engine.`,
      { showToast: false }
    );

    window.setTimeout(() => {
      const result = localDeterministicTriageProvider.analyze(textToAnalyze, lang);
      setAnalysisResult(result);
      setIsAnalyzing(false);

      pushNotification(
        'analysis-completed',
        'Analysis completed',
        `Evaluated ${result.current.clausesAnalyzed.length} clause(s) with ${result.current.overallConfidenceScore}% confidence.`,
        { showToast: false }
      );

      if (result.current.status === 'needs-clarification' && result.current.clarificationPrompt) {
        pushNotification(
          'clarification-required',
          'Clarification required',
          result.current.clarificationPrompt.question
        );
        setCurrentPage('clarify');
      } else {
        const deptNames = result.current.needs.map((n) => n.departmentName).join(' + ');
        pushNotification(
          'recommendation-ready',
          'Department recommendation ready',
          `Recommended destination: ${deptNames}.`
        );
        setCurrentPage('recommend');
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 280);
  };

  const handleLoadScenario = (scenario: DemoScenario, autoAnalyze: boolean) => {
    setProblemText(scenario.promptText);
    setLanguage(scenario.language);
    setAnalysisResult(null);
    setCurrentPage('submit');
    if (autoAnalyze) {
      runAnalysis(scenario.promptText, scenario.language);
    }
  };

  const handleClarificationSubmit = (response: ClarificationResponse) => {
    if (!analysisResult) return;
    const updated = localDeterministicTriageProvider.reanalyzeWithClarification(
      analysisResult,
      response
    );
    setProblemText(updated.originalText);
    setAnalysisResult(updated);
    const deptNames = updated.current.needs.map((n) => n.departmentName).join(' + ');
    pushNotification(
      'recommendation-ready',
      'Department recommendation ready',
      `Updated after clarification (${response.selectedOptionLabel}) -> ${deptNames}.`
    );
    setCurrentPage('recommend');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCorrectCategory = (needId: string, newCategoryId: SupportCategoryId) => {
    if (!analysisResult) return;
    const updated = localDeterministicTriageProvider.overrideCategory(
      analysisResult,
      needId,
      newCategoryId
    );
    setAnalysisResult(updated);
  };

  const handleRequestClarification = () => {
    if (!analysisResult) return;
    if (!analysisResult.current.clarificationPrompt) {
      setAnalysisResult({
        ...analysisResult,
        current: {
          ...analysisResult.current,
          clarificationPrompt: buildFallbackClarificationPrompt(analysisResult),
        },
      });
    }
    setCurrentPage('clarify');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const finalizeRouting = (useHumanFallback: boolean) => {
    if (!analysisResult) return;

    const confirmedAt = new Date().toISOString();
    const generalCat = SUPPORT_CATALOG_BY_ID['general-services'];
    const finalNeeds = useHumanFallback
      ? [
          {
            needId: 'need-human-fallback',
            segmentText: analysisResult.originalText,
            finalCategoryId: generalCat.id,
            finalCategoryName: generalCat.name,
            departmentName: generalCat.departmentName,
            departmentCode: generalCat.departmentCode,
            confidenceLevel: analysisResult.current.overallConfidenceLevel,
            confidenceScore: analysisResult.current.overallConfidenceScore,
            explanation:
              'Routed to Student Services Triage Desk (Human Support) to avoid guessing on an uncertain request.',
            wasCorrected: false,
          },
        ]
      : analysisResult.current.needs.map((need) => ({
          needId: need.id,
          segmentText: need.segmentText,
          finalCategoryId: need.categoryId,
          finalCategoryName: need.categoryName,
          departmentName: need.departmentName,
          departmentCode: need.departmentCode,
          confidenceLevel: need.confidenceLevel,
          confidenceScore: need.confidenceScore,
          explanation: need.explanation,
          wasCorrected: Boolean(need.wasCorrected),
          originalCategoryName: need.originalCategoryId
            ? SUPPORT_CATALOG_BY_ID[need.originalCategoryId].name
            : undefined,
        }));

    const uniqueCategoryIds = Array.from(
      new Set(finalNeeds.map((n) => n.finalCategoryId))
    );
    const dedupedNextSteps = Array.from(
      new Set(uniqueCategoryIds.flatMap((catId) => SUPPORT_CATALOG_BY_ID[catId].nextSteps))
    );

    const uniqueDepartments = Array.from(
      new Set(finalNeeds.map((n) => n.departmentName))
    );

    const requestId = generateRequestId(history.map((h) => h.requestId));
    const timeline = buildInitialTrackingTimeline({
      submittedAt: analysisResult.submittedAt,
      analyzedAt: analysisResult.analyzedAt,
      confirmedAt,
    });

    const record: RoutedRequestRecord = {
      requestId,
      createdAt: analysisResult.submittedAt,
      lastUpdatedAt: confirmedAt,
      originalText: analysisResult.originalText,
      language: analysisResult.language,
      currentStatusLabel: getStatusLabelForStage('request-routed', false),
      currentStageId: 'request-routed',
      destinationAcknowledged: false,
      isDemoSimulated: false,
      timeline,
      needs: finalNeeds,
      clarificationSummary:
        analysisResult.clarificationResponse &&
        (analysisResult.beforeClarification?.clarificationPrompt ??
          analysisResult.current.clarificationPrompt)
          ? {
              question:
                analysisResult.beforeClarification?.clarificationPrompt?.question ??
                analysisResult.current.clarificationPrompt?.question ??
                'Clarification question',
              selectedAnswer: analysisResult.clarificationResponse.selectedOptionLabel,
              additionalDetails:
                analysisResult.clarificationResponse.additionalDetails || undefined,
            }
          : undefined,
      multiTeamRouting: uniqueDepartments.length > 1,
      humanFallbackUsed:
        useHumanFallback ||
        finalNeeds.every((n) => n.finalCategoryId === 'general-services'),
      nextSteps: dedupedNextSteps,
    };

    const updatedHistory = upsertRoutedRecord(record);
    setHistory(updatedHistory);
    setActiveRequestId(record.requestId);
    setCurrentPage('result');

    pushNotification(
      'request-routed',
      'Request routed',
      `Request ${record.requestId} routed to ${uniqueDepartments.join(' + ')}.`,
      { relatedRequestId: record.requestId }
    );
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCreateSampleTrackingRequest = () => {
    const newId = generateRequestId(history.map((h) => h.requestId));
    const sample = createSampleDemoTrackingRecord(newId);
    const updatedHistory = upsertRoutedRecord(sample);
    setHistory(updatedHistory);
    setActiveRequestId(sample.requestId);
    setDemoModeEnabled(true);
    pushNotification(
      'request-submitted',
      'Sample tracking request created',
      `Created demo request ${sample.requestId} at Stage 1 (Request submitted).`,
      { relatedRequestId: sample.requestId, isSimulated: true }
    );
  };

  const handleAdvanceDemoStage = (requestId: string) => {
    const target = history.find((r) => r.requestId === requestId);
    if (!target) return;
    const result = advanceRecordStageInDemo(target);
    if (!result) return;

    const updatedHistory = history.map((r) =>
      r.requestId === requestId ? result.updated : r
    );
    saveRoutedHistory(updatedHistory);
    setHistory(updatedHistory);

    const stageId = result.advancedToStage.id;
    const notifType: NotificationEventType =
      stageId === 'destination-acknowledged'
        ? 'destination-acknowledged'
        : stageId === 'request-routed'
          ? 'request-routed'
          : stageId === 'category-identified'
            ? 'recommendation-ready'
            : stageId === 'problem-analysed'
              ? 'analysis-completed'
              : 'request-submitted';

    pushNotification(
      notifType,
      stageId === 'destination-acknowledged'
        ? 'Destination acknowledgement recorded'
        : `Demo stage updated: ${result.advancedToStage.title}`,
      `${requestId} advanced to "${result.advancedToStage.title}" in Demo Mode.`,
      { relatedRequestId: requestId, isSimulated: true }
    );
  };

  const handleResetSimulatedAcknowledgement = (requestId: string) => {
    const target = history.find((r) => r.requestId === requestId);
    if (!target) return;
    const reset = resetRecordToRouted(target);
    const updatedHistory = history.map((r) => (r.requestId === requestId ? reset : r));
    saveRoutedHistory(updatedHistory);
    setHistory(updatedHistory);
  };

  const handleStartNew = () => {
    setProblemText('');
    setAnalysisResult(null);
    setCurrentPage('submit');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  const showStepBar =
    currentPage === 'submit' ||
    currentPage === 'clarify' ||
    currentPage === 'recommend' ||
    currentPage === 'result';

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Header
        currentPage={currentPage}
        historyCount={history.length}
        unreadNotificationCount={unreadCount}
        onNavigate={(page) => {
          setCurrentPage(page);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenDemos={() => setDemosOpen(true)}
        onOpenNotifications={() => setNotificationsOpen(true)}
      />

      {/* In-app toast for live state & tracking updates */}
      {toastNotification && (
        <div className="fixed bottom-4 right-4 z-40 max-w-sm rounded-xl border border-emerald-200 bg-white p-3.5 shadow-lg">
          <div className="flex items-start gap-2.5">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
              <Bell className="h-3.5 w-3.5" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1 text-xs">
              <div className="font-bold text-slate-900">{toastNotification.title}</div>
              <p className="mt-0.5 text-slate-600">{toastNotification.message}</p>
            </div>
            <button
              type="button"
              onClick={() => setToastNotification(null)}
              className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {showStepBar && (
          <StepProgress
            currentPage={currentPage}
            clarificationUsed={Boolean(analysisResult?.clarificationResponse)}
          />
        )}

        {currentPage === 'landing' && (
          <LandingPage
            onGetSupport={() => setCurrentPage('submit')}
            onOpenDemos={() => setDemosOpen(true)}
            onOpenTracking={() => setCurrentPage('tracking')}
            onOpenRules={() => setCurrentPage('rules')}
          />
        )}

        {currentPage === 'submit' && (
          <SubmissionPage
            problemText={problemText}
            language={language}
            isAnalyzing={isAnalyzing}
            onChangeProblemText={setProblemText}
            onChangeLanguage={setLanguage}
            onSubmit={() => runAnalysis(problemText, language)}
            onLoadScenario={handleLoadScenario}
          />
        )}

        {currentPage === 'clarify' && analysisResult && (
          <ClarificationPage
            analysisResult={analysisResult}
            onSubmitClarification={handleClarificationSubmit}
            onSkipToHumanSupport={() => finalizeRouting(true)}
            onEditOriginal={() => setCurrentPage('submit')}
          />
        )}

        {currentPage === 'recommend' && analysisResult && (
          <RecommendationPage
            analysisResult={analysisResult}
            onConfirmRoute={() => finalizeRouting(false)}
            onCorrectCategory={handleCorrectCategory}
            onRequestClarification={handleRequestClarification}
            onEditProblem={() => setCurrentPage('submit')}
            onRouteHumanFallback={() => finalizeRouting(true)}
          />
        )}

        {currentPage === 'result' && latestRoutedRecord && (
          <RoutingResultPage
            record={latestRoutedRecord}
            onTrackRequest={(id) => {
              setActiveRequestId(id);
              setCurrentPage('tracking');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenDashboard={() => {
              setCurrentPage('dashboard');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onStartNew={handleStartNew}
            onBackHome={() => setCurrentPage('landing')}
          />
        )}

        {currentPage === 'tracking' && (
          <TrackingPage
            records={history}
            selectedRequestId={activeRequestId}
            demoModeEnabled={demoModeEnabled}
            onSelectRequestId={(id) => setActiveRequestId(id)}
            onToggleDemoMode={setDemoModeEnabled}
            onCreateSampleTrackingRequest={handleCreateSampleTrackingRequest}
            onAdvanceDemoStage={handleAdvanceDemoStage}
            onResetSimulatedAcknowledgement={handleResetSimulatedAcknowledgement}
            onBackToDashboard={() => setCurrentPage('dashboard')}
            onStartNewRequest={handleStartNew}
          />
        )}

        {currentPage === 'dashboard' && (
          <DashboardPage
            records={history}
            onViewTracking={(id) => {
              setActiveRequestId(id);
              setCurrentPage('tracking');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onStartNewRequest={handleStartNew}
            onSeedSampleRequest={() => {
              handleCreateSampleTrackingRequest();
              setCurrentPage('tracking');
            }}
            onClearHistory={() => {
              clearRoutedHistory();
              setHistory([]);
              setActiveRequestId(null);
            }}
          />
        )}

        {currentPage === 'rules' && (
          <RoutingRulesPage onStartTriage={() => setCurrentPage('submit')} />
        )}
      </main>

      <Footer />

      <DemoScenariosModal
        open={demosOpen}
        onClose={() => setDemosOpen(false)}
        onSelectScenario={handleLoadScenario}
      />

      <NotificationCentre
        open={notificationsOpen}
        notifications={notifications}
        onClose={() => setNotificationsOpen(false)}
        onMarkAsRead={(id) =>
          setNotifications((prev) =>
            prev.map((n) => (n.id === id ? { ...n, read: true } : n))
          )
        }
        onMarkAllRead={() =>
          setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
        }
        onClearAll={() => setNotifications([])}
        onOpenTrackingForRequest={(requestId) => {
          setActiveRequestId(requestId);
          setCurrentPage('tracking');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    </div>
  );
}

export default App;
