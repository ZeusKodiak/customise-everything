// The Bakery: put ingredients in the bowl and bake them. The recipes, the five places the ingredients come from and the
// Spitooty are from the Bakery Takery board game (projects/bakery-takery, version 1.1). The Spitooty is the main event:
// it needs Waffles and a Strawberry Milkshake baked first, then six more ingredients, a lot of stirring and a big reveal.
// save.bakery: n {a recipe's number in BAKES: how many times it's been baked}, r (the recipe chosen, or -1 to mix anything),
// own (the player's own recipes: their ids are used in n and r like a number in BAKES), wall and roof (what's in the frame and
// on top of the building: a recipe, "" for the usual, or "cupcake").
save.bakery = { n: {}, r: -1, own: [], wall: "", roof: "", ...save.bakery };
const BAKE_ZONES = [["#4f9fe8", ["milk", "butter", "strawberries", "cream"]], ["#e02f4c", ["eggs", "apples", "lemons", "blueberries"]],
  ["#f0c81e", ["flour", "oats", "carrots", "honey"]], ["#9b74ec", ["chocolate", "sprinkles", "icing", "gummies"]],
  ["#ff8f1f", ["sugar", "cinnamon", "vanilla", "ginger"]]];
const ingColour = k => BAKE_ZONES.find(z => z[1].includes(k))[0];   // an ingredient's group, the same on a recipe as in the pantry
const ING_NAME = { gummies: "Gummy bears" }, ingName = k => ING_NAME[k] || k[0].toUpperCase() + k.slice(1);
const BAKE_LEVELS = { easy: ["Easy", 2, "#3fa34d"], medium: ["Medium", 3, "#ef8a17"], hard: ["Hard", 5, "#e0443a"], epic: ["Epic", 8, "#a35ce0"], spit: ["The ultimate Epic", 20, "#ff5d9e"], own: ["My recipe", 0, "#2ee6c5"] };
// [level, name, picture, ingredients, recipes that must be baked first]. Saves hold a recipe's place in this list, so only ever add to the end.
const BAKES = [
  ["easy", "Blueberry Pancakes", "🥞", "flour milk eggs blueberries"], ["easy", "Strawberry Milkshake", "🥤", "milk strawberries cream vanilla"],
  ["easy", "Vanilla Shortbread", "🍪", "flour butter sugar vanilla"], ["easy", "Flapjacks", "🍪", "oats butter honey sugar"],
  ["easy", "Blueberry Muffins", "🧁", "blueberries flour eggs sugar"], ["easy", "Jam Tarts", "🥧", "strawberries flour eggs sugar"],
  ["easy", "Iced Gems", "🍪", "flour icing sprinkles eggs"], ["easy", "Baked Apples", "🍎", "apples oats cinnamon honey"],
  ["easy", "Chocolate Crispy Cakes", "🍫", "chocolate oats honey sprinkles"], ["easy", "Lemon Ginger Biscuits", "🍪", "lemons flour ginger icing"],
  ["medium", "Waffles", "🧇", "flour milk eggs butter vanilla"], ["medium", "Chocolate Cupcakes", "🧁", "chocolate flour eggs sprinkles icing"],
  ["medium", "Carrot Cake", "🍰", "carrots flour eggs cinnamon icing"], ["medium", "Lemon Drizzle Cake", "🍰", "lemons flour eggs sugar icing"],
  ["medium", "Fairy Cakes", "🧁", "flour eggs butter sprinkles icing"], ["medium", "Strawberry Scones", "🍞", "strawberries cream flour butter milk"],
  ["medium", "Gingerbread Men", "🍪", "ginger flour honey icing gummies"], ["medium", "Apple Crumble", "🥧", "apples oats butter blueberries cinnamon"],
  ["medium", "Carrot Ginger Cookies", "🍪", "carrots ginger oats butter honey"], ["medium", "Chocolate Brownies", "🍫", "chocolate eggs sugar butter vanilla"],
  ["hard", "Birthday Cake", "🎂", "flour eggs strawberries sugar icing sprinkles"], ["hard", "Apple Pie", "🥧", "apples cinnamon flour butter ginger cream"],
  ["hard", "Chocolate Fudge Cake", "🍰", "chocolate milk sugar eggs vanilla cream"], ["hard", "Victoria Sponge", "🍰", "strawberries cream flour eggs butter sugar"],
  ["hard", "Spiced Honey Cake", "🍯", "honey cinnamon ginger carrots eggs apples"], ["hard", "Strawberry Pavlova", "🍨", "strawberries lemons sugar eggs cream vanilla"],
  ["hard", "Blueberry Cheesecake", "🍰", "blueberries cream sugar butter oats lemons"], ["hard", "Rainbow Gummy Cake", "🎂", "gummies sprinkles icing flour eggs sugar"],
  ["epic", "Breakfast Feast", "🍽️", "blueberries cream honey", ["Blueberry Pancakes", "Waffles"]], ["epic", "Teddy Bear Picnic", "🧸", "gummies lemons cream", ["Jam Tarts", "Fairy Cakes"]],
  ["epic", "Gingerbread House", "🏠", "icing gummies sprinkles", ["Gingerbread Men", "Vanilla Shortbread"]], ["epic", "Triple Chocolate Tower", "🍫", "chocolate cream sprinkles", ["Chocolate Brownies", "Chocolate Cupcakes"]],
  ["epic", "Harvest Festival", "🧺", "carrots apples honey", ["Apple Crumble", "Carrot Cake"]],
  ["spit", "Spitooty", "🍨", "sugar flour strawberries sprinkles icing gummies", ["Waffles", "Strawberry Milkshake"]],
].map(([level, name, icon, need, first = []]) => ({ level, name, icon, need: need.split(" "), first }));
const bakeNo = name => BAKES.findIndex(b => b.name === name), SPIT = bakeNo("Spitooty");
// Any recipe, by its number in BAKES or its id in save.bakery.own.
const bakeOf = i => typeof i === "string" ? save.bakery.own.filter(o => o.id === i).map(o => ({ ...o, level: "own", icon: "📝", first: [] }))[0] : BAKES[i];
const baked = i => save.bakery.n[i] || 0, bakeReady = i => bakeOf(i).first.every(f => baked(bakeNo(f)));
const bakeStars = () => BAKES.reduce((a, b, i) => a + (baked(i) ? BAKE_LEVELS[b.level][1] : 0), 0);
const sameMix = (a, b) => a.length === b.length && a.every(k => b.includes(k));
const BOWL_MOST = 8, STIRS = 16;
// What's going on: bowl (the ingredients in it), busy (what's happening: mix, oven, stir, boom), done (the recipe just baked,
// or "mush"), first (it's the first time), bites (taken out of it), say (the baker's speech bubble).
let bk = { bowl: [], busy: "", done: null, first: false, bites: 0, say: "", timers: [], own: null, mush: [] };

// --- Pictures -------------------------------------------------------------------------------------------------------
const gummyArt = (x, y, c, k = 1) => { const e = shade(c, .6); return `<g transform="translate(${x} ${y}) scale(${k})" fill="${c}" stroke="${e}" stroke-width="3"><circle cx="-9" cy="-27" r="6"/><circle cx="9" cy="-27" r="6"/><ellipse cx="-15" cy="2" rx="6" ry="9"/><ellipse cx="15" cy="2" rx="6" ry="9"/><ellipse cx="-10" cy="22" rx="8" ry="7"/><ellipse cx="10" cy="22" rx="8" ry="7"/><ellipse cx="0" cy="8" rx="15" ry="17"/><circle cx="0" cy="-17" r="12"/><circle cx="-4" cy="-19" r="2" fill="${e}" stroke="none"/><circle cx="4" cy="-19" r="2" fill="${e}" stroke="none"/><ellipse cx="-5" cy="2" rx="4" ry="7" fill="#fff" opacity=".4" stroke="none"/></g>`; };
const ING_EMOJI = { milk: "🥛", butter: "🧈", strawberries: "🍓", eggs: "🥚", apples: "🍎", lemons: "🍋", blueberries: "🫐", oats: "🌾", carrots: "🥕", honey: "🍯", chocolate: "🍫", ginger: "🫚" };
// The ones with no emoji of their own, on a 100 x 100 board.
const ING_ART = {
  cream: () => `<path d="M30 26 L70 26 L75 86 Q50 95 25 86Z M30 26 L22 16 L48 20" fill="#fff" stroke="#8aa0b8" stroke-width="4" stroke-linejoin="round"/><path d="M71 38 Q92 42 88 60 Q85 72 73 70" fill="none" stroke="#8aa0b8" stroke-width="6" stroke-linecap="round"/><path d="M28 52 H72 L74 70 H26Z" fill="#cfe6fb"/>`,
  flour: () => `<path d="M24 34 Q18 88 30 90 H70 Q82 88 76 34Z M24 34 L30 14 L40 26 L50 12 L60 26 L70 14 L76 34Z" fill="#f6eedc" stroke="#9c8565" stroke-width="4" stroke-linejoin="round"/><path d="M27 34 Q50 42 73 34" fill="none" stroke="#c0503f" stroke-width="5" stroke-linecap="round"/><path d="M50 82 V52 M50 62 q-10,-2 -12,-12 M50 62 q10,-2 12,-12 M50 74 q-10,-2 -12,-12 M50 74 q10,-2 12,-12" stroke="#c99a3c" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  icing: () => `<path d="M12 46 Q50 98 88 46Z" fill="#7fc8f8" stroke="#3f8fc4" stroke-width="4" stroke-linejoin="round"/><path d="M14 46 Q22 28 32 38 Q42 20 52 36 Q62 22 72 38 Q82 28 86 46 Q76 56 68 50 L66 62 Q62 68 58 62 L58 52 Q40 58 14 46Z" fill="#ff9ec7" stroke="#e0679c" stroke-width="3" stroke-linejoin="round"/>`,
  gummies: () => gummyArt(66, 48, "#5cc96b") + gummyArt(36, 58, "#ff5d6c"),
  sugar: () => [[12, 50], [52, 50], [32, 14]].map(([x, y]) => `<rect x="${x}" y="${y}" width="36" height="36" rx="6" fill="#fff" stroke="#8aa0b8" stroke-width="4"/><circle cx="${x + 10}" cy="${y + 10}" r="3" fill="#cfdbe8"/>`).join(""),
  sprinkles: () => `<g stroke-width="10" stroke-linecap="round">${[[16, 30, 34, 20, "#ff5d8f"], [52, 18, 68, 30, "#33b5e5"], [78, 20, 88, 38, "#ffc400"], [24, 56, 42, 62, "#ffc400"], [58, 50, 76, 44, "#5cc96b"], [18, 84, 30, 70, "#a678ff"], [46, 82, 64, 88, "#ff8c1a"], [76, 66, 88, 82, "#ff5d8f"]].map(([a, b, c, d, f]) => `<path d="M${a},${b} L${c},${d}" stroke="${f}"/>`).join("")}</g>`,
  cinnamon: () => `<g transform="rotate(-28 50 50)" stroke="#6e3a12">${[30, 54].map(y => `<rect x="10" y="${y}" width="80" height="18" rx="9" fill="#c47738" stroke-width="4"/><circle cx="19" cy="${y + 9}" r="7" fill="#e3a46b" stroke-width="3"/>`).join("")}</g>`,
  vanilla: () => `<path d="M26,90 Q44,54 86,26 M42,94 Q60,64 92,46" stroke="#4a2c17" stroke-width="9" fill="none" stroke-linecap="round"/><g transform="translate(32 32)">${[0, 72, 144, 216, 288].map(a => `<ellipse cy="-14" rx="9" ry="14" fill="#fff6c2" stroke="#d9b84a" stroke-width="2" transform="rotate(${a})"/>`).join("")}<circle r="7" fill="#f2c230"/></g>`,
  ginger: () => `<path d="M14,62 Q10,44 30,44 Q30,20 46,26 Q58,32 52,46 Q72,36 84,48 Q94,64 76,70 Q74,88 58,82 Q48,78 50,70 Q24,80 14,62Z" fill="#d9a866" stroke="#8a5f2a" stroke-width="4" stroke-linejoin="round"/><path d="M28,50 q8,4 6,14 M60,50 q8,6 4,14" stroke="#8a5f2a" stroke-width="3" fill="none"/>`,
};
const ingArt = k => ING_ART[k] ? `<svg viewBox="0 0 100 100" class="ingpic">${ING_ART[k]()}</svg>` : `<span class="ingpic">${ING_EMOJI[k]}</span>`;
// The Spitooty, on a 300 x 380 board: pink milkshake in a huge glass, waffles, cream, sprinkles, icing and gummy bears.
// `bites` are eaten away from the top. `dark` is only its shape, for before you've ever baked it.
const SPIT_BITES = 6;
let spitId = 0;
function spitootyArt(bites = 0, dark = false) {
  const id = "spit" + ++spitId, o = (c = "#5a2a3a", w = 4) => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round"`, C = ["#ff5d8f", "#33b5e5", "#ffc400", "#5cc96b", "#a678ff", "#ff8c1a"];
  const waffle = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-38" y="-56" width="76" height="112" rx="10" fill="#e9b25a" ${o("#8a5a1c")}/>${[-19, 0, 19].map(i => `<path d="M${i},-52 V52" stroke="#b87a2a" stroke-width="5"/>`).join("")}${[-34, -11, 11, 34].map(i => `<path d="M-34,${i} H34" stroke="#b87a2a" stroke-width="5"/>`).join("")}<path d="M-30,-48 H6" stroke="#ffe0a0" stroke-width="4" stroke-linecap="round"/></g>`;
  const scoop = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${o()}/><path d="M${x - r * .62},${y - r * .3} Q${x - r * .4},${y - r * .75} ${x},${y - r * .78}" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity=".85"/>` +
    Array.from({ length: 9 }, (_, i) => { const a = i * 2.4 + x, d = r * (.25 + srnd(i + x) * .5), X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d * .8; return `<path d="M${X.toFixed(1)},${Y.toFixed(1)} l${(Math.cos(i * 2) * 9).toFixed(1)},${(Math.sin(i * 2) * 9).toFixed(1)}" stroke="${C[i % 6]}" stroke-width="5.5" stroke-linecap="round"/>`; }).join("");
  const berry = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-22,-12 Q0,-28 22,-12 Q24,14 0,30 Q-24,14 -22,-12Z" fill="#ef3340" ${o("#8e1524")}/><path d="M-18,-14 L-8,-10 L0,-20 L8,-10 L18,-14 L8,-26 H-8Z" fill="#4fae4a" ${o("#2a6a2a", 3)}/>${[[-9, 2], [6, -1], [0, 13], [12, 8]].map(([a, b]) => `<ellipse cx="${a}" cy="${b}" rx="2" ry="3" fill="#ffe08a"/>`).join("")}</g>`;
  const all = `<path d="M110,150 H190 V214 H110Z" fill="#fff0e0"/>${waffle(84, 128, -24)}${waffle(222, 134, 22)}<path d="M240,30 L206,176" stroke="#fff" stroke-width="13" stroke-linecap="round"/><path d="M240,30 L206,176" stroke="#ff5d8f" stroke-width="13" stroke-dasharray="11 11"/>
    ${scoop(108, 172, 42, "#fff6e6")}${scoop(192, 174, 42, "#ffd0e2")}${scoop(150, 118, 48, "#fffdf6")}
    <path d="M106,104 Q112,62 150,64 Q190,62 194,106 Q188,124 180,108 Q172,98 166,116 Q160,136 152,116 Q144,100 136,112 Q126,128 120,110 Q112,118 106,104Z" fill="#ff8fbe" ${o("#b84478")}/>
    ${berry(62, 208, .9)}${berry(236, 208, .9)}${gummyArt(150, 46, "#ff5d6c", 1.1)}${gummyArt(104, 78, "#5cc96b", .62)}${gummyArt(196, 80, "#ffc400", .62)}`;
  const glass = `<path d="M44,206 H256 L222,312 Q150,334 78,312Z" fill="#ff9ec7"/><path d="M58,236 Q96,222 150,238 T244,232 L240,256 Q196,246 150,260 T66,258Z" fill="#ffc4dc"/><path d="M36,196 H264 L228,314 Q150,340 72,314Z" fill="#e8f4ff" fill-opacity=".28" ${o("#8aa0b8", 5)}/><path d="M60,214 L86,300" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".8"/>
    <path d="M138,326 H162 V354 H138Z" fill="#dcebfa" ${o("#8aa0b8")}/><ellipse cx="150" cy="360" rx="62" ry="12" fill="#dcebfa" ${o("#8aa0b8")}/>`;
  const eaten = Math.min(bites, SPIT_BITES);
  return `<svg viewBox="0 0 300 380" width="100%" height="100%" overflow="visible"${dark ? ' style="filter:brightness(0);opacity:.75"' : ""}>${eaten ? `<clipPath id="${id}"><polygon points="${eaten === SPIT_BITES ? "-60,240 360,240 360,500 -60,500" : biteShape(eaten, SPIT_BITES, -40, 340, 14, 214).map(p => p.map(v => v.toFixed(1)).join()).join(" ")}"/></clipPath>` : ""}
    <g${eaten ? ` clip-path="url(#${id})"` : ""}>${all}</g>${eaten === SPIT_BITES ? glass.replace(/<path d="M44,206[^>]*>|<path d="M58,236[^>]*>/g, "") : glass}</svg>`;
}
// What tells two bakes with the same picture apart: the ingredients worth showing off.
const PLAIN_ING = ["flour", "eggs", "sugar", "butter", "milk"];
function dishArt(i) {
  const b = bakeOf(i); if (b.level === "own") return `<span class="dishpic own">${ownArt(b)}</span>`;
  if (b.level === "spit") return `<span class="dishpic spit">${spitootyArt()}</span>`;
  const tops = b.level === "epic" ? b.first.map(f => `<i>${BAKES[bakeNo(f)].icon}</i>`) : b.need.filter(k => !PLAIN_ING.includes(k)).slice(0, 2).map(k => `<i>${ingArt(k)}</i>`);
  return `<span class="dishpic"><b>${b.icon}</b><span class="tops">${tops.join("")}</span></span>`;
}

// The same as one drawing, for the frame on the wall and the Bakery's roof.
const ingSvg = (k, x, y, s) => ING_ART[k] ? `<svg x="${x}" y="${y}" width="${s}" height="${s}" viewBox="0 0 100 100" overflow="visible">${ING_ART[k]()}</svg>` : `<text x="${x + s / 2}" y="${y + s * .86}" font-size="${s * .9}" text-anchor="middle">${ING_EMOJI[k]}</text>`;
function dishSvg(i) {
  const b = bakeOf(i); if (b.level === "spit") return spitootyArt(); if (b.level === "own") return ownArt(b);
  const tops = b.level === "epic" ? b.first.map((f, n) => `<text x="${128 + n * 46}" y="126" font-size="48" text-anchor="middle">${BAKES[bakeNo(f)].icon}</text>`) : b.need.filter(k => !PLAIN_ING.includes(k)).slice(0, 2).map((k, n) => ingSvg(k, 104 + n * 44, 78, 54));
  return `<svg viewBox="0 -50 200 190" style="overflow:visible"><text x="96" y="104" font-size="140" text-anchor="middle">${b.icon}</text>${tops.join("")}</svg>`;
}

// --- Your own recipes -----------------------------------------------------------------------------------------------
// save.bakery.own: {id: "o…", name, need: [ingredients], shape, col, ice, top}. They bake like any other, but earn no stars
// and don't count towards the recipes to find. bk.own is the one being made on the Create a recipe tab. They're drawn on a
// 200 x 150 board, standing on y = 132.
const OWN_START = { name: "", need: [], shape: "cake", col: "sponge", ice: "berry", top: "cherry" }, OWN_MOST = 30;
const OWN_COL = { sponge: ["#f0c070", "Golden"], choc: ["#7a4526", "Chocolate"], berry: ["#e2405c", "Strawberry"], orange: ["#ff9230", "Orange"], lemon: ["#ffe04a", "Lemon"], green: ["#6fb83a", "Slimy green"], mint: ["#8ee0c0", "Mint"], blue: ["#4f8fe0", "Blueberry"], purple: ["#9b5ce0", "Purple"], white: ["#fff8ee", "Vanilla"], black: ["#3a3346", "Midnight"] };
const oo = (c, w = 4) => `stroke="${shade(c, .5)}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const ownDrip = (x1, x2, y, c, n = 5) => { const w = (x2 - x1) / n, r = (w / 2).toFixed(1); return `<path d="M${x1},${y} H${x2} V${y + 10} ${Array.from({ length: n }, (_, i) => { const x = x2 - i * w, d = y + 10 + [10, 20, 12, 22, 14][i % 5]; return `V${d} A${r},${r} 0 0 1 ${(x - w).toFixed(1)},${d} V${y + 12}`; }).join(" ")}Z" fill="${c}" ${oo(c)}/>`; };
// Each kind of bake: its name, the word the dice uses, where the topping stands, and its drawing from the bake's colour and its icing's.
// (old: no longer offered, as ice creams are made at the parlour now, but one already saved still looks right.)
const OWN_SHAPE = {
  cake: { name: "Cake", top: [100, 44], art: (c, k) => `<rect x="46" y="48" width="108" height="84" rx="10" fill="${c}" ${oo(c)}/><path d="M47,96 H153" stroke="${k}" stroke-width="10"/>${ownDrip(42, 158, 44, k)}` },
  tower: { name: "Tower cake", word: "Tower", top: [100, 8], art: (c, k) => `<rect x="30" y="92" width="140" height="40" rx="8" fill="${c}" ${oo(c)}/>${ownDrip(27, 173, 90, k, 7)}<rect x="52" y="50" width="96" height="38" rx="8" fill="${c}" ${oo(c)}/>${ownDrip(49, 151, 48, k)}<rect x="72" y="12" width="56" height="34" rx="8" fill="${c}" ${oo(c)}/>${ownDrip(69, 131, 8, k, 3)}` },
  cupcake: { name: "Cupcake", top: [100, 24], art: (c, k) => `<path d="M54,82 H146 L134,132 H66Z" fill="${c}" ${oo(c)}/><path d="M72,86 l6,42 M90,86 l3,42 M110,86 l-3,42 M128,86 l-6,42" stroke="${shade(c, .7)}" stroke-width="5"/><path d="M48,84 Q36,62 62,56 Q60,34 84,36 Q88,18 100,18 Q112,18 116,36 Q140,34 138,56 Q164,62 152,84Z" fill="${k}" ${oo(k)}/><path d="M62,58 Q100,76 138,58 M82,38 Q100,50 118,38" stroke="${shade(k, .78)}" stroke-width="4" fill="none"/>` },
  pie: { name: "Pie", top: [100, 62], art: (c, k) => `<path d="M26,92 Q100,24 174,92Z" fill="${k}" ${oo(k)}/><path d="M50,88 L84,58 M82,90 L122,58 M118,90 L148,70 M58,74 L88,92 M86,60 L128,92 M118,58 L158,88" stroke="${shade(c, 1.08)}" stroke-width="9" stroke-linecap="round"/><path d="M18,90 H182 L162,132 H38Z" fill="${c}" ${oo(c)}/><path d="M16,92 ${Array.from({ length: 8 }, () => "q10.5,14 21,0").join(" ")}" stroke="${shade(c, .5)}" stroke-width="12" fill="none"/><path d="M16,92 ${Array.from({ length: 8 }, () => "q10.5,14 21,0").join(" ")}" stroke="${shade(c, 1.12)}" stroke-width="6" fill="none"/>` },
  cookie: { name: "Cookie", top: [100, 52], art: (c, k) => `<ellipse cx="100" cy="118" rx="72" ry="16" fill="${shade(c, .8)}" ${oo(c)}/><circle cx="100" cy="76" r="56" fill="${c}" ${oo(c)}/><path d="M58,72 Q56,40 82,42 Q100,28 118,42 Q146,42 142,72 Q146,100 120,106 Q100,120 82,106 Q54,102 58,72Z" fill="${k}" ${oo(k)}/>${[[76, 64], [122, 60], [112, 92], [84, 94]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="${shade(c, .55)}"/>`).join("")}` },
  donut: { name: "Doughnut", top: [100, 36], art: (c, k) => `<ellipse cx="100" cy="88" rx="78" ry="46" fill="${c}" ${oo(c)}/><path d="M26,80 Q30,38 100,38 Q170,38 174,80 Q168,98 154,88 Q142,104 126,94 Q110,110 94,96 Q78,108 64,92 Q48,102 40,88 Q28,94 26,80Z" fill="${k}" ${oo(k)}/><ellipse cx="100" cy="70" rx="23" ry="10" fill="#ffe9cf" ${oo(c)}/>` },
  pancakes: { name: "Pancakes", top: [100, 52], art: (c, k) => `${[118, 100, 82, 64].map((y, i) => `<ellipse cx="${100 + (i % 2 ? 4 : -4)}" cy="${y}" rx="68" ry="15" fill="${i % 2 ? shade(c, .92) : c}" ${oo(c)}/>`).join("")}<path d="M56,60 Q100,42 144,60 Q150,76 140,78 Q134,104 126,82 Q110,72 102,84 Q94,112 86,82 Q66,74 62,90 Q52,94 56,60Z" fill="${k}" ${oo(k)}/>` },
  sundae: { old: 1, name: "Ice cream", word: "Sundae", top: [100, 12], art: (c, k) => `<circle cx="70" cy="62" r="29" fill="${c}" ${oo(c)}/><circle cx="130" cy="62" r="29" fill="${k}" ${oo(k)}/><circle cx="100" cy="38" r="29" fill="${shade(c, 1.15)}" ${oo(c)}/><path d="M36,72 H164 L118,114 V124 H138 V132 H62 V124 H82 V114Z" fill="#dff0fb" fill-opacity=".9" stroke="#7f9ab2" stroke-width="4" stroke-linejoin="round"/><path d="M54,80 L90,110" stroke="#fff" stroke-width="7" stroke-linecap="round"/>` },
  shake: { name: "Milkshake", top: [92, 24], art: (c, k) => `<path d="M128,2 L110,60" stroke="${shade(c, .6)}" stroke-width="10" stroke-linecap="round"/><path d="M56,46 H144 L130,132 H70Z" fill="${c}" ${oo(c)}/><path d="M66,62 L76,122" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".6"/><path d="M48,50 Q44,32 66,32 Q72,14 94,20 Q116,12 122,32 Q156,30 152,50 Q100,64 48,50Z" fill="${k}" ${oo(k)}/>` },
  jelly: { name: "Jelly", top: [100, 34], art: (c, k) => `<path d="M34,132 Q40,108 48,96 Q46,78 60,70 Q60,40 78,36 Q100,24 122,36 Q140,40 140,70 Q154,78 152,96 Q160,108 166,132Z" fill="${c}" fill-opacity=".88" ${oo(c)}/><path d="M60,70 Q100,86 140,70 M48,96 Q100,116 152,96" stroke="${k}" stroke-width="7" fill="none"/><path d="M72,48 Q68,58 70,66" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".75"/>` },
  volcano: { name: "Volcano", top: [100, 40], art: (c, k) => `<path d="M20,132 L72,46 H128 L180,132Z" fill="${c}" ${oo(c)}/><path d="M70,46 Q100,62 130,46 L146,74 Q148,96 138,94 Q130,92 130,76 Q122,72 120,86 Q120,122 108,118 Q98,114 100,86 Q92,74 86,84 Q80,104 70,100 Q58,92 62,62Z" fill="${k}" ${oo(k)}/><path d="M46,112 l10,-8 M150,118 l-10,-8" stroke="${shade(c, .6)}" stroke-width="5" stroke-linecap="round"/>` },
  pizza: { name: "Pizza", top: [100, 60], art: (c, k) => `<ellipse cx="100" cy="98" rx="90" ry="36" fill="${shade(c, .75)}" ${oo(c)}/><ellipse cx="100" cy="90" rx="90" ry="36" fill="${c}" ${oo(c)}/><ellipse cx="100" cy="88" rx="74" ry="27" fill="${k}" ${oo(k, 3)}/>${[[62, 84], [96, 74], [134, 82], [84, 102], [122, 104]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="12" ry="7" fill="${shade(c, 1.15)}" ${oo(c, 2.5)}/>`).join("")}` },
};
// What stands on top, with its foot at (0, 0).
const OWN_TOP = {
  none: ["Nothing", () => ""],
  cherry: ["Cherry", () => `<path d="M0,-22 Q4,-42 20,-46" stroke="#4a7a2a" stroke-width="4" fill="none" stroke-linecap="round"/><circle cy="-13" r="14" fill="#e0243c" ${oo("#e0243c")}/><circle cx="-5" cy="-18" r="4" fill="#fff" opacity=".8"/>`],
  candles: ["Candles", () => [-30, 0, 30].map((x, i) => `<rect x="${x - 4}" y="-28" width="8" height="30" rx="2" fill="${["#4fb8e8", "#ffd54a", "#5cc96b"][i]}" ${oo("#4a4a6a", 2.5)}/><path d="M${x},-48 q9,12 0,18 q-9,-6 0,-18Z" fill="#ffb02e" ${oo("#e0641a", 2)}/>`).join("")],
  sprinkles: ["Sprinkles", () => [[-34, 4, 30], [-22, -6, 80], [-10, 3, 10], [2, -6, 120], [14, 4, 50], [26, -5, 160], [36, 5, 90], [-4, 14, 70], [20, 15, 20], [-24, 15, 140]].map(([x, y, a], i) => `<path d="M-6,0 H6" transform="translate(${x} ${y}) rotate(${a})" stroke="${["#ff5d8f", "#33b5e5", "#ffc400", "#5cc96b", "#a678ff", "#fff"][i % 6]}" stroke-width="5.5" stroke-linecap="round"/>`).join("")],
  berries: ["Berries", () => [[-24, -8, "#e0243c"], [24, -8, "#e0243c"], [0, -12, "#4a5fd0"], [-12, 4, "#4a5fd0"], [13, 4, "#e0243c"]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="11" fill="${c}" ${oo(c, 3)}/><circle cx="${x - 3}" cy="${y - 4}" r="3" fill="#fff" opacity=".7"/>`).join("")],
  gummies: ["Gummy bears", () => gummyArt(-24, -14, "#ff5d6c", .7) + gummyArt(24, -14, "#5cc96b", .7) + gummyArt(0, -20, "#ffc400", .85)],
  eyes: ["Eyeballs", () => [[-22, -12, 15], [20, -10, 13], [0, -24, 17]].map(([x, y, r], i) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" ${oo("#8a8fa8", 3)}/><circle cx="${x + 2}" cy="${y + 1}" r="${r * .52}" fill="${["#5cc96b", "#4fb8e8", "#ff8a1a"][i]}"/><circle cx="${x + 2}" cy="${y + 1}" r="${r * .25}" fill="#14121c"/>`).join("")],
  horn: ["Unicorn horn", () => `<path d="M-15,4 L0,-62 L15,4Z" fill="#ffe9a8" ${oo("#e8b931")}/><path d="M-11,-10 L11,-18 M-8,-26 L7,-34 M-5,-42 L4,-48" stroke="#e8b931" stroke-width="4" stroke-linecap="round"/>`],
  fire: ["Flames", () => `<path d="M-32,4 Q-44,-24 -24,-40 Q-22,-24 -12,-24 Q-18,-52 4,-70 Q2,-46 16,-36 Q20,-48 28,-50 Q44,-22 30,4Z" fill="#ff7a1a" ${oo("#e0431a")}/><path d="M-16,4 Q-22,-14 -6,-28 Q0,-44 6,-28 Q22,-14 14,4Z" fill="#ffd54a"/>`],
  flag: ["Pirate flag", () => `<path d="M-14,4 V-60" stroke="#5a3a20" stroke-width="6" stroke-linecap="round"/><path d="M-12,-60 q24,-8 48,2 l-6,16 l6,16 q-24,-10 -48,-2Z" fill="#2a2436" ${oo("#2a2436", 3)}/><circle cx="10" cy="-46" r="8" fill="#fff"/><circle cx="7" cy="-47" r="2.2"/><circle cx="13" cy="-47" r="2.2"/><path d="M3,-35 L18,-41 M3,-41 L18,-35" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`],
  crown: ["Crown", () => `<path d="M-28,4 L-34,-36 L-15,-18 L0,-44 L15,-18 L34,-36 L28,4Z" fill="#ffd54a" ${oo("#e8b931")}/>${[[-34, "#ff5d6c"], [0, "#4fb8e8"], [34, "#5cc96b"]].map(([x, c], i) => `<circle cx="${x}" cy="${i === 1 ? -46 : -38}" r="6" fill="${c}" ${oo(c, 2.5)}/>`).join("")}`],
  sock: ["Smelly sock", () => `<path d="M-12,-50 H14 V-18 Q36,-14 36,-2 Q34,8 18,8 H-8 Q-20,4 -14,-16Z" fill="#f4f2ea" ${oo("#8a8fa8")}/><path d="M-12,-42 H14 M-12,-33 H14" stroke="#e04848" stroke-width="5"/><path d="M-32,-30 q-8,-10 0,-18 q8,-8 0,-18 M34,-34 q8,-10 0,-18" stroke="#8fae3a" stroke-width="4" fill="none" stroke-linecap="round"/>`],
};
const ownArt = o => { const S = OWN_SHAPE[o.shape] || OWN_SHAPE.cake, [x, y] = S.top; return `<svg viewBox="0 -50 200 190" style="overflow:visible">${S.art((OWN_COL[o.col] || OWN_COL.sponge)[0], (OWN_COL[o.ice] || OWN_COL.berry)[0])}<g transform="translate(${x} ${y})">${(OWN_TOP[o.top] || OWN_TOP.none)[1]()}</g></svg>`; };
const OWN_WORDS = ["Mega", "Wobbly", "Super Splendid", "Monster", "Dragon", "Moon", "Sparkly", "Pirate", "Ginormous", "Triple", "Fizzing", "Exploding", "Wizard's", "Secret", "Stinky", "Galactic", "Crunchy", "Midnight", "Rumbling", "Giggling"];
const ownRandomName = was => { for (;;) { const S = OWN_SHAPE[ownNow().shape], n = `${OWN_WORDS[Math.random() * OWN_WORDS.length | 0]} ${S.word || S.name}`; if (n !== was) return n; } };
const ownNow = () => bk.own = bk.own || { ...OWN_START, need: [] };
// The player's own recipes, at the top of the Recipes tab.
const ownCards = () => `<h3>My recipes</h3><div class="bkrecipes">${save.bakery.own.map(o => `<div class="bkmine"><button class="bkrec${o.id === save.bakery.r ? " on" : ""}${baked(o.id) ? " done" : ""}" data-recipe="${o.id}" style="--h:${BAKE_LEVELS.own[2]}">${dishArt(o.id)}<b>${esc(o.name)}</b><span>${baked(o.id) ? `✅ Baked${baked(o.id) > 1 ? ` ${baked(o.id)} times` : ""}` : `${o.need.length} ingredients`}</span></button><button class="ownedit" data-owne="${o.id}" title="Change ${esc(o.name)}">✏️</button><button class="ownedit" data-ownx="${o.id}" title="Remove ${esc(o.name)}">✕</button></div>`).join("")}
  <button class="bkrec" data-ownnew style="--h:${BAKE_LEVELS.own[2]}"><span class="dishpic"><b>📝</b></span><b>Create a recipe</b><span>Invent your own!</span></button></div>`;
function ownPanel() {
  const o = ownNow(), cols = k => Object.entries(OWN_COL).map(([v, [c, name]]) => tbtn(`data-ownset="${k}:${v}" title="${name}"`, o[k] === v, "", "tsw", "background:" + c)).join("");
  const pics = (k, list, look) => `<div class="opts ownpick">${Object.entries(list).map(([v, x]) => `<button class="opt${o[k] === v ? " on" : ""}" data-ownset="${k}:${v}"><span class="dishpic own">${ownArt({ ...o, ...look, [k]: v })}</span><em>${x.name || x[0]}</em></button>`).join("")}</div>`;
  return `<div class="bkownhead"><button class="ownname" data-ownname>✏️ ${o.name ? esc(o.name) : "What is it called?"}</button><button class="big" data-ownroll title="Make up a name">🎲</button><button class="big go" data-ownsave>💾 Save recipe</button></div>
    <h3>What's in it? (${o.need.length} of ${BOWL_MOST})</h3>${pantry(o.need, "owning")}
    <h3>What does it look like?</h3>${pics("shape", Object.fromEntries(Object.entries(OWN_SHAPE).filter(([v, x]) => !x.old || o.shape === v)), { top: "none" })}<h3>Colour</h3><div class="ownrow">${cols("col")}</div><h3>Icing, filling or sauce</h3><div class="ownrow">${cols("ice")}</div><h3>On top</h3>${pics("top", OWN_TOP, {})}`;
}
async function ownSave() {
  const o = ownNow(), say = t => { bk.say = t; render(); }, same = bakeWith(o.need);
  if (o.need.length < 2) return say("Pick at least 2 ingredients!");
  if (same !== -1 && same !== o.id) return say(`That makes ${bakeOf(same).level === "spit" ? "something very secret" : bakeOf(same).name}! Change one ingredient.`);
  if (!o.id && save.bakery.own.length >= OWN_MOST) return say("My recipe book is full! Remove one first.");
  if (!o.name) { const n = await ask("What is your recipe called?", "💾 Save", "Cancel", "", NAME_MAX, ownRandomName); if (n === null) return; o.name = n.trim() || ownRandomName(); }
  const L = save.bakery.own, one = { ...o, id: o.id || "o" + Date.now() }, at = L.findIndex(x => x.id === one.id);
  if (at >= 0) L[at] = one; else L.push(one);
  save.bakery.r = one.id; store(); Object.assign(bk, { own: null, bowl: [], done: null, bites: 0, say: `${one.name}! Let's bake it!` });
  bkGo("Bake"); bkBurst(280, 250);
}
// Surprise me! on the Create a recipe tab.
function ownRandom() {
  const any = L => L[Math.random() * L.length | 0], all = BAKE_ZONES.flatMap(z => z[1]), o = ownNow();
  do { o.need = shuffle([...all]).slice(0, 3 + Math.random() * 4 | 0); } while (bakeWith(o.need) !== -1);
  Object.assign(o, { shape: any(Object.keys(OWN_SHAPE).filter(v => !OWN_SHAPE[v].old)), col: any(Object.keys(OWN_COL)), top: any(Object.keys(OWN_TOP).slice(1)) });
  do { o.ice = any(Object.keys(OWN_COL)); } while (o.ice === o.col);
  o.name = ownRandomName(); bk.say = ""; render();
}
// Taps to do with your own recipes; true if it was one.
function ownClick(at, d) {
  const go = () => { bk.say = ""; render(); return true; };
  if (at("ownsave")) { ownSave(); return true; }
  if (at("ownroll")) { ownNow().name = ownRandomName(ownNow().name); return go(); }
  if (at("ownname")) { ask("What is your recipe called?", "OK", "Cancel", ownNow().name, NAME_MAX, ownRandomName).then(n => { if (n !== null) { ownNow().name = n.trim(); go(); } }); return true; }
  if (at("ownset")) { const [k, v] = d("ownset").split(":"); ownNow()[k] = v; return go(); }
  if (at("owning")) { const o = ownNow(), k = d("owning"); if (o.need.includes(k)) o.need = o.need.filter(x => x !== k); else if (o.need.length >= BOWL_MOST) { toast(`🥣 ${BOWL_MOST} ingredients is the most that fits in the bowl.`, 2200); return true; } else o.need.push(k); return go(); }
  if (at("ownnew") || at("ownmush")) { bk.own = { ...OWN_START, need: at("ownmush") ? [...bk.mush] : [] }; if (at("ownmush")) Object.assign(bk.own, { shape: "jelly", col: "green", ice: "lemon", top: "eyes" }); Object.assign(bk, { done: null, say: "" }); bkGo("Create a recipe"); return true; }
  if (at("owne")) { const o = bakeOf(d("owne")); bk.own = { ...OWN_START, ...save.bakery.own.find(x => x.id === o.id), need: [...o.need] }; bk.say = ""; bkGo("Create a recipe"); return true; }
  if (at("ownx")) { const id = d("ownx"); ask(`Remove ${bakeOf(id).name}?`, "Remove").then(yes => { if (!yes) return; save.bakery.own = save.bakery.own.filter(o => o.id !== id); delete save.bakery.n[id]; if (save.bakery.r === id) save.bakery.r = -1; if (bk.done === id) bk.done = null; if (bk.own?.id === id) bk.own = null; store(); render(); }); return true; }
  return false;
}

// The person on the stage as a baker: a tall white hat and an apron, and no armour.
function bakerArt(pick) {
  let s = personArt({ ...pick, hat: "none", helm: "none", held: "none", weapon: "none", cshield: "none", chest: "none", hairfit: "chef" });
  const put = (at, add) => { const i = s.indexOf(at); if (i >= 0) s = s.slice(0, i) + add + s.slice(i); };
  put('<path d="M224,364 L198,492"', `<path d="M250,346 V390 Q222,400 220,420 V620 Q300,640 380,620 V420 Q378,400 350,390 V346" fill="#fff" stroke="#b9bfcc" stroke-width="4" stroke-linejoin="round"/><path d="M262,346 h76 v40 h-76Z" fill="#fff"/><path d="M300,478 l-20,-18 a13,13 0 0 1 20,-16 a13,13 0 0 1 20,16Z" fill="#ff5d9e"/>`);
  put('<g class="pfront">', `<path d="M212,140 Q206,88 196,74 Q160,18 222,2 Q246,-46 300,-34 Q354,-46 378,2 Q440,18 404,74 Q394,88 388,140Z" fill="#fff" stroke="#b9bfcc" stroke-width="4" stroke-linejoin="round"/><path d="M250,96 Q244,50 252,26 M300,96 V16 M350,96 Q356,50 348,26" stroke="#d6dae4" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M206,104 Q300,86 394,104 L392,146 Q300,126 208,146Z" fill="#fff" stroke="#b9bfcc" stroke-width="4" stroke-linejoin="round"/>`);
  return s;
}

// --- The stage ------------------------------------------------------------------------------------------------------
const BAKE_OVEN = `<g class="bkoven"><rect x="408" y="196" width="146" height="250" rx="12" fill="#4a5470" stroke="#1d2233" stroke-width="5"/><rect x="408" y="196" width="146" height="44" rx="12" fill="#5d6988" stroke="#1d2233" stroke-width="5"/>${[432, 462, 492, 522].map(x => `<circle cx="${x}" cy="218" r="8" fill="#ffd54a" stroke="#1d2233" stroke-width="3"/>`).join("")}<path d="M422,262 H540" stroke="#cfd6e6" stroke-width="9" stroke-linecap="round"/><rect x="424" y="278" width="114" height="96" rx="10" fill="#14121c" stroke="#1d2233" stroke-width="5"/><g class="bkfire"><rect x="427" y="281" width="108" height="90" rx="8" fill="#b8431a"/><ellipse class="bkheat" cx="481" cy="334" rx="46" ry="34" fill="#ff9a3a"/><path d="M448,346 h66 l-7,-26 h-52Z" fill="#3a2230"/><path d="M452,322 q2,-20 29,-20 q27,0 29,20Z" fill="#f0b565" stroke="#3a2230" stroke-width="3"/>${[0, 1, 2, 3, 4, 5].map(i => `<path class="bkflame" style="animation-delay:-${(i * .37 % 1).toFixed(2)}s" d="M${430 + i * 17},371 q-1,-11 8,-20 q10,9 9,20Z" fill="${i % 2 ? "#ffd54a" : "#ffb02e"}"/>`).join("")}</g><path d="M436,290 L460,290 L438,322Z" fill="#fff" opacity=".2"/><rect x="424" y="388" width="114" height="44" rx="8" fill="#3c4560" stroke="#1d2233" stroke-width="4"/></g>`;
const bakeryBg = () => `<svg viewBox="0 0 560 480" width="560" height="480"><rect width="560" height="480" fill="#ffe9cf"/>${Array.from({ length: 48 }, (_, i) => `<rect x="${(i % 8) * 70}" y="${Math.floor(i / 8) * 56}" width="68" height="54" rx="5" fill="${(i + Math.floor(i / 8)) % 2 ? "#ffd9b0" : "#ffe3c4"}"/>`).join("")}
  <path d="M0,0 H560 V26 ${Array.from({ length: 8 }, (_, i) => `a35,20 0 0 1 -70,0`).join(" ")}Z" fill="#e2574c"/>${[0, 2, 4, 6].map(i => `<path d="M${i * 70},0 h70 v26 a35,20 0 0 1 -70,0Z" fill="#fff4e6"/>`).join("")}
  <rect x="412" y="112" width="138" height="10" rx="3" fill="#a0682f"/>${["🍞", "🥖", "🥐"].map((e, i) => `<text x="${418 + i * 44}" y="108" font-size="36">${e}</text>`).join("")}<path d="M481,196 V132 H505 V196" fill="#5d6988" stroke="#1d2233" stroke-width="4"/>
  <circle cx="280" cy="116" r="104" fill="#fff6c8" opacity=".75" class="bkglow"/></svg>`;
const bakeryFront = () => `<svg viewBox="0 0 560 480" width="560" height="480"><rect x="0" y="366" width="560" height="114" fill="#b9733a"/>${Array.from({ length: 7 }, (_, i) => `<rect x="${10 + i * 80}" y="388" width="66" height="104" rx="6" fill="#a0602c" stroke="#7a4520" stroke-width="3"/>`).join("")}<rect x="-6" y="346" width="572" height="26" rx="6" fill="#f2e4d0" stroke="#7a4520" stroke-width="4"/>${BAKE_OVEN}</svg>`;
const BAKE_BOWL = `<svg viewBox="0 0 220 130" width="220" height="130" overflow="visible"><path d="M10,26 Q18,118 78,122 H142 Q202,118 210,26Z" fill="#4fb8e8" stroke="#1f5f86" stroke-width="5" stroke-linejoin="round"/><path d="M16,52 Q110,74 204,52" stroke="#fff" stroke-width="10" fill="none"/><path d="M34,74 Q42,104 70,110" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity=".6"/><rect x="2" y="14" width="216" height="18" rx="9" fill="#8ad6f6" stroke="#1f5f86" stroke-width="5"/></svg>`;
const BOWL_PILE = [[0, 0], [-46, 4], [46, 4], [-24, -30], [24, -30], [-72, -14], [72, -14], [0, -54]];   // where things poke out of the bowl
const BK_PLATE = `<svg viewBox="0 0 200 150" width="200" height="150" style="position:absolute;left:0;top:0"><ellipse cx="100" cy="132" rx="96" ry="16" fill="#fff" stroke="#8a8fa8" stroke-width="4"/><ellipse cx="100" cy="128" rx="66" ry="8" fill="#e8ecf4"/></svg>`;
// Bites, always from the top down (food.js's biteShape). Anything but the Spitooty goes in four, and only crumbs are left.
const DISH_BITES = 4;
const bkBitesIn = i => i === SPIT ? SPIT_BITES : DISH_BITES;
const isDrink = i => { const b = bakeOf(i); return b.shape === "shake" || b.name === "Strawberry Milkshake"; };
// The clip on the 260 x 220 box round the dish (.bkeat), from the top of the bake: one of your own by its shape, and the
// gingerbread house lower, so its second bite takes the ends of the roof too.
const DISH_TOP = { cake: 143, tower: 116, cupcake: 124, pie: 152, cookie: 125, donut: 139, pancakes: 147, sundae: 117, shake: 112, jelly: 133, volcano: 145, pizza: 151 };
const bkMask = (n, i) => { const b = bakeOf(i), top = b.level === "own" ? DISH_TOP[b.shape] || 130 : b.name === "Gingerbread House" ? 112 : 86; return `clip-path:${biteClip("px", n, DISH_BITES, 30, 230, top, b.level === "own" ? 212 : 202)}`; };
// What's being eaten: the first bite takes whatever is on top of one of your own.
const bkEating = (n, i) => bakeOf(i).level === "own" && n ? `<span class="dishpic own">${ownArt({ ...bakeOf(i), top: "none" })}</span>` : dishArt(i);
const BK_CRUMBS = `<svg viewBox="0 0 200 150" width="200" height="150" style="position:absolute;left:0;top:0">${[[70, 126, 5], [88, 131, 3.5], [104, 124, 4], [124, 130, 5.5], [140, 125, 3], [96, 118, 2.5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#c98a4a" stroke="#7a4520" stroke-width="2"/>`).join("")}</svg>`;
function drawBakery() {
  const S = save.bakery, making = tab === "Create a recipe", R = bakeOf(S.r), D = making ? null : bk.done, spit = D === SPIT, seen = baked(SPIT);
  $("stage").style.background = "#ffe9cf";
  $("nametag").textContent = making ? "📝 " + (ownNow().name || "My new recipe") : spit ? "✨ The Spitooty!" : R ? `${R.icon} ${R.name}` : "🥣 Mix anything";
  const W = bkShown("wall"), wname = W === null ? "" : bakeOf(W).name;
  const shelf = W === null ? `<button class="bkframe${seen ? " won" : ""}" data-bktab="The Spitooty" title="The Spitooty">${spitootyArt(0, !seen)}<em>${seen ? "THE SPITOOTY" : "???"}</em></button>`
    : `<button class="bkframe won mine" data-bktab="My Bakery" title="Change the picture">${dishSvg(W)}<em${wname.length > 13 ? ` class="long"` : ""}>${esc(wname)}</em></button>`;
  const bowl = D === null && !making ? `<div id="bkbowl"><div class="bkpile">${bk.bowl.map((k, i) => `<button data-out="${k}" title="Take out the ${ingName(k).toLowerCase()}" style="left:${84 + BOWL_PILE[i][0]}px;top:${48 + BOWL_PILE[i][1]}px;z-index:${9 - i}">${ingArt(k)}</button>`).join("")}</div><div class="bkspoon">🥄</div><button class="bkbowlart" data-stir title="The mixing bowl">${BAKE_BOWL}</button></div>` : "";
  const dish = making ? `<div class="bkdish">${BK_PLATE}<span class="dishpic own">${ownArt(ownNow())}</span></div>` : D === null ? "" : D === "mush" ? `<div class="bkdish mush"><svg viewBox="0 0 200 150" width="200" height="150"><ellipse cx="100" cy="136" rx="92" ry="13" fill="#f4f4f8" stroke="#8a8fa8" stroke-width="4"/><path d="M28,132 Q20,96 54,92 Q58,54 96,62 Q130,40 142,82 Q182,88 174,132Z" fill="#8fae5a" stroke="#4a5f28" stroke-width="5"/><circle cx="82" cy="94" r="11" fill="#fff"/><circle cx="122" cy="94" r="11" fill="#fff"/><circle cx="84" cy="97" r="5"/><circle cx="120" cy="97" r="5"/><path d="M84,118 q18,-12 36,0" stroke="#33421a" stroke-width="5" fill="none" stroke-linecap="round"/></svg></div>`
    : spit ? `<div class="bkrays"></div><div class="bkhero">${spitootyArt(bk.bites)}</div>` : `<div class="bkdish"${bk.bites ? ` style="animation:none"` : ""}>${BK_PLATE}${bk.bites < DISH_BITES ? `<div class="bkeat"${bk.bites ? ` style="${bkMask(bk.bites, D)}"` : ""}><div>${bkEating(bk.bites, D)}</div></div>` : BK_CRUMBS}</div>`;
  const full = bk.bowl.length >= 2, btns = making ? `<button class="big go" data-ownsave>💾 Save recipe</button>` : spit ? (bk.bites < SPIT_BITES ? `<button class="big go" data-bite>😋 Take a bite!</button>` : `<button class="big go" data-again>🥣 Bake something else</button>`)
    : D !== null && D !== "mush" && bk.bites < bkBitesIn(D) ? `<button class="big go" data-bite>${isDrink(D) ? "🥤 Take a slurp!" : "😋 Take a bite!"}</button><button class="big" data-again>🥣 Bake something else</button>`
    : D !== null ? `<button class="big go" data-again>🥣 ${D === "mush" ? "Try again" : "Bake something else"}</button>${D === "mush" && bk.mush.length >= 2 ? `<button class="big" data-ownmush>📝 Make it my recipe</button>` : ""}` : bk.bowl.length ? `<button class="big go" data-bake${full ? "" : " disabled"}>🔥 Bake it!</button><button class="big" data-empty>↺ Empty</button>` : "";
  $("bakerypad").className = (bk.busy ? "bk-" + bk.busy : "") + (spit ? " bk-spit" + (bk.bites ? " bk-bitten" : "") : "");
  $("bakerypad").innerHTML = `${bakeryBg()}${shelf}<div class="bkbaker">${bakerArt(save.pick)}</div>${bakeryFront()}<div class="bkdark"></div>${bowl}${dish}${bk.say ? `<div id="bksay">${esc(bk.say)}</div>` : ""}<div class="bkbtns">${btns}</div><div id="bkfx"></div>`;
}

// --- The panel ------------------------------------------------------------------------------------------------------
const bkStar = n => "⭐".repeat(Math.min(n, 5));
const bkNeed = R => R.first.map(f => { const i = bakeNo(f), ok = baked(i); return `<button class="bkin dish${ok ? " got" : ""}" data-recipe="${i}" title="${f}"><b>${BAKES[i].icon}</b><em>${f}</em>${ok ? "<u>✔</u>" : ""}</button>`; }).join("") +
  R.need.map(k => `<span class="bkin${bk.bowl.includes(k) ? " got" : ""}" style="--h:${ingColour(k)}">${ingArt(k)}<em>${ingName(k)}</em>${bk.bowl.includes(k) ? "<u>✔</u>" : ""}</span>`).join("");
function bakePanel() {
  const R = bakeOf(save.bakery.r), L = R && BAKE_LEVELS[R.level], locked = R && !bakeReady(save.bakery.r);
  return (R ? `<div class="bkcard" style="--h:${L[2]}"><div class="bkhead"><h3>${R.icon} ${esc(R.name)}</h3><span>${L[0]}${L[1] ? ` · ${L[1]} ⭐` : ""}</span><button class="big" data-free>🧪 Mix anything</button></div><div class="bkneeds">${bkNeed(R)}</div>${locked ? `<p>Bake ${R.first.filter(f => !baked(bakeNo(f))).join(" and ")} first. Tap the picture to start.</p>` : ""}</div>`
    : `<div class="bkcard"><div class="bkhead"><h3>🧪 Mix anything!</h3><button class="big go" data-bktab="Recipes">📖 Pick a recipe</button></div><p>Put 4, 5 or 6 things in the bowl and see if you can discover a recipe.</p></div>`) + pantry(bk.bowl, "ing");
}
// Every ingredient, in its groups; the ones in the list `on` are lit. Each button is data-<attr>.
const pantry = (on, attr) => `<div class="bkzones">${BAKE_ZONES.map(([c, L]) => `<div class="bkzone" style="--h:${c}"><div>${L.map(k => `<button class="bking${on.includes(k) ? " on" : ""}" data-${attr}="${k}" title="${ingName(k)}">${ingArt(k)}<em>${ingName(k)}</em></button>`).join("")}</div></div>`).join("")}</div>`;
function recipesPanel() {
  const n = BAKES.filter((_, i) => baked(i)).length;
  return `<p class="ptip">⭐ <b>${bakeStars()}</b> stars · <b>${n}</b> of ${BAKES.length} recipes baked. Each new recipe earns its stars once.</p>` + ownCards() + Object.entries(BAKE_LEVELS).filter(([l]) => l !== "spit" && l !== "own").map(([l, [name, stars, c]]) => `<h3>${name} · ${stars} ⭐</h3><div class="bkrecipes">` + BAKES.map((b, i) => b.level !== l ? "" :
    `<button class="bkrec${i === save.bakery.r ? " on" : ""}${baked(i) ? " done" : ""}" data-recipe="${i}" style="--h:${c}">${dishArt(i)}<b>${b.name}</b><span>${baked(i) ? "✅ Baked" + (baked(i) > 1 ? ` ${baked(i)} times` : "") : bakeReady(i) ? `${b.need.length} ingredients` : `🔒 Needs ${b.first.filter(f => !baked(bakeNo(f))).join(" and ")}`}</span></button>`).join("") + `</div>`).join("");
}
function spitootyPanel() {
  const step = (i, n) => `<div class="bkstep${baked(i) ? " ok" : ""}"><i>${baked(i) ? "✔" : n}</i>${dishArt(i)}<b>${BAKES[i].name}</b>${baked(i) ? `<span>Ready!</span>` : `<button class="big go" data-recipe="${i}">Bake it</button>`}</div>`;
  const ready = bakeReady(SPIT), n = baked(SPIT);
  return `<div class="bkposter${n ? " won" : ""}"><div class="bkposterpic">${spitootyArt(0, !n)}</div><div><h2>The Spitooty</h2><p>${n ? `You did it! You've baked the Spitooty ${n === 1 ? "once" : n === 2 ? "twice" : n + " times"}.` : "The greatest pudding ever invented. Very few bakers have ever made one. Can you?"}</p></div></div>
    <div class="bksteps">${step(bakeNo("Waffles"), 1)}${step(bakeNo("Strawberry Milkshake"), 2)}<div class="bkstep${ready ? "" : " off"}"><i>3</i><span class="dishpic spit">${spitootyArt(0, !n)}</span><b>The Spitooty</b><button class="big go" data-recipe="${SPIT}"${ready ? "" : " disabled"}>${ready ? (n ? "Bake another!" : "Bake it!") : "🔒 Not yet"}</button></div></div>`;
}

// What's in the frame on the wall and on the roof: anything you've baked. null is the usual (the Spitooty, or what's there before it).
const bkShown = k => { const i = save.bakery[k]; return i !== "" && i !== "cupcake" && bakeOf(i) && baked(i) ? i : null; };
function bkShowPanel() {
  const seen = baked(SPIT), L = [...BAKES.map((_, i) => i).filter(i => i !== SPIT && baked(i)), ...save.bakery.own.filter(o => baked(o.id)).map(o => o.id)];
  const card = (k, v, pic, name) => `<button class="bkrec${(bkShown(k) ?? (k === "roof" && save.bakery.roof === "cupcake" ? "cupcake" : "")) === v ? " on" : ""}" data-bkshow="${k}:${v}" style="--h:#ffc93a">${pic}<b>${esc(name)}</b></button>`;
  const rows = k => L.map(i => card(k, i, dishArt(i), bakeOf(i).name)).join(""), spit = `<span class="dishpic spit">${spitootyArt(0, !seen)}</span>`, cup = `<span class="dishpic"><b>🧁</b></span>`;
  return `<p class="ptip">Show off your baking! ${L.length ? "Everything you've baked is here." : "Bake a recipe and you can put it up here."}</p><h3>The picture on the wall</h3><div class="bkrecipes">${card("wall", "", spit, seen ? "The Spitooty" : "???")}${rows("wall")}</div>
    <h3>On the roof</h3><div class="bkrecipes">${seen ? card("roof", "", spit, "The Spitooty") + card("roof", "cupcake", cup, "The old cupcake") : card("roof", "", cup, "The cupcake")}${rows("roof")}</div>`;
}

// --- Baking ---------------------------------------------------------------------------------------------------------
const bkLater = (ms, f) => bk.timers.push(setTimeout(f, ms));
function bkStop() { bk.timers.forEach(clearTimeout); bk.timers = []; bk.busy = ""; if (area !== "Bakery") Object.assign(bk, { bowl: [], done: null, say: "", bites: 0, own: null }); }
function bkGo(t) { tab = t; render(); }
function bkPhase(name) { bk.busy = name; $("bakerypad").className = "bk-" + name; }
function bkSay(text) { bk.say = text; let el = $("bksay"); if (!el) { el = document.createElement("div"); el.id = "bksay"; $("bakerypad").append(el); } el.textContent = text; }
// Sprinkles that fly out from a point on the stage.
function bkBurst(x, y, n = 18, far = 150) {
  const C = ["#ff5d8f", "#33b5e5", "#ffc400", "#5cc96b", "#a678ff", "#ff8c1a"], el = document.createElement("div"); el.className = "bkburst"; el.style.cssText = `left:${x}px;top:${y}px`;
  el.innerHTML = Array.from({ length: n }, (_, i) => { const a = i / n * 6.28 + Math.random() * .5, d = far * (.5 + Math.random() * .6); return `<i style="--x:${(Math.cos(a) * d).toFixed(0)}px;--y:${(Math.sin(a) * d - 30).toFixed(0)}px;--r:${Math.random() * 360 | 0}deg;background:${C[i % 6]}"></i>`; }).join("");
  $("bkfx")?.append(el); setTimeout(() => el.remove(), 1300);
}
function bkAdd(k) {
  if (bk.done !== null) Object.assign(bk, { done: null, bowl: [], bites: 0 });
  bk.say = "";
  if (bk.bowl.includes(k)) bk.bowl = bk.bowl.filter(x => x !== k);
  else if (bk.bowl.length >= BOWL_MOST) return toast("🥣 The bowl is full! Tap something in it to take it out.", 2200);
  else { bk.bowl.push(k); const R = bakeOf(save.bakery.r);
    if (R && !R.need.includes(k)) bk.say = `There's no ${ingName(k).toLowerCase()} in ${R.level === "spit" ? "the Spitooty" : R.name}!`;
    else if (R && sameMix(bk.bowl, R.need)) bk.say = "That's everything. Bake it!";
    tune([[392 + bk.bowl.length * 60, 1], [523 + bk.bowl.length * 60, 1]], .07, "triangle", .07); }
  render();
}
// Which recipe the bowl makes: the chosen one first, then any other.
const bakeWith = mix => { const i = BAKES.findIndex(b => sameMix(mix, b.need)); return i >= 0 ? i : save.bakery.own.find(o => sameMix(mix, o.need))?.id ?? -1; };
const bowlMakes = () => { const r = save.bakery.r, R = bakeOf(r); return R && sameMix(bk.bowl, R.need) ? r : bakeWith(bk.bowl); };
function bkBake() {
  if (bk.busy || bk.bowl.length < 2) return;
  const i = bowlMakes();
  if (i !== -1 && !bakeReady(i)) { bk.say = `${BAKES[i].level === "spit" ? "The Spitooty" : BAKES[i].name} needs ${BAKES[i].first.filter(f => !baked(bakeNo(f))).join(" and ")} first!`; save.bakery.r = i; store(); return render(); }
  bk.say = ""; render();
  if (i === SPIT) return bkStir();
  bkPhase("mix"); tune([[220, 1], [262, 1], [220, 1], [262, 1], [220, 1]], .16, "triangle", .05);
  bkLater(1000, () => bkPhase("oven"));
  bkLater(2700, () => bkFinish(i));
}
function bkFinish(i) {
  const ok = i !== -1;
  bk.timers.forEach(clearTimeout); bk.timers = []; bk.busy = "";
  bk.done = ok ? i : "mush"; bk.bites = 0; bk.mush = ok ? [] : bk.bowl; bk.bowl = []; bk.first = ok && !baked(i);
  if (ok) { save.bakery.n[i] = baked(i) + 1; store(); }
  const b = ok && bakeOf(i), mine = ok && b.level === "own", epics = ok && !mine ? BAKES.filter((e, j) => bk.first && e.first.includes(b.name) && bakeReady(j) && !baked(j)) : [];
  bk.say = !ok ? ["Yuck! Mystery mush!", "It's looking at me…", "That's not in any recipe book!"][Math.random() * 3 | 0] : i === SPIT ? "I baked the SPITOOTY!" : mine ? (bk.first ? `The first ${b.name} EVER!` : "Delicious! You invented it!") : epics.length ? `Now we can bake the ${epics[0].name}!` : bk.first ? `New recipe! ${BAKE_LEVELS[b.level][1]} stars!` : "Delicious!";
  render();
  if (!ok) return tune([[196, 1], [165, 1], [131, 2]], .16, "sawtooth", .05);
  tune([[784, 1], [1047, 2]], .1, "square", .05); bkBurst(280, 250);
}
// The Spitooty: the lights go down, and it takes STIRS stirs of the bowl (tap it) before it can go in the oven.
function bkStir() {
  bk.stirs = 0; bkPhase("stir"); bkSay("Tap the bowl! Stir! Stir! STIR!");
  const m = document.createElement("div"); m.id = "bkmeter"; m.innerHTML = "<i></i>"; $("bakerypad").append(m);
}
function bkStirred() {
  if (bk.busy !== "stir") return;
  const t = ++bk.stirs / STIRS, el = $("bkbowl");
  $("bkmeter").firstChild.style.width = Math.min(100, t * 100) + "%";
  el.style.setProperty("--k", (1 + t * .35).toFixed(3)); el.style.setProperty("--hue", (t * 300).toFixed(0) + "deg");
  el.classList.remove("stirred"); void el.offsetWidth; el.classList.add("stirred");
  bkBurst(280, 250, 4 + Math.round(t * 10), 80 + t * 130); tune([[262 * 2 ** (t * 1.5), 1]], .1, "triangle", .08);
  if (t < 1) return bkSay(t > .8 ? "Nearly there!!" : t > .5 ? "It's going all sparkly!" : t > .25 ? "Keep stirring!" : "Tap the bowl! Stir! Stir! STIR!");
  $("bkmeter").remove(); bkPhase("oven"); $("bakerypad").classList.add("bk-big"); bkSay("Stand back…");
  const count = n => { const c = document.createElement("div"); c.className = "bkcount"; c.textContent = n; $("bkfx").append(c); setTimeout(() => c.remove(), 900); tune([[n === 1 ? 440 : 330, 1]], .18, "square", .06); };
  [3, 2, 1].forEach((n, i) => bkLater(1300 + i * 900, () => count(n)));
  bkLater(4100, () => { bkFinish(SPIT); bkParty(); });
}
function bkParty() {
  const flash = document.createElement("div"); flash.className = "bkflash"; $("bkfx").append(flash); setTimeout(() => flash.remove(), 1000);
  const big = document.createElement("div"); big.className = "bktitle"; big.textContent = "THE SPITOOTY!"; $("bkfx").append(big);
  tune([[523, 1], [659, 1], [784, 1], [1047, 2], [784, 1], [1047, 2], [1319, 4]], .14, "square", .05);
  for (let i = 0; i < 7; i++) bkLater(i * 380, () => bkBurst(90 + Math.random() * 380, 70 + Math.random() * 170, 22, 170));
  if (bk.first && bkShown("roof") === null && save.bakery.roof !== "cupcake") toast("🍨 Look outside: there's a giant Spitooty on the Bakery's roof!", 4200);
}
const BK_YUM = { chocolate: "Chocolatey!", lemons: "Zingy!", honey: "Sticky!", ginger: "Ooh, spicy!", cinnamon: "Cinnamony!", strawberries: "Strawberry-ish!", blueberries: "Blue! I can taste blue!", gummies: "Chewy!", sprinkles: "Sprinkly!", carrots: "Crunchy!", apples: "Appley!", cream: "Creamy!", oats: "Oaty!", icing: "So sweet!", vanilla: "Vanilla-y!" };
// A bite of anything else: it's gone in four.
function dishBite(i) {
  const b = bakeOf(i), n = bk.bites++, last = bk.bites >= bkBitesIn(i), yum = b.need.map(k => BK_YUM[k]).filter(Boolean);
  bk.say = isDrink(i) ? ["Sluuurp!", "Slurp slurp!", "Is this bit the glass?", "Oops. I ate the glass."][n] : last ? lbAny(["All gone!", "BURP! Pardon me.", "Only crumbs left!", "Can I lick the plate?"]) : yum[n] || ["Mmmmm!", "Yum yum!", "One more…"][n];
  render(); tune(isDrink(i) ? [[520, 1], [380, 1], [560, 1]] : [[300, 1], [180, 1]], .06, "square", .05); bkBurst(n % 2 ? 235 : 325, 250 + n * 28, last ? 26 : 10, last ? 170 : 90);
}
function bkBite() {
  if (bk.done === null || bk.done === "mush" || bk.bites >= bkBitesIn(bk.done)) return;
  if (bk.done !== SPIT) return dishBite(bk.done);
  const n = bk.bites++;
  bk.say = ["Mmmmmm!", "Waffly!", "So many sprinkles!", "Creamy!", "One more…", "All gone! Best pudding EVER!"][bk.bites - 1];
  render(); tune([[300, 1], [180, 1]], .06, "square", .06); bkBurst(n % 2 ? 225 : 340, 80 + n * 25, bk.bites === SPIT_BITES ? 40 : 12, bk.bites === SPIT_BITES ? 240 : 110);
}
// Clicks on the stage and in the panel.
function bakeryClick(e) {
  const at = k => e.target.closest(`[data-${k}]`), d = k => at(k)?.dataset[k];
  if (at("stir")) return bkStirred();
  if (bk.busy) return;
  if (at("bktab")) return bkGo(d("bktab"));
  if (ownClick(at, d)) return;
  if (at("recipe")) {
    if (at("recipe").disabled) return;
    save.bakery.r = d("recipe")[0] === "o" ? d("recipe") : +d("recipe"); store(); Object.assign(bk, { bowl: [], done: null, bites: 0, say: "" }); return bkGo("Bake");
  }
  if (at("free")) { save.bakery.r = -1; store(); return render(); }
  if (at("ing")) return bkAdd(d("ing"));
  if (at("out")) { bk.bowl = bk.bowl.filter(k => k !== d("out")); bk.say = ""; return render(); }
  if (at("empty")) { bk.bowl = []; bk.say = ""; return render(); }
  if (at("bake")) return bkBake();
  if (at("bite")) return bkBite();
  if (at("bkshow")) { const [k, v] = d("bkshow").split(":"); save.bakery[k] = /^\d+$/.test(v) ? +v : v; store(); if (k === "roof") toast("🏠 Look outside: it's on the Bakery's roof!", 2200); return render(); }
  if (at("again")) { Object.assign(bk, { done: null, bites: 0, say: "" }); return bkGo("Recipes"); }
}
$("bakerypad").addEventListener("click", bakeryClick);
// Surprise me!: a recipe you can bake now, one you haven't tried if there is one.
function bakerySurprise() {
  if (bk.busy) return;
  if (tab === "Create a recipe") return ownRandom();
  const can = BAKES.map((_, i) => i).filter(i => bakeReady(i) && i !== save.bakery.r), fresh = can.filter(i => !baked(i)), L = fresh.length ? fresh : can;
  save.bakery.r = L[Math.random() * L.length | 0]; store(); Object.assign(bk, { bowl: [], done: null, bites: 0, say: "" }); bkGo("Bake");
}

// --- The outside ----------------------------------------------------------------------------------------------------
// A door in the middle, a window of bread on one side and cakes on the other. The cupcake on the roof turns into a
// Spitooty once you've baked one, or anything you've baked can go up there (My Bakery).
BUILDING_ART.bakery = () => {
  const wall = bc("bakery", "wall", "#fff0d9"), roof = bc("bakery", "roof", "#c9743c"), O = ol(undefined, 3);
  const win = (x, goods) => `<rect x="${x - 42}" y="-112" width="84" height="78" fill="#cfeefa" ${O}/><path d="M${x - 34},-82 l22,-22 M${x - 34},-66 l38,-38" stroke="#fff" stroke-width="4" opacity=".7"/><rect x="${x - 42}" y="-44" width="84" height="10" fill="#a0682f"/>${goods.map((g, i) => `<text x="${x - 19 + i * 38}" y="-47" font-size="32" text-anchor="middle">${g}</text>`).join("")}<rect x="${x - 50}" y="-36" width="100" height="11" rx="3" fill="#8a5a36" ${O}/>
    ${Array.from({ length: 5 }, (_, i) => `<path d="M${x - 52 + i * 20.8},-140 h20.8 v24 a10.4,10 0 0 1 -20.8,0Z" fill="${i % 2 ? "#fff" : "#e2574c"}" ${ol(undefined, 2)}/>`).join("")}`;
  const R = bkShown("roof"), top = R !== null ? `<ellipse cx="0" cy="-234" rx="72" ry="12" fill="#fff" ${O}/>${dishSvg(R).replace(/^<svg[^>]*>/, `<svg x="-74" y="-373" width="148" height="140" viewBox="0 -50 200 190" overflow="visible">`)}`
    : baked(SPIT) && save.bakery.roof !== "cupcake" ? `<svg x="-62" y="-378" width="124" height="157" viewBox="0 0 300 380" overflow="visible">${spitootyArt().replace(/^<svg[^>]*>|<\/svg>$/g, "")}</svg>`
    : `<path d="M-30,-262 h60 l-9,36 h-42Z" fill="#e2574c" ${O}/><path d="M-14,-262 l4,36 M0,-262 v36 M14,-262 l-4,36" stroke="#fff" stroke-width="3"/><path d="M-38,-262 q-8,-24 14,-26 q0,-24 24,-24 q24,0 24,24 q22,2 14,26Z" fill="#ffd0e2" ${O}/><circle cx="0" cy="-318" r="10" fill="#e04848" ${O}/>`;
  return `<rect x="84" y="-262" width="24" height="50" fill="#a0522d" ${ol()}/><rect x="79" y="-268" width="34" height="10" fill="#7a3f22" ${O}/>
    <rect x="-136" y="-190" width="272" height="190" fill="${wall}" ${ol()}/><path d="M-152,-188 L-122,-228 H122 L152,-188Z" fill="${roof}" ${ol()}/>${top}
    ${signBoard(-184, 180, "BAKERY", "#8a4a24", "#fff4e0", 24)}${win(-82, ["🥖", "🥐"])}${win(82, ["🎂", "🧁"])}
    <path d="M-30,0 v-96 a30,26 0 0 1 60,0 v96Z" fill="#b8652f" ${ol()}/><path d="M-19,-64 v-30 a19,17 0 0 1 38,0 v30Z" fill="#ffe9a8" ${O}/><circle cx="19" cy="-44" r="4" fill="#ffd54a"/><rect x="-38" y="-5" width="76" height="8" rx="3" fill="#cdbfa6" ${O}/>`;
};
