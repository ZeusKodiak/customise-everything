// The Monster Dimension: a third map (world = "monster"), reached through the Dark Portal (quest 3, castle.js) and
// drawn on the same map screen as the town and space. A dark land where monsters dwell: the Forest of Screaming Trees,
// the Desert of Bones, the Lake of Fire and the Poison Marsh. The Dark Portal in the middle leads home.
// The other buildings are the Monster Pit (gribbly.js), whose saved monsters also roam the land (MW_ROAM), and the
// Shadow Labyrinth (labyrinth.js) , the Crown Monolith (monolith.js), the Doom Fortress
// (fortress.js) and the Wall of Horror (horrorwall.js).
// To add a building: a line in MONSTER_BUILDINGS with its art in MONSTER_BUILDING_ART. Monsters are MW_BEASTS.
// What the place is called and looks like is the player's choice: monstercustom.js (mwName, mwLook).
const MW_W = 5000, MW_H = 3400;
const MONSTER_BUILDINGS = [{ id: "mportal", name: "Dark Portal", icon: "🌀", area: "Portal", x: 2500, y: 1880, ly: 56 },
  { id: "pit", name: "Monster Pit", icon: "👾", area: "Pit", x: 2500, y: 2480, ly: 96 },
  { id: "maze", name: "Shadow Labyrinth", icon: "🌀", area: "Maze", x: 1640, y: 900, ly: 92 },   // labyrinth.js, in the forest
  { id: "monolith", name: "Crown Monolith", icon: "👑", area: "Monolith", x: 2820, y: 1220, ly: 92, tall: 510 },   // monolith.js
  { id: "fortress", name: "Doom Fortress", icon: "🏯", area: "Fortress", x: 640, y: 2080, ly: 138, tall: 570 },   // fortress.js
  { id: "wall", name: "Wall of Horror", icon: "🧱", area: "Horror", x: 4120, y: 1900, ly: 122, tall: 440 },   // horrorwall.js, across the way east
  { id: "throne", name: "Obsidian Throne", icon: "🖤", area: "Throne", x: 2260, y: 800, ly: 92, tall: 480 }];   // throne.js, straight up from the portal
let lastMonster = "mportal";   // the building you last left, for where the map opens
const MONSTER_BUILDING_ART = { mportal: () => portalArt(...mwLook("portal").c) };
const MW_ROAM = [[1420, 1950], [3440, 2090], [2460, 3270], [4800, 2230]];   // where your newest monsters from the Pit stand
const MW_ZONES = [
  { id: "forest", name: "Forest of Screaming Trees", x: 900, y: 800, sign: [1640, 1330], c: "#9a7cff", says: "🌲 Aaaaaaargh! …Was that you, or the trees?" },
  { id: "bones", name: "Desert of Bones", x: 950, y: 2700, sign: [1720, 2330], c: "#ffe0a0", says: "🦴 Something very big used to live here. Something bigger ate it." },
  { id: "fire", name: "Lake of Fire", x: 4100, y: 2650, sign: [3260, 2360], c: "#ff8a3c", says: "🔥 Don't dip your toes in." },
  { id: "marsh", name: "Poison Marsh", x: 4080, y: 760, sign: [3380, 1330], c: "#8dff5c", says: "🧪 It smells of rotten eggs and old socks." },
];
const mwo = (w = 5, c = "#0c0814") => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round"`;
const mwTroll = more => nest(monsterArt({ ...lookOf(DEFAULT, MONSTER), ...more }), -150, -330, 300, 345);
// Every monster: where it stands, how it moves (a class in style.css), what it says when tapped, and how it's drawn
// with its feet at (0, 0).
const MW_BEASTS = {
  grumble: { x: 2130, y: 2150, move: "mwstomp", says: "👹 GRRRR! Who let a human in?", art: () => mwTroll({ mbody: "E", mbodyc: "dark", meyes: "angry_red", meyen: "3", mmouth: "closed_fangs", marms: "B", mlegs: "B", mlimbc: "red", mtop: "horn_large", mtopc: "red" }) },
  snag: { x: 2960, y: 1520, move: "mwstomp", says: "👹 You look crunchy. Are you crunchy?", art: () => mwTroll({ mbody: "D", mbodyc: "green", meyes: "psycho_light", meyen: "1", mmouth: "D", marms: "C", mlegs: "C", mlimbc: "dark", mtop: "horn_small", mtopc: "yellow" }) },
  gloop: { x: 3560, y: 1010, move: "mwsway", says: "🫧 Blorp. Blorp blorp. BLORP!", art: () => `<path d="M-190,0 Q-210,-70 -150,-110 Q-140,-240 -20,-250 Q110,-250 130,-130 Q200,-90 190,0Z" fill="#5fae3a" ${mwo()}/><path d="M-150,-110 Q-60,-70 20,-96 Q90,-112 130,-130" stroke="#3c7a24" stroke-width="7" fill="none"/>${[[-80, -186, 34], [10, -206, 44], [82, -166, 26]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" ${mwo()}/><circle cx="${x + 6}" cy="${y + 6}" r="${r * .42}" fill="#7a1030"/>`).join("")}<path d="M-110,-70 Q0,30 120,-76 Q0,-40 -110,-70Z" fill="#1c2a12" ${mwo()}/><path d="M-70,-56 l12,24 l14,-18 M20,-46 l12,24 l14,-28" fill="#fff" ${mwo(3)}/>${[[-150, -30, 14], [140, -44, 11], [-40, -130, 10]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#a8ff6a" opacity=".8"/>`).join("")}` },
  spider: { x: 1230, y: 1120, move: "mwsway", says: "🕷️ Eight legs. Eight eyes. No bedtime.", art: () => `${[[-1, 0], [-1, 1], [-1, 2], [-1, 3], [1, 0], [1, 1], [1, 2], [1, 3]].map(([s, i]) => `<path d="M${s * 50},-110 L${s * (150 + i * 12)},${-210 + i * 42} L${s * (190 - i * 26)},0" stroke="#0c0814" stroke-width="20" fill="none" stroke-linejoin="round"/><path d="M${s * 50},-110 L${s * (150 + i * 12)},${-210 + i * 42} L${s * (190 - i * 26)},0" stroke="#4a3a66" stroke-width="10" fill="none" stroke-linejoin="round"/>`).join("")}<ellipse cx="0" cy="-165" rx="98" ry="84" fill="#3c2f56" ${mwo()}/><path d="M-30,-228 L0,-196 L30,-228 L18,-180 H-18Z" fill="#ff4a4a"/><ellipse cx="0" cy="-92" rx="66" ry="54" fill="#54437a" ${mwo()}/>${[[-38, -116, 9], [-16, -124, 13], [16, -124, 13], [38, -116, 9], [-28, -96, 8], [-9, -100, 8], [9, -100, 8], [28, -96, 8]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ff5a5a"/><circle cx="${x - 2}" cy="${y - 3}" r="${r * .3}" fill="#fff"/>`).join("")}<path d="M-22,-66 l-5,34 l16,-26Z M22,-66 l5,34 l-16,-26Z" fill="#f4f2ea" ${mwo(3)}/>` },
  wolf: { x: 640, y: 1330, move: "mwsway", says: "🐺 Aroooooooo!", art: () => `<path d="M150,-120 Q230,-170 224,-240 Q190,-200 130,-160Z" fill="#20192e" ${mwo()}/><path d="M-110,-150 Q20,-196 160,-146 L170,0 H128 L118,-76 H-40 L-52,0 H-96 L-104,-90Z" fill="#2c2340" ${mwo()}/><path d="M-96,-130 L-206,-150 L-262,-120 L-250,-96 L-196,-90 L-150,-60 L-90,-80Z" fill="#2c2340" ${mwo()}/><path d="M-150,-146 L-146,-214 L-112,-150Z M-186,-146 L-196,-206 L-154,-150Z" fill="#20192e" ${mwo()}/><path d="M-196,-132 l26,10 l-26,6Z" fill="#ffd23f"/><path d="M-250,-100 l8,18 l9,-16 l9,18 l10,-16" fill="#fff" ${mwo(3)}/><path d="M-60,-176 l14,-22 l16,16 l18,-24 l16,20 l20,-20 l14,20" fill="none" stroke="#7a6aa8" stroke-width="7" stroke-linejoin="round"/>` },
  serpent: { x: 4060, y: 2740, move: "mwrise", says: "🐉 The lake serpent wants to know if you'd like a bath.", art: () => `<path d="M-250,0 Q-250,-150 -160,-150 Q-70,-150 -70,0Z M330,0 Q330,-90 270,-90 Q210,-90 210,0Z" fill="#c22f1c" ${mwo()}/><path d="M-210,0 Q-208,-106 -160,-106 Q-112,-106 -110,0Z M302,0 Q300,-56 270,-56 Q240,-56 238,0Z" fill="#ff7a1a"/><path d="M20,0 Q-30,-200 60,-290 Q50,-370 150,-372 L262,-336 Q276,-306 240,-296 L150,-282 Q100,-190 150,0Z" fill="#c22f1c" ${mwo()}/><path d="M62,0 Q30,-180 104,-270 Q70,-160 120,0Z" fill="#ff9a3c"/><path d="M70,-300 L20,-350 L84,-340 L70,-410 L128,-366 L150,-420 L170,-366Z" fill="#7a1810" ${mwo()}/><circle cx="168" cy="-336" r="15" fill="#ffe34a" ${mwo(4)}/><path d="M168,-346 v20" stroke="#0c0814" stroke-width="6"/><path d="M176,-298 l10,24 l12,-26 l11,23 l12,-26" fill="#fff" ${mwo(3)}/>` },
  worm: { x: 1330, y: 2960, move: "mwrise", says: "🪱 The sand worm has 112 teeth, and it brushes none of them.", art: () => `<path d="M-100,0 Q-130,-210 -20,-280 Q110,-330 170,-230 L110,-180 Q70,-190 70,0Z" fill="#c98a5a" ${mwo()}/><path d="M-106,-60 Q-20,-30 72,-60 M-108,-120 Q-20,-84 72,-118 M-92,-180 Q-20,-140 82,-168" stroke="#8a5430" stroke-width="8" fill="none"/><ellipse cx="136" cy="-226" rx="66" ry="84" fill="#5a1526" ${mwo()} transform="rotate(38 136 -226)"/>${Array.from({ length: 12 }, (_, i) => { const a = i * 30, t = a * Math.PI / 180, c = 38 * Math.PI / 180, ex = Math.cos(t) * 62, ey = Math.sin(t) * 80, x = 136 + ex * Math.cos(c) - ey * Math.sin(c), y = -226 + ex * Math.sin(c) + ey * Math.cos(c), n = Math.atan2(-226 - y, 136 - x); return `<path d="M${(x + Math.cos(n + 1.57) * 9).toFixed(0)},${(y + Math.sin(n + 1.57) * 9).toFixed(0)} L${(x + Math.cos(n) * 32).toFixed(0)},${(y + Math.sin(n) * 32).toFixed(0)} L${(x - Math.cos(n + 1.57) * 9).toFixed(0)},${(y - Math.sin(n + 1.57) * 9).toFixed(0)}Z" fill="#fff8e0" ${mwo(3)}/>`; }).join("")}<path d="M-170,6 Q-100,-40 -20,-14 Q60,-40 150,6Z" fill="#a88a5a" ${mwo()}/>` },
  eye: { x: 3060, y: 2900, move: "mwfloat", says: "👁️ It sees you. It has seen what you had for lunch.", art: () => `${[-90, -50, 0, 50, 90].map((x, i) => `<path d="M${x},-150 q${i % 2 ? 30 : -30},60 0,${110 + i % 2 * 24}" stroke="#0c0814" stroke-width="22" fill="none" stroke-linecap="round"/><path d="M${x},-150 q${i % 2 ? 30 : -30},60 0,${110 + i % 2 * 24}" stroke="#a03a6a" stroke-width="12" fill="none" stroke-linecap="round"/>`).join("")}<circle cx="0" cy="-230" r="124" fill="#f6ecec" ${mwo(6)}/><path d="M-116,-250 q40,8 56,-10 M-104,-180 q36,-4 46,10 M112,-264 q-34,14 -50,4 M108,-190 q-30,-8 -44,8" stroke="#d04a5a" stroke-width="5" fill="none"/><circle cx="0" cy="-226" r="60" fill="#ff9a1a" ${mwo()}/><ellipse cx="0" cy="-226" rx="15" ry="50" fill="#0c0814"/><circle cx="-24" cy="-250" r="13" fill="#fff"/><path d="M-124,-236 Q-100,-366 0,-356 Q100,-366 124,-236 Q60,-310 0,-306 Q-60,-310 -124,-236Z" fill="#7a2a52" ${mwo()}/>` },
  ghost: { x: 700, y: 760, move: "mwfloat", says: "👻 Boo. Sorry. It's my job.", art: () => `<path d="M-90,-40 Q-100,-280 0,-290 Q100,-280 90,-40 L60,-70 L30,-36 L0,-70 L-30,-36 L-60,-70Z" fill="#cfe6ff" opacity=".8" ${mwo()}/><ellipse cx="-32" cy="-206" rx="17" ry="26" fill="#0c0814"/><ellipse cx="32" cy="-206" rx="17" ry="26" fill="#0c0814"/><ellipse cx="0" cy="-146" rx="20" ry="32" fill="#0c0814"/>` },
  bats: { x: 3180, y: 560, move: "mwfloat", says: "🦇 Flap flap flap flap flap!", art: () => [[0, 0, 1], [-150, -70, .7], [140, -96, .8], [40, -170, .6], [-80, -190, .5]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0,-14 Q-34,-64 -116,-50 Q-92,-32 -94,-8 Q-66,-20 -52,6 Q-30,-10 0,22 Q30,-10 52,6 Q66,-20 94,-8 Q92,-32 116,-50 Q34,-64 0,-14Z" fill="#2c2340" ${mwo()}/><path d="M-12,-18 L-16,-40 L0,-24 L16,-40 L12,-18Z" fill="#2c2340"/><circle cx="-6" cy="-8" r="4" fill="#ff4a4a"/><circle cx="6" cy="-8" r="4" fill="#ff4a4a"/></g>`).join("") },
  gator: { x: 4370, y: 1130, move: "mwsway", says: "🐊 Snap! Missed. Come a bit closer?", art: () => `<path d="M-230,0 Q-300,-30 -330,-70 Q-250,-76 -190,-84 Q-60,-130 60,-100 L230,-76 Q264,-60 240,-40 L90,-30 L230,-14 Q250,0 210,8 L-200,10Z" fill="#3f7a4a" ${mwo()}/><path d="M-180,-86 l18,-34 l20,24 l20,-38 l22,28 l20,-38 l22,30 l20,-34 l18,36" fill="#2c5a36" ${mwo(4)}/><circle cx="56" cy="-112" r="25" fill="#ffe34a" ${mwo(4)}/><path d="M56,-130 v36" stroke="#0c0814" stroke-width="7"/><path d="M104,-38 l10,16 l12,-18 l12,17 l13,-20 l12,17 l13,-20 l12,16 l12,-19" fill="#fff" ${mwo(3)}/>` },
};
const MW_LAVA = [4140, 2760, 640, 330], MW_RIVER = [[2960, 3480], [3100, 3180], [3320, 2980], [3520, 2840]];
const MW_PATHS = [[[2500, 1940], [2100, 1700], [1660, 1440], [1180, 1250], [760, 1420]], [[2500, 1940], [2160, 2260], [1760, 2420], [1250, 2600], [860, 2900]], [[2500, 1940], [2900, 2240], [3240, 2440], [3420, 2560]], [[2500, 1940], [2950, 1660], [3360, 1420], [3760, 1260]], [[2500, 1940], [2480, 2160], [2500, 2380]], [[2100, 1700], [1900, 1440], [1830, 1200], [1660, 1020]], [[2500, 1940], [2690, 1680], [2740, 1480], [2820, 1330]], [[2500, 1940], [2060, 2040], [1500, 2060], [1060, 2200], [640, 2240]], [[2500, 1940], [2960, 1960], [3500, 1900], [4120, 1950]], [[2500, 1940], [2390, 1560], [2300, 1220], [2260, 900]]];
// The parts of the land, named after what's growing and what's in the lake.
const mwZones = () => MW_ZONES.map(z => z.id === "forest" ? { ...z, name: "Forest of " + mwLook("trees").name, says: mwLook("trees").says } : z.id === "fire" ? { ...z, name: "Lake of " + mwLook("lake").name, says: mwLook("lake").says, c: mwLook("lake").c[3] } : z);
let MW_STILL = null;   // the land, drawn once for each look
function mwLand() {
  const key = ["land", "trees", "lake"].map(k => save.monsterWorld[k]).join(), G = mwLook("land"), T = mwLook("trees"), K = mwLook("lake").c;
  if (MW_STILL?.key === key) return MW_STILL;
  const r = (i, n) => srnd(i * 3.7 + n * 41 + 5000), near = (x, y, pts, m) => pts.some((p, i) => i && segDist(x, y, pts[i - 1], p) < m);
  const clear = (x, y) => !nearMapSign("monster", x, y) && !MW_PATHS.some(P => near(x, y, P, 95)) && Math.hypot((x - 2500) / 1.3, y - 1800) > 300 && !(Math.abs(x - 2500) < 380 && y > 2060 && y < 2900) && !MONSTER_BUILDINGS.some(b => (b.id === "maze" || b.id === "monolith" || b.id === "throne") && Math.abs(b.x - x) < 390 && y > b.y - 130 && y < b.y + 380 || (b.id === "fortress" || b.id === "wall") && Math.abs(b.x - x) < 560 && y > b.y - 420 && y < b.y + 400) && !MW_ROAM.some(([a, b]) => Math.abs(a - x) < 330 && y > b - 60 && y < b + 330) && !Object.values(MW_BEASTS).some(b => Math.abs(b.x - x) < 300 && y > b.y - 60 && y < b.y + 330) && !MW_ZONES.some(z => Math.abs(z.sign[0] - x) < 320 && y > z.sign[1] - 150 && y < z.sign[1] + 400);
  const zone = (x, y) => x < 1950 && y < 1640 ? "forest" : x < 1950 && y > 1860 ? "bones" : x > 2960 && y > 1800 ? "fire" : x > 2960 && y < 1640 ? "marsh" : "plain";
  // What grows in the forest (MW_TREES); bones; a crystal; a burnt rock.
  const tree = (x, y, s, i) => `<g transform="translate(${x} ${y}) scale(${i % 2 ? -s : s} ${s})">${T.art(i)}</g>`;
  const bone = (x, y, i) => i % 5 === 0 ? `<g transform="translate(${x} ${y}) scale(1.3)"><path d="M-62,0 Q-82,-110 0,-114 Q82,-110 62,0 L38,-6 V14 H-38 V-6Z" fill="#efe6cc" ${mwo()}/><ellipse cx="-27" cy="-52" rx="19" ry="23" fill="#1a1024"/><ellipse cx="27" cy="-52" rx="19" ry="23" fill="#1a1024"/><path d="M0,-30 l-9,17 h18Z" fill="#1a1024"/><path d="M-20,-4 v16 M0,-4 v16 M20,-4 v16" stroke="#1a1024" stroke-width="5"/></g>`
    : i % 5 < 3 ? `<g transform="translate(${x} ${y})">${[0, 1, 2, 3].map(k => `<path d="M${k * 54 - 90},0 Q${k * 54 - 120},${-120 - k % 2 * 26} ${k * 54 - 50},${-150 + k * 12}" stroke="#0c0814" stroke-width="22" fill="none" stroke-linecap="round"/><path d="M${k * 54 - 90},0 Q${k * 54 - 120},${-120 - k % 2 * 26} ${k * 54 - 50},${-150 + k * 12}" stroke="#efe6cc" stroke-width="13" fill="none" stroke-linecap="round"/>`).join("")}</g>`
    : `<g transform="translate(${x} ${y}) rotate(${i * 37 % 60 - 30})"><path d="M-50,0 H50" stroke="#0c0814" stroke-width="22" stroke-linecap="round"/>${[[-54, -9], [-54, 9], [54, -9], [54, 9]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="14" fill="#efe6cc" ${mwo(4)}/>`).join("")}<path d="M-50,0 H50" stroke="#efe6cc" stroke-width="13"/></g>`;
  const crystal = (x, y, c, s) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="-4" rx="86" ry="26" fill="${c}" opacity=".22"/><path d="M-40,0 L-54,-66 L-34,-96 L-14,0Z M14,0 L30,-82 L50,-58 L44,0Z" fill="${c}" ${mwo(4)} opacity=".8"/><path d="M-22,0 L-28,-112 L0,-156 L26,-108 L22,0Z" fill="${c}" ${mwo(4)}/><path d="M-10,-8 L-14,-104 L0,-134Z" fill="#fff" opacity=".45"/></g>`;
  const spike = (x, y, s, c) => `<path d="M${x - 60 * s},${y} L${x - 26 * s},${y - 120 * s} L${x - 4 * s},${y - 70 * s} L${x + 22 * s},${y - 168 * s} L${x + 64 * s},${y}Z" fill="${c}" ${mwo()}/><path d="M${x + 22 * s},${y - 168 * s} L${x + 10 * s},${y - 60 * s} L${x + 30 * s},${y}" stroke="#0c0814" stroke-width="4" fill="none" opacity=".5"/>`;
  const bits = [];
  for (let gy = 0, i = 0; gy < MW_H / 130; gy++) for (let gx = 0; gx < MW_W / 130; gx++, i++) {
    const x = Math.round(gx * 130 + r(i, 1) * 100), y = Math.round(gy * 130 + r(i, 2) * 90 + 150), z = zone(x, y), k = r(i, 3);
    if (x < 60 || x > MW_W - 60 || y > MW_H - 20 || !clear(x, y) || inEllipse(x, y, MW_LAVA, 1.14) || near(x, y, MW_RIVER, 150)) continue;
    if (z === "forest" && k < .62) bits.push([y, tree(x, y, (.8 + r(i, 4) * .7).toFixed(2), i)]);
    else if (z === "bones" && k < .24) bits.push([y, bone(x, y, i)]);
    else if (z === "fire" && k < .34) bits.push([y, k < .07 ? crystal(x, y, K[2], .8) : spike(x, y, .6 + r(i, 4) * .7, i % 2 ? K[6] : K[7])]);
    else if (z === "marsh" && k < .34) bits.push([y, k < .1 ? crystal(x, y, "#7dff5c", .8) : `<g transform="translate(${x} ${y}) scale(${(.8 + r(i, 4) * .7).toFixed(2)})"><path d="M-13,0 Q-8,-50 -11,-84 H11 Q8,-50 13,0Z" fill="#d8d0b0" ${mwo(4)}/><path d="M-62,-78 Q-54,-146 0,-148 Q54,-146 62,-78 Q0,-58 -62,-78Z" fill="${i % 2 ? "#8a3ad0" : "#4aa83a"}" ${mwo(4)}/><circle cx="-24" cy="-108" r="10" fill="#d6ff8a"/><circle cx="18" cy="-118" r="13" fill="#d6ff8a"/><circle cx="36" cy="-90" r="7" fill="#d6ff8a"/></g>`]);
    else if (z === "plain" && k < .16) bits.push([y, k < .08 ? crystal(x, y, i % 2 ? "#b06aff" : "#4ad0ff", .7) : spike(x, y, .5 + r(i, 4) * .4, "#2c2340")]);
  }
  for (const z of mwZones()) { const id = z.id, [x, y] = z.sign, w = z.name.length * 14 + 56;
    bits.push([y, `<g transform="translate(${x} ${y})" class="sdecor" data-sp="${id}"><path d="M-9,0 L-6,-150 H6 L9,0Z" fill="#4a3426" ${mwo(4)}/><path d="M${-w / 2},-146 L${w / 2 - 8},-152 L${w / 2 + 6},-122 L${w / 2 - 4},-92 L${-w / 2 + 6},-88 L${-w / 2 - 10},-118Z" fill="#5e4430" ${mwo()}/><text x="0" y="-111" text-anchor="middle" font-size="25" font-weight="800" fill="${z.c}">${z.name}</text><path d="M-20,-152 q-4,-34 20,-36 q24,2 20,36 l-8,-2 v8 h-24 v-8Z" fill="#efe6cc" ${mwo(4)}/><circle cx="-8" cy="-168" r="5" fill="#0c0814"/><circle cx="8" cy="-168" r="5" fill="#0c0814"/></g>`]); }
  const [lx, ly, lrx, lry] = MW_LAVA, blob = (cx, cy, rx, ry, seed, f) => `<path d="${Array.from({ length: 22 }, (_, i) => { const a = i / 22 * 6.283, k = f * (.9 + r(i, seed) * .2); return `${i ? "L" : "M"}${(cx + Math.cos(a) * rx * k).toFixed(0)},${(cy + Math.sin(a) * ry * k).toFixed(0)}`; }).join("")}Z"`;
  const ground = `<rect width="${MW_W}" height="${MW_H}" fill="${G.ground}"/>
    <radialGradient id="mwf"><stop offset="0" stop-color="${G.tint[0]}"/><stop offset="1" stop-color="${G.tint[0]}" stop-opacity="0"/></radialGradient><radialGradient id="mwb"><stop offset="0" stop-color="${G.tint[1]}"/><stop offset=".6" stop-color="${shade(G.tint[1], .77)}" stop-opacity=".85"/><stop offset="1" stop-color="${shade(G.tint[1], .77)}" stop-opacity="0"/></radialGradient>
    <radialGradient id="mwl"><stop offset="0" stop-color="${K[5]}"/><stop offset=".55" stop-color="${shade(K[5], .68)}" stop-opacity=".9"/><stop offset="1" stop-color="${shade(K[5], .68)}" stop-opacity="0"/></radialGradient><radialGradient id="mwm"><stop offset="0" stop-color="${G.tint[2]}"/><stop offset=".6" stop-color="${shade(G.tint[2], .84)}" stop-opacity=".8"/><stop offset="1" stop-color="${shade(G.tint[2], .84)}" stop-opacity="0"/></radialGradient>
    <ellipse cx="850" cy="800" rx="1500" ry="1150" fill="url(#mwf)"/><ellipse cx="900" cy="2800" rx="1450" ry="1050" fill="url(#mwb)"/><ellipse cx="4150" cy="2750" rx="1500" ry="1150" fill="url(#mwl)"/><ellipse cx="4150" cy="700" rx="1450" ry="1150" fill="url(#mwm)"/>
    ${Array.from({ length: 190 }, (_, i) => `<ellipse cx="${(r(i, 11) * MW_W).toFixed(0)}" cy="${(r(i, 12) * MW_H).toFixed(0)}" rx="${(70 + r(i, 13) * 130).toFixed(0)}" ry="${(24 + r(i, 14) * 34).toFixed(0)}" fill="#000" opacity="${(.06 + r(i, 15) * .1).toFixed(2)}"/>`).join("")}
    ${MW_PATHS.map(P => `<path d="${curveD(P)}" stroke="${G.path[0]}" stroke-width="112" fill="none" stroke-linecap="round" opacity=".8"/><path d="${curveD(P)}" stroke="${G.path[1]}" stroke-width="92" fill="none" stroke-linecap="round"/><path d="${curveD(P)}" stroke="${G.path[2]}" stroke-width="66" fill="none" stroke-linecap="round" stroke-dasharray="44 34" opacity=".7"/>`).join("")}
    <path d="${curveD(MW_RIVER)}" stroke="${K[0]}" stroke-width="170" fill="none"/><path d="${curveD(MW_RIVER)}" stroke="${K[1]}" stroke-width="128" fill="none"/><path d="${curveD(MW_RIVER)}" stroke="${K[3]}" stroke-width="54" fill="none"/>
    ${blob(lx, ly, lrx, lry, 21, 1.12)} fill="${K[0]}"/>${blob(lx, ly, lrx, lry, 22, 1)} fill="${K[1]}"/>${blob(lx, ly, lrx, lry, 23, .8)} fill="${K[2]}"/>${blob(lx + 30, ly + 14, lrx, lry, 24, .52)} fill="${K[3]}"/>
    ${Array.from({ length: 16 }, (_, i) => { const a = r(i, 31) * 6.28, d = .3 + r(i, 32) * .6; return `<circle cx="${(lx + Math.cos(a) * lrx * d).toFixed(0)}" cy="${(ly + Math.sin(a) * lry * d).toFixed(0)}" r="${(9 + r(i, 33) * 17).toFixed(0)}" fill="${K[4]}" class="mwbub" style="animation-delay:${(r(i, 34) * 3).toFixed(1)}s"/>`; }).join("")}
    ${[[3830, 980, 300, 92], [4560, 620, 250, 84], [4120, 340, 280, 76], [4480, 1180, 290, 84], [3330, 560, 190, 60]].map(([x, y, a, b], i) => `${blob(x, y, a, b, 40 + i, 1.1)} fill="#16240f"/>${blob(x, y, a, b, 46 + i, 1)} fill="#4f9a1e"/>${blob(x, y - 4, a, b, 52 + i, .7)} fill="#7dd63a"/><circle cx="${x - 60}" cy="${y}" r="15" fill="#d6ff8a" class="mwbub" style="animation-delay:${i * .4}s"/><circle cx="${x + 70}" cy="${y + 14}" r="11" fill="#d6ff8a" class="mwbub" style="animation-delay:${1 + i * .5}s"/>`).join("")}
    ${[[2500, 1900, 360, 120]].map(([x, y, a, b]) => `${blob(x, y, a, b, 60, 1.1)} fill="${G.path[0]}"/>${blob(x, y, a, b, 61, 1)} fill="${G.path[2]}"/>`).join("")}`;
  return MW_STILL = { key, ground, bits };
}
const segDist = (x, y, [ax, ay], [bx, by]) => { const l = (bx - ax) ** 2 + (by - ay) ** 2, t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / l)); return Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay)); };
function monsterWorldArt() {
  const { ground, bits } = mwLand(), G = mwLook("land");
  // Your newest monsters from the Pit, out for a walk.
  const roam = save.monsterWorld.loose === "out" ? rampLoose() ? save.gribblies.slice(0, -1).slice(-MW_ROAM.length) : save.gribblies.slice(-MW_ROAM.length) : [];   // (not the one on the rampage: rampage.js)
  const standing = [...bits, mapSign("monster"), ...Object.entries(MW_BEASTS).map(([id, b]) => [b.y, `<g transform="translate(${b.x} ${b.y})"><g class="sdecor" data-sp="${id}"><ellipse cx="0" cy="0" rx="150" ry="26" fill="#000" opacity="${b.move === "mwfloat" ? .28 : .4}"/><g class="${b.move}">${b.art()}</g></g></g>`]),
    ...roam.map((g, i) => { const [x, y] = MW_ROAM[i]; return [y, `<g transform="translate(${x} ${y})"><g class="sdecor" data-sp="roam${i}"><ellipse cx="0" cy="0" rx="220" ry="30" fill="#000" opacity=".4"/><g class="mwstomp" style="animation-duration:${2.2 + i * .3}s">${gribNest({ ...GRIB_START, ...g.pick }, -252, -459, 504, 468)}</g></g></g>`]; }),
    ...MONSTER_BUILDINGS.map(b => [b.y, `<g transform="translate(${b.x} ${b.y})"><g class="bld" data-b="${b.id}">${b.id === "mportal" ? `<ellipse cx="0" cy="4" rx="190" ry="32" fill="${mwLook("portal").c[0]}" opacity=".25"/>` : ""}${MONSTER_BUILDING_ART[b.id]()}<rect x="${b.id === "mportal" ? -180 : -260}" y="${-(b.tall || 330)}" width="${b.id === "mportal" ? 360 : 520}" height="${(b.tall || 330) + 90}" fill="transparent"/></g></g>`])].sort((a, b) => a[0] - b[0]).map(x => x[1]).join("");
  // Mountains along the top, under a green sky with a broken moon, and eyes that blink in the dark.
  const ridge = (y, h, c, n, seed) => `<path d="M0,${y} ${Array.from({ length: n }, (_, i) => `L${((i + .5) * MW_W / n).toFixed(0)},${(y - h - srnd(i + seed) * h).toFixed(0)} L${((i + 1) * MW_W / n).toFixed(0)},${(y - srnd(i + seed + 70) * 24).toFixed(0)}`).join(" ")} V${y + 26} H0Z" fill="${c}" ${mwo()}/>`;
  const sky = `<linearGradient id="mws" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${G.sky[0]}"/><stop offset="1" stop-color="${G.sky[1]}"/></linearGradient><rect width="${MW_W}" height="250" fill="url(#mws)"/>${mwLook("sky").art(G.sky[0])}${ridge(250, 64, G.ridge[0], 23, 800)}${ridge(276, 36, G.ridge[1], 31, 900)}`;
  const eyes = Array.from({ length: 26 }, (_, i) => [srnd(i + 400) * (MW_W - 200) + 100, 330 + srnd(i + 460) * (MW_H - 420), i]).filter(([x, y]) => x < 1900 && y < 1700 || x > 2000 && x < 2950).map(([x, y, i]) => `<g class="mweyes" style="animation-delay:${(i * .7) % 5}s" transform="translate(${x.toFixed(0)} ${y.toFixed(0)})"><path d="M-22,0 l16,-7 l-3,12Z M22,0 l-16,-7 l3,12Z" fill="#ffe34a"/></g>`).join("");
  const label = b => `<g transform="translate(${b.x} ${b.y + b.ly})" pointer-events="none" class="maplab"><rect x="${-b.name.length * 7.5 - 26}" y="-22" width="${b.name.length * 15 + 52}" height="40" rx="20" fill="#1b1848" opacity=".92"/><text x="0" y="6" text-anchor="middle" font-size="22" font-weight="800" fill="#fff">${b.icon} ${b.name}</text></g>`;
  // A stone with the place's name on it, by the portal.
  const name = mwName(), fs = Math.min(30, 560 / name.length), hw = Math.max(120, name.length * fs * .31 + 34);
  const stone = `<g transform="translate(2500 1990)" pointer-events="none"><path d="M${-hw},26 L${-hw + 12},-32 L${-hw * .4},-40 L${hw * .5},-34 L${hw - 10},-40 L${hw},24Z" fill="#3a3450" ${mwo()}/><path d="M${-hw + 20},-24 L${-hw * .4},-31 M${hw - 34},14 L${hw - 10},16" stroke="#6a6290" stroke-width="4" stroke-linecap="round"/><text x="0" y="${(fs * .35 - 5).toFixed(1)}" text-anchor="middle" font-size="${fs.toFixed(1)}" font-weight="900" fill="${mwLook("portal").c[0]}">${esc(name)}</text></g>`;
  return `<svg id="worldart" viewBox="0 0 ${MW_W} ${MW_H}" width="${MW_W}" height="${MW_H}" style="display:block">${ground}${rampPrints()}${sky}${eyes}${standing}${stone}${MONSTER_BUILDINGS.map(label).join("")}</svg>`;
}
// Like drawTown, for the Monster Dimension: keep redraws without moving the map.
function drawMonsterWorld(keep) {
  const el = $("townmap"), z = +document.documentElement.style.zoom || 1, sl = el.scrollLeft, st = el.scrollTop;
  el.style.height = Math.max(300, innerHeight / z - document.querySelector("header").offsetHeight) + "px";
  $("town").style.setProperty("--mwground", mwLook("land").ground);
  el.innerHTML = monsterWorldArt(); rampMap();
  $("town").classList.add("inspace", "inmonster"); $("town").classList.remove("popopen", "inpole"); $("town").classList.toggle("editing", townEdit);
  $("mwweather").className = "mww-" + save.monsterWorld.weather;
  $("townEditBtn").textContent = "🎨 Customise " + mwName(true);
  $("townpanel").innerHTML = townEdit ? monsterWorldPanel() : "";   // monstercustom.js
  document.querySelector(".townhint").textContent = rampLoose() ? "A monster is loose! Follow the footprints and tap it." : mwName() + "! Tap a building to go in.";
  if (keep) { el.scrollLeft = sl; el.scrollTop = st; return; }
  const b = MONSTER_BUILDINGS.find(b => b.id === lastMonster);
  el.scrollLeft = b.x - el.clientWidth / 2; el.scrollTop = b.y - (b.area ? 150 : 50) - el.clientHeight / 2;
}
const MW_ROAM_SAYS = ["is looking for its dinner. Walk quietly.", "has just remembered it left the oven on.", "says ROOOAAAR! (That means hello.)", "wants a cuddle. Run."];
function monsterTap(id) {
  if (id === "ramp") return rampFight();
  const z = mwZones().find(z => z.id === id), el = $("townmap").querySelector(`[data-sp="${id}"]`);
  const mine = id.startsWith("roam") && save.gribblies.slice(-MW_ROAM.length)[+id.slice(4)];
  remark(mine ? `👾 ${mine.name} ${MW_ROAM_SAYS[+id.slice(4)]}` : z ? z.says : MW_BEASTS[id].says, 2600);
  if (el && !z) { el.classList.remove("boing"); void el.getBBox(); el.classList.add("boing"); tune([[110, 1], [82, 1.6]], .16, "sawtooth", .05); }
}
// Through the portal, either way: everything swirls for a moment, then the other map opens.
let portalTimer = 0;
function throughPortal(there) {
  if (portalTimer) return;
  const go = () => {
    portalTimer = 0; world = there ? "monster" : "town"; townEdit = false; lastMonster = "mportal"; rampFrom = performance.now(); if (!there) lastBuilding = "portal"; area = "Town"; tab = ""; render(); scrollTo(0, 0);
    if (there) { toast(rampLoose() ? `💥 ${rampMonster().name} is on the rampage! Find it and tap it!` : `🌀 You've entered ${mwName(true)}…`, 3600); questExplored("portal"); }
  };
  if (location.search.includes("check")) return go();
  portalTimer = portalTrip(go);
}
// The trip through the portal, as chosen inside it (portal.js; monstercustom.js's MW_TRIPS, sound and speed). `mid` runs when the
// screen is covered; gives its timer. Also the portal's ▶ Try it, with nothing in the middle.
function portalTrip(mid) {
  const s = mwLook("tripspeed").s, T = Math.round(1700 * s), P = mwLook("portal").c, kind = save.monsterWorld.trip;
  $("portaltrip")?.remove();
  const d = document.createElement("div"); d.id = "portaltrip"; d.className = "pt-" + kind; d.style.cssText = `--pt:${T}ms;--pa:${P[0]};--pb:${P[1]}`;
  d.innerHTML = MW_TRIPS[kind].art(); document.body.append(d); mwLook("tripsound").play(s);
  setTimeout(() => d.remove(), T); return mid ? setTimeout(mid, T * .53) : 0;
}
