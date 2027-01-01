# Game Controls UI Contract

**Feature**: [Refine Game Controls](../spec.md)

## Card Selection

- All eight card choices are rendered.
- The grid fills the available play region at the target phone and tablet layouts.
- Card artwork scales as a group to maximize usable container space while retaining aspect ratio.
- Card labels and deck counts remain visible and never overlap artwork.
- All choices retain a touch-safe target.

## Score Choice Keyboard

- The score-choice catalog remains in a stable established order.
- Every choice remains visible regardless of current legality.
- Unavailable choices use a visibly greyed state and the native disabled semantics expected by keyboard and assistive technology.
- Available and disabled choices show the same dice artwork and point value.
- The straight uses its established two-row, three-column dice arrangement.
- Changes in remaining dice update only availability, not button order or pending game state.

## Participant Setup

- Exactly one editable entry control is labeled "New Player/Team".
- No separate Team Name input or separate team-add button is shown.
- Adding a valid name uses the existing saved-participant and selected-play-order behavior.
- A named team is treated as one scoring participant.
- Favorite, ordering, target, rule, and Start behavior remains unchanged.

## End Game

- End Game is available from active and Show-Down games through a secondary/details control or another clearly labeled non-score action.
- Activating End Game opens a confirmation that states unfinished points at risk will not count.
- Cancel closes the confirmation and performs no game mutation.
- Confirm transitions the game to completed state using permanent participant scores only.
- The confirmation does not run a normal turn Stop, Bust, card resolution, or target check.
- Final standings support one winner or multiple tied winners.
- The New Game action remains available after completion.

## Accessibility and Focus

- Disabled score buttons expose unavailable state and cannot receive a normal activation.
- Confirmation opening moves focus into the dialog and canceling returns focus to its trigger.
- End Game uses a complete text label or unambiguous accessible name.
- Graphic enlargement does not reduce touch targets below 44 device-independent points or hide control text.
- Live status communicates that early completion occurred and completed standings are shown.

## Persistence

- Canceling End Game leaves saved state byte-for-byte equivalent at the game model level.
- Confirming End Game persists completed status, final scores, completion kind, and any winner ties.
- Reload restores completion rather than recreating the unfinished turn.
- Existing saved games lacking early-completion metadata continue to load and display normally.
