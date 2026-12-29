// Playing the games made at the Board Games Shop (boardgames.js), on its 🎉 Play tab: the race, snap, and noughts and crosses, by the rules that were chosen.
// Two to four can play the race, two the others; each is a person (taking turns on the same screen) or the computer.
// save.gameplay = { game (a saved game's id, or 0 for the one being made), who ("you,bot,none,none"), level, played: { [kind]: how many }, won: { [kind]: how many } }.
// One game at a time, in bq. Each kind has BQ_NEW (how it starts), BQ_ART (drawn once), BQ_STEP (each moment, given the seconds passed) and BQ_DRAW
// (moves what moves). Nothing uses timers, so check.js can play every game through; bq.blind skips the drawing. The names here start with bq or BQ.
save.gameplay = { game: 0, who: "you,bot,none,none", level: "normal", ...save.gameplay }; for (const k of ["played", "won"]) save.gameplay[k] = { ...save.gameplay[k] };
const BQ_WHO = { you: ["Person", "🙂"], bot: ["Computer", "🤖"], none: ["Nobody", "🚫"] }, BQ_LEVEL = { easy: ["Easy", "🐣"], normal: ["Normal", "🙂"], tricky: ["Tricky", "🦊"] }, BQ_BOTS = ["Beep-Boop", "Professor Dice", "Granny Rolls", "Captain Clank", "Lady Luck", "Sir Wins-a-Lot"];
let bq = null; const bqIn = { press: "" };
const bqPlain = () => save.editingBoardgame < 0 && Object.keys(GM_START).every(k => save.boardgame[k] === GM_START[k]), bqGame = () => save.boardgames.find(g => g.id === save.gameplay.game) || (bqPlain() ? save.boardgames.at(-1) : undefined), bqPick = () => bqGame()?.pick || save.boardgame, bqTitle = () => bqGame()?.name || gmName(), bqLive = () => !!bq && !bq.over;
const bqWho = type => { const W = String(save.gameplay.who).split(","); return [0, 1, 2, 3].map(i => i > 1 && type !== "race" ? "none" : BQ_WHO[W[i]] && !(i < 2 && W[i] === "none") ? W[i] : i ? i === 1 ? "bot" : "none" : "you"); };
const bqQ = s => $("gmart").querySelector(s), bqAt = (x, y, s, a) => `<g transform="translate(${(+x).toFixed(1)} ${(+y).toFixed(1)}) scale(${s})">${a}</g>`;
const bqV = (P, one, more) => P.name === "You" ? `You ${one}` : `${P.name} ${more}`;   // "You miss" or "Beep-Boop misses"

// --- Starting, stopping and what happens each moment -----------------------------------------------------------------------------------------------------------------------------
function bqStop() { if (!bq) return; cancelAnimationFrame(bq.raf); bq = null; bqIn.press = ""; $("gmpad").classList.remove("bqlive"); for (const id of ["bqfx", "bqhud", "bqcard"]) $(id).innerHTML = ""; }
const bqRest = () => { if (bq && !gmPlayTab()) bqStop(); if (area !== "Games") for (const id of ["gmart", "bqcard"]) $(id).innerHTML = ""; };   // game.js's draw
function bqStart() {
  bqStop(); document.activeElement?.blur?.(); const p = gmTidy({ ...GM_START, ...bqPick() }), W = bqWho(p.type).filter(w => w !== "none"), men = W.filter(w => w === "you").length, bots = shuffle([...BQ_BOTS]); let n = 0;
  const pl = W.map((w, i) => { const one = p.type === "race" && p.pc === "people" && save.people.slice(-8).reverse()[i]; if (w === "you") n++; return { bot: w === "bot", name: one ? one.name : w === "bot" ? bots.pop() : men === 1 ? "You" : `Player ${n}` }; });
  bq = { p, type: p.type, title: bqTitle(), pl, turn: 0, t: 0, last: 0, wait: 0, then: null, tell: null, ...BQ_NEW[p.type](p, pl) }; $("nametag").textContent = ""; $("bqcard").innerHTML = ""; $("gmpad").classList.add("bqlive"); bqPaint(); bqHud(); bqButtons();
  tune([[523, 1], [659, 1], [784, 1], [1047, 2]], .1, "square", .035); if (!recSilent) bq.raf = requestAnimationFrame(bqLoop);
}
const bqLoop = now => { const G = bq; if (!G) return; bqStep(Math.min(.05, G.last ? (now - G.last) / 1000 : 0)); G.last = now; if (bq === G && !G.over) G.raf = requestAnimationFrame(bqLoop); };
function bqStep(dt) {
  const G = bq; if (!G || G.over) return; G.t += dt; if (G.wait > 0) { G.wait -= dt; G.waited += dt; if (G.tell && bqIn.press === "go" && G.waited > .5) G.wait = 0; if (G.type !== "snap" || G.hold) bqIn.press = ""; if (G.wait <= 0) { G.wait = 0; const f = G.then; G.then = null; if (G.tell) { G.tell = null; bqTold(); } f?.(); } }
  else BQ_STEP[G.type](G, dt); if (bq === G && !G.over) { bqIn.press = ""; if (!G.blind) BQ_DRAW[G.type](G, dt); }
}
const bqPause = (secs, then) => { bq.wait = secs; bq.waited = 0; bq.then = then; };
// A message in the middle, for a while (or until the button's pressed), and then what's next.
function bqTell(icon, text, then, secs = 1.900, card = "") { bq.tell = { icon, text, card }; bqTold(); bqPause(secs, then); }
const bqTold = () => { if (bq.blind) return; const T = bq.tell; $("bqfx").querySelector(".bqtell")?.remove(); if (T) $("bqfx").insertAdjacentHTML("beforeend", `<div class="bqtell bq${bq.type}${T.card ? " bqbonus bq" + T.card : ""}" style="${bq.type === "race" ? `top:${bqSpot(bq, bq.turn)[1] < 240 ? 350 : 130}px` : ""}">${T.card ? "<em>BONUS CARD</em>" : ""}<i>${T.icon}</i><b>${esc(T.text)}</b></div>`); };
function bqPop(text, x = 430, y = 240, cls = "") { if (bq?.blind) return; const e = document.createElement("b"); e.className = "fopop " + cls; e.style.cssText = `left:${x}px;top:${y}px`; e.textContent = text; $("bqfx").append(e); setTimeout(() => e.remove(), cls ? 1700 : 1300); }
const bqPaint = () => { $("gmart").innerHTML = `<svg viewBox="0 0 860 480" width="860" height="480">${gmTable(bq.p)}${BQ_ART[bq.type](bq)}</svg>`; };
const bqGoText = () => bqLive() ? "🏳️ Stop" : "▶️ Play!", bqButtons = () => document.querySelectorAll("#options [data-bqgo]").forEach(b => { b.textContent = bqGoText(); b.classList.toggle("fofire", bqLive()); });
const BQ_NEW = {}, BQ_ART = {}, BQ_STEP = {}, BQ_DRAW = {}, BQ_HUD = {};

// --- The race ------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const BQ_SILLY = ["Moo like a cow!", "Pull your silliest face!", "Stand on one leg until your next turn!", "Talk like a robot until your next turn!", "Do a chicken dance!", "Pat your head and rub your tummy!", "Sneeze like an elephant!", "Everybody has to clap for you!", "Say \"bananas\" after everything until your next turn!", "Be a statue for five seconds!", "Tell a joke. The worse, the better!", "Shake hands with your own foot!", "Bow to everybody. Then to a chair.", "Whisper a secret to your elbow!"];
const BQ_CARD = {   // [what it says, what it does, a number]
  good: [["You find a short cut!", "go", 4], ["The wind is behind you.", "go", 2], ["A kind stranger gives you a lift.", "go", 5], ["You feel lucky.", "again"], ["Everybody else stops for a sandwich.", "rest"], ["You're swept along by a brass band.", "go", 3], ["Everybody else trips over a cat.", "others", 3]],
  bad: [["Your shoelace comes undone.", "miss"], ["You dropped your hat. Go and get it!", "go", -3], ["That was the wrong way!", "go", -5], ["You stop to talk to a snail. It's a slow talker.", "miss"], ["You forgot to shut the door.", "go", -4], ["You step in something. You don't want to know what.", "go", -2]],
  silly: [["Moo like a cow!", ""], ["Swap places with somebody. Nobody knows why.", "swap"], ["You find a sock. It isn't yours. Nothing happens.", ""], ["Everybody goes back 1. Blame the wind.", "all"], ["Talk like a pirate until your next turn!", ""], ["You're now the Mayor of Biscuits. Well done.", ""], ["Do your best evil laugh!", ""]] };
const BQ_DICE = { d6: 6, two: 6, d3: 3, d10: 10 };
BQ_NEW.race = (p, pl) => { for (const P of pl) Object.assign(P, { pos: 0, miss: 0, stuck: false }); return { L: gmCells(p), dice: p.die === "two" ? [3, 4] : [1], rolling: 0, turns: 0, show: pl.map(() => null), deck: [] }; };
const bqSpot = (G, i) => { const P = G.pl[i], z = gmSquareSize(G.p), [x, y] = G.L[P.pos], here = G.pl.filter(o => o.pos === P.pos), j = here.indexOf(P), n = here.length; return [16 + x + (n > 1 ? (j % 2 ? 1 : -1) * z * .24 : 0), 18 + y + z * .24 + (n > 2 ? (j > 1 ? 1 : -1) * z * .16 : 0)]; };
const bqBest = G => G.pl.reduce((a, P) => P.pos > a.pos ? P : a);
function bqNext() {   // whose go is it?
  const G = bq, P = G.pl[G.turn]; if (P.again) P.again = false; else if (G.extra) { G.turn = G.pl.indexOf(G.extra); G.extra = null; } else G.turn = (G.turn + 1) % G.pl.length; G.ready = G.t; if (++G.turns > 500) return bqEnd(G.pl.indexOf(bqBest(G))); bqHud();
}
// The squares walked over, one at a time: n is how many, forwards or back.
function bqWalk(P, n, then) {
  const G = bq, last = gmLast(G.p); if (!n) return then(); let to = P.pos + n; if (to > last && G.p.end === "exact") return bqTell("🎯", `Too many! ${bqV(P, "need", "needs")} exactly ${last - P.pos}.`, then, 1.600); const path = []; let at = P.pos, d = Math.sign(n);
  for (let i = 0; i < Math.abs(n); i++) { if (at === last && d > 0) { if (G.p.end !== "bounce") break; d = -1; } if (at === 0 && d < 0) break; at += d; path.push(at); } let i = 0;
  const hop = () => { if (i >= path.length) return P.pos === last ? bqEnd(G.pl.indexOf(P)) : then(); P.pos = path[i++]; tune([[330 + P.pos * 14, .5]], .06, "triangle", .07); bqPause(.21, hop); }; hop();
}
const bqBack = (L, n) => { for (const P of L) { P.pos = Math.max(0, P.pos - n); P.stuck = false; } };
function bqCard(P, then) {
  const G = bq, K = { good: ["good"], bad: ["bad"], both: ["good", "bad"], silly: ["silly"], all: ["good", "bad", "silly"] }[G.p.bonus]; if (!G.deck.length) G.deck = shuffle(K.flatMap(k => BQ_CARD[k].map(c => [k, ...c]))); const [kind, text, what, n] = G.deck.pop(), others = G.pl.filter(o => o !== P);
  const more = what === "go" ? ` ${n > 0 ? "Go forward" : "Go back"} ${Math.abs(n)}.` : what === "again" ? " Roll again." : what === "miss" ? " Miss a turn." : what === "rest" ? " They miss a turn." : what === "others" ? ` They go back ${n}.` : "";
  tune(kind === "bad" ? [[330, 1], [262, 2]] : [[659, 1], [880, 2]], .1, "triangle", .08); G.cards = (G.cards || 0) + 1;
  bqTell({ good: "😀", bad: "😈", silly: "🤪" }[kind], text + more, () => { if (what === "go") return bqWalk(P, n, () => bqSquare(P, 1, then)); if (what === "again") P.again = true; else if (what === "miss") P.miss++; else if (what === "rest") for (const o of others) o.miss++; else if (what === "others") bqBack(others, n); else if (what === "all") bqBack(G.pl, 1); else if (what === "swap") bqSwap(P, lbAny(others)); then(); }, 2.800, kind);
}
const bqSwap = (P, o) => { if (!o) return; [P.pos, o.pos] = [o.pos, P.pos]; P.stuck = o.stuck = false; };
function bqSquare(P, depth, then) {   // what the square does. depth: how many have been set off already
  const G = bq, k = gmAt(G.p, P.pos), S = GM_SQ[k], others = G.pl.filter(o => o !== P); if (!S || depth && G.p.chain === "no" || depth > 4) return then(); const on = () => bqSquare(P, depth + 1, then), say = (t, f, secs) => { tune([[523, .5], [659, .5], [587, 1]], .08, "square", .035); bqTell(S[0], t, f, secs); };
  if (k === "m") return say(`${bqV(P, "miss", "misses")} the next turn!`, () => { P.miss++; then(); }); if (k === "b") return say("Go back 3!", () => bqWalk(P, -3, on), 1.200); if (k === "f") return say("Go forward 3!", () => bqWalk(P, 3, on), 1.200); if (k === "r") return say("Roll again!", () => { P.again = true; then(); }, 1.200); if (k === "c") return bqCard(P, then);
  if (k === "w") { const o = others.filter(o => o.pos !== P.pos).sort((a, b) => Math.abs(a.pos - P.pos) - Math.abs(b.pos - P.pos))[0]; return say(o ? `${bqV(P, "swap", "swaps")} places with ${o.name === "You" ? "you" : o.name}!` : "Nobody to swap with!", () => { bqSwap(P, o); then(); }); }
  if (k === "s") return say(`Oh no! ${bqV(P, "go", "goes")} all the way back!`, () => { P.pos = 0; then(); }); if (k === "p") return say("What a pong! Everybody else goes back 2!", () => { bqBack(others, 2); then(); }); if (k === "h") return say(`${bqV(P, "are", "is")} stuck! Roll 3 or more to get off.`, () => { P.stuck = true; then(); }); if (k === "d") return say(lbAny(BQ_SILLY), then, 3.200);
  const T = []; for (let i = 1; i < gmLast(G.p); i++) if (gmAt(G.p, i) === "t") T.push(i); const to = T[(T.indexOf(P.pos) + 1) % T.length]; return say(to === P.pos ? "Round and round, and back where you started!" : to > P.pos ? "Whoosh! Off to the next one!" : "Whoosh! All the way back to the first one!", () => { P.pos = to; then(); });
}
function bqLand(P, then) {
  const G = bq, o = P.pos && P.pos < gmLast(G.p) && G.p.land !== "none" && G.pl.find(o => o !== P && o.pos === P.pos); if (!o) return then(); const who = o.name === "You" ? "you" : o.name;
  if (G.p.land === "go") return bqTell("🎲", `Bump! ${bqV(o, "get", "gets")} the next go!`, () => { G.extra = o; then(); }, 1.500); bqTell(G.p.land === "start" ? "🏠" : "⏪", G.p.land === "start" ? `Bump! That sends ${who} back to the start!` : `Bump! That pushes ${who} back 3!`, () => { if (G.p.land === "start") bqBack([o], 99); else bqBack([o], 3); then(); }, 1.700);
}
function bqWhat(P, w, then) {   // what a 6, or a 1, does
  const others = bq.pl.filter(o => o !== P); if (w === "again") return bqTell("🎲", `${bqV(P, "get", "gets")} another go!`, () => { P.again = true; then(); }, 1.100); if (w === "card") return bqCard(P, then); if (w === "silly") return bqTell("🤪", lbAny(BQ_SILLY), then, 3.200);
  if (w === "others") return bqTell("💨", "Everybody else goes back 2!", () => { bqBack(others, 2); then(); }, 1.500); if (w === "miss") return bqTell("💤", `${bqV(P, "miss", "misses")} the next turn!`, () => { P.miss++; then(); }, 1.500); if (w === "start") return bqTell("🏠", "Back to the start!", () => { P.pos = 0; then(); }, 1.500); then();
}
function bqRoll() {
  const G = bq, P = G.pl[G.turn], p = G.p, N = BQ_DICE[p.die], D = G.dice = G.dice.map(() => 1 + Math.random() * N | 0), sum = D.reduce((a, b) => a + b), what = (p.die === "two" ? D[0] === D[1] : sum === N) ? p.six : sum === 1 ? p.one : "none"; G.rolling = .8; G.rolls = (G.rolls || 0) + 1; tune([[196, .4], [247, .4], [220, .4], [294, .4], [262, .4], [392, 1]], .11, "square", .03);
  bqPause(1.150, () => { if (D.length > 1) bqPop(`${sum}!`, 748, 280); if (P.stuck) { if (sum < 3) return bqTell("🍯", "Still stuck!", bqNext, 1.300); P.stuck = false; bqPop("Schlurp! Free!", 330, 220); } bqWalk(P, sum * (what === "double" ? 2 : 1), () => bqSquare(P, 0, () => bqLand(P, () => bqWhat(P, what, bqNext)))); }); bqHud();
}
BQ_STEP.race = G => { const P = G.pl[G.turn]; if (P.miss) { P.miss--; return bqTell("💤", `${bqV(P, "miss", "misses")} this turn.`, bqNext, 1.300); } if (P.bot ? G.t - (G.ready || 0) > .7 : bqIn.press === "go") bqRoll(); };
BQ_ART.race = G => bqAt(16, 18, 1, gmRaceArt(G.p)) + gmPanelBack(650, 18, 196, 446) + `<g data-m="dice"></g><g data-m="men">${G.pl.map((P, i) => `<g data-man="${i}">${gmPiece(G.p, i)}</g>`).join("")}</g>`;
BQ_DRAW.race = (G, dt) => {
  G.pl.forEach((P, i) => { const [x, y] = bqSpot(G, i), s = G.show[i] ||= { x, y }, d = Math.hypot(x - s.x, y - s.y), k = Math.min(1, dt * 13); s.x += (x - s.x) * k; s.y += (y - s.y) * k; const up = d > 4 ? Math.min(16, d * .4) : i === G.turn && !G.wait ? Math.abs(Math.sin(G.t * 4)) * 5 : 0; bqQ(`[data-man="${i}"]`)?.setAttribute("transform", `translate(${s.x.toFixed(1)} ${(s.y - up).toFixed(1)}) scale(${{ 20: 1.25, 30: 1.1, 40: .95 }[G.p.len]})`); });
  const men = bqQ('[data-m="men"]'), order = G.pl.map((P, i) => i).sort((a, b) => G.show[a].y - G.show[b].y).join(""); if (men && order !== G.order) { G.order = order; for (const i of order) men.append(men.querySelector(`[data-man="${i}"]`)); }
  if (G.rolling > 0) G.rolling = Math.max(0, G.rolling - dt); const face = G.rolling > 0 ? (G.t * 11 | 0) : -1, key = face + ":" + G.dice; if (key !== G.diceKey) { G.diceKey = key; const N = BQ_DICE[G.p.die], e = bqQ('[data-m="dice"]'); if (e) e.innerHTML = G.dice.map((v, i) => `<g transform="translate(${748 + (i - (G.dice.length - 1) / 2) * 76} 332) rotate(${face < 0 ? i * 8 - 4 : face * 47 % 360})">${gmDie(face < 0 ? v : 1 + (face * 7 + i * 3) % N, G.dice.length > 1 ? 58 : 70)}</g>`).join(""); }
};
BQ_HUD.race = G => { const P = G.pl[G.turn], z = G.pl.length > 3 ? 54 : 62; return `<div class="bqwho">${G.pl.map((o, i) => `<span class="${o === P ? "on" : ""}" style="height:${z - 8}px"><svg viewBox="-28 -58 56 66">${gmPiece(G.p, i)}</svg><b>${esc(o.name)}</b><i>${o.miss ? "💤" : o.stuck ? "🍯" : ""}</i></span>`).join("")}</div><button class="big go bqroll" data-bqpress="go" ${P.bot || G.wait > 0 ? "disabled" : ""}>${P.bot ? "Computer's go" : `🎲 Roll!`}${!P.bot && padHere() ? ` <kbd>${padName("a")}</kbd>` : ""}</button>`; };

// --- Snap. The cards come one at a time, onto the left pile and then the right. press p0 or p1 is somebody shouting ---------------------------------------------------------------------
const BQ_PACE = { slow: 2.400, normal: 1.650, fast: 1.100 }, BQ_QUICK = { easy: [.7, 1.150, .2], normal: [.45, .85, .1], tricky: [.27, .52, .03] };   // how long a computer takes, as a part of the time there is, and how often it misses
BQ_NEW.snap = (p, pl) => { for (const P of pl) Object.assign(P, { cards: 0, quiet: 0, right: 0 }); return { left: +p.deck, pile: 0, top: [null, null], side: 1, now: null, was: null, next: 1.400, flips: 0, seen: [0, 0], botAt: pl.map(() => Infinity) }; };
const bqSame = (p, a, b) => a.sp === "wild" || !a.sp && !!b && !b.sp && (p.on !== "col" && a.i === b.i || p.on !== "pic" && a.c === b.c);
function bqDeal(G) {
  const p = G.p, N = +p.pics, was = G.now, r = Math.random(), sp = p.spec === "none" || G.flips < 2 ? "" : p.spec === "both" ? r < .06 ? "wild" : r < .13 ? "bomb" : "" : r < .09 ? p.spec : ""; let c; const pick = () => { const i = Math.random() * N | 0; return { i, c: p.on === "pic" ? i % 5 : Math.random() * 5 | 0, sp: "" }; };
  if (sp) c = { i: 0, c: 0, sp }; else if (was && !was.sp && Math.random() < .25) { c = pick(); const col = p.on === "col" || p.on === "both" && Math.random() < .5; if (col) c.c = was.c; else { c.i = was.i; if (p.on === "pic") c.c = was.c; } } else { let n = 0; do c = pick(); while (was && bqSame(p, c, was) && ++n < 60); }
  G.was = was; G.now = c; G.side = 1 - G.side; G.top[G.side] = c; G.left--; G.pile++; G.flips++; G.dealt = G.t; G.tried = {}; G.match = bqSame(p, c, was); G.next = BQ_PACE[p.pace]; tune([[c.sp === "bomb" ? 147 : 440, .4]], .05, "triangle", .06);
  const [a, b, miss] = BQ_QUICK[save.gameplay.level] || BQ_QUICK.normal; G.pl.forEach((P, i) => { if (P.quiet > 0) P.quiet--; G.botAt[i] = !P.bot ? Infinity : G.match ? Math.random() < miss ? Infinity : G.t + G.next * (a + Math.random() * (b - a)) : Math.random() < miss * .2 ? G.t + G.next * .6 : Infinity; });
}
function bqShout(i) {
  const G = bq, P = G.pl[i], o = G.pl[1 - i], most = G.p.win === "most", x = i ? 700 : 160; if (!G.now || G.tried[i]) return; if (P.quiet > 0) return bqPop("🤐", x, 210); G.tried[i] = 1; const take = n => { const from = most ? P : o, to = most ? o : P; n = Math.min(n, from.cards); from.cards -= n; to.cards += n; return n; };
  if (G.match) { const n = G.pile; (most ? P : o).cards += n; P.right++; G.pile = 0; G.top = [null, null]; G.now = null; G.shout = { i, at: G.t }; G.hold = true; tune([[784, 1], [988, 1], [1175, 2]], .08, "square", .05); bqHud(); return bqTell(P.name === "You" ? "🎉" : "👏", `${bqV(P, "were", "was")} first! ${n} card${n === 1 ? "" : "s"} for ${(most ? P : o).name === "You" ? "you" : (most ? P : o).name}.`, () => { G.hold = false; G.shout = null; G.next = .7; }, 1.700); }
  if (G.now.sp === "bomb") { const n = take(Math.ceil((most ? P : o).cards / 2)); bqPop("BOOM!", x, 210, "big"); tune([[147, 1], [98, 3]], .12, "sawtooth", .06); if (n) bqPop(`${n} cards gone!`, x, 262); } else if (G.p.wrong === "give") { const n = take(3); bqPop(n ? "Oops! That's 3 cards." : "Oops!", x, 210); tune([[220, 1], [185, 2]], .1, "square", .04); } else if (G.p.wrong === "stop") { P.quiet = 4; bqPop("Oops! Shhh!", x, 210); tune([[220, 1], [185, 2]], .1, "square", .04); } else { bqPop("Not yet!", x, 210); tune([[262, 1]], .1, "square", .04); } bqHud();
}
BQ_STEP.snap = (G, dt) => {
  const m = bqIn.press.match(/^p(\d)$/), men = G.pl.findIndex(P => !P.bot), i = m ? +m[1] : bqIn.press === "go" ? men : -1; if (i >= 0 && !G.pl[G.pl[i].bot ? men : i]?.bot) bqShout(G.pl[i].bot ? men : i); if (G.wait || G.over) return;
  for (let j = 0; j < 2; j++) if (G.t >= G.botAt[j]) { G.botAt[j] = Infinity; bqShout(j); if (G.wait) return; } G.next -= dt; if (G.next > 0) return; if (G.left > 0) { bqDeal(G); return bqHud(); } const [a, b] = G.pl.map(P => P.cards), w = a === b ? -1 : (a > b) === (G.p.win === "most") ? 0 : 1; bqEnd(w);
};
BQ_ART.snap = G => gmPanelBack(330, 14, 200, 44) + [0, 1].map(i => bqAt(345 + i * 170, 190, 1, `<rect x="-62" y="-85" width="124" height="170" rx="16" fill="#0003" stroke="#fff6" stroke-width="3" stroke-dasharray="10 9"/>`)).join("") + `<g data-m="pile0"></g><g data-m="pile1"></g><g data-m="shout"></g>` + [0, 1].map(i => gmPanelBack(i ? 640 : 20, 306, 200, 156)).join("");
BQ_DRAW.snap = G => {
  for (const s of [0, 1]) { const e = bqQ(`[data-m="pile${s}"]`), c = G.top[s]; if (!e) continue; if (e.dealt !== c) { e.dealt = c; e.innerHTML = c ? (G.pile > 2 ? `<g transform="translate(4 4) rotate(5)">${gmCard(G.p, -1)}</g>` : "") + gmCard(G.p, c.i, c.c, c.sp) : ""; if (s === G.side) e.parentNode.insertBefore(e, bqQ('[data-m="shout"]')); }
    const k = s === G.side && c ? Math.min(1, (G.t - G.dealt) / .16) : 1; e.setAttribute("transform", `translate(${345 + s * 170} ${(190 + (1 - k) * -90).toFixed(1)}) scale(${(1.250 * (.8 + k * .2)).toFixed(3)}) rotate(${s ? 3 : -3})`); }
  const e = bqQ('[data-m="shout"]'); if (e && e.was !== G.shout) { e.was = G.shout; e.innerHTML = G.shout ? gmShoutArt(G.p.shout, G.shout.i ? 730 : 130, 170, Math.min(1.350, 11 / G.p.shout.length)) : ""; }
};
BQ_HUD.snap = G => { const two = G.pl.every(P => !P.bot); return `<div class="bqleft">🃏 ${G.left} left</div>` + G.pl.map((P, i) => `<div class="bqside" style="left:${i ? 640 : 20}px"><b>${esc(P.name)}</b><span>${P.cards} card${P.cards === 1 ? "" : "s"} ${P.quiet ? "🤐" : ""}</span>${P.bot ? `<em>🤖</em>` : `<button class="big go" data-bqpress="p${i}">${esc(G.p.shout)}${two && !padHere() && matchMedia("(pointer: fine)").matches ? ` <kbd>${i ? "L" : "A"}</kbd>` : ""}${padHere() ? ` <kbd>${two ? i ? padName("a") : padName("lb") : padName("a")}</kbd>` : ""}</button>`}</div>`).join(""); };

// --- Noughts and crosses. press at:N puts a mark in square N --------------------------------------------------------------------------------------------------------------------------------
const bqNeed = p => ({ 1: 1, 3: 2, 5: 3 })[p.best];
function bqRound(G) {   // a fresh grid
  const n = +G.p.grid; Object.assign(G, { cells: Array(n * n).fill(-1), order: [[], []], line: null, bomb: [G.p.twist === "bomb", G.p.twist === "bomb"], bombing: false, moves: 0, cur: (n * n) >> 1, boom: null }); if (G.p.twist === "rocks") for (const i of shuffle([...Array(n * n).keys()]).slice(0, n - 2)) G.cells[i] = 9;
  G.turn = G.p.first === "luck" ? Math.random() * 2 | 0 : G.p.first === "loser" && G.lost >= 0 ? G.lost : G.round % 2; G.ready = G.t; return G;
}
BQ_NEW.ox = (p, pl) => { for (const P of pl) P.wins = 0; return bqRound({ p, round: 0, lost: -1, t: 0, keys: padHere() }); };
const bqDrop = (G, i) => { if (G.p.twist !== "drop") return i; const n = +G.p.grid; for (let r = n - 1; r >= 0; r--) if (G.cells[r * n + i % n] < 0) return r * n + i % n; return i; };
const bqFree = G => { const L = []; G.cells.forEach((c, i) => { if (c < 0 && bqDrop(G, i) === i) L.push(i); }); return L; };
function bqLine(G, i, who, need = +G.p.row) {   // the longest line through square i, if it's long enough
  const n = +G.p.grid, x = i % n, y = i / n | 0; for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [1, -1]]) { const L = [i]; for (const s of [1, -1]) for (let a = x + dx * s, b = y + dy * s; a >= 0 && b >= 0 && a < n && b < n && G.cells[b * n + a] === who; a += dx * s, b += dy * s) L.push(b * n + a); if (L.length >= need) return L; } return null;
}
// Can nobody make a line any more? Not asked when marks can come off again.
function bqStuck(G) {
  const n = +G.p.grid, R = +G.p.row; if (G.p.twist === "vanish" || G.bomb.some(Boolean)) return false; for (let i = 0; i < n * n; i++) for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [-1, 1]]) { const x = i % n + dx * (R - 1), y = (i / n | 0) + dy * (R - 1); if (x < 0 || x >= n || y >= n) continue; const L = [...Array(R)].map((_, j) => G.cells[i + j * (dy * n + dx)]); if (!L.includes(9) && !(L.includes(0) && L.includes(1))) return false; } return true;
}
// How good a square is for a player: every line it could be part of, more for lines that are nearly there.
function bqWorth(G, i, me) {
  const n = +G.p.grid, R = +G.p.row, x = i % n, y = i / n | 0; let v = Math.random() * .4; for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [1, -1]]) for (let k = 0; k < R; k++) { let a = 0, b = 0, ok = true; for (let j = 0; j < R && ok; j++) { const X = x + (j - k) * dx, Y = y + (j - k) * dy, c = X < 0 || Y < 0 || X >= n || Y >= n ? 9 : G.cells[Y * n + X]; if (c === 9) ok = false; else if (c === me) a++; else if (c >= 0) b++; } if (ok) v += a && b ? 0 : b ? 9 ** b * .8 : 9 ** a; } return v;
}
function bqThink(G) {
  const me = G.turn, you = 1 - me, L = bqFree(G), level = save.gameplay.level, lose = G.p.goal === "lose", wins = (i, who) => { const was = G.cells[i]; G.cells[i] = who; const r = !!bqLine(G, i, who); G.cells[i] = was; return r; }; if (!L.length) return -1;
  if (lose) { const safe = L.filter(i => !wins(i, me)); return level === "easy" && Math.random() < .3 || !safe.length ? lbAny(L) : safe.sort((a, b) => bqWorth(G, a, me) - bqWorth(G, b, me))[0]; }
  const sleepy = Math.random() < { easy: .55, normal: .12, tricky: 0 }[level]; if (sleepy) return lbAny(L); const mine = L.find(i => wins(i, me)); if (mine != null) return mine; const stop = L.filter(i => wins(i, you)); if (stop.length) return stop[0];
  if (level === "tricky" && G.p.grid === "3" && ["none", "rocks", "bomb"].includes(G.p.twist)) { const look = who => { const F = bqFree(G); if (!F.length) return 0; let top = -2; for (const i of F) { G.cells[i] = who; const s = bqLine(G, i, who) ? 1 : -look(1 - who); G.cells[i] = -1; if (s > top) top = s; if (top === 1) break; } return top; }, S = L.map(i => { G.cells[i] = me; const s = -look(you); G.cells[i] = -1; return [s, bqWorth(G, i, me), i]; }); return S.sort((a, b) => b[0] - a[0] || b[1] - a[1])[0][2]; }
  return L.map(i => [bqWorth(G, i, me), i]).sort((a, b) => b[0] - a[0])[0][1];
}
function bqPut(i) {
  const G = bq, me = G.turn, P = G.pl[me], you = 1 - me, go = () => { G.turn = you; G.ready = G.t; bqHud(); }; G.bad = null;
  if (G.bombing) { if (G.cells[i] !== you) return bqPop("Choose one of theirs!", 430, 240); G.cells[i] = -1; G.order[you] = G.order[you].filter(j => j !== i); G.bomb[me] = G.bombing = false; G.boom = { i, at: G.t }; tune([[147, 1], [98, 3]], .1, "sawtooth", .06); bqPause(.7, go); return; }
  i = bqDrop(G, i); if (G.cells[i] >= 0) return bqPop(G.cells[i] === 9 ? "That's a rock!" : "That one's taken!", 430, 240); G.cells[i] = me; G.order[me].push(i); G.moves++; G.put = { i, at: G.t }; tune([[me ? 392 : 523, .6], [me ? 494 : 659, 1]], .07, "triangle", .08); if (G.p.twist === "vanish" && G.order[me].length > gmKeep(G.p)) G.cells[G.order[me].shift()] = -1;
  const line = bqLine(G, i, me), none = !line && (!bqFree(G).length || G.moves >= 80 || bqStuck(G)); if (!line && !none) return go(); G.line = line; const w = !line ? -1 : G.p.goal === "win" ? me : you; if (w >= 0) { G.pl[w].wins++; G.lost = 1 - w; } G.round++; bqHud();
  const done = w >= 0 && G.pl[w].wins >= bqNeed(G.p) || G.p.best === "1" || G.round >= 9, [a, b] = G.pl.map(P => P.wins); if (done) return bqPause(1.500, () => bqEnd(a === b ? -1 : a > b ? 0 : 1)); tune([[523, 1], [659, 1], [784, 2]], .1, "triangle", .08); bqPause(1.200, () => bqTell(w < 0 ? "🤝" : "⭐", w < 0 ? "Nobody can make a line now." : `${bqV(G.pl[w], "win", "wins")} that round!`, () => { bqRound(G); bqPaint(); bqHud(); }, 1.800));   // time to look at the line first
}
BQ_STEP.ox = G => {
  const P = G.pl[G.turn], n = +G.p.grid, k = bqIn.press; if (P.bot) { if (G.t - G.ready < .75) return; if (G.bomb[G.turn] && G.p.goal === "win") { const you = 1 - G.turn, near = bqFree(G).filter(i => { G.cells[i] = you; const L = bqLine(G, i, you); G.cells[i] = -1; return L; }); if (near.length > 1 && G.order[you].length) { G.cells[near[0]] = you; const L = bqLine(G, near[0], you); G.cells[near[0]] = -1; G.bombing = true; return bqPut(L.find(i => i !== near[0])); } } return bqPut(bqThink(G)); }
  if (k === "bomb") { if (G.bomb[G.turn]) { if (!G.bombing && !G.order[1 - G.turn].length) return bqPop("There's nothing to blow up yet!", 430, 240); G.bombing = !G.bombing; bqHud(); } } else if (k.startsWith("at:")) { G.keys = false; bqPut(+k.slice(3)); } else if (k === "go") { if (G.keys) bqPut(G.cur); else G.keys = true; } else if (["left", "right", "up", "down"].includes(k)) { if (G.keys) { let x = G.cur % n, y = G.cur / n | 0; x = Math.max(0, Math.min(n - 1, x + (k === "right") - (k === "left"))); y = Math.max(0, Math.min(n - 1, y + (k === "down") - (k === "up"))); G.cur = y * n + x; } G.keys = true; }
};
const bqRock = `<path d="M-34,30 L-40,2 L-20,-26 L12,-32 L36,-8 L38,28Z" fill="#9aa2b4" ${gmO(4)}/><path d="M-20,-26 L-10,0 L-34,30 M-10,0 L38,28" fill="none" ${gmO(3, "#6a7286")}/>`;
BQ_ART.ox = G => bqAt(210, 18, 1, gmGrid(G.p) + `<g data-m="marks"></g><g data-m="cur"></g>`) + [0, 1].map(i => gmPanelBack(i ? 664 : 14, 70, 182, 330)).join("");
BQ_DRAW.ox = G => {
  const n = +G.p.grid, z = 404 / n, e = bqQ('[data-m="marks"]'), full = i => G.p.twist === "vanish" && G.cells[i] < 2 && G.cells[i] >= 0 && G.order[G.cells[i]].length >= gmKeep(G.p) && G.order[G.cells[i]][0] === i, key = G.cells.join() + (G.line || "") + G.round; if (e && G.key !== key) { G.key = key; e.innerHTML = G.cells.map((c, i) => { if (c < 0) return ""; const [x, y, s] = gmOxAt(G.p, i), on = G.line?.includes(i); return `<g data-at="${i}" transform="translate(${x} ${y})">${on ? `<rect x="${-z / 2 + 4}" y="${-z / 2 + 4}" width="${z - 8}" height="${z - 8}" rx="12" fill="#ffe04a" ${gmO()}/>` : ""}<g transform="scale(${s})"${full(i) ? ' opacity=".35"' : ""}>${c === 9 ? bqRock : gmMark(G.p, c ? "m2" : "m1")}</g></g>`; }).join(""); }
  if (G.put && G.t - G.put.at < .4) { const [x, y] = gmOxAt(G.p, G.put.i), k = Math.min(1, (G.t - G.put.at) / .2), up = G.p.twist === "drop" ? (1 - k) * -y : 0; bqQ(`[data-at="${G.put.i}"]`)?.setAttribute("transform", `translate(${x} ${(y + up).toFixed(1)}) scale(${G.p.twist === "drop" ? 1 : (.4 + k * .6).toFixed(2)})`); }
  const c = bqQ('[data-m="cur"]'), hot = G.keys && !G.pl[G.turn].bot && !G.wait, ck = hot ? G.cur + ":" + G.bombing : G.boom && G.t - G.boom.at < .6 ? "boom" : ""; if (c && c.was !== ck) { c.was = ck; const [x, y, s] = gmOxAt(G.p, ck === "boom" ? G.boom.i : G.cur); c.innerHTML = ck === "boom" ? bqAt(x, y, s, gmStar(48, "#ffb02a", 5) + `<g transform="scale(.6)">${gmStar(44, "#ff5a3a", 3)}</g>`) : ck ? `<rect x="${x - z / 2}" y="${y - z / 2}" width="${z}" height="${z}" rx="15" fill="none" stroke="${G.bombing ? "#ff4a3a" : "#ffe04a"}" stroke-width="8"/>` : ""; }
};
BQ_HUD.ox = G => G.pl.map((P, i) => { const on = i === G.turn && !G.line; return `<div class="bqox${on ? " on" : ""}" style="left:${i ? 664 : 14}px"><svg viewBox="-46 -46 92 92">${gmMark(G.p, i ? "m2" : "m1")}</svg><b>${esc(P.name)}</b><span>${G.p.best === "1" ? on ? P.bot ? "Thinking…" : "Your go!" : "" : "⭐".repeat(P.wins) + "☆".repeat(bqNeed(G.p) - P.wins)}</span>${G.bomb[i] ? P.bot ? `<em>${gmBombIcon}</em>` : `<button class="big${G.bombing && on ? " fofire" : ""}" data-bqpress="bomb" ${on ? "" : "disabled"}>${gmBombIcon} ${G.bombing && on ? "Not now" : "Bomb"}${padHere() ? ` <kbd>${padName("x")}</kbd>` : ""}</button>` : ""}</div>`; }).join("");

// --- The end of a game, and the Play tab ----------------------------------------------------------------------------------------------------------------------------------------------------
const bqHud = () => { if (bq && !bq.blind && !bq.over) $("bqhud").innerHTML = BQ_HUD[bq.type](bq); };
function bqEnd(w) {
  const G = bq, S = save.gameplay, P = G.pl[w]; if (G.over) return; bqHud(); G.over = true; G.winner = w; G.padLock = true; G.wait = 0; G.then = null; G.tell = null; if (!G.blind) $("bqfx").querySelector(".bqtell")?.remove(); BQ_DRAW[G.type](G, .3); $("gmpad").classList.remove("bqlive"); bqButtons();
  S.played[G.type] = (S.played[G.type] || 0) + 1; if (P && !P.bot && G.pl.some(o => o.bot)) S.won[G.type] = (S.won[G.type] || 0) + 1; store(); tune(P && !P.bot ? [[523, 1], [659, 1], [784, 1], [1047, 1], [784, 1], [1047, 3]] : [[523, 1], [494, 1], [523, 2]], .11, "square", .045); if (recSilent) bqCardUp(); else setTimeout(() => { if (bq === G) bqCardUp(); }, 900);
}
const bqOthers = () => [...(save.boardgames.length ? [] : [0]), ...save.boardgames.map(g => g.id)], bqAnother = () => { const L = bqOthers(); return L.length > 1 ? L[(L.indexOf(save.gameplay.game) + 1) % L.length] : null; };
function bqCardUp() {
  const G = bq, P = G.pl[G.winner], next = bqAnother(), nm = next && save.boardgames.find(g => g.id === next)?.name; $("bqfx").innerHTML = "";
  const say = G.type === "race" ? P?.bot && !G.pl.every(o => o.bot) ? "It was very close. Well, fairly close." : `It took ${G.turns + 1} turns${G.cards ? ` and ${G.cards} bonus card${G.cards === 1 ? "" : "s"}` : ""}.` : G.type === "snap" ? `${G.pl[0].name}: ${G.pl[0].cards}. ${G.pl[1].name}: ${G.pl[1].cards}.${G.p.win === "least" ? " Fewest wins!" : ""}` : P ? G.p.best === "1" ? G.p.goal === "win" ? `${G.p.row} in a line!` : `${bqV(G.pl[1 - G.winner], "made", "made")} a line. Oops!` : `${G.pl[0].name}: ${G.pl[0].wins}. ${G.pl[1].name}: ${G.pl[1].wins}.` : "Nobody could make a line.";
  $("bqcard").innerHTML = `<div class="focard"><b>${P ? `🏆 ${esc(bqV(P, "win", "wins"))}!` : "🤝 It's a draw!"}</b><span>${esc(say)}</span><div class="brow"><button class="big go" data-bqgo>🔁 Again</button>${nm ? `<button class="big bqnext" data-bqplay="${next}">🎲 ${esc(nm)}</button>` : ""}</div></div>`; whenQuiet($("bqcard"), G);
}
function drawBoardplay() {
  $("nametag").textContent = ""; if (bq) return; const p = bqPick(); $("bqfx").innerHTML = ""; $("bqhud").innerHTML = ""; $("gmart").innerHTML = `<svg viewBox="0 0 860 480" width="860" height="480">${gmTable(p)}${bqAt(222, 448, 1.300, gmBox(p, bqTitle()))}</svg>`;
  $("bqcard").innerHTML = `<div class="focard bqready"><b>${esc(bqTitle())}</b><ul class="gmrules">${gmRules(p).map(r => `<li>${esc(r)}</li>`).join("")}</ul><button class="big go" data-bqgo>▶️ Play!</button></div>`;
}
const BQ_HOW = { race: "Click or tap anywhere to roll, or press space, or 🎮 A.", snap: "Click or tap, or press space, or 🎮 A, to shout. With two people, the left one uses the left of the screen, the A key or 🎮 LB, and the right one uses the right of the screen, the L key or 🎮 A.", ox: "Click or tap a square. Or move with the arrow keys and press space, or use a controller: the stick, then 🎮 A. The bomb is the B key or 🎮 X." };
function bqPanel() {
  const S = save.gameplay, p = bqPick(), W = bqWho(p.type), own = !save.boardgames.length || !bqPlain() && save.editingBoardgame < 0, L = [...(own ? [[0, save.boardgame, gmName()]] : []), ...save.boardgames.map(g => [g.id, g.pick, g.name]).reverse()], many = Object.values(S.played).reduce((a, b) => a + b, 0), won = Object.values(S.won).reduce((a, b) => a + b, 0);
  return `<div class="brow"><button class="big go${bqLive() ? " fofire" : ""}" data-bqgo>${bqGoText()}</button></div><h3>Which game?</h3><div class="opts sopts bqgames">${L.map(([id, q, n]) => pgOpt((bqGame()?.id || 0) === id, `data-bqpick="${id}"`, esc(n), gmBoxSvg(q, n))).join("")}</div>${save.boardgames.length ? "" : `<p class="ptip">Press 💾 Save on the other tabs, and every game you save will be here to play.</p>`}
    <h3>Who's playing?</h3>${W.map((w, i) => i > 1 && (p.type !== "race" || i === 3 && W[2] === "none") ? "" : `<div class="brow bqseat"><b>${i + 1}</b>${Object.entries(BQ_WHO).filter(([k]) => k !== "none" || i > 1).map(([k, x]) => `<button class="big${w === k ? " on" : ""}" data-bqwho="${i}:${k}">${x[1]} ${x[0]}</button>`).join("")}</div>`).join("")}
    ${p.type !== "race" && W.includes("bot") ? `<h3>How good is the computer?</h3><div class="brow">${Object.entries(BQ_LEVEL).map(([k, x]) => `<button class="big${S.level === k ? " on" : ""}" data-bqlevel="${k}">${x[1]} ${x[0]}</button>`).join("")}</div>` : ""}<h3>How to play</h3><p class="ptip">${BQ_HOW[p.type]}</p>${many ? `<h3>So far</h3><p class="ptip">Games played: ${many}.${won ? ` 🏆 You've beaten the computer ${won === 1 ? "once" : won + " times"}.` : ""}</p>` : ""}`;
}
function bqClick(d) {
  const S = save.gameplay, again = () => { bqStop(); store(); render(); return true; }; if ("bqgo" in d) { if (bqLive()) { bqStop(); render(); } else bqStart(); return true; } if (d.bqpress) { if (bqLive()) bqIn.press = d.bqpress; return true; } if (d.bqplay) { S.game = +d.bqplay; again(); bqStart(); return true; }
  if (d.bqpick) { S.game = +d.bqpick; return again(); } if (d.bqwho) { const [i, w] = d.bqwho.split(":"), W = bqWho("race"); W[i] = w; if (W[2] === "none") W[3] = "none"; S.who = W.join(","); return again(); } if (d.bqlevel) { S.level = d.bqlevel; return again(); } return false;
}
function bqSurprise() { if (bqLive()) return toast("Finish the game first, or press Stop.", 2000); const L = bqOthers(); save.gameplay.game = lbAny(L.length > 1 ? L.filter(i => i !== save.gameplay.game) : L); bqStop(); store(); render(); }

// --- Mouse, finger and keys (a controller is in pad.js) ---------------------------------------------------------------------------------------------------------------------------------------
$("gmpad").addEventListener("pointerdown", e => {
  if (!bqLive() || e.button > 0 || e.target.closest("button")) return; e.preventDefault(); const r = $("gmpad").getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 860, y = (e.clientY - r.top) / r.height * 480;
  if (bq.type === "ox") { const n = +bq.p.grid, z = 404 / n, a = Math.floor((x - 228) / z), b = Math.floor((y - 36) / z); if (a >= 0 && b >= 0 && a < n && b < n) bqIn.press = `at:${b * n + a}`; else bqIn.press = bq.tell ? "go" : ""; } else bqIn.press = bq.type === "snap" ? bq.pl.every(P => !P.bot) ? x < 430 ? "p0" : "p1" : "go" : "go";
});
for (const id of ["bqcard", "bqhud"]) $(id).addEventListener("click", e => { const t = e.target.closest("button"); if (t && !t.disabled) bqClick(t.dataset); });
addEventListener("keydown", e => {
  if (!bqLive() || e.target.closest?.("input, dialog") || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.length === 1 ? e.key.toLowerCase() : e.key, two = bq.type === "snap" && bq.pl.every(P => !P.bot);
  const to = two ? { a: "p0", l: "p1" }[k] : k === " " || k === "Enter" ? "go" : bq.type === "ox" ? { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down", b: "bomb" }[k] : ""; if (!to) return; e.preventDefault(); if (!e.repeat) bqIn.press = to;
});
