# Technical Architecture (Version 2)

## Module Responsibilities

### `src/types/triage.ts`
Defines TypeScript domain models for support categories, `DepartmentContactConfig`, `AlternativeRecommendation`, `TrackingStageEntry`, `RoutedRequestRecord`, `AppNotification`, and `TriageAnalysisResult`.

### `src/data/`
- `departmentDirectory.ts`: Centralized configuration mapping each `SupportCategoryId` to department website, support portal, email, phone, and appointment URLs (using clearly labelled fictional `example.org` / `.example` placeholders, or `undefined` to trigger `"Contact details not configured"`).
- `supportCatalog.ts`: Configurable 9-category classification registry with strong phrases, keywords, contextual regex patterns (including SOV word-order support), disambiguation hints, and next steps.
- `clarificationRules.ts`: Trigger terms, exclusion lists, follow-up questions, and selectable options.
- `demoScenarios.ts`: 9 scenarios covering clear routing, ambiguity, multi-need, low-confidence alternatives, direct links, Telugu, and Hindi starter examples.

### `src/engine/`
- `textProcessor.ts`: Text normalization, starter Telugu/Hindi script & transliteration aliases (`LANGUAGE_SUPPORT_CATALOG`), clause segmentation, and safety/gibberish detection.
- `triageEngine.ts`: Deterministic scoring, multi-need identification, ambiguity checks, smart alternative recommendations (`alternativeRecommendations` + `uncertaintyReason`), and clarification reanalysis.
- `triageProvider.ts`: `ITriageProvider` interface decoupling UI flows from the local engine.

### `src/utils/`
- `trackingBuilder.ts`: Builds the 6-stage tracking timeline, enforces that normal requests stop at Stage 5 (`Request successfully routed`) without fabricating destination acknowledgement, and powers deterministic Demo Mode stage advancement/reset.
- `storage.ts`: Persists active session (`ssn_active_session_v2`), routed requests (`ssn_routed_requests_v2`), and notifications (`ssn_notifications_v2`) in `localStorage`.
- `idGenerator.ts`: Generates unique `SSN-YYYY-XXXX` Request IDs.

### `src/components/` & `src/pages/`
- `DepartmentCard.tsx`: Reusable department recommendation & direct link card.
- `NotificationCentre.tsx`: Slide-over notification drawer with unread badge and tracking links.
- `TrackingPage.tsx` & `DashboardPage.tsx`: Delivery-style 6-stage Request ID tracker, Demo Mode simulator, and My Requests dashboard.
