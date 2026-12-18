// KELIR DUEL — screens, input and animation.
// Hook: every enemy strike is face-up BEFORE you play a card.
// Block each lane; power left over counters into the shadow.

import { CARDS, SUITS, ENEMIES, CAMPAIGN, CAMPAIGN_FLAT, PUZZLES, STARTER_DECK, cardById } from "./cards.js";
import { puppetSVG, kayonSVG, suitIcon, lampSVG, trunkSVG, scenerySVG } from "./art.js";
import { newDuel, playCard, resolveTurn, nextTurn, lanePreview, totalPreview, rewardChoices, makeRng, trickLabel } from "./engine.js";
import { sfx, setMuted, isMuted } from "./audio.js";

const app = document.getElementById("app");
const fx = document.getElementById("fx");
const toastEl = document.getElementById("toast");
const params = new URLSearchParams(location.search);
const SEED = Number(params.get("seed") || 20261218);

const G = {
  screen: "title",
  duel: null,
  selected: -1,
  locked: false,
  campaign: null,      // { node, deck, hp, maxHp, score }
  puzzleIdx: 0,
  solved: new Set(JSON.parse(localStorage.getItem("kelir-solved") || "[]")),
  endless: null,       // { wave, deck, hp, maxHp, score }
  coverBanner: false,
};

function toast(msg, ms = 2200) {
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(toast._t);
  toast._t = setTimeout(() => toastEl.classList.remove("show"), ms);
}

function fitStage() {
  const s = Math.min(innerWidth / 1280, innerHeight / 800);
  document.getElementById("stage").style.transform =
    `translate(-50%, -50%) scale(${s})`;
}
addEventListener("resize", fitStage);
fitStage();

// Drifting gold dust over the indigo night.
(function dust() {
  const bg = document.getElementById("backdrop");
  const rng = makeRng(SEED);
  let html = `<div class="carved-frame"></div>`;
  for (let i = 0; i < 42; i++) {
    const sz = 2 + rng() * 4;
    html += `<span class="dust" style="left:${rng() * 1280}px;top:${120 + rng() * 620}px;
      width:${sz}px;height:${sz}px;animation-delay:${-rng() * 7}s;opacity:${.25 + rng() * .5}"></span>`;
  }
  bg.innerHTML = html;
})();

/* ---------------- card & scenery helpers ---------------- */

function cardHTML(id, cls = "", extra = "") {
  const c = cardById(id), s = SUITS[c.suit];
  const stars = c.rarity === "legend" ? "★★★" : c.rarity === "rare" ? "★★" : "★";
  return `<div class="card ${cls}" ${extra}
      style="background:linear-gradient(168deg, ${s.color} 0%, ${s.deep} 78%)">
    <div class="face">
      <div class="cname">${c.name}</div>
      <div class="art" style="color:${s.deep}">${suitIcon(s.icon)}</div>
      <div class="suit-line">${s.name}</div>
      <div class="ctext">${c.text}</div>
      <div class="rarity">${stars}</div>
    </div>
    <div class="cost" title="Energy cost">${c.cost}</div>
    <div class="power" title="Block power">${c.power}</div>
  </div>`;
}

function kelirHTML(enemy, opts = {}) {
  return `<div class="kelir">
    ${scenerySVG()}
    ${kayonSVG()}
    ${lampSVG("left")}${lampSVG("right")}
    ${opts.hero === false ? "" : puppetSVG("hero", "#f5c542", "hero-figure")}
    ${puppetSVG(enemy.art, enemy.hue, "boss-figure")}
  </div>${trunkSVG()}`;
}

function topbarHTML(left, right = "") {
  return `<div class="topbar">
    <span class="where">${left}</span><span class="spacer"></span>${right}
    <button class="icon-btn" data-action="mute" title="Sound (M)">${isMuted() ? "✕" : "♪"}</button>
    <button class="icon-btn" data-action="home" title="Title screen">⌂</button>
  </div>`;
}

/* ---------------- title ---------------- */

function showTitle() {
  G.screen = "title"; G.duel = null; G.coverBanner = false;
  const boss = ENEMIES.batara;
  app.innerHTML = `<div class="screen">
    <div class="title-side">
      <div class="kelir">${scenerySVG()}${kayonSVG()}${lampSVG("left")}${lampSVG("right")}
        ${puppetSVG("hero", "#f5c542", "hero-figure")}
        ${puppetSVG(boss.art, boss.hue, "boss-figure")}
      </div>
    </div>
    <div class="title-wrap">
      <div class="game-title">KELIR<br>DUEL</div>
      <div class="sub">A wayang shadow-puppet card battler.<br>
        <b>Every enemy strike is shown BEFORE you play.</b><br>
        Block the three lanes — power left over counters.</div>
      <div class="menu">
        <button class="menu-btn primary" data-action="campaign">
          <span class="ico">⚔</span><span><span class="t">CAMPAIGN</span>
          <div class="d">3 acts · 8 duels · 3 bosses · grow your deck</div></span></button>
        <button class="menu-btn" data-action="puzzles">
          <span class="ico">✦</span><span><span class="t">PUZZLES</span>
          <div class="d">6 one-turn kills. Perfect math or nothing.</div></span></button>
        <button class="menu-btn" data-action="endless">
          <span class="ico">∞</span><span><span class="t">ENDLESS NIGHT</span>
          <div class="d">Wave after wave of shadows. Chase the score.</div></span></button>
        <button class="menu-btn" data-action="collection">
          <span class="ico">▦</span><span><span class="t">COLLECTION</span>
          <div class="d">All 24 cards · 4 suits · Kris, Perisai, Gamelan, Sajen</div></span></button>
      </div>
    </div>
    <div class="title-cards">${cardHTML("kris-6", "static")}${cardHTML("per-5", "static")}${cardHTML("gam-6", "static")}</div>
    <div class="foot-note">Mouse + keyboard · 1-8 pick a card · Q W E choose a lane · Space ends the turn · fully offline</div>
  </div>`;
}

/* ---------------- campaign map ---------------- */

function startCampaign() {
  if (!G.campaign) {
    G.campaign = { node: 0, deck: [...STARTER_DECK], hp: 40, maxHp: 40, score: 0 };
  }
  showMap();
}

function showMap() {
  G.screen = "map";
  const c = G.campaign;
  let rows = "";
  CAMPAIGN.forEach((act, ai) => {
    const base = CAMPAIGN.slice(0, ai).reduce((s, a) => s + a.nodes.length, 0);
    const nodes = act.nodes.map((n, ni) => {
      const idx = base + ni, e = ENEMIES[n.enemy];
      const cls = idx < c.node ? "done" : idx === c.node ? "avail" : "";
      const link = ni < act.nodes.length - 1 ? `<div class="path-link"></div>` : "";
      return `<div class="node ${cls} ${n.boss ? "boss" : ""}" ${idx === c.node ? `data-action="node" data-node="${idx}"` : ""}>
        ${puppetSVG(e.art, e.hue)}<div class="nlabel">${n.label}</div></div>${link}`;
    }).join("");
    rows += `<div class="act-row" style="top:${196 + ai * 188}px">
      <div class="act-label">${act.name}</div>${nodes}</div>`;
  });
  app.innerHTML = `<div class="screen">
    ${topbarHTML("CAMPAIGN — THE LONG NIGHT", `
      <span class="pill hp">♥ ${c.hp}/${c.maxHp}</span>
      <span class="pill">Deck ${c.deck.length} cards</span>
      <span class="pill">Score ${c.score}</span>`)}
    <div class="map-wrap">
      <div class="map-title"><h1>BEHIND THE KELIR</h1>
        <p>Eight shadows stand between you and dawn. Tap the glowing puppet to duel.</p></div>
      ${rows}
    </div>
  </div>`;
}

function startCampaignDuel(idx) {
  const c = G.campaign, node = CAMPAIGN_FLAT[idx];
  const first = idx === 0;
  const opening = ["kris-2", "per-1", "saj-2", "gam-1", "kris-1"];
  const rest = [...c.deck];
  if (first) for (const id of opening) rest.splice(rest.indexOf(id), 1);
  G.duel = newDuel({
    mode: "campaign", enemy: node.enemy, seed: SEED + idx * 131 + c.deck.length,
    deck: first ? rest : c.deck, playerHp: c.hp, playerMax: c.maxHp, score: c.score,
    ...(first ? { hand: opening, intents: [6, 4, 5] } : {}),
  });
  G.duel.nodeIdx = idx;
  G.duel.where = `${node.actName} · ${node.label}`;
  showDuel();
}

/* ---------------- duel screen ---------------- */

function intentHTML(lane) {
  if (lane.kind === "strike") return `<div class="intent">
    <div class="eye">⚔ strikes for</div><div class="big">${lane.amount}</div>
    <div class="what">face-up!</div></div>`;
  if (lane.kind === "idle") return `<div class="intent idle">
    <div class="eye">shadow waits</div><div class="big">0</div>
    <div class="what">no strike<br>this lane</div></div>`;
  const icons = { armor: "🛡", heal: "♥", curse: "✦", steal: "✋", enrage: "🔥" };
  return `<div class="intent trick">
    <div class="eye">${icons[lane.kind]} trick</div>
    <div class="big">${lane.amount || "!"}</div>
    <div class="what">${trickLabel(lane.kind, lane.amount)}</div></div>`;
}

function laneMathHTML(state, i) {
  const p = lanePreview(state, i);
  const played = state.lanes[i].played.length;
  if (!played && !p.block) {
    return p.intent
      ? `<span class="bad">Unblocked!</span><br>leaks <b class="bad">${p.leak}</b>`
      : `<span class="ok">Safe lane</span><br>overshoot to<br><b class="gold">counter</b>`;
  }
  let s = `Block <b class="${p.leak ? "bad" : "ok"}">${p.block}</b> / ${p.intent}<br>`;
  if (p.leak) s += `leaks <b class="bad">${p.leak}</b>`;
  else if (p.exact) s += `<b class="gold">PERFECT!</b><br>counter <b class="gold">${p.counter}</b>`;
  else if (p.counter) s += `counter <b class="gold">${p.counter}</b>${p.pierce > 1 ? ` (×${p.pierce})` : ""}`;
  else s += `<span class="ok">fully blocked</span>`;
  return s;
}

function showDuel() {
  G.screen = "duel"; G.selected = -1;
  renderDuel();
}

function renderDuel() {
  const st = G.duel, e = st.enemy;
  const hpPct = Math.max(0, (st.enemyHp / st.enemyMax) * 100);
  const preview = totalPreview(st);
  const lanes = st.lanes.map((lane, i) => `
    <div class="lane ${G.selected >= 0 ? "targetable" : ""}" data-action="lane" data-lane="${i}">
      <div class="lane-name">${["◀ LEFT", "◆ CENTER", "RIGHT ▶"][i]} · ${"QWE"[i]}</div>
      ${intentHTML(lane)}
      <div class="math">${laneMathHTML(st, i)}</div>
      <div class="played-row">${lane.played.map((id) => {
        const c = cardById(id);
        return `<div class="mini-card" style="background:linear-gradient(165deg,${SUITS[c.suit].color},${SUITS[c.suit].deep})" title="${c.name}">${c.power}</div>`;
      }).join("")}</div>
    </div>`).join("");
  const n = st.hand.length;
  const hand = st.hand.map((id, i) => {
    const c = cardById(id);
    const rot = (i - (n - 1) / 2) * 4.2;
    const lift = Math.abs(i - (n - 1) / 2) * 7;
    const cls = `${c.cost > st.energy ? "unplayable" : ""} ${G.selected === i ? "selected" : ""}`;
    return cardHTML(id, cls,
      `data-action="card" data-idx="${i}" style="--rot:${rot}deg;--lift:${lift}px;z-index:${10 + i}"`);
  }).join("");
  const hint = st.mode === "puzzle"
    ? `✦ ${st.puzzle.goal} &nbsp;·&nbsp; hint: ${st.puzzle.hint}`
    : G.selected >= 0
      ? `Now tap a glowing lane — watch the block math before you commit.`
      : st.turn === 1 && st.mode === "campaign" && st.nodeIdx === 0
        ? `First duel, perfect math: Wavy Blade 6 ▶ LEFT 6 · Bamboo Screen 4 ▶ CENTER 4 · Coconut 5 ▶ RIGHT 5!`
        : `Turn ${st.turn} · counter <b>${preview.counter}</b> · leak <b>${preview.leak}</b> if you end now`;
  app.innerHTML = `<div class="screen">
    ${kelirHTML(e)}
    ${G.coverBanner ? `<div class="cover-banner">
      <div class="game-title">KELIR DUEL</div>
      <div class="hook-ribbon">Every enemy strike is shown BEFORE you play — block the lanes, counter with the excess!</div>
      <div class="cover-plates">
        <span class="pill hp">♥ You ${Math.max(0, st.playerHp)}/${st.playerMax}</span>
        <span class="pill enemy-name">${e.name} ♥ ${Math.max(0, st.enemyHp)}/${st.enemyMax}</span>
        <span class="pill energy">◆ Energy ${st.energy}/${st.energyMax}</span>
        <span class="pill">Act III · Duel 8/8 · FINAL BOSS</span>
      </div>
    </div>` : `
    ${topbarHTML(st.where || e.name, `
      <span class="pill hp">♥ You ${Math.max(0, st.playerHp)}/${st.playerMax}</span>
      <span class="pill energy">◆ Energy ${st.energy}/${st.energyMax}</span>
      <span class="pill">Score ${st.score}</span>`)}
    <div class="enemy-plate">
      <div class="name">${e.name}</div>
      <div class="title">${e.title}</div>
      <div class="hpbar"><i style="width:${hpPct}%"></i>
        <span>♥ ${Math.max(0, st.enemyHp)} / ${st.enemyMax}${st.armor ? ` · 🛡 ${st.armor}` : ""}</span></div>
      ${st.armor ? `<div class="armor-chip">🛡 armor absorbs your counter first</div>` : ""}
    </div>`}
    <div class="lanes">${lanes}</div>
    ${G.coverBanner ? `<div class="mode-strip">⚔ CAMPAIGN 3 ACTS · 8 DUELS &nbsp;·&nbsp; ✦ 6 PUZZLES &nbsp;·&nbsp; ∞ ENDLESS &nbsp;·&nbsp; ▦ 24 CARDS · 4 SUITS</div>` : `<div class="hint-line">${hint}</div>`}
    <div class="pile deck"><b>${st.deck.length}</b>draw</div>
    <div class="pile discard"><b>${st.discard.length}</b>spent</div>
    <div class="hand">${hand}</div>
    <button class="end-turn" data-action="end">END TURN
      <span class="sub">counter ${preview.counter} · leak ${preview.leak}</span></button>
  </div>`;
}

function floatNum(x, y, text, cls = "") {
  const el = document.createElement("div");
  el.className = `float-num ${cls}`;
  el.textContent = text;
  el.style.left = `${x}px`; el.style.top = `${y}px`;
  fx.appendChild(el);
  setTimeout(() => el.remove(), 1250);
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function endTurn() {
  if (G.locked || !G.duel) return;
  G.locked = true; G.selected = -1;
  const st = G.duel;
  const result = resolveTurn(st);
  sfx.gong();
  renderDuel();
  for (const ev of result.events) {
    if (ev.type !== "clash") continue;
    const x = 330 + ev.lane * 278;
    if (ev.counter > 0) { floatNum(x, 330, `-${ev.counter}`, "gold"); sfx.clash(); }
    if (ev.leak > 0) { floatNum(x, 430, `-${ev.leak} ♥`, ""); sfx.hurt(); }
    if (ev.exact) floatNum(x - 30, 270, "PERFECT!", "good");
    if (!ev.counter && !ev.leak && ev.intent > 0) floatNum(x, 380, "BLOCKED", "good");
    await wait(340);
  }
  if (result.counterDealt > 0) {
    document.querySelector(".boss-figure")?.classList.add("hit");
    await wait(260);
  }
  if (result.preview.leak > 0) {
    const flash = document.createElement("div");
    flash.className = "flash-red"; fx.appendChild(flash);
    setTimeout(() => flash.remove(), 600);
    document.querySelector(".kelir")?.classList.add("shake");
  }
  for (const ev of result.events) {
    if (ev.type === "trick") toast(`${st.enemy.name}: ${trickLabel(ev.kind, ev.n)}${ev.card ? ` (${ev.card.name})` : ""}`);
    if (ev.type === "heal" && ev.n) { floatNum(210, 470, `+${ev.n} ♥`, "good"); sfx.heal(); }
  }
  await wait(650);
  G.locked = false;
  if (st.mode === "puzzle") return finishPuzzle(result);
  if (result.enemyDead) return duelWon(result);
  if (result.playerDead) return duelLost();
  nextTurn(st);
  sfx.draw();
  renderDuel();
}

function duelWon(result) {
  const st = G.duel;
  sfx.win();
  if (st.mode === "campaign") {
    const c = G.campaign;
    c.hp = Math.min(c.maxHp, st.playerHp + 6);
    c.score = st.score;
    const wasBoss = CAMPAIGN_FLAT[st.nodeIdx].boss;
    c.node = st.nodeIdx + 1;
    if (c.node >= CAMPAIGN_FLAT.length) return showEnd(true, "campaign");
    showReward(wasBoss ? "BOSS FELLED!" : "VICTORY!", () => showMap(),
      rewardChoices(makeRng(SEED + st.nodeIdx * 977), CAMPAIGN_FLAT[st.nodeIdx].act),
      (card) => { c.deck.push(card.id); });
  } else if (st.mode === "endless") {
    const en = G.endless;
    en.hp = Math.min(en.maxHp, st.playerHp + 5);
    en.score = st.score;
    showReward(`WAVE ${en.wave} CLEARED!`, () => { en.wave += 1; startEndlessWave(); },
      rewardChoices(makeRng(SEED + en.wave * 613), Math.min(3, 1 + Math.floor(en.wave / 3))),
      (card) => { en.deck.push(card.id); });
  }
}

function duelLost() {
  sfx.lose();
  showEnd(false, G.duel.mode);
}

function showReward(title, next, choices, take) {
  G.screen = "reward";
  const strip = G.campaign && G.duel?.mode === "campaign"
    ? `<div style="display:flex;gap:8px;justify-content:center;margin-top:20px;align-items:center">
        ${CAMPAIGN_FLAT.map((n, i) => `<span title="${n.label}" style="width:${n.boss ? 34 : 24}px;height:${n.boss ? 34 : 24}px;border-radius:50%;
          display:inline-flex;align-items:center;justify-content:center;font-size:14px;
          background:${i < G.campaign.node ? "#7bc950" : "#241245"};
          border:3px solid ${n.boss ? "#e8452c" : "#f5c542"};color:#fff">${i < G.campaign.node ? "✓" : n.boss ? "★" : ""}</span>`).join("")}
      </div><div style="font-size:14px;color:#cfc0f5;margin-top:6px">campaign progress · ♥ ${G.campaign.hp}/${G.campaign.maxHp} · deck ${G.campaign.deck.length} cards</div>`
    : "";
  app.innerHTML = `<div class="screen">
    ${kelirHTML(G.duel.enemy)}
    <div class="panel" style="width:920px">
      <h1>${title}</h1>
      <h2>The shadow dissolves. Choose 1 card for your deck — or skip and heal 4.</h2>
      <div class="reward-row">
        ${choices.map((c) => cardHTML(c.id, "big", `data-action="reward" data-id="${c.id}"`)).join("")}
      </div>
      <button class="big-btn ghost" data-action="reward-skip">Skip · heal 4 ♥</button>
      ${strip}
    </div>
  </div>`;
  G._rewardNext = next; G._rewardTake = take;
}

function showEnd(won, mode) {
  G.screen = "end";
  const st = G.duel;
  const title = won ? "DAWN BREAKS!" : "THE SHADOW WINS";
  const sub = won
    ? "Batara Kala dissolves into morning. The kelir goes dark, the village wakes."
    : `${st.enemy.name} pulls your puppet from the banana trunk. The dalang will try again.`;
  const stats = mode === "endless"
    ? `<div class="stat"><b>${G.endless.wave}</b><span>waves</span></div>
       <div class="stat"><b>${st.score}</b><span>score</span></div>`
    : `<div class="stat"><b>${st.score}</b><span>score</span></div>
       <div class="stat"><b>${G.campaign ? G.campaign.deck.length : 13}</b><span>deck cards</span></div>
       <div class="stat"><b>${st.turn}</b><span>final turn</span></div>`;
  app.innerHTML = `<div class="screen">
    ${kelirHTML(st.enemy)}
    <div class="panel" style="width:780px">
      <h1>${title}</h1><h2>${sub}</h2>
      ${puppetSVG(won ? "hero" : st.enemy.art, won ? "#f5c542" : st.enemy.hue, "end-figure")}
      <div class="stat-row">${stats}</div>
      ${won
        ? `<button class="big-btn" data-action="new-campaign">Play again</button>`
        : `<button class="big-btn" data-action="retry">Retry duel</button>`}
      <button class="big-btn ghost" data-action="home">Title screen</button>
    </div>
  </div>`;
}

/* ---------------- puzzles & endless & collection ---------------- */

function showPuzzles() {
  G.screen = "puzzles";
  app.innerHTML = `<div class="screen">
    ${topbarHTML("PUZZLES — ONE TURN, PERFECT MATH")}
    <div class="panel" style="width:1040px">
      <h1>ONE-TURN PUZZLES</h1>
      <h2>Every strike is face-up. Kill the shadow this turn and take no damage.</h2>
      <div class="puzzle-list">
        ${PUZZLES.map((p, i) => `<button class="puzzle-tile" data-action="puzzle" data-idx="${i}">
          <div class="t">${p.name} ${G.solved.has(i) ? `<span class="star">★</span>` : ""}</div>
          <div class="d">vs ${ENEMIES[p.enemy].name} · ♥ ${p.enemyHp} · strikes ${p.intents.join(" / ")}<br>${p.goal}</div>
        </button>`).join("")}
      </div>
      <button class="big-btn ghost" data-action="home">Back</button>
    </div>
  </div>`;
}

function startPuzzle(i) {
  G.puzzleIdx = i;
  const p = PUZZLES[i];
  G.duel = newDuel({
    mode: "puzzle", enemy: p.enemy, enemyHp: p.enemyHp, seed: SEED + i,
    hand: p.hand, deck: [], deckTop: p.deckTop || [],
    intents: p.intents, energy: p.energy, playerHp: 20, playerMax: 20,
    puzzle: p,
  });
  G.duel.where = `PUZZLE ${p.name}`;
  showDuel();
}

function finishPuzzle(result) {
  const won = result.enemyDead && result.preview.leak === 0;
  if (won) {
    G.solved.add(G.puzzleIdx);
    localStorage.setItem("kelir-solved", JSON.stringify([...G.solved]));
    sfx.win();
  } else sfx.lose();
  G.screen = "puzzle-end";
  const last = G.puzzleIdx >= PUZZLES.length - 1;
  app.innerHTML = `<div class="screen">
    ${kelirHTML(G.duel.enemy)}
    <div class="panel" style="width:760px">
      <h1>${won ? "PERFECT MATH! ★" : "NOT QUITE…"}</h1>
      <h2>${won
        ? "One turn. No damage. The dalang bows to you."
        : result.enemyDead
          ? `The shadow died, but ${result.preview.leak} damage leaked through. Zero leaks required.`
          : `The shadow survives with ${Math.max(0, G.duel.enemyHp)} ♥. Hint: ${PUZZLES[G.puzzleIdx].hint}`}</h2>
      ${puppetSVG(G.duel.enemy.art, G.duel.enemy.hue, "end-figure")}
      ${won && !last ? `<button class="big-btn" data-action="puzzle" data-idx="${G.puzzleIdx + 1}">Next puzzle</button>` : ""}
      <button class="big-btn ${won ? "ghost" : ""}" data-action="puzzle" data-idx="${G.puzzleIdx}">Retry</button>
      <button class="big-btn ghost" data-action="puzzles">All puzzles</button>
    </div>
  </div>`;
}

function startEndless() {
  G.endless = { wave: 1, deck: [...STARTER_DECK], hp: 40, maxHp: 40, score: 0 };
  startEndlessWave();
}

function startEndlessWave() {
  const en = G.endless;
  const pool = ["buta", "tuyul", "leak", "genderuwo", "naga", "rahwana", "kumbakarna", "batara"];
  const enemyId = en.wave % 5 === 0
    ? ["rahwana", "kumbakarna", "batara"][Math.floor(en.wave / 5 - 1) % 3]
    : pool[(en.wave - 1) % 5];
  const base = ENEMIES[enemyId];
  G.duel = newDuel({
    mode: "endless", enemy: enemyId, seed: SEED + en.wave * 331,
    deck: en.deck, playerHp: en.hp, playerMax: en.maxHp, score: en.score,
    enemyHp: base.hp + (en.wave - 1) * 7,
    intentBonus: Math.floor((en.wave - 1) / 2),
    wave: en.wave,
  });
  G.duel.where = `ENDLESS NIGHT · WAVE ${en.wave}`;
  showDuel();
}

function showCollection() {
  G.screen = "collection";
  const chips = Object.values(SUITS).map((s) =>
    `<span class="suit-chip" style="border-color:${s.color};color:${s.color}">${s.name} — ${s.blurb}</span>`).join("");
  app.innerHTML = `<div class="screen">
    ${topbarHTML("COLLECTION — 24 CARDS, 4 SUITS")}
    <div class="map-title" style="top:60px"><h1 style="font-size:44px">THE DALANG'S DECK</h1></div>
    <div class="suit-legend">${chips}</div>
    <div class="collection-grid">
      ${CARDS.map((c) => cardHTML(c.id, "static")).join("")}
    </div>
  </div>`;
}

/* ---------------- input ---------------- */

function tryPlay(laneIdx) {
  if (G.locked || G.selected < 0 || !G.duel) return;
  const events = playCard(G.duel, G.selected, laneIdx);
  if (!events) { toast("Not enough energy ◆"); return; }
  const card = events[0].card;
  sfx.pluck(card.power);
  for (const ev of events) {
    if (ev.type === "draw") { sfx.draw(); toast(`Bronze song: draw ${ev.n}`); }
    if (ev.type === "energy") toast(`+${ev.n} energy ◆`);
    if (ev.type === "heal" && ev.n) { floatNum(210, 470, `+${ev.n} ♥`, "good"); sfx.heal(); }
    if (ev.type === "weaken") toast(`All strikes weakened by ${ev.n}`);
  }
  G.selected = -1;
  renderDuel();
}

document.addEventListener("click", (ev) => {
  const el = ev.target.closest("[data-action]");
  if (!el) return;
  const action = el.dataset.action;
  if (action !== "card" && action !== "lane") sfx.click();
  switch (action) {
    case "home": G.campaign = G.screen === "end" ? null : G.campaign; showTitle(); break;
    case "mute": setMuted(!isMuted()); if (G.screen === "duel") renderDuel(); else showTitle(); break;
    case "campaign": startCampaign(); break;
    case "new-campaign": G.campaign = null; startCampaign(); break;
    case "node": startCampaignDuel(Number(el.dataset.node)); break;
    case "puzzles": showPuzzles(); break;
    case "puzzle": startPuzzle(Number(el.dataset.idx)); break;
    case "endless": startEndless(); break;
    case "collection": showCollection(); break;
    case "card": {
      if (G.locked) break;
      const idx = Number(el.dataset.idx);
      const c = cardById(G.duel.hand[idx]);
      if (c.cost > G.duel.energy) { toast(`${c.name} costs ${c.cost} ◆ — you have ${G.duel.energy}`); break; }
      G.selected = G.selected === idx ? -1 : idx;
      sfx.pluck(idx + 2);
      renderDuel();
      break;
    }
    case "lane": tryPlay(Number(el.dataset.lane)); break;
    case "end": endTurn(); break;
    case "reward": {
      const card = cardById(el.dataset.id);
      G._rewardTake(card);
      toast(`${card.name} joins your deck`);
      G._rewardNext();
      break;
    }
    case "reward-skip": {
      const run = G.duel.mode === "campaign" ? G.campaign : G.endless;
      if (run) run.hp = Math.min(run.maxHp, run.hp + 4);
      G._rewardNext();
      break;
    }
    case "retry": {
      const st = G.duel;
      if (st.mode === "campaign") { G.campaign.hp = G.campaign.maxHp; startCampaignDuel(st.nodeIdx); }
      else if (st.mode === "endless") startEndless();
      else showTitle();
      break;
    }
  }
});

document.addEventListener("keydown", (ev) => {
  if (ev.key === "m" || ev.key === "M") { setMuted(!isMuted()); if (G.screen === "duel") renderDuel(); return; }
  if (G.screen !== "duel" || G.locked) return;
  if (ev.key >= "1" && ev.key <= "8") {
    const idx = Number(ev.key) - 1;
    if (G.duel.hand[idx]) {
      const c = cardById(G.duel.hand[idx]);
      if (c.cost <= G.duel.energy) { G.selected = idx; sfx.pluck(idx + 2); renderDuel(); }
    }
  }
  const lane = { q: 0, w: 1, e: 2 }[ev.key.toLowerCase()];
  if (lane !== undefined) tryPlay(lane);
  if (ev.key === " " || ev.key === "Enter") { ev.preventDefault(); endTurn(); }
  if (ev.key === "Escape") { G.selected = -1; renderDuel(); }
});

// Gentle parallax: the shadow leans toward your cursor.
document.addEventListener("mousemove", (ev) => {
  const boss = document.querySelector(".kelir .boss-figure");
  if (!boss || G.screen !== "duel") return;
  const dx = (ev.clientX / innerWidth - 0.5) * 16;
  boss.style.marginLeft = `${dx}px`;
});

/* ---------------- screenshot states (real game states) ---------------- */

function shotState(name) {
  if (name === "cover") {
    // Mid-duel vs the final boss, title + hook over the action, no menu.
    G.campaign = { node: 7, deck: [...STARTER_DECK, "kris-6", "per-5", "gam-3"], hp: 31, maxHp: 40, score: 1240 };
    G.duel = newDuel({
      mode: "campaign", enemy: "batara", seed: SEED, enemyHp: 58,
      deck: G.campaign.deck, playerHp: 24, playerMax: 40, score: 1240,
      hand: ["per-2", "saj-4", "kris-6", "gam-3", "kris-3"],
      intents: [9, 6, 10],
    });
    G.duel.nodeIdx = 7;
    G.duel.where = "Act III · The Last Shadow";
    G.coverBanner = true;
    G.screen = "duel";
    playCard(G.duel, 0, 1);           // Bronze Aegis 7 vs 6 -> counter 1 shown
    playCard(G.duel, 0, 2);           // Banana Heart 7 vs 10 -> leak 3, heal queued
    G.duel.hand = ["gam-3", "kris-3", "kris-6", "per-4", "saj-2"];
    G.duel.energy = 3;
    G.selected = 2;                    // Heirloom Kris raised, lanes glowing
    renderDuel();
    G.selected = 2;
    document.querySelectorAll(".lane").forEach((l) => l.classList.add("targetable"));
    document.querySelectorAll(".hand .card")[2]?.classList.add("selected");
  } else if (name === "preview") {
    G.duel = newDuel({
      mode: "campaign", enemy: "rahwana", seed: SEED + 5, enemyHp: 41,
      deck: STARTER_DECK, playerHp: 34, playerMax: 40, score: 640,
      hand: ["per-3", "kris-2", "gam-2", "saj-2", "kris-5"],
      intents: [5, 9, 7],
    });
    G.duel.nodeIdx = 2;
    G.duel.where = "Act I · Alengka Gate — BOSS";
    G.screen = "duel";
    playCard(G.duel, 0, 0);            // Mirror Guard 5 vs 5 = PERFECT counter 6
    playCard(G.duel, 3, 2);            // Kris of Embers 10 vs 7 = counter 3
    G.duel.hand = ["gam-2", "saj-2", "kris-2", "per-4", "gam-4"];
    G.duel.energy = 2; G.duel.enemyMax = 55;
    G.selected = 2;
    renderDuel();
    document.querySelectorAll(".lane").forEach((l) => l.classList.add("targetable"));
    document.querySelectorAll(".hand .card")[2]?.classList.add("selected");
  } else if (name === "reward") {
    G.campaign = { node: 3, deck: [...STARTER_DECK, "kris-3"], hp: 33, maxHp: 40, score: 890 };
    G.duel = newDuel({ mode: "campaign", enemy: "rahwana", seed: SEED, deck: STARTER_DECK, playerHp: 33, playerMax: 40 });
    G.duel.nodeIdx = 2;
    showReward("BOSS FELLED!", () => showMap(),
      [cardById("kris-6"), cardById("per-5"), cardById("gam-6")],
      (card) => { G.campaign.deck.push(card.id); });
  } else if (name === "boss") {
    G.duel = newDuel({
      mode: "campaign", enemy: "batara", seed: SEED + 9, enemyHp: 95,
      deck: [...STARTER_DECK, "kris-6", "per-4", "gam-5", "saj-5"],
      playerHp: 38, playerMax: 40, score: 1610,
      hand: ["gam-5", "per-4", "kris-5", "saj-5", "gam-1"],
      intents: [12, 9, 13],
    });
    G.duel.nodeIdx = 7;
    G.duel.where = "Act III — Behind the Kelir · The Last Shadow";
    G.duel.turn = 3;
    G.duel.armor = 8;
    G.screen = "duel";
    playCard(G.duel, 0, 1);            // Night Rebab weakens all strikes by 5
    G.duel.hand = ["per-4", "kris-5", "saj-5", "gam-1", "per-2"];
    G.duel.energy = 3;
    renderDuel();
  } else if (name === "collection") {
    showCollection();
  } else if (name === "puzzle") {
    G.solved = new Set([0, 1, 2]);
    startPuzzle(5);
    G.duel.enemyMax = 26;
    playCard(G.duel, 2, 0);           // Saron Rush: +2 energy, block 4
    G.duel.energyMax = 5;
    G.duel.hand = ["kris-6", "per-3", "saj-2", "per-1"];
    G.selected = 0;
    renderDuel();
    document.querySelectorAll(".lane").forEach((l) => l.classList.add("targetable"));
    document.querySelectorAll(".hand .card")[0]?.classList.add("selected");
  } else if (name === "map") {
    G.campaign = { node: 3, deck: [...STARTER_DECK, "kris-3", "per-3"], hp: 33, maxHp: 40, score: 890 };
    showMap();
  } else if (name === "title") {
    showTitle();
  } else {
    showTitle();
  }
}

const shot = params.get("shot");
if (shot) shotState(shot);
else showTitle();
