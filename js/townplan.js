// The town's layout: where everything is, and the drawings of everything that isn't a building you can go into.
// The town has parts with a feel of their own, and the buildings stand where they belong in them:
//   the Town Square and High Street in the middle (shops, the Supermarket, the Town Hall),
//   Market Street below it (Pet Shop, Party Zone), Maple Lane and Elm Road to the south-west (the houses, the
//   Wedding Chapel by the park), Misty Woods to the north-west (the Hypnosis Academy at its edge, the Wizard's Tower
//   deep inside), Sunny Farm to the north, Downtown over the river to the east (Superhero HQ, the Research Institute),
//   the lake and beach to the south, and Boggy Marsh in the far south-east, where the Troll Hole is.
// Everything here is placed by hand; townLayout() works out the rest (driveways, street lamps, trees) once.

// The river runs from the top of the map down into the lake. Its two bridges carry High Street and Market Street.
const RIVER = [[4550, -80], [4430, 600], [4560, 1300], [4450, 2150], [4520, 2850], [4640, 3420], [4700, 3700]];
const LAKE = [4750, 3820, 700, 400];           // middle x, y and the two radii
const SQUARE = [3000, 2150, 200];               // the Town Square: middle and radius
const BRIDGES = [[4450, 2150], [4520, 2850]];   // where High Street and Market Street cross the river (both run left-right)
// Roads: w is the width (main streets, lanes, and the narrow tracks through the woods and the marsh).
const ROADS = [
  { name: "High Street", w: 96, pts: [[1500, 2150], [6250, 2150]] },
  { name: "Market Street", w: 96, pts: [[1700, 2850], [4700, 2850]] },
  { w: 72, pts: [[1700, 2150], [1700, 2850], [1700, 3450]] },
  { w: 72, pts: [[3000, 2150], [3000, 2850]] },
  { w: 72, pts: [[4150, 2150], [4150, 2850]] },
  { name: "Maple Lane", w: 80, pts: [[320, 3450], [2650, 3450]] },
  { name: "Elm Road", w: 80, pts: [[320, 4050], [2000, 4050], [2400, 4110], [2850, 4040], [3250, 3880], [3700, 3740]] },
  { w: 72, pts: [[320, 3450], [170, 3750], [320, 4050]] },
  { w: 64, pts: [[2650, 3450], [2830, 3680], [3250, 3880]] },
  { w: 72, pts: [[4150, 2850], [3990, 3250], [3700, 3740]] },
  { name: "Harbour Road", w: 64, pts: [[3700, 3740], [3470, 3960], [3380, 4200], [3540, 4450]] },
  { name: "School Lane", w: 66, pts: [[3000, 2850], [2915, 3160], [2980, 3380], [3240, 3445], [3600, 3430], [3890, 3420]] },
  { w: 80, pts: [[4800, 2150], [4800, 1550], [6250, 1550]] },
  { name: "Castle Road", w: 72, pts: [[1700, 2520], [1480, 2560], [1240, 2690], [880, 2710]] },   // west to the Castle
  { name: "Launch Road", w: 58, pts: [[5870, 1550], [5870, 1080]] },   // up the hill to the Rocket Ship
  { w: 72, pts: [[2680, 2150], [2680, 1620], [2850, 1340], [3300, 1300], [4000, 1300]] },
  { w: 58, pts: [[4700, 2850], [5250, 2960], [5620, 3280], [5560, 3640], [5760, 3900], [6150, 3900]] },
  { w: 58, pts: [[1500, 2150], [1330, 1980], [1380, 1720], [1640, 1615], [1350, 1440], [1150, 1200], [900, 1060], [600, 1080]] },
  { w: 52, pts: [[1350, 1440], [950, 1610], [520, 1650]] },
];
// The parts of the town that look different: Misty Woods, Boggy Marsh, the park, the farm's fields, the rocky hills.
const WOODS = [[-60, -60], [2380, -60], [2300, 650], [2120, 1200], [1980, 1560], [1500, 1870], [1000, 1900], [400, 1980], [-60, 1900]];
const MARSH = [[5300, 3080], [6460, 2960], [6460, 4460], [5250, 4460], [5450, 4100], [5520, 3500]];
// The sea, all along the south: its shore from left to right. The lake opens into it. The harbour (boat.js) is where the road meets it.
const SHORE = [[-80, 4600], [500, 4560], [1200, 4600], [2000, 4545], [2800, 4580], [3300, 4500], [3560, 4470], [3950, 4500], [4250, 4420], [4400, 4260], [4460, 4050], [4750, 3950], [5050, 4050], [5090, 4260], [5230, 4420], [5600, 4550], [6000, 4590], [6480, 4560]];
const SEA = [...SHORE, [6480, 5120], [-80, 5120]];
const inSea = (x, y, m = 0) => y > 3900 && inPoly(x, y + m, SEA);
const PARK = [[1880, 3560], [1960, 3530], [2560, 3530], [2650, 3570], [2760, 3720], [3010, 3860], [3010, 3920], [2840, 3975], [2430, 4030], [2300, 4022], [1960, 3985], [1880, 3950]];   // between the roads, all the way round
const POND = [2670, 3862, 180, 78];
const FIELDS = [[2520, 260, 3200, 820, "wheat"], [3260, 260, 4150, 820, "green"], [2520, 880, 2940, 1180, "plough"], [3420, 1420, 4080, 1720, "green"]];
const HILLS = [[5100, 700, 520, 300], [5800, 560, 640, 360], [6250, 900, 380, 260]];

// The buildings you can't go into. Each is drawn by DECOR_ART[kind] with its front door at (0, 0), like the others;
// w is half its width and h its height (for keeping trees and lamps off it), and a tap on it says one of its lines.
const DECOR = [
  { id: "barn", kind: "barn", x: 3150, y: 1200 },
  { id: "mill", kind: "windmill", x: 3720, y: 1200 },
  { id: "o1", kind: "office", x: 5000, y: 1450, seed: 1 }, { id: "o2", kind: "office", x: 5680, y: 1450, seed: 2 },
  { id: "o3", kind: "office", x: 6060, y: 1450, seed: 3 },
  { id: "lighthouse", kind: "lighthouse", x: 4120, y: 3480 },
  { id: "hut", kind: "hut", x: 470, y: 1560 },
  { id: "stones", kind: "stones", x: 380, y: 960 },
  { id: "s-woods", kind: "sign", x: 1580, y: 2060, text: "Misty Woods", dir: -1 },
  { id: "s-farm", kind: "sign", x: 2580, y: 1650, text: "Sunny Farm", dir: 1 },
  { id: "s-down", kind: "sign", x: 4720, y: 2060, text: "Downtown", dir: 1 },
  { id: "s-marsh", kind: "sign", x: 5000, y: 2830, text: "Boggy Marsh", dir: 1 },
  { id: "s-beach", kind: "sign", x: 4240, y: 3010, text: "Beach", dir: -1 },
  { id: "s-maple", kind: "sign", x: 1600, y: 2990, text: "Maple Lane", dir: -1 },
];
const DECOR_SIZE = { townhall: [190, 360],
  barn: [165, 280], windmill: [130, 400], office: [95, 560], cinema: [155, 290], lighthouse: [80, 460], hut: [120, 260],
  stones: [180, 120], sign: [80, 150] };
const DECOR_SAYS = {
  townhall: ["The mayor is out to lunch.", "The town clock says it's playtime."],
  barn: ["Moo! 🐄", "Cluck cluck! 🐔", "Oink! 🐖"],
  windmill: ["Whoosh! The sails go round and round."],
  office: ["Busy, busy, busy. 💼", "Someone's waving from the top floor! 👋"],
  cinema: ["Now showing: Revenge of the Trolls 🍿", "Now showing: The Wizard Who Sneezed 🎬"],
  lighthouse: ["Its light keeps the boats safe at night. 🚢"],
  hut: ["Hmm… it smells of potions in here. 🧪", "Something in the cauldron goes BLOOP."],
  stones: ["The old stones hum with magic. ✨"], sign: ["This way!"],
};

// Secrets: little things tucked away round the town, for whoever looks. Each time the game opens it hides a fresh
// hunt: HUNT_SIZE of the SECRET_KINDS, each in a hiding place (SPOTS) of a kind it can be in, spread round the map.
// What's been found is only kept until the game is closed, so every game is a new hunt.
const SECRET_KINDS = {
  chest: { name: "a treasure chest", at: ["woods", "hills", "beach"] },
  fairy: { name: "a fairy ring", at: ["woods", "park", "meadow"] },
  ufo: { name: "a crop circle", at: ["field"] },
  duck: { name: "a golden duck", at: ["water"] },
  egg: { name: "a dragon's egg", at: ["hills", "woods"] },
  cat: { name: "a cat on a roof", at: ["roof"] },
  gnome: { name: "a garden gnome", at: ["meadow", "park"] },
  teddy: { name: "a lost teddy", at: ["park", "meadow", "beach"] },
  bottle: { name: "a message in a bottle", at: ["beach"] },
  eyes: { name: "something in the swamp", at: ["swamp"] },
  ghost: { name: "a friendly ghost", at: ["woods", "swamp"] },
  mermaid: { name: "a mermaid", at: ["water"] },
  frog: { name: "a frog with a crown", at: ["swamp", "park"] },
  crystal: { name: "a magic crystal", at: ["hills", "woods"] },
  kite: { name: "a kite stuck on a roof", at: ["roof"] },
  owl: { name: "a wise old owl", at: ["woods"] },
  map: { name: "a pirate's map", at: ["beach", "meadow"] },
  clover: { name: "a four-leaf clover", at: ["meadow", "field", "park"] },
  fox: { name: "a sleeping fox", at: ["woods", "meadow"] },
  rocket: { name: "a toy rocket", at: ["park", "meadow", "roof"] },
  bone: { name: "a dinosaur bone", at: ["hills", "beach"] },
  snail: { name: "a racing snail", at: ["park", "meadow"] },
  // For the newer parts of town: the streets of houses, the school, Downtown, the shops' roofs and the sea.
  football: { name: "the ball that went over the fence", at: ["garden", "school", "park"] },
  flamingo: { name: "a flamingo that isn't plastic", at: ["garden"] },
  mole: { name: "a mole with a map", at: ["garden", "school", "field"] },
  homework: { name: "some homework a dog ate", at: ["school", "garden"] },
  star: { name: "a ninja's lost star", at: ["garden", "roof", "city"] },
  bin: { name: "an alien in a dustbin", at: ["city"] },
  cape: { name: "a superhero's washing", at: ["city", "roof"] },
  crab: { name: "a crab in a top hat", at: ["beach"] },
  scoop: { name: "a dropped ice cream", at: ["beach", "park", "city"] },
  tail: { name: "a whale's tail", at: ["sea"] },
  periscope: { name: "somebody's periscope", at: ["sea", "water"] },
  scarecrow: { name: "a scarecrow who waved", at: ["field"] },
};
// Hiding places: [x, y, kind of place, z]. z: drawn as if it stood that far down the map (a roof's building's door),
// so something on a roof goes on top of its building.
const SPOTS = [
  [300, 520, "woods"], [1560, 720, "woods"], [1000, 400, "woods"], [1900, 300, "woods"], [200, 1300, "woods"], [850, 1450, "woods"],
  [1400, 1000, "woods"], [2000, 850, "woods"],
  [2860, 540, "field"], [3700, 540, "field"], [2730, 1030, "field"], [3750, 1570, "field"],
  [4470, 460, "water"], [4500, 1000, "water"], [4530, 1750, "water"], [4900, 3900, "water"], [4480, 3720, "water"], [5150, 3760, "water"], [2670, 3880, "water"],
  [4990, 1050, "roof", 1460], [5640, 930, "roof", 1460], [6060, 990, "roof", 1460], [6130, 1830, "roof", 2060], [3150, 930, "roof", 1210],
  [6170, 3480, "swamp"], [5950, 4150, "swamp"], [6300, 4250, "swamp"], [5500, 4300, "swamp"], [6250, 3200, "swamp"],
  [4190, 4330, "beach"], [4080, 4060, "beach"], [5250, 4220, "beach"], [4000, 3900, "beach"],
  [2640, 3680, "park"], [2470, 3960, "park"], [1950, 3930, "park"],
  [420, 3610, "garden"], [610, 3600, "garden"], [1230, 3600, "garden"], [1640, 3620, "garden"], [430, 4240, "garden"], [1000, 4230, "garden"], [1600, 4260, "garden"], [2150, 4200, "garden"],
  [2850, 3190, "school"], [3600, 3230, "school"], [3170, 3590, "school"],
  [5000, 1690, "city"], [5480, 1660, "city"], [6250, 1690, "city"], [5480, 1960, "city"],
  [2390, 2530, "roof", 2750], [3910, 2510, "roof", 2750], [2450, 1800, "roof", 2050], [5100, 1780, "roof", 2050], [3390, 3090, "roof", 3330],
  [4680, 4330, "sea"], [4900, 4400, "sea"],
  [130, 3090, "meadow"], [300, 2400, "meadow"], [420, 2820, "meadow"], [1250, 2860, "meadow"], [2760, 3130, "meadow"], [5300, 2560, "meadow"],
  [6100, 2700, "meadow"], [4250, 1760, "meadow"], [2450, 1450, "meadow"],
  [6060, 420, "hills"], [5380, 700, "hills"], [5600, 520, "hills"], [6280, 860, "hills"],
];
const HUNT_SIZE = 10;
function newHunt() {
  const kinds = Object.keys(SECRET_KINDS).sort(() => Math.random() - .5), used = [], hunt = [];
  for (const k of kinds) {
    if (hunt.length === HUNT_SIZE) break;
    const ok = SPOTS.filter(s => SECRET_KINDS[k].at.includes(s[2]) && !used.includes(s));
    if (!ok.length) continue;
    // Spread out: a place far from the others if there is one.
    const far = ok.filter(s => used.every(u => Math.hypot(u[0] - s[0], u[1] - s[1]) > 900)), from = far.length ? far : ok;
    const s = from[Math.floor(Math.random() * from.length)]; used.push(s);
    hunt.push({ id: k, name: SECRET_KINDS[k].name, x: s[0], y: s[1], z: s[3] });
  }
  return hunt;
}
let SECRETS = newHunt(), huntFound = [];
if (save.town) delete save.town.found;   // saves from when the secrets stayed put

// --- Curves: roads, the river and the parts' outlines go smoothly through their points. -------------------------
function crSegs(pts, closed) {
  const n = pts.length, at = i => closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))], segs = [];
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
    segs.push([p1, [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6], p2]);
  }
  return segs;
}
const rp = p => p.map(Math.round).join(",");
const curveD = (pts, closed) => { const s = crSegs(pts, closed); return `M${rp(s[0][0])}` + s.map(([, a, b, p]) => ` C${rp(a)} ${rp(b)} ${rp(p)}`).join("") + (closed ? "Z" : ""); };
function curvePts(pts, closed, step = 24) {
  const out = [];
  for (const [p, a, b, q] of crSegs(pts, closed)) {
    const n = Math.max(2, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / step));
    for (let i = 0; i < n; i++) { const t = i / n, u = 1 - t, k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
      out.push([0, 1].map(j => k[0] * p[j] + k[1] * a[j] + k[2] * b[j] + k[3] * q[j])); }
  }
  if (!closed) out.push(pts[pts.length - 1]);
  return out;
}
function inPoly(x, y, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
const inEllipse = (x, y, [cx, cy, rx, ry], grow = 1) => Math.hypot((x - cx) / rx, (y - cy) / ry) < grow;
const inRect = (x, y, [l, t, r, b], m = 0) => x > l - m && x < r + m && y > t - m && y < b + m;
const near = (x, y, pts, d) => pts.some(p => Math.abs(p[0] - x) < d && Math.abs(p[1] - y) < d && Math.hypot(p[0] - x, p[1] - y) < d);
const seeded = (i, n) => ((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1 + 1) % 1;

// Everything that follows from the layout, worked out once: the roads' points, a driveway from every door to the
// nearest road, the street lamps along the streets, the spots for trees, and the woods' mushrooms and fireflies.
let LAYOUT = null;
function townLayout() {
  if (LAYOUT) return LAYOUT;
  const roads = ROADS.map(r => ({ ...r, d: curveD(r.pts), at: curvePts(r.pts, false, 16) }));
  const river = curvePts(RIVER, false, 20), woods = curvePts(WOODS, true, 40), marsh = curvePts(MARSH, true, 40);
  // What stands on the map, as boxes: every building (with its name tag below) and everything else.
  const things = [...BUILDINGS.map(b => { const [w, , , top] = BSHAPE[b.id]; return { x: b.x, y: b.y, w: Math.max(w, 150) + 20, h: (b.area === "Home" ? 330 : -top) + 20 }; }),
    ...QUEST_BUILDINGS.map(b => { const [w, h] = QUEST_SIZE[b.id]; return { x: b.x, y: b.y + 130, w: w + 10, h: h + 130, open: true }; }),   // a clearing, kept even when the quest isn't on
    ...DECOR.map(d => { const [w, h] = DECOR_SIZE[d.kind]; return { x: d.x, y: d.y, w, h, open: ["sign", "stones"].includes(d.kind) }; })];
  // A driveway from each door down to the nearest point of a road.
  const drives = things.filter(t => !t.open).map(t => {
    let best = null, bd = 1e9;
    for (const r of roads) for (const p of r.at) { const dd = Math.hypot(p[0] - t.x, p[1] - t.y); if (p[1] > t.y - 20 && dd < bd) { bd = dd; best = p; } }
    return bd > 50 && bd < 420 ? [[t.x, t.y + 6], best] : null;
  }).filter(Boolean);
  const drivePts = drives.flatMap(([a, b]) => curvePts([a, b], false, 20));
  const onRoad = (x, y, m) => roads.some(r => near(x, y, r.at, r.w / 2 + m));
  const wet = (x, y, m) => near(x, y, river, 90 + m) || inEllipse(x, y, LAKE, 1 + m / 300) || inSea(x, y, 90 + m);
  const built = (x, y, mx, below) => things.some(t => Math.abs(x - t.x) < t.w + mx && y > t.y - t.h - mx && y < t.y + below);
  // Street lamps, every so often along the streets (not the woods' or marsh's tracks), on the side away from the doors.
  const lamps = [];
  for (const r of roads) {
    if (r.w < 64) continue;
    let run = 120;
    for (let i = 1; i < r.at.length; i++) {
      const [ax, ay] = r.at[i - 1], [bx, by] = r.at[i], len = Math.hypot(bx - ax, by - ay); run += len;
      if (run < 330 || !len) continue;
      let nx = -(by - ay) / len, ny = (bx - ax) / len;
      if (ny < -.3 || (Math.abs(ny) <= .3 && nx < 0)) { nx = -nx; ny = -ny; }
      const x = bx + nx * (r.w / 2 + 26), y = by + ny * (r.w / 2 + 26);
      if (roads.some(o => o !== r && near(x, y, o.at, o.w / 2 + 30)) || wet(x, y, 60) || built(x, y, 20, 60) || near(x, y, drivePts, 50)
        || Math.hypot(x - SQUARE[0], y - SQUARE[1]) < SQUARE[2] + 60 || lamps.some(([a, b]) => Math.hypot(a - x, b - y) < 200)) continue;
      lamps.push([Math.round(x), Math.round(y)]); run = 0;
    }
  }
  // Trees: how thick they grow depends on the part of town.
  const where = (x, y) => inPoly(x, y, woods) ? "woods" : inPoly(x, y, marsh) ? "marsh" : FIELDS.some(f => inRect(x, y, f, 30)) ? "field"
    : inPoly(x, y, PARK) ? "park" : inEllipse(x, y, [LAKE[0], LAKE[1] + 20, LAKE[2] + 110, LAKE[3] + 120]) || y > 4390 ? "beach"
    : HILLS.some(h => inEllipse(x, y, h, 1.1)) ? "hills" : x > 4650 && y < 2500 ? "downtown" : x > 1700 && x < 4400 && y > 1700 && y < 3000 ? "centre" : "meadow";
  const THICK = { woods: .8, marsh: .32, field: 0, park: .18, beach: 0, hills: .2, downtown: .04, centre: .03, meadow: .22 };
  const special = [...SPOTS.map(([x, y]) => ({ x, y })), ...DECOR.filter(d => d.kind === "sign")];
  const trees = [];
  for (let gy = 0, i = 0; gy < TOWN_H / 62; gy++) for (let gx = 0; gx < TOWN_W / 62; gx++, i++) {
    const x = gx * 62 + seeded(i, 1) * 50, y = gy * 62 + seeded(i, 2) * 50 + 40, part = where(x, y);
    if (x < 30 || x > TOWN_W - 30 || y > TOWN_H - 10 || seeded(i, 3) > THICK[part]) continue;
    if (onRoad(x, y, 26) || wet(x, y, 30) || built(x, y, 30, 130) || near(x, y, drivePts, 40) || near(x, y, lamps, 50) || near(x, y, special.map(s => [s.x, s.y]), 90)
      || inEllipse(x, y, POND, 1.35) || inRect(x, y, [1950, 3500, 2450, 3900]) || Math.hypot(x - SQUARE[0], y - SQUARE[1]) < SQUARE[2] + 90) continue;
    trees.push([Math.round(x), Math.round(y), seeded(i, 4), part]);
  }
  // In the woods: spots for glowing mushrooms and fireflies.
  const glow = trees.filter(t => t[3] === "woods" && t[2] < .12).map(([x, y], i) => [x + 34, y + 10, i]);
  const flies = Array.from({ length: 70 }, (_, i) => [seeded(i, 7) * 2300, seeded(i, 8) * 1800]).filter(([x, y]) => inPoly(x, y, woods));
  return LAYOUT = { roads, river, woods, marsh, drives, lamps, trees, glow, flies };
}

// --- The ground: the parts of town, fields, water. ---------------------------------------------------------------
function groundArt(T) {
  const L = townLayout(), dark = shade(T.ground, .74), F = save.town.f;
  const FIELD = T.snow ? { wheat: ["#f4f8fc", "#dfe8f2"], green: ["#eef4fa", "#d8e4ee"], plough: ["#e6eef6", "#cddae6"] }
    : { wheat: ["#e8c65a", "#cfa43a"], green: ["#74c25e", "#5ea84c"], plough: ["#a8794a", "#8c5f38"] };
  const fields = FIELDS.map(([l, t, r, b, k]) => `<rect x="${l}" y="${t}" width="${r - l}" height="${b - t}" rx="18" fill="${FIELD[k][0]}" stroke="${shade(T.ground, .7)}" stroke-width="16" stroke-dasharray="26 10"/>` +
    `<path d="${Array.from({ length: Math.floor((b - t - 30) / 34) }, (_, i) => `M${l + 24},${t + 30 + i * 34} H${r - 24}`).join(" ")}" stroke="${FIELD[k][1]}" stroke-width="10" stroke-linecap="round"/>`).join("");
  const hills = HILLS.map(([x, y, rx, ry]) => `<path d="M${x - rx},${y + ry * .5} Q${x - rx * .4},${y - ry * 1.3} ${x},${y - ry * 1.2} Q${x + rx * .5},${y - ry * 1.3} ${x + rx},${y + ry * .5}Z" fill="${shade(T.ground, .82)}" stroke="${shade(T.ground, .7)}" stroke-width="8"/>` +
    `<path d="M${x - rx * .5},${y - ry * .2} q${rx * .25},${-ry * .5} ${rx * .5},${-ry * .3}" stroke="${shade(T.ground, .7)}" stroke-width="6" fill="none" stroke-linecap="round"/>` +
    [[-.6, .1], [.3, -.4], [.7, .2], [-.1, .25]].map(([a, b]) => `<path d="M${x + a * rx - 30},${y + b * ry + 10} l14,-34 l24,-8 l20,30 l-8,12Z" fill="#9aa0ac" stroke="#6b7080" stroke-width="4" stroke-linejoin="round"/>`).join("")).join("");
  const sand = T.plants ? T.ground : "#ecd9a0";
  return `<path d="${curveD(WOODS, true)}" fill="${dark}"/>
    ${Array.from({ length: 16 }, (_, i) => `<ellipse cx="${Math.round(seeded(i, 11) * 2000 + 100)}" cy="${Math.round(seeded(i, 12) * 1600 + 100)}" rx="${160 + i * 7}" ry="${90 + i * 4}" fill="${shade(T.ground, .64)}" opacity=".5"/>`).join("")}
    <path d="${curveD(MARSH, true)}" fill="${shade(T.ground, .7)}" />
    <path d="${curveD(MARSH, true)}" fill="#5a6b2a" opacity=".35"/>
    ${[[5950, 3330, 150, 60], [6150, 3480, 130, 56], [5900, 4150, 200, 70], [6250, 3900, 120, 50], [5520, 4300, 140, 50]].map(([x, y, rx, ry]) =>
      `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#4f6b4a" stroke="#3a5236" stroke-width="6"/><ellipse cx="${x - rx * .3}" cy="${y - ry * .3}" rx="${rx * .3}" ry="${ry * .2}" fill="#8fb08a" opacity=".5"/>`).join("")}
    ${hills}${fields}
    <rect x="4700" y="1250" width="1720" height="1020" rx="40" fill="${T.snow ? "#e4e9f0" : "#c3c7d1"}" stroke="#9aa0ac" stroke-width="8"/>
    <path d="${Array.from({ length: 13 }, (_, i) => `M${4760 + i * 130},1258 V2262`).join(" ")} ${Array.from({ length: 7 }, (_, i) => `M4708,${1320 + i * 130} H6412`).join(" ")}" stroke="#adb2bd" stroke-width="3"/>
    <path d="M${PARK.join(" L")}Z" stroke-linejoin="round" fill="${shade(T.ground, 1.08)}" stroke="${shade(T.ground, .72)}" stroke-width="18" stroke-dasharray="30 12"/>
    <ellipse cx="${POND[0]}" cy="${POND[1]}" rx="${POND[2]}" ry="${POND[3]}" fill="${T.lake[0]}" stroke="${T.lake[1]}" stroke-width="8"/>
    <ellipse cx="${POND[0] - 50}" cy="${POND[1] - 20}" rx="60" ry="16" fill="#fff" opacity=".35"/>
    <ellipse cx="${LAKE[0]}" cy="${LAKE[1] + 20}" rx="${LAKE[2] + 110}" ry="${LAKE[3] + 120}" fill="${sand}" stroke="${shade(sand, .85)}" stroke-width="6"/>
    <path d="${curveD(SHORE)} V5120 H-80Z" fill="${sand}" stroke="${sand}" stroke-width="190"/>
    <path d="${curveD(SHORE)} V5120 H-80Z" fill="${seaOf(T)[0]}" stroke="${seaOf(T)[1]}" stroke-width="14"/>
    <path d="${curveD(RIVER)}" fill="none" stroke="${T.lake[1]}" stroke-width="186" stroke-linecap="round"/>
    <ellipse cx="${LAKE[0]}" cy="${LAKE[1]}" rx="${LAKE[2]}" ry="${LAKE[3]}" fill="${T.lake[0]}" stroke="${T.lake[1]}" stroke-width="10"/>
    ${T.sea ? iceFloes(T) : `<path d="${curveD(SHORE)} V5120 H-80Z" fill="${T.lake[0]}"/>`}${seaWaves()}
    <path d="${curveD(RIVER)}" fill="none" stroke="${T.lake[0]}" stroke-width="166" stroke-linecap="round"/>
    <path d="${curveD(RIVER.map(([x, y]) => [x - 30, y]))}" fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="40 140" opacity=".4"/>
    ${[[4600, 3700], [4900, 3900], [4500, 3960], [5100, 3700]].map(([x, y]) => `<path d="M${x - 50},${y} q25,-12 50,0 t50,0" stroke="#fff" stroke-width="5" fill="none" opacity=".45" stroke-linecap="round"/>`).join("")}
    ${lakeArt(F.lake)}`;
}
// The sea's colours: the lake's, unless the lake is frozen.
const seaOf = T => T.sea || T.lake;
// The sea's waves.
// Where the frozen lake meets the sea: the ice clings to both shores and has broken away in between, along a ragged edge
// (always below the lake's own round one, so that's hidden). The pieces that came off drift out, smaller as they go.
const ICE_EDGE = [[4290, 4318], [4376, 4326], [4410, 4342], [4436, 4306], [4488, 4312], [4508, 4272], [4562, 4280], [4590, 4318], [4622, 4310], [4640, 4326], [4668, 4282], [4724, 4256], [4752, 4270], [4796, 4260], [4816, 4292], [4884, 4300], [4900, 4280], [4950, 4286], [4990, 4334], [5038, 4322], [5066, 4348], [5112, 4330], [5200, 4336]];
const ICE_BITS = [[4548, 4334, 32, 1], [4716, 4310, 27, 4], [4770, 4334, 34, 5], [4926, 4342, 31, 7], [4852, 4350, 20, 3], [4640, 4384, 44, 10], [4478, 4376, 24, 8], [4838, 4408, 36, 2], [4736, 4398, 18, 11], [5010, 4398, 28, 13], [4562, 4420, 19, 9], [4926, 4436, 21, 12], [4690, 4452, 25, 14], [4430, 4432, 14, 6], [4800, 4478, 17, 15], [4590, 4492, 13, 16], [5040, 4470, 15, 17], [4890, 4520, 12, 18], [4720, 4532, 10, 19]];
const iceFloes = T => {
  const [ice, side] = T.lake, P = pts => pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(0)},${y.toFixed(0)}`).join(""), sheet = y => P([[4290, y], ...ICE_EDGE, [5200, y]]) + "Z";
  const slab = (d, h) => `<path d="${d}" transform="translate(0 ${h})" fill="${side}" stroke="${side}" stroke-width="5" stroke-linejoin="round"/>`;   // the thickness of it, below
  return `<clipPath id="tpsea"><path d="${curveD(SHORE)} V5120 H-80Z"/></clipPath><g clip-path="url(#tpsea)">${slab(sheet(4240), 13)}<path d="${sheet(4090)}" fill="${ice}"/><path d="${P(ICE_EDGE)}" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round"/></g>
    <path d="M4508,4272 L4520,4228 L4500,4190 L4514,4150 M4520,4228 L4568,4208 M4668,4282 L4652,4230 L4676,4196 M4816,4292 L4806,4240 L4832,4204 L4818,4150 L4846,4112 M4832,4204 L4880,4190 M4990,4334 L4976,4270 L5002,4228 M4976,4270 L4940,4246" fill="none" stroke="${side}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" opacity=".8"/>
    ${ICE_BITS.map(([x, y, r, n]) => { const k = 5 + n % 3, d = P(Array.from({ length: k }, (_, i) => { const a = (i + seeded(n * 9 + i, 41) * .7) / k * 6.283, q = r * (.72 + seeded(n * 9 + i, 42) * .42); return [x + Math.cos(a) * q * 1.25, y + Math.sin(a) * q * .68]; })) + "Z"; return `${slab(d, 4 + r * .2)}<path d="${d}" fill="#eaf6fd" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>`; }).join("")}`;
};
const seaWaves = () => `${bits(46, i => { const x = seeded(i, 31) * TOWN_W, y = 4640 + seeded(i, 32) * 330; return Math.abs(x - 3860) < 380 ? "" : `<path d="M${x.toFixed(0)},${y.toFixed(0)} q25,-12 50,0 t50,0" stroke="#fff" stroke-width="5" fill="none" opacity=".45" stroke-linecap="round"/>`; })}
  <path d="M3390,4380 H3730 V4500 H3390Z" fill="#c9c2b4" stroke="#2a2550" stroke-width="5" stroke-linejoin="round"/><path d="M3390,4470 H3730 V4530 H3390Z" fill="#9a9488" stroke="#2a2550" stroke-width="5" stroke-linejoin="round"/><path d="M3450,4472 V4528 M3520,4472 V4528 M3590,4472 V4528 M3660,4472 V4528" stroke="#6f6a62" stroke-width="4"/>`;
// What's on the lake (and the river, and the pond): a town feature.
function lakeArt(k) {
  const duck = (x, y, s = 1, c = "#ffd54a") => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="26" ry="14" fill="${c}" stroke="#2a2550" stroke-width="3"/><circle cx="18" cy="-16" r="11" fill="${c}" stroke="#2a2550" stroke-width="3"/><path d="M28,-16 l12,3 l-12,3Z" fill="#ff9a3c" stroke="#2a2550" stroke-width="2"/><circle cx="21" cy="-19" r="2.5" fill="#2a2550"/></g>`;
  if (k === "ducks") return [[4400, 3760], [4480, 3800], [4440, 3830], [5000, 3640], [2620, 3842], [2710, 3888]].map(([x, y], i) => duck(x, y, i % 3 ? .8 : 1, "#f4f1ea")).join("");
  if (k === "swans") return [[4500, 3720], [4620, 3800], [5050, 3900], [2670, 3862]].map(([x, y]) => `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="0" rx="40" ry="18" fill="#fff" stroke="#2a2550" stroke-width="3"/><path d="M28,-4 q18,-10 6,-40 q-4,-14 10,-14" stroke="#2a2550" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M28,-4 q18,-10 6,-40 q-4,-14 10,-14" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M44,-58 l14,4 l-12,4Z" fill="#ff9a3c"/><path d="M-30,-6 q14,-24 40,-8" fill="#fff" stroke="#2a2550" stroke-width="3"/></g>`).join("");
  if (k === "boats") return [[4450, 3740, "#e04848"], [4900, 3640, "#3f7be0"], [5150, 3920, "#ffd54a"]].map(([x, y, c]) => `<g transform="translate(${x} ${y})"><path d="M-50,0 h100 l-18,22 h-64Z" fill="#8a5a36" stroke="#2a2550" stroke-width="4" stroke-linejoin="round"/><path d="M0,0 v-96" stroke="#2a2550" stroke-width="5"/><path d="M4,-92 l52,80 h-52Z" fill="${c}" stroke="#2a2550" stroke-width="3"/><path d="M-4,-80 l-36,66 h36Z" fill="#fff" stroke="#2a2550" stroke-width="3"/></g>`).join("");
  if (k === "lilies") return [...Array.from({ length: 14 }, (_, i) => [4150 + seeded(i, 21) * 1200, 3560 + seeded(i, 22) * 520]).filter(([x, y]) => inEllipse(x, y, LAKE, .9)), [2600, 3842], [2740, 3888], [2650, 3905]].map(([x, y], i) =>
    `<g transform="translate(${Math.round(x)} ${Math.round(y)})"><path d="M0,0 m-30,0 a30,16 0 1,0 60,0 a30,16 0 1,0 -60,0 M0,0 l30,-4 l-6,10Z" fill="#3f9a4a" stroke="#2a6a34" stroke-width="3"/>${i % 2 ? `<circle cx="-6" cy="-6" r="9" fill="#ff9ac0"/><circle cx="-6" cy="-6" r="4" fill="#ffd54a"/>` : ""}</g>`).join("");
  return "";
}

// --- Roads ----------------------------------------------------------------------------------------------------------
function roadsArt(P) {
  const L = townLayout();
  const list = [...L.roads.map(r => [r.d, r.w]), ...L.drives.map(([a, b]) => [`M${rp(a)} L${rp(b)}`, 44])];
  return pathArt(list, P) + squareArt(P) + BRIDGES.map(([x, y]) => bridgeArt(x, y, save.town.f.bridge)).join("");
}
// The Town Square: round paving in the path's own style, with a ring of stones round the middle.
function squareArt(P) {
  const [x, y, r] = SQUARE, layers = P.rainbow ? P.rainbow.map((c, i) => [c, 30 - i * 5]) : [[P.edge, 16], [P.fill, 0]];
  return layers.map(([c, w]) => `<circle cx="${x}" cy="${y}" r="${r + w}" fill="${c}"/>`).join("") +
    `<circle cx="${x}" cy="${y}" r="${r - 40}" fill="none" stroke="${P.rainbow ? "#fff" : P.edge}" stroke-width="5" stroke-dasharray="16 10"/>` +
    `<circle cx="${x}" cy="${y}" r="${r - 90}" fill="none" stroke="${P.rainbow ? "#fff" : P.edge}" stroke-width="4" stroke-dasharray="10 10" opacity=".7"/>`;
}
// A bridge over the river: a deck and railings on both sides (the road itself runs over it). A town feature.
const BRIDGE_STYLES = { stone: { name: "Stone", icon: "🪨" }, wood: { name: "Wooden", icon: "🪵" }, rainbow: { name: "Rainbow", icon: "🌈" }, gold: { name: "Golden", icon: "👑" } };
function bridgeArt(x, y, k) {
  const len = 300, l = x - len / 2, r = x + len / 2;
  const rail = (ry, top) => {
    if (k === "wood") return `<path d="M${l},${ry} H${r}" stroke="#6b4426" stroke-width="12"/>` + Array.from({ length: 9 }, (_, i) => `<rect x="${l + i * len / 8 - 6}" y="${ry - (top ? 34 : 10)}" width="12" height="44" fill="#8a5a36" stroke="#4a2c16" stroke-width="3"/>`).join("") + `<path d="M${l},${ry - (top ? 30 : 6)} H${r}" stroke="#a0703a" stroke-width="8"/>`;
    if (k === "rainbow") return ["#e04848", "#ff9a3c", "#ffd54a", "#3fae5a", "#3f7be0", "#8a4fd6"].map((c, i) => `<path d="M${l},${ry - 14 + i * 5} H${r}" stroke="${c}" stroke-width="6"/>`).join("");
    if (k === "gold") return `<path d="M${l},${ry} H${r}" stroke="#c9900f" stroke-width="22" stroke-linecap="round"/><path d="M${l},${ry - 3} H${r}" stroke="#ffd23f" stroke-width="12" stroke-linecap="round"/>` + Array.from({ length: 5 }, (_, i) => `<circle cx="${l + 30 + i * 60}" cy="${ry - 3}" r="7" fill="#fff6b0"/>`).join("");
    return `<path d="M${l},${ry} H${r}" stroke="#6b7080" stroke-width="26" stroke-linecap="round"/><path d="M${l},${ry - 2} H${r}" stroke="#b4b9c4" stroke-width="18" stroke-dasharray="36 4" stroke-linecap="round"/>`;
  };
  return `<path d="M${l - 10},${y - 66} H${r + 10} V${y + 66} H${l - 10}Z" fill="#0003"/>${rail(y - 58, true)}${rail(y + 60)}`;
}

// --- Things that stand on the map (drawn front to back by how far down they are). -------------------------------
// Each gives [y, svg]. Trees first, worked out once in townLayout.
function treeArt([x, y, r, part], T) {
  const sc = (.8 + r * .6).toFixed(2), dk = part === "woods", c = v => dk ? shade(v, .62) : v;
  if (T.plants && part !== "marsh") return T.plants(x, y, r, sc);
  if (part === "marsh") return r < .55
    ? `<g transform="translate(${x} ${y}) scale(${sc})"><ellipse cx="0" cy="2" rx="26" ry="8" fill="#0002"/><path d="M0,0 v-70 M0,-40 l-26,-22 M0,-56 l22,-26 M-14,-52 l-8,-18 M12,-70 l12,-6" stroke="#5a4a3a" stroke-width="9" stroke-linecap="round" fill="none"/></g>`
    : `<g transform="translate(${x} ${y})"><path d="M-12,0 q-4,-30 -14,-44 M0,0 v-56 M12,0 q4,-30 16,-40" stroke="#5f7a3a" stroke-width="5" fill="none" stroke-linecap="round"/><rect x="-4" y="-70" width="8" height="22" rx="4" fill="#6b4426"/><rect x="-30" y="-56" width="8" height="18" rx="4" fill="#6b4426"/></g>`;
  if (dk && r > .86) // a twisty old tree, only in the woods
    return `<g transform="translate(${x} ${y}) scale(${sc})"><ellipse cx="0" cy="2" rx="34" ry="10" fill="#0003"/><path d="M-8,0 q6,-40 -10,-70 q-10,-20 6,-34 M6,0 q-2,-40 18,-60 q14,-14 4,-34 M0,-50 q-30,-10 -40,-34" stroke="#3a2a30" stroke-width="12" fill="none" stroke-linecap="round"/>` +
      `<circle cx="-14" cy="-108" r="24" fill="${c(T.leaf[0])}" opacity=".9"/><circle cx="22" cy="-98" r="20" fill="${c(T.leaf[2])}" opacity=".9"/><circle cx="-40" cy="-86" r="16" fill="${c(T.leaf[1])}" opacity=".9"/></g>`;
  return r < .45 ? `<g transform="translate(${x} ${y}) scale(${sc})"><ellipse cx="0" cy="2" rx="34" ry="10" fill="#0002"/><rect x="-8" y="-40" width="16" height="42" fill="#7a5233"/><circle cx="0" cy="-66" r="38" fill="${c(T.leaf[0])}"/><circle cx="-20" cy="-50" r="24" fill="${c(T.leaf[1])}"/><circle cx="20" cy="-52" r="26" fill="${c(T.leaf[2])}"/></g>`
    : r < .8 || dk ? `<g transform="translate(${x} ${y}) scale(${sc})"><ellipse cx="0" cy="2" rx="30" ry="9" fill="#0002"/><rect x="-6" y="-14" width="12" height="16" fill="#6b4426"/><polygon points="-34,-10 0,-58 34,-10" fill="${c(T.pine)}"/><polygon points="-26,-36 0,-82 26,-36" fill="${c(T.pine)}"/><polygon points="-18,-60 0,-100 18,-60" fill="${c(T.pine)}"/>${T.snow ? `<polygon points="-10,-78 0,-100 10,-78" fill="#fff"/><path d="M-26,-36 l8,-8 l8,6 l10,-8 l10,8 l8,-6 l8,8" fill="#fff"/>` : ""}</g>`
    : `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="0" rx="26" ry="16" fill="${T.bush[0]}"/><ellipse cx="-12" cy="-6" rx="14" ry="11" fill="${T.bush[1]}"/><circle cx="8" cy="-8" r="3" fill="${T.dots[0]}"/><circle cx="-6" cy="-12" r="3" fill="${T.dots[1]}"/></g>`;
}

// Street lamps: a town feature. Each gives its drawing and where its light is (for the night).
const LAMP_STYLES = { classic: { name: "Classic", icon: "💡" }, lantern: { name: "Lanterns", icon: "🪔" }, neon: { name: "Neon", icon: "💡" }, none: { name: "None", icon: "🚫" } };
function lampArt(x, y, k) {
  if (k === "lantern") return `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="2" rx="16" ry="5" fill="#0003"/><rect x="-5" y="-118" width="10" height="120" fill="#6b4426" stroke="#3a2416" stroke-width="2"/><path d="M0,-112 h30" stroke="#3a2416" stroke-width="5"/><path d="M30,-112 v8" stroke="#3a2416" stroke-width="3"/><rect x="18" y="-104" width="24" height="30" rx="5" fill="#ffcf6b" stroke="#3a2416" stroke-width="3"/><path d="M16,-104 h28 l-6,-8 h-16Z" fill="#3a2416"/></g>`;
  if (k === "neon") return `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="2" rx="14" ry="5" fill="#0003"/><rect x="-4" y="-140" width="8" height="142" rx="4" fill="#d6dbe6" stroke="#6b7080" stroke-width="2"/><rect x="-26" y="-150" width="52" height="12" rx="6" fill="#7ff6ff" stroke="#2a8aa0" stroke-width="2"/></g>`;
  return `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="2" rx="16" ry="5" fill="#0003"/><rect x="-10" y="-14" width="20" height="16" rx="3" fill="#2a2550"/><rect x="-4" y="-120" width="8" height="110" fill="#2a2550"/><path d="M-14,-120 h28 l-6,-22 h-16Z" fill="#ffe08a" stroke="#2a2550" stroke-width="3"/><path d="M-10,-142 h20 l-10,-10Z" fill="#2a2550"/></g>`;
}
const lampLight = (x, y, k) => k === "none" ? null : k === "lantern" ? [x + 30, y - 90] : k === "neon" ? [x, y - 144] : [x, y - 130];

// The middle of the Town Square: a town feature. The statue is of the first person you saved.
const SQUARE_STYLES = { fountain: { name: "Fountain", icon: "⛲" }, statue: { name: "Statue of you", icon: "🗿" }, clock: { name: "Clock tower", icon: "🕰️" },
  bandstand: { name: "Bandstand", icon: "🎺" }, tree: { name: "Giant tree", icon: "🌳" }, xmas: { name: "Christmas tree", icon: "🎄" } };
function squareMiddle(k, T) {
  const [x, y] = SQUARE;
  if (k === "xmas") return xmasTree(x, y + 40, 2.6) + `<g transform="translate(${x} ${y + 40})">${[[-80, 0], [70, 6], [-40, 14], [100, -4]].map(([a, b], i) => `<g transform="translate(${a} ${b}) scale(2)"><rect x="-12" y="-20" width="24" height="20" rx="2" fill="${XMAS_C[i]}" stroke="#1b1848" stroke-width="1.5"/><path d="M0,-20 v20 M-12,-10 h24" stroke="${XMAS_C[i + 1]}" stroke-width="3"/></g>`).join("")}</g>`;
  if (k === "statue") {
    const who = save.people?.[0]?.pick || DEFAULT;
    return `<g transform="translate(${x} ${y + 40})"><defs><filter id="stone" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values=".3 .5 .2 0 .08  .3 .5 .2 0 .08  .3 .5 .2 0 .12  0 0 0 1 0"/></filter></defs>
      <ellipse cx="0" cy="4" rx="96" ry="20" fill="#0003"/><rect x="-80" y="-60" width="160" height="62" rx="6" fill="#b4b9c4" ${ol()}/><rect x="-92" y="-74" width="184" height="18" rx="5" fill="#cfd3dc" ${ol()}/>
      <text x="0" y="-18" text-anchor="middle" font-size="22" font-weight="900" fill="#4a4f5c">${esc(save.people?.[0]?.name || "Our hero")}</text>
      <g filter="url(#stone)">${nest(personArt(who), -120, -360, 240, 288)}</g></g>`;
  }
  if (k === "clock") return `<g transform="translate(${x} ${y + 30})"><ellipse cx="0" cy="4" rx="70" ry="16" fill="#0003"/><rect x="-44" y="-300" width="88" height="300" fill="#d9c9a8" ${ol()}/>
    ${Array.from({ length: 10 }, (_, i) => `<path d="M-44,${-30 * i - 30} h88" stroke="#b8a780" stroke-width="2"/>`).join("")}
    <path d="M-56,-300 L0,-380 L56,-300Z" fill="#3a3f8f" ${ol()}/><circle cx="0" cy="-240" r="34" fill="#fff" ${ol()}/>
    <path d="M0,-240 v-24 M0,-240 l16,10" stroke="#2a2550" stroke-width="5" stroke-linecap="round"/><path d="M-18,0 v-60 a18,18 0 0,1 36,0 v60Z" fill="#6b3f24" ${ol()}/></g>`;
  if (k === "bandstand") return `<g transform="translate(${x} ${y + 40})"><ellipse cx="0" cy="4" rx="140" ry="24" fill="#0003"/><rect x="-130" y="-30" width="260" height="32" fill="#f4f1ea" ${ol()}/>
    ${[-110, -55, 0, 55, 110].map(c => `<rect x="${c - 5}" y="-150" width="10" height="120" fill="#fff" ${ol(undefined, 3)}/>`).join("")}
    <path d="M-150,-150 h300 L0,-230Z" fill="#e04848" ${ol()}/><path d="M-150,-150 q37,24 75,0 t75,0 t75,0 t75,0" fill="#fff" ${ol(undefined, 3)}/>
    <text x="-40" y="-60" font-size="40">🎺</text><text x="20" y="-70" font-size="30">🎵</text></g>`;
  if (k === "tree") return `<g transform="translate(${x} ${y + 40})"><ellipse cx="0" cy="4" rx="150" ry="28" fill="#0003"/><path d="M-30,0 q10,-100 -10,-170 h60 q-20,70 -10,170Z" fill="#7a5233" ${ol()}/>
    ${T.plants ? T.plants(0, -150, .2, 2.6) : `<circle cx="0" cy="-260" r="120" fill="${T.leaf[0]}"/><circle cx="-90" cy="-200" r="80" fill="${T.leaf[1]}"/><circle cx="90" cy="-210" r="84" fill="${T.leaf[2]}"/><circle cx="20" cy="-330" r="70" fill="${T.leaf[1]}"/>`}
    <path d="M50,-170 v100 M80,-170 v100" stroke="#8a5a36" stroke-width="3"/><rect x="44" y="-74" width="42" height="10" rx="3" fill="#e04848" ${ol(undefined, 2)}/></g>`;
  return `<g transform="translate(${x} ${y + 30})"><ellipse rx="120" ry="52" fill="#9aa3b5" ${ol()}/><ellipse rx="100" ry="40" fill="${T.lake[0]}"/>
    <rect x="-14" y="-90" width="28" height="90" fill="#9aa3b5" ${ol()}/><ellipse cx="0" cy="-90" rx="44" ry="14" fill="#9aa3b5" ${ol()}/>
    <path d="M0,-96 q-40,-30 -62,40 M0,-96 q40,-30 62,40 M0,-96 q-14,-40 -30,-6 M0,-96 q14,-40 30,-6" stroke="#bfefff" stroke-width="6" fill="none" stroke-linecap="round"/></g>`;
}

// Misty Woods' magic: a town feature.
const WOODS_STYLES = { mist: { name: "Mist", icon: "🌫️" }, fireflies: { name: "Fireflies", icon: "✨" }, mushrooms: { name: "Glowing mushrooms", icon: "🍄" }, all: { name: "All of them", icon: "🔮" }, none: { name: "None", icon: "🚫" } };
const shroom = ([x, y, i]) => { const c = ["#7ff6ff", "#c58bff", "#8aff9a"][i % 3];
  return `<g transform="translate(${x} ${y})"><circle cx="0" cy="-16" r="26" fill="${c}" opacity=".25"/>${[[-10, 0, 1], [8, 2, .75], [0, -2, .55]].map(([dx, dy, s]) =>
    `<path d="M${dx - 2},${dy} v${-14 * s}" stroke="#eee" stroke-width="${5 * s}"/><path d="M${dx - 13 * s},${dy - 13 * s} a${13 * s},${11 * s} 0 0,1 ${26 * s},0Z" fill="${c}" stroke="#2a2550" stroke-width="2"/>`).join("")}</g>`; };
function woodsMagic(k) {
  const L = townLayout(), on = v => k === v || k === "all";
  return (on("mist") ? `<g pointer-events="none"><defs><radialGradient id="mistg"><stop offset="0" stop-color="#efe8ff" stop-opacity=".55"/><stop offset=".6" stop-color="#e2d8ff" stop-opacity=".3"/><stop offset="1" stop-color="#e2d8ff" stop-opacity="0"/></radialGradient></defs>` +
    `${Array.from({ length: 16 }, (_, i) => [seeded(i, 31) * 2100 + 50, seeded(i, 32) * 1700 + 100, i]).filter(([x, y]) => inPoly(x, y, L.woods)).map(([x, y, i]) => `<ellipse class="mist" style="animation-delay:-${i * 1.7}s" cx="${Math.round(x)}" cy="${Math.round(y)}" rx="${300 + i * 12}" ry="${80 + i * 4}" fill="url(#mistg)"/>`).join("")}</g>` : "") +
    (on("fireflies") ? `<g pointer-events="none">${L.flies.map(([x, y], i) => `<circle class="fly" style="animation-delay:-${(i * .37) % 3}s" cx="${Math.round(x)}" cy="${Math.round(y)}" r="5" fill="#fff68a"/>`).join("")}</g>` : "");
}

// The secrets' drawings, each standing at its own (0, 0).
const SECRET_ART = {
  football: () => `<ellipse cx="0" cy="2" rx="30" ry="7" fill="#0003"/><circle cx="0" cy="-26" r="27" fill="#fff" ${ol(undefined, 3)}/><path d="M0,-38 l11,8 l-4,13 h-14 l-4,-13Z" fill="#2a2550"/><path d="M0,-38 V-53 M11,-30 L25,-35 M7,-17 L16,-5 M-7,-17 L-16,-5 M-11,-30 L-25,-35" stroke="#2a2550" stroke-width="3"/>`,
  flamingo: () => `<ellipse cx="0" cy="2" rx="26" ry="6" fill="#0003"/><path d="M-4,0 V-40 M4,-18 L12,-28 L4,-40" stroke="#e0607a" stroke-width="4" fill="none"/><path d="M22,-54 C40,-70 14,-84 26,-100" stroke="#2a2550" stroke-width="14" fill="none" stroke-linecap="round"/><ellipse cx="0" cy="-52" rx="28" ry="17" fill="#ff8fa8" ${ol(undefined, 3)}/><path d="M22,-54 C40,-70 14,-84 26,-100" stroke="#ff8fa8" stroke-width="8" fill="none" stroke-linecap="round"/><circle cx="29" cy="-101" r="10" fill="#ff8fa8" ${ol(undefined, 3)}/><path d="M37,-104 l14,4 l-6,10 l-8,-6Z" fill="#2a2550"/><circle cx="31" cy="-104" r="2.500" fill="#2a2550"/><path d="M-16,-54 q14,12 28,0" stroke="#e0607a" stroke-width="3" fill="none"/>`,
  mole: () => `<path d="M-48,4 q10,-30 48,-30 q38,0 48,30Z" fill="#7a5233" ${ol(undefined, 3)}/><path d="M-20,-20 v-24 a20,20 0 0,1 40,0 v24Z" fill="#4a4058" ${ol(undefined, 3)}/><circle cx="0" cy="-40" r="6" fill="#ff8fa8"/><circle cx="-9" cy="-49" r="6" fill="#cfeefa" ${ol(undefined, 2)}/><circle cx="9" cy="-49" r="6" fill="#cfeefa" ${ol(undefined, 2)}/><path d="M-30,-30 l20,5 l20,-5 l20,5 v20 l-20,-5 l-20,5 l-20,-5Z" fill="#f4e2b0" ${ol(undefined, 2.5)}/><path d="M-20,-16 q14,-8 26,2" stroke="#e04848" stroke-width="2.500" stroke-dasharray="4 3" fill="none"/>`,
  homework: () => `<ellipse cx="0" cy="2" rx="34" ry="6" fill="#0002"/><path d="M-28,-2 L-22,-62 L24,-58 L27,-44 q-12,2 -8,10 q-8,4 -1,12 q-7,8 2,18Z" fill="#fff" ${ol(undefined, 3)}/><path d="M-15,-50 L15,-47 M-16,-39 L10,-37 M-17,-28 L8,-26" stroke="#7fa8d8" stroke-width="3"/><text x="-12" y="-6" font-size="20" font-weight="700" fill="#e04848">2/10</text>`,
  star: () => `<path d="M0,-66 L8,-38 L36,-30 L8,-22 L0,6 L-8,-22 L-36,-30 L-8,-38Z" transform="rotate(14 0 -30)" fill="#aab4cc" ${ol(undefined, 3)}/><circle cx="0" cy="-30" r="6" fill="#2a2550"/>`,
  bin: () => `<ellipse cx="0" cy="2" rx="32" ry="7" fill="#0003"/><path d="M-20,-46 q-4,-34 20,-36 q24,2 20,36Z" fill="#7fe05a" ${ol(undefined, 3)}/><path d="M-10,-78 l-6,-14 M10,-78 l6,-14" stroke="#2a2550" stroke-width="3"/><circle cx="-16" cy="-93" r="4" fill="#ff7ab8"/><circle cx="16" cy="-93" r="4" fill="#ff7ab8"/><ellipse cx="-8" cy="-60" rx="5" ry="8" fill="#2a2550"/><ellipse cx="8" cy="-60" rx="5" ry="8" fill="#2a2550"/><path d="M-26,-46 h52 l-5,48 h-42Z" fill="#8a94a8" ${ol(undefined, 3)}/><path d="M-10,-38 v32 M10,-38 v32" stroke="#5a6478" stroke-width="4"/><path d="M-32,-86 q32,-28 64,-2Z" fill="#8a94a8" transform="translate(4 -14) rotate(12)" ${ol(undefined, 3)}/>`,
  cape: () => `<path d="M-54,2 V-74 M54,2 V-74" stroke="#7a5233" stroke-width="7" stroke-linecap="round"/><path d="M-54,-70 Q0,-58 54,-70" stroke="#2a2550" stroke-width="3" fill="none"/><path d="M-40,-67 Q-20,-62 -4,-62 L0,-14 Q-20,-24 -46,-12Z" fill="#e04848" ${ol(undefined, 3)}/><path d="M12,-62 h28 l-4,22 l-10,-8 l-10,8Z" fill="#3f7be0" ${ol(undefined, 3)}/>`,
  crab: () => `<ellipse cx="0" cy="2" rx="40" ry="7" fill="#0002"/><path d="M-26,-10 l-16,10 M-28,-18 l-18,2 M26,-10 l16,10 M28,-18 l18,2" stroke="#c03a2a" stroke-width="5" stroke-linecap="round"/><path d="M-26,-26 q-20,-4 -18,-24 l9,9 l7,-10 q8,14 2,25Z M26,-26 q20,-4 18,-24 l-9,9 l-7,-10 q-8,14 -2,25Z" fill="#ff6a4a" ${ol(undefined, 3)}/><ellipse cx="0" cy="-18" rx="30" ry="18" fill="#ff6a4a" ${ol(undefined, 3)}/><circle cx="-9" cy="-22" r="5" fill="#fff"/><circle cx="9" cy="-22" r="5" fill="#fff"/><circle cx="-8" cy="-21" r="2.500" fill="#2a2550"/><circle cx="10" cy="-21" r="2.500" fill="#2a2550"/><path d="M-22,-36 h44 M-14,-36 v-28 h28 v28Z" fill="#2a2550" stroke="#2a2550" stroke-width="6" stroke-linejoin="round"/><path d="M-14,-42 h28" stroke="#e04848" stroke-width="6"/>`,
  scoop: () => `<ellipse cx="4" cy="0" rx="46" ry="11" fill="#ffb8d0"/><circle cx="-4" cy="-16" r="21" fill="#ffb8d0" ${ol(undefined, 3)}/><path d="M-22,-28 L10,-34 L-20,-82Z" fill="#e0a050" ${ol(undefined, 3)}/><path d="M-18,-46 L2,-48 M-20,-62 L-8,-64" stroke="#a86a2a" stroke-width="2.500"/><circle cx="26" cy="-5" r="6" fill="#e04848" ${ol(undefined, 2)}/>`,
  tail: () => `<g class="bob"><path d="M-12,4 Q-6,-30 -4,-46 Q-40,-44 -56,-78 Q-20,-84 0,-60 Q20,-84 56,-78 Q40,-44 4,-46 Q6,-30 12,4Z" fill="#4a6ab0" ${ol(undefined, 3)}/></g><ellipse cx="0" cy="4" rx="46" ry="11" fill="#e8f7ff" opacity=".8"/>`,
  periscope: () => `<g class="bob"><path d="M-9,4 V-56 q0,-16 16,-16 h22 v24 h-20 V4Z" fill="#ffc83d" ${ol(undefined, 3)}/><circle cx="29" cy="-60" r="11" fill="#cfeefa" ${ol(undefined, 3)}/><circle cx="31" cy="-60" r="4" fill="#2a2550"/></g><ellipse cx="0" cy="4" rx="34" ry="9" fill="#e8f7ff" opacity=".7"/>`,
  scarecrow: () => `<ellipse cx="0" cy="2" rx="22" ry="6" fill="#0003"/><path d="M0,0 V-70 M-44,-46 L30,-52 L48,-82" stroke="#7a5233" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M-32,-56 L30,-61 L27,-42 L17,-42 L20,-12 H-20 L-16,-40 L-32,-37Z" fill="#c05a3a" ${ol(undefined, 3)}/><circle cx="0" cy="-74" r="17" fill="#f0d090" ${ol(undefined, 3)}/><path d="M-8,-68 q8,7 16,0" stroke="#2a2550" stroke-width="2.500" fill="none"/><circle cx="-6" cy="-77" r="2.500" fill="#2a2550"/><circle cx="6" cy="-77" r="2.500" fill="#2a2550"/><path d="M-26,-86 H26 M-12,-88 L0,-114 L12,-88Z" fill="#8a5a36" stroke="#2a2550" stroke-width="5" stroke-linejoin="round"/>`,
  chest: () => `<ellipse cx="0" cy="2" rx="40" ry="9" fill="#0003"/><rect x="-34" y="-40" width="68" height="42" rx="4" fill="#8a5a36" ${ol(undefined, 3)}/><path d="M-34,-40 q34,-30 68,0Z" fill="#a0703a" ${ol(undefined, 3)}/><rect x="-6" y="-46" width="12" height="16" fill="#ffd23f" ${ol(undefined, 2)}/><path d="M-34,-20 h68" stroke="#ffd23f" stroke-width="4"/><circle cx="-20" cy="-48" r="4" fill="#ffd23f"/><circle cx="18" cy="-50" r="3" fill="#fff6b0"/>`,
  fairy: () => Array.from({ length: 9 }, (_, i) => { const a = i / 9 * Math.PI * 2, x = Math.round(Math.cos(a) * 70), y = Math.round(Math.sin(a) * 30);
    return `<g transform="translate(${x} ${y})"><path d="M0,0 v-14" stroke="#fff" stroke-width="5"/><path d="M-12,-12 a12,10 0 0,1 24,0Z" fill="#e04848" stroke="#2a2550" stroke-width="2"/><circle cx="-4" cy="-17" r="2" fill="#fff"/><circle cx="4" cy="-15" r="2" fill="#fff"/></g>`; }).join("") + `<text x="-10" y="-30" font-size="26">🧚</text>`,
  ufo: () => `<circle cx="0" cy="0" r="120" fill="none" stroke="#b8963a" stroke-width="14"/><circle cx="0" cy="0" r="70" fill="none" stroke="#b8963a" stroke-width="10"/><circle cx="0" cy="0" r="22" fill="#b8963a"/>
    <g class="hover"><path d="M-40,-130 l40,120 l40,-120Z" fill="#bfffef" opacity=".35"/><ellipse cx="0" cy="-140" rx="64" ry="20" fill="#aab4cc" ${ol(undefined, 3)}/><path d="M-30,-152 a30,26 0 0,1 60,0Z" fill="#7ff6ff" ${ol(undefined, 3)}/>${[-40, -14, 14, 40].map(x => `<circle cx="${x}" cy="-138" r="5" fill="#ffd23f"/>`).join("")}</g>`,
  duck: () => `<g class="bob"><ellipse cx="0" cy="0" rx="26" ry="14" fill="#ffd23f" stroke="#a87a10" stroke-width="3"/><circle cx="16" cy="-16" r="12" fill="#ffd23f" stroke="#a87a10" stroke-width="3"/><path d="M27,-16 l13,3 l-13,4Z" fill="#ff7a1a"/><circle cx="19" cy="-19" r="2.5" fill="#2a2550"/><path d="M-6,-24 l4,-10 l4,10 l8,-6 l-2,10Z" fill="#ffd23f" stroke="#a87a10" stroke-width="2"/></g>`,
  egg: () => `<ellipse cx="0" cy="2" rx="50" ry="12" fill="#0003"/><path d="M-50,0 q50,24 100,0 q-10,-16 -50,-14 q-40,-2 -50,14Z" fill="#a0703a" stroke="#5a3a1a" stroke-width="3"/>
    <ellipse cx="0" cy="-30" rx="24" ry="32" fill="#8a4fd6" ${ol(undefined, 3)}/><circle cx="-8" cy="-40" r="5" fill="#ffd23f"/><circle cx="8" cy="-24" r="6" fill="#2ee6c5"/><circle cx="6" cy="-48" r="3" fill="#ff7ab8"/>`,
  cat: () => `<path d="M-20,0 q-2,-26 20,-30 q20,4 18,30Z" fill="#ff9a3c" ${ol(undefined, 3)}/><circle cx="2" cy="-38" r="14" fill="#ff9a3c" ${ol(undefined, 3)}/><path d="M-10,-46 l2,-14 l8,10 M8,-48 l6,-12 l2,14" fill="#ff9a3c" ${ol(undefined, 3)}/><path d="M18,-4 q22,-4 18,-28" stroke="#2a2550" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M18,-4 q22,-4 18,-28" stroke="#ff9a3c" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M-4,-40 q2,2 4,0 M6,-40 q2,2 4,0" stroke="#2a2550" stroke-width="2" fill="none"/>`,
  gnome: () => `<ellipse cx="0" cy="2" rx="22" ry="6" fill="#0003"/><path d="M-16,0 q0,-28 16,-30 q16,2 16,30Z" fill="#3f7be0" ${ol(undefined, 3)}/><circle cx="0" cy="-36" r="10" fill="#f6c9a0" ${ol(undefined, 2)}/><path d="M-12,-34 q12,22 24,0 q-12,6 -24,0Z" fill="#fff" ${ol(undefined, 2)}/><path d="M-12,-40 L0,-78 L12,-40Z" fill="#e04848" ${ol(undefined, 3)}/>`,
  teddy: () => `<rect x="-40" y="-36" width="80" height="10" rx="3" fill="#8a5a36" ${ol(undefined, 2)}/><path d="M-34,-26 v26 M34,-26 v26" stroke="#4a2c16" stroke-width="6"/><circle cx="0" cy="-50" r="14" fill="#c98a4a" ${ol(undefined, 2)}/><circle cx="0" cy="-70" r="11" fill="#c98a4a" ${ol(undefined, 2)}/><circle cx="-9" cy="-79" r="5" fill="#c98a4a" ${ol(undefined, 2)}/><circle cx="9" cy="-79" r="5" fill="#c98a4a" ${ol(undefined, 2)}/><circle cx="-4" cy="-72" r="1.8" fill="#2a2550"/><circle cx="4" cy="-72" r="1.8" fill="#2a2550"/>`,
  bottle: () => `<g transform="rotate(-20)"><rect x="-26" y="-14" width="44" height="24" rx="10" fill="#9fe8c8" opacity=".85" ${ol(undefined, 3)}/><rect x="16" y="-8" width="16" height="12" rx="3" fill="#9fe8c8" ${ol(undefined, 3)}/><rect x="30" y="-7" width="8" height="10" fill="#a0703a"/><rect x="-16" y="-8" width="24" height="12" rx="2" fill="#fff6dc"/></g>`,
  ghost: () => `<g class="bob" opacity=".9"><path d="M-26,0 v-40 a26,26 0 0,1 52,0 v40 l-9,-8 l-8,8 l-9,-8 l-9,8 l-8,-8Z" fill="#fff" ${ol(undefined, 3)}/><ellipse cx="-9" cy="-44" rx="5" ry="7" fill="#2a2550"/><ellipse cx="9" cy="-44" rx="5" ry="7" fill="#2a2550"/><ellipse cx="0" cy="-28" rx="6" ry="5" fill="#2a2550"/></g>`,
  mermaid: () => `<ellipse cx="0" cy="4" rx="56" ry="12" fill="#fff" opacity=".35"/><path d="M-30,-6 q30,10 50,-4" stroke="#2ee6c5" stroke-width="14" fill="none" stroke-linecap="round"/><path d="M20,-10 l22,-22 l-4,24 l20,4Z" fill="#2ee6c5" ${ol(undefined, 3)}/>
    <path d="M-34,-4 v-26 q0,-10 10,-10 q10,0 10,10 v26" fill="#f6c9a0" ${ol(undefined, 2.5)}/><circle cx="-24" cy="-50" r="13" fill="#f6c9a0" ${ol(undefined, 2.5)}/><path d="M-38,-52 q2,-20 16,-16 q14,2 12,14 q-2,-8 -8,-8 q4,10 -2,30 q-4,-18 -8,-20 q-8,10 -10,0Z" fill="#e04848" ${ol(undefined, 2)}/><circle cx="-20" cy="-50" r="2" fill="#2a2550"/>`,
  frog: () => `<ellipse cx="0" cy="0" rx="40" ry="14" fill="#3f9a4a" stroke="#2a6a34" stroke-width="3"/><ellipse cx="0" cy="-14" rx="22" ry="16" fill="#5cbf5c" ${ol(undefined, 3)}/><circle cx="-10" cy="-30" r="8" fill="#5cbf5c" ${ol(undefined, 2.5)}/><circle cx="10" cy="-30" r="8" fill="#5cbf5c" ${ol(undefined, 2.5)}/><circle cx="-10" cy="-31" r="3" fill="#2a2550"/><circle cx="10" cy="-31" r="3" fill="#2a2550"/><path d="M-8,-14 q8,6 16,0" stroke="#2a2550" stroke-width="2.5" fill="none"/><path d="M-12,-38 l3,-12 l6,8 l3,-10 l3,10 l6,-8 l3,12Z" fill="#ffd23f" stroke="#a87a10" stroke-width="2"/>`,
  crystal: () => `<ellipse cx="0" cy="2" rx="36" ry="8" fill="#0003"/><circle cx="0" cy="-30" r="40" fill="#c58bff" opacity=".25"/>${[[-14, 40, -8, "#a78bfa"], [0, 62, 0, "#7ff6ff"], [16, 36, 10, "#c58bff"]].map(([x, h, a, c]) => `<path d="M${x - 9},0 L${x - 9},${-h + 12} L${x},${-h} L${x + 9},${-h + 12} L${x + 9},0Z" fill="${c}" transform="rotate(${a} ${x} 0)" ${ol(undefined, 2.5)}/>`).join("")}`,
  kite: () => `<path d="M0,0 q-30,30 -10,60 q14,20 -6,44" stroke="#2a2550" stroke-width="2" fill="none"/>${[20, 40, 62, 84].map((y, i) => `<path d="M${-14 + (i % 2) * 8},${y} l6,-4 l6,4 l-6,4Z" fill="${["#e04848", "#ffd54a", "#3f7be0", "#3fae5a"][i]}"/>`).join("")}<path d="M0,-70 L30,-30 L0,0 L-30,-30Z" fill="#ff7ab8" ${ol(undefined, 3)}/><path d="M0,-70 V0 M-30,-30 H30" stroke="#2a2550" stroke-width="2"/>`,
  owl: () => `<rect x="-26" y="-20" width="52" height="22" rx="6" fill="#7a5233" ${ol(undefined, 3)}/><ellipse cx="0" cy="-20" rx="26" ry="6" fill="#c9a26e" stroke="#2a2550" stroke-width="3"/><ellipse cx="0" cy="-48" rx="20" ry="26" fill="#a0703a" ${ol(undefined, 3)}/><path d="M-18,-66 l4,-12 l8,8 M18,-66 l-4,-12 l-8,8" fill="#a0703a" ${ol(undefined, 2.5)}/><circle cx="-8" cy="-56" r="8" fill="#fff6dc" ${ol(undefined, 2)}/><circle cx="8" cy="-56" r="8" fill="#fff6dc" ${ol(undefined, 2)}/><circle cx="-8" cy="-56" r="3.5" fill="#2a2550"/><circle cx="8" cy="-56" r="3.5" fill="#2a2550"/><path d="M-4,-46 l4,6 l4,-6Z" fill="#ff9a3c"/><ellipse cx="0" cy="-34" rx="11" ry="9" fill="#e8c99a"/>`,
  map: () => `<ellipse cx="0" cy="2" rx="40" ry="7" fill="#0002"/><path d="M-36,-6 l12,-24 l24,6 l24,-8 l14,22 l-22,10 l-26,-6Z" fill="#f4e2b0" ${ol(undefined, 3)}/><path d="M-20,-16 q10,-8 20,0 t16,-4" stroke="#8a5a36" stroke-width="2" stroke-dasharray="4 3" fill="none"/><path d="M14,-24 l10,10 M24,-24 l-10,10" stroke="#e04848" stroke-width="4" stroke-linecap="round"/>`,
  clover: () => `<path d="M0,0 q4,-14 0,-26" stroke="#2a6a34" stroke-width="4" fill="none"/>${[0, 90, 180, 270].map(a => `<path d="M0,-30 c-4,-16 -22,-14 -16,0 c-14,6 -2,22 16,0Z" fill="#3fae5a" stroke="#2a6a34" stroke-width="2" transform="rotate(${a} 0 -30)"/>`).join("")}`,
  fox: () => `<ellipse cx="0" cy="2" rx="40" ry="8" fill="#0002"/><path d="M-34,0 q-4,-34 30,-36 q30,0 36,30 q-30,14 -66,6Z" fill="#ff8a3c" ${ol(undefined, 3)}/><path d="M24,-4 q22,-4 16,-24 q-10,-6 -22,4" fill="#ff8a3c" ${ol(undefined, 3)}/><path d="M38,-22 l-6,6 l6,4Z" fill="#fff"/><path d="M-30,-2 q14,-10 30,-6" stroke="#2a2550" stroke-width="2" fill="none"/><path d="M-6,-28 l-6,-12 l10,4Z M4,-32 l2,-12 l6,10Z" fill="#ff8a3c" ${ol(undefined, 2)}/><path d="M-2,-22 q4,3 8,0" stroke="#2a2550" stroke-width="2" fill="none"/><text x="10" y="-40" font-size="16" font-weight="900" fill="#fff">z z</text>`,
  rocket: () => `<ellipse cx="0" cy="2" rx="26" ry="6" fill="#0003"/><path d="M-12,-10 v-40 q12,-30 24,0 v40Z" fill="#f4f1ea" ${ol(undefined, 3)}/><path d="M-12,-14 l-12,14 h12Z M12,-14 l12,14 h-12Z" fill="#e04848" ${ol(undefined, 2.5)}/><circle cx="0" cy="-44" r="6" fill="#7ec8f2" ${ol(undefined, 2)}/><path d="M-6,-10 l6,10 l6,-10Z" fill="#ffd23f"/>`,
  bone: () => `<ellipse cx="0" cy="0" rx="56" ry="12" fill="#c9a26e"/><g transform="rotate(-12)"><rect x="-36" y="-14" width="72" height="16" rx="8" fill="#f4efe0" ${ol(undefined, 3)}/>${[-1, 1].map(s => `<circle cx="${s * 40}" cy="-16" r="11" fill="#f4efe0" ${ol(undefined, 3)}/><circle cx="${s * 40}" cy="2" r="11" fill="#f4efe0" ${ol(undefined, 3)}/>`).join("")}<rect x="-36" y="-12" width="72" height="12" fill="#f4efe0"/></g>`,
  snail: () => `<ellipse cx="0" cy="2" rx="34" ry="6" fill="#0002"/><path d="M-34,0 q0,-10 14,-10 h40 q8,0 10,-14 q2,-10 8,-10" stroke="#2a2550" stroke-width="2" fill="#c9e88a"/><path d="M-34,0 h60 q8,0 10,-14 q2,-10 8,-10 q6,0 6,10 q0,14 -18,14 h-66Z" fill="#c9e88a" ${ol(undefined, 2.5)}/><path d="M38,-28 l-4,-12 M44,-26 l2,-12" stroke="#2a2550" stroke-width="2.5"/><circle cx="-6" cy="-24" r="22" fill="#ff9a3c" ${ol(undefined, 3)}/><path d="M-6,-24 m-12,0 a12,12 0 1,1 12,12 a7,7 0 1,1 -6,-7" stroke="#c9600a" stroke-width="3" fill="none"/><circle cx="-6" cy="-30" r="9" fill="#fff" ${ol(undefined, 2)}/><text x="-6" y="-26" text-anchor="middle" font-size="11" font-weight="900" fill="#2a2550">1</text>`,
  eyes: () => `<ellipse cx="0" cy="0" rx="60" ry="24" fill="#2f3d2a" stroke="#3a5236" stroke-width="4"/><g class="blink"><ellipse cx="-16" cy="-4" rx="10" ry="8" fill="#e8ff5a"/><ellipse cx="16" cy="-4" rx="10" ry="8" fill="#e8ff5a"/><circle cx="-14" cy="-4" r="4" fill="#1d1b26"/><circle cx="18" cy="-4" r="4" fill="#1d1b26"/></g>`,
};
const found = () => huntFound;
function secretArt(s) {
  const got = found().includes(s.id);
  return `<g transform="translate(${s.x} ${s.y})" class="secret${got ? " got" : ""}" data-secret="${s.id}">${SECRET_ART[s.id]()}
    ${got ? "" : `<path class="glint" d="M40,-60 Q40,-48 52,-48 Q40,-48 40,-36 Q40,-48 28,-48 Q40,-48 40,-60Z" fill="#fff"/>`}
    <rect x="-70" y="-110" width="140" height="130" fill="transparent"/></g>`;
}
function findSecret(id) {
  const s = SECRETS.find(s => s.id === id), f = huntFound;
  if (f.includes(id)) return remark(`🔍 You already found ${s.name}.`, 2000);
  f.push(id);
  if (f.length === SECRETS.length) { drawTown(true); return secretParty(); }
  toast(`🔍 Secret found: ${s.name}! (${f.length} of ${SECRETS.length})`, 3000);
  spellSound(4);
  drawTown(true);
}
// Every secret found: a big celebration over the map. A trophy drops in, the ten secrets pop up round it one by
// one, fireworks go off and confetti falls, with a fanfare. "Yay!" (or a tap outside the card) closes it.
function secretParty() {
  $("hunted")?.remove();
  const C = ["#ff6b8a", "#ffd54a", "#2ee6c5", "#a78bfa", "#ff9a3c", "#7ec8f2", "#fff"];
  const pics = SECRETS.map((s, i) => `<div class="hsec" style="animation-delay:${(0.9 + i * .18).toFixed(2)}s"><svg viewBox="-150 -230 300 270">${SECRET_ART[s.id]()}</svg><span>${esc(s.name)}</span></div>`).join("");
  const booms = bits(7, i => `<div class="hboom" style="left:${(8 + rnd(i) * 84).toFixed(1)}%;top:${(8 + rnd(i + 4) * 50).toFixed(1)}%;animation-delay:${(0.6 + i * .55).toFixed(2)}s">` +
    bits(12, j => `<i style="--a:${j * 30}deg;background:${C[(i + j) % C.length]}"></i>`) + `</div>`);
  const conf = bits(60, i => `<i class="hconf" style="left:${(rnd(i) * 100).toFixed(1)}%;background:${C[i % C.length]};animation-delay:${(rnd(i + 9) * 3).toFixed(2)}s;animation-duration:${(2.6 + rnd(i + 2) * 2).toFixed(2)}s"></i>`);
  const box = document.createElement("div");
  box.id = "hunted";
  box.innerHTML = `${booms}${conf}<div class="hcard"><div class="htrophy">🏆</div><h2>Secret Master!</h2>
    <p>You found all ${SECRETS.length} secrets hidden in town!</p><div class="hfound">${pics}</div>
    <p class="hsmall">New secrets will be hiding next time you play.</p><button class="big go" data-yay>🎉 Yay!</button></div>`;
  box.onclick = e => { if (e.target.closest("[data-yay]") || !e.target.closest(".hcard")) box.remove(); };
  $("town").append(box);
  for (const svg of box.querySelectorAll(".hsec svg")) { const b = svg.getBBox(), pad = 10;   // each secret fills its tile
    if (b.width) svg.setAttribute("viewBox", `${b.x - pad} ${b.y - pad} ${b.width + pad * 2} ${b.height + pad * 2}`); }
  tune([[523, 1], [659, 1], [784, 1], [1047, 2], [784, 1], [1047, 3]], .16, "square", .05);
  setTimeout(() => tune([[784, .5], [988, .5], [1175, .5], [1568, 2]], .14, "triangle", .07), 1500);
}

// --- The everyday buildings. ---------------------------------------------------------------------------------------
const win = (x, y, w = 44, h = 44, glass = "#9fd8f0") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${glass}" ${ol(undefined, 3)}/><path d="M${x + w / 2},${y} v${h} M${x},${y + h / 2} h${w}" stroke="#2a2550" stroke-width="2.5"/>`;
const signBoard = (y, w, text, bg, fg = "#fff", size = 24) => `<rect x="${-w / 2}" y="${y}" width="${w}" height="40" rx="8" fill="${bg}" ${ol(undefined, 3)}/><text x="0" y="${y + 28}" text-anchor="middle" font-size="${size}" font-weight="900" fill="${fg}" letter-spacing="2">${text}</text>`;
const doorArt = (w, h, c) => `<rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" rx="5" fill="${c}" ${ol()}/><circle cx="${w / 2 - 10}" cy="${-h / 2}" r="4" fill="#ffd23f"/>`;
const DECOR_ART = {
  townhall: () => `<rect x="-170" y="-230" width="340" height="230" fill="#efe6d2" ${ol()}/><path d="M-190,-230 L0,-330 L190,-230Z" fill="#d9cdb2" ${ol()}/>
    <circle cx="0" cy="-268" r="30" fill="#fff" ${ol()}/><path d="M0,-268 v-20 M0,-268 l14,8" stroke="#2a2550" stroke-width="4" stroke-linecap="round"/>
    <path d="M0,-330 v-76" stroke="#2a2550" stroke-width="6"/><circle cx="0" cy="-408" r="6" fill="#ffd23f" ${ol(undefined, 3)}/><g class="tflag" transform="translate(3 -402) scale(.28)">${flagInner(save.pick)}</g>
    ${[-140, -84, 84, 140].map(x => `<rect x="${x - 12}" y="-214" width="24" height="200" fill="#fff" ${ol(undefined, 3)}/>`).join("")}
    ${[-112, 112].map(x => `<path d="M${x - 14},-120 v-50 a14,14 0 0,1 28,0 v50Z" fill="#9fd8f0" ${ol(undefined, 3)}/>`).join("")}
    ${signBoard(-224, 200, "TOWN HALL", "#3a3f8f", "#fff", 20)}
    <path d="M-60,0 v-110 a60,50 0 0,1 120,0 v110Z" fill="#8a5a36" ${ol()}/><path d="M0,-160 V0" stroke="#2a2550" stroke-width="3"/>
    <rect x="-180" y="-14" width="360" height="16" fill="#d9cdb2" ${ol(undefined, 3)}/>`,
  barn: () => `<path d="M-150,0 V-170 L-110,-230 H110 L150,-170 V0Z" fill="#c0392b" ${ol()}/><path d="M-110,-230 L0,-280 L110,-230Z" fill="#8a2a20" ${ol()}/>
    <rect x="-30" y="-210" width="60" height="44" fill="#fff4e0" ${ol(undefined, 3)}/><path d="M-30,-210 l60,44 M30,-210 l-60,44" stroke="#c0392b" stroke-width="4"/>
    <rect x="-60" y="-130" width="120" height="130" fill="#fff4e0" ${ol()}/><path d="M-60,-130 l120,130 M60,-130 l-120,130 M0,-130 v130" stroke="#c0392b" stroke-width="6"/>
    <rect x="110" y="-40" width="70" height="40" rx="6" fill="#e8c65a" ${ol(undefined, 3)}/><path d="M118,-30 h54 M118,-18 h54" stroke="#c9a23a" stroke-width="3"/>`,
  windmill: () => `<path d="M-60,0 L-36,-260 H36 L60,0Z" fill="#f4efe6" ${ol()}/><path d="M-44,-260 L0,-310 L44,-260Z" fill="#8a5a36" ${ol()}/>
    ${win(-16, -200, 32, 36)}<path d="M-22,0 v-50 a22,22 0 0,1 44,0 v50Z" fill="#8a5a36" ${ol()}/>
    <g class="tspin slow" style="transform-origin:0px -270px">${[0, 90, 180, 270].map(a => `<g transform="rotate(${a} 0 -270)"><rect x="-6" y="-390" width="12" height="120" fill="#8a5a36"/><rect x="6" y="-386" width="34" height="100" fill="#fff" ${ol(undefined, 3)}/><path d="M6,-360 h34 M6,-330 h34 M6,-300 h34" stroke="#2a2550" stroke-width="2"/></g>`).join("")}</g>
    <circle cx="0" cy="-270" r="12" fill="#2a2550"/>`,
  office: s => {
    const H = [380, 520, 440][s - 1], glass = ["#7ec8f2", "#9fe8c8", "#b8a7f2"][s - 1], frame = ["#2b3a7a", "#2e6a6a", "#4a3a8a"][s - 1];
    return `<rect x="-80" y="${-H}" width="160" height="${H}" fill="${frame}" ${ol()}/>` +
      Array.from({ length: Math.floor((H - 90) / 44) * 3 }, (_, i) => `<rect x="${-62 + (i % 3) * 44}" y="${-H + 20 + Math.floor(i / 3) * 44}" width="36" height="32" fill="${glass}" opacity="${.6 + (i * 37 % 10) / 25}"/>`).join("") +
      `<rect x="-30" y="-64" width="60" height="64" fill="#cfeefa" ${ol()}/><path d="M0,-64 v64" stroke="#2a2550" stroke-width="3"/>` +
      (s === 2 ? `<path d="M0,${-H} v-60" stroke="#2a2550" stroke-width="5"/><circle cx="0" cy="${-H - 62}" r="7" fill="#e04848" class="blink"/>` : `<rect x="-50" y="${-H - 20}" width="100" height="22" fill="${shade(frame, .8)}" ${ol(undefined, 3)}/>`);
  },
  cinema: () => `<rect x="-140" y="-220" width="280" height="220" fill="#3a2a5a" ${ol()}/><rect x="-150" y="-280" width="300" height="70" rx="10" fill="#e04848" ${ol()}/>
    <text x="0" y="-232" text-anchor="middle" font-size="36" font-weight="900" fill="#ffd54a" letter-spacing="4">CINEMA</text>
    ${Array.from({ length: 14 }, (_, i) => `<circle cx="${-138 + i * 21.2}" cy="-280" r="5" fill="#fff6b0"/><circle cx="${-138 + i * 21.2}" cy="-210" r="5" fill="#fff6b0"/>`).join("")}
    <rect x="-120" y="-180" width="70" height="100" fill="#fff4e0" ${ol(undefined, 3)}/><text x="-112" y="-118" font-size="40">👹</text>
    <rect x="50" y="-180" width="70" height="100" fill="#fff4e0" ${ol(undefined, 3)}/><text x="58" y="-118" font-size="40">🧙</text>
    ${doorArt(70, 110, "#e04848")}<path d="M0,-110 v110" stroke="#2a2550" stroke-width="3"/>`,
  // A tapering white tower on rocks, with red bands, a balcony with railings, the lamp room and a red dome.
  // At night its beam sweeps slowly round (beamArt, drawn with the night's lights).
  lighthouse: () => {
    const tower = "M-52,-8 L-32,-300 H32 L52,-8Z";
    return `<defs><clipPath id="lhclip"><path d="${tower}"/></clipPath></defs>
    <path d="${tower}" fill="#fff"/>
    <g clip-path="url(#lhclip)">${[[-90, -40], [-200, -150], [-300, -260]].map(([a, b]) => `<rect x="-60" y="${a}" width="120" height="${b - a}" fill="#e04848"/>`).join("")}
      <path d="M18,-8 L30,-300" stroke="#0001" stroke-width="26"/></g>
    <path d="${tower}" fill="none" ${ol()}/>
    ${[-128, -232].map(y => `<path d="M-9,${y + 22} v-14 a9,9 0 0,1 18,0 v14Z" fill="#2a3a6a" ${ol(undefined, 2.5)}/>`).join("")}
    <path d="M-16,-8 v-44 a16,16 0 0,1 32,0 v44Z" fill="#3a3f8f" ${ol(undefined, 3)}/>
    <rect x="-52" y="-312" width="104" height="14" rx="3" fill="#2a2550"/>
    <path d="M-48,-312 v-22 M-32,-312 v-22 M-16,-312 v-22 M0,-312 v-22 M16,-312 v-22 M32,-312 v-22 M48,-312 v-22 M-50,-334 H50" stroke="#2a2550" stroke-width="3"/>
    <rect x="-30" y="-382" width="60" height="70" rx="4" fill="#fff6b0" ${ol()}/><circle cx="0" cy="-347" r="15" fill="#ffd23f"/><circle cx="0" cy="-347" r="26" fill="#ffd23f" opacity=".35"/>
    <path d="M-10,-382 v70 M10,-382 v70" stroke="#2a2550" stroke-width="3"/>
    <path d="M-40,-380 Q-38,-430 0,-434 Q38,-430 40,-380Z" fill="#e04848" ${ol()}/><path d="M0,-434 v-14" stroke="#2a2550" stroke-width="4"/><circle cx="0" cy="-452" r="6" fill="#ffd23f" ${ol(undefined, 2)}/>
    ${[[-70, 2, 34, 18], [-30, 8, 30, 14], [40, 6, 36, 16], [76, 2, 22, 12]].map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#8a8f9a" ${ol(undefined, 3)}/>`).join("")}`;
  },
  hut: () => `<path d="M-100,0 L-90,-150 L96,-140 L100,0Z" fill="#6b5a7a" ${ol()}/><path d="M-120,-140 L-10,-250 L30,-236 L118,-130Z" fill="#3a2a4a" ${ol()}/>
    <rect x="40" y="-226" width="26" height="60" fill="#5a4a3a" ${ol(undefined, 3)}/><g class="puff">${[0, 1, 2].map(i => `<circle cx="${52 + i * 10}" cy="${-244 - i * 26}" r="${10 + i * 4}" fill="#8aff9a" opacity=".55"/>`).join("")}</g>
    <circle cx="-50" cy="-90" r="22" fill="#ffcf6b" ${ol(undefined, 3)}/><path d="M-50,-112 v44 M-72,-90 h44" stroke="#2a2550" stroke-width="3"/>
    <path d="M10,0 v-80 q24,-20 48,0 v80Z" fill="#8a4fd6" ${ol()}/><circle cx="48" cy="-40" r="4" fill="#ffd23f"/>
    <g transform="translate(-150 0)"><path d="M-30,-40 q0,44 30,44 q30,0 30,-44Z" fill="#2a2a33" ${ol(undefined, 3)}/><ellipse cx="0" cy="-40" rx="32" ry="8" fill="#8aff9a" ${ol(undefined, 3)}/><circle cx="-8" cy="-50" r="5" fill="#8aff9a"/><circle cx="8" cy="-58" r="4" fill="#8aff9a"/></g>`,
  stones: () => [[-150, 10, 70], [-90, -50, 90], [0, -70, 100], [90, -50, 86], [150, 10, 72], [-60, 40, 60], [60, 40, 64]].map(([x, y, h]) =>
    `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="2" rx="28" ry="7" fill="#0003"/><path d="M-20,0 L-16,${-h} Q0,${-h - 14} 16,${-h} L20,0Z" fill="#8a8f9a" ${ol(undefined, 3)}/><path d="M-6,${-h + 20} l6,10 l-4,12" stroke="#7ff6ff" stroke-width="3" fill="none" opacity=".8"/></g>`).join(""),
  sign: (s, d) => `<rect x="-5" y="-120" width="10" height="122" fill="#8a5a36" ${ol(undefined, 2)}/>
    <path d="M${d.dir < 0 ? 64 : -64},-128 H${d.dir < 0 ? -50 : 50} L${d.dir < 0 ? -70 : 70},-108 L${d.dir < 0 ? -50 : 50},-88 H${d.dir < 0 ? 64 : -64}Z" fill="#c98a4a" ${ol(undefined, 3)}/>
    <text x="${d.dir * -2}" y="-100" text-anchor="middle" font-size="${d.text.length > 10 ? 15 : 17}" font-weight="900" fill="#3a2416">${d.text}</text>`,
};
// Where each everyday building's windows light up at night.
const DECOR_LIGHT = { townhall: [[0, -120]],
  cinema: [[0, -230]], lighthouse: [[0, -347]], hut: [[-50, -90]], office: [[0, -240]], barn: [], windmill: [[0, -180]], stones: [[0, -60]], sign: [] };
function decorArt(d) {
  return `<g transform="translate(${d.x} ${d.y})"><g class="dec" data-d="${d.id}">${d.kind === "sign" || d.kind === "stones" ? "" : `<ellipse cx="0" cy="4" rx="${DECOR_SIZE[d.kind][0]}" ry="20" fill="#0002"/>`}${DECOR_ART[d.kind](d.seed, d)}</g></g>`;
}
function tapDecor(id) {
  const d = DECOR.find(d => d.id === id); if (!d) return;
  const all = d.kind === "sign" ? [`This way to ${d.text}!`] : DECOR_SAYS[d.kind], fresh = all.filter(s => s !== lastRemark), says = fresh.length ? fresh : all;   // never the same words twice running
  remark(says[Math.floor(Math.random() * says.length)], 2200);
  const el = $("townmap").querySelector(`[data-d="${id}"]`);
  if (el) { el.classList.remove("boing"); void el.getBBox(); el.classList.add("boing"); }
}
// The lighthouse's beam, at night: two wedges of light either side of the lamp, sweeping (CSS .lhbeam).
function beamArt() {
  const d = DECOR.find(d => d.kind === "lighthouse");
  const fade = (id, x) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${x}" y2="0"><stop offset="0" stop-color="#fff3a0" stop-opacity=".9"/><stop offset="1" stop-color="#fff3a0" stop-opacity="0"/></linearGradient>`;
  return `<g transform="translate(${d.x} ${d.y})"><defs>${fade("lhl", -520)}${fade("lhr", 520)}</defs><g class="lhbeam"><path d="M0,-346 L-520,-430 L-520,-280Z" fill="url(#lhl)"/><path d="M0,-346 L520,-430 L520,-280Z" fill="url(#lhr)"/></g></g>`;
}
// Everything with a light, for the night: building doors, the everyday buildings' windows, lamps, glowing mushrooms.
function townLights() {
  const L = townLayout(), F = save.town.f;
  return [...BUILDINGS.map(b => [b.x, b.y - 70, 200]), ...DECOR.flatMap(d => (DECOR_LIGHT[d.kind] || []).map(([x, y]) => [d.x + x, d.y + y, d.kind === "lighthouse" ? 320 : 130])),
    ...L.lamps.map(([x, y]) => lampLight(x, y, F.lamps)).filter(Boolean).map(([x, y]) => [x, y, 110]),
    ...(F.woods === "mushrooms" || F.woods === "all" ? L.glow.map(([x, y]) => [x, y - 10, 70]) : []), [SQUARE[0], SQUARE[1] - 30, 240]];
}
