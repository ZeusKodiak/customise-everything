// The Elves' Workshop, area "Workshop", at the North Pole (northpole.js): a Victorian factory, all brick, brass, pipes
// and steam, but for Christmas. Its game, Wrap presents (→ ewplay): toys ride the conveyor belt under the wrapping
// machine, each with a tag saying which paper it wants; press that paper while it's under the machine. A toy that
// gets past unwrapped comes round again. A shift ends when ew.N presents are in the sack. Nobody loses, and a wrong
// paper still wraps it (it just isn't perfect). Workshop (→ ewset) chooses how fast, how long, which toys, which machine.
// save.workshop: speed, length, toys, machine, best ({length: most perfect}). Shares body.atwed. Names start ew/EW.
// The stage is 560 × 480: the belt's top is at EW_BELT, the machine is over EW_AT.
const EW_BELT = 336, EW_AT = 280, EW_ZONE = 48;
const EW_PAPER = [   // matching a controller's A, B, X and Y
  { name: "Holly green", key: "1", pad: "a", c: "#2f9a4a", c2: "#e04848", art: (c2) => `<circle cx="8" cy="8" r="4" fill="${c2}"/><circle cx="14" cy="12" r="4" fill="${c2}"/>` },
  { name: "Candy stripes", key: "2", pad: "b", c: "#e04848", c2: "#fff", art: (c2) => `<path d="M-4,10 l14,-14 M6,24 l24,-24" stroke="${c2}" stroke-width="5"/>` },
  { name: "Snowflakes", key: "3", pad: "x", c: "#3f7be0", c2: "#fff", art: (c2) => `<path d="M10,2 v16 M3,6 l14,8 M3,14 l14,-8" stroke="${c2}" stroke-width="2.5"/>` },
  { name: "Gold stars", key: "4", pad: "y", c: "#e8b931", c2: "#c42a2a", art: (c2) => star(10, 10, 7, c2) },
];
const EW_SPEED = { gentle: { name: "Nice and gentle", icon: "🐢", v: 55 }, busy: { name: "Busy", icon: "🏃", v: 80 }, rush: { name: "Christmas Eve rush!", icon: "🚀", v: 115 } };
const EW_LENGTH = { short: { name: "Short shift (10)", icon: "⏱️", n: 10 }, normal: { name: "Normal shift (20)", icon: "🕰️", n: 20 }, long: { name: "Long shift (40)", icon: "🌙", n: 40 } };
const EW_TOYS = { shop: { name: "All sorts of toys", icon: "🧸" }, mine: { name: "Toys from the Toy Shop", icon: "🏪" }, mixed: { name: "A mixture", icon: "🎲" } };
const EW_MACHINE = { steam: { name: "Steam-powered", icon: "♨️", c: ["#c8963a", "#8a5a1a"] }, clockwork: { name: "Clockwork", icon: "⚙️", c: ["#8a8fa0", "#4a4f60"] }, candy: { name: "Candy cane", icon: "🍭", c: ["#e04848", "#fff"] } };
const EW_ROWS = { speed: ["How fast is the belt?", EW_SPEED], length: ["How long is the shift?", EW_LENGTH], toys: ["What's on the belt?", EW_TOYS], machine: ["The wrapping machine", EW_MACHINE] };
const EW_START = { speed: "busy", length: "normal", toys: "mixed", machine: "steam" };
save.workshop = { ...EW_START, best: {}, ...save.workshop };
for (const k in EW_ROWS) if (!EW_ROWS[k][1][save.workshop[k]]) save.workshop[k] = EW_START[k];
const ewO = (w = 4, c = "#1a1410") => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round"`;
let ew = null;   // the shift: {t, items, next, done, perfect, missed, N, over, stamp, raf}
const ewIn = { pad: null };
const ewOn = () => area === "Workshop" && tab === "Wrap presents";
const ewLive = () => !!ew && !ew.over;

// The factory, drawn once a visit: brick, girders, pipes, a big clock, gears, the belt and the machine.
function ewScene() {
  const M = EW_MACHINE[save.workshop.machine].c;
  const gear = (x, y, r, c, cls) => `<g transform="translate(${x} ${y})"><g class="${cls}">${Array.from({ length: 10 }, (_, i) => `<rect x="-6" y="${-r - 10}" width="12" height="16" fill="${c}" ${ewO(2)} transform="rotate(${i * 36})"/>`).join("")}<circle r="${r}" fill="${c}" ${ewO(3)}/><circle r="${r * .4}" fill="#3a2a1a"/><path d="M${-r * .8},0 H${r * .8} M0,${-r * .8} V${r * .8}" stroke="#3a2a1a" stroke-width="5"/></g></g>`;
  return `<svg viewBox="0 0 560 480" width="560" height="480"><rect width="560" height="480" fill="#6a2a1e"/>
    ${Array.from({ length: 22 }, (_, r) => `<path d="M0,${r * 18} H560" stroke="#4a1a12" stroke-width="2"/>${Array.from({ length: 12 }, (_, c) => `<path d="M${c * 50 + (r % 2) * 25},${r * 18} v18" stroke="#4a1a12" stroke-width="2"/>`).join("")}`).join("")}
    ${[110, 450].map(x => `<path d="M${x - 50},230 V110 a50,50 0 0 1 100,0 V230Z" fill="#1a2a4a" ${ewO()}/><path d="M${x},60 V230 M${x - 50},150 H${x + 50}" stroke="#2a1a12" stroke-width="6"/>${Array.from({ length: 6 }, (_, i) => `<circle cx="${x - 40 + i * 16}" cy="${100 + (i * 37) % 110}" r="3" fill="#fff" class="grflake" style="animation-delay:${i * .6}s"/>`).join("")}`).join("")}
    <rect x="0" y="0" width="560" height="26" fill="#3a3a44" ${ewO()}/>${Array.from({ length: 12 }, (_, i) => `<circle cx="${20 + i * 48}" cy="13" r="4" fill="#8a8a94"/>`).join("")}<path d="M0,26 L40,60 L80,26 L120,60 L160,26 L200,60 L240,26 L280,60 L320,26 L360,60 L400,26 L440,60 L480,26 L520,60 L560,26" stroke="#3a3a44" stroke-width="8" fill="none"/>
    <circle cx="280" cy="96" r="40" fill="#f6ecd0" ${ewO(6, "#a87a12")}/>${Array.from({ length: 12 }, (_, i) => `<path d="M280,62 v6" stroke="#3a2a1a" stroke-width="3" transform="rotate(${i * 30} 280 96)"/>`).join("")}<path d="M280,96 V70 M280,96 L298,104" stroke="#3a2a1a" stroke-width="4" stroke-linecap="round"/><path d="M262,60 q18,-16 36,0" stroke="#2f8a4a" stroke-width="8" fill="none"/><circle cx="280" cy="52" r="6" fill="#e04848"/>
    <path d="M30,60 V300 M530,60 V300" stroke="#8a5a1a" stroke-width="18"/><path d="M30,140 H200 M360,140 H530" stroke="#8a5a1a" stroke-width="14"/>${[[30, 140], [200, 140], [360, 140], [530, 140]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="12" fill="#c8963a" ${ewO(3)}/>`).join("")}
    ${[[90, 200], [470, 200]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="20" fill="#f6ecd0" ${ewO(5, "#c8963a")}/><path d="M${x},${y} l10,-10" stroke="#c42a2a" stroke-width="3" class="ewneedle" style="transform-origin:${x}px ${y}px"/>`).join("")}
    ${gear(60, 270, 30, "#8a8fa0", "ewspin")}${gear(110, 300, 20, "#c8963a", "ewspinb")}${gear(500, 270, 30, "#8a8fa0", "ewspinb")}
    ${[[170, 150], [390, 150]].map(([x, y]) => `<path d="M${x - 40},${y + 30} q40,20 80,0" stroke="#2f8a4a" stroke-width="10" fill="none"/>${[0, 1, 2, 3].map(i => `<circle cx="${x - 30 + i * 20}" cy="${y + 38 + (i % 2) * 4}" r="6" fill="${["#e04848", "#ffd54a", "#3f7be0", "#ff7ab8"][i]}" class="xlit" style="animation-delay:${i * .3}s"/>`).join("")}`).join("")}
    <rect y="${EW_BELT + 44}" width="560" height="100" fill="#3a2a22"/><path d="M0,${EW_BELT + 44} H560" stroke="#1a1410" stroke-width="4"/>
    <rect x="-10" y="${EW_BELT}" width="580" height="36" rx="18" fill="#2a2a30" ${ewO()}/><g class="ewbelt">${Array.from({ length: 32 }, (_, i) => `<path d="M${i * 20 - 20},${EW_BELT + 4} v28" stroke="#4a4a54" stroke-width="5"/>`).join("")}</g>${Array.from({ length: 10 }, (_, i) => `<circle cx="${18 + i * 58}" cy="${EW_BELT + 18}" r="11" fill="#8a8fa0" ${ewO(3)}/>`).join("")}
    ${[60, 500].map(x => `<path d="M${x - 14},${EW_BELT + 36} h28 l6,44 h-40Z" fill="#4a4a54" ${ewO(3)}/>`).join("")}
    <path d="M-10,200 H40 L60,${EW_BELT - 40} V${EW_BELT} H-10Z" fill="#5a5a64" ${ewO()}/><text x="18" y="250" text-anchor="middle" font-size="26">🧸</text>
    <g id="ewmachine"><path d="M${EW_AT - 74},${EW_BELT - 30} V120 H${EW_AT + 74} V${EW_BELT - 30}" fill="none" stroke="${M[1]}" stroke-width="16"/><rect x="${EW_AT - 80}" y="96" width="160" height="70" rx="12" fill="${M[0]}" ${ewO()}/>${save.workshop.machine === "candy" ? Array.from({ length: 8 }, (_, i) => `<path d="M${EW_AT - 74 + i * 20},100 l14,0 l-10,62 h-14Z" fill="#fff" opacity=".8"/>`).join("") : ""}
      <rect x="${EW_AT - 90}" y="80" width="40" height="40" rx="6" fill="${M[1]}" ${ewO(3)}/><path d="M${EW_AT + 54},80 V30 h20 v50" fill="${M[1]}" ${ewO(3)}/><g class="ewpuff"><circle cx="${EW_AT + 64}" cy="22" r="14" fill="#fff" opacity=".8"/><circle cx="${EW_AT + 80}" cy="6" r="10" fill="#fff" opacity=".6"/></g>
      ${EW_PAPER.map((p, i) => `<rect x="${EW_AT - 66 + i * 34}" y="110" width="28" height="44" rx="4" fill="${p.c}" ${ewO(2)}/>`).join("")}<circle cx="${EW_AT}" cy="182" r="14" fill="${M[1]}" ${ewO(3)}/></g></svg>`;
}
// The press that comes down on the toy, and the elves either side.
const ewPress = () => `<div id="ewpress"><svg viewBox="0 0 140 200" width="140" height="200"><rect x="62" y="0" width="16" height="120" fill="#8a8fa0" ${ewO(3)}/><rect x="10" y="116" width="120" height="30" rx="8" fill="${EW_MACHINE[save.workshop.machine].c[0]}" ${ewO()}/></svg></div>`;
const ewElf = (x, flip, cls) => `<div class="ewelf ${cls}" style="left:${x}px;${flip ? "transform:scaleX(-1)" : ""}"><svg viewBox="-50 -130 100 134" width="100" height="134"><path d="M-22,0 l-4,-40 h52 l-4,40Z" fill="#2f6a3a" ${ewO(3)}/><rect x="-26" y="-50" width="52" height="10" fill="#1a1410"/><rect x="-6" y="-52" width="12" height="14" fill="none" stroke="#e8b931" stroke-width="3"/><path d="M-24,-40 Q-28,-80 0,-82 Q28,-80 24,-40Z" fill="#c42a2a" ${ewO(3)}/><path d="M-14,-78 h28 v30 h-28Z" fill="#f6ecd0" ${ewO(2)}/><circle cy="-96" r="20" fill="#f6d0b0" ${ewO(3)}/><path d="M-20,-96 l-14,-8 l10,14 M20,-96 l14,-8 l-10,14" fill="#f6d0b0" ${ewO(2)}/><circle cx="-7" cy="-98" r="3" fill="#1a1410"/><circle cx="7" cy="-98" r="3" fill="#1a1410"/><path d="M-6,-88 q6,5 12,0" stroke="#1a1410" stroke-width="2.5" fill="none"/><path d="M-22,-110 h44 v-14 q-22,-10 -44,0Z M-30,-110 h60 v5 h-60Z" fill="#1a1410"/><rect x="-22" y="-114" width="44" height="4" fill="#2f8a4a"/><path d="M24,-70 l22,-22" stroke="#c42a2a" stroke-width="10" stroke-linecap="round"/></svg></div>`;
// A toy for the belt: one of yours, or one made up.
function ewToy() {
  const mine = save.toyshop.toys, use = save.workshop.toys === "mine" ? mine.length : save.workshop.toys === "mixed" ? mine.length && Math.random() < .5 : 0;
  if (use) return { ...TOY_START, ...mine[Math.random() * mine.length | 0].look, size: "normal" };
  const any = o => { const k = Object.keys(o); return k[Math.random() * k.length | 0]; }, look = { ...TOY_START, toy: any(TOYS), a: any(TOY_COL), b: any(TOY_COL), eyes: Math.random() < .7 ? "dots" : any(TOY_EYES), mouth: "smile", top: Math.random() < .7 ? "none" : any(TOY_TOP), back: "none", pat: Math.random() < .6 ? "plain" : any(TOY_PAT) };
  if (look.b === look.a) look.b = look.a === "white" ? "red" : "white";
  return look;
}
// A wrapped present, in paper p, w wide: a box with a bow.
const ewGift = (p, w = 74) => { const P = EW_PAPER[p], id = "ewp" + toyN++; return `<svg viewBox="0 0 100 100" width="${w}" height="${w}" overflow="visible"><defs><pattern id="${id}" width="20" height="20" patternUnits="userSpaceOnUse">${P.art(P.c2)}</pattern></defs><rect x="8" y="34" width="84" height="64" rx="4" fill="${P.c}" ${ewO(4)}/><rect x="8" y="34" width="84" height="64" fill="url(#${id})"/><rect x="2" y="24" width="96" height="18" rx="4" fill="${P.c}" ${ewO(4)}/><path d="M50,24 V98" stroke="${P.c2 === "#fff" ? "#ffd54a" : "#fff"}" stroke-width="10"/><path d="M50,24 q-30,-30 -32,-6 q4,10 32,6 q30,-30 32,-6 q-4,10 -32,6Z" fill="${P.c2 === "#fff" ? "#ffd54a" : "#fff"}" ${ewO(3)}/></svg>`; };
const ewTag = p => `<span class="ewtag" style="background:${EW_PAPER[p].c}"><svg viewBox="0 0 20 20" width="20" height="20">${EW_PAPER[p].art(EW_PAPER[p].c2)}</svg></span>`;

function drawWorkshop() {
  $("stage").style.background = "#3a1a12";
  $("nametag").textContent = "⚙️ Elves' Workshop";
  if (ew && !ew.over) return;   // a shift goes on through a redraw (the panel), it's only drawn once
  $("ewpad").classList.remove("ewdemo");
  $("ewpad").innerHTML = ewScene() + ewPress() + ewElf(140, false, "ewelfa") + ewElf(392, true, "ewelfb") + `<div id="ewsack"><svg viewBox="0 0 120 110" width="120" height="110"><path d="M10,100 Q0,40 30,30 L26,10 Q60,0 94,10 L90,30 Q120,40 110,100Z" fill="#8a2a1a" ${ewO()}/><path d="M28,30 Q60,40 92,30" stroke="#e8b931" stroke-width="6" fill="none"/></svg><div id="ewpile"></div></div><div id="ewitems"></div>
    <div id="ewbtns">${EW_PAPER.map((p, i) => `<button data-ewp="${i}" style="--c:${p.c}" title="${p.name}"><svg viewBox="0 0 20 20" width="34" height="34">${p.art(p.c2)}</svg><b>${padSet.on ? p.pad.toUpperCase() : p.key}</b></button>`).join("")}</div><div id="ewhud"></div><div id="ewmsg"></div><div id="ewsay"></div>`;
  if (!ewOn()) return ewDemo();
  ewCard(ew);
}
// The Workshop tab: no card in the way, just the belt running at the chosen speed with the chosen toys on it, so every
// choice shows. Pure CSS (each toy slides the whole way, one after another), nothing to stop.
function ewDemo() {
  const v = EW_SPEED[save.workshop.speed].v, dur = 680 / v, n = 4;
  $("ewpad").classList.add("ewdemo"); $("ewpad").style.setProperty("--ewdur", dur.toFixed(2) + "s");
  $("ewitems").innerHTML = Array.from({ length: n }, (_, i) => `<div class="ewitem ewslide" style="animation-delay:${(-i * dur / n).toFixed(2)}s"><div class="ewtoy">${toyArt(ewToy())}</div>${ewTag(i % 4)}</div>`).join("");
  $("ewhud").innerHTML = `<span>🎁 ${EW_LENGTH[save.workshop.length].n} presents a shift</span>`;
  $("ewpad").style.setProperty("--ewbelt", (20 / v).toFixed(3) + "s");
}
function ewCard(G) {
  const W = save.workshop, N = EW_LENGTH[W.length].n, best = W.best[W.length];
  if (!G) $("ewmsg").innerHTML = `<div class="ewcard"><b>🎁 Wrap the presents!</b><span>Each toy has a tag. When it's under the machine, press the paper on its tag. Miss one? It comes round again.</span><button class="big go" data-ewgo>▶ Start the shift</button>${best != null ? `<i>Most perfect wraps on a ${EW_LENGTH[W.length].name.toLowerCase()}: ${best} of ${N}</i>` : ""}</div>`;
  else {
    const stars = G.perfect >= G.N * .9 ? 3 : G.perfect >= G.N * .7 ? 2 : 1;
    $("ewmsg").innerHTML = `<div class="ewcard"><b>🔔 Shift over!</b><strong>${"⭐".repeat(stars)}<s>${"⭐".repeat(3 - stars)}</s></strong><span>${G.N} presents in Santa's sack, ${G.perfect} wrapped perfectly.${G.record ? " That's a new record!" : ""}</span><button class="big go" data-ewgo>▶ Another shift</button></div>`;
    whenQuiet($("ewmsg"), G);
  }
}
function ewStart() {
  ewStop(true);
  const W = save.workshop;
  ew = { t: 0, items: [], next: 0, done: 0, perfect: 0, missed: 0, N: EW_LENGTH[W.length].n, v: EW_SPEED[W.speed].v, over: false, stamp: 0, raf: 0, padAt: 0, made: 0 };
  $("ewmsg").innerHTML = ""; $("ewpile").innerHTML = ""; $("ewitems").innerHTML = ""; $("ewpad").classList.add("ewlive");
  ewHud();
  if (!new URLSearchParams(location.search).has("check")) { let last = performance.now(); const loop = now => { if (!ew || ew.over) return; ewStep(Math.min(.05, (now - last) / 1000)); last = now; ew.raf = requestAnimationFrame(loop); }; ew.raf = requestAnimationFrame(loop); }
}
function ewStop(quiet) { if (!ew) return; cancelAnimationFrame(ew.raf); ew = null; ewIn.pad = null; $("ewpad")?.classList.remove("ewlive"); if (!quiet && $("ewmsg")) drawWorkshop(); }
// One moment of the shift.
function ewStep(dt) {
  const G = ew; if (!G || G.over) return;
  G.t += dt; G.stamp = Math.max(0, G.stamp - dt);
  const v = G.v * (1 + .45 * G.done / G.N), gap = 190;
  // A new toy from the chute, when there's room and still presents to make.
  const waiting = G.items.filter(o => !o.wrapped).length;
  if (G.made < G.N && (!G.items.length || Math.min(...G.items.map(o => o.x)) > -40 + gap) && waiting < 4) {
    G.items.push({ id: G.made++, x: -60, look: ewToy(), want: Math.random() * 4 | 0, wrapped: null, perfect: false, el: null });
  }
  for (const o of G.items) o.x += v * dt;
  // Off the end: into the sack, or round again.
  for (const o of G.items.filter(o => o.x > 620)) {
    G.items.splice(G.items.indexOf(o), 1); o.el?.remove();
    if (o.wrapped != null) { G.done++; if (o.perfect) G.perfect++; $("ewpile").insertAdjacentHTML("beforeend", `<i style="left:${(G.done * 23) % 70}px;bottom:${Math.min(70, G.done * 3)}px">${ewGift(o.wrapped, 34)}</i>`); tune([[1047, .5], [1319, .5]], .1, "sine", .04); }
    else { G.missed++; o.x = -60 - gap * G.items.filter(x => x.x < 0).length; G.items.push(o); o.el = null; ewSay("🔄 Round it goes again!"); }
  }
  ewPlace(); ewHud();
  if (G.done >= G.N) ewEnd();
}
// Press a paper: the machine comes down on whatever's under it.
function ewWrap(p) {
  const G = ew; if (!G || G.over || G.stamp > .12) return;
  G.stamp = .3; const press = $("ewpress"); press?.classList.remove("ewstamp"); void press?.offsetWidth; press?.classList.add("ewstamp");
  const o = G.items.filter(o => o.wrapped == null && Math.abs(o.x - EW_AT) < EW_ZONE).sort((a, b) => Math.abs(a.x - EW_AT) - Math.abs(b.x - EW_AT))[0];
  if (!o) { tune([[110, .6]], .12, "sawtooth", .03); return; }
  o.wrapped = p; o.perfect = p === o.want; o.el?.remove(); o.el = null;
  if (o.perfect) { ewSay(["⭐ Perfect!", "⭐ Lovely wrapping!", "⭐ Spot on!", "⭐ Ho ho ho! Perfect!"][Math.random() * 4 | 0]); tune([[784, .5], [988, .5], [1175, 1]], .1, "square", .04); }
  else { ewSay("🙃 Wrong paper! Never mind, it's still a present."); tune([[392, .5], [330, 1]], .12, "triangle", .05); }
  ewPlace();
}
function ewPlace() {
  const box = $("ewitems"); if (!box) return;
  for (const o of ew.items) {
    if (!o.el) { o.el = document.createElement("div"); o.el.className = "ewitem"; o.el.innerHTML = o.wrapped != null ? ewGift(o.wrapped) : `<div class="ewtoy">${toyArt(o.look)}</div>${ewTag(o.want)}`; box.append(o.el); }
    o.el.style.transform = `translateX(${o.x.toFixed(1)}px)`; o.el.classList.toggle("under", o.wrapped == null && Math.abs(o.x - EW_AT) < EW_ZONE);
  }
}
function ewHud() { if (!ew || !$("ewhud")) return; $("ewhud").innerHTML = `<span>🎁 ${ew.done} / ${ew.N}</span><span>⭐ ${ew.perfect}</span>`; }
let ewSayT = 0;
function ewSay(t) { const el = $("ewsay"); if (!el) return; el.innerHTML = `<span>${t}</span>`; clearTimeout(ewSayT); ewSayT = setTimeout(() => el.isConnected && (el.innerHTML = ""), 1100); }
function ewEnd() {
  const G = ew, W = save.workshop; G.over = true; G.overAt = performance.now(); G.padLock = true; cancelAnimationFrame(G.raf);
  if (W.best[W.length] == null || G.perfect > W.best[W.length]) { G.record = W.best[W.length] != null; W.best[W.length] = G.perfect; store(); }
  $("ewpad").classList.remove("ewlive"); ewCard(G);
  tune([[523, 1], [659, 1], [784, 1], [1047, 3]], .14, "square", .05);
}
addEventListener("keydown", e => { if (!ewLive() || !ewOn()) return; const i = EW_PAPER.findIndex(p => p.key === e.key); if (i >= 0) { ewWrap(i); e.preventDefault(); } });
// The panels.
function ewPlayPanel() {
  const W = save.workshop, b = Object.keys(EW_LENGTH).filter(k => W.best[k] != null).map(k => `${EW_LENGTH[k].name}: <b>${W.best[k]} perfect</b>`);
  return `<p class="ptip">Each toy on the belt has a tag. When it's under the machine, press the paper on its tag!</p><div class="brow"><button class="big go" data-ewgo>▶ Start the shift</button></div>
    <h3>The papers</h3><div class="strow">${EW_PAPER.map((p, i) => `<button class="tbtn tbig" data-ewp="${i}"><span class="tpic" style="background:${p.c}"><svg viewBox="0 0 20 20" width="26" height="26">${p.art(p.c2)}</svg></span>${p.name}</button>`).join("")}</div>
    <h3>How to play</h3><ul class="sbhow"><li>👆 Tap the papers under the belt.</li><li>⌨️ Keys 1, 2, 3 and 4.</li><li>🎮 A, B, X and Y.</li></ul>${b.length ? `<p class="ptip">🏆 ${b.join(", ")}.</p>` : ""}`;
}
function ewSetPanel() {
  const W = save.workshop;
  return Object.entries(EW_ROWS).map(([k, [title, list]]) => `<h3>${title}</h3><div class="strow">` + Object.entries(list).map(([v, o]) => `<button class="tbtn tbig${W[k] === v ? " on" : ""}" data-ew="${k}:${v}"><span class="tpic">${o.icon}</span>${o.name}</button>`).join("") + `</div>`).join("") +
    (save.toyshop.toys.length ? "" : `<p class="ptip">🏪 Make some toys in the Toy Shop, and they'll come along the belt too.</p>`);
}
function workshopClick(e) {
  const t = e.target.closest("button"); if (!t) return;
  const d = t.dataset;
  if ("ewgo" in d) { if (!ewOn()) { tab = "Wrap presents"; ewStop(true); render(); } ewStart(); }
  else if (d.ewp != null) ewWrap(+d.ewp);
  else if (d.ew) { const [k, v] = d.ew.split(":"); save.workshop[k] = v; ewStop(true); store(); render(); }
}
$("ewpad").addEventListener("click", workshopClick);
function workshopSurprise() { const any = o => { const k = Object.keys(o); return k[Math.random() * k.length | 0]; }; for (const k in EW_ROWS) save.workshop[k] = any(EW_ROWS[k][1]); ewStop(true); store(); render(); }

// The Workshop on the map: a brick factory with tall chimneys, steam, a clock and a wreath. Door at (0, 0).
POLE_BUILDING_ART.workshop = () => `<ellipse cx="0" cy="6" rx="280" ry="36" fill="#a8c4ea"/>
  ${[-150, 140].map((x, i) => `<rect x="${x - 26}" y="${-470 + i * 30}" width="52" height="${300 - i * 30}" fill="#8a3a2a" ${poleO()}/><rect x="${x - 32}" y="${-480 + i * 30}" width="64" height="18" fill="#5a2a1a" ${poleO(3)}/><path d="M${x - 30},${-480 + i * 30} q30,-16 60,0" fill="#fff"/><g class="ewsmoke" style="animation-delay:${i * .8}s"><circle cx="${x}" cy="${-510 + i * 30}" r="24" fill="#e8eef8" opacity=".9"/><circle cx="${x + 24}" cy="${-550 + i * 30}" r="18" fill="#e8eef8" opacity=".7"/></g>`).join("")}
  <rect x="-240" y="-250" width="480" height="250" fill="#a8442e" ${poleO()}/>${Array.from({ length: 13 }, (_, r) => `<path d="M-240,${-240 + r * 19} H240" stroke="#7a2a1a" stroke-width="2"/>`).join("")}
  <path d="M-256,-250 L-200,-330 L-140,-250 L-84,-330 L-28,-250 L28,-330 L84,-250 L140,-330 L196,-250 L256,-330 V-250Z" fill="#4a4a54" ${poleO()}/><path d="M-256,-250 L-200,-330 L-180,-302 L-140,-250Z M-84,-330 L-28,-250 L-64,-272Z M28,-330 L84,-250 L48,-272Z M140,-330 L196,-250 L160,-272Z" fill="#fff"/>
  ${[-180, -100, 100, 180].map(x => `<path d="M${x - 30},-60 V-170 a30,30 0 0 1 60,0 V-60Z" fill="#ffd97a" ${poleO(3)}/><path d="M${x},-200 V-60 M${x - 30},-120 H${x + 30}" stroke="#5a2a1a" stroke-width="4"/>`).join("")}
  <circle cx="0" cy="-200" r="34" fill="#f6ecd0" ${poleO(5, "#a87a12")}/><path d="M0,-200 V-224 M0,-200 L16,-192" stroke="#26304a" stroke-width="4" stroke-linecap="round"/>
  <path d="M-46,0 V-100 a46,46 0 0 1 92,0 V0Z" fill="#2f6a3a" ${poleO()}/><path d="M0,-146 V0" stroke="#1f4a2a" stroke-width="4"/><circle cx="0" cy="-120" r="22" fill="none" stroke="#2f8a4a" stroke-width="10"/><circle cx="0" cy="-100" r="6" fill="#e04848"/>
  <rect x="-120" y="-24" width="240" height="24" fill="#cfd6e0" ${poleO(3)}/><path d="M-236,-250 h472" stroke="#fff" stroke-width="10" stroke-linecap="round"/>`;
