// The battle with the King of the Monsters (throne.js), on the Obsidian Throne's Battle! tab. Only magic from the Crown Monolith
// (monolith.js) can hurt him: your artefacts are your weapons, and what's in them matters. Three times over he hides behind
// shadow orbs. Each orb is weak to one element: an artefact with a crystal of it breaks it in one go, anything else takes five hits.
// When they're all gone his shadow falls away for a while and his heart can be hit. Hits charge the artefact's own power
// (MO_POWERS), which clears everything away. Meanwhile he uses the dark powers you gave him (KF_DO), and you run about dodging.
// Nobody gets hurt: he blows you home, or it turns out he was mostly shadow. A wooden spoon can be taken too. It doesn't work.
// save.kingfight = { level, hero: a saved person's id, bring: [artefact ids], best: { [level]: fewest seconds } }.
save.kingfight = { level: "awake", hero: null, bring: [], ...save.kingfight }; save.kingfight.best = { ...save.kingfight.best };
// How hard: name, picture, hearts, seconds between his powers, hits his heart takes each time, orbs the first time, how fast he is.
const KF_LEVEL = { doze: ["Half asleep", "😴", 10, 3, 18, 4, .85], awake: ["Wide awake", "👁️", 8, 2, 26, 5, 1], fury: ["Furious", "🔥", 7, 1.2, 30, 6, 1.2] };
if (!KF_LEVEL[save.kingfight.level]) save.kingfight.level = "awake";
const KF_FLOOR = 428, KF_RUN = 340, KF_FULL = 20, KF_OPEN = 9, KF_CORE = [430, 362];   // the floor, how fast you run, hits to charge the power, seconds his heart shows, and where it is
let kf = null;
const kfIn = { keys: {}, pad: null, x: null, down: false };
const kfLive = () => !!kf && !kf.over && !kf.demo, kfKey = () => JSON.stringify([save.king, save.editingKing, save.kingfight.level, save.kingfight.hero, save.kingfight.bring]);
const kfGoText = () => kfLive() ? "🏳️ Run away" : "⚔️ Battle him!";
const kfButtons = () => document.querySelectorAll("#options [data-kfgo]").forEach(b => { b.textContent = kfGoText(); b.classList.toggle("fofire", kfLive()); });
const kfHero = () => save.people.find(p => p.id === save.kingfight.hero) || save.people.at(-1) || { name: "You", pick: lookOf(DEFAULT, PERSON) };
// Each thing you take has its own controller button, in this order: hold it to fire that one (pad.js). LT or RT is the power.
const KF_PAD = ["a", "x", "y", "b", "rb", "lb"], kfKbd = i => padHere() ? `<kbd class="kfpad">${padName(KF_PAD[i])}</kbd>` : "";
// What you take: up to five artefacts with some magic in them (the ones chosen, or the newest), then the spoon.
const kfMagic = () => save.relics.filter(r => moPowerOf(r.pick));
function kfArms() {
  const M = kfMagic(), mine = save.kingfight.bring.map(id => M.find(r => r.id === id)).filter(Boolean), L = (mine.length ? mine : M.slice(-5).reverse()).slice(0, 5);
  return [...L.map(r => ({ id: r.id, name: r.name, L: { ...MO_START, ...r.pick }, els: [...new Set(moGems({ ...MO_START, ...r.pick }))], pow: moPowerOf(r.pick), charge: 0 })), { id: 0, name: "Wooden spoon", els: [], spoon: true, charge: 0 }];
}
const kfSpoon = (s = 1) => `<g transform="scale(${s})"><path d="M0,44 V-6" ${foo(15)}/><path d="M0,44 V-6" stroke="#c8935a" stroke-width="8" stroke-linecap="round"/><ellipse cy="-26" rx="17" ry="23" fill="#c8935a" ${foo(5)}/><ellipse cx="-3" cy="-26" rx="8" ry="13" fill="#a8733c"/></g>`;
const kfPop = (x, y, text, cls = "") => { const p = document.createElement("b"); p.className = "fopop " + cls; if (cls) $("kffx").querySelectorAll(".fopop." + cls).forEach(o => o.remove()); p.style.cssText = `left:${cls ? x : Math.max(100, Math.min(760, x))}px;top:${y}px`; p.textContent = text; $("kffx").append(p); setTimeout(() => p.remove(), cls === "tip" ? 3600 : cls ? 1700 : 1200); };
function kfStop() { if (!kf) return; cancelAnimationFrame(kf.raf); kf = null; kfIn.keys = {}; kfIn.pad = null; kfIn.x = null; kfIn.down = false; $("kingpad").classList.remove("kflive", "kfopen", "kfwon", "kfdemo"); if ($("kfart")) $("kfart").innerHTML = ""; }
const kfRest = () => { if (kf && (!kfLive() || area !== "Throne" || kf.key !== kfKey())) kfStop(); };   // game.js's draw: a change of tab doesn't stop it, a change of king does
const kfLoop = now => { const G = kf; if (!G) return; kfStep(Math.min(.05, G.last ? (now - G.last) / 1000 : 0)); G.last = now; if (kf === G) G.raf = requestAnimationFrame(kfLoop); };
const kfNew = more => ({ key: kfKey(), T: KF_LEVEL[save.kingfight.level], t: 0, last: 0, raf: 0, shots: [], haz: [], later: [], orbs: [], hero: { x: 430, y: KF_FLOOR, safe: 0, dir: 1 }, muddle: 0, dark: 0, trance: 0, ...more });

function kfStart() {
  kfStop(); drawThrone(); document.activeElement?.blur?.(); const T = KF_LEVEL[save.kingfight.level];
  kf = kfNew({ phase: -1, mode: "wait", hearts: T[2], hp: T[4], hits: 0, arms: kfArms(), arm: 0, reload: 0, turn: 0, next: 3, throwAt: 4.5, hud: "", ting: 0 });
  $("kingpad").classList.add("kflive"); kfButtons(); kfWield(0, true); kfPhase(); kfStep(0);
  if (!recSilent) kf.raf = requestAnimationFrame(kfLoop);
}
// See one of his powers, from the Powers tab: just that, with nobody there.
function kfDemo(p) { if (kfLive()) return; kfStop(); kf = kfNew({ demo: true, phase: 0, over: true, arms: [], hearts: 1 }); $("kingpad").classList.add("kfdemo"); kf.hero.x = 200 + Math.random() * 460; KF_DO[p](kf); kfPop(430, 90, `${KG_POW[p][1]} ${KG_POW[p][0]}!`, "big"); if (recSilent) kfStep(.02); else kf.raf = requestAnimationFrame(kfLoop); }
// You, carrying the artefact in use.
function kfWield(i, quiet) {
  const G = kf, n = G.arms.length; G.arm = (i + n) % n; const A = G.arms[G.arm], p = kfHero(), bare = { ...p, pick: { ...worn(p.pick), held: "none", weapon: "none", cshield: "none" } };
  $("kfhero").innerHTML = `<div class="kfman">${foBox(A.spoon ? `${personArt(bare.pick)}<svg viewBox="0 0 600 720"><g transform="translate(180 470) rotate(-24) scale(2.6)">${kfSpoon()}</g></svg>` : moWorn(p, A.L), 600, 720, .155, 690)}${kfChicken()}</div>`;
  $("kftray").innerHTML = G.arms.map((a, j) => `<button data-kfarm="${j}" class="${j === G.arm ? "on" : ""}" title="${esc(a.name)}">${a.spoon ? `<svg viewBox="-60 -60 120 120">${kfSpoon()}</svg>` : moArt({ ...a.L, aura: "none" })}<em>${a.els.map(e => MO_EL[e][1]).join("")}</em><kbd>${j + 1}</kbd>${kfKbd(j)}</button>`).join("") + `<button class="kfpow" data-kfpow><b></b><span></span>${padHere() ? `<kbd class="kfpad">${padName("rt")}</kbd>` : ""}</button>`;
  if (!quiet) kfPop(G.hero.x, 320, A.spoon ? "A spoon?!" : A.els.map(e => MO_EL[e][1]).join(" ")); G.hud = "";
}
// Hypnotised: spirals for eyes, a comb and a beak, over the hero's head ((0, 0) is the middle of the face).
const kfChicken = () => `<svg class="kfchicken" viewBox="-40 -60 80 100" width="80" height="100"><path d="M-14,-19 Q-22,-38 -9,-36 Q-6,-52 3,-40 Q14,-48 13,-34 Q24,-32 15,-19Z" fill="#e8352f" stroke="#140c26" stroke-width="3" stroke-linejoin="round"/>${[-10, 10].map(x => `<g transform="translate(${x} 0) scale(.095)"><g class="kfspin"><circle r="100" fill="#fff" stroke="#140c26" stroke-width="22"/><path d="${KF_SPIRAL}" stroke="#7a3ad0" stroke-width="22" fill="none"/></g></g>`).join("")}<path d="M-8,10 L0,6 L8,10 L0,22Z" fill="#ffa52c" stroke="#140c26" stroke-width="2.500" stroke-linejoin="round"/></svg>`;
// The next time round: more orbs, and he speaks.
function kfPhase() {
  const G = kf; if (G.phase >= 2) return kfEnd(true);
  G.phase++; G.mode = "shadow"; G.hp = G.T[4]; $("kingpad").classList.remove("kfopen"); kfOrbs(G.T[5] + G.phase); G.next = Math.max(G.next, G.t + 2);
  if (G.phase) { kfPop(430, 150, ["", "More shadows!", "The last of his shadows!"][G.phase], "big"); kgSay(lbAny(KG_VOICE[save.king.voice][3])); } else { kfPop(430, 210, "Break the shadow orbs!", "tip"); kgSay(lbAny(KG_VOICE[save.king.voice][2]), 2600); }
  tune([[65, 2], [62, 2], [55, 4]], .14, "sawtooth", .06);
}
// Orbs, about half of them weak to something you've brought.
function kfOrbs(n) { const G = kf, mine = [...new Set(G.arms.flatMap(a => a.els))]; G.orbs = Array.from({ length: n }, (_, i) => ({ a: i / n * 6.283, r: 1 + (i % 2) * .22, hp: 5, e: mine.length && i % 2 === 0 ? lbAny(mine) : lbAny(moKeys), x: 430, y: 196, hit: 0 })); }

// --- His powers -------------------------------------------------------------------------------------------------------------
// Each puts something in G.haz: it gives `warn` seconds of warning, then lasts `live`. hit(G, q) says whether you're caught (q: how
// far through it is, 0 to 1), and draw(q, on) is its picture, `on` false while it's only a warning.
const kfAny = (a, b) => a + Math.random() * (b - a), kfIn2 = x => Math.max(50, Math.min(810, x)), kfNear = (G, x, r) => Math.abs(G.hero.x - x) < r;
const kfMark = (x, r, q, c = "#ff5ad0") => `<ellipse cx="${x.toFixed(0)}" cy="${KF_FLOOR + 6}" rx="${(r * (.4 + q * .6)).toFixed(0)}" ry="${(r * .2 * (.4 + q * .6)).toFixed(0)}" fill="${c}" opacity=".45"/><ellipse cx="${x.toFixed(0)}" cy="${KF_FLOOR + 6}" rx="${r}" ry="${(r * .2).toFixed(0)}" fill="none" stroke="${c}" stroke-width="4" stroke-dasharray="10 7"/>`;
const kfCol = () => { const c = KG_COL[save.king.col][0]; return [shade(c, 1.35), shade(c, 1.9), FO_GLOW[save.king.glow][0]]; };
const kfHaz = (G, warn, live, o) => G.haz.push({ t: G.t, warn: warn / G.T[6], live, ...o });
const kfBlob = (G, x, wait = 0, star = true) => { x = kfIn2(x); kfHaz(G, 1.15 + wait, .22, { wait, hit: () => kfNear(G, x, 38), draw: (q, on) => { const w = 1.15, s = on ? 1 : Math.max(0, (q * (w + wait) - wait) / w); if (s <= 0) return ""; const y = on ? KF_FLOOR - 14 : -60 + Math.max(0, s - .4) / .6 * (KF_FLOOR + 40), [, , g] = kfCol(); return kfMark(x, 38, s, star ? "#ffae3a" : "#c07aff") + (s > .4 ? `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)})">${star ? `<path d="M-14,-20 L0,-96 L14,-20Z" fill="#ffae3a" opacity=".7"/><path d="M-24,-4 L-12,-24 L14,-22 L25,0 L10,22 L-16,20Z" fill="#6a4a5a" ${foo(5)}/><circle cx="-4" cy="-4" r="6" fill="#ffcf4a"/>` : `<circle r="24" fill="#1a1030" ${foo(5)}/><circle r="24" fill="none" stroke="${g}" stroke-width="4" opacity=".8"/><circle cx="-7" cy="-4" r="4" fill="${g}"/><circle cx="7" cy="-4" r="4" fill="${g}"/>`}</g>` : ""); } }); };
// Two arms, winding out to 84.
const KF_SPIRAL = [0, Math.PI].map(b => Array.from({ length: 40 }, (_, i) => `${i ? "L" : "M"}${(Math.cos(b + i * .24) * i * 2.15).toFixed(1)},${(Math.sin(b + i * .24) * i * 2.15).toFixed(1)}`).join("")).join("");
const KF_DO = {
  tentacle(G) { const xs = [G.hero.x, ...Array.from({ length: 1 + G.phase }, () => kfAny(60, 800))]; for (const x of xs) kfHaz(G, 1.1, 1, { hit: (_, q) => q < .85 && kfNear(G, x, 36), draw: (q, on) => { if (!on) return kfMark(x, 36, q); const h = Math.sin(Math.min(1, q * 1.15) * Math.PI) ** .5 * 210, s = Math.sin(q * 9) * 26, [c, l] = kfCol(), p = `M${x.toFixed(0)},${KF_FLOOR + 12} Q${(x - s).toFixed(0)},${(KF_FLOOR - h * .5).toFixed(0)} ${(x + s).toFixed(0)},${(KF_FLOOR - h).toFixed(0)}`; return kfMark(x, 36, 1) + kgLimb(p, 40, c) + `<path d="${p}" stroke="${l}" stroke-width="11" stroke-dasharray="1 22" stroke-linecap="round" fill="none"/>`; } }); },
  stare(G) { const s = G.hero.x < 430 ? 1 : -1, x0 = s > 0 ? 10 : 850, far = 530, at = q => x0 + s * far * q; kfHaz(G, 1.3, 1.8, { hit: (_, q) => kfNear(G, at(q), 32), draw: (q, on) => { const g = kfCol()[2]; if (!on) return `<rect x="${s > 0 ? 0 : 860 - far}" y="${KF_FLOOR - 6}" width="${far}" height="22" fill="${g}" opacity="${(.2 + q * .35).toFixed(2)}"/><path d="M${s > 0 ? far + 26 : 834 - far},${KF_FLOOR - 40} l${s * 34},20 l${-s * 34},20Z" fill="#7dff9a" ${foo(4)}/>`; const x = at(q); return `<path d="M418,186 H442 L${(x + 32).toFixed(0)},${KF_FLOOR + 10} H${(x - 32).toFixed(0)}Z" fill="${g}" opacity=".55"/><path d="M426,186 H434 L${(x + 12).toFixed(0)},${KF_FLOOR + 10} H${(x - 12).toFixed(0)}Z" fill="#fff" opacity=".8"/><ellipse cx="${x.toFixed(0)}" cy="${KF_FLOOR + 8}" rx="48" ry="12" fill="#fff" opacity=".8"/>`; } }); },
  rocks(G) { const n = 4 + G.phase * 2; for (let i = 0; i < n; i++) kfBlob(G, i % 2 ? kfAny(60, 800) : G.hero.x + kfAny(-70, 70), i * .42); },
  fist(G) { const x = Math.max(110, Math.min(750, G.hero.x)); kfHaz(G, 1.45, .8, { boom: 1, hit: (_, q) => q < .5 && kfNear(G, x, 92), draw: (q, on) => { const y = on ? KF_FLOOR : -140 + Math.max(0, q - .85) / .15 * (KF_FLOOR + 100), [c] = kfCol(); return kfMark(x, 96, on ? 1 : q, "#ff6a5a") + (on || q > .85 ? `<g transform="translate(${x.toFixed(0)} ${(y - 78).toFixed(0)})"><path d="M-52,-60 L-40,-520 H40 L52,-60Z" fill="${shade(c, .7)}" ${foo(6)}/><path d="M-90,-40 Q-92,-76 -40,-76 H44 Q92,-76 90,-34 V40 Q88,82 44,82 H-46 Q-90,82 -90,40Z" fill="${c}" ${foo(7)}/><path d="M-46,-4 V80 M0,-8 V82 M46,-4 V80 M-90,2 Q0,-26 90,2" ${foo(6)} fill="none"/></g>` : ""); } }); },
  bats(G) { const n = 3 + G.phase; for (let i = 0; i < n; i++) { const s = (i + (G.turn | 0)) % 2 ? 1 : -1, tx = kfIn2(G.hero.x + (i - (n - 1) / 2) * 60), o = { bat: 1, x: 430 - s * 380, y: 70 }; kfHaz(G, .8 + i * .55, 2.3, Object.assign(o, { hit: () => Math.hypot(G.hero.x - o.x, 388 - o.y) < 40, draw: (q, on) => { const e = on ? q : 0; o.x = tx - s * 420 + s * 840 * e; o.y = 70 + Math.sin(e * Math.PI) ** 2 * 320 + (on ? 0 : Math.sin(q * 20) * 6); if (!on) o.x = 430 - s * 380 + (tx - s * 420 - 430 + s * 380) * q; const f = Math.sin((G.t + i) * 14) * 12; return (on && e < .45 ? kfMark(tx, 30, e * 2, "#c07aff") : "") + `<g transform="translate(${o.x.toFixed(0)} ${o.y.toFixed(0)})"><path d="M0,-6 Q-18,${(-30 - f).toFixed(0)} -54,${(-22 - f).toFixed(0)} Q-40,-4 -28,8 Q-14,0 0,16 Q14,0 28,8 Q40,-4 54,${(-22 - f).toFixed(0)} Q18,${(-30 - f).toFixed(0)} 0,-6Z" fill="#5a3a9a" ${foo(5)}/><circle cx="-7" cy="0" r="5" fill="#fff"/><circle cx="7" cy="0" r="5" fill="#fff"/><circle cx="-6" cy="1" r="2.5" fill="#07040e"/><circle cx="8" cy="1" r="2.5" fill="#07040e"/></g>`; } })); } },
  hole(G) { const x = G.hero.x < 430 ? 90 : 770; kfHaz(G, 1, 3.4, { pull: x, hit: (_, q) => q < .94 && kfNear(G, x, 44), draw: (q, on) => { const r = on ? 62 * Math.min(1, q * 6, (1 - q) * 6 + .1) : 62 * q * .4, a = G.t * 90 % 360, g = kfCol()[2]; return `<g transform="translate(${x} ${KF_FLOOR - 44})"><circle r="${(r * 1.5).toFixed(0)}" fill="${g}" opacity=".22"/><g transform="rotate(${(-a).toFixed(0)}) scale(${(r / 62).toFixed(2)})">${[0, 120, 240].map(b => `<path transform="rotate(${b})" d="M0,-80 Q60,-70 58,-10" stroke="${g}" stroke-width="9" fill="none" stroke-linecap="round"/>`).join("")}</g><circle r="${(r * .72).toFixed(0)}" fill="#03020a" ${foo(5)}/></g>`; } }); },
  dark(G) { G.dark = G.t + 6; G.darkFrom = G.t; if (!G.demo) G.next = Math.min(G.next, G.t + 1.6); },
  muddle(G) { G.muddle = G.t + 5; if (!G.demo) { kfPop(430, 200, "Left is right!", "big"); G.next = Math.min(G.next, G.t + 2.2); } },
  // Spirals drift after you along the floor. Nobody's hurt by one: you're a chicken for a while, and can't fire. Wiggling left and right
  // snaps you out of it sooner (kfStep).
  hypno(G) { for (let i = 0; i < (G.phase > 1 ? 2 : 1); i++) { const o = { x: i ? 860 - (G.hero.x < 430 ? 700 : 160) : G.hero.x < 430 ? 700 : 160 }; kfHaz(G, 1.3 + i * .8, 4.2, { eye: 1, hit: (_, q) => q < .92 && kfNear(G, o.x, 44),
    draw: (q, on) => { if (on) o.x += Math.max(-1, Math.min(1, (G.hero.x - o.x) / 40)) * 150 * G.T[6] * Math.min(.05, G.t - (o.t ?? G.t)); o.t = G.t; const c = kfCol()[2], r = on ? Math.min(1, (1 - q) * 9) : q, a = (G.t * 100 % 360).toFixed(0); return `<g transform="translate(430 186) scale(${(.5 + r * 1.1).toFixed(2)})" opacity="${(r * .4).toFixed(2)}"><g transform="rotate(${a})"><path d="${KF_SPIRAL}" stroke="${c}" stroke-width="9" fill="none" stroke-linecap="round"/></g></g>` + kfMark(o.x, 46, on ? 1 : q, c) + `<g transform="translate(${o.x.toFixed(0)} ${KF_FLOOR - 62}) scale(${(r * .62).toFixed(2)})"><circle r="92" fill="#140c26" opacity=".82" ${foo(6)}/><g transform="rotate(${-a})"><path d="${KF_SPIRAL}" stroke="${c}" stroke-width="13" fill="none" stroke-linecap="round"/><path d="${KF_SPIRAL}" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/></g></g>`; } }); } },
  slime(G) { for (const x of [G.hero.x + kfAny(90, 180) * (G.hero.x < 430 ? 1 : -1), kfAny(90, 770), ...(G.phase > 1 ? [kfAny(90, 770)] : [])]) kfHaz(G, .9, 6.5, { slow: kfIn2(x), hit: () => false, draw: (q, on) => { const r = on ? 82 * Math.min(1, (1 - q) * 5 + .1) : 82 * q; return `<ellipse cx="${kfIn2(x).toFixed(0)}" cy="${KF_FLOOR + 8}" rx="${r.toFixed(0)}" ry="${(r * .2).toFixed(0)}" fill="#8ad83a" ${foo(4)}/><circle cx="${(kfIn2(x) + Math.sin(G.t * 2) * 30).toFixed(0)}" cy="${KF_FLOOR + 5}" r="6" fill="#d8ff9a"/>`; } }); if (!G.demo) G.next = Math.min(G.next, G.t + 2); },
};

// --- You ---------------------------------------------------------------------------------------------------------------------
function kfFire() {
  const G = kf, A = G.arms[G.arm]; if (G.t < G.reload) return; G.reload = G.t + .3;
  G.shots.push({ x: G.hero.x, y: 348, vx: 0, vy: -640, A, e: A.els.length ? A.els[G.shots.length % A.els.length] : null, t: G.t }); G.zing = (G.zing || 0) + 1; if (G.zing % 2) tune([[A.spoon ? 300 : 620, 1]], .05, "triangle", .035);
}
const kfTargets = G => [...G.orbs, ...G.haz.filter(h => h.bat && !h.gone && G.t - h.t > h.warn), ...(G.mode === "open" ? [{ core: 1, x: KF_CORE[0], y: KF_CORE[1] }] : [])];
// A shot arrives.
function kfHit(s, o) {
  const G = kf, A = s.A;
  if (A.spoon) { G.ting++; kfPop(o.x, o.y - 30, lbAny(["Ting!", "Tonk!", "Boing!", "Clonk!"])); if (G.ting === 3) kgSay("Is that… a spoon?"); if (G.ting >= 16 && G.arms.length === 1) kfEnd("spoon"); return tune([[900, 1], [700, 1]], .06, "sine", .05); }
  if (o.bat) { o.gone = true; kfPop(o.x, o.y, "Poof!"); } else if (o.core) { G.hp--; G.flinch = G.t; } else { const good = A.els.includes(o.e); o.hp -= good ? 5 : 1; o.hit = G.t; if (good && o.hp <= 0) kfPop(o.x, o.y - 34, `${MO_EL[o.e][1]} Yes!`); else if (!good && !G.told && A.els.length) { G.told = true; kfPop(430, 250, `That one's weak to ${MO_EL[o.e][1]} ${MO_EL[o.e][0]}!`, "tip"); } if (o.hp <= 0) { G.orbs = G.orbs.filter(x => x !== o); tune([[392, 1], [587, 1], [784, 2]], .06, "triangle", .06); } }
  A.charge = Math.min(KF_FULL, A.charge + 1); if (A.charge === KF_FULL && !A.told) { A.told = true; kfPop(430, 250, `${MO_POWERS[A.pow][0]} ${MO_POWERS[A.pow][1]} is ready!`, "tip"); }
  if (o.core && G.hp % 4 === 0) { kgSay(lbAny(KG_VOICE[save.king.voice][4]), 1800); foAgain($("kgart"), "kgroar"); }
  kfCheck();
}
// Have the shadows gone, or has he had enough for now?
function kfCheck() {
  const G = kf; if (G.over) return;
  if (G.mode === "shadow" && !G.orbs.length) { G.mode = "open"; G.until = G.t + KF_OPEN; G.haz = G.haz.filter(h => h.slow); G.next = G.t + 4; $("kingpad").classList.add("kfopen"); kfPop(430, 240, "Now! Hit his heart!", "big"); tune([[523, 1], [659, 1], [784, 1], [1047, 3]], .09, "square", .05); }
  else if (G.mode === "open" && G.hp <= 0) kfPhase();
}
// The power of the artefact in use: it breaks every orb, or hits his heart eight times, and clears everything away.
function kfPower() {
  const G = kf, A = G?.arms[G.arm]; if (!kfLive()) return; if (A.spoon || A.charge < KF_FULL) return foAgain($("kftray").querySelector(".kfpow"), "foempty");
  A.charge = 0; const [icon, name] = MO_POWERS[A.pow], E = A.els.map(e => MO_EL[e]); G.haz = []; G.dark = Math.min(G.dark, G.t + .9); G.muddle = 0; G.trance = 0; G.hero.safe = Math.max(G.hero.safe, G.t + 1.5);
  const el = document.createElement("div"); el.innerHTML = Array.from({ length: 44 }, (_, i) => { const e = E[i % E.length], a = i * 2.39996, far = 140 + srnd(i + 3) * 300; return `<i class="gbp ${e[4]}" style="left:430px;top:220px;--x:${(Math.cos(a) * far * 1.3).toFixed(0)}px;--y:${(Math.sin(a) * far * .7).toFixed(0)}px;--a:${e[2]};--b:${e[3]};--k:${(.8 + srnd(i + 50) * 1.1).toFixed(2)};--r:${(a * 57.3 % 360).toFixed(0)}deg;animation-duration:1.5s;animation-delay:${(srnd(i + 80) * .5).toFixed(2)}s"></i>`; }).join(""); $("kffx").append(el); setTimeout(() => el.remove(), 2200);
  kfPop(430, 170, `${icon} ${name}!`, "big"); tune([[196, 1], [294, 1], [392, 1], [587, 3]], .1, "sawtooth", .05); foAgain($("kgart"), "kgroar");
  if (G.mode === "open") G.hp -= 8; else G.orbs = []; kfCheck();
}
function kfTrance() {
  const G = kf; if (G.t < G.trance) return; G.trance = G.t + 3.6; G.wig = 0; G.cluck = 0; G.next = Math.max(G.next, G.trance + .6); G.throwAt = Math.max(G.throwAt, G.trance + .3); G.haz = G.haz.filter(h => !h.eye);
  kfPop(430, 200, "You think you're a chicken! Wiggle left and right!", "tip"); tune([[660, 1], [520, 1], [660, 1], [520, 2]], .1, "triangle", .06);
}
function kfOuch() {
  const G = kf, H = G.hero; if (G.t < H.safe || G.demo) return; G.hearts--; H.safe = G.t + 2; kfPop(H.x, 310, lbAny(["Oof!", "Whoa!", "Yikes!", "Bonk!"])); tune([[220, 1], [165, 2]], .08, "triangle", .07); foAgain($("kfhero").firstChild, "kfbonk"); if (G.hearts <= 0) kfEnd(false);
}

// --- Each moment ---------------------------------------------------------------------------------------------------------------
function kfStep(dt) {
  const G = kf; if (!G) return; G.t += dt; const H = G.hero;
  if (G.demo) { if (!G.haz.length && G.t > Math.max(G.dark, G.muddle, .1)) return kfStop(); kfHazards(dt); return kfDraw(); }
  if (G.over) return;
  // Running: keys, a controller, or towards the mouse or finger.
  const K = kfIn.keys, on = (...k) => k.some(x => K[x]) ? 1 : 0, flip = G.t < G.muddle ? -1 : 1, slow = G.haz.some(h => h.slow && G.t - h.t > h.warn && Math.abs(h.slow - H.x) < 80) ? .42 : 1;
  let v = kfIn.pad ? kfIn.pad.vx : on("ArrowRight", "d") - on("ArrowLeft", "a"); if (v) kfIn.x = null; v *= flip;
  if (G.t < G.trance) {   // hypnotised: every change of direction wakes you a bit; until then you strut about and cluck
    const w = Math.sign(v || (kfIn.x !== null && Math.abs(kfIn.x - H.x) > 20 ? kfIn.x - H.x : 0)); if (w && w !== G.wig) { if (G.wig) G.trance -= .5; G.wig = w; }
    v = Math.sin(G.t * 3) * .4; if (G.t > G.cluck) { G.cluck = G.t + .9; kfPop(H.x + (H.x < 430 ? 90 : -90), 318, lbAny(["Cluck!", "Bk-bkaaaw!", "Buk buk buk!", "Peck peck!"])); } if (G.t >= G.trance) kfPop(430, 200, "You're awake!", "tip");
  }
  if (!v && kfIn.x !== null && !(G.t < G.trance)) { const to = flip < 0 ? 860 - kfIn.x : kfIn.x, d = to - H.x; v = Math.abs(d) < 5 ? 0 : Math.max(-1, Math.min(1, d / 26)); }
  H.x += v * KF_RUN * slow * dt; if (Math.abs(v) > .1) H.dir = v < 0 ? -1 : 1; H.go = Math.abs(v) > .1;
  if (!(G.t < G.trance) && (kfIn.down || K[" "] || kfIn.pad?.fire)) kfFire();
  kfHazards(dt); if (kf !== G || G.over) return; H.x = Math.max(34, Math.min(826, H.x));
  G.orbs.forEach(o => { const a = o.a + G.t * .42 * G.T[6]; o.x = 430 + Math.cos(a) * 270 * o.r; o.y = 200 + Math.sin(a) * 84 * o.r + Math.sin(G.t * 1.7 + o.a * 3) * 12; });
  for (const s of [...G.shots]) {
    const T = kfTargets(G).sort((a, b) => Math.hypot(a.x - s.x, a.y - s.y) - Math.hypot(b.x - s.x, b.y - s.y)), o = T[0];
    if (o) { const d = Math.hypot(o.x - s.x, o.y - s.y) || 1, k = Math.min(1, dt * 9); s.vx += ((o.x - s.x) / d * 680 - s.vx) * k; s.vy += ((o.y - s.y) / d * 680 - s.vy) * k; if (d < (o.core ? 40 : 30)) { G.shots.splice(G.shots.indexOf(s), 1); kfHit(s, o); if (kf !== G || G.over) return; continue; } }
    s.x += s.vx * dt; s.y += s.vy * dt; if (s.y < -40 || s.x < -40 || s.x > 900 || G.t - s.t > 3) G.shots.splice(G.shots.indexOf(s), 1);
  }
  if (G.mode === "open" && G.t > G.until) { G.mode = "shadow"; $("kingpad").classList.remove("kfopen"); kfOrbs(2); G.next = G.t + 2; kfPop(430, 200, "He's hiding again!", "tip"); }
  // His powers take turns, a little faster each time round. In between he throws shadows.
  if (G.t > G.next && G.mode === "shadow") { const P = kgPows(save.king), p = P[G.turn++ % P.length]; G.next = G.t + (G.T[3] + 1.4) * (1 - G.phase * .12); KF_DO[p](G); if (G.turn <= P.length) kfPop(430, 70, `${KG_POW[p][1]} ${KG_POW[p][0]}!`, "tip"); }
  if (G.t > G.throwAt) { G.throwAt = G.t + G.T[3] * .9 + Math.random(); kfBlob(G, H.x + kfAny(-30, 30), 0, false); }
  kfDraw();
}
function kfHazards(dt) {
  const G = kf;
  for (const h of [...G.haz]) {
    const q = (G.t - h.t - h.warn) / h.live; if (q >= 1 || h.gone) { G.haz = G.haz.filter(x => x !== h); continue; } if (q < 0) continue;
    if (h.boom && !h.done) { h.done = true; foAgain($("kingpad"), "foshake"); tune([[70, 2], [50, 3]], .07, "square", .07); }
    if (h.pull && !G.demo) G.hero.x += Math.sign(h.pull - G.hero.x) * 185 * dt;
    if (!G.demo && h.hit(G, q)) { if (h.eye) kfTrance(); else kfOuch(); if (kf !== G || G.over) return; }
  }
}
function kfDraw() {
  const G = kf, H = G.hero, near = Math.max(0, Math.min(1, (G.t - (G.darkFrom || 0)) / .9, (G.dark - G.t) / .9));
  const orbs = G.orbs.map(o => { const E = MO_EL[o.e], r = 27 + (G.t - o.hit < .14 ? 5 : 0); return `<g transform="translate(${o.x.toFixed(1)} ${o.y.toFixed(1)})"><circle r="${r + 13}" fill="${E[2]}" opacity=".25"/><circle r="${r}" fill="#140c26" ${foo(5)}/><circle r="${r - 3}" fill="none" stroke="${E[2]}" stroke-width="5" stroke-dasharray="${(6.283 * (r - 3) * o.hp / 5).toFixed(0)} 400" transform="rotate(-90)"/><text y="9" text-anchor="middle" font-size="24">${E[1]}</text></g>`; }).join("");
  const core = G.mode === "open" ? `<g transform="translate(${KF_CORE.join(" ")})"><circle r="${(66 + Math.sin(G.t * 5) * 5).toFixed(1)}" fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="26 16" transform="rotate(${(G.t * 40 % 360).toFixed(0)})"/></g>` : "";
  const shots = G.shots.map(s => s.A.spoon ? `<g transform="translate(${s.x.toFixed(0)} ${s.y.toFixed(0)}) rotate(${(G.t * 700 % 360).toFixed(0)})">${kfSpoon(.5)}</g>` : `<g transform="translate(${s.x.toFixed(0)} ${s.y.toFixed(0)}) rotate(${(Math.atan2(s.vx, -s.vy) * 57.3).toFixed(0)})"><path d="M-7,0 L0,34 L7,0Z" fill="${MO_EL[s.e][2]}" opacity=".6"/><path d="M0,-17 L10,-2 L0,13 L-10,-2Z" fill="${MO_EL[s.e][2]}" ${foo(3)}/><circle cy="-2" r="4" fill="#fff"/></g>`).join("");
  const dark = near > 0 ? `<radialGradient id="kfdk" gradientUnits="userSpaceOnUse" cx="${H.x.toFixed(0)}" cy="380" r="260"><stop offset=".3" stop-color="#05030b" stop-opacity="0"/><stop offset="1" stop-color="#05030b"/></radialGradient><rect width="860" height="480" fill="url(#kfdk)" opacity="${(near * .93).toFixed(2)}"/>` : "";
  const haz = G.haz.map(h => { const s = G.t - h.t; return s < h.warn ? h.draw(s / h.warn, false) : h.draw(Math.min(1, (s - h.warn) / h.live), true); }).join("");
  const dizzy = G.t < G.muddle ? `<g transform="translate(${H.x.toFixed(0)} ${KF_FLOOR - 118})">${[0, 1, 2].map(i => `<text x="${(Math.cos(G.t * 4 + i * 2.1) * 30).toFixed(0)}" y="${(Math.sin(G.t * 4 + i * 2.1) * 9).toFixed(0)}" font-size="20" text-anchor="middle">💫</text>`).join("")}</g>` : "";
  $("kfart").innerHTML = `<svg viewBox="0 0 860 480" width="860" height="480">${core}${dark}${orbs}${haz}${shots}${dizzy}</svg>`;
  if (G.demo) return;
  const m = $("kfhero").firstChild; m.parentNode.style.transform = `translate(${H.x.toFixed(1)}px, ${(H.y - (H.go ? Math.abs(Math.sin(G.t * 13)) * 7 : 0)).toFixed(1)}px) rotate(${H.go ? H.dir * 5 : 0}deg)`; m.classList.toggle("kfsafe", G.t < H.safe); m.classList.toggle("kftranced", G.t < G.trance);
  const A = G.arms[G.arm], P = $("kftray").querySelector(".kfpow"), full = A.charge >= KF_FULL, hud = JSON.stringify([G.hearts, G.phase, Math.max(0, G.hp), G.mode, A.charge, G.arm]); if (hud === G.hud) return; G.hud = hud;
  $("kfhud").innerHTML = `<span class="kfhearts">${"❤️".repeat(Math.max(0, G.hearts))}${"🖤".repeat(G.T[2] - Math.max(0, G.hearts))}</span><span class="kfking"><b>${esc(kgName())}</b><i>${esc(kgTitle())}</i><em>${[0, 1, 2].map(i => `<s><u style="width:${i < G.phase ? 0 : i > G.phase ? 100 : Math.max(0, G.hp) / G.T[4] * 100}%"></u></s>`).join("")}</em></span>`;
  P.classList.toggle("full", full); P.firstChild.style.width = A.spoon ? 0 : A.charge / KF_FULL * 100 + "%"; P.querySelector("span").textContent = A.spoon ? "🥄 No magic" : `${MO_POWERS[A.pow][0]} ${MO_POWERS[A.pow][1]}`;
}

// --- How it ends ---------------------------------------------------------------------------------------------------------------
function kfEnd(won) {
  const G = kf, S = save.kingfight, V = KG_VOICE[save.king.voice], pad = $("kingpad"); if (!G || G.over) return; G.over = won === true ? "won" : won || "lost"; G.padLock = true; kfIn.keys = {}; kfIn.down = false;
  pad.classList.remove("kflive"); kfButtons(); $("kfart").innerHTML = ""; $("kffx").querySelectorAll(".fopop, .kgsay").forEach(p => p.remove());
  if (won === true) {
    const secs = Math.round(G.t); G.secs = secs; G.was = S.best[S.level]; G.record = !G.was || secs < G.was; if (G.record) S.best[S.level] = secs; store();
    pad.classList.add("kfopen", "kfwon"); kfPop(430, 130, "The shadows are gone!", "big"); setTimeout(() => { if (kf === G) kgSay(V[5], 2800); }, 1700); tune([[392, 1], [523, 1], [659, 1], [784, 1], [1047, 4]], .14, "square", .05);
  } else { kgSay(won === "spoon" ? "Ha ha ha! A SPOON! Oh, that's the best thing that's happened in a thousand years." : "Whoooosh! Off you go.", 2100); $("kfhero").classList.add("kfgone"); tune([[330, 1], [262, 1], [196, 3]], .16, "triangle", .06); }
  if (recSilent) kfCard(); else setTimeout(() => { if (kf === G) kfCard(); }, won === true ? 4600 : 2200);
}
const kfMono = `<button class="big" data-kfmono>👑 Go to the Crown Monolith</button>`;
function kfCard() {
  const G = kf, n = G.T[2] - G.hearts, stars = n < 2 ? 3 : n <= G.T[2] / 2 ? 2 : 1, name = esc(kgName()), again = `<button class="big go" data-kfgo>⚔️ ${G.over === "won" ? "Battle him again" : "Try again"}</button>`;
  $("kfcard").innerHTML = `<div class="focard">${G.over === "won" ? `<b>👑 You beat ${name}!</b><strong>${"⭐".repeat(stars)}<s>${"⭐".repeat(3 - stars)}</s></strong><span>He wasn't a giant at all. He was mostly shadow. It took ${G.secs} seconds.${G.record ? G.was ? ` 🏆 A new record! It was ${G.was}.` : " 🏆 That's the record to beat!" : ` 🏆 Your record is ${G.was}.`}</span>${again}`
    : G.over === "spoon" ? `<b>🥄 It's only a spoon</b><span>Nothing ordinary can hurt ${name}. You need magic: make an artefact at the Crown Monolith, fill it with crystals and save it.</span>${kfMono}${again}` : `<b>💨 He blew you all the way home</b><span>${name} has ${3 - G.phase} ${3 - G.phase === 1 ? "shadow" : "shadows"} left. ${lbAny(["Try an artefact with different crystals: each orb is weak to one.", "Watch the floor: it shows where trouble is coming.", "Save your artefact's power for when his heart is showing."])}</span>${again}`}</div>`;
  whenQuiet($("kfcard"), G);
}

// --- Mouse, finger and keys (a controller is in pad.js) ------------------------------------------------------------------------------
const kfPoint = e => { const r = $("kingpad").getBoundingClientRect(); kfIn.x = Math.max(34, Math.min(826, (e.clientX - r.left) / r.width * 860)); };
$("kingpad").addEventListener("pointermove", e => { if (kfLive() && !e.target.closest("#kftray")) kfPoint(e); });
$("kingpad").addEventListener("pointerdown", e => { if (!kfLive() || e.button > 0 || e.target.closest("button")) return; e.preventDefault(); kfPoint(e); kfIn.down = true; });
for (const t of ["pointerup", "pointercancel", "blur"]) addEventListener(t, () => { kfIn.down = false; if (t === "blur") kfIn.keys = {}; });
addEventListener("keydown", e => {
  if (!kfLive() || e.target.closest?.("input, dialog")) return; const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (+k && kf.arms[+k - 1]) kfWield(+k - 1); else if (k === "q" || k === "e") kfWield(kf.arm + (k === "q" ? -1 : 1)); else if (k === "f" || k === "Enter" || k === "ArrowUp" || k === "w") { e.preventDefault(); if (!e.repeat) kfPower(); } else if (SB_KEYS.includes(k)) { e.preventDefault(); kfIn.keys[k] = true; }
});
addEventListener("keyup", e => { delete kfIn.keys[e.key.length === 1 ? e.key.toLowerCase() : e.key]; });

// --- The Battle! tab -----------------------------------------------------------------------------------------------------------------
function kfPanel() {
  const S = save.kingfight, M = kfMagic(), arms = kfArms(), hero = kfHero();
  return kgGo() + (M.length ? `<p class="ptip">Only magic from the Crown Monolith can hurt him. Break the shadow orbs, then hit his heart.</p>` : `<div class="empty">Nothing ordinary can hurt him. Only a magical artefact from the Crown Monolith has a chance. Make one, fill it with crystals and save it. Until then, all you have is a wooden spoon.<div class="brow">${kfMono}</div></div>`) +
    `<h3>How awake is he?</h3><div class="opts sopts">${Object.entries(KF_LEVEL).map(([v, T]) => `<button class="opt sopt${S.level === v ? " on" : ""}" data-kflevel="${v}"><span class="pthumb sthumb gbthumb"><span class="fotough">${T[1]}</span></span><span class="scenename">${T[0]}${S.best[v] ? ` 🏆 ${S.best[v]}s` : ""}</span></button>`).join("")}</div>` +
    (M.length ? `<h3>Which artefacts will you take? You're taking ${arms.length - 1}${M.length > 5 ? " (5 at most)" : ""}</h3><div class="kfbring">${M.slice().reverse().map(r => { const i = arms.findIndex(a => a.id === r.id), on = i >= 0, P = MO_POWERS[moPowerOf(r.pick)]; return `<button class="${on ? "on" : ""}" data-kfbring="${r.id}" aria-pressed="${on}"><span class="kfpic">${moArt({ ...MO_START, ...r.pick, aura: "none" })}</span><span class="kfinfo"><b>${esc(r.name)}</b><span>${[...new Set(moGems({ ...MO_START, ...r.pick }))].map(e => MO_EL[e][1]).join(" ")}</span><span>${P[0]} ${P[1]}</span><em>${on ? "✓ Taking it" : "Leaving it here"}</em></span>${on ? kfKbd(i) : ""}</button>`; }).join("")}</div><div class="brow">${kfMono}</div>` : "") +
    (save.people.length ? `<h3>Who's brave enough?</h3><div class="gallery">${save.people.map(p => `<button class="card${hero.id === p.id ? " on" : ""}" data-kfwho="${p.id}">${cardPic("person", p.pick)}<div class="nm">${esc(whoName(p))}</div></button>`).join("")}</div>` : "") +
    `<h3>How to play</h3><ul class="sbhow"><li>🖱️ Move the mouse to run and hold the button to fire. 👆 On a tablet, hold and drag. ⌨️ Arrow keys run, space fires, up is your artefact's power, Q and E change artefact. 🎮 The stick runs. Each artefact has its own button, shown on it: hold it to fire that one. LT or RT is its power.</li><li>Each orb shows the element it's weak to. An artefact with that crystal breaks it in one go.</li><li>The floor shows where trouble is coming. Get out of the way!</li><li>When his shadow falls, hit his heart before he hides again. Three times and he's beaten.</li></ul>`;
}
// Taps on the stage and in the panel; true if it was for the battle.
function kfClick(d) {
  const S = save.kingfight;
  if ("kfgo" in d) { if (kfLive()) { kfStop(); render(); } else { if (tab !== "Battle!") { tab = "Battle!"; render(); } kfStart(); } }
  else if (d.kfarm) { if (kfLive()) kfWield(+d.kfarm); } else if ("kfpow" in d) kfPower();
  else if ("kfmono" in d) { kfStop(); area = "Monolith"; tab = Object.keys(AREAS.Monolith.tabs)[0]; lastMonster = "monolith"; render(); scrollTo(0, 0); }
  else if (d.kflevel) { S.level = d.kflevel; store(); render(); } else if (d.kfwho) { S.hero = +d.kfwho; store(); render(); }
  else if (d.kfbring) { const id = +d.kfbring, now = kfArms().map(a => a.id).filter(Boolean); if (now.length === 1 && now[0] === id) toast("You'll need at least one!", 2200); else { if (!now.includes(id) && now.length >= 5) toast(`You can take five, so ${save.relics.find(r => r.id === now[0]).name} stays here.`, 3000); S.bring = now.includes(id) ? now.filter(x => x !== id) : [...now, id].slice(-5); store(); render(); } }
  else return false;
  return true;
}
