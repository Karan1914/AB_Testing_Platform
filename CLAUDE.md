# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm install          # install dependencies (first time)
npm run dev          # start dev server at http://localhost:3000
npm run build        # production build → dist/
npm run preview      # preview production build at :3000
```

## Architecture

Single-page React app (Vite) with no router — page state is managed via `useState` in `App.jsx` and passed as props.

**State flow:**
1. User configures experiment → `config` object in `App.jsx`
2. `SimulatePage` runs `runSimulation(config)` → returns `results`
3. `ResultsPage` renders results using charts (Recharts) and derived statistics

**Key modules:**

- `src/utils/statistics.js` — all statistical math: normal/t/chi-square distributions, z-test, Welch's t-test, chi-square 2×2, one-way ANOVA, power analysis, sample size calculation, confidence intervals. No external math library — implemented from scratch with Lanczos gamma, Lentz continued fractions.

- `src/utils/simulation.js` — generates random data (Box-Muller, binomial), runs the appropriate test, computes effect size, generates natural-language `interpretation` and `recommendations` objects.

**Page components** (`src/pages/`):
- `HomePage` — overview, test type cards, experiment flow
- `ConfigurePage` — 5-step wizard (test type → metric → statistical test → parameters → review)
- `SimulatePage` — animated loading, calls `runSimulation`, calls `onComplete(results)`
- `ResultsPage` — key metric cards, bar chart, distribution chart, power curve, pairwise table (ABN), interpretation panel, recommendations
- `GlossaryPage` — searchable/filterable glossary of ~35 A/B testing terms
- `URLComparison` — dual-panel iframe viewer (URL mode or paste/upload HTML mode)

**Design system** (defined in `src/index.css`):
- Dark slate theme (`#0f172a` bg, `#1e293b` card, `#6366f1` primary indigo)
- Utility classes: `.card`, `.btn-primary`, `.btn-secondary`, `.badge-*`, `.gradient-text`, `.animate-fadeIn`
- Recharts for all charts with dark-theme styling

## Adding a new statistical test

1. Implement in `src/utils/statistics.js` — export a function returning `{ testStat, pValue, criticalValue, ... }`
2. Add to `STAT_TESTS` map in `ConfigurePage.jsx`
3. Wire it in `runTest()` in `src/utils/simulation.js`
