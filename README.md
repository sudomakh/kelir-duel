# KELIR DUEL — Wayang Card Battler

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/sudomakh/kelir-duel/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/sudomakh/kelir-duel/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**Every enemy strike is shown BEFORE you play. Block the three lanes — power left over counters.**

An Indonesian wayang shadow-puppet card battler. Gold puppets duel on a
glowing kelir screen while the enemy's whole hand lies face-up: three
lanes, three telegraphed strike numbers, no hidden information. Play a
card into a lane and its power blocks that strike; whatever power is
left over counters straight into the shadow. Overshoot on purpose,
match a number exactly for a PERFECT bonus, or let a lane leak and pay
for it in blood. The exact block / leak / counter math is printed on
every lane before you commit.

![Cover — Batara Kala telegraphs 9 / 6 / 10 face-up, Heirloom Kris raised for the exact block](screenshots/1-cover.jpg)

## Three modes

- **Campaign** — 3 acts, 8 duels, 3 bosses (Rahwana, Kumbakarna,
  Batara Kala), a progression map, and a choose-1-of-3 card reward
  after every win. Your HP and deck carry through the whole night.
- **Puzzles** — 6 one-turn kills with fixed hands and fixed strikes.
  Kill the shadow and take zero damage, or retry.
- **Endless Night** — scaling waves, a boss every fifth wave, score
  chase, deck grows as you survive.

Plus a 24-card collection screen: 4 suits told apart by colour and
shape — **Kris Blade** (piercing excess), **Perisai** (perfect-block
guards and lane walls), **Gamelan** (draw, energy, weakening songs),
**Sajen** (healing offerings and lifesteal). Eight shadow puppets,
each with telegraphed tricks: armor, healing, curses, card theft,
enrage — all face-up, all answerable.

![Campaign map — 3 acts, 8 duels, a boss closing every act](screenshots/3-map.jpg)

![The Dalang's Deck — all 24 cards, 4 suits](screenshots/5-collection.jpg)

## How it plays

- Click a card (or keys 1-8), then click a lane (or Q / W / E).
  Space ends the turn. Energy refills every turn; hands redraw.
- Cards slide, lanes pulse, counters fly as floating numbers, the
  gong sounds when lanes clash. All audio is synthesized WebAudio
  gamelan — no audio files.
- Fully offline static files: no libraries, no network requests, no
  build step. Open `game/index.html` through any static server
  (`node serve.ts`, then http://localhost:8080).
- Art is hand-authored SVG: gold wayang silhouettes, the kayon
  tree-of-life, blencong oil lamps, banana-trunk base, mountain and
  banyan scenery. Display type is local subset woff2: Game Bubble
  (free for personal and commercial use) and Titan One by Rodrigo
  Fuenzalida (SIL OFL 1.1).

## Source layout

- `game/src/cards.js` — 24 cards, 4 suits, 8 enemies, campaign, puzzles
- `game/src/engine.js` — telegraphed intents, lane math, turn resolution
- `game/src/art.js` — SVG puppets, kayon, suit icons, scenery
- `game/src/audio.js` — WebAudio gamelan synth
- `game/src/main.js` — screens, input, animation, screenshot states
- `game/style.css` — kelir stage, pseudo-3D fanned cards, lane panels

MIT licensed. Built for the make.fun best card game bounty.
