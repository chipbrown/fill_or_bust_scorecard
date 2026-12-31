# Compact Score Card UI Contract

**Feature**: [Compact Single-Screen Play](../spec.md)

This contract defines observable UI behavior. It does not replace the first-pass gameplay contract or prescribe a component framework.

## Primary Play Surface

- The current participant and banked score are the leading identity and score information.
- Points at risk remains adjacent to the banked score and is not repeated in a separate permanent panel.
- The active card, scored dice, available-dice state, legal score choices, and current-step actions appear together.
- Card choice, score entry, Fill completion, and terminal outcomes use concise state-specific presentation.
- Explanatory copy is omitted when the control label and status communicate the same information.
- The full set of existing actions remains available at the same gameplay points:
  - Card selection and Vengeance decision
  - Add/remove scoring set
  - Commit roll
  - Stop/bank
  - Bust
  - Draw next card
  - Undo
  - Previous player's turn
  - Shuffle deck

## Compact Action Labels

- Visible labels may be abbreviated only when their meaning remains unambiguous in context.
- Every shortened or icon-only control retains a complete accessible name.
- Disabled controls remain distinguishable by text, state, and styling, not color alone.
- A concise constraint or status is shown when it explains why an action is unavailable.

## Secondary Surfaces

- Leaderboard and card counter are reachable within no more than two interactions.
- On phone portrait, secondary surfaces use an off-canvas drawer or equivalent overlay with an explicit close action.
- On tablet landscape, the leaderboard summary is visible in a left column; detailed participant statistics are collapsed by default and expand independently.
- On tablet landscape, the card counter must not shrink or cover active scoring controls; it may replace or overlay nonessential screen area.
- Turn sequence, long-form card history, rules, and option descriptions are available through disclosures or secondary surfaces rather than permanent play panels.
- Closing a surface returns focus to its trigger and preserves the turn and scroll/focus context of the main play surface.

## Setup

- The setup hero and repeated explanatory paragraphs are not part of the compact first viewport.
- Saved players, current play order, target, and Start remain in the primary flow.
- Optional rules can collapse to concise labels and an enabled/default summary while their descriptions remain on demand.
- Reordering and favorite controls stay adjacent to the participant they affect.

## Responsive Layout

- At 390-by-844 portrait, a typical active scoring step shows the essential play surface without page scrolling.
- At 1024-by-768 landscape, the leaderboard occupies a stable left column and a typical active scoring step fits on screen.
- If smaller or enlarged-text layouts cannot fit all content safely:
  - Essential controls remain readable and touch-safe.
  - Optional detail yields space first.
  - Limited internal scrolling may be used for score choices or secondary detail.
  - No active action may be clipped or permanently covered.
- At supported target sizes, card choice requires no more than one viewport of vertical scrolling.

## Accessibility and Interaction

- Primary controls provide at least a 44-by-44 device-independent-point target unless the full surrounding score-option target supplies that area.
- Visible keyboard focus, meaningful control names, status announcements, and logical tab order are preserved.
- Closed drawers and collapsed disclosures are not keyboard-focusable.
- Non-essential motion is suppressed when reduced motion is requested.
- Drawer opening, closing, orientation changes, or disclosure toggles never trigger an Undo state or gameplay transition.

## Compatibility

- Existing scoring, card resolution, card counts, persistence, reload, error reporting, Undo, and previous-turn behavior remain unchanged.
- The first-pass [scorecard UI contract](../../001-manual-scorecard/contracts/scorecard-ui.md) remains authoritative for gameplay interactions; this contract refines presentation and hierarchy.
