# Quickstart: Manual Score Card Game Validation

**Feature**: [spec.md](./spec.md)  
**Plan**: [plan.md](./plan.md)

## Prerequisites

- A current desktop or mobile browser.
- Python 3 for the repository's existing static-server option.
- The feature implementation is present in the working tree.

## Run

From the repository root:

```sh
python3 -m http.server 8080
```

Open `http://localhost:8080`. Core game paths must work without an internet connection after the app is available locally.

## Acceptance Scenarios

### Setup and persistence

1. Start a game with two participants in manual Score Card mode. Verify the default target is 10,000 and that a valid custom target such as `3.5` is interpreted as 3,500.
2. Select saved players, add a new player, mark/unmark a favorite, drag-and-drop participants into order, and verify favorites appear first and other players alphabetically on later setup.
3. Configure Show-Down and Add to Fill (on by default); verify the two mutually exclusive Vengeance options cannot both remain enabled.
4. Start the game, record an action, reload the page, and verify participants, target, options, card/turn state, scores, points at risk, and Undo history restore without duplicating an effect.

### Manual scoring and card behavior

1. Select Bonus 300. Record three `1`s for 1,000 points, then three `2`s for 200 points. Verify the six-die Fill adds 300, points at risk become 1,500, and Stop banks exactly 1,500.
2. On another turn, record a legal scoring set and then a non-scoring throw. Verify a normal Bust removes only the applicable unbanked points and ends the turn.
3. Verify that a combination requiring one throw cannot be assembled from sets entered on separate throws. With Add to Fill active, verify `1+4` and `2+3` only complete a Fill.
4. Verify each card type against `initial_specs/rules.md`: Bonus 300/400/500, No Dice, Fill 1000, Must Bust!, Vengeance 2500, and Double Trouble.
5. Verify the optional rule cases: Show-Down reset/continuation, Must Bust! Penalty, No Quitters, No Points, Steal Points, and Team Play Vengeance 5000. Include tied leaders and a leader below the full penalty amount; verify a score never falls below zero.
6. Verify card-counter counts after a card, after the final card in a shuffle, after recording a manual shuffle, and after intentionally entering a card that does not match the remaining count.
7. Open each leaderboard detail and verify points to win/tie, points lost and push-your-luck losses, fills, No Dice, Vengeance served/received and server names, and card filled/total counts.

### Undo and responsive layout

1. Undo a scored set, a committed roll, a card selection, and a completed turn. Each action must restore the exact prior state.
2. Return to the previous player's turn and verify no banked score, card effect, or Vengeance is duplicated.
3. Repeat setup, a scoring action, and Undo in phone portrait and tablet landscape. Confirm controls remain available and the game can be completed without an obstructed action.
4. Complete setup, a scoring action, and Undo using only the keyboard. Verify focus order, accessible control names, announced status changes, and reduced-motion behavior.

## Expected Results

- All scores, card effects, dice availability, game-end transitions, and Undo results match the reviewed spec and `initial_specs/rules.md`.
- The app resumes the active game after reload and reports any storage failure rather than pretending the game was saved.
- The manual flow works without a remote service or build step.
