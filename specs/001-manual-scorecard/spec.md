# Feature Specification: Manual Score Card Game

**Feature Branch**: `001-manual-scorecard` (feature identifier; no Git branch was created)

**Created**: 2026-12-29

**Status**: Approved for planning

**Input**: User-selected first slice: manual Score Card mode, covering setup, a turn, scoring, banking, busting, and undo. Use `initial_specs/overview.md` as the product baseline and `initial_specs/rules.md` as the immutable gameplay authority.

## User Scenarios & Testing

### User Story 1 - Set Up a Manual Game (Priority: P1)

A host selects players, chooses a target and agreed rule variants, and starts a manual Score Card game.

**Why this priority**: A game cannot be scored until its participants and rules are established.

**Independent Test**: Set up a game with at least two players, choose a target and options, set a favorite, then confirm participant ordering, the first player, and game settings.

**Acceptance Scenarios**:

1. **Given** saved players exist, **When** the host starts a new game, **Then** saved players are available to choose, favorites appear first, other players are alphabetical, and the host can add a new player.
2. **Given** at least two participants are selected, **When** the host drag-and-drops them into play order and starts a game, **Then** the app begins in Score Card mode with the selected target, player order, and rule options.
3. **Given** the host enters a target in thousands, **When** the target is valid, **Then** the displayed target is the corresponding point total; the default is 10,000.
4. **Given** the host enables either Vengeance - No Points or Vengeance - Steal Points, **When** the other option is selected, **Then** the previously selected option is turned off.
5. **Given** a game is configured for teams, **When** a team is added, **Then** the team name appears as one scoring participant.
6. **Given** the host adds or selects a saved player, **When** the host changes that player's favorite setting, **Then** the setting is saved and used to order that player in future setups.

### User Story 2 - Record a Turn with Manual Inputs (Priority: P1)

A player selects the card drawn in the physical game and enters the scoring dice from each throw.

**Why this priority**: Manually recording a physical game is the core value of Score Card mode.

**Independent Test**: Start a game, choose a card, enter a legal scoring set, and confirm the points at risk and remaining dice are correct.

**Acceptance Scenarios**:

1. **Given** a player's turn begins, **When** the host selects a card, **Then** that card is shown for the turn and the player can enter scoring dice.
2. **Given** a throw contains a legal scoring set, **When** the host enters it, **Then** the app adds its points to the turn total and reduces the available dice by the number set aside.
3. **Given** a scoring combination is entered, **When** that combination requires dice from one throw, **Then** the app does not allow dice from separate throws to be combined to create it.
4. **Given** Add to Fill is enabled, **When** a `1` and `4` or a `2` and `3` are entered, **Then** the pair can be used only when it completes a six-die Fill.
5. **Given** no scoring dice are entered for a throw, **When** the host records the Bust, **Then** the current turn ends and the applicable unbanked points are handled according to the active card and rule options.

### User Story 3 - Resolve Cards and Finish Turns (Priority: P1)

A player follows the selected card's requirements, then banks points, continues after a Fill, or ends the turn with a Bust.

**Why this priority**: Card effects and turn boundaries determine the score and must remain faithful to the rules source.

**Independent Test**: Exercise each card type and confirm the turn result against `initial_specs/rules.md` and the selected options.

**Acceptance Scenarios**:

1. **Given** a Bonus 300, 400, or 500 card is active, **When** the player Fills, **Then** its bonus is added; **When** the player banks without Filling, **Then** no bonus is added.
2. **Given** a No Dice card is selected, **When** its effect is applied, **Then** the turn ends immediately and unbanked points are lost.
3. **Given** a Fill 1000 card is active, **When** the player has not Filled or Busted, **Then** stopping early is unavailable; a successful Fill adds 1,000 points.
4. **Given** a standard Must Bust! card is active, **When** the player eventually Busts, **Then** points at risk are kept as specified in `initial_specs/rules.md`.
5. **Given** a Double Trouble card is active, **When** the player completes two consecutive Fills, **Then** the turn points are doubled and locked in; stopping after only one Fill is unavailable.
6. **Given** a Vengeance 2500 card is selected, **When** the active player is leading or tied for the lead, **Then** the card cannot be accepted and a replacement card can be drawn.
7. **Given** a Vengeance 2500 Fill succeeds, **When** the active player is not leading, **Then** the leader penalty and the active player's score follow the base or selected Vengeance variant, including tie and zero-score limits.
8. **Given** a player completes a Fill, **When** the active card permits continuation, **Then** the player can choose to stop or draw the next card with the points-at-risk amount required by the rules.
9. **Given** the game is in Show-Down, **When** the lead changes or Vengeance drops the leader below the target, **Then** the final-round state updates as described in `initial_specs/rules.md`.

### User Story 4 - Review and Undo Game Actions (Priority: P2)

The host can review current game status and reverse an accidental action without losing the correct prior state.

**Why this priority**: Manual entry is error-prone, so recovery and a clear score view are needed for trustworthy scorekeeping.

**Independent Test**: Record a score, use Undo, and confirm the displayed dice, points at risk, available dice, card state, and permanent scores return to their prior values.

**Acceptance Scenarios**:

1. **Given** an action has changed the game state, **When** the host uses Undo, **Then** the most recent action is reversed and all affected scores and turn state are restored.
2. **Given** a turn has ended, **When** the host returns to the previous player's turn, **Then** that turn can be reviewed and corrected without duplicating or losing score changes.
3. **Given** a game is active, **When** the host opens the leaderboard details, **Then** each participant shows points needed to win and tie, points lost with push-your-luck losses, fills, No Dice, Vengeance served and received (including who served it), and each card's filled/total count.
4. **Given** a game is active, **When** the host views the leaderboard or card counter, **Then** current scores, player order/ranking, and total/played/remaining card counts reflect the recorded game.
5. **Given** a game is active, **When** the app is closed or reloaded, **Then** the active game and its Undo history are restored locally without replaying or duplicating an action.

## Requirements

### Functional Requirements

- **FR-001**: The app MUST provide the manual Score Card game flow as a playable mode.
- **FR-002**: The app MUST allow a game to be set up with at least two participants, including teams represented by a single team name.
- **FR-003**: The app MUST let the host select saved players, add a player during setup, drag-and-drop the selected participants into play order, mark or unmark a player's favorite status, display favorites first, and display other saved players alphabetically.
- **FR-004**: The app MUST provide target selection for 5,000 and 10,000 points and custom positive targets entered in thousands with decimal values. The default target MUST be 10,000. Custom targets are an explicitly approved app-level option from `overview.md`; `initial_specs/rules.md` remains unchanged.
- **FR-005**: The app MUST expose the optional rule choices described in `overview.md`, use its stated defaults, and prevent Vengeance - No Points and Vengeance - Steal Points from being enabled together. The rules in `initial_specs/rules.md` define how each selected option behaves.
- **FR-006**: The app MUST allow manual selection of the card drawn at the start of a turn and after a Fill, and MUST provide the card-specific accept, decline, stop, continue, and replacement actions required by the rules.
- **FR-007**: The app MUST accept only valid scoring dice and combinations for the available dice, and MUST apply the scoring values and single-throw restrictions in `initial_specs/rules.md`.
- **FR-008**: The app MUST track dice set aside and points at risk through rolls and Fills. A Fill MUST reset the available dice to six and follow the active card's continuation and banking rules.
- **FR-009**: The app MUST apply the standard effects for Bonus 300, Bonus 400, Bonus 500, No Dice, Fill 1000, Must Bust!, Vengeance 2500, and Double Trouble as defined in `initial_specs/rules.md`.
- **FR-010**: The app MUST apply the Show-Down, Add to Fill, Must Bust! Penalty, Vengeance - No Quitters, Vengeance - No Points, Vengeance - Steal Points, and Team Play Vengeance 5000 options according to `initial_specs/rules.md`.
- **FR-011**: The app MUST distinguish points at risk from permanently recorded scores and track points lost through applicable Bust and penalty outcomes.
- **FR-012**: The app MUST end target-based play according to the target and Show-Down option. Timed and tournament play are not part of this feature.
- **FR-013**: The app MUST provide Undo for the most recent game action and a way to return to the previous player's turn, restoring all affected game state.
- **FR-014**: During a game, the app MUST show current player, rank/order, score, points at risk, and relevant turn controls. The leaderboard MUST provide points needed to win and tie, points lost including push-your-luck losses, fills, No Dice, Vengeance served and received (including who served Vengeance), and per-card filled/total counts.
- **FR-015**: The card counter MUST show total, played, and remaining counts per card type, support recording a physical deck shuffle, and warn when a manually recorded card does not match the expected remaining deck.
- **FR-016**: Player preferences and game options MUST be kept locally and reused for future setup. The complete in-progress game, including its current turn and Undo history, MUST be restored after the app is closed or reloaded. Detailed post-game history, player history screens, and player edit/delete workflows are outside this feature.
- **FR-017**: The gameplay flow MUST remain usable in the overview's phone-portrait and tablet-landscape layouts.
- **FR-018**: Gameplay controls MUST work with keyboard and touch, expose their purpose to assistive technology, and respect reduced-motion preferences.

### Key Entities

- **Game**: A session with participants, target, selected rule options, current turn, and score state.
- **Participant**: A player or named team, with order, current score, and game statistics.
- **Turn**: A participant's sequence of card draws, throws, scoring sets, points at risk, and final outcome.
- **Card draw**: A manually recorded card and its resolution state within a turn.
- **Scoring set**: Dice recorded from one throw, their score, and the number of dice set aside.
- **Rule options**: The agreed optional rules that affect card and game-end behavior.
- **Card counter**: Per-card totals and played/remaining counts for the physical deck.

## Success Criteria

### Measurable Outcomes

- **SC-001**: A host can set up a game with at least two participants and reach the first turn using only the manual Score Card flow.
- **SC-002**: Every supported legal scoring set produces the score defined in `initial_specs/rules.md`, and invalid combinations cannot be recorded.
- **SC-003**: All eight card types resolve according to the rules source and the selected options, including the stated Fill, Bust, tie, and banking edge cases.
- **SC-004**: After Undo or a reload, all affected visible scores, dice availability, card state, turn state, and available Undo history match the saved state without duplicate effects.
- **SC-005**: The host can complete setup, record a turn, and view current scores on phone portrait and tablet landscape without controls becoming inaccessible.
- **SC-006**: The manual card counter reports the correct total, played, and remaining counts after each card and after a recorded shuffle.
- **SC-007**: All primary game actions can be completed using keyboard or touch, controls have accessible names, and non-essential motion is suppressed when reduced motion is requested.

## Assumptions

- This is the first foundational product slice; virtual dice, virtual card draws, tournament features, and detailed post-game/player history are separate future specifications.
- Gameplay behavior follows `initial_specs/rules.md`. The custom target control is an explicitly approved product extension described in `initial_specs/overview.md`; it does not authorize edits to the rules source.
- The target field is expressed in thousands (for example, `3.5` means 3,500 points), must be greater than zero, and defaults to 10,000 points.
- The default optional-rule settings are those listed in `initial_specs/overview.md`; unlisted team-specific settings begin disabled.
- Favorites can be marked or unmarked during setup; a separate player-details screen is not part of this feature.
- Local persistence in this slice covers player choices/favorites, future-game option defaults, and the complete active game including Undo history; detailed finished-game history is a separate specification.
