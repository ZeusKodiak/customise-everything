// Smashing the Wall of Horror (horrorwall.js) down, on its Smash! tab. Choose what to throw from the tray at the bottom, then tap
// the wall. You can throw your people, pets, trolls and Pit monsters, or hammers, cannonballs, a ram, a wrecking ball and bombs
// (WH_AMMO): each breaks it in its own way and takes a while to be ready again. Blocks with nothing holding them up fall, so it
// pays to knock out the bottom. The wall fights back: its hands catch light things, its open mouth eats them (but a bomb down
// there goes off), and it grows back. Its eyes are its weak spots. Knock enough down and the rest goes too, and everybody runs
// through to what's on the other side. Run out of throws first and the wall wins. Nobody gets hurt: they bounce.
// save.smash = { tough, best: { [tough]: fewest throws } }.
save.smash = { tough: "solid", ...save.smash }; save.smash.best = { ...save.smash.best };
// How tough: name, hits a block takes, throws you get, seconds between blocks growing back (0: never), how many hands, and how
// fast they follow your sights.
const WH_TOUGH = { crumbly: ["Crumbly", 2, 30, 0, 1, 34, "🧱"], solid: ["Solid", 3, 30, 3, 2, 60, "😈"], cursed: ["Cursed", 4, 35, 1.8, 2, 95, "💀"] };
if (!WH_TOUGH[save.smash.tough]) save.smash.tough = "solid";
// What there is to throw: name, picture on the tray, how wide it hits, how hard, seconds to be ready again, seconds in the air,
// heavy (knocks hands away instead of being caught), and what's special.
const WH_AMMO = {
  person: ["People", "🧑", 30, 2, 1.1, .6, false, "Head first! Ready again quickly."], pet: ["Pets", "🐶", 20, 2, 1.8, .5, false, "They dig straight down through three more blocks."],
  troll: ["Trolls", "👹", 42, 2, 6, .75, true, "Big and heavy."], monster: ["Pit monsters", "👾", 62, 3, 16, .9, true, "The biggest of all, but it needs a long rest."],
  hammer: ["Giant hammer", "🔨", 22, 5, 4, .5, true, "Smashes one spot to bits."], cannon: ["Cannonball", "💣", 28, 3, 5, .28, true, "So fast that nothing can get in the way."],
  ram: ["Battering ram", "🪵", 32, 3, 9, .7, true, "Only hits the bottom, so everything above falls down."], ball: ["Wrecking ball", "⛓️", 24, 2, 12, .8, true, "Swings right along a row."],
  bomb: ["Bombs", "🧨", 56, 3, 14, .7, true, "A huge bang. Try throwing one into its mouth!"] };
const WH_ART = {
  hammer: () => `<svg viewBox="-60 -60 120 120"><g transform="rotate(35)"><path d="M0,-20 V56" ${foo(17)}/><path d="M0,-20 V56" stroke="#a8703a" stroke-width="10" stroke-linecap="round"/><rect x="-40" y="-46" width="80" height="38" rx="7" fill="#8a94a6" ${foo(5)}/><path d="M-24,-46 V-8 M24,-46 V-8" ${foo(4)}/></g></svg>`,
  cannon: () => `<svg viewBox="-60 -60 120 120"><circle r="34" fill="#3a3a4a" ${foo(6)}/><path d="M-18,-14 Q-10,-24 2,-24" stroke="#8a8aa0" stroke-width="7" fill="none" stroke-linecap="round"/></svg>`,
  ram: () => `<svg viewBox="-60 -60 120 120"><path d="M-22,56 L-16,-10 H16 L22,56Z" fill="#8a5a30" ${foo(6)}/><path d="M-19,26 H19 M-17,4 H17" ${foo(5)}/><path d="M-26,-8 Q-28,-44 0,-46 Q28,-44 26,-8Z" fill="#8a94a6" ${foo(6)}/><path d="M-24,-30 Q-50,-34 -46,-8 M24,-30 Q50,-34 46,-8" ${foo(10)} fill="none"/><path d="M-24,-30 Q-50,-34 -46,-8 M24,-30 Q50,-34 46,-8" stroke="#e0d2b0" stroke-width="5" fill="none"/><circle cx="-9" cy="-24" r="4" fill="${FO_INK}"/><circle cx="9" cy="-24" r="4" fill="${FO_INK}"/></svg>`,
  ball: () => `<svg viewBox="-60 -60 120 120" style="overflow:visible"><path d="M0,-38 V-620" ${foo(15)}/><path d="M0,-38 V-620" stroke="#a8b0c0" stroke-width="8" stroke-dasharray="15 8"/><circle r="42" fill="#5a6478" ${foo(6)}/><path d="M-22,-18 Q-12,-30 4,-30" stroke="#a8b4c8" stroke-width="8" fill="none" stroke-linecap="round"/></svg>`,
  bomb: () => `<svg viewBox="-60 -60 120 120"><path d="M12,-28 Q20,-52 38,-42" ${foo(8)} fill="none"/><path d="M12,-28 Q20,-52 38,-42" stroke="#e0c890" stroke-width="4" fill="none"/><circle cy="8" r="34" fill="#2a2438" ${foo(6)}/><path d="M38,-42 l4,-12 l5,10 l12,-1 l-9,8 l5,11 l-12,-5 l-9,6Z" fill="#ffd23f" class="foglow"/>${whSkull(0, 10, .95)}</svg>` };
const WH_DONE = .25;   // how much can still be standing when the rest gives up
const WH_SAYS = { person: ["Wheeeee!", "Head first!", "Mind your heads!", "WAAAAH!", "I can fly!"], pet: ["Woof! Or miaow!", "Dig dig dig!", "Treat, please!"], troll: ["TROLL COMING!", "Me smash!", "Me like wall. Wall crunchy."], monster: ["ROOOAAAR!", "GRAAAH!"] };
let wh = null;
const whIn = { x: 430, y: 240, keys: {}, pad: null };
const whLive = () => !!wh && !wh.over, whKey = () => JSON.stringify([save.wall, save.editingWall, save.smash.tough]);
const whGoText = () => whLive() ? "⏹️ Stop smashing" : "💥 Smash it down!";
const whPop = (x, y, text, cls = "") => { const p = document.createElement("b"); p.className = "fopop " + cls; if (cls) $("whfx").querySelectorAll(".fopop." + cls).forEach(o => o.remove()); p.style.cssText = `left:${cls ? x : Math.max(110, Math.min(750, x))}px;top:${y}px`; p.textContent = text; $("whfx").append(p); setTimeout(() => p.remove(), cls === "tip" ? 3600 : cls ? 1700 : 1300); };
function whStop() { if (!wh) return; cancelAnimationFrame(wh.raf); wh = null; whIn.keys = {}; whIn.pad = null; $("wallpad").classList.remove("whlive", "whwon"); }
const whRest = () => { if (!whLive() || area !== "Horror" || wh.key !== whKey()) whStop(); };   // game.js's draw: changing tab doesn't stop it, changing the wall does
const whButtons = () => document.querySelectorAll("#options [data-whgo]").forEach(b => { b.textContent = whGoText(); b.classList.toggle("fofire", whLive()); });

function whStart() {
  whStop(); drawHorror();
  const T = WH_TOUGH[save.smash.tough], L = save.wall;
  wh = { key: whKey(), T, t: 0, B: WH_ALL().map(() => T[1]), left: T[2], thrown: 0, kind: "person", load: {}, turn: {}, shots: [], later: [], over: null, last: 0, raf: 0, hud: "",
    eyes: whEyes(L).map(([x, y, r]) => ({ x, y, r, shut: false })), mouth: L.mouth === "none" ? null : { open: false, next: 2.5, gone: false }, grow: 8, say: 5,
    arms: L.arms === "none" ? [] : WH_ARM_AT.slice(0, T[4]).map(([bx, by, x, y]) => ({ bx, by, x, y, home: [x, y], off: -1 })) };
  $("wallpad").classList.add("whlive"); $("whbugs").remove(); whButtons();
  $("whtray").innerHTML = Object.entries(WH_AMMO).map(([k, A], i) => `<button data-wham="${k}" title="${A[0]}"><b></b><span>${k in WH_ART ? WH_ART[k]() : A[1]}</span><kbd>${i + 1}</kbd></button>`).join("");
  whPick("person", true); whAimShow(); whRedraw(); whDraw(); whPop(430, 150, "Smash it down!", "big"); tune([[131, 1], [131, 1], [196, 2]], .16, "sawtooth", .05);
  if (!location.search.includes("check")) wh.raf = requestAnimationFrame(whLoop);
}
function whLoop(now) { const G = wh; if (!G) return; whStep(Math.min(.05, G.last ? (now - G.last) / 1000 : 0)); G.last = now; if (wh === G) G.raf = requestAnimationFrame(whLoop); }
const whReady = k => (wh.load[k] || 0) <= wh.t;
function whPick(k, quiet) {
  if (!whLive()) return; wh.kind = k; for (const b of $("whtray").children) b.classList.toggle("on", b.dataset.wham === k);
  if (!quiet) { const A = WH_AMMO[k]; $("whtray").dataset.says = `${A[0]}: ${A[7]}`; } else $("whtray").dataset.says = "Choose what to throw, then tap the wall.";
}
const whNext = way => { const K = Object.keys(WH_AMMO); whPick(K[(K.indexOf(wh.kind) + way + K.length) % K.length]); };

// --- The blocks -----------------------------------------------------------------------------------------------------
const whCell = (x, y) => { const c = Math.floor((x - WH_X) / WH_W), r = Math.floor((y - WH_Y) / WH_H); return c >= 0 && c < WH_C && r >= 0 && r < WH_R ? r * WH_C + c : -1; };
const whMid = i => [WH_X + (i % WH_C + .5) * WH_W, WH_Y + ((i / WH_C | 0) + .5) * WH_H], whStands = () => wh.B.filter(h => h > 0).length;
// Blocks joined to the ground through other blocks. The rest falls.
function whHeld(B) {
  const ok = new Set(), q = []; for (let c = 0; c < WH_C; c++) { const i = (WH_R - 1) * WH_C + c; if (B[i] > 0) { ok.add(i); q.push(i); } }
  while (q.length) { const i = q.pop(), c = i % WH_C, r = i / WH_C | 0; for (const [a, b] of [[c - 1, r], [c + 1, r], [c, r - 1], [c, r + 1]]) { const j = b * WH_C + a; if (whUp(B, a, b) && !ok.has(j)) { ok.add(j); q.push(j); } } }
  return ok;
}
// What's left, redrawn: the clip path, the broken edges, and cracks on anything that's been hit.
function whRedraw() {
  if (whStands() < WH_C * WH_R * .6) { $("whbey").setAttribute("y", 0); $("whbey").setAttribute("height", 430); }   // enough of a hole to see the whole of what's behind
  const B = wh.B; $("whclip").setAttribute("d", whShape(B)); $("whedge").setAttribute("d", whEdges(B));
  $("whcracks").innerHTML = `<path d="${B.map((h, i) => { if (h <= 0 || h >= wh.T[1]) return ""; const [x, y] = whMid(i), k = srnd(i) > .5 ? 1 : -1; return `M${x - 15 * k},${y - 15} l${12 * k},12 l${-6 * k},9 l${16 * k},10` + (h < wh.T[1] - 1 ? ` M${x + 14 * k},${y - 14} l${-9 * k},11 l${8 * k},8` : ""); }).join("")}" ${foo(4)} fill="none"/>`;
  for (const g of $("whwall").querySelectorAll(".wheye")) g.classList.toggle("hurt", wh.eyes[+g.dataset.i].shut);
}
// Breaks these blocks: bits tumble out. Then whatever they were holding up comes down.
function whBreak(list) {
  const G = wh, c = WH_MAT[save.wall.mat][1]; let n = 0;
  const bit = (i, fell) => { if (n++ > 26) return; const [x, y] = whMid(i), e = document.createElement("i"); e.className = "whbit"; const s = .7 + Math.random() * .6; e.style.cssText = `left:${x}px;top:${y}px;background:${shade(c, .75 + Math.random() * .5)};--x:${((Math.random() - .5) * (fell ? 50 : 190)).toFixed(0)}px;--y:${(WH_G + 20 + Math.random() * 30 - y).toFixed(0)}px;--r:${(Math.random() * 720 - 360).toFixed(0)}deg;--s:${s.toFixed(2)};--up:${fell ? 0 : -(20 + Math.random() * 60 | 0)}px`; $("whfx").append(e); setTimeout(() => e.remove(), 1500); };
  for (const i of list) { G.B[i] = 0; bit(i, false); }
  const held = whHeld(G.B), loose = G.B.map((h, i) => h > 0 && !held.has(i) ? i : -1).filter(i => i >= 0); for (const i of loose) { G.B[i] = 0; bit(i, true); }
  for (const e of G.eyes) if (!e.shut && !(G.B[whCell(e.x, e.y)] > 0)) e.shut = true;
  const [mx, my] = WH_MOUTH_AT; if (G.mouth && !(G.B[whCell(mx, my)] > 0)) G.mouth.gone = true;
  if (loose.length > 5) { whPop(430, 110, lbAny(["TIMBERRRR!", "Down it comes!", "CRUMBLE!", "Look out below!"]), "big"); foAgain($("wallpad"), "foshake"); }
  whRedraw(); return list.length + loose.length;
}
// Something lands: every block near enough takes hits, the middle ones most.
function whHit(x, y, r, pow) {
  const gone = []; wh.B.forEach((h, i) => { if (h <= 0) return; const [a, b] = whMid(i), d = Math.hypot(a - x, b - y); if (d > r + 17) return; if ((wh.B[i] -= d > r * .75 + 6 ? Math.max(1, pow - 1) : pow) <= 0) { wh.B[i] = 1; gone.push(i); } });
  return whBreak(gone);
}

// --- Throwing -------------------------------------------------------------------------------------------------------
const whPoint = e => { const r = $("wallpad").getBoundingClientRect(); whIn.x = (e.clientX - r.left) / r.width * 860; whIn.y = (e.clientY - r.top) / r.height * 480; whAimShow(); };
function whAimShow() {
  whIn.x = Math.max(WH_X - 10, Math.min(WH_X + WH_C * WH_W + 10, whIn.x)); whIn.y = Math.max(40, Math.min(WH_G - 10, whIn.y)); const a = $("whaim"); if (!a) return;
  a.style.transform = `translate(${whIn.x.toFixed(1)}px, ${whIn.y.toFixed(1)}px)`;
  for (const g of $("whwall").querySelectorAll(".wheye")) { const [x, y, r] = whEyes(save.wall)[+g.dataset.i], d = Math.hypot(whIn.x - x, whIn.y - y) || 1, k = Math.min(1, d / 90) * r * .36; g.querySelector(".whpup").style.transform = `translate(${((whIn.x - x) / d * k).toFixed(1)}px, ${((whIn.y - y) / d * k).toFixed(1)}px)`; }
}
// The picture of what's flying, with its middle at (0, 0): your own people, pets, trolls and monsters take turns.
function whFlyArt(k) {
  if (WH_ART[k]) return `<div class="whthing">${WH_ART[k]()}</div>`;
  const turn = L => { const i = wh.turn[k] = (wh.turn[k] ?? -1) + 1; return L.length ? L[i % L.length].pick : null; };
  if (k === "person") return foBox(personArt(turn(save.people) || lookOf(DEFAULT, PERSON)), 600, 720, .2, 360);
  if (k === "pet") { const p = turn(save.pets), L = Object.keys(ANIMAL); return foBox(animalArt(p ? p.pet : L[wh.turn[k] * 7 % L.length], p ? p.pcolour : "natural"), 200, 200, .52, 100); }
  if (k === "troll") return foBox(monsterArt(turn(save.monsters) || lookOf(DEFAULT, MONSTER)), 400, 720, .24, 420);
  return `<div class="whthing big">${gribArt({ ...GRIB_START, ...(turn(save.gribblies) || save.gribbly) })}</div>`;
}
function whThrow() {
  const G = wh, k = G?.kind; if (!whLive() || G.left <= 0) return false;
  if (!whReady(k)) { foAgain($("whtray").querySelector(".on"), "foempty"); return false; }
  const A = WH_AMMO[k]; G.load[k] = G.t + A[4]; G.left--; G.thrown++;
  const el = document.createElement("div"); el.className = "whshot"; el.innerHTML = whFlyArt(k); $("whfx").append(el);
  const ty = k === "ram" ? WH_G - 26 : whIn.y, from = k === "ball" ? [whIn.x < 430 ? -80 : 940, 60] : [430 + (whIn.x - 430) * .3, 520];
  G.shots.push({ el, k, A, t: G.t, x: from[0], y: from[1], tx: whIn.x, ty, up: k === "ram" || k === "ball" ? 0 : k === "cannon" ? 20 : 110, spin: k === "ram" || k === "ball" || k === "monster" ? 0 : k === "hammer" ? 720 : 360 });
  if (WH_SAYS[k]) whPop(from[0], 400, lbAny(WH_SAYS[k])); foAgain($("whaim"), "fokick"); tune([[180, 1], [300, 1], [420, 1]], .05, "triangle", .06); return true;
}
// How a throw ends: caught by a hand, eaten, or SMASH.
function whLand(s) {
  const G = wh, { k, A } = s, [mx, my, mw, mh] = WH_MOUTH_AT; let { tx: x, ty: y } = s, r = A[2], pow = A[3];
  const arm = k !== "cannon" && k !== "ram" && G.arms.find(a => a.off < G.t && Math.hypot(a.x - x, a.y - y) < 50);
  if (arm && !A[6]) { whBounce(s, true); G.caught = (G.caught || 0) + 1; if (G.caught === 3) whPop(430, 130, "Throw something heavy at that hand!", "tip"); whPop(arm.x, arm.y - 70, lbAny(["Got you!", "Caught you!", "No you don't!", "Yoink!"])); return tune([[300, 1], [220, 1], [160, 2]], .08, "triangle", .06); }
  if (arm || k === "ram" && G.arms.some(a => a.off < G.t && a.y > 340 && Math.abs(a.x - x) < 50)) { for (const a of G.arms) if (Math.hypot(a.x - x, a.y - y) < 90) { a.off = G.t + 8; whPop(a.x, a.y - 60, lbAny(["My fingers!", "YEOWCH!", "That's my best hand!"])); } }
  const M = G.mouth;
  if (M && M.open && !M.gone && k !== "ram" && k !== "ball" && Math.hypot((x - mx) / mw, (y - my) / mh) < 1) {
    if (k !== "bomb") { whPop(mx, my - 80, lbAny(["GULP!", "CHOMP!", "Nom nom nom!"])); s.el.remove(); G.later.push([G.t + .9, () => { whPop(mx, my - 80, lbAny(["Ptooey! Tastes of socks!", "BLEURGH!", "BUUURP! Pardon me."])); whBounce({ ...s, el: whGhost(s) }, true); }]); M.next = G.t + .3; return tune([[160, 1], [110, 2]], .1, "sawtooth", .05); }
    M.gone = true; r = 118; pow = 4; whPop(mx, my - 100, "BURP… BOOOOOM!", "big");
  } else if (k !== "ball") { const e = G.eyes.find(e => !e.shut && Math.hypot(e.x - x, e.y - y) < e.r + 10); if (e) { e.shut = true; r = r * 1.25 + 14; pow++; whPop(e.x, e.y - 60, lbAny(["MY EYE!", "Right in the eye!", "I needed that eye!"])); } }
  const n = k === "ball" ? Array.from({ length: 5 }, (_, i) => whHit(x + (i - 2) * 46, y, r, pow)).reduce((a, b) => a + b) : whHit(x, y, r, pow);
  if (k === "pet") for (let i = 1; i < 4; i++) G.later.push([G.t + i * .16, () => whHit(x, y + i * WH_H, 8, 2)]);
  const b = document.createElement("div"); b.className = "foboom"; b.style.cssText = `left:${x}px;top:${y}px;width:${r * 2.6}px;height:${r * 2.6}px;--c:${k === "bomb" ? "#ff7a1a" : "#e8d8b0"}`; $("whfx").append(b); setTimeout(() => b.remove(), 450);
  if (k === "bomb" || k === "monster") foAgain($("wallpad"), "foshake");
  if (n > 9) whPop(x, y - 40, `${n} blocks!`); else if (G.thrown % 4 === 0) whPop(430, 90, lbAny(WH_VOICE[save.wall.voice][2]), "tip");
  whBounce(s, false); tune([[120, 1], [80, 1], [55, 2]], .06, "square", .06);
}
const whGhost = s => { const el = document.createElement("div"); el.className = "whshot"; el.innerHTML = s.el.innerHTML; $("whfx").append(el); return el; };
// Off the wall and away: living things land on their feet and run off, the rest drops.
function whBounce(s, far) {
  const dir = s.tx < 430 ? -1 : 1, el = s.el; if (s.k === "ball") { el.style.setProperty("--to", `translate(${s.x}px, 60px) scale(1)`); } else el.style.setProperty("--to", `translate(${(s.tx + dir * (far ? 190 : 70)).toFixed(0)}px, 560px) scale(1.25) rotate(${dir * 400}deg)`);
  el.classList.add("whoff"); setTimeout(() => el.remove(), 750);
}

// --- Each moment ----------------------------------------------------------------------------------------------------
function whStep(dt) {
  const G = wh; if (!G) return; G.t += dt; if (G.over) return;
  const K = whIn.keys, p = whIn.pad, on = (...k) => k.some(x => K[x]) ? 1 : 0, vx = p ? p.vx : on("ArrowRight", "d") - on("ArrowLeft", "a"), vy = p ? p.vy : on("ArrowDown", "s") - on("ArrowUp", "w");
  if (vx || vy) { whIn.x += vx * 400 * dt; whIn.y += vy * 340 * dt; whAimShow(); }
  // Hands: the first goes after your sights, the second keeps to its own side.
  G.arms.forEach((a, i) => { const away = a.off > G.t, [tx, ty] = away ? [a.bx, a.by] : i && (a.bx < 430) !== (whIn.x < 430) ? [a.home[0] + Math.sin(G.t * .9) * 70, a.home[1] + Math.cos(G.t * .7) * 90] : [whIn.x, whIn.y], d = Math.hypot(tx - a.x, ty - a.y), v = (away ? 380 : G.T[5]) * dt; if (d > v) { a.x += (tx - a.x) / d * v; a.y += (ty - a.y) / d * v; } });
  if (G.mouth && !G.mouth.gone && G.t > G.mouth.next) { G.mouth.open = !G.mouth.open; G.mouth.next = G.t + (G.mouth.open ? 2.4 : 3); }
  for (const s of [...G.shots]) {
    const q = Math.min(1, (G.t - s.t) / s.A[5]), z = s.k === "ball" ? 1 : 1.5 - q * .75, x = s.x + (s.tx - s.x) * q, y = s.y + (s.ty - s.y) * (s.k === "ball" ? Math.sin(q * Math.PI / 2) : q) - Math.sin(q * Math.PI) * s.up;
    s.el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${z.toFixed(2)}) rotate(${(q * s.spin).toFixed(0)}deg)`;
    if (q >= 1) { G.shots = G.shots.filter(o => o !== s); whLand(s); }
  }
  for (const l of [...G.later]) if (G.t >= l[0]) { G.later = G.later.filter(o => o !== l); l[1](); }
  // It grows back, a block at a time, from what's still standing.
  if (G.T[3] && G.t > G.grow) {
    const spots = G.B.map((h, i) => h <= 0 && (i >= (WH_R - 1) * WH_C || G.B[i + WH_C] > 0) && (whUp(G.B, i % WH_C - 1, i / WH_C | 0) || whUp(G.B, i % WH_C + 1, i / WH_C | 0) || G.B[i + WH_C] > 0) ? i : -1).filter(i => i >= 0);
    if (spots.length) { const i = lbAny(spots), [x, y] = whMid(i); G.B[i] = 1; whRedraw(); const e = document.createElement("i"); e.className = "whgrow"; e.style.cssText = `left:${x}px;top:${y}px;--c:${FO_GLOW[save.wall.glow][0]}`; $("whfx").append(e); setTimeout(() => e.remove(), 800); if (!G.grew) { G.grew = true; whPop(430, 190, "It's growing back! Be quick!", "tip"); } }
    const angry = whStands() < WH_C * WH_R * .6; if (angry && !G.angry) { G.angry = true; whPop(430, 170, "Now I'm ANGRY!", "big"); whShake(); }
    G.grow = G.t + G.T[3] * (angry ? .5 : 1);
  }
  if (G.t > G.say) { G.say = G.t + 8; if (!G.shots.length) whPop(430, 90, lbAny(WH_VOICE[save.wall.voice][1]), "tip"); }
  whDraw();
  if (whStands() <= WH_C * WH_R * WH_DONE) return whEnd("won"); if (G.left <= 0 && !G.shots.length && !G.later.length) whEnd("lost");
}
function whDraw() {
  const G = wh, M = $("whwall").querySelector(".whmouth"); if (M) M.classList.toggle("shut", !G.mouth.open && !G.mouth.gone);
  $("wharms").innerHTML = G.arms.map(a => a.off > G.t && Math.hypot(a.x - a.bx, a.y - a.by) < 20 ? "" : whArm(save.wall.arms, a.x, a.y, a.bx, a.by)).join("");
  for (const b of $("whtray").children) { const k = b.dataset.wham, p = Math.max(0, Math.min(1, ((G.load[k] || 0) - G.t) / WH_AMMO[k][4])); b.firstChild.style.transform = `scaleY(${p.toFixed(2)})`; b.classList.toggle("wait", p > 0); }
  const all = WH_C * WH_R, up = Math.max(0, Math.ceil((whStands() - all * WH_DONE) / (all * (1 - WH_DONE)) * 100)), hud = `<span>🧱<em class="${up < 35 ? "low" : ""}"><b style="width:${up}%"></b></em></span><span>${G.left} ${G.left === 1 ? "throw" : "throws"} left</span>`; if (hud !== G.hud) $("whhud").innerHTML = G.hud = hud;
}

// --- How it ends ----------------------------------------------------------------------------------------------------
function whEnd(how) {
  const G = wh, won = how === "won"; G.over = how; G.padLock = true; whIn.keys = {}; const pad = $("wallpad"); pad.classList.remove("whlive"); whButtons();
  if (won) {
    const S = save.smash, best = S.best[S.tough]; G.record = !best || G.thrown < best; if (G.record) S.best[S.tough] = G.thrown; store();
    whBreak(G.B.map((h, i) => h > 0 ? i : -1).filter(i => i >= 0)); $("wharms").innerHTML = ""; foAgain(pad, "foshake"); pad.classList.add("whwon"); $("whfx").querySelectorAll(".fopop").forEach(p => p.remove()); whPop(430, 170, "SMAAAASH!", "big");
    // Everybody you threw runs through to the other side.
    const run = ["person", "pet", "troll", "person", "monster", "pet", "person"].map((k, i) => `<div class="whrun" style="left:${150 + i * 92}px;animation-delay:${(.5 + i * .16).toFixed(2)}s;--x:${(430 - 150 - i * 92) * .55}px">${whFlyArt(k)}</div>`).join(""); $("whfx").insertAdjacentHTML("beforeend", run);
    tune([[392, 1], [523, 1], [659, 1], [784, 3]], .14, "square", .06);
  } else { whShake(); whPop(430, 170, "HA HA HAAA!", "big"); tune([[330, 1], [294, 1], [262, 1], [196, 3]], .14, "triangle", .06); }
  if (location.search.includes("check")) whCard(); else setTimeout(() => { if (wh === G) whCard(); }, won ? 3300 : 1300);
}
function whTip() {
  const none = !wh.eyes.length;
  return lbAny(["Knock out the bottom, and everything above it falls down.", "Hands can't stop heavy things like trolls and hammers.", none ? "Try using everything on the tray." : "Aim for the eyes. They're its weak spots.", wh.mouth ? "Wait until its mouth is open, then throw in a bomb." : "Throw the big things as soon as they're ready."]);
}
function whCard() {
  const G = wh, won = G.over === "won", all = G.T[2], stars = G.left >= all * .4 ? 3 : G.left >= all * .18 ? 2 : 1, left = Math.round((1 - (WH_C * WH_R - whStands()) / (WH_C * WH_R * (1 - WH_DONE))) * 100);
  $("whcard").innerHTML = `<div class="focard"><b>${won ? "💥 You're through!" : "😈 The wall wins!"}</b>${won ? `<strong>${"⭐".repeat(stars)}<s>${"⭐".repeat(3 - stars)}</s></strong>` : ""}<span>${won ? `On the other side is ${WH_BEYOND[save.wall.beyond][1]}! It took ${G.thrown} throws.${G.record ? " That's your best yet!" : ` Your best is ${save.smash.best[save.smash.tough]}.`}` : `“${WH_VOICE[save.wall.voice][3]}” You had ${Math.max(1, left)}% left to knock down. ${whTip()}`}</span><button class="big go" data-whgo disabled>💥 ${won ? "Smash it again" : "Try again"}</button></div>`;
  const b = $("whcard").querySelector("button"); setTimeout(() => b.removeAttribute("disabled"), 900);
}

// --- Mouse, finger and keys (a controller is in pad.js) ---------------------------------------------------------------
$("wallpad").addEventListener("pointermove", e => { if (whLive() && !e.target.closest("#whtray")) whPoint(e); });
$("wallpad").addEventListener("pointerdown", e => { if (!whLive() || e.button > 0 || e.target.closest("button, #whtray")) return; e.preventDefault(); whPoint(e); whThrow(); });
addEventListener("keydown", e => {
  if (!whLive() || e.target.closest?.("input, dialog")) return; const k = e.key.length === 1 ? e.key.toLowerCase() : e.key, n = Object.keys(WH_AMMO)[+k - 1];
  if (n) whPick(n); else if (k === "q" || k === "e") whNext(k === "q" ? -1 : 1); else if (SB_KEYS.includes(k)) { e.preventDefault(); if (k !== " ") whIn.keys[k] = true; else if (!e.repeat) whThrow(); }
});
addEventListener("keyup", e => { delete whIn.keys[e.key.length === 1 ? e.key.toLowerCase() : e.key]; });

// --- The Smash! tab -------------------------------------------------------------------------------------------------
function whSmashPanel() {
  const S = save.smash;
  return whGo() + `<p class="ptip">The only way past is straight through! Choose what to throw from the tray, then tap where to throw it.</p><h3>How tough?</h3><div class="opts sopts">` + Object.entries(WH_TOUGH).map(([v, T]) => `<button class="opt sopt${S.tough === v ? " on" : ""}" data-whtough="${v}"><span class="pthumb sthumb gbthumb"><span class="fotough">${T[6]}</span></span><span class="scenename">${T[0]}${S.best[v] ? ` 🏆${S.best[v]}` : ""}</span></button>`).join("") +
    `</div><h3>What you can throw</h3><ul class="whlist">${Object.entries(WH_AMMO).map(([k, A]) => `<li><span>${WH_ART[k] ? WH_ART[k]() : A[1]}</span><b>${A[0]}</b>${A[7]}</li>`).join("")}</ul>
    <h3>How to play</h3><ul class="sbhow"><li>🖱️ Click, or 👆 tap, to choose and throw. ⌨️ Number keys choose, arrows and space throw. 🎮 LB and RB choose, the stick and A throw.</li><li>Blocks with nothing holding them up fall down.</li><li>Hands catch light things, and an open mouth eats them. The eyes are weak spots.</li><li>You only get so many throws, and the wall grows back.</li></ul>`;
}
