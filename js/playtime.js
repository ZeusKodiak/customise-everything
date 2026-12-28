// Playtime in the Playground (playground.js): who comes, and everything they do. Whoever's invited stands about on the grass, gets on things by
// themselves, and can be picked up and dropped on anything. Tapping a ride somebody's on pushes it faster, until they go flying off. And there are games:
// hide and seek, a ball, the ice cream van, bubbles and musical statues. save.playtime = { who: ["pid:5", "petid:2"...], record: the saved record musical statues dances to, or 0 for the game's own tune } (no who until somebody's
// chosen: then it's the first few people saved). The names here start with py or PY; places are on the 1720 x 960 board.
save.playtime ||= {};
const PY_MAX = 10, PY_LEFT = 70, PY_RIGHT = 1650, PY_TOP = 850, PY_LOW = 938;
const pyFind = key => { const [k, id] = key.split(":"), s = GUEST_KINDS.find(g => g[0] === k)?.[1]().find(o => o.id === +id); return s && { key, kind: k, name: whoName(s) || "", pick: s.pick }; };
const pyWho = () => { const all = (save.playtime.who || save.people.slice(0, 6).map(s => `pid:${s.id}`)).map(pyFind).filter(Boolean); return all.length || save.playtime.who ? all : [{ key: "me", kind: "pid", name: "", pick: save.pick }]; };
// Anyone, standing on (0, 0), about 150 tall.
function pyArt(kind, p) {
  if (kind === "pid") return nest(personArt(p), -62, -148, 124, 155);
  if (kind === "petid") { const z = .62 * PSIZES[p.psize || "normal"], a = nest(animalArt(p.pet, p.pcolour), -100 * z, -190 * z, 200 * z, 200 * z); return petClass(p) ? `<g class="${petClass(p)}">${a}</g>` : a; }
  if (kind === "monid") { const z = .27 * PSIZES[p.msize || "normal"]; return nest(monsterArt(p), -200 * z, -690 * z, 400 * z, 720 * z); }
  const z = .35; return nest(folkPic(kind, p), -200 * z, -FOLK_FEET * z, 400 * z, 480 * z);
}
// --- Everybody ------------------------------------------------------------------------------------------------------------------------------------------------
// pyKids: { key, kind, name, el, x, y, face, do: { n: what they're doing, t: how long for, ... } }. pyGame: the game going on, { n, t, ... }.
let pyKids = [], pyGame = null, pyHold = null, pyN = 0, pySaid = 0;
const pyLive = () => pgOn() && ["pgplay", "pgwho"].includes(pgTab()), pyAny = (a, b) => a + Math.random() * (b - a), pyEl = id => $("pgart").querySelector("#" + id);
const pyMake = svg => { const g = document.createElementNS("http://www.w3.org/2000/svg", "g"); g.innerHTML = svg; return g.firstElementChild; };
const pyScale = y => 1.22 + (y - PY_TOP) / 500, pyFree = k => ["stand", "walk", "trick"].includes(k.do.n) && !k.leaving;
const pyNew = (w, x, y) => ({ ...w, id: ++pyN, el: pyMake(`<g class="pykid" data-g="${pyN}"><rect x="-58" y="-156" width="116" height="162" fill="#0000"/><g data-pyart>${pyArt(w.kind, w.pick)}</g><g data-pyhas></g></g>`), x, y, face: 1, do: { n: "stand", t: 0, wait: pyAny(.4, 3) } });
function pyPut(k, dy = 0, r = 0, sx = 1, sy = 1) {
  const s = pyScale(Math.max(PY_TOP, Math.min(PY_LOW, k.y))); k.el.setAttribute("transform", `translate(${k.x.toFixed(1)} ${(k.y + dy).toFixed(1)}) rotate(${r.toFixed(1)}) scale(${(s * sx * (k.kind === "petid" ? k.face : 1)).toFixed(3)} ${(s * sy).toFixed(3)})`);
}
// Nearest the front goes on top.
function pySort() { const L = pyEl("pykids"); if (!L) return; const all = [...L.children], want = all.slice().sort((a, b) => (a.pyY?.() ?? 0) - (b.pyY?.() ?? 0)); if (want.some((e, i) => e !== all[i])) L.append(...want); }
const pyHome = k => { const L = pyEl("pykids"); if (k.el.parentNode !== L) L.append(k.el); k.el.pyY = () => k.do.n === "held" ? 9999 : k.y; };
function pySay(text, x, y, gap = 0) { if (gap && performance.now() - pySaid < gap) return; pySaid = performance.now(); const e = document.createElement("b"); e.className = "fopop"; e.style.cssText = `left:${Math.max(110, Math.min(750, x / 2))}px;top:${Math.max(40, Math.min(420, y / 2))}px`; e.textContent = text; $("pgfx").append(e); setTimeout(() => e.remove(), 1300); }
const pyOver = (k, text, gap) => pySay(text, k.x, k.y - 200, gap);
const pyDo = (k, n, more = {}) => { k.do = { n, t: 0, ...more }; }, pyStand = (k, wait = pyAny(1.2, 4)) => pyDo(k, "stand", { wait });
const pyWalk = (k, x, y, then) => { k.tag = null; pyDo(k, "walk", { x: Math.max(-160, Math.min(1880, x)), y: Math.max(PY_TOP, Math.min(PY_LOW, y)), then }); };
// Through the air to somewhere: h how high over the straight line, spin how many turns.
const pyFly = (k, x, y, h, secs, spin = 0, then) => pyDo(k, "fly", { fx: k.x, fy: k.y, x: Math.max(PY_LEFT, Math.min(PY_RIGHT, x)), y: Math.max(PY_TOP, Math.min(PY_LOW, y)), h, secs, spin, then });
const pyPlace = () => [pyAny(PY_LEFT + 40, PY_RIGHT - 40), pyAny(PY_TOP + 6, PY_LOW)];
// Whoever's coming walks on, whoever isn't any more walks off.
function pySync(fresh) {
  const want = pyWho(); if (fresh) pyKids = [];
  for (const k of pyKids) if (!k.leaving && !want.some(w => w.key === k.key)) { if (k.do.n === "ride") pyOffRide(k.do.i); pyGive(k); k.leaving = true; pyWalk(k, k.x < 860 ? -160 : 1880, k.y, () => { k.gone = true; }); }
  want.forEach((w, i) => { const old = pyKids.find(k => k.key === w.key && !k.gone); if (old) { if (old.leaving) { old.leaving = false; pyStand(old, .3); } return; }
    const [x, y] = [150 + (i + .5) * 1420 / want.length, PY_TOP + 14 + i % 3 * 34], k = pyNew(w, fresh ? x : i % 2 ? -120 : 1840, y); pyKids.push(k); pyHome(k); if (!fresh) pyWalk(k, x, y, () => pyTrick(k, "jump")); pyPut(k); });
  pySort();
}
// --- On the rides ---------------------------------------------------------------------------------------------------------------------------------------------
// pgGo[spot] = { kid, t: 0 to 1 through a go, goes: how many more, sp: how fast, push }. Outside Playtime a visitor (kid.once) has one go and vanishes.
const pySpotEl = i => $("pgart").querySelector(`[data-pgspot="${i}"]`), pyOpen = i => !pgGo[i] && !pyKids.some(k => k.do.to === i && k.do.n !== "ride");
function pyOn(k, i, goes = 1 + Math.floor(Math.random() * 2)) {
  if (pgGo[i]) pyOffRide(i); const G = pySpotEl(i); if (!G) return; G.querySelector(".pgkid")?.remove();
  G.append(pyMake(`<g class="pgkid"><clipPath id="pgfloor"><rect x="-900" y="-3000" width="1800" height="3012"/></clipPath><g clip-path="url(#pgfloor)"><g data-pgme></g></g></g>`));
  G.querySelector("[data-pgme]").append(k.el); k.el.removeAttribute("transform"); pyDo(k, "ride", { i }); pgGo[i] = { kid: k, t: 0, goes, sp: 1, push: 0, said: false }; pgPose(i, 0);
}
// Where somebody on a ride is, on the board.
function pyWhere(i) { const q = PG_KIND[save.playground["k" + i]].step(pgGo[i]?.t || 0, save.playground["t" + i]), z = PG_SIZE[save.playground["s" + i]][1]; return [pgX(i) + q.x * z, PG_Y + q.y * z]; }
function pyOffRide(i, still = false) {
  const R = pgGo[i]; if (!R) return; const k = R.kid, [x, y] = pyWhere(i); delete pgGo[i]; if (!k.once) { pyHome(k); k.x = x; k.y = y; } else k.el.remove();
  pySpotEl(i)?.querySelector(".pgkid")?.remove(); pgPose(i, 0); if (k.once || still) return; k.el.style.display = "";
  pyFly(k, pgX(i) + pyAny(-150, 150), pyAny(PY_TOP + 10, PY_LOW), 70, .55, 0, () => pyStand(k, pgAll ? .2 : undefined));
}
const PY_FAST = ["Faster!", "FASTER!", "Hold on!", "Too fast!", "Uh-oh…"];
function pyPush(i) {
  const R = pgGo[i]; if (!R) return; R.push++; R.sp = Math.min(2.2, R.sp + .28); R.goes = Math.max(R.goes, 2); const k = R.kid, n = Math.floor(R.push), [x, y] = pyWhere(i);
  if (R.push < 4.4 || k.once) { pySay(PY_FAST[Math.min(4, n - 1)], pgX(i), 300 + i % 2 * 50); return tune([[330 + n * 70, .6], [420 + n * 90, 1]], .06, "sine", .06); }
  const free = [0, 1, 2, 3, 4].filter(j => j !== i && pyOpen(j) && save.playground["k" + j] !== "none"), to = Math.random() < .6 && free.length ? lbAny(free) : null; pyOffRide(i, true); pySay("WHOOOOSH!", x, Math.max(160, y - 160));
  tune([[300, .5], [450, .5], [680, .5], [1020, 1], [0, 3], [500, 1], [300, 2]], .11, "sine", .07);
  pyFly(k, to == null ? pyAny(200, 1520) : pgX(to), to == null ? PY_LOW - 20 : PY_TOP, 620, 2.3, 2, () => { if (to != null && !pgGo[to]) { pyOn(k, to, 2); pySay("Ooh, this one!", pgX(to), 330); } else { pyOver(k, "Again! Again!"); pyTrick(k, "bow"); } }); k.do.to = to;
}
// Somebody walks over and gets on.
function pyGoOn(k, i, goes) { pyWalk(k, pgX(i) + pyAny(-40, 40), PY_TOP, () => pgGo[i] ? pyStand(k) : pyOn(k, i, goes)); k.do.to = i; }
// A ride's been tapped (or its button pressed): push whoever's on it, or call somebody over.
function pyRide(i) {
  if (pgGo[i]) return pyPush(i); if (pyGame && ["hide", "ice", "dance"].includes(pyGame.n)) pyEnd();
  const k = pyKids.filter(pyFree).sort((a, b) => Math.abs(a.x - pgX(i)) - Math.abs(b.x - pgX(i)))[0]; if (k) { pyGoOn(k, i, 3); return pyOver(k, lbAny(["Me! Me!", "My turn!", "Coming!"])); }
  const from = Object.keys(pgGo).find(j => !pgGo[j].kid.once); if (from == null) return; const m = pgGo[from].kid; pyOffRide(+from); m.do.to = i; m.do.then = () => pyGoOn(m, i, 3);
}
// Outside Playtime: somebody tries a ride once.
function pgRide(i) {
  if (pyLive()) return pyRide(i); const who = pyWho(), w = who[pgTurn++ % who.length] || pyFind(`pid:${save.people[0]?.id}`) || { key: "me", kind: "pid", name: "", pick: save.pick }; if (!w) return;
  pyOn({ ...pyNew(w, 0, 0), once: true }, i, 1); pyRun();
}
function pgPose(i, t) {
  const p = save.playground, G = pySpotEl(i); if (!G) return; const kid = G.querySelector(".pgkid"), q = PG_KIND[p["k" + i]].step(t, p["t" + i]);
  for (const n in q.mv) G.querySelector(`[data-mv="${n}"]`)?.setAttribute("transform", q.mv[n]); if (!kid) return;
  kid.querySelector("[data-pgme]").setAttribute("transform", `translate(${q.x.toFixed(1)} ${q.y.toFixed(1)}) rotate(${q.r.toFixed(1)}) scale(${((q.s || 1) * (q.flip ?? 1)).toFixed(3)} ${(q.s || 1).toFixed(3)})`); kid.style.display = q.hide ? "none" : "";
  const art = G.querySelector("[data-pgart]"), back = !!(q.back || q.dip); if (back !== (kid.nextElementSibling === art)) G.insertBefore(kid, back ? art : null);
}
// --- What each of them does -----------------------------------------------------------------------------------------------------------------------------------
const PY_TRICK = { jump: [.7, ["Wheee!", "Yay!", "Boing!"]], spin: [.9, ["Ta-da!", "I'm dizzy!"]], cart: [1.3, ["Cartwheel!", "Look at me!"]], bow: [1, ["Thank you!", "Ta-da!"]], tickle: [1.1, ["Hee hee hee!", "That tickles!"]], fall: [1.6, ["Oops!", "I meant to do that."]] };
function pyTrick(k, w = lbAny(["jump", "spin", "cart", "bow", "tickle", "fall"]), loud = false) { pyDo(k, "trick", { w }); if (loud) { pyOver(k, k.name && Math.random() < .4 ? `${k.name}!` : lbAny(PY_TRICK[w][1])); tune([[523, .5], [784, 1]], .07, "sine", .06); } }
function pyIdle(k) {   // nobody's told them what to do
  const G = pyGame?.n, free = [0, 1, 2, 3, 4].filter(i => pyOpen(i) && save.playground["k" + i] !== "none"), r = Math.random();
  if (free.length && (pgAll || r < (G ? .18 : .5))) return pyGoOn(k, lbAny(free), pgAll ? 1 : undefined);
  if (r < .75) return pyWalk(k, ...pyPlace()); pyTrick(k); if (Math.random() < .5) pyOver(k, lbAny(PY_TRICK[k.do.w][1]), 2500);
}
function pyStep(k, dt) {
  const D = k.do, t = D.t += dt;
  if (D.n === "ride" || D.n === "held") return;
  if (D.n === "stand") { pyPut(k, 0, 0, 1, 1 + .012 * Math.sin((t + k.id) * 3)); if (t > D.wait) pyIdle(k); return; }
  if (D.n === "walk") {
    const dx = D.x - k.x, dy = D.y - k.y, far = Math.hypot(dx, dy), go = (k.hurry || (pgAll || k.leaving ? 420 : 300)) * dt; if (Math.abs(dx) > 4) k.face = dx < 0 ? -1 : 1;
    if (far <= go) { k.x = D.x; k.y = D.y; k.hurry = 0; pyPut(k); if (D.then) D.then(); if (k.do === D) pyStand(k); return; }
    k.x += dx / far * go; k.y += dy / far * go; return pyPut(k, -Math.abs(Math.sin(t * 9)) * 13, Math.sin(t * 9) * 5);
  }
  if (D.n === "fly") {
    const u = Math.min(1, t / D.secs); k.x = pgMix(D.fx, D.x, u); k.y = pgMix(D.fy, D.y, u); const up = -D.h * pgHop(u); if (u >= 1) { pyPut(k); if (D.then) D.then(); if (k.do === D) pyStand(k); return; }
    return pyPut(k, up, 360 * D.spin * u);
  }
  if (D.n === "trick") {
    const [secs] = PY_TRICK[D.w], u = t / secs; if (u >= 1) return pyStand(k); const s = Math.sin(u * Math.PI);
    if (D.w === "jump") return pyPut(k, -110 * pgHop(u * 2 % 1) * (u < .5 ? 1 : .5)); if (D.w === "spin") return pyPut(k, -30 * s, 0, Math.cos(u * Math.PI * 4)); if (D.w === "cart") { k.x = Math.max(PY_LEFT, Math.min(PY_RIGHT, k.x + dt * 130 * (k.x > 860 ? -1 : 1))); return pyPut(k, -60 * s, 360 * u * (k.x > 860 ? -1 : 1)); }
    if (D.w === "bow") return pyPut(k, 0, 0, 1 + .12 * s, 1 - .28 * s); if (D.w === "tickle") return pyPut(k, 0, Math.sin(t * 16) * 7 * s, 1 + .05 * s, 1 - .05 * s); return pyPut(k, 0, 84 * pgEase(pgSeg(u, 0, .2)) * (1 - pgEase(pgSeg(u, .75, 1))));
  }
  if (D.n === "dance") { const b = pyGame?.beat || 0, m = k.id % 4, w = Math.sin(b * Math.PI); return pyPut(k, m === 1 ? -Math.abs(w) * 34 : -Math.abs(w) * 10, m === 2 ? w * 20 : w * 8, m === 3 ? Math.cos(b * Math.PI / 2) : 1, m === 0 ? 1 - .12 * Math.abs(w) : 1); }
  if (D.n === "statue") return pyPut(k, D.dy, D.r + (D.wob ? Math.sin(t * 14) * 5 * pgSeg(t, D.wob - 1.2, D.wob) : 0), D.sx); if (D.n === "bubble") { const B = D.b; k.x = B.x; k.y = B.y + 62; return k.el.setAttribute("transform", `translate(${B.x.toFixed(1)} ${(B.y + 62).toFixed(1)}) rotate(${(Math.sin(t * 1.5) * 14).toFixed(1)} 0 -62) scale(.86)`); }
  if (D.n === "queue") return pyPut(k, D.has ? 0 : -Math.abs(Math.sin(t * 4 + k.id)) * 10, D.has ? Math.sin(t * 5) * 3 : 0);
  if (D.n === "hide") { const P = D.p, up = pgHop(pgSeg((t + k.id * 1.7) % 6.5, 5.6, 6.5)); k.x = P.x; k.y = P.y - 6; return pyPut(k, -58 * up, 0, .92, .8); }
}
// --- The games -------------------------------------------------------------------------------------------------------------------------------------------------
const PY_GAMES = { hide: ["🙈", "Hide and seek"], ball: ["⚽", "Ball"], ice: ["🍦", "Ice cream van"], bubble: ["🫧", "Bubbles"], dance: ["🎵", "Musical statues"] };
const pyThings = () => pyEl("pykids"), pyAllOff = () => { pgAll = false; for (const i in pgGo) pyOffRide(+i); }, pyAdd = (svg, y) => { const e = pyMake(svg); e.pyY = y; pyThings().append(e); return e; };
const pyGive = k => { k.scoops = 0; k.el.querySelector("[data-pyhas]").innerHTML = ""; };
function pyEnd() {
  const G = pyGame; pyGame = null; $("pycover").className = ""; if (!G) return; for (const o of G.things || []) o.el.remove(); G.van?.remove(); if (G.n === "dance") partyMusic(false);
  for (const k of pyKids) { pyGive(k); if (["dance", "statue", "queue", "hide", "bubble"].includes(k.do.n)) { if (k.do.n === "bubble") pyFly(k, k.x, PY_TOP + 40, 0, .5); else pyStand(k, pyAny(.3, 2)); } }
}
function pyPlay(n) {
  const was = pyGame?.n; pyEnd(); if (was === n || !pyKids.length) return; const G = pyGame = { n, t: 0, things: [] }, all = pyKids.filter(k => !k.leaving); if (["hide", "ice", "dance"].includes(n)) { pyAllOff(); }
  if (n === "hide") { $("pycover").className = "on"; $("pycover").innerHTML = `<b>🙈</b><span>No peeping! They're hiding…</span>`; tune([[392, 1], [330, 1], [262, 1]], .9, "sine", .06); }
  if (n === "ball") { const o = { x: 860, y: 895, z: 700, vx: 60, vz: 0, r: 0 }; o.el = pyAdd(`<g data-py="ball" class="pytap"><ellipse data-sh rx="36" ry="9" fill="#0003"/><g data-ball><circle r="62" fill="#0000"/><circle r="38" fill="#fff" ${mkO(6)}/>${[0, 72, 144, 216, 288].map(a => `<path d="M0,-38 L10,-26 L0,-17 L-10,-26Z" fill="#e0444a" ${mkO(3)} transform="rotate(${a})"/>`).join("")}<circle r="11" fill="#3a7ad8" ${mkO(3)}/></g></g>`, () => o.y); G.ball = o; G.things.push(o); }
  if (n === "ice") { G.x = 2000; G.van = pyAdd(`<g><g data-van transform="translate(2000 930) scale(1.250)">${PG_FUN.van[1]().replace(/^<g transform="[^"]*"/, "<g")}</g></g>`, () => PY_LOW + 1); tune([[523, 1], [659, 1], [784, 2], [659, 1], [784, 1], [1047, 2], [0, 1], [988, 1], [784, 1], [880, 2], [784, 3]], .16, "triangle", .07); all.forEach((k, i) => { pyWait(k, () => { k.hurry = 520; pyWalk(k, 1240 - i * Math.min(160, 1130 / all.length), 892 + i % 2 * 34, () => pyDo(k, "queue")); }); }); }
  if (n === "dance") { pyTune(true); G.beat = 0; G.go = true; all.forEach((k, i) => pyWait(k, () => { k.hurry = 520; pyWalk(k, 130 + (i + .5) * 1460 / all.length, PY_TOP + 20 + i % 2 * 54, () => pyGame?.go ? pyDo(k, "dance") : pyStatue(k)); })); }
}
// Once they've hopped down off whatever they were on.
const pyWait = (k, f) => { if (k.do.n === "fly") k.do.then = f; else f(); };
const PY_PROP = [   // things to hide behind, about 190 tall
  `<path d="M-96,6 Q-124,-50 -84,-84 Q-88,-146 -30,-150 Q0,-196 44,-156 Q100,-150 88,-92 Q126,-50 96,6Z" fill="#4fae5a" ${mkO(6)}/><path d="M-50,-70 q16,14 32,0 M20,-104 q16,14 32,0 M10,-40 q16,14 32,0" fill="none" ${mkO(5, "#2f8a44")}/>`,
  `<path d="M-84,6 V-140 H84 V6Z" fill="#d8a868" ${mkO(6)}/><path d="M-84,-140 L-120,-176 H-10 L0,-140 L10,-176 H120 L84,-140Z" fill="#e8c088" ${mkO(6)}/><path d="M-20,-140 h40 v44 h-40Z" fill="#f4e2b8"/><path d="M-84,-140 H84" ${mkO(6)}/>`,
  `<path d="M-72,6 Q-96,-80 -72,-170 H72 Q96,-80 72,6Z" fill="#b0703a" ${mkO(6)}/><path d="M-82,-130 H82 M-82,-36 H82" ${mkO(17)}/><path d="M-82,-130 H82 M-82,-36 H82" ${mkO(8, "#c8ccda")}/><path d="M-28,-168 V4 M28,-168 V4" ${mkO(3, "#7a4a22")}/>`,
  `<path d="M-110,6 L-8,-196 H8 L110,6Z" fill="#3a9ad8" ${mkO(6)}/><path d="M-34,6 L0,-150 L34,6Z" fill="#1f5a8a" ${mkO(5)}/><path d="M0,-196 v-30 l34,12 l-34,12" fill="#ffd54a" ${mkO(4)}/>`,
];
// Hide and seek: everybody's behind something while your eyes are shut.
function pyHide(G) {
  const kids = pyKids.filter(k => !k.leaving), n = Math.min(9, Math.max(5, kids.length + 2)), at = shuffle(bits2(n)); G.kids = kids.length;
  for (let j = 0; j < n; j++) { const p = { x: 110 + j * 1500 / (n - 1), y: j % 2 ? 936 : 872, wob: 0 }, s = Math.min(1, 9 / n * .85); p.el = pyAdd(`<g data-py="hide${j}" class="pytap"><g data-prop><g transform="scale(${s.toFixed(2)} 1)">${PY_PROP[j % 4]}</g></g></g>`, () => p.y); p.el.setAttribute("transform", `translate(${p.x.toFixed(0)} ${p.y})`); G.things.push(p); }
  kids.forEach((k, i) => { const p = G.things[at[i % n]]; (p.kids ||= []).push(k); pyHome(k); pyDo(k, "hide", { p }); k.el.pyY = () => k.do.n === "held" ? 9999 : k.y; });
  $("pycover").className = ""; pySay("Coming, ready or not!", 860, 260);
}
const bits2 = n => Array.from({ length: n }, (_, i) => i);
function pyLook(p) {
  const G = pyGame, k = p.kids?.pop(); p.wob = .6; if (!k) { pySay(lbAny(["Nobody here!", "Just a frog! 🐸", "Not here!", "Only a sock! 🧦"]), p.x, p.y - 230); return tune([[262, .6], [220, 1]], .1, "triangle", .06); }
  G.kids--; pyOver(k, k.name ? `Found ${k.name}!` : "Found you!"); tune([[523, .5], [659, .5], [784, 1]], .08, "triangle", .08); pyFly(k, k.x + pyAny(-90, 90), PY_LOW, 170, .7, 0, () => pyTrick(k, "jump"));
  if (!G.kids) { G.done = G.t; pySay("You found everybody! 🎉", 860, 240); tune([[523, .5], [659, .5], [784, .5], [1047, 2]], .12, "triangle", .08); }
}
// Ice creams: everyone gets one, and a tap adds another scoop, until it topples.
const PY_SCOOP = ["#ff9ac8", "#fff3d0", "#8a5a36", "#9ae0b0", "#ffd54a", "#a8c8ff", "#c89af0"];
function pyCone(k) { k.el.querySelector("[data-pyhas]").innerHTML = `<g transform="translate(46 -62) rotate(8)"><path d="M-15,0 H15 L0,44Z" fill="#e0a35a" ${mkO(4)}/>${bits(k.scoops, i => `<circle cx="${(i ? Math.sin(i * 2.1) * 4 : 0).toFixed(1)}" cy="${-9 - i * 22}" r="17" fill="${PY_SCOOP[(i + k.id) % 7]}" ${mkO(4)}/>`)}</g>`; }
function pyScoop(k) {
  k.scoops++; if (k.scoops <= 7) { pyCone(k); k.do.t = 0; pyOver(k, k.scoops < 3 ? "Another scoop!" : k.scoops < 6 ? "More!" : "It's wobbling…"); return tune([[440 + k.scoops * 60, 1]], .09, "sine", .07); }
  pyGive(k); pyOver(k, "SPLAT!"); tune([[300, .5], [200, .6], [140, 1]], .1, "triangle", .08); pyDo(k, "queue"); k.do.again = true;
}
const PY_YUM = ["YUM!", "BRAIN FREEZE!", "Mmmmm!", "It's all down my chin!", "SLUUURP!"];
// Musical statues.
const pyTune = on => partyMusic(on, save.playtime.record || 0);
// On the stage while there's a game: stop it, and stop and start the music. The controller's B and Y do the same.
function pyHud() {
  const G = pyLive() && pyGame, on = pyLive() && (G || pgAll || padHand), key = k => padHere() ? `<kbd>${padName(k)}</kbd>` : "", html = !on ? "" : (G?.n === "dance" ? `<button class="big go" data-pymusic>${G.go ? "✋ Stop the music!" : "🎵 Start the music!"}${key("y")}</button><button class="big pysong" data-pynext title="Next song"><span>💿 ${esc(pyRecord()?.name || "The usual tune")}</span>${key("x")}</button>` : "") + `<button class="big" data-pyquit>✕ ${G || pgAll ? "Stop playing" : "Back to the buttons"}${key("b")}</button>`;
  const h = $("pyhud"); if (h.pyWas !== html) { h.innerHTML = html; h.pyWas = html; }
}
// The next song: the usual tune, then every record that's been saved, then round again.
function pyNext() { const L = [0, ...save.records.map(r => r.id)], S = save.playtime; if (L.length < 2) return toast("💿 Save a record at the Record Store, and they can dance to it here!", 3000); S.record = L[(L.indexOf(pyRecord()?.id || 0) + 1) % L.length]; store(); if (pyGame?.go) pyTune(true); }
const pyStatue = k => pyDo(k, "statue", { r: lbAny([-22, 14, 24, -10, 0]), dy: 0, sx: lbAny([1, 1, -1, 1.15]), wob: pyAny(2, 9) });
function pyMusic() {
  const G = pyGame; if (G?.n !== "dance") return; G.go = !G.go; pyTune(G.go); for (const k of pyKids) if (["dance", "statue"].includes(k.do.n) || (G.go && k.do.n === "stand")) G.go ? pyDo(k, "dance") : pyStatue(k);
  if (!G.go) pySay("FREEZE!", 860, 260);
}
function pyTickGame(dt) {
  const G = pyGame; if (!G) return; const t = G.t += dt;
  if (G.n === "hide") { if (!G.things.length && t > 2.8) pyHide(G); for (const p of G.things) { p.wob = Math.max(0, p.wob - dt); p.el.querySelector("[data-prop]").setAttribute("transform", `rotate(${(Math.sin(p.wob * 24) * p.wob * 10).toFixed(1)})`); } if (G.done && t > G.done + 3) { pyEnd(); render(); } }
  if (G.n === "ball") {
    const o = G.ball; o.x += o.vx * dt; o.z += o.vz * dt; o.vz -= 1500 * dt; o.y += ((o.ty ?? 895) - o.y) * dt; if (o.z < 0) { o.z = 0; o.vz = o.vz < -120 ? -o.vz * .68 : 0; o.vx *= .86; } if (o.x < 60) { o.x = 60; o.vx = Math.abs(o.vx); } if (o.x > 1660) { o.x = 1660; o.vx = -Math.abs(o.vx); } o.r += o.vx * dt * 1.2;
    o.el.setAttribute("transform", `translate(${o.x.toFixed(1)} ${o.y.toFixed(1)})`); o.el.querySelector("[data-ball]").setAttribute("transform", `translate(0 ${(-38 - o.z).toFixed(1)}) rotate(${o.r.toFixed(0)})`); o.el.querySelector("[data-sh]").setAttribute("transform", `scale(${Math.max(.4, 1 - o.z / 900).toFixed(2)})`);
    G.next = (G.next ?? 1.2) - dt; const free = pyKids.filter(pyFree); for (const k of free) if (Math.abs(k.x - o.x) < 62 && o.z < 110 && G.next < 0) { pyKick(k); break; }
    if (G.next < -.2 && !free.some(k => k.chase === G && k.do.n === "walk")) { const k = free.sort((a, b) => Math.abs(a.x - o.x) - Math.abs(b.x - o.x))[0]; if (k) { k.hurry = 480; pyWalk(k, o.x + o.vx * .3, o.y); k.chase = G; } }
  }
  if (G.n === "ice") {
    G.x = Math.max(1510, 2000 - t * 260) + (G.away ? (t - G.away) * 300 : 0); G.van.firstElementChild.setAttribute("transform", `translate(${G.x.toFixed(1)} ${(930 - Math.abs(Math.sin(t * 9)) * (G.x > 1510 ? 5 : 0)).toFixed(1)}) scale(1.250)`);
    const Q = pyKids.filter(k => k.do.n === "queue"); if (!G.away && t > 2.2 && t > (G.nextIce || 0)) { const k = Q.filter(q => !q.do.has).sort((a, b) => (a.do.again ? 1 : 0) - (b.do.again ? 1 : 0) || b.x - a.x)[0]; if (k) { k.do.has = true; k.do.t = 0; k.scoops = 1; pyCone(k); G.nextIce = t + .55; tune([[784, .5], [1047, 1]], .07, "sine", .06); } }
    for (const k of Q) if (k.do.has && k.do.t > 4.5) { pyOver(k, lbAny(PY_YUM)); if (--k.scoops > 0) { pyCone(k); k.do.t = 1.5; } else { pyGive(k); k.do.n = "x"; pyTrick(k, "jump"); } }
    if (!G.away && t > 5 && !Q.length && !pyKids.some(k => k.do.n === "walk" && k.hurry)) G.away = t; if (G.away && t > G.away + 2) { pyEnd(); render(); }
  }
  if (G.n === "bubble") {
    G.next = (G.next ?? 0) - dt; if (G.next < 0 && G.things.length < 14) { G.next = .55; pyBlow(pyAny(90, 1630), 900, pyAny(26, 62)); } G.lift = (G.lift ?? 2) - dt;
    if (G.lift < 0) { const k = lbAny(pyKids.filter(q => q.do.n === "stand" && !q.leaving)); G.lift = 3; if (k) { const b = pyBlow(k.x, k.y - 80, 112, k); pyDo(k, "bubble", { b }); pyOver(k, lbAny(["I'm floating!", "Whoa!", "Up I go!"])); } }
    for (const b of [...G.things]) { b.t += dt; b.y -= dt * (b.kid ? 85 : 105) * (b.kid && b.y < 330 ? 0 : 1); b.x += Math.sin(b.t * 1.6 + b.s) * dt * 46; b.x = Math.max(80, Math.min(1640, b.x)); if (b.y < -80 || (b.kid && (b.t > 11 || b.kid.do.b !== b))) pyPop(b, true); else b.el.setAttribute("transform", `translate(${b.x.toFixed(1)} ${b.y.toFixed(1)}) scale(${(1 + .04 * Math.sin(b.t * 5)).toFixed(3)} ${(1 - .04 * Math.sin(b.t * 5)).toFixed(3)})`); }
  }
  if (G.n === "dance") { if (G.go) G.beat += dt * 2.1; else for (const k of pyKids) if (k.do.n === "statue" && k.do.t > k.do.wob) { pyOver(k, lbAny(["Wobble…", "Whoops!", "You moved!"])); pyDo(k, "trick", { w: "fall" }); } if (G.go) for (const k of pyKids) if (k.do.n === "stand") pyDo(k, "dance"); }
}
function pyKick(k) { const G = pyGame, o = G.ball, dir = k ? (k.x > 860 ? -1 : 1) * (Math.random() < .75 ? 1 : -1) : Math.random() < .5 ? -1 : 1; o.vx = dir * pyAny(330, 720); o.vz = pyAny(620, 1080); o.z = Math.max(o.z, 4); o.ty = pyAny(862, 930); G.next = 1.1; tune([[180, .4], [340, .6]], .06, "triangle", .1); if (k) { pyTrick(k, "jump"); pyOver(k, lbAny(["BOOT!", "Kick!", "To me!", "GOAL!"]), 1200); } else pySay("BOOT!", o.x, o.y - o.z - 120); }
function pyBlow(x, y, r, kid) {
  const b = { x, y, t: 0, s: pyAny(0, 6), kid }; b.el = pyAdd(`<g data-py="bub${++pyN}" class="pytap"><circle r="${r + 14}" fill="#0000"/><circle r="${r}" fill="#dff6ff" fill-opacity=".28" stroke="#fff" stroke-width="7"/><circle r="${r}" fill="none" stroke="#5ab8e8" stroke-width="3"/><path d="M${-r * .62},${-r * .3} A${r * .7},${r * .7} 0 0 1 ${-r * .2},${-r * .66}" fill="none" stroke="#fff" stroke-width="${Math.max(6, r * .13)}" stroke-linecap="round"/></g>`, () => 9000); b.id = b.el.dataset.py; pyGame.things.push(b); return b;
}
function pyPop(b, quiet) {
  const G = pyGame, k = b.kid; G.things.splice(G.things.indexOf(b), 1); b.el.remove(); if (!quiet) { pySay("POP!", b.x, b.y); tune([[900, .3], [1300, .4]], .05, "sine", .08); }
  if (k && k.do.b === b) { k.y = b.y + 62; pyFly(k, k.x, pyAny(PY_TOP + 10, PY_LOW), 0, Math.max(.35, (PY_TOP - k.y) / 900), 0, () => { pyOver(k, lbAny(["Plop!", "Again!", "Bump!"])); pyTrick(k, "bow"); }); }
}
// --- Going round ------------------------------------------------------------------------------------------------------------------------------------------------
function pgTick(dt) {
  for (const i in pgGo) {
    const R = pgGo[i], K = PG_KIND[save.playground["k" + i]]; R.t += dt * R.sp / K.secs(save.playground["t" + i]); R.sp = Math.max(1, R.sp - dt * .1); R.push = Math.max(0, R.push - dt * .35);
    if (!R.said && R.t > .34) { R.said = true; pySay(lbAny(K.say), pgX(+i), 240 + i % 2 * 68, R.kid.once ? 0 : 1500); if (R.kid.once) tune([[523, .5], [659, .5], [784, .5], [1047, 1]], .08, "sine", .06); }
    if (R.t >= 1) { if (--R.goes > 0) { R.t = 0; R.said = false; pgPose(i, 0); } else pyOffRide(+i); } else pgPose(i, R.t);
  }
  if (!pyLive()) return; pyHud(); for (const k of [...pyKids]) pyStep(k, dt); for (const k of pyKids) if (k.gone) k.el.remove(); pyKids = pyKids.filter(k => !k.gone); pyTickGame(dt); pySort();
}
let pgRaf = 0, pgWas = 0, pgTurn = 0;
const pgLoop = now => { pgRaf = 0; if (!pgOn() || !(pyLive() || Object.keys(pgGo).length)) return void (pgWas = 0); pgTick(Math.min(.05, pgWas ? (now - pgWas) / 1000 : 0)); pgWas = now; pgRaf = requestAnimationFrame(pgLoop); };
const pyRun = () => { if (!pgRaf && !recSilent) pgRaf = requestAnimationFrame(pgLoop); };
function pgStop() { cancelAnimationFrame(pgRaf); pgRaf = pgWas = 0; if (pyGame) pyEnd(); pgAll = false; pyHold = null; for (const i in pgGo) delete pgGo[i]; pyKids = []; pyShown = ""; $("pgfx").innerHTML = ""; $("pycover").className = ""; pyHud(); }
// The stage in Playtime (playground.js's draw). It carries on while its buttons are pressed; only a different playground starts it again.
let pyShown = "";
function pyDraw() {
  const now = JSON.stringify(save.playground); if (pyShown !== now || !pyEl("pykids")) { const all = pgAll; pgStop(); pgAll = all; $("pgart").innerHTML = pgScene(save.playground).replace(/<\/svg>$/, `<g id="pykids"></g></svg>`); pyShown = now; pySync(true); } else pySync(false); pyHud(); pyRun();
}
// --- Picking them up, and tapping -----------------------------------------------------------------------------------------------------------------------------
$("pyhud").addEventListener("click", e => { const b = e.target.closest("button"); if (b) pyClick(b.dataset); });
$("pgpad").addEventListener("pointerdown", e => {
  const on = e.target.closest("[data-g], [data-py], [data-pgspot]"); if (!on || !pgOn()) return; const [x, y] = partyPoint(e).map(v => v * 2), k = pyLive() && on.dataset.g && pyKids.find(q => q.id === +on.dataset.g && !q.leaving);
  if (k && k.do.n !== "bubble" && k.do.n !== "hide") { pyHold = { k, x, y, moved: false }; try { $("pgpad").setPointerCapture(e.pointerId); } catch (err) {} e.preventDefault(); return; }
  if (on.dataset.py || k) return pyTap(on.dataset.py, k); const i = +(on.closest("[data-pgspot]")?.dataset.pgspot ?? on.dataset.pgspot); if (!Number.isFinite(i)) return;
  if (pyLive()) return pyRide(i); if (pgTab() === "pglook") { if (pgUsed().includes(i)) { if (!pgSel.delete(i)) pgSel.add(i); render(); } return; } if (pgGo[i]) pyPush(i); else pgRide(i);
});
// $("stage") too, as that's what a controller's pretend pointer moves over.
$("stage").addEventListener("pointermove", e => {
  if (!pyHold) return; const H = pyHold, k = H.k, [x, y] = partyPoint(e).map(v => v * 2); if (!H.moved) { if (Math.hypot(x - H.x, y - H.y) < 16) return; H.moved = true; if (k.do.n === "ride") pyOffRide(k.do.i, true); pyHome(k); pyDo(k, "held"); if (k.name) pySay(k.name, x, y - 230); }
  k.x = Math.max(40, Math.min(1680, x)); k.y = Math.max(140, Math.min(950, y + 80)); pyPut(k, 0, Math.sin(performance.now() / 160) * 8); const i = pyUnder(k); for (const G of $("pgart").querySelectorAll("[data-pgspot]")) G.classList.toggle("pydrop", +G.dataset.pgspot === i); pySort();
});
const pyUnder = k => { const i = Math.round((k.x - 172) / 344); return i >= 0 && i < 5 && k.y < 880 && save.playground["k" + i] !== "none" ? i : -1; };
function pyUp() {
  const H = pyHold; pyHold = null; if (!H) return; const k = H.k; if (!H.moved) return pyTap(null, k); for (const G of $("pgart").querySelectorAll(".pydrop")) G.classList.remove("pydrop"); const i = pyUnder(k);
  if (i >= 0) { pyOn(k, i, 3); pySay(lbAny(["Yes! This one!", "Wheee!", "My favourite!"]), pgX(i), 300); return tune([[392, .5], [523, .5], [659, 1]], .08, "triangle", .07); }
  pyFly(k, k.x, k.y, 0, k.y < PY_TOP ? Math.max(.3, (PY_TOP - k.y) / 900) : .1, 0, () => pyGame?.n === "dance" ? pyDo(k, pyGame.go ? "dance" : "stand", { wait: 2 }) : pyTrick(k, "bow"));
}
$("stage").addEventListener("pointerup", pyUp); $("stage").addEventListener("pointercancel", pyUp);
function pyTap(thing, k) {
  if (thing === "ball") return pyKick(); if (thing?.startsWith("hide")) return pyLook(pyGame.things[+thing.slice(4)]); if (thing) { const b = pyGame?.things.find(o => o.id === thing); return b && pyPop(b); }
  const n = k.do.n; if (n === "ride") return pyPush(k.do.i); if (n === "bubble") return pyPop(k.do.b); if (n === "hide") return pyLook(k.do.p); if (n === "queue") return k.do.has ? pyScoop(k) : pyOver(k, "I can't wait!"); if (n === "statue") { pyDo(k, "trick", { w: "tickle" }); pyOver(k, "Hee hee! Not fair!"); return; }
  if (n !== "fly") pyTrick(k, undefined, true);
}
// --- The tabs -----------------------------------------------------------------------------------------------------------------------------------------------------
const pyRecord = () => save.records.find(r => r.id === save.playtime.record);
const pgPlayPanel = () => `<div class="spells pygames"><button class="spell${pgAll ? " on" : ""}" data-pgall><span>🎉</span>${pgAll ? "Have a rest" : "Everybody play!"}</button>${Object.entries(PY_GAMES).map(([n, [icon, name]]) => `<button class="spell${pyGame?.n === n ? " on" : ""}" data-pygame="${n}"><span>${icon}</span>${name}</button>`).join("")}</div>
  <p class="ptip">${pyGame ? PY_TIP[pyGame.n] : "Pick anyone up and drop them on something. Then tap it to push them, faster and faster!"}</p>
  ${!pyGame || pyGame.n === "dance" ? `<h3>Music for musical statues</h3><div class="strow"><button class="tbtn tbig${pyRecord() ? "" : " on"}" data-pyrecord="0"><span class="tpic">🎵</span>The usual tune</button>${save.records.map(r => `<button class="tbtn tbig${pyRecord() === r ? " on" : ""}" data-pyrecord="${r.id}"><span class="tpic recpic">${recCover(r.pick, r.name)}</span>${esc(r.name)}</button>`).join("")}</div>${save.records.length ? "" : `<p class="ptip">Save a record at the Record Store, and they can dance to it here.</p>`}` : ""}
  <h3>Get on, or push!</h3><div class="opts sopts">${bits(5, i => { const K = PG_KIND[save.playground["k" + i]], none = save.playground["k" + i] === "none"; return `<button class="opt sopt" data-pgride="${i}" aria-label="${K.name}"><span class="pthumb sthumb gbthumb mkthumb">${none ? `<span class="fotough">🌱</span>` : pgThumb("t" + i, save.playground["t" + i])}</span><span class="scenename">${K.name}</span></button>`; })}</div>`;
const PY_TIP = { hide: "They're all behind something. Tap where you think somebody is!", ball: "Tap the ball to give it a big kick.", ice: "Tap anyone with an ice cream to add another scoop. How many before it topples?", bubble: "Tap the bubbles to pop them, especially the ones with somebody inside!", dance: "Stop the music and they all freeze. Tap a statue to tickle it!" };
function pgWhoPanel() {
  const here = new Set(pyWho().map(w => w.key)), cards = (list, k, word) => list.map(s => `<button class="card${here.has(`${k}:${s.id}`) ? " on" : ""}" data-pywho="${k}:${s.id}">${cardPic(word, s.pick)}<div class="nm">${esc(whoName(s))}</div></button>`).join("");
  const part = (title, list, k, word) => list?.length ? `<h3>${title}</h3><div class="gallery">${cards(list, k, word)}</div>` : "", any = GUEST_KINDS.some(([, l]) => l().length);
  return (any ? `<p class="ptip">Tap to invite someone, tap again to send them home. There's room for ${PY_MAX}.</p>` : `<div class="empty">Save some people, pets or monsters, and you can choose who comes. Until then it's the person you're making.</div>`) +
    part("People", save.people, "pid", "person") + part("Pets", save.pets, "petid", "pet") + part("Monsters", save.monsters, "monid", "troll") + part("Aliens", save.aliens, "alienid", "alien") + part("Droids", save.droids, "droidid", "droid") + part("Old people", save.oldies, "oldid", "resident");
}
function pyClick(d) {
  if ("pgall" in d) { if (!pgAll && ["hide", "ice", "dance"].includes(pyGame?.n)) pyEnd(); pgAll = !pgAll; if (pgAll) for (const k of pyKids) if (k.do.n === "stand") k.do.wait = 0; if (!pgAll) for (const i in pgGo) pyOffRide(+i); render(); return true; }
  if (d.pygame) { pyPlay(d.pygame); render(); return true; } if ("pynext" in d) { pyNext(); render(); return true; } if ("pymusic" in d) { pyMusic(); render(); return true; } if ("pyquit" in d) { if (pgAll) { pgAll = false; for (const i in pgGo) pyOffRide(+i, true); } pyEnd(); render(); if (padHand) padHandOut(); pyHud(); return true; }
  if ("pyrecord" in d) { save.playtime.record = +d.pyrecord; store(); if (pyGame?.go) pyTune(true); render(); return true; }
  if (d.pywho) { const now = pyWho().map(w => w.key).filter(k => k !== "me"), i = now.indexOf(d.pywho); if (i >= 0) now.splice(i, 1); else if (now.length >= PY_MAX) { toast("The playground's full! Send someone home to make room.", 2800); return true; } else now.push(d.pywho); save.playtime.who = now; if (pyGame) pyEnd(); store(); render(); return true; }
  return false;
}
