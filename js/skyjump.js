// The Playground's game, Sky High: somebody stands on one end of a see-saw, something heavy lands on the other, and up they go. Steer into balloons,
// clouds, geese and so on to be bounced higher still (as far as the Moon), and pick up stars. After falling for a second an umbrella opens: float down
// and land on something in your own playground. It can't be lost. save.skyhigh = { who (a person's id), pal, best: { [pal]: most metres }, stars: most in one go }. The names here start with sj or SJ.
save.skyhigh = { who: 0, pal: "elephant", stars: 0, ...save.skyhigh }; save.skyhigh.best = { ...save.skyhigh.best };
// What lands on the other end: name, how fast it sends you up, how big it's drawn, the drawing.
const SJ_PAL = { bear: ["A big teddy", 820, .9, () => pgPal.bear], elephant: ["An elephant", 1080, .9, () => pgPal.elephant], whale: ["A whale", 1380, 1, () => pgPal.whale] };
if (!SJ_PAL[save.skyhigh.pal]) save.skyhigh.pal = "elephant";
const SJ_MOON = 6000, SJ_G = 720, SJ_FLOAT = 430, SJ_X = 372;   // ten to a metre: the Moon is 600 metres up, which is where Moons are kept
// Things that bounce you: [from, to (how high they're found), how fast they send you up, half their width, what they say, the drawing].
const SJ_THING = {
  balloon: [300, 2300, 860, 40, ["POP!", "BOING!"], () => `<path d="M0,34 q-10,26 0,46" fill="none" ${mkO(3)}/><ellipse rx="32" ry="38" fill="#e0444a" ${mkO(4)}/><path d="M-6,37 h12 l5,9 h-22Z" fill="#e0444a" ${mkO(3)}/><path d="M-17,-10 q3,-16 14,-18" fill="none" ${mkO(5, "#fff")}/>`],
  goose: [700, 3000, 880, 48, ["HONK!", "HONK HONK!"], () => `<path d="M-52,-4 Q-20,26 24,10 Q34,-26 50,-36 L58,-28 Q46,30 0,30 Q-36,30 -52,-4Z" fill="#fff" ${mkO(4)}/><circle cx="54" cy="-36" r="12" fill="#fff" ${mkO(4)}/><path d="M64,-40 l20,6 l-20,6Z" fill="#ff9a2a" ${mkO(3)}/><circle cx="56" cy="-39" r="3" fill="#1a1430"/><path class="sjflap" d="M-18,6 Q-40,-40 -6,-52 Q18,-30 18,4Z" fill="#dfe6f0" ${mkO(4)}/>`],
  cloud: [1300, 4000, 900, 66, ["FLOOMP!", "SPROING!"], () => `<path d="M-64,20 q-24,-34 14,-40 q10,-36 46,-24 q28,-26 50,6 q38,-4 32,34 q-6,26 -32,24Z" fill="#fff" ${mkO(4)}/><circle cx="-14" cy="-6" r="4" fill="#1a1430"/><circle cx="16" cy="-6" r="4" fill="#1a1430"/><path d="M-8,4 q9,9 18,0" fill="none" ${mkO(4)}/>`],
  plane: [2600, 4800, 920, 70, ["NEEEOWWW!", "Mind the wing!"], () => `<path d="M-72,-34 L-54,-2 H-70Z" fill="#e0444a" ${mkO(4)}/><path d="M-66,-10 H46 Q80,-6 82,8 Q70,24 30,24 H-40 Q-66,20 -66,-10Z" fill="#fff" ${mkO(4)}/><path d="M-10,10 L-36,42 H-12 L26,10Z" fill="#3a7ad8" ${mkO(4)}/>${bits(4, i => `<circle cx="${-34 + i * 20}" cy="1" r="5" fill="#8fd0f4" ${mkO(2.5)}/>`)}<path d="M52,-6 q18,2 22,10 h-22Z" fill="#8fd0f4" ${mkO(3)}/>`],
  ufo: [3900, 5900, 940, 62, ["ZORP!", "BLOOP BLOOP!"], () => `<path d="M-28,-8 Q-28,-42 0,-42 Q28,-42 28,-8Z" fill="#bfe8fa" ${mkO(4)}/><circle cy="-20" r="13" fill="#8ae03a" ${mkO(3)}/><circle cy="-22" r="6" fill="#fff"/><circle cy="-22" r="3" fill="#1a1430"/><ellipse cy="4" rx="62" ry="18" fill="#a8adc0" ${mkO(4)}/>${bits(5, i => `<circle cx="${-40 + i * 20}" cy="${6 + (i % 4 ? 3 : 0)}" r="5" fill="${RAINBOW[i]}" ${mkO(2)}/>`)}`],
  cow: [4300, 5900, 960, 56, ["MOOOO!", "Moo?"], () => nest(animalArt("cow"), -56, -66, 112, 112)],
  rocket: [900, 4600, 1500, 40, ["WHOOOOSH!!", "BLAST OFF!"], () => `<path d="M-14,40 Q0,84 14,40Z" fill="#ff9a2a" ${mkO(3)} class="sjjet"/><path d="M-20,8 L-40,42 L-18,34Z M20,8 L40,42 L18,34Z" fill="#e0444a" ${mkO(4)}/><path d="M-20,40 V-10 Q-18,-44 0,-60 Q18,-44 20,-10 V40Z" fill="#f8fafc" ${mkO(4)}/><path d="M-17,-26 Q-12,-48 0,-60 Q12,-48 17,-26Z" fill="#e0444a" ${mkO(3)}/><circle cy="-4" r="9" fill="#8fd0f4" ${mkO(3)}/>`],
};
const SJ_SKY = [[0, [143, 216, 255]], [1500, [110, 190, 245]], [3000, [70, 130, 215]], [4300, [40, 60, 140]], [5400, [16, 18, 58]], [9e9, [16, 18, 58]]];
const sjSkyAt = h => { const i = Math.max(1, SJ_SKY.findIndex(([y]) => h < y)), [a, A] = SJ_SKY[i - 1], [b, B] = SJ_SKY[i], u = Math.max(0, Math.min(1, (h - a) / (b - a))); return `rgb(${A.map((c, j) => Math.round(c + (B[j] - c) * u)).join(",")})`; };
let sj = null; const sjIn = { keys: {}, pad: null, x: null };
const sjLive = () => !!sj && !sj.over, sjLead = () => save.people.find(p => p.id === save.skyhigh.who) || save.people[0] || { name: "You", pick: save.pick }, sjM = h => Math.round(h / 10);
function sjStop() { if (!sj) return; cancelAnimationFrame(sj.raf); sj = null; Object.assign(sjIn, { keys: {}, pad: null, x: null }); $("pgpad").classList.remove("sjlive", "sjover"); for (const id of ["sjworld", "sjfx", "sjhud", "sjcard"]) $(id).innerHTML = ""; }
const sjRest = () => { if (sj && (!pgSky() || sj.lead.id !== sjLead().id || sj.pal !== save.skyhigh.pal)) sjStop(); };
// The things in the sky, up and up: two to a row low down, one higher up and further apart, never straight above the last. The odd rocket is worth steering for.
function sjThings() {
  const L = [], stars = []; let x = 430, n = 0;
  for (let h = 430; h < SJ_MOON - 160; h += 250 + h * .02) {
    const kinds = Object.keys(SJ_THING).filter(k => k !== "rocket" && h >= SJ_THING[k][0] && h <= SJ_THING[k][1]); x = 110 + (x - 110 + 180 + Math.random() * 280) % 640;
    L.push({ k: ++n % 6 === 4 && h < 4600 ? "rocket" : lbAny(kinds), x, h, dx: Math.random() < .4 ? 40 * (Math.random() < .5 ? -1 : 1) : 0 });
    if (h < 1700) L.push({ k: lbAny(kinds), x: 90 + (x - 90 + 340) % 680, h: h + 60, dx: 0 });
    const sx = 100 + Math.random() * 600; for (let i = 0; i < 3; i++) stars.push({ x: sx + i * 38, h: h + 130 + (i === 1 ? 26 : 0) });
  }
  return [L, stars];
}
const sjTargets = () => [0, 1, 2, 3, 4].filter(i => save.playground["k" + i] !== "none");
function sjStart() {
  sjStop(); document.activeElement?.blur?.(); const S = save.skyhigh, [things, stars] = sjThings(), T = sjTargets();
  sj = { phase: "ready", lead: sjLead(), pal: S.pal, t: 0, at: 0, last: 0, raf: 0, x: SJ_X, h: 0, vx: 0, vy: 0, face: 1, spin: 0, cam: 0, top: 0, got: 0, bounces: 0, umbrella: false, fall: 0, power: 0, things, stars, target: T.length ? lbAny(T) : 2 };
  $("pgpad").classList.add("sjlive"); $("nametag").textContent = ""; $("pgart").innerHTML = "";
  $("sjworld").innerHTML = pgScene(save.playground, { sky: false }) + `<svg class="sjmoon" viewBox="-300 -150 600 300" width="600" height="300" style="left:130px;top:${410 - SJ_MOON - 300}px"><path d="M-300,-150 H300 Q200,130 0,140 T-300,-150Z" fill="#f4ecc8" ${mkO(6)}/><ellipse cx="-90" cy="10" rx="42" ry="20" fill="#dccf9a" ${mkO(4)}/><ellipse cx="100" cy="-30" rx="56" ry="26" fill="#dccf9a" ${mkO(4)}/><ellipse cx="30" cy="66" rx="30" ry="13" fill="#dccf9a" ${mkO(4)}/>${mkEye(-30, 92, 11, 0)}${mkEye(14, 96, 11, 0)}</svg>` +
    things.map((o, i) => `<div class="sjthing" data-sjt="${i}" style="top:${410 - o.h - 90}px"><svg viewBox="-90 -90 180 180" width="180" height="180">${SJ_THING[o.k][5]()}</svg></div>`).join("") + stars.map((o, i) => `<svg class="sjstar" data-sjs="${i}" viewBox="-18 -18 36 36" width="36" height="36" style="left:${o.x - 18}px;top:${410 - o.h - 18}px">${star(0, 1, 15, "#ffcf3a", mkO(3.5))}</svg>`).join("") +
    `<svg class="sjsee" viewBox="-170 -60 340 90" width="200" height="53" style="left:330px;top:398px"><path d="M-40,26 L-12,-26 H12 L40,26Z" fill="#3a7ad8" ${mkO(6)}/><rect data-sjplank x="-160" y="-36" width="320" height="18" rx="8" fill="#ffcf3a" ${mkO(6)}/></svg><b class="sjland" style="left:${pgX(sj.target) / 2}px">▼</b><div class="sjpal"><svg viewBox="-130 -190 260 200" width="182" height="140"><g transform="scale(${SJ_PAL[S.pal][2]})">${SJ_PAL[S.pal][3]()}</g></svg></div><div class="sjyou"><b class="peyou">YOU</b><div class="sjflip"><svg viewBox="-60 -190 120 200" width="96" height="160"><g class="sjbrolly"><path d="M0,-60 V-176" ${mkO(5)}/><path d="M-56,-140 Q-50,-190 0,-190 Q50,-190 56,-140 q-14,-12 -28,0 q-14,-12 -28,0 q-14,-12 -28,0 q-14,-12 -28,0Z" fill="#ff5a9a" ${mkO(4)}/></g>${nest(personArt(sj.lead.pick), -46, -110, 92, 115)}</svg></div></div>`;
  $("sjhud").innerHTML = `<span class="sjup"></span><span class="sjgot"></span><div class="sjpow"><i></i><u></u></div><div class="sjbar"><em>🌙</em><i></i></div>`;
  sjButtons(); sjPop("Tap, click or press Space when the arrow is at the top!", "tip"); sjStep(0); if (!recSilent) sj.raf = requestAnimationFrame(sjLoop);
}
const sjGoText = () => sjLive() ? "🏳️ Stop" : "🚀 Send me up!", sjButtons = () => document.querySelectorAll("#options [data-sjgo]").forEach(b => { b.textContent = sjGoText(); b.classList.toggle("fofire", sjLive()); });
const sjLoop = now => { const G = sj; if (!G) return; sjStep(Math.min(.04, G.last ? (now - G.last) / 1000 : 0)); G.last = now; if (sj === G) G.raf = requestAnimationFrame(sjLoop); };
function sjPop(text, cls = "", x = 430, y = 200) { const p = document.createElement("b"); p.className = "fopop " + cls; if (cls) $("sjfx").querySelectorAll(".fopop." + cls).forEach(o => o.remove()); p.style.cssText = `left:${cls ? 430 : Math.max(110, Math.min(750, x))}px;top:${cls === "tip" ? 452 : cls ? sj?.over ? 150 : 345 : Math.max(90, y)}px`; p.textContent = text; $("sjfx").append(p); setTimeout(() => p.remove(), cls === "tip" ? 3600 : 1300); }
const sjHere = text => sjPop(text, "", sj.x, 410 - sj.h + sj.cam - 130);
function sjPress() {   // the arrow stops, and down it comes
  const G = sj; if (!G || G.phase !== "ready" || G.t < .3) return; G.phase = "drop"; G.at = G.t; G.power = sjPower(G.t); $("sjfx").innerHTML = ""; tune([[784, .5], [659, .5], [523, .5], [392, .5]], .09, "sine", .06);
}
const sjPower = t => .5 - .5 * Math.cos(t * 2.9);
function sjStep(dt) {
  const G = sj; if (!G || G.over) return; G.t += dt; const K = sjIn.keys;
  if (G.phase === "drop" && G.t - G.at > .5) {
    G.phase = "fly"; G.at = G.t; const best = G.power > .93; G.vy = SJ_PAL[G.pal][1] * (.72 + .28 * G.power) * (best ? 1.08 : 1);
    sjPop(best ? "PERFECT!" : G.power > .6 ? "BOIIING!" : "Boing!", "big"); tune([[196, .5], [392, .5], [784, .5], [1175, 2]], .07, "triangle", .1);
  }
  if (G.phase === "fly") {
    let vx = sjIn.pad ? sjIn.pad.vx : (K.ArrowRight || K.d ? 1 : 0) - (K.ArrowLeft || K.a ? 1 : 0);
    if (vx) sjIn.x = null; else if (sjIn.x !== null) { const d = sjIn.x - G.x; if (Math.abs(d) > 6) vx = Math.max(-1, Math.min(1, d / 60)); }
    G.vx += (vx * 470 - G.vx) * Math.min(1, dt * 7); if (Math.abs(vx) > .15) G.face = vx < 0 ? -1 : 1; G.x = Math.max(40, Math.min(820, G.x + G.vx * dt));
    G.vy -= SJ_G * dt; if (G.vy < 0) G.fall += dt; if (!G.umbrella && G.fall > 1) { G.umbrella = true; sjPop(`Now float down! Land on the ${PG_KIND[save.playground["k" + G.target]].name.toLowerCase()}, by the arrow.`, "tip"); }
    if (G.umbrella) G.vy = Math.max(G.vy, -SJ_FLOAT); G.h += G.vy * dt; G.top = Math.max(G.top, Math.min(SJ_MOON, G.h)); G.spin = G.umbrella ? 0 : Math.max(0, G.spin - dt * 1.6);
    if (G.h >= SJ_MOON && !G.moon) { G.moon = true; G.h = SJ_MOON; G.vy = -160; G.umbrella = true; G.got += 10; sjPop("BOING! You bounced off the MOON!", "big"); sjPop(`10 extra stars! Now float down and land on the ${PG_KIND[save.playground["k" + G.target]].name.toLowerCase()}.`, "tip"); tune([[523, 1], [659, 1], [784, 1], [1047, 1], [1319, 3]], .11, "triangle", .1); }
    const mid = G.h + 55;
    G.things.forEach((o, i) => {
      if (o.dx) { o.x += o.dx * dt; if (o.x < 80 || o.x > 780) o.dx *= -1; } if (o.used || G.umbrella) return; const [, , up, w, says] = SJ_THING[o.k];
      if (Math.abs(o.x - G.x) < w + 28 && Math.abs(o.h - mid) < 78) { o.used = true; G.vy = Math.max(G.vy, up); G.fall = 0; G.spin = 1; G.bounces++; sjHere(lbAny(says)); $("sjworld").querySelector(`[data-sjt="${i}"]`)?.classList.add("gone"); tune(o.k === "rocket" ? [[262, .5], [392, .5], [523, .5], [784, .5], [1047, 1]] : [[330, .5], [659, 1]], .07, "triangle", .08); }
    });
    G.stars.forEach((o, i) => { if (!o.got && Math.abs(o.x - G.x) < 42 && Math.abs(o.h - mid) < 66) { o.got = true; G.got++; $("sjworld").querySelector(`[data-sjs="${i}"]`)?.remove(); tune([[1047, .5], [1568, .7]], .05, "sine", .05); } });
    if (G.h <= 0 && G.vy < 0) return sjEnd();
  }
  G.cam += (Math.max(0, G.h - (G.vy < 0 ? 210 : 150)) - G.cam) * Math.min(1, dt * 11); if (G.h < 100) G.cam = Math.min(G.cam, Math.max(0, G.h)); if (!G.blind) sjDraw();   // blind: check.js
}
function sjDraw() {
  const G = sj, W = $("sjworld"), ready = G.phase === "ready", drop = G.phase === "drop" ? Math.min(1, (G.t - G.at) / .5) : 0, tilt = G.phase === "fly" ? 9 : -9;
  $("sjsky").style.background = sjSkyAt(G.cam); $("sjsky").style.setProperty("--stars", Math.max(0, Math.min(1, (G.cam - 4000) / 1200)).toFixed(2)); W.style.transform = `translateY(${G.cam.toFixed(1)}px)`;
  W.querySelector("[data-sjplank]").setAttribute("transform", `rotate(${tilt} 0 -27)`);
  const up = G.phase === "fly", you = W.querySelector(".sjyou"), y = up ? 410 - G.h : 420; you.style.transform = `translate(${(G.x - 48).toFixed(1)}px, ${(y - 152).toFixed(1)}px)`; you.classList.toggle("float", G.umbrella); W.querySelector(".sjland").style.display = up && !G.over ? "" : "none";
  you.querySelector(".sjflip").style.transform = `rotate(${(G.umbrella ? Math.sin(G.t * 3) * 7 : G.spin * 360 * G.face + G.vx * .02).toFixed(1)}deg) scaleX(${G.face})`;
  W.querySelector(".sjpal").style.transform = `translate(${488 - 91}px, ${((ready ? 30 + Math.sin(G.t * 3) * 6 : drop && !up ? 30 + 250 * drop * drop : 285) ).toFixed(1)}px)`;
  G.things.forEach((o, i) => { const e = (G.el ||= [...W.querySelectorAll(".sjthing")])[i]; if (!o.used && Math.abs(o.h - G.cam - 200) < 420) e.style.transform = `translate(${(o.x - 90).toFixed(1)}px, ${(Math.sin(G.t * 2.4 + i) * 6).toFixed(1)}px) scaleX(${o.dx < 0 ? -1 : 1})`; });
  const H = $("sjhud"), tx = `⬆️ ${sjM(Math.max(0, G.h))} m`; H.querySelector(".sjup").textContent = tx; H.querySelector(".sjgot").textContent = `⭐ ${G.got}`; const P = H.querySelector(".sjpow"); P.style.display = up ? "none" : ""; P.querySelector("u").style.bottom = `${((ready ? sjPower(G.t) : G.power) * 100).toFixed(1)}%`; H.querySelector(".sjbar i").style.bottom = `${Math.max(0, Math.min(100, G.h / SJ_MOON * 100)).toFixed(1)}%`;
}
const SJ_HIGH = [[600, "That's the Moon!"], [430, "That's higher than the aeroplanes!"], [300, "That's as high as a skyscraper!"], [180, "That's up in the clouds!"], [96, "That's as high as Big Ben!"], [40, "That's as high as eight giraffes!"], [0, "That's higher than a house!"]];
function sjEnd() {
  const G = sj, S = save.skyhigh; G.over = true; G.padLock = true; G.h = 0; G.umbrella = false; Object.assign(sjIn, { keys: {}, pad: null, x: null }); G.spot = Math.max(0, Math.min(4, Math.floor(G.x / 172))); G.hit = G.spot === G.target; if (G.hit) G.got += 10;
  G.m = sjM(G.top); G.was = S.best[G.pal] || 0; G.record = G.m > G.was; if (G.record) S.best[G.pal] = G.m; G.starWas = S.stars; if (G.got > S.stars) S.stars = G.got; store(); G.cam = 0; sjDraw();
  $("pgpad").classList.remove("sjlive"); $("pgpad").classList.add("sjover"); sjButtons(); $("sjfx").innerHTML = ""; sjPop(G.hit ? "BULLSEYE!" : "FLUMP!", "big"); tune(G.hit ? [[523, 1], [659, 1], [784, 1], [1047, 3]] : [[392, 1], [262, 2]], .1, "triangle", .08); if (recSilent) sjCard(); else setTimeout(() => { if (sj === G) sjCard(); }, 1500);
}
function sjCard() {
  const G = sj; $("sjfx").innerHTML = "";
  $("sjcard").innerHTML = `<div class="focard"><b>⬆️ ${G.m} metres!</b><span>${SJ_HIGH.find(([m]) => G.m >= m)[1]}</span><span>${esc(whoName(G.lead) || "You")} ${PG_KIND[save.playground["k" + G.spot]].land}.${G.hit ? " Bullseye! 10 extra stars!" : ""}</span><strong>⭐ ${G.got}</strong><span>${G.record ? G.was ? `🏆 A new record! It was ${G.was} metres.` : "🏆 That's the record to beat!" : `🏆 Your record is ${G.was} metres.`}${G.got > G.starWas && G.starWas ? " And your most stars ever!" : ""}</span><button class="big go" data-sjgo>🔁 Up again</button></div>`;
  whenQuiet($("sjcard"), G);
}
// Not playing: the playground, with whoever's going up waiting on the see-saw.
function drawSkyJump() {
  $("nametag").textContent = sj ? "" : "🚀 " + (whoName(sjLead()) || "You"); if (sj) return;
  $("pgart").innerHTML = pgScene(save.playground) + `<svg class="sjwait" viewBox="0 0 860 480" width="860" height="480"><g transform="translate(430 410) scale(1.150)"><path d="M-26,18 L-8,-16 H8 L26,18Z" fill="#3a7ad8" ${mkO(4)}/><rect x="-104" y="-23" width="208" height="12" rx="6" fill="#ffcf3a" ${mkO(4)} transform="rotate(-9 0 -17)"/>${nest(personArt(sjLead().pick), -130, -118, 100, 125)}<g transform="translate(84 -128) scale(.72)" class="tdwob">${SJ_PAL[save.skyhigh.pal][3]()}</g></g></svg>`;
}
// --- Mouse, finger and keys (a controller is in pad.js), and the tab ---------------------------------------------------------------------------------------------
const sjPoint = e => { const r = $("pgpad").getBoundingClientRect(); sjIn.x = (e.clientX - r.left) / r.width * 860; };
$("pgpad").addEventListener("pointermove", e => { if (sjLive() && (e.pointerType === "mouse" || e.buttons)) sjPoint(e); });
$("pgpad").addEventListener("pointerdown", e => { if (!sjLive() || e.button > 0 || e.target.closest("button")) return; e.preventDefault(); if (sj.phase === "ready") sjPress(); sjPoint(e); });
addEventListener("keydown", e => { if (!sjLive() || e.target.closest?.("input, dialog")) return; const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; if (SB_KEYS.includes(k) || k === "Enter") { e.preventDefault(); if ((k === " " || k === "Enter") && !e.repeat) sjPress(); sjIn.keys[k] = true; } });
addEventListener("keyup", e => { delete sjIn.keys[e.key.length === 1 ? e.key.toLowerCase() : e.key]; }); addEventListener("blur", () => { sjIn.keys = {}; });
function sjPanel() {
  const S = save.skyhigh, lead = sjLead(), pic = k => k === "whale" ? "-150 -190 300 200" : k === "bear" ? "-70 -128 140 136" : "-90 -176 180 184";
  return `<div class="brow"><button class="big go${sjLive() ? " fofire" : ""}" data-sjgo>${sjGoText()}</button></div><h3>What's landing on the other end?</h3><div class="opts sopts">${Object.entries(SJ_PAL).map(([v, [n, , , art]]) => tdBtn(`data-sjpal="${v}"`, S.pal === v, `<svg viewBox="${pic(v)}">${art()}</svg>`, `${n}${S.best[v] ? ` 🏆 ${S.best[v]} m` : ""}`)).join("")}</div>${save.people.length ? `<h3>Who's going up?</h3><div class="gallery">${save.people.map(p => `<button class="card${p === lead ? " on" : ""}" data-sjwho="${p.id}">${cardPic("person", p.pick)}<div class="nm">${esc(whoName(p))}</div></button>`).join("")}</div>` : ""}
    <h3>How to play</h3><p class="ptip">Stop the arrow as near the top as you can. Then steer left and right with the mouse, your finger, the arrow keys or a controller. Balloons, clouds, geese and everything else up there bounce you higher. How high can you get? On the way down, land by the arrow for 10 extra stars.</p>${S.stars ? `<p class="ptip">⭐ Most stars in one go: ${S.stars}</p>` : ""}`;
}
function sjClick(d) {
  const S = save.skyhigh; if ("sjgo" in d) { if (sjLive()) { sjStop(); render(); } else sjStart(); return true; }
  if (d.sjpal) S.pal = d.sjpal; else if (d.sjwho) S.who = save.people.find(p => String(p.id) === d.sjwho)?.id ?? 0; else return false;
  store(); render(); return true;
}
function sjSurprise() { if (sjLive()) return; const S = save.skyhigh; S.pal = lbAny(Object.keys(SJ_PAL)); if (save.people.length) S.who = lbAny(save.people).id; store(); render(); }
$("sjcard").addEventListener("click", e => { const t = e.target.closest("button"); if (t && !t.disabled) sjClick(t.dataset); });
