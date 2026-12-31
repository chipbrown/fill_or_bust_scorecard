# Fill or Bust! Project Constitution

## Core Principles

### I. Protect the Rules Source of Truth
`initial_specs/rules.md` is the authoritative gameplay rules document. It is immutable unless the user explicitly consents to a change. Do not edit, reformat, or replace it without that consent. Product specifications and implementation must follow it; if a requested feature appears to conflict with it, identify the conflict and get direction before proceeding.

### II. Use the Overview as the Product Baseline
`initial_specs/overview.md` is the baseline for product scope, user experience, and feature expectations. Turn its requirements into bounded specifications with observable acceptance criteria. Do not treat the overview as permission to alter gameplay rules or expand a feature beyond its reviewed spec.

### III. Keep the App Lightweight and Offline-First
Preserve the single-page, static-hostable PWA using browser-native HTML, CSS, and JavaScript. Avoid frameworks, build steps, or runtime dependencies unless a reviewed specification justifies the change. Keep core gameplay usable offline.

### IV. Preserve Game and Data Correctness
Treat scoring, card and dice behavior, rule variants, turn history, undo, and persisted player/game data as compatibility-sensitive. Specs must cover relevant edge cases, and changes must preserve existing behavior unless explicitly specified and approved.

### V. Design for Real Play
Preserve the responsive phone and tablet experience and minimize unnecessary scrolling during gameplay. Keep touch and keyboard interactions clear, and account for accessibility and reduced-motion preferences when changing UI behavior. Button text should be as abbreviated as possible

### VI. Verify Proportionately
Use existing project checks when available. For behavior changes, verify the acceptance criteria and affected gameplay paths, including relevant rules, undo, and persistence. When no automated check covers a path, perform a focused browser smoke test; do not add tooling solely to satisfy a process step.

## Technical Constraints

- Keep gameplay and player data in the browser; do not add telemetry or remote data collection without an explicit product decision.
- Maintain PWA and service-worker compatibility when changing startup, assets, or caching behavior.
- Keep user-facing behavior and documentation aligned with the approved specification and implementation.

## Development Workflow

- Use the source documents as read-only inputs; never silently revise them while generating specifications.
- Keep each specification bounded. Use the overview to identify product slices, and cite the applicable rules when a slice affects gameplay.
- Surface ambiguity or contradictions before planning; do not silently invent rule behavior.
- Review generated specifications, plans, and tasks before implementation. Verify the exact acceptance criteria and summarize any manual checks.

## Governance

These principles guide specifications, plans, implementation, and review. A feature may intentionally change existing behavior only when the change is explicit and approved. Any proposed change to `initial_specs/rules.md` requires the user's explicit consent before editing that file.

**Version**: 1.0.0 | **Ratified**: 2026-12-29 | **Last Amended**: 2026-12-29
