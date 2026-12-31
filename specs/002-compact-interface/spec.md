# Feature Specification: Compact Single-Screen Play

**Feature Branch**: `002-compact-interface` (feature identifier; no Git branch was created)

**Created**: 2026-12-30

**Status**: Draft

**Input**: User description: "This project has had one pass through spec kit, help me walk through a second pass. The functionality seems to work, the interface is bulky and verbose. Look at initial_specs/overview.md for layout guidance. The goal is to keep as much of the interface on a single screen."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Play a Complete Turn Without Scrolling (Priority: P1)

A player keeps the current participant, active card, score state, scored dice, scoring controls, and turn actions together so a normal turn can be played without moving away from the main play area.

**Why this priority**: Minimizing scrolling and visual hunting keeps the physical game moving and is the primary goal of this pass.

**Independent Test**: At the target phone-portrait and tablet-landscape sizes, perform card selection, score entry, roll commitment, Fill continuation, Stop, and Bust while keeping every control needed for the current step visible without page scrolling.

**Acceptance Scenarios**:

1. **Given** an active Score Card turn on phone portrait, **When** the player is choosing a card, **Then** all currently available card choices can be viewed and selected with at most one viewport of vertical scrolling.
2. **Given** a card is active, **When** the player enters scoring dice, **Then** the current player, active card, points at risk, available-dice state, scored-dice area, legal score choices, and available turn actions occupy one primary play surface with no required page scrolling at the target viewport.
3. **Given** the player has completed a Fill, **When** continuation or stopping is allowed, **Then** the resulting choice is presented as an immediate compact action area rather than as a separate explanatory panel.
4. **Given** the player is using a small phone or increased text size, **When** all controls cannot safely fit at once, **Then** scoring controls remain readable and touchable while optional information moves to a secondary surface before essential controls are clipped or hidden.

---

### User Story 2 - Keep the Score Hierarchy Visible and Concise (Priority: P1)

A player can identify whose turn it is, their current score, points at risk, target status, and the active card immediately without reading long headings, instructions, or repeated labels.

**Why this priority**: Core state must remain prominent even as the interface becomes smaller.

**Independent Test**: Show each turn state and verify a user can identify the participant, score, at-risk points, active card, and next available actions at a glance.

**Acceptance Scenarios**:

1. **Given** any active turn, **When** the main game screen appears, **Then** the current participant name and banked score are the most prominent identity information and the points-at-risk value is adjacent.
2. **Given** target and Show-Down information is relevant, **When** the turn view is rendered, **Then** it is shown as a short status label rather than a paragraph or dedicated panel.
3. **Given** an active card, **When** its requirements are in effect, **Then** the card identity and only the current constraint or progress are visible beside the play controls.
4. **Given** explanatory copy would repeat the meaning of a control or status, **When** the control is already clear, **Then** the repeated copy is omitted and the control keeps a concise accessible name.

---

### User Story 3 - Use Side Drawers for Secondary Game Information (Priority: P2)

A host opens the leaderboard, card counter, turn list, rules, and game options only when needed, while the normal play area stays focused on the current turn.

**Why this priority**: Secondary information is useful but currently competes with the actions needed to score the turn.

**Independent Test**: Open and close each secondary view on phone and tablet, verify it does not obscure an essential control while being used, and return to the same turn state without changing gameplay.

**Acceptance Scenarios**:

1. **Given** phone portrait, **When** the host opens the leaderboard or card counter, **Then** it uses an off-canvas drawer or equivalent overlay with a clear close action and restores the previous play view when closed.
2. **Given** tablet landscape, **When** the leaderboard is visible, **Then** it uses the reserved left column without reducing the primary play area below usability; detailed player statistics remain collapsible.
3. **Given** tablet landscape with the card counter open, **When** the available width is insufficient for all surfaces, **Then** the counter temporarily replaces or overlaps the nonessential portion of the layout rather than shrinking scoring controls.
4. **Given** turn history or explanatory help is opened, **When** the host closes it, **Then** the active turn, focus location, and game state are preserved.

---

### User Story 4 - Compact Setup Without Losing Clarity (Priority: P2)

A host configures a new game using grouped, collapsible sections so player selection and the primary start action are easier to reach.

**Why this priority**: Setup may scroll by design, but it should avoid large promotional and explanatory blocks before the actual configuration.

**Independent Test**: Configure at least two players, target, and rule options on phone and tablet, then start a game without needing to navigate through unrelated content.

**Acceptance Scenarios**:

1. **Given** the new-game screen, **When** it first appears, **Then** player selection and play order are presented before optional rule descriptions.
2. **Given** saved players and a selected play order, **When** the host adds or removes participants, **Then** both areas remain compact and reorder controls stay adjacent to the affected participant.
3. **Given** optional rules, **When** they are not being reviewed, **Then** they are grouped into a collapsible section with concise labels and current enabled/default states.
4. **Given** a host chooses a target and options, **When** the minimum participants are selected, **Then** the Start action remains easy to find without requiring review of descriptive instructional text.

---

### Edge Cases

- A participant name, card status, or score may wrap or become unusually long; essential values must remain readable without pushing the active controls out of reach.
- A small viewport may have insufficient height for every scoring choice; essential controls must scroll within the play surface rather than the entire page whenever practical.
- The on-screen keyboard may reduce the usable viewport during player or target entry on setup screens.
- Leaderboard and card-counter drawers must not leave essential controls hidden after they close or after the viewport orientation changes.
- Disabled actions must remain visibly distinct and retain their concise reason when the reason is needed to understand the current turn.
- Increased text size and reduced-motion preferences must preserve the compact hierarchy without relying on animation or color alone.
- The compact presentation must handle every existing card state, including Vengeance, Double Trouble progress, Must Bust, No Dice, and Fill-complete actions.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The active-game view MUST prioritize a single primary play surface containing current participant, banked score, points at risk, active card, scored dice, legal scoring choices, and current-step actions.
- **FR-002**: Repeated labels, instructional paragraphs, the promotional setup hero, and the persistent turn-summary panel MUST be removed, collapsed, or moved to secondary information when they do not change the user's available action.
- **FR-003**: The primary turn actions MUST use short, unambiguous labels that preserve their existing meanings and MUST remain distinguishable by text and state rather than color alone.
- **FR-004**: At the supported target layouts, the controls needed for the current turn step MUST remain visible together wherever the content permits, with optional details yielding space before essential controls.
- **FR-005**: The active phone-portrait experience MUST use a compact top status area, a full-width play surface, and an off-canvas or equivalent secondary-information surface for the leaderboard and card counter.
- **FR-006**: The active tablet-landscape experience MUST keep the leaderboard in a left column when space is available, prioritize a stable-width play area, and show the card counter as a non-destructive overlay or temporary column.
- **FR-007**: The leaderboard MUST show rank/order, participant, score, and current-player state by default; detailed statistics MUST be expandable per participant.
- **FR-008**: The active card MUST be identifiable graphically and textually, while card explanations and rule details MUST appear only when needed to clarify a requirement or decision.
- **FR-009**: Scoring controls MUST follow the keyboard-style grouping and availability rules established in `initial_specs/overview.md`, while using denser spacing and abbreviated labels that remain touch-safe.
- **FR-010**: Card choice, Fill continuation, Stop, Roll/Commit, Bust, Undo, and previous-player recovery MUST remain available at the same gameplay points required by the approved manual-scorecard specification.
- **FR-011**: Turn history, card sequence, option details, and long-form rules MUST be moved to expandable or drawer-based secondary surfaces rather than consuming permanent play-area space.
- **FR-012**: The setup screen MUST prioritize saved players, selected participants, play order, target, and Start; optional rules and their descriptions MUST be visually grouped and collapsible.
- **FR-013**: The compact layout MUST preserve existing gameplay, scoring, Undo, persistence, card-counter, and accessibility behavior.
- **FR-014**: Opening or closing secondary information, changing orientation, or increasing text size MUST NOT reset, duplicate, or reorder game state.
- **FR-015**: The interface MUST preserve visible keyboard focus, accessible control names, reduced-motion behavior, readable contrast, and touch targets while reducing visual size.

### Key Entities

- **Play Surface**: The focused area containing the state and controls needed for the current turn step.
- **Status Summary**: A compact representation of participant, banked score, points at risk, position, target, and Show-Down state.
- **Secondary Drawer**: An on-demand surface for leaderboard, card counter, turn list, rules, or options.
- **Card and Turn State**: Existing gameplay data whose presentation is compacted without changing its meaning.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: At a 390-by-844 phone-portrait viewport, a typical active scoring step shows the current player, scores, active card, scored-dice area, all legal score choices for that state, and the applicable turn actions without page scrolling.
- **SC-002**: At a 1024-by-768 tablet-landscape viewport, a typical active scoring step fits on one screen while the leaderboard occupies its own visible left column.
- **SC-003**: At the same target viewports, selecting a physical card requires no more than one viewport of vertical scrolling, and all card choices remain usable by touch.
- **SC-004**: Compared with the current new-game screen, the main setup screen removes the promotional introduction and reduces always-visible optional-rule explanatory copy by at least 80%.
- **SC-005**: Detailed leaderboard, card-counter, turn-history, and rules content is absent from the permanent play-area footprint until requested, while all of it remains reachable within two interactions.
- **SC-006**: A user can complete a representative turn with card selection, two scoring entries, a committed roll, and Stop on phone portrait and tablet landscape without encountering an obscured or clipped active control.
- **SC-007**: All primary controls retain a touch target of at least 44 by 44 device-independent points, except tightly grouped score-option graphics where an equally usable accessible target surrounds the full choice.
- **SC-008**: Focus order, accessible names, reduced-motion behavior, and the complete set of existing gameplay scenarios continue to pass the checks defined for the manual-scorecard feature.

## Assumptions

- This second pass changes presentation and information hierarchy only; it does not change Fill or Bust gameplay, scoring values, optional rules, or persistence semantics.
- The target reference sizes are a modern 390-by-844 phone in portrait and a 1024-by-768 tablet in landscape; smaller or text-enlarged views may use limited internal scrolling while keeping essential actions reachable.
- Setup, history, and long-form reference screens may continue to scroll vertically as stated in `initial_specs/overview.md`.
- Score-entry controls retain the established six-die, card, Add to Fill, Undo, Stop, Roll/Commit, and Bust behavior from the approved first-pass specification.
- The compact design must remain lightweight and offline-capable, consistent with the project's constitution.
