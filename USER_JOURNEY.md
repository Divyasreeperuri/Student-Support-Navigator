# User Journey

## Complete Student Triage Flow

```text
Landing Page ("Get Support")
   │
   ▼
1. Describe Problem (SubmissionPage)
   │  • Enter everyday description + preferred language
   │  • Or load a Demo Scenario
   │
   ▼
2. Intelligent Triage Engine (src/engine/triageEngine.ts)
   │  • Normalize & segment clauses
   │  • Score across 9 support categories
   │  • Check ambiguity, multi-need, & safety rules
   │
   ├──[Ambiguous]──────────────────────► 3a. Contextual Clarification (ClarificationPage)
   │                                           • Answer targeted multiple-choice prompt
   │                                           • Optionally add details
   │                                           • Reanalyze & compare Before vs. After
   │                                           │
   ▼                                           ▼
3b. Review & Confirm (RecommendationPage) ◄────┘
   │  • View single or separated multiple needs
   │  • Inspect plain-language explanation & confidence
   │  • Correct category inline / Request clarification / Edit text
   │  • Low-confidence inputs route via Human Triage Desk fallback
   │
   ▼
4. Routing Result (RoutingResultPage)
   • Receive unique Demonstration Request ID (SSN-YYYY-XXXX)
   • View confirmed destination team(s) & next steps
   • Saved locally in browser LocalStorage (Saved Requests drawer)
```

## Key Journey Safeguards

- **No forced department selection** on the submission screen.
- **No silent dismissal of secondary issues** when a message spans multiple clauses.
- **No blind guessing** on ambiguous terms (`"registration"`, `"portal"`, `"money"`, `"card"`).
- **No false certainty**: Low-confidence or sensitive inputs cannot be confirmed as high-confidence specialist matches and instead route to `Student Services Triage Desk (Human Support)`.
- **Refresh resilience**: Session state and routed history persist in `localStorage`.
