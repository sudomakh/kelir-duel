// KELIR DUEL — card pool, suits, enemies, campaign map, puzzles.
// 24 cards in 4 suits. A card played into a lane BLOCKS that lane's
// telegraphed enemy strike with its power; power left over COUNTERS
// into the enemy. Every enemy number is shown before you play.

export const SUITS = {
  kris:    { name: "Kris Blade",  color: "#e8452c", deep: "#7e1d10", icon: "kris",    blurb: "Piercing strikes. Excess power cuts deeper." },
  perisai: { name: "Perisai",     color: "#1fb6a6", deep: "#0b5a52", icon: "shield",  blurb: "Shadow guards. Perfect blocks pay you back." },
  gamelan: { name: "Gamelan",     color: "#9b5de5", deep: "#4a2380", icon: "gong",    blurb: "Bronze songs. Draw, energy, bent time." },
  sajen:   { name: "Sajen",       color: "#7bc950", deep: "#3a6b1e", icon: "offering",blurb: "Offerings. Healing and second chances." },
};

// fx kinds: pierce (excess xN), exact (bonus if block == intent),
// draw, energy, heal, allblock (power to every lane), weaken (all
// intents -N), splash (neighbours get half), lifesteal, curse-lift
export const CARDS = [
  // ---- Kris Blade: raw lane power, excess hurts more
  { id: "kris-1", suit: "kris", name: "Pupil's Kris",   cost: 0, power: 3,  rarity: "common",   text: "Block 3. Excess counters." },
  { id: "kris-2", suit: "kris", name: "Wavy Blade",     cost: 1, power: 6,  rarity: "common",   text: "Block 6. Excess counters." },
  { id: "kris-3", suit: "kris", name: "Serpent Kris",   cost: 1, power: 5,  rarity: "common",   fx: "pierce", fxN: 2, text: "Block 5. Excess counters DOUBLE." },
  { id: "kris-4", suit: "kris", name: "Twin Fangs",     cost: 2, power: 7,  rarity: "rare",     fx: "splash", text: "Block 7. Neighbour lanes block 3." },
  { id: "kris-5", suit: "kris", name: "Kris of Embers", cost: 2, power: 10, rarity: "rare",     text: "Block 10. Excess counters." },
  { id: "kris-6", suit: "kris", name: "Heirloom Kris",  cost: 3, power: 9,  rarity: "legend",   fx: "pierce", fxN: 3, text: "Block 9. Excess counters TRIPLE." },
  // ---- Perisai: guards that reward exact math
  { id: "per-1", suit: "perisai", name: "Bamboo Screen", cost: 0, power: 4,  rarity: "common", text: "Block 4." },
  { id: "per-2", suit: "perisai", name: "Bronze Aegis",  cost: 1, power: 7,  rarity: "common", text: "Block 7." },
  { id: "per-3", suit: "perisai", name: "Mirror Guard",  cost: 1, power: 5,  rarity: "rare",   fx: "exact", fxN: 6, text: "Block 5. PERFECT block: counter 6." },
  { id: "per-4", suit: "perisai", name: "Kelir Wall",    cost: 2, power: 6,  rarity: "rare",   fx: "allblock", text: "Block 6 in EVERY lane." },
  { id: "per-5", suit: "perisai", name: "Dalang's Hand", cost: 2, power: 8,  rarity: "rare",   fx: "exact", fxN: 10, text: "Block 8. PERFECT block: counter 10." },
  { id: "per-6", suit: "perisai", name: "Gunungan Ward", cost: 3, power: 12, rarity: "legend", fx: "allblock", text: "Block 12 in EVERY lane." },
  // ---- Gamelan: tempo and information
  { id: "gam-1", suit: "gamelan", name: "First Gong",    cost: 0, power: 2, rarity: "common", fx: "draw",   fxN: 1, text: "Block 2. Draw 1." },
  { id: "gam-2", suit: "gamelan", name: "Bronze Rain",   cost: 1, power: 4, rarity: "common", fx: "draw",   fxN: 2, text: "Block 4. Draw 2." },
  { id: "gam-3", suit: "gamelan", name: "Slow Kendang",  cost: 1, power: 3, rarity: "rare",   fx: "weaken", fxN: 3, text: "Block 3. ALL strikes -3." },
  { id: "gam-4", suit: "gamelan", name: "Saron Rush",    cost: 1, power: 4, rarity: "rare",   fx: "energy", fxN: 2, text: "Block 4. Gain 2 energy." },
  { id: "gam-5", suit: "gamelan", name: "Night Rebab",   cost: 2, power: 6, rarity: "rare",   fx: "weaken", fxN: 5, text: "Block 6. ALL strikes -5." },
  { id: "gam-6", suit: "gamelan", name: "Full Ensemble", cost: 3, power: 8, rarity: "legend", fx: "draw",   fxN: 3, text: "Block 8. Draw 3." },
  // ---- Sajen: offerings, healing, lifesteal
  { id: "saj-1", suit: "sajen", name: "Flower Petals", cost: 0, power: 2, rarity: "common", fx: "heal",      fxN: 3, text: "Block 2. Heal 3." },
  { id: "saj-2", suit: "sajen", name: "Coconut Offering", cost: 1, power: 5, rarity: "common", fx: "heal",   fxN: 4, text: "Block 5. Heal 4." },
  { id: "saj-3", suit: "sajen", name: "Incense Veil",  cost: 1, power: 4, rarity: "rare",   fx: "lifesteal", text: "Block 4. Heal for counter dealt." },
  { id: "saj-4", suit: "sajen", name: "Banana Heart",  cost: 2, power: 7, rarity: "rare",   fx: "heal",      fxN: 7, text: "Block 7. Heal 7." },
  { id: "saj-5", suit: "sajen", name: "Ancestor's Rice", cost: 2, power: 6, rarity: "rare", fx: "lifesteal", text: "Block 6. Heal for counter dealt." },
  { id: "saj-6", suit: "sajen", name: "Slametan Feast", cost: 3, power: 10, rarity: "legend", fx: "heal",    fxN: 12, text: "Block 10. Heal 12." },
];

export const cardById = (id) => CARDS.find((c) => c.id === id);

// Starter deck: 12 cards, a taste of every suit.
export const STARTER_DECK = [
  "kris-1", "kris-1", "kris-2", "kris-2", "kris-3",
  "per-1", "per-1", "per-2", "per-2",
  "gam-1", "gam-2", "saj-1", "saj-2",
];

// 8 shadow puppets. intent = [min,max] strike per active lane,
// lanes = how many of the 3 lanes strike, tricks cycle by turn.
export const ENEMIES = {
  buta:      { id: "buta",      name: "Buta Sentry",        title: "Ogre of the Banana Grove", hp: 26, intent: [4, 7],   lanes: 2, art: "ogre",   hue: "#e8452c", tricks: [] },
  tuyul:     { id: "tuyul",     name: "Tuyul Trickster",    title: "Thief of Small Hours",     hp: 22, intent: [3, 6],   lanes: 3, art: "imp",    hue: "#7bc950", tricks: ["steal"] },
  leak:      { id: "leak",      name: "Leak Witch",         title: "Head Without a Body",      hp: 30, intent: [5, 8],   lanes: 2, art: "witch",  hue: "#9b5de5", tricks: ["curse"] },
  genderuwo: { id: "genderuwo", name: "Genderuwo",          title: "The Hairy Dark",           hp: 38, intent: [6, 9],   lanes: 2, art: "brute",  hue: "#c96f2e", tricks: ["armor"] },
  naga:      { id: "naga",      name: "Naga of the Well",   title: "Serpent Under the Village",hp: 42, intent: [5, 9],   lanes: 3, art: "naga",   hue: "#1fb6a6", tricks: ["heal"] },
  rahwana:   { id: "rahwana",   name: "RAHWANA",            title: "King of Shadows — Boss I", hp: 55, intent: [7, 11],  lanes: 3, art: "king",   hue: "#e8452c", tricks: ["armor", "enrage"], boss: true },
  kumbakarna:{ id: "kumbakarna",name: "KUMBAKARNA",         title: "The Mountain That Woke — Boss II", hp: 75, intent: [9, 14], lanes: 2, art: "giant", hue: "#c96f2e", tricks: ["armor", "heal"], boss: true },
  batara:    { id: "batara",    name: "BATARA KALA",        title: "Eater of Time — Final Boss", hp: 95, intent: [8, 13], lanes: 3, art: "kala",   hue: "#ffd166", tricks: ["curse", "enrage", "armor"], boss: true },
};

// Campaign: 3 acts, 8 duels, a boss closing every act.
export const CAMPAIGN = [
  { act: 1, name: "Act I — The Village Edge", nodes: [
    { enemy: "buta",  label: "Banana Grove" },
    { enemy: "tuyul", label: "Small Hours" },
    { enemy: "rahwana", label: "Alengka Gate", boss: true },
  ]},
  { act: 2, name: "Act II — The Sunken Court", nodes: [
    { enemy: "leak", label: "Graveyard Frangipani" },
    { enemy: "genderuwo", label: "Banyan Dark" },
    { enemy: "kumbakarna", label: "The Waking Mountain", boss: true },
  ]},
  { act: 3, name: "Act III — Behind the Kelir", nodes: [
    { enemy: "naga", label: "The Village Well" },
    { enemy: "batara", label: "The Last Shadow", boss: true },
  ]},
];

export const CAMPAIGN_FLAT = CAMPAIGN.flatMap((a) =>
  a.nodes.map((n) => ({ ...n, act: a.act, actName: a.name })));

// 6 one-turn puzzles: fixed hand, fixed telegraphed strikes.
// Win = kill the shadow this turn AND take no damage (unless noted).
export const PUZZLES = [
  { name: "1 · First Lesson", enemy: "buta", enemyHp: 2, intents: [6, 0, 4], energy: 3,
    hand: ["kris-2", "per-1", "saj-1"],
    goal: "Kill the shadow. Take no damage.",
    hint: "Excess power counters. Overshoot a lane on purpose." },
  { name: "2 · Exact Change", enemy: "tuyul", enemyHp: 6, intents: [5, 5, 0], energy: 3,
    hand: ["per-3", "kris-2", "gam-1"],
    goal: "Kill the shadow. Take no damage.",
    hint: "A PERFECT block pays 6. Match a number exactly." },
  { name: "3 · Three Doors", enemy: "leak", enemyHp: 8, intents: [4, 4, 4], energy: 3,
    hand: ["per-4", "kris-3", "saj-1"],
    goal: "Kill the shadow. Take no damage.",
    hint: "One wall can cover every lane. Then pierce." },
  { name: "4 · Bronze Rain", enemy: "genderuwo", enemyHp: 8, intents: [9, 0, 7], energy: 4,
    hand: ["gam-2", "kris-5", "per-1"], deckTop: ["kris-3", "per-2"],
    goal: "Kill the shadow. Take no damage.",
    hint: "Draw first. The deck is part of the puzzle." },
  { name: "5 · Slow the Drums", enemy: "naga", enemyHp: 5, intents: [8, 8, 8], energy: 3,
    hand: ["gam-3", "per-2", "kris-2", "per-1"],
    goal: "Kill the shadow. Take no damage.",
    hint: "Weaken every strike before you count blocks." },
  { name: "6 · The Heirloom", enemy: "batara", enemyHp: 26, intents: [6, 5, 6], energy: 4,
    hand: ["kris-6", "per-3", "gam-4", "saj-2", "per-1"],
    goal: "Kill BATARA KALA in one turn. Take no damage.",
    hint: "Triple pierce on the biggest overshoot you can build." },
];
