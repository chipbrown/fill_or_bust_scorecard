# Research: Compact Single-Screen Play

**Date**: 2026-12-30  
**Feature**: [spec.md](./spec.md)

## Decisions

### Reuse the existing static UI architecture

- **Decision**: Implement the redesign within `index.html`, `styles.css`, `js/scorecard-ui.js`, and narrowly scoped interaction updates in `js/app.js`.
- **Rationale**: The application already meets the lightweight/offline constraints and its current module boundary separates gameplay from presentation. A layout-only pass does not justify a framework or new build pipeline.
- **Alternatives considered**: A component framework or CSS utility dependency was rejected because it would add runtime/build complexity without improving the measured viewport outcome.

### Keep gameplay and presentation state separate

- **Decision**: Preserve the current serialized game model. Store drawer openness, disclosure state, responsive mode, and focus restoration only in memory.
- **Rationale**: Opening a leaderboard or compacting a section must never become a gameplay action, enter Undo history, or alter local storage.
- **Alternatives considered**: Persisting layout preferences was rejected because the feature does not request it and doing so would expand the persistence contract.

### Use one turn-focused surface with step-specific actions

- **Decision**: Combine the compact status strip, active card, scored dice, scoring choices, and available actions into one primary surface. Render only the actions and guidance relevant to the current turn state.
- **Rationale**: The current design duplicates points-at-risk across the top panel and scoring panel and reserves a separate turn-summary column. Removing those permanent regions creates the vertical space required at the target viewports.
- **Alternatives considered**: Shrinking every control proportionally was rejected because it would violate touch safety and readability. Permanent multiple-column play content was rejected on phone because it increases scrolling and occlusion.

### Use responsive side panels and disclosures

- **Decision**: Use an always-available tablet leaderboard column at the target landscape size, phone off-canvas drawers, a temporary/overlay card counter, and browser-native disclosures for details and rules.
- **Rationale**: This follows `initial_specs/overview.md`: the leaderboard remains visible on tablet, card counting can be shown or hidden, and phone secondary surfaces use drawers. Native disclosures keep the app lightweight and accessible.
- **Alternatives considered**: Keeping all panels permanently visible was rejected because it compresses the play surface. Modal dialogs for every secondary view were rejected because they repeatedly interrupt scoring flow.

### Preserve focus and announce state transitions

- **Decision**: Keep the existing render-time focus restoration pattern and extend it for drawer controls and disclosure triggers. Move focus into an opened phone drawer and return it to the trigger on close.
- **Rationale**: Layout compaction can otherwise create lost focus after rerenders or leave keyboard users on hidden controls when responsive panels close.
- **Alternatives considered**: Replacing full rerenders was rejected for this bounded pass because it would expand the change into the state/update architecture.

### Set explicit target viewport and fallback behavior

- **Decision**: Verify 390-by-844 portrait and 1024-by-768 landscape. If content cannot fit because of a smaller viewport or enlarged text, allow internal scrolling in the secondary/score-choice region while retaining primary actions in reachable positions.
- **Rationale**: The spec requires one-screen play for realistic target devices while recognizing accessibility and unusually small screens.
- **Alternatives considered**: Forcing all content into any viewport was rejected because clipping or sub-44-point controls would violate accessibility. Requiring page scrolling as the default was rejected because it contradicts the feature goal.

### Update offline cache version after UI changes

- **Decision**: Advance the existing service-worker cache version when implementation changes cached app files.
- **Rationale**: Users must receive the new interface on the next update rather than continue using old cached HTML, CSS, or UI modules.
- **Alternatives considered**: Leaving the cache version unchanged was rejected because the cache-first strategy can retain stale compact-layout assets.

## Unknowns and Follow-Up

No unresolved technical clarification remains. Exact spacing and row placement should be tuned in the browser against the measurable viewport scenarios, but no technology or architecture decision depends on that tuning.
