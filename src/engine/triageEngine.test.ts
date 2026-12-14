import { describe, expect, it } from 'vitest';
import { DEMO_SCENARIOS } from '../data/demoScenarios';
import {
  analyzeStudentProblem,
  applyManualCategoryCorrection,
  reanalyzeWithClarification,
} from './triageEngine';

describe('Intelligent Triage Engine v2', () => {
  it('routes clear scholarship disbursement delay to Financial Aid', () => {
    const scenario = DEMO_SCENARIOS.find((s) => s.id === 'demo-scholarship')!;
    const result = analyzeStudentProblem(scenario.promptText, scenario.language);

    expect(result.current.status).toBe('clear');
    expect(result.current.needs).toHaveLength(1);
    expect(result.current.needs[0].categoryId).toBe('financial-aid');
    expect(result.current.needs[0].confidenceLevel).toBe('high');
  });

  it('routes examination hall ticket issue to Examination Support', () => {
    const scenario = DEMO_SCENARIOS.find((s) => s.id === 'demo-hall-ticket')!;
    const result = analyzeStudentProblem(scenario.promptText, scenario.language);

    expect(result.current.status).toBe('clear');
    expect(result.current.needs[0].categoryId).toBe('examination-support');
    expect(result.current.needs[0].confidenceLevel).toBe('high');
  });

  it('routes IT login / Wi-Fi / MFA problem to Technical and IT Support', () => {
    const scenario = DEMO_SCENARIOS.find((s) => s.id === 'demo-it-login')!;
    const result = analyzeStudentProblem(scenario.promptText, scenario.language);

    expect(result.current.status).toBe('clear');
    expect(result.current.needs[0].categoryId).toBe('technical-it');
    expect(result.current.needs[0].confidenceLevel).toBe('high');
  });

  it('routes hostel room allocation issue to Accommodation Support', () => {
    const scenario = DEMO_SCENARIOS.find((s) => s.id === 'demo-accommodation')!;
    const result = analyzeStudentProblem(scenario.promptText, scenario.language);

    expect(result.current.status).toBe('clear');
    expect(result.current.needs[0].categoryId).toBe('accommodation-support');
    expect(result.current.needs[0].confidenceLevel).toBe('high');
  });

  it('detects ambiguous registration and triggers contextual clarification instead of guessing', () => {
    const scenario = DEMO_SCENARIOS.find((s) => s.id === 'demo-ambiguous-registration')!;
    const initial = analyzeStudentProblem(scenario.promptText, scenario.language);

    expect(initial.current.status).toBe('needs-clarification');
    expect(initial.current.clarificationPrompt).not.toBeNull();
    expect(initial.current.clarificationPrompt?.question).toContain('registration');
    expect(initial.current.overallConfidenceLevel).not.toBe('high');
    expect(initial.current.alternativeRecommendations.length).toBeGreaterThan(0);

    const clarified = reanalyzeWithClarification(initial, {
      selectedOptionId: 'reg-course',
      selectedOptionLabel: 'Course registration',
      additionalDetails: 'Trying to add CS302 elective.',
    });

    expect(clarified.beforeClarification).toBeDefined();
    expect(clarified.current.status).toBe('clear');
    expect(clarified.current.needs[0].categoryId).toBe('academic-support');
    expect(clarified.current.overallConfidenceLevel).toBe('high');
  });

  it('detects multiple distinct needs in one compound student message without discarding either', () => {
    const scenario = DEMO_SCENARIOS.find((s) => s.id === 'demo-multi-need')!;
    const result = analyzeStudentProblem(scenario.promptText, scenario.language);

    expect(result.current.status).toBe('multi-need');
    expect(result.current.needs.length).toBeGreaterThanOrEqual(2);

    const categoryIds = result.current.needs.map((n) => n.categoryId);
    expect(categoryIds).toContain('fee-payment');
    expect(categoryIds).toContain('examination-support');
    expect(result.current.multiTeamCoordinationNote).toBeTruthy();
  });

  it('avoids guessing on vague low-confidence input and provides alternatives + human fallback', () => {
    const scenario = DEMO_SCENARIOS.find((s) => s.id === 'demo-low-confidence')!;
    const result = analyzeStudentProblem(scenario.promptText, scenario.language);

    expect(result.current.status).toBe('low-confidence');
    expect(result.current.overallConfidenceLevel).toBe('low');
    expect(result.current.needs[0].categoryId).toBe('general-services');
    expect(result.current.safetyNotice?.type).toBe('low-confidence-fallback');
    expect(result.current.uncertaintyReason).toBeTruthy();
    expect(result.current.alternativeRecommendations.length).toBeGreaterThan(0);
  });

  it('handles unsupported/gibberish input safely without crashing or guessing', () => {
    const result = analyzeStudentProblem('asdfghjkl 12345 ???', 'English');
    expect(result.current.status).toBe('low-confidence');
    expect(result.current.safetyNotice?.type).toBe('unsupported-input');
    expect(result.current.needs[0].categoryId).toBe('general-services');
  });

  it('never diagnoses mental-health conditions and routes safely to human support', () => {
    const result = analyzeStudentProblem(
      'I am having severe anxiety and feeling depressed about my semester.',
      'English'
    );
    expect(result.current.status).toBe('low-confidence');
    expect(result.current.safetyNotice?.type).toBe('sensitive-wellbeing');
    expect(result.current.needs[0].categoryId).toBe('general-services');
  });

  it('allows student category override and records correction status', () => {
    const initial = analyzeStudentProblem(
      'I need an official bonafide certificate for my visa.',
      'English'
    );
    const updated = applyManualCategoryCorrection(initial, 'need-1', 'admissions-enrollment');
    expect(updated.current.needs[0].categoryId).toBe('admissions-enrollment');
    expect(updated.current.needs[0].wasCorrected).toBe(true);
    expect(updated.current.needs[0].originalCategoryId).toBe('student-admin');
  });

  it('handles starter Telugu input for examination hall ticket issue', () => {
    const scenario = DEMO_SCENARIOS.find((s) => s.id === 'demo-telugu')!;
    const result = analyzeStudentProblem(scenario.promptText, 'Telugu');
    expect(result.current.needs[0].categoryId).toBe('examination-support');
    expect(result.current.overallConfidenceLevel).toBe('high');
  });

  it('handles starter Hindi input for delayed scholarship payment', () => {
    const scenario = DEMO_SCENARIOS.find((s) => s.id === 'demo-hindi')!;
    const result = analyzeStudentProblem(scenario.promptText, 'Hindi');
    expect(result.current.needs[0].categoryId).toBe('financial-aid');
    expect(result.current.overallConfidenceLevel).toBe('high');
  });

  it('Scenario A: routes student unable to register for a course to Academic Support', () => {
    const result = analyzeStudentProblem(
      'I cannot register for a course this semester because the portal says add/drop prerequisite is missing.',
      'English'
    );
    expect(result.current.status).toBe('clear');
    expect(result.current.needs[0].categoryId).toBe('academic-support');
    expect(result.current.needs[0].departmentCode).toBe('ACAD-ADV');
    expect(result.current.overallConfidenceLevel).toBe('high');
  });

  it('Scenario D: detects two unrelated issues in one message (hostel + lost student ID card)', () => {
    const result = analyzeStudentProblem(
      'My hostel room allocation is still pending, also I lost my student ID card and need a replacement.',
      'English'
    );
    expect(result.current.status).toBe('multi-need');
    expect(result.current.needs.length).toBe(2);
    const categories = result.current.needs.map((n) => n.categoryId);
    expect(categories).toContain('accommodation-support');
    expect(categories).toContain('student-admin');
    expect(result.current.multiTeamCoordinationNote).toBeTruthy();
  });
});
