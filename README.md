
# Fill or Bust! Score Card & Virtual Companion
A lightweight, offline-first Progressive Web App (PWA) for **Fill or Bust!** built with vanilla HTML5, CSS3, and ES6+ JavaScript. Designed for zero-dependency deployment, it works seamlessly as a physical game scorekeeper, a virtual card deck companion, or a complete virtual dice-and-card game.
---

Features
Three Play Modes
* **Score Card Mode (Default):** Manually log cards drawn and dice scored during a physical tabletop game.
* **Virtual Cards & Real Dice:** Draws from a shuffled virtual 54-card deck while you roll physical dice.
* **Virtual Dice & Cards:** Full digital play featuring randomized, non-overlapping tossed SVG dice with interactive selection highlights and automatic scoring validation.
Comprehensive Rule & House-Variant Engine
* **Configurable Target Score:** Quick presets for **5,000** and **10,000** points, or custom decimal targets (e.g., `3.5k`).
* **Toggleable Rule Variants:**
  * **Show-Down:** Gives remaining players one final turn after the target score is reached, resetting if a new leader emerges or resuming normal play if a *Vengeance 2500* drops the leader below the target.
  * **Add to Fill (Combo 5):** Allows `1 + 4` and `2 + 3` pairs to score 50 points when completing a 6-die Fill.
  * **Must Bust! (Standard or Penalty):** Choose between keeping accumulated points on a *Must Bust!*card or subtracting them from your score (automatically banking prior turn points first).
  * **Vengeance 2500 Variants:** Supports classic mid-turn banking, **No Quitters** (must fill or bust once accepted), **No Self-Points** (sacrifice turn points to penalize the leader), **Steal Points** (transfer up to 2,500 points from the leader), and **Team Play Vengeance 5000**.
Tracking, Analytics & Undo
* **Live Leaderboard & Stats:** Toggle between *Play Order* and *Ranking*, view points needed to win/tie, fills completed, *No Dice* counts, *Vengeance* served/received, and *Push Your Luck* bust totals.
* **Card Counter:** Live tracking of `Total / Played / Remaining` cards per shuffle, shuffle counts, and graceful deck-mismatch alerts in Score Card mode.
* **Full Turn History & Undo Stack:** Immutable turn snapshots allow single-step action undos or rolling back to a previous player's turn.
* **Local Storage Management:** Persistent player profiles, favorites, full roll-by-roll logs for recent games (configurable, default 20), storage usage estimates, and time-based history purging.
Responsive Design
* **Phone (Portrait):** Condensed single-screen layout with slide-out drawers for the Leaderboard (left) and Card Counter (right) to eliminate scrolling during gameplay.
* **Tablet (Landscape):** Persistent side-by-side Leaderboard column with a collapsible Card Counter panel that reflows the play area without obscuring controls.
---

Project Structure
![](image.png)

Show Code

---

Getting Started
Because this project uses vanilla web standards with no build step or package dependencies, you can run it on any static web server:
1. **Clone the repository:**bash

```
git clone https://github.com/<your-username>/fill-or-bust-pwa.git
cd fill-or-bust-pwa
```

1. Use code with caution.

2. **Serve locally** (required for Service Worker / PWA installation):
   * Using Python: `python3 -m http.server 8080`
   * Using Node/npx: `npx serve .`
   * Or place the folder in your local Apache/XAMPP `htdocs` directory.
3. **Open in browser:** Navigate to `http://localhost:8080` and use your browser's **"Add to Home Screen"** or **"Install App"** prompt for offline tablet/phone use.

⠀
---

Customizing Artwork
All dice (`100x100` viewBox) and card (`140x200` viewBox) graphics live in `/assets/svg/` using a high-contrast **Black (`#1A1A1A`), Red (`#D9232E`), White (`#FFFFFF`), and Greyscale** palette. To swap in custom vector art, export your SVGs from Adobe Illustrator using the same filenames and aspect ratios.
---

Spec-Driven Development
This repository is set up with [GitHub Spec Kit](https://github.com/github/spec-kit) and its GitHub Copilot integration. Project principles live in `.specify/memory/constitution.md`; the generated Copilot skills are under `.github/skills/`.

For a feature, run these skills one at a time in Copilot Chat and review each result before continuing:
1. `/speckit-specify` — describe the feature and acceptance criteria.
2. `/speckit-plan` — plan against the existing vanilla, offline-first app.
3. `/speckit-tasks` — create implementation tasks.
4. `/speckit-implement` — implement the reviewed tasks.
5. `/speckit-converge` — check the result against the spec and add any remaining tasks.

Use `/speckit-clarify` before planning when requirements are ambiguous. `/speckit-analyze` can check the spec, plan, and tasks for inconsistencies before implementation.
---

License
This is an unofficial fan-made scorekeeping and companion utility for *Fill or Bust!*. All game rules and card concepts belong to their respective copyright holders.

#Utilities/Games/Fill or Bust#