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

export function renderSetup({ players, selectedParticipants, targetThousands, options, rulesOpen = false }) {
  const sortedPlayers = [...players].sort(
    (a, b) => Number(b.favorite) - Number(a.favorite) || a.name.localeCompare(b.name),
  );
  const selectedIds = new Set(selectedParticipants.filter((participant) => participant.kind === "individual").map((participant) => participant.id));
  const enabledRules = RULES.filter(([key]) => options[key]).map(([, label]) => label);
  const playerRows = sortedPlayers.length
    ? sortedPlayers.map((player) => `
      <div class="player-row player-choice ${selectedIds.has(player.id) ? "selected" : ""}">
        <button class="star-button" type="button" data-action="favorite" data-id="${escapeHtml(player.id)}" aria-pressed="${player.favorite}" aria-label="${player.favorite ? "Remove" : "Mark"} ${escapeHtml(player.name)} as favorite">${player.favorite ? "★" : "☆"}</button>
        <span class="player-name">${escapeHtml(player.name)}</span>
        <button class="compact-button" type="button" data-action="toggle-player" data-id="${escapeHtml(player.id)}">${selectedIds.has(player.id) ? "Remove" : "Add"}</button>
      </div>`).join("")
    : '<p class="empty-state">No saved players yet.</p>';

  const selectedRows = selectedParticipants.length
    ? selectedParticipants.map((participant, index) => `
      <div class="player-row order-row" draggable="true" data-order-index="${index}" data-participant-id="${escapeHtml(participant.id)}">
        <span class="drag-handle" aria-hidden="true">☰</span>
        <span class="player-name">${escapeHtml(participant.name)}${participant.kind === "team" ? " · Team" : ""}</span>
        <span class="order-controls">
          <button type="button" data-action="move-participant" data-index="${index}" data-direction="-1" aria-label="Move ${escapeHtml(participant.name)} earlier" ${index === 0 ? "disabled" : ""}>↑</button>
          <button type="button" data-action="move-participant" data-index="${index}" data-direction="1" aria-label="Move ${escapeHtml(participant.name)} later" ${index === selectedParticipants.length - 1 ? "disabled" : ""}>↓</button>
        </span>
        <button class="icon-button" type="button" data-action="remove-participant" data-index="${index}" aria-label="Remove ${escapeHtml(participant.name)}">×</button>
      </div>`).join("")
    : '<p class="empty-state">Add at least two players or teams.</p>';

  return `
    <section class="setup-panel panel">
      <div class="setup-heading">
        <div><span class="eyebrow">Manual Score Card</span><h1>New game</h1></div>
        <div class="target-quick field">
          <label for="target-thousands">Target</label>
          <div class="target-input"><input id="target-thousands" type="number" min="0.1" step="0.1" value="${escapeHtml(targetThousands)}" aria-describedby="target-unit" /><span id="target-unit">k</span></div>
        </div>
      </div>
      <div class="setup-columns">
        <section class="setup-section">
          <div class="section-title"><h2>Players</h2><span class="count-label">${players.length} saved</span></div>
          <div class="add-person-grid">
            <label class="visually-hidden" for="new-player-name">New Player/Team</label>
            <input id="new-player-name" type="text" maxlength="60" autocomplete="off" placeholder="New Player/Team" />
            <button class="button button-dark" type="button" data-action="add-player">Add</button>
          </div>
          <div class="player-list saved-player-list">${playerRows}</div>
        </section>
        <section class="setup-section play-order-section">
          <div class="section-title"><h2>Play order</h2><span class="count-label">${selectedParticipants.length} selected</span></div>
          <div class="player-list" id="participant-order">${selectedRows}</div>
        </section>
      </div>
      <details class="rules-disclosure" data-disclosure="rules" ${rulesOpen ? "open" : ""}>
        <summary>
          <span><strong>Optional rules</strong><small>${enabledRules.length ? escapeHtml(enabledRules.join(" · ")) : "Defaults only"}</small></span>
          <span class="count-label">${enabledRules.length} on</span>
        </summary>
        <div class="option-list">
          ${RULES.map(([key, label, description]) => `
            <label class="option-row">
              <input type="checkbox" data-option="${key}" ${options[key] ? "checked" : ""} />
              <span class="option-copy"><strong>${label}</strong><span class="field-help">${description}</span></span>
            </label>`).join("")}
        </div>
      </details>
      <div class="setup-actions">
        <button class="button button-primary start-button" type="button" data-action="start-game" ${selectedParticipants.length < 2 ? "disabled" : ""}>Start</button>
        <span class="muted">${selectedParticipants.length < 2 ? "Choose at least 2" : `${selectedParticipants.length} ready · ${formatPoints(Math.round(Number(targetThousands) * 1000))} target`}</span>
      </div>
    </section>`;
}

function renderCardPicker() {
  return `
    <section class="turn-step card-picker" aria-labelledby="draw-card-heading">
      <div class="step-heading"><h2 id="draw-card-heading">Draw card</h2><span class="muted">Choose physical card</span></div>
      <div class="card-grid">
        ${Object.entries(CARD_LABELS).map(([type, label]) => `
          <button class="card-choice" type="button" data-action="select-card" data-card="${type}" aria-label="Select ${label}">
            <span class="card-art"><img src="${cardImage(type)}" alt="" /></span>
            <span class="card-choice-copy"><strong>${label}</strong><small>${CARD_TOTALS[type]}</small></span>
          </button>`).join("")}
      </div>
    </section>`;
}

function renderPendingSets(turn) {
  if (!turn.pendingSets.length) {
    return '<div class="dice-row empty-dice-row"><span class="muted">No dice entered</span></div>';
  }
  return `
    <div class="dice-row" aria-label="Scoring sets entered for this throw">
      ${turn.pendingSets.map((set, index) => `
        <span class="score-set">
          ${set.values.map((value) => `<img src="${cardImageForDie(value)}" alt="${value}" />`).join("")}
          <b>${set.addToFill ? "A/F" : `${set.values.length}d`}</b>
          <button class="remove-set-button" type="button" data-action="remove-set" data-index="${index}" aria-label="Remove scoring set ${index + 1}">×</button>
        </span>`).join("")}
    </div>`;
}

function forcedReason(game, turn) {
  if (turn.currentCard?.type === CARD_TYPES.FILL_1000) return "Fill required";
  if (turn.currentCard?.type === CARD_TYPES.MUST_BUST) return "Must Bust";
  if (turn.currentCard?.type === CARD_TYPES.DOUBLE_TROUBLE && turn.currentCard.progress < 2) return `${turn.currentCard.progress}/2 Fills`;
  if (turn.currentCard?.type === CARD_TYPES.VENGEANCE_2500 && turn.currentCard.accepted && game.options.vengeanceNoQuitters) return "No Quitters";
  return "";
}

function renderScoringControls(game, turn) {
  const used = turn.pendingSets.reduce((sum, set) => sum + set.values.length, 0);
  const diceAvailable = turn.diceRemaining - used;
  const choices = legalScoringChoices(diceAvailable, game.options.addToFill);
  const forced = forcedReason(game, turn);
  return `
    <section class="turn-step scoring-step" aria-labelledby="score-heading">
      <div class="step-heading">
        <h2 id="score-heading">Score this roll</h2>
        <span class="dice-available">${diceAvailable} dice left</span>
      </div>
      ${renderPendingSets(turn)}
      <div class="score-choice-grid" aria-label="Legal scoring choices">
        ${choices.map((choice) => `
          <button class="score-choice score-choice-${choice.values.length} ${choice.values.length === 6 ? "score-choice-straight" : ""}" type="button" data-action="add-set" data-choice="${choice.id}" aria-label="${choice.label}, ${choice.points} points${choice.available ? "" : ", unavailable"}" aria-disabled="${choice.available ? "false" : "true"}" ${choice.available ? "" : "disabled"}>
            <span class="dice-art">${choice.values.map((value) => `<img src="${cardImageForDie(value)}" alt="" />`).join("")}</span>
            <small>${choice.points}</small>
          </button>`).join("")}
      </div>
      <div class="turn-action-row">
        <button class="button button-primary" type="button" data-action="commit-roll" aria-label="Commit scoring dice and roll" ${turn.pendingSets.length === 0 ? "disabled" : ""}>Roll</button>
        <button class="button button-dark" type="button" data-action="stop" aria-label="Stop and bank points" ${canStop(game) ? "" : "disabled"}>Stop</button>
        <button class="button button-danger" type="button" data-action="bust" aria-label="Record Bust" ${turn.pendingSets.length > 0 ? "disabled" : ""}>Bust</button>
      </div>
      ${forced ? `<p class="constraint-note">${escapeHtml(forced)} · Stop unavailable</p>` : ""}
    </section>`;
}

function renderCardStatus(turn) {
  const card = turn.currentCard;
  if (!card) return "";
  let description = "";
  if (card.type === CARD_TYPES.DOUBLE_TROUBLE) description = `${card.progress}/2 Fills`;
  if (card.type === CARD_TYPES.MUST_BUST) description = "Roll to Bust";
  if (card.type === CARD_TYPES.FILL_1000) description = "Fill required";
  if (card.type === CARD_TYPES.VENGEANCE_2500) description = card.accepted ? "Accepted" : "Decision pending";
  return `
    <div class="active-card" aria-label="Current card: ${CARD_LABELS[card.type]}">
      <img src="${cardImage(card.type)}" alt="" />
      <span><strong>${CARD_LABELS[card.type]}</strong>${description ? `<small>${escapeHtml(description)}</small>` : ""}</span>
    </div>`;
}

function renderTurn(game) {
  const turn = game.currentTurn;
  if (turn.status === "awaiting-card") return renderCardPicker();
  if (turn.status === "resolving-card") {
    return `${renderCardStatus(turn)}<section class="turn-step resolving-step"><h2>Resolve Vengeance</h2><p class="muted">Choose in the open dialog.</p></section>`;
  }
  const cardPanel = renderCardStatus(turn);
  if (turn.status === "fill-complete") {
    return `${cardPanel}
      <section class="turn-step fill-step">
        <div><span class="eyebrow">Fill complete</span><strong>${formatPoints(turn.pointsAtRisk)} at risk</strong></div>
        <div class="turn-action-row">
          <button class="button button-dark" type="button" data-action="stop" aria-label="Stop and bank points">Stop</button>
          <button class="button button-primary" type="button" data-action="new-card">Next card</button>
        </div>
      </section>`;
  }
  return `${cardPanel}${renderScoringControls(game, turn)}`;
}

export function renderActiveGame(game) {
  if (game.status === "complete") {
    const maxScore = Math.max(...game.participants.map((participant) => participant.score));
    const winnerIds = game.winnerIds?.length
      ? game.winnerIds
      : game.participants.filter((participant) => participant.score === maxScore).map((participant) => participant.id);
    const winners = game.participants.filter((participant) => winnerIds.includes(participant.id));
    const isTie = winners.length > 1;
    const winnerName = winners.length === 1 ? winners[0].name : "Tie game";
    const winnerScore = winners.length ? winners[0].score : maxScore;
    return `
      <section class="play-surface complete-surface">
        <div class="complete-heading">
          <span class="eyebrow">${game.completionKind === "early" ? "Ended early" : "Game complete"}</span>
          <h1>${escapeHtml(winnerName)}</h1>
          <strong>${formatPoints(winnerScore)} points</strong>
          ${isTie ? `<span class="tie-label">${winners.map((winner) => escapeHtml(winner.name)).join(" · ")}</span>` : ""}
        </div>
        ${renderRankList(game, false)}
        <button class="button button-primary" type="button" data-action="new-game">New game</button>
      </section>`;
  }

  const participant = currentParticipant(game);
  const turn = game.currentTurn;
  const position = game.currentParticipantIndex + 1;
  const statusLabel = game.status === "showdown"
    ? `Show-Down · ${game.showdownRemaining.length} left`
    : `Target ${formatPoints(game.target)}`;
  const canReturn = game.undoHistory.some(
    (entry) => entry.snapshot.currentTurn && entry.snapshot.currentTurn.participantId !== turn.participantId,
  );
  return `
    <section class="play-surface">
      <header class="turn-header">
        <div class="player-turn">
          <span class="eyebrow">${statusLabel} · ${position}/${game.participants.length}</span>
          <h1 class="current-player">${escapeHtml(participant.name)}</h1>
        </div>
        <div class="score-strip" aria-label="Current scores">
          <div class="score-box"><span>Banked</span><strong>${formatPoints(participant.score)}</strong></div>
          <div class="score-box at-risk"><span>At risk</span><strong>${formatPoints(turn.pointsAtRisk)}</strong></div>
        </div>
        <div class="turn-recovery">
          <button class="icon-button" type="button" data-action="undo" aria-label="Undo most recent action" ${game.undoHistory.length ? "" : "disabled"}>↶</button>
          <button class="icon-button" type="button" data-action="previous-turn" aria-label="Return to previous player's turn" ${canReturn ? "" : "disabled"}>↤</button>
        </div>
      </header>
      <div class="turn-body">${renderTurn(game)}</div>
    </section>`;
}

function renderStats(participant, highScore, target) {
  return `
    <dl class="stats-grid">
      <div><dt>To tie</dt><dd>${formatPoints(Math.max(0, highScore - participant.score))}</dd></div>
      <div><dt>To win</dt><dd>${formatPoints(Math.max(0, target - participant.score))}</dd></div>
      <div><dt>Lost</dt><dd>${formatPoints(participant.stats.pointsLost)}</dd></div>
      <div><dt>Risk</dt><dd>${formatPoints(participant.stats.pushYourLuck)}</dd></div>
      <div><dt>Fills</dt><dd>${participant.stats.fills}</dd></div>
      <div><dt>No Dice</dt><dd>${participant.stats.noDice}</dd></div>
      <div><dt>V. served</dt><dd>${participant.stats.vengeanceServed}</dd></div>
      <div><dt>V. received</dt><dd>${participant.stats.vengeanceReceived}${participant.stats.vengeanceFrom.length ? ` (${escapeHtml(participant.stats.vengeanceFrom.join(", "))})` : ""}</dd></div>
      ${Object.entries(CARD_LABELS).map(([type, label]) => `<div><dt>${label}</dt><dd>${participant.stats.cardsFilled[type]}/${CARD_TOTALS[type]}</dd></div>`).join("")}
    </dl>`;
}

function renderRankList(game, includeStats = true, expandedParticipants = new Set()) {
  const sorted = [...game.participants].sort((a, b) => b.score - a.score || a.position - b.position);
  const highScore = sorted[0]?.score || 0;
  return `
    <ol class="rank-list">
      ${sorted.map((participant, index) => {
        const expanded = expandedParticipants.has(participant.id);
        const placement = 1 + sorted.filter((other) => other.score > participant.score).length;
        const tied = sorted.filter((other) => other.score === participant.score).length > 1;
        return `
        <li class="rank-item ${game.currentTurn?.participantId === participant.id ? "current" : ""}">
          <div class="rank-main">
            <span class="rank-number" aria-label="${tied ? `Tied for place ${placement}` : `Place ${placement}`}">${tied ? "T" : ""}${placement}</span>
            <span class="rank-name">${escapeHtml(participant.name)}</span>
            <span class="rank-score">${formatPoints(participant.score)}</span>
          </div>
          ${includeStats ? `
            <details class="rank-details" data-participant-details="${escapeHtml(participant.id)}" ${expanded ? "open" : ""}>
              <summary>Stats<span aria-hidden="true">⌄</span></summary>
              ${renderStats(participant, highScore, game.target)}
            </details>` : ""}
        </li>`;
      }).join("")}
    </ol>`;
}

function panelHeading(title, summary, toggleId) {
  return `
    <div class="panel-heading">
      <div><span class="eyebrow">Game</span><h2>${title}</h2>${summary ? `<span class="muted">${summary}</span>` : ""}</div>
      <button class="icon-button panel-close" type="button" data-action="close-panel" data-panel="${toggleId}" aria-label="Close ${title.toLocaleLowerCase()}">×</button>
    </div>`;
}

export function renderLeaderboard(game, expandedParticipants = new Set()) {
  return `${panelHeading("Leaderboard", `Target ${formatPoints(game.target)}`, "leaderboard-panel")}${renderRankList(game, true, expandedParticipants)}`;
}

export function renderCardCounter(game) {
  const played = Object.values(game.deck.played).reduce((sum, count) => sum + count, 0);
  const remaining = Object.values(game.deck.remaining).reduce((sum, count) => sum + count, 0);
  return `
    ${panelHeading("Cards", `Shuffle ${game.deck.shuffleCount} · ${remaining} left`, "counter-panel")}
    ${game.deck.mismatch ? `<p class="warning" role="alert">${escapeHtml(game.deck.mismatch.message)}</p>` : ""}
    <table class="counter-table">
      <thead><tr><th>Card</th><th>T/P/L</th></tr></thead>
      <tbody>
        ${Object.entries(CARD_LABELS).map(([type, label]) => `
          <tr><th scope="row"><span class="counter-card"><img src="${cardImage(type)}" alt="" />${label}</span></th><td>${game.deck.totals[type]}/${game.deck.played[type]}/${game.deck.remaining[type]}</td></tr>`).join("")}
        <tr><th scope="row">Total</th><td>54/${played}/${remaining}</td></tr>
      </tbody>
    </table>
    <button class="button full-width" type="button" data-action="shuffle-deck">Record shuffle</button>`;
}

export function renderGameDetails(game) {
  const turn = game.currentTurn;
  const optionLabels = RULES.filter(([key]) => game.options[key]).map(([, label]) => label);
  const canEndEarly = ["active", "showdown"].includes(game.status);
  return `
    ${panelHeading("Turn details", turn ? `${turn.cardSequence.length} cards · ${turn.rolls.length} throws` : "Game complete", "details-panel")}
    <section class="detail-section">
      <h3>Cards this turn</h3>
      ${turn?.cardSequence.length
        ? `<ol class="turn-cards">${turn.cardSequence.map((card) => `<li>${escapeHtml(CARD_LABELS[card.type])} · ${escapeHtml(card.status)}</li>`).join("")}</ol>`
        : '<p class="muted">None.</p>'}
    </section>
    <details class="detail-disclosure" open>
      <summary>Recorded throws</summary>
      ${turn?.rolls.length
        ? `<ol class="roll-list">${turn.rolls.map((roll) => `<li>#${roll.number}: ${roll.diceSetAside} dice · ${formatPoints(roll.pointsScored)} pts</li>`).join("")}</ol>`
        : '<p class="muted">No active throws.</p>'}
    </details>
    <details class="detail-disclosure">
      <summary>Game options</summary>
      <p class="muted">${optionLabels.length ? optionLabels.map(escapeHtml).join(" · ") : "Default base rules"}</p>
    </details>
    <details class="detail-disclosure">
      <summary>Counter key</summary>
      <p class="muted">Total / Played / Left</p>
    </details>
    ${canEndEarly ? '<button class="button button-danger end-game-button" type="button" data-action="end-game">End Game</button>' : ""}`;
}

export function getScoringChoice(choiceId, diceAvailable, addToFill) {
  return legalScoringChoices(diceAvailable, addToFill).find((choice) => choice.id === choiceId);
}
