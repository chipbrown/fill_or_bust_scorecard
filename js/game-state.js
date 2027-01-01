import {
  CARD_TOTALS,
  CARD_TYPES,
  DEFAULT_RULE_OPTIONS,
  cardBonus,
  scoreSet,
  shouldForceRoll,
  validateScoringSets,
  vengeancePenalty,
} from "./game-rules.js";

function normalizeActiveCard(game) {
  const turn = game?.currentTurn;
  const currentCard = turn?.currentCard;
  if (!currentCard || !turn.cardSequence.length) return game;
  const sequenceCard = [...turn.cardSequence].reverse().find(
    (card) => card.type === currentCard.type && card.startRollIndex === currentCard.startRollIndex,
  );
  if (sequenceCard) {
    Object.assign(sequenceCard, currentCard);
    turn.currentCard = sequenceCard;
  }
  return game;
}

export function normalizeGameState(game) {
  return normalizeActiveCard(game);
}

const clone = (value) => normalizeActiveCard(structuredClone(value));

function makeId() {
  return globalThis.crypto?.randomUUID?.() || `g-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function emptyStats() {
  return {
    fills: 0,
    busts: 0,
    pointsLost: 0,
    pushYourLuck: 0,
    noDice: 0,
    vengeanceServed: 0,
    vengeanceReceived: 0,
    vengeanceFrom: [],
    cardsReceived: Object.fromEntries(Object.keys(CARD_TOTALS).map((type) => [type, 0])),
    cardsFilled: Object.fromEntries(Object.keys(CARD_TOTALS).map((type) => [type, 0])),
  };
}

function makeTurn(participantId) {
  return {
    id: makeId(),
    participantId,
    status: "awaiting-card",
    pointsAtRisk: 0,
    cardSequence: [],
    currentCard: null,
    rolls: [],
    pendingSets: [],
    diceRemaining: 6,
    outcome: null,
    startedAt: new Date().toISOString(),
  };
}

function makeDeck() {
  return {
    totals: { ...CARD_TOTALS },
    played: Object.fromEntries(Object.keys(CARD_TOTALS).map((type) => [type, 0])),
    remaining: { ...CARD_TOTALS },
    shuffleCount: 1,
    mismatch: null,
  };
}

function snapshotForUndo(game) {
  const snapshot = clone(game);
  snapshot.undoHistory = [];
  return snapshot;
}

function pushUndo(game, action) {
  game.undoHistory.push({ action, snapshot: snapshotForUndo(game) });
}

function getParticipant(game, id) {
  return game.participants.find((participant) => participant.id === id);
}

export function currentParticipant(game) {
  return game.participants[game.currentParticipantIndex] || null;
}

function updateDeck(game, cardType) {
  const deck = game.deck;
  const expected = deck.remaining[cardType];

  if (expected <= 0) {
    deck.mismatch = {
      cardType,
      expected: Math.max(0, expected),
      message: `Unexpected card played: ${cardType}. Check the physical deck for missing cards.`,
    };
    deck.played = Object.fromEntries(Object.keys(CARD_TOTALS).map((type) => [type, 0]));
    deck.remaining = { ...CARD_TOTALS };
    deck.shuffleCount += 1;
  }

  deck.played[cardType] += 1;
  deck.remaining[cardType] = Math.max(0, deck.totals[cardType] - deck.played[cardType]);
}

function highestParticipants(game) {
  const maxScore = Math.max(...game.participants.map((participant) => participant.score));
  return game.participants.filter((participant) => participant.score === maxScore);
}

function isLeadingOrTied(game, participant) {
  return highestParticipants(game).some((leader) => leader.id === participant.id);
}

function bankPoints(game, turn) {
  const participant = getParticipant(game, turn.participantId);
  participant.score += turn.pointsAtRisk;
  turn.pointsAtRisk = 0;
}

function nextIndexAfter(game, participantId, allowedIds = null) {
  const start = game.participants.findIndex((participant) => participant.id === participantId);
  for (let offset = 1; offset <= game.participants.length; offset += 1) {
    const index = (start + offset) % game.participants.length;
    if (!allowedIds || allowedIds.includes(game.participants[index].id)) return index;
  }
  return -1;
}

function finishGame(game, winner) {
  game.status = "complete";
  game.winnerId = winner?.id || null;
  game.winnerIds = winner ? [winner.id] : [];
  game.completionKind = "normal";
  game.currentTurn = null;
  game.showdownRemaining = [];
}

export function endGameEarly(game) {
  if (!["active", "showdown"].includes(game.status)) {
    throw new Error("Only an active game can be ended early.");
  }
  const next = clone(game);
  const winners = highestParticipants(next);
  next.status = "complete";
  next.winnerIds = winners.map((winner) => winner.id);
  next.winnerId = winners.length === 1 ? winners[0].id : null;
  next.completionKind = "early";
  next.currentTurn = null;
  next.showdownLeaderId = null;
  next.showdownRemaining = [];
  return next;
}

function nextTurn(game, participantIndex) {
  if (participantIndex < 0) {
    finishGame(game, highestParticipants(game)[0]);
    return;
  }
  game.currentParticipantIndex = participantIndex;
  game.currentTurn = makeTurn(game.participants[participantIndex].id);
}

function advanceAfterTurn(game, endedParticipantId) {
  const endedIndex = game.participants.findIndex((participant) => participant.id === endedParticipantId);
  const leaders = highestParticipants(game);
  const incumbent = game.status === "showdown"
    ? game.participants.find((participant) => participant.id === game.showdownLeaderId)
    : null;
  const leader = incumbent && leaders.some((participant) => participant.id === incumbent.id)
    ? incumbent
    : leaders[0];
  const leaderAtTarget = leader.score >= game.target;

  if (game.status !== "showdown" && leaderAtTarget) {
    if (!game.options.showDown) {
      finishGame(game, leader);
      return;
    }

    game.status = "showdown";
    game.showdownLeaderId = leader.id;
    game.showdownRemaining = game.participants
      .filter((participant) => participant.id !== leader.id)
      .map((participant) => participant.id);
    if (game.showdownRemaining.length === 0) {
      finishGame(game, leader);
      return;
    }
    nextTurn(game, nextIndexAfter(game, endedParticipantId, game.showdownRemaining));
    return;
  }

  if (game.status === "showdown") {
    if (!leaderAtTarget) {
      game.status = "active";
      game.showdownLeaderId = null;
      game.showdownRemaining = [];
      nextTurn(game, (endedIndex + 1) % game.participants.length);
      return;
    }

    if (leader.id !== game.showdownLeaderId) {
      game.showdownLeaderId = leader.id;
      game.showdownRemaining = game.participants
        .filter((participant) => participant.id !== leader.id)
        .map((participant) => participant.id);
    } else {
      game.showdownRemaining = game.showdownRemaining.filter((id) => id !== endedParticipantId);
    }

    if (game.showdownRemaining.length === 0) {
      finishGame(game, leader);
      return;
    }
    nextTurn(game, nextIndexAfter(game, endedParticipantId, game.showdownRemaining));
    return;
  }

  nextTurn(game, (endedIndex + 1) % game.participants.length);
}

function recordTurnAndAdvance(game, outcome) {
  const turn = game.currentTurn;
  if (outcome === "ended-by-card" && turn.currentCard) {
    turn.currentCard.status = "ended";
  } else if (outcome === "target-reached" && turn.currentCard && turn.currentCard.status !== "fulfilled") {
    turn.currentCard.status = "ended";
  } else if (outcome === "must-bust-kept" && turn.currentCard) {
    turn.currentCard.status = "fulfilled";
  } else if (["busted", "must-bust-penalty"].includes(outcome) && turn.currentCard) {
    turn.currentCard.status = "busted";
  }
  turn.outcome = outcome;
  turn.status = ["banked", "target-reached"].includes(outcome) ? "banked" : outcome;
  game.turnHistory.push(clone(turn));
  const endedParticipantId = turn.participantId;
  game.currentTurn = null;
  advanceAfterTurn(game, endedParticipantId);
}

function completeVengeance(game, turn) {
  const participant = getParticipant(game, turn.participantId);
  const leaders = highestParticipants(game).filter((leader) => leader.id !== participant.id);
  if (leaders.length === 0) {
    turn.currentCard.status = "declined/replaced";
    turn.currentCard = null;
    turn.status = "awaiting-card";
    return;
  }

  const penalty = vengeancePenalty(game.options);
  const losses = leaders.map((leader) => {
    const lost = Math.min(leader.score, penalty);
    leader.score -= lost;
    leader.stats.pointsLost += lost;
    leader.stats.vengeanceReceived += 1;
    if (!leader.stats.vengeanceFrom.includes(participant.name)) {
      leader.stats.vengeanceFrom.push(participant.name);
    }
    return lost;
  });

  participant.stats.vengeanceServed += 1;
  if (game.options.vengeanceStealPoints) {
    participant.stats.pointsLost += turn.pointsAtRisk;
    participant.score += Math.min(penalty, losses[0] || 0);
    turn.pointsAtRisk = 0;
  } else if (game.options.vengeanceNoPoints) {
    participant.stats.pointsLost += turn.pointsAtRisk;
    turn.pointsAtRisk = 0;
  } else {
    bankPoints(game, turn);
  }

  turn.currentCard.status = "fulfilled";
  participant.stats.cardsFilled[turn.currentCard.type] += 1;
  turn.diceRemaining = 6;
  turn.status = "fill-complete";
}

function completeFill(game, turn) {
  const participant = getParticipant(game, turn.participantId);
  const card = turn.currentCard;
  participant.stats.fills += 1;

  if (!card) {
    turn.diceRemaining = 6;
    turn.status = "fill-complete";
    return;
  }

  card.progress += 1;

  if (card.type === CARD_TYPES.MUST_BUST) {
    turn.diceRemaining = 6;
    turn.status = "rolling";
    return;
  }

  if (card.type === CARD_TYPES.DOUBLE_TROUBLE && card.progress < 2) {
    turn.diceRemaining = 6;
    turn.status = "rolling";
    return;
  }

  if (card.type === CARD_TYPES.VENGEANCE_2500) {
    completeVengeance(game, turn);
    if (
      game.currentTurn === turn &&
      turn.status === "fill-complete" &&
      highestParticipants(game)[0].score >= game.target
    ) {
      recordTurnAndAdvance(game, "target-reached");
    }
    return;
  }

  turn.pointsAtRisk += cardBonus(card.type);
  if (card.type === CARD_TYPES.DOUBLE_TROUBLE) {
    turn.pointsAtRisk *= 2;
    bankPoints(game, turn);
  }
  card.status = "fulfilled";
  participant.stats.cardsFilled[card.type] += 1;
  turn.diceRemaining = 6;
  turn.status = "fill-complete";
  if (highestParticipants(game)[0].score >= game.target) {
    recordTurnAndAdvance(game, "target-reached");
  }
}

export function createGame({ participants, target, options }) {
  if (!Array.isArray(participants) || participants.length < 2) {
    throw new Error("Choose at least two players or teams.");
  }
  if (!Number.isFinite(target) || target <= 0) {
    throw new Error("The target score must be greater than zero.");
  }

  const gameParticipants = participants.map((participant, position) => ({
    id: participant.id || makeId(),
    name: participant.name.trim(),
    kind: participant.kind === "team" ? "team" : "individual",
    position,
    score: 0,
    stats: emptyStats(),
  }));
  if (gameParticipants.some((participant) => !participant.name)) {
    throw new Error("Every player or team needs a name.");
  }
  const resolvedOptions = { ...DEFAULT_RULE_OPTIONS, ...options };
  if (resolvedOptions.vengeanceNoPoints && resolvedOptions.vengeanceStealPoints) {
    throw new Error("Vengeance - No Points and Steal Points cannot both be enabled.");
  }

  return {
    id: makeId(),
    target,
    options: resolvedOptions,
    status: "active",
    participants: gameParticipants,
    currentParticipantIndex: 0,
    currentTurn: makeTurn(gameParticipants[0].id),
    turnHistory: [],
    deck: makeDeck(),
    undoHistory: [],
    showdownLeaderId: null,
    showdownRemaining: [],
    winnerId: null,
    winnerIds: [],
    completionKind: null,
    startedAt: new Date().toISOString(),
  };
}

export function selectCard(game, cardType) {
  const next = clone(game);
  const turn = next.currentTurn;
  if (!turn || turn.status !== "awaiting-card") {
    throw new Error("A card can only be selected when the turn is waiting for one.");
  }
  if (!(cardType in CARD_TOTALS)) throw new Error("Choose a card from the available list.");
  pushUndo(next, "select-card");
  updateDeck(next, cardType);

  const card = {
    type: cardType,
    status: "pending",
    progress: 0,
    accepted: false,
    startRollIndex: turn.rolls.length,
  };
  turn.cardSequence.push(card);
  turn.currentCard = card;
  getParticipant(next, turn.participantId).stats.cardsReceived[cardType] += 1;

  if (cardType === CARD_TYPES.NO_DICE) {
    const participant = getParticipant(next, turn.participantId);
    participant.stats.noDice += 1;
    participant.stats.pointsLost += turn.pointsAtRisk;
    turn.pointsAtRisk = 0;
    recordTurnAndAdvance(next, "ended-by-card");
    return { game: next, message: "No Dice ends the turn. Unbanked points were lost." };
  }

  if (cardType === CARD_TYPES.VENGEANCE_2500) {
    if (isLeadingOrTied(next, getParticipant(next, turn.participantId))) {
      card.status = "declined/replaced";
      turn.currentCard = null;
      turn.status = "awaiting-card";
      return { game: next, message: "A leader cannot accept Vengeance. Select a replacement card." };
    }
    turn.status = "resolving-card";
    return { game: next, message: "Accept Vengeance or discard it for a replacement card.", decisionRequired: true };
  }

  if (cardType === CARD_TYPES.MUST_BUST && next.options.mustBustPenalty && turn.pointsAtRisk > 0) {
    bankPoints(next, turn);
    if (getParticipant(next, turn.participantId).score >= next.target) {
      recordTurnAndAdvance(next, "target-reached");
      return { game: next, message: "Must Bust! points were banked before the penalty sequence." };
    }
  }
  turn.status = "rolling";
  return { game: next, message: `${cardType} selected.` };
}

export function resolveVengeance(game, accept) {
  const next = clone(game);
  const turn = next.currentTurn;
  if (!turn?.currentCard || turn.currentCard.type !== CARD_TYPES.VENGEANCE_2500 || turn.status !== "resolving-card") {
    throw new Error("There is no Vengeance decision to resolve.");
  }
  pushUndo(next, accept ? "accept-vengeance" : "decline-vengeance");
  if (!accept) {
    turn.currentCard.status = "declined/replaced";
    turn.currentCard = null;
    turn.status = "awaiting-card";
    return { game: next, message: "Vengeance discarded. Select a replacement card." };
  }
  turn.currentCard.accepted = true;
  turn.currentCard.status = "accepted";
  turn.status = "rolling";
  return { game: next, message: "Vengeance accepted. Fill or Bust according to the active options." };
}

export function addScoringSet(game, choice) {
  const next = clone(game);
  const turn = next.currentTurn;
  if (!turn || !["rolling", "fill-complete"].includes(turn.status)) {
    throw new Error("Scoring dice can only be entered during a roll.");
  }
  if (turn.status === "fill-complete") throw new Error("Choose Stop or New Card after a Fill.");

  const used = turn.pendingSets.reduce((sum, set) => sum + set.values.length, 0);
  const remaining = turn.diceRemaining - used;
  if (choice.values.length > remaining || scoreSet(choice) <= 0) {
    throw new Error("That scoring set is not valid for the available dice.");
  }
  if (choice.addToFill && !next.options.addToFill) {
    throw new Error("Add to Fill is not enabled for this game.");
  }
  pushUndo(next, "enter-scoring-set");
  turn.pendingSets.push({ values: [...choice.values], addToFill: Boolean(choice.addToFill) });
  return next;
}

export function removePendingSet(game, index) {
  const next = clone(game);
  const turn = next.currentTurn;
  if (!turn?.pendingSets[index]) return next;
  pushUndo(next, "remove-scoring-set");
  turn.pendingSets.splice(index, 1);
  return next;
}

export function commitRoll(game) {
  const next = clone(game);
  const turn = next.currentTurn;
  if (!turn || turn.status !== "rolling") throw new Error("The current turn is not ready to roll.");
  const result = validateScoringSets(turn.pendingSets, turn.diceRemaining, next.options);
  if (!result.valid) throw new Error(result.error);
  pushUndo(next, "commit-roll");

  turn.rolls.push({
    number: turn.rolls.length + 1,
    diceRemainingBefore: turn.diceRemaining,
    scoringSets: clone(turn.pendingSets),
    diceSetAside: result.diceSetAside,
    pointsScored: result.points,
  });
  turn.diceRemaining -= result.diceSetAside;
  turn.pointsAtRisk += result.points;
  turn.pendingSets = [];
  if (turn.diceRemaining === 0) completeFill(next, turn);
  return next;
}

export function startNextCard(game) {
  const next = clone(game);
  const turn = next.currentTurn;
  if (!turn || turn.status !== "fill-complete") throw new Error("A new card is available only after a Fill.");
  pushUndo(next, "new-card");
  turn.currentCard = null;
  turn.diceRemaining = 6;
  turn.pendingSets = [];
  turn.status = "awaiting-card";
  return next;
}

export function canStop(game) {
  const turn = game.currentTurn;
  if (!turn || turn.pendingSets.length > 0) return false;
  if (turn.status === "fill-complete") return true;
  if (turn.status !== "rolling") return false;
  if (turn.rolls.length <= (turn.currentCard?.startRollIndex ?? turn.rolls.length)) return false;
  return !shouldForceRoll(turn.currentCard, game.options);
}

export function stopTurn(game) {
  if (!canStop(game)) throw new Error("This card requires another roll, or the entered scoring set must be committed first.");
  const next = clone(game);
  pushUndo(next, "stop-turn");
  bankPoints(next, next.currentTurn);
  recordTurnAndAdvance(next, "banked");
  return next;
}

function isForcedBust(turn, options) {
  return shouldForceRoll(turn.currentCard, options);
}

export function bustTurn(game) {
  const next = clone(game);
  const turn = next.currentTurn;
  if (!turn || turn.status !== "rolling") {
    throw new Error("Bust is only available during an active turn.");
  }
  if (turn.pendingSets.length > 0) {
    throw new Error("Commit or remove the entered scoring sets before recording a Bust.");
  }
  pushUndo(next, "bust-turn");
  const participant = getParticipant(next, turn.participantId);
  const lost = turn.pointsAtRisk;
  participant.stats.busts += 1;

  if (turn.currentCard?.type === CARD_TYPES.MUST_BUST && next.options.mustBustPenalty) {
    const actualLoss = Math.min(participant.score, lost);
    participant.score -= actualLoss;
    participant.stats.pointsLost += actualLoss;
    turn.pointsAtRisk = 0;
    recordTurnAndAdvance(next, "must-bust-penalty");
  } else if (turn.currentCard?.type === CARD_TYPES.MUST_BUST) {
    bankPoints(next, turn);
    recordTurnAndAdvance(next, "must-bust-kept");
  } else {
    participant.stats.pointsLost += lost;
    if (!isForcedBust(turn, next.options)) participant.stats.pushYourLuck += lost;
    turn.pointsAtRisk = 0;
    recordTurnAndAdvance(next, "busted");
  }
  return next;
}

export function shuffleDeck(game) {
  const next = clone(game);
  pushUndo(next, "shuffle-deck");
  next.deck.played = Object.fromEntries(Object.keys(CARD_TOTALS).map((type) => [type, 0]));
  next.deck.remaining = { ...CARD_TOTALS };
  next.deck.shuffleCount += 1;
  next.deck.mismatch = null;
  return next;
}

export function undoLastAction(game) {
  if (!game.undoHistory.length) throw new Error("There is no action to undo.");
  const previous = game.undoHistory.at(-1);
  const restored = clone(previous.snapshot);
  restored.undoHistory = game.undoHistory.slice(0, -1);
  return restored;
}

export function returnToPreviousTurn(game) {
  const currentId = game.currentTurn?.participantId;
  const index = game.undoHistory.findLastIndex(
    (entry) => entry.snapshot.currentTurn && entry.snapshot.currentTurn.participantId !== currentId,
  );
  if (index < 0) throw new Error("There is no previous player's turn to return to.");
  const restored = clone(game.undoHistory[index].snapshot);
  restored.undoHistory = game.undoHistory.slice(0, index);
  return restored;
}

export function createNextTurn(game, participantId) {
  const next = clone(game);
  const index = next.participants.findIndex((participant) => participant.id === participantId);
  if (index < 0) throw new Error("The selected participant is not in this game.");
  next.currentParticipantIndex = index;
  next.currentTurn = makeTurn(participantId);
  return next;
}
