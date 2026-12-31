---

description: "Actionable task list for the compact single-screen interface"
---

# Tasks: Compact Single-Screen Play

**Input**: Design documents from `/specs/002-compact-interface/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: No automated test tasks were requested. Use the focused browser validation scenarios in quickstart.md.

**Organization**: Tasks are grouped by user story so each story can be implemented and validated as an independent increment.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel when its stated dependencies are complete.
- **[Story]**: Maps the task to a user story (US1, US2, US3, or US4).
- Exact file paths are included in every implementation task.

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Establish the current UI baseline and validation target before changing presentation.

- [X] T001 Run the baseline setup and active-turn flows from specs/002-compact-interface/quickstart.md at 390-by-844 and 1024-by-768, and record any existing clipped controls or page-scrolling blockers against index.html, styles.css, and js/scorecard-ui.js.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Add shared responsive-surface and focus foundations without changing gameplay state.

**CRITICAL**: No user story work can begin until this phase is complete.

- [X] T002 Extend the panel shell in index.html with explicit close/backdrop hooks, secondary-surface semantics, and a place for an on-demand game-details panel.
- [X] T003 Add ephemeral secondary-surface, trigger-reference, and responsive-mode state handling in js/app.js, preserving the data-model.md `Secondary Surface.Trigger reference` and `Secondary Surface.Visibility` rules.
- [X] T004 Add shared focus capture/return and Escape-to-close behavior for side surfaces in js/app.js so the data-model.md `Secondary Surface.Return focus reference` and closed-surface tab-order constraints are enforced.
- [X] T005 Add compact layout tokens, touch-target safeguards, responsive panel states, and reduced-motion-safe rules in styles.css without changing game colors or action semantics.

**Checkpoint**: The page has stable responsive surface controls and focus infrastructure; gameplay modules and persisted state remain unchanged.

---

## Phase 3: User Story 1 - Play a Complete Turn Without Scrolling (Priority: P1) MVP

**Goal**: Put every action needed for the current turn step on one compact, usable play surface.

**Independent Test**: At 390-by-844 and 1024-by-768, select a card, add and remove scores, commit a roll, complete a Fill, Stop, Bust, and Undo without an essential control being clipped or the page requiring scrolling in a typical scoring state.

### Implementation for User Story 1

- [X] T006 [US1] Refactor the active-game markup in js/scorecard-ui.js so the data-model.md `Play Surface.Current game state`, `Play Surface.Turn step`, and `Play Surface.Available actions` are rendered as one current-step surface.
- [X] T007 [US1] Compact the card-choice markup and accessible labels in js/scorecard-ui.js so every physical card remains selectable within the target-height and one-viewport scrolling requirement.
- [X] T008 [US1] Rework pending-set, scored-dice, and score-choice markup in js/scorecard-ui.js to use the data-model.md `Play Surface.Scored dice groups` while retaining all existing action data attributes and accessible names.
- [X] T009 [US1] Render score-entry, Commit/Roll, Stop, Bust, Undo, previous-turn, and Fill-continuation controls in the same play surface in js/scorecard-ui.js, showing only actions valid for the current turn step.
- [X] T010 [US1] Replace the permanent turn-summary column with collapsed or on-demand turn information in js/scorecard-ui.js so it no longer consumes active play space.
- [X] T011 [US1] Add phone-portrait sizing, compact card grids, score-choice grouping, internal fallback scrolling, and current-step action placement in styles.css.
- [X] T012 [US1] Add tablet-landscape play-surface sizing in styles.css so a typical scoring state fits at 1024-by-768 with a stable reserved leaderboard column.
- [X] T013 [US1] Preserve focus on the equivalent scoring, card, or action control after each render in js/app.js and fall back to the play surface only when that action is no longer available.
- [X] T014 [US1] Validate the compact active-scoring, card-choice, Fill, Stop, Bust, and Undo scenarios in specs/002-compact-interface/quickstart.md and correct any clipping or required page scrolling in js/scorecard-ui.js and styles.css.

**Checkpoint**: User Story 1 is independently playable and forms the MVP compact turn experience.

---

## Phase 4: User Story 2 - Keep the Score Hierarchy Visible and Concise (Priority: P1)

**Goal**: Make participant, scores, card requirements, and next actions recognizable at a glance.

**Independent Test**: In each active turn state, a user can identify the participant, banked score, points at risk, target/showdown status, active card requirement, and next available actions without repeated instructional paragraphs.

### Implementation for User Story 2

- [X] T015 [US2] Compact the participant, score, position, target, and Show-Down header into a single data-model.md `Play Surface.Status summary` in js/scorecard-ui.js.
- [X] T016 [US2] Render the active card identity, image, and current constraint/progress as the concise data-model.md `Play Surface.Active card summary` in js/scorecard-ui.js.
- [X] T017 [US2] Remove or collapse repeated action instructions, verbose roll explanations, and nonessential status prose in js/scorecard-ui.js while retaining concise reasons for unavailable actions.
- [X] T018 [US2] Shorten visible action labels and complete their accessible names for icon or abbreviated controls in js/scorecard-ui.js in accordance with specs/002-compact-interface/contracts/compact-scorecard-ui.md.
- [X] T019 [US2] Add compact score/status typography, truncation or wrapping safeguards for long values, and non-color-only disabled states in styles.css.

**Checkpoint**: User Story 2 presents a concise, scannable hierarchy on top of the usable play surface.

---

## Phase 5: User Story 3 - Use Side Drawers for Secondary Game Information (Priority: P2)

**Goal**: Keep leaderboard, card counter, turn history, rules, and game options available without permanently occupying play space.

**Independent Test**: Open and close leaderboard, card counter, and game details on phone and tablet, including participant expansion and orientation changes, then confirm focus returns correctly and gameplay/Undo state is unchanged.

### Implementation for User Story 3

- [X] T020 [US3] Add a compact game-details trigger and side-surface container to index.html using the data-model.md `Secondary Surface.Kind` contract.
- [X] T021 [US3] Render turn sequence, roll history, selected game options, and concise rule guidance as an on-demand read-only details view in js/scorecard-ui.js, backed by the data-model.md `Secondary Surface.Content source`.
- [X] T022 [US3] Change leaderboard rendering in js/scorecard-ui.js to keep the data-model.md `Leaderboard Presentation.Always-visible summary` visible and put the `Leaderboard Presentation.Expanded detail` fields in independently expandable disclosures managed by the ephemeral `Leaderboard Presentation.Expanded participant set`.
- [X] T023 [US3] Compact card-counter rendering in js/scorecard-ui.js while preserving totals, played/remaining counts, shuffle action, mismatch warning, and read-only game-state behavior.
- [X] T024 [US3] Implement open/close behavior for leader, counter, and game-details surfaces in js/app.js, with focus movement, trigger restoration, and no gameplay action or Undo mutation.
- [X] T025 [US3] Reconcile surface openness during resize/orientation changes in js/app.js so hidden controls are removed from the focus order and tablet always-visible leaderboard state is preserved.
- [X] T026 [US3] Style phone side drawers, backdrops, close controls, expanded details, and safe scroll regions in styles.css.
- [X] T027 [US3] Style tablet-landscape leaderboard columns and non-destructive counter/details overlays in styles.css without reducing the primary play surface below its target width.
- [X] T028 [US3] Validate phone drawer focus, tablet layout, per-player disclosure, game-details access, card shuffle, orientation changes, and unchanged gameplay state using specs/002-compact-interface/quickstart.md.

**Checkpoint**: Secondary information is on demand, keyboard-safe, and does not change or obstruct active gameplay.

---

## Phase 6: User Story 4 - Compact Setup Without Losing Clarity (Priority: P2)

**Goal**: Prioritize participants, order, target, and Start while keeping optional rules concise and available.

**Independent Test**: At phone and tablet sizes, add players/teams, reorder participants, change a target, expand/collapse rules, and start a game without a promotional block or always-expanded rule descriptions in the main setup flow.

### Implementation for User Story 4

- [X] T029 [US4] Remove the setup hero and lead directly into game configuration in js/scorecard-ui.js, retaining the data-model.md `Setup Presentation.Player-selection list` and `Setup Presentation.Play-order list`.
- [X] T030 [US4] Compact saved-player, favorite, add-player/team, selection, reorder, and remove controls in js/scorecard-ui.js without changing their existing action identifiers or participant validation.
- [X] T031 [US4] Wrap optional rules and their descriptions in a concise disclosure in js/scorecard-ui.js, rendering the data-model.md `Setup Presentation.Options summary` while preserving the enabled/default values.
- [X] T032 [US4] Add compact phone/tablet setup grids, sticky-or-prominent Start placement, and safe scrolling for long player lists in styles.css.
- [X] T033 [US4] Preserve the data-model.md `Setup Presentation.Disclosure state` across setup rerenders in js/app.js without persisting it to local storage or altering rule values.
- [X] T034 [US4] Validate add/remove, favorite, reorder, target, rule disclosure, Start availability, and rerender behavior using specs/002-compact-interface/quickstart.md.

**Checkpoint**: Setup is shorter and clearer while all existing participant and rule behavior remains intact.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Verify edge cases, accessibility, responsive fallbacks, and offline delivery across every story.

- [X] T035 [P] Audit long participant names, large scores, increased text size, and sub-target viewport behavior in styles.css and js/scorecard-ui.js so optional information yields before essential actions.
- [X] T036 [P] Audit keyboard order, visible focus, accessible names, disabled explanations, live announcements, and reduced motion across index.html, js/app.js, js/scorecard-ui.js, and styles.css.
- [X] T037 Run the gameplay regression scenarios from specs/001-manual-scorecard/quickstart.md to confirm compact rendering did not change scoring, card resolution, persistence, Undo, or previous-turn behavior in js/game-state.js and js/persistence.js.
- [X] T038 Run every scenario in specs/002-compact-interface/quickstart.md at the two target viewports and correct remaining failures in index.html, styles.css, js/app.js, and js/scorecard-ui.js.
- [X] T039 Advance `CACHE_NAME` in service-worker.js after final asset changes so installed PWAs receive the updated HTML, CSS, and UI modules.
- [X] T040 Confirm the completed layout remains dependency-free and update the feature description in README.md with the compact play-surface and on-demand-detail behavior.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies.
- **Foundational (Phase 2)**: Depends on Phase 1 and blocks all user stories.
- **User Story 1 (Phase 3)**: Depends on Foundational completion and is the MVP.
- **User Story 2 (Phase 4)**: Depends on Foundational completion and integrates with the compact play surface established by User Story 1.
- **User Story 3 (Phase 5)**: Depends on Foundational completion; it can be developed after the play-surface shell exists.
- **User Story 4 (Phase 6)**: Depends on Foundational completion and is otherwise independent of active-game drawer work.
- **Polish (Phase 7)**: Depends on all user stories intended for the release.

### User Story Dependencies

- **US1 (P1)**: No dependency on another user story; complete and validate first as the MVP.
- **US2 (P1)**: Depends on the US1 primary surface to avoid duplicating competing hierarchy.
- **US3 (P2)**: Depends on the foundational panel shell and focus handling; it can proceed in parallel with US2 after US1 establishes the active-page structure.
- **US4 (P2)**: Depends on Foundational focus/state handling but is independent of active-game stories and can proceed in parallel after the foundation.

### Within Each User Story

- Render/structure tasks precede dependent styling tasks.
- Interaction state tasks preserve the existing action names and gameplay contracts.
- Browser validation is the final task in each story.

## Parallel Opportunities

- T035 and T036 can run in parallel because they target different audit concerns, although any resulting edits must avoid file conflicts.
- After Foundational completion, US4 can proceed in parallel with US1 because setup rendering is isolated from active-turn rendering.
- After US1 establishes the active-game surface, US2 and US3 can be split across hierarchy and secondary-panel work, coordinating edits to shared js/scorecard-ui.js and styles.css.
- T037 and documentation-only review in T040 can begin after functional work stabilizes, while T039 must wait until all cached assets are final.

## Parallel Example: User Story 1

```text
After T006-T010:
Task A: Add phone-portrait compact rules in styles.css (T011)
Task B: Add tablet-landscape compact rules in styles.css (T012)
These should be coordinated in one styles.css edit or reviewed sequentially to avoid overlapping media-query edits.

After T011-T013:
Task: Validate the complete compact turn flow using quickstart.md (T014)
```

## Parallel Example: User Stories 2-4

```text
After US1 and Foundational:
Developer A: User Story 2 hierarchy tasks
Developer B: User Story 3 drawer tasks
Developer C: User Story 4 setup tasks

Shared-file edits in js/scorecard-ui.js and styles.css must be merged in small story-level batches.
```

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1 and the blocking Foundational phase.
2. Complete all US1 tasks.
3. Stop and validate the full turn at 390-by-844 and 1024-by-768.
4. Ship or review the compact active-play surface before adding secondary presentation work.

### Incremental Delivery

1. Deliver US1 as the single-screen play MVP.
2. Add US2 for a clearer score/card hierarchy.
3. Add US3 for on-demand secondary information and drawers.
4. Add US4 for compact setup.
5. Finish with cross-cutting viewport, accessibility, regression, and PWA-cache validation.

## Notes

- [P] marks only tasks that can proceed independently at the point listed.
- [Story] labels provide traceability to the approved user stories.
- Do not modify scoring, card effects, local-storage formats, Undo state, or `initial_specs/rules.md` in this feature.
- Every story's final task is a browser validation checkpoint from quickstart.md.
- Avoid adding a framework, build system, dependency, telemetry, or remote service.
