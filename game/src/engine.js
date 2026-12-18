// KELIR DUEL — duel engine. Pure logic, no DOM: intents are telegraphed,
// cards block lanes, excess power counters. The UI animates the result.

import { CARDS, ENEMIES, cardById } from "./cards.js";

export function makeRng(seed) {
  let a = seed >>> 0 || 1;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle(rng, arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const TRICK_LABEL = {
  armor: (n) => `Gains ${n} armor`,
  heal: (n) => `Heals ${n}`,
  curse: () => "Curse: -1 energy next turn",
  steal: () => "Steals a card from your hand",
  enrage: (n) => `Enrage: strikes +${n} forever`,
};
export const trickLabel = (kind, n) => TRICK_LABEL[kind](n);

// Roll the enemy's next hand: face-up intent cards, one per lane.
// Active lanes strike; one lane may carry the enemy's trick instead.
export function rollIntents(state) {
  const { rng, enemy, turn } = state;
  const scale = state.intentBonus || 0;
  const lanes = [0, 1, 2].map(() => ({ kind: "idle", amount: 0, played: [] }));
  const order = shuffle(rng, [0, 1, 2]);
  const active = order.slice(0, Math.min(3, enemy.lanes));
  for (const i of active) {
    const [lo, hi] = enemy.intent;
    lanes[i] = {
      kind: "strike",
      amount: lo + Math.floor(rng() * (hi - lo + 1)) + scale,
      played: [],
    };
  }
  // Trick every other turn from turn 2, on a lane that is not striking
  // hardest, so the player can always read and answer it.
  const tricks = enemy.tricks || [];
  if (tricks.length && turn >= 2 && turn % 2 === 0) {
    const kind = tricks[(turn / 2 - 1) % tricks.length];
    const idle = lanes.findIndex((l) => l.kind === "idle");
    const softest = lanes.reduce((best, l, i) =>
      l.amount < lanes[best].amount ? i : best, 0);
    const lane = idle >= 0 ? idle : softest;
    const amount = kind === "armor" ? 8 : kind === "heal" ? 7 : kind === "enrage" ? 2 : 0;
    lanes[lane] = { kind, amount, played: lanes[lane].played };
  }
  state.lanes = lanes;
}

export function newDuel(opts) {
  const enemy = { ...ENEMIES[opts.enemy] };
  const state = {
    mode: opts.mode,
    rng: makeRng(opts.seed || 1),
    enemy,
    enemyHp: opts.enemyHp ?? enemy.hp,
    enemyMax: opts.enemyMax ?? enemy.hp,
    armor: 0,
    playerHp: opts.playerHp ?? 40,
    playerMax: opts.playerMax ?? 40,
    energy: opts.energy ?? 3,
    energyMax: opts.energy ?? 3,
    deck: shuffle(makeRng((opts.seed || 1) + 7), opts.deck || []),
    hand: [],
    discard: [],
    lanes: [],
    turn: 1,
    curseNext: 0,
    intentBonus: opts.intentBonus || 0,
    puzzle: opts.puzzle || null,
    wave: opts.wave || 0,
    score: opts.score || 0,
    log: [],
  };
  if (opts.deckTop) state.deck = [...opts.deckTop, ...state.deck];
  if (opts.hand) state.hand = [...opts.hand];
  else drawCards(state, 5);
  if (opts.intents) {
    state.lanes = opts.intents.map((amount) => ({
      kind: amount > 0 ? "strike" : "idle", amount, played: [],
    }));
  } else rollIntents(state);
  return state;
}

export function drawCards(state, n) {
  for (let i = 0; i < n; i++) {
    if (!state.deck.length) {
      if (!state.discard.length) return;
      state.deck = shuffle(state.rng, state.discard);
      state.discard = [];
    }
    if (state.hand.length < 8) state.hand.push(state.deck.shift());
  }
}

// What one lane will do if the turn ended now. This exact math is
// shown on screen before the player commits — the whole game.
export function lanePreview(state, i) {
  const lane = state.lanes[i];
  let block = 0, pierce = 1, exactBonus = 0, lifesteal = false;
  for (let j = 0; j < 3; j++) {
    for (const id of state.lanes[j].played) {
      const c = cardById(id);
      if (c.fx === "allblock") block += c.power;
      else if (j === i) block += c.power;
      else if (c.fx === "splash" && Math.abs(j - i) === 1) block += 3;
      if (j === i) {
        if (c.fx === "pierce") pierce = Math.max(pierce, c.fxN);
        if (c.fx === "exact") exactBonus = Math.max(exactBonus, c.fxN);
        if (c.fx === "lifesteal") lifesteal = true;
      }
    }
  }
  const intent = lane.kind === "strike" ? lane.amount : 0;
  const excess = Math.max(0, block - intent);
  const exact = intent > 0 && block === intent && exactBonus > 0;
  const counter = excess * pierce + (exact ? exactBonus : 0);
  const leak = Math.max(0, intent - block);
  return { block, intent, excess, pierce, exact, counter, leak, lifesteal };
}

export function totalPreview(state) {
  const lanes = [0, 1, 2].map((i) => lanePreview(state, i));
  return {
    lanes,
    counter: lanes.reduce((s, l) => s + l.counter, 0),
    leak: lanes.reduce((s, l) => s + l.leak, 0),
  };
}

// Play hand[index] into a lane. Immediate songs/offers resolve now;
// block, pierce and exact bonuses resolve at end of turn.
export function playCard(state, handIndex, laneIndex) {
  const id = state.hand[handIndex];
  if (!id) return null;
  const card = cardById(id);
  if (card.cost > state.energy) return null;
  state.hand.splice(handIndex, 1);
  state.energy -= card.cost;
  state.lanes[laneIndex].played.push(id);
  const events = [{ type: "play", card, lane: laneIndex }];
  if (card.fx === "draw") { drawCards(state, card.fxN); events.push({ type: "draw", n: card.fxN }); }
  if (card.fx === "energy") { state.energy += card.fxN; events.push({ type: "energy", n: card.fxN }); }
  if (card.fx === "heal") {
    const healed = Math.min(card.fxN, state.playerMax - state.playerHp);
    state.playerHp += healed;
    events.push({ type: "heal", n: healed });
  }
  if (card.fx === "weaken") {
    for (const l of state.lanes) if (l.kind === "strike") l.amount = Math.max(0, l.amount - card.fxN);
    events.push({ type: "weaken", n: card.fxN });
  }
  return events;
}

// End the turn: lanes clash left to right, tricks fire if the shadow
// survives, then a fresh hand and fresh telegraphed intents.
export function resolveTurn(state) {
  const preview = totalPreview(state);
  const events = [];
  let counterLeft = preview.counter;
  const absorbed = Math.min(state.armor, counterLeft);
  state.armor -= absorbed;
  counterLeft -= absorbed;
  state.enemyHp -= counterLeft;
  state.playerHp -= preview.leak;
  const lifestealHeal = preview.lanes
    .filter((l) => l.lifesteal)
    .reduce((s, l) => s + l.counter, 0);
  if (lifestealHeal > 0 && state.playerHp > 0) {
    state.playerHp = Math.min(state.playerMax, state.playerHp + lifestealHeal);
  }
  preview.lanes.forEach((l, i) => events.push({ type: "clash", lane: i, ...l }));
  if (absorbed) events.push({ type: "absorbed", n: absorbed });
  if (lifestealHeal) events.push({ type: "heal", n: lifestealHeal });

  const enemyDead = state.enemyHp <= 0;
  const playerDead = state.playerHp <= 0;
  if (!enemyDead && !playerDead) {
    for (const lane of state.lanes) {
      if (lane.kind === "armor") { state.armor += lane.amount; events.push({ type: "trick", kind: "armor", n: lane.amount }); }
      if (lane.kind === "heal") {
        state.enemyHp = Math.min(state.enemyMax, state.enemyHp + lane.amount);
        events.push({ type: "trick", kind: "heal", n: lane.amount });
      }
      if (lane.kind === "curse") { state.curseNext += 1; events.push({ type: "trick", kind: "curse", n: 1 }); }
      if (lane.kind === "enrage") { state.intentBonus += lane.amount; events.push({ type: "trick", kind: "enrage", n: lane.amount }); }
      if (lane.kind === "steal" && state.hand.length) {
        const idx = Math.floor(state.rng() * state.hand.length);
        const [stolen] = state.hand.splice(idx, 1);
        state.discard.push(stolen);
        events.push({ type: "trick", kind: "steal", card: cardById(stolen) });
      }
    }
  }
  state.score += counterLeft * 10 + (enemyDead ? 250 : 0);
  return { events, preview, enemyDead, playerDead, counterDealt: counterLeft };
}

export function nextTurn(state) {
  for (const lane of state.lanes) state.discard.push(...lane.played);
  state.discard.push(...state.hand);
  state.hand = [];
  state.turn += 1;
  state.energy = Math.max(1, state.energyMax - state.curseNext);
  state.curseNext = 0;
  drawCards(state, 5);
  rollIntents(state);
}

// Reward pool: 3 distinct cards, weighted toward the act's rarity.
export function rewardChoices(rng, act = 1) {
  const pool = CARDS.filter((c) => act >= 3 || c.rarity !== "legend");
  return shuffle(rng, pool).slice(0, 3);
}
