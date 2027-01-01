# Feature Specification: Refine Game Controls

**Feature Branch**: `003-interface-controls` (feature identifier; no Git branch was created)

**Created**: 2026-12-31

**Status**: Draft

**Input**: User description: "refine interface to make the card graphics and dice fill their containers, cards grid should fills the available space with multiple rows to make the card graphics as large as possible. Dice input buttons should grey out when not available rather than disapear. We need an option to end the game early. Please remove the Team Name input and change the "New Player" input to "New Player/Team"."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Maximize Card and Dice Graphics (Priority: P1)

A player sees large, clear card and die artwork during setup and active play so choices are easy to recognize at a glance and by touch.

**Why this priority**: Card and dice choices are the primary visual controls used throughout play; clearer graphics reduce selection mistakes and time spent scanning.

**Independent Test**: At the target phone and tablet sizes, inspect card selection and scoring controls and verify the artwork expands within every button while the complete choice remains visible and touch-safe.

**Acceptance Scenarios**:

1. **Given** the host is choosing a physical card, **When** the card grid is displayed, **Then** the grid fills the available play area with balanced rows and card graphics are enlarged as much as possible without clipping labels or controls.
2. **Given** different card types share the grid, **When** the viewport changes between phone portrait and tablet landscape, **Then** cards resize consistently and retain recognizable proportions without distortion.
3. **Given** the player is choosing a scoring combination, **When** the score-input grid is displayed, **Then** the dice artwork occupies the available button space as fully as readability permits.
4. **Given** a compact, narrow, or enlarged-text viewport, **When** graphics cannot grow further safely, **Then** the interface preserves accessible touch targets and readable scores rather than clipping or overlapping artwork.

---

### User Story 2 - Keep Unavailable Dice Inputs Visible (Priority: P1)

A player sees the full score-input layout throughout the turn, with impossible choices visibly disabled instead of removed.

**Why this priority**: A stable keyboard prevents visual jumping and helps players understand which combinations exist even when the remaining dice make them temporarily unavailable.

**Independent Test**: Begin with six available dice, record several dice combinations, and verify unavailable score buttons remain in their original positions and become visibly greyed out and non-interactive.

**Acceptance Scenarios**:

1. **Given** a score-input state with fewer than the dice required for a combination, **When** the legal choices update, **Then** that combination remains visible but is greyed out and cannot be selected.
2. **Given** Add to Fill is disabled, **When** the score input is shown, **Then** the 1+4 and 2+3 choices remain visible in their established positions and are disabled.
3. **Given** pending scoring dice reduce the remaining dice for the current throw, **When** the player removes a pending set, **Then** the previously unavailable choices become available again in place without changing the grid order.
4. **Given** a score choice is unavailable, **When** a keyboard or screen-reader user encounters it, **Then** its label and unavailable state are still communicated.

---

### User Story 3 - Use One Participant Entry Field (Priority: P2)

A host adds either a player or a team through one clearly labeled entry flow instead of maintaining separate player and team inputs.

**Why this priority**: Removing duplicate entry paths shortens setup and reduces confusion without changing participant order or game behavior.

**Independent Test**: Add an individual-style name and a team-style name through the single field, select them for a game, and verify both participate normally in play order.

**Acceptance Scenarios**:

1. **Given** the new-game screen, **When** the host views participant entry, **Then** one field is labeled "New Player/Team" and no separate Team Name input is present.
2. **Given** the host enters a participant name and selects Add, **When** the name is valid and unique for the relevant saved list, **Then** it becomes available for selection and is added to the current play order according to the existing setup behavior.
3. **Given** a participant name is already selected or saved, **When** the host attempts to add a conflicting name, **Then** the existing validation and error behavior remains clear.
4. **Given** a team participates in a game, **When** play begins, **Then** it behaves like one scoring participant and is not split into separate players.

---

### User Story 4 - End a Game Early (Priority: P2)

A host can deliberately finish an active game before the target score or normal end condition is reached.

**Why this priority**: Real games may be interrupted or called early, and the host needs a clear, recoverable way to leave the active-game state.

**Independent Test**: During an active turn, request an early end, cancel the confirmation, request it again, confirm, and verify the final score view reflects the permanent banked scores without applying or losing pending turn points.

**Acceptance Scenarios**:

1. **Given** an active game, **When** the host chooses End Game, **Then** the app presents a confirmation that ending early ignores unbanked points at risk.
2. **Given** the early-end confirmation is open, **When** the host cancels, **Then** the game remains active and the current card, turn, pending state, and Undo history remain unchanged.
3. **Given** the early-end confirmation is open, **When** the host confirms, **Then** the game is marked complete and displays final standings based only on permanently banked scores.
4. **Given** participants are tied for the highest banked score, **When** the game ends early, **Then** the app shows the tie rather than inventing a unique winner.
5. **Given** the host ends the game early, **When** the completed-game screen appears, **Then** a New Game action remains available.

---

### Edge Cases

- The card grid must support all eight card choices without allowing labels or graphics to overlap at the narrowest supported phone width.
- Score buttons include single-die, triple-die, straight, and Add to Fill combinations with different graphic widths; all must retain stable grid positions.
- A straight remains visible with its two-row dice arrangement while disabled when fewer than six dice are available.
- Disabled buttons must not be activatable by touch, pointer, keyboard, or programmatic activation through the normal interface.
- A score button can become available or unavailable repeatedly during one throw without causing pending scoring data to change.
- End Game must remain distinct from undoing a turn or starting a new game so it is not accidentally used during routine recovery.
- Ending during Vengeance resolution, a pending dice entry, or Show-Down must use the saved permanent scores and must not apply any unfinished turn effect.
- Closing or reloading the app after normal completion or early completion must not reopen the turn as active.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Card-selection graphics MUST expand to use the available width and height of each card-choice container while preserving the artwork's aspect ratio.
- **FR-002**: The card-selection grid MUST fill the available play area with balanced multiple rows and MUST make the graphics as large as the current viewport and readable labels allow.
- **FR-003**: Card graphics, labels, and score buttons MUST remain fully visible and touch-safe on phone portrait and tablet landscape.
- **FR-004**: Dice graphics within every available score-input button MUST expand to fill the usable interior space without distortion or overlap.
- **FR-005**: The score-input layout MUST render the complete established set of score choices in a stable order for every turn state.
- **FR-006**: Score choices that cannot currently be entered MUST remain visible in place, be clearly greyed out, and be non-activatable.
- **FR-007**: The 1+4 and 2+3 Add to Fill choices MUST remain visible and disabled whenever Add to Fill is unavailable.
- **FR-008**: The score-input interface MUST communicate disabled state through both visual treatment and accessibility state.
- **FR-009**: The setup screen MUST provide one participant field labeled "New Player/Team".
- **FR-010**: The setup screen MUST remove the separate Team Name field while preserving the ability to add and play an entry as a single scoring participant.
- **FR-011**: Existing saved-player selection, play-order controls, uniqueness checks, and participant game behavior MUST continue to work with the unified entry field.
- **FR-012**: Every active game MUST provide an End Game action in a secondary or confirmation-gated location that is visually distinct from Undo and turn-ending score actions.
- **FR-013**: Choosing End Game MUST require confirmation before changing game status.
- **FR-014**: Canceling End Game MUST leave the complete active game state, pending turn state, points at risk, and Undo history unchanged.
- **FR-015**: Confirming End Game MUST mark the game complete, retain permanently banked scores, and exclude unfinished or unbanked turn points from final standings.
- **FR-016**: Early completion MUST show tied highest scores as a tie and MUST preserve the existing New Game path.
- **FR-017**: Completed early-ending state MUST survive reload through the existing game persistence behavior.

### Key Entities

- **Card Choice**: A selectable physical card represented by artwork, label, and deck information within a responsive grid.
- **Score Choice**: A stable keyboard item representing a dice combination, points, legality state, and accessible disabled state.
- **Participant Entry**: The single name-based setup input used to create a player or team as one scoring participant.
- **Early End Request**: A confirmation step that either preserves the active game or transitions it to a completed state using permanent scores only.
- **Final Standing**: A participant's permanently banked score and tie-aware placement after normal or early completion.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: At 390-by-844 phone portrait and 1024-by-768 tablet landscape, all eight card choices fit in the play area without clipped artwork or hidden labels and use at least 80% of their choice container's available graphic area.
- **SC-002**: At those target viewports, the straight and all other score-input graphics remain recognizable, proportional, and fully contained while all primary score choices stay within the active play surface.
- **SC-003**: 100% of unavailable score combinations remain visible in their original position and cannot be activated by touch or keyboard.
- **SC-004**: The setup screen contains exactly one participant-entry field labeled "New Player/Team" and zero fields labeled Team Name.
- **SC-005**: A host can add, select, and start a game with a player or team through the unified field without needing a second participant-type entry control.
- **SC-006**: 100% of attempted early ends remain reversible until the host confirms, with no score, turn, or Undo state changing on cancel.
- **SC-007**: After an early end is confirmed, the completed standings match the permanently banked scores, exclude points at risk, display ties, and remain completed after reload.
- **SC-008**: End Game is reachable within two interactions from an active game and cannot be mistaken for a score action because it uses a labeled secondary control and explicit confirmation.

## Assumptions

- Early completion is a deliberate administrative action, not a gameplay rule or a scoring event.
- Final standings use permanently banked scores only; unfinished current-turn points, bonuses, penalties, and Vengeance effects are not applied when ending early.
- The completed-game presentation supports tied placement even if exactly one participant currently has the highest score in the normal target-based flow.
- The unified "New Player/Team" field preserves existing saved-player and participant behavior; this feature does not add player editing, team rosters, or completed-game history management.
- "Unavailable" includes score combinations made impossible by remaining dice and optional rules currently turned off.
- Graphic enlargement must preserve the existing compact single-screen priority and never require clipped or overlapping controls.
