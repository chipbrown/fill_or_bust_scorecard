import {
  CARD_LABELS,
  CARD_TOTALS,
  CARD_TYPES,
  cardImage,
  cardImageForDie,
  legalScoringChoices,
} from "./game-rules.js";
import { canStop, currentParticipant } from "./game-state.js";

const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);

const formatPoints = (points) => new Intl.NumberFormat().format(points);

const RULES = [
  ["showDown", "Show-Down", "Give remaining players a final turn when someone reaches the target."],
  ["addToFill", "Add to Fill", "Allow 1+4 or 2+3 to score 50 when they complete a Fill."],
  ["mustBustPenalty", "Must Bust! Penalty", "Subtract points earned during the Must Bust! sequence when it Busts."],
  ["vengeanceNoQuitters", "Vengeance - No Quitters", "After accepting Vengeance, keep rolling until a Fill or Bust."],
  ["vengeanceNoPoints", "Vengeance - No Points", "Give up turn points when Vengeance succeeds."],
  ["vengeanceStealPoints", "Vengeance - Steal Points", "Transfer the leader's penalty points to the player who filled."],
  ["teamPlayVengeance5000", "Team Play Vengeance 5000", "Use a 5,000-point penalty for Vengeance."],
];

export function renderSetup({ players, selectedParticipants, targetThousands, options }) {
  const sortedPlayers = [...players].sort(
    (a, b) => Number(b.favorite) - Number(a.favorite) || a.name.localeCompare(b.name),
  );
  const selectedIds = new Set(selectedParticipants.filter((participant) => participant.kind === "individual").map((participant) => participant.id));
  const playerRows = sortedPlayers.length
    ? sortedPlayers.map((player) => `
      <div class="player-row ${selectedIds.has(player.id) ? "selected" : ""}">
        <button class="star-button" type="button" data-action="favorite" data-id="${escapeHtml(player.id)}" aria-pressed="${player.favorite}" aria-label="${player.favorite ? "Remove" : "Mark"} ${escapeHtml(player.name)} as favorite">${player.favorite ? "★" : "☆"}</button>
        <span class="player-name">${escapeHtml(player.name)}</span>
        <button class="button" type="button" data-action="toggle-player" data-id="${escapeHtml(player.id)}">${selectedIds.has(player.id) ? "Remove" : "Add"}</button>
      </div>`).join("")
    : '<p class="empty-state">Add players to build your saved player list.</p>';

  const selectedRows = selectedParticipants.length
    ? selectedParticipants.map((participant, index) => `
      <div class="player-row" draggable="true" data-order-index="${index}" data-participant-id="${escapeHtml(participant.id)}">
        <span aria-hidden="true">☰</span>
        <span class="player-name">${escapeHtml(participant.name)}${participant.kind === "team" ? " (Team)" : ""}</span>
        <span class="order-controls">
          <button type="button" data-action="move-participant" data-index="${index}" data-direction="-1" aria-label="Move ${escapeHtml(participant.name)} up" ${index === 0 ? "disabled" : ""}>↑</button>
          <button type="button" data-action="move-participant" data-index="${index}" data-direction="1" aria-label="Move ${escapeHtml(participant.name)} down" ${index === selectedParticipants.length - 1 ? "disabled" : ""}>↓</button>
        </span>
        <button class="icon-button" type="button" data-action="remove-participant" data-index="${index}" aria-label="Remove ${escapeHtml(participant.name)}">×</button>
      </div>`).join("")
    : '<p class="empty-state">Select at least two players or add a team.</p>';

  return `
    <section class="hero">
      <h1>Keep the score. Keep the game moving.</h1>
      <p>Set up a manual Score Card game. You roll the physical dice and draw the cards; this scorecard tracks the rules, points, and turns.</p>
    </section>
    <section class="panel">
      <div class="section-title"><h2>New game</h2><span class="muted">Manual Score Card</span></div>
      <div class="setup-columns spacer">
        <section>
          <h3>Players and teams</h3>
          <div class="field">
            <label for="new-player-name">Add a saved player</label>
            <div class="inline-actions">
              <input id="new-player-name" type="text" maxlength="60" autocomplete="off" placeholder="Player name" />
              <button class="button button-dark" type="button" data-action="add-player">Add player</button>
            </div>
          </div>
          <div class="field spacer">
            <label for="new-team-name">Add a team for this game</label>
            <div class="inline-actions">
              <input id="new-team-name" type="text" maxlength="60" autocomplete="off" placeholder="Team name" />
              <button class="button" type="button" data-action="add-team">Add team</button>
            </div>
          </div>
          <h3 class="spacer">Saved players</h3>
          <div class="player-list">${playerRows}</div>
        </section>
        <section>
          <h3>Play order <span class="muted">(${selectedParticipants.length} selected)</span></h3>
          <p class="field-help">Drag participants to reorder, or use the arrow buttons.</p>
          <div class="player-list" id="participant-order">${selectedRows}</div>
          <div class="field spacer">
            <label for="target-thousands">Target score (thousands)</label>
            <input id="target-thousands" type="number" min="0.1" step="0.1" value="${escapeHtml(targetThousands)}" />
            <span class="field-help">For example, 3.5 means 3,500 points. Default: 10,000.</span>
          </div>
        </section>
      </div>
      <div class="spacer">
        <h3>Agreed rule options</h3>
        <div class="option-list">
          ${RULES.map(([key, label, description]) => `
            <label class="option-row">
              <input type="checkbox" data-option="${key}" ${options[key] ? "checked" : ""} />
              <span class="option-copy"><strong>${label}</strong><span class="field-help">${description}</span></span>
            </label>`).join("")}
        </div>
      </div>
      <div class="button-row spacer">
        <button class="button button-primary" type="button" data-action="start-game" ${selectedParticipants.length < 2 ? "disabled" : ""}>Start game</button>
        <span class="muted">At least two participants are required.</span>
      </div>
    </section>`;
}

function renderCardPicker() {
  return `
    <section class="panel">
      <h2>Draw a card</h2>
      <p class="muted">Choose the physical card drawn for this turn.</p>
      <div class="card-grid">
        ${Object.entries(CARD_LABELS).map(([type, label]) => `
          <button class="card-choice" type="button" data-action="select-card" data-card="${type}" aria-label="Select ${label}">
            <img src="${cardImage(type)}" alt="" />
            <strong>${label}</strong>
            <small>${CARD_TOTALS[type]} in deck</small>
          </button>`).join("")}
      </div>
    </section>`;
}

function renderPendingSets(turn) {
  if (!turn.pendingSets.length) return '<div class="dice-row"><span class="muted">No scoring sets entered for this throw.</span></div>';
  return `
    <div class="dice-row" aria-label="Scoring sets entered for this throw">
      ${turn.pendingSets.map((set, index) => `
        <span class="score-set">
          ${set.values.map((value) => `<img src="${cardImageForDie(value)}" alt="${value}" />`).join("")}
          <b>${set.addToFill ? "Add to Fill" : `${set.values.length} dice`}</b>
          <button class="icon-button" type="button" data-action="remove-set" data-index="${index}" aria-label="Remove scoring set ${index + 1}">×</button>
        </span>`).join("")}
    </div>`;
}

function renderRollHistory(turn) {
  if (!turn.rolls.length) return "";
  return `
    <details class="roll-history">
      <summary>Recorded throws (${turn.rolls.length})</summary>
      <ol>
        ${turn.rolls.map((roll) => `
          <li>Throw ${roll.number}: ${roll.diceSetAside} dice set aside, ${formatPoints(roll.pointsScored)} points
            <span class="muted">(${roll.diceRemainingBefore} available)</span>
          </li>`).join("")}
      </ol>
    </details>`;
}

function renderScoringControls(game, turn) {
  const used = turn.pendingSets.reduce((sum, set) => sum + set.values.length, 0);
  const diceAvailable = turn.diceRemaining - used;
  const choices = legalScoringChoices(diceAvailable, game.options.addToFill);
  const forced = turn.currentCard?.type === CARD_TYPES.FILL_1000
    || turn.currentCard?.type === CARD_TYPES.MUST_BUST
    || (turn.currentCard?.type === CARD_TYPES.DOUBLE_TROUBLE && turn.currentCard.progress < 2)
    || (turn.currentCard?.type === CARD_TYPES.VENGEANCE_2500 && turn.currentCard.accepted && game.options.vengeanceNoQuitters);
  return `
    <section class="panel">
      <div class="roll-status">
        <span>${turn.diceRemaining} dice available</span>
        <span>${formatPoints(turn.pointsAtRisk)} points at risk</span>
      </div>
      <h2>Enter scoring dice from this throw</h2>
      <p class="field-help">Choose each legal scoring set, then commit the throw. Combinations must come from this throw.</p>
      ${renderPendingSets(turn)}
      <div class="score-choice-grid spacer">
        ${choices.map((choice) => `
          <button class="score-choice" type="button" data-action="add-set" data-choice="${choice.id}" aria-label="${choice.label}, ${choice.points} points">
            <span>${choice.values.map((value) => `<img src="${cardImageForDie(value)}" alt="${value}" width="28" height="28" />`).join("")}</span>
            <strong>${choice.label}</strong><small>${choice.points} points</small>
          </button>`).join("")}
      </div>
      <div class="button-row spacer">
        <button class="button button-primary" type="button" data-action="commit-roll" ${turn.pendingSets.length === 0 ? "disabled" : ""}>Commit roll</button>
        <button class="button button-danger" type="button" data-action="bust" ${turn.pendingSets.length > 0 ? "disabled" : ""}>Record Bust</button>
        <button class="button button-dark" type="button" data-action="stop" ${canStop(game) ? "" : "disabled"}>Stop and bank</button>
      </div>
      ${forced ? '<p class="field-help">This card requires continued rolling; Stop is unavailable.</p>' : ""}
      ${renderRollHistory(turn)}
    </section>`;
}

function renderCardStatus(turn) {
  const card = turn.currentCard;
  if (!card) return "";
  let description = "";
  if (card.type === CARD_TYPES.DOUBLE_TROUBLE) description = `${card.progress} of 2 Fills completed.`;
  if (card.type === CARD_TYPES.MUST_BUST) description = "Keep rolling and scoring until a Bust.";
  if (card.type === CARD_TYPES.FILL_1000) description = "Fill all six dice to earn the 1,000-point bonus.";
  if (card.type === CARD_TYPES.VENGEANCE_2500) description = card.accepted ? "Vengeance accepted." : "Resolve the Vengeance decision.";
  return `
    <section class="game-card" aria-label="Current card: ${CARD_LABELS[card.type]}">
      <img src="${cardImage(card.type)}" alt="${CARD_LABELS[card.type]}" />
      <strong>${CARD_LABELS[card.type]}</strong>
      ${description ? `<span class="muted">${description}</span>` : ""}
    </section>`;
}

function renderTurn(game) {
  const turn = game.currentTurn;
  if (turn.status === "awaiting-card") return renderCardPicker();
  if (turn.status === "resolving-card") {
    return '<section class="panel"><h2>Resolve Vengeance</h2><p>Choose whether to accept or replace the card in the open dialog.</p></section>';
  }
  const cardPanel = renderCardStatus(turn);
  if (turn.status === "fill-complete") {
    return `${cardPanel}
      <section class="panel">
        <div class="roll-status"><span>Fill complete</span><span>${formatPoints(turn.pointsAtRisk)} points at risk</span></div>
        <p>All six dice have been used. You may bank the points or draw the next card when permitted.</p>
        <div class="button-row">
          <button class="button button-dark" type="button" data-action="stop">Stop and bank</button>
          <button class="button button-primary" type="button" data-action="new-card">Draw next card</button>
        </div>
        ${renderRollHistory(turn)}
      </section>`;
  }
  return `${cardPanel}${renderScoringControls(game, turn)}`;
}

export function renderActiveGame(game) {
  if (game.status === "complete") {
    const winner = game.participants.find((participant) => participant.id === game.winnerId);
    return `
      <section class="hero"><h1>Game complete</h1><p>${winner ? `${escapeHtml(winner.name)} wins with ${formatPoints(winner.score)} points.` : "The game is complete."}</p></section>
      <section class="panel"><h2>Final scores</h2>${renderRankList(game, false)}<div class="button-row spacer"><button class="button button-primary" type="button" data-action="new-game">Set up another game</button></div></section>`;
  }

  const participant = currentParticipant(game);
  const turn = game.currentTurn;
  const position = game.currentParticipantIndex + 1;
  const statusLabel = game.status === "showdown" ? "Show-Down" : "In progress";
  return `
    <section class="panel">
      <div class="game-topline">
        <div>
          <span class="muted">${statusLabel} · Target ${formatPoints(game.target)}</span>
          <h1 class="current-player">${escapeHtml(participant.name)}'s turn</h1>
          <span class="muted">Player ${position} of ${game.participants.length}</span>
        </div>
        <div class="score-strip">
          <div class="score-box"><span>Banked score</span><strong>${formatPoints(participant.score)}</strong></div>
          <div class="score-box"><span>Points at risk</span><strong>${formatPoints(turn.pointsAtRisk)}</strong></div>
        </div>
      </div>
      <div class="button-row">
        <button class="button" type="button" data-action="undo" ${game.undoHistory.length ? "" : "disabled"}>Undo</button>
        <button class="button" type="button" data-action="previous-turn" ${game.undoHistory.some((entry) => entry.snapshot.currentTurn && entry.snapshot.currentTurn.participantId !== turn.participantId) ? "" : "disabled"}>Previous player's turn</button>
      </div>
    </section>
    <div class="game-columns spacer">
      <div>${renderTurn(game)}</div>
      <section class="panel">
        <h2>Turn summary</h2>
        <p><strong>${turn.cardSequence.length}</strong> card${turn.cardSequence.length === 1 ? "" : "s"} recorded · <strong>${turn.rolls.length}</strong> throw${turn.rolls.length === 1 ? "" : "s"}</p>
        <ol class="turn-cards">${turn.cardSequence.map((card) => `<li>${escapeHtml(CARD_LABELS[card.type])} — ${escapeHtml(card.status)}</li>`).join("")}</ol>
        ${game.status === "showdown" ? `<p class="warning">Show-Down: ${game.showdownRemaining.length} final turn${game.showdownRemaining.length === 1 ? "" : "s"} remaining.</p>` : ""}
      </section>
    </div>`;
}

function renderRankList(game, includeStats = true) {
  const sorted = [...game.participants].sort((a, b) => b.score - a.score || a.position - b.position);
  const highScore = sorted[0]?.score || 0;
  return `
    <ol class="rank-list">
      ${sorted.map((participant, index) => `
        <li class="rank-item ${game.currentTurn?.participantId === participant.id ? "current" : ""}">
          <div class="rank-main">
            <span class="rank-number">#${index + 1}</span>
            <span class="rank-name">${escapeHtml(participant.name)}</span>
            <span class="rank-score">${formatPoints(participant.score)}</span>
          </div>
          ${includeStats ? `
            <dl class="stats-grid">
              <div><dt>To tie</dt><dd>${formatPoints(Math.max(0, highScore - participant.score))}</dd></div>
              <div><dt>To win</dt><dd>${formatPoints(Math.max(0, game.target - participant.score))}</dd></div>
              <div><dt>Points lost</dt><dd>${formatPoints(participant.stats.pointsLost)}</dd></div>
              <div><dt>Push your luck</dt><dd>${formatPoints(participant.stats.pushYourLuck)}</dd></div>
              <div><dt>Fills</dt><dd>${participant.stats.fills}</dd></div>
              <div><dt>No Dice</dt><dd>${participant.stats.noDice}</dd></div>
              <div><dt>Vengeance served</dt><dd>${participant.stats.vengeanceServed}</dd></div>
              <div><dt>Vengeance received</dt><dd>${participant.stats.vengeanceReceived}${participant.stats.vengeanceFrom.length ? ` (${escapeHtml(participant.stats.vengeanceFrom.join(", "))})` : ""}</dd></div>
              ${Object.entries(CARD_LABELS).map(([type, label]) => `<div><dt>${label}</dt><dd>${participant.stats.cardsFilled[type]}/${CARD_TOTALS[type]}</dd></div>`).join("")}
            </dl>` : ""}
        </li>`).join("")}
    </ol>`;
}

export function renderLeaderboard(game) {
  return `
    <div class="panel-heading"><h2>Leaderboard</h2><span class="muted">Target ${formatPoints(game.target)}</span></div>
    ${renderRankList(game)}`;
}

export function renderCardCounter(game) {
  return `
    <div class="panel-heading"><h2>Card counter</h2><button class="button" type="button" data-action="shuffle-deck">Record shuffle</button></div>
    <p class="muted">Shuffle ${game.deck.shuffleCount} · Total deck: 54 cards</p>
    ${game.deck.mismatch ? `<p class="warning" role="alert">${escapeHtml(game.deck.mismatch.message)}</p>` : ""}
    <table class="counter-table">
      <thead><tr><th>Card</th><th>Total</th><th>Played</th><th>Left</th></tr></thead>
      <tbody>
        ${Object.entries(CARD_LABELS).map(([type, label]) => `
          <tr><th scope="row"><span class="counter-card"><img src="${cardImage(type)}" alt="" />${label}</span></th><td>${game.deck.totals[type]}</td><td>${game.deck.played[type]}</td><td>${game.deck.remaining[type]}</td></tr>`).join("")}
        <tr><th scope="row">All cards</th><td>54</td><td>${Object.values(game.deck.played).reduce((sum, count) => sum + count, 0)}</td><td>${Object.values(game.deck.remaining).reduce((sum, count) => sum + count, 0)}</td></tr>
      </tbody>
    </table>`;
}

export function getScoringChoice(choiceId, diceAvailable, addToFill) {
  return legalScoringChoices(diceAvailable, addToFill).find((choice) => choice.id === choiceId);
}

export function setPanelVisibility(gameActive) {
  const leaderboard = document.querySelector("#leaderboard-panel");
  const counter = document.querySelector("#counter-panel");
  const desktop = globalThis.matchMedia("(min-width: 1050px)").matches;
  const tabletLandscape = !desktop && globalThis.matchMedia("(min-width: 850px) and (orientation: landscape)").matches;
  for (const [panel, buttonId] of [[leaderboard, "leaderboard-toggle"], [counter, "counter-toggle"]]) {
    const button = document.getElementById(buttonId);
    const alwaysOpen = desktop || (tabletLandscape && panel === leaderboard);
    const open = alwaysOpen || button.getAttribute("aria-expanded") === "true";
    panel.hidden = !gameActive || !open;
    button.hidden = !gameActive || desktop || (tabletLandscape && panel === leaderboard);
    button.setAttribute("aria-expanded", String(open));
  }
}
