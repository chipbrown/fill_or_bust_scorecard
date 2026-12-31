# Implementation Plan: Compact Single-Screen Play

**Branch**: `002-compact-interface` (feature identifier; no Git branch was created) | **Date**: 2026-12-30 | **Spec**: [spec.md](./spec.md)

## Summary

Compact the existing manual scorecard interface around a single turn-focused play surface, move secondary details into responsive drawers and disclosures, and simplify setup presentation without changing scoring, cards, persistence, or Undo. Reuse the existing browser-native HTML/CSS/JavaScript modules and validate the exact phone/tablet outcomes through focused browser scenarios. See [research.md](./research.md), [data-model.md](./data-model.md), and [contracts/compact-scorecard-ui.md](./contracts/compact-scorecard-ui.md).

## Technical Context

**Language/Version**: HTML5, CSS, and modern browser JavaScript using ES modules  
**Primary Dependencies**: None; browser-native DOM, CSS, and accessibility APIs only  
**Storage**: Existing browser local storage for gameplay; compact-layout state remains ephemeral and is not persisted  
**Testing**: No automated application test harness; focused browser validation at the specified phone and tablet viewports in [quickstart.md](./quickstart.md)  
**Target Platform**: Current mobile and desktop browsers, especially 390-by-844 portrait and 1024-by-768 landscape; static-hosted PWA  
**Project Type**: Single-page web application / PWA  
**Performance Goals**: Immediate local UI response, no network dependency during gameplay, no unnecessary rerender or motion  
**Constraints**: Preserve offline/static operation, existing game state and action contracts, touch safety, accessible names/focus, reduced motion, and the immutable rules source  
**Scale/Scope**: One in-progress manual game; compact setup, active play, leaderboard, card counter, and secondary turn information

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle or constraint | Plan decision | Gate |
|---|---|---|
| Rules source remains authoritative and immutable | Change presentation and information hierarchy only; do not modify `initial_specs/rules.md` or gameplay transitions | PASS |
| Overview remains the product baseline | Follow its phone portrait, tablet landscape, drawer, leaderboard, card counter, abbreviated-control, and low-scrolling guidance | PASS |
| Lightweight and offline-first | Reuse static HTML, CSS, ES modules, and existing service worker; add no dependency or build step | PASS |
| Preserve game and data correctness | Keep all game mutations in existing state modules; drawer, disclosure, and layout state is presentation-only | PASS |
| Design for real play | Prioritize one current-step play surface, target 44-point controls, touch/keyboard interaction, and reduced motion | PASS |
| Verify proportionately | Use browser viewport scenarios for layout and smoke-test the existing gameplay paths; do not add tooling solely for this pass | PASS |
| Local privacy | No remote service, telemetry, or persistent design-preference data is introduced | PASS |

No constitution violations or complexity exceptions are required.

**Post-Phase 1 design gate**: PASS. The data model separates ephemeral presentation state from persisted gameplay, the contract preserves existing actions and focus behavior, and the design introduces no dependency, remote service, or rules change.

## Project Structure

### Documentation (this feature)

```text
specs/002-compact-interface/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── compact-scorecard-ui.md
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

**Structure Decision**: Rework the existing root-level single-page app in place. Concentrate markup changes in `js/scorecard-ui.js` and responsive presentation in `styles.css`; limit `js/app.js` changes to drawer/disclosure interaction and focus preservation. Keep `game-state.js`, `game-rules.js`, and persistence formats unchanged. Update the service-worker cache version when changed app files are ready so offline clients receive the compact interface.

## Complexity Tracking

No constitution violations.
