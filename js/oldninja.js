// The Ninja class at the Old People's Home (oldies.js, tab Ninja class → odninja): an old person throws away their stick
// and does backflips, star jumps and so on, and your characters copy them, in the same order. Three goes for each belt,
// each a bit longer; a mistake only means falling over on a cushion, and they show you again. Names here start nj/NJ.
// save.ninja: best ({belt: most hearts left}), team (up to NJ_TEAM keys like "pid:12"), sensei (a saved resident's id, or null
// for the one being made). A figure is a .njfig; njDo gives it a class nj-<move>, and style.css moves it, with its arms
// (.oarm, person.js's .parm) and legs (.oleg, .pleg) if it has them. Other characters do it with their whole body.
const NJ_MOVES = { star: { name: "Star jump", f: 523, pad: "a" }, flip: { name: "Backflip", f: 659, pad: "b" }, spin: { name: "Spin", f: 587, pad: "x" }, kick: { name: "High kick", f: 440, pad: "y" }, stand: { name: "Handstand", f: 349, pad: "up" }, chop: { name: "Karate chop", f: 392, pad: "right" }, splits: { name: "Splits", f: 294, pad: "down" }, wheel: { name: "Cartwheel", f: 698, pad: "left" } };
// `pad` is its button on a controller (pad.js), which is shown on it while one is connected.
// Belts: colour, how many of the moves, how long each go is, how fast (ms a move), and whether the moves' pictures show too.
const NJ_BELTS = { white: { name: "White", c: "#f7f7f7", moves: 3, goes: [2, 3, 3], ms: 1150, hint: 1 }, yellow: { name: "Yellow", c: "#ffd23f", moves: 4, goes: [3, 3, 4], ms: 1100, hint: 1 }, orange: { name: "Orange", c: "#ff8f2e", moves: 5, goes: [3, 4, 4], ms: 1050, hint: 1 }, green: { name: "Green", c: "#3fae5a", moves: 6, goes: [3, 4, 5], ms: 1050 },
  blue: { name: "Blue", c: "#3f7be0", moves: 7, goes: [4, 4, 5], ms: 1000 }, purple: { name: "Purple", c: "#8a4fd6", moves: 8, goes: [4, 5, 5], ms: 950 }, brown: { name: "Brown", c: "#8a5530", moves: 8, goes: [5, 5, 6], ms: 900 }, black: { name: "Black", c: "#2a2a34", moves: 8, goes: [5, 6, 7], ms: 850 } };
const NJ_TEAM = 3, NJ_HEARTS = 3, NJ_WAIT = 500;
save.ninja = { best: {}, team: [], sensei: null, ...save.ninja };
let NJ = null, njPick = null, njTimers = [];
const njKeys = Object.keys(NJ_BELTS), njOpen = b => njKeys.indexOf(b) === 0 || !!save.ninja.best[njKeys[njKeys.indexOf(b) - 1]];
const njNext = () => njKeys.find(b => !save.ninja.best[b]) || "black", njBelt = () => njPick && njOpen(njPick) ? njPick : njNext();
const njSoon = (f, ms) => { const t = setTimeout(f, ms); njTimers.push(t); return t; };
function njStop() { njTimers.forEach(clearTimeout); njTimers = []; NJ = null; }
// Little stick people doing each move, for the buttons.
const njIcon = m => { const L = { star: "M30,22 V38 M30,26 L12,12 M30,26 L48,12 M30,38 L14,54 M30,38 L46,54|30,14", flip: "M22,34 Q30,22 40,30 M40,30 L50,22 M40,30 L48,38 M22,34 L10,30 M22,34 L12,42|18,44", spin: "M30,24 V42 M30,30 L18,36 M30,30 L42,36 M30,42 L26,56 M30,42 L34,56|30,15", kick: "M26,24 L24,40 M26,28 L14,34 M26,28 L36,20 M24,40 L20,56 M24,40 L52,24|28,15", stand: "M30,20 V38 M30,38 L18,54 M30,38 L42,54 M30,20 L24,5 M30,20 L38,5|30,46", chop: "M26,24 V40 M26,28 L52,28 M26,28 L14,20 M26,40 L14,56 M26,40 L40,56|26,15", splits: "M30,28 V48 M30,34 L14,24 M30,34 L46,24 M30,48 L6,52 M30,48 L54,52|30,19", wheel: "M22,38 L38,22 M22,38 L6,38 M22,38 L20,54 M38,22 L38,6 M38,22 L54,22|14,48" }[m].split("|"), [x, y] = (m === "flip" ? "20,45" : m === "wheel" ? "15,47" : L[1]).split(",");
  const extra = { flip: `<path d="M10,20 A24,24 0 0 1 50,14 M50,14 l-9,-3 M50,14 l-2,-9" />`, spin: `<path d="M12,48 Q30,58 48,46 M48,46 l-8,-1 M48,46 l-3,7"/>`, wheel: `<path d="M44,50 A24,24 0 0 0 54,34 M54,34 l-6,5 M54,34 l3,7"/>`, chop: `<path d="M54,18 v20"/>` }[m] || "";
  return `<svg viewBox="0 0 60 60"><g fill="none" stroke="#ffd23f" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round">${extra}</g><path d="${L[0]}" fill="none" stroke="#fff" stroke-width="5.500" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${x}" cy="${y}" r="7.500" fill="#fff"/></svg>`; };
const njBeltArt = c => `<svg viewBox="0 0 120 60" class="njbelt"><path d="M4,18 Q60,30 116,18 V32 Q60,44 4,32Z" fill="${c}" stroke="#1b1640" stroke-width="4" stroke-linejoin="round"/><path d="M54,32 L36,56 L50,58 L62,36Z M64,32 L84,54 L70,58 L56,36Z" fill="${c}" stroke="#1b1640" stroke-width="4" stroke-linejoin="round"/><rect x="48" y="20" width="24" height="20" rx="6" fill="${c}" stroke="#1b1640" stroke-width="4"/></svg>`;
// Sets a figure off on a move, starting again if it's in the middle of one.
function njDo(el, m, ms = 900) {
  if (!el) return; for (const c of [...el.classList]) if (c.startsWith("nj-")) el.classList.remove(c);
  el.style.setProperty("--nj", ms + "ms"); void el.offsetWidth; el.classList.add("nj-" + m);
}
const njSensei = () => save.oldies.find(o => o.id === save.ninja.sensei) || { name: save.editingOldie >= 0 ? save.oldies[save.editingOldie].name : "Grandad Stan", pick: save.oldie };
const njTeam = () => { const L = save.ninja.team.filter(partnerOf); return L.length ? L : [save.people.length ? "pid:" + (save.people.find(p => p.id === save.star?.people) || save.people[0]).id : ""]; };
// A figure with its feet at (x, y): whoever it is, about 200 high.
const njAt = (x, y, bw, bh, feet, z, inner, cls, id = "") => `<div class="njat ${cls}" style="left:${x}px;top:${y}px"><i class="njsh"></i><div class="njfig"${id} style="left:${(-bw / 2 * z).toFixed(1)}px;top:${(-feet * z).toFixed(1)}px;width:${(bw * z).toFixed(1)}px;height:${(bh * z).toFixed(1)}px"><div style="width:${bw}px;height:${bh}px;transform:scale(${z});transform-origin:0 0">${inner}</div></div></div>`;
function njFigure(key, x, y, k = 1) {
  const P = partnerOf(key), look = pick => ({ ...worn(pick), held: "none", weapon: "none", cshield: "none" });   // hands free: weapons stay by the door
  if (!P || P.k === "pid") return njAt(x, y, 600, 720, 690, .3 * k, personArt(look(P ? P.one.pick : lookOf(save.pick, PERSON))), "njyou");
  if (P.k === "oldid") return njAt(x, y, 400, 480, 450, .58 * k, odArt(P.one.pick, undefined, { bare: true }), "njyou");
  if (P.k === "petid") return njAt(x, y, 200, 200, 190, .66 * k * (PSIZES[P.one.pick.psize] || 1), animalArt(P.one.pick.pet, P.one.pick.pcolour, true), "njyou");
  return njAt(x, y, 400, 720, 690, .36 * k, stageOf(P.k, P.one.pick), "njyou");
}
const NJ_WATCH = [{ hair: "big", hairc: "lilac", top: "dress", topc: "pink", specs: "cat" }, { hair: "bald", fuzz: "walrus", top: "waistcoat", topc: "navy", topc2: "red" }];
// The legs of somebody watching from an armchair (drawn over it, in its own size): knees forward, feet on the floor.
function njLegs(w) {
  const p = odTidy(w), skin = [PC.skin[p.skin]].flat()[0], long = ["trousers", "high", "pyjama", "leggings"].includes(p.legs), dress = p.top === "dress" || p.legs === "skirt" || p.legs === "kilt", c = long && p.top !== "dress" ? OD_COL[p.legc][0] : skin, lap = p.top === "dress" ? OD_COL[p.topc][0] : OD_COL[p.legc][0], f = p.feet === "bare" ? skin : OD_COL[p.feetc][0];
  const line = (d, k, n) => `<path d="${d}" fill="none" stroke="${shade(k, .55)}" stroke-width="${n + 5}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${k}" stroke-width="${n}" stroke-linecap="round" stroke-linejoin="round"/>`;
  return `<svg class="njlegs" viewBox="-66 -126 132 130" width="92" height="90">${[-1, 1].map(s => `<g class="njleg" style="animation-delay:${s > 0 ? .4 : 0}s">${line(`M${s * 17},-30 L${s * 19},-9`, c, 13)}<path d="M${s * 19 - 12},2 Q${s * 19 - 13},-11 ${s * 19},-11 Q${s * 19 + 13},-11 ${s * 19 + 12},2Z" fill="${f}" stroke="${shade(f, .55)}" stroke-width="3" stroke-linejoin="round"/></g>`).join("")}
    ${dress || p.legs === "shorts" ? `<path d="M-31,-46 H31 L34,${dress ? -20 : -28} Q0,${dress ? -13 : -24} -34,${dress ? -20 : -28}Z" fill="${lap}" stroke="${shade(lap, .55)}" stroke-width="3" stroke-linejoin="round"/>` : line("M-15,-41 L-17,-30", c, 17) + line("M15,-41 L17,-30", c, 17)}</svg>`;
}
function drawNinja() {
  const T = njTeam(), xs = [[400], [345, 465], [312, 405, 498]][T.length - 1], S = njSensei(), watch = save.oldies.filter(o => o.pick !== S.pick).slice(-2).map(o => o.pick), N = NJ, b = N ? N.belt : njBelt(), B = NJ_BELTS[b];
  while (watch.length < 2) watch.push({ ...OD_START, ...NJ_WATCH[watch.length] });
  $("oldpad").innerHTML = odRoom(true) + watch.map((w, i) => `<div class="njwatch" style="left:${182 + i * 104}px"><svg viewBox="-66 -126 132 130" width="92" height="90">${odChair(0, 0, ["#5b7fbd", "#5a9a6a"][i])}</svg><div class="njsit">${odArt({ ...w, aid: "none", legs: "trousers" }, "60 40 280 330")}</div>${njLegs(w)}<b class="njten">10</b></div>`).join("") +
    njAt(128, 386, 400, 480, 450, .62, odArt(S.pick, undefined, { bare: true }), "njold", ` id="njold"`) + `<div class="njstick">${odArt({ ...S.pick, aid: S.pick.aid === "none" ? "stick" : S.pick.aid }).replace(/<g class="">[\s\S]*<g class="odaid">/, `<g class=""><g class="odaid">`).replace(/<\/g><g class="oarm"[\s\S]*<\/g><\/svg>$/, "</g></g></svg>")}</div>` +
    T.map((k, i) => njFigure(k, xs[i], 388 + (i % 2) * 6, T.length > 2 ? .86 : 1)).join("") +
    `<div id="njtop"></div><div id="njsay"></div><div id="njpad"></div><div id="njcard"></div>`;
  if (!N) $("njcard").innerHTML = `<div class="njbox"><h2>🥷 Can you keep up with ${esc(S.name)}?</h2><p>Watch the moves, then do the same ones in the same order.</p>${njBeltArt(B.c)}<button class="big go" data-njgo="${b}">Try for the ${B.name} belt</button></div>`;
}
function njHud() {
  const B = NJ_BELTS[NJ.belt], you = NJ.phase === "you";
  $("njtop").innerHTML = `<span class="njname">${njBeltArt(B.c)}${B.name} belt</span><span>Go ${Math.min(NJ.go + 1, 3)} of 3</span><span class="njh">${"❤️".repeat(NJ.hearts)}${"🤍".repeat(NJ_HEARTS - NJ.hearts)}</span>`;
  $("njpad").className = you ? "you" : "";
  $("njpad").innerHTML = `<div class="njdots">${NJ.seq.map((m, i) => `<i class="${i < NJ.at ? "on" : ""}">${i < NJ.at ? njIcon(m) : ""}</i>`).join("")}</div><div class="njbtns">${Object.keys(NJ_MOVES).slice(0, B.moves).map(m => `<button data-njm="${m}"${you ? "" : " disabled"} title="${NJ_MOVES[m].name}">${padSet.on && padLoop ? `<kbd>${padName(NJ_MOVES[m].pad)}</kbd>` : ""}${njIcon(m)}<b>${NJ_MOVES[m].name}</b></button>`).join("")}</div>`;
}
const njTalk = (html, side = "old") => { const el = $("njsay"); if (el) el.innerHTML = html ? `<span class="${side}">${html}</span>` : ""; };
function njGo(belt) {
  njStop(); NJ = { belt, go: 0, hearts: NJ_HEARTS, seq: [], at: 0, phase: "show" }; drawNinja(); $("oldpad").classList.remove("njaway", "njyes"); void $("oldpad").offsetWidth;
  $("oldpad").classList.add("njaway");   // the stick goes flying
  tune([[392, .5], [0, .3], [523, 1.2]], .14, "square", .05); njNew(); njHud(); njTalk(["I shan't be needing that!", "Hold my stick, dear.", "Right! Watch and learn."][Math.random() * 3 | 0]);
  njSoon(njShow, 1500);
}
// A new set of moves for this go: never the same one three times running, and more than one sort.
function njNew() {
  const B = NJ_BELTS[NJ.belt], pool = Object.keys(NJ_MOVES).slice(0, B.moves), n = B.goes[NJ.go];
  do { NJ.seq = []; while (NJ.seq.length < n) { const m = pool[Math.random() * pool.length | 0]; if (NJ.seq.at(-1) === m && NJ.seq.at(-2) === m) continue; NJ.seq.push(m); } } while (new Set(NJ.seq).size < 2);
  NJ.at = 0;
}
function njShow() {
  const B = NJ_BELTS[NJ.belt], hint = B.hint || matchMedia("(prefers-reduced-motion: reduce)").matches; NJ.phase = "show"; NJ.at = 0; njHud(); njTalk("👀 Watch…");
  NJ.seq.forEach((m, i) => njSoon(() => { njDo($("njold"), m, B.ms * .88); tune([[NJ_MOVES[m].f, 1]], .22, "triangle", .08); njTalk(hint ? `<em>${njIcon(m)}</em>${NJ_MOVES[m].name}!` : `${i + 1}!`); }, 500 + i * B.ms));
  njSoon(() => { NJ.phase = "you"; njHud(); njTalk("Your turn!", "you"); }, 500 + NJ.seq.length * B.ms);
}
function njPress(m) {
  if (!NJ || NJ.phase !== "you") return;
  const figs = $("oldpad").querySelectorAll(".njyou .njfig");
  if (m !== NJ.seq[NJ.at]) {   // over they go, on to a cushion
    NJ.hearts--; NJ.phase = "oops"; figs.forEach(f => njDo(f, "flop", 1300)); njHud(); tune([[311, .5], [294, .5], [277, .5], [262, 1.2]], .14, "sawtooth", .04);
    if (NJ.hearts <= 0) { njTalk("Ooh dear. Kettle's on!"); return njSoon(() => njEnd(false), 1300); }
    njTalk(["Oops-a-daisy! Watch again.", "Close! Have another look.", "Not quite, dear. Like this…"][Math.random() * 3 | 0]);
    return njSoon(njShow, 1500);
  }
  figs.forEach(f => njDo(f, m, 620)); tune([[NJ_MOVES[m].f, 1]], .16, "triangle", .08); NJ.at++; njHud();
  if (NJ.at < NJ.seq.length) return;
  NJ.phase = "done"; NJ.go++; $("oldpad").classList.add("njyes"); njTalk(["Hi-YAH!", "Lovely footwork!", "Ooh, very good!", "You've been practising!"][Math.random() * 4 | 0]);
  tune([[523, .5], [659, .5], [784, 1]], .12, "triangle", .07);
  if (NJ.go >= 3) return njSoon(() => njEnd(true), 1000);
  njSoon(() => { $("oldpad").classList.remove("njyes"); njNew(); njShow(); }, 1300);
}
function njEnd(won) {
  const { belt, hearts } = NJ, B = NJ_BELTS[belt], i = njKeys.indexOf(belt), next = njKeys[i + 1], first = won && !save.ninja.best[belt], S = njSensei();
  NJ.phase = "over"; NJ.padLock = true; $("njpad").innerHTML = ""; njTalk("");
  if (won) { save.ninja.best[belt] = Math.max(save.ninja.best[belt] || 0, hearts); njPick = next || belt; store(); $("oldpad").querySelectorAll(".njfig").forEach(f => njDo(f, "star", 900)); tune([[523, .5], [523, .5], [659, .5], [784, .5], [1047, 1.6]], .13, "triangle", .08); }
  $("njcard").innerHTML = `<div class="njbox wait"><h2>${won ? `${B.name} belt!` : "Time for a cup of tea"}</h2>${won ? njBeltArt(B.c) + `<div class="njstars">${[1, 2, 3].map(n => `<span class="${n <= hearts ? "" : "off"}">⭐</span>`).join("")}</div>` : `<div class="njtea">🫖</div>`}<p>${won ? belt === "black" ? `${esc(S.name)} bows to you. There is nothing left to teach!` : first ? `${esc(S.name)} is impressed!` : "You've still got it!" : `${esc(S.name)} says you nearly had it. Have a biscuit and try again.`}</p>
    <div class="brow">${won && next ? `<button class="big go" data-njgo="${next}">Try for the ${NJ_BELTS[next].name} belt</button><button class="big" data-njgo="${belt}">Again</button>` : `<button class="big go" data-njgo="${belt}">${won ? "Again" : "Try again"}</button>`}</div></div>`;
  $("options").innerHTML = PANELS.odninja(); njSoon(() => $("njcard").querySelector(".njbox")?.classList.remove("wait"), NJ_WAIT);
}
function ninjaPanel() {
  const T = save.ninja.team, b = NJ && NJ.phase !== "over" ? NJ.belt : njBelt();
  const part = (title, k) => { const [word, list] = WED_KINDS[k]; return list().length ? `<h3>${title}</h3><div class="gallery">${list().map(s => { const key = `${k}:${s.id}`, n = T.indexOf(key); return `<button class="card${n >= 0 ? " on" : ""}" data-njwho="${key}">${cardPic(word, s.pick)}<div class="nm">${esc(whoName(s))}</div>${n >= 0 ? `<span class="wnum">${n + 1}</span>` : ""}</button>`; }).join("")}</div>` : ""; };
  return `<h3>Which belt?</h3><div class="strow njbelts">${njKeys.map(k => { const B = NJ_BELTS[k], n = save.ninja.best[k] || 0, ok = njOpen(k); return `<button class="tbtn${b === k ? " on" : ""}" data-njbelt="${k}"${ok ? "" : ` disabled title="Win the belt before it first"`}>${njBeltArt(B.c)}<b>${B.name}</b><i>${ok ? n ? "⭐".repeat(n) : "Not won yet" : "🔒"}</i></button>`; }).join("")}</div>
    ${save.oldies.length ? `<h3>Who's the teacher?</h3><div class="gallery">${save.oldies.map(o => `<button class="card${save.ninja.sensei === o.id ? " on" : ""}" data-njold="${o.id}">${cardPic("resident", o.pick)}<div class="nm">${esc(o.name)}</div></button>`).join("")}</div>` : `<p class="ptip">Save an old person, and they can be the teacher. Until then it's the one you're making.</p>`}
    <p class="ptip">Who's having a go? Tap up to ${NJ_TEAM}, and they'll all do the moves together.</p>` + (anyoneMade() ? part("People", "pid") + part("Pets", "petid") + part("Trolls", "monid") + part("Aliens", "alienid") + part("Droids", "droidid") + part("Old people", "oldid") : `<div class="empty">Save somebody first, and they can join in. Until then it's the person you're making.</div>`);
}
function ninjaClick(e) {
  const t = e.target.closest("button"); if (!t || t.disabled) return; const d = t.dataset, N = save.ninja;
  if (d.njgo) return njGo(d.njgo);
  if (d.njm) return njPress(d.njm);
  if (d.njbelt) { njPick = d.njbelt; njStop(); render(); }
  else if (d.njold) { N.sensei = N.sensei === +d.njold ? null : +d.njold; njStop(); store(); render(); }
  else if (d.njwho) { const i = N.team.indexOf(d.njwho); if (i >= 0) N.team.splice(i, 1); else { N.team.push(d.njwho); if (N.team.length > NJ_TEAM) N.team.shift(); } njStop(); store(); render(); }
}
$("oldpad").onclick = e => { if (odNinja()) ninjaClick(e); else if (e.target.closest("#odbig")) odTalk(); };
