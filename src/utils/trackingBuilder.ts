import type {
  RoutedRequestRecord,
  TrackingStageEntry,
  TrackingStageId,
} from '../types/triage';

export const TRACKING_STAGE_DEFINITIONS: Array<{
  id: TrackingStageId;
  order: number;
  title: string;
  defaultDescription: string;
}> = [
  {
    id: 'request-submitted',
    order: 1,
    title: 'Request submitted',
    defaultDescription: 'Student problem description received by Student Support Navigator.',
  },
  {
    id: 'problem-analysed',
    order: 2,
    title: 'Problem analysed',
    defaultDescription: 'Text normalized, segmented into clauses, and scored across support rules.',
  },
  {
    id: 'category-identified',
    order: 3,
    title: 'Support category identified',
    defaultDescription: 'Matching support category and confidence level determined.',
  },
  {
    id: 'recommendation-confirmed',
    order: 4,
    title: 'Department recommendation confirmed',
    defaultDescription: 'Student reviewed explanation and confirmed the destination team.',
  },
  {
    id: 'request-routed',
    order: 5,
    title: 'Request successfully routed',
    defaultDescription: 'Routing package prepared for the recommended support department(s).',
  },
  {
    id: 'destination-acknowledged',
    order: 6,
    title: 'Destination acknowledgement',
    defaultDescription:
      'Recorded only when destination confirmation is received (or explicitly simulated in Demo Mode).',
  },
];

export function buildInitialTrackingTimeline(params: {
  submittedAt: string;
  analyzedAt: string;
  confirmedAt: string;
}): TrackingStageEntry[] {
  return [
    {
      id: 'request-submitted',
      order: 1,
      title: 'Request submitted',
      description: 'Student problem description received by Student Support Navigator.',
      status: 'completed',
      timestamp: params.submittedAt,
    },
    {
      id: 'problem-analysed',
      order: 2,
      title: 'Problem analysed',
      description: 'Text normalized, segmented into clauses, and evaluated by the triage engine.',
      status: 'completed',
      timestamp: params.analyzedAt,
    },
    {
      id: 'category-identified',
      order: 3,
      title: 'Support category identified',
      description: 'Support category, confidence score, and rationale generated.',
      status: 'completed',
      timestamp: params.analyzedAt,
    },
    {
      id: 'recommendation-confirmed',
      order: 4,
      title: 'Department recommendation confirmed',
      description: 'Student reviewed and confirmed the recommended department.',
      status: 'completed',
      timestamp: params.confirmedAt,
    },
    {
      id: 'request-routed',
      order: 5,
      title: 'Request successfully routed',
      description: 'Request prepared and routed locally with unique demonstration ID.',
      status: 'current',
      timestamp: params.confirmedAt,
    },
    {
      id: 'destination-acknowledged',
      order: 6,
      title: 'Destination acknowledgement',
      description:
        'Awaiting destination acknowledgement (not recorded automatically for unverified requests).',
      status: 'upcoming',
      timestamp: undefined,
    },
  ];
}

export function buildStageTimelineAtStep(
  targetStageOrder: number,
  baseTimestamps: {
    submittedAt: string;
    now: string;
  },
  isSimulated: boolean,
  existingTimeline?: TrackingStageEntry[]
): TrackingStageEntry[] {
  return TRACKING_STAGE_DEFINITIONS.map((def) => {
    const prev = existingTimeline?.find((e) => e.id === def.id);
    if (def.order < targetStageOrder) {
      return {
        id: def.id,
        order: def.order,
        title: def.title,
        description: prev?.description ?? def.defaultDescription,
        status: 'completed',
        timestamp: prev?.timestamp ?? baseTimestamps.submittedAt,
        isSimulated: prev?.isSimulated ?? (isSimulated && def.order > 1),
      };
    }
    if (def.order === targetStageOrder) {
      return {
        id: def.id,
        order: def.order,
        title: def.title,
        description:
          def.id === 'destination-acknowledged' && isSimulated
            ? 'Simulated destination acknowledgement recorded in Demo Mode (not a live university system).'
            : prev?.description ?? def.defaultDescription,
        status: def.order === 6 ? 'completed' : 'current',
        timestamp: baseTimestamps.now,
        isSimulated,
      };
    }
    return {
      id: def.id,
      order: def.order,
      title: def.title,
      description: def.defaultDescription,
      status: 'upcoming',
      timestamp: undefined,
      isSimulated: false,
    };
  });
}

export function getStatusLabelForStage(stageId: TrackingStageId, acknowledged: boolean): string {
  if (acknowledged || stageId === 'destination-acknowledged') {
    return 'Destination Acknowledged (Simulated)';
  }
  switch (stageId) {
    case 'request-submitted':
      return 'Request Submitted';
    case 'problem-analysed':
      return 'Problem Analysed';
    case 'category-identified':
      return 'Support Category Identified';
    case 'recommendation-confirmed':
      return 'Recommendation Confirmed';
    case 'request-routed':
    default:
      return 'Routed · Awaiting Acknowledgement';
  }
}

export function advanceRecordStageInDemo(record: RoutedRequestRecord): {
  updated: RoutedRequestRecord;
  advancedToStage: TrackingStageEntry;
} | null {
  const currentEntry =
    record.timeline.find((s) => s.status === 'current') ??
    record.timeline[record.timeline.length - 1];

  // If currently at stage 5 (request-routed) or earlier, move to next stage
  const currentOrder = record.destinationAcknowledged ? 6 : currentEntry.order;
  if (currentOrder >= 6) {
    return null;
  }

  const nextOrder = currentOrder + 1;
  const now = new Date().toISOString();
  const nextTimeline = buildStageTimelineAtStep(
    nextOrder,
    { submittedAt: record.createdAt, now },
    true,
    record.timeline
  );
  const nextStage = nextTimeline.find((s) => s.order === nextOrder)!;
  const acknowledged = nextOrder === 6;

  return {
    updated: {
      ...record,
      lastUpdatedAt: now,
      currentStageId: nextStage.id,
      destinationAcknowledged: acknowledged,
      isDemoSimulated: true,
      currentStatusLabel: getStatusLabelForStage(nextStage.id, acknowledged),
      timeline: nextTimeline,
    },
    advancedToStage: nextStage,
  };
}

export function resetRecordToRouted(record: RoutedRequestRecord): RoutedRequestRecord {
  const now = new Date().toISOString();
  const resetTimeline = buildStageTimelineAtStep(
    5,
    { submittedAt: record.createdAt, now },
    false,
    record.timeline.map((t) =>
      t.order === 6
        ? { ...t, status: 'upcoming', timestamp: undefined, isSimulated: false }
        : { ...t, isSimulated: false }
    )
  );
  return {
    ...record,
    lastUpdatedAt: now,
    currentStageId: 'request-routed',
    destinationAcknowledged: false,
    isDemoSimulated: false,
    currentStatusLabel: getStatusLabelForStage('request-routed', false),
    timeline: resetTimeline,
  };
}

export function createSampleDemoTrackingRecord(requestId: string): RoutedRequestRecord {
  const now = new Date().toISOString();
  const timeline = buildStageTimelineAtStep(
    1,
    { submittedAt: now, now },
    true
  );

  return {
    requestId,
    createdAt: now,
    lastUpdatedAt: now,
    originalText:
      'Sample Demo Request: My merit scholarship disbursement is delayed and my student portal shows a fee hold.',
    language: 'English',
    currentStatusLabel: getStatusLabelForStage('request-submitted', false),
    currentStageId: 'request-submitted',
    destinationAcknowledged: false,
    isDemoSimulated: true,
    timeline,
    needs: [
      {
        needId: 'demo-need-1',
        segmentText: 'My merit scholarship disbursement is delayed',
        finalCategoryId: 'financial-aid',
        finalCategoryName: 'Financial Aid and Scholarships',
        departmentName: 'Financial Aid & Scholarship Services',
        departmentCode: 'FIN-AID',
        confidenceLevel: 'high',
        confidenceScore: 90,
        explanation:
          'Matched "scholarship" and "disbursement" for Financial Aid & Scholarship Services.',
        wasCorrected: false,
      },
      {
        needId: 'demo-need-2',
        segmentText: 'my student portal shows a fee hold',
        finalCategoryId: 'fee-payment',
        finalCategoryName: 'Fee and Payment Support',
        departmentName: 'Student Accounts & Billing Office',
        departmentCode: 'FIN-BILL',
        confidenceLevel: 'high',
        confidenceScore: 82,
        explanation: 'Matched "fee hold" for Student Accounts & Billing Office.',
        wasCorrected: false,
      },
    ],
    multiTeamRouting: true,
    humanFallbackUsed: false,
    nextSteps: [
      'Have your scholarship reference number and student ID ready.',
      'Student Accounts & Billing will verify the fee hold status once scholarship credit posts.',
    ],
  };
}
