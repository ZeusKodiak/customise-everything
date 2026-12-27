// The sea serpent that attacks Atlantis (atlantis.js), on its Sea serpent tab. A pearl cannon slides over the city's dome. The serpent
// swims about above: hit all its glowing scales and it's had enough for now; three times and it's beaten. Meanwhile it spits ink, sends
// jellyfish, stirs up whirlpools and lunges at the dome (be there with the cannon and it gets bonked on the nose instead). Hits charge up
// a call for help from your own sea creatures (fishshop.js). Nobody gets hurt: it only ever wanted something quite ordinary.
// save.serpent = { level, col, best: { [level]: fewest seconds } }. The names here start with sp or SP.
save.serpent = { level: "wild", col: "green", ...save.serpent }; save.serpent.best = { ...save.serpent.best };
// How hard: name, picture, how much the dome can take, seconds between its attacks, glowing scales the first time, hits each takes, how fast it swims.
const SP_LEVEL = { baby: ["Only a baby", "🥚", 12, 3, 3, 8, .75], wild: ["Grumpy", "🐍", 12, 1.9, 4, 11, 1], ancient: ["Ancient and furious", "🌋", 9, 1.25, 5, 13, 1.2] };
const SP_COL = { green: ["Green", "#2fae6a", "#c8f08a"], red: ["Red", "#e0444a", "#ffd08a"], purple: ["Purple", "#8a4fd6", "#f0b0ff"], gold: ["Gold", "#e8a82a", "#fff0b0"], blue: ["Blue", "#3a6ae0", "#a8ecff"], pink: ["Pink", "#ff7ab0", "#fff0c8"], black: ["Shadowy", "#3a3654", "#a8a0e0"] };
if (!SP_LEVEL[save.serpent.level]) save.serpent.level = "wild"; if (!SP_COL[save.serpent.col]) save.serpent.col = "green";
const SP_C = [430, 452], SP_R = [224, 172], SP_FULL = 40, SP_N = 19, SP_EDGE = 1.22;   // the dome's middle and size, hits to charge the call, how many bits of serpent, and how far round the cannon goes
let sp = null; const spIn = { keys: {}, pad: null, x: null, y: null, down: false };
const spLive = () => !!sp && !sp.over, spKey = () => JSON.stringify([save.city, save.editingCity, save.serpent.level, save.serpent.col]), spGoText = () => spLive() ? "🏳️ Stop" : "🐍 Defend the city!";
const spButtons = () => document.querySelectorAll("#options [data-spgo]").forEach(b => { b.textContent = spGoText(); b.classList.toggle("fofire", spLive()); });
function spStop() { if (!sp) return; cancelAnimationFrame(sp.raf); sp = null; Object.assign(spIn, { keys: {}, pad: null, x: null, y: null, down: false }); $("atlpad").classList.remove("splive", "spover"); for (const id of ["spart", "spfx", "sphud", "spcard"]) $(id).innerHTML = ""; }
const spRest = () => { if (sp && (area !== "Atlantis" || sp.key !== spKey() || (sp.over && AREAS.Atlantis.tabs[tab] !== "atlsea"))) spStop(); };   // game.js's draw
const spLoop = now => { const G = sp; if (!G) return; spStep(Math.min(.05, G.last ? (now - G.last) / 1000 : 0)); G.last = now; if (sp === G) G.raf = requestAnimationFrame(spLoop); };
const spAny = (a, b) => a + Math.random() * (b - a), spOn = a => [SP_C[0] + Math.sin(a) * SP_R[0], SP_C[1] - Math.cos(a) * SP_R[1]];   // a place on the dome, a radians round from the top
// A tip (cls "tip") always goes along the bottom, out of the way of the serpent and the dome.
const spPop = (x, y, text, cls = "") => { const p = document.createElement("b"); p.className = "fopop " + cls; if (cls) $("spfx").querySelectorAll(".fopop." + cls).forEach(o => o.remove()); p.style.cssText = `left:${cls ? x : Math.max(100, Math.min(760, x))}px;top:${cls === "tip" ? 452 : Math.max(40, y)}px`; p.textContent = text; $("spfx").append(p); setTimeout(() => p.remove(), cls === "tip" ? 3600 : cls ? 1700 : 1200); };

// The city while it's under attack: smaller, in the middle, with the sea all round.
const spBack = () => { const [, a, b, sand] = ATL_WATER[save.city.water]; return `<svg viewBox="0 0 860 480" width="100%" height="100%">${fsWater(a, b)}<path d="M0,452 Q200,430 430,444 T860,440 V480 H0Z" fill="${sand}" ${btO(5)}/><g transform="translate(430 448) scale(.47)">${atlArt(save.city, { bare: 1 })}</g></svg>`; };
function spStart() {
  spStop(); const T = SP_LEVEL[save.serpent.level]; document.activeElement?.blur?.();
  sp = { key: spKey(), T, t: 0, last: 0, raf: 0, s: 0, a: 0, dome: T[2], phase: -1, spots: [], shots: [], haz: [], reload: 0, next: 3.2, turn: 0, charge: 0, dizzy: 0, help: 0, lunge: null, push: 0, hud: "", crack: -9 };
  $("atlpad").classList.add("splive"); $("atlart").innerHTML = spBack(); $("spcard").innerHTML = ""; spButtons(); spPhase(); spStep(0); if (!recSilent) sp.raf = requestAnimationFrame(spLoop);
}
// The next time round: more glowing scales, spread along it. The first is well behind its head.
function spPhase() {
  const G = sp; if (G.phase >= 2) return spEnd(true); G.phase++; const n = G.T[4] + G.phase; G.spots = Array.from({ length: n }, (_, i) => ({ i: 3 + Math.round(i * (SP_N - 6) / (n - 1)), hp: G.T[5], hit: -9 })); G.next = Math.max(G.next, G.t + 2.4);
  if (G.phase) spPop(430, 236, ["", "It's cross now!", "Last time! Don't give up!"][G.phase], "big"); else spPop(430, 236, "Hit the glowing scales!", "tip"); spRoar();
}
const spRoar = () => tune([[98, 1], [82, 1], [73, 1], [65, 3]], .13, "sawtooth", .05);

// --- Where it is: a slow weaving path across the top of the sea, and each bit of it follows the head. G.s is how far along it is --------------------
const spPath = s => [430 + Math.sin(s * .52) * 345, 166 + Math.sin(s * 1.04 + .9) * 52 + Math.sin(s * 2.3) * 14];
function spBody() {
  const G = sp, L = G.lunge, k = L ? L.k : 0, P = [];
  for (let i = 0; i < SP_N; i++) { let [x, y] = spPath(G.s - i * .135); if (k) { const w = k * Math.max(0, 1 - i / 9) ** 1.5; x += (L.x - x) * w; y += (L.y - y) * w; } P.push([x, y + Math.sin(G.t * 3 - i * .55) * 5]); }
  return P;
}
const spFat = i => i < 3 ? 23 + i * 2 : 29 * (1 - (i - 3) / (SP_N - 2)) + 5;
// Its head, facing right. face: "cross", "dizzy" or "happy"; open is how far its mouth is open (0 to 1).
function spHead(c, b, face, open = 0) {
  const d = shade(c, .62), j = open * 20;
  return `${atlP("M-14,-26 Q-40,-62 -64,-60 Q-50,-44 -44,-20Z M-22,-8 Q-62,-24 -80,-6 Q-56,0 -40,12Z M-14,18 Q-40,50 -62,50 Q-50,32 -42,12Z", d, 4)}<g transform="rotate(${j})">${atlP("M-20,6 Q20,6 62,8 Q64,26 40,29 Q0,34 -22,22Z", c, 5)}<path d="M4,9 l5,-10 l6,10 M26,9 l5,-10 l6,10" fill="#fff" ${btO(2.500)}/></g><g transform="rotate(${-j * .5})">${atlP("M-32,8 Q-44,-30 0,-34 Q26,-36 40,-20 Q72,-20 72,-2 Q72,10 56,11 Q10,14 -32,14Z", c, 5)}<path d="M14,10 l5,11 l6,-11 M36,10 l5,11 l6,-11 M55,10 l4,8 l5,-9" fill="#fff" ${btO(2.500)}/><circle cx="60" cy="-9" r="3" fill="${d}"/>${atlP("M-6,-32 Q-8,-58 -26,-66 Q-22,-46 -24,-30Z M14,-34 Q18,-56 6,-70 Q4,-50 -2,-34Z", "#f6ead0", 3.500)}
    ${face === "dizzy" ? `<circle cx="14" cy="-14" r="13" fill="#fff" ${btO(4)}/><path d="M8,-20 l12,12 M20,-20 l-12,12" ${btO(4)}/>` : face === "happy" ? `<path d="M2,-11 Q14,-28 26,-11" fill="none" ${btO(6)}/><ellipse cx="34" cy="-1" rx="8" ry="5" fill="#ff8a9a" opacity=".7"/>` : `<circle cx="14" cy="-14" r="13" fill="#fff" ${btO(4)}/><circle cx="19" cy="-12" r="6" fill="#1a1430"/><path d="M-2,-31 L30,-22" ${btO(7)}/>`}</g>`;
}
function spSerpent(P, face, open) {
  const G = sp, [, c, b] = SP_COL[save.serpent.col], back = shade(c, .62), out = [];
  const [tx, ty] = P.at(-1), [ux, uy] = P.at(-2), ta = Math.atan2(ty - uy, tx - ux) * 57.3;
  out.push(`<g transform="translate(${tx.toFixed(1)} ${ty.toFixed(1)}) rotate(${ta.toFixed(0)})">${atlP("M-6,-5 Q20,-4 34,-26 Q50,-10 36,0 Q50,10 34,26 Q20,4 -6,5Z", back, 4)}</g>`);
  for (let i = 1; i < SP_N; i++) out.push(`<circle cx="${P[i][0].toFixed(1)}" cy="${P[i][1].toFixed(1)}" r="${(spFat(i) + 4).toFixed(1)}" fill="#2a2550"/>`);
  for (let i = SP_N - 1; i > 0; i--) { const [x, y] = P[i], r = spFat(i), [px, py] = P[i - 1], a = Math.atan2(py - y, px - x), f = Math.cos(a) < 0 ? -1 : 1; if (i % 2 === 0 && r > 11) out.push(`<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(a * 57.3).toFixed(0)}) scale(1 ${f})" d="M-13,${(-r + 3).toFixed(0)} Q-12,${(-r - 20).toFixed(0)} -20,${(-r - 25).toFixed(0)} Q4,${(-r - 22).toFixed(0)} 13,${(-r + 3).toFixed(0)}Z" fill="${back}" ${btO(3.500)}/>`); out.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="${c}"/><circle cx="${(x - Math.sin(a) * f * r * .34).toFixed(1)}" cy="${(y + Math.cos(a) * f * r * .34).toFixed(1)}" r="${(r * .56).toFixed(1)}" fill="${b}"/>`); }
  for (const o of G.spots) { const [x, y] = P[o.i], big = G.t - o.hit < .16 ? 5 : 0, r = 17 + big + Math.sin(G.t * 4 + o.i) * 1.5; out.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(r + 10).toFixed(1)}" fill="#fff6a8" opacity=".35"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="#ffe04a" ${btO(4)}/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(r - 6).toFixed(1)}" fill="none" stroke="#e0444a" stroke-width="5" stroke-dasharray="${(6.283 * (r - 6) * o.hp / G.T[5]).toFixed(0)} 200"/>`); }
  const [hx, hy] = P[0], [nx, ny] = P[2], a = Math.atan2(hy - ny, hx - nx) * 57.3, f = Math.abs(a) > 90 ? -1 : 1;
  out.push(`<g transform="translate(${hx.toFixed(1)} ${hy.toFixed(1)}) rotate(${a.toFixed(1)}) scale(1 ${f})">${spHead(c, b, face, open)}</g>`); if (face === "dizzy") out.push([0, 1, 2].map(i => `<text x="${(hx + Math.cos(G.t * 4 + i * 2.1) * 44).toFixed(0)}" y="${(hy - 52 + Math.sin(G.t * 4 + i * 2.1) * 12).toFixed(0)}" font-size="24" text-anchor="middle">⭐</text>`).join(""));
  return out.join("");
}

// --- What it does. Things falling on the dome are in G.haz: { kind, x, y, vx, vy, hp, r }. ------------------------------------------------------------
const SP_DO = {
  ink(G, P) { const n = 2 + G.phase; for (let i = 0; i < n; i++) { const [tx, ty] = spOn(spAny(-1.1, 1.1)), [x, y] = P[0], d = Math.hypot(tx - x, ty - y) || 1, v = (105 + G.phase * 14) * G.T[6]; G.haz.push({ kind: "ink", x, y, vx: (tx - x) / d * v, vy: (ty - y) / d * v, hp: 1, r: 20, wait: i * .38 }); } spPop(P[0][0], P[0][1] + 56, "Ptoo!"); tune([[180, 1], [120, 1]], .08, "square", .04); },
  lunge(G) { const a = Math.max(-1, Math.min(1, G.a + (Math.random() < .5 ? -1 : 1) * spAny(.35, .8))); const [x, y] = spOn(a); G.lunge = { a, x, y: y - 16, t: G.t, warn: 1.7 / G.T[6], k: 0 }; if (!G.toldL) { G.toldL = true; spPop(430, 250, "Get to the red circle and bonk it!", "tip"); } spRoar(); },
  jelly(G) { const n = 3 + G.phase; for (let i = 0; i < n; i++) G.haz.push({ kind: "jelly", x: 230 + i * 400 / (n - 1), y: -30 - i % 2 * 44, vx: 0, vy: 34 * G.T[6], hp: 2, r: 22, c: ["#ff9ad8", "#8ad8ff", "#c8a0ff"][i % 3] }); },
  whirl(G) { G.push = G.t + 4.5; G.dir = Math.random() < .5 ? -1 : 1; spPop(430, 250, "A whirlpool! Swim against it!", "tip"); tune([[130, 1], [165, 1], [130, 1], [98, 2]], .16, "sine", .06); },
};
const SP_TURNS = [["ink", "jelly", "ink", "lunge"], ["lunge", "ink", "jelly", "ink", "lunge"], ["whirl", "ink", "lunge", "jelly", "ink", "lunge"]];
function spFire() {
  const G = sp; if (G.t < G.reload) return; G.reload = G.t + .27; const [x, y] = spOn(G.a); let dx = Math.sin(G.a) * 1.15, dy = -Math.cos(G.a);   // straight out from the dome, or at the mouse or finger
  if (spIn.x !== null && spIn.y < y - 30) { dx = spIn.x - x; dy = spIn.y - y; } const d = Math.hypot(dx, dy) || 1; G.shots.push({ x: x + dx / d * 40, y: y + dy / d * 40, vx: dx / d * 560, vy: dy / d * 560, t: G.t }); G.aim = Math.atan2(dx, -dy) * 57.3; G.zing = (G.zing || 0) + 1; if (G.zing % 2) tune([[720, 1]], .05, "sine", .035);
}
function spOuch(n, x, y) {
  const G = sp; if (G.over) return; G.dome = Math.max(0, G.dome - n); G.crack = G.t; spPop(x, y - 20, lbAny(["Splat!", "Boing!", "Oof!", "Wobble!"])); foAgain($("atlart"), "spwobble"); tune([[200, 1], [150, 2]], .08, "triangle", .07); if (!G.dome) spEnd(false);
}
function spCharge() { const G = sp; if (G.charge >= SP_FULL) return; if (++G.charge === SP_FULL) spPop(430, 250, `Your sea creatures are ready to help!${padHere() ? " Press " + padName("rt") : ""}`, "tip"); }
function spHurt(o) {
  const G = sp; o.hp--; o.hit = G.t; spCharge(); if (o.hp > 0) return; G.spots = G.spots.filter(s => s !== o); const [x, y] = G.P[o.i]; spPop(x, y - 30, lbAny(["Ting!", "Got one!", "Yes!", "Ouch!"])); tune([[392, 1], [587, 1], [784, 2]], .06, "triangle", .06); if (!G.spots.length) spPhase();
}
// Your sea creatures swim across, clear everything away and give it a tickle.
function spHelp() {
  const G = sp; if (!spLive()) return; if (G.charge < SP_FULL) { spPop(430, 236, "Hit the serpent to fill up the button first!", "tip"); return foAgain($("sphud").querySelector(".spcall"), "foempty"); } G.charge = 0; G.help = G.t; G.haz = []; G.push = 0; if (G.lunge && !G.lunge.done) G.lunge.done = G.t - .25 - (1 - G.lunge.k) * .9; G.dizzy = G.t + 3.5; G.next = G.t + 4.5;
  const F = save.fishes.length ? save.fishes.slice(-7) : [{ pick: save.fish }, ...["crab", "turtle", "octopus", "shark"].map(kind => ({ pick: { ...FS_START, kind } }))]; $("spfx").insertAdjacentHTML("beforeend", `<svg class="sphelp" viewBox="0 0 860 480" width="860" height="480">${bits(9, i => `<g transform="translate(${-130 - i * 92} ${[150, 270, 90, 210, 330, 130, 250, 80, 190][i]}) scale(.5)"><g class="spswim" style="animation-delay:${(-i * .17).toFixed(2)}s">${fishArt({ ...FS_START, ...F[i % F.length].pick })}</g></g>`)}</svg>`);
  const el = $("spfx").lastElementChild; setTimeout(() => el.remove(), 3300); G.bump = [1, 3, 5, 7].map(i => G.t + (G.P[4][0] + 130 + i * 92) / 612); spPop(430, 236, "🐠 Charge!", "big"); tune([[392, 1], [523, 1], [659, 1], [784, 1], [1047, 3]], .09, "triangle", .07); 
}
// Each time some of them reach it: a bump, a word, and 3 hits off a glowing scale (never the last one, which is yours to get).
function spBump() {
  const G = sp, o = G.spots[G.bump.length % Math.min(2, G.spots.length)], [x, y] = G.P[o ? o.i : 0]; G.bump.shift(); if (o) { o.hp = Math.max(1, o.hp - 3); o.hit = G.t; } spPop(Math.max(100, Math.min(760, x)), y - 34, ["Bonk!", "Tickle!", "Splash!", "Boing!"][G.bump.length], "spbump"); tune([[330, 1], [440, 1]], .06, "square", .04);
}

// --- Each moment ------------------------------------------------------------------------------------------------------------------------------------
function spStep(dt) {
  const G = sp; if (!G) return; G.t += dt; if (G.over) { G.s += dt * (G.over === "won" ? 1.3 : .8); G.P = spBody(); return spDraw(); }
  G.s += dt * G.T[6] * (1 + G.phase * .14) * (G.t < G.dizzy ? .3 : G.lunge ? .45 : 1);
  // The cannon: keys, a controller, or round towards the mouse or finger.
  const K = spIn.keys, on = (...k) => k.some(x => K[x]) ? 1 : 0; let v = spIn.pad ? spIn.pad.vx : on("ArrowRight", "d") - on("ArrowLeft", "a"); if (v) spIn.x = null;
  if (!v && spIn.x !== null) { const to = Math.max(-SP_EDGE, Math.min(SP_EDGE, Math.asin(Math.max(-1, Math.min(1, (spIn.x - SP_C[0]) / SP_R[0]))))); v = Math.max(-1, Math.min(1, (to - G.a) * 7)); if (Math.abs(to - G.a) < .015) v = 0; }
  G.a = Math.max(-SP_EDGE, Math.min(SP_EDGE, G.a + (v * 1.75 + (G.t < G.push ? G.dir * .62 : 0)) * dt)); if (spIn.down || K[" "] || spIn.pad?.fire) spFire();
  // A lunge: a warning on the dome, a rush down, then back up again.
  const L = G.lunge; if (L) { const q = (G.t - L.t - L.warn) / .42; if (q < 0) L.k = 0; else if (!L.done) { L.k = Math.min(1, q * q); if (q >= 1) { L.done = G.t; if (Math.abs(G.a - L.a) < .3) { L.bonk = true; G.dizzy = G.t + 2.6; spPop(L.x, L.y - 40, "BONK!", "big"); for (let i = 0; i < 4; i++) spCharge(); tune([[523, 1], [392, 1], [784, 2]], .08, "square", .05); if (G.spots.length) { G.spots[0].hp = Math.max(1, G.spots[0].hp - 5); spHurt(G.spots[0]); if (sp !== G || G.over) return; } } else { spOuch(2, L.x, L.y); if (sp !== G || G.over) return; } } } else { L.k = Math.max(0, 1 - (G.t - L.done - .25) / .9); if (!L.k) G.lunge = null; } }
  const P = G.P = spBody(); if (G.bump?.length && G.t >= G.bump[0]) spBump();
  for (const s of [...G.shots]) {
    // A pearl bends a little towards whatever it's about to pass.
    const T = [...G.spots.map(o => ({ o, x: P[o.i][0], y: P[o.i][1], r: 27 })), ...G.haz.filter(h => !(h.wait > 0)).map(h => ({ h, x: h.x, y: h.y, r: h.r + 8 }))].map(t => ({ ...t, d: Math.hypot(t.x - s.x, t.y - s.y) })).sort((a, b) => a.d - b.d)[0];
    if (T && T.d < T.r) { G.shots.splice(G.shots.indexOf(s), 1); if (T.o) { spHurt(T.o); if (sp !== G || G.over) return; } else { T.h.hp--; if (T.h.hp <= 0) { G.haz = G.haz.filter(h => h !== T.h); spCharge(); spPop(T.x, T.y, "Pop!"); } } continue; }
    if (T && T.d < 95 && (T.x - s.x) * s.vx + (T.y - s.y) * s.vy > 0) { const k = Math.min(1, dt * 7); s.vx += ((T.x - s.x) / T.d * 560 - s.vx) * k; s.vy += ((T.y - s.y) / T.d * 560 - s.vy) * k; }
    s.x += s.vx * dt; s.y += s.vy * dt; if (s.y < -30 || s.x < -30 || s.x > 890 || G.t - s.t > 3) G.shots.splice(G.shots.indexOf(s), 1);
  }
  for (const h of [...G.haz]) {
    if (h.wait > 0) { h.wait -= dt; [h.x, h.y] = P[0]; continue; } h.x += (h.vx + (h.kind === "jelly" ? Math.sin(G.t * 2 + h.y / 30) * 24 : 0)) * dt; h.y += h.vy * dt;
    const inside = Math.hypot((h.x - SP_C[0]) / SP_R[0], (h.y - SP_C[1]) / SP_R[1]) < 1 + h.r / 260; if (inside || h.y > 500) { G.haz = G.haz.filter(x => x !== h); if (inside) { const [cx, cy] = spOn(G.a); if (Math.hypot(cx - h.x, cy - h.y) < 52) { spPop(h.x, h.y, "Blocked!"); spCharge(); } else { spOuch(1, h.x, h.y); if (sp !== G || G.over) return; } } }
  }
  if (G.t > G.next && !G.lunge && G.t > G.dizzy) { const L = SP_TURNS[G.phase]; SP_DO[L[G.turn++ % L.length]](G, P); G.next = G.t + G.T[3] + spAny(.4, 1.2); }
  spDraw();
}
const spHazArt = h => h.wait > 0 ? "" : `<g transform="translate(${h.x.toFixed(1)} ${h.y.toFixed(1)})">${h.kind === "ink" ? `<circle r="28" fill="#c8a0ff" opacity=".3"/><path d="M-19,2 Q-22,-18 -4,-20 Q14,-24 20,-6 Q26,10 10,18 Q-10,26 -19,2Z" fill="#3a2a6a" ${btO(4)}/><path d="M-9,-9 q5,-6 11,-5" stroke="#c8a0ff" stroke-width="5" fill="none" stroke-linecap="round"/>` : `<path d="M-10,8 q-7,16 0,32 M0,10 q7,16 0,36 M10,8 q-7,16 0,32" fill="none" stroke="${h.c}" stroke-width="5" stroke-linecap="round"/>${atlP("M-23,8 Q-25,-24 0,-25 Q25,-24 23,8 Q12,16 0,8 Q-12,16 -23,8Z", h.c, 4)}<circle cx="-8" cy="-6" r="3.500" fill="#1a1430"/><circle cx="8" cy="-6" r="3.500" fill="#1a1430"/><path d="M-13,-14 L-4,-10 M13,-14 L4,-10" ${btO(3)}/>`}</g>`;
function spDraw() {
  const G = sp, low = G.dome / G.T[2], [cx, cy] = spOn(G.a), g = ATL_LIGHT[save.city.light][1], L = G.lunge, warn = L && !L.done, won = G.over === "won", t = G.t;
  const dome = G.over === "lost" ? "" : `<path d="M${SP_C[0] - SP_R[0]},${SP_C[1]} A${SP_R[0]},${SP_R[1]} 0 0 1 ${SP_C[0] + SP_R[0]},${SP_C[1]}Z" fill="${g}" opacity=".14"/><path d="M${SP_C[0] - SP_R[0]},${SP_C[1]} A${SP_R[0]},${SP_R[1]} 0 0 1 ${SP_C[0] + SP_R[0]},${SP_C[1]}" fill="none" stroke="${t - G.crack < .25 ? "#ff9a8a" : low > .5 ? "#e8faff" : low > .25 ? "#ffe08a" : "#ffb08a"}" stroke-width="8"/>` + [[-.8, 0], [.62, 1], [-.2, 2], [1, 3], [.2, 4]].map(([a, i]) => { if (1 - low < (i + 1) / 6) return ""; const [x, y] = spOn(a); return `<path transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) rotate(${(a * 57.3).toFixed(0)})" d="M0,0 l-9,16 l13,12 l-9,20 M4,28 l17,9 M-9,16 l-16,6" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>`; }).join("");
  const mark = warn ? (() => { const q = Math.min(1, (t - L.t) / L.warn), near = Math.abs(G.a - L.a) < .3; return `<g transform="translate(${L.x.toFixed(0)} ${(L.y + 16).toFixed(0)})"><circle r="${(70 - q * 28).toFixed(0)}" fill="none" stroke="${near ? "#7dff9a" : "#ff5a5a"}" stroke-width="7" stroke-dasharray="16 9" transform="rotate(${(t * 60 % 360).toFixed(0)})"/><path d="M0,-104 V-66 M-14,-80 L0,-64 L14,-80" fill="none" ${btO(13)}/><path d="M0,-104 V-66 M-14,-80 L0,-64 L14,-80" fill="none" stroke="${near ? "#7dff9a" : "#ff5a5a"}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></g>`; })() : "";
  const whirl = t < G.push ? `<g opacity="${Math.min(.5, (G.push - t) * .5).toFixed(2)}">${[0, 1, 2].map(i => `<ellipse cx="430" cy="${262 + i * 34}" rx="${330 - i * 40}" ry="${30 - i * 5}" fill="none" stroke="#e8faff" stroke-width="6" stroke-dasharray="90 60" stroke-dashoffset="${(-G.dir * t * 170).toFixed(0)}"/>`).join("")}<path transform="translate(${430 + G.dir * 300} 306) scale(${G.dir} 1)" d="M-20,-22 L18,0 L-20,22Z" fill="#fff"/></g>` : "";
  const aim = t - G.reload < .2 && G.aim !== undefined ? G.aim : G.a * 57.3 * 1.1, gun = G.over === "lost" ? "" : `<g transform="translate(${cx.toFixed(1)} ${cy.toFixed(1)})"><g transform="rotate(${aim.toFixed(1)})">${atlP("M-13,0 L-11,-46 H11 L13,0Z", "#ffcf3a", 4)}${atlR(-15, -53, 30, 12, "#ff9a3c", 5)}</g><path d="M-34,12 Q-38,-22 0,-24 Q38,-22 34,12 Q17,20 0,12 Q-17,20 -34,12Z" fill="#ff9ac0" ${btO(4)}/><path d="M0,-20 V10 M-15,-17 Q-20,-4 -18,12 M15,-17 Q20,-4 18,12" fill="none" ${btO(3, "#c85a88")}/></g>`;
  const shots = G.shots.map(s => `<circle cx="${s.x.toFixed(1)}" cy="${s.y.toFixed(1)}" r="16" fill="#fff" opacity=".25"/><circle cx="${s.x.toFixed(1)}" cy="${s.y.toFixed(1)}" r="9" fill="#fff" ${btO(3)}/><circle cx="${(s.x - 3).toFixed(1)}" cy="${(s.y - 3).toFixed(1)}" r="3" fill="#ffc8e4"/>`).join("");
  $("spart").innerHTML = `<svg viewBox="0 0 860 480" width="860" height="480">${whirl}${dome}${mark}${spSerpent(G.P, won ? "happy" : t < G.dizzy ? "dizzy" : "cross", won ? 0 : L && L.k > .1 ? 1 : G.haz.some(h => h.wait > 0) ? .8 : .15 + Math.sin(t * 2) * .1)}${G.haz.map(spHazArt).join("")}${shots}${gun}</svg>`;
  const hud = JSON.stringify([G.dome, G.phase, G.spots.map(o => o.hp), G.charge, G.over]); if (hud === G.hud) return; G.hud = hud; const full = G.charge >= SP_FULL, all = (G.T[4] + G.phase) * G.T[5], left = G.spots.reduce((n, o) => n + o.hp, 0);
  $("sphud").innerHTML = `<span class="spdome"><b>${esc(atlName())}</b><em><u style="width:${(low * 100).toFixed(0)}%;background:${low > .5 ? "#5ad88a" : low > .25 ? "#ffcf3a" : "#ff7a6a"}"></u></em></span><button class="spcall${full ? " full" : ""}" data-spcall><b style="width:${G.charge / SP_FULL * 100}%"></b><i>🐠 Call for help</i>${padHere() ? `<kbd class="kfpad">${padName("rt")}</kbd>` : ""}</button><span class="spdome"><b>Sea serpent</b><em class="three">${[0, 1, 2].map(i => `<s><u style="width:${i < G.phase || won ? 0 : i > G.phase ? 100 : left / all * 100}%"></u></s>`).join("")}</em></span>`;
}

// --- How it ends: it was only ever after something quite ordinary ---------------------------------------------------------------------------------------
const SP_WHY = [["🍟", "It only wanted some chips!", "It could smell them from the Fish Shop, and it had been hinting for ages."], ["⚽", "It wanted its ball back!", "It thought the dome was its ball. Now everybody takes turns to play fetch with it."], ["🦷", "It had a wobbly tooth!", "Your pearls knocked it out. It feels much better and it's very sorry about all the shouting."], ["🎂", "It was cross about the party!", "Nobody had sent it an invitation. It's coming next time, and it's bringing the cake."], ["🧦", "It had lost a sock!", "It's a very long serpent with no feet, so nobody likes to ask what the sock is for."], ["🎵", "The music was too loud!", "It has been trying to get to sleep since 1742. The city will turn it down after nine."]];
function spEnd(won) {
  const G = sp, S = save.serpent; if (!G || G.over) return; G.over = won ? "won" : "lost"; G.padLock = true; G.haz = []; G.shots = []; G.lunge = null; G.push = 0; Object.assign(spIn, { keys: {}, down: false, pad: null }); $("atlpad").classList.remove("splive"); $("atlpad").classList.add("spover"); spButtons(); $("spfx").querySelectorAll(".fopop").forEach(p => p.remove());
  if (won) { const secs = Math.round(G.t); G.secs = secs; G.was = S.best[S.level]; G.record = !G.was || secs < G.was; if (G.record) S.best[S.level] = secs; G.why = lbAny(SP_WHY); store(); spPop(430, 236, `${G.why[0]} ${G.why[1]}`, "tip"); $("spfx").insertAdjacentHTML("beforeend", bits(12, i => `<i class="heart" style="left:${90 + i * 62}px;top:${220 + i % 3 * 40}px;animation-delay:${(i * .12).toFixed(2)}s">💖</i>`)); tune([[392, 1], [523, 1], [659, 1], [784, 1], [1047, 4]], .14, "square", .05); }
  else { spPop(430, 236, "POP!", "big"); tune([[523, 1], [392, 1], [330, 1], [262, 3]], .14, "triangle", .07); }
  spDraw(); if (recSilent) spCard(); else setTimeout(() => { if (sp === G) spCard(); }, won ? 3400 : 1900);
}
function spCard() {
  const G = sp, lost = G.T[2] - G.dome, stars = lost < 2 ? 3 : lost <= G.T[2] / 2 ? 2 : 1, name = esc(atlName()), again = `<button class="big go" data-spgo>🐍 ${G.over === "won" ? "Play again" : "Blow up another one"}</button>`; $("spfx").innerHTML = "";
  $("spcard").innerHTML = `<div class="focard">${G.over === "won" ? `<b>🏛️ You saved ${name}!</b><strong>${"⭐".repeat(stars)}<s>${"⭐".repeat(3 - stars)}</s></strong><span>${G.why[1]} ${G.why[2]}</span><span>It took ${G.secs} seconds.${G.record ? G.was ? ` 🏆 A new record! It was ${G.was}.` : " 🏆 That's the record to beat!" : ` 🏆 Your record is ${G.was}.`}</span>${again}` : `<b>🫧 The dome popped!</b><span>Everybody in ${name} is fine. They can all swim, and they keep a spare dome in the cupboard.</span><span>${lbAny(["Get to the red circle when it lunges and it bonks its nose.", "Pop the ink before it lands, or catch it on the cannon.", "Call your sea creatures when the bar is full. They clear everything away."])}</span>${again}`}</div>`;
  whenQuiet($("spcard"), G);
}

// --- Mouse, finger and keys (a controller is in pad.js), and the tab -----------------------------------------------------------------------------------------
const spPoint = e => { const r = $("atlpad").getBoundingClientRect(); spIn.x = (e.clientX - r.left) / r.width * 860; spIn.y = (e.clientY - r.top) / r.height * 480; };
$("atlpad").addEventListener("pointermove", e => { if (spLive()) spPoint(e); });
$("atlpad").addEventListener("pointerdown", e => { if (!spLive() || e.button > 0 || e.target.closest("button")) return; e.preventDefault(); spPoint(e); spIn.down = true; });
for (const t of ["pointerup", "pointercancel", "blur"]) addEventListener(t, () => { spIn.down = false; if (t === "blur") spIn.keys = {}; });
addEventListener("keydown", e => {
  if (!spLive() || e.target.closest?.("input, dialog")) return; const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (k === "f" || k === "Enter" || k === "ArrowUp" || k === "w") { e.preventDefault(); if (!e.repeat) spHelp(); } else if (SB_KEYS.includes(k)) { e.preventDefault(); spIn.keys[k] = true; }
});
addEventListener("keyup", e => { delete spIn.keys[e.key.length === 1 ? e.key.toLowerCase() : e.key]; });
function spPanel() {
  const S = save.serpent;
  return atlGo() + `<p class="ptip">A sea serpent keeps attacking ${esc(atlName())}! Hit its glowing scales with the pearl cannon before the dome pops.</p><h3>How bad is it?</h3><div class="opts sopts">${Object.entries(SP_LEVEL).map(([v, T]) => `<button class="opt sopt${S.level === v ? " on" : ""}" data-splevel="${v}"><span class="pthumb sthumb gbthumb"><span class="fotough">${T[1]}</span></span><span class="scenename">${T[0]}${S.best[v] ? ` 🏆 ${S.best[v]}s` : ""}</span></button>`).join("")}</div>
    <h3>What colour is it?</h3><div class="strow">${Object.entries(SP_COL).map(([v, o]) => btBtn(`data-spcol="${v}"`, S.col === v, `<svg viewBox="-86 -76 166 130">${spHead(o[1], o[2], "cross", .5)}</svg>`, o[0])).join("")}</div>
    <h3>How to play</h3><ul class="sbhow"><li>🖱️ Point at what you want to hit and hold the button. 👆 On a tablet, hold and drag. ⌨️ Arrow keys move, space fires, up calls for help. 🎮 The stick moves the cannon, hold ${padName("a")} to fire, ${padName("rt")} calls for help.</li><li>When a red circle appears on the dome it's about to lunge. Get the cannon there and it bonks its nose.</li><li>Pop ink and jellyfish before they land, or catch them on the cannon.</li><li>Hits fill up <b>Call for help</b>: the sea creatures you've made in the Fish Shop come to the rescue.</li></ul>`;
}
// Taps on the stage and in the panel; true if it was for the game.
function spClick(d) {
  if ("spgo" in d) { if (spLive()) { spStop(); render(); } else { const t = Object.keys(AREAS.Atlantis.tabs).find(k => AREAS.Atlantis.tabs[k] === "atlsea"); if (tab !== t) { tab = t; render(); } spStart(); } }
  else if ("spcall" in d) spHelp(); else if (d.splevel) { save.serpent.level = d.splevel; store(); render(); } else if (d.spcol) { save.serpent.col = d.spcol; store(); render(); } else return false; return true;
}
