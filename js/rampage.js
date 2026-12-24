// Monster Rampage!, the quest you can take once the Dark Portal has been explored (castle.js's QUESTS.rampage; same building,
// the Dark Portal). The newest monster from the Monster Pit has broken loose: its hole is empty and it stamps round the
// Monster Dimension's map (`rampMap`, over the map so that moving it is easy work for the computer). Tapping it opens the
// fight, area Rampage, which is one of questgames.js's games (QGAMES.Rampage, on the same engine and stage).
// Nobody gets hurt: the monster gets tired and trots home for a nap, and a hero with no hearts left just tries again.
const RAMP_PLACE = { id: "ramp", name: "Monster Rampage", icon: "💥", area: "Rampage" };   // not on the map as a building: for the way back (town.js)
const rampLoose = () => quest?.q === "rampage" && !quest.explored;
const rampMonster = () => { const g = save.gribblies.at(-1); return { name: g?.name || "The Beast", look: { ...GRIB_START, ...g?.pick } }; };

// --- On the map --------------------------------------------------------------------------------------------
const RAMP_ROUTE = [[2120, 2230], [2880, 2230], [3340, 1980], [3480, 1560], [3060, 1370], [2450, 1500], [1960, 1640], [1880, 2090], [2140, 2700], [2790, 2860], [3110, 2540]], RAMP_SPEED = 160;   // map pixels a second
const rampLegs = () => RAMP_ROUTE.map((p, i) => { const q = RAMP_ROUTE[(i + 1) % RAMP_ROUTE.length]; return { p, q, d: Math.hypot(q[0] - p[0], q[1] - p[1]) }; });
let rampFrom = 0;   // when it set off: it stamps past the portal just as you come through
// Its footprints, all the way round, and what it has flattened: in the map's own drawing.
function rampPrints() {
  if (!rampLoose()) return "";
  const print = `<path d="M0,16 Q-19,14 -17,-3 L-25,-23 L-9,-13 L0,-31 L9,-13 L25,-23 L17,-3 Q19,14 0,16Z" fill="#7dff4a" opacity=".42"/>`, out = [];
  for (const { p, q, d } of rampLegs()) { const a = Math.atan2(q[1] - p[1], q[0] - p[0]); for (let s = 0, i = 0; s < d; s += 74, i++) { const k = i % 2 ? 24 : -24; out.push(`<g transform="translate(${(p[0] + Math.cos(a) * s - Math.sin(a) * k).toFixed(0)} ${(p[1] + Math.sin(a) * s + Math.cos(a) * k).toFixed(0)}) rotate(${(a * 180 / Math.PI + 90).toFixed(0)}) scale(1.1)">${print}</g>`); } }
  const stump = (x, y) => `<g transform="translate(${x} ${y})"><ellipse rx="70" ry="14" fill="#000" opacity=".35"/><path d="M-26,0 L-20,-44 L-8,-30 L2,-52 L12,-34 L22,-40 L26,0Z" fill="#4a3a56" ${mwo()}/><path d="M44,4 L190,-34 L196,-14 L50,20Z" fill="#4a3a56" ${mwo()}/><path d="M150,-26 L186,-74 M170,-28 L226,-52" stroke="#4a3a56" stroke-width="11" stroke-linecap="round"/></g>`;
  return `<g pointer-events="none">${out.join("")}${stump(3130, 2240)}${stump(2090, 1840)}${stump(2560, 2990)}</g>`;
}
// The monster itself, moved by the browser on its own layer.
function rampMap() {
  $("ramp")?.remove(); if (!rampLoose()) return;
  const M = rampMonster(), el = document.createElement("div"), legs = rampLegs(), all = legs.reduce((a, l) => a + l.d, 0);
  el.id = "ramp"; el.dataset.sp = "ramp"; el.title = M.name;
  el.innerHTML = `<div class="rpshade"></div><div class="rpstomp">${gribArt(M.look).replace("<svg ", '<svg overflow="visible" ')}</div><b class="rproar">ROOOAAAR!</b><span class="rpname">💥 ${esc(M.name)} is loose!</span>`;
  $("townmap").append(el);
  let at = 0; const frames = [...legs.map(l => { const f = { offset: at / all, transform: `translate(${l.p[0]}px, ${l.p[1]}px)` }; at += l.d; return f; }), { offset: 1, transform: `translate(${RAMP_ROUTE[0][0]}px, ${RAMP_ROUTE[0][1]}px)` }];
  const run = el.animate(frames, { duration: all / RAMP_SPEED * 1000, iterations: Infinity }); run.currentTime = Math.max(0, performance.now() - rampFrom);
}
function rampFight() { area = "Rampage"; tab = ""; lastMonster = "mportal"; render(); scrollTo(0, 0); }

// --- The fight ---------------------------------------------------------------------------------------------
// The monster wanders after the hero, then does one of its moves. Every move is shown on the ground first (`rmMark`).
//   stomp: a big jump on the spot where the hero was.   charge: right across the stage into the rocks, which leaves it dizzy.
//   spit: whatever it breathes in the Pit, lobbed at a few places at once (from its second temper).
// Hits tire it out: 1 each, 2 while it's dizzy, none in the middle of a move. It gets crosser and quicker twice.
const RAMP_HP = 260, RAMP_HEARTS = 5, RAMP_WAIT = [1.9, 1.5, 1.1], RAMP_MOVES = [["stomp", "charge"], ["spit", "charge", "stomp"], ["spit", "stomp", "charge", "stomp"]];
const rmClamp = (v, a, b) => Math.min(b, Math.max(a, v));
function rmMark(x, y, rx, ry, warn, cls = "") {
  const el = document.createElement("div"); el.className = "rmmark " + cls; el.style.cssText = `left:${x - rx}px;top:${y - ry}px;width:${rx * 2}px;height:${ry * 2}px;--w:${warn}s`; el.innerHTML = "<i></i>";
  $("qgfloor").append(el); const k = { el, x, y, rx, ry }; qg.marks.push(k); return k;
}
const rmIn = (h, k) => ((h.x - k.x) / k.rx) ** 2 + ((h.y - k.y) / k.ry) ** 2 < 1;
const rmClear = () => { qg.marks.forEach(k => k.el.remove()); qg.marks = []; };
function rmOuch(S, words, dx = 0) {
  const h = S.hero; if (S.t - h.hit < 1.6) return;
  h.hit = S.t; S.hearts--; h.x = rmClamp(h.x + dx, 36, QG_W - 36); qgPop(h.x, h.y - 120, words, "ouch"); qgReplay($("qghero"), "bonk"); qgTune([[180, 1], [130, 1]], .07, "square", .06);
  if (S.hearts > 0) return;
  rmClear(); S.nope = true;
  const M = S.who; qgTune([[392, 1], [330, 1], [262, 2]], .15, "triangle", .08);
  qgEnd("out", `💨 ${esc(M.name)} got away!`, "You're out of puff, but it's still stamping about. Have another go!", "💥 Try again");
}
function rmDo(S, st, left) { S.mon.st = st; S.mon.left = left; for (const c of ["warn", "charge", "dizzy", "roar", "tired"]) S.mon.el.classList.toggle(c, c === st || c === "warn" && st.startsWith("warn")); }
function rmNext(S) {
  const h = S.hero, m = S.mon, move = RAMP_MOVES[S.temper][S.turn++ % RAMP_MOVES[S.temper].length], warn = [1.1, 1, .85][S.temper];
  m.move = move; rmDo(S, "warn-" + move, warn);
  if (move === "stomp") rmMark(rmClamp(h.x, 120, QG_W - 120), rmClamp(h.y, 340, 430), 122, 50, warn);
  if (move === "charge") { m.dir = m.x < QG_W / 2 ? 1 : -1; rmMark(QG_W / 2, m.y, QG_W / 2 + 20, 42, warn, "lane"); }
  if (move === "spit") { rmMark(rmClamp(h.x, 70, QG_W - 70), rmClamp(h.y, 330, 445), 72, 32, warn, "spit"); for (let i = 1; i < 3 + S.temper; i++) rmMark(80 + Math.random() * 700, 330 + Math.random() * 115, 72, 32, warn, "spit"); }
  qgTune([[150, 1], [120, 1]], .1, "sawtooth", .04);
}
function rmHit(S, p) {
  const h = S.hero, m = S.mon;
  if (p ? Math.abs(p.x - m.x) > 135 || p.y < m.y - m.z - 300 || p.y > m.y + 34 : false) return;   // a click somewhere else only moves the hero
  h.swing = S.t; qgReplay($("qghero"), "swing");
  if (["act", "charge", "roar", "tired"].includes(m.st)) return;
  if (p) { if (Math.abs(h.x - m.x) > 150 || Math.abs(h.y - m.y) > 70) { h.x = rmClamp(m.x + (h.x < m.x ? -1 : 1) * 96, 36, QG_W - 36); h.y = m.y + 28; } }
  else if (Math.abs(h.x - m.x) > 185 || Math.abs(h.y - m.y) > 85) return;
  h.face = h.x < m.x ? 1 : -1;
  if (S.t - m.hurt < .09) return;
  const big = m.st === "dizzy"; m.hurt = S.t; m.hp -= big ? 2 : 1; S.hits++;
  qgReplay(m.el.firstElementChild, "rmhurt");
  if (big || S.hits % 3 === 0) qgPop(m.x + (Math.random() - .5) * 150, m.y - 90 - Math.random() * 130, big ? ["POW!", "BAM!", "BIFF!"][S.hits % 3] : ["💥", "⭐"][S.hits % 2], big ? "gold" : "");
  qgTune([[big ? 420 : 260 + S.hits % 5 * 24, 1]], .05, "square", .05);
  const temper = m.hp > RAMP_HP * 2 / 3 ? 0 : m.hp > RAMP_HP / 3 ? 1 : 2;
  if (m.hp <= 0) {
    m.hp = 0; rmClear(); rmDo(S, "tired", 2.2); m.z = 0; qgPop(m.x, m.y - 290, "Yaaaaawn…", "big"); qgTune([[330, 2], [262, 2], [196, 4]], .2, "triangle", .07);
  } else if (temper > S.temper) {
    S.temper = temper; S.turn = 0; rmClear(); rmDo(S, "roar", 1.3); qgPop(m.x, m.y - 290, temper === 1 ? "ROOOAAAR!" : "RRROOOOAAAARRR!", "big"); qgTune([[120, 1], [96, 2], [80, 3]], .14, "sawtooth", .07);
    h.x = rmClamp(h.x + (h.x < m.x ? -90 : 90), 36, QG_W - 36); h.y = Math.min(QG_H - 14, h.y + 30); qgIn.ptr = null;
  }
}
function rmStep(S, dt) {
  const h = S.hero, m = S.mon; m.left -= dt;
  if (m.st === "wander") {
    const dx = h.x - m.x; if (Math.abs(dx) > 125) m.x += Math.sign(dx) * (60 + S.temper * 22) * dt; const y = rmClamp(h.y - 34, 325, 400); m.y += rmClamp(y - m.y, -40 * dt, 40 * dt);
    if (m.left <= 0) rmNext(S);
  } else if (m.st.startsWith("warn-")) {
    if (m.left <= 0) {
      if (m.move === "stomp") { const k = S.marks[0]; m.from = [m.x, m.y]; m.to = [k.x, Math.min(405, k.y)]; rmDo(S, "act", .55); }
      if (m.move === "charge") { rmDo(S, "charge", 3); qgTune([[110, 1], [130, 1], [150, 1]], .08, "sawtooth", .05); }
      if (m.move === "spit") {
        const [, c1, c2] = GBBREATH[S.who.look.breath] || GBBREATH.slime;
        for (const k of S.marks) qgAdd("rmblob", S.who.look.breath === "bees" ? "<b>🐝</b>" : `<i style="background:radial-gradient(circle at 35% 30%, ${c1}, ${c2})"></i>`, m.x, m.y - 190, { blob: true, k, from: [m.x, m.y - 190], t0: S.t });
        S.marks.forEach(k => k.el.style.setProperty("--c", c1 || "#ffd23f")); rmDo(S, "act", 1.7); qgTune([[300, 1], [200, 1]], .08, "sawtooth", .05);
      }
    }
  } else if (m.st === "act" && m.move === "stomp") {
    const p = rmClamp(1 - m.left / .55, 0, 1); m.x = m.from[0] + (m.to[0] - m.from[0]) * p; m.y = m.from[1] + (m.to[1] - m.from[1]) * p; m.z = Math.sin(p * Math.PI) * 130;
    if (m.left <= 0) {
      const k = S.marks[0]; m.z = 0; qgReplay($("questpad"), "rmshake"); qgTune([[70, 1.5], [55, 2]], .1, "sawtooth", .08); qgPop(k.x, k.y - 30, "THUD!", "big");
      if (rmIn(h, k)) rmOuch(S, "Squashed!", h.x < k.x ? -60 : 60); if (S.over) return; rmClear(); rmDo(S, "wander", RAMP_WAIT[S.temper]);
    }
  } else if (m.st === "act") {
    if (m.left <= 0) { rmClear(); rmDo(S, "wander", RAMP_WAIT[S.temper]); }
  } else if (m.st === "charge") {
    m.x += m.dir * 820 * dt;
    if (Math.abs(h.x - m.x) < 95 && Math.abs(h.y - m.y) < 42) { rmOuch(S, "Boing!"); if (S.over) return; }
    if (m.dir > 0 ? m.x > QG_W - 110 : m.x < 110) { m.x = rmClamp(m.x, 110, QG_W - 110); rmClear(); rmDo(S, "dizzy", 3.2); qgReplay($("questpad"), "rmshake"); qgPop(m.x, m.y - 250, "CRASH! Now!", "big"); qgTune([[90, 1], [70, 2]], .1, "square", .08); }
  } else if (m.st === "dizzy" || m.st === "roar") { if (m.left <= 0) rmDo(S, "wander", m.st === "roar" ? .4 : .8); }
  else if (m.st === "tired" && m.left <= 0) {
    const secs = Math.round(S.t), best = save.castle.rampBest, record = !best || secs < best; if (record) save.castle.rampBest = secs; store();
    qgTune([[523, 1], [659, 1], [784, 1], [1047, 3]], .14, "square", .06);
    return qgEnd("win", `😴 ${esc(S.who.name)} is worn out!`, `It's going back to the pit for a nap. That took ${secs} seconds. ${record ? "⭐ That's your fastest!" : `Your fastest is ${best}.`}`, "💥 Fight again");
  }
  // What it spat: flies to its mark, then lies there for a moment.
  for (const o of S.things) if (o.blob) {
    const p = (S.t - o.t0) / .6; if (p < 1) { o.x = o.from[0] + (o.k.x - o.from[0]) * p; o.y = o.from[1] + (o.k.y - o.from[1]) * p - Math.sin(p * Math.PI) * 70; } else { o.gone = true; o.k.on = true; o.k.el.classList.add("on"); }
  }
  for (const k of S.marks) if (k.on && rmIn(h, k)) { rmOuch(S, S.who.look.breath === "bees" ? "Buzz off!" : "Eurgh!"); if (S.over) return; }
  // A spare heart when you're running out of puff.
  if (S.hearts <= 2 && S.t > S.nextHeart && !S.things.some(o => o.heart)) { S.nextHeart = S.t + 12; qgAdd("rmheart", "❤️", 90 + Math.random() * 680, 340 + Math.random() * 110, { heart: true }); }
  for (const o of S.things) if (o.heart && Math.hypot(o.x - h.x, (o.y - h.y) * 1.3) < 48) { o.gone = true; S.hearts++; qgPop(o.x, o.y - 40, "+❤️", "gold"); qgTune([[784, .6], [1047, 1]], .07, "triangle", .07); }
  qgSweep();
  // The hero stays in front of the monster's feet, not behind it.
  if (["wander", "dizzy", "tired"].includes(m.st) || m.st.startsWith("warn-")) if (Math.abs(h.x - m.x) < 105 && h.y < m.y + 26 && h.y > m.y - 60) h.y = m.y + 26;
  m.el.firstElementChild.style.translate = `0 ${-m.z.toFixed(1)}px`;
}
const rampBg = () => { const G = mwLook("land"), o = mwo(4), ridge = (y, h, n, s) => `M0,${y} ${Array.from({ length: n }, (_, i) => `L${((i + .5) * QG_W / n).toFixed(0)},${(y - h - srnd(i + s) * h).toFixed(0)} L${((i + 1) * QG_W / n).toFixed(0)},${(y - srnd(i + s + 50) * 12).toFixed(0)}`).join(" ")} V260 H0Z`;
  const rocks = (x, f) => `<g transform="translate(${x} 0) scale(${f} 1)"><path d="M-10,470 V214 L26,190 L58,226 L74,282 L58,330 L84,372 L70,440 L30,480Z" fill="${G.path[2]}" ${o}/><path d="M-10,300 L30,276 L58,330 M-10,390 L40,372 L84,372 M26,190 L22,250" fill="none" stroke="${G.path[0]}" stroke-width="4"/></g>`;
  const tree = (x, y, s, r) => `<g transform="translate(${x} ${y}) scale(${s}) rotate(${r})"><path d="M-12,0 Q-6,-60 -10,-110 L-44,-150 L-36,-156 L-6,-130 L-2,-186 L8,-186 L10,-128 L44,-164 L50,-156 L14,-104 Q8,-50 14,0Z" fill="#1a1226" ${o}/></g>`;
  return `<svg viewBox="0 0 860 480" width="860" height="480"><defs><linearGradient id="rms" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${G.sky[0]}"/><stop offset="1" stop-color="${G.sky[1]}"/></linearGradient></defs><rect width="860" height="270" fill="url(#rms)"/><circle cx="668" cy="76" r="40" fill="#e8e0b8"/><path d="M640,48 l22,30 l-12,14 l26,24" stroke="${G.sky[0]}" stroke-width="7" fill="none"/>
    <path d="${ridge(236, 50, 9, 40)}" fill="${G.ridge[0]}" ${o}/><path d="${ridge(256, 24, 13, 90)}" fill="${G.ridge[1]}" ${o}/>${tree(150, 268, .9, -4)}${tree(286, 262, .6, 5)}${tree(598, 262, .66, -6)}${tree(742, 268, .84, 70)}
    <rect y="250" width="860" height="230" fill="${G.ground}"/><ellipse cx="430" cy="390" rx="400" ry="104" fill="${G.path[0]}"/><ellipse cx="430" cy="388" rx="384" ry="94" fill="${G.path[1]}"/>${[[250, 340], [560, 430], [430, 356], [660, 362], [190, 420], [370, 440]].map(([x, y], i) => `<path d="M${x - 34},${y} l20,-6 l14,9 l24,-7 M${x},${y + 3} l6,12" stroke="${G.path[0]}" stroke-width="4" fill="none" stroke-linecap="round" transform="rotate(${i * 13 - 30} ${x} ${y})"/>`).join("")}
    <g transform="translate(120 290)"><path d="M-6,8 L4,-46 L14,-44 L6,10Z" fill="#5e4430" ${o}/><path d="M-50,-60 L46,-34 L40,-6 L-56,-32Z" fill="#5e4430" ${o}/><text x="-6" y="-26" transform="rotate(15 -6 -26)" text-anchor="middle" font-size="15" font-weight="900" fill="#8dff5c">DO NOT FEED</text></g>${rocks(-6, 1)}${rocks(866, -1)}</svg>`; };
QGAMES.Rampage = { title: "💥 Monster Rampage!", quest: "rampage", bg: rampBg, y0: 440, top: 318, speed: 350,
  ready: () => [`Stop ${esc(rampMonster().name)}!`, `Click on the monster to tire it out. When the ground turns red, get off it!<br>If it crashes into the rocks it goes dizzy: that's your chance.`],
  start(S) {
    S.who = rampMonster(); S.hearts = RAMP_HEARTS; S.marks = []; S.temper = 0; S.turn = 0; S.hits = 0; S.nextHeart = 0;
    S.mon = qgAdd("rmmon", `<div class="rmj"><div class="rmbody">${gribArt(S.who.look).replace("<svg ", '<svg overflow="visible" ')}</div><div class="rmstars"><i>⭐</i><i>💫</i><i>⭐</i><i>💫</i></div><div class="rmzz">💤</div></div>`, QG_W / 2, 330, { boss: true, hp: RAMP_HP, hurt: -9, z: 0 });
    rmDo(S, "wander", 2);
  },
  step: rmStep, hit: p => rmHit(qg, p),
  hud: S => `<span class="rmbar"><em style="width:${Math.ceil(S.mon.hp / RAMP_HP * 100)}%" class="t${S.temper}"></em><b>${esc(S.who.name)}</b></span><span>${Array.from({ length: Math.max(RAMP_HEARTS, S.hearts) }, (_, i) => `<i class="${i < S.hearts ? "" : "off"}">❤️</i>`).join("")}</span>` };
const rampPanel = () => `<p class="ptip">${esc(rampMonster().name)} has broken out of the Monster Pit! Tire it out, and it will go home for a nap.</p><ul class="sbhow"><li>🖱️ Move the mouse and your hero follows. Click the monster to bash it.</li><li>👆 On a tablet, tap the monster, and hold your finger where you want to run.</li><li>⌨️ Arrow keys to run, Space to swing.</li><li>🎮 Stick to run, A to swing.</li><li>🔴 Red ground means something's about to land there. Move!</li><li>💫 Dizzy monsters get tired twice as fast.</li></ul><p class="ptip">⏱️ Fastest win: <b>${save.castle.rampBest ? save.castle.rampBest + " seconds" : "none yet"}</b></p>`;
