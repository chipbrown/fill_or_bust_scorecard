# Quickstart: Refine Game Controls Validation

**Feature**: [spec.md](./spec.md)  
**Plan**: [plan.md](./plan.md)  
**Contract**: [game-controls-ui.md](./contracts/game-controls-ui.md)

## Prerequisites

- A current Chromium- or WebKit-based browser with responsive viewport tools.
- Python 3 for the static server.
- The feature implementation is present in the working tree.

## Run

From the repository root:

```sh
python3 -m http.server 8080
```

Open `http://localhost:8080`. Validate at 390-by-844 and 1024-by-768.

## Card and Dice Graphics

1. Start a game and open the card picker at each target viewport.
2. Verify all eight cards are present, the grid uses the full available play area, no artwork or labels are clipped, and each card's graphic occupies most of its available graphic region.
3. Resize between phone and tablet and verify card proportions and labels remain stable.
4. Select a normal scoring card and verify score-choice dice graphics are enlarged without overlap.
5. Confirm the straight displays six dice in two rows of three.

## Stable Disabled Score Choices

1. With six dice, count and note the order of all score choices.
2. Record or select a triple so fewer than six dice remain, then verify the straight and larger unavailable combinations remain visible in the same positions, are greyed, and cannot be activated.
3. Disable Add to Fill and start a fresh game; verify 1+4 and 2+3 remain present but disabled.
4. Remove a pending scoring set and verify choices that become legal are enabled in place.
5. Use keyboard navigation or accessibility inspection to verify unavailable state is announced.

## Unified Participant Entry

1. Open new-game setup and verify exactly one field is labeled "New Player/Team".
2. Verify there is no Team Name field or separate Team button/input.
3. Add two differently named entries through that field and start the game.
4. Verify both names appear as single participants in play order and scoring.
5. Repeat a duplicate-name attempt and verify the existing clear error is shown.

## End Game Early

1. Start a two-player game, select a card, and enter pending scoring dice without banking them.
2. Open the secondary/details surface and choose End Game.
3. Verify the confirmation states that unbanked points at risk will not count.
4. Cancel and compare participants, current card, points at risk, pending dice, deck, and Undo availability with the pre-request state.
5. Request End Game again and confirm.
6. Verify the active turn disappears, final standings use permanent banked scores only, and New Game remains available.
7. Create a tied all-zero score state, confirm early completion, and verify both participants are shown as tied winners.
8. Reload and verify the completed state remains completed and the turn is not restored.

## Regression

1. Repeat the first-pass scoring, Fill, card, Bust, Undo, and card-counter scenarios.
2. Verify normal target-based completion still produces its existing unique winner when applicable.
3. Verify opening and canceling End Game does not create an Undo entry or alter persistence.
4. Confirm offline reload continues to use the current cached interface after the service-worker update.

## Expected Results

- Card and dice graphics fill their controls without clipping or distortion.
- Unavailable score choices never disappear or reorder.
- Setup has one participant field with the required label.
- Early completion requires confirmation, ignores unfinished turn points, supports ties, and survives reload.
- Existing scoring, card behavior, Undo, persistence, and offline operation remain unchanged.
