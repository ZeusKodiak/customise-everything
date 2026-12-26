// The School's lessons: ten questions on the board, in Maths, English or Science (school.js has the room, schoolwords.js the
// English and Science questions; the Maths ones are made up here).
// save.lessons: level (SQ_LEVELS), maths, english and science (the topics chosen, their keys joined with commas), tables (the
// times tables chosen), stars and best for each subject. No lesson can be lost: a wrong answer gets a second go, then the answer.
// The names here start with sq or SQ.
const SQ_LEVELS = { 1: ["Warm up", "Small numbers, and fewer answers to choose from"], 2: ["Just right", "Bigger numbers"], 3: ["Brain burner", "For brave brains"] };
const sqN = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1)), sqMix = a => a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
const sqCap = s => s[0].toUpperCase() + s.slice(1);

// --- Maths: each topic makes a question up, for a level: { q, a, wrong, pic (drawn beside it), show (the hint), say } ---------------------
// Wrong answers to a number: the likely slips first, then numbers close by; never the right one, never less than 0, never twice.
function sqNear(a, slips = [], put = x => x) { const S = new Set(), ok = x => Number.isInteger(x) && x >= 0 && x !== a; sqMix(slips.filter(ok)).slice(0, 2).forEach(x => S.add(x)); for (let d = 1; S.size < 3; d++) for (const x of sqMix([a + d, a - d])) if (S.size < 3 && ok(x)) S.add(x); return [...S].map(put); }
const sqDots = (rows, cols, x0 = 0, c = "#ffd23f") => { const s = Math.min(26, 380 / cols, 118 / rows); return bits(rows, r => bits(cols, k => `<circle cx="${(210 + (k - (cols - 1) / 2) * s + x0).toFixed(1)}" cy="${(116 + (r - (rows - 1) / 2) * s).toFixed(1)}" r="${(s * .36).toFixed(1)}" fill="${c}" stroke="#2a2550" stroke-width="1.5"/>`)); };
const sqLine = (from, to, jump) => { const lo = Math.min(from, to), n = Math.abs(to - from), W = 340 / Math.max(1, n), big = n > 12, at = v => 40 + (v - lo) * W; return `<path d="M30,140 H390" stroke="currentColor" stroke-width="4"/>${[from, to].map(v => `<path d="M${at(v)},128 v24" stroke="currentColor" stroke-width="4"/><text x="${at(v)}" y="176" text-anchor="middle" font-size="24" font-weight="900" fill="currentColor">${v === to ? "?" : v}</text>`).join("")}${big ? `<path d="M${at(from)},126 Q210,40 ${at(to)},126" fill="none" stroke="#ff9a3c" stroke-width="5"/>` : bits(n, i => `<path d="M${at(lo + i)},126 q${W / 2},-36 ${W},0" fill="none" stroke="#ff9a3c" stroke-width="4"/>`)}<text x="210" y="76" text-anchor="middle" font-size="24" font-weight="900" fill="currentColor">${jump}</text>`; };
const sqTables = () => { const T = save.lessons.tables.split(",").map(Number).filter(Boolean); return T.length ? T : [2, 5, 10]; };
const sqClock = (h, m) => { const a = d => (d - 90) * Math.PI / 180, to = (d, r) => `${(70 + Math.cos(a(d)) * r).toFixed(1)},${(70 + Math.sin(a(d)) * r).toFixed(1)}`; return `<svg viewBox="0 0 140 140"><circle cx="70" cy="70" r="65" fill="#fff" stroke="#2a2550" stroke-width="6"/>${bits(12, i => `<text x="${to((i + 1) * 30, 50).split(",")[0]}" y="${+to((i + 1) * 30, 50).split(",")[1] + 6}" text-anchor="middle" font-size="16" font-weight="900" fill="#2a2550">${i + 1}</text>`)}<path d="M70,70 L${to(h % 12 * 30 + m / 2, 28)}" stroke="#2a2550" stroke-width="8" stroke-linecap="round"/><path d="M70,70 L${to(m * 6, 44)}" stroke="#e04848" stroke-width="5" stroke-linecap="round"/><circle cx="70" cy="70" r="5" fill="#2a2550"/></svg>`; };
const sqTime = (h, m) => m === 0 ? `${h} o'clock` : m === 30 ? `half past ${h}` : m === 15 ? `quarter past ${h}` : m === 45 ? `quarter to ${h % 12 + 1}` : m < 30 ? `${m} minutes past ${h}` : `${60 - m} minutes to ${h % 12 + 1}`;
const SQ_COIN = { 1: ["1p", "#c9803c", 15], 2: ["2p", "#c9803c", 20], 5: ["5p", "#d4d8e2", 14], 10: ["10p", "#d4d8e2", 19], 20: ["20p", "#d4d8e2", 17], 50: ["50p", "#d4d8e2", 21], 100: ["£1", "#e8c45a", 18], 200: ["£2", "#e8c45a", 22] };
const sqCoins = L => `<svg viewBox="0 0 150 130">${L.map((c, i) => { const [t, col, r] = SQ_COIN[c], x = 30 + i % 3 * 46, y = L.length > 3 ? 38 + (i / 3 | 0) * 50 : 64, seven = c === 20 || c === 50; return (seven ? `<path d="M${Array.from({ length: 7 }, (_, k) => `${(x + Math.sin(k * 2 * Math.PI / 7) * r).toFixed(1)},${(y - Math.cos(k * 2 * Math.PI / 7) * r).toFixed(1)}`).join("L")}Z" fill="${col}" stroke="#2a2550" stroke-width="3" stroke-linejoin="round"/>` : `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}" stroke="#2a2550" stroke-width="3"/>`) + `<text x="${x}" y="${y + 5}" text-anchor="middle" font-size="13" font-weight="900" fill="#2a2550">${t}</text>`; }).join("")}</svg>`;
const sqP = n => n < 100 ? n + "p" : n % 100 ? `£${(n / 100).toFixed(2)}` : `£${n / 100}`;
const sqPoly = (n, turn = 0) => `<path d="M${Array.from({ length: n }, (_, k) => { const a = (k / n * 360 + turn - 90) * Math.PI / 180; return `${(70 + Math.cos(a) * 56).toFixed(1)},${(70 + Math.sin(a) * 56).toFixed(1)}`; }).join("L")}Z"/>`;
const SQ_SHAPE = { circle: [1, `<circle cx="70" cy="70" r="54"/>`], triangle: [3, sqPoly(3)], square: [4, sqPoly(4, 45)], rectangle: [4, `<rect x="8" y="36" width="124" height="68"/>`], pentagon: [5, sqPoly(5)], hexagon: [6, sqPoly(6)], octagon: [8, sqPoly(8, 22.5)] };
const sqShape = s => `<svg viewBox="0 0 140 140"><g fill="#4ab8f0" stroke="#2a2550" stroke-width="6" stroke-linejoin="round">${SQ_SHAPE[s][1]}</g></svg>`;
const SQ_MATHS = {
  times: ["Times tables", "✖️", l => { const t = lbAny(sqTables()), n = sqN(l > 1 ? 2 : 1, l > 1 ? 12 : 6); return { q: `${n} × ${t} = ?`, a: n * t, wrong: sqNear(n * t, [n * t + t, n * t - t, n + t]), show: sqDots(n, t), say: `${n} lots of ${t} make ${n * t}.` }; }],
  share: ["Sharing", "➗", l => { const t = lbAny(sqTables()), n = sqN(l > 1 ? 2 : 1, l > 1 ? 12 : 6); return Math.random() < .5 ? { q: `${n * t} ÷ ${t} = ?`, a: n, wrong: sqNear(n, [t]), show: sqDots(n, t), say: `${n} × ${t} = ${n * t}, so ${n * t} ÷ ${t} = ${n}.` } : { q: `Share ${n * t} sweets between ${t} trolls. How many do they get each?`, a: n, wrong: sqNear(n, [t]), show: sqDots(t, n), say: `${n * t} ÷ ${t} = ${n}. Fair's fair, even for trolls.` }; }],
  add: ["Adding", "➕", l => { const m = [0, 10, 20, 60][l], a = sqN(l > 2 ? 15 : 1, m), b = sqN(l > 1 ? 5 : 1, l > 2 ? 39 : l > 1 ? 20 : 10), s = a + b; return { q: `${a} + ${b} = ?`, a: s, wrong: sqNear(s, l > 1 ? [s + 10, s - 10] : [Math.abs(a - b)]), show: sqLine(a, s, `Start at ${a}, and jump on ${b}`), say: `${a} + ${b} = ${s}.` }; }],
  take: ["Taking away", "➖", l => { const a = sqN([0, 4, 11, 30][l], [0, 10, 20, 99][l]), b = sqN(1, l > 2 ? Math.min(a, 45) : a), s = a - b; return { q: `${a} − ${b} = ?`, a: s, wrong: sqNear(s, l > 1 ? [s + 10, s - 10] : [b]), show: sqLine(a, s, `Start at ${a}, and jump back ${b}`), say: `${a} − ${b} = ${s}.` }; }],
  bonds: ["Number friends", "🤝", l => { const T = l === 1 ? 10 : l === 2 ? 20 : 100, a = l > 2 ? (Math.random() < .5 ? sqN(1, 9) * 10 : sqN(2, 18) * 5) : sqN(l > 1 ? 1 : 0, T), s = T - a; return { q: `${a} + ? = ${T}`, a: s, wrong: sqNear(s, l > 2 ? [s + 10, s - 10, s + 5] : [s + 10]), show: l > 2 ? sqLine(a, T, `How far is it from ${a} to ${T}?`).replace(">?<", `>${T}<`) : sqDots(T / 10, 10).replace(/fill="#ffd23f"/g, (() => { let i = 0; return () => `fill="${i++ < a ? "#e04848" : "#ffd23f"}"`; })()), say: `${a} and ${s} make ${T}.` }; }],
  double: ["Doubles and halves", "👯", l => { const n = sqN(l > 1 ? 4 : 1, [0, 6, 15, 50][l]); return Math.random() < .5 ? { q: `Double ${n}`, a: n * 2, wrong: sqNear(n * 2, [n + 2, n * 2 + 2]), show: n > 15 ? "" : sqDots(2, n), say: `${n} + ${n} = ${n * 2}.` } : { q: `Half of ${n * 2}`, a: n, wrong: sqNear(n, [n * 2 - 2, n + 2]), show: n > 15 ? "" : sqDots(2, n), say: `${n} + ${n} = ${n * 2}, so half of ${n * 2} is ${n}.` }; }],
  gap: ["Missing number", "🕳️", l => { const m = [0, 9, 15, 50][l], a = sqN(1, m), b = sqN(1, m); if (Math.random() < .5) return { q: `${a} + ? = ${a + b}`, a: b, wrong: sqNear(b, [a + a + b, b + 10]), show: sqLine(a, a + b, `How far to ${a + b}?`).replace(">?<", `>${a + b}<`), say: `${a} + ${b} = ${a + b}.` }; return { q: `${a + b} − ? = ${a}`, a: b, wrong: sqNear(b, [a, b + 10]), show: sqLine(a, a + b, `How far to ${a + b}?`).replace(">?<", `>${a + b}<`), say: `${a + b} − ${b} = ${a}.` }; }],
  count: ["What comes next?", "🔢", l => { const st = lbAny([[], [1, 2, 5, 10], [2, 3, 4, 5, 10], [3, 4, 6, 8, 9, 20, 25]][l]), back = l > 1 && Math.random() < .4, s = back ? st * sqN(5, 9) : st * sqN(0, 5), L = [0, 1, 2, 3, 4].map(i => s + (back ? -i : i) * st); return { q: `${L.slice(0, 4).join(", ")}, ?`, a: L[4], wrong: sqNear(L[4], [L[3] + (back ? -1 : 1), L[4] + (back ? -st : st)]), say: `It goes ${back ? "down" : "up"} in ${st}s.` }; }],
  time: ["Telling the time", "🕐", l => { const h = sqN(1, 12), M = [[], [0, 30], [0, 15, 30, 45], [5, 10, 15, 20, 25, 35, 40, 45, 50, 55]][l], m = lbAny(M), a = sqTime(h, m), W = new Set(); for (const [x, y] of [[h, lbAny(M)], [h % 12 + 1, m], [(h + 10) % 12 + 1, m], [h % 12 + 1, lbAny(M)], [(h + 4) % 12 + 1, m]]) { const t = sqTime(x, y); if (t !== a && W.size < 3) W.add(t); } return { q: "What time is it?", pic: sqClock(h, m), a, wrong: [...W], say: `The short hand tells you the hour, the long red one the minutes. It's ${a}.` }; }],
  money: ["Money", "💷", l => { if (l > 1 && Math.random() < .5) { const T = l > 2 ? lbAny([100, 200, 500]) : lbAny([20, 50, 100]), c = sqN(1, T / 5 - 1) * 5, s = T - c, what = lbAny(["a comic", "a cake", "a bouncy ball", "an ice lolly", "a plastic spider", "a badge"]); return { q: `You have ${sqP(T)}. You buy ${what} for ${sqP(c)}. How much change do you get?`, a: sqP(s), wrong: sqNear(s / 5, [s / 5 + 2, s / 5 - 2], x => sqP(x * 5)), say: `${sqP(c)} + ${sqP(s)} = ${sqP(T)}.` }; } const L = Array.from({ length: l + 1 }, () => lbAny([[], [1, 2, 5, 10], [5, 10, 20, 50], [10, 20, 50, 100, 200]][l])).sort((x, y) => y - x), s = L.reduce((x, y) => x + y), u = l > 1 ? 5 : 1; return { q: "How much money is this?", pic: sqCoins(L), a: sqP(s), wrong: sqNear(s / u, [s / u + 5, s / u - 5, s / u + 10], x => sqP(x * u)), say: `${L.map(sqP).join(" + ")} = ${sqP(s)}.` }; }],
  shapes: ["Shapes", "🔷", l => { const K = Object.keys(SQ_SHAPE).slice(0, l > 1 ? 7 : 4), s = lbAny(K); if (s === "circle" || Math.random() < .5) return { q: "What shape is this?", pic: sqShape(s), a: s, wrong: sqMix(K.filter(k => k !== s)).slice(0, 3), say: s === "circle" ? "It's round all the way, with no corners." : `A ${s} has ${SQ_SHAPE[s][0]} sides.` }; const n = SQ_SHAPE[s][0]; return { q: `How many sides does ${/^[ao]/.test(s) ? "an" : "a"} ${s} have?`, pic: sqShape(s), a: n, wrong: sqNear(n), say: `It has ${n} sides, and ${n} corners.` }; }],
  story: ["Story sums", "📜", l => { const m = [0, 9, 20, 40][l], a = sqN(3, m), b = sqN(2, m), c = sqN(1, a - 1), t = lbAny(sqTables()), n = sqN(2, l > 1 ? 9 : 5); return lbAny([
    () => ({ q: `A dragon has ${a} gold cups. It finds ${b} more. How many now?`, a: a + b, wrong: sqNear(a + b, [Math.abs(a - b)]), show: sqLine(a, a + b, `Start at ${a}, and jump on ${b}`), say: `${a} + ${b} = ${a + b}.` }),
    () => ({ q: `There are ${a} frogs on a log. ${c} ${c > 1 ? "jump" : "jumps"} off. How many are left?`, a: a - c, wrong: sqNear(a - c, [a + c]), show: sqLine(a, a - c, `Start at ${a}, and jump back ${c}`), say: `${a} − ${c} = ${a - c}.` }),
    () => ({ q: `${n} robots each have ${t} buttons. How many buttons altogether?`, a: n * t, wrong: sqNear(n * t, [n + t, n * t + t]), show: sqDots(n, t), say: `${n} × ${t} = ${n * t}.` }),
    () => ({ q: `You eat ${b} ${b > 1 ? "biscuits" : "biscuit"}. Your gran eats ${a} more than you! How many does she eat?`, a: a + b, wrong: sqNear(a + b, [a, b]), show: sqLine(b, a + b, `Start at ${b}, and jump on ${a}`), say: `${b} + ${a} = ${a + b}. Go, Gran!` }),
    () => ({ q: `A spider has 8 legs. How many legs do ${Math.min(n, l + 2)} spiders have?`, a: 8 * Math.min(n, l + 2), wrong: sqNear(8 * Math.min(n, l + 2), [8 + n, 8 * Math.min(n, l + 2) + 8]), show: sqDots(Math.min(n, l + 2), 8), say: `${Math.min(n, l + 2)} × 8 = ${8 * Math.min(n, l + 2)}.` })])(); }],
};
const SQ_SUBJECTS = { maths: ["Maths", "🧮", SQ_MATHS], english: ["English", "📖", SC_ENGLISH], science: ["Science", "🔬", SC_SCIENCE] };
const SQ_START = { level: "2", maths: "times,add,take,bonds", tables: "2,5,10", english: Object.keys(SC_ENGLISH).join(","), science: "animals,dinos,ice,space", stars: { maths: 0, english: 0, science: 0 }, best: { maths: 0, english: 0, science: 0 } };
save.lessons = { ...SQ_START, ...save.lessons }; for (const k of ["stars", "best"]) save.lessons[k] = { ...SQ_START[k], ...save.lessons[k] };
if (!SQ_LEVELS[save.lessons.level]) save.lessons.level = "2";
const sqTopics = s => save.lessons[s].split(",").filter(k => SQ_SUBJECTS[s][2][k]);

// --- Choosing ten questions -------------------------------------------------------------------------------------------------------------
const sqSeen = {};   // what's been asked since the game opened, by topic, so nothing comes round again until they've all been asked
function sqAsk(s, k, l, used) {
  const B = SQ_SUBJECTS[s][2][k][2]; let Q;
  if (s === "maths") { for (let i = 0; i < 12; i++) { Q = B(l); if (!used.has(Q.q + (Q.pic || ""))) break; } used.add(Q.q + (Q.pic || "")); }
  else {
    const L = B.split("\n"), seen = sqSeen[k] = sqSeen[k] || new Set(); if (seen.size >= L.length) seen.clear();
    const i = lbAny(L.map((_, i) => i).filter(i => !seen.has(i))); seen.add(i);
    const [line, say] = L[i].split(" # "), [q, a, ...wrong] = line.split("|"); Q = { q: q.replace(/_+$/, "_").replace(/(^|[^_])_(?=\?*$|\s)/, "$1▢").replace(/___/, "____"), a, wrong, say };
  }
  const n = s === "maths" ? 3 : l; Q.wrong = Q.wrong.slice(0, 3); while (Q.wrong.length > n) Q.wrong.splice(Math.random() * Q.wrong.length | 0, 1);
  Q.a = String(Q.a); Q.all = sqMix([Q.a, ...Q.wrong.map(String)]); Q.topic = SQ_SUBJECTS[s][2][k]; return Q;
}
let sq = null;   // the lesson going on
const sqLive = () => area === "School" && !!sq && !sq.done;
const sqKey = () => JSON.stringify([save.school, save.editingSchool]), sqDrop = () => { if (sq && !sq.done) { clearTimeout(sq.t); sq = null; sqHush(); } };
function sqStop() { if (!sq) return; clearTimeout(sq.t); sq = null; sqHush(); if (area === "School") drawSchool(); }
const sqRest = () => { if (sq && area !== "School") { clearTimeout(sq.t); sq = null; sqHush(); } };   // called by draw()
function sqStart(s) {
  const T = sqTopics(s); if (!T.length) return toast("Choose something to learn about first!"); clearTimeout(sq?.t);
  const used = new Set(), l = +save.lessons.level, order = []; while (order.length < 10) order.push(...sqMix(T));
  sq = { s, key: sqKey(), i: 0, right: 0, run: 0, tries: 0, marks: [], Q: order.slice(0, 10).map(k => sqAsk(s, k, l, used)), phase: "ask" };
  $("schoolpad").innerHTML = schoolArt(save.school, "0 0 860 480", " ") + `<div id="sqbox"></div>`; sqShow(); window.scrollTo?.(0, 0); tune([[523, 1], [659, 1], [784, 2]], .1, "triangle", .07);
}
// --- Reading it out, with a voice that's on this computer: nothing is sent anywhere -------------------------------------------------------------
const sqVoice = () => { if (typeof speechSynthesis === "undefined") return null; const V = speechSynthesis.getVoices().filter(v => v.localService && /^en/i.test(v.lang)); return V.find(v => /GB/i.test(v.lang)) || V[0] || null; };
const sqHush = () => { try { speechSynthesis.cancel(); } catch (e) {} };
function sqRead() {
  const v = sqVoice(), Q = sq?.Q[sq.i]; if (!v || !Q || recSilent) return; sqHush();
  const say = t => t.replace(/_{2,}/g, " something ").replace(/▢/g, "").replace(/×/g, " times ").replace(/÷/g, " shared by ").replace(/−/g, " take away ").replace(/= \?/, "equals what?").replace(/\+ \? =/, "plus what makes").replace(/ \? =/, " what makes");
  const u = new SpeechSynthesisUtterance(say(Q.q) + (/spelled|goes here|goes best/.test(Q.q) ? "" : ". " + Q.all.map(say).join(", or, "))); u.voice = v; u.lang = v.lang; u.rate = .9; speechSynthesis.speak(u);
}
// --- Drawing it: the question goes on the board, the answers over the desks -------------------------------------------------------------------------
const SQ_PAD = ["A", "B", "X", "Y"];
function sqShow() {
  const G = sq, Q = G.Q[G.i], ink = SC_BOARD[save.school.board][2], end = G.phase !== "ask", long = Q.q.length > 60 ? 21 : Q.q.length > 34 ? 25 : Q.q.length > 16 ? 30 : 46, pad = padHere();
  const board = G.phase === "hint" ? `<svg class="sqshow" viewBox="0 30 420 170">${Q.show}</svg>` : end ? `<div class="sqq" style="font-size:${Q.say?.length > 90 ? 20 : 24}px"><b>${G.phase === "right" ? "✔" : "It's"} ${esc(sqCap(Q.a))}</b>${Q.say ? `<span>${esc(Q.say)}</span>` : ""}</div>` : `<div class="sqq${Q.pic ? " withpic" : ""}" style="font-size:${long}px">${Q.pic || ""}<span>${esc(Q.q)}</span></div>`;
  $("sqbox").innerHTML = `<div class="sqboard" style="color:${ink}"><div class="sqdots">${Q.topic[1]} ${Array.from({ length: 10 }, (_, i) => `<i class="${G.marks[i] || (i === G.i ? "now" : "")}"></i>`).join("")}${G.run > 1 ? `<em>${G.run} in a row!</em>` : ""}</div>${board}</div>
    <div class="sqans n${Q.all.length}">${Q.all.map((a, i) => `<button class="sqa${G.phase !== "ask" && G.phase !== "hint" ? a === Q.a ? " yes" : " no" : G.out?.has(i) ? " no" : ""}" data-sqa="${i}" ${G.phase !== "ask" && G.phase !== "hint" || G.out?.has(i) ? "disabled" : ""}><s>${pad ? SQ_PAD[i] : i + 1}</s><span${a.length > 22 ? ` style="font-size:17px"` : ""}>${esc(a)}</span></button>`).join("")}</div>
    <div class="sqbar">${end && G.phase !== "hint" ? `<button class="big go" data-sqnext>${G.i === 9 ? "Finish" : "Next"} ➡${pad ? " (A)" : ""}</button>` : `${Q.show ? `<button data-sqhint>💡 ${G.phase === "hint" ? "Back to the question" : "Show me"}${pad ? " (LB)" : ""}</button>` : ""}${sqVoice() || recSilent ? `<button data-sqread>🔊 Read it to me${pad ? " (RB)" : ""}</button>` : ""}`}<button data-sqleave>✖ Leave${pad ? " (Select)" : ""}</button></div>`;
}
const SQ_YES = ["Brilliant!", "Yes!", "Spot on!", "Clever you!", "Exactly right!", "Smashing!", "Top marks!", "You star!"], SQ_NO = ["Not that one. Have another go!", "Ooh, close. Try again!", "Nearly! One more go."];
function sqPick(i) {
  const G = sq; if (!sqLive() || G.phase !== "ask" && G.phase !== "hint") return; const Q = G.Q[G.i], a = Q.all[i]; if (a === undefined || G.out?.has(i)) return; sqHush();
  const L = $("schoolpad"), teach = L.querySelector(".scteacher");
  if (a === Q.a) {
    const first = !G.out; G.phase = "right"; G.marks[G.i] = first ? "yes" : "ok"; if (first) { G.right++; G.run++; save.lessons.stars[G.s]++; store(); } else G.run = 0;
    sqShow(); foAgain(teach, "schop"); L.querySelectorAll(".scpupil").forEach((el, k) => { el.style.animationDelay = k * .07 + "s"; foAgain(el, "schop"); });
    scBubble(118, 146, G.run && G.run % 5 === 0 ? SC_TEACHER[save.school.teacher][2] : lbAny(SQ_YES)); tune([[523 + G.run * 20, 1], [784 + G.run * 20, 2]], .09, "triangle", .08);
    if (!Q.say && !recSilent) G.t = setTimeout(() => { if (sq === G && G.phase === "right") sqNext(); }, 1500);
  } else if (!G.out && Q.all.length > 2) { G.out = new Set([i]); G.run = 0; G.phase = "ask"; sqShow(); scBubble(118, 146, lbAny(SQ_NO)); tune([[262, 1], [247, 1]], .12, "triangle", .06); }
  else { G.phase = "told"; G.run = 0; G.marks[G.i] = "no"; sqShow(); scBubble(118, 146, lbAny(["Now you know!", "Tricky, that one.", "That's how we learn!"])); tune([[330, 1], [294, 1]], .12, "triangle", .06); }
}
function sqNext() { const G = sq; if (!sqLive() || G.phase !== "right" && G.phase !== "told") return; clearTimeout(G.t); G.i++; G.out = null; G.phase = "ask"; if (G.i > 9) return sqEnd(); sqShow(); }
function sqHint() { const G = sq; if (!sqLive() || !G.Q[G.i].show || G.phase !== "ask" && G.phase !== "hint") return; G.phase = G.phase === "hint" ? "ask" : "hint"; sqShow(); }
function sqEnd() {
  const G = sq, B = save.lessons.best, was = B[G.s], n = G.right, best = n > was; G.done = true; if (best) B[G.s] = n; store(); render();
  $("sqbox").innerHTML = `<div class="focard"><b>${n === 10 ? "🏆 Ten out of ten!" : n > 6 ? "🌟 Super work!" : n > 3 ? "👏 Good learning!" : "🌱 A good start!"}</b><strong class="sqstars">${Array.from({ length: 10 }, (_, i) => i < n ? "⭐" : "<s>⭐</s>").join("")}</strong><span>You got ${n} right first time${best && was ? `. That's your best ever ${SQ_SUBJECTS[G.s][0]} lesson` : ""}. That makes ${save.lessons.stars[G.s]} ${SQ_SUBJECTS[G.s][0]} ${save.lessons.stars[G.s] === 1 ? "star" : "stars"} altogether.</span><button class="big go" data-sqgo="${G.s}">🔔 Another lesson</button><button data-sqleave>It's playtime!</button></div>`;
  const L = $("schoolpad"); if (n > 6) L.insertAdjacentHTML("beforeend", bits(24, i => `<i class="scconf" style="left:${20 + i * 35}px;background:${["#ffd23f", "#e04848", "#4aae6a", "#3a9ad8"][i % 4]};animation-delay:${(i * 7 % 12) / 10}s"></i>`)); L.querySelectorAll(".scpupil").forEach(el => foAgain(el, "schop"));
  tune([[523, 1], [659, 1], [784, 1], [1047, 3]], .13, "triangle", .08); whenQuiet($("sqbox"), G); G.padLock = true;
}
const sqJar = () => { const S = save.lessons.stars, n = S.maths + S.english + S.science; return n ? `<div class="sqjar">⭐ ${n}</div>` : ""; };
// --- The panels, taps and keys (a controller is in pad.js) --------------------------------------------------------------------------------------------
function sqPanel(s) {
  const [name, icon, T] = SQ_SUBJECTS[s], on = sqTopics(s), L = save.lessons, all = on.length === Object.keys(T).length;
  return `<div class="brow"><button class="big go" data-sqgo="${s}">${icon} Start the ${name} lesson!</button></div><p class="ptip">Ten questions. Nobody minds if you get one wrong.${L.stars[s] ? ` You've earned ⭐ ${L.stars[s]} for ${name} so far${L.best[s] ? `, and your best lesson is ${L.best[s]} out of 10` : ""}.` : ""}</p>
    <h3>${s === "science" ? "What shall we learn about?" : "What shall we practise?"}</h3><div class="chips">${Object.entries(T).map(([k, t]) => `<button class="chip${on.includes(k) ? " on" : ""}" data-sqtopic="${s}:${k}">${t[1]} ${t[0]}</button>`).join("")}<button class="chip" data-sqall="${s}">${all ? "✖ None of them" : "✔ All of them"}</button></div>
    ${s === "maths" ? `<h3>Which times tables?</h3><div class="chips">${Array.from({ length: 11 }, (_, i) => i + 2).map(n => `<button class="chip${L.tables.split(",").includes(String(n)) ? " on" : ""}" data-sqtable="${n}">${n}×</button>`).join("")}</div>` : ""}
    <h3>How hard?</h3><div class="chips">${Object.entries(SQ_LEVELS).map(([k, l]) => `<button class="chip${L.level === k ? " on" : ""}" data-sqlevel="${k}">${"🌶️".repeat(k)} ${l[0]}</button>`).join("")}</div><p class="ptip">${s === "maths" ? SQ_LEVELS[L.level][1] : `${+L.level + 1} answers to choose from`}.</p>`;
}
function sqClick(d) {
  const L = save.lessons, flip = (k, v, order) => { const S = new Set(L[k].split(",").filter(Boolean)); S.has(v) ? S.delete(v) : S.add(v); L[k] = order.filter(x => S.has(x)).join(","); store(); render(); };
  if (d.sqa !== undefined) sqPick(+d.sqa); else if ("sqnext" in d) sqNext(); else if ("sqhint" in d) sqHint(); else if ("sqread" in d) sqRead(); else if ("sqleave" in d) { sqStop(); render(); } else if (d.sqgo) { sqStart(d.sqgo); }
  else if (d.sqtopic) { const [s, k] = d.sqtopic.split(":"); flip(s, k, Object.keys(SQ_SUBJECTS[s][2])); } else if (d.sqall) { const s = d.sqall, K = Object.keys(SQ_SUBJECTS[s][2]); L[s] = sqTopics(s).length === K.length ? "" : K.join(","); store(); render(); }
  else if (d.sqtable) flip("tables", d.sqtable, Array.from({ length: 11 }, (_, i) => String(i + 2))); else if (d.sqlevel) { L.level = d.sqlevel; store(); render(); } else return false;
  return true;
}
addEventListener("keydown", e => {
  if (!sqLive() || e.target.matches?.("input, textarea") || document.querySelector("dialog[open]")) return; const n = +e.key;
  if (n >= 1 && n <= 4) { e.preventDefault(); sqPick(n - 1); } else if ((e.key === "Enter" || e.key === " ") && (sq.phase === "right" || sq.phase === "told")) { e.preventDefault(); if (!e.repeat) sqNext(); }
});
