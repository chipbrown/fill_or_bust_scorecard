# Quickstart: Compact Interface Validation

**Feature**: [spec.md](./spec.md)  
**Plan**: [plan.md](./plan.md)  
**UI contract**: [compact-scorecard-ui.md](./contracts/compact-scorecard-ui.md)

## Prerequisites

- A current Chromium- or WebKit-based browser with responsive viewport controls.
- Python 3 for the repository's static server.
- The feature implementation is present in the working tree.

## Run

From the repository root:

```sh
python3 -m http.server 8080
```

Open `http://localhost:8080` and clear the site's service worker/cache before the first validation only if stale first-pass assets are still present.

## Viewport Setup

Use device emulation or browser zoom to validate:

- Phone portrait: 390-by-844
- Tablet landscape: 1024-by-768

Keep browser developer tools docked in a way that does not change the emulated page viewport.

## Acceptance Scenarios

### Compact active scoring

1. Start a game with at least two participants and select a normal scoring card.
2. At 390-by-844, verify one primary play surface contains the current participant, banked score, points at risk, card, scored-dice area, legal score choices, and available actions without page scrolling.
3. Enter scoring choices, remove one, commit a roll, and Stop. Verify every action remains visible and focus remains on an appropriate visible control after each render.
4. Repeat at 1024-by-768 and verify the leaderboard remains visible in a left column while the same play flow fits on screen.
5. Complete a Fill and verify Stop/next-card choices appear in a compact state-specific action area, without a separate explanatory panel.

### Card choice and special states

1. At both target sizes, begin a turn and verify all physical card choices can be reached and selected with no more than one viewport of vertical scrolling.
2. Exercise Vengeance resolution, No Dice, Fill 1000, Must Bust, and Double Trouble progress.
3. Verify each state remains identifiable and actionable without requiring the user to read a repeated paragraph or open an optional detail surface.
4. Confirm card, scoring, banking, Bust, and Undo outcomes exactly match the first-pass gameplay scenarios.

### Secondary surfaces

1. At phone portrait, open the leaderboard, inspect a participant's details, close it, and verify the trigger regains focus and the active turn is unchanged.
2. Open the card counter, record a shuffle, close it, and verify the main play controls were not altered or persisted as UI state.
3. At tablet landscape, verify leaderboard summaries remain in the left column and opening the card counter does not cover or compress scoring actions below usability.
4. Open turn history, rules, or option details where provided, then close them. Verify game state, focus, and Undo history are unchanged.

### Setup density

1. Return to new-game setup and verify no promotional hero is shown before player selection.
2. Select and reorder participants, then collapse and expand optional rules.
3. Verify the Start action is easy to locate and selected rule values survive collapsing and rerendering.
4. Compare always-visible optional-rule descriptive copy with the first-pass screen; at least 80% is removed from the default collapsed state.

### Accessibility and constrained layouts

1. Complete a score choice, Undo, and drawer open/close using only the keyboard.
2. Inspect visible focus, accessible names, disabled-state explanations, and announcement behavior.
3. Enable reduced-motion preference and verify no meaningful transition is required to understand or operate the UI.
4. Increase browser text size and reduce the viewport below each target. Verify optional detail yields space first, essential controls remain touch-safe, and any limited scrolling does not hide the current action permanently.
5. Rotate between portrait and landscape with a drawer open. Verify the drawer changes presentation appropriately, no game state changes, and no controls remain in a hidden focus trap.

## Expected Results

- Typical active play fits the two target viewports without page scrolling.
- Card choice requires at most one viewport of scrolling at those sizes.
- Leaderboard, card counter, turn information, and rules are available on demand without occupying permanent play space.
- The compact presentation does not change scores, cards, undo, persistence, or error reporting.
- Primary controls remain readable, touch-safe, keyboard accessible, and operable with reduced motion.
