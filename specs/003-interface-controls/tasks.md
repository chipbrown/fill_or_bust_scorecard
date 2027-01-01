---

description: "Actionable task list for game control refinements"
---

# Tasks: Refine Game Controls

**Input**: Design documents from `/specs/003-interface-controls/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: No automated test tasks were requested. Use the focused browser scenarios in quickstart.md.

**Organization**: Tasks are grouped by user story to preserve independent implementation and validation.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel when dependencies are complete.
- **[Story]**: Maps to US1, US2, US3, or US4.
- Every task includes an exact file path.

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Capture the current interface baseline and protect the existing compact UI behavior.

- [X] T001 Validate the current card, score keyboard, participant entry, completion, and reload behavior from specs/003-interface-controls/quickstart.md against js/scorecard-ui.js, js/game-rules.js, js/game-state.js, and styles.css.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Establish shared legality metadata and persistence compatibility before story work.

**CRITICAL**: No user story work can begin until this phase is complete.

- [X] T002 Extend the score-choice catalog in js/game-rules.js so every choice carries the canonical data-model.md `Score Choice.ID`, `Score Choice.Label`, `Score Choice.Dice values`, `Score Choice.Points`, `Score Choice.Requires Add to Fill`, and `Score Choice.Available` values without removing unavailable choices.
- [X] T003 Update score-choice lookup and selection validation in js/app.js to reject disabled choices before calling game-state actions, using the canonical `Score Choice.Available` from data-model.md.
- [X] T004 Confirm js/persistence.js accepts completed games with optional early-completion metadata and add backward-compatible normalization only if the current restore path rejects absent completion fields, preserving data-model.md `Game.Completion kind` and `Game.Winner IDs`.

**Checkpoint**: Stable complete score-choice data and backward-compatible completion persistence are ready for all user stories.

---

## Phase 3: User Story 1 - Maximize Card and Dice Graphics (Priority: P1) MVP

**Goal**: Make card and score-choice artwork fill its controls while retaining labels and touch safety.

**Independent Test**: At 390-by-844 and 1024-by-768, all eight card graphics and every score choice are fully contained, proportionate, readable, and as large as their grid containers permit.

### Implementation for User Story 1

- [X] T005 [US1] Restructure card-choice markup in js/scorecard-ui.js around the data-model.md `Card Choice.Artwork`, `Card Choice.Label`, `Card Choice.Deck count`, and `Card Choice.Graphic area` boundaries.
- [X] T006 [US1] Expand the card grid to fill the available turn body and size card artwork by each container in styles.css while preserving multiple balanced rows at phone and tablet breakpoints.
- [X] T007 [US1] Add dice-artwork wrappers and combination-specific sizing in js/scorecard-ui.js for single, triple, pair, and two-row straight choices, preserving the stable data-model.md `Score Choice.Dice values`.
- [X] T008 [US1] Enlarge score-choice artwork and adjust score-grid row sizing in styles.css without clipping the point label or reducing 44-point touch targets.
- [X] T009 [US1] Validate 80% card graphic-area usage, aspect ratio, label visibility, straight containment, and no page overflow at both target viewports using specs/003-interface-controls/quickstart.md.

**Checkpoint**: User Story 1 provides the independently visible graphics MVP.

---

## Phase 4: User Story 2 - Keep Unavailable Dice Inputs Visible (Priority: P1)

**Goal**: Keep the entire score keyboard stable and grey unavailable choices instead of removing them.

**Independent Test**: Start with six dice, reduce and restore remaining dice, and verify all score buttons retain order while unavailable buttons are greyed, disabled, and inaccessible to activation.

### Implementation for User Story 2

- [X] T010 [US2] Render the complete fixed-order choice catalog in js/scorecard-ui.js rather than the filtered legal-choice list, preserving data-model.md `Score Choice.ID` as the stable identity.
- [X] T011 [US2] Add native disabled and unavailable-state accessibility attributes to score buttons in js/scorecard-ui.js using the data-model.md `Score Choice.Available` field.
- [X] T012 [US2] Add clear greyed-out appearance and disabled focus/hover behavior for unavailable score choices in styles.css.
- [X] T013 [US2] Ensure disabled Add to Fill choices remain visible when the option is off and that availability updates do not mutate pending dice in js/scorecard-ui.js and js/app.js.
- [X] T014 [US2] Validate stable ordering, repeated available/unavailable transitions, keyboard non-activation, and straight/Add to Fill disabled states using specs/003-interface-controls/quickstart.md.

**Checkpoint**: The score keyboard remains complete and stable through every turn state.

---

## Phase 5: User Story 3 - Use One Participant Entry Field (Priority: P2)

**Goal**: Replace separate player and team controls with one "New Player/Team" entry flow.

**Independent Test**: Add multiple participants through one labeled field, verify uniqueness/favorite/order behavior, and start a game where every entry acts as one scoring participant.

### Implementation for User Story 3

- [X] T015 [US3] Remove the team-specific label, input, button, and layout slot from setup rendering in js/scorecard-ui.js while retaining the data-model.md `Participant Entry.Name` and `Participant Entry.Selected participant` behavior.
- [X] T016 [US3] Rename the remaining field and accessible label to "New Player/Team" and keep Add as the single creation action in js/scorecard-ui.js.
- [X] T017 [US3] Remove team-specific event handling and use the unified add-player flow for all entries in js/app.js, preserving the canonical `Participant Entry.Existing saved-player match` validation.
- [X] T018 [US3] Simplify participant-entry grid sizing in styles.css for the single field and Add control at phone and tablet widths.
- [X] T019 [US3] Validate the exact one-field requirement, duplicate-name error, saved selection, favorite/order behavior, and game start using specs/003-interface-controls/quickstart.md.

**Checkpoint**: Setup uses one participant entry flow without losing existing player or participant behavior.

---

## Phase 6: User Story 4 - End a Game Early (Priority: P2)

**Goal**: Add a confirmation-gated early completion that preserves banked scores and displays ties.

**Independent Test**: From pending points at risk, cancel End Game with no state change, then confirm and verify completed standings use banked scores only, tie correctly, and survive reload.

### Implementation for User Story 4

- [X] T020 [US4] Add an early-completion transition in js/game-state.js that validates active/showdown status and implements data-model.md `Early End Request.Confirm action` without banking or mutating unfinished turn effects.
- [X] T021 [US4] Populate the canonical data-model.md `Game.Status`, `Game.Completion kind`, `Game.Winner ID`, `Game.Winner IDs`, and `Game.Current turn` completion fields during early completion in js/game-state.js.
- [X] T022 [US4] Add the End Game action to the game-details secondary surface in js/scorecard-ui.js and place it away from score and Undo controls.
- [X] T023 [US4] Add native confirmation dialog content with explicit points-at-risk warning, Cancel, and Confirm actions in js/app.js using the existing dialog shell in index.html.
- [X] T024 [US4] Wire opening/cancel/confirm behavior in js/app.js so data-model.md `Early End Request.Requested state` and `Early End Request.Cancel action` remain presentation-only until confirmation.
- [X] T025 [US4] Render unique-winner and tied-winner completion headings and standings in js/scorecard-ui.js using data-model.md `Final Standing.Placement` and `Final Standing.Winner status`.
- [X] T026 [US4] Add concise completion and tie styling plus visually secondary End Game styling in styles.css.
- [X] T027 [US4] Validate cancellation state equivalence, confirmation, banked-score-only final standings, tied winners, New Game, Vengeance/showdown state safety, and reload persistence using specs/003-interface-controls/quickstart.md.

**Checkpoint**: Early completion is deliberate, tie-aware, persisted, and independent from normal scoring.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Verify compatibility, accessibility, viewport safety, and offline delivery.

- [X] T028 [P] Audit card and score-choice resizing at target and constrained viewports in styles.css and correct overflow or distorted artwork without changing action labels in js/scorecard-ui.js.
- [X] T029 [P] Audit native disabled semantics, focus order, confirmation focus return, live announcements, and reduced motion across js/app.js, js/scorecard-ui.js, index.html, and styles.css.
- [X] T030 Run the full first-pass scoring, card, Bust, Undo, previous-turn, card-counter, and persistence regressions in specs/001-manual-scorecard/quickstart.md.
- [X] T031 Run all scenarios in specs/003-interface-controls/quickstart.md and correct remaining mismatches in js/game-rules.js, js/game-state.js, js/app.js, js/scorecard-ui.js, and styles.css.
- [X] T032 Advance `CACHE_NAME` and cached asset references in service-worker.js after final UI changes, then validate offline reload with the completed and active game states.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies.
- **Foundational (Phase 2)**: Depends on Setup and blocks all user stories.
- **User Story 1 (Phase 3)**: Depends on Foundational and is the visual MVP.
- **User Story 2 (Phase 4)**: Depends on the canonical score-choice catalog from Foundational; it can follow US1 or proceed in parallel with coordinated edits to scorecard-ui.js.
- **User Story 3 (Phase 5)**: Depends on Foundational and is otherwise independent.
- **User Story 4 (Phase 6)**: Depends on Foundational; state transition must precede dialog wiring and completion rendering.
- **Polish (Phase 7)**: Depends on all user stories intended for release.

### User Story Dependencies

- **US1 (P1)**: No other story dependency; complete first for the MVP.
- **US2 (P1)**: Depends only on the shared score-choice catalog; coordinate shared UI files with US1.
- **US3 (P2)**: Independent from active-game stories after Foundation.
- **US4 (P2)**: No presentation dependency on US1-US3; game-state tasks must precede UI and validation tasks.

### Within Each Story

- Data/rule behavior precedes rendering where applicable.
- Rendering precedes styles.
- Interaction wiring precedes browser validation.
- Each final story task is its independent quickstart checkpoint.

## Parallel Opportunities

- T028 and T029 can run in parallel as separate viewport and accessibility audits, coordinating any edits to shared files.
- US3 can proceed in parallel with US1 and US2 because setup entry edits are isolated from active-turn rendering.
- US4 state work can begin alongside presentation stories after Foundation, with T023-T027 following T020-T021.
- T032 must wait until all cached assets and references are final.

## Parallel Example: User Story 1

```text
After T005 and T007:
Task A: Card grid and card artwork sizing in styles.css (T006)
Task B: Score-choice dice artwork sizing in styles.css (T008)
Coordinate these in one styles.css review before T009.
```

## Parallel Example: User Story 2

```text
After Foundation:
Task A: Complete fixed catalog rendering in js/scorecard-ui.js (T010-T011)
Task B: Disabled visual treatment in styles.css (T012)
Then integrate availability transitions and validate (T013-T014).
```

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Setup and Foundation.
2. Complete US1 artwork sizing.
3. Stop and validate both target viewports and all choice types.
4. Review the visual result before adding control-state changes.

### Incremental Delivery

1. Deliver US1 large card/dice graphics.
2. Add US2 stable disabled score choices.
3. Add US3 unified participant entry.
4. Add US4 confirmed early completion and ties.
5. Complete cross-cutting regressions, accessibility, and offline validation.

## Notes

- Do not alter `initial_specs/rules.md` or scoring values.
- Unavailable buttons remain part of the catalog and are never filtered from rendering.
- Canceling End Game must not mutate or re-save game state.
- Early completion never banks points at risk.
- No dependency, framework, build step, telemetry, or remote service is introduced.
