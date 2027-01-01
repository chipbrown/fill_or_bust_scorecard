# Implementation Plan: Refine Game Controls

**Branch**: `003-interface-controls` (feature identifier; no Git branch was created) | **Date**: 2026-12-31 | **Spec**: [spec.md](./spec.md)

## Summary

Refine the existing compact interface by maximizing card and die artwork, rendering the complete score-choice keyboard with unavailable choices disabled, consolidating player/team setup into one field, and adding a confirmation-gated early game completion. Keep the browser-native static PWA architecture and preserve all scoring rules, Undo behavior, and persistence compatibility.

## Technical Context

**Language/Version**: HTML5, CSS, and modern browser JavaScript using ES modules  
**Primary Dependencies**: None; browser-native DOM, CSS, dialog, focus, and accessibility behavior  
**Storage**: Existing versioned browser local storage; add only the minimal completed-game fields needed to represent an early ending and ties  
**Testing**: Focused browser validation at 390-by-844 and 1024-by-768 plus gameplay-state regression scenarios; no new test tooling  
**Target Platform**: Current mobile and desktop browsers; offline-first static PWA  
**Project Type**: Single-page web application / PWA  
**Performance Goals**: Immediate local rerendering and unchanged single-screen interaction for normal scoring at target viewports  
**Constraints**: Preserve scoring rules, local-only data, compact play layout, touch targets, disabled-button accessibility, existing service-worker behavior, and the immutable rules source  
**Scale/Scope**: One local manual game, eight card choices, eleven score choices, unified participant entry, and one early-completion transition

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle or constraint | Plan decision | Gate |
|---|---|---|
| Rules source is authoritative and immutable | Do not alter scoring, card, dice, or target/end-condition rules; early completion is an administrative UI action using banked scores only | PASS |
| Overview remains the product baseline | Larger card/dice graphics, phone/tablet compactness, abbreviated controls, and clear touch interactions follow the existing responsive priorities | PASS |
| Lightweight and offline-first | Reuse existing static HTML, CSS, ES modules, and service worker; add no dependency or build step | PASS |
| Preserve game and data correctness | Keep score legality in the rules/state layer, add an explicit end-game transition, and preserve all state on cancel | PASS |
| Design for real play | Keep score-choice positions stable, enlarge recognition graphics, preserve 44-point targets, and require deliberate confirmation for early completion | PASS |
| Verify proportionately | Use focused browser measurements and state checks for artwork, disabled choices, setup, ties, cancellation, completion, and reload | PASS |

No constitution violations or complexity exceptions are required.

**Post-Phase 1 design gate**: PASS. The design keeps presentation-only layout changes separate from the one explicit game-state transition, preserves old saved games, and adds no runtime dependency or remote service.

## Project Structure

### Documentation (this feature)

```text
specs/003-interface-controls/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── game-controls-ui.md
├── checklists/
│   └── requirements.md
└── spec.md
```

### Source Code (repository root)

```text
index.html
styles.css
service-worker.js
js/
├── app.js
├── game-rules.js
├── game-state.js
├── persistence.js
└── scorecard-ui.js
assets/
└── svg/
```

**Structure Decision**: Reuse the existing root-level static PWA. Adjust score-choice availability in `game-rules.js`, add early completion to `game-state.js`, wire confirmation and unified entry in `app.js`, update rendering in `scorecard-ui.js`, and use `styles.css` for graphic sizing and disabled appearance. Keep persistence backward-compatible and update the service-worker cache version after final UI assets are stable.

## Complexity Tracking

No constitution violations.
