// The Town Hall: area "Hall", where you design the town's flag. The flag on the stage (save.pick's fl… slots) is the
// town's flag: it flies above the Town Hall on the map, and it's the one planted on the moon (moon.js). Flags can be
// saved like aliens, in save.flags; tapping a saved one's card makes it the town's flag again.
// A flag is drawn in a 300 × 200 box, the pole's side on the left. Its own names start with fl/FL.
save.flags = save.flags || [];
if (save.editingFlag == null || !save.flags[save.editingFlag]) save.editingFlag = -1;
for (const a of save.flags) for (const k of FLAGSLOTS) if (!SLOTS[k][0].includes(a.pick[k])) a.pick[k] = DEFAULT[k];

const FLCOL = { white: ["#ffffff", "White"], blue: ["#2f6fdc", "Blue"], red: ["#e03c3c", "Red"], yellow: ["#ffd23f", "Yellow"],
  green: ["#2fa85a", "Green"], navy: ["#1f2a6b", "Navy"], orange: ["#ff8a2a", "Orange"], purple: ["#8a4fd6", "Purple"],
  pink: ["#ff7ac0", "Pink"], teal: ["#20b2aa", "Teal"], black: ["#23202e", "Black"], gold: ["#d9a520", "Gold"] };
const FL_NAME = { rect: "Rectangle", swallow: "Swallowtail", pennant: "Pennant", plain: "Plain", halves: "Halves", stripes: "Stripes",
  bands: "Bands", cross: "Cross", nordic: "Nordic cross", saltire: "X cross", diagonal: "Diagonal", quarters: "Quarters", border: "Border",
  triangle: "Triangle", checks: "Checks", sunburst: "Sunburst", none: "None", star: "Star", stars: "Ring of stars", moon: "Moon",
  sun: "Sun", heart: "Heart", crown: "Crown", bolt: "Lightning", paw: "Paw", tree: "Tree", planet: "Planet", rocket: "Rocket",
  middle: "Middle", hoist: "By the pole", corner: "Top corner" };
const FL_SHAPE = { rect: "M0,0 H300 V200 H0 Z", swallow: "M0,0 H300 L226,100 L300,200 H0 Z", pennant: "M0,0 L300,100 L0,200 Z" };
const flRect = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
const FL_PATTERN = {
  plain: (a) => flRect(0, 0, 300, 200, a),
  halves: (a, b) => flRect(0, 0, 300, 100, a) + flRect(0, 100, 300, 100, b),
  stripes: (a, b, c) => flRect(0, 0, 300, 67, a) + flRect(0, 67, 300, 66, b) + flRect(0, 133, 300, 67, c),
  bands: (a, b, c) => flRect(0, 0, 100, 200, a) + flRect(100, 0, 100, 200, b) + flRect(200, 0, 100, 200, c),
  cross: (a, b) => flRect(0, 0, 300, 200, a) + flRect(125, 0, 50, 200, b) + flRect(0, 75, 300, 50, b),
  nordic: (a, b, c) => flRect(0, 0, 300, 200, a) + flRect(80, 0, 50, 200, b) + flRect(0, 75, 300, 50, b) + flRect(95, 0, 20, 200, c) + flRect(0, 90, 300, 20, c),
  saltire: (a, b) => flRect(0, 0, 300, 200, a) + `<path d="M0,0 L300,200 M300,0 L0,200" stroke="${b}" stroke-width="44"/>`,
  diagonal: (a, b) => flRect(0, 0, 300, 200, a) + `<path d="M300,0 V200 H0 Z" fill="${b}"/>`,
  quarters: (a, b) => flRect(0, 0, 150, 100, a) + flRect(150, 0, 150, 100, b) + flRect(0, 100, 150, 100, b) + flRect(150, 100, 150, 100, a),
  border: (a, b) => flRect(0, 0, 300, 200, b) + flRect(24, 24, 252, 152, a),
  triangle: (a, b, c) => flRect(0, 0, 300, 100, a) + flRect(0, 100, 300, 100, b) + `<path d="M0,0 L140,100 L0,200 Z" fill="${c}"/>`,
  checks: (a, b) => flRect(0, 0, 300, 200, a) + Array.from({ length: 24 }, (_, i) => (i % 6 + Math.floor(i / 6)) % 2 ? flRect(i % 6 * 50, Math.floor(i / 6) * 50, 50, 50, b) : "").join(""),
  sunburst: (a, b) => flRect(0, 0, 300, 200, a) + Array.from({ length: 8 }, (_, i) => { const t = i * Math.PI / 4, u = t + Math.PI / 8;
    return `<path d="M150,100 L${(150 + Math.cos(t) * 400).toFixed(0)},${(100 + Math.sin(t) * 400).toFixed(0)} L${(150 + Math.cos(u) * 400).toFixed(0)},${(100 + Math.sin(u) * 400).toFixed(0)} Z" fill="${b}"/>`; }).join(""),
};
// Emblems, drawn about 0, 0 at radius about 50.
const flStar = (r, x = 0, y = 0) => `M${Array.from({ length: 10 }, (_, i) => { const t = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .42 : r;
  return `${(x + Math.cos(t) * q).toFixed(1)},${(y + Math.sin(t) * q).toFixed(1)}`; }).join(" L")} Z`;
const FL_EMBLEM = {
  none: () => "",
  star: c => `<path d="${flStar(54)}" fill="${c}"/>`,
  stars: c => `<path d="${Array.from({ length: 10 }, (_, i) => flStar(12, Math.cos(i * Math.PI / 5) * 42, Math.sin(i * Math.PI / 5) * 42)).join(" ")}" fill="${c}"/>`,
  moon: c => `<path d="M15.4,-45.5 A48,48 0 1 0 36.4,31.3 A40,40 0 1 1 15.4,-45.5 Z" fill="${c}"/>`,   // a crescent: the edge of one circle, then back round the inside of a smaller one
  sun: c => `<circle r="26" fill="${c}"/>` + Array.from({ length: 12 }, (_, i) => `<path d="M-6,-34 L0,-52 L6,-34 Z" fill="${c}" transform="rotate(${i * 30})"/>`).join(""),
  heart: c => `<path d="M0,46 C-62,6 -44,-46 0,-20 C44,-46 62,6 0,46 Z" fill="${c}"/>`,
  crown: c => `<path d="M-50,34 L-54,-30 L-26,0 L0,-44 L26,0 L54,-30 L50,34 Z" fill="${c}"/><rect x="-50" y="34" width="100" height="12" fill="${c}"/>`,
  bolt: c => `<path d="M10,-54 L-34,8 L-4,8 L-14,54 L34,-10 L4,-10 Z" fill="${c}"/>`,
  paw: c => `<ellipse cx="0" cy="18" rx="28" ry="24" fill="${c}"/>` + [[-34, -12], [-12, -34], [12, -34], [34, -12]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="11" ry="14" fill="${c}"/>`).join(""),
  tree: c => `<path d="M0,-54 L36,0 H18 L44,34 H-44 L-18,0 H-36 Z" fill="${c}"/><rect x="-8" y="34" width="16" height="18" fill="${c}"/>`,
  planet: c => `<circle r="28" fill="${c}"/><ellipse rx="54" ry="14" fill="none" stroke="${c}" stroke-width="7" transform="rotate(-20)"/>`,
  rocket: c => `<path d="M0,-54 Q22,-30 20,18 H-20 Q-22,-30 0,-54 Z M-20,0 L-36,30 L-20,24 Z M20,0 L36,30 L20,24 Z M-10,22 L0,46 L10,22 Z" fill="${c}"/>`,
};
const FL_SPOT = { middle: [150, 100, 1], hoist: [62, 100, .7], corner: [58, 52, .62] };
let flId = 0;
// The flag's drawing (not an <svg>): clipped to its shape, with a soft shine and an outline.
function flagInner(p) {
  const C = k => FLCOL[p[k]]?.[0] || FLCOL.white[0], id = "flc" + flId++, shape = FL_SHAPE[p.flshape] || FL_SHAPE.rect;
  const [x, y, s] = FL_SPOT[p.flspot] || FL_SPOT.middle, spot = p.flshape === "pennant" && p.flspot === "middle" ? [100, 100, .8] : [x, y, s];
  return `<defs><clipPath id="${id}"><path d="${shape}"/></clipPath><linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".12"/><stop offset=".3" stop-color="#fff" stop-opacity=".18"/><stop offset=".6" stop-color="#000" stop-opacity=".1"/><stop offset="1" stop-color="#fff" stop-opacity=".12"/></linearGradient></defs>
    <g clip-path="url(#${id})">${(FL_PATTERN[p.flpattern] || FL_PATTERN.plain)(C("flc1"), C("flc2"), C("flc3"))}
    <g transform="translate(${spot[0]} ${spot[1]}) scale(${spot[2]})" stroke="#1b1640" stroke-width="2.5" stroke-linejoin="round">${(FL_EMBLEM[p.flemblem] || FL_EMBLEM.none)(C("flemc"))}</g>
    <path d="${shape}" fill="url(#${id}g)"/></g><path d="${shape}" fill="none" stroke="#1b1640" stroke-width="5" stroke-linejoin="round"/>`;
}
const flagArt = (p, view = "-6 -6 312 212") => `<svg viewBox="${view}" width="100%" height="100%" overflow="visible">${flagInner(p)}</svg>`;
const flagThumb = (k, v) => `<span class="athumb flthumb">${flagArt({ ...save.pick, [k]: v }, "-14 -60 328 320")}</span><span class="scenename">${k.startsWith("flc") || k === "flemc" ? FLCOL[v][1] : FL_NAME[v] || v}</span>`;

// Inside the Town Hall: a grand room with columns, a red carpet and a flagpole on a stand, the flag waving.
const HALL_ART = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 480" width="560" height="480">
  <defs><linearGradient id="hw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8dcc0"/><stop offset="1" stop-color="#cdbd98"/></linearGradient></defs>
  <rect width="560" height="480" fill="url(#hw)"/><rect x="0" y="0" width="560" height="40" fill="#b9a67c"/><path d="M0,40 H560" stroke="#1b1640" stroke-width="4"/>
  ${[30, 150, 410, 530].map(x => `<rect x="${x - 22}" y="40" width="44" height="340" fill="#f4eedf" stroke="#1b1640" stroke-width="4"/><rect x="${x - 30}" y="40" width="60" height="18" fill="#e2d6b8" stroke="#1b1640" stroke-width="4"/><rect x="${x - 30}" y="364" width="60" height="18" fill="#e2d6b8" stroke="#1b1640" stroke-width="4"/>
    ${[-10, 0, 10].map(d => `<path d="M${x + d},62 V360" stroke="#d6cbb0" stroke-width="3"/>`).join("")}`).join("")}
  <path d="M220,60 h120 v100 a60,60 0 0 1 -120,0 Z" fill="#3a3f8f" stroke="#1b1640" stroke-width="4"/><path d="M280,82 l8,18 h20 l-16,12 l6,20 l-18,-12 l-18,12 l6,-20 l-16,-12 h20 Z" fill="#ffd23f"/>
  <rect x="0" y="380" width="560" height="100" fill="#8a5a36"/><path d="M0,380 H560" stroke="#1b1640" stroke-width="5"/>
  <path d="M200,480 L240,380 H320 L360,480 Z" fill="#c03a3a"/><path d="M240,380 H320" stroke="#e8b53a" stroke-width="4"/>
  <ellipse cx="96" cy="436" rx="56" ry="14" fill="#5a3a26" stroke="#1b1640" stroke-width="4"/><rect x="70" y="408" width="52" height="28" fill="#7a5030" stroke="#1b1640" stroke-width="4"/>
</svg>`;
const HALL_BG = `url("data:image/svg+xml,${encodeURIComponent(HALL_ART)}") center / cover`;
function drawHall() {
  const K = kind();
  $("stage").style.background = HALL_BG;
  $("nametag").textContent = save[K.ed] >= 0 ? K.list[save[K.ed]].name : "Our town's flag";
  $("hallpad").innerHTML = `<div class="flpole"></div><div class="flknob"></div><div class="flag" style="left:102px;top:70px;width:372px;height:248px">${flagArt(save.pick)}</div>`;
}
