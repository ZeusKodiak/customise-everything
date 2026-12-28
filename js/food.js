// The Café: make a food or a drink (what it is, its colour or flavour, toppings, size), save it like a person or pet, and in the Serve it tab give it
// to a saved person, pet or troll, who eats it bite by bite or drinks it. The drinks are in drinks.js. (It was the Supermarket until December 2026,
// so its area is still "Food" and its part of the stage #market; the Supermarket is market.js now.)
// Foods are drawn in SVG here, in a 200 x 200 drawing space; the picture shows the part from (14, 18) to (186, 190), with the plate's bottom at y = 188.
save.foods = save.foods || [];
// Ice creams used to be a food here. Any that were saved now belong to the Ice Cream Parlour (icecream.js), with their names.
const FOOD_ICE = { natural: "strawberry", pink: "strawberry", chocolate: "choc", vanilla: "vanilla", mint: "mint", blue: "bubblegum", lemon: "lemon", purple: "blueberry", rainbow: "rainbow" };
if (save.foods.some(f => f.pick.food === "icecream")) {
  save.icecreams = save.icecreams || [];
  for (const f of save.foods.filter(f => f.pick.food === "icecream")) if (!save.icecreams.some(i => i.id === f.id)) { const s = FOOD_ICE[f.pick.fcolour] || "strawberry"; save.icecreams.push({ id: f.id, name: f.name, pick: { count: "2", s1: s === "strawberry" ? "vanilla" : s, s2: s } }); }
  save.foods = save.foods.filter(f => f.pick.food !== "icecream"); save.editingFood = -1;
}
if (save.editingFood == null || !save.foods[save.editingFood]) save.editingFood = -1;
for (const f of save.foods) for (const k of FOODSLOTS) if (!SLOTS[k][0].includes(f.pick[k])) f.pick[k] = DEFAULT[k];
save.feed = save.feed || null;   // who is picked in the Feed tab: "pid:…", "petid:…", "monid:…", "alienid:…" or "droidid:…"

const FOOD_NAME = { cake: "Cake", cupcake: "Cupcake", doughnut: "Doughnut", pizza: "Pizza", burger: "Burger",
  hotdog: "Hot dog", pancakes: "Pancakes", fruit: "Fruit bowl" };
const FCOL = { pink: ["#ff8fb8", "Pink"], chocolate: ["#7a4a2a", "Chocolate"], vanilla: ["#f8ebc6", "Vanilla"], mint: ["#9be8c4", "Mint"],
  blue: ["#7ec8f2", "Blue"], lemon: ["#ffe266", "Lemon"], purple: ["#b892f0", "Purple"], rainbow: ["#ff6b8a", "Rainbow"] };
const FSIZE_K = { small: .72, normal: 1, big: 1.35 };
const L = (c = "#2a2550", w = 3.5) => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
let foodSvgN = 0;   // each drawing gets its own gradient id

// Each food: its drawing (c = the chosen colour, or null for its own), and where toppings go on it.
const FOODS = {
  cake: { top: [[64, 92], [86, 86], [110, 84], [134, 88], [74, 104], [100, 100], [126, 104]], draw: c => { const ic = c || "#fff4ea";
    // The icing runs down the front edge of the top in drips, following its curve.
    const edge = x => 96 + 18 * Math.sqrt(Math.max(0, 1 - ((x - 100) / 56) ** 2)), w = 112 / 9, deep = [8, 16, 7, 13, 18, 8, 15, 10, 12];
    const drips = deep.map((d, i) => { const a = 44 + i * w, b = a + w;
      return `C${a.toFixed(1)},${(edge(a) + d * 1.3).toFixed(1)} ${b.toFixed(1)},${(edge(b) + d * 1.3).toFixed(1)} ${b.toFixed(1)},${edge(b).toFixed(1)}`; }).join(" ");
    return `<path d="M44,96 V152 A56,18 0 0 0 156,152 V96Z" fill="#f2c98a" ${L()}/><path d="M45,128 A56,18 0 0 0 155,128" fill="none" stroke="#e05a7a" stroke-width="7"/>
      <path d="M44,96 ${drips} A56,18 0 0 0 44,96Z" fill="${ic}" ${L()}/>`; } },
  cupcake: { dy: 3, top: [[78, 74], [100, 62], [122, 74], [88, 92], [112, 92], [100, 80]], draw: c => { const ic = c || "#ffb3cf";
    return `<path d="M58,110 l12,58 h60 l12,-58Z" fill="#7ec8f2" ${L()}/><path d="M76,110 l4,58 M92,110 l2,58 M108,110 l-2,58 M124,110 l-4,58" stroke="#5aa8d8" stroke-width="4"/>
      <ellipse cx="100" cy="106" rx="50" ry="16" fill="${ic}" ${L()}/><ellipse cx="100" cy="88" rx="38" ry="16" fill="${ic}" ${L()}/>
      <ellipse cx="100" cy="70" rx="24" ry="13" fill="${ic}" ${L()}/><path d="M100,58 q8,-14 -2,-20" fill="none" ${L()}/>`; } },
  doughnut: { top: [[60, 122], [76, 106], [100, 101], [124, 106], [140, 122], [68, 138], [132, 138], [100, 144]], draw: c => { const g = c || "#ff8fb8";
    // The glaze covers the top of the ring and drips a little way down its sides; the hole shows the plate.
    const edge = x => 130 + 16 * Math.sqrt(Math.max(0, 1 - ((x - 100) / 56) ** 2)), w = 112 / 8, deep = [6, 11, 5, 9, 12, 6, 10, 7];
    const drips = deep.map((d, i) => { const a = 156 - i * w, b = a - w;
      return `C${a.toFixed(1)},${(edge(a) + d * 1.3).toFixed(1)} ${b.toFixed(1)},${(edge(b) + d * 1.3).toFixed(1)} ${b.toFixed(1)},${edge(b).toFixed(1)}`; }).join(" ");
    return `<ellipse cx="100" cy="132" rx="62" ry="38" fill="#e0a35a" ${L()}/>
      <path d="M44,130 A56,32 0 0 1 156,130 ${drips}Z" fill="${g}" ${L()}/>
      <ellipse cx="100" cy="124" rx="18" ry="10" fill="#c98a44" ${L()}/><ellipse cx="100" cy="127" rx="12" ry="5.5" fill="#e8eef8"/>`; } },
  pizza: { dy: 10, top: [[64, 112], [88, 102], [112, 102], [136, 112], [76, 128], [100, 120], [124, 128], [100, 138]], draw: c => { const ch = c || "#ffd65a";
    return `<ellipse cx="100" cy="122" rx="70" ry="36" fill="#e8b46a" ${L()}/><ellipse cx="100" cy="120" rx="58" ry="28" fill="#d9452b"/>
      <path d="M48,118 q10,-24 30,-16 q14,-14 30,-4 q18,-12 32,2 q16,0 12,18 q6,16 -14,18 q-10,12 -30,6 q-16,10 -32,0 q-24,4 -26,-10 q-12,-4 -2,-14Z" fill="${ch}"/>
      ${c ? "" : [[70, 116], [100, 108], [128, 118], [88, 132], [116, 134]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="9" ry="5.5" fill="#b8322a" ${L("#7a1f1a", 2)}/>`).join("")}`; } },
  burger: { top: [[70, 76], [88, 66], [112, 66], [130, 76], [100, 80]], draw: c => { const bun = c || "#e8a64e";
    // Built from the bottom up, each layer tucked under the one above so there are no gaps.
    return `<path d="M42,150 h116 q0,22 -58,22 q-58,0 -58,-22Z" fill="${bun}" ${L()}/>
      <rect x="37" y="132" width="126" height="22" rx="11" fill="#7a3f22" ${L()}/>
      <path d="M38,128 h124 l-6,8 l-12,12 l-10,-12 h-26 l-12,14 l-12,-14 h-24 l-12,12 l-10,-12Z" fill="#ffd34a" ${L("#2a2550", 3)}/>
      <path d="M34,116 h132 v8 q-11,12 -22,2 q-11,12 -22,0 q-11,12 -22,0 q-11,12 -22,0 q-11,12 -22,0 q-11,12 -22,-2Z" fill="#6cc04a" ${L("#2a2550", 3)}/>
      <path d="M40,120 q0,-64 60,-64 q60,0 60,64Z" fill="${bun}" ${L()}/>
      ${[[72, 84], [92, 72], [114, 76], [130, 92], [100, 96], [80, 102]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="4" ry="2.5" fill="#fff7d6"/>`).join("")}`; } },
  hotdog: { top: [[56, 120], [78, 118], [100, 117], [122, 118], [144, 120]], draw: c => { const bun = c || "#e8a64e";
    // The back of the bun, the sausage lying in it, then the front of the bun.
    return `<rect x="30" y="98" width="140" height="50" rx="25" fill="${shade(bun, .85)}" ${L()}/>
      <rect x="22" y="112" width="156" height="26" rx="13" fill="#c0503a" ${L()}/>
      <path d="M38,124 q8,-8 16,0 t16,0 t16,0 t16,0 t16,0 t16,0 t16,0 t16,0" fill="none" stroke="#ffd34a" stroke-width="5" stroke-linecap="round"/>
      <path d="M30,130 q70,26 140,0 q0,40 -70,40 q-70,0 -70,-40Z" fill="${bun}" ${L()}/>`; } },
  pancakes: { dy: 6, top: [[72, 86], [92, 80], [112, 80], [130, 88], [100, 92]], draw: c => { const syrup = c || "#b8651e";
    const cake = y => `<ellipse cx="100" cy="${y}" rx="62" ry="16" fill="#e8b46a" ${L()}/><ellipse cx="100" cy="${y - 4}" rx="58" ry="12" fill="#f2c98a"/>`;
    return cake(148) + cake(130) + cake(112) + cake(94) +
      `<path d="M46,90 q0,-14 54,-14 q54,0 54,14 q-2,10 -8,2 q-4,22 -10,0 q-8,8 -14,2 q-6,18 -12,0 q-10,8 -20,2 q-6,14 -10,-2 q-10,6 -16,0 q-4,10 -10,-2Z" fill="${syrup}" opacity=".92" ${L("#2a2550", 3)}/>
      <rect x="88" y="72" width="22" height="12" rx="3" fill="#fff3a0" ${L("#2a2550", 3)}/>`; } },
  fruit: { dy: 8, top: [[70, 80], [92, 70], [114, 72], [132, 82], [100, 86]], draw: c => { const bowl = c || "#7ec8f2";
    return `<circle cx="74" cy="94" r="20" fill="#e04848" ${L()}/><path d="M74,74 q2,-8 8,-10" fill="none" ${L()}/>
      <circle cx="126" cy="94" r="19" fill="#ff9a3c" ${L()}/><path d="M86,96 q20,-50 50,-34 q-6,6 -14,4 q-20,4 -30,34Z" fill="#ffe266" ${L()}/>
      ${[[100, 84], [110, 92], [92, 94], [102, 100]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="#8a4ac8" ${L("#2a2550", 3)}/>`).join("")}
      <path d="M36,104 h128 q-6,56 -64,58 q-58,-2 -64,-58Z" fill="${bowl}" ${L()}/><path d="M48,118 q52,14 104,0" fill="none" stroke="#fff" stroke-width="4" opacity=".6"/>`; } },
};
// Toppings, drawn at the food's topping spots.
const TOPS = {
  sprinkles: s => s.flatMap(([x, y], i) => [0, 1, 2].map(j => `<rect x="${x - 5 + j * 6 - 3}" y="${y - 3 + (j % 2) * 5}" width="8" height="3" rx="1.5" fill="${["#ff6b8a", "#2ee6c5", "#ffd54a", "#a78bfa", "#fff"][(i + j) % 5]}" transform="rotate(${(i * 47 + j * 70) % 180} ${x} ${y})"/>`)).join(""),
  cherries: s => [s[1], s[Math.floor(s.length / 2)], s[s.length - 2]].map(([x, y]) => `<path d="M${x},${y - 8} q4,-14 12,-16" fill="none" ${L("#3f7a2a", 3)}/><circle cx="${x}" cy="${y}" r="9" fill="#d81f3a" ${L()}/><circle cx="${x - 3}" cy="${y - 3}" r="2.5" fill="#fff" opacity=".8"/>`).join(""),
  strawberries: s => s.filter((_, i) => i % 2 === 0).map(([x, y]) => `<path d="M${x - 8},${y - 4} q8,22 16,0 q-8,-6 -16,0Z" fill="#ff4a5a" ${L("#2a2550", 2.5)}/><path d="M${x - 6},${y - 5} l3,-5 l3,4 l3,-4 l3,5" fill="#3fb95a" ${L("#2a2550", 2)}/>`).join(""),
  chocchips: s => s.flatMap(([x, y], i) => [[-6, 0], [6, 2]].map(([dx, dy]) => `<path d="M${x + dx - 4},${y + dy + 3} q4,-10 8,0Z" fill="#5a3218"/>`)).join(""),
  sweets: s => s.map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="6.5" ry="4.5" fill="${["#ff6b8a", "#2ee6c5", "#ffd54a", "#a78bfa", "#ff9a3c", "#3b82f6"][i % 6]}" ${L("#2a2550", 2)}/>`).join(""),
  candles: s => [s[1], s[Math.floor(s.length / 2)], s[s.length - 2]].map(([x, y], i) => `<rect x="${x - 4}" y="${y - 30}" width="8" height="30" rx="2" fill="${["#7ec8f2", "#ffd54a", "#ff8fb8"][i]}" ${L("#2a2550", 2.5)}/><path d="M${x},${y - 32} q-6,-8 0,-16 q6,8 0,16Z" fill="#ffb02e" class="flame"/>`).join(""),
  stars: s => s.map(([x, y], i) => `<path d="M${x},${y - 7} l2,5 l6,1 l-4,4 l1,6 l-5,-3 l-5,3 l1,-6 l-4,-4 l6,-1Z" fill="#ffd54a" ${L("#2a2550", 1.5)}/>`).join(""),
  cream: s => [s[1], s[Math.floor(s.length / 2)], s[s.length - 2]].map(([x, y]) => `<path d="M${x - 12},${y + 2} q0,-10 12,-10 q-6,-6 0,-12 q6,6 0,12 q12,0 12,10Z" fill="#fff" ${L("#2a2550", 2.5)}/>`).join(""),
};
// A whole food, with its plate (an ice cream gets a holder instead), as an <svg>.
function foodArt(p, size = "100%", full = 1) {
  const F = FOODS[p.food] || FOODS.cake, id = "fg" + (++foodSvgN);
  const c = p.fcolour === "rainbow" ? `url(#${id})` : FCOL[p.fcolour]?.[0] || null;
  const grad = p.fcolour === "rainbow" ? `<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">${RAINBOW.map((r, i) => `<stop offset="${i / (RAINBOW.length - 1)}" stop-color="${r}"/>`).join("")}</linearGradient></defs>` : "";
  const plate = `<ellipse cx="100" cy="174" rx="84" ry="14" fill="#fff" ${L()}/><ellipse cx="100" cy="172" rx="60" ry="8" fill="#e8eef8"/>`;
  return `<svg viewBox="14 18 172 172" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">${grad}${F.sip && full < 1 ? "" : plate}<g transform="${F.sip === "cold" ? "translate(16 27.8) scale(.84)" : `translate(0 ${F.dy || 0})`}">${F.draw(c, full)}${p.ftop !== "none" && TOPS[p.ftop] ? `<g class="ftop">${TOPS[p.ftop](F.top)}</g>` : ""}</g></svg>`;
}
// The option buttons show the food on the stage with that one choice changed.
const FTOP_NAME = { none: "Nothing", sprinkles: "Sprinkles", cherries: "Cherries", strawberries: "Strawberries", chocchips: "Chocolate chips", sweets: "Sweets", candles: "Candles", stars: "Stars", cream: "Cream", marshmallows: "Marshmallows", umbrella: "Umbrella", lemon: "Lemon", choccystick: "Chocolate stick", gummyworm: "Gummy worm" };
function foodThumb(k, v) {
  if (k === "fsize") return sizeWord(v === "big" ? "giant" : v);
  return `<span class="athumb">${foodArt({ ...save.pick, [k]: v })}</span><span class="scenename">${k === "food" ? FOOD_NAME[v] : k === "ftop" ? FTOP_NAME[v] : v === "natural" ? "Its own" : FCOL[v][1]}</span>`;
}
const foodWord = p => (p.fcolour !== "natural" ? FCOL[p.fcolour][1].toLowerCase() + " " : "") + FOOD_NAME[p.food].toLowerCase();

// The café behind: a menu board, a window onto the street, the coffee machine up on its shelf (out of the food's way), and the counter the food stands on.
const CAFE_ART = (() => {
  const cup = (x, y, c) => `<path d="M${x + 24},${y - 18} q12,0 10,8 q-2,7 -12,6" fill="none" stroke="#2a2550" stroke-width="3"/><path d="M${x},${y - 22} h26 v14 q0,8 -8,8 h-10 q-8,0 -8,-8Z" fill="${c}" stroke="#2a2550" stroke-width="2.500"/>`, C = ["#ff8fb8", "#ffd54a", "#2ec4b6", "#a78bfa", "#fff"];
  return `<rect width="560" height="480" fill="#fbe6cf"/>${bits(14, i => `<rect x="${i * 40}" width="20" height="330" fill="#f6d9ba"/>`)}<rect y="236" width="560" height="94" fill="#2ec4b6"/>${bits(8, i => `<rect x="${8 + i * 70}" y="248" width="56" height="72" rx="6" fill="none" stroke="#1d8a80" stroke-width="4"/>`)}<path d="M0,236 H560" stroke="#1d8a80" stroke-width="8"/>
    <path d="M0,16 Q280,60 560,16" fill="none" stroke="#2a2550" stroke-width="3"/>${bits(11, i => { const x = 22 + i * 49, y = 18 + Math.sin((i + .5) / 11 * Math.PI) * 21; return `<path d="M${x},${y} h32 l-16,28Z" fill="${C[i % 5]}" stroke="#2a2550" stroke-width="2.500" stroke-linejoin="round"/>`; })}
    <rect x="28" y="82" width="150" height="122" rx="8" fill="#bfe8fa" stroke="#8a5a36" stroke-width="9"/><path d="M34,176 q34,-26 66,-6 t72,-8 v38 H34Z" fill="#7ccf6a"/><path d="M103,84 V202 M30,142 H176" stroke="#8a5a36" stroke-width="6"/>
    <rect x="212" y="78" width="136" height="136" rx="8" fill="#2a3a36" stroke="#8a5a36" stroke-width="8"/><text x="280" y="106" text-anchor="middle" font-size="20" font-weight="700" font-family="Segoe UI, Arial, sans-serif" fill="#fff">TODAY</text>${["🍰 Cake", "☕ Hot drinks", "🥤 Cold drinks", "🍕 Pizza"].map((t, i) => `<text x="226" y="${132 + i * 22}" font-size="15" font-weight="700" font-family="Segoe UI, Arial, sans-serif" fill="${C[i]}">${t}</text>`).join("")}
    ${bits(2, i => cup(372 + i * 39, 228, C[i]))}<rect x="362" y="228" width="190" height="12" rx="3" fill="#8a5a36" stroke="#2a2550" stroke-width="3"/>
    <rect y="330" width="560" height="150" fill="#c98a5a"/>${bits(8, i => `<path d="M${i * 80},330 v150" stroke="#a86f44" stroke-width="3"/>`)}
    <g transform="translate(494 228)"><rect x="-44" y="-104" width="98" height="104" rx="8" fill="#d8dee8" stroke="#2a2550" stroke-width="3.500"/><rect x="-44" y="-104" width="98" height="26" rx="8" fill="#e0485a" stroke="#2a2550" stroke-width="3.500"/><circle cx="-24" cy="-91" r="5" fill="#fff"/><circle cx="-8" cy="-91" r="5" fill="#ffd54a"/><path d="M-20,-66 h50 v12 h-16 v10 h-18 v-10 h-16Z" fill="#5a6478" stroke="#2a2550" stroke-width="3"/>${cup(-9, -8, "#fff")}</g>
    <rect x="230" y="398" width="340" height="84" fill="#fff4e0" stroke="#2a2550" stroke-width="3"/><rect x="222" y="388" width="350" height="14" rx="4" fill="#8a5a36" stroke="#2a2550" stroke-width="3"/>${bits(6, i => `<path d="M${262 + i * 56},404 V478" stroke="#ff7ab8" stroke-width="18" opacity=".55"/>`)}`;
})();
const CAFE_BG = `url('data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 480" width="560" height="480">${CAFE_ART}</svg>`)}') center / cover no-repeat`;

// Who can be fed: saved people, pets and trolls (with nobody saved, the person being made in the shops).
const EAT_KINDS = { pid: () => save.people, petid: () => save.pets, monid: () => save.monsters, alienid: () => save.aliens || [], droidid: () => save.droids || [], oldid: () => save.oldies || [] };
function eaterOf(key = save.feed) {
  const [k, id] = (key || "").split(":"), one = EAT_KINDS[k]?.().find(s => s.id === +id);
  if (one) return { k, one };
  for (const kk in EAT_KINDS) if (EAT_KINDS[kk]().length) return { k: kk, one: EAT_KINDS[kk]()[0] };
  return { k: "pid", one: { name: "You", pick: save.pick } };
}
// The one being fed, standing on the floor to the left, and where their mouth is on the stage.
const EAT_X = 150, EAT_FEET = 462;
function eaterHTML({ k, one }) {
  if (k === "pid") return `<div class="eater" style="left:${EAT_X - 300 * .5}px;top:${EAT_FEET - 690 * .5}px;width:300px;height:360px">` +
    `<div class="chewer"><div style="width:600px;height:720px;transform:scale(.5);transform-origin:0 0">${personArt(one.pick)}</div></div></div>`;
  const z = .58, inner = stageOf(k, one.pick);   // droid.js
  return `<div class="eater" style="left:${EAT_X - 200 * z}px;top:${EAT_FEET - 690 * z}px;width:${400 * z}px;height:${720 * z}px">` +
    `<div class="chewer"><div style="position:absolute;width:400px;height:720px;transform:scale(${z});transform-origin:0 0">${inner}</div></div></div>`;
}
function mouthOf({ k, one }) {
  if (k === "pid") return [EAT_X, EAT_FEET - 395 * .5];
  const z = .58;
  if (k === "monid") { const s = PSIZES[one.pick.msize]; return [EAT_X, EAT_FEET - 190 * s * z]; }
  if (k !== "petid") return [EAT_X, EAT_FEET - (FOLK_FEET - folkSpots(k, one.pick).mouth) * FOLK_K * z];
  const a = 1.5 * PSIZES[one.pick.psize];   // the animal's head is roughly at (150, 80) of its 200 x 200 box
  return [EAT_X + 50 * a * z, EAT_FEET - 110 * a * z];
}

// The stage: the food on the counter; in the Feed tab, the one being fed beside it.
const feeding = () => area === "Food" && AREAS.Food.tabs[tab] === "feed";
let eatTimers = [], eating = false;
function drawFood() {
  const p = save.pick, k = FSIZE_K[p.fsize] || 1;
  $("stage").style.background = CAFE_BG;
  const K = kind();
  $("nametag").textContent = save[K.ed] >= 0 ? K.list[save[K.ed]].name : sipping() ? "New drink" : "New food";
  // The plate stands on the counter top (y = 392), in the same place on every tab, clear of whoever's being fed.
  const S = 230 * k, x = 397, base = 394;
  $("market").innerHTML = (feeding() ? eaterHTML(eaterOf()) : "") +
    `<div id="dish" style="left:${x - S / 2}px;top:${base - S * .99}px;width:${S}px;height:${S}px">${foodArt(p)}</div><div id="eatfx"></div>`;
}
function stopEating() { eatTimers.forEach(clearTimeout); eatTimers = []; eating = false; }
const soon = (ms, f) => eatTimers.push(setTimeout(f, ms));

// The Feed tab: pick who to feed, then feed them.
// Cards of everybody who can be fed (the Ice Cream Parlour uses these too).
function eaterCards(E) {
  const on = (k, id) => E.k === k && E.one.id === id ? " on" : "";
  const cards = (list, k, word) => list.map(s => `<button class="card${on(k, s.id)}" data-eat="${k}:${s.id}">${cardPic(word, s.pick)}<div class="nm">${esc(whoName(s))}</div></button>`).join("");
  const part = (title, list, k, word) => list.length ? `<h3>${title}</h3><div class="gallery">${cards(list, k, word)}</div>` : "";
  return part("People", save.people, "pid", "person") + part("Pets", save.pets, "petid", "pet") + part("Trolls", save.monsters, "monid", "troll") +
    part("Aliens", EAT_KINDS.alienid(), "alienid", "alien") + part("Droids", EAT_KINDS.droidid(), "droidid", "droid") + part("Old people", EAT_KINDS.oldid(), "oldid", "resident");
}
function feedPanel() {
  const E = eaterOf(), any = anyoneMade();
  return `<div class="brow"><button class="big go" data-feed>${sipping() ? `🥤 Give ${esc(whoName(E.one))} a drink` : `😋 Feed ${esc(whoName(E.one))}`}!</button></div>` +
    (any ? `<p class="ptip">${sipping() ? "Who's thirsty? Tap someone, then give them" : "Who's hungry? Tap someone, then feed them"} the ${esc(foodWord(save.pick))}.</p>` : `<div class="empty">Save some people, pets or trolls first, and you can feed them here. Until then you can feed the person you're making.</div>`) + eaterCards(E);
}
function foodClick(e) {
  const t = e.target.closest("[data-eat],[data-feed]"); if (!t) return false;
  if (t.dataset.eat) { if (eating) return true; save.feed = t.dataset.eat; store(); render(); }
  else feedNow();
  return true;
}
// The food flies to their mouth and goes in a few bites (more for a giant one), then a happy word and hearts.
const BITES = { small: 2, normal: 3, big: 5 };
function feedNow() {
  if (eating || !feeding()) return;
  const dish = $("dish"), E = eaterOf(), [mx, my] = mouthOf(E), r = dish.getBoundingClientRect(), s = $("stage").getBoundingClientRect(), z = 560 / s.width;
  const cx = (r.left - s.left + r.width / 2) * z, cy = (r.top - s.top + r.height / 2) * z, n = BITES[save.pick.fsize] || 3;
  eating = true; const sip = sipping(), tip = i => `translate(${mx - cx + 62}px, ${my - cy - 6}px) scale(.45) rotate(${-24 - i * 9}deg)`;
  dish.style.transition = "transform .6s cubic-bezier(.4, 0, .3, 1.4)";
  dish.style.transform = sip ? tip(0) : `translate(${mx - cx + 40}px, ${my - cy}px) scale(.45)`;
  for (let i = 0; i < n; i++) soon(700 + i * 480, () => {
    dish.querySelector(".ftop")?.remove();   // the first bite takes the topping
    if (sip) { dish.innerHTML = foodArt({ ...save.pick, ftop: "none" }, "100%", 1 - (i + 1) / n); dish.style.transform = tip(i + 1); }
    const art = !sip && dish.querySelector("svg"); if (art) art.style.clipPath = biteClip("%", i + 1, n + 1, -5, 105, 4, 84);
    const chew = $("market").querySelector(".chewer"); if (chew) { chew.classList.remove("chew"); void chew.offsetWidth; chew.classList.add("chew"); }
    eatFx(bits(sip ? 0 : 6, j => `<i class="crumb" style="left:${mx + 20 + (rnd(i * 9 + j) - .5) * 50}px;top:${my + 10}px;animation-delay:${j * .03}s"></i>`) +
      `<b class="nom" style="left:${mx + 30}px;top:${my - 70 - i * 6}px">${(sip ? DK_WORDS : ["NOM!", "MUNCH!", "CHOMP!", "YUM!", "GULP!"])[i % 5]}</b>`, 900);
    chompSound(i);
  });
  soon(700 + n * 480, () => {
    dish.style.transition = "none"; dish.style.opacity = "0";
    const word = sip ? DK_AFTER[E.k] : E.k === "monid" ? "BURP!" : E.k === "petid" ? "YUM YUM!" : E.k === "alienid" ? "ZORPTASTIC!" : E.k === "droidid" ? "BEEP! TASTY!" : E.k === "oldid" ? "JUST LIKE MOTHER MADE!" : "DELICIOUS!";
    eatFx(`<b class="nom big" style="left:${mx - 20}px;top:${my - 190}px">${word}</b>` + bits(8, j => `<i class="heart" style="left:${mx + 40 + rnd(j + 3) * 90}px;top:${my - 30}px;animation-delay:${j * .1}s">💖</i>`), 1800);
    const happy = $("market").querySelector(".chewer"); if (happy) { happy.classList.remove("chew"); void happy.offsetWidth; happy.classList.add("happy"); }
    toast(`😋 ${whoName(E.one)} ${sip ? "drank" : "ate"} the ${foodWord(save.pick)}!`, 2200);
  });
  // Then a fresh one appears on the counter.
  soon(700 + n * 480 + 1800, () => { stopEating(); if (feeding()) { drawFood(); $("dish")?.classList.add("fresh"); } });
}
// Food is always eaten from the top down, each bite right across it, so nothing is ever left floating. What's left after k of n
// bites, as the corners of a shape: x0 to x1 across, top and base the food's own, sloping one way then the other, with toothmarks.
function biteShape(k, n, x0, x1, top, base) {
  const deep = j => top + (base - top) * j / n, lean = k % 2 ? .35 : -.35, L = deep(k - lean), R = deep(k + lean), N = 6;
  return [...Array.from({ length: N * 8 + 1 }, (_, i) => { const t = i / 8 % 1; return [x0 + (x1 - x0) * i / 8 / N, L + (R - L) * i / 8 / N + (base - top) * .28 * t * (1 - t)]; }), [x1, base + 400], [x0, base + 400]];
}
const biteClip = (unit, ...a) => `polygon(${biteShape(...a).map(p => p.map(v => v.toFixed(1) + unit).join(" ")).join(", ")})`;
function eatFx(html, ms) {
  const box = $("eatfx"); if (!box) return;
  const el = document.createElement("div"); el.innerHTML = html; box.append(el);
  soon(ms, () => el.remove());
}
function chompSound(i) {
  try {
    const ac = spellSound.ac = spellSound.ac || new AudioContext(), t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
    o.type = "triangle"; o.frequency.setValueAtTime(180 + (i % 3) * 40, t); o.frequency.exponentialRampToValueAtTime(90, t + .12);
    o.connect(g); g.connect(ac.destination); g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + .14); o.start(t); o.stop(t + .16);
  } catch (e) {}
}
