// The Board Games Shop: a building in the town (area "Games"), at the far end of Market Street. Make a board game: a race with dice, a snap card
// game or noughts and crosses. Choose its theme and colours and the rules, then play it (boardplay.js). The pictures are boardpics.js's.
// save.boardgame is the one being made (flat, GM_START; every kind's choices are kept, so changing the kind loses nothing), save.boardgames the saved ones.
const GM_START = { type: "race", theme: "jungle", c1: "green", c2: "yellow", pat: "spots", mat: "wood",
  len: "30", path: "snake", sq: "...f..m..c..b..r..c.d..w.b..f...c..m.b", pc: "pawn", die: "d6", six: "again", one: "none", bonus: "both", land: "none", end: "any", chain: "no",
  pics: "6", back: "stripes", on: "pic", shout: "SNAP!", spec: "none", wrong: "give", pace: "normal", win: "most", deck: "40",
  grid: "3", row: "3", m1: "cross", m2: "nought", twist: "none", goal: "win", first: "turns", best: "1", gname: "" };
const GM_TYPE = { race: ["Race game", "🎲", "Roll the dice and race to the end."], snap: ["Snap", "🃏", "Two pictures the same? Shout first!"], ox: ["Noughts and crosses", "⭕", "Get your marks in a line."] };
const gmC = k => (BT_COL[k] || BT_COL.white)[1];
let gmN = 0;

// --- Every row of choices: key: [title, { value: [name, picture] }] ---------------------------------------------------------------------------------------------------------
// The squares that do something: [picture, name, colour, what it does]. save.boardgame.sq has a letter for each square; "." does nothing.
const GM_SQ = { m: ["💤", "Miss a turn", "#8a9ad8", "Miss your next turn"], b: ["⏪", "Back 3", "#f07a6a", "Go back 3"], f: ["⏩", "Forward 3", "#6ac86a", "Go forward 3"], r: ["🎲", "Roll again", "#ffd54a", "Have another go"], c: ["🃏", "Bonus card", "#c88af0", "Take a bonus card"],
  w: ["🔀", "Swap", "#6ad0d8", "Swap places with whoever's nearest"], s: ["🏠", "Back to start", "#e0506a", "Go all the way back"], t: ["🌀", "Whirlpool", "#5a8af0", "It spins you to the next one"], d: ["🤪", "Be silly", "#ff9ad0", "Do something silly"], p: ["💨", "Stinky", "#b8c84a", "Everybody else goes back 2"], h: ["🍯", "Sticky", "#f0a83a", "Roll 3 or more to get off"] };
const GM_WHAT = { none: ["Just move", "👣"], again: ["Roll again", "🎲"], double: ["Move twice as far", "⏩"], card: ["Take a bonus card", "🃏"], others: ["Everybody else goes back 2", "💨"], miss: ["Miss your next turn", "💤"], start: ["Back to the start!", "🏠"], silly: ["Do something silly", "🤪"] };
const GM_PATS = { plain: ["Plain", () => ""], stripes: ["Stripes", c => `<path d="M-10,10 L10,-10 M0,40 L40,0 M30,50 L50,30" stroke="${c}" stroke-width="10"/>`], spots: ["Spots", c => `<circle cx="10" cy="10" r="6" fill="${c}"/><circle cx="30" cy="30" r="6" fill="${c}"/>`], checks: ["Checks", c => `<path d="M0,0 h20 v20 h-20Z M20,20 h20 v20 h-20Z" fill="${c}"/>`], stars: ["Stars", c => `<g transform="translate(20 21)">${ozStar(13, c, 0)}</g>`], zigzag: ["Zigzags", c => `<path d="M0,12 L10,2 L20,12 L30,2 L40,12 M0,32 L10,22 L20,32 L30,22 L40,32" fill="none" stroke="${c}" stroke-width="6"/>`] };
const GM_MATS = { wood: ["Wooden table", ["#a8703f", "#8a5a30"]], felt: ["Green table", ["#2f7a4a", "#286a40"]], picnic: ["Picnic blanket", ["#e0444a", "#fff4e8"]], carpet: ["Bedroom carpet", ["#5a6ab0", "#4e5ca0"]], night: ["Under the stars", ["#1c1a40", "#ffe88a"]] };
const GM_MARK = { cross: ["Cross", () => `<path d="M-24,-24 L24,24 M24,-24 L-24,24" ${gmO(21)}/><path d="M-24,-24 L24,24 M24,-24 L-24,24" stroke="#e0444a" stroke-width="14" stroke-linecap="round"/>`], nought: ["Nought", () => `<circle r="25" fill="none" ${gmO(21)}/><circle r="25" fill="none" stroke="#3a8af0" stroke-width="14"/>`], star: ["Star", () => gmStar(38, "#ffcf3a")], heart: ["Heart", () => `<path d="M0,34 Q-46,2 -36,-20 Q-20,-40 0,-16 Q20,-40 36,-20 Q46,2 0,34Z" fill="#ff5a88" ${gmO()}/>`], bolt: ["Lightning", () => `<path d="M8,-40 L-24,6 H-2 L-10,40 L26,-8 H4Z" fill="#ffb02a" ${gmO()}/>`] };
for (let i = 0; i < 6; i++) GM_MARK["t" + i] = [`Picture ${i + 1}`, p => gmPic(p.theme, i)];
const GM_ROWS = {
  type: ["What kind of game is it?", GM_TYPE], theme: ["Theme", GM_THEME], c1: ["Main colour", BT_COL], c2: ["Second colour", BT_COL], pat: ["Pattern", GM_PATS], mat: ["Where do you play it?", GM_MATS],
  len: ["How long is it?", { 20: ["Short", "20"], 30: ["Middling", "30"], 40: ["Long", "40"] }], path: ["Which way does it go?", { snake: ["Side to side", "〰️"], updown: ["Up and down", "🎢"], spiral: ["Round and in", "🐌"], wavy: ["Wavy", "🌊"] }],
  pc: ["What are the pieces?", { pawn: ["Pawns", ""], pics: ["The theme's pictures", ""], disc: ["Counters", ""], people: ["People you've made", ""] }],
  die: ["What do you roll?", { d6: ["One dice", "1 to 6"], two: ["Two dice", "2 to 12"], d3: ["Little dice", "1 to 3"], d10: ["Big dice", "1 to 10"] }],
  six: ["", GM_WHAT], one: ["", GM_WHAT],
  bonus: ["What are the bonus cards like?", { good: ["All good", "😀"], bad: ["All bad", "😈"], both: ["Good and bad", "😀😈"], silly: ["Just silly", "🤪"], all: ["A bit of everything", "🎁"] }],
  land: ["What if you land on somebody?", { none: ["Squeeze in", "🤝"], start: ["Send them to the start", "🏠"], back: ["Push them back 3", "⏪"], go: ["They get the next go", "🎲"] }],
  end: ["How do you finish?", { any: ["Just get there", "🏁"], exact: ["Only the exact number will do", "🎯"], bounce: ["Too many? Bounce back!", "🏀"] }],
  chain: ["Can one square send you on to another?", { no: ["No, stop there", "✋"], yes: ["Yes, keep going!", "🔗"] }],
  pics: ["How many different pictures?", { 4: ["Easy to spot", "4"], 6: ["Just right", "6"], 8: ["Tricky", "8"] }], back: ["The backs of the cards", GM_PATS],
  on: ["When do you shout?", { pic: ["Same picture", "👯"], col: ["Same colour", "🎨"], both: ["Same picture or colour", "🤯"] }], deck: ["How many cards?", { 24: ["Quick game", "24"], 40: ["Middling", "40"], 60: ["Long game", "60"] }],
  shout: ["What do you shout?", { "SNAP!": ["SNAP!", ""], "BOOM!": ["BOOM!", ""], "CHEESE!": ["CHEESE!", ""], "BANANAS!": ["BANANAS!", ""], "MINE!": ["MINE!", ""], "POOP!": ["POOP!", ""] }],
  spec: ["Special cards", { none: ["None", "🚫"], wild: ["Rainbows: always shout", "🌈"], bomb: ["Bombs: never shout", "💣"], both: ["Rainbows and bombs", "🌈💣"] }],
  wrong: ["What if you shout at the wrong time?", { none: ["Nothing", "😅"], give: ["You lose out by 3 cards", "🃏"], stop: ["You can't shout for 3 cards", "🤐"] }],
  pace: ["How fast do the cards come?", { slow: ["Slow", "🐌"], normal: ["Normal", "🐇"], fast: ["Fast", "🚀"] }], win: ["Who wins?", { most: ["Whoever has the most cards", "🏆"], least: ["Whoever has the fewest", "🪶"] }],
  grid: ["How big is the grid?", { 3: ["3 by 3", ""], 4: ["4 by 4", ""], 5: ["5 by 5", ""], 6: ["6 by 6", ""] }], row: ["How many in a line?", { 3: ["Three", "3"], 4: ["Four", "4"], 5: ["Five", "5"], 6: ["Six", "6"] }], m1: ["Player one's mark", GM_MARK], m2: ["Player two's mark", GM_MARK],
  twist: ["Is there a twist?", { none: ["No twist", "🙂"], vanish: ["Old marks disappear", "👻"], drop: ["Marks drop to the bottom", "⬇️"], rocks: ["Rocks in the way", "🪨"], bomb: ["One bomb each", "💣"] }],
  goal: ["What happens when you make a line?", { win: ["You win!", "🏆"], lose: ["You lose!", "🙈"] }], first: ["Who goes first?", { turns: ["Take turns", "🔁"], loser: ["Whoever lost last time", "🥈"], luck: ["Pot luck", "🍀"] }], best: ["How many rounds?", { 1: ["Just one", "1"], 3: ["First to win 2", "3"], 5: ["First to win 3", "5"] }] };
const GM_SHOUT_MAX = 12;
function gmTidy(p) {
  for (const k in GM_ROWS) if (k !== "shout" && !GM_ROWS[k][1][p[k]]) p[k] = GM_START[k];
  if (typeof p.shout !== "string" || !p.shout.trim()) p.shout = GM_START.shout; p.shout = p.shout.slice(0, GM_SHOUT_MAX); if (typeof p.gname !== "string") p.gname = "";
  p.sq = [...String(p.sq).padEnd(39, ".")].slice(0, 39).map(c => GM_SQ[c] ? c : ".").join(""); if (+p.row > +p.grid) p.row = p.grid; if (p.m2 === p.m1) p.m2 = p.m1 === "nought" ? "cross" : "nought"; return p;
}
save.boardgames ||= []; save.boardgame = gmTidy({ ...GM_START, ...save.boardgame }); for (const o of save.boardgames) gmTidy(o.pick = { ...GM_START, ...o.pick }); if (save.editingBoardgame == null || !save.boardgames[save.editingBoardgame]) save.editingBoardgame = -1;
const gmSaved = () => save.boardgames[save.editingBoardgame], gmName = () => gmSaved()?.name || save.boardgame.gname || `My ${GM_TYPE[save.boardgame.type][0].toLowerCase()}`;

// --- The race's board (620 x 440): where its squares are, and what's on them. Square 0 is the start and the last is the finish -------------------------------------------------
const GM_GRID = { 20: [5, 4], 30: [6, 5], 40: [8, 5] };
function gmCells(p) {
  const [C, R] = GM_GRID[p.len], out = [], at = (c, r) => [15 + 590 * (c + .5) / C, 15 + 410 * (R - r - .5) / R];
  if (p.path === "updown") for (let c = 0; c < C; c++) for (let i = 0; i < R; i++) out.push(at(c, c % 2 ? R - 1 - i : i));
  else if (p.path === "spiral") { let l = 0, r = C - 1, b = 0, t = R - 1; while (l <= r && b <= t) { for (let c = l; c <= r; c++) out.push(at(c, b)); b++; for (let y = b; y <= t; y++) out.push(at(r, y)); r--; if (b <= t) { for (let c = r; c >= l; c--) out.push(at(c, t)); t--; } if (l <= r) { for (let y = t; y >= b; y--) out.push(at(l, y)); l++; } } }
  else for (let r = 0; r < R; r++) for (let i = 0; i < C; i++) { const c = r % 2 ? C - 1 - i : i, [x, y] = at(c, r); out.push([x, p.path === "wavy" ? y + (c % 2 ? 9 : -9) : y]); }
  return out.map(([x, y]) => [+x.toFixed(1), +y.toFixed(1)]);
}
const gmSquareSize = p => ({ 20: 80, 30: 70, 40: 60 })[p.len], gmLast = p => +p.len - 1, gmAt = (p, i) => i <= 0 || i >= gmLast(p) ? "." : p.sq[i - 1];
const gmDark = c => { const n = parseInt(c.slice(1), 16); return (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11 < 105; };
const gmFill = (pat, c) => { const id = "gmp" + ++gmN; return pat === "plain" ? ["", "none"] : [`<pattern id="${id}" width="40" height="40" patternUnits="userSpaceOnUse">${GM_PATS[pat][1](c)}</pattern>`, `url(#${id})`]; };
// What everything lies on: the board, in the theme's colours with its pictures faintly on it.
function gmBase(p, w, h) {
  const [a, b] = GM_THEME[p.theme][1], id = "gmb" + ++gmN, [def, fill] = gmFill(p.pat, "#fff");
  return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${b}"/><stop offset="1" stop-color="${a}"/></linearGradient>${def}</defs><rect x="6" y="10" width="${w}" height="${h}" rx="20" fill="#0004"/><rect width="${w}" height="${h}" rx="20" fill="${gmC(p.c1)}" ${gmO(5)}/><rect x="11" y="11" width="${w - 22}" height="${h - 22}" rx="12" fill="url(#${id})"/><rect x="11" y="11" width="${w - 22}" height="${h - 22}" rx="12" fill="${fill}" opacity=".13"/>`;
}
function gmRaceArt(p, tap = false) {
  const L = gmCells(p), z = gmSquareSize(p), n = L.length, h = z / 2, path = `M${L.map(q => q.join(",")).join(" L")}`;
  return gmBase(p, 620, 440) + `<path d="${path}" fill="none" ${gmO(z * .42 + 7)}/><path d="${path}" fill="none" stroke="${gmC(p.c2)}" stroke-width="${z * .42}" stroke-linejoin="round" stroke-linecap="round"/>` + L.map(([x, y], i) => {
    const k = gmAt(p, i), S = GM_SQ[k], end = i === n - 1, c = !i ? "#7ae07a" : end ? "#ffd54a" : S ? S[2] : i % 2 ? "#fffaf0" : shade(gmC(p.c2), 1.250);
    const inside = !i ? `<text y="6" text-anchor="middle" font-size="${z * .25}" font-weight="700" fill="#1b1848">START</text>` : end ? `<text y="${z * .18}" text-anchor="middle" font-size="${z * .56}">🏁</text>` : S ? `<text y="${z * .19}" text-anchor="middle" font-size="${z * .5}">${S[0]}</text><text x="${-h + 5}" y="${-h + 14}" font-size="12" font-weight="700" fill="#1b1848">${i}</text>` : `<text y="6" text-anchor="middle" font-size="${z * .3}" font-weight="700" fill="${gmDark(c) ? "#fff" : "#1b1848"}" opacity="${gmDark(c) ? .9 : .6}">${i}</text>`;
    return `<g transform="translate(${x} ${y})" data-cell="${i}"${tap && i && !end ? ` data-gmsq="${i}"` : ""}><rect x="${-h}" y="${-h}" width="${z}" height="${z}" rx="13" fill="${c}" ${gmO(4)}/>${inside}</g>`; }).join("");
}
// What the squares on this board mean, down the side.
const gmUsed = p => Object.keys(GM_SQ).filter(k => p.sq.slice(0, gmLast(p) - 1).includes(k));
const gmLegend = p => { const L = gmUsed(p); return L.length ? L.map((k, i) => `<g transform="translate(0 ${i * 39})"><rect width="32" height="32" rx="8" fill="${GM_SQ[k][2]}" ${gmO(3)}/><text x="16" y="23" text-anchor="middle" font-size="19">${GM_SQ[k][0]}</text><text x="42" y="22" font-size="17" font-weight="700" fill="#fff">${GM_SQ[k][1]}</text></g>`).join("") : `<text x="80" y="24" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">No action squares</text>`; };

// --- Pieces (their foot at 0, 0), cards (90 x 124, round 0, 0) and the grid ------------------------------------------------------------------------------------------------------
const GM_MEN = ["#e0444a", "#3a8af0", "#ffc72a", "#a05ae0"];
function gmPiece(p, i) {
  const c = GM_MEN[i % 4], base = `<ellipse rx="17" ry="7" fill="#0005"/>`; if (p.pc === "disc") return `${base}<ellipse cy="-4" rx="17" ry="10" fill="${shade(c, .7)}" ${gmO()}/><ellipse cy="-11" rx="17" ry="10" fill="${c}" ${gmO()}/><g transform="translate(0 -11) scale(1 .6)">${ozStar(9, "#fff", 0)}</g>`;
  const top = p.pc === "pics" ? gmPic(p.theme, i) : p.pc === "people" ? gmPic("mine", i) : ""; if (top) return `${base}<path d="M-17,0 Q-17,-9 0,-9 Q17,-9 17,0 Q17,7 0,7 Q-17,7 -17,0Z" fill="${c}" ${gmO()}/><circle cy="-31" r="24" fill="${c}" ${gmO()}/><circle cy="-31" r="20" fill="#fff"/><g transform="translate(0 -31) scale(.45)">${top}</g>`;
  return `${base}<path d="M-17,0 Q-15,-10 -7,-14 L-4,-32 H4 L7,-14 Q15,-10 17,0 Q0,8 -17,0Z" fill="${c}" ${gmO()}/><circle cy="-40" r="12" fill="${c}" ${gmO()}/><circle cx="-4" cy="-44" r="3.500" fill="#fff" opacity=".7"/>`;
}
const gmBomb = `<circle cy="6" r="25" fill="#3a3658" ${gmO()}/><path d="M14,-14 q6,-18 18,-12" fill="none" ${gmO(5, "#c8902a")}/><g transform="translate(32 -28)">${ozStar(9, "#ffb02a", 2)}</g><circle cx="-9" cy="-3" r="5" fill="#fff" opacity=".6"/>`, gmBombIcon = `<svg class="gmbomb" viewBox="-30 -42 78 78"><circle cy="6" r="29" fill="#fff"/>${gmBomb}</svg>`;
const GM_CCOL = ["#ff8a8a", "#8ac8ff", "#a8e08a", "#ffd97a", "#d0a8ff"];
function gmCard(p, i, col = 0, special = "") {   // i: which picture; -1 is the back
  const box = (f, c = "#fff") => `<rect x="-42" y="-59" width="90" height="124" rx="11" fill="#0003"/><rect x="-45" y="-62" width="90" height="124" rx="11" fill="${c}" ${gmO(4)}/>${f}`;
  if (i < 0) { const [def, fill] = gmFill(p.back, gmC(p.c2)); return box(`<defs>${def}</defs><rect x="-37" y="-54" width="74" height="108" rx="6" fill="${gmC(p.c1)}"/><rect x="-37" y="-54" width="74" height="108" rx="6" fill="${fill}"/><circle r="22" fill="#fff" ${gmO()}/><g transform="scale(.42)">${gmPic(p.theme, 0)}</g>`); }
  if (special === "wild") return box(`${RAINBOW.map((c, j) => `<path d="M${-34 + j * 5},22 A${34 - j * 5},${34 - j * 5} 0 0,1 ${34 - j * 5},22" fill="none" stroke="${c}" stroke-width="5.500"/>`).join("")}<text y="46" text-anchor="middle" font-size="15" font-weight="700" fill="#1b1848">RAINBOW</text>`, "#eaf6ff");
  if (special === "bomb") return box(`${gmBomb}<text y="50" text-anchor="middle" font-size="15" font-weight="700" fill="#1b1848">DON'T!</text>`, "#ffe0d0");
  return box(`<rect x="-37" y="-54" width="74" height="108" rx="6" fill="${GM_CCOL[col % 5]}"/><circle r="35" fill="#fff" opacity=".75"/><g transform="scale(.78)">${gmPic(p.theme, i)}</g>`);
}
const gmMark = (p, n) => GM_MARK[p[n]][1](p);
function gmGrid(p) {   // 440 x 440
  const n = +p.grid, z = 404 / n; return gmBase(p, 440, 440) + bits(n * n, i => `<g data-ox="${i}" transform="translate(${(18 + z * (i % n + .5)).toFixed(1)} ${(18 + z * ((i / n | 0) + .5)).toFixed(1)})"><rect x="${(-z / 2 + 4).toFixed(1)}" y="${(-z / 2 + 4).toFixed(1)}" width="${(z - 8).toFixed(1)}" height="${(z - 8).toFixed(1)}" rx="12" fill="${(i % n + (i / n | 0)) % 2 ? "#fffaf0" : shade(gmC(p.c2), 1.250)}" ${gmO()}/></g>`);
}
const gmOxAt = (p, i) => { const n = +p.grid, z = 404 / n; return [18 + z * (i % n + .5), 18 + z * ((i / n | 0) + .5), z / 104]; };

// --- The box (its foot in the middle at 0, 0; 300 wide, 300 tall) -----------------------------------------------------------------------------------------------------------------
const gmLines = (t, most) => { const W = t.split(" "), out = [""]; for (const w of W) if (out.at(-1) && (out.at(-1) + " " + w).length > most) out.push(w); else out[out.length - 1] += (out.at(-1) ? " " : "") + w; return out.slice(0, 3); };
function gmBox(p, name) {
  const [a, b] = GM_THEME[p.theme][1], id = "gmx" + ++gmN, L = gmLines(name, name.length > 26 ? 15 : 13), fs = Math.min(L.length > 2 ? 34 : 44, 420 / Math.max(...L.map(l => l.length))), [def, fill] = gmFill(p.pat, "#fff"), pic = (i, x, y, s, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${gmPic(p.theme, i)}</g>`, c = gmC(p.c1);
  const room = 222 - (L.length * fs * 1.020 + 18) - 6, big = Math.min(2.200, room / 86), small = Math.min(1.150, big * .7);   // the pictures fill what the name leaves
  return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${b}"/><stop offset="1" stop-color="${a}"/></linearGradient>${def}</defs><path d="M146,-296 L176,-274 V-16 L146,0Z" fill="${shade(c, .6)}" ${gmO(5)}/><rect x="-150" y="-300" width="298" height="300" rx="6" fill="${c}" ${gmO(5)}/><rect x="-137" y="-287" width="272" height="274" rx="4" fill="url(#${id})"/><rect x="-137" y="-287" width="272" height="274" rx="4" fill="${fill}" opacity=".16"/>
    ${pic(1, -90, -52 - 43 * small, small, -10)}${pic(2, 88, -52 - 43 * small, small, 10)}${pic(0, 0, -52 - 43 * big, big)}<rect x="-128" y="-278" width="254" height="${(L.length * fs * 1.020 + 18).toFixed(0)}" rx="12" fill="${gmC(p.c2)}" ${gmO(4)}/>${L.map((l, i) => `<text y="${(-278 + 7 + fs * (.92 + i * 1.020)).toFixed(1)}" text-anchor="middle" font-family="Bangers" font-size="${fs.toFixed(1)}" fill="#fff" stroke="#1b1848" stroke-width="7" stroke-linejoin="round" paint-order="stroke">${esc(l)}</text>`).join("")}
    <rect x="-104" y="-46" width="206" height="28" rx="14" fill="#1b1848"/><text y="-26" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">${GM_TYPE[p.type][1]} ${GM_TYPE[p.type][0]}</text>`;
}
const gmBoxSvg = (p, name) => `<svg viewBox="-164 -314 350 326">${gmBox(p, name)}</svg>`;

// --- On the stage (860 x 480) --------------------------------------------------------------------------------------------------------------------------------------------------
function gmTable(p) {
  const [a, b] = GM_MATS[p.mat][1], k = p.mat;
  return `<rect width="860" height="480" fill="${a}"/>` + (k === "wood" ? bits(7, i => `<path d="M0,${i * 70 + 34} H860" stroke="${b}" stroke-width="5"/><path d="M${i * 137 % 700 + 60},${i * 70 + 56} q50,-12 100,0" stroke="${b}" stroke-width="3" fill="none"/>`) : k === "felt" ? bits(60, i => `<circle cx="${i * 157 % 860}" cy="${i * 83 % 480}" r="3" fill="${b}"/>`) : k === "picnic" ? bits(11, i => `<path d="M${i * 80 + 20},0 V480" stroke="${b}" stroke-width="40" opacity=".5"/>`) + bits(6, i => `<path d="M0,${i * 80 + 40} H860" stroke="${b}" stroke-width="40" opacity=".5"/>`) : k === "carpet" ? bits(40, i => `<g transform="translate(${i * 151 % 860} ${i * 97 % 480})">${ozStar(12, b, 0)}</g>`) : bits(46, i => `<circle cx="${i * 173 % 860}" cy="${i * 101 % 480}" r="${1.500 + i % 3}" fill="${b}"/>`));
}
const gmPanelBack = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16" fill="#1b1848" opacity=".86"/>`;
function gmScene(p, name, view) {
  const g = (x, y, s, a) => `<g transform="translate(${x} ${y}) scale(${s})">${a}</g>`; let s = gmTable(p);
  if (view === "box") s += g(250, 440, 1.250, gmBox(p, name)) + (p.type === "race" ? g(500, 110, .52, gmRaceArt(p)) + bits(4, i => g(548 + i * 66, 440, 1.300, gmPiece(p, i))) : p.type === "snap" ? [0, 1, 2].map(i => `<g transform="translate(${580 + i * 90} ${210 + (i % 2 ? 0 : 14)}) rotate(${-14 + i * 14}) scale(1.150)">${gmCard(p, i, i)}</g>`).join("") + g(670, 390, .9, gmCard(p, -1)) : g(520, 110, .62, gmGrid(p) + [0, 4, 8, 2, 5].map((c, j) => { const [x, y, z] = gmOxAt(p, c); return g(x, y, z, gmMark(p, j < 3 ? "m1" : "m2")); }).join("")));
  else if (p.type === "race") { const L = gmCells(p), at = [0, 4, 7, 11]; s += g(16, 18, 1, gmRaceArt(p, view === "squares") + (view === "squares" ? "" : at.map((c, i) => g(L[c][0], L[c][1] + 14, 1, gmPiece(p, i))).join(""))) + gmPanelBack(650, 18, 196, 446) + g(664, 32, 1, gmLegend(p)); }
  else if (p.type === "snap") { const n = +p.pics, T = p.spec === "both" ? ["wild", "bomb"] : p.spec === "none" ? [] : [p.spec]; s += bits(n, i => g(430 + (i - (n - 1) / 2) * Math.min(104, 820 / n), 122, 1.050, gmCard(p, i, i))) + g(140, 340, 1.300, gmCard(p, -1)) + T.map((t, i) => g(290 + i * 124, 340, 1.200, gmCard(p, 0, 0, t))).join("") + gmShoutArt(p.shout, 676, 344, Math.min(1.550, 13 / p.shout.length)); }
  else s += g(210, 18, 1, gmGrid(p) + [0, 1, 2, 4, 5].map((c, j) => { const [x, y, z] = gmOxAt(p, c * (+p.grid > 3 ? 2 : 1)); return g(x, y, z, gmMark(p, j % 2 ? "m2" : "m1")); }).join("")) + g(105, 240, 1.700, gmMark(p, "m1")) + g(755, 240, 1.700, gmMark(p, "m2")) + `<text x="105" y="350" text-anchor="middle" font-size="20" font-weight="700" fill="#fff" stroke="#1b1848" stroke-width="5" paint-order="stroke">Player one</text><text x="755" y="350" text-anchor="middle" font-size="20" font-weight="700" fill="#fff" stroke="#1b1848" stroke-width="5" paint-order="stroke">Player two</text>`;
  return s;
}
const gmShoutArt = (t, x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="${bits(24, i => { const a = i * Math.PI / 12, q = i % 2 ? 1 : 1.220; return `${i ? "L" : "M"}${(Math.cos(a) * 84 * q).toFixed(0)},${(Math.sin(a) * 40 * q).toFixed(0)}`; })}Z" fill="#ffe04a" ${gmO(4)}/><text y="9" text-anchor="middle" font-family="Bangers" font-size="${Math.min(38, 250 / t.length).toFixed(0)}" fill="#e0304a" stroke="#1b1848" stroke-width="1">${esc(t)}</text></g>`;
const gmTab = () => AREAS.Games.tabs[tab], gmPlayTab = () => area === "Games" && gmTab() === "bqplay";
const gmView = () => ({ gmkind: "box", gmname: "box", gmsquares: save.boardgame.type === "race" ? "squares" : "" })[gmTab()] || "";
function drawGames() {
  $("stage").style.background = "#8a5a30"; if (gmPlayTab()) return drawBoardplay(); if (!bqPlain()) save.gameplay.game = gmSaved()?.id || 0;   // the one being looked at is the one to play
  $("nametag").textContent = ""; for (const id of ["bqfx", "bqhud", "bqcard"]) $(id).innerHTML = "";
  $("gmart").innerHTML = `<svg viewBox="0 0 860 480" width="860" height="480">${gmScene(save.boardgame, gmName(), gmView())}</svg>`;
}

// --- The rules, written out from the choices (on the shop's first tab and before playing) ---------------------------------------------------------------------------------------
const gmTop = p => p.die === "two" ? "a double" : { d6: "a 6", d3: "a 3", d10: "a 10" }[p.die];
const gmSays = { again: "roll again", double: "move twice as far", card: "take a bonus card", others: "everybody else goes back 2", miss: "miss your next turn", start: "go back to the start", silly: "do something silly" };
function gmRules(p) {
  if (p.type === "race") return ["Take turns to roll and move. First to the finish wins!", ...(p.six === "none" ? [] : [`Roll ${gmTop(p)}: ${gmSays[p.six]}.`]), ...(p.one === "none" || p.die === "two" ? [] : [`Roll a 1: ${gmSays[p.one]}.`]), ...(gmUsed(p).includes("c") || p.six === "card" || p.one === "card" ? [`Bonus cards are ${{ good: "all good", bad: "all bad", both: "good or bad", silly: "just silly", all: "good, bad or silly" }[p.bonus]}.`] : []), ...(p.land === "none" ? [] : [`Land on somebody: ${{ start: "they go back to the start", back: "they go back 3", go: "they get the next go" }[p.land]}.`]), ...(p.end === "any" ? [] : [p.end === "exact" ? "You need the exact number to finish." : "Roll too many at the end and you bounce back."])];
  if (p.type === "snap") return [`Watch the cards. When two in a row have the same ${{ pic: "picture", col: "colour", both: "picture or colour" }[p.on]}, be first to shout ${p.shout}`, ...(["wild", "both"].includes(p.spec) ? ["Rainbow cards: always shout."] : []), ...(["bomb", "both"].includes(p.spec) ? ["Bombs: never shout!"] : []), ...(p.wrong === "none" ? [] : [p.wrong === "give" ? `Shout at the wrong time and you have to ${p.win === "most" ? "give away" : "take"} 3 cards.` : "Shout at the wrong time and you're quiet for 3 cards."]), p.win === "most" ? "The first to shout gets the pile. Most cards wins." : "The first to shout gives the pile away. Fewest cards wins."];
  return [`Take turns. Get ${p.row} in a line and ${p.goal === "win" ? "you win!" : "you LOSE!"}`, ...(p.twist === "none" ? [] : [{ vanish: `Only your newest ${gmKeep(p)} marks stay.`, drop: "Marks drop to the bottom.", rocks: "You can't go on the rocks.", bomb: "You each have one bomb, to blow up a mark." }[p.twist]]), ...(p.best === "1" ? [] : [`First to win ${p.best === "3" ? 2 : 3} rounds.`])];
}
const gmKeep = p => +p.row * 2 - 3;   // how many of each player's marks stay, when old ones disappear

// --- The tabs --------------------------------------------------------------------------------------------------------------------------------------------------------------------
const gmBig = t => t ? `<span class="gmword${t.length > 2 ? " gmlong" : ""}">${t}</span>` : "";
function gmThumb(k, v) {
  const p = { ...save.boardgame, [k]: v }, L = GM_ROWS[k][1], svg = (b, s) => `<svg viewBox="${b}">${s}</svg>`;
  if (L === BT_COL) return `<i class="sqcol" style="background:${gmC(v)}"></i>`; if (k === "theme") return svg("-46 -46 92 92", `<rect x="-46" y="-46" width="92" height="92" fill="${GM_THEME[v][1][1]}"/>${gmPic(v, 0)}`); if (L === GM_PATS) { const [d, f] = gmFill(v, gmC(p.c2)); return svg("0 0 80 80", `<defs>${d}</defs><rect width="80" height="80" fill="${gmC(p.c1)}"/><rect width="80" height="80" fill="${f}"/>`); }
  if (k === "mat") return svg("0 0 200 200", gmTable(p)); if (k === "pc") return svg("-32 -60 64 70", gmPiece(p, 0)); if (L === GM_MARK) return svg("-46 -46 92 92", L[v][1](p)); if (k === "grid") { const n = +v; return svg("0 0 80 80", bits(n * n, i => `<rect x="${i % n * 80 / n + 2}" y="${(i / n | 0) * 80 / n + 2}" width="${80 / n - 4}" height="${80 / n - 4}" rx="3" fill="#fffaf0"/>`)); }
  if (k === "path") return svg("0 0 620 440", `<path d="M${gmCells(p).map(q => q.join(",")).join(" L")}" fill="none" stroke="#ffd54a" stroke-width="34" stroke-linejoin="round" stroke-linecap="round"/>`); return gmBig(L[v][1]);
}
const gmRow = (k, title) => `<h3>${title || GM_ROWS[k][0]}</h3><div class="opts sopts">${Object.entries(GM_ROWS[k][1]).filter(([v]) => k !== "row" || +v <= +save.boardgame.grid).map(([v, x]) => pgOpt(save.boardgame[k] === v, `data-gmset="${k}:${v}"`, x[0], gmThumb(k, v))).join("")}</div>`;
const gmKindPanel = () => gmRow("type") + `<h3>What's it called?</h3><div class="brow"><button class="big" data-gmname>✏️ ${esc(gmName())}</button><button class="big" data-gmdice title="Make up a name">🎲</button></div><h3>How to play it</h3><ul class="gmrules">${gmRules(save.boardgame).map(r => `<li>${esc(r)}</li>`).join("")}</ul><p class="ptip">The rules change as you choose things. When you've finished, press 💾 Save, then play it in 🎉 Play.</p>`;
const gmLookPanel = () => ["theme", "c1", "c2", "pat", "mat"].map(k => gmRow(k)).join("");
const gmPartsPanel = () => ({ race: ["pc", "len", "path", "die"], snap: ["pics", "back", "deck"], ox: ["grid", "m1", "m2"] })[save.boardgame.type].map(k => gmRow(k)).join("");
let gmBrush = "c";
function gmSquaresPanel() {
  const p = save.boardgame; if (p.type === "snap") return gmRow("spec") + gmRow("on"); if (p.type === "ox") return gmRow("twist");
  return `<h3>What do the squares do?</h3><p class="ptip">Choose one, then tap squares on the board to put it there. Tap again to take it off.</p><div class="opts sopts">${Object.entries({ ...GM_SQ, ".": ["⬜", "Nothing", "#fffaf0", "An ordinary square"] }).map(([k, s]) => pgOpt(gmBrush === k, `data-gmbrush="${k}"`, s[1], `<span class="gmword" style="background:${s[2]}">${s[0]}</span>`)).join("")}</div><p class="ptip"><b>${gmBrush === "." ? "An ordinary square" : GM_SQ[gmBrush][3]}.</b></p>
    <h3>Mix them up for me</h3><div class="brow"><button class="big" data-gmmix="0">None</button><button class="big" data-gmmix="4">A few</button><button class="big" data-gmmix="3">Some</button><button class="big" data-gmmix="1.700">Loads!</button></div>` + gmRow("bonus") + gmRow("chain");
}
function gmRulesPanel() {
  const p = save.boardgame; if (p.type === "race") return gmRow("six", `What happens if you roll ${gmTop(p)}?`) + (p.die === "two" ? "" : gmRow("one", "What happens if you roll a 1?")) + gmRow("land") + gmRow("end");
  if (p.type === "ox") return gmRow("row") + gmRow("goal") + gmRow("first") + gmRow("best");
  const own = !GM_ROWS.shout[1][p.shout]; return `<h3>${GM_ROWS.shout[0]}</h3><div class="brow gmshouts">${Object.keys(GM_ROWS.shout[1]).map(s => `<button class="big${p.shout === s ? " on" : ""}" data-gmset="shout:${s}">${s}</button>`).join("")}<button class="big${own ? " on" : ""}" data-gmshout>✏️ ${own ? esc(p.shout) : "Your own"}</button></div>` + gmRow("wrong") + gmRow("win") + gmRow("pace");
}
const gmMix = every => { const K = Object.keys(GM_SQ), bag = []; return [...Array(39)].map((_, i) => { if (!every || Math.random() > 1 / every) return "."; if (!bag.length) bag.push(...shuffle([...K, "c", "f", "b", "r"])); return bag.pop(); }).join(""); };
function gamesClick(e) {
  const t = e.target.closest("button"); if (!t) return; const d = t.dataset, p = save.boardgame; if (bqClick(d)) return;
  const keep = () => { gmTidy(p); if (gmSaved()) gmSaved().pick = lookNow(kind()); store(); render(); }, named = n => { if (gmSaved()) gmSaved().name = n; else p.gname = n; keep(); };
  if ("gmdice" in d) return named(randomName("board game")); if ("gmname" in d) return void ask("What's the game called?", "💾 Save", "Cancel", gmSaved()?.name || p.gname, NAME_MAX, () => randomName("board game")).then(n => { if (n !== null && n.trim()) named(n.trim()); });
  if ("gmshout" in d) return void ask("What do you shout?", "OK", "Cancel", p.shout, GM_SHOUT_MAX).then(n => { if (n !== null && n.trim()) { p.shout = n.trim().toUpperCase(); keep(); } });
  if (d.gmbrush) { gmBrush = d.gmbrush; render(); return; } if (d.gmmix) p.sq = gmMix(+d.gmmix); else if (d.gmset) { const i = d.gmset.indexOf(":"), k = d.gmset.slice(0, i), v = d.gmset.slice(i + 1), was = p[k]; p[k] = v; if (k === "m1" && p.m2 === v) p.m2 = was; if (k === "m2" && p.m1 === v) p.m1 = was; if (k === "grid") p.row = v;   /* a line goes right across, until it is changed */ } else return;
  keep(); tune([[523, .5], [698, 1]], .07, "triangle", .05);
}
$("gmpad").addEventListener("click", e => {   // putting squares on the board
  const g = e.target.closest("[data-gmsq]"); if (!g || gmPlayTab()) return; const p = save.boardgame, i = +g.dataset.gmsq - 1; p.sq = p.sq.slice(0, i) + (p.sq[i] === gmBrush ? "." : gmBrush) + p.sq.slice(i + 1);
  if (gmSaved()) gmSaved().pick = lookNow(kind()); store(); drawGames(); tune([[587, .5], [784, .8]], .06, "triangle", .06);
});
function gmSurprise() {
  if (gmPlayTab()) return bqSurprise(); const p = save.boardgame; for (const k in GM_ROWS) p[k] = lbAny(Object.keys(GM_ROWS[k][1])); p.sq = gmMix(lbAny([4, 3, 2])); while (p.c2 === p.c1) p.c2 = lbAny(Object.keys(BT_COL)); if (p.best === "5") p.best = "3";
  save.editingBoardgame = -1; p.gname = ""; gmTidy(p); p.gname = randomName("board game"); store(); render();
}
// A made-up name goes with the kind of game and its theme.
const GM_NAME = { race: ["Dash", "Race", "Chase", "Trail", "Escape", "Quest"], snap: ["Snap", "Pairs", "Grab", "Slap", "Match-Up"], ox: ["Lines", "Rows", "Grid", "Showdown", "Stand-Off"] };
const GM_NAME_T = { jungle: ["Jungle", "Monkey", "Tiger", "Banana"], space: ["Space", "Rocket", "Alien", "Moon"], pirates: ["Pirate", "Treasure", "Skull", "Parrot"], spooky: ["Spooky", "Ghost", "Midnight", "Bat"], sweets: ["Sweetie", "Cupcake", "Lollipop", "Sugar"], castle: ["Castle", "Dragon", "Royal", "Wobbly Crown"], sea: ["Ocean", "Octopus", "Crabby", "Splashy"], farm: ["Muddy", "Barnyard", "Moo-Cow", "Chicken"], stinky: ["Stinky", "Smelly Sock", "Bogey", "Toilet"], mine: ["Family", "Best Friends", "Funny Face", "Who's Who"] };
const gmNames = () => GM_NAME_T[save.boardgame.theme].flatMap(a => GM_NAME[save.boardgame.type].flatMap(b => [`${a} ${b}`, `The Great ${a} ${b}`, `Super ${a} ${b}`]));

// --- On the map: a shop with a giant dice on its roof and pawns by the door. The newest saved game is in the window ----------------------------------------------------------------
const gmDie = (n, z = 60, c = "#fff") => `<rect x="${-z / 2}" y="${-z / 2}" width="${z}" height="${z}" rx="${z * .2}" fill="${c}" ${gmO(4)}/>` + (n > 6 ? `<text y="${z * .2}" text-anchor="middle" font-size="${z * .55}" font-weight="700" fill="#1b1848">${n}</text>` : { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] }[n].map(i => `<circle cx="${(i % 3 - 1) * z * .27}" cy="${((i / 3 | 0) - 1) * z * .27}" r="${z * .095}" fill="#1b1848"/>`).join(""));
BUILDING_ART.games = () => {
  const w = bc("games", "wall", "#3a8a7a"), r = bc("games", "roof", "#e8783a"), g = save.boardgames.at(-1), man = (x, c) => `<g transform="translate(${x} 4) scale(1.900)"><path d="M-17,0 Q-15,-10 -7,-14 L-4,-32 H4 L7,-14 Q15,-10 17,0 Q0,8 -17,0Z" fill="${c}" ${gmO()}/><circle cy="-40" r="12" fill="${c}" ${gmO()}/></g>`;
  return `<g transform="translate(-52 -284) rotate(-10)">${gmDie(5, 74)}</g><g transform="translate(38 -276) rotate(14)">${gmDie(3, 58, "#ffd54a")}</g><rect x="-140" y="-210" width="280" height="210" fill="${w}" ${ol()}/><path d="M-156,-210 H156 L140,-248 H-140Z" fill="${r}" ${ol()}/>${signBoard(-204, 250, "BOARD GAMES", "#1b1848", "#ffd54a", 25)}
    <rect x="-124" y="-148" width="128" height="104" rx="4" fill="#cfeefa" ${ol(undefined, 3)}/><g transform="translate(-64 -48) scale(.31)">${gmBox(g?.pick || GM_START, g?.name || "Jungle Dash")}</g><path d="M-130,-44 H10 V-32 H-130Z" fill="${shade(w, .7)}" ${ol(undefined, 3)}/><g transform="translate(58 0)">${doorArt(64, 128, "#ffd54a")}<rect x="-20" y="-112" width="40" height="44" rx="4" fill="#cfeefa" ${ol(undefined, 3)}/></g>${man(-158, "#e0444a")}${man(150, "#3a8af0")}`;
};
