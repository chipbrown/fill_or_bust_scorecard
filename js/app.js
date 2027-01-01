import { DEFAULT_RULE_OPTIONS } from "./game-rules.js";
import {
  addScoringSet,
  bustTurn,
  commitRoll,
  createGame,
  currentParticipant,
  endGameEarly,
  removePendingSet,
  resolveVengeance,
  returnToPreviousTurn,
  selectCard,
  shuffleDeck,
  startNextCard,
  stopTurn,
  undoLastAction,
} from "./game-state.js";
import { emptySavedState, loadSavedState, saveSavedState } from "./persistence.js";
import {
  getScoringChoice,
  renderActiveGame,
  renderCardCounter,
  renderGameDetails,
  renderLeaderboard,
  renderSetup,
} from "./scorecard-ui.js?v=24";

const main = document.querySelector("#app-main");
const appGrid = document.querySelector("#app-grid");
const leaderboardPanel = document.querySelector("#leaderboard-panel");
const counterPanel = document.querySelector("#counter-panel");
const detailsPanel = document.querySelector("#details-panel");
const panelBackdrop = document.querySelector("#panel-backdrop");
const toast = document.querySelector("#toast");
const announcement = document.querySelector("#announcement");
const dialog = document.querySelector("#card-dialog");
let toastTimer;
let draggedParticipantIndex = null;
let persistenceWarning = "";
let dialogMode = null;

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);
}

let savedState;
try {
  savedState = loadSavedState();
} catch (error) {
  savedState = emptySavedState();
  persistenceWarning = error.message;
}

const app = {
  savedState,
  selectedParticipants: savedState.game
    ? savedState.game.participants.map(({ id, name, kind }) => ({ id, name, kind }))
    : [],
  ui: {
    openPanel: null,
    panelTrigger: null,
    rulesOpen: false,
    expandedParticipants: new Set(),
  },
};

function showToast(message, isError = false) {
  window.clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.toggle("error", isError);
  toast.hidden = false;
  toastTimer = window.setTimeout(() => {
    toast.hidden = true;
  }, 4200);
}

function announce(message) {
  announcement.textContent = "";
  window.requestAnimationFrame(() => {
    announcement.textContent = message;
  });
}

function persist() {
  try {
    saveSavedState(app.savedState);
    persistenceWarning = "";
    return true;
  } catch (error) {
    persistenceWarning = error.message;
    showToast(error.message, true);
    return false;
  }
}

function captureFocus() {
  const active = document.activeElement;
  if (!(active instanceof HTMLElement)) return null;
  if (active.matches("[data-option]")) return { option: active.dataset.option };
  if (active.id === "new-player-name" || active.id === "target-thousands") {
    return { id: active.id };
  }
  if (!active.dataset.action) return null;
  return {
    action: active.dataset.action,
    card: active.dataset.card,
    choice: active.dataset.choice,
    id: active.dataset.id,
    index: active.dataset.index,
    direction: active.dataset.direction,
  };
}

function restoreFocus(snapshot) {
  if (!snapshot) return;
  let target;
  if (snapshot.option) {
    target = [...document.querySelectorAll("[data-option]")].find((item) => item.dataset.option === snapshot.option);
  } else if (snapshot.id && !snapshot.action) {
    target = document.getElementById(snapshot.id);
  } else {
    target = [...document.querySelectorAll("[data-action]")].find((item) =>
      item.dataset.action === snapshot.action &&
      item.dataset.card === snapshot.card &&
      item.dataset.choice === snapshot.choice &&
      item.dataset.id === snapshot.id &&
      item.dataset.index === snapshot.index &&
      item.dataset.direction === snapshot.direction,
    );
  }
  (target || main).focus({ preventScroll: true });
}

function responsiveMode() {
  return {
    tabletLeaderboard: globalThis.matchMedia("(min-width: 850px) and (orientation: landscape)").matches,
  };
}

function setPanelVisibility(gameActive) {
  const { tabletLeaderboard } = responsiveMode();
  const panels = [
    [leaderboardPanel, "leaderboard-toggle"],
    [counterPanel, "counter-toggle"],
    [detailsPanel, "details-toggle"],
  ];
  for (const [panel, buttonId] of panels) {
    const button = document.getElementById(buttonId);
    const alwaysOpen = tabletLeaderboard && panel === leaderboardPanel;
    const open = alwaysOpen || app.ui.openPanel === panel.id;
    panel.hidden = !gameActive || !open;
    button.hidden = !gameActive || alwaysOpen;
    button.setAttribute("aria-expanded", String(open));
  }
  const overlayOpen = Boolean(gameActive && app.ui.openPanel && !(tabletLeaderboard && app.ui.openPanel === "leaderboard-panel"));
  panelBackdrop.hidden = !overlayOpen;
  main.inert = overlayOpen;
  document.body.classList.toggle("panel-open", overlayOpen);
}

function closePanel({ restore = true } = {}) {
  app.ui.openPanel = null;
  setPanelVisibility(Boolean(app.savedState.game && app.savedState.game.status !== "complete"));
  if (restore) app.ui.panelTrigger?.focus({ preventScroll: true });
  app.ui.panelTrigger = null;
}

function openPanel(panelId, trigger) {
  app.ui.openPanel = panelId;
  app.ui.panelTrigger = trigger;
  setPanelVisibility(Boolean(app.savedState.game && app.savedState.game.status !== "complete"));
  const panel = document.getElementById(panelId);
  panel?.focus({ preventScroll: true });
}

function refreshPanels() {
  const game = app.savedState.game;
  if (game) {
    leaderboardPanel.innerHTML = renderLeaderboard(game, app.ui.expandedParticipants);
    counterPanel.innerHTML = renderCardCounter(game);
    detailsPanel.innerHTML = renderGameDetails(game);
  } else {
    leaderboardPanel.replaceChildren();
    counterPanel.replaceChildren();
    detailsPanel.replaceChildren();
    app.ui.openPanel = null;
  }
  setPanelVisibility(Boolean(game && game.status !== "complete"));
}

function render() {
  const focusSnapshot = captureFocus();
  const game = app.savedState.game;
  const gameActive = Boolean(game && game.status !== "complete");
  appGrid.classList.toggle("game-active", gameActive);
  const warning = persistenceWarning
    ? `<div class="warning storage-warning" role="alert">${escapeHtml(persistenceWarning)}</div>`
    : "";
  main.innerHTML = warning + (game
    ? renderActiveGame(game)
    : renderSetup({
        players: app.savedState.players,
        selectedParticipants: app.selectedParticipants,
        targetThousands: app.savedState.targetThousands,
        options: app.savedState.options,
        rulesOpen: app.ui.rulesOpen,
      }));
  refreshPanels();
  restoreFocus(focusSnapshot);
  if (game?.currentTurn?.status === "resolving-card" && !dialog.open) openVengeanceDialog();
}

function openVengeanceDialog() {
  const game = app.savedState.game;
  const card = game?.currentTurn?.currentCard;
  if (!card || dialog.open) return;
  document.querySelector("#dialog-title").textContent = "Vengeance 2500";
  document.querySelector("#dialog-body").innerHTML = `
    <img class="dialog-card-image" src="./assets/svg/card-vengeance-2500.svg" alt="Vengeance 2500 card" />
    <p>Accept and attempt to Fill, or discard the card and choose a replacement.</p>`;
  document.querySelector("#dialog-actions").innerHTML = `
    <button class="button button-primary" type="button" data-action="vengeance-accept">Accept Vengeance</button>
    <button class="button" type="button" data-action="vengeance-decline">Discard and replace</button>
    <button class="button button-danger" type="button" data-action="end-game">End Game</button>`;
  dialogMode = "vengeance";
  dialog.showModal();
}

function openEndGameDialog() {
  const game = app.savedState.game;
  if (!game || !["active", "showdown"].includes(game.status)) return;
  const pointsAtRisk = game.currentTurn?.pointsAtRisk || 0;
  document.querySelector("#dialog-title").textContent = "End game early?";
  document.querySelector("#dialog-body").innerHTML = `
    <p>The game will finish using banked scores only.</p>
    <p><strong>${pointsAtRisk.toLocaleString()} points at risk</strong> will not count.</p>`;
  document.querySelector("#dialog-actions").innerHTML = `
    <button class="button" type="button" data-action="end-game-cancel">Cancel</button>
    <button class="button button-danger" type="button" data-action="end-game-confirm">End game</button>`;
  dialogMode = "end-game";
  if (!dialog.open) dialog.showModal();
}

function finishAction(result, message) {
  app.savedState.game = result?.game || result;
  persist();
  render();
  if (message) {
    announce(message);
    showToast(message);
  }
}

function handleError(error) {
  showToast(error.message, true);
  announce(`Error: ${error.message}`);
}

function makeId() {
  return globalThis.crypto?.randomUUID?.() || `p-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function toggleSavedPlayer(playerId) {
  const player = app.savedState.players.find((item) => item.id === playerId);
  if (!player) throw new Error("That saved player could not be found.");
  const existingIndex = app.selectedParticipants.findIndex(
    (participant) => participant.kind === "individual" && participant.id === playerId,
  );
  if (existingIndex >= 0) app.selectedParticipants.splice(existingIndex, 1);
  else app.selectedParticipants.push({ id: player.id, name: player.name, kind: "individual" });
}

function addPlayer() {
  const input = document.querySelector("#new-player-name");
  const name = input.value.trim();
  if (!name) throw new Error("Enter a player or team name first.");
  if (app.savedState.players.some((player) => player.name.toLocaleLowerCase() === name.toLocaleLowerCase())) {
    throw new Error("A saved player with that name already exists.");
  }
  const player = { id: makeId(), name, favorite: false };
  app.savedState.players.push(player);
  app.selectedParticipants.push({ id: player.id, name: player.name, kind: "individual" });
  input.value = "";
}

function startGame() {
  const targetInput = document.querySelector("#target-thousands");
  const targetThousands = Number(targetInput.value);
  if (!Number.isFinite(targetThousands) || targetThousands <= 0) {
    throw new Error("Enter a positive target score in thousands.");
  }
  if (app.selectedParticipants.length < 2) throw new Error("Choose at least two players or teams.");

  const options = { ...app.savedState.options };
  if (options.vengeanceNoPoints && options.vengeanceStealPoints) {
    throw new Error("Vengeance - No Points and Steal Points cannot both be enabled.");
  }
  const target = Math.round(targetThousands * 1000);
  app.savedState.options = options;
  app.savedState.targetThousands = targetThousands;
  app.savedState.game = createGame({
    participants: app.selectedParticipants,
    target,
    options,
  });
  persist();
  render();
  announce(`Game started. ${currentParticipant(app.savedState.game).name} goes first.`);
}

function runGameAction(action, target) {
  const game = app.savedState.game;
  if (!game) throw new Error("There is no active game.");
  switch (action) {
    case "select-card": {
      const result = selectCard(game, target.dataset.card);
      finishAction(result, result.message);
      break;
    }
    case "vengeance-accept":
    case "vengeance-decline": {
      const result = resolveVengeance(game, action === "vengeance-accept");
      if (dialog.open) {
        dialog.close();
        main.focus();
      }
      finishAction(result, result.message);
      break;
    }
    case "add-set": {
      const turn = game.currentTurn;
      const used = turn.pendingSets.reduce((sum, set) => sum + set.values.length, 0);
      const choice = getScoringChoice(target.dataset.choice, turn.diceRemaining - used, game.options.addToFill);
      if (!choice?.available) throw new Error("That scoring choice is not available.");
      finishAction(addScoringSet(game, choice));
      break;
    }
    case "remove-set":
      finishAction(removePendingSet(game, Number(target.dataset.index)));
      break;
    case "commit-roll":
      finishAction(commitRoll(game), "Roll recorded.");
      break;
    case "stop":
      finishAction(stopTurn(game), "Points banked.");
      break;
    case "bust":
      finishAction(bustTurn(game), "Bust recorded.");
      break;
    case "new-card":
      finishAction(startNextCard(game), "Choose the next physical card.");
      break;
    case "undo":
      finishAction(undoLastAction(game), "Undid the most recent action.");
      break;
    case "previous-turn":
      finishAction(returnToPreviousTurn(game), "Returned to the previous player's turn.");
      break;
    case "shuffle-deck":
      finishAction(shuffleDeck(game), "Deck shuffle recorded.");
      break;
    case "new-game":
      app.selectedParticipants = game.participants.map(({ id, name, kind }) => ({ id, name, kind }));
      app.savedState.game = null;
      closePanel({ restore: false });
      persist();
      render();
      break;
    default:
      break;
  }
}

document.addEventListener("click", (event) => {
  const target = event.target.closest("[data-action]");
  if (!target) return;
  const { action } = target.dataset;
  try {
    if (action === "favorite") {
      const player = app.savedState.players.find((item) => item.id === target.dataset.id);
      if (!player) throw new Error("That saved player could not be found.");
      player.favorite = !player.favorite;
      persist();
      render();
    } else if (action === "toggle-player") {
      toggleSavedPlayer(target.dataset.id);
      render();
    } else if (action === "add-player") {
      addPlayer();
      persist();
      render();
    } else if (action === "remove-participant") {
      app.selectedParticipants.splice(Number(target.dataset.index), 1);
      render();
    } else if (action === "move-participant") {
      const index = Number(target.dataset.index);
      const destination = index + Number(target.dataset.direction);
      if (destination < 0 || destination >= app.selectedParticipants.length) return;
      [app.selectedParticipants[index], app.selectedParticipants[destination]] = [
        app.selectedParticipants[destination],
        app.selectedParticipants[index],
      ];
      render();
    } else if (action === "start-game") {
      startGame();
    } else if (action === "toggle-panel") {
      const panelId = target.getAttribute("aria-controls");
      if (app.ui.openPanel === panelId) closePanel();
      else openPanel(panelId, target);
    } else if (action === "close-panel") {
      closePanel();
    } else if (action === "end-game") {
      openEndGameDialog();
    } else if (action === "end-game-cancel") {
      dialog.close();
    } else if (action === "end-game-confirm") {
      finishAction(endGameEarly(app.savedState.game), "Game ended early. Final scores shown.");
      if (dialog.open) dialog.close();
      closePanel({ restore: false });
    } else {
      runGameAction(action, target);
    }
  } catch (error) {
    handleError(error);
  }
});

document.addEventListener("change", (event) => {
  const target = event.target;
  if (target.matches("[data-option]")) {
    const option = target.dataset.option;
    app.savedState.options[option] = target.checked;
    if (target.checked && option === "vengeanceNoPoints") app.savedState.options.vengeanceStealPoints = false;
    if (target.checked && option === "vengeanceStealPoints") app.savedState.options.vengeanceNoPoints = false;
    persist();
    render();
  }
  if (target.matches("#target-thousands")) {
    const value = Number(target.value);
    if (!Number.isFinite(value) || value <= 0) {
      handleError(new Error("Enter a positive target score in thousands."));
      return;
    }
    app.savedState.targetThousands = value;
    persist();
    render();
  }
});

document.addEventListener("toggle", (event) => {
  const disclosure = event.target;
  if (!(disclosure instanceof HTMLDetailsElement)) return;
  if (disclosure.dataset.disclosure === "rules") app.ui.rulesOpen = disclosure.open;
  if (disclosure.dataset.participantDetails) {
    if (disclosure.open) app.ui.expandedParticipants.add(disclosure.dataset.participantDetails);
    else app.ui.expandedParticipants.delete(disclosure.dataset.participantDetails);
  }
}, true);

document.addEventListener("dragstart", (event) => {
  const row = event.target.closest("[data-order-index]");
  if (!row) return;
  draggedParticipantIndex = Number(row.dataset.orderIndex);
  event.dataTransfer.effectAllowed = "move";
});

document.addEventListener("dragover", (event) => {
  if (event.target.closest("[data-order-index]")) event.preventDefault();
});

document.addEventListener("drop", (event) => {
  const row = event.target.closest("[data-order-index]");
  if (!row || draggedParticipantIndex === null) return;
  event.preventDefault();
  const destination = Number(row.dataset.orderIndex);
  const [participant] = app.selectedParticipants.splice(draggedParticipantIndex, 1);
  app.selectedParticipants.splice(destination, 0, participant);
  draggedParticipantIndex = null;
  render();
});

dialog.addEventListener("cancel", (event) => {
  if (dialogMode === "vengeance" && app.savedState.game?.currentTurn?.status === "resolving-card") {
    event.preventDefault();
  }
});

dialog.addEventListener("close", () => {
  const previousMode = dialogMode;
  dialogMode = null;
  if (previousMode === "end-game" && app.savedState.game?.currentTurn?.status === "resolving-card") {
    window.requestAnimationFrame(openVengeanceDialog);
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && app.ui.openPanel) closePanel();
});

window.addEventListener("resize", () => {
  if (responsiveMode().tabletLeaderboard && app.ui.openPanel === "leaderboard-panel") {
    closePanel({ restore: false });
  } else {
    setPanelVisibility(Boolean(app.savedState.game && app.savedState.game.status !== "complete"));
  }
});

render();

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./service-worker.js").catch((error) => {
    showToast(`Offline support could not be enabled: ${error.message}`, true);
  });
}
