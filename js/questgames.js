// The quests' mini-games, on the wide stage (860 × 480): the Bandit Camp (area Goblins) and the Dragon's Lair (area
// Lair). The Monster Rampage (area Rampage) is a third, in rampage.js. They share one engine: the hero who vowed the quest walks about and everything else is the game's own step.
// Controls: the hero follows the mouse or a finger; arrow keys or WASD; or a controller's stick (pad.js hands it over
// while a game is on). In the camp a click or tap, Space or A swings the weapon.
// To add a game: an entry in QGAMES {title, bg, start, hit, step, hud, ready} and its area (options.js, castle.js).
const QG_W = 860, QG_H = 480, QG_WAIT = 650;   // QG_WAIT: ms before an end card's buttons work, so a click meant for the game doesn't press them
let qg = null;   // the game being played: {g, hero: {x, y, hit, swing, face}, t, things, over, overAt, raf, last, padLock, …}
const qgIn = { ptr: null, keys: {}, pad: null };
const qgOn = () => area in QGAMES;
const qgLive = () => !!(qg && !qg.over);
const qgHero = () => quest?.pick || (save.people[save.editing] || save.people[0])?.pick || save.pick;
const qgHeroName = () => quest?.name || (save.people[save.editing] || save.people[0])?.name || "Your hero";
const qgTune = (...a) => tune(...a);

function drawQuestGame() {
  qgStop();
  const G = QGAMES[area];
  $("stage").style.background = "#14101f";
  $("nametag").textContent = G.title;
  qgLayout(G, qgCard(...G.ready(), "⚔️ Start!"));
  qgPlaceHero({ x: QG_W / 2, y: G.y0, hit: -9, swing: -9, face: 1 }, 0);
}
const qgCard = (title, line, go, more = "") => `<div class="sbcard"><b>${title}</b>${line ? `<span>${line}</span>` : ""}<div class="qgbtns"><button class="big go" data-qggo>${go}</button>${more}</div></div>`;
function qgLayout(G, msg = "") {
  $("questpad").innerHTML = `<div class="qgbg">${G.bg()}</div><div id="qgfloor"></div><div id="qgthings"><div id="qghero"><div class="qgshadow"></div><div class="qgstars"><i>⭐</i><i>💫</i><i>⭐</i></div><div class="qgp">${personArt(qgHero()).replace('width="600" height="720" style="position:absolute;left:0;top:0;overflow:visible"', 'width="100%" height="100%" overflow="visible"')}</div></div></div>
    <div id="qgtop"></div><div id="qghud"></div><div id="qgmsg">${msg}</div>`;
}
function qgStart() {
  qgStop();
  const G = QGAMES[area];
  qgLayout(G);
  qg = { G, t: 0, hero: { x: QG_W / 2, y: G.y0, hit: -9, swing: -9, face: 1 }, things: [], over: null, last: performance.now() };
  qgIn.ptr = null; qgIn.keys = {};
  G.start(qg); qgDraw();
  if (!location.search.includes("check")) qg.raf = requestAnimationFrame(qgLoop);
}
// Stopped by game.js's draw (any redraw, or leaving).
function qgStop() { if (qg?.raf) cancelAnimationFrame(qg.raf); qg = null; qgIn.ptr = null; }
function qgLoop(now) {
  if (!qg) return;
  const dt = Math.min(.05, (now - qg.last) / 1000); qg.last = now;
  qgStep(dt);
  if (qgLive()) qg.raf = requestAnimationFrame(qgLoop);
}
function qgStep(dt) {
  if (qg.over) return;
  const h = qg.hero, G = qg.G, K = qgIn.keys, P = qgIn.pad;
  qg.t += dt;
  const vx = (K.ArrowRight || K.d ? 1 : 0) - (K.ArrowLeft || K.a ? 1 : 0) || P?.vx || 0, vy = (K.ArrowDown || K.s ? 1 : 0) - (K.ArrowUp || K.w ? 1 : 0) || P?.vy || 0;
  const x0 = h.x, speed = G.speed * (qg.t - h.hit < .45 ? .35 : 1);
  if (vx || vy) { qgIn.ptr = null; const d = Math.max(1, Math.hypot(vx, vy)); h.x += vx / d * speed * dt; h.y += vy / d * speed * .8 * dt; }
  else if (qgIn.ptr) { const dx = qgIn.ptr.x - h.x, dy = qgIn.ptr.y + 34 - h.y, d = Math.hypot(dx, dy), m = Math.min(d, speed * dt); if (d > 5) { h.x += dx / d * m; h.y += dy / d * m; } }
  h.x = Math.min(QG_W - 36, Math.max(36, h.x)); h.y = Math.min(QG_H - 14, Math.max(G.top, h.y));
  h.walk = Math.abs(h.x - x0) > .3 || !!(vx || vy);
  if (Math.abs(h.x - x0) > .6) h.face = h.x > x0 ? 1 : -1;
  G.step(qg, dt);
  if (qg) qgDraw();
}
function qgPlaceHero(h, t) {
  const el = $("qghero"); if (!el) return;
  el.style.transform = `translate(${h.x.toFixed(1)}px, ${h.y.toFixed(1)}px)`; el.style.zIndex = Math.round(h.y);
  el.classList.toggle("walk", !!h.walk); el.classList.toggle("flip", h.face > 0); el.classList.toggle("dizzy", t - h.hit < 1.4 && h.hit >= 0);
}
function qgDraw() {
  qgPlaceHero(qg.hero, qg.t);
  for (const o of qg.things) { o.el.style.transform = `translate(${o.x.toFixed(1)}px, ${o.y.toFixed(1)}px)`; o.el.style.zIndex = Math.round(o.y); }
  const hud = qg.G.hud(qg); if (hud !== qg.hudWas) $("qghud").innerHTML = qg.hudWas = hud;
}
function qgAdd(cls, html, x, y, more) {
  const el = document.createElement("div"); el.className = cls; el.innerHTML = html;
  $("qgthings").append(el); const o = { el, x, y, ...more }; qg.things.push(o); return o;
}
const qgSweep = () => { for (let i = qg.things.length - 1; i >= 0; i--) if (qg.things[i].gone) { qg.things[i].el.remove(); qg.things.splice(i, 1); } };
// A puff, a star or some words that pop up and fade.
function qgPop(x, y, text, cls = "") {
  const p = document.createElement("div"); p.className = "qgpop " + cls; p.style.cssText = `left:${x}px;top:${y}px`; p.textContent = text;
  $("qgtop").append(p); setTimeout(() => p.remove(), 900);
}
function qgReplay(el, cls) { if (!el) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
function qgEnd(over, title, line, again) {
  qg.over = over; qg.overAt = performance.now(); qg.padLock = true; qgIn.ptr = null;
  if (!(area === "Lair" && !qg.gold) && !qg.nope) questExplored(QGAMES[area].quest);   // stealing nothing at all doesn't count, nor does the monster getting away (rampage.js)
  const back = `<button class="big" data-qgcastle>🏰 To the Castle</button>`;
  $("qgmsg").innerHTML = qgCard(title, line, again, back);
  const B = $("qgmsg").querySelectorAll("button"); B.forEach(b => b.disabled = true); setTimeout(() => B.forEach(b => b.disabled = false), QG_WAIT);
}

// --- The Bandit Camp ---------------------------------------------------------------------------------------
// Three waves of goblins run in from the trees and the tents. Nobody can lose: a bonk only slows the hero down.
const GOB = { grunt: { hp: 1, speed: 62, size: 78 }, runner: { hp: 1, speed: 118, size: 66 }, brute: { hp: 2, speed: 46, size: 104 }, chief: { hp: 8, speed: 54, size: 150 } };
const GOB_WAVES = [["grunt", 9, "runner", 1], ["grunt", 8, "runner", 4, "brute", 1], ["grunt", 8, "runner", 5, "brute", 3, "chief", 1]];
const GOB_ALL = GOB_WAVES.flat().filter(v => typeof v === "number").reduce((a, b) => a + b, 0), GOB_MOST = 11;   // how many there are, and the most at once
function gobArt(kind = "grunt", still) {
  const [c, cloth] = { grunt: ["#6fb544", "#8a5a34"], runner: ["#9ccb3c", "#4a6ab0"], brute: ["#4f9450", "#6a3f6a"], chief: ["#86b83a", "#a3262f"] }[kind], d = shade(c, .68), o = `stroke="#1d2a16" stroke-width="4" stroke-linejoin="round"`;
  return `<svg viewBox="-60 -122 120 124" width="${still ? 120 : "100%"}" height="${still ? 124 : "100%"}"${still ? ' x="-60" y="-122"' : ""} overflow="visible">
    <path d="M-20,-30 L-24,-4 H-6 L-4,-28 M20,-30 L24,-4 H6 L4,-28" fill="${d}" ${o}/><path d="M-28,-2 h24 M4,-2 h24" stroke="#1d2a16" stroke-width="8" stroke-linecap="round"/>
    <path d="M-28,-62 Q0,-74 28,-62 L32,-22 L20,-30 L10,-18 L0,-28 L-12,-18 L-20,-30 L-32,-22Z" fill="${cloth}" ${o}/><path d="M-24,-40 H24" stroke="#1d2a16" stroke-width="7"/><rect x="-6" y="-46" width="12" height="12" fill="#f2c230" ${o.replace("4", "2")}/>
    <path d="M-26,-58 L-44,-36" stroke="#1d2a16" stroke-width="17" stroke-linecap="round"/><path d="M-26,-58 L-44,-36" stroke="${c}" stroke-width="10" stroke-linecap="round"/>
    <g class="gobarm"><path d="M26,-58 L44,-46" stroke="#1d2a16" stroke-width="17" stroke-linecap="round"/><path d="M26,-58 L44,-46" stroke="${c}" stroke-width="10" stroke-linecap="round"/>${kind === "runner" ? `<path d="M40,-48 L62,-92 L66,-70 L50,-44Z" fill="#c9ced8" ${o}/>` : `<path d="M42,-40 L52,-94 Q66,-106 72,-88 L54,-38Z" fill="#8a5a34" ${o}/><path d="M56,-82 l-9,-5 M66,-76 l9,0" stroke="#f4f2ea" stroke-width="5" stroke-linecap="round"/>`}</g>
    <path d="M-30,-84 L-64,-104 L-46,-72Z M30,-84 L64,-104 L46,-72Z" fill="${c}" ${o}/><path d="M-34,-84 L-54,-96 L-42,-78Z M34,-84 L54,-96 L42,-78Z" fill="#e89a9a"/>
    <path d="M-36,-84 Q-34,-118 0,-118 Q34,-118 36,-84 Q32,-58 0,-56 Q-32,-58 -36,-84Z" fill="${c}" ${o}/>
    <path d="M-27,-92 L-6,-86 Q-10,-76 -20,-78Z M27,-92 L6,-86 Q10,-76 20,-78Z" fill="#ffe34a" stroke="#1d2a16" stroke-width="3"/><circle cx="-14" cy="-83" r="3" fill="#1d2a16"/><circle cx="14" cy="-83" r="3" fill="#1d2a16"/>
    <path d="M-5,-84 Q0,-62 7,-74 Q8,-82 4,-86Z" fill="${d}" stroke="#1d2a16" stroke-width="2.5"/><path d="M-18,-69 Q0,-58 18,-69" stroke="#1d2a16" stroke-width="4" fill="none"/><path d="M-12,-67 l3,-9 l4,11 M8,-65 l4,-9 l3,7" fill="#fff" stroke="#1d2a16" stroke-width="2"/>
    ${kind === "chief" ? `<path d="M-32,-104 L-38,-136 L-18,-120 L0,-146 L18,-120 L38,-136 L32,-104Z" fill="#f2c230" ${o}/><circle cx="0" cy="-114" r="6" fill="#e04848"/>` : kind === "brute" ? `<path d="M-34,-98 Q0,-136 34,-98Z" fill="#8a94a6" ${o}/><path d="M0,-118 v-16" stroke="#1d2a16" stroke-width="7"/>` : kind === "runner" ? `<path d="M-35,-96 Q0,-84 35,-96 L34,-104 Q0,-92 -34,-104Z" fill="#d23b3b" ${o.replace("4", "3")}/>` : `<path d="M-10,-116 Q-18,-134 -4,-132 Q4,-142 8,-118" fill="#2c2b38" ${o.replace("4", "3")}/>`}</svg>`;
}
const gobBg = () => { const pine = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-9" y="-24" width="18" height="30" fill="#3a2718"/><path d="M0,-190 L46,-96 H26 L62,-20 H-62 L-26,-96 H-46Z" fill="${c}"/></g>`;
  return `<svg viewBox="0 0 860 480" width="860" height="480"><defs><linearGradient id="gbs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#182a4a"/><stop offset="1" stop-color="#3f6a66"/></linearGradient><radialGradient id="gbf"><stop offset="0" stop-color="#ffb24a" stop-opacity=".55"/><stop offset="1" stop-color="#ffb24a" stop-opacity="0"/></radialGradient></defs><rect width="860" height="480" fill="url(#gbs)"/><circle cx="700" cy="60" r="30" fill="#f4f2d8"/><circle cx="688" cy="54" r="28" fill="#1d3150"/>
    ${Array.from({ length: 17 }, (_, i) => pine(i * 56 - 8, 176 + (i * 37) % 18, .8 + (i * 7 % 5) * .08, "#17353a")).join("")}${Array.from({ length: 13 }, (_, i) => pine(i * 74 - 20, 194 + (i * 23) % 14, .75 + (i * 5 % 4) * .08, "#1f4a42")).join("")}
    <rect y="180" width="860" height="300" fill="#4c7a42"/><path d="M0,196 Q200,172 430,190 T860,186 V480 H0Z" fill="#568a48"/><ellipse cx="430" cy="350" rx="390" ry="118" fill="#9a8050"/><ellipse cx="430" cy="350" rx="350" ry="98" fill="#a88e5a"/>
    ${[[120, 214, .8, "#8a6a3a"], [306, 200, .7, "#6b7a3a"], [560, 200, .74, "#7a4a6a"], [742, 216, .82, "#9c4a36"]].map(([x, y, s, c]) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-84,0 L0,-150 L84,0Z" fill="${c}" ${ol()}/><path d="M-24,0 L0,-96 L24,0Z" fill="#241a2e"/><path d="M0,-150 L-10,-176 M0,-150 L12,-174" stroke="#5e3b20" stroke-width="7"/><path d="M36,-70 l18,14" stroke="#2a2550" stroke-width="4"/></g>`).join("")}
    <ellipse cx="430" cy="236" rx="190" ry="60" fill="url(#gbf)"/><g transform="translate(430 240)"><path d="M-34,4 L34,-8 M-34,-8 L34,4" stroke="#5e3b20" stroke-width="11" stroke-linecap="round"/><path d="M-22,-8 Q-28,-38 -6,-58 Q-6,-40 4,-34 Q8,-48 16,-54 Q32,-28 20,-8Z" fill="#ff9a3c" class="tflame"/><path d="M-10,-8 Q-12,-26 2,-36 Q14,-20 10,-8Z" fill="#ffe08a"/></g>
    ${Array.from({ length: 46 }, (_, i) => `<path d="M${(i * 191) % 860},${250 + (i * 83) % 222} l-4,-11 M${(i * 191) % 860},${250 + (i * 83) % 222} l4,-10" stroke="#3f6a38" stroke-width="3" stroke-linecap="round"/>`).join("")}</svg>`; };
function gobHit(o, power = 1) {
  o.hp -= power; o.hurt = qg.t;
  const dx = o.x - qg.hero.x, d = Math.abs(dx) || 1; o.x += dx / d * 26;
  if (o.hp > 0) { qgReplay(o.el, "gobhurt"); qgPop(o.x, o.y - GOB[o.kind].size, "💥"); qgTune([[300, 1]], .06, "square", .05); return; }
  o.gone = true; qg.beaten++; qgPop(o.x, o.y - 40, o.kind === "chief" ? "👑 CHIEF DOWN!" : ["💨", "⭐", "💥"][qg.beaten % 3], o.kind === "chief" ? "big" : "");
  qgTune([[440 + qg.beaten % 6 * 60, .6], [660 + qg.beaten % 6 * 60, 1]], .06, "triangle", .07);
}
// A swing: at a point (a click or tap, which jumps the hero over to the goblin there), or all round the hero.
function gobSwing(p) {
  const h = qg.hero; if (!p && qg.t - h.swing < .16) return;   // clicks can be as fast as you like
  h.swing = qg.t; qgReplay($("qghero"), "swing");
  const mid = o => o.y - GOB[o.kind].size * .5, G = qg.things.filter(o => o.kind && !o.gone);
  if (p) {
    const near = G.map(o => [Math.hypot(o.x - p.x, mid(o) - p.y) - GOB[o.kind].size * .3, o]).sort((a, b) => a[0] - b[0])[0];
    if (near && near[0] < 34) { const o = near[1], s = h.x < o.x ? -1 : 1; h.x = Math.min(QG_W - 36, Math.max(36, o.x + s * 46)); h.y = Math.min(QG_H - 14, Math.max(qg.G.top, o.y)); h.face = -s; gobHit(o); qgSweep(); return; }
  }
  for (const o of G) if (Math.hypot(o.x - h.x, (o.y - h.y) * 1.2) < 88 + GOB[o.kind].size * .2) gobHit(o);
  qgSweep();
}

// --- The Dragon's Lair -------------------------------------------------------------------------------------
// Treasure appears on the cave floor; the dragon aims (a red glow on the ground) and then breathes. Three hearts.
const LOOT = [["coin", 10, .42], ["gem", 25, .26], ["cup", 40, .16], ["crown", 60, .1], ["chest", 100, .06]], LAIR_HEARTS = 3, LAIR_MOUTH = [430, 150];
// The dragon: a long serpent coiled over its gold on the 860 x 480 stage, its head hanging from a high arch so that its
// mouth is at LAIR_MOUTH. The body is drawn from the tail to the neck in short overlapping pieces, so it passes over itself.
const DRAGON = { body: "#17856f", dark: "#07362f", light: "#2fb894", belly: "#f0c460", fin: "#e0552f" };
const DRAGON_PATH = [[812, 168], [786, 112], [742, 112], [722, 158], [700, 204], [610, 226], [480, 226], [350, 224], [220, 226], [134, 196], [112, 134], [156, 84], [222, 88], [254, 136], [300, 190], [400, 204], [508, 196], [584, 160], [600, 104], [556, 56], [490, 34], [430, 44], [430, 78]];
function dragonBody() {
  const P = DRAGON_PATH, pts = [], N = 9;
  for (let i = 0; i < P.length - 1; i++) for (let k = 0; k < N; k++) {   // a smooth curve through the points
    const [a, b, c, d] = [P[Math.max(0, i - 1)], P[i], P[i + 1], P[Math.min(P.length - 1, i + 2)]], t = k / N;
    pts.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)));
  }
  const n = pts.length, wide = i => { const t = i / n; return t < .45 ? 7 + 45 * Math.sqrt(t / .45) : 52 - 16 * (t - .45) / .55; };
  // Which way up it is: 1 is belly to its left as it goes along. It rolls over in the long bottom coil, so its back is always on top.
  const roll = i => { const s = i / N, a = Math.max(0, Math.min(1, (s - 4) / 1.2)), b = Math.max(0, Math.min(1, (s - 7.6) / 1.4)); return 1 - 2 * a + 2 * b; };
  const f = v => v.toFixed(1), piece = [];
  for (let i = 1; i < n - 1; i++) {
    const [x, y] = pts[i], [x0, y0] = pts[i - 1], [x1, y1] = pts[i + 1], L = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / L, uy = (y1 - y0) / L, nx = uy, ny = -ux, w = wide(i), q = roll(i);
    const at = (s, o) => `${f(x + ux * s + nx * o * q)},${f(y + uy * s + ny * o * q)}`, r = L / 2 + 3;
    const band = (o, c, ww) => `<path d="M${at(-r, o)} L${at(r, o)}" stroke="${c}" stroke-width="${f(ww)}"/>`;
    // Spines stand along the back; the belly's paler plates are on the other side, with a line between each.
    const spine = i % 5 === 2 && i > 8 && Math.abs(q) > .8 ? `<path d="M${at(-9, w / 2 - 3)} L${at(-9, w / 2 + 8 + w * .2)} L${at(9, w / 2 - 3)}Z" fill="${DRAGON.fin}" stroke="${DRAGON.dark}" stroke-width="3" stroke-linejoin="round"/>` : "";
    piece.push(spine + band(0, DRAGON.dark, w + 9) + band(0, DRAGON.body, w) + band(w * .2, DRAGON.light, w * .16) + band(-w * .36, DRAGON.belly, w * .28) +
      (i % 2 ? `<path d="M${at(0, -w / 2)} L${at(0, -w * .22)}" stroke="#b0802a" stroke-width="2.5"/>` : "") +
      (i % 3 === 0 ? `<path d="M${at(5, w * .06)} Q${at(-6, w * .2)} ${at(5, w * .36)}" stroke="${DRAGON.dark}" stroke-width="2.5" opacity=".55"/>` : ""));
  }
  const tail = 4 * N, [tx, ty] = pts[0];
  return `<g class="dtail"><path d="M${f(tx)},${f(ty - 10)} L${f(tx + 26)},${f(ty + 18)} L${f(tx + 4)},${f(ty + 48)} L${f(tx - 16)},${f(ty + 20)}Z" fill="${DRAGON.fin}" stroke="${DRAGON.dark}" stroke-width="4" stroke-linejoin="round"/>${piece.slice(0, tail).join("")}</g>${piece.slice(tail - 3).join("")}`;
}
const dragonHead = () => { const o = (w = 4) => `stroke="${DRAGON.dark}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`, half = `
    <path d="M400,66 Q372,40 334,42 Q352,52 356,66 Q336,62 318,72 Q340,78 350,92 Q336,94 326,106 Q360,112 396,96Z" fill="${DRAGON.fin}" ${o()}/><path d="M396,74 L338,48 M394,84 L326,74 M394,92 L334,104" stroke="#8e2a14" stroke-width="3" fill="none"/>
    <path d="M412,52 Q396,32 360,20 Q370,46 394,64Z" fill="#f4e6c0" ${o()}/><path d="M380,38 L388,29 M371,31 L377,24" stroke="#b39a62" stroke-width="3"/>
    <path d="M410,134 Q380,130 366,150 Q356,166 340,160" stroke="${DRAGON.dark}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M410,134 Q380,130 366,150 Q356,166 340,160" stroke="${DRAGON.fin}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
  return `<g class="dhead"><g class="dnod">${half}<g transform="translate(860 0) scale(-1 1)">${half}</g>
    <path d="M404,138 Q430,176 456,138 L452,160 Q430,184 408,160Z" fill="${DRAGON.body}" ${o()}/><path d="M406,134 H454 Q450,164 430,168 Q410,164 406,134Z" fill="#4a0f18"/><path d="M422,164 Q430,146 438,164Z" fill="#e0606a"/>
    <ellipse class="dthroat" cx="430" cy="150" rx="19" ry="13" fill="#ffb03c"/><ellipse class="dthroat" cx="430" cy="151" rx="10" ry="7" fill="#fff3b0"/>
    <path d="M430,36 Q474,36 480,74 Q480,92 462,104 Q466,128 456,140 Q430,150 404,140 Q394,128 398,104 Q380,92 380,74 Q386,36 430,36Z" fill="${DRAGON.body}" ${o()}/>
    <path d="M430,42 L440,60 L434,112 H426 L420,60Z" fill="${DRAGON.light}"/><path d="M404,122 Q430,132 456,122" stroke="${DRAGON.dark}" stroke-width="3" fill="none" opacity=".5"/>
    <path d="M386,66 L420,82 Q416,96 402,94 Q388,88 386,66Z M474,66 L440,82 Q444,96 458,94 Q472,88 474,66Z" fill="#ffe34a" ${o(3)}/><path d="M405,76 V92 M455,76 V92" stroke="#1a0a04" stroke-width="5" stroke-linecap="round"/>
    <path d="M380,60 L424,80 M480,60 L436,80" stroke="${DRAGON.dark}" stroke-width="8" stroke-linecap="round"/>
    <ellipse cx="417" cy="122" rx="6" ry="4" fill="${DRAGON.dark}"/><ellipse cx="443" cy="122" rx="6" ry="4" fill="${DRAGON.dark}"/>
    <path d="M405,138 l5,15 l6,-12Z M455,138 l-5,15 l-6,-12Z M420,143 l4,9 l4,-8Z M440,143 l-4,9 l-4,-8Z" fill="#fff" stroke="${DRAGON.dark}" stroke-width="2" stroke-linejoin="round"/></g></g>`; };
const lairDragon = () => `<svg viewBox="0 0 860 480" width="860" height="480"><g fill="none">${dragonBody()}</g>${dragonHead()}</svg>`;
const lootArt = k => `<svg viewBox="-30 -50 60 54" width="100%" height="100%" overflow="visible"><g stroke="#8a5f0c" stroke-width="3" stroke-linejoin="round">${{
  coin: `<ellipse cx="-9" cy="-8" rx="17" ry="9" fill="#f2c230"/><ellipse cx="7" cy="-15" rx="17" ry="9" fill="#ffd95a"/><ellipse cx="-3" cy="-24" rx="17" ry="9" fill="#ffe89a"/>`,
  gem: `<path d="M-22,-30 L-11,-44 H11 L22,-30 L0,-2Z" fill="#3fd0ff" stroke="#145a7a"/><path d="M-22,-30 H22 M-11,-44 L-6,-30 L0,-2 L6,-30 L11,-44" fill="none" stroke="#145a7a"/><path d="M-14,-33 l5,-7 h6 l-3,7Z" fill="#fff" stroke="none"/>`,
  cup: `<path d="M-16,-46 H16 Q16,-20 4,-18 V-8 H13 V-1 H-13 V-8 H-4 V-18 Q-16,-20 -16,-46Z" fill="#ffd95a"/><path d="M-16,-40 Q-30,-38 -14,-24 M16,-40 Q30,-38 14,-24" fill="none" stroke-width="5"/><circle cx="0" cy="-33" r="5" fill="#e04848"/>`,
  crown: `<path d="M-24,-4 L-28,-36 L-12,-22 L0,-46 L12,-22 L28,-36 L24,-4Z" fill="#ffd95a"/><circle cx="0" cy="-12" r="5" fill="#e04848"/><circle cx="-14" cy="-11" r="4" fill="#3f7be0"/><circle cx="14" cy="-11" r="4" fill="#3fae5a"/>`,
  chest: `<path d="M-28,-22 Q-28,-48 0,-48 Q28,-48 28,-22Z" fill="#8a5a34" stroke="#3f2614"/><path d="M-24,-22 q8,-13 16,-5 q8,-10 16,0 q10,-6 16,5Z" fill="#ffe08a"/><rect x="-28" y="-23" width="56" height="23" fill="#a06a3c" stroke="#3f2614"/><rect x="-7" y="-28" width="14" height="15" rx="3" fill="#f2c230"/>` }[k]}</g></svg>`;
const lairBg = () => `<svg viewBox="0 0 860 480" width="860" height="480"><defs><linearGradient id="lbs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a1226"/><stop offset="1" stop-color="#4a2c3c"/></linearGradient><radialGradient id="lbg"><stop offset="0" stop-color="#ff9a3c" stop-opacity=".5"/><stop offset="1" stop-color="#ff9a3c" stop-opacity="0"/></radialGradient></defs><rect width="860" height="480" fill="url(#lbs)"/>
  ${Array.from({ length: 24 }, (_, i) => `<path d="M${i * 38 - 14},0 L${i * 38 + 6},${34 + (i * 47) % 66} L${i * 38 + 28},0Z" fill="${i % 2 ? "#2c2036" : "#3a2b44"}"/>`).join("")}
  <path d="M0,214 Q60,120 40,0 H0Z M860,214 Q800,130 826,0 H860Z" fill="#2c2036"/><ellipse cx="430" cy="190" rx="430" ry="130" fill="url(#lbg)"/>
  <path d="M110,236 Q190,150 270,188 Q340,120 430,150 Q530,118 600,186 Q690,156 756,236Z" fill="#d9a520" stroke="#8a5f0c" stroke-width="4"/>
  ${Array.from({ length: 74 }, (_, i) => { const x = 140 + (i * 97) % 580, y = 232 - ((i * 31) % 56) * (1 - Math.abs(x - 430) / 420); return `<ellipse cx="${x}" cy="${y.toFixed(0)}" rx="10" ry="6" fill="${i % 3 ? "#f2c230" : "#ffe89a"}" stroke="#a87a12" stroke-width="1.5"/>`; }).join("")}
  <path d="M0,226 Q200,216 430,230 T860,224 V480 H0Z" fill="#5a4254"/><path d="M0,260 Q240,240 430,254 T860,250 V480 H0Z" fill="#665065"/>
  ${Array.from({ length: 30 }, (_, i) => `<path d="M${(i * 173) % 860},${262 + (i * 71) % 206} q16,-8 34,0" stroke="#4c3848" stroke-width="4" fill="none" stroke-linecap="round"/>`).join("")}
  ${[[60, 250], [800, 250]].map(([x, y]) => `<g transform="translate(${x} ${y})"><path d="M-5,0 V-60 H5 V0Z" fill="#3a2718"/><path d="M-13,-58 Q-18,-88 0,-104 Q18,-86 13,-58Z" fill="#ff9a3c" class="tflame"/><path d="M-6,-60 Q-7,-76 1,-84 Q9,-74 6,-60Z" fill="#ffe08a"/></g>`).join("")}</svg>`;
const pickLoot = () => { let r = Math.random(); for (const L of LOOT) if ((r -= L[2]) < 0) return L; return LOOT[0]; };
function lairLoot(first) {
  const [kind, worth] = first ? LOOT[0] : pickLoot();
  let x, y, n = 0; do { x = 60 + Math.random() * 740; y = 286 + Math.random() * 172; } while (++n < 20 && (Math.hypot(x - qg.hero.x, y - qg.hero.y) < 130 || qg.things.some(o => Math.hypot(o.x - x, o.y - y) < 80)));
  qgAdd("loot" + (worth >= 60 ? " rare" : ""), lootArt(kind), x, y, { worth, dies: qg.t + (worth >= 60 ? 5 : 9) });
}
// One breath: aimed at a spot, a warning first (`warn` seconds), then fire for .6 seconds.
function lairAim(tx, ty, warn) {
  const [mx, my] = LAIR_MOUTH, a = Math.atan2(ty - my, tx - mx), el = document.createElement("div");
  el.className = "breath"; el.style.cssText = `left:${mx}px;top:${my}px;transform:rotate(${a}rad)`;
  el.innerHTML = `<svg viewBox="0 -110 620 220" width="620" height="220" overflow="visible"><path class="warn" d="M0,-12 L620,-84 V84 L0,12Z"/><g class="fire"><path d="M0,-12 Q300,-66 600,-92 Q640,0 600,92 Q300,66 0,12Z" fill="#ff5a1a"/><path d="M0,-9 Q300,-44 560,-62 Q600,0 560,62 Q300,44 0,9Z" fill="#ff9a3c"/><path d="M0,-6 Q260,-22 480,-30 Q520,0 480,30 Q260,22 0,6Z" fill="#ffe89a"/></g></svg>`;
  $("qgfloor").append(el); qg.breaths.push({ el, a, at: qg.t + warn, end: qg.t + warn + .6 });
}
const inBreath = (b, x, y) => { const [mx, my] = LAIR_MOUTH, dx = x - mx, dy = y - my, along = dx * Math.cos(b.a) + dy * Math.sin(b.a), side = Math.abs(-dx * Math.sin(b.a) + dy * Math.cos(b.a)); return along > 0 && side < 10 + along * .11; };

const QGAMES = {
  Goblins: { title: "👺 Bandit Camp", quest: "goblins", bg: gobBg, y0: 390, top: 236, speed: 330,
    ready: () => ["Stop the Goblin Bandits!", `There are ${GOB_ALL} goblins. Click on them all!`],
    start(S) { S.wave = -1; S.queue = []; S.beaten = 0; S.next = 0; },
    step(S, dt) {
      const h = S.hero, G = S.things;
      if (!S.queue.length && !G.length) {
        if (++S.wave >= GOB_WAVES.length) {
          const secs = Math.round(S.t), best = save.castle.goblinBest, record = !best || secs < best;
          if (record) save.castle.goblinBest = secs; store();
          qgTune([[523, 1], [659, 1], [784, 1], [1047, 3]], .14, "square", .06);
          return qgEnd("win", "🎉 The bandits are beaten!", `${GOB_ALL} goblins in ${secs} seconds. ${record ? "⭐ That's your fastest!" : `Your fastest is ${best}.`}`, "⚔️ Play again");
        }
        const W = GOB_WAVES[S.wave]; for (let i = 0; i < W.length; i += 2) S.queue.push(...Array(W[i + 1]).fill(W[i]));
        const chief = S.queue.includes("chief"); S.queue = S.queue.filter(k => k !== "chief").sort(() => Math.random() - .5); if (chief) S.queue.push("chief");
        S.next = .5; qgPop(430, 150, S.wave === GOB_WAVES.length - 1 ? "👑 The chief is coming!" : `Wave ${S.wave + 1}!`, "big");
      }
      S.next -= dt;
      if (S.next <= 0 && S.queue.length && G.length < GOB_MOST) {
        S.next = .42 - S.wave * .06; const kind = S.queue.shift(), side = Math.random();
        const [x, y] = side < .3 ? [-30, 280 + Math.random() * 170] : side < .6 ? [QG_W + 30, 280 + Math.random() * 170] : [[120, 306, 560, 742][Math.floor(Math.random() * 4)], 226];
        const o = qgAdd("gob " + kind, gobArt(kind), x, y, { kind, hp: GOB[kind].hp, wob: Math.random() * 6, hurt: -9 });
        o.el.style.setProperty("--s", GOB[kind].size + "px");
      }
      for (const o of G) {
        const K = GOB[o.kind], dx = h.x - o.x, dy = h.y - o.y, d = Math.hypot(dx, dy) || 1, shy = S.t - h.hit < 1.4 ? -.5 : 1;   // after a bonk they back off, laughing
        const a = Math.atan2(dy, dx) + Math.sin(S.t * 1.7 + o.wob) * (o.kind === "runner" ? 1.5 : .8), v = S.t - o.hurt < .4 ? 0 : K.speed * shy;
        o.x = Math.min(QG_W + 30, Math.max(-30, o.x + Math.cos(a) * v * dt)); o.y = Math.min(QG_H - 8, Math.max(226, o.y + Math.sin(a) * v * dt));
        for (const q of G) if (q !== o) { const ex = o.x - q.x, ey = o.y - q.y, e = Math.hypot(ex, ey) || 1; if (e < 44) { o.x += ex / e * 40 * dt; o.y += ey / e * 40 * dt; } }
        o.el.classList.toggle("flip", dx < 0);
        if (d < 34 + K.size * .12 && S.t - h.hit > 1.6 && S.t - o.hurt > .5) { h.hit = S.t; h.x -= dx / d * -22; qgPop(h.x, h.y - 120, "Bonk!", "ouch"); qgReplay($("qghero"), "bonk"); qgTune([[180, 1], [130, 1]], .07, "square", .06); }
      }
    },
    hit: p => gobSwing(p), hud: S => `<span>👺 ${GOB_ALL - S.beaten} left</span><span>⏱️ ${Math.floor(S.t)}</span>` },
  Lair: { title: "🐉 Dragon's Lair", quest: "lair", bg: () => lairBg() + `<div id="qgdragon">${lairDragon()}</div>`, y0: 420, top: 272, speed: 345,
    ready: () => ["Steal the Dragon's Treasure!", `Grab treasure, and get off the red glow before the dragon breathes!${save.castle.lairBest ? `<br>🏆 High score: ${save.castle.lairBest}` : ""}`],
    start(S) { S.gold = 0; S.hearts = LAIR_HEARTS; S.breaths = []; S.next = 2.4; S.loot = 0; for (let i = 0; i < 3; i++) lairLoot(true); },
    step(S, dt) {
      const h = S.hero; $("qgdragon")?.style.setProperty("--look", ((430 - h.x) / 24).toFixed(1) + "deg");   // its head follows the hero
      const level = Math.min(1, S.t / 75);
      S.loot -= dt; if (S.loot <= 0 && S.things.length < 5) { S.loot = .7; lairLoot(); }
      for (const o of S.things) {
        if (Math.hypot(o.x - h.x, (o.y - h.y) * 1.3) < 46) { o.gone = true; S.gold += o.worth; qgPop(o.x, o.y - 50, "+" + o.worth, "gold"); qgTune([[784 + o.worth * 3, .6], [1047 + o.worth * 3, 1]], .06, "triangle", .07); }
        else if (S.t > o.dies) o.gone = true; else o.el.classList.toggle("going", o.dies - S.t < 1.6);
      }
      qgSweep();
      // The dragon: breathes more often, with less warning and more flames at once, the longer you stay.
      S.next -= dt;
      if (S.next <= 0) {
        const warn = 1.15 - level * .45, n = S.t > 45 && Math.random() < .5 ? 3 : S.t > 18 && Math.random() < .55 ? 2 : 1;
        S.next = warn + 1.5 - level * .85;
        lairAim(h.x, h.y - 24, warn);
        for (let i = 1; i < n; i++) lairAim(h.x + (i === 1 ? 1 : -1) * (h.x < 430 ? 1 : -1) * (230 + Math.random() * 90), h.y - 24, warn);
        qgReplay($("qgdragon"), "dragaim");
      }
      for (const b of S.breaths) {
        if (S.t >= b.at && !b.on) { b.on = true; b.el.classList.add("on"); qgReplay($("qgdragon"), "dragfire"); qgTune([[120, 1], [90, 1.5], [70, 2]], .12, "sawtooth", .06); }
        if (b.on && S.t < b.end && S.t - h.hit > 1.6 && inBreath(b, h.x, h.y - 24)) { h.hit = S.t; S.hearts--; qgPop(h.x, h.y - 120, "🔥 Hot hot hot!", "ouch"); qgReplay($("qghero"), "bonk"); }
        if (S.t >= b.end) { b.el.remove(); b.gone = true; }
      }
      S.breaths = S.breaths.filter(b => !b.gone);
      if (S.hearts <= 0) {
        const best = save.castle.lairBest, record = S.gold > best; if (record) { save.castle.lairBest = S.gold; store(); }
        S.breaths.forEach(b => b.el.remove()); S.breaths = [];
        qgTune(record ? [[523, 1], [659, 1], [784, 1], [1047, 3]] : [[392, 1], [330, 1], [262, 2]], .15, "triangle", .08);
        qgEnd("out", S.gold ? `You got away with ${S.gold} gold!` : "🔥 The dragon got you!", record ? "⭐ A new high score!" : S.gold ? `🏆 The high score is ${best}.` : "No treasure this time. Run for the gold!", "🐉 Try again");
      }
    },
    hit: () => {}, hud: S => `<span>${Array.from({ length: LAIR_HEARTS }, (_, i) => `<i class="${i < S.hearts ? "" : "off"}">❤️</i>`).join("")}</span><span>💰 ${S.gold}</span><span>🏆 ${Math.max(S.gold, save.castle.lairBest)}</span>` },
};
const questGamePanel = a => `<div class="brow"><button class="big go" data-qggo>⚔️ Start!</button><button class="big" data-qgcastle>🏰 To the Castle</button></div>` + (a === "Rampage" ? rampPanel() : a === "Goblins"
  ? `<p class="ptip">Goblins everywhere! Beat all ${GOB_ALL}, and their chief.</p><ul class="sbhow"><li>🖱️ Move the mouse and your hero follows. Click a goblin to bash it.</li><li>👆 On a tablet, tap the goblins.</li><li>⌨️ Arrow keys to run, Space to swing.</li><li>🎮 Stick to run, A to swing.</li></ul><p class="ptip">⏱️ Fastest win: <b>${save.castle.goblinBest ? save.castle.goblinBest + " seconds" : "none yet"}</b></p>`
  : `<p class="ptip">Run over treasure to pinch it. When the ground glows red, the dragon is about to breathe there: move!</p><ul class="sbhow"><li>🖱️ Move the mouse and your hero follows.</li><li>👆 On a tablet, hold your finger where you want to go.</li><li>⌨️ Arrow keys, or 🎮 the stick.</li></ul><p class="ptip">🏆 High score: <b>${save.castle.lairBest || "none yet"}</b>. You have ${LAIR_HEARTS} hearts.</p>`);
function questGameClick(e) { if (e.target.closest("[data-qggo]:not([disabled])")) qgStart(); else if (e.target.closest("[data-qgcastle]:not([disabled])")) toCastle(); }

// Mouse, finger and keys.
function qgPoint(e) { const r = $("stage").getBoundingClientRect(), k = QG_W / r.width; return { x: (e.clientX - r.left) * k, y: (e.clientY - r.top) * k }; }
$("stage").addEventListener("pointerdown", e => { if (!qgOn() || !qgLive()) return; qgIn.ptr = qgPoint(e); qg.G.hit(qgIn.ptr); try { $("stage").setPointerCapture(e.pointerId); } catch (err) {} e.preventDefault(); });
$("stage").addEventListener("pointermove", e => { if (qgOn() && qgLive()) qgIn.ptr = qgPoint(e); });
for (const t of ["pointerup", "pointercancel"]) $("stage").addEventListener(t, e => { if (e.pointerType === "touch") qgIn.ptr = null; });
$("questpad").addEventListener("click", e => { if (qgOn() && !qgLive()) questGameClick(e); });
addEventListener("keydown", e => {
  if (!qgOn() || document.querySelector("dialog[open]") || e.target.closest?.("input, textarea")) return;
  if (qgLive() && e.key === "Escape") return drawQuestGame();
  if (!qgLive() && e.key === "Enter" && !e.target.closest?.("button")) { const b = $("qgmsg")?.querySelector("[data-qggo]:not([disabled])"); if (b) { e.preventDefault(); qgStart(); } return; }
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (!qgLive() || !SB_KEYS.includes(k)) return;
  e.preventDefault();
  if (k === " ") { if (!e.repeat) qg.G.hit(null); } else qgIn.keys[k] = true;
});
addEventListener("keyup", e => { delete qgIn.keys[e.key.length === 1 ? e.key.toLowerCase() : e.key]; });
