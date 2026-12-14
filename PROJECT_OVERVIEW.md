# Project Overview

## Track Alignment

- **Event**: ServiceNow Virtual Co-Innovation Day
- **Track**: Track 01 – Student Triage & Routing
- **Challenge Statement**: *"Help students reach the right support quickly."*

## Focused Scope

This prototype stays strictly focused on **Student Triage & Routing**. It is intentionally *not*:
- A general university ERP or student information system
- A full institutional case-management or ticketing platform
- A wellbeing monitoring or clinical diagnostic tool
- A generic open-ended conversational chatbot
- A student analytics dashboard

Its sole responsibility is turning a student's unstructured problem description into an accurate, explained, student-confirmed routing decision.

## Implemented Capabilities

1. **Landing & Onboarding (`LandingPage`)**: Explains the three-step triage flow and responsible-use boundaries.
2. **Everyday-Language Submission (`SubmissionPage`)**: Collects problem text and preferred language (`English`, `Spanish`, `French`, `Hindi`, `Mandarin`) alongside quick-load demo scenarios.
3. **Deterministic Triage Engine (`src/engine/`)**: Normalizes text, segments compound clauses, evaluates 9 configurable support categories, calculates calibrated confidence, and enforces safety/fallback rules.
4. **Contextual Clarification (`ClarificationPage`)**: Interrupts ambiguous inputs with selectable choices and optional free-text details, then displays a Before vs. After clarification comparison.
5. **Multiple-Need Identification & Confirmation (`RecommendationPage`)**: Separates primary and secondary issues, recommends single or multi-team routing, supports inline category correction, and confirms intent before finalizing.
6. **Routing Result & Local Persistence (`RoutingResultPage`)**: Issues a unique `SSN-YYYY-XXXX` demonstration ID, presents department-specific next steps, and persists requests in `localStorage`.
7. **Routing Catalog Inspector (`RoutingRulesPage`)**: Exposes every category, keyword group, routing rule, and clarification trigger for transparent review.

## Prototype Limitations

- Uses a **local deterministic rule engine** (`Deterministic Rule & Context Triage Engine v1.0`) rather than a live LLM or ServiceNow Now Assist instance; an `ITriageProvider` interface is provided so a live model can be swapped in later without UI changes.
- Starter multilingual aliases handle common Spanish, French, Hindi, and Mandarin university terms, while full idiomatic non-English text relies on English rules or the Student Services Human Triage fallback.
- Routing confirmations and history are stored only in browser `localStorage` using fictional department workflows rather than live institutional APIs.
