// Customising the town: the season (ground and trees), the paths, the time of day, the town's features, and each
// building's walls, roof and an extra. Saved in save.town: { season, paths, time, f: { lamps, lake, bridge, woods },
// b: { [building id]: { wall, roof, extra } }, found: [secret ids] }. The features' drawings are in townplan.js.
// town.js draws with these; this file holds the choices, their drawings and the 🎨 panel over the map.
save.town = save.town || {};
save.town.b = save.town.b || {};
let townEdit = false, townSel = null;   // customising the town; the building whose pop-up is open

const BCOLOURS = { red: "#e04848", orange: "#ff9a3c", yellow: "#ffd54a", green: "#3fae5a", teal: "#2ee6c5", blue: "#3f7be0",
  purple: "#8a4fd6", pink: "#ff7ab8", white: "#f4f1ea", grey: "#8a8f9a", brown: "#8a5a36", black: "#2a2a33" };

// Seasons: the ground, the lake and the trees. `sea` is for when the lake is frozen: the sea never is. Desert and Candy Land have their own plants instead of trees.
const SEASONS = {
  summer: { name: "Summer", icon: "🌳", ground: "#7cc76a", blot: "#8fd17a", lake: ["#5fb6e6", "#4a9acb"], leaf: ["#3f9a4a", "#4aab55", "#358a40"], pine: "#2f6b4a", bush: ["#4aab55", "#5cbf5c"], dots: ["#ff6b8a", "#fff"] },
  spring: { name: "Spring", icon: "🌸", ground: "#8fd67a", blot: "#a6e08e", lake: ["#6cc4ee", "#4a9acb"], leaf: ["#f7a8c8", "#fbc4da", "#e88ab0"], pine: "#3f8a5a", bush: ["#6cc56c", "#7fd47a"], dots: ["#fff", "#ffd54a"] },
  autumn: { name: "Autumn", icon: "🍂", ground: "#a9b85a", blot: "#c2b862", lake: ["#5fa6c6", "#4a8aab"], leaf: ["#e07a2a", "#f0a03a", "#c8502a"], pine: "#4a6b3a", bush: ["#c98a3a", "#d9a04a"], dots: ["#ffd54a", "#e04848"] },
  winter: { name: "Winter", icon: "❄️", ground: "#eef4fa", blot: "#ffffff", lake: ["#cbe8f7", "#8fc2df"], sea: ["#4a9cc8", "#3a80aa"], leaf: ["#dce8f2", "#ffffff", "#c4d6e6"], pine: "#3a6b5a", snow: true, bush: ["#e4eef6", "#f4f8fc"], dots: ["#e04848", "#e04848"] },
  desert: { name: "Desert", icon: "🌵", ground: "#e6c98a", blot: "#f0d9a0", lake: ["#5fc6d6", "#3fa6b6"], plants: (x, y, r, sc) =>
    r < .45 ? `<g transform="translate(${x} ${y}) scale(${sc})"><ellipse cx="0" cy="2" rx="24" ry="7" fill="#0002"/><path d="M-9,-38 h-14 v-22 M9,-50 h14 v-18" stroke="#3f9a5a" stroke-width="12" stroke-linecap="round" fill="none"/><rect x="-10" y="-84" width="20" height="86" rx="10" fill="#3f9a5a"/><path d="M0,-78 v70" stroke="#2f7a46" stroke-width="2"/></g>`
    : r < .8 ? `<g transform="translate(${x} ${y}) scale(${sc})"><ellipse cx="0" cy="2" rx="28" ry="8" fill="#0002"/><path d="M0,0 q-6,-50 8,-100" stroke="#8a5a36" stroke-width="10" fill="none" stroke-linecap="round"/>${[-150, -110, -60, -20, 20].map(a => `<ellipse cx="${(8 + Math.cos(a * Math.PI / 180) * 26).toFixed(0)}" cy="${(-100 + Math.sin(a * Math.PI / 180) * 14).toFixed(0)}" rx="28" ry="9" transform="rotate(${a + 90 > 90 ? a : a} ${(8 + Math.cos(a * Math.PI / 180) * 26).toFixed(0)} ${(-100 + Math.sin(a * Math.PI / 180) * 14).toFixed(0)})" fill="#3f9a4a"/>`).join("")}</g>`
    : `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="0" rx="24" ry="13" fill="#b89a6a"/><ellipse cx="-6" cy="-5" rx="12" ry="7" fill="#cdb07c"/></g>` },
  christmas: { name: "Christmas", icon: "🎄", ground: "#eef4fa", blot: "#ffffff", lake: ["#cbe8f7", "#8fc2df"], sea: ["#4a9cc8", "#3a80aa"], leaf: ["#dce8f2", "#ffffff", "#c4d6e6"], pine: "#2f6b4a", snow: true, xmas: true, bush: ["#e4eef6", "#f4f8fc"], dots: ["#e04848", "#ffd54a"], plants: xmasPlant },
  candy: { name: "Candy Land", icon: "🍭", ground: "#f7b8d8", blot: "#fbd0e6", lake: ["#c79af0", "#a37ad6"], plants: (x, y, r, sc) => {
    const c = ["#ff6b8a", "#2ee6c5", "#ffd54a", "#a78bfa", "#ff9a3c"][Math.floor(r * 50) % 5];
    return r < .45 ? `<g transform="translate(${x} ${y}) scale(${sc})"><ellipse cx="0" cy="2" rx="22" ry="7" fill="#0002"/><rect x="-4" y="-70" width="8" height="72" rx="3" fill="#fff"/><circle cx="0" cy="-90" r="30" fill="${c}"/><path d="M0,-90 m-18,0 a18,18 0 1,1 18,18 a12,12 0 1,1 -12,-12 a6,6 0 1,1 6,6" stroke="#fff" stroke-width="5" fill="none"/></g>`
      : r < .8 ? `<g transform="translate(${x} ${y}) scale(${sc})"><ellipse cx="0" cy="2" rx="26" ry="8" fill="#0002"/><path d="M-26,0 q0,-46 26,-46 q26,0 26,46Z" fill="${c}"/><path d="M-12,-30 q6,-8 14,-8" stroke="#fff8" stroke-width="5" fill="none" stroke-linecap="round"/>${[[-12, -14], [8, -22], [14, -8], [-4, -34]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="2.5" fill="#fff"/>`).join("")}</g>`
      : `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="0" rx="14" ry="9" fill="${c}"/><path d="M-14,0 l-8,-6 v12Z M14,0 l8,-6 v12Z" fill="${c}"/></g>`; } },
};
// Christmas: winter's snow, with decorated trees, snowmen, presents and candy canes instead of trees; snow falling
// over the map (#mwweather's .mww-xsnow), lights and a wreath on every building with no extra of its own, and a big
// tree in the square (townplan.js's squareMiddle).
const XMAS_C = ["#e04848", "#ffd54a", "#3f7be0", "#ff9a3c", "#f4f1ea", "#8a4fd6"];
const xmasTree = (x, y, sc, k = 0) => `<g transform="translate(${x} ${y}) scale(${sc})"><ellipse cx="0" cy="2" rx="34" ry="10" fill="#0002"/><rect x="-7" y="-16" width="14" height="18" fill="#6b4426"/><polygon points="-38,-12 0,-62 38,-12" fill="#2f6b4a"/><polygon points="-30,-40 0,-88 30,-40" fill="#357a52"/><polygon points="-20,-66 0,-108 20,-66" fill="#3a8a5a"/>
  <path d="M-32,-18 Q0,-6 30,-26 M-24,-46 Q0,-36 24,-52 M-14,-72 Q2,-64 14,-78" stroke="#ffd54a" stroke-width="3" fill="none"/>${[[-22, -20], [14, -24], [-4, -44], [18, -48], [-14, -60], [6, -80], [-28, -16], [26, -16]].map(([a, b], i) => `<circle cx="${a}" cy="${b}" r="4.5" fill="${XMAS_C[(i + k) % 6]}" stroke="#1b1848" stroke-width="1"/>`).join("")}
  <path d="M0,-122 l4,9 l10,1 l-8,6 l3,10 l-9,-5 l-9,5 l3,-10 l-8,-6 l10,-1Z" fill="#ffd54a" stroke="#c88a1a" stroke-width="1.5"/></g>`;
function xmasPlant(x, y, r, sc) {
  const k = Math.floor(r * 60);
  if (r < .58) return xmasTree(x, y, sc, k);
  if (r < .72) return `<g transform="translate(${x} ${y}) scale(${sc})"><ellipse cx="0" cy="2" rx="30" ry="9" fill="#0002"/><circle cx="0" cy="-24" r="26" fill="#fff" stroke="#b8c8d8" stroke-width="2"/><circle cx="0" cy="-62" r="18" fill="#fff" stroke="#b8c8d8" stroke-width="2"/>
    <circle cx="-6" cy="-66" r="2.6" fill="#1b1848"/><circle cx="6" cy="-66" r="2.6" fill="#1b1848"/><path d="M0,-60 l12,3 l-12,3Z" fill="#ff7a1a"/><path d="M-16,-46 q16,8 32,0 v7 q-16,8 -32,0Z" fill="${XMAS_C[k % 3]}"/><circle cx="0" cy="-30" r="2.6" fill="#1b1848"/><circle cx="0" cy="-18" r="2.6" fill="#1b1848"/>
    <rect x="-14" y="-92" width="28" height="16" rx="2" fill="#1b1848"/><rect x="-20" y="-78" width="40" height="5" rx="2" fill="#1b1848"/><path d="M-24,-30 l-22,-16 M24,-30 l22,-18" stroke="#6b4426" stroke-width="4" stroke-linecap="round"/></g>`;
  if (r < .86) return `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="2" rx="34" ry="9" fill="#0002"/>${[[-14, 0, 26, 22, 0], [12, 0, 22, 28, 1], [-2, -22, 20, 18, 2]].map(([a, b, w, h, i]) => { const c = XMAS_C[(k + i) % 6], d = XMAS_C[(k + i + 2) % 6];
    return `<rect x="${a - w / 2}" y="${b - h}" width="${w}" height="${h}" rx="2" fill="${c}" stroke="#1b1848" stroke-width="1.5"/><path d="M${a},${b - h} v${h} M${a - w / 2},${b - h / 2} h${w}" stroke="${d}" stroke-width="3"/>`; }).join("")}</g>`;
  return `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="2" rx="14" ry="5" fill="#0002"/><path d="M0,0 V-50 Q0,-64 -12,-64 Q-22,-64 -22,-54" stroke="#e04848" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M0,0 V-50 Q0,-64 -12,-64 Q-22,-64 -22,-54" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round" stroke-dasharray="6 6"/></g>`;
}
// Paths: an edge colour and a middle colour, and lines across for stones and bricks. The rainbow path is all stripes.
const PATHS = {
  sand: { name: "Sandy", edge: "#d4bf8a", fill: "#ead9ac" },
  stone: { name: "Stone", edge: "#7d828e", fill: "#b4b9c4", lines: ["#8d929e", "3 24"] },
  brick: { name: "Brick", edge: "#8a3f30", fill: "#c8684e", lines: ["#e8c0a8", "3 20"] },
  grass: { name: "Stepping stones", edge: "#6fae5c", fill: "#6fae5c", lines: ["#c9ccd4", "26 22"] },
  rainbow: { name: "Rainbow", rainbow: ["#e04848", "#ff9a3c", "#ffd54a", "#3fae5a", "#3f7be0", "#8a4fd6"] },
};
const TIMES = { day: { name: "Day", icon: "☀️" }, sunset: { name: "Sunset", icon: "🌅" }, night: { name: "Night", icon: "🌙" } };
// Extras for a building. Where to put them comes from each building's shape: half its width, the top of its walls,
// and its highest point (all measured from its front door).
const EXTRAS = { none: { name: "None", icon: "" }, flowers: { name: "Flowers", icon: "🌷" }, lights: { name: "Lights", icon: "💡" },
  flag: { name: "Flag", icon: "🚩" }, balloons: { name: "Balloons", icon: "🎈" }, sparkles: { name: "Sparkles", icon: "✨" } };
const BSHAPE = { pets: [140, -226, 0, -226], troll: [140, -250, 18, -276],
  wizard: [60, -300, 0, -460], get hero() { return hqShape(); }, party: [160, -120, 0, -310], market: [180, -200, 0, -252], cafe: [150, -190, 0, -292], lab: [170, -232, 0, -328], hypno: [170, -218, 0, -322], chapel: [136, -200, 0, -440],
  rocket: [150, -92, -134, -580], cinema: [150, -210, 0, -290], hall: [190, -230, 0, -410],
  castle: [270, -150, 0, -420], library: [145, -230, 0, -292],
  bakery: [152, -190, 0, -378], toys: [145, -220, 0, -290], oldies: [160, -180, 0, -290], ices: [150, -186, 0, -344], records: [148, -210, 0, -338], school: [205, -190, 0, -385], boat: [112, -126, 0, -206], clothes: [152, -226, 0, -336], playground: [190, -200, 0, -244], square: [186, -150, 0, -236], farm: [172, -170, 0, -324], games: [140, -210, 0, -326] };
for (const h of HOUSES) Object.defineProperty(BSHAPE, h.id, { enumerable: true, get: () => hoShape(h.id) });   // a house's shape goes with the kind of house chosen (houses.js)

function extraArt(id) {
  const ex = save.town.b[id]?.extra, [w, top, px, py] = BSHAPE[id];
  const C = ["#ff6b8a", "#ffd54a", "#2ee6c5", "#a78bfa", "#ff9a3c"];
  if (id === "square" || id === "farm") return "";
  if (ex === "flowers") return [-1, 1].map(s => `<g transform="translate(${s * (w - 26)} 0)"><rect x="-26" y="-22" width="52" height="24" rx="4" fill="#a0522d" ${ol("#2a2550", 3)}/>` +
    [-14, 0, 14].map((x, i) => `<path d="M${x},-22 v-18" stroke="#3f9a4a" stroke-width="4"/>${[0, 72, 144, 216, 288].map(a => `<circle cx="${(x + Math.cos(a * Math.PI / 180) * 6).toFixed(1)}" cy="${(-44 + Math.sin(a * Math.PI / 180) * 6).toFixed(1)}" r="5" fill="${C[(i + (s > 0 ? 2 : 0)) % 5]}"/>`).join("")}<circle cx="${x}" cy="-44" r="3.5" fill="#fff3b0"/>`).join("") + `</g>`).join("");
  if (ex === "lights") { const n = Math.max(6, Math.round(w / 22)), sag = i => Math.sin(i / n * Math.PI) * 18;
    return `<path d="M${-w},${top + 8} Q0,${top + 44} ${w},${top + 8}" fill="none" stroke="#2a2550" stroke-width="3"/>` +
      Array.from({ length: n + 1 }, (_, i) => { const x = -w + 2 * w * i / n, y = top + 8 + sag(i) * 1.0;
        return `<circle cx="${x.toFixed(0)}" cy="${(y + 9).toFixed(0)}" r="7" fill="${C[i % 5]}" stroke="#2a2550" stroke-width="2"/><circle cx="${x.toFixed(0)}" cy="${(y + 9).toFixed(0)}" r="14" fill="${C[i % 5]}" opacity=".3"/>`; }).join(""); }
  if (ex === "flag" && id === "hero") return "";   // it flies from the roof, behind whatever's on it (heroes.js)
  if (ex === "flag") { const c = bc(id, "roof", "#e04848");
    return `<path d="M${px},${py} v-80" stroke="#2a2550" stroke-width="6" stroke-linecap="round"/><path d="M${px + 3},${py - 80} q30,-12 60,4 q-6,16 0,32 q-30,-14 -60,-4Z" fill="${c}" ${ol("#2a2550", 3)}/>` +
      `<circle cx="${px}" cy="${py - 84}" r="6" fill="#ffd54a" ${ol("#2a2550", 2)}/>`; }
  if (ex === "balloons") return `<g transform="translate(${w + 24} 0)">` + [[-24, top - 10, 0], [0, top - 40, 1], [22, top - 6, 2]].map(([x, y, i]) =>
    `<path d="M0,-6 Q${x / 2},${(y - 6) / 2} ${x},${y + 30}" stroke="#555" stroke-width="2" fill="none"/><ellipse cx="${x}" cy="${y}" rx="24" ry="30" fill="${C[i * 2 % 5]}" ${ol("#2a2550", 3)}/><ellipse cx="${x - 8}" cy="${y - 10}" rx="6" ry="9" fill="#fff8"/>`).join("") +
    `<circle cx="0" cy="-6" r="4" fill="#2a2550"/></g>`;
  if (ex === "sparkles") return [[-w - 30, top + 20, 18], [w + 30, top - 10, 22], [px - 60, py - 30, 14], [px + 70, py + 10, 16], [-w + 10, -60, 12], [w - 4, -110, 13]].map(([x, y, r]) =>
    `<path d="M${x},${y - r} Q${x},${y} ${x + r},${y} Q${x},${y} ${x},${y + r} Q${x},${y} ${x - r},${y} Q${x},${y} ${x},${y - r}Z" fill="#ffe58a" stroke="#e8b931" stroke-width="2"/>`).join("");
  if (SEASONS[save.town.season]?.xmas) { const n = Math.max(6, Math.round(w / 22));   // Christmas: lights along the walls' top and a wreath over the door
    return `<path d="M${-w},${top + 8} Q0,${top + 30} ${w},${top + 8}" fill="none" stroke="#1b4a2a" stroke-width="3"/>` + Array.from({ length: n + 1 }, (_, i) => { const x = -w + 2 * w * i / n, y = top + 8 + Math.sin(i / n * Math.PI) * 11 + 6;
      return `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="6" fill="${XMAS_C[i % 4]}" class="xlit" style="animation-delay:${(i % 3) * .4}s"/>`; }).join("") +
      `<g transform="translate(0 -96)"><circle r="20" fill="none" stroke="#2f6b4a" stroke-width="11"/><circle r="20" fill="none" stroke="#3f8a5a" stroke-width="5" stroke-dasharray="4 6"/>${[0, 1, 2, 3, 4, 5].map(i => `<circle cx="${(Math.cos(i) * 20).toFixed(1)}" cy="${(Math.sin(i) * 20).toFixed(1)}" r="3" fill="#e04848"/>`).join("")}<path d="M-8,18 l8,-6 l8,6 l-4,10 M0,12 l-4,16" fill="#e04848" stroke="#b02a2a" stroke-width="2"/></g>`; }
  return "";
}
// The roads, each [d, width]: every road's edge first, then every road's middle, so where they meet they join up.
function pathArt(roads, P) {
  const layers = P.rainbow ? P.rainbow.map((c, i) => [c, 1.08 - i * .17]) : [[P.edge, 1], [P.fill, .82]];
  return layers.map(([c, k]) => roads.map(([d, w]) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${Math.round(w * k)}" stroke-linecap="round" stroke-linejoin="round"/>`).join("")).join("") +
    (P.lines ? roads.map(([d, w]) => `<path d="${d}" fill="none" stroke="${P.lines[0]}" stroke-width="${Math.round(w * (P.edge === P.fill ? .52 : .77))}" stroke-dasharray="${P.lines[1]}"/>`).join("") : "");
}
// Sunset turns everything orange; at night it goes dark blue, with light spilling from each building's door.
function timeArt(t) {
  // The tint lies over the whole map, so it lets taps through to the buildings under it (pointer-events none).
  if (t === "sunset") return `<rect width="${TOWN_W}" height="${TOWN_H}" fill="#ff9a5a" opacity=".42" style="mix-blend-mode:multiply" pointer-events="none"/>`;
  if (t !== "night") return "";
  return `<g pointer-events="none"><defs><radialGradient id="nglow"><stop offset="0" stop-color="#ffd27a" stop-opacity=".75"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient></defs>
    <rect width="${TOWN_W}" height="${TOWN_H}" fill="#2a3a9a" opacity=".72" style="mix-blend-mode:multiply"/>
    <g style="mix-blend-mode:screen">${townLights().map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${Math.round(r * .75)}" fill="url(#nglow)"/>`).join("")}${beamArt()}</g></g>`;
}

// The 🎨 panel over the map holds the map's own choices. While it's open, tapping a building opens that building's
// own choices in a pop-up beside it on the map (buildingPopup).
const tbtn = (attr, on, inner, cls = "", style = "") => `<button class="tbtn ${cls}${on ? " on" : ""}" ${attr}${style ? ` style="${style}"` : ""}>${inner}</button>`;
function townPanel() {
  const T = save.town;
  return `<div class="tp-head"><b>🎨 Customise the town</b><button class="big go" data-tdone>Done</button></div><div class="tp-body">` +
    `<p class="tp-tip tp-first">Tap a building on the map to change how it looks.</p>` +
    `<h3>Season</h3><div class="tp-row">` + Object.entries(SEASONS).map(([k, s]) => tbtn(`data-ts="season:${k}"`, T.season === k, `<span class="tpic" style="background:${s.ground}">${s.icon}</span>${s.name}`, "tbig")).join("") + `</div>` +
    `<h3>Paths</h3><div class="tp-row">` + Object.entries(PATHS).map(([k, p]) => tbtn(`data-ts="paths:${k}"`, T.paths === k,
      `<span class="tpic" style="background:${p.rainbow ? `linear-gradient(${p.rainbow.join(",")})` : `repeating-linear-gradient(90deg, ${p.fill} 0 10px, ${p.lines ? p.lines[0] : p.fill} 10px 13px)`};border-color:${p.edge || "#fff"}"></span>${p.name}`, "tbig")).join("") + `</div>` +
    `<h3>Time of day</h3><div class="tp-row">` + Object.entries(TIMES).map(([k, t]) => tbtn(`data-ts="time:${k}"`, T.time === k, `<span class="tpic">${t.icon}</span>${t.name}`, "tbig")).join("") + `</div>` +
    Object.entries(FEATURES).map(([f, [title, list]]) => `<h3>${title}</h3><div class="tp-row">` +
      Object.entries(list).map(([k, o]) => tbtn(`data-tf="${f}:${k}"`, T.f[f] === k, `<span class="tpic">${o.icon}</span>${o.name}`, "tbig tsmall")).join("") + `</div>`).join("") + `</div>`;
}
$("townEditBtn").onclick = () => { townEdit = true; townSel = null; drawTown(true); };
$("townpanel").addEventListener("pointerdown", e => e.stopPropagation());
$("townpanel").onclick = e => {
  const t = e.target.closest("button"); if (!t) return;
  if ("tdone" in t.dataset) { townEdit = false; townSel = null; }
  else if (world === "monster") return monsterWorldClick(t);   // monstercustom.js
  else if (world === "ocean") return oceanPanelClick(t);   // oceancustom.js
  else if (t.dataset.ts) { const [k, v] = t.dataset.ts.split(":"); if (k === "season" && v === "christmas" && save.town.season !== v) save.square.mid = "xmas"; save.town[k] = v; store(); }   // Christmas puts up the tree; it can still be changed
  else if (t.dataset.tf) { const [k, v] = t.dataset.tf.split(":"); save.town.f[k] = v; store(); }
  drawTown(true);
};

// A building's pop-up on the map, beside it (on its left if there's no room on its right): walls, roof, extra.
const POP_W = 400;
const popupLeft = b => b.x + 200 + POP_W < TOWN_W ? b.x + 200 : b.x - 200 - POP_W;
function buildingPopup(id) {
  const b = BUILDINGS.find(b => b.id === id), mine = save.town.b[id] || {};
  const colours = (part, label) => `<h3>${label}</h3><div class="tp-row">` + tbtn(`data-tb="${part}:"`, !mine[part], "Normal", "tnorm") +
    Object.entries(BCOLOURS).map(([k, c]) => tbtn(`data-tb="${part}:${k}" title="${k}"`, mine[part] === k, "", "tsw", "background:" + c)).join("") + `</div>`;
  const roof = id === "hero" ? "Second colour" : id === "pets" ? "Awning" : "Roof";
  return `<div id="bpop" style="left:${popupLeft(b)}px;top:${b.y - 480}px;width:${POP_W}px">` +
    `<div class="tp-head"><b>${b.icon} ${esc(b.name)}</b><button class="tbtn" data-tclose title="Close">✕</button></div>` +
    colours("wall", "Walls") + colours("roof", roof) +
    `<h3>Extra</h3><div class="tp-row">` + Object.entries(EXTRAS).map(([k, e]) => tbtn(`data-tb="extra:${k === "none" ? "" : k}"`, (mine.extra || "none") === k, `<span class="tpic">${e.icon}</span>${e.name}`, "tbig tsmall")).join("") + `</div></div>`;
}
// Picks a building (or none) while customising, and brings it and its pop-up into view.
function pickBuilding(id) {
  if (houseOf(id)) { remark(`🏡 To change how ${houseName(id)} looks, go in and choose Outside.`, 3200); id = null; }
  if (id === "square") { remark(`⛲ To change ${tqName()}, press Done, then go in.`, 3200); id = null; }
  if (id === "farm") { remark(`🚜 To change ${fmName()}, press Done, then go in.`, 3200); id = null; }
  if (!BUILDINGS.some(b => b.id === id)) id = null;   // a quest's building can't be customised
  townSel = id;
  drawTown(true);
  if (!id) return;
  const el = $("townmap"), b = BUILDINGS.find(b => b.id === id), l = popupLeft(b);
  const x0 = Math.min(b.x - 200, l), x1 = Math.max(b.x + 200, l + POP_W), seen = el.clientWidth;
  el.scrollTo({ left: (x0 + x1) / 2 - seen / 2, top: b.y - 220 - el.clientHeight / 2, behavior: "smooth" });
}
// The pop-up's buttons. It sits inside the map, so it stops the map from starting a drag.
$("townmap").addEventListener("pointerdown", e => { if (e.target.closest("#bpop")) e.stopPropagation(); }, true);
$("townmap").addEventListener("click", e => {
  const t = e.target.closest("#bpop button"); if (!t) return;
  if ("tclose" in t.dataset) return pickBuilding(null);
  const [k, v] = t.dataset.tb.split(":"), mine = save.town.b[townSel] = save.town.b[townSel] || {};
  if (v) mine[k] = v; else delete mine[k];
  store(); drawTown(true);
});
// Saves from before this: everything as it was drawn.
if (!SEASONS[save.town.season]) save.town.season = "summer";
if (!PATHS[save.town.paths]) save.town.paths = "sand";
if (!TIMES[save.town.time]) save.town.time = "day";
// The town's features: street lamps, the lake, the bridges and Misty Woods (townplan.js).
const LAKE_STYLES = { ducks: { name: "Ducks", icon: "🦆" }, swans: { name: "Swans", icon: "🦢" }, boats: { name: "Sailing boats", icon: "⛵" }, lilies: { name: "Lily pads", icon: "🪷" }, none: { name: "Nothing", icon: "🚫" } };
const FEATURES = { lamps: ["Street lamps", LAMP_STYLES], lake: ["On the lake", LAKE_STYLES],
  bridge: ["Bridges", BRIDGE_STYLES], woods: ["Misty Woods", WOODS_STYLES] };
const FEATURE_START = { lamps: "classic", lake: "ducks", bridge: "stone", woods: "mist" };
save.town.f = save.town.f || {};
for (const k in FEATURES) if (!FEATURES[k][1][save.town.f[k]]) save.town.f[k] = FEATURE_START[k];
