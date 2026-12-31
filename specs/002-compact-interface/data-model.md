# Data Model: Compact Single-Screen Play

**Feature**: [Compact Single-Screen Play](./spec.md)

This feature adds no persisted gameplay entity. The model below distinguishes existing game data from ephemeral presentation state.

## Existing Domain Entities

### Game, Participant, Turn, Card Resolution, and Card Counter

These retain the definitions and invariants in [the first-pass data model](../001-manual-scorecard/data-model.md). Their fields, state transitions, serialization, Undo behavior, score calculations, and card counts are unchanged.

## Presentation Entities

### Play Surface

- **Current game state**: Read-only reference to the active game used to render the current turn.
- **Turn step**: One of card choice, Vengeance resolution, scoring, Fill complete, or completed game.
- **Status summary**: Current participant, position, banked score, points at risk, target, and optional Show-Down label.
- **Active card summary**: Card identity, graphical representation, and only the current constraint or progress.
- **Scored dice groups**: Existing pending scoring sets and committed-throw history represented with compact spacing.
- **Available actions**: The subset of Undo, previous turn, score choice, commit, Stop, Bust, next card, and card decision actions valid for the step.

Validation:

- The play surface must not invent, mutate, or persist game-state fields.
- Essential state and current-step actions must remain available before optional explanatory details.
- Every action shown must map to an already valid existing gameplay action.

### Secondary Surface

- **Kind**: Leaderboard, card counter, turn history, rules/options, or other explanatory detail.
- **Visibility**: Closed, open in a phone drawer, open as a tablet column, or open as an overlay.
- **Trigger reference**: The control used to open the surface.
- **Return focus reference**: The element that receives focus when the surface closes.
- **Content source**: Read-only view of current game, card, participant, or setup data.

Validation:

- Opening or closing a surface cannot alter gameplay state or enter Undo history.
- A closed surface must not leave focusable controls exposed in the tab order.
- Only the responsive presentation for a surface may change after viewport resize.

### Leaderboard Presentation

- **Always-visible summary**: Rank/order, participant name, score, and current-player indication.
- **Expanded detail**: Win/tie distance, losses, fills, No Dice, Vengeance statistics, serving participants, and card filled/total counts.
- **Expanded participant set**: Ephemeral identifiers for participant detail sections currently open.

Validation:

- Detailed statistics may be hidden independently but must remain available for every participant.
- Sorting or ranking display must match the existing game values and must not mutate play order.

### Setup Presentation

- **Player-selection list**: Saved participants with favorite and alphabetical presentation preserved.
- **Play-order list**: Current selected participants and adjacent reorder/remove controls.
- **Options summary**: Count or labels of enabled optional rules shown while the full rule group is collapsed.
- **Disclosure state**: Whether optional rule descriptions are expanded.

Validation:

- Collapsing optional rules must not reset saved option values.
- Start availability continues to depend on the existing participant count and validation rules.

## State and Persistence Boundaries

- Persisted: no new state.
- Ephemeral: drawer visibility, current responsive panel mode, expanded leaderboard participants, expanded setup sections, focus target, and internal scroll position.
- On rerender: preserve valid UI state and focus without replaying a gameplay action.
- On reload: gameplay restores through the existing persistence flow; presentation state may return to closed/default disclosures.

## Layout State Transitions

`Closed → Open` for any secondary surface, then `Open → Closed` without changing gameplay.

For phone portrait, open panels use drawer/overlay presentation. For tablet landscape, the leaderboard may transition to an always-visible left column, while the card counter may transition between closed, overlay, and temporary column based on available width.

`Normal text → Enlarged text` or `Landscape → Portrait` may change layout mode, but the active turn identity, action set, and gameplay state remain unchanged.
