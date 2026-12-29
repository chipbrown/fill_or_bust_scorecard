# Data Model: Manual Score Card Game

**Feature**: [Manual Score Card Game](./spec.md)

This model describes product state and validation rules, not a required storage encoding.

## Entities

### Game

- **Identity**: Stable identifier for the active game.
- **Participants**: Ordered list of `Participant` records.
- **Target**: Positive score target in points; defaults to 10,000. The setup input is in thousands and permits decimal values.
- **Rule options**: Agreed `RuleOptions` for this game.
- **Status**: Setup, active, Show-Down, or complete.
- **Current turn**: The active `Turn`, if any.
- **Turn history**: Completed and current turns needed to show scores and restore the active game.
- **Deck state**: Card totals, played counts, remaining counts, shuffle count, and any mismatch warning.
- **Undo history**: Reversible actions/snapshots needed to restore the prior game state.
- **Started at**: Local timestamp for the game session.

### Participant

- **Identity and name**: Stable ID and display name for a player or team.
- **Kind**: Individual or team.
- **Position**: Current play order.
- **Score**: Permanently banked points; never less than zero, including after a penalty or Vengeance effect.
- **Statistics**: Values required by the in-game leaderboard: points needed to win, points needed to tie, points lost, points lost from pushing luck, fills, No Dice cards, Vengeance served and received with serving participant names, and each card type's filled/total count.

### Saved Player

- **Identity and name**: Stable ID and player display name.
- **Favorite**: Whether the player appears in the favorites section during setup.

Team names are game participants and do not require individual player records in this feature.

### Rule Options

- Show-Down (default on)
- Add to Fill (default on)
- Must Bust! Penalty (default off)
- Vengeance - No Quitters (default off)
- Vengeance - No Points (default off)
- Vengeance - Steal Points (default off)
- Team Play Vengeance 5000 (default off)

No Points and Steal Points are mutually exclusive. The rules source defines the effects and interactions of the selected options.

### Turn

- **Participant**: The participant whose turn is active.
- **Status**: Awaiting card, resolving card, rolling, Fill complete, banked, Busted, or ended by card.
- **Points at risk**: Unbanked points for the current turn/card sequence.
- **Card sequence**: One or more `CardResolution` records.
- **Rolls**: Ordered throws, each containing the dice scored from that throw.
- **Outcome**: Banked points, Bust/loss, No Dice, Vengeance, or other card outcome.

### Card Resolution

- **Card type**: One of the eight standard card types.
- **Sequence**: Position in the turn's card chain.
- **Roll start index**: Number of completed throws before this card was drawn, so Stop availability is based on a throw made for the current card.
- **Progress**: For example, number of Fills completed for Double Trouble.
- **Effect status**: Pending, accepted, declined/replaced, fulfilled, Busted, or ended.
- **Points effect**: Bonus, penalty, stolen points, or lock-in applied under the active options.

### Roll and Scoring Set

- **Roll number**: Position in a turn.
- **Dice remaining before roll**: Count available to roll, from one to six.
- **Scoring sets**: Legal single dice or combinations from this throw only.
- **Dice set aside**: Number of dice represented by the scoring sets.
- **Points scored**: Total for the scoring sets, excluding card effects unless the rules explicitly apply them.

Validation:

- A roll starts with no more than six available dice.
- Scoring sets cannot use more dice than are available.
- Combinations that require one throw cannot be assembled from different rolls.
- Add to Fill combinations are legal only when they complete a Fill and the option is active.

### Card Counter

- **Card totals**: The fixed number of each card type in the 54-card deck.
- **Played counts**: Number manually recorded in the current shuffle.
- **Remaining counts**: Total minus played for each type.
- **Shuffle count**: Number of recorded shuffles.
- **Mismatch state**: Expected count and unexpected card type when the manual entry does not fit the remaining deck.

## State Transitions

### Game

`Setup → Active → Show-Down → Complete`

The Show-Down state is entered only when its option is active. The source rules define when the game returns to normal play or ends.

### Turn

`Awaiting card → Resolving card → Rolling → (Rolling | Fill complete | Banked | Busted | Ended by card)`

- A Fill resets available dice and advances the card's progress or requests another card as required.
- A successful Vengeance or Double Trouble lock-in updates permanent scores and resets points at risk as defined by the active rules.
- Undo returns the game to the immediately preceding action state.
- Reload restores the serialized active state, including Undo history, without applying an action twice.

## Persistence Boundaries

- Persist saved players/favorites, future-game options, and the entire active game with enough Undo history to reverse recorded actions.
- Do not add completed-game history retention or player-history views in this feature.
- Stored state must be validated on restore. If it cannot be read or saved, tell the user and do not present a false success state.
