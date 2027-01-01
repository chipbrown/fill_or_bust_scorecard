# Data Model: Refine Game Controls

**Feature**: [Refine Game Controls](./spec.md)

## Existing Domain Entities

### Game

Retains all fields and invariants from the manual-scorecard feature. Relevant completion fields:

- **Status**: Setup/active/showdown/complete.
- **Winner ID**: Existing optional identifier for a single normal-completion winner.
- **Winner IDs**: Optional list of participant identifiers tied for the highest permanently banked score after early completion.
- **Completion kind**: Optional `normal` or `early`; absent values are interpreted as normal completion for backward compatibility.
- **Current turn**: Null after either normal or early completion.
- **Participants**: Permanent banked scores are unchanged by early completion.
- **Undo history**: Preserved during confirmation cancellation; no new active-game turn action is added for early completion.

Validation:

- Early completion is allowed only while a game is active or in Show-Down.
- Early completion discards no banked participant score and applies no pending turn point, bonus, penalty, or card effect.
- Winner IDs must identify participants in the game and may contain multiple IDs.

### Participant

Existing name, ID, kind, position, score, and statistics remain unchanged. A name entered as "New Player/Team" becomes one participant; the feature does not model team rosters.

## Presentation Entities

### Card Choice

- **Card type**: Existing card identifier.
- **Artwork**: Recognizable SVG source for the card type.
- **Label**: Human-readable card name.
- **Deck count**: Existing total count displayed with the choice.
- **Graphic area**: The portion of the responsive choice container available to the artwork.

Validation:

- Artwork must preserve aspect ratio and remain inside the choice container.
- Every choice remains represented in the card grid.

### Score Choice

- **ID**: Stable scoring-choice identifier and order key.
- **Label**: Full accessible name for the dice combination.
- **Dice values**: One, two, three, or six values represented by artwork.
- **Points**: Existing scoring value.
- **Requires Add to Fill**: Whether the choice is one of the optional pair combinations.
- **Available**: Whether the current remaining dice and game options permit selection.

Validation:

- The complete catalog is rendered in a fixed order.
- An unavailable choice remains represented with disabled interaction.
- The choice's availability must use the same legality conditions as game-state scoring validation.

### Participant Entry

- **Name**: Text entered in the "New Player/Team" field.
- **Existing saved-player match**: Used for the current uniqueness validation.
- **Selected participant**: The one participant added to play order after a valid addition.

Validation:

- The setup presents one participant entry field.
- A valid entry represents one scoring participant.
- Existing selected/saved uniqueness behavior remains intact.

### Early End Request

- **Requested state**: Whether the confirmation dialog is open.
- **Game snapshot identity**: The active game that remains untouched until confirmation.
- **Cancel action**: Restores no state because no game mutation occurred.
- **Confirm action**: Runs exactly one early-completion transition.

Validation:

- Opening or canceling the request must not mutate scores, turn, card, pending sets, points at risk, deck, or Undo history.
- Confirmation is the only operation that changes game status.

### Final Standing

- **Participant**: A participant displayed in completion order.
- **Banked score**: Permanent score at completion.
- **Placement**: Rank or tied rank based on banked scores.
- **Winner status**: Unique winner, tie member, or non-winner.

Validation:

- Early completion ranks using permanent scores only.
- All highest-score participants share the winning/tied state.

## State Transitions

### Score Choice Availability

`Available ↔ Unavailable` as remaining dice or the Add to Fill option changes. This transition does not mutate the game.

### Early Completion

`Active | Show-Down + End requested → Confirmation open`

`Confirmation open → Cancel → Active | Show-Down unchanged`

`Confirmation open → Confirm → Complete (completion kind: early)`

On confirmation:

- Determine the maximum banked score.
- Record all participant IDs at that score in `winnerIds`.
- Set `winnerId` only when exactly one participant has the highest score; otherwise set it to null.
- Clear `currentTurn` and Show-Down continuation data.
- Persist the completed game immediately.

## Persistence Boundaries

- Persist: completion kind and tied winner IDs when an early ending occurs; the existing completed status, scores, and null current turn.
- Do not persist: artwork size, score-choice disabled focus, participant-entry display state, or confirmation-open state.
