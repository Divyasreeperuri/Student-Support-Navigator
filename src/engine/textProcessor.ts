import type { SafetyNotice, SupportedLanguage } from '../types/triage';

export interface LanguageSupportInfo {
  language: SupportedLanguage;
  nativeLabel: string;
  supportScope: 'Full local rules' | 'Starter vocabulary & script aliases';
  honestNote: string;
}

export const LANGUAGE_SUPPORT_CATALOG: LanguageSupportInfo[] = [
  {
    language: 'English',
    nativeLabel: 'English',
    supportScope: 'Full local rules',
    honestNote:
      'Full deterministic phrase, keyword, contextual pattern, and multi-need clause analysis.',
  },
  {
    language: 'Telugu',
    nativeLabel: 'Telugu (తెలుగు)',
    supportScope: 'Starter vocabulary & script aliases',
    honestNote:
      'Supports common Telugu script & Romanized university terms (fees, scholarship, exam, hall ticket, hostel, login, course registration). Complex idiomatic sentences fall back safely to clarification or human triage.',
  },
  {
    language: 'Hindi',
    nativeLabel: 'Hindi (हिन्दी)',
    supportScope: 'Starter vocabulary & script aliases',
    honestNote:
      'Supports common Devanagari & Hinglish university terms (शुल्क, छात्रवृत्ति, परीक्षा, प्रवेश पत्र, हॉस्टल, लॉगिन). Complex idiomatic sentences fall back safely to clarification or human triage.',
  },
];

/**
 * Starter multilingual term aliases for Telugu and Hindi (script + common transliterations)
 * mapped to canonical English triage concepts so the deterministic rule engine can
 * analyze everyday student phrasing honestly without claiming full NLU translation.
 */
const MULTILINGUAL_ALIASES: Array<[RegExp, string]> = [
  // Telugu script
  [/స్కాలర్[‌\u200c]?షిప్|ఉపకార\s*వేతనం/g, 'scholarship'],
  [/పరీక్షలు|పరీక్ష/g, 'exam'],
  [/హాల్\s*టికెట్|అడ్మిట్\s*కార్డ్/g, 'hall ticket'],
  [/ట్యూషన్\s*ఫీజు/g, 'tuition fee'],
  [/ఫీజు|రుసుము/g, 'fee'],
  [/చెల్లింపు|పేమెంట్/g, 'payment'],
  [/పెండింగ్|ఆగిపోయింది/g, 'pending'],
  [/హాస్టల్|వసతి|గది/g, 'hostel accommodation'],
  [/లాగిన్|సైన్\s*ఇన్/g, 'login'],
  [/పాస్[‌\u200c]?వర్డ్/g, 'password'],
  [/పోర్టల్/g, 'portal'],
  [/వైఫై|వై-ఫై/g, 'wifi'],
  [/కోర్సు/g, 'course'],
  [/రిజిస్ట్రేషన్|నమోదు/g, 'registration'],
  [/అడ్మిషన్|ప్రవేశం/g, 'admission'],
  [/ట్రాన్స్[‌\u200c]?క్రిప్ట్|మార్కుల\s*జాబితా/g, 'transcript'],
  [/గుర్తింపు\s*కార్డు|ఐడి\s*కార్డు/g, 'id card'],
  [/రాలేదు|అందలేదు/g, 'not received'],
  [/డౌన్‌లోడ్\s*కావడం\s*లేదు|డౌన్లోడ్\s*అవ్వట్లేదు/g, 'cannot download'],

  // Romanized Telugu common student phrases
  [/\bpariksha\b/gi, 'exam'],
  [/\bcheppandi\b/gi, 'help'],
  [/\braledu\b|\braaledu\b/gi, 'not received'],
  [/\bkattaanu\b|\bkattanu\b/gi, 'paid'],
  [/\bavasaram\b/gi, 'need'],
  [/\bsamasy[ae]\b/gi, 'problem'],
  [/\bvasati\b/gi, 'accommodation'],

  // Hindi Devanagari script
  [/छात्रवृत्ति|स्कॉलरशिप/g, 'scholarship'],
  [/वजीफा|स्टाइपेंड/g, 'stipend'],
  [/परीक्षा|इम्तिहान|एग्जाम/g, 'exam'],
  [/प्रवेश\s*पत्र|हॉल\s*टिकट|एडमिट\s*कार्ड/g, 'hall ticket'],
  [/ट्यूशन\s*फीस/g, 'tuition fee'],
  [/शुल्क|फीस/g, 'fee'],
  [/भुगतान|पेमेंट/g, 'payment'],
  [/पेंडिंग|लंबित/g, 'pending'],
  [/जमा\s*किया|भुगतान\s*किया/g, 'paid'],
  [/हॉस्टल|छात्रावास|आवास|कमरा/g, 'hostel accommodation'],
  [/लॉगिन|लॉग\s*इन/g, 'login'],
  [/पासवर्ड/g, 'password'],
  [/पोर्टल/g, 'portal'],
  [/वाई-फाई|वाइफाई/g, 'wifi'],
  [/कोर्स|पाठ्यक्रम/g, 'course'],
  [/पंजीकरण|रजिस्ट्रेशन/g, 'registration'],
  [/प्रवेश|एडमिशन/g, 'admission'],
  [/अंकतालिका|मार्कशीट|ट्रांसक्रिप्ट/g, 'transcript'],
  [/पहचान\s*पत्र|आईडी\s*कार्ड/g, 'id card'],
  [/नहीं\s*मिला|नहीं\s*मिली|नहीं\s*आया/g, 'not received'],
  [/डाउनलोड\s*नहीं\s*हो\s*रहा/g, 'cannot download'],

  // Romanized Hindi (Hinglish) common student terms
  [/\bchhatravritti\b/gi, 'scholarship'],
  [/\bshulk\b/gi, 'fee'],
  [/\bbhugtan\b/gi, 'payment'],
  [/\bpravesh\s*patra\b/gi, 'hall ticket'],
  [/\bpravesh\b/gi, 'admission'],
  [/\bpanjikaran\b/gi, 'registration'],
  [/\bchhatrawas\b/gi, 'hostel accommodation'],
  [/\bnahi\s+mila\b|\bnahi\s+aaya\b/gi, 'not received'],
];

const SENSITIVE_WELLBEING_TERMS = [
  'mental health',
  'depressed',
  'depression',
  'anxiety',
  'panic attack',
  'suicidal',
  'suicide',
  'self-harm',
  'self harm',
  'hurt myself',
  'counseling',
  'counselling',
  'therapy',
  'therapist',
  'crisis',
];

const PROTECTED_PHRASES_FOR_SPLIT: Array<[RegExp, string]> = [
  [/\badd\s+and\s+drop\b/gi, 'add_AND_drop'],
  [/\blost\s+and\s+found\b/gi, 'lost_AND_found'],
  [/\bfinancial\s+aid\s+and\s+scholarships?\b/gi, 'financial_aid_AND_scholarship'],
  [/\badmissions?\s+and\s+enrollment\b/gi, 'admission_AND_enrollment'],
  [/\buser\s+id\s+and\s+password\b/gi, 'user_id_AND_password'],
  [/\busername\s+and\s+password\b/gi, 'username_AND_password'],
  [/\bportal\s+and\s+(?:campus\s+)?email\b/gi, 'portal_AND_email'],
  [/\bportal\s+or\s+(?:campus\s+)?wi-?fi\b/gi, 'portal_OR_wifi'],
];

export function normalizeStudentText(rawText: string, _language: SupportedLanguage): string {
  let text = rawText.trim().replace(/\s+/g, ' ');

  for (const [pattern, replacement] of MULTILINGUAL_ALIASES) {
    text = text.replace(pattern, ` ${replacement} `);
  }

  return text.replace(/\s+/g, ' ').trim();
}

export function segmentIntoClauses(normalizedText: string): string[] {
  if (!normalizedText) return [];

  let safeText = normalizedText;
  for (const [pattern, token] of PROTECTED_PHRASES_FOR_SPLIT) {
    safeText = safeText.replace(pattern, token);
  }

  // Split on sentence boundaries (including Devanagari danda ।), semicolons, and clear connectors
  const rawSegments = safeText
    .split(
      /(?:[.!?।]+|;+|\s+,\s+|,?\s+\b(?:and also|and then|plus|however|moreover|furthermore|additionally|as well as|మరియు|కానీ|और|लेकिन)\b\s+|,\s*\b(?:and|but|also)\b\s+|\s+\band\b\s+(?=(?:i|my|the|we|it|they|cannot|can't|unable|still|also)\b)|\s+\bbut\b\s+(?=(?:i|my|the|it|payment|nothing|cannot)\b))/i
    )
    .map((segment) =>
      segment
        .replace(/add_AND_drop/g, 'add and drop')
        .replace(/lost_AND_found/g, 'lost and found')
        .replace(/financial_aid_AND_scholarship/g, 'financial aid and scholarship')
        .replace(/admission_AND_enrollment/g, 'admission and enrollment')
        .replace(/user_id_AND_password/g, 'user id and password')
        .replace(/username_AND_password/g, 'username and password')
        .replace(/portal_AND_email/g, 'portal and email')
        .replace(/portal_OR_wifi/g, 'portal or wifi')
        .replace(/^[,;\s]+|[,;\s]+$/g, '')
        .trim()
    )
    .filter((segment) => segment.length >= 3);

  return rawSegments.length > 0 ? rawSegments : [normalizedText];
}

export function detectSafetyOrInputIssue(
  rawText: string,
  normalizedText?: string
): SafetyNotice | null {
  const trimmed = rawText.trim();
  const checkText = (normalizedText ?? trimmed).toLowerCase();

  const matchedWellbeing = SENSITIVE_WELLBEING_TERMS.find((term) => {
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`\\b${escaped}\\b`, 'i').test(checkText);
  });

  if (matchedWellbeing) {
    return {
      type: 'sensitive-wellbeing',
      title: 'Human Student Support Recommended',
      message:
        'This triage prototype does not diagnose personal or wellbeing conditions or assess clinical urgency. A trained coordinator at Student Services can connect you privately with the appropriate campus advisor.',
      recommendedAction:
        'Review the suggested human support routing below, or contact your campus counseling/emergency line directly if you need immediate personal support.',
    };
  }

  // Recognize English, Telugu (\u0C00-\u0C7F), and Hindi Devanagari (\u0900-\u097F) words
  const meaningfulWords =
    trimmed.match(/[a-zA-Z\u0900-\u097F\u0C00-\u0C7F\u0C80-\u0CFF]{2,}/g) ?? [];
  const hasLongConsonantCluster = /\b[bcdfghjklmnpqrstvwxyz]{6,}\b/i.test(trimmed);

  if (meaningfulWords.length < 2 || hasLongConsonantCluster) {
    return {
      type: 'unsupported-input',
      title: 'More Context Needed to Understand Your Request',
      message:
        'The description does not contain enough recognizable student-support details to route reliably. Rather than guessing a department, we recommend clarifying your issue or routing to our Human Support Desk.',
      recommendedAction:
        'Edit your description with a short sentence explaining what happened, or route directly to General Student Services.',
    };
  }

  return null;
}

export function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function containsTerm(text: string, term: string): boolean {
  const normalized = text.toLowerCase();
  const target = term.toLowerCase();
  if (/[^\x00-\x7F]/.test(target)) {
    return normalized.includes(target);
  }
  const escaped = escapeRegex(target);
  return new RegExp(`\\b${escaped}\\b`, 'i').test(normalized);
}
