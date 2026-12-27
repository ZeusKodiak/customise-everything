// The Café's hot and cold drinks (food.js has the food, and does the saving and serving). A drink is a FOODS entry with `sip`: "hot" or "cold", and
// draw(c, full): full is how much is left, 1 to 0. The names here start with dk or DK. The tabs are options.js's FOOD_TABS.
const dkIn = (i, x0 = 70, w = 60, y0 = 74, h = 80) => [x0 + rnd(i * 3 + 1) * w, y0 + rnd(i * 5 + 2) * h];   // somewhere in the glass
// A mug: the drink is seen from above, going down as it's drunk. froth: what floats on it.
function dkMug(liq, full, { mug = "#fff4e0", band = "#e0485a", froth = "" } = {}) {
  const id = "dk" + ++foodSvgN, y = 88 + (1 - full) * 26, k = .62 + .38 * full;
  return `<path d="M142,98 q34,-6 32,22 q-2,28 -38,26" fill="none" ${L("#2a2550", 17)}/><path d="M142,98 q34,-6 32,22 q-2,28 -38,26" fill="none" ${L(mug, 10)}/>
    <path d="M44,86 V138 Q44,172 80,172 H116 Q152,172 152,138 V86Z" fill="${mug}" ${L()}/><path d="M45.500,118 Q98,136 150.500,118 V134 Q98,152 45.500,134Z" fill="${band}"/>
    <ellipse cx="98" cy="86" rx="54" ry="17" fill="#6a5a50" ${L()}/><clipPath id="${id}"><ellipse cx="98" cy="86" rx="52" ry="15"/></clipPath>
    <g clip-path="url(#${id})">${full > .02 ? `<ellipse cx="98" cy="${y}" rx="${54 * k}" ry="${17 * k}" fill="${liq}"/>${full > .5 ? froth : ""}` : ""}</g>
    ${full > .3 ? bits(3, i => `<path class="dksteam" style="animation-delay:${-i * 1.1}s" d="M${76 + i * 22},62 q-9,-9 0,-18 t0,-18" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".7"/>`) : ""}`;
}
// A tall glass you can see through. inside: ice, bubbles and so on, in the drink. over: what's on the top of it.
function dkGlass(liq, full, { inside = "", over = "", straw = "#ff5a7a" } = {}) {
  const id = "dk" + ++foodSvgN, y = 60 + (1 - full) * 108;
  return `<clipPath id="${id}"><path d="M56,50 L68,162 Q69,172 80,172 H120 Q131,172 132,162 L144,50Z"/></clipPath>
    <path d="M56,50 L68,162 Q69,172 80,172 H120 Q131,172 132,162 L144,50Z" fill="#e4f6ff" opacity=".75"/>
    ${straw ? `<path d="M96,150 L122,30 L146,22" fill="none" ${L("#2a2550", 13)}/><path d="M96,150 L122,30 L146,22" fill="none" ${L(straw, 7)}/>` : ""}
    <g clip-path="url(#${id})">${full > .02 ? `<rect x="50" y="${y}" width="100" height="120" fill="${liq}" opacity=".9"/><ellipse cx="100" cy="${y}" rx="46" ry="7" fill="${liq}"/><ellipse cx="100" cy="${y}" rx="46" ry="7" fill="#fff" opacity=".35"/><g transform="translate(0 ${(1 - full) * 70})">${full > .25 ? inside : ""}</g>` : ""}</g>
    <path d="M56,50 L68,162 Q69,172 80,172 H120 Q131,172 132,162 L144,50" fill="none" ${L()}/><ellipse cx="100" cy="50" rx="44" ry="8" fill="none" ${L()}/><path d="M70,68 L78,146" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".75"/>${full > .7 ? over : ""}`;
}
const dkIce = bits(4, i => { const [x, y] = [[78, 76], [106, 70], [92, 100], [116, 98]][i]; return `<rect x="${x - 11}" y="${y - 11}" width="22" height="22" rx="5" fill="#fff" opacity=".6" stroke="#9adcf8" stroke-width="3" transform="rotate(${i * 25 - 20} ${x} ${y})"/>`; });
const dkFizz = bits(14, i => { const [x, y] = dkIn(i); return `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${2 + i % 3}" fill="#fff" opacity=".7"/>`; });
const dkFroth = (c, n = 5) => `<path d="M56,54 ${bits(n, () => `a${(48 / n).toFixed(1)},${(62 / n).toFixed(1)} 0 0 1 ${(88 / n).toFixed(1)},0 `)} Q100,72 56,54Z" fill="${c}" ${L("#2a2550", 3)}/>`;
const DK_HOT = [[68, 86], [84, 80], [106, 80], [126, 86], [90, 93], [108, 93]], DK_COLD = [[66, 52], [82, 46], [100, 44], [118, 47], [134, 53], [100, 54]];
const DRINKS = {
  tea: ["Cup of tea", "hot", (c, f) => dkMug(c || "#c8854a", f, { band: "#3f7be0" }) + `<path d="M58,92 q-6,14 -16,26" fill="none" ${L("#2a2550", 2)}/><rect x="32" y="116" width="19" height="21" rx="3" fill="#fff3b0" ${L("#2a2550", 3)} transform="rotate(8 41 126)"/>`],
  coffee: ["Coffee", "hot", (c, f) => dkMug(c || "#4a2c1a", f, { mug: "#ffd23f", band: "#7a4a2a" })],
  cappuccino: ["Cappuccino", "hot", (c, f) => dkMug(c || "#a8703f", f, { mug: "#2ec4b6", band: "#fff", froth: `<ellipse cx="98" cy="86" rx="42" ry="11.500" fill="#fff6e4"/><path d="M98,94 q-20,-9 -12,-14 q8,-3 12,4 q4,-7 12,-4 q8,5 -12,14Z" fill="#a8703f"/>` })],
  hotchoc: ["Hot chocolate", "hot", (c, f) => dkMug(c || "#6e3d22", f, { mug: "#ff8fb8", band: "#fff", froth: `<ellipse cx="98" cy="86" rx="44" ry="12" fill="#8a5232"/>` })],
  berry: ["Hot blackcurrant", "hot", (c, f) => dkMug(c || "#7a2a6a", f, { mug: "#cfe8ff", band: "#8a4fd6" })],
  milkshake: ["Milkshake", "cold", (c, f) => dkGlass(c || "#ffb3cf", f, { over: dkFroth("#fff") })],
  smoothie: ["Smoothie", "cold", (c, f) => dkGlass(c || "#ff9a3c", f, { straw: "#3fb95a", inside: bits(16, i => { const [x, y] = dkIn(i); return `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="2.500" fill="#7a2a1a"/>`; }) })],
  lemonade: ["Lemonade", "cold", (c, f) => dkGlass(c || "#fff08a", f, { straw: "#3f7be0", inside: dkIce + dkFizz })],
  cola: ["Cola", "cold", (c, f) => dkGlass(c || "#5a2a1a", f, { inside: dkIce + dkFizz, over: dkFroth("#f0d8b8", 6) })],
  juice: ["Orange juice", "cold", (c, f) => dkGlass(c || "#ffab2e", f, { straw: "#fff" }) + `<g transform="translate(58 48)"><circle r="19" fill="#ff9a3c" ${L("#2a2550", 3)}/><circle r="14" fill="#ffd08a"/><path d="M-13,0 H13 M-7,-11 L7,11 M7,-11 L-7,11" ${L("#ff9a3c", 3)}/></g>`],
  slushy: ["Slushy", "cold", (c, f) => dkGlass(c || "#3fb8f0", f, { over: `<path d="M54,54 Q60,16 100,18 Q140,16 146,54 Q100,68 54,54Z" fill="${c || "#3fb8f0"}" ${L()}/>${bits(12, i => `<circle cx="${68 + i * 29 % 66}" cy="${30 + i * 17 % 24}" r="3.500" fill="#fff" opacity=".8"/>`)}<path d="M108,40 L122,30 L146,22" fill="none" ${L("#2a2550", 13)}/><path d="M108,40 L122,30 L146,22" fill="none" ${L("#ff5a7a", 7)}/>` })],
  bubbletea: ["Bubble tea", "cold", (c, f) => dkGlass(c || "#e0b890", f, { straw: "#8a4fd6" }) + (f > .15 ? bits(11, i => `<circle cx="${77 + i % 5 * 11.500 + (i / 5 | 0) % 2 * 5}" cy="${163 - (i / 5 | 0) * 11}" r="6" fill="#3a1f2a" ${L("#2a2550", 1.5)}/>`) : "")],
  potion: ["Bubbling potion", "cold", (c, f) => dkGlass(c || "#7ee03a", f, { straw: "#ffd23f", inside: dkFizz + `<g transform="translate(100 112)"><circle r="15" fill="#fff" ${L("#2a2550", 3)}/><circle cx="3" r="7" fill="#2a2550"/></g>`, over: bits(5, i => `<circle cx="${66 + i * 17}" cy="${46 - i % 2 * 12}" r="${9 + i % 3 * 2}" fill="${c || "#7ee03a"}" ${L("#2a2550", 3)}/>`) })],
};
for (const k in DRINKS) { const [name, sip, draw] = DRINKS[k]; FOOD_NAME[k] = name; FOODS[k] = { sip, draw, top: sip === "hot" ? DK_HOT : DK_COLD }; }
const sipping = (p = save.pick) => !!FOODS[p.food]?.sip;
// More to put on top: made for drinks, but nothing stops you.
const dkAt = (s, n) => n === 1 ? [s[s.length / 2 | 0]] : [s[0], s[s.length / 2 | 0], s[s.length - 2]];
Object.assign(TOPS, {
  marshmallows: s => s.map(([x, y], i) => `<rect x="${x - 8}" y="${y - 8}" width="16" height="13" rx="5" fill="${i % 2 ? "#ffc4dc" : "#fff"}" ${L("#2a2550", 2.5)} transform="rotate(${i * 37 % 50 - 25} ${x} ${y})"/>`).join(""),
  umbrella: s => dkAt(s, 1).map(([x, y]) => `<g transform="translate(${x - 16} ${y}) rotate(-22)"><path d="M0,8 V-44" ${L("#8a5a36", 4)}/><path d="M-32,-30 Q0,-64 32,-30Z" fill="#ff5a7a" ${L("#2a2550", 3)}/><path d="M-12,-30 Q-6,-46 0,-47 Q6,-46 12,-30Z" fill="#ffd54a" ${L("#2a2550", 2)}/></g>`).join(""),
  lemon: s => dkAt(s, 3).map(([x, y], i) => `<g transform="translate(${x} ${y - 4}) rotate(${i * 40})"><circle r="12" fill="#ffd93a" ${L("#2a2550", 2.5)}/><circle r="8" fill="#fff6b0"/><path d="M-8,0 H8 M-4,-7 L4,7 M4,-7 L-4,7" ${L("#ffd93a", 2)}/></g>`).join(""),
  choccystick: s => dkAt(s, 1).map(([x, y]) => `<g transform="translate(${x + 14} ${y + 4}) rotate(18)"><rect x="-8" y="-48" width="16" height="50" rx="4" fill="#7a4a2a" ${L("#2a2550", 3)}/><path d="M-3,-44 V-4 M3,-44 V-4" ${L("#5a3218", 2)}/></g>`).join(""),
  gummyworm: s => dkAt(s, 1).map(([x, y]) => `<path d="M${x - 34},${y + 14} q4,-26 18,-16 t20,-8 t22,2" fill="none" ${L("#2a2550", 14)}/><path d="M${x - 34},${y + 14} q4,-26 18,-16" fill="none" ${L("#5ad84a", 9)}/><path d="M${x - 16},${y - 2} q14,10 20,-8 t22,2" fill="none" ${L("#ff8a3a", 9)}/><circle cx="${x + 23}" cy="${y - 9}" r="2.500" fill="#2a2550"/>`).join(""),
});
// Drinking it: tipped up to their mouth, a glug at a time.
const DK_WORDS = ["GLUG!", "SLURP!", "GULP!", "GLUG!", "SLUUURP!"], DK_AFTER = { pid: "AHHHH!", petid: "LAP LAP!", monid: "BUUURP!", alienid: "GLORPTASTIC!", droidid: "OIL CHANGE!", oldid: "OOH, LOVELY!" };
// The Café on the High Street: striped awning, a big cup on the roof that steams, and tables outside.
BUILDING_ART.cafe = () => {
  const wall = bc("cafe", "wall", "#2ec4b6"), roof = bc("cafe", "roof", "#1d8a80");
  return `<rect x="-150" y="-190" width="300" height="190" fill="${wall}" ${ol()}/><rect x="-162" y="-214" width="324" height="28" rx="6" fill="${roof}" ${ol()}/>
    <g transform="translate(0 -214)"><path d="M40,-52 q30,-4 26,18 q-4,20 -34,16" fill="none" stroke="#2a2550" stroke-width="16"/><path d="M40,-52 q30,-4 26,18 q-4,20 -34,16" fill="none" stroke="#fff4e0" stroke-width="8"/><path d="M-46,-66 H46 Q48,0 14,0 H-14 Q-48,0 -46,-66Z" fill="#fff4e0" ${ol()}/><path d="M-45,-44 Q0,-32 45,-44 L42,-28 Q0,-16 -42,-28Z" fill="#e0485a"/><ellipse cy="-66" rx="46" ry="11" fill="#6e3d22" ${ol()}/>${bits(3, i => `<path class="dksteam" style="animation-delay:${-i * 1.1}s" d="M${-18 + i * 18},-84 q-9,-9 0,-18 t0,-18" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".8"/>`)}</g>
    <rect x="-62" y="-182" width="124" height="36" rx="8" fill="${roof}" ${ol(undefined, 3)}/><text y="-156" text-anchor="middle" font-size="24" font-weight="900" fill="#fff" letter-spacing="2">CAFÉ</text>
    ${[-134, 50].map(x => `<rect x="${x}" y="-108" width="84" height="72" rx="5" fill="#ffe9b0" ${ol()}/><path d="M${x + 12},-40 v-22 h22 v22 M${x + 50},-40 q-2,-22 12,-22 q14,0 12,22" fill="#e0a35a" ${ol(undefined, 3)}/>`).join("")}
    ${[-142, 42].map(x => bits(5, i => `<path d="M${x + i * 20},-132 h20 v18 a10,9 0 0 1 -20,0Z" fill="${i % 2 ? "#fff" : "#ff7ab8"}" ${ol(undefined, 3)}/>`)).join("")}
    ${doorArt(52, 104, "#fff4e0")}<rect x="-16" y="-92" width="32" height="40" rx="4" fill="#cfeefa" ${ol(undefined, 3)}/>
    <g transform="translate(-112 0)"><path d="M0,0 V-66" stroke="#6b7080" stroke-width="5"/><path d="M-44,-60 Q0,-104 44,-60Z" fill="#ffd54a" ${ol(undefined, 3)}/><rect x="-26" y="-28" width="52" height="7" rx="3" fill="#fff" ${ol(undefined, 2)}/><path d="M-14,-29 v-12 h12 v12Z" fill="#ff8fb8" ${ol(undefined, 2)}/></g>`;
};
