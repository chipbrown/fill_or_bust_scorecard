# Research: Manual Score Card Game

**Date**: 2026-12-29  
**Feature**: [spec.md](./spec.md)

## Decisions

### Use a static browser-native application

- **Decision**: Build the scorecard as a static single-page app with HTML, CSS, and browser JavaScript modules.
- **Rationale**: This follows the constitution and overview: offline-first, static-hostable, and zero runtime dependencies. The repository has no existing app source to extend.
- **Alternatives considered**: A framework and build pipeline were rejected because they add dependencies and deployment steps without being required by the feature.

### Keep gameplay state separate from presentation and persistence

- **Decision**: Keep scoring/card transitions in a rules/state module, presentation in the scorecard UI, and serialization in a persistence module.
- **Rationale**: Card effects, dice combinations, banking, Undo, and Show-Down need to be checked against `initial_specs/rules.md`. Separating those responsibilities makes the rules reviewable and helps prevent UI actions from applying the same score twice.
- **Alternatives considered**: Putting scoring and storage directly in event handlers was rejected because it makes state transitions harder to verify and restore.

### Persist active game state locally

- **Decision**: Persist the complete active game, including Undo history, and restore it on app startup. Keep saved players and future-game preferences locally as well.
- **Rationale**: This is the user's explicit decision and supports an offline scorekeeper without a remote account or service.
- **Alternatives considered**: Session-only state was rejected by the user. Remote synchronization is outside the constitution and feature scope.

### Use local storage for this feature's small local state

- **Decision**: Store a versioned serialized representation of player preferences and the active game in browser local storage; validate loaded data before restoring it and surface save/restore failures to the user.
- **Rationale**: The scope is a single local game with limited saved player preferences, and browser storage is already the product's local-first direction. A schema version leaves room to evolve stored data.
- **Alternatives considered**: A server database would introduce network and deployment dependencies. IndexedDB is unnecessary for the feature's current data volume; reassess if detailed game history or large logs are added.

### Validate with focused browser scenarios

- **Decision**: Use the manual end-to-end scenarios in [quickstart.md](./quickstart.md) for this feature.
- **Rationale**: The repository currently has no application code or test harness. The constitution asks for proportionate validation and does not permit adding tooling solely for process.
- **Alternatives considered**: Adding a third-party test runner was rejected for this slice. A focused automated suite can be proposed later if the project adds a suitable harness or the user requests it.

## Unknowns and Follow-Up

- No implementation, browser support matrix, or automated test setup exists yet. The initial implementation should target current browsers and report any local storage failure clearly.
- No external research is required to resolve the technology choices; the project constitution, overview, and user-approved storage decision supply the constraints.
