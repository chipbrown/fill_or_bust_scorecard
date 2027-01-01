# Research: Refine Game Controls

**Date**: 2026-12-31  
**Feature**: [spec.md](./spec.md)

## Decisions

### Return all score choices with availability metadata

- **Decision**: The score-choice catalog remains complete in a fixed order. Each choice carries an availability indicator derived from remaining dice and Add to Fill state.
- **Rationale**: Filtering unavailable choices causes layout shifts and hides the established keyboard. Metadata lets the UI keep every button in place and disable it accessibly without duplicating legality rules.
- **Alternatives considered**: Rendering a fixed choice list independently in the UI was rejected because it would duplicate rule definitions and risk drift. Continuing to filter choices was rejected because it violates the stable-layout requirement.

### Size graphics within responsive grid constraints

- **Decision**: Use each card or score button's available interior area as the sizing boundary, preserving SVG aspect ratio and allowing the grid to consume remaining play-area height.
- **Rationale**: Artwork should be as large as possible, but the same component must remain readable on both target viewports. A constrained responsive grid avoids clipping, distortion, and fixed pixel assumptions.
- **Alternatives considered**: Enlarging SVGs with fixed dimensions was rejected because it overflows on small phones. Cropping images was rejected because card recognition would suffer.

### Consolidate participant entry without adding a new participant type flow

- **Decision**: Use the existing saved-player creation path for all names entered through "New Player/Team"; represent each entry as one participant with the existing individual/team scoring compatibility.
- **Rationale**: The product requirement removes the duplicate input, not the ability to treat a named team as a single participant. A single name-based flow is sufficient for this scorecard slice.
- **Alternatives considered**: Adding a player/team type toggle was rejected because it adds a control the request explicitly seeks to remove and is unnecessary for scoring behavior.

### End early by an explicit completed-state transition

- **Decision**: Add a confirmation-gated game-state operation that sets the game to complete, records all highest-score participant IDs, clears the active turn, and leaves participant scores unchanged.
- **Rationale**: This avoids replaying or banking unfinished turn effects and distinguishes early completion from normal target-based completion.
- **Alternatives considered**: Reusing `new-game` state clearing was rejected because it would not show final standings or persist completion. Banking points at risk first was rejected by the specification. Automatically assigning the first tied participant as winner was rejected because ties must be visible.

### Preserve persisted-game compatibility

- **Decision**: Treat new early-completion metadata as optional when loading old completed games and derive ties from participant scores if needed.
- **Rationale**: Existing local-storage records should continue to load without migration failure.
- **Alternatives considered**: A breaking storage schema version or mandatory field was rejected because this feature does not justify invalidating active or completed local state.

### Use the existing native dialog for confirmation

- **Decision**: Reuse the app's native dialog surface for End Game confirmation and retain the active game unchanged until confirmation succeeds.
- **Rationale**: The confirmation is infrequent, destructive enough to require focus, and fits existing dialog/focus infrastructure without adding a dependency.
- **Alternatives considered**: A browser `confirm()` prompt was rejected because it is less controllable and accessible in the surrounding app design. A permanently visible End Game button in the play surface was rejected because it competes with scoring controls.

## Unknowns and Follow-Up

No unresolved technical clarification remains. Exact grid sizing will be tuned against the documented target viewport measurements, but it does not affect architecture or gameplay semantics.
