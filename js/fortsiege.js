// The attack on the Doom Fortress (fortress.js), on its Attack! tab. They come in from the left in groups and batter the gate.
// The player aims the towers: a shot takes a moment to land, so aim in front of whoever's moving. Traps, pits and the rest work
// by themselves but take a while to be ready again (the little bars along the bottom). Every few attacks bring somebody new
// (FO_FOES). Stopping them fills the doom power, which hits everybody at once. When the gate breaks they steal the prize.
// save.fortress = { from: who attacks, tough: how hard, beaten: { [how hard]: most attacks beaten }, at: { [how hard]: the attack you're on } }. Nobody gets hurt: they run home.
save.fortress = { from: "knights", tough: "siege", ...save.fortress };
if (!FO_FROM[save.fortress.from]) save.fortress.from = "knights";
save.fortress.beaten = { raid: 0, siege: 0, doom: 0, ...save.fortress.beaten };
save.fortress.at = { ...Object.fromEntries(Object.entries(save.fortress.beaten).map(([k, n]) => [k, n + 1])), ...save.fortress.at };
// How hard: name, how much they hurt the gate, the time between groups, how fast they walk, the button's face.
const FO_TOUGH = { raid: ["Little raid", .6, 1.35, .85, "🙂"], siege: ["Proper siege", 1, 1, 1, "😠"], doom: ["Doomsday", 1.5, .78, 1.15, "💀"] };
// Everybody who comes: hits they take, speed, size, what they do to the gate each second (a balloon: once), the attack they
// first come in, and how often.
const FO_FOES = {
  walk: { hp: 1, v: 60, size: 1, bash: 4, n: 1, often: 5 }, run: { hp: 1, v: 120, size: .85, bash: 3.5, n: 1, often: 2, tip: "🏃 Runners jump over traps." },
  fly: { hp: 1, v: 66, size: .9, bash: 17, n: 2, often: 2, tip: "🎈 Balloons float over everything. Only your towers can stop them!" },
  shield: { hp: 5, v: 46, size: 1.05, bash: 6.5, n: 3, often: 2.4, tip: "🛡️ Shields take a lot of hits." },
  ram: { hp: 14, v: 36, size: 1, bash: 20, n: 4, often: .8, tip: "🪵 A battering ram! Stop it before it reaches the gate." },
  boss: { hp: 38, v: 27, size: 1.9, bash: 22, n: 5, often: 0, tip: "👑 Here comes the boss!" } };
// The weapons: how wide it lands, hits it does, how long it flies, and what's special about it. There's no loading: every tap fires.
const FO_GUN = {
  cannon: { r: 28, hit: 2, fly: 1.2, c: "#ff9a3c", says: "A big, slow bang that hits everybody close together. Aim well ahead." },
  plunger: { r: 16, hit: 2, fly: .45, c: "#e0603a", says: "Fast and hard, but only hits what you aim at." },
  fire: { r: 20, hit: 1, fly: 1, c: "#ff5a1a", says: "Leaves flames burning on the ground for anybody who walks in." },
  bolt: { r: 17, hit: 1, fly: .12, c: "#ffe83a", says: "Hits the moment you fire, so there's no need to aim ahead." },
  cabbage: { r: 19, hit: 1, fly: 1, c: "#8ad04a", says: "Bounces twice more, back down the line." },
  teddy: { r: 22, hit: 1, fly: .9, c: "#ff8ac0", says: "Everybody nearby stops for a cuddle." } };
// Fewer towers have bigger guns: how long their shots fly, and how wide they hit.
const FO_GUNS = { 2: [1.25, 1.2, "Two big guns: slow shots that hit a wide patch."], 4: [1, 1, "Four guns: a bit of both."], 6: [.7, .85, "Six small guns: fast shots, but you'll need to aim well."] };
const FO_READY = { trap: 8, pit: 9, moat: 8, drop: 9, guard: 8 };
// The doom power, by keep: its name and what it looks like. FO_EYES: where the beams come from.
const FO_DOOM = { black: ["Shadow storm", "bolt"], spires: ["Sky full of lightning", "bolt"], skull: ["Skull stare", "beam"], volcano: ["ERUPTION!", "lava"], helmet: ["Giant's glare", "beam"], steps: ["Curse of the eye", "beam"] };
const FO_EYES = { skull: [[-60, -188], [60, -188]], helmet: [[-46, -173], [46, -173]], steps: [[0, -253]] };
if (!FO_TOUGH[save.fortress.tough]) save.fortress.tough = "siege";
let foGame = null;
const foIn = { x: 250, y: FO_Y - 36, keys: {}, pad: null };   // the sights, held keys and the controller
const foLive = () => !!foGame && !foGame.over;
const foBeaten = () => save.fortress.beaten[save.fortress.tough], foAt = () => save.fortress.at[save.fortress.tough];
// Attack number n: [kind, seconds to wait before they come], always the same for the same n.
function foWave(n) {
  const all = Math.min(150, 22 + n * 9), g = Math.min(10, 3 + Math.floor(n / 2)), wait = Math.max(.6, 1.9 - n * .09), L = Object.entries(FO_FOES).filter(([, f]) => f.n <= n && f.often), sum = L.reduce((a, [, f]) => a + f.often, 0);
  const out = Array.from({ length: all }, (_, i) => { let r = srnd(i * 7.3 + n * 31) * sum, k = "walk"; for (const [id, f] of L) if ((r -= f.often) <= 0) { k = id; break; } return [k, i % g ? .42 : i ? wait : .6]; });
  const fresh = L.find(([, f]) => f.n === n && n > 1); if (fresh) out[g] = [fresh[0], wait];   // somebody new is never left to luck
  if (n % 5 === 0) out.push(["boss", 1.5]);
  return out;
}
function foStop() { if (foGame) { cancelAnimationFrame(foGame.raf); foGame = null; foIn.keys = {}; foIn.pad = null; $("fortpad").classList.remove("folive"); foButtons(); } }
// A redraw (game.js's draw): a new tab doesn't stop an attack, but a change to the fortress does.
const foKey = () => JSON.stringify([save.fort, save.editingFort, save.fortress.from, save.fortress.tough]);
const foRest = () => { if (!foLive() || area !== "Fortress" || foGame.key !== foKey()) foStop(); };
const foGoText = () => foLive() ? "⏹️ Stop the attack" : "⚔️ Let them attack!";
const foButtons = () => document.querySelectorAll("#options [data-fogo]").forEach(b => { b.textContent = foGoText(); b.classList.toggle("fofire", foLive()); });
const foMidOf = k => FO_AT[k].length ? (FO_AT[k][0] + FO_AT[k][1]) / 2 : FO_AT[k];
function foStart(n = foAt()) {
  foStop(); drawFortress(); document.activeElement?.blur?.();   // so the space bar can't press the last button again
  if (n !== foAt()) { save.fortress.at[save.fortress.tough] = n; store(); if ($("fosofar")) $("fosofar").innerHTML = foSoFar(); }
  const wave = foWave(n), towers = foTowers(save.fort);
  foGame = { key: foKey(), n, wave, all: wave.length, next: wave[0][1] + 1, T: FO_TOUGH[save.fortress.tough], t: 0, men: [], shots: [], flames: [], ready: {}, gun: 0, towers, gate: 100, doom: 0, stopped: 0, seen: {}, over: null, raf: 0, last: 0, hud: "" };
  $("fortpad").classList.add("folive");
  $("fobars").innerHTML = Object.keys(FO_READY).filter(k => save.fort[k] !== "none").map(k => `<i data-k="${k}" style="left:${foMidOf(k) - 22}px"><b></b></i>`).join("");
  foButtons(); foAimShow(); foDraw(); foPop(430, 130, `Attack number ${n}!`, "big"); tune([[196, 1], [196, 1], [294, 2]], .16, "sawtooth", .05);
  if (!location.search.includes("check")) foGame.raf = requestAnimationFrame(foLoop);
}
function foLoop(now) {
  const G = foGame; if (!G) return;
  foStep(Math.min(.05, G.last ? (now - G.last) / 1000 : 0)); G.last = now;
  if (foGame) G.raf = requestAnimationFrame(foLoop);
}
function foPop(x, y, text, cls = "") {
  const p = document.createElement("b"); p.className = "fopop " + cls; p.style.cssText = `left:${cls ? x : Math.max(90, Math.min(770, x))}px;top:${y}px`; p.textContent = text;
  $("fofx").append(p); setTimeout(() => p.remove(), cls === "tip" ? 3600 : cls ? 1700 : 1300);
}
const foAgain = (el, cls) => { if (el) { el.classList.remove(cls); void el.getBoundingClientRect(); el.classList.add(cls); } };
// What one of them looks like: whoever's attacking, with a balloon, a shield or a battering ram.
function foManArt(kind, i) {
  const art = FO_FROM[save.fortress.from][1], col = ["#e04848", "#4a8ae0", "#e0a82c", "#5ab04a"][i % 4], svg = (w, h, x, y, s) => `<svg style="position:absolute;left:${x}px;top:${y}px;overflow:visible" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${s}</svg>`;
  if (kind === "fly") return svg(80, 90, -40, -156, `<path d="M18,96 L34,58 M62,96 L46,58" ${foo(3)}/><path d="M40,64 Q4,44 6,24 Q10,-6 40,-6 Q70,-6 74,24 Q76,44 40,64Z" fill="${col}" ${foo(4)}/><path d="M22,16 Q26,4 38,4" stroke="#fff" stroke-width="5" fill="none" opacity=".6" stroke-linecap="round"/>`) + art(i);
  if (kind === "shield") return art(i) + svg(44, 60, 4, -62, `<path d="M4,4 Q22,12 40,4 V32 Q38,50 22,58 Q6,50 4,32Z" fill="${col}" ${foo(4)}/><path d="M22,9 V54 M5,28 H39" stroke="#f4ecd4" stroke-width="5"/>`);
  if (kind === "ram") return `<div style="position:absolute;left:-40px">${art(i)}</div><div style="position:absolute;left:18px">${art(i + 1)}</div>` + svg(150, 50, -78, -48, `<rect x="4" y="8" width="116" height="24" rx="9" fill="#8a5a30" ${foo(5)}/><path d="M18,16 H70 M40,25 H104" stroke="#5a3818" stroke-width="3" stroke-linecap="round"/><path d="M112,2 H126 Q150,20 126,38 H112Z" fill="#8a94a6" ${foo(5)}/>${[26, 94].map(x => `<circle cx="${x}" cy="38" r="11" fill="#6a4424" ${foo(4)}/><circle cx="${x}" cy="38" r="2.5" fill="${FO_INK}"/>`).join("")}`);
  return art(i);
}
function foAdd(kind, i) {
  const G = foGame, F = FO_FOES[kind], el = document.createElement("div"); el.className = "foman";
  el.innerHTML = `<div class="foin"><div class="fowalk ${kind === "fly" ? "fofloat" : ""}" style="scale:${F.size};animation-delay:-${(i * .13 % .4).toFixed(2)}s">${foManArt(kind, i + G.n * 3)}</div></div>${F.hp > 1 ? `<u style="top:${kind === "boss" ? -172 : -100}px"><b></b></u>` : ""}`;
  $("fothings").append(el);
  const m = { el, kind, F, i, hp: F.hp, x: -50 * F.size, y: kind === "fly" ? -(95 + srnd(i + G.n) * 70) : 0, v: F.v * G.T[3] * (1.14 + Math.min(.6, G.n * .025)) * (.92 + srnd(i + G.n * 9) * .16), stand: FO_AT.gate - 18 - srnd(i * 3 + 7) * 44 - (kind === "ram" ? 34 : kind === "boss" ? 20 : 0), past: {}, hop: null, stun: -1 }; m.up = m.y;
  G.men.push(m); if (kind === "boss" || F.tip && !G.seen[kind] && F.n === G.n) foPop(430, 190, F.tip, "tip"); G.seen[kind] = true; return m;
}
const foMidY = m => FO_Y - 36 * m.F.size + m.y, foHere = G => G.men.filter(m => m.out === undefined), foIsReady = k => (foGame.ready[k] || 0) <= foGame.t;
function foStep(dt) {
  const G = foGame; if (!G) return; G.t += dt;
  if (G.over) return foAfter(dt);
  const L = save.fort;
  if (G.wave.length && (G.next -= dt) <= 0) { foAdd(G.wave.shift()[0], G.all - G.wave.length); if (G.wave.length) G.next = G.wave[0][1] * (G.wave[0][1] > 1 ? G.T[2] : 1); }
  foAimMove(dt);
  for (const m of G.men) {
    if (m.out !== undefined) { if (G.t - m.out > 1.25) { m.gone = true; m.el.remove(); } continue; }
    if (m.stun > G.t) continue;
    if (m.kind === "fly") { m.x += m.v * dt; m.y = m.up + Math.sin(G.t * 2 + m.i) * 9; if (m.x > FO_X - 70) { m.out = G.t; m.el.classList.add("foenter"); foPop(m.x, 190, "Bombs away!"); foGateHit(m.F.bash); } continue; }
    if (m.x >= m.stand) { m.y = 0; m.el.classList.add("fobash"); foGateHit(m.F.bash * dt); continue; }
    m.x = Math.min(m.stand, m.x + m.v * dt);
    for (const [k, x, list] of [["trap", FO_AT.trap, FO_TRAP], ["pit", FO_AT.pit[0], FO_PIT], ["moat", FO_AT.moat[0], FO_MOAT]]) if (!m.past[k] && m.x >= x && L[k] !== "none") {
      m.past[k] = true;
      if (foIsReady(k) && !(k === "trap" && m.kind === "run")) { foCatch(m, k, list[L[k]]); if (m.out !== undefined) break; }
      m.hop = [m.x, (k === "trap" ? x + 46 : FO_AT[k][1]) + 10];   // over it they go
    }
    if (m.out !== undefined) continue;
    if (m.hop && m.x > m.hop[1]) m.hop = null;
    m.y = m.hop ? -Math.sin((m.x - m.hop[0]) / (m.hop[1] - m.hop[0]) * Math.PI) * 54 : 0;
  }
  if (G.over) return;
  // What's dropped off the wall, and the guard, go for the toughest one who's close enough.
  for (const [k, x, list] of [["drop", FO_AT.drop - 24, FO_DROP], ["guard", FO_AT.guard - 40, FO_GUARD]]) if (L[k] !== "none" && foIsReady(k)) { const m = foHere(G).filter(m => m.kind !== "fly" && m.x >= x).sort((a, b) => b.hp - a.hp)[0]; if (m) foCatch(m, k, list[L[k]]); }
  for (const s of [...G.shots]) {
    const k = Math.min(1, (G.t - s.t) / s.fly), x = s.x + (s.tx - s.x) * k, y = s.y + (s.ty - s.y) * k - Math.sin(k * Math.PI) * s.up;
    s.el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${(k * s.spin).toFixed(0)}deg)`;
    if (k >= 1) { s.gone = true; s.el.remove(); foSplat(s); }
  }
  for (const f of G.flames) { if (G.t - f.t > 2.6) { f.gone = true; f.el.remove(); } else for (const m of foHere(G)) if (m.kind !== "fly" && !f.burnt.has(m) && Math.abs(m.x - f.x) < f.r) { f.burnt.add(m); foHurt(m, 1, "foboing", ["Hot hot HOT!", "My bum's on fire!"], 1); } }
  G.men = G.men.filter(m => !m.gone); G.shots = G.shots.filter(s => !s.gone); G.flames = G.flames.filter(f => !f.gone);
  foDraw();
  if (!G.wave.length && !G.men.length) foEnd("won");
}
function foDraw() {
  const G = foGame;
  for (const m of G.men) m.el.style.transform = `translate(${m.x.toFixed(1)}px, ${(FO_Y - 3 + m.y).toFixed(1)}px)`;
  for (const b of $("fobars").children) { const k = b.dataset.k, p = Math.max(0, Math.min(1, 1 - ((G.ready[k] || 0) - G.t) / FO_READY[k])); b.firstChild.style.transform = `scaleX(${p.toFixed(2)})`; b.classList.toggle("on", p === 1); }
  const hud = `<span>🚪<em class="${G.gate < 35 ? "low" : ""}"><b style="width:${Math.ceil(G.gate)}%"></b></em></span><span>⚔️ ${G.all - G.stopped}</span>`;
  if (hud !== G.hud) $("fohud").innerHTML = G.hud = hud;
  const d = Math.floor(Math.min(1, G.doom + 1e-6) * 20) / 20; if (d !== G.doomWas || G.padUsed !== G.padShown) { G.padShown = G.padUsed; G.doomWas = d; const D = $("fodoom"); D.style.setProperty("--p", d * 100 + "%"); D.classList.toggle("on", d === 1); D.innerHTML = (d === 1 ? `💥 ${FO_DOOM[save.fort.keep][0]}` : "Doom power") + (G.padUsed ? "<kbd>Y</kbd>" : ""); }
}
// The gate takes a knock; it cracks at two thirds and one third.
function foGateHit(n) {
  const G = foGame; if (G.over) return; G.gate = Math.max(0, G.gate - n * G.T[1]); if (!G.gate) return foEnd("lost");
  const c = G.gate < 33 ? 2 : G.gate < 66 ? 1 : 0; if (c === (G.cracks || 0)) return; G.cracks = c;
  $("focrack").innerHTML = `<path d="M-26,-70 L-12,-52 L-20,-38 L-4,-22 L-10,0 M-12,-52 L4,-58" ${foo(5)} fill="none"/>${c > 1 ? `<path d="M28,-74 L14,-50 L24,-34 L8,-18 L16,0 M14,-50 L0,-40 M24,-34 L34,-28" ${foo(6)} fill="none"/>` : ""}`;
  foPop(430, 130, c > 1 ? "The gate's nearly gone!" : "The gate's cracking!", "tip"); tune([[110, 1], [80, 2]], .08, "sawtooth", .06);
}
// How many have to be stopped with shots to fill the doom power: few at first, so it's ready two or three times in any attack.
const foDoomNeeds = n => 8 + n * 1.5;
// Hits for one of them. At none left they're off home; otherwise they flash and keep coming. `doom`: how much of one it counts for towards the doom power.
function foHurt(m, n, cls, says, doom = 0) {
  const G = foGame; if (m.out !== undefined) return; m.hp -= n;
  if (m.hp > 0) { foAgain(m.el, "fohurt"); const b = m.el.querySelector("u b"); if (b) b.style.width = m.hp / m.F.hp * 100 + "%"; return; }
  m.out = G.t; G.stopped++; G.doom = Math.min(1, G.doom + (m.kind === "boss" ? 3 : 1) * doom / foDoomNeeds(G.n)); m.el.classList.remove("fobash"); m.el.classList.add(cls);
  if (m.kind === "boss" || G.stopped % 2) foPop(m.x, FO_Y - 104 + m.y - G.stopped % 3 * 24, says[(G.stopped + G.n) % says.length]); tune([[520, 1], [300, 1]], .07, "square", .04);
}
function foCatch(m, k, choice) {
  const G = foGame, L = save.fort, cls = choice.at(-2), says = choice.at(-1); G.ready[k] = G.t + FO_READY[k];
  if (k === "trap") { foAgain($("fotrap"), "fosnap");
    if (L.trap === "net") { const n = document.createElement("div"); n.className = "fonetover"; n.innerHTML = foSvg($("fotrap").parentNode.outerHTML.replace(' id="fotrap"', "")); $("fofx").append(n); setTimeout(() => n.remove(), 1250); } }   // the net again, in front of them
  if (k === "guard") foAgain($("foguard"), L.guard === "hammer" ? "foswing" : "folunge");
  if (k === "drop") { const d = document.createElement("div"); d.className = "fodrop"; d.style.left = m.x + "px"; d.innerHTML = `<svg viewBox="-30 -30 60 60" width="60" height="60">${FO_DROP[L.drop][1]}</svg>`; $("fofx").append(d); setTimeout(() => d.remove(), 900);
    for (const o of foHere(G)) if (o !== m && o.kind !== "fly" && Math.abs(o.x - m.x) < 34) foHurt(o, 2, cls, says, .6); }
  if (m.hp <= 2 && (k === "pit" || k === "moat")) m.x = foMidOf(k);
  foHurt(m, 2, cls, says, .6);
}
// --- Firing ---------------------------------------------------------------------------------------------------------
const foPoint = e => { const r = $("fortpad").getBoundingClientRect(); foIn.x = (e.clientX - r.left) / r.width * 860; foIn.y = (e.clientY - r.top) / r.height * 480; foAimShow(); };
function foAimShow() { foIn.x = Math.max(8, Math.min(FO_AT.gate + 6, foIn.x)); foIn.y = Math.max(60, Math.min(FO_Y - 8, foIn.y)); const a = $("foaim"); if (a) a.style.transform = `translate(${foIn.x.toFixed(1)}px, ${foIn.y.toFixed(1)}px)`; }
// How long a shot fired now at (x, y) takes to land there, and where to aim to hit somebody: where they'll be by then.
const foFlight = (from, x, y) => FO_GUN[save.fort.weapon].fly * FO_GUNS[save.fort.towers][0] * (.34 + Math.hypot(from[0] - x, from[1] - y) / 1100);
const foMuzzle = i => { const [tx, h] = foGame.towers[i]; return [FO_X + (tx - 34) * FO_K, FO_Y - (h + 25) * FO_K]; };
function foLead(m) {
  const y = m.kind === "fly" ? FO_Y - 36 * m.F.size + m.up : FO_Y - 30, from = foMuzzle(0); let x = m.x;
  for (let i = 0; i < 3; i++) { const t = foFlight(from, x, y); x = m.x + m.v * Math.max(0, t - Math.max(0, m.stun - foGame.t)); if (m.kind !== "fly") x = Math.min(m.stand, x); }
  return [x, y];
}
const foTargets = () => foHere(foGame).filter(m => m.x > 5).map(m => [m, ...foLead(m)]);
// LB and RB: the sights jump to the next attacker along.
function foJump(way) {
  if (save.fort.weapon === "none") return; const L = foTargets().sort((a, b) => a[1] - b[1]); if (!L.length) return;
  const n = L.find(t => t[0] === foGame.mark) ? L.findIndex(t => t[0] === foGame.mark) + way : way > 0 ? L.findIndex(t => t[1] > foIn.x) : L.findLastIndex(t => t[1] < foIn.x);
  const t = L[(n + L.length) % L.length]; foGame.mark = t[0]; foIn.x = t[1]; foIn.y = t[2]; foAimShow();
}
// Help with aiming, for a controller or the keys (a mouse or finger doesn't need it): the sights slow down near where somebody's
// going to be, and once you let go they close in on them and keep up, so a shot at the one you picked lands.
function foAssist(dt, moving) {
  const G = foGame; if (!G.help || save.fort.weapon === "none") return 1;
  const L = foTargets().map(t => [...t, Math.hypot(t[1] - foIn.x, t[2] - foIn.y)]).sort((a, b) => a[3] - b[3]), t = !moving && L.find(t => t[0] === G.mark && t[3] < 190) || L[0];
  G.mark = t && t[3] < (moving ? 60 : 190) ? t[0] : null; $("foaim").classList.toggle("lock", !!G.mark);
  if (moving) return G.mark ? .5 : 1;
  if (G.mark) { const k = Math.min(1, dt * 420 / (t[3] || 1)); foIn.x += (t[1] - foIn.x) * k; foIn.y += (t[2] - foIn.y) * k; foAimShow(); }
  return 1;
}
function foAimMove(dt) {
  const K = foIn.keys, p = foIn.pad, on = (...k) => k.some(x => K[x]) ? 1 : 0, vx = p ? p.vx : on("ArrowRight", "d") - on("ArrowLeft", "a"), vy = p ? p.vy : on("ArrowDown", "s") - on("ArrowUp", "w");
  if (!p && (vx || vy)) foGame.help = true;
  const k = foAssist(dt, !!(vx || vy)); if (vx || vy) { foIn.x += vx * 430 * k * dt; foIn.y += vy * 330 * k * dt; foAimShow(); }
}
function foShot(size, s) {
  const el = document.createElement("div"); el.className = "foshot"; el.innerHTML = `<svg viewBox="-24 -24 48 48" width="${size}" height="${size}" style="left:${-size / 2}px;top:${-size / 2}px">${FO_WEAPON[save.fort.weapon][2]}</svg>`;
  el.style.transform = `translate(${s.x}px, ${s.y}px)`; $("fofx").append(el); foGame.shots.push({ ...s, el, t: foGame.t, gone: false });
}
// Fire the next tower along at the sights.
function foFire() {
  const G = foGame, L = save.fort; if (!foLive()) return false;
  if (L.weapon === "none") { remark("🏹 Your towers have nothing to fire! Choose something on the Towers tab.", 2600); return false; }
  const i = G.gun++ % G.towers.length;
  const W = FO_GUN[L.weapon], [, wide] = FO_GUNS[L.towers], [x, y] = foMuzzle(i), ground = foIn.y > FO_Y - 82, ty = ground ? FO_Y - 30 : foIn.y, fly = foFlight([x, y], foIn.x, ty);
  foShot(40 * wide, { x, y, tx: foIn.x, ty, ground, W, fly, up: W.fly > .6 ? 60 : 8, r: W.r * wide, left: L.weapon === "cabbage" ? 2 : 0, spin: ["cannon", "cabbage", "teddy"].includes(L.weapon) ? -420 : 0 });
  if (L.weapon === "bolt") foLine("bolt", [x, y], [foIn.x, ty]);
  foAgain($("foaim"), "fokick"); tune([[200, 1], [120, 1]], .05, "sawtooth", .04); return true;
}
function foSplat(s) {
  const G = foGame, kind = save.fort.weapon, el = document.createElement("div"); el.className = "foboom"; el.style.cssText = `left:${s.tx}px;top:${s.ty}px;width:${s.r * 2}px;height:${s.r * 2}px;--c:${s.W.c}`; $("fofx").append(el); setTimeout(() => el.remove(), 450);
  let hits = 0;
  for (const m of foHere(G)) {
    const d = Math.hypot(m.x - s.tx, (foMidY(m) - s.ty) * .8), b = 12 * m.F.size + (m.kind === "ram" ? 26 : 0);
    if (d < s.r + b) { hits++; foHurt(m, s.W.hit, "fofling", FO_HITS[kind], 1); }
    if (kind === "teddy" && m.out === undefined && m.kind !== "boss" && d < s.r * 2 + b && !(m.hug > G.t)) { m.stun = G.t + 2.4; m.hug = G.t + 7; foAgain(m.el, "focuddle"); }
  }
  if (hits > 2) foPop(s.tx, s.ty - 90, `${hits} at once!`);
  if (kind === "fire" && s.ground) { const f = document.createElement("div"); f.className = "foflame"; f.style.left = s.tx + "px"; f.innerHTML = [-22, 0, 22].map((x, i) => `<svg viewBox="-14 -34 28 36" width="28" height="36" style="left:${x - 14}px;animation-delay:-${i * .13}s"><path d="M0,0 Q-14,-4 -10,-16 Q-6,-14 -6,-20 Q-4,-30 4,-34 Q2,-24 8,-18 Q14,-6 0,0Z" fill="#ff6a1a" ${foo(3)}/><path d="M0,-2 Q-6,-6 -2,-14 Q4,-10 4,-6Z" fill="#ffe34a"/></svg>`).join(""); $("fothings").append(f); if (G.flames.length > 1) { const old = G.flames.shift(); old.el.remove(); } G.flames.push({ el: f, x: s.tx, r: 20, t: G.t, burnt: new Set() }); }
  if (s.left && s.ground) foShot(34, { ...s, x: s.tx, y: s.ty, tx: s.tx - 72, fly: .34, up: 46, left: s.left - 1 });
  tune([[140, 1], [90, 1]], .06, "square", .04);
}
// A crooked bolt or a straight beam between two points.
function foLine(kind, [x0, y0], [x1, y1]) {
  const g = kind === "beam" ? FO_GLOW[save.fort.glow][0] : "#ffe83a", el = document.createElement("div"), N = 7, j = w => Math.random() * w - w / 2;
  const d = "M" + (kind === "beam" ? [[x0, y0], [x1, y1]] : Array.from({ length: N + 1 }, (_, i) => [x0 + (x1 - x0) * i / N + (i % N ? j(26) : 0), y0 + (y1 - y0) * i / N + (i % N ? j(20) : 0)])).map(p => p.map(v => v.toFixed(0)).join(",")).join(" L");
  el.className = "foline"; el.innerHTML = foSvg(`<path d="${d}" stroke="${g}" stroke-width="13" opacity=".5" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`); $("fofx").append(el); setTimeout(() => el.remove(), 500);
}
// The doom power: what the keep does to everybody at once.
function foDoom() {
  const G = foGame; if (!foLive() || G.doom < .999) return false;
  const [name, kind] = FO_DOOM[save.fort.keep]; G.doom = 0; foPop(430, 130, name, "big"); foAgain($("fortpad"), "foshake"); tune([[98, 2], [73, 2], [55, 4]], .12, "sawtooth", .08);
  for (const m of foHere(G)) {
    const to = [m.x, foMidY(m)];
    if (kind === "beam") for (const [x, y] of FO_EYES[save.fort.keep]) foLine("beam", [FO_X + x * FO_K, FO_Y + y * FO_K], to);
    else if (kind === "bolt") foLine("bolt", [m.x + 30, 0], to);
    else { const b = document.createElement("div"); b.className = "folava"; b.style.cssText = `left:${to[0]}px;top:${to[1]}px;--x:${FO_X - to[0]}px;--y:${FO_Y - 250 - to[1]}px`; $("fofx").append(b); setTimeout(() => b.remove(), 700); }
    foHurt(m, 4, "fofling", ["AAARGH!", "Run awaaay!", "I want my mum!"]);
  }
  return true;
}
// --- How it ends ----------------------------------------------------------------------------------------------------
function foEnd(how) {
  const G = foGame, won = how === "won"; G.over = how; G.padLock = true; foIn.keys = {}; $("fortpad").classList.remove("folive"); foDraw();
  if (won) { save.fortress.beaten[save.fortress.tough] = Math.max(G.n, foBeaten()); save.fortress.at[save.fortress.tough] = G.n + 1; store(); foCard(); if ($("fosofar")) $("fosofar").innerHTML = foSoFar(); }
  else {
    $("foprize").style.opacity = 0; $("focrack").innerHTML = `<path d="M-34,0 V-58 Q-34,-90 0,-90 Q34,-90 34,-58 V0Z" fill="#0c0814"/><path d="M-34,0 V-40 L-20,-30 L-24,0Z M34,0 V-56 L20,-40 L26,0Z" fill="#7a5230" ${foo(4)}/>`; foPop(430, 150, "The gate's broken!", "big");
    const el = document.createElement("div"); el.className = "foman"; el.innerHTML = `<div class="foin"><div class="fowalk" style="scale:-1 1">${FO_FROM[save.fortress.from][1](G.n)}</div></div><svg viewBox="-30 -50 60 54" width="60" height="54" style="position:absolute;left:-30px;top:-128px">${FO_PRIZE[save.fort.prize][2](FO_GLOW[save.fort.glow][0])}</svg>`; $("fothings").append(el); G.thief = { el, x: FO_X };
  }
  foButtons(); tune(won ? [[392, 1], [523, 1], [659, 1], [784, 3]] : [[330, 1], [294, 1], [262, 1], [196, 3]], .14, won ? "square" : "triangle", .06);
}
// After the gate breaks somebody runs off with the prize, and the others run off ahead.
function foAfter(dt) {
  const G = foGame, T = G.thief; if (!T || G.card) return;
  T.x -= 330 * dt; T.el.style.transform = `translate(${T.x.toFixed(1)}px, ${(FO_Y - 3 - Math.abs(Math.sin(T.x / 45)) * 14).toFixed(1)}px)`;
  for (const m of foHere(G)) { m.x -= 340 * dt; m.el.classList.remove("fobash"); m.el.style.transform = `translate(${m.x.toFixed(1)}px, ${(FO_Y - 3 + m.y).toFixed(1)}px)`; }
  if (T.x < -60) foCard();
}
// What to try next time: a defence that's missing, or how to play it better.
function foTip() {
  const L = save.fort, no = Object.keys(FO_READY).find(k => L[k] === "none");
  return L.weapon === "none" ? "Your towers had nothing to fire. Choose a weapon on the Towers tab." : no ? { trap: "You haven't got a trap yet.", pit: "You haven't dug a pit yet.", moat: "You haven't got a moat yet.", drop: "You aren't dropping anything off the wall yet.", guard: "Nobody's guarding the gate yet." }[no] + " Add one and try again!"
    : ["Aim a little in front of them: a shot takes a moment to land.", "Get the battering rams before they reach the gate.", "Wait for a group to bunch up, then fire in the middle.", "Try a different weapon. They all work differently.", "Save your doom power for when the gate's crowded."][(foGame.n + foGame.stopped) % 5];
}
// Which attack next? The one you're on, or number 1 again; before an attack (`ask`) also the furthest you've got to, never on
// the card after one, where it's too easy to jump there by mistake. (`go`: what to call the first.)
function foChoices(go, ask) {
  const at = foAt(), top = foBeaten() + 1, b = (n, text, cls = "") => `<button class="big${cls}" data-foat="${n}">${text}</button>`;
  return `<div class="foask">${b(at, go, " go")}${ask && top > at ? b(top, `⏩ Furthest: number ${top}`) : ""}${at > 1 ? b(1, "↺ Start again from 1") : ""}</div>`;
}
// ⚔️ Let them attack!: straight in the first time, otherwise it asks.
function foAsk() {
  if (foAt() === 1 && !foBeaten()) return foStart(1);
  foStop(); drawFortress(); $("focard").innerHTML = `<div class="focard"><b>⚔️ Which attack?</b><span>You're on attack number ${foAt()}.</span>${foChoices(`⚔️ Attack number ${foAt()}`, true)}</div>`; if (padSet.on && padShown) padShow($("focard").querySelector("button"));
}
// The buttons on a card at the end of a game do nothing until it's been up for a moment and the tapping has paused, so
// the last shots of a game can't press one. (wallsmash.js too.)
let quietAt = 0;
for (const k of ["pointerdown", "keydown"]) addEventListener(k, () => quietAt = performance.now(), true);
function whenQuiet(card, G, wait = 500, most = 1300) {   // never locked longer than `most`, however much somebody taps
  const B = [...card.querySelectorAll("button")], up = performance.now(); B.forEach(b => b.disabled = true);
  const look = () => { if (!B[0].isConnected) return; const now = performance.now(); if (now - up > most || now - up > wait && now - Math.max(quietAt, G.padAt || 0) > 300) { B.forEach(b => b.disabled = false); } else setTimeout(look, 60); }; look();
}
function foCard() {
  const G = foGame, won = G.over === "won", stars = G.gate >= 85 ? 3 : G.gate >= 45 ? 2 : 1, mid = FO_PRIZE[save.fort.prize][1]; G.card = true;
  $("focard").innerHTML = `<div class="focard"><b>${won ? "🏆 The fortress stands!" : "They've got " + mid + "!"}</b>${won ? `<strong>${"⭐".repeat(stars)}<s>${"⭐".repeat(3 - stars)}</s></strong>` : ""}<span>${won ? `${mid[0].toUpperCase() + mid.slice(1)} ${save.fort.prize === "biscuits" ? "are" : "is"} safe, and the gate is ${Math.ceil(G.gate)}% whole. Attack number ${G.n + 1} is bigger.` : `You stopped ${G.stopped} of ${G.all}. ${foTip()}`}</span>${foChoices(won ? `⚔️ Attack number ${G.n + 1}` : `⚔️ Try number ${G.n} again`)}</div>`;
  whenQuiet($("focard"), G);
}
// --- Mouse, finger and keys (a controller is in pad.js) ---------------------------------------------------------------
$("fortpad").addEventListener("pointermove", e => { if (foLive()) { foGame.help = false; $("foaim").classList.remove("lock"); foPoint(e); } });
$("fortpad").addEventListener("pointerdown", e => { if (!foLive() || e.button > 0 || e.target.closest("button")) return; e.preventDefault(); foGame.help = false; foPoint(e); foFire(); });
addEventListener("keydown", e => {
  if (!foLive() || e.target.closest?.("input, dialog")) return; const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (k === "Enter") { e.preventDefault(); if (!e.repeat) foDoom(); } else if (SB_KEYS.includes(k)) { e.preventDefault(); if (k !== " ") foIn.keys[k] = true; else if (!e.repeat) foFire(); }
});
addEventListener("keyup", e => { delete foIn.keys[e.key.length === 1 ? e.key.toLowerCase() : e.key]; });
// --- The Attack! tab ------------------------------------------------------------------------------------------------
const foSoFar = (n = foAt()) => `🏆 Most attacks beaten: <b>${foBeaten()}</b>. You're on attack number <b>${n}</b>, with ${foWave(n).length} of them.`;
function foWarPanel() {
  const btn = (k, v, on, pic, name) => `<button class="opt sopt${on ? " on" : ""}" data-${k}="${v}"><span class="pthumb sthumb gbthumb">${pic}</span><span class="scenename">${name}</span></button>`;
  return foGo() + `<p class="ptip">They want ${FO_PRIZE[save.fort.prize][1]}! Tap where you want your towers to fire, a little in front of them. Don't let them break the gate.</p>` + foRow("prize") +
    `<h3>Who's attacking?</h3><div class="opts sopts">` + Object.entries(FO_FROM).map(([v, [name, art]]) => btn("fofrom", v, save.fortress.from === v, `<span class="fowho">${art(v === "animals" ? 1 : 0)}</span>`, name)).join("") +
    `</div><h3>How tough?</h3><div class="opts sopts">` + Object.entries(FO_TOUGH).map(([v, T]) => btn("fotough", v, save.fortress.tough === v, `<span class="fotough">${T[4]}</span>`, T[0] + (save.fortress.beaten[v] ? ` 🏆${save.fortress.beaten[v]}` : ""))).join("") +
    `</div><h3>So far</h3><p class="ptip" id="fosofar">${foSoFar()}</p>
    <h3>How to play</h3><ul class="sbhow"><li>🖱️ Click, or 👆 tap, where the shot should land. ⌨️ Arrow keys and space, or 🎮 the stick and A. They help you aim: let go near somebody and the sights stay on them.</li><li>🎮 LB and RB jump to the next attacker.</li><li>Your towers never run out, so keep firing!</li><li>Traps and pits work by themselves, then need a while. Their bars fill up when they're ready.</li><li>💥 When your doom power is full, press it (or Enter, or 🎮 Y, X, B or a trigger) to hit everybody at once.</li><li>Balloons, shields, battering rams and bosses turn up as you go on.</li></ul>`;
}
