# Fill or Bust! Scorecard

A static, offline-first scorecard for tracking a physical game of Fill or Bust!. Players draw physical cards and roll physical dice; the app records the turn, validates entered scoring combinations, and tracks scores and card counts. It uses browser-native HTML, CSS, and JavaScript with no build step or runtime dependencies.

## Features

- Set up players or teams, arrange play order, and mark saved players as favorites.
- Enter a 5,000- or 10,000-point target, or set a custom target in thousands.
- Configure Show-Down, Add to Fill, Must Bust! Penalty, and Vengeance variants.
- Record physical cards and legal scoring sets; track Fills, points at risk, banking, Busts, and card effects.
- Keep the active turn, card, score state, and controls on a compact play surface, with the leaderboard, card counter, and turn details available on demand.
- Review per-player statistics and card totals without permanently reducing the active play area.
- Undo recent actions, return to the previous player's turn, and resume the active game after reload.
- Install as a PWA and continue using the app offline after the static assets have been cached.

## Run locally

From the repository root, start a static server:

```sh
python3 -m http.server 8080
```

Open <http://localhost:8080>. A local HTTP server is required for service-worker registration; no dependency installation or build command is needed.

## Artwork

Card and die SVGs are in [`assets/svg/`](./assets/svg/). The app references these local assets directly.

## Spec-driven development

This repository is set up with [GitHub Spec Kit](https://github.com/github/spec-kit) and its GitHub Copilot integration. Project principles live in [constitution.md](./.specify/memory/constitution.md); the generated Copilot skills are under `.github/skills/`.

For a feature, run these skills one at a time in Copilot Chat and review each result before continuing:

1. `/speckit-specify` — describe the feature and acceptance criteria.
2. `/speckit-plan` — plan against the existing static, offline-first app.
3. `/speckit-tasks` — create implementation tasks.
4. `/speckit-implement` — implement the reviewed tasks.
5. `/speckit-converge` — check the result against the spec and add any remaining tasks.

Use `/speckit-clarify` before planning when requirements are ambiguous. `/speckit-analyze` can check the spec, plan, and tasks for inconsistencies before implementation.

This is an unofficial fan-made scorekeeping companion.
