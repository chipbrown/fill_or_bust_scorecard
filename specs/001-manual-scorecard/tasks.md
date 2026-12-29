# Tasks: Manual Score Card Game

**Input**: Design documents from `specs/001-manual-scorecard/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/scorecard-ui.md](./contracts/scorecard-ui.md), [quickstart.md](./quickstart.md)

**Tests**: No automated test tasks are included because the spec does not request a test harness. Run the focused browser scenarios in `quickstart.md`.

**Organization**: Tasks are grouped by user story and ordered by dependencies.

## Phase 1: Setup

**Purpose**: Establish the static app entry and offline PWA shell.

- [X] T001 Create the static document and responsive style entry points in `index.html` and `styles.css`, and load the app module from `js/app.js`.
- [X] T002 [P] Add the install metadata and offline asset caching shell in `manifest.webmanifest` and `service-worker.js`.

## Phase 2: Foundational

**Purpose**: Build the shared state, scoring, persistence, and rendering foundations required by every story.

- [X] T003 [P] Define game, participant, turn, card-resolution, roll, and scoring-set state plus validation in `js/game-state.js`, following `data-model.md` — `Game.Target`, `Game.Status`, `Participant.Position`, `Participant.Score`, `Turn.Status`, `Turn.Points at risk`, `Roll.Dice remaining before roll`, `Scoring Set.Dice values`, and `Scoring Set.Dice set aside`.
- [X] T004 [P] Implement legal dice score values and single-throw scoring validation in `js/game-rules.js`, following `data-model.md` — `Roll.Scoring sets` and `Scoring Set.Points scored` and `initial_specs/rules.md`.
- [X] T005 Implement versioned local read/write and validation helpers in `js/persistence.js` for `Saved Player.Identity and name`, `Saved Player.Favorite`, `Game.Current turn`, `Game.Turn history`, `Game.Deck state`, and `Game.Undo history` from `data-model.md`; report read/write failures rather than silently claiming success.
- [X] T006 Connect the app shell to the state, rules, persistence, and screen-rendering modules and register `service-worker.js` in `js/app.js`, preserving one source of truth for active game state.

**Checkpoint**: The static shell and shared game-state/persistence foundation are ready.

## Phase 3: User Story 1 - Set Up a Manual Game (Priority: P1)

**Goal**: Configure players, target, and agreed rule options, then start a manual Score Card game.

**Independent Test**: Select or add two players, configure a target and options, start a game, and verify the first player and settings.

### Implementation

- [X] T007 [US1] Build the setup participant picker, favorite mark/unmark control, favorites-first and alphabetical ordering, add-player action, drag-and-drop participant ordering, and team-name entry in `js/scorecard-ui.js`, following `data-model.md` — `Saved Player.Favorite`, `Participant.Kind`, and `Participant.Position`.
- [X] T008 [US1] Add target entry and optional-rule controls with the documented defaults and mutually exclusive Vengeance choices in `js/scorecard-ui.js`, following `data-model.md` — `Game.Target`, `Rule Options.Show-Down`, `Rule Options.Add to Fill`, `Rule Options.Must Bust! Penalty`, `Rule Options.Vengeance - No Quitters`, `Rule Options.Vengeance - No Points`, `Rule Options.Vengeance - Steal Points`, and `Rule Options.Team Play Vengeance 5000`.
- [X] T009 [US1] Start the selected game, initialize its first turn and deck state, and save the selected setup defaults through `js/app.js` and `js/persistence.js`, following `data-model.md` — `Game.Participants`, `Game.Rule options`, `Game.Current turn`, and `Game.Deck state`.

**Checkpoint**: A host can start a configured manual Score Card game.

## Phase 4: User Story 2 - Record a Turn with Manual Inputs (Priority: P1)

**Goal**: Select a physical card and record legal scoring dice, rolls, Fills, and points at risk.

**Independent Test**: Start a configured game, record a legal scoring set, commit the roll, and verify the turn total and available dice.

### Implementation

- [X] T010 [P] [US2] Render the manual card picker and dice-score entry controls in `js/scorecard-ui.js`, following `data-model.md` — `Card Resolution.Card type`, `Turn.Card sequence`, and `Roll.Scoring sets`.
- [X] T011 [P] [US2] Connect score-entry choices to legal scoring validation in `js/game-rules.js`, following `data-model.md` — `Roll.Dice remaining before roll`, `Roll.Scoring sets`, `Scoring Set.Dice values`, `Scoring Set.Dice set aside`, and `Scoring Set.Points scored`.
- [X] T012 [US2] Implement roll commit, remaining-dice updates, points-at-risk updates, and Fill detection in `js/game-state.js`, following `data-model.md` — `Turn.Points at risk`, `Roll.Dice remaining before roll`, and `Scoring Set.Dice set aside`.
- [X] T013 [US2] Wire Roll, Stop, and Bust actions to the turn state and visible score in `js/scorecard-ui.js`, following `data-model.md` — `Turn.Status`, `Turn.Points at risk`, and the non-negative `Participant.Score` constraint.

**Checkpoint**: A host can manually record a normal turn and see the correct dice and score state.

## Phase 5: User Story 3 - Resolve Cards and Finish Turns (Priority: P1)

**Goal**: Enforce standard card effects, selected variants, card counts, and game-end behavior.

**Independent Test**: Exercise each card type and selected variant, then compare score and turn outcomes with `initial_specs/rules.md`.

### Implementation

- [X] T014 [US3] Implement standard Bonus, No Dice, Fill 1000, Must Bust!, Vengeance 2500, and Double Trouble resolution helpers and state transitions in `js/game-rules.js` and `js/game-state.js`, following `data-model.md` — `Card Resolution.Card type`, `Card Resolution.Progress`, `Card Resolution.Effect status`, and `Card Resolution.Points effect`.
- [X] T015 [US3] Show card-specific required actions, continuation, lock-in, and stop availability in `js/scorecard-ui.js`, following `data-model.md` — `Card Resolution.Effect status` and `Turn.Status`.
- [X] T016 [US3] Implement Show-Down, Add to Fill, Must Bust! Penalty, Vengeance - No Quitters, No Points, Steal Points, and Team Play Vengeance 5000 helpers and state transitions in `js/game-rules.js` and `js/game-state.js`, following `data-model.md` — `Rule Options.Show-Down`, `Rule Options.Add to Fill`, `Rule Options.Must Bust! Penalty`, `Rule Options.Vengeance - No Quitters`, `Rule Options.Vengeance - No Points`, `Rule Options.Vengeance - Steal Points`, `Rule Options.Team Play Vengeance 5000`, `Card Resolution.Points effect`, and the non-negative `Participant.Score` constraint.
- [X] T017 [US3] Apply target completion, score floor, and Show-Down state transitions in `js/game-state.js`, following `data-model.md` — `Game.Status`, `Game.Target`, `Participant.Score`, and `Turn.Outcome`.
- [X] T018 [P] [US3] Implement manual card totals, played/remaining counts, shuffle tracking, and mismatch warnings in `js/game-state.js` and `js/scorecard-ui.js`, following `data-model.md` — `Card Counter.Card totals`, `Card Counter.Played counts`, `Card Counter.Remaining counts`, `Card Counter.Shuffle count`, and `Card Counter.Mismatch state`.
- [X] T019 [US3] Add current scores, player ranking/order, all required per-participant statistics, and responsive leaderboard/card-counter access in `js/scorecard-ui.js` and `styles.css`, following `data-model.md` — `Participant.Statistics` and `contracts/scorecard-ui.md`; provide keyboard/touch operation, accessible names/status, and reduced-motion behavior.

**Checkpoint**: Standard and selected variant card flows can be completed in a manual game.

## Phase 6: User Story 4 - Review and Undo Game Actions (Priority: P2)

**Goal**: Reverse accidental actions, navigate to the prior player's turn, and resume the complete active game after reload.

**Independent Test**: Record a turn action, Undo it, reload the app, and verify the game and remaining Undo history restore exactly once.

### Implementation

- [X] T020 [US4] Record reversible game actions and restore the preceding state in `js/game-state.js`, following `data-model.md` — `Game.Undo history`, `Game.Current turn`, and `Game.Turn history`.
- [X] T021 [US4] Persist and restore the entire active game and Undo history through `js/persistence.js` and `js/app.js`, following `data-model.md` — `Game.Status`, `Game.Current turn`, `Game.Turn history`, `Game.Deck state`, and `Game.Undo history`.
- [X] T022 [US4] Add Undo and previous-player navigation controls that restore scores, card effects, and turn state without duplication in `js/scorecard-ui.js`, following `contracts/scorecard-ui.md`.

**Checkpoint**: The host can correct recent input and recover the active game after reload.

## Phase 7: Polish and Cross-Cutting Validation

**Purpose**: Check the completed user journeys, offline behavior, documentation, and responsive layouts.

- [X] T023 [P] Update `README.md` with the implemented static-app entry point, local run instructions, and manual Score Card mode behavior.
- [X] T024 Run every applicable setup, scoring, card, Undo, reload, responsive, keyboard, and reduced-motion scenario in `specs/001-manual-scorecard/quickstart.md`; fix any mismatch with `spec.md`, `initial_specs/rules.md`, or `contracts/scorecard-ui.md`.
- [X] T025 Verify offline startup and user-visible storage failures in `service-worker.js`, `js/persistence.js`, and `js/app.js`; confirm no runtime dependency or remote gameplay request was introduced.

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies; T001 and T002 may run in parallel.
- **Foundational (Phase 2)**: Depends on Setup. T003 and T004 may run in parallel; T005 depends on the state model from T003; T006 integrates the completed foundations.
- **User Story 1 (Phase 3)**: Depends on the Foundation. Its setup tasks are sequential because they modify the same UI and startup flow.
- **User Story 2 (Phase 4)**: Depends on User Story 1. T010 and T011 may run in parallel; T012 depends on the state and validation APIs; T013 integrates the controls.
- **User Story 3 (Phase 5)**: Depends on User Story 2. T014 and T018 may run in parallel after the core roll flow; T015 and T016 depend on card-resolution behavior; T017 depends on rule outcomes; T019 integrates the visible counters and rankings.
- **User Story 4 (Phase 6)**: Depends on User Story 3 so Undo can restore the full set of card and variant effects.
- **Polish (Phase 7)**: Depends on the desired user stories being complete.

### User Story Dependencies

- **US1**: Starts after the foundational app shell and data model.
- **US2**: Depends on US1 to start a configured game.
- **US3**: Depends on US2 to resolve cards against recorded rolls and Fills.
- **US4**: Depends on US3 to persist and reverse complete card/game transitions.

### Parallel Opportunities

- T001 and T002 operate on separate static shell/PWA files.
- T003 and T004 operate on separate state and rules modules.
- T010 and T011 operate on UI and rules modules after setup is complete.
- T014 and T018 operate on rules and card-counter UI behavior after core scoring is complete.
- T023 can be prepared independently of the final browser-validation run.

## Parallel Example: Foundation

```text
Task: T003 Define game state and validation in js/game-state.js
Task: T004 Implement legal dice scoring in js/game-rules.js
```

## Parallel Example: User Story 2

```text
Task: T010 Render manual card and score-entry controls in js/scorecard-ui.js
Task: T011 Connect score choices to legality checks in js/game-rules.js
```

## Implementation Strategy

### Incremental Delivery

1. Complete Setup and Foundational phases.
2. Complete US1 and verify a valid configured game can start.
3. Complete US2 and verify an ordinary scorecard turn.
4. Complete US3 and verify every card type and selected variant.
5. Complete US4 before treating the first feature as complete; confirm Undo and reload recovery.
6. Run the full quickstart acceptance scenarios and review the diff against the protected rules source.

US1 alone is not a playable MVP. The first useful playable increment is US1 plus the normal-turn flow in US2; the feature is not complete until card resolution and recovery are validated.

## Notes

- Every task uses the required checkbox, sequential ID, optional parallel marker, user-story label where applicable, and concrete file path.
- No automated test framework is added; T024 uses the project's documented browser validation scenarios.
- `initial_specs/rules.md` and `initial_specs/overview.md` are read-only inputs for implementation.
