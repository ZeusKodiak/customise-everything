// The Farm's jobs, on its 👩‍🌾 Jobs tabs: growing a crop the way it's really done (plough, sow, water, harvest), milking the cows, shearing the
// sheep and collecting the eggs. They look the way they were made in farm.js. No job can be lost, and nobody gets hurt.
// save.farmwork = { grow (the crop being grown), times: { [job]: how many }, best: { [job]: the most }, grown: { [crop]: how many ever } }. The names here start with fj or FJ.
save.farmwork = { grow: save.farm.c0, ...save.farmwork }; for (const k of ["times", "best", "grown"]) save.farmwork[k] = { ...save.farmwork[k] }; if (!FM_CROP[save.farmwork.grow]) save.farmwork.grow = "wheat";
const FJ_JOB = {   // its tab's panel: [name, picture, the button, what to do, how it's really done]
  crop: ["Grow crops", "🚜", "Start growing!", "Drive over the whole field to plough it. Then drop the seeds, water the plants, and gather everything in.", "Ploughing turns the soil over and buries the weeds, so seeds can push their roots down."],
  milk: ["Milk the cows", "🥛", "Start milking!", "Squeeze one side, then the other: left, right, left, right. If the cow lifts her leg, wait!", "Most farms use milking machines now. One cow can give over 40 pints a day!"],
  shear: ["Shear the sheep", "🐑", "Start shearing!", "Rub the clippers over the wool to take it off. Or stop half way, for a silly haircut.", "It's a haircut, so it doesn't hurt. Sheep need one every summer or they get too hot."],
  egg: ["Collect the eggs", "🥚", "Start collecting!", "Move the basket to catch the eggs. Golden ones count as 5. Not everything that falls is an egg!", "A hen lays about one egg a day. Eggs from the shops won't hatch, even if you sit on them."] };
let fj = null; const fjIn = { keys: {}, pad: null, x: null, y: null, press: "" };
const fjJob = () => ({ fjcrop: "crop", fjmilk: "milk", fjshear: "shear", fjegg: "egg" })[area === "Farm" ? AREAS.Farm.tabs[tab] : ""] || "", fjTab = () => !!fjJob(), fjLive = () => !!fj && !fj.over;
const fjQ = s => $("fmart").querySelector(s), fjPut = (e, x, y, s = 1, f = 1, r = 0) => e?.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s * f} ${s}) rotate(${r.toFixed(1)})`);
function fjPop(text, cls = "", x = 430, y = 200) { if (fj?.blind) return; const p = document.createElement("b"); p.className = "fopop " + cls; if (cls) $("fjfx").querySelectorAll(".fopop." + cls).forEach(o => o.remove()); p.style.cssText = `left:${cls ? 430 : Math.max(110, Math.min(750, x))}px;top:${cls === "tip" ? 452 : Math.max(110, y)}px`; p.textContent = text; $("fjfx").append(p); setTimeout(() => p.remove(), cls === "tip" ? 3400 : 1200); }

// --- Starting, stopping, and moving whatever's in your hand -------------------------------------------------------------------------------------------------------------
function fjStop() { if (!fj) return; cancelAnimationFrame(fj.raf); fj = null; Object.assign(fjIn, { keys: {}, pad: null, x: null, y: null, press: "" }); $("frpad").classList.remove("fjlive"); for (const id of ["fjfx", "fjhud", "fjcard"]) $(id).innerHTML = ""; }
const fjRest = () => { if (fj && (area !== "Farm" || fjJob() !== fj.job || fj.job === "crop" && fj.k !== save.farmwork.grow)) fjStop(); if (area !== "Farm") { $("fmart").innerHTML = ""; $("fjcard").innerHTML = ""; } };   // game.js's draw
function fjStart() {
  const job = fjJob() || "crop"; fjStop(); document.activeElement?.blur?.();
  fj = { job, t: 0, last: 0, raf: 0, x: 430, y: 330, face: 1, step: 0, wait: 0, k: save.farmwork.grow, say: 0, ...FJ_NEW[job]() };
  $("frpad").classList.add("fjlive"); $("nametag").textContent = ""; $("fjcard").innerHTML = ""; fjPaint(); fjHud(); fjButtons(); fjPop({ crop: "🚜 Drive over the whole field!", milk: "Left, right, left, right!", shear: "Rub the wool off!", egg: "Catch the eggs!" }[job], "tip");
  tune([[523, 1], [659, 1], [784, 1], [1047, 2]], .1, "square", .035); fjStep(0); if (!recSilent) fj.raf = requestAnimationFrame(fjLoop);
}
const fjLoop = now => { const G = fj; if (!G) return; fjStep(Math.min(.05, G.last ? (now - G.last) / 1000 : 0)); G.last = now; if (fj === G) G.raf = requestAnimationFrame(fjLoop); };
const fjGoText = () => fjLive() ? "🏳️ Stop" : `${FJ_JOB[fjJob() || "crop"][1]} ${FJ_JOB[fjJob() || "crop"][2]}`, fjButtons = () => document.querySelectorAll("#options [data-fjgo]").forEach(b => { b.textContent = fjGoText(); b.classList.toggle("fofire", fjLive()); });
function fjMove(dt, fast, [l, t, r, b]) {   // towards the pointer, or the way the keys or the stick say. Gives back how far it went
  const G = fj, K = fjIn.keys, on = (...k) => k.some(x => K[x]) ? 1 : 0; let vx = fjIn.pad ? fjIn.pad.vx : on("ArrowRight", "d") - on("ArrowLeft", "a"), vy = fjIn.pad ? fjIn.pad.vy : on("ArrowDown", "s") - on("ArrowUp", "w"), x = G.x, y = G.y;
  if (vx || vy) { fjIn.x = null; const d = Math.max(1, Math.hypot(vx, vy)); x += vx / d * fast * dt; y += vy / d * fast * dt; } else if (fjIn.x !== null) { const dx = fjIn.x - x, dy = fjIn.y - y, d = Math.hypot(dx, dy), go = Math.min(d, fast * 1.6 * dt); if (d > 2) { x += dx / d * go; y += dy / d * go; } }
  x = Math.max(l, Math.min(r, x)); y = Math.max(t, Math.min(b, y)); const far = Math.hypot(x - G.x, y - G.y); if (Math.abs(x - G.x) > .6) G.face = x < G.x ? -1 : 1; G.x = x; G.y = y; return far;
}
function fjStep(dt) { const G = fj; if (!G || G.over) return; G.t += dt; if (G.wait > 0) { G.wait -= dt; fjIn.press = ""; if (G.fly) { fjFly(G, dt); if (!G.blind) FJ_DRAW.shear(G); } if (G.wait <= 0) G.then?.(); } else FJ_STEP[G.job](G, dt); if (fj === G && !G.over) { fjIn.press = ""; if (!G.blind) FJ_DRAW[G.job](G); } }
const fjPause = (secs, then) => { fj.wait = secs; fj.then = then; };
const fjGround = (extra = "") => { const T = SEASONS[save.town.season]; return `${fmRain}<g transform="scale(.5)">${pgSkyArt({ sky: fmSky() })}</g><g transform="translate(0 -110)">${fmHills(T)}</g>${extra}`; };
const fjPaint = () => { const job = fj?.job || fjJob(); $("fmart").innerHTML = `<svg viewBox="0 0 860 480" width="860" height="480">${FJ_ART[job](fj || FJ_NEW[job]())}</svg>`; };

// --- Growing a crop: 3 rows. Plough (30 bits of ground), sow (18 seeds), grow (water, weeds and crows), harvest -----------------------------------------------------------
const FJ_STEPS = [["🚜", "Plough"], ["🌱", "Sow"], ["💧", "Grow"], ["🧺", "Harvest"]], FJ_ROW = [262, 346, 430], fjSpot = i => [130 + i % 6 * 120, FJ_ROW[i / 6 | 0]], fjCell = i => [80 + i % 10 * 78, FJ_ROW[i / 10 | 0]];
const fjCan = `<path d="M-30,-20 H26 L20,26 H-24Z" fill="#4aa8e0" ${fmO()}/><path d="M-28,-6 L-62,-22 L-66,-12 L-26,14" fill="#4aa8e0" ${fmO()}/><path d="M-72,-26 L-56,-32 L-60,-4 L-76,-8Z" fill="#8ad0f8" ${fmO(3)}/><path d="M-22,-20 q24,-34 44,0" fill="none" ${fmO(8)}/><path d="M24,-10 q30,4 -2,28" fill="none" ${fmO(6)}/>`;
const fjWeed = `<path d="M0,4 q-16,-10 -20,-28 q16,4 20,22 q-4,-24 4,-38 q12,16 2,36 q8,-16 22,-16 q-4,18 -22,24Z" fill="#7a9a2a" ${fmO(3)}/><circle cx="4" cy="-38" r="6" fill="#ffe04a" ${fmO(2.5)}/>`;
const fjCrow = `<path d="M-6,-8 V0 M6,-8 V0" ${fmO(4, "#f09a2c")}/><path d="M-40,-20 L-14,-34 Q-6,-46 12,-44 Q26,-42 24,-26 Q18,-6 -4,-6 Q-20,-8 -40,-20Z" fill="#2e2a48" ${fmO(3)}/><path d="M22,-38 L40,-32 L22,-28Z" fill="#ffb02a" ${fmO(3)}/><circle cx="14" cy="-34" r="5" fill="#fff"/><circle cx="16" cy="-34" r="2.500" fill="#1a1430"/>`;
const fjHook = { plough: `<path d="M-30,-22 H-88" ${fmO(8)}/><path d="M-70,-24 q-4,20 -18,24 M-88,-24 q-4,20 -18,24" fill="none" ${fmO(8, "#8a94a8")}/>`, drill: `<path d="M-30,-22 H-70" ${fmO(8)}/><path d="M-118,-56 H-62 L-72,-22 H-108Z" fill="#ffcf3a" ${fmO()}/><path d="M-90,-22 V-4" ${fmO(8)}/>${fmWheel(-104, 11)}`, harvest: `<path d="M-30,-22 H-66" ${fmO(8)}/><path d="M-150,-58 H-62 L-70,-14 H-142Z" fill="#a8703f" ${fmO()}/><path d="M-148,-42 H-66 M-145,-28 H-68" stroke="#7a4a24" stroke-width="4"/>${fmWheel(-108, 14)}<g data-m="load"></g>` };
const FJ_NEW = { crop: () => ({ x: 60, y: FJ_ROW[0], cells: Array(30).fill(false), left: 30, spots: Array.from({ length: 18 }, () => ({ st: 0, wet: 0, grow: 0 })), row: 0, missed: 0, bad: [], next: 3, giant: Math.random() * 18 | 0, got: 0, shooed: 0 }),
  milk: () => ({ cow: 0, n: 0, spill: 0, side: "", kick: 2.6, up: 0, warn: 0, jet: 0, jetSide: "l", streak: 0 }), shear: () => ({ sheep: 0, off: new Set(), wool: 0, x: 620, y: 240, sx: 0, fly: [], lazy: 0, hop: 0, buzz: 0 }), egg: () => ({ x: 430, y: 430, left: 45, score: 0, eggs: 0, gold: 0, plop: 0, missed: 0, fall: [], chicks: [], next: .8, lay: [0, 0, 0, 0, 0] }) };
const FJ_ART = {}, FJ_STEP = {}, FJ_DRAW = {};
FJ_ART.crop = G => { const k = G.k || save.farmwork.grow, S = fj ? G.step : -1;
  return fjGround(`<path d="M0,206 H860 V480 H0Z" fill="#8c6238"/><path d="M0,206 H860" ${fmO(5, "#6a4826")}/>${bits(46, i => `<path d="M${20 + i * 61 % 820},${236 + i * 43 % 222} q-4,-12 -9,-14 m9,14 v-18 m0,18 q4,-12 9,-14" fill="none" ${fmO(4, i % 3 ? "#7a9a3a" : "#c8a85a")}/>`)}${bits(30, i => { const [x, y] = fjCell(i); return `<g data-cell="${i}" style="${S > 0 || S < 0 || G.cells[i] ? "" : "display:none"}"><rect x="${x - 40}" y="${y - 30}" width="80" height="56" fill="#6a4424"/><path d="M${x - 40},${y - 18} h80 M${x - 40},${y} h80 M${x - 40},${y + 18} h80" stroke="#4e3018" stroke-width="7"/></g>`; })}`) +
    (save.farm.scare === "none" ? "" : fmAt(812, 222, .72, FM_SCARE[save.farm.scare][1]())) + bits(18, i => { const [x, y] = fjSpot(i); return `<g transform="translate(${x} ${y + 14})"><ellipse data-hole="${i}" rx="22" ry="8" fill="#3a2210" ${S === 1 ? "" : 'style="display:none"'}/><g data-spot="${i}">${S < 0 ? fmPlant(k, 3) : ""}</g></g>`; }) + `<g data-m="bad"></g><g data-m="drops"></g><g data-m="drive">${S < 0 ? "" : fjHauler(S)}</g>`; };
const fjHauler = s => s === 2 ? fjCan : fjHook[["plough", "drill", "", "harvest"][s]] + fmTrac(save.farm);
function fjGrow(i) { const G = fj, s = G.spots[i], e = fjQ(`[data-spot="${i}"]`); if (e) { e.innerHTML = fmPlant(G.k, s.st); e.setAttribute("transform", `scale(${s.st === 3 && i === G.giant ? 1.9 : 1.200})`); foAgain(e, "fjup"); } }
function fjNext(text) { const G = fj; G.step++; fjPause(1.3, () => { fjPaint(); G.spots.forEach((s, i) => s.st && fjGrow(i)); fjHud(); fjPop(text, "tip"); if (G.step === 1) { G.x = -40; G.row = 0; } else { G.x = 430; G.y = 346; } fjIn.x = null; }); fjPop(["", "All ploughed!", "All planted!", "All grown!"][G.step], "big"); tune([[523, 1], [659, 1], [784, 2]], .1, "triangle", .08); }
FJ_STEP.crop = (G, dt) => {
  if (G.step === 0) {
    if (fjMove(dt, 330, [50, 240, 810, 440])) G.cells.forEach((c, i) => { const [x, y] = fjCell(i); if (!c && Math.abs(x - G.x) < 50 && Math.abs(y - G.y) < 42) { G.cells[i] = true; G.left--; const e = fjQ(`[data-cell="${i}"]`); if (e) e.style.display = ""; tune([[110 + i * 4, .5]], .06, "sawtooth", .03); } });
    if (!G.left) fjNext("Press when the seeds are over a hole!");
  } else if (G.step === 1) {
    G.face = 1; G.x += 190 * dt; G.y = FJ_ROW[G.row]; const row = G.spots.slice(G.row * 6, G.row * 6 + 6);
    if (fjIn.press) { const at = G.x - 90, n = row.findIndex((s, i) => !s.st && Math.abs(fjSpot(i)[0] - at) < 46), i = G.row * 6 + n; if (n >= 0) { G.spots[i].st = 1; fjGrow(i); const h = fjQ(`[data-hole="${i}"]`); if (h) h.style.display = "none"; tune([[659, .5], [880, 1]], .06, "triangle", .07); } else if (at > 0) { G.missed++; fjPop(lbAny(["A bird had that one!", "Missed the hole!", "That one bounced!"]), "", at, G.y - 60); tune([[220, .6], [196, 1]], .07, "sine", .07); } }
    if (G.spots.every(s => s.st)) return fjNext("Move the can to water them. Pull up weeds and shoo the crows!");
    if (G.x > 1000 || row.every(s => s.st)) { do G.row = (G.row + 1) % 3; while (G.spots.slice(G.row * 6, G.row * 6 + 6).every(s => s.st)); G.x = -40; }
  } else if (G.step === 2) {
    fjMove(dt, 460, [40, 150, 830, 440]); const wx = G.x - 66, wy = G.y + 40; G.pour = false;
    if (G.t > G.next && G.spots.some(s => s.st < 3)) { G.next = G.t + (save.farm.scare === "none" ? 2.6 : 4.2); const free = G.spots.map((s, i) => i).filter(i => G.spots[i].st < 3 && !G.bad.some(b => b.i === i)); if (free.length && G.bad.length < 4) G.bad.push({ i: lbAny(free), kind: G.bad.length % 2 || Math.random() < .4 ? "crow" : "weed", held: 0 }); }
    G.bad = G.bad.filter(b => { const [x, y] = fjSpot(b.i); if (Math.hypot(x - wx, y - wy) < 62 || Math.hypot(x - G.x, y - G.y) < 56) b.held += dt; if (b.held < .28) return true; G.shooed++; fjPop(b.kind === "crow" ? lbAny(["CAW! Rude!", "Flap flap flap!", "Shoo!"]) : lbAny(["POP! Got it!", "Out you come!", "Weed gone!"]), "", x, y - 60); tune(b.kind === "crow" ? [[392, .4], [330, .8]] : [[330, .4], [587, .8]], .07, "square", .035); return false; });
    G.spots.forEach((s, i) => { if (s.st === 3) return; const [x, y] = fjSpot(i); if (s.grow > 0) { s.grow -= dt; if (s.grow <= 0) { s.st++; s.wet = 0; fjGrow(i); tune([[440 + s.st * 110, .5], [660 + s.st * 110, 1]], .06, "triangle", .05); } } else if (Math.abs(x - wx) < 64 && Math.abs(y - wy) < 52) { G.pour = true; if (!G.bad.some(b => b.i === i)) { s.wet += dt * 2.6; if (s.wet >= 1) s.grow = .9; } } });
    if (G.spots.every(s => s.st === 3)) { G.bad = []; fjNext(`Drive over the ${FM_CROP[G.k][4]} to bring them in!`); }
  } else {
    fjMove(dt, 330, [50, 240, 810, 440]); G.spots.forEach((s, i) => { const [x, y] = fjSpot(i); if (s.st === 3 && Math.abs(x - G.x) < 54 && Math.abs(y - G.y) < 44) { s.st = 0; G.got++; const e = fjQ(`[data-spot="${i}"]`); if (e) e.innerHTML = ""; if (i === G.giant) { fjPop("A GIANT ONE!", "big"); tune([[523, 1], [784, 1], [1047, 2]], .09, "square", .05); } else tune([[523 + G.got * 22, .7]], .07, "triangle", .08); const L = fjQ('[data-m="load"]'); if (L) L.innerHTML = bits(Math.min(9, G.got / 2 | 0), j => fmAt(-134 + j % 5 * 15, -52 - (j / 5 | 0) * 12, .5, FM_CROP[G.k][1]())); fjHud(); } });
    if (G.got === 18) fjEnd();
  }
};
FJ_DRAW.crop = G => {
  const bob = G.step === 2 ? 0 : Math.sin(G.t * 26) * 1.2; fjPut(fjQ('[data-m="drive"]'), G.x, G.y + (G.step === 2 ? 0 : 24) + bob, G.step === 2 ? 1 : .95, G.step === 2 ? 1 : G.face, G.step === 2 && G.pour ? -16 : 0);
  if (G.step !== 2) return; const b = fjQ('[data-m="bad"]'), d = fjQ('[data-m="drops"]'); if (!b) return;
  b.innerHTML = G.bad.map(o => { const [x, y] = fjSpot(o.i); return fmAt(x + (o.kind === "crow" ? 0 : 26), y + 18 - (o.kind === "crow" ? 14 + Math.abs(Math.sin(G.t * 5)) * 5 : 0), 1, o.kind === "crow" ? fjCrow : fjWeed); }).join("");
  d.innerHTML = G.spots.map((s, i) => { if (s.st === 3 || s.grow > 0) return ""; const [x, y] = fjSpot(i); return `<g transform="translate(${x} ${(y - 52 + Math.sin(G.t * 3 + i) * 3).toFixed(1)}) scale(.8)"><circle r="19" fill="#fff" ${fmO(3)}/><path d="M0,-13 Q12,2 8,8 Q0,15 -8,8 Q-12,2 0,-13Z" fill="#4ab0f0" opacity="${(1 - s.wet * .8).toFixed(2)}"/></g>`; }).join("") + (G.pour ? bits(7, i => `<path d="M${(G.x - 84 + i * 6).toFixed(0)},${(G.y + 6 + (G.t * 190 + i * 23) % 60).toFixed(0)} l-3,10" ${fmO(4, "#6ac0f8")}/>`) : "");
};

// --- Milking: three cows, a bucket each. l and r in turn; not while her leg's up -------------------------------------------------------------------------------------------
const FJ_FULL = 14, FJ_COWS = ["Daisy", "Buttercup", "Moo-na", "Lady Moosalot", "Milkshake", "Pat", "Moodini", "Clover", "Cowabunga", "Doris"], fjTeat = { l: 384, r: 456 };
const fjCow = n => { const p = save.farm; return n === 1 ? { ...p, cow: p.cow2, cow2: p.cow } : n === 2 ? { ...p, cowp: p.cowp === "spots" ? "patches" : "spots", cowh: p.cowh === "none" ? "flower" : "none" } : p; };
FJ_ART.milk = G => fjGround(`<path d="M0,250 H860 V480 H0Z" fill="#c89a5a"/><path d="M0,250 H860" ${fmO(5, "#8a6434")}/>${bits(34, i => `<path d="M${i * 61 % 850},${272 + i * 37 % 200} l22,-7" ${fmO(4, "#e8c65a")}/>`)}<path d="M0,0 H860 V250 H0Z" fill="#9a5a34"/>${bits(11, i => `<path d="M${i * 82},0 V250" ${fmO(5, "#7a4426")}/>`)}<rect x="40" y="70" width="110" height="90" fill="#a8e0f8" ${fmO(6)}/><path d="M95,70 V160 M40,115 H150" ${fmO(5)}/>`) +
  `<g data-m="cow" transform="translate(420 470) scale(2.5)">${fmCow(fjCow(G.cow), { big: true })}</g>${["l", "r"].map(s => `<g data-teat="${s}" transform="translate(${fjTeat[s]} 380)"><path d="M-15,-14 Q-15,26 0,30 Q15,26 15,-14Z" fill="#ff9ab0" ${fmO()}/></g>`).join("")}<g data-m="jet"></g>
  <g transform="translate(420 474)"><path d="M-78,-58 q78,-34 156,0" fill="none" ${fmO(5)}/><ellipse cy="-58" rx="80" ry="13" fill="#7a8498" ${fmO()}/><g data-m="milk"></g><path d="M-80,-58 L-62,0 H62 L80,-58 Q0,-36 -80,-58Z" fill="#b8c2d4" ${fmO()}/><path d="M-70,-30 Q0,-12 70,-30" fill="none" ${fmO(4, "#8a94a8")}/></g><g data-m="ask"></g>`;
FJ_STEP.milk = (G, dt) => {
  G.jet = Math.max(0, G.jet - dt); G.kick -= dt; if (G.kick < 0 && !G.up && !G.warn) { G.warn = .9; fjPop("Watch her leg!", "tip"); fmNoise("cow"); }
  if (G.warn > 0) { G.warn -= dt; if (G.warn <= 0) { G.warn = 0; G.up = 1.2; } } else if (G.up > 0) { G.up -= dt; if (G.up <= 0) { G.up = 0; G.kick = 4 + Math.random() * 3; } }
  let p = fjIn.press; if (!p) return; if (p === "go") p = G.side === "l" ? "r" : "l";
  if (G.up > .95) return;   // a moment to stop in
  if (G.up > 0) { G.spill++; G.n = Math.max(0, G.n - 2); fjPop(lbAny(["SPLOSH!", "All over your boots!", "She kicked the bucket!"]), "big"); tune([[196, .6], [147, 1]], .08, "sawtooth", .04); G.up = 0; G.kick = 4 + Math.random() * 3; }
  else if (p === G.side) { G.streak = 0; if (!(G.say > G.t)) { G.say = G.t + 1.2; fjPop("Now the other one!", "", fjTeat[p], 330); } G.jet = .1; G.jetSide = p; tune([[300, .4]], .05, "sine", .05); }
  else { G.side = p; G.n++; G.streak++; G.jet = .2; G.jetSide = p; tune([[p === "l" ? 523 : 659, .5]], .06, "sine", .1); if (G.n >= FJ_FULL) { fjPop(["That's one bucket!", "Two buckets!", "Three buckets!"][G.cow], "big"); tune([[523, 1], [659, 1], [784, 1], [1047, 2]], .09, "triangle", .08); fjHud(); FJ_DRAW.milk(G); return fjPause(1.4, () => { if (G.cow === 2) return fjEnd(); G.cow++; G.n = 0; G.side = ""; G.kick = 1.8 + Math.random() * 1.6; fjPaint(); fjHud(); fjPop(`Next: ${G.names[G.cow]}!`, "tip"); }); } }
  fjHud();
};
FJ_DRAW.milk = G => {
  const c = FM_MILK[save.farm.milk][1], h = G.n / FJ_FULL, wob = G.warn > 0 ? Math.sin(G.t * 40) * 1.5 : 0; fjQ('[data-m="cow"]')?.setAttribute("transform", `translate(${420 + wob} 470) scale(2.5) rotate(${G.up > 0 ? -2 : 0})`);
  for (const s of ["l", "r"]) fjQ(`[data-teat="${s}"]`)?.setAttribute("transform", `translate(${fjTeat[s]} 380) scale(${G.jet > 0 && G.jetSide === s ? ".8 1.4" : "1 1"})`);
  const m = fjQ('[data-m="milk"]'); if (m) m.innerHTML = G.n ? `<ellipse cy="${(-46 - h * 12).toFixed(0)}" rx="${(56 + h * 20).toFixed(0)}" ry="${(7 + h * 4).toFixed(0)}" fill="${c}"/>` : ""; const j = fjQ('[data-m="jet"]'); if (j) j.innerHTML = G.jet > 0 ? `<path d="M${fjTeat[G.jetSide]},414 L${G.jetSide === "l" ? 404 : 438},424" ${fmO(11)}/><path d="M${fjTeat[G.jetSide]},412 L${G.jetSide === "l" ? 404 : 438},426" stroke="${c.startsWith("url") ? "#ff9ac0" : c}" stroke-width="7" stroke-linecap="round"/>` : "";
  const a = fjQ('[data-m="ask"]'), n = G.up > 0 || G.warn > 0 ? "stop" : G.side === "l" ? "r" : "l"; if (a && G.asked !== n) { G.asked = n; a.innerHTML = n === "stop" ? `<g transform="translate(420 300)"><rect x="-92" y="-26" width="184" height="52" rx="26" fill="#e0444a" ${fmO()}/><text y="11" text-anchor="middle" font-size="30" font-weight="900" fill="#fff">✋ Wait!</text></g>` : `<g transform="translate(${n === "l" ? 316 : 524} 392)"><circle r="27" fill="#ffd54a" ${fmO()}/><path d="${n === "l" ? "M-12,-12 L12,0 L-12,12Z" : "M12,-12 L-12,0 L12,12Z"}" fill="#2a2550"/></g>`; }
};

// --- Shearing: three sheep, 36 puffs each -----------------------------------------------------------------------------------------------------------------------------------
const FJ_SHEEP = ["Woolly Jumper", "Baa-bara", "Lambert", "Shearlock", "Ewe-nice", "Fluffbucket", "Ramsbottom", "Curly", "Baa-rry", "Dolly Mixture"], FJ_BIG = 2.3, fjShp = n => { const p = save.farm; return n === 1 ? { ...p, shph: p.shph === "none" ? "bow" : "none" } : n === 2 ? { ...p, shp: p.shp === "grey" ? "cream" : "grey" } : p; };
const FJ_LOOK = ["\"I feel a bit of a breeze.\"", "\"Don't look at me!\"", "\"Do I look faster? I feel faster.\"", "\"My ears are cold.\"", "\"Same again next year, please.\""], FJ_SILLY = ["\"Is it meant to look like this?\"", "\"I asked for a trim!\"", "\"It's called fashion.\"", "\"Everyone will want one.\""];
FJ_ART.shear = G => fjGround(`<path d="M0,268 H860 V480 H0Z" fill="#d8b070"/><path d="M0,268 H860" ${fmO(5, "#8a6434")}/><path d="M0,226 H860 M0,190 H860" ${fmO(13)}/><path d="M0,226 H860 M0,190 H860" stroke="#fff4e0" stroke-width="7"/>${bits(8, i => `<rect x="${i * 120 + 6}" y="162" width="16" height="108" rx="4" fill="#fff4e0" ${fmO()}/>`)}`) + `<g data-m="sheep" transform="translate(390 458) scale(${FJ_BIG})">${fmSheep(fjShp(G.sheep), { off: G.off, cold: G.cold })}</g><g data-m="fly"></g><g data-m="clip" ${fj ? "" : 'style="display:none"'}><path d="M6,-14 H64 Q76,0 64,14 H6Z" fill="#e0444a" ${fmO()}/><path d="M8,-18 H-12 V18 H8Z" fill="#c8d0dc" ${fmO()}/><path d="M-12,-15 l-12,3 l12,3 l-12,3 l12,3 l-12,3 l12,3 l-12,3 l12,3 l-12,3 l12,3" fill="#fff" ${fmO(3)}/><path d="M70,0 q40,4 50,60" fill="none" ${fmO(6)}/></g>`;
function fjShorn(silly) {
  const G = fj, n = G.off.size; G.wool += n; G.cold = !silly; if (silly) G.silly = (G.silly || 0) + 1; G.wait = 2.6; fjPaint(); fjHud(); fjPop(silly ? "What a haircut!" : "All off!", "big"); const e = fjQ('[data-m="sheep"]'); if (e) e.classList.add("fjup"); fjPop(lbAny(silly ? FJ_SILLY : FJ_LOOK), "tip"); fmNoise("sheep");
  fjPause(2.6, () => { if (G.sheep === 2) return fjEnd(); G.sheep++; G.off = new Set(); G.cold = false; G.fly = []; G.sx = 0; fjPaint(); fjHud(); fjPop(`Next: ${G.names[G.sheep]}!`, "tip"); });
}
const fjFly = (G, dt) => { for (const f of G.fly) { f.x += f.vx * dt; f.vy += 560 * dt; f.y = Math.min(466, f.y + f.vy * dt); if (f.y >= 466) f.vx = 0; } };
FJ_STEP.shear = (G, dt) => {
  const far = fjMove(dt, 520, [60, 40, 800, 440]); G.hop -= dt; if (G.hop < 0) { G.hop = 5 + Math.random() * 3; G.to = (Math.random() * 2 - 1) * 90; if (G.t > 2) fmNoise("sheep"); } G.sx += ((G.to || 0) - G.sx) * Math.min(1, dt * 2);
  G.moved = far > 0 ? .25 : Math.max(0, (G.moved || 0) - dt); if (G.moved > 0) FM_PUFF.forEach(([x, y], i) => { const px = 390 + G.sx + x * FJ_BIG, py = 458 + y * FJ_BIG; if (!G.off.has(i) && Math.hypot(px - G.x, py - G.y) < 48) { G.off.add(i); if (!G.blind) $("fmart").querySelectorAll(`[data-puff="${i}"]`).forEach(e => e.remove()); G.fly.push({ x: px, y: py, vx: (Math.random() - .5) * 240, vy: -160, c: FM_WOOL[fjShp(G.sheep).shpw][1](fmC(fjShp(G.sheep).shp), i, x, y)[0] }); tune([[180 + i * 3, .5]], .05, "sawtooth", .03); fjHud(); } });
  fjFly(G, dt);
  if (G.off.size === FM_PUFF.length) fjShorn(false); else if (fjIn.press === "enough" && G.off.size >= 12) fjShorn(true);
};
FJ_DRAW.shear = G => { fjPut(fjQ('[data-m="sheep"]'), 390 + G.sx, 458, FJ_BIG); fjPut(fjQ('[data-m="clip"]'), G.x + (G.moved > 0 ? Math.sin(G.t * 60) * 1.5 : 0), G.y, 1); const f = fjQ('[data-m="fly"]'); if (f) f.innerHTML = G.fly.slice(-40).map(o => `<circle cx="${o.x.toFixed(0)}" cy="${o.y.toFixed(0)}" r="17" fill="${o.c}" ${fmO(3, shade(o.c, .74))}/>`).join(""); };

// --- Eggs: 45 seconds, five hens on a perch ----------------------------------------------------------------------------------------------------------------------------------
const fjHenX = i => 110 + i * 160;
FJ_ART.egg = () => fjGround(`<rect y="0" width="860" height="400" fill="#a8683c"/>${bits(11, i => `<path d="M${i * 82},0 V400" ${fmO(5, "#8a5430")}/>`)}<path d="M0,392 H860 V480 H0Z" fill="#e8c65a"/>${bits(40, i => `<path d="M${i * 47 % 850},${402 + i * 31 % 74} l24,-8" ${fmO(4, "#c9a23a")}/>`)}<path d="M0,182 H860" ${fmO(18)}/><path d="M0,182 H860" stroke="#7a4a24" stroke-width="10"/>`) + bits(5, i => `<g data-hen="${i}" transform="translate(${fjHenX(i)} 176) scale(.95)">${fmHen(save.farm)}</g>`) + `<g data-m="fall"></g><g data-m="basket" transform="translate(430 430)"><path d="M-54,-16 q54,-76 108,0" fill="none" ${fmO(9)}/><path d="M-54,-16 q54,-76 108,0" fill="none" stroke="#a8703f" stroke-width="4"/><g data-m="in"></g><path d="M-62,-18 H62 L48,36 H-48Z" fill="#c98a4a" ${fmO()}/><path d="M-57,0 H57 M-52,18 H52 M-30,-18 l6,54 M0,-18 v54 M30,-18 l-6,54" stroke="#8a5a2a" stroke-width="4"/></g>`;
FJ_STEP.egg = (G, dt) => {
  fjMove(dt, 560, [60, 430, 800, 430]); G.left -= dt; const pace = 1 - G.left / 45;
  if (G.left > 1.5 && G.t > G.next) { G.next = G.t + 1.05 - pace * .4; const i = Math.random() * 5 | 0; if (!G.lay[i]) G.lay[i] = .55; }
  G.lay = G.lay.map((v, i) => { if (!v) return 0; if ((v -= dt) > 0) return v; const r = Math.random(); G.fall.push({ x: fjHenX(i) - 10, y: 190, v: 116 + pace * 90 + Math.random() * 30, k: r < .09 ? "gold" : r < .2 ? "plop" : "egg", r: 0 }); tune([[784, .3], [1047, .4]], .05, "triangle", .04); return 0; });
  G.fall = G.fall.filter(o => { o.y += o.v * dt; o.r += dt * 50; if (o.y > 404 && o.y < 440 && Math.abs(o.x - G.x) < 60) { if (o.k === "plop") { G.plop++; G.score = Math.max(0, G.score - 1); fjPop(lbAny(["That's not an egg!", "Eww!", "PLOP!"]), "", o.x, 340); tune([[196, .5], [131, 1]], .07, "sine", .09); } else { G.eggs++; if (o.k === "gold") G.gold++; G.score += o.k === "gold" ? 5 : 1; if (o.k === "gold") fjPop("GOLD! 5!", "", o.x, 340); tune(o.k === "gold" ? [[784, .5], [1047, .5], [1319, 1]] : [[659, .4], [784, .6]], .06, "triangle", .08); } fjHud(); return false; }
    if (o.y < 452) return true; if (o.k !== "plop") { G.missed++; G.chicks.push({ x: o.x, y: 452, d: o.x < 430 ? -1 : 1, wait: .7, gold: o.k === "gold" }); if (!(G.say > G.t)) { G.say = G.t + 5; fjPop(lbAny(["It hatched!", "Cheep!", "Hello, chick!"]), "", o.x, 380); } tune([[1319, .3], [1568, .5]], .05, "triangle", .04); } return false; });
  for (const c of G.chicks) if (c.wait > 0) c.wait -= dt; else c.x += c.d * 90 * dt; G.chicks = G.chicks.filter(c => c.x > -60 && c.x < 920); const s = Math.ceil(G.left); if (s !== G.sec) { G.sec = s; fjHud(); }
  if (G.left <= 0 && !G.fall.length) fjEnd();
};
const FJ_PLOP = `<path d="M-13,8 Q-16,-4 -4,-6 Q-4,-16 4,-14 Q8,-6 12,-2 Q17,10 4,11 H-6Z" fill="#8a6a44" ${fmO(3)}/><path d="M-6,-1 q6,-4 10,1" fill="none" stroke="#f0e8d8" stroke-width="4" stroke-linecap="round"/>`;
FJ_DRAW.egg = G => { fjPut(fjQ('[data-m="basket"]'), G.x, 430); G.lay.forEach((v, i) => fjPut(fjQ(`[data-hen="${i}"]`), fjHenX(i) + (v ? Math.sin(G.t * 45) * 3 : 0), 176 + (v ? 5 : 0), .95)); const e = save.farm.egg, f = fjQ('[data-m="fall"]'); if (f) f.innerHTML = G.fall.map(o => `<g transform="translate(${o.x.toFixed(0)} ${o.y.toFixed(0)}) rotate(${(o.r % 360).toFixed(0)}) scale(1.150)">${o.k === "plop" ? FJ_PLOP : fmEgg(e, o.k === "gold" ? "#ffcf2a" : "")}</g>`).join("") + G.chicks.map(c => fmAt(Math.round(c.x), 474 - (c.wait > 0 ? 0 : Math.abs(Math.sin(G.t * 12)) * 6), .7, fmPal("chick"), "", c.d)).join("");
  const n = Math.min(10, G.eggs); if (n !== G.shown) { G.shown = n; const b = fjQ('[data-m="in"]'); if (b) b.innerHTML = bits(n, i => fmAt(-42 + i % 5 * 21, -18 - (i / 5 | 0) * 15, .9, fmEgg(e))); } };

// --- The top of the stage, the end of a job, and the card -------------------------------------------------------------------------------------------------------------------
function fjHud() {
  const G = fj; if (!G || G.blind) return; if (!G.names) G.names = shuffle([...(G.job === "milk" ? FJ_COWS : FJ_SHEEP)]);
  const chip = (t, on = false, done = false) => `<span class="fjchip${on ? " on" : ""}${done ? " done" : ""}">${t}</span>`;
  $("fjhud").innerHTML = G.job === "crop" ? FJ_STEPS.map(([p, n], i) => chip(`${i < G.step ? "✓" : p} ${n}`, i === G.step, i < G.step)).join("") : G.job === "milk" ? chip(`🐄 ${G.names[G.cow]}`, true) + chip(`🪣 ${G.cow + 1} of 3`) + chip(`🥛 ${Math.min(100, Math.round(G.n / FJ_FULL * 100))}%`) : G.job === "shear" ? chip(`🐑 ${G.names[G.sheep]}`, true) + chip(`${G.sheep + 1} of 3`) + chip(`🧶 ${G.wool + (G.wait > 0 ? 0 : G.off.size)}`) + (G.off.size >= 12 && !(G.wait > 0) ? `<button class="big" data-fjenough>✂️ That'll do!</button>` : "") : chip(`⏱️ ${Math.max(0, G.sec ?? 45)}`, true) + chip(`🥚 ${G.score}`);
}
function fjEnd() {
  const G = fj, W = save.farmwork, B = W.best; G.over = true; G.padLock = true; Object.assign(fjIn, { keys: {}, pad: null, x: null, press: "" }); $("fjhud").innerHTML = ""; W.times[G.job] = (W.times[G.job] || 0) + 1;
  if (G.job === "crop") { G.score = 18; W.grown[G.k] = (W.grown[G.k] || 0) + 18; G.stars = G.missed < 3 ? 3 : G.missed < 9 ? 2 : 1; } else if (G.job === "milk") { G.score = Math.max(6, 30 - G.spill * 3); G.stars = G.spill < 1 ? 3 : G.spill < 4 ? 2 : 1; } else if (G.job === "shear") { G.score = G.wool; G.stars = 3; } else G.stars = G.score >= 30 ? 3 : G.score >= 15 ? 2 : 1;
  G.was = B[G.job] || 0; if (G.job !== "crop" && G.score > G.was) B[G.job] = G.score; store(); $("frpad").classList.remove("fjlive"); fjButtons(); tune([[523, 1], [659, 1], [784, 1], [1047, 1], [784, 1], [1047, 3]], .11, "square", .045); if (recSilent) fjCard(); else setTimeout(() => { if (fj === G) fjCard(); }, 900);
}
function fjCard() {
  const G = fj, W = save.farmwork, plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`; $("fjfx").innerHTML = ""; const F = FM_CROP[G.k], milk = FM_MILK[save.farm.milk][0].toLowerCase();
  const [head, say] = { crop: [`You grew ${F[4]}!`, `${F[3]} You've grown ${W.grown[G.k]} so far.`], milk: [`${G.score} bottles of ${milk}!`, G.spill ? `She kicked it over ${G.spill === 1 ? "once" : plural(G.spill, "time")}. Mind that leg!` : "And you didn't spill a drop!"], shear: [`${G.wool} balls of wool!`, G.silly ? `${plural(G.silly, "silly haircut")}. The other sheep are jealous.` : `That's enough for ${Math.max(1, G.wool / 18 | 0)} woolly jumpers.`], egg: [`${plural(G.score, "point")}!`, `${plural(G.eggs, "egg")}${G.gold ? `, ${G.gold} of them golden` : ""}.${G.missed ? ` ${plural(G.missed, "chick")} hatched!` : ""}${G.plop ? ` And ${plural(G.plop, "plop")}. Wash that basket.` : ""}`] }[G.job];
  $("fjcard").innerHTML = `<div class="focard"><b>${FJ_JOB[G.job][1]} ${head}</b><strong>${"⭐".repeat(G.stars)}<s>${"⭐".repeat(3 - G.stars)}</s></strong><span>${say}</span>${G.job === "crop" ? "" : `<span>🏆 ${G.score > G.was ? G.was ? `A new record! It was ${G.was}.` : "That's the record to beat!" : `Your record is ${W.best[G.job]}.`}</span>`}<div class="brow"><button class="big go" data-fjgo>🔁 Again</button><button class="big" data-fjnext>${FJ_JOB[fjAfter()][1]} ${FJ_JOB[fjAfter()][0]}</button></div></div>`; whenQuiet($("fjcard"), G);
}
const fjAfter = () => { const L = Object.keys(FJ_JOB); return L[(L.indexOf(fjJob()) + 1) % L.length]; };
// A jobs tab with no job going on: what it'll look like, and a button to start.
function drawFarmwork() {
  if (fj) { $("nametag").textContent = ""; return; } const j = fjJob(), [n, p, go, how] = FJ_JOB[j]; $("nametag").textContent = ""; $("fjfx").innerHTML = ""; $("fjhud").innerHTML = ""; fjPaint();
  $("fjcard").innerHTML = `<div class="focard"><b>${p} ${n}</b><span>${how}</span><button class="big go" data-fjgo>${go}</button></div>`;
}
// --- Mouse, finger and keys (a controller is in pad.js), and the tabs --------------------------------------------------------------------------------------------------------
const fjPoint = e => { const r = $("frpad").getBoundingClientRect(); fjIn.x = (e.clientX - r.left) / r.width * 860; fjIn.y = (e.clientY - r.top) / r.height * 480; if (fj?.job === "crop" && fj.step === 2) { fjIn.x += 62; fjIn.y -= 34; } };   // the water lands where you point
$("frpad").addEventListener("pointermove", e => { if (fjLive() && (e.pointerType === "mouse" || e.buttons)) fjPoint(e); });
$("frpad").addEventListener("pointerdown", e => { if (!fjLive() || e.button > 0 || e.target.closest("button")) return; e.preventDefault(); fjPoint(e); fjIn.press = fj.job === "milk" ? fjIn.x < 420 ? "l" : "r" : "go"; });
for (const t of ["pointerup", "pointercancel", "blur"]) addEventListener(t, e => { if (e.pointerType !== "mouse") fjIn.x = null; if (t === "blur") fjIn.keys = {}; });
addEventListener("keydown", e => { if (!fjLive() || e.target.closest?.("input, dialog")) return; const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; if (!SB_KEYS.includes(k)) return; e.preventDefault(); fjIn.keys[k] = true; if (e.repeat) return; if (fj.job === "milk" && ["ArrowLeft", "a"].includes(k)) fjIn.press = "l"; else if (fj.job === "milk" && ["ArrowRight", "d"].includes(k)) fjIn.press = "r"; else if (k === " ") fjIn.press = fj.job === "shear" ? "enough" : "go"; });
addEventListener("keyup", e => { delete fjIn.keys[e.key.length === 1 ? e.key.toLowerCase() : e.key]; });
const FJ_HOW = { crop: "Drive with the mouse, your finger, the arrow keys or a controller. For sowing, click, tap, or press space or 🎮 A.", milk: "Click or tap the left and right sides, or use the left and right arrow keys, or 🎮 LB and RB. 🎮 A and space do whichever's next.", shear: "Rub with the mouse or your finger, or use the arrow keys or a controller. Space or 🎮 Y is That'll do!", egg: "Move with the mouse, your finger, the arrow keys or a controller." };
function fjPanel() {
  const j = fjJob(), W = save.farmwork, n = W.times[j] || 0;
  return `<div class="brow"><button class="big go${fjLive() ? " fofire" : ""}" data-fjgo>${fjGoText()}</button></div>` + (j === "crop" ? `<h3>What are you growing?</h3><div class="opts sopts">${Object.entries(FM_CROP).map(([k, c]) => pgOpt(W.grow === k, `data-fjgrow="${k}"`, c[0] + (W.grown[k] ? ` 🏆 ${W.grown[k]}` : ""), `<svg viewBox="-36 -72 72 80">${c[1]()}</svg>`)).join("")}</div>` : "") +
    `<h3>How to play</h3><p class="ptip">${FJ_JOB[j][3]}</p><p class="ptip">${FJ_HOW[j]}</p><h3>On a real farm</h3><p class="ptip">${FJ_JOB[j][4]}</p>${n ? `<h3>So far</h3><p class="ptip">You've done this job ${n === 1 ? "once" : n + " times"}.${W.best[j] ? ` 🏆 Your record is ${W.best[j]}.` : ""}</p>` : ""}`;
}
function fjClick(d) {
  if ("fjgo" in d) { if (fjLive()) { fjStop(); render(); } else fjStart(); return true; } if ("fjenough" in d) { fjIn.press = "enough"; return true; }
  if ("fjnext" in d) { const n = FJ_JOB[fjAfter()][0]; fjStop(); tab = n; render(); return true; } if (d.fjgrow) { save.farmwork.grow = d.fjgrow; store(); render(); return true; } return false;
}
for (const id of ["fjcard", "fjhud"]) $(id).addEventListener("click", e => { const t = e.target.closest("button"); if (t && !t.disabled) fjClick(t.dataset); });
