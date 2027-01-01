import { CARD_TOTALS, DEFAULT_RULE_OPTIONS } from "./game-rules.js";
import { normalizeGameState } from "./game-state.js";

const STORAGE_KEY = "fill-or-bust-scorecard";
const STORAGE_VERSION = 1;

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function validateSavedPlayers(players) {
  return (
    Array.isArray(players) &&
    players.every(
      (player) =>
        isRecord(player) &&
        typeof player.id === "string" &&
        typeof player.name === "string" &&
        player.name.trim().length > 0 &&
        typeof player.favorite === "boolean",
    )
  );
}

function validateTurn(turn, participantIds) {
  if (turn === null) return true;
  return (
    isRecord(turn) &&
    typeof turn.id === "string" &&
    participantIds.includes(turn.participantId) &&
    ["awaiting-card", "resolving-card", "rolling", "fill-complete", "banked", "busted", "ended-by-card", "must-bust-kept", "must-bust-penalty"].includes(turn.status) &&
    Number.isFinite(turn.pointsAtRisk) &&
    turn.pointsAtRisk >= 0 &&
    Array.isArray(turn.cardSequence) &&
    Array.isArray(turn.rolls) &&
    Array.isArray(turn.pendingSets) &&
    Number.isInteger(turn.diceRemaining) &&
    turn.diceRemaining >= 0 &&
    turn.diceRemaining <= 6
  );
}

function validateGame(game, checkUndo = true) {
  if (game === null) return true;
  if (!(
    isRecord(game) &&
    typeof game.id === "string" &&
    Number.isFinite(game.target) &&
    game.target > 0 &&
    ["active", "showdown", "complete"].includes(game.status) &&
    isRecord(game.options) &&
    Object.keys(DEFAULT_RULE_OPTIONS).every((key) => typeof game.options[key] === "boolean") &&
    !(game.options.vengeanceNoPoints && game.options.vengeanceStealPoints) &&
    Array.isArray(game.participants) &&
    game.participants.length >= 2 &&
    game.participants.every(
      (participant) =>
        isRecord(participant) &&
        typeof participant.id === "string" &&
        typeof participant.name === "string" &&
        Number.isFinite(participant.score) &&
        participant.score >= 0,
    ) &&
    Array.isArray(game.turnHistory) &&
    Array.isArray(game.undoHistory) &&
    isRecord(game.deck) &&
    (game.completionKind === undefined || game.completionKind === null || ["normal", "early"].includes(game.completionKind)) &&
    (game.winnerIds === undefined || (
      Array.isArray(game.winnerIds) &&
      game.winnerIds.every((id) => typeof id === "string")
    )) &&
    (game.status === "complete" || isRecord(game.currentTurn))
  )) return false;

  const participantIds = game.participants.map((participant) => participant.id);
  if (
    new Set(participantIds).size !== participantIds.length ||
    (game.winnerIds && game.winnerIds.some((id) => !participantIds.includes(id))) ||
    !Number.isInteger(game.currentParticipantIndex) ||
    game.currentParticipantIndex < 0 ||
    game.currentParticipantIndex >= game.participants.length ||
    !game.participants.every((participant) =>
      isRecord(participant.stats) &&
      Number.isFinite(participant.stats.fills) &&
      Number.isFinite(participant.stats.busts) &&
      Number.isFinite(participant.stats.pointsLost) &&
      Number.isFinite(participant.stats.pushYourLuck) &&
      Number.isFinite(participant.stats.noDice) &&
      Number.isFinite(participant.stats.vengeanceServed) &&
      Number.isFinite(participant.stats.vengeanceReceived) &&
      Array.isArray(participant.stats.vengeanceFrom) &&
      isRecord(participant.stats.cardsFilled) &&
      isRecord(participant.stats.cardsReceived) &&
      Object.keys(CARD_TOTALS).every(
        (type) =>
          Number.isFinite(participant.stats.cardsFilled[type]) &&
          Number.isFinite(participant.stats.cardsReceived[type]),
      ),
    ) ||
    !validateTurn(game.currentTurn, participantIds) ||
    !game.turnHistory.every((turn) => validateTurn(turn, participantIds)) ||
    (game.currentTurn !== null &&
      game.currentTurn.participantId !== game.participants[game.currentParticipantIndex].id) ||
    (checkUndo && !game.undoHistory.every(
      (entry) =>
        isRecord(entry) &&
        typeof entry.action === "string" &&
        validateGame(entry.snapshot, false),
    ))
  ) return false;

  const cardTypes = Object.keys(CARD_TOTALS);
  if (
    !isRecord(game.deck.totals) ||
    !isRecord(game.deck.played) ||
    !isRecord(game.deck.remaining) ||
    !cardTypes.every(
      (type) =>
        game.deck.totals[type] === CARD_TOTALS[type] &&
        Number.isInteger(game.deck.played[type]) &&
        Number.isInteger(game.deck.remaining[type]) &&
        game.deck.played[type] >= 0 &&
        game.deck.remaining[type] >= 0,
    )
  ) return false;

  return true;
}

function validateState(state) {
  const optionKeys = Object.keys(DEFAULT_RULE_OPTIONS);
  if (
    !isRecord(state) ||
    state.version !== STORAGE_VERSION ||
    !validateSavedPlayers(state.players) ||
    !isRecord(state.options) ||
    !optionKeys.every((key) => typeof state.options[key] === "boolean") ||
    (state.options.vengeanceNoPoints && state.options.vengeanceStealPoints) ||
    !validateGame(state.game) ||
    !Number.isFinite(state.targetThousands) ||
    state.targetThousands <= 0
  ) {
    throw new Error("Saved scorecard data is invalid or from an unsupported version.");
  }
  return state;
}

export function emptySavedState() {
  return {
    version: STORAGE_VERSION,
    players: [],
    options: { ...DEFAULT_RULE_OPTIONS },
    targetThousands: 10,
    game: null,
  };
}

export function loadSavedState(storage = globalThis.localStorage) {
  let serialized;
  try {
    serialized = storage.getItem(STORAGE_KEY);
  } catch (error) {
    throw new Error(`Saved game could not be read: ${error.message}`);
  }

  if (serialized === null) return emptySavedState();

  let parsed;
  try {
    parsed = JSON.parse(serialized);
  } catch {
    throw new Error("Saved scorecard data could not be decoded. Start a new game or clear browser storage.");
  }
  const state = validateState(parsed);
  normalizeGameState(state.game);
  return state;
}

export function saveSavedState(state, storage = globalThis.localStorage) {
  const serializedState = {
    version: STORAGE_VERSION,
    players: state.players,
    options: state.options,
    targetThousands: state.targetThousands,
    game: state.game,
  };
  validateState(serializedState);
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(serializedState));
  } catch (error) {
    throw new Error(`Your latest change was not saved: ${error.message}`);
  }
}
