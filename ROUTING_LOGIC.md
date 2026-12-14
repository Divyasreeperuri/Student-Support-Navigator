# Routing Logic & Classification Design

## 1. Configurable Support Categories (9 Teams)

| Category | Department Name | Code |
|---|---|---|
| Academic Support | Academic Advising & Curriculum Office | `ACAD-ADV` |
| Examination Support | Office of Examinations & Assessment | `EXAM-OPS` |
| Financial Aid and Scholarships | Financial Aid & Scholarship Services | `FIN-AID` |
| Fee and Payment Support | Student Accounts & Billing Office | `FIN-BILL` |
| Technical and IT Support | Campus IT Service Desk | `IT-DESK` |
| Admissions and Enrollment | Admissions & Enrollment Services | `ADM-ENR` |
| Accommodation Support | Campus Housing & Residential Life | `HOUS-RES` |
| Student Administration | Office of the Registrar & Student Records | `REG-ADM` |
| General Student Services | Student Services Triage Desk (Human Support) | `STU-HUB` |

## 2. Deterministic Scoring Pipeline

For each segmented clause (and holistically across the full text), the engine scores each specialized category:
- **Strong phrases**: `+28` points (exact whole-term/phrase match, e.g. `"hall ticket"`, `"payment is still pending"`).
- **Contextual patterns**: `+26` to `+38` points (regex matches capturing action + context, e.g. `"cannot download ... hall ticket"`).
- **Keywords**: `+12` points (non-overlapping whole-word matches).
- **Disambiguation hints**: `-18` points if a cross-department hint appears without strong self-evidence (for example, `"examination fee"` steers toward `Fee and Payment Support` rather than falsely inflating `Examination Support` unless exam document signals are also present).

## 3. Multiple-Need Identification

Compound descriptions are split into clauses before scoring. For example:
> *"I paid my examination fee, but the payment is still pending and I cannot download my hall ticket."*

1. Clause 1 & 2 (`"I paid my examination fee"`, `"the payment is still pending"`) score strongly for **Fee and Payment Support** (`FIN-BILL`).
2. Clause 3 (`"I cannot download my hall ticket"`) scores strongly for **Examination Support** (`EXAM-OPS`).
3. Both categories exceed the secondary-need inclusion threshold (`>= 24` raw points), so the engine outputs two distinct `IdentifiedNeed` items and sets `status = 'multi-need'`.

## 4. Ambiguity Detection & Contextual Clarification

Clarification triggers when:
1. A broad term (`"registration"`, `"portal"`, `"money"`, `"card"`, etc.) appears **without** disambiguating specifics (e.g., `"course"`, `"exam"`, `"admission"`).
2. Two specialized categories finish within `8` raw points of each other at low/moderate strength (`18–39` pts).

While unclarified:
- Status becomes `needs-clarification`.
- Calibrated confidence is capped at `<= 44%` so the UI never presents an uncertain match as high confidence.
- Once clarified, `reanalyzeWithClarification` applies a `+42` clarification boost plus option keywords and stores `beforeClarification` so the user can see the exact shift.

## 5. Confidence Calibration & Safety Fallbacks

- `>= 70%`: `High Confidence`
- `42%–69%`: `Moderate Confidence`
- `< 42%`: `Low Confidence`

If input is too weak (`< 20` raw points), non-informative/gibberish, or contains sensitive wellbeing/mental-health terms:
- The engine does **not** guess a specialist department or make diagnostic/clinical urgency claims.
- It recommends `Student Services Triage Desk (Human Support)` (`STU-HUB`) and disables automatic specialist confirmation unless the student edits, clarifies, or manually selects a category.
