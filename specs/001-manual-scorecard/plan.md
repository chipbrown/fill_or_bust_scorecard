# Implementation Plan: Manual Score Card Game

**Branch**: `001-manual-scorecard` (feature identifier; no Git branch was created) | **Date**: 2026-12-29 | **Spec**: [spec.md](./spec.md)

## Summary

Deliver the first playable manual Score Card experience: configure participants and rules, record physical card and dice outcomes, score and undo turns, and resume the active game after reload. Use the existing browser-native, static, offline-first direction; no framework, build pipeline, or runtime dependency is needed. See [research.md](./research.md) for decisions and [data-model.md](./data-model.md) for state and persistence.

## Technical Context

**Language/Version**: HTML5, CSS, and modern browser JavaScript using ES modules; no legacy browser target specified  
**Primary Dependencies**: None; browser-native APIs only  
**Storage**: Browser local storage for saved players, preferences, and the complete active game/Undo history  
**Testing**: No existing application test harness; validate with focused browser scenarios in [quickstart.md](./quickstart.md)  
**Target Platform**: Current mobile and desktop browsers; static hosting; core gameplay must work offline  
**Project Type**: Single-page web application / PWA  
**Performance Goals**: Game actions and score updates should feel immediate; no network round trip in the gameplay path  
**Constraints**: Preserve the static, zero-runtime-dependency model; do not edit `initial_specs/rules.md`; keep player/game data local; support phone portrait and tablet landscape  
**Scale/Scope**: One locally played game at a time, two or more players/teams, a 54-card deck, and a persisted in-progress game with its Undo history

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle or constraint | Plan decision | Gate |
|---|---|---|
| `initial_specs/rules.md` is authoritative and immutable without consent | Implement card and scoring behavior from the file; custom target is the user-approved app-level exception; do not modify the source file | PASS |
| `initial_specs/overview.md` is the product baseline | Use the reviewed manual Score Card slice and defer virtual modes, tournament play, and detailed post-game history | PASS |
| Lightweight, offline-first browser app | Use static HTML/CSS/ES modules and browser APIs; no build step or runtime dependency | PASS |
| Local-first privacy | Store only player preferences and game state locally; no telemetry or remote service | PASS |
| Correctness and recovery | Centralize rule/state transitions and persist the active state plus Undo history | PASS |
| Proportionate verification | Use the documented browser scenarios because no application test harness exists | PASS |
| Responsive and accessible play | Cover phone portrait/tablet landscape, keyboard and touch input, accessible names/status, and reduced-motion behavior | PASS |

No constitution violations or complexity exceptions are required.

**Post-Phase 1 design gate**: PASS. The data model preserves the source-rule boundary, keeps the full active game local, captures leaderboard and score-floor constraints, and adds no dependency or remote service.

## Project Structure

### Documentation (this feature)

```text
specs/001-manual-scorecard/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── scorecard-ui.md
├── checklists/
│   └── requirements.md
└── spec.md
```

### Source Code (repository root)

```text
index.html
styles.css
js/
├── app.js
├── game-rules.js
├── game-state.js
├── persistence.js
└── scorecard-ui.js
manifest.webmanifest
service-worker.js
assets/
└── svg/
```

**Structure Decision**: The repository currently contains documentation and SVG assets, but no application source or build/test configuration. Add a minimal static app at the repository root. Keep rule calculations and state transitions separate from DOM interaction and persistence so scoring can be reviewed against the immutable rules source. Use browser-native ES modules; do not add a package manager or bundler for this feature.

## Complexity Tracking

No constitution violations.
