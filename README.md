# ClearAir

ClearAir is a GenAI-powered assistant that helps families and communities navigate severe winter smog and urban air pollution. It generates low-emission daily routines, practical indoor air quality hacks, sustainable lifestyle alternatives, and neighborhood action briefs tailored to a household's city, current AQI, commute mode, heating fuel, and respiratory sensitivity—while clearly explaining the measurable health and emission impact of every choice.

---

## Core Capabilities

- **Tailored Low-Emission Daily Routine (`Daily Planner`)**: Time-blocked guidance across Morning, Midday, and Evening thermal-inversion windows with filterable steps, live search, and direct cause-and-effect explanations for each action.
- **Indoor Air Quality Engineering (`Indoor Air`)**: Step-by-step household interventions across Free, Low Cost, and DIY tiers—including a high-flow MERV-13 Corsi-Rosenthal filter cube guide and window sealing strategies.
- **Interactive Choice Impact Ledger (`Impact Ledger`)**: Real-time simulator calculating projected indoor PM2.5 (`ug/m3`), cumulative exposure reduction (using a diminishing-returns physical filtration model capped at 92%), daily/monthly/annual CO2e avoided (`kg`), particulate soot avoided (`g`), and equivalent urban tree-months.
- **Live Local Air Check**: Grounded winter air-quality and inversion lookup powered by Gemini with Google Search grounding (`/api/air-check`), allowing households to sync live AQI estimates directly into their plan.
- **ClearAir Winter Assistant**: Context-aware Q&A drawer (`/api/assistant`) grounded in the household's active city, AQI, fuel source, and already-adopted habits.
- **Neighborhood & Community Actions (`Community`)**: Block-level and school-zone actions paired with a copyable community brief for apartment associations and parent groups.

---

## Architecture & Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons
- **Backend**: Node.js (Express) serving API endpoints and Vite middleware in development (`server.ts`)
- **GenAI Integration**: `@google/genai` (`gemini-4-hydrogen`) running strictly server-side with structured JSON schemas (`responseSchema`) and Google Search grounding (`googleSearch`)
- **Persistence**: Client-side `localStorage` persistence for active household profiles and adopted choices, paired with instant deterministic presets (`Delhi NCR`, `Salt Lake City`, `Milan`) for zero-latency first paint

---

## Project Structure

```text
├── server.ts                        # Express + Vite entry point
├── index.html                       # Document metadata & typography setup
├── src/
│   ├── App.tsx                      # Root workspace shell & view routing
│   ├── main.tsx                     # App mount wrapped in ErrorBoundary
│   ├── index.css                    # Tailwind CSS v4 entry & typography utilities
│   ├── types/
│   │   └── air.ts                   # Shared domain interfaces
│   ├── data/
│   │   ├── presets.ts               # Deterministic winter-smog city presets
│   │   └── presets.test.ts          # Preset integrity tests (node:test)
│   ├── services/
│   │   └── airApi.ts                # Typed frontend API client
│   ├── utils/
│   │   ├── impactCalculator.ts      # AQI classification, PM2.5 conversion, impact math & validation
│   │   └── impactCalculator.test.ts # Unit tests (node:test)
│   ├── hooks/
│   │   ├── useAccessibleDialog.ts   # Focus trap, Escape-to-close, and focus restoration
│   │   └── useClearAirWorkspace.ts  # Workspace state, persistence, and AI action handlers
│   ├── server/
│   │   ├── apiRouter.ts             # Express API router, validation, rate limiting & security headers
│   │   ├── apiRouter.test.ts        # HTTP API integration tests (node:test)
│   │   ├── gemini.ts                # Server-side @google/genai client & orchestration
│   │   ├── planSchema.ts            # Structured JSON schema, prompt builder & response parser
│   │   ├── planSchema.test.ts       # Schema parser & metric extraction tests (node:test)
│   │   ├── security.ts              # URL validation, text sanitization & rate limiter
│   │   └── security.test.ts         # Security unit tests (node:test)
│   └── components/
│       ├── ErrorBoundary.tsx        # Graceful render error recovery UI
│       ├── TopBar.tsx               # Navigation header
│       ├── AirBriefingHero.tsx      # Hero briefing & live air lookup
│       ├── ImpactKpiStrip.tsx       # 4-column live household KPI strip
│       ├── DailyPlannerView.tsx     # Filterable routine checklist & lifestyle swaps
│       ├── IndoorAirView.tsx        # DIY filtration guide & IAQ hacks grid
│       ├── ImpactLedgerView.tsx     # Swaps comparison & tabular impact ledger
│       ├── CommunityView.tsx        # Neighborhood actions & copyable brief
│       ├── TailorPlanModal.tsx      # Validated household profile modal
│       └── AssistantDrawer.tsx      # Conversational assistant drawer
```

---

## Getting Started

### Prerequisites

- Node.js `v22+`
- A Gemini API key set via environment variable `GEMINI_API_KEY` (see `.env.example`)

### Installation

```bash
npm install
```

### Configure Environment

Copy `.env.example` to `.env` (for local development) and set your key:

```bash
cp .env.example .env
```

```env
GEMINI_API_KEY="YOUR_GEMINI_API_KEY"
```

### Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start the full-stack Express + Vite development server on port `3000` |
| `npm run build` | Build the production frontend bundle into `dist/` |
| `npm start` | Start the production Express server (`node server.ts`) |
| `npm test` | Run unit tests for impact math, validation, URL safety, and rate limiting |
| `npm run lint` | Run TypeScript type-checking (`tsc --noEmit`) |

---

## Security, Efficiency & Accessibility

- **Server-Side API Key Isolation**: All `@google/genai` calls execute on the Express backend; `GEMINI_API_KEY` is never bundled into client code.
- **Defense in Depth**: AI endpoints enforce request body size limits, schema/field validation, per-IP rate limiting (`429` with `Retry-After`), security headers (`X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`), and `http:`/`https:` public-host filtering on grounding URLs.
- **Resource Efficiency**: Deterministic city presets provide immediate interactivity without unnecessary startup LLM calls; AI calls use `ThinkingLevel.LOW` and execute only on explicit user actions.
- **Inclusive Design**: Native semantic landmarks, explicit `<label>` bindings, `aria-pressed` / `aria-live` state announcements, non-color-only severity labels, `prefers-reduced-motion` support, and keyboard-accessible modal/drawer focus management (`Tab` trapping, `Escape` to close, focus restoration).
