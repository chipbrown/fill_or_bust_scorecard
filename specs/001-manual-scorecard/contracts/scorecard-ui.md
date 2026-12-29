# Score Card UI Contract

**Feature**: [Manual Score Card Game](../spec.md)

This contract describes observable interactions for the manual Score Card interface. It does not prescribe component or code structure.

## Setup

- The host can choose saved players, add a player, and arrange the selected participants.
- Selected participants can be reordered by drag-and-drop before the game starts.
- Favorites are shown before other saved players.
- The host can mark or unmark a player's favorite status during setup; non-favorites are listed alphabetically.
- The target accepts positive values in thousands; `3.5` represents 3,500 points. A new game defaults to 10,000.
- Optional rules have a readable label and an explanation. No Points and Steal Points cannot both be active.
- Starting a game shows its participants, target, selected options, and first player.

## Active Game

- The current player's name, rank/order, banked score, points at risk, and available turn actions are visible.
- The host can choose a physical card and record only legal scoring sets for the available dice.
- The interface distinguishes an entered scoring set from a committed roll and updates points at risk and remaining dice accordingly.
- Stop is unavailable whenever the active card/rule requires more rolling. Bust and card completion show the resulting score effect before advancing.
- Undo reverses the most recent action; previous-player navigation does not duplicate or discard score effects.
- Leaderboard and card-counter details are reachable without making the primary phone gameplay controls inaccessible.
- Per-participant leaderboard details include points needed to win/tie, points lost and push-your-luck losses, fills, No Dice, Vengeance served/received and serving names, and card filled/total counts.

## Persistence and Errors

- An active game's state and Undo history are restored after reload.
- Saved player preferences and future-game options remain available for the next setup.
- If saved state is invalid or cannot be read or written, the interface communicates that outcome clearly and does not claim that the latest state was saved.

## Responsive and Accessible Interaction

- Phone portrait uses accessible controls for the leaderboard and card-counter drawers.
- Tablet landscape keeps the leaderboard visible and lets the card counter open without covering gameplay controls.
- Controls work with touch and keyboard input, expose their purpose to assistive technology, and respect reduced-motion preferences when animated.
- Keyboard focus order follows the visible action flow, and status changes such as Bust, Fill, and save failure are available to assistive technology.
