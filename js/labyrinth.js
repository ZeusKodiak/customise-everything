// The Shadow Labyrinth, in the Monster Dimension: area "Maze" (from Book 6 of the King of the Mythical Creature Kingdom).
// A maze on the wide stage (860 × 480) whose walls move every so often. Your character collects the things hidden in it,
// which unlocks the treasure in the middle, while doppelgangers, drawn as wrong versions of that same
// character, try to tag them. Dark but never nasty: a tag only sends you back to the way in, so nobody can lose.
// Everybody moves from square to square (a square is a "cell", c across and r down), so no one gets stuck on a corner.
// Its own names start with lb/LB. The controller is in pad.js.
const LB_START = { who: null, size: "small", walls: "stone", faces: "chatty", copies: "1", trick: "tash", tint: "shadow", prize: "soul", find: "keys", air: "fireflies", lamp: "gold" };
save.maze = { ...LB_START, best: {}, found: [], ...(save.maze || {}) };
const lbPart = { el: null };
let lb = null;          // the game being played, null when none
let lbShown = null;     // the maze on the stage while nobody's playing: {key, M}
const lbIn = { ptr: null, keys: [], tap: null, pad: null };
const lbOn = () => area === "Maze", lbLive = () => !!(lb && !lb.over);
const LB_DIR = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] }, LB_BACK = { U: "D", D: "U", L: "R", R: "L" };
const lbAny = a => a[Math.random() * a.length | 0];

// --- The choices --------------------------------------------------------------------------------------------
const LB_SIZES = { small: { name: "Small", cols: 7, rows: 4, n: 3 }, big: { name: "Big", cols: 10, rows: 5, n: 4 }, huge: { name: "Enormous", cols: 14, rows: 7, n: 6 } };
// Walls: the top, the side you see, its lines, the floor's two colours, and what's drawn on a side w wide and h high
// (its last t at each end is shared with the walls it joins). lbTiles repeats something so it fills the side exactly.
const lbRow = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const lbTiles = (w, step, f) => { const n = Math.max(1, Math.round(w / step)); return `<g transform="scale(${(w / n / step).toFixed(4)} 1)">${lbRow(n, f)}</g>`; };
const LB_WALLS = {
  stone: { name: "Old stone", top: "#8d88ad", side: "#5f5a80", line: "#2a2542", floor: ["#37324f", "#3f3a59"], on: (w, h) => `<g stroke="#2a2542" stroke-width="2" opacity=".6"><path d="M0,${h / 2} H${w}"/>${lbTiles(w, 24, i => `<path d="M${i * 24 + 12},0 V${h / 2} M${i * 24 + 22},${h / 2} V${h}"/>`)}</g>` },
  hedge: { name: "Midnight hedge", top: "#3f8a5c", side: "#24593f", line: "#0d2a1e", floor: ["#2c3040", "#333849"], on: (w, h) => lbTiles(w, 11, i => `<path d="M${i * 11 + 3},${h * (.3 + (i * 7 % 4) * .15)} q4,-8 8,0 q-4,5 -8,0Z" fill="${i % 3 ? "#37784f" : "#57a673"}"/>`) },
  ice: { name: "Frozen", top: "#d8f4ff", side: "#7fbfe0", line: "#2b5f86", floor: ["#2b4866", "#325272"], on: (w, h) => lbTiles(w, 26, i => `<path d="M${i * 26 + 6},${h - 2} L${i * 26 + 18},3 M${i * 26 + 13},${h - 3} L${i * 26 + 21},${h * .4}" stroke="#e9fbff" stroke-width="2.5" opacity=".75"/>`) },
  bone: { name: "Skulls", top: "#f3ead0", side: "#6d5f48", line: "#3a2f20", floor: ["#3d3038", "#463842"], on: (W, h, t = 0) => { const w = W - 2 * t, m = Math.max(1, Math.round(h / 30)), q = h / m, n = Math.max(1, Math.round(w / (q * .92))), p = w / n; return lbRow(n * m, i => `<g transform="translate(${(t + (i % n + .5) * p).toFixed(1)} ${(((i / n | 0) + .5) * q).toFixed(1)}) scale(${(q / 30).toFixed(3)})"><path d="M-11,-1 Q-11,-13 0,-13 Q11,-13 11,-1 Q11,5 7,6 V12 H-7 V6 Q-11,5 -11,-1Z" fill="#f3ead0" stroke="#3a2f20" stroke-width="2" stroke-linejoin="round"/><circle cx="-4.6" cy="-2" r="3.2" fill="#3a2f20"/><circle cx="4.6" cy="-2" r="3.2" fill="#3a2f20"/><path d="M0,2 l-1.6,3 h3.2Z M-2.5,7.5 V11 M2.5,7.5 V11" fill="#3a2f20" stroke="#3a2f20" stroke-width="1.4"/></g>`); } },
  books: { name: "Whispering books", top: "#8a5a34", side: "#3f2616", line: "#20120a", floor: ["#33283c", "#3b2f45"], on: (w, h) => lbRow(Math.floor((w - 4) / 8), i => `<rect x="${i * 8 + 3}" y="${3 + i * 5 % 4}" width="6.5" height="${h - 4 - i * 5 % 4}" fill="${["#b8433f", "#3f7bb0", "#d0a03a", "#4a9a62", "#8a5ac0"][i * 3 % 5]}"/>`) },
  crystal: { name: "Crystal", top: "#c79bff", side: "#7a48c8", line: "#2c1260", floor: ["#2a2150", "#31285c"], on: (w, h) => lbTiles(w, 22, i => `<path d="M${i * 22},${h} L${i * 22 + 8},2 L${i * 22 + 20},${h}Z" fill="${i % 2 ? "#a06cf0" : "#8f5ae0"}"/><path d="M${i * 22 + 8},3 L${i * 22 + 10},${h}" stroke="#e8d4ff" stroke-width="2"/>`) },
  gold: { name: "Cursed gold", top: "#ffd95a", side: "#b8831c", line: "#553708", floor: ["#3c2c3a", "#463444"], on: (w, h, t = 6) => { const n = Math.max(1, Math.round((w - 2 * t) / 20)), p = (w - 2 * t) / n, m = Math.max(1, Math.round(h / 26)), q = h / m; return `<path d="M${t},0 V${h} M${w - t},0 V${h}" stroke="#553708" stroke-width="2"/>` + lbRow(n * m, i => { const x = t + i % n * p + 3, y = (i / n | 0) * q + 3.5, b = p - 6, d = q - 7; return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${b.toFixed(1)}" height="${d.toFixed(1)}" rx="1.5" fill="#e0ab35" stroke="#7a520f" stroke-width="1.5"/><path d="M${(x + b * .3).toFixed(1)},${(y + d * .75).toFixed(1)} L${(x + b * .7).toFixed(1)},${(y + d * .25).toFixed(1)}" stroke="#ffeeb0" stroke-width="2" stroke-linecap="round"/>`; }); } },
  jelly: { name: "Wobbly jelly", top: "#8cf07a", side: "#3fae52", line: "#0f4a2a", floor: ["#31304e", "#393858"], on: (w, h) => lbTiles(w, 18, i => `<circle cx="${i * 18 + 9}" cy="${h * (.3 + (i * 5 % 4) * .15)}" r="${2.5 + i % 3}" fill="#c8ffb8" opacity=".8"/>`) },
};
// Faces in the walls: eyes and a mouth (drawn round 0, 0, about 44 wide) and what they say as you go past.
const lbEyes = (f, c = "#ffe98a") => `<g class="lbblink">${f(-11)}${f(11)}</g>`;
const LB_FACES = {
  chatty: { name: "Chatty", art: () => lbEyes(x => `<circle cx="${x}" cy="-3" r="6" fill="#fff6c8"/><circle cx="${x + 2}" cy="-2" r="2.6" fill="#1a1230"/>`) + `<path d="M-7,6 Q0,15 7,6Z" fill="#1a1230" stroke="#fff6c8" stroke-width="1.5"/>`, says: ["Left! No, the other left.", "Nice shoes!", "Have you tried going the right way?", "You went past me already.", "I used to be a door.", "Ooh, a visitor!", "Don't lean on me. I'm ticklish.", "Is it lunchtime yet?"] },
  sleepy: { name: "Sleepy", art: () => `<path d="M-17,-3 q6,6 12,0 M5,-3 q6,6 12,0" stroke="#c8e0ff" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="0" cy="9" rx="4" ry="3.5" fill="#1a1230" stroke="#c8e0ff" stroke-width="1.5"/>`, says: ["Zzzzz…", "Five more minutes…", "Shhh. Some of us are walls.", "Mmm… biscuits…", "Wake me when it's Tuesday.", "*snore*"] },
  grumpy: { name: "Grumpy", art: () => lbEyes(x => `<circle cx="${x}" cy="-2" r="5" fill="#ffc9a0"/><circle cx="${x}" cy="-1" r="2.2" fill="#1a1230"/><path d="M${x - 7 * Math.sign(x)},-5 L${x + 7 * Math.sign(x)},-10" stroke="#ffc9a0" stroke-width="3" stroke-linecap="round"/>`) + `<path d="M-7,11 Q0,4 7,11" stroke="#ffc9a0" stroke-width="3" fill="none" stroke-linecap="round"/>`, says: ["Hmph.", "Mind my nose.", "Oh, it's YOU again.", "No running!", "In my day we had to build our own mazes.", "What are you looking at?", "Wipe your feet."] },
  singing: { name: "Singing", art: () => `<path d="M-17,-1 q6,-7 12,0 M5,-1 q6,-7 12,0" stroke="#b8ffd8" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse class="lbsing" cx="0" cy="8" rx="5" ry="6" fill="#1a1230" stroke="#b8ffd8" stroke-width="1.5"/>`, says: ["♪ La la laaa! ♪", "♪ Doo-be-doo! ♪", "♪ You are lost, tra la la! ♪", "♪ Walls, walls, lovely walls! ♪", "♪ Bom bom BOM! ♪", "All together now!"] },
  eyes: { name: "Just eyes", art: i => `<g class="lbblink" style="animation-delay:${i * .7 % 4}s"><ellipse cx="-9" cy="0" rx="6" ry="5" fill="#ffe34a"/><ellipse cx="9" cy="0" rx="6" ry="5" fill="#ffe34a"/><circle cx="-8" cy="0" r="2.2" fill="#1a1230"/><circle cx="10" cy="0" r="2.2" fill="#1a1230"/></g>`, says: ["*blink*", "*blink blink*", "*looks the other way*", "*winks*"] },
  none: { name: "No faces", art: () => "", says: [] },
};
// What a doppelganger gets wrong. `over` is drawn on top, at the mouth (m) or the top of the head (t).
const LB_TRICKS = {
  tash: { name: "Huge moustache", icon: "🥸", over: "m", art: `<path d="M0,-22 Q-40,-62 -86,-28 Q-112,-8 -130,-34 Q-128,30 -70,24 Q-26,20 0,-6 Q26,20 70,24 Q128,30 130,-34 Q112,-8 86,-28 Q40,-62 0,-22Z" fill="#2a1a14" stroke="#f0d8b0" stroke-width="6"/>` },
  cone: { name: "Traffic cone hat", icon: "🚧", over: "t", art: `<path d="M-100,24 H100 L92,0 H-92Z M-66,0 L-18,-168 H18 L66,0Z" fill="#ff7a1a" stroke="#3a1a08" stroke-width="8" stroke-linejoin="round"/><path d="M-50,-52 H50 L36,-100 H-36Z" fill="#fff"/>` },
  tiny: { name: "Much too small", icon: "🐜" },
  wide: { name: "Much too wide", icon: "↔️" },
  upside: { name: "Upside down", icon: "🙃" },
  jelly: { name: "Wobbles like jelly", icon: "🍮" },
  dance: { name: "Can't stop dancing", icon: "💃" },
};
const LB_TINTS = { shadow: { name: "Shadowy", c: "#a06cff" }, slime: { name: "Slimy", c: "#7dff5c" }, ghost: { name: "Ghostly", c: "#cfe6ff" }, gold: { name: "Golden", c: "#ffd23f" }, nearly: { name: "Nearly right", c: "#ff9a5a" } };
const LB_COPIES = { 1: { name: "One" }, 2: { name: "Two" }, 3: { name: "Three!" } };
const LB_COPY_SAYS = ["I'm the real one!", "No, YOU'RE the copy!", "Hello, me!", "Do I really walk like that?", "Wait for me, me!", "Nobody will ever know…", "I look great today.", "Which one of us is hungry?"];
// Treasures and the things to find, drawn in a 60 × 60 box standing on (0, 0), like questgames.js's loot.
const lbThing = s => `<svg viewBox="-32 -58 64 62" width="100%" height="100%" overflow="visible"><g stroke="#1a1230" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${s}</g></svg>`;
const LB_PRIZES = {
  soul: { name: "The Shadow Flame", art: () => lbThing(`<path d="M0,-2 Q-26,-6 -22,-28 Q-18,-44 -4,-56 Q-4,-44 6,-40 Q10,-46 8,-52 Q26,-38 22,-22 Q18,-4 0,-2Z" fill="#8a3ff0"/><path d="M0,-6 Q-13,-10 -10,-24 Q-6,-34 2,-38 Q14,-26 11,-16 Q8,-7 0,-6Z" fill="#d6b0ff" stroke="none"/><circle cx="0" cy="-16" r="5" fill="#fff" stroke="none"/>`) },
  crown: { name: "The Lost Crown", art: () => lootArt("crown") },
  egg: { name: "A dragon's egg", art: () => lbThing(`<path d="M-26,-2 Q-32,-14 -20,-14 L20,-14 Q32,-14 26,-2Z" fill="#8a5a34"/><path d="M0,-56 Q20,-40 18,-22 Q15,-6 0,-6 Q-15,-6 -18,-22 Q-20,-40 0,-56Z" fill="#3fb88a"/><path d="M-10,-34 q4,6 8,0 M4,-24 q4,6 8,0 M-12,-18 q4,6 8,0 M0,-44 q4,5 7,0" fill="none" stroke="#14604a"/>`) },
  doughnut: { name: "A giant doughnut", art: () => lbThing(`<ellipse cx="0" cy="-26" rx="29" ry="25" fill="#d89a52"/><path d="M-26,-30 Q-24,-50 0,-50 Q24,-50 26,-30 Q22,-20 14,-24 Q8,-14 0,-21 Q-8,-14 -14,-23 Q-22,-18 -26,-30Z" fill="#6a3a22"/><ellipse cx="0" cy="-29" rx="8" ry="6" fill="#221a3a"/><path d="M-16,-38 l4,-4 M-4,-43 l5,2 M12,-40 l4,4 M-18,-28 l5,1 M15,-30 l4,-3" stroke="#ffd23f" stroke-width="4"/><path d="M4,-38 l5,-1 M-10,-34 l3,4" stroke="#4ad0ff" stroke-width="4"/>`) },
  sock: { name: "The Golden Sock", art: () => lbThing(`<path d="M-12,-54 H12 L11,-24 L24,-14 Q28,-2 12,-2 H4 Q-8,-4 -13,-18Z" fill="#ffd23f"/><path d="M-13,-54 H13 V-43 H-13Z" fill="#fff3c0"/><path d="M-11,-34 H11 M4,-4 Q4,-12 16,-18" stroke="#b07a10" fill="none"/>`) },
  teddy: { name: "Somebody's teddy", art: () => lbThing(`<circle cx="-13" cy="-50" r="7" fill="#a8713f"/><circle cx="13" cy="-50" r="7" fill="#a8713f"/><ellipse cx="0" cy="-14" rx="18" ry="14" fill="#a8713f"/><ellipse cx="0" cy="-13" rx="10" ry="8" fill="#d8ab78" stroke="none"/><circle cx="0" cy="-39" r="17" fill="#a8713f"/><ellipse cx="0" cy="-33" rx="8" ry="6" fill="#d8ab78" stroke="none"/><circle cx="-7" cy="-42" r="1.6"/><circle cx="7" cy="-42" r="1.6"/><path d="M-3,-36 h6 l-3,3Z" fill="#1a1230"/><path d="M-21,-20 l-7,8 M21,-20 l7,8" stroke-width="9"/><path d="M-21,-20 l-7,8 M21,-20 l7,8" stroke="#a8713f" stroke-width="5"/>`) },
  chest: { name: "A treasure chest", art: () => lootArt("chest") },
  homework: { name: "Some copied homework", art: () => lbThing(`<path d="M-20,-54 L22,-50 L18,-2 L-24,-6Z" fill="#fdf8e6"/><path d="M-14,-44 l26,2 M-15,-36 l20,2 M-16,-28 l26,2" stroke="#5a7ac8"/><path d="M-12,-14 l6,6 l14,-12" stroke="#e04848" fill="none" stroke-width="4"/><path d="M10,-12 q6,-6 10,0" stroke="#8a5a34" fill="none"/>`) },
};
const LB_FINDS = {
  keys: { name: "Keys", one: "key", art: () => lbThing(`<circle cx="0" cy="-42" r="13" fill="#ffd23f"/><circle cx="0" cy="-42" r="5" fill="#221a3a"/><path d="M-4,-30 H4 V-3 H-4Z M4,-18 H13 V-12 H4Z M4,-8 H11 V-3 H4Z" fill="#ffd23f"/>`) },
  stars: { name: "Fallen stars", one: "star", art: () => lbThing(`<path d="M0,-56 L8,-37 L28,-35 L13,-22 L17,-2 L0,-13 L-17,-2 L-13,-22 L-28,-35 L-8,-37Z" fill="#8fe3ff"/>`) },
  potions: { name: "Potions", one: "potion", art: () => lbThing(`<path d="M-7,-52 H7 V-38 Q22,-30 20,-14 Q18,-2 0,-2 Q-18,-2 -20,-14 Q-22,-30 -7,-38Z" fill="#dff0ff"/><path d="M-18,-22 H18 Q21,-4 0,-4 Q-21,-4 -18,-22Z" fill="#7dff5c" stroke="none"/><rect x="-9" y="-58" width="18" height="8" fill="#8a5a34"/>`) },
  gems: { name: "Gems", one: "gem", art: () => lootArt("gem") },
  cheese: { name: "Smelly cheeses", one: "cheese", art: () => lbThing(`<path d="M-28,-22 L20,-46 Q30,-38 28,-24 V-4 H-28Z" fill="#ffd95a"/><path d="M-28,-22 H28" /><circle cx="-12" cy="-12" r="4" fill="#d09a20"/><circle cx="8" cy="-10" r="5" fill="#d09a20"/><circle cx="14" cy="-32" r="4" fill="#d09a20"/>`) },
  socks: { name: "Odd socks", one: "sock", art: () => lbThing(`<path d="M-12,-54 H12 L11,-24 L24,-14 Q28,-2 12,-2 H4 Q-8,-4 -13,-18Z" fill="#4ad0ff"/><path d="M-13,-46 H13 M-12,-34 H11 M-13,-22 L6,-24" stroke="#fff" stroke-width="5"/>`) },
};
const lbCrystal = () => lbThing(`<path d="M0,-57 L18,-38 L13,-8 L0,-1 L-13,-8 L-18,-38Z" fill="#fff6b0"/><path d="M0,-57 L-5,-36 L0,-1 L6,-36Z M-18,-38 L-5,-36 L6,-36 L18,-38" fill="none" stroke="#d8a820" stroke-width="2"/>`);
const LB_AIRS = { fireflies: { name: "Fireflies", icon: "✨" }, mist: { name: "Creeping mist", icon: "🌫️" }, candles: { name: "Floating candles", icon: "🕯️" }, bats: { name: "Sleepy bats", icon: "🦇" }, dust: { name: "Star dust", icon: "🌟" }, none: { name: "Nothing", icon: "" } };
const LB_LAMPS = { gold: { name: "Gold", c: "#ffce6a" }, blue: { name: "Blue", c: "#6ac8ff" }, green: { name: "Green", c: "#7dff9a" }, purple: { name: "Purple", c: "#c08aff" }, red: { name: "Red", c: "#ff8a6a" } };
// Every row of buttons: title and list. A choice that isn't in its list (an old save) goes back to the first look.
const LB_ROWS = { size: ["How big", LB_SIZES], walls: ["Walls", LB_WALLS], faces: ["Faces in the walls", LB_FACES], trick: ["What a doppelganger gets wrong", LB_TRICKS], tint: ["Their colour", LB_TINTS], copies: ["How many doppelgangers", LB_COPIES], prize: ["The treasure in the middle", LB_PRIZES], find: ["Things to find first", LB_FINDS], air: ["In the air", LB_AIRS], lamp: ["Your lantern", LB_LAMPS] };
for (const k in LB_ROWS) if (!LB_ROWS[k][1][save.maze[k]]) save.maze[k] = LB_START[k];
const lbLook = k => LB_ROWS[k][1][save.maze[k]];

// --- The maze ------------------------------------------------------------------------------------------------
// M: {cols, rows, C (a square's size), ox, oy (its corner), shut: a Set of walls}. A wall is "h,r,c" (above square c, r) or
// "v,r,c" (to the left of it).
const lbEdge = (c, r, d) => d === "U" ? `h,${r},${c}` : d === "D" ? `h,${r + 1},${c}` : d === "L" ? `v,${r},${c}` : `v,${r},${c + 1}`;
const lbInside = (M, c, r) => c >= 0 && r >= 0 && c < M.cols && r < M.rows;
const lbWays = (M, c, r) => Object.keys(LB_DIR).filter(d => lbInside(M, c + LB_DIR[d][0], r + LB_DIR[d][1]) && !M.shut.has(lbEdge(c, r, d)));
const lbKey = (c, r) => r * 100 + c;
function lbMake(size = save.maze.size) {
  const { cols, rows } = LB_SIZES[size], C = Math.floor(Math.min(820 / cols, 428 / (rows + .37)));
  const M = { cols, rows, C, ox: Math.round((QG_W - C * cols) / 2), oy: Math.round(46 + C * .37), shut: new Set(), mid: [cols >> 1, rows >> 1] };
  for (let r = 0; r <= rows; r++) for (let c = 0; c <= cols; c++) { if (c < cols) M.shut.add(`h,${r},${c}`); if (r < rows) M.shut.add(`v,${r},${c}`); }
  // Every square joined to every other, then extra gaps so there's always another way round.
  const seen = new Set([0]), walk = [[0, 0]];
  while (walk.length) {
    const [c, r] = walk.at(-1), next = Object.keys(LB_DIR).filter(d => { const [a, b] = LB_DIR[d]; return lbInside(M, c + a, r + b) && !seen.has(lbKey(c + a, r + b)); });
    if (!next.length) { walk.pop(); continue; }
    const d = lbAny(next), [a, b] = LB_DIR[d]; M.shut.delete(lbEdge(c, r, d)); seen.add(lbKey(c + a, r + b)); walk.push([c + a, r + b]);
  }
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (lbWays(M, c, r).length < 2) {
    const can = Object.keys(LB_DIR).filter(d => lbInside(M, c + LB_DIR[d][0], r + LB_DIR[d][1]) && M.shut.has(lbEdge(c, r, d))); if (can.length) M.shut.delete(lbEdge(c, r, lbAny(can)));
  }
  return M;
}
// How many steps every square is from one square.
function lbSteps(M, c0, r0) {
  const D = new Map([[lbKey(c0, r0), 0]]), Q = [[c0, r0]];
  for (const [c, r] of Q) for (const d of lbWays(M, c, r)) { const a = c + LB_DIR[d][0], b = r + LB_DIR[d][1], k = lbKey(a, b); if (!D.has(k)) { D.set(k, D.get(lbKey(c, r)) + 1); Q.push([a, b]); } }
  return D;
}
const lbStepsAt = (D, c, r, d) => D.get(lbKey(c + LB_DIR[d][0], r + LB_DIR[d][1])) ?? 999;
// The walls move: some open and some shut, never next to anybody, never cutting a square off or making a dead end.
function lbShift(M, near = [], n = Math.round(M.cols * M.rows / 9)) {
  const inner = []; for (let r = 0; r < M.rows; r++) for (let c = 0; c < M.cols; c++) { if (r) inner.push([`h,${r},${c}`, c, r, "U"]); if (c) inner.push([`v,${r},${c}`, c, r, "L"]); }
  const busy = new Set(near.map(p => lbKey(...p))), mix = inner.map(w => [Math.random(), w]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const free = ([, c, r, d]) => !busy.has(lbKey(c, r)) && !busy.has(lbKey(c + LB_DIR[d][0], r + LB_DIR[d][1]));
  const fresh = [], gone = mix.filter(w => M.shut.has(w[0]) && free(w)).slice(0, n).map(w => w[0]); gone.forEach(w => M.shut.delete(w));
  for (const w of mix) {
    if (fresh.length >= gone.length) break;
    const [id, c, r, d] = w; if (M.shut.has(id) || gone.includes(id) || !free(w)) continue;
    if (lbWays(M, c, r).length < 3 || lbWays(M, c + LB_DIR[d][0], r + LB_DIR[d][1]).length < 3) continue;
    M.shut.add(id); if (lbSteps(M, 0, 0).size < M.cols * M.rows) M.shut.delete(id); else fresh.push(id);
  }
  return { fresh, gone };
}
// The drawing. Walls stand up from their line, drawn from the back to the front; `news` are the ones rising or sinking.
function lbMazeArt(M, news = { fresh: [], gone: [] }) {
  const W = LB_WALLS[save.maze.walls], F = LB_FACES[save.maze.faces], { C, ox, oy, cols, rows } = M, h = C * .3, t = Math.max(8, C * .14), f = v => +v.toFixed(1);
  const list = [...M.shut].map(id => [id, news.fresh.includes(id) ? "lbrise" : ""]).concat(news.gone.map(id => [id, "lbsink"]));
  const at = list.map(([id, cls]) => { const [k, r, c] = id.split(","); return { id, cls, k, r: +r, c: +c }; }).sort((a, b) => a.r - b.r || (a.k === b.k ? a.c - b.c : a.k === "h" ? -1 : 1));
  const ln = `stroke="${W.line}" stroke-width="2"`;
  const draw = w => { const x = f(ox + w.c * C - t / 2), y = oy + w.r * C;
    return w.k === "h" ? `<g class="${w.cls}"><rect x="${x}" y="${f(y - h + t / 2)}" width="${f(C + t)}" height="${f(h)}" fill="${W.side}" ${ln}/><g transform="translate(${x} ${f(y - h + t / 2)})">${W.on(C + t, h, t)}</g><rect x="${x}" y="${f(y - h - t / 2)}" width="${f(C + t)}" height="${f(t)}" fill="${W.top}" ${ln}/></g>`
      : `<g class="${w.cls}"><rect x="${x}" y="${f(y + C - h + t / 2)}" width="${f(t)}" height="${f(h)}" fill="${W.side}" ${ln}/><rect x="${x}" y="${f(y - h - t / 2)}" width="${f(t)}" height="${f(C + t)}" fill="${W.top}" ${ln}/></g>`; };
  // About one wall in three has a face: the same ones each time, as long as they stand still.
  M.faces = at.filter(w => w.k === "h" && w.cls !== "lbsink" && srnd(w.r * 31 + w.c * 7 + 3) < .36).map(w => ({ r: w.r, c: w.c, x: ox + (w.c + .5) * C, y: oy + w.r * C - h / 2 + t / 2 }));
  const floor = lbRow(rows, r => lbRow(cols, c => `<rect x="${ox + c * C}" y="${oy + r * C}" width="${C}" height="${C}" fill="${W.floor[(r + c) % 2]}"/>`)) + lbRow(cols * rows, i => `<ellipse cx="${f(ox + srnd(i + 60) * C * cols)}" cy="${f(oy + srnd(i + 160) * C * rows)}" rx="${f(5 + srnd(i) * 8)}" ry="3" fill="#000" opacity=".13"/>`);
  const [sx, sy] = lbSpot(M, 0, rows - 1);
  const svg = s => `<svg viewBox="0 0 860 480" width="860" height="480">${s}</svg>`;
  return { floor: svg(floor + `<ellipse cx="${f(sx)}" cy="${f(sy + 2)}" rx="${f(C * .36)}" ry="${f(C * .17)}" fill="none" stroke="${lbLook("lamp").c}" stroke-width="3" stroke-dasharray="8 6" opacity=".8"/>`), walls: svg(at.map(draw).join("")),
    faces: svg(M.faces.map((p, i) => `<g transform="translate(${f(p.x)} ${f(p.y)}) scale(${(C / 88).toFixed(2)})">${F.art(i)}</g>`).join("")) };
}
// Where somebody's feet go in a square (c and r can be part of the way between two).
const lbSpot = (M, c, r) => [M.ox + (c + .5) * M.C, M.oy + (r + .53) * M.C];

// --- Who's in it ---------------------------------------------------------------------------------------------
// The one exploring: the one picked, or the person being made or last saved.
const lbWho = () => partnerOf(save.maze.who) || { k: "pid", one: save.people[save.editing] || save.people[0] || { name: "Your hero", pick: save.pick } };
function lbActorArt(C, trick) {
  const { k, one } = lbWho(), p = one.pick, T = LB_TRICKS[trick], person = k === "pid", bw = person ? 600 : 400;
  const size = k === "petid" ? PSIZES[p.psize] || 1 : k === "monid" ? PSIZES[p.msize] || 1 : 1, z = C * 1.02 / 620 * (person ? 1 : k === "petid" ? 1.5 / Math.sqrt(size) : k === "monid" ? 1.1 / Math.sqrt(size) : 1);
  const inner = person ? personArt(p) : stageOf(k, p);
  const a = 1.5 * size, m = person ? [0, -395] : k === "petid" ? [50 * a, -110 * a] : k === "monid" ? [0, -190 * size] : [0, -(FOLK_FEET - folkSpots(k, p).mouth) * FOLK_K];
  const s = person ? 1 : k === "petid" ? .62 : .9, top = person ? [0, -560] : [m[0], m[1] - (k === "petid" ? 80 * a : k === "monid" ? 150 * size : 120)], [x, y] = T?.over === "t" ? top : m;
  return `<div class="lbbody" style="left:${(-bw / 2 * z).toFixed(1)}px;top:${(-690 * z).toFixed(1)}px;width:${(bw * z).toFixed(1)}px;height:${(720 * z).toFixed(1)}px"><div class="lbart" style="width:${bw}px;height:720px;transform:scale(${z.toFixed(4)})">${inner}</div>
    ${T?.over ? `<svg class="lbover" viewBox="0 0 ${bw} 720" width="100%" height="100%" overflow="visible"><g transform="translate(${bw / 2 + x} ${690 + y}) scale(${s})">${T.art}</g></svg>` : ""}</div>`;
}
const lbCopyHTML = C => `<div class="lbshade"></div><div class="lbtrick t-${save.maze.trick}"><div class="lbtint">${lbActorArt(C, save.maze.trick)}</div></div>`;
const lbAir = () => save.maze.air === "none" ? "" : lbRow(save.maze.air === "mist" ? 5 : save.maze.air === "bats" ? 6 : 16, i => `<i style="left:${(srnd(i + 11) * 820 + 20).toFixed(0)}px;top:${(srnd(i + 71) * 400 + 50).toFixed(0)}px;--d:${(-srnd(i + 31) * 9).toFixed(1)}s;--t:${(5 + srnd(i + 41) * 6).toFixed(1)}s">${{ candles: "🕯️", bats: "🦇" }[save.maze.air] || ""}</i>`);

// --- The stage -----------------------------------------------------------------------------------------------
function drawLabyrinth() {
  lbStop();
  const key = save.maze.size; if (lbShown?.key !== key) lbShown = { key, M: lbMake() };
  const M = lbShown.M;
  $("stage").style.background = "#0f0b1c"; $("nametag").textContent = "🌀 Shadow Labyrinth";
  lbLayout(M); lbAddThing("lbprize", lbLook("prize").art(), ...M.mid, M);
  const spots = [[1, 0], [M.cols - 2, M.rows - 1], [M.cols - 2, 0], [1, M.rows - 2], [M.cols >> 1, 0], [(M.cols >> 1) + 2, M.rows - 1]];
  spots.slice(0, LB_SIZES[key].n).forEach(([c, r]) => lbAddThing("lbfind", lbLook("find").art(), c, r, M));
  lbPlace(lbPart.hero, M, 0, M.rows - 1);
  lbHomes(M).forEach(([c, r]) => lbPlace(lbAddCopy(M), M, c, r, 1));
  lbLight(M, 0, M.rows - 1);
  $("lbmsg").innerHTML = tab === "Explorer" ? lbIntro() : `<button class="big go" data-lbgo>🕯️ Into the maze!</button>`;
}
// What it's all about, on the stage as you come in (the Explorer tab).
const lbIntro = () => { const n = lbLook("prize").name, f = lbLook("find").name.toLowerCase(); return `<div class="sbcard lbcard lbintro"><b>Can you grab ${esc(n[0].toLowerCase() + n.slice(1))} from the mysterious maze?</b><span>Find the ${LB_SIZES[save.maze.size].n} ${f} to unlock it. Hurry, the walls keep moving!</span><span>Watch out for doppelgangers! They look just like you… nearly. If one tags you, it's back to the start.</span><button class="big go" data-lbgo>🕯️ Into the maze!</button></div>`; };
const lbHomes = M => [[M.cols - 1, 0], [M.cols - 1, M.rows - 1], [0, 0]].slice(0, +save.maze.copies);
function lbLayout(M) {
  const A = lbMazeArt(M), pad = $("mazepad");
  pad.className = "a-" + save.maze.air; pad.style.setProperty("--lamp", lbLook("lamp").c); pad.style.setProperty("--copy", lbLook("tint").c); pad.style.setProperty("--c", M.C + "px");
  pad.innerHTML = `<div id="lbmaze"><div id="lbfloor">${A.floor}</div><div id="lbwalls">${A.walls}</div></div><div id="lbdark"></div><div id="lbfaces">${A.faces}</div><div id="lbthings"></div><div id="lbair">${lbAir()}</div><div id="lbtop"></div><div id="lbhud"></div><div id="lbmsg"></div>`;
  const h = document.createElement("div"); h.className = "lbactor lbhero"; h.innerHTML = `<div class="lbshade"></div><div class="lbtrick">${lbActorArt(M.C)}</div>`; $("lbthings").append(h); lbPart.hero = h;
}
function lbAddCopy(M) { const el = document.createElement("div"); el.className = "lbactor lbcopy tint-" + save.maze.tint; el.innerHTML = lbCopyHTML(M.C); $("lbthings").append(el); return el; }
function lbAddThing(cls, html, c, r, M) {
  const el = document.createElement("div"), [x, y] = lbSpot(M, c, r); el.className = "lbthing " + cls; el.innerHTML = `<div>${html}</div>`; el.style.cssText = `left:${x.toFixed(1)}px;top:${y.toFixed(1)}px;z-index:${Math.round(y - 4)}`;
  $("lbthings").append(el); return el;
}
function lbPlace(el, M, c, r, face) { const [x, y] = lbSpot(M, c, r); el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; el.style.zIndex = Math.round(y); if (face !== undefined) el.classList.toggle("flip", lbWho().k === "petid" ? face < 0 : face > 0); }
function lbLight(M, c, r) { const [x, y] = lbSpot(M, c, r); $("lbdark").style.transform = `translate(${(x - 900).toFixed(1)}px, ${(y - 520 - M.C * .3).toFixed(1)}px)`; }
// Words in the maze: `cls` "say" is a speech bubble.
function lbSay(x, y, text, cls = "") {
  const p = document.createElement("div"); p.className = "lbword " + cls; p.textContent = text; p.style.cssText = `left:${Math.min(740, Math.max(120, x)).toFixed(0)}px;top:${Math.max(34, y).toFixed(0)}px`;
  $("lbtop").append(p); setTimeout(() => p.remove(), cls.includes("say") ? 2300 : cls.includes("big") ? 1700 : 1000);
}

// --- The game ------------------------------------------------------------------------------------------------
function lbStart() {
  lbStop();
  const M = lbMake(), size = LB_SIZES[save.maze.size], home = [0, M.rows - 1];
  lbLayout(M); $("mazepad").classList.add("live"); $("nametag").textContent = "";
  lb = { M, t: 0, last: performance.now(), over: null, tags: 0, got: 0, need: size.n, lit: 0, safe: 0, nextShift: 11, nextSay: 4, nextCrystal: 5, speed: 250 / M.C,
    hero: { el: lbPart.hero, c: home[0], r: home[1], d: null, p: 0, face: -1 }, finds: [], home };
  lb.finds = lbHide(M, size.n, home).map(([c, r]) => ({ c, r, el: lbAddThing("lbfind", lbLook("find").art(), c, r, M) }));
  lb.prize = lbAddThing("lbprize locked", lbLook("prize").art(), ...M.mid, M);
  lb.copies = lbHomes(M).map(([c, r], i) => ({ el: lbAddCopy(M), home: [c, r], c, r, d: null, p: 0, face: 1, wait: 2.5 + i * 4, chase: [.8, .6, .4][i] }));
  Object.assign(lbIn, { ptr: null, keys: [], tap: null });
  lbDraw(); lbSay(430, 220, `Find the ${size.n} ${lbLook("find").name.toLowerCase()}!`, "big");
  if (!location.search.includes("check")) lb.raf = requestAnimationFrame(lbLoop);
}
function lbStop() { if (lb?.raf) cancelAnimationFrame(lb.raf); lb = null; lbIn.ptr = null; lbIn.keys = []; $("mazepad").classList.remove("live"); }   // game.js's draw, or leaving
function lbLoop(now) { if (!lb) return; const dt = Math.min(.05, (now - lb.last) / 1000); lb.last = now; lbStep(dt); if (lbLive()) lb.raf = requestAnimationFrame(lbLoop); }
const lbAt = o => o.d ? [o.c + LB_DIR[o.d][0] * o.p, o.r + LB_DIR[o.d][1] * o.p] : [o.c, o.r];
const lbCells = o => o.d ? [[o.c, o.r], [o.c + LB_DIR[o.d][0], o.r + LB_DIR[o.d][1]]] : [[o.c, o.r]];
// Squares for `n` things to find: not at the way in or in the middle, nor where a doppelganger starts or right beside it, and
// not close to each other if that can be helped. `not`: squares to keep off as well.
function lbHide(M, n, home, not = []) {
  const D = lbSteps(M, ...home), cells = [], out = [], H = lbHomes(M), same = new Set([lbKey(...M.mid), ...not.map(c => lbKey(...c))]);
  for (let r = 0; r < M.rows; r++) for (let c = 0; c < M.cols; c++) if (D.get(lbKey(c, r)) > 2 && !same.has(lbKey(c, r)) && !H.some(([a, b]) => Math.abs(a - c) + Math.abs(b - r) < 2)) cells.push([c, r]);
  for (let gap = 3; out.length < n; gap--) for (const [c, r] of cells.sort(() => Math.random() - .5)) if (out.length < n && !out.some(o => Math.abs(o[0] - c) + Math.abs(o[1] - r) < Math.max(1, gap))) out.push([c, r]);
  return out;
}
// A tag also moves whatever's still to be found, so nobody's stuck going back for the same awkward one.
function lbMoveFinds() {
  const S = lb, left = S.finds.filter(o => !o.got), to = lbHide(S.M, left.length, S.home, [...left.map(o => [o.c, o.r]), ...(S.crystal ? [[S.crystal.c, S.crystal.r]] : [])]);
  left.forEach((o, i) => { o.el.remove(); [o.c, o.r] = to[i]; o.el = lbAddThing("lbfind", lbLook("find").art(), o.c, o.r, S.M); qgReplay(o.el, "lbpoof"); });
  if (left.length) lbSay(430, 200, left.length > 1 ? "The rest have moved!" : "The last one's moved!", "big");
}
// The way the player wants to go from a square, if it's open: keys, then the controller, then the mouse or a finger.
function lbWant(c, r) {
  const M = lb.M, open = lbWays(M, c, r), keys = [...lbIn.keys].reverse().find(d => open.includes(d)); if (keys) return keys;
  if (lbIn.tap && lb.t < lbIn.tap.till && open.includes(lbIn.tap.d)) { const d = lbIn.tap.d; lbIn.tap = null; return d; }
  if (lbIn.keys.length) return null;
  const P = lbIn.pad; if (P && (P.vx || P.vy)) { const x = P.vx > 0 ? "R" : "L", y = P.vy > 0 ? "D" : "U", both = Math.abs(P.vx) > Math.abs(P.vy) ? [x, Math.abs(P.vy) > .3 && y] : [y, Math.abs(P.vx) > .3 && x]; return both.find(d => d && open.includes(d)) || null; }
  if (!lbIn.ptr) return null;
  // Point somewhere near and they walk there; somewhere further off, they go that way as far as the walls let them.
  const tx = (lbIn.ptr.x - M.ox) / M.C - .5, ty = (lbIn.ptr.y - M.oy) / M.C - .35, a = Math.min(M.cols - 1, Math.max(0, Math.round(tx))), b = Math.min(M.rows - 1, Math.max(0, Math.round(ty)));
  if (a === c && b === r) return null;
  const D = lbSteps(M, a, b), here = D.get(lbKey(c, r)); if (here <= 5) return open.find(d => lbStepsAt(D, c, r, d) < here);
  const far = d => Math.hypot(c + (d ? LB_DIR[d][0] : 0) - a, r + (d ? LB_DIR[d][1] : 0) - b);
  return open.filter(d => far(d) < far() - .01).sort((x, y) => far(x) - far(y))[0] || null;
}
function lbWalk(o, dist, next) {
  if (!o.d) { o.d = next(); o.p = 0; if (!o.d) return; }
  o.p += dist; if (LB_DIR[o.d][0]) o.face = LB_DIR[o.d][0];
  if (o.p < 1) return;
  o.c += LB_DIR[o.d][0]; o.r += LB_DIR[o.d][1]; const over = o.p - 1; o.d = null; o.p = 0;
  const d = next(); if (d) { o.d = d; o.p = Math.min(.9, over); }
}
function lbHomeAgain(o, c, r) { Object.assign(o, { c, r, d: null, p: 0 }); qgReplay(o.el, "lbpoof"); }
function lbStep(dt) {
  const S = lb, M = S.M, h = S.hero; if (!S || S.over) return;
  S.t += dt;
  // The hero can turn straight round between two squares.
  if (h.d) { const back = LB_BACK[h.d], a = h.c + LB_DIR[h.d][0], b = h.r + LB_DIR[h.d][1], P = lbIn.pad; if (lbIn.keys.at(-1) === back || !lbIn.keys.length && P && (P.vx || P.vy) && (Math.abs(P.vx) > Math.abs(P.vy) ? (P.vx > 0 ? "R" : "L") : (P.vy > 0 ? "D" : "U")) === back) { h.c = a; h.r = b; h.d = back; h.p = 1 - h.p; } }
  lbWalk(h, S.speed * dt, () => lbWant(h.c, h.r));
  const [hx, hy] = lbAt(h), near = (c, r, k = .5) => Math.hypot(c - hx, r - hy) < k, [px, py] = lbSpot(M, hx, hy), lit = S.t < S.lit;
  // Things to find, and the Crystal of Light, which frightens the doppelgangers for a while.
  for (const o of S.finds) if (!o.got && near(o.c, o.r)) {
    o.got = true; S.got++; o.el.remove(); tune([[660 + S.got * 70, .6], [880 + S.got * 70, 1]], .08, "triangle", .07);
    if (S.got === S.need) { S.prize.classList.remove("locked"); lbSay(430, 200, "Unlocked! Run to the middle!", "big"); tune([[523, 1], [659, 1], [784, 2]], .1, "triangle", .08); } else lbSay(px, py - M.C, `${S.need - S.got} to go!`);
  }
  if (!S.crystal && S.t > S.nextCrystal) { const free = []; for (let r = 0; r < M.rows; r++) for (let c = 0; c < M.cols; c++) if (Math.abs(c - hx) + Math.abs(r - hy) > 2.5 && lbKey(c, r) !== lbKey(...M.mid) && !S.finds.some(o => !o.got && o.c === c && o.r === r)) free.push([c, r]); const [c, r] = lbAny(free); S.crystal = { c, r, el: lbAddThing("lbcrystal", lbCrystal(), c, r, M) }; }
  if (S.crystal && near(S.crystal.c, S.crystal.r)) { S.crystal.el.remove(); S.crystal = null; S.lit = S.t + 7; S.nextCrystal = S.t + 18; lbSay(430, 200, "Light! Now you chase them!", "big"); tune([[784, 1], [988, 1], [1175, 1], [1568, 2]], .07, "triangle", .07); }
  // The doppelgangers: mostly after the hero, sometimes just wandering. In the light they run away.
  const D = lbSteps(M, h.d && h.p > .5 ? h.c + LB_DIR[h.d][0] : h.c, h.d && h.p > .5 ? h.r + LB_DIR[h.d][1] : h.r);
  for (const o of S.copies) {
    if (S.t < o.wait) continue;
    lbWalk(o, S.speed * (lit ? .4 : .58) * dt, () => { const ways = lbWays(M, o.c, o.r), by = [...ways].sort((a, b) => lbStepsAt(D, o.c, o.r, a) - lbStepsAt(D, o.c, o.r, b)); return lit ? by.at(-1) : Math.random() < o.chase ? by[0] : lbAny(ways); });
    const [cx, cy] = lbAt(o); if (!near(cx, cy, .55)) continue;
    const [x, y] = lbSpot(M, cx, cy);
    if (lit) { lbSay(x, y - M.C * .8, "Eep! Not the light!", "say"); lbHomeAgain(o, ...o.home); o.wait = S.t + 5; tune([[900, .6], [600, .6], [300, 1]], .07, "triangle", .07); }
    else if (S.t > S.safe) {
      S.tags++; lbSay(x, y - M.C * .8, lbAny(["Tag! You're me!", "Got you! I mean, got me!", "Boop!", "Ha! Back to the start, me!"]), "say"); tune([[392, 1], [330, 1], [262, 1.5]], .1, "triangle", .07);
      lbHomeAgain(h, ...S.home); S.safe = S.t + 2.5; lbIn.ptr = null; S.copies.forEach((q, i) => { lbHomeAgain(q, ...q.home); q.wait = S.t + 2 + i * 2; }); lbMoveFinds(); break;
    }
  }
  // The walls move, with a rumble first.
  if (S.t > S.nextShift - 1.3 && !S.rumbled) { S.rumbled = true; $("lbmaze").classList.add("rumble"); lbSay(430, 60, "The walls are moving…", "low"); tune([[70, 2], [62, 2], [74, 2]], .18, "triangle", .12); }
  if (S.t > S.nextShift) {
    const news = lbShift(M, [h, ...S.copies].flatMap(lbCells)), A = lbMazeArt(M, news); $("lbwalls").innerHTML = A.walls; $("lbfaces").innerHTML = A.faces;
    $("lbmaze").classList.remove("rumble"); S.rumbled = false; S.nextShift = S.t + 12;
  }
  // A face in the wall near the hero says something; otherwise a doppelganger does.
  if (S.t > S.nextSay) {
    S.nextSay = S.t + 4.5; const F = LB_FACES[save.maze.faces], by = M.faces.filter(p => Math.hypot(p.x - px, p.y - py) < M.C * 1.9), o = lbAny(S.copies);
    if (by.length && F.says.length && Math.random() < .7) { const p = lbAny(by); lbSay(p.x, p.y - M.C * .35, lbAny(F.says), "say"); } else if (S.t > o.wait && !lit) { const [x, y] = lbSpot(M, ...lbAt(o)); lbSay(x, y - M.C, lbAny(LB_COPY_SAYS), "say copy"); }
  }
  lbDraw();
  if (near(...M.mid)) { if (S.got === S.need) return lbWin(); if (!S.told || S.t > S.told) { S.told = S.t + 4; const n = S.need - S.got; lbSay(px, py - M.C, `Locked! ${n} more to find.`); } }
}
function lbDraw() {
  const S = lb, h = S.hero, M = S.M, at = lbAt(h), lit = S.t < S.lit;
  lbPlace(h.el, M, ...at, h.face); h.el.classList.toggle("walk", !!h.d); h.el.classList.toggle("safe", S.t < S.safe);
  for (const o of S.copies) { lbPlace(o.el, M, ...lbAt(o), o.face); o.el.classList.toggle("walk", !!o.d); o.el.classList.toggle("scared", lit); o.el.classList.toggle("resting", S.t < o.wait); }
  lbLight(M, ...at); $("mazepad").classList.toggle("lit", lit);
  const hud = `<span><i>${lbLook("find").art()}</i>${S.got} of ${S.need}</span><span>⏱️ ${Math.floor(S.t)}</span>${lit ? `<span class="lbglow">✨ ${Math.ceil(S.lit - S.t)}</span>` : ""}`;
  if (hud !== S.hudWas) $("lbhud").innerHTML = S.hudWas = hud;
}
function lbWin() {
  const S = lb, Z = save.maze, secs = Math.max(1, Math.round(S.t)), best = Z.best[Z.size], record = !best || secs < best, first = !Z.found.includes(Z.prize);
  S.over = "win"; S.overAt = performance.now(); S.padLock = true; lbIn.ptr = null;
  if (record) Z.best[Z.size] = secs; if (first) Z.found.push(Z.prize); store();
  tune([[523, 1], [659, 1], [784, 1], [1047, 3]], .14, "triangle", .09); S.prize.classList.add("won"); S.hero.el.classList.add("cheer"); $("lbtop").innerHTML = "";
  $("lbmsg").innerHTML = `<div class="sbcard lbcard"><div class="lbwon">${lbLook("prize").art()}</div><b>${esc(lbLook("prize").name)} is yours!</b><span>Out in ${secs} seconds${S.tags ? `, tagged ${S.tags === 1 ? "once" : S.tags === 2 ? "twice" : S.tags + " times"}` : ", and never tagged"}. ${record ? "⭐ That's your fastest!" : `Your fastest is ${best}.`}</span><div class="qgbtns"><button class="big go" data-lbgo>🕯️ Play again</button><button class="big" data-lbback>🎨 Change the maze</button></div></div>`;
  const B = $("lbmsg").querySelectorAll("button"); B.forEach(b => b.disabled = true); setTimeout(() => B.forEach(b => b.disabled = false), QG_WAIT);
}

// --- The panel -----------------------------------------------------------------------------------------------
const lbGo = () => `<div class="brow"><button class="big go" data-lbgo>🕯️ Into the maze!</button></div>`;
// A little round maze with n rings, for the sizes.
const lbRings = n => `<svg viewBox="-27 -27 54 54" width="50" height="50" fill="none" stroke="#b9a8ff" stroke-width="${n > 2 ? 3 : 4}" stroke-linecap="round">${lbRow(n, i => { const r = 8 + (i + 1) * (n > 2 ? 4.3 : 6); return `<circle r="${r}" pathLength="100" stroke-dasharray="84 16" transform="rotate(${i * 140 + 110})"/>`; })}<circle r="4" fill="#ffd23f" stroke="none"/></svg>`;
const LB_PIC = {
  size: v => lbRings({ small: 1, big: 2, huge: 4 }[v]), copies: v => `<b class="lbsize">${v}</b>`,
  walls: v => { const W = LB_WALLS[v]; return `<svg viewBox="0 0 70 50" width="70" height="50"><rect width="70" height="50" fill="${W.floor[0]}"/><rect x="4" y="18" width="62" height="24" fill="${W.side}" stroke="${W.line}" stroke-width="2"/><g transform="translate(4 18)">${W.on(62, 24)}</g><rect x="4" y="8" width="62" height="11" fill="${W.top}" stroke="${W.line}" stroke-width="2"/></svg>`; },
  faces: v => `<svg viewBox="-26 -20 52 40" width="70" height="50"><rect x="-26" y="-20" width="52" height="40" rx="5" fill="#5f5a80"/>${LB_FACES[v].art(0)}</svg>`,
  tint: v => `<i class="lbdot" style="background:${LB_TINTS[v].c}"></i>`, lamp: v => `<i class="lbdot glow" style="background:${LB_LAMPS[v].c};color:${LB_LAMPS[v].c}"></i>`,
  prize: v => `<span class="lbmini">${LB_PRIZES[v].art()}</span>`, find: v => `<span class="lbmini">${LB_FINDS[v].art()}</span>`,
};
const lbPanel = (rows, tip = "") => lbGo() + (tip ? `<p class="ptip">${tip}</p>` : "") + rows.map(k => `<h3>${LB_ROWS[k][0]}</h3><div class="opts">` + Object.entries(LB_ROWS[k][1]).map(([v, o]) =>
  `<button class="opt crit${save.maze[k] === v ? " on" : ""}" data-lb="${k}:${v}"><span class="athumb lbthumb">${LB_PIC[k]?.(v) ?? `<span class="lbicon">${o.icon}</span>`}</span><span class="scenename">${o.name}${k === "prize" && save.maze.found.includes(v) ? " ✅" : ""}</span></button>`).join("") + `</div>`).join("");
function lbWhoPanel() {
  const part = (title, k) => { const [word, list] = WED_KINDS[k]; return list().length ? `<h3>${title}</h3><div class="gallery">${list().map(s => { const key = `${k}:${s.id}`; return `<button class="card${save.maze.who === key ? " on" : ""}" data-lbwho="${key}">${cardPic(word, s.pick)}<div class="nm">${esc(s.name)}</div></button>`; }).join("")}</div>` : ""; };
  const B = save.maze.best, times = Object.keys(LB_SIZES).filter(k => B[k]).map(k => `${LB_SIZES[k].name}: <b>${B[k]} seconds</b>`);
  return lbGo() + `<p class="ptip">Find everything, then grab the treasure in the middle. Doppelgangers will turn into you and try to tag you. Pick up the ✨ Crystal of Light to chase them instead!</p>` +
    (anyoneMade() ? `<h3>Who's going in?</h3>` + part("People", "pid") + part("Pets", "petid") + part("Trolls", "monid") + part("Aliens", "alienid") + part("Droids", "droidid") + part("Old people", "oldid") : `<div class="empty">Save somebody first and they can go in!</div>`) +
    `<h3>How to play</h3><ul class="sbhow"><li>🖱️ Point the mouse where you want to go.</li><li>👆 On a tablet, hold your finger where you want to go.</li><li>⌨️ Arrow keys, or 🎮 the stick.</li></ul>` + (times.length ? `<p class="ptip">⏱️ Fastest. ${times.join(", ")}.</p>` : "");
}
// A tap on the panel, or on the stage's own buttons.
function labyrinthClick(e) {
  const b = e.target.closest("[data-lb]"), w = e.target.closest("[data-lbwho]");
  if (e.target.closest("[data-lbgo]:not([disabled])")) return lbStart();
  if (e.target.closest("[data-lbback]:not([disabled])")) return render();
  if (b) { const [k, v] = b.dataset.lb.split(":"); save.maze[k] = v; } else if (w) save.maze.who = save.maze.who === w.dataset.lbwho ? null : w.dataset.lbwho; else return;
  store(); render();
}
function labyrinthSurprise() {
  for (const k in LB_ROWS) if (k !== "size" && k !== "copies") save.maze[k] = lbAny(Object.keys(LB_ROWS[k][1]));
  const all = Object.keys(WED_KINDS).flatMap(k => WED_KINDS[k][1]().map(s => `${k}:${s.id}`)); if (all.length) save.maze.who = lbAny(all);
  store(); render();
}

// Mouse, finger and keys.
$("mazepad").addEventListener("pointerdown", e => { if (!lbLive()) return; lbIn.ptr = qgPoint(e); try { $("mazepad").setPointerCapture(e.pointerId); } catch (err) {} e.preventDefault(); });
$("mazepad").addEventListener("pointermove", e => { if (lbLive() && (e.pointerType !== "touch" || lbIn.ptr)) lbIn.ptr = qgPoint(e); });
for (const t of ["pointerup", "pointercancel"]) $("mazepad").addEventListener(t, e => { if (e.pointerType === "touch") lbIn.ptr = null; });
$("mazepad").addEventListener("click", e => { if (!lbLive()) labyrinthClick(e); });
const LB_KEYS = { ArrowUp: "U", w: "U", ArrowDown: "D", s: "D", ArrowLeft: "L", a: "L", ArrowRight: "R", d: "R" };
addEventListener("keydown", e => {
  if (!lbOn() || document.querySelector("dialog[open]") || e.target.closest?.("input, textarea")) return;
  if (lbLive() && e.key === "Escape") return render();
  if (!lbLive()) { if (e.key === "Enter" && !e.target.closest?.("button")) { const b = $("lbmsg")?.querySelector("[data-lbgo]:not([disabled])"); if (b) { e.preventDefault(); lbStart(); } } return; }
  const d = LB_KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (!d) return;
  e.preventDefault(); lbIn.ptr = null; if (!lbIn.keys.includes(d)) { lbIn.keys.push(d); lbIn.tap = { d, till: lb.t + .45 }; }   // a quick tap still counts at the next corner
});
addEventListener("keyup", e => { const d = LB_KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (d) lbIn.keys = lbIn.keys.filter(k => k !== d); });
addEventListener("blur", () => { lbIn.keys = []; });

// On the map: a gateway with a sleepy face, and the maze's walls behind it, in the walls chosen.
MONSTER_BUILDING_ART.maze = () => {
  const W = LB_WALLS[save.maze.walls], o = mwo(6), wall = (x, y, w, h = 46) => `<rect x="${x}" y="${y - h}" width="${w}" height="${h}" fill="${W.side}" ${mwo(4)}/><g transform="translate(${x} ${y - h})">${W.on(w, h)}</g><rect x="${x}" y="${y - h - 16}" width="${w}" height="17" fill="${W.top}" ${mwo(4)}/>`, lane = (x, y, h) => `<rect x="${x}" y="${y - 60}" width="18" height="${h}" fill="${W.top}" ${mwo(4)}/>`;
  return `<ellipse cx="0" cy="10" rx="290" ry="44" fill="#000" opacity=".4"/><path d="M-250,0 L-214,-262 H214 L250,0Z" fill="${W.floor[0]}" ${o}/>
    ${wall(-212, -216, 424, 34)}${wall(-222, -164, 130)}${wall(-40, -164, 150)}${wall(160, -164, 62)}${lane(-92, -180, 60)}${lane(110, -196, 70)}${wall(-160, -112, 176)}${wall(70, -112, 100)}${lane(16, -150, 60)}
    <circle cx="0" cy="-150" r="150" fill="${lbLook("lamp").c}" opacity=".13"/>${wall(-254, 4, 170, 92)}${wall(84, 4, 170, 92)}
    ${[-1, 1].map(s => `<rect x="${s * 104 - 27}" y="-170" width="54" height="176" fill="${W.side}" ${o}/><g transform="translate(${s * 104 - 27} -170)">${W.on(54, 60)}</g><path d="M${s * 104 - 36},-170 L${s * 104},-222 L${s * 104 + 36},-170Z" fill="${W.top}" ${o}/><circle cx="${s * 104}" cy="-80" r="30" fill="${lbLook("lamp").c}" opacity=".35"/><path d="M${s * 104 - 11},-66 q-4,-22 11,-34 q15,12 11,34Z" fill="${lbLook("lamp").c}" ${mwo(4)}/>`).join("")}
    <path d="M-78,6 V-120 Q-74,-196 0,-200 Q74,-196 78,-120 V6Z" fill="${W.top}" ${o}/><path d="M-46,6 V-52 Q-44,-92 0,-94 Q44,-92 46,-52 V6Z" fill="#0c0814"/><path d="M-34,-84 l8,15 l9,-19 M17,-88 l9,19 l8,-15" fill="#efe6cc"/>
    <g class="mwdoze"><path d="M-50,-134 Q-34,-118 -16,-134 M16,-134 Q34,-118 50,-134" stroke="#0c0814" stroke-width="8" fill="none" stroke-linecap="round"/></g><path d="M-12,-112 Q0,-100 12,-112" stroke="#0c0814" stroke-width="6" fill="none" stroke-linecap="round"/><text class="mwfloat" x="74" y="-214" font-size="40" font-weight="900" fill="#cfe6ff">z z</text>
    <g transform="translate(0 44)"><path d="M-168,-32 L162,-38 L176,10 L-162,16Z" fill="#5e4430" ${mwo()}/><text x="3" y="1" text-anchor="middle" font-size="27" font-weight="900" fill="#c79bff">SHADOW LABYRINTH</text></g>`;
};
