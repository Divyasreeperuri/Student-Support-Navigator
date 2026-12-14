import { describe, expect, it } from 'vitest';
import {
  advanceRecordStageInDemo,
  buildInitialTrackingTimeline,
  createSampleDemoTrackingRecord,
  getStatusLabelForStage,
  resetRecordToRouted,
} from './trackingBuilder';
import type { RoutedRequestRecord } from '../types/triage';

describe('Request Tracking Timeline Builder', () => {
  it('initializes normal routed requests at Stage 5 without destination acknowledgement', () => {
    const timeline = buildInitialTrackingTimeline({
      submittedAt: '2026-12-11T06:00:00.000Z',
      analyzedAt: '2026-12-11T06:00:05.000Z',
      confirmedAt: '2026-12-11T06:00:30.000Z',
    });

    expect(timeline).toHaveLength(6);
    expect(timeline[4].id).toBe('request-routed');
    expect(timeline[4].status).toBe('current');
    expect(timeline[5].id).toBe('destination-acknowledged');
    expect(timeline[5].status).toBe('upcoming');
    expect(timeline[5].timestamp).toBeUndefined();
  });

  it('advances a request cleanly through stages in Demo Mode and can reset acknowledgement', () => {
    const sample = createSampleDemoTrackingRecord('SSN-2026-1042');
    expect(sample.currentStageId).toBe('request-submitted');
    expect(sample.destinationAcknowledged).toBe(false);

    let current: RoutedRequestRecord = sample;
    for (let step = 0; step < 5; step++) {
      const res = advanceRecordStageInDemo(current);
      expect(res).not.toBeNull();
      current = res!.updated;
    }

    expect(current.currentStageId).toBe('destination-acknowledged');
    expect(current.destinationAcknowledged).toBe(true);
    expect(current.isDemoSimulated).toBe(true);
    expect(current.timeline[5].status).toBe('completed');
    expect(current.timeline[5].isSimulated).toBe(true);

    // Further advances return null once completed
    expect(advanceRecordStageInDemo(current)).toBeNull();

    // Resetting returns safely to Stage 5 Routed
    const reset = resetRecordToRouted(current);
    expect(reset.currentStageId).toBe('request-routed');
    expect(reset.destinationAcknowledged).toBe(false);
    expect(reset.currentStatusLabel).toBe(getStatusLabelForStage('request-routed', false));
    expect(reset.timeline[5].status).toBe('upcoming');
  });
});
