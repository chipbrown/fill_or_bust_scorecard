export const CARD_TYPES = Object.freeze({
  BONUS_300: "bonus-300",
  BONUS_400: "bonus-400",
  BONUS_500: "bonus-500",
  NO_DICE: "no-dice",
  FILL_1000: "fill-1000",
  MUST_BUST: "must-bust",
  VENGEANCE_2500: "vengeance-2500",
  DOUBLE_TROUBLE: "double-trouble",
});

export const CARD_TOTALS = Object.freeze({
  [CARD_TYPES.BONUS_300]: 12,
  [CARD_TYPES.BONUS_400]: 10,
  [CARD_TYPES.BONUS_500]: 8,
  [CARD_TYPES.NO_DICE]: 8,
  [CARD_TYPES.FILL_1000]: 6,
  [CARD_TYPES.MUST_BUST]: 4,
  [CARD_TYPES.VENGEANCE_2500]: 4,
  [CARD_TYPES.DOUBLE_TROUBLE]: 2,
});

export const CARD_LABELS = Object.freeze({
  [CARD_TYPES.BONUS_300]: "Bonus 300",
  [CARD_TYPES.BONUS_400]: "Bonus 400",
  [CARD_TYPES.BONUS_500]: "Bonus 500",
  [CARD_TYPES.NO_DICE]: "No Dice",
  [CARD_TYPES.FILL_1000]: "Fill 1000",
  [CARD_TYPES.MUST_BUST]: "Must Bust!",
  [CARD_TYPES.VENGEANCE_2500]: "Vengeance 2500",
  [CARD_TYPES.DOUBLE_TROUBLE]: "Double Trouble",
});

const BONUS_POINTS = Object.freeze({
  [CARD_TYPES.BONUS_300]: 300,
  [CARD_TYPES.BONUS_400]: 400,
  [CARD_TYPES.BONUS_500]: 500,
  [CARD_TYPES.FILL_1000]: 1000,
});

export const DEFAULT_RULE_OPTIONS = Object.freeze({
  showDown: true,
  addToFill: true,
  mustBustPenalty: false,
  vengeanceNoQuitters: false,
  vengeanceNoPoints: false,
  vengeanceStealPoints: false,
  teamPlayVengeance5000: false,
});

export function scoreSet(set) {
  const values = [...set.values].sort((a, b) => a - b);
  if (values.length === 1 && values[0] === 1) return 100;
  if (values.length === 1 && values[0] === 5) return 50;

  if (values.length === 3 && values.every((value) => value === values[0])) {
    return values[0] === 1 ? 1000 : values[0] * 100;
  }

  if (values.length === 6 && values.every((value, index) => value === index + 1)) {
    return 1500;
  }

  if (
    values.length === 2 &&
    ((values[0] === 1 && values[1] === 4) || (values[0] === 2 && values[1] === 3))
  ) {
    return 50;
  }

  return 0;
}

export function legalScoringChoices(diceAvailable, addToFill) {
  const choices = [
    { id: "single-1", label: "Single 1", values: [1], points: 100, addToFill: false },
    { id: "single-5", label: "Single 5", values: [5], points: 50, addToFill: false },
  ];

  for (let value = 1; value <= 6; value += 1) {
    choices.push({
      id: `triple-${value}`,
      label: `Three ${value}s`,
      values: [value, value, value],
      points: value === 1 ? 1000 : value * 100,
      addToFill: false,
    });
  }

  choices.push(
    { id: "straight", label: "Straight 1–6", values: [1, 2, 3, 4, 5, 6], points: 1500, addToFill: false },
    { id: "pair-1-4", label: "1 + 4 (Fill)", values: [1, 4], points: 50, addToFill: true },
    { id: "pair-2-3", label: "2 + 3 (Fill)", values: [2, 3], points: 50, addToFill: true },
  );

  return choices.map((choice) => ({
    ...choice,
    available: choice.values.length <= diceAvailable && (!choice.addToFill || addToFill),
  }));
}

export function validateScoringSets(sets, diceAvailable, options) {
  if (!Array.isArray(sets) || sets.length === 0) {
    return { valid: false, error: "Select at least one scoring set before rolling." };
  }

  const diceSetAside = sets.reduce((sum, set) => sum + set.values.length, 0);
  if (diceSetAside > diceAvailable) {
    return { valid: false, error: "The selected scoring sets use more dice than are available." };
  }

  const containsStraight = sets.some((set) => set.values.length === 6);
  if (containsStraight && (sets.length !== 1 || diceAvailable !== 6)) {
    return { valid: false, error: "A straight uses all six dice on a single throw." };
  }

  const containsAddToFill = sets.some((set) => set.addToFill);
  if (containsAddToFill && !options.addToFill) {
    return { valid: false, error: "Add to Fill is not enabled for this game." };
  }
  if (containsAddToFill && diceSetAside !== diceAvailable) {
    return { valid: false, error: "Add to Fill combinations can only be used to complete a Fill." };
  }

  for (const set of sets) {
    if (scoreSet(set) <= 0) {
      return { valid: false, error: "One of the selected scoring sets is not valid." };
    }
  }

  return {
    valid: true,
    diceSetAside,
    points: sets.reduce((sum, set) => sum + scoreSet(set), 0),
  };
}

export function cardBonus(cardType) {
  return BONUS_POINTS[cardType] || 0;
}

export function cardImage(cardType) {
  return `./assets/svg/card-${cardType}.svg`;
}

export function shouldForceRoll(card, options) {
  if (!card || card.status === "fulfilled" || card.status === "declined/replaced") return false;
  if (card.type === CARD_TYPES.FILL_1000 || card.type === CARD_TYPES.MUST_BUST) return true;
  if (card.type === CARD_TYPES.DOUBLE_TROUBLE) return card.progress < 2;
  return card.type === CARD_TYPES.VENGEANCE_2500 && card.accepted && options.vengeanceNoQuitters;
}

export function vengeancePenalty(options) {
  return options.teamPlayVengeance5000 ? 5000 : 2500;
}

export function cardImageForDie(value) {
  return `./assets/svg/dice-${value}.svg`;
}
