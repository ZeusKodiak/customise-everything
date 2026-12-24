// The Library (tabs Bookshelf → books, Adventure book → lbadv (adventure.js), Make a comic → cmmake (comic.js), Decorate → lbdeco): the shelves on the stage
// and the Bookshelf tab open a book in the reader, a big open page over the game (#bookbox). Two kinds of book: the
// King of the Mythical Creature Kingdom series in books.js (BOOKS, by number, made by make-books.js), on a side shelf,
// and the choose-your-own-adventure book (adventure.js, key "adv"). libBook(b) gives either.
// save.library: at {book: the chapter you were on}, done {book: 1 when you've reached the end}, size (of the words),
// book (the last one, on the stand), look (how the room is decorated: LIB_LOOK), adv (adventure.js).
save.library = { at: {}, done: {}, size: 22, book: 0, ...save.library };
// Decorating: each row's choices, as [name, icon, colours…].
const LIB_LOOK = {
  wall: ["The walls", { cosy: ["Cosy brown", "🟫", "#4a2e1c", "#33203a"], night: ["Midnight blue", "🌌", "#1c2a4a", "#141c36"], forest: ["Forest green", "🌲", "#1f3a2a", "#16281e"], wizard: ["Wizard purple", "🔮", "#3a2050", "#26143a"], sunny: ["Sunny yellow", "🌻", "#c89a3a", "#8a5a2a"], stone: ["Castle stone", "🏰", "#5a5a66", "#3a3a46"] }],
  wood: ["The shelves", { oak: ["Dark oak", "🪵", "#8a5a34", "#2a180f"], pine: ["Honey pine", "🍯", "#d09a52", "#5a3a1a"], white: ["Painted white", "🤍", "#e8e4dc", "#3a3440"], gold: ["Gold", "✨", "#e0b030", "#4a3208"], black: ["Black", "🖤", "#2e2a30", "#0e0c10"] }],
  rug: ["The rug", { red: ["Red and gold", "🟥", "#7a2f3a", "#f2c230"], blue: ["Blue and silver", "🟦", "#2a4a8a", "#cfd8e8"], green: ["Green and gold", "🟩", "#2f6a3a", "#f2c230"], rainbow: ["Rainbow", "🌈", "rainbow", "#fff"], none: ["Bare floor", "🚫", "", ""] }],
  light: ["The lights", { candles: ["Candles", "🕯️"], lamps: ["Reading lamps", "💡"], fairy: ["Fairy lights", "✨"], orbs: ["Floating orbs", "🔮"], fireflies: ["Fireflies", "🪲"] }],
  thing: ["Something special", { none: ["Nothing", "🚫"], globe: ["A globe", "🌍"], cat: ["A sleeping cat", "🐈"], fish: ["A fish tank", "🐠"], beanbag: ["A beanbag", "🛋️"], armour: ["A suit of armour", "🛡️"], clock: ["A grandfather clock", "🕰️"] }],
};
save.library.look = { wall: "cosy", wood: "oak", rug: "red", light: "candles", thing: "none", ...save.library.look };
for (const k in LIB_LOOK) if (!LIB_LOOK[k][1][save.library.look[k]]) save.library.look[k] = Object.keys(LIB_LOOK[k][1])[0];
const libLook = k => LIB_LOOK[k][1][save.library.look[k]];
// A book by its key: a number for the series, "o" + id for one of the player's own.
const libBook = b => b === "adv" ? ADV_BOOK : typeof b === "string" ? (cmOf(b) ? cmBook(cmOf(b)) : undefined) : BOOKS[b];   // "c" + id: a comic (comic.js)
const libOwn = b => b === "adv";   // the adventure book, not one of the series
const libAny = L => { const k = Object.keys(L); return k[Math.random() * k.length | 0]; };
const BOOK_SIZES = [17, 19, 22, 26, 30];
let reading = null;   // {b: which book, c: which chapter}
const bookOf = () => libBook(save.library.book) ? save.library.book : 0;
// Each cover's picture, on a 200 x 280 board.
const COVER_ART = [
  h => `<path d="M42,212 Q34,104 100,96 Q166,104 158,212Z" fill="#0f2a1f"/><path d="M58,124 L36,70 L80,102Z M142,124 L164,70 L120,102Z" fill="#0f2a1f"/><path d="M62,98 L58,58 L80,78 L100,48 L120,78 L142,58 L138,98Z" fill="#f2c230" stroke="#7a5608" stroke-width="3"/><ellipse cx="78" cy="142" rx="15" ry="9" fill="#fff"/><ellipse cx="122" cy="142" rx="15" ry="9" fill="#fff"/><path d="M60,172 Q100,196 140,172 l-8,14 l-10,-5 l-9,13 l-10,-8 l-9,9 l-10,-11 l-9,6Z" fill="#fff"/><path d="M50,210 Q80,184 104,206 T160,204" stroke="${h}" stroke-width="9" fill="none" opacity=".7" stroke-linecap="round"/>`,
  h => `<circle cx="100" cy="104" r="52" fill="${h}"/><circle cx="88" cy="94" r="9" fill="#000" opacity=".18"/><circle cx="122" cy="118" r="13" fill="#000" opacity=".18"/><path d="M22,212 Q34,150 72,156 L62,122 L92,148 H108 L138,122 L128,156 Q166,150 178,212Z" fill="#170a12"/><path d="M76,172 l20,8 l-20,8Z M124,172 l-20,8 l20,8Z" fill="#ffd23f"/><path d="M70,200 l8,-10 l8,10 l8,-10 l8,10 l8,-10 l8,10 l8,-10 l6,10" stroke="#fff" stroke-width="4" fill="none"/>`,
  () => [["#3fa0ff", 52, 0], ["#ff6a3c", 148, 0], ["#8a6ad6", 100, -34]].map(([c, x, y]) => `<g transform="translate(${x} ${140 + y})"><path d="M-34,50 Q-40,-6 -10,-20 L-26,-50 L2,-28 L22,-52 L20,-18 Q42,0 34,50Z" fill="${c}" stroke="#0d0a1c" stroke-width="4"/><path d="M-14,2 l14,5 l-12,6Z M18,2 l-12,5 l10,6Z" fill="#fff"/><path d="M-10,28 h20" stroke="#0d0a1c" stroke-width="4"/></g>`).join(""),
  h => `<circle cx="100" cy="126" r="60" fill="${h}" opacity=".25"/>${Array.from({ length: 12 }, (_, i) => `<path d="M94,74 L100,40 L106,74Z" fill="${h}" transform="rotate(${i * 30} 100 126)"/>`).join("")}<circle cx="100" cy="126" r="46" fill="#05030c" stroke="${h}" stroke-width="5"/><path d="M76,126 Q100,104 124,126 Q100,148 76,126Z" fill="#e0301a"/><ellipse cx="100" cy="126" rx="5" ry="15" fill="#05030c"/><path d="M20,212 L58,170 L84,200 L120,160 L180,212Z" fill="#1a1230"/>`,
  h => `<path d="M46,190 L38,92 L72,124 L100,74 L128,124 L162,92 L154,190Z" fill="#f2c230" stroke="#7a5608" stroke-width="5" stroke-linejoin="round"/><path d="M64,158 Q100,124 136,158 Q100,192 64,158Z" fill="#fff" stroke="#3a1a08" stroke-width="4"/><circle cx="100" cy="158" r="14" fill="${h}"/><ellipse cx="100" cy="158" rx="4" ry="13" fill="#1a0a04"/>${[[38, 88], [100, 70], [162, 88]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8" fill="#e04848" stroke="#7a5608" stroke-width="3"/>`).join("")}`,
  h => `<path d="M100,52 L138,108 L118,206 H82 L62,108Z" fill="${h}" stroke="#1a1030" stroke-width="5" stroke-linejoin="round"/><path d="M62,108 H138 M100,52 L88,108 L100,206 L112,108Z" stroke="#1a1030" stroke-width="3" fill="#fff" fill-opacity=".35"/><path d="M104,96 l-10,26 l14,12 l-12,28 l10,20" stroke="#1a1030" stroke-width="5" fill="none"/>${[[40, 84], [160, 96], [44, 166], [158, 172]].map(([x, y]) => star(x, y, 9, "#fff")).join("")}`,
  h => `<path d="M92,212 Q96,170 78,140 L88,134 L98,156 L100,120 H108 L108,154 L124,130 L132,138 Q108,168 112,212Z" fill="#7a4d2a" stroke="#2a180a" stroke-width="3"/>${[[100, 84, 36], [64, 112, 28], [138, 110, 28], [80, 72, 24], [124, 70, 24]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#f2c230"/>`).join("")}${[[92, 78], [116, 92], [68, 108], [138, 108], [104, 60]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#fff6c8"/>`).join("")}<path d="M30,206 Q60,176 74,196 Q86,214 120,198 Q150,184 170,206" stroke="${h}" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M170,206 l-4,-20 l18,10Z" fill="${h}"/>`,
];
// A title broken into short lines for the cover.
const titleLines = (t, most) => t.split(" ").reduce((L, w) => { const l = L.at(-1); if (l && (l + " " + w).length <= most) L[L.length - 1] = l + " " + w; else L.push(w); return L; }, []);
function coverArt(i) {
  if (libOwn(i)) return advCover();
  if (cmOf(i)) return cmCover(cmOf(i));
  const B = BOOKS[i], h = B.hue, T = titleLines(B.title, 16), fs = 17;
  return `<svg viewBox="0 0 200 280" width="100%" height="100%"><rect x="2" y="2" width="196" height="276" rx="9" fill="${shade(h, .3)}" stroke="${shade(h, .18)}" stroke-width="4"/><rect x="4" y="4" width="15" height="272" rx="5" fill="#000" opacity=".3"/><rect x="27" y="11" width="162" height="258" rx="5" fill="none" stroke="${h}" stroke-width="2.5" opacity=".8"/>
    <g transform="translate(8 -12)">${COVER_ART[i] ? COVER_ART[i](h) : ""}</g><text y="220" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="${fs}" fill="#fff">${T.map((l, n) => `<tspan x="108" dy="${n ? fs + 1 : 0}">${esc(l)}</tspan>`).join("")}</text><text x="108" y="30" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="14" fill="${h}">Book ${i + 1}</text></svg>`;
}
// The stage: shelves full of books in the chosen colours; on the lower one the King series on the left and the
// player's own stories on the right; the chosen book on a stand; the lights and something special.
const LIB_LIGHT = {
  candles: () => [44, 522].map(x => `<circle cx="${x}" cy="348" r="62" fill="#ffd97a" opacity=".16"/><path d="M${x - 5},366 h10 v84 h-10Z" fill="#a87a12"/><path d="M${x - 24},450 h48 v9 h-48Z" fill="#a87a12"/><rect x="${x - 8}" y="344" width="16" height="24" fill="#f4f2ea"/><path d="M${x - 8},342 q-3,-20 8,-30 q12,10 8,30Z" fill="#ffb24a" class="tflame"/>`).join(""),
  lamps: () => [44, 522].map(x => `<circle cx="${x}" cy="350" r="70" fill="#fff2b0" opacity=".18"/><path d="M${x - 3},360 v92" stroke="#2a2a2a" stroke-width="6"/><ellipse cx="${x}" cy="456" rx="22" ry="6" fill="#2a2a2a"/><path d="M${x - 30},360 L${x - 18},320 H${x + 18} L${x + 30},360Z" fill="#2f7a4a" stroke="#123a20" stroke-width="3"/><ellipse cx="${x}" cy="362" rx="26" ry="5" fill="#fff6c8"/>`).join(""),
  fairy: () => [138, 276].map(y => `<path d="M0,${y + 6} ${Array.from({ length: 15 }, (_, i) => `Q${i * 40 + 20},${y + 24} ${i * 40 + 40},${y + 6}`).join(" ")}" fill="none" stroke="#1a3a1a" stroke-width="2"/>${Array.from({ length: 28 }, (_, i) => `<circle cx="${i * 20 + 10}" cy="${y + 6 + (i % 2 ? 12 : 9)}" r="4.5" fill="${["#ffd54a", "#ff6b8a", "#5ad0ff", "#8dff7a"][i % 4]}" class="xlit" style="animation-delay:${(i % 3) * .4}s"/>`).join("")}`).join(""),
  orbs: () => [[70, 330, "#9a7aff"], [516, 330, "#5ad0ff"], [140, 200, "#ff9ad0"], [430, 190, "#8dffb0"]].map(([x, y, c], i) => `<g class="lborb" style="animation-delay:${i * .7}s"><circle cx="${x}" cy="${y}" r="34" fill="${c}" opacity=".22"/><circle cx="${x}" cy="${y}" r="13" fill="${c}"/><circle cx="${x - 4}" cy="${y - 4}" r="4" fill="#fff" opacity=".8"/></g>`).join(""),
  fireflies: () => Array.from({ length: 26 }, (_, i) => `<circle cx="${(20 + srnd(i + 300) * 520).toFixed(0)}" cy="${(150 + srnd(i + 340) * 300).toFixed(0)}" r="3.5" fill="#efff8a" class="lbfly" style="animation-delay:${(srnd(i + 380) * 3).toFixed(1)}s"/>`).join(""),
};
// Something special stands on the floorboards to the right of the rug, its foot at (0, 0). Sizes go together:
// the clock is the tallest (about 190), then the armour, the globe, the fish tank, the beanbag and the cat.
// Anything that moves turns on its own box (transform-box: fill-box in style.css).
const LIB_THING_SIZE = { armour: .85, clock: .9 };   // so the tall ones stay under the shelf
const LIB_THING = {
  none: () => "",
  globe: () => `<defs><clipPath id="lbglobe"><circle cx="0" cy="-80" r="32"/></clipPath><radialGradient id="lbshine" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></radialGradient></defs>
    <ellipse cx="0" cy="-4" rx="26" ry="6" fill="#6a3a1c" stroke="#2a180f" stroke-width="3"/><path d="M-6,-8 q-8,-12 -2,-20 q-6,-8 0,-16 h16 q6,8 0,16 q6,8 -2,20Z" fill="#8a5a34" stroke="#2a180f" stroke-width="3"/><path d="M-16,-44 h32" stroke="#a87a12" stroke-width="5" stroke-linecap="round"/>
    <circle cx="0" cy="-80" r="32" fill="#3f7be0"/><g clip-path="url(#lbglobe)"><g class="lbspin">${[-64, 0, 64].map(x => `<path d="M${x - 26},-96 q10,-10 22,-4 q6,10 -4,16 q-12,2 -18,-12Z M${x + 2},-84 q14,-8 22,2 q2,14 -8,22 q-12,4 -14,-10Z M${x - 22},-70 q8,2 8,10 q-6,6 -12,0Z" fill="#4fae5a"/>`).join("")}</g></g><circle cx="0" cy="-80" r="32" fill="url(#lbshine)" stroke="#1a2a5a" stroke-width="3"/>
    <path d="M-20,-118 A40,40 0 1,0 20,-42" stroke="#a87a12" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="-20" cy="-118" r="3.5" fill="#e0b030"/>`,
  cat: () => `<ellipse cx="0" cy="-9" rx="42" ry="11" fill="#b03a4a" stroke="#5a1a24" stroke-width="3"/><path d="M-40,-6 l-8,6 M40,-6 l8,6" stroke="#f2c230" stroke-width="4" stroke-linecap="round"/>
    <g class="lbbreathe"><ellipse cx="-4" cy="-30" rx="32" ry="18" fill="#e8963a" stroke="#5a3010" stroke-width="3"/><path d="M-22,-44 q4,8 0,16 M-10,-47 q4,9 0,18 M2,-47 q4,9 0,18" stroke="#b8661a" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M-34,-22 q-4,16 22,16 q24,0 34,-6" stroke="#5a3010" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M-34,-22 q-4,16 22,16 q24,0 34,-6" stroke="#e8963a" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M14,-38 l2,-16 l9,9 l8,-9 l3,16" fill="#e8963a" stroke="#5a3010" stroke-width="3" stroke-linejoin="round"/><ellipse cx="24" cy="-28" rx="15" ry="13" fill="#e8963a" stroke="#5a3010" stroke-width="3"/>
    <path d="M15,-29 q4,3 8,0 M26,-29 q4,3 8,0" stroke="#5a3010" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M23,-23 l2,2 l2,-2" stroke="#5a3010" stroke-width="2" fill="#e88a8a"/></g>
    <text x="30" y="-58" font-size="16" font-weight="800" fill="#cfe6ff" class="lbzz">z z Z</text>`,
  fish: () => `<rect x="-38" y="-44" width="76" height="44" rx="3" fill="#8a5a34" stroke="#2a180f" stroke-width="3"/><path d="M0,-40 v36" stroke="#2a180f" stroke-width="2.5"/><circle cx="-6" cy="-22" r="2.5" fill="#e0b030"/><circle cx="6" cy="-22" r="2.5" fill="#e0b030"/>
    <rect x="-36" y="-106" width="72" height="62" rx="4" fill="#5ab0e0" fill-opacity=".5"/><path d="M-33,-50 q10,-8 18,0 q10,-8 18,0 q10,-8 18,0 q8,-6 12,0 V-46 H-33Z" fill="#d8c08a"/><path d="M-22,-50 q-6,-18 2,-34 M-16,-50 q4,-14 -2,-26 M24,-50 q6,-16 -2,-30" stroke="#3faa5a" stroke-width="4.5" fill="none" stroke-linecap="round"/>
    <g class="lbfish"><path d="M-8,-78 q8,-9 18,0 q-10,9 -18,0Z M10,-78 l8,-6 v12Z" fill="#ff8a2a" stroke="#a84a10" stroke-width="1.5"/><circle cx="-3" cy="-79" r="1.8" fill="#1b1848"/></g>
    <g class="lbfish" style="animation-delay:-2.5s;animation-duration:7s"><path d="M-6,-62 q6,-6 12,0 q-6,6 -12,0Z M6,-62 l6,-4 v8Z" fill="#ffd54a" stroke="#a87a12" stroke-width="1.5"/></g>
    ${[0, 1, 2].map(i => `<circle cx="${18 + i * 3}" cy="-54" r="${2 + i * .5}" fill="#fff" opacity=".7" class="lbbub" style="animation-delay:${i * .8}s"/>`).join("")}
    <rect x="-36" y="-106" width="72" height="62" rx="4" fill="none" stroke="#cfe6ff" stroke-width="4"/><rect x="-40" y="-112" width="80" height="8" rx="3" fill="#4a4a5a" stroke="#1c1220" stroke-width="2"/>`,
  beanbag: () => `<path d="M-42,0 C-52,-28 -38,-60 -8,-62 C14,-64 22,-50 26,-42 C42,-44 50,-20 44,0Z" fill="#c84a4a" stroke="#6a1a1a" stroke-width="3"/><path d="M-26,-36 q22,14 50,-2" stroke="#6a1a1a" stroke-width="2.5" fill="none" opacity=".55"/><path d="M-30,-52 q8,-6 18,-6" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".35"/><path d="M-24,-34 q20,10 44,-4 q-2,10 -20,14 q-16,0 -24,-10Z" fill="#000" opacity=".15"/>`,
  armour: () => `<rect x="-30" y="-10" width="60" height="10" rx="2" fill="#4a4a56" stroke="#1c1c24" stroke-width="2"/>
    <path d="M42,-2 V-188" stroke="#6a3a1c" stroke-width="5" stroke-linecap="round"/><path d="M42,-188 l-5,-12 l5,-8 l5,8Z M42,-174 q20,4 18,24 q-12,-8 -18,-6Z" fill="#cfd3dc" stroke="#3a3a46" stroke-width="2.5"/>
    <path d="M-18,-10 l-6,0 q0,-8 8,-10 h8 v10Z M18,-10 l6,0 q0,-8 -8,-10 h-8 v10Z" fill="#9aa0ad" stroke="#3a3a46" stroke-width="2.5"/><path d="M-16,-20 v-48 h12 v48Z M4,-20 v-48 h12 v48Z" fill="#b4b9c4" stroke="#3a3a46" stroke-width="2.5"/><circle cx="-10" cy="-50" r="6" fill="#cfd3dc" stroke="#3a3a46" stroke-width="2.5"/><circle cx="10" cy="-50" r="6" fill="#cfd3dc" stroke="#3a3a46" stroke-width="2.5"/>
    <path d="M-22,-66 h44 l-4,-20 h-36Z" fill="#9aa0ad" stroke="#3a3a46" stroke-width="2.5"/><path d="M-20,-86 Q-28,-116 -24,-138 H24 Q28,-116 20,-86Z" fill="#cfd3dc" stroke="#3a3a46" stroke-width="2.5"/><path d="M0,-136 v48" stroke="#9aa0ad" stroke-width="2"/>
    <path d="M-30,-128 v34 M30,-128 v34" stroke="#3a3a46" stroke-width="13" stroke-linecap="round"/><path d="M-30,-128 v34 M30,-128 v34" stroke="#b4b9c4" stroke-width="8" stroke-linecap="round"/><circle cx="-30" cy="-90" r="6" fill="#9aa0ad" stroke="#3a3a46" stroke-width="2.5"/><circle cx="30" cy="-90" r="6" fill="#9aa0ad" stroke="#3a3a46" stroke-width="2.5"/>
    <ellipse cx="-27" cy="-134" rx="13" ry="9" fill="#cfd3dc" stroke="#3a3a46" stroke-width="2.5"/><ellipse cx="27" cy="-134" rx="13" ry="9" fill="#cfd3dc" stroke="#3a3a46" stroke-width="2.5"/><path d="M36,-96 h12" stroke="#3a3a46" stroke-width="7" stroke-linecap="round"/>
    <path d="M-10,-138 h20 v-6 h-20Z" fill="#9aa0ad" stroke="#3a3a46" stroke-width="2.5"/><path d="M-15,-144 V-164 Q-15,-180 0,-180 Q15,-180 15,-164 V-144Z" fill="#cfd3dc" stroke="#3a3a46" stroke-width="2.5"/><path d="M-12,-162 h24" stroke="#1a1a22" stroke-width="4"/><path d="M-6,-152 h2 M2,-152 h2 M-6,-148 h2 M2,-148 h2" stroke="#3a3a46" stroke-width="2"/>
    <path d="M0,-180 q-6,-14 -22,-10 q-4,10 8,14" fill="#c03a3a" stroke="#6a1a1a" stroke-width="2"/>`,
  clock: () => `<rect x="-30" y="-14" width="60" height="14" rx="2" fill="#4a2410" stroke="#2a180f" stroke-width="3"/><rect x="-24" y="-120" width="48" height="106" fill="#6a3a1c" stroke="#2a180f" stroke-width="3"/>
    <path d="M-14,-30 V-98 a14,14 0 0,1 28,0 V-30Z" fill="#1c0f08" stroke="#a87a12" stroke-width="2"/>
    <g class="lbpend"><path d="M0,-108 V-50" stroke="#e0b030" stroke-width="2.5"/><circle cx="0" cy="-46" r="8" fill="#e0b030" stroke="#8a5a10" stroke-width="2"/></g>
    <path d="M-14,-96 a14,14 0 0,1 10,-12" stroke="#fff" stroke-width="2" fill="none" opacity=".3"/>
    <rect x="-30" y="-178" width="60" height="58" rx="4" fill="#7a4424" stroke="#2a180f" stroke-width="3"/><path d="M-34,-178 Q0,-200 34,-178Z" fill="#6a3a1c" stroke="#2a180f" stroke-width="3"/><circle cx="0" cy="-196" r="4" fill="#e0b030"/>
    <circle cx="0" cy="-149" r="22" fill="#f4ecd8" stroke="#a87a12" stroke-width="3"/>${Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6, r1 = i % 3 ? 17 : 15; return `<path d="M${(Math.sin(a) * r1).toFixed(1)},${(-149 - Math.cos(a) * r1).toFixed(1)} L${(Math.sin(a) * 19.5).toFixed(1)},${(-149 - Math.cos(a) * 19.5).toFixed(1)}" stroke="#1b1848" stroke-width="${i % 3 ? 1.5 : 2.5}"/>`; }).join("")}
    <g class="lbhand lbhour"><circle cx="0" cy="-149" r="22" fill="none"/><path d="M0,-149 L-7,-158" stroke="#1b1848" stroke-width="3" stroke-linecap="round"/></g><g class="lbhand"><circle cx="0" cy="-149" r="22" fill="none"/><path d="M0,-149 V-165" stroke="#1b1848" stroke-width="2" stroke-linecap="round"/></g><circle cx="0" cy="-149" r="2.5" fill="#a87a12"/>`,
};
function drawLibrary() {
  if (tab === "Make a comic") return drawComicDesk();   // comic.js
  const at = bookOf(), L = save.library, W = libLook("wall"), Wd = libLook("wood"), R = libLook("rug"), B = libBook(at);
  const spines = (y, h, seed, x0, x1) => { let x = x0, s = ""; for (let i = 0; x < x1; i++) { const w = 13 + srnd(i + seed) * 15, t = h * (.68 + srnd(i + seed + 40) * .3);
    s += `<rect x="${x.toFixed(1)}" y="${(y - t).toFixed(1)}" width="${w.toFixed(1)}" height="${t.toFixed(1)}" rx="2" fill="${["#7a2f3a", "#2f5a7a", "#3a6a46", "#8a6a2f", "#5a3f7a", "#4a4a5a"][Math.floor(srnd(i + seed + 80) * 6)]}" stroke="#1c1220" stroke-width="2"/><path d="M${x.toFixed(1)},${(y - t + 11).toFixed(1)} h${w.toFixed(1)}" stroke="#f2c230" stroke-width="2" opacity=".6"/>`; x += w + 1.5; } return s; };
  const rug = !R[2] ? "" : `${R[2] === "rainbow" ? `<defs><linearGradient id="lbrug"><stop offset="0" stop-color="#e04848"/><stop offset=".25" stop-color="#ffd54a"/><stop offset=".5" stop-color="#3fae5a"/><stop offset=".75" stop-color="#3f7be0"/><stop offset="1" stop-color="#8a4fd6"/></linearGradient></defs>` : ""}<ellipse cx="280" cy="460" rx="172" ry="34" fill="${R[2] === "rainbow" ? "url(#lbrug)" : R[2]}" stroke="#1c1220" stroke-width="2"/><ellipse cx="280" cy="460" rx="150" ry="26" fill="none" stroke="${R[3]}" stroke-width="4"/>`;
  const floor = `<rect y="404" width="560" height="76" fill="#4e3220"/>${[420, 440, 462].map(y => `<path d="M0,${y} H560" stroke="#36220f" stroke-width="2"/>`).join("")}${[[90, 404, 420], [310, 404, 420], [200, 420, 440], [470, 420, 440], [60, 440, 462], [380, 440, 462], [240, 462, 480], [520, 462, 480]].map(([x, a, b]) => `<path d="M${x},${a} V${b}" stroke="#36220f" stroke-width="2"/>`).join("")}<rect y="396" width="560" height="10" fill="${Wd[2]}" stroke="${Wd[3]}" stroke-width="2"/>`;
    $("stage").style.background = W[2];
  $("nametag").textContent = B.adv ? `🕯️ ${B.title}` : B.comic ? `💥 ${B.title}` : `📚 Book ${at + 1}: ${B.title}`;
  $("librarypad").innerHTML = `<svg viewBox="0 0 560 480" width="560" height="480"><rect width="560" height="480" fill="${W[2]}"/>${[132, 268].map((y, i) => `<rect x="6" y="${y - 104}" width="548" height="104" fill="${Wd[3]}"/>${i ? spines(y, 52, 61, 270, 292) : spines(y, 84, 11, 14, 528)}<rect x="0" y="${y}" width="560" height="15" fill="${Wd[2]}" stroke="${Wd[3]}" stroke-width="3"/>`).join("")}
    <path d="M268,164 v104 M292,164 v104" stroke="${Wd[2]}" stroke-width="6"/>
    <rect y="283" width="560" height="197" fill="${W[3]}"/>${[[120, "Mythical Creature Kingdom"], [440, "Adventures and comics"]].map(([x, t]) => `<rect x="${x - 96}" y="286" width="192" height="16" rx="3" fill="#a87a12" stroke="#4a3208" stroke-width="1.5"/><text x="${x}" y="298" text-anchor="middle" font-family="Georgia, serif" font-size="10.5" font-weight="700" fill="#2a1a04">${t}</text>`).join("")}
    ${floor}${rug}<path d="M196,440 L180,480 H380 L364,440Z" fill="${Wd[2]}" stroke="${Wd[3]}" stroke-width="4"/><path d="M190,432 H370 V448 H190Z" fill="${shade(Wd[2], 1.15)}" stroke="${Wd[3]}" stroke-width="4"/>
    <g transform="translate(456 468) scale(${LIB_THING_SIZE[L.look.thing] || 1})">${LIB_THING[L.look.thing]()}</g>${LIB_LIGHT[L.look.light]()}</svg>
    <div class="shelf kotm">${BOOKS.map((Bk, i) => `<button class="spine${i === at ? " on" : ""}" data-book="${i}" style="--h:${Bk.hue}" title="${esc(Bk.title)}"><b>${i + 1}</b><span>${L.done[i] ? "⭐" : "👑"}</span></button>`).join("")}</div>
    <div class="shelf mine"><button class="spine adv${at === "adv" ? " on" : ""}" data-book="adv" title="${esc(ADV_TITLE)}"><span>🕯️</span><i>${esc(ADV_TITLE)}</i></button><span class="advshelf">🏁 ${advFound()} of ${ADV_ENDS.length}<br>endings found</span>${save.comics.slice(-2).map(C => `<button class="spine cm${at === "c" + C.id ? " on" : ""}" data-book="c${C.id}" style="--h:${C.hue}" title="${esc(C.name)}"><i>${esc(C.name)}</i></button>`).join("")}</div>
    <button class="onstand" data-read="${at}" title="Read it">${coverArt(at)}</button>`;
}
const chapterNo = (b, c) => { if (libOwn(b)) return c + 1; const C = BOOKS[b].chapters; return C[c].next || C[c].name === "Long ago…" ? 0 : c + (C[0].name === "Long ago…" ? 0 : 1); };
const libCard = (b, B, on, extra = "") => { const L = save.library, at = L.at[b] || 0;
  return `<div class="bkmine"><button class="bookcard${on ? " on" : ""}" data-read="${b}" style="--h:${B.hue}"><span class="bcover">${coverArt(b)}</span><span class="bname">${esc(B.tag)}</span><span class="bat">${B.adv ? (L.adv.path.length > 1 ? `🔖 Carry on from page ${ADV[L.adv.at].n}` : "Start reading") : L.done[b] ? "⭐ Finished" : at ? `🔖 Part ${at + 1} of ${B.chapters.length}` : "Start reading"}</span></button>${extra}</div>`; };
function booksPanel() {
  const at = bookOf();
  return `<h3>My comics</h3>${save.comics.length ? `<div class="books">${[...save.comics].reverse().map(C => cmCard(C, at === "c" + C.id) + "</div>").join("")}</div>` : `<p class="ptip">The ones you make on the Make a comic tab go here.</p>`}<h3>Choose your own adventure</h3><p class="ptip">You decide what happens! ${advFound()} of ${ADV_ENDS.length} endings found.</p><div class="books">${libCard("adv", ADV_BOOK, at === "adv")}</div>` +
    `<h3>The King of the Mythical Creature Kingdom</h3><p class="ptip">Seven books of monsters, dragons and one very brave girl called Lily.</p><div class="books">${BOOKS.map((B, i) => libCard(i, B, i === at)).join("")}</div>`;
}
const libDecoPanel = () => `<p class="ptip">Make the Library your own.</p>` + Object.entries(LIB_LOOK).map(([k, [title, list]]) => `<h3>${title}</h3><div class="strow">` +
  Object.entries(list).map(([v, o]) => `<button class="tbtn tbig${save.library.look[k] === v ? " on" : ""}" data-lbl="${k}:${v}"><span class="tpic"${o[2] && o[2] !== "rainbow" ? ` style="background:${o[2]}"` : ""}>${o[1]}</span>${o[0]}</button>`).join("") + `</div>`).join("");
function libraryClick(e) {
  if (comicClick(e)) return;
  const r = e.target.closest("[data-read]"), b = e.target.closest("[data-book]"), t = e.target.closest("button"), d = t?.dataset || {}, key = v => /^\d+$/.test(v) ? +v : v;
  if (r) openBook(key(r.dataset.read));
  else if (b) { save.library.book = key(b.dataset.book); store(); render(); }
  else if (!t) return;
  else if ("advnew" in d) { save.library.adv.path = ["start"]; save.library.adv.at = "start"; store(); openBook("adv"); }
  else if (d.lbl) { const [k, v] = d.lbl.split(":"); save.library.look[k] = v; store(); render(); }
}
$("librarypad").addEventListener("click", libraryClick);
// The dice: a new look on Decorate, otherwise another book on the stand.
function librarySurprise() {
  if (tab === "Make a comic") return cmSurprise();
  const L = save.library;
  if (tab === "Decorate") { for (const k in LIB_LOOK) L.look[k] = libAny(LIB_LOOK[k][1]); store(); return render(); }
  const all = [...BOOKS.keys(), "adv", ...save.comics.map(C => "c" + C.id)]; let i; do i = all[Math.random() * all.length | 0]; while (i === bookOf() && all.length > 1); L.book = i; store(); render();
}

// --- The reader -----------------------------------------------------------------------------------------------------
// Capitals are how the story shouts: a line all in capitals is drawn big, and names in capitals are bold.
const isShout = s => { const l = s.replace(/[^A-Za-z]/g, ""); return l.length >= 5 && l === l.toUpperCase(); };
const bookLine = s => isShout(s) ? `<p class="shout">${esc(s)}</p>` : /^\d+\.\s+[A-Z]/.test(s) || s.length < 40 && /:$/.test(s) ? `<p class="blead">${esc(s.replace(/^\d+\.\s+/, ""))}</p>`
  : `<p>${esc(s).replace(/\b[A-Z][A-Z']+(?:\s+[A-Z][A-Z']*)*\b/g, w => w.length > 2 ? `<b>${w}</b>` : w)}</p>`;
function bookDialog() {
  let d = $("bookbox");
  if (!d) {
    d = document.createElement("dialog"); d.id = "bookbox"; document.body.append(d);
    d.addEventListener("click", e => {
      const t = e.target.closest("button"); if (!t) return;
      if (t.dataset.turn) turnPage(+t.dataset.turn);
      else if (t.dataset.chap) showPage(+t.dataset.chap);
      else if (t.dataset.size) bookSize(+t.dataset.size);
      else if ("list" in t.dataset) d.classList.toggle("contents");
      else if (t.dataset.nextbook) openBook(+t.dataset.nextbook, 0);
      else if ("padclose" in t.dataset) d.close();
      else if (t.dataset.adv) advGo(t.dataset.adv);
      else if ("advback" in t.dataset) advBack();
      else if ("advagain" in t.dataset) advAgain();
    });
    d.addEventListener("close", () => { reading = null; if (area === "Library") render(); });
    d.addEventListener("keydown", e => { if (e.key === "ArrowRight") turnPage(1); else if (e.key === "ArrowLeft") turnPage(-1); else return; e.preventDefault(); });
  }
  return d;
}
function openBook(b, c = save.library.done[b] ? 0 : save.library.at[b] || 0) {
  if (b === "adv") return advOpen();
  if (cmOf(b)) return comicOpen(b);
  save.library.book = b; reading = { b, c: Math.min(c, libBook(b).chapters.length - 1) };
  const d = bookDialog();
  const B = libBook(b); d.style.setProperty("--h", B.hue); d.classList.remove("contents");
  d.innerHTML = `<div class="bktop"><b>${libOwn(b) ? "" : `Book ${b + 1}: `}${esc(B.title)}</b><span><button class="big" data-list>📑 Chapters</button><button class="big" data-size="-1" title="Smaller words">A−</button><button class="big" data-size="1" title="Bigger words">A+</button><button class="big" data-padclose title="Close the book">✕</button></span></div>
    <div class="bkpage"><div class="bktext" id="bktext" tabindex="-1"></div><div class="bklist">${B.chapters.map((ch, i) => `<button class="big" data-chap="${i}">${chapterNo(b, i) ? chapterNo(b, i) + ". " : ""}${esc(ch.name)}</button>`).join("")}</div></div>
    <div class="bkfoot"><button class="big" data-turn="-1">◀ Back</button><span id="bkat"></span><button class="big go" data-turn="1">Next ▶</button></div>`;
  if (!d.open) d.showModal();
  showPage(reading.c);
}
function showPage(c) {
  const { b } = reading, B = libBook(b), C = B.chapters[c], n = chapterNo(b, c), last = c === B.chapters.length - 1;
  reading.c = c; save.library.at[b] = c; if (last) save.library.done[b] = 1; store();
  $("bookbox").classList.remove("contents");
  $("bktext").style.fontSize = save.library.size + "px";
  $("bktext").innerHTML = `${n ? `<p class="bkn">Chapter ${n}</p>` : ""}<h2>${esc(C.name)}</h2>${C.text.map(bookLine).join("")}${last && !libOwn(b) && BOOKS[b + 1] ? `<p class="bknext"><button class="big go" data-nextbook="${b + 1}">📖 Read Book ${b + 2}: ${esc(BOOKS[b + 1].title)}</button></p>` : ""}`;
  $("bktext").scrollTop = 0; $("bktext").focus({ preventScroll: true });
  $("bkat").textContent = `${c + 1} of ${B.chapters.length}`;
  const [prev, next] = $("bookbox").querySelectorAll(".bkfoot button"); prev.disabled = !c; next.textContent = last ? "✔ The end" : "Next ▶";
  $("bookbox").querySelectorAll("[data-chap]").forEach((el, i) => el.classList.toggle("on", i === c));
}
function turnPage(step) {   // in the adventure book, back is Back and on goes on only where there's one way to go
  if (!reading) return;
  if (cmOf(reading.b)) return comicTurn(step);
  if (reading.b === "adv") { const P = ADV[save.library.adv.at]; if (step < 0) advBack(); else if (P.go?.length === 1) advGo(P.go[0][1]); return; }
  const c = reading.c + step;
  if (c >= libBook(reading.b).chapters.length) return $("bookbox").close();
  if (c >= 0) showPage(c);
}
function bookSize(step) {
  const i = BOOK_SIZES.indexOf(save.library.size), v = BOOK_SIZES[Math.max(0, Math.min(BOOK_SIZES.length - 1, (i < 0 ? 2 : i) + step))];
  save.library.size = v; store(); $("bktext").style.fontSize = v + "px";
}

// The Library on the map, with its front door at (0, 0).
BUILDING_ART.library = () => `<rect x="-130" y="-230" width="260" height="230" fill="${bc("library", "wall", "#b85a46")}" ${ol()}/>
    ${Array.from({ length: 9 }, (_, i) => `<path d="M-130,${-24 * i - 24} h260" stroke="${shade(bc("library", "wall", "#b85a46"), .82)}" stroke-width="2"/>`).join("")}
    <path d="M-145,-230 L0,-292 L145,-230Z" fill="${bc("library", "roof", "#6b3f2a")}" ${ol()}/>${signBoard(-224, 180, "LIBRARY", "#fff4e0", "#6b3f2a", 20)}
    ${[-88, 88].map(x => `<path d="M${x - 26},-60 v-70 a26,26 0 0,1 52,0 v70Z" fill="#9fd8f0" ${ol(undefined, 3)}/><path d="M${x - 20},-70 h40 M${x - 20},-100 h40" stroke="#8a5a36" stroke-width="5"/>${[0, 1, 2, 3].map(i => `<rect x="${x - 18 + i * 9}" y="-92" width="7" height="20" fill="${["#e04848", "#3f7be0", "#ffd54a", "#3fae5a"][i]}"/>`).join("")}`).join("")}
    <path d="M-34,0 v-90 a34,30 0 0,1 68,0 v90Z" fill="#3a3f8f" ${ol()}/><path d="M0,-120 V0" stroke="#2a2550" stroke-width="3"/>`;
