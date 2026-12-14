# Intelligent Student Support Navigator (Version 2)

**ServiceNow Virtual Co-Innovation Day — Track 01: Student Triage & Routing**  
*Challenge statement: "Help students reach the right support quickly."*

Intelligent Student Support Navigator is a working front-end web prototype that accepts student problems written in everyday language, detects one or multiple support needs, pauses for contextual clarification when input is ambiguous, provides direct support department links, generates a unique Request ID, and tracks routing progress through a delivery-style timeline and notification centre.

---

## Key Capabilities (Version 2)

- **Natural-language problem understanding**: Accepts plain descriptions without forcing students to pick departments or internal university categories.
- **Direct support department links (`src/data/departmentDirectory.ts`)**: Dedicated recommendation cards with department name, description, rationale, official website, support portal, email, phone, appointment link (using clearly labelled fictional placeholder links or `"Contact details not configured"` when unavailable), and a **"Visit Support Department"** button opening in a new tab.
- **Request ID & 6-stage tracking timeline**: Generates unique `SSN-2026-XXXX` IDs and tracks `Request submitted` &rarr; `Problem analysed` &rarr; `Support category identified` &rarr; `Department recommendation confirmed` &rarr; `Request successfully routed` &rarr; `Destination acknowledgement` (recorded only when simulated in Demo Mode).
- **Interactive Tracking Demo Mode**: Allows judges to create a sample tracked request or step a request forward deterministically, updating timestamps, status, and notifications while preserving changes across page refresh.
- **My Requests Dashboard**: Filter by All, Active Requests, or Recently Completed Routing; search by Request ID or keyword; and open any request's tracking timeline.
- **Multiple-need identification**: Splits compound descriptions into separate issues and displays separate department recommendation cards.
- **Contextual clarification & smart alternatives**: Asks targeted follow-up questions on ambiguous inputs, explains why low-confidence classifications are uncertain, and offers 1-click alternative categories without silently routing uncertain issues.
- **Multilingual input**: Prioritizes **English** (full local rules) alongside **Telugu (తెలుగు)** and **Hindi (हिन्दी)** starter vocabulary/script aliases, with transparent support-scope indicators.
- **Notification Centre**: Live notifications with unread count badge, read/unread indicators, history clearing, and direct links to Request ID tracking.

---

## Technology Stack

- **React 19** + **TypeScript**
- **Vite 6**
- **Tailwind CSS v4** (`@tailwindcss/vite`)
- **Lucide React** icons
- **Vitest** (automated unit/integration tests)
- **Browser LocalStorage** for prototype persistence

---

## Running Locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (`http://localhost:5173`).

### Additional Scripts

- `npm run typecheck` — Run TypeScript strict type checking (`tsc -b --noEmit`)
- `npm test` — Run Vitest engine and tracking test suite
- `npm run build` — Build production bundle (`dist/`)
- `npm run preview` — Preview production build locally
