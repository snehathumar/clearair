# ClearAir

ClearAir is a GenAI-powered assistant that helps families and communities navigate severe winter smog and urban air pollution. It generates low-emission daily routines, practical indoor air quality hacks, sustainable lifestyle alternatives, and neighborhood action briefs tailored to a household's city, current AQI, commute mode, heating fuel, and respiratory sensitivity—while clearly explaining the measurable health and emission impact of every choice.

---

## Problem Overview

Winter thermal inversions trap fine particulate matter (`PM2.5`), nitrogen oxides (`NOx`), and indoor combustion aerosols near ground level. Generic air-quality dashboards rarely translate raw AQI readings into actionable household routines or explain how daily mobility, cooking, and filtration decisions change both personal exposure and neighborhood emissions. ClearAir bridges this gap with real-time exposure math, science-grounded IAQ guides, and server-side Gemini guidance.

---

## Tech Stack

- **Frontend**: React 19, TypeScript (`strict`, `noUnusedLocals`, `noUnusedParameters`), Vite, Tailwind CSS v4, Lucide Icons
- **Backend**: Node.js (`v22+`), Express (`server.ts`, `src/server/apiRouter.ts`)
- **GenAI Integration**: `@google/genai` (`gemini-4-hydrogen`) executed strictly server-side with structured JSON schemas and Google Search grounding (`googleSearch`)
- **Testing & QA**: Vitest (`vitest run`), React Testing Library, `@testing-library/jest-dom`, `jsdom`, `@vitest/coverage-v8`, ESLint, Prettier

---

## Architecture & Folder Tree

```text
├── server.ts                        # Express + Vite dev/prod entry point
├── index.html                       # Document metadata & typography setup
├── vitest.config.ts                 # Vitest + jsdom + V8 coverage config
├── .eslintrc.cjs                    # ESLint rules (no console.log, strict equality)
├── .prettierrc                      # Formatting configuration
├── .env.example                     # Environment variable template (no secrets)
├── src/
│   ├── App.tsx                      # Root workspace shell & semantic landmarks
│   ├── main.tsx                     # App mount wrapped in ErrorBoundary
│   ├── index.css                    # Tailwind CSS v4 entry & typography utilities
│   ├── types/
│   │   └── air.ts                   # Shared TypeScript interfaces & strict unions
│   ├── constants/
│   │   ├── aqi.ts                   # EPA breakpoints, AQI thresholds & bounds
│   │   ├── options.ts               # Form select options, filters & asset paths
│   │   ├── prompts.ts               # Gemini prompt builders & starter questions
│   │   ├── delhiRoutines.ts         # Delhi NCR routine & IAQ hack presets
│   │   ├── delhiPreset.ts           # Delhi NCR preset bundle
│   │   ├── saltLakePreset.ts        # Salt Lake City preset bundle
│   │   ├── milanPreset.ts           # Milan preset bundle
│   │   └── presets.ts               # Preset registry & starter selection helper
│   ├── utils/
│   │   ├── aqiUtils.ts              # AQI risk classification & PM2.5 estimator
│   │   ├── sanitization.ts          # Input sanitization, URL safety & validation
│   │   └── impactCalculator.ts      # Exposure reduction & CO2e ledger math
│   ├── services/
│   │   ├── airApi.ts                # Timeout-protected JSON fetch client
│   │   └── aiService.ts             # Sanitized AI service with safe fallbacks
│   ├── hooks/
│   │   ├── useAccessibleDialog.ts   # Focus trap, Escape handler & focus restore
│   │   ├── useDebouncedValue.ts     # Debounced filter/search input hook
│   │   ├── useAqiImpact.ts          # Memoized AQI risk & household impact math
│   │   ├── workspaceStorage.ts      # Safe localStorage load/save helpers
│   │   └── useClearAirWorkspace.ts  # State, persistence & duplicate-submit guards
│   ├── server/
│   │   ├── apiRouter.ts             # Express router, validation & rate limiting
│   │   ├── gemini.ts                # Server-side @google/genai orchestration
│   │   ├── planSchema.ts            # Structured JSON responseSchema definition
│   │   ├── planParser.ts            # Enum normalization & bounds clamping
│   │   └── security.ts              # Rate limiter, URL & payload sanitizers
│   ├── components/
│   │   ├── ErrorBoundary.tsx        # Graceful render error recovery UI
│   │   ├── TopBar.tsx               # Header navigation & modal trigger
│   │   ├── AirBriefingHero.tsx      # Hero briefing, presets & live air check
│   │   ├── CompactAirSummary.tsx    # Compact briefing strip for sub-views
│   │   ├── LiveAirBriefingCard.tsx  # Grounded live AQI card & safe links
│   │   ├── ImpactKpiStrip.tsx       # 4-column polite live KPI metrics
│   │   ├── DailyPlannerView.tsx     # Filterable routine & swap planner
│   │   ├── RoutineCard.tsx          # Individual routine step card
│   │   ├── SwapCard.tsx             # Habit-vs-alternative swap card
│   │   ├── IndoorAirView.tsx        # MERV-13 DIY blueprint & IAQ hacks
│   │   ├── IndoorHackCard.tsx       # Individual indoor air hack card
│   │   ├── ImpactLedgerView.tsx     # Swaps & cumulative impact summary
│   │   ├── ImpactLedgerTable.tsx    # Interactive choice impact table
│   │   ├── CommunityView.tsx        # Neighborhood actions & clipboard brief
│   │   ├── TailorPlanModal.tsx      # Accessible household customization dialog
│   │   ├── TailorPlanFormFields.tsx # Validated profile input fields
│   │   ├── SelectField.tsx          # Reusable accessible select control
│   │   ├── AssistantDrawer.tsx      # Contextual Q&A drawer
│   │   └── AssistantMessageList.tsx # Accessible conversation log
│   ├── test/
│   │   └── setup.ts                 # Vitest + jest-dom + jsdom setup
│   └── __tests__/
│       ├── aqiUtils.test.ts         # AQI math, edge cases & sanitization tests
│       ├── aiService.test.ts        # Mocked AI responses, errors & fallbacks
│       ├── App.test.tsx             # Component, form, ARIA & boundary tests
│       └── serverApi.test.ts        # Express API, rate limit & schema tests
```

---

## Environment Setup

Copy `.env.example` to `.env` for local development and set your Gemini API key:

```bash
cp .env.example .env
```

```env
GEMINI_API_KEY="YOUR_GEMINI_API_KEY"
APP_URL="http://localhost:3000"
```

---

## Running & Testing

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start the full-stack Express + Vite dev server on port `3000` |
| `npm run build` | Build the production frontend bundle into `dist/` |
| `npm start` | Start the production Express server (`node server.ts`) |
| `npm run lint` | Run strict TypeScript checking (`tsc --noEmit`) |
| `npm test` | Run all Vitest unit, service, component, and API tests |
| `npm run test:coverage` | Run Vitest with V8 code coverage reporting |

---

## Key Edge Cases Handled

- **Extreme & Invalid AQI Inputs**: `classifyAqi` and `estimatePm25FromAqi` safely clamp `0`, negative numbers, `NaN`, and severe pollution readings (`> 500`) without breaking UI or math.
- **Physical Filtration Ceiling**: `calculateHouseholdImpact` uses multiplicative diminishing returns capped at `92%` indoor PM2.5 reduction so stacking multiple hacks remains physically realistic.
- **Network Timeouts & Malformed AI Output**: `postJson` enforces an `AbortController` timeout (`25s`), handles unreadable JSON cleanly, and `aiService` supports deterministic local fallbacks.
- **Rapid Duplicate Submissions**: In-flight `useRef` locks prevent double-clicks or rapid form resubmissions from firing duplicate concurrent API requests.
- **Security & Accessibility**: Sanitizes user text on both client and server, filters grounding links to public `http:`/`https:` hosts, traps keyboard focus in dialogs, provides a skip-to-content link, and announces dynamic KPI/assistant changes via `aria-live="polite"`.
