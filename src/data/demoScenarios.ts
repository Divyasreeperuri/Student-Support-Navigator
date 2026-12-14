import type { DemoScenario } from '../types/triage';

export const DEMO_SCENARIOS: DemoScenario[] = [
  {
    id: 'demo-scholarship',
    title: 'Scholarship Payment Not Received',
    badge: 'Clear Classification',
    expectedOutcome: 'Clear classification',
    outcomeSummary:
      'High-confidence route to Financial Aid & Scholarship Services with direct department links.',
    language: 'English',
    promptText:
      'My merit scholarship was approved for this semester, but the scholarship payment has still not been disbursed to my account.',
  },
  {
    id: 'demo-hall-ticket',
    title: 'Examination Hall Ticket Unavailable',
    badge: 'Clear Classification',
    expectedOutcome: 'Clear classification',
    outcomeSummary:
      'High-confidence route to Office of Examinations & Assessment.',
    language: 'English',
    promptText:
      'My end-semester exam starts on Monday and I still cannot download my hall ticket from the portal.',
  },
  {
    id: 'demo-ambiguous-registration',
    title: 'Ambiguous Registration Issue',
    badge: 'Contextual Clarification',
    expectedOutcome: 'Ambiguous classification',
    outcomeSummary:
      'Detects ambiguity ("registration") and asks a targeted follow-up before recommending a team.',
    language: 'English',
    promptText: 'I have a problem with my registration and need help before the deadline.',
  },
  {
    id: 'demo-it-login',
    title: 'Laptop / University Portal Login Issue',
    badge: 'Direct Department Link',
    expectedOutcome: 'Clear classification',
    outcomeSummary:
      'Routes to Campus IT Service Desk with direct portal, website, email, and appointment links.',
    language: 'English',
    promptText:
      'I reset my password on my laptop today, and now I cannot log in to the student portal or campus Wi-Fi because MFA keeps failing.',
  },
  {
    id: 'demo-accommodation',
    title: 'Accommodation Allocation Pending',
    badge: 'Clear Classification',
    expectedOutcome: 'Clear classification',
    outcomeSummary:
      'High-confidence route to Campus Housing & Residential Life.',
    language: 'English',
    promptText:
      'My hostel room allocation still shows pending even though I submitted my housing preferences and I arrive on campus next week.',
  },
  {
    id: 'demo-multi-need',
    title: 'Multiple Problems in One Message',
    badge: 'Multiple Needs Detected',
    expectedOutcome: 'Multiple identified needs',
    outcomeSummary:
      'Splits fee reconciliation (Student Accounts) and hall ticket access (Examinations) into separate recommendation cards.',
    language: 'English',
    promptText:
      'I paid my examination fee, but the payment is still pending and I cannot download my hall ticket.',
  },
  {
    id: 'demo-low-confidence',
    title: 'Vague / Low-Confidence Description',
    badge: 'Smart Alternatives & Fallback',
    expectedOutcome: 'Low-confidence classification',
    outcomeSummary:
      'Explains why classification is uncertain, offers alternative categories, and defaults safely to Human Triage.',
    language: 'English',
    promptText:
      'Nothing seems properly updated for my semester and I honestly do not know who handles this.',
  },
  {
    id: 'demo-telugu',
    title: 'Telugu Input Example (తెలుగు)',
    badge: 'Telugu Starter Support',
    expectedOutcome: 'Multilingual starter input',
    outcomeSummary:
      'Demonstrates starter Telugu script/term matching for exam hall ticket unavailable.',
    language: 'Telugu',
    promptText:
      'నా పరీక్ష హాల్ టికెట్ పోర్టల్ నుండి డౌన్‌లోడ్ కావడం లేదు.',
  },
  {
    id: 'demo-hindi',
    title: 'Hindi Input Example (हिन्दी)',
    badge: 'Hindi Starter Support',
    expectedOutcome: 'Multilingual starter input',
    outcomeSummary:
      'Demonstrates starter Hindi Devanagari matching for delayed scholarship disbursement.',
    language: 'Hindi',
    promptText:
      'मेरी छात्रवृत्ति अभी तक बैंक खाते में नहीं मिली है।',
  },
];
