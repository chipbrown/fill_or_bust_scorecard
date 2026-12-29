# Fill or Bust! Project Constitution

## Core Principles

### I. Lightweight, Offline-First Web Standards
Keep the app deployable as a static, offline-first PWA using browser-native HTML, CSS, and JavaScript. Avoid adding frameworks, build steps, or runtime dependencies unless a feature has a clear need that cannot be met with the existing platform.

### II. Preserve Game and Data Correctness
Treat scoring, card and dice behavior, rule variants, turn history, undo, and persisted player/game data as compatibility-sensitive. Specs must describe intended behavior and edge cases, and changes must preserve existing behavior unless the specification explicitly calls for a change.

### III. Usable Across Devices
Preserve the focused, responsive gameplay experience on phones and tablets. Design interactions for touch and keyboard use, keep important controls clear during play, and account for accessibility and reduced-motion preferences when changing UI behavior.

### IV. Local-First Privacy
Keep gameplay and player data in the browser. Do not introduce telemetry, remote data collection, or a network dependency for core gameplay without an explicit product decision.

### V. Verify Proportionately
Use existing project checks when available. For behavior changes, validate the affected gameplay paths, including relevant rules, undo, and persistence; when no automated check covers a path, perform a focused browser smoke test. Do not add a build or test dependency solely to satisfy a process step.

## Technical Constraints

- Preserve the zero-dependency, static-hosting model unless an approved spec justifies a deliberate change.
- Maintain offline behavior and service-worker/PWA compatibility when changing assets, caching, or startup flows.
- Keep user-facing behavior and documentation aligned with the implemented app.

## Development Workflow

- Keep specifications bounded and state observable acceptance criteria, including relevant compatibility requirements.
- Base plans on the existing implementation and repository conventions; do not assume frameworks, tooling, or architecture that are not present.
- Review generated specs, plans, and tasks before implementation. Verify the exact acceptance criteria and summarize any manual checks.

## Governance

These principles guide specifications, plans, implementation, and review. A feature specification may intentionally change existing behavior, but it must call out the change and preserve unrelated compatibility. Amend this constitution when project-wide principles change.

**Version**: 1.0.0 | **Ratified**: 2026-12-29 | **Last Amended**: 2026-12-29
