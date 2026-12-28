// The Ocean: a fifth map (world = "ocean"), reached from the Boat's Set Sail! button (boat.js). It's a bit wider than the screen, and goes a long
// way down: scroll, and the water gets darker from the waves to the bottom of the deepest trench. Your boat floats at the top (area Boat again,
// with Sail home). Tapping what lives here (oceanlife.js) puts it in the spotter's book: save.ocean.seen, a list of their keys.
// On the same map screen as the town (#town.inspace.inocean). The names here start with oc or OC.
const OCEAN_W = 2400, OCEAN_H = 10400, OC_TOP = 760;   // OC_TOP is where the sea starts
const OCEAN_BUILDINGS = [
  { id: "oceanhome", name: "Your boat", icon: "⛵", area: "Boat", x: 1200, y: 770, ly: 110 },
  { id: "fishshop", name: "Fish Shop", icon: "🐟", area: "Fish", x: 1250, y: 2400, ly: 52 },   // the Harbour again, from the Ocean
  { id: "atlantis", get name() { return atlShown().name; }, icon: "🏛️", area: "Atlantis", x: 1800, y: 5640, ly: 96 },   // on a shelf of rock, halfway down
  { id: "seahq", get name() { return uhShown().name; }, icon: "🦸", area: "SeaHQ", x: 1330, y: 7120, ly: 66 },   // the Underwater HQ (seahq.js), in the Abyss
];
for (const b of OCEAN_BUILDINGS) { const n = b.y; Object.defineProperty(b, "y", { get: () => ocY(n) }); }   // zones of your own push them down (oceancustom.js)
let lastOcean = "oceanhome";
// The five layers, with their real names and depths in metres: from y down to the next one's.
const OC_ZONES = [
  { id: "oz-sun", name: "The Sunlight Zone", icon: "🌞", x: 1200, y: OC_TOP, m: 0, c: "#2aa8dc", say: "It's bright and warm enough here for coral and seaweed." },
  { id: "oz-twi", name: "The Twilight Zone", icon: "🌆", x: 1200, y: 2600, m: 200, c: "#14609c", say: "Only a little blue light gets down this far." },
  { id: "oz-mid", name: "The Midnight Zone", icon: "🌑", x: 1200, y: 4500, m: 1000, c: "#0c2a62", say: "No sunlight at all. The only lights belong to the animals." },
  { id: "oz-aby", name: "The Abyss", icon: "🥶", x: 1200, y: 6500, m: 4000, c: "#0a1640", say: "Almost freezing, and the water presses down like a stack of elephants." },
  { id: "oz-tre", name: "The Trench", icon: "🕳️", x: 1200, y: 8400, m: 6000, c: "#080c28", say: "Fewer people have been to the very bottom than have been into space." },
];
const OC_DEEP = 11000;   // metres, at the bottom
const ocDepth = Y => { const y = ocNat(Y); if (y <= OC_TOP) return 0; const i = OC_ZONES.findLastIndex(z => y >= z.y), z = OC_ZONES[i], n = OC_ZONES[i + 1] || { y: OCEAN_H - 160, m: OC_DEEP }; return Math.min(OC_DEEP, Math.round(z.m + (y - z.y) / (n.y - z.y) * (n.m - z.m))); };
const ocZone = y => ocAll().findLast(z => y >= z.y), ocReal = n => OC_ZONES.findLast(z => n >= z.y);   // ocZone: on the map, yours too. ocReal: on the chart, the real ones only
save.ocean = { ...save.ocean }; if (!Array.isArray(save.ocean.seen)) save.ocean.seen = [];
const ocSeen = () => save.ocean.seen.filter(k => OL_LIFE[k]);
// Things that aren't alive (or won't say), by what a tap on them says.
const OC_SAYS = {
  sun: "🌞 Lovely day for it.", gull: "🕊️ \"CHIPS?\"", isle: "🏝️ A very small desert island. There's room for one, if they breathe in.", bottle: "🍾 There's a message inside: \"Please send more bottles.\"",
  wreck: "🏴‍☠️ A sunken ship! The fish have done it up nicely.", chest: "💰 A treasure chest, full of… sand. The crab won't say where the gold went.", vents: "♨️ Hot vents! Boiling black water shoots out of the sea floor, and whole families of animals live round it.",
  sub: "🤿 Somebody's little submarine. They've popped out for lunch.", ice: "🧊 \"I'm not lost,\" says the penguin. \"The land is.\"", column: "🏛️ A broken column. It must have fallen off something a long way up.", bones: "🦴 Whale bones. They feed a whole neighbourhood down here for years.",
};
const ocO = olO;

// --- The water, the rocks and the scenery: drawn once. X runs from well off the left to well off the right, for wide screens. --------------------
let OC_STILL = null;
function oceanScene() {
  if (OC_STILL) return OC_STILL;
  const r = (i, n) => srnd(i * 7.1 + n * 41 + 9000), L = -1300, R = OCEAN_W + 1300, W = R - L, H = ocH(), K = save.ocean.look, extras = ocAll().filter(z => z.extra), dn = (y, art) => ocY(y) === y ? art : `<g transform="translate(0 ${ocY(y) - y})">${art}</g>`;
  const RK = OZ_ROCK[K.rock][1], rk = i => (OZ_ROCK[K.rock][2] || RK)[i], under = ocAll().at(-1).extra;
  // The rock walls, coming in further the deeper it gets.
  const wall = s => { const P = []; for (let y = 1250, i = 0; y < OCEAN_H + 60; y += 150, i++) { const deep = (y - 1250) / (OCEAN_H - 1250), d = 6 + deep * 90 + r(i, s > 0 ? 3 : 4) * 90 + (i % 5 === 2 ? 60 : 0); P.push([s > 0 ? OCEAN_W - d : d, ocY(y)]); }
    for (const z of extras) for (let y = z.y + 70, i = 0; y < z.end; y += 150, i++) { const d = 40 + (z.nat - 1250) / (OCEAN_H - 1250) * 90 + r(i + z.nat, s > 0 ? 5 : 6) * 90; P.push([s > 0 ? OCEAN_W - d : d, y]); } return P.sort((a, b) => a[1] - b[1]); };
  const wallArt = s => { const P = wall(s), e = s > 0 ? R : L, line = P.map(([x, y], i) => i % 2 ? `L${x.toFixed(0)},${y}` : `L${x.toFixed(0)},${y} l${s * -14},44`).join(" "); return `<path d="M${e},1160 L${P[0][0]},1180 ${line} L${e},${H + 60}Z" fill="url(#ocrock)" ${ocO(6, "#0a1030")}/>`; };
  // Coral and weed on the shallow rocks.
  const weed = (x, y, h, c) => `<path class="ocweed" d="M${x},${y} q-22,${-h * .3} 0,${-h * .55} q20,${-h * .22} 2,${-h * .45}" fill="none" stroke="${c}" stroke-width="13" stroke-linecap="round"/>`;
  const ledge = (x, y, w, c = rk(0)) => dn(y, ledge0(x, y, w, c)), ledge0 = (x, y, w, c) => `<path d="M${x - w},${y} Q${x - w * .5},${y - 22} ${x},${y - 14} T${x + w},${y} Q${x + w * .6},${y + 60} ${x},${y + 74} Q${x - w * .7},${y + 60} ${x - w},${y}Z" fill="${c}" ${ocO(5, "#0a1030")}/>`;
  const coral = (x, y, s, c, k) => `<g transform="translate(${x} ${y}) scale(${s})">${k === 0 ? `<path d="M0,0 V-40 M0,-24 L-26,-56 V-84 M0,-24 L26,-60 V-92 M0,-40 V-100 M-26,-56 L-44,-72 M26,-60 L46,-78" fill="none" ${ocO(20)}/><path d="M0,0 V-40 M0,-24 L-26,-56 V-84 M0,-24 L26,-60 V-92 M0,-40 V-100 M-26,-56 L-44,-72 M26,-60 L46,-78" fill="none" stroke="${c}" stroke-width="12" stroke-linecap="round"/>` : k === 1 ? `<path d="M-44,0 Q-54,-60 0,-64 Q54,-60 44,0Z" fill="${c}" ${ocO()}/><path d="M-30,-14 q8,-18 18,-4 t18,-4 t18,2 M-28,-36 q10,-14 18,0 t18,-4 t14,4" fill="none" stroke="#fff" stroke-width="5" opacity=".6"/>` : bits(5, i => `<path d="M${-40 + i * 20},0 V${-40 - i * 29 % 46}" ${ocO(22)}/><path d="M${-40 + i * 20},0 V${-40 - i * 29 % 46}" stroke="${c}" stroke-width="14" stroke-linecap="round"/><ellipse cx="${-40 + i * 20}" cy="${-42 - i * 29 % 46}" rx="5" ry="3" fill="#1a2050"/>`)}</g>`;
  const GR = OZ_GROW[K.grow][2], reef = (x, y, w, n) => dn(y, ledge0(x, y, w, rk(0)) + bits(n, i => { const cx = x - w * .8 + i * w * 1.6 / Math.max(1, n - 1); if (GR) return `<g transform="translate(${cx.toFixed(0)} ${y - 6}) scale(${(.6 + r(i + y, 6) * .35).toFixed(2)})">${GR[(i + (x | 0)) % 3]()}</g>`; return i % 3 === 2 ? weed(cx, y - 8, 120 + r(i + x, 5) * 80, "#3fae6a") : coral(cx, y - 6, .8 + r(i + y, 6) * .5, ["#ff7a9a", "#ffb03a", "#b07af0", "#ff6a5a", "#4ad0c8"][(i + n) % 5], (i + (x | 0)) % 3); }));
  const tap = (id, x, y, art) => `<g transform="translate(${x} ${ocY(y)})"><g class="sdecor" data-sp="${id}">${art}</g></g>`;
  const defs = `<defs><linearGradient id="ocsky" x1="0" y1="0" x2="0" y2="1">${OZ_SKY[K.sky][2].map((c, i) => `<stop offset="${i}" stop-color="${c}"/>`).join("")}</linearGradient><linearGradient id="ozbeam"><stop offset="0" stop-color="#fff6c0" stop-opacity=".08"/><stop offset=".5" stop-color="#fff6c0" stop-opacity=".6"/><stop offset="1" stop-color="#fff6c0" stop-opacity=".08"/></linearGradient>
    <linearGradient id="ocsea" gradientUnits="userSpaceOnUse" x1="0" y1="${OC_TOP}" x2="0" y2="${H}">${ozSea().map(([y, c]) => `<stop offset="${((y - OC_TOP) / (H - OC_TOP)).toFixed(4)}" stop-color="${c}"/>`).join("")}</linearGradient>
    <linearGradient id="ocrock" gradientUnits="userSpaceOnUse" x1="0" y1="1200" x2="0" y2="${H}">${RK.map((c, i) => `<stop offset="${[0, .3, .6, 1][i]}" stop-color="${c}"/>`).join("")}</linearGradient>
    <linearGradient id="ocbeam"><stop offset="0" stop-color="#fff6c0" stop-opacity=".45"/><stop offset="1" stop-color="#fff6c0" stop-opacity="0"/></linearGradient>
    <linearGradient id="ocray" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>`;
  const sky = `<rect x="${L}" width="${W}" height="${OC_TOP + 40}" fill="url(#ocsky)"/>${ozSkyArt(L, W, () => tap("sun", 1700, 170, ozSun()), puff => bits(9, i => `<path transform="translate(${L + 150 + i * 480} ${110 + r(i, 1) * 260}) scale(${(1.1 + r(i, 2)).toFixed(2)})" d="M-60,20 Q-80,-10 -44,-14 Q-34,-44 0,-34 Q30,-52 46,-18 Q80,-16 62,20Z" fill="${puff}" opacity=".9"/>`))}
    ${K.isle === "none" ? "" : tap("isle", 620, 762, OZ_ISLE[K.isle][2]?.() || `<path d="M-170,10 Q-120,-56 0,-60 Q120,-56 170,10Z" fill="#f4dc9a" ${ocO()}/><g transform="translate(-10 -52) scale(2.1)">${BT_DECK.palm[1]()}</g><path d="M50,-54 l-8,-46 M86,-44 l4,-44 M46,-90 Q68,-80 90,-82" fill="none" ${ocO(5, "#a8703f")}/><path d="M46,-92 Q68,-62 90,-84 L88,-72 Q68,-52 48,-78Z" fill="#ff7a9a" ${ocO(3)}/>`)}
    ${tap("ice", 2080, 770, `<path d="M-120,10 L-86,-70 L-30,-50 L10,-120 L90,-60 L120,10Z" fill="#fff" ${ocO(4, "#8ab8d8")}/><path d="M10,-120 L0,10 M-30,-50 L-50,10" stroke="#c4e0f0" stroke-width="6"/><g transform="translate(-56 -58) scale(.8)"><path d="M-20,0 Q-26,-50 0,-60 Q26,-50 20,0Z" fill="#2a2550"/><path d="M-12,-2 Q-16,-38 0,-44 Q16,-38 12,-2Z" fill="#fff"/><circle cx="-6" cy="-48" r="3" fill="#fff"/><circle cx="6" cy="-48" r="3" fill="#fff"/><path d="M-5,-44 h10 l-5,8Z" fill="#f0883a"/></g>`)}
    ${[[860, 380], [960, 320], [1460, 260], [380, 300], [2060, 420]].map(([x, y], i) => tap("gull", x, y, `<path d="M-46,4 Q-24,-26 0,0 Q24,-26 46,4 Q22,-8 0,12 Q-22,-8 -46,4Z" fill="#fff" ${ocO(4)}/><rect x="-50" y="-40" width="100" height="70" fill="transparent"/>`)).join("")}`;
  const sea = `<path d="M${L},${OC_TOP} ${bits(Math.ceil(W / 100), () => "q25,-20 50,0 t50,0")} V${H + 40} H${L}Z" fill="url(#ocsea)"/><path d="M${L},${OC_TOP} ${bits(Math.ceil(W / 100), () => "q25,-20 50,0 t50,0")}" fill="none" stroke="#e8faff" stroke-width="9" opacity=".8"/>
    ${bits(11, i => `<path d="M${120 + i * 210},${OC_TOP + 10} l70,0 l${-150 - i * 12},${1300 + r(i, 8) * 500} l-140,0Z" fill="url(#ocray)"/>`)}`;
  // Specks of "sea snow" drifting down in the dark, and bubbles higher up.
  const BT = OZ_BITS[K.bits], snow = bits(Math.min(440, Math.round(300 * H / OCEAN_H)), i => { const y = 1000 + r(i, 9) * (H - 1100), dark = ocNat(y) > 2600; if (BT[2]) return i % 2 ? "" : `<g transform="translate(${(L + r(i, 10) * W).toFixed(0)} ${y.toFixed(0)}) rotate(${(r(i, 11) * 50 - 25).toFixed(0)}) scale(${(BT[3] * (.5 + r(i, 12))).toFixed(2)})" opacity=".6">${BT[2](i)}</g>`; return `<circle cx="${(L + r(i, 10) * W).toFixed(0)}" cy="${y.toFixed(0)}" r="${(2 + r(i, 11) * (dark ? 3 : 7)).toFixed(1)}" fill="${dark ? "#c8d8ff" : "none"}" stroke="#d8f4ff" stroke-width="${dark ? 0 : 3}" opacity="${dark ? .35 : .55}"/>`; });
  // Living sparks in the deep, glowing slowly on and off.
  const SK = OZ_SPARK[K.spark][2], sparks = !SK ? "" : bits(84, i => { const y = ocY(4700 + r(i, 14) * 5300), x = 150 + r(i, 15) * (OCEAN_W - 300); return `<g class="ocspark" style="animation-delay:${(-r(i, 16) * 7).toFixed(1)}s">${olGlow(x.toFixed(0), y.toFixed(0), 2.5 + r(i, 17) * 3, SK[i % SK.length])}</g>`; });
  // A few shoals of little fish.
  const SH = OZ_SHOAL[K.shoal], shoal = (x, y, c, n, s) => dn(y, bits(SH[3] ? n / 2 | 0 : n, i => SH[3] ? `<g transform="translate(${(x + r(i + y, 12) * 300 - 150).toFixed(0)} ${(y + r(i + y, 13) * 130 - 65).toFixed(0)}) scale(${s} 1)">${SH[3]()}</g>` : `<path transform="translate(${(x + r(i + y, 12) * 300 - 150).toFixed(0)} ${(y + r(i + y, 13) * 130 - 65).toFixed(0)}) scale(${s} 1)" d="M-14,0 L-28,-9 V9Z M-16,0 Q0,-13 18,0 Q0,13 -16,0Z" fill="${SH[2] ? SH[2][i % SH[2].length] : c}" stroke="#1a2050" stroke-width="2"/>`));
  const wreck = `<g transform="rotate(-11)"><path d="M-250,-70 L-210,-90 H-140 V-50 H40 L80,-56 L120,-40 L170,-60 Q176,30 90,74 H-170 Q-240,30 -250,-70Z" fill="#6a4a34" ${ocO(6)}/><path d="M-60,-50 L-40,-250 M-110,-190 L30,-170 M-40,-250 l-4,-10" ${ocO(12)}/><path d="M-60,-50 L-40,-250 M-110,-190 L30,-170" stroke="#8a6444" stroke-width="6"/><path d="M-104,-186 L22,-166 L6,-100 L-20,-116 L-36,-84 L-60,-112 L-92,-96Z" fill="#c8c0b0" ${ocO()}/><path d="M-10,-8 q26,-34 56,-4 q10,34 -20,40 q-40,0 -36,-36Z" fill="#141a34" ${ocO()}/>${[-190, -140, -90].map(x => `<rect x="${x}" y="-20" width="28" height="24" fill="#141a34" ${ocO(3)}/>`).join("")}<path d="M-240,-30 H-30 M50,-30 H150 M-216,20 H-20 M44,20 H130" stroke="#4a3222" stroke-width="5"/></g>`;
  const smoker = (x, h) => `<path d="M${x - 40},60 L${x - 20},${-h} H${x + 20} L${x + 44},60Z" fill="#4a3c50" ${ocO(5)}/>${bits(4, i => `<ellipse class="ocsmoke" style="animation-delay:${i * -1.2}s" cx="${x}" cy="${-h - 10}" rx="${22 + i * 4}" ry="${18 + i * 3}" fill="#565070" opacity=".8"/>`)}<ellipse cx="${x}" cy="${-h}" rx="20" ry="7" fill="#ff8a3c"/>`;
  const floor = under ? dn(10290, `<path d="M${L},10290 Q${L + 400},10180 0,10250 Q300,10190 560,10236 T1000,10230 T1500,10240 T2000,10232 T2400,10246 Q2900,10170 ${R},10280 V${OCEAN_H + 10} ${bits(25, i => `L${R - i * 200 - 100},${OCEAN_H + 30 + (r(i, 21) * 70 | 0)} L${R - i * 200 - 200},${OCEAN_H + 4}`)} H${L}Z" fill="${K.rock === "blue" ? "#4a4668" : RK[2]}" ${ocO(6, "#0a1030")}/>`) + `<path transform="translate(0 ${H - OCEAN_H})" d="M${L},10290 Q${L + 400},10180 0,10250 Q300,10190 560,10236 T1000,10230 T1500,10240 T2000,10232 T2400,10246 Q2900,10170 ${R},10280 V${OCEAN_H + 60} H${L}Z" fill="${OZ_LIKE[under.like][3]}" ${ocO(6, "#0a1030")}/>` : dn(10290, `<path d="M${L},10290 Q${L + 400},10180 0,10250 Q300,10190 560,10236 T1000,10230 T1500,10240 T2000,10232 T2400,10246 Q2900,10170 ${R},10280 V${OCEAN_H + 60} H${L}Z" fill="${K.rock === "blue" ? "#4a4668" : RK[2]}" ${ocO(6, "#0a1030")}/>`);
  const scenery = `${wallArt(-1)}${wallArt(1)}${reef(240, 1640, 240, 6)}${reef(2170, 1680, 230, 5)}${reef(1090, 1830, 190, 5)}${ledge(1260, 2408, 340)}${reef(420, 2520, 230, 6)}${reef(2060, 2450, 230, 6)}${shoal(1000, 1080, "#ffd84a", 12, 1)}${shoal(1620, 1600, "#ff8ab0", 10, -1)}${shoal(1700, 2480, "#c8e4ff", 14, 1)}${shoal(1700, 3300, "#a8c8e8", 12, -1)}${shoal(640, 1950, "#b8ffd8", 11, -1)}
    ${ledge(2030, 4250, 300, rk(1))}${tap("wreck", 2000, 4170, OZ_WRECK[K.wreck][2]?.() || wreck)}${ledge(390, 4400, 170, rk(1))}${tap("chest", 390, 4376, `<g transform="scale(2)">${BT_DECK.chest[1]()}</g>`)}
    ${tap("bottle", 1690, 772, `<g transform="rotate(-24)"><path d="M-14,10 V-34 L-7,-46 V-60 H7 V-46 L14,-34 V10 Q0,18 -14,10Z" fill="#8ae0a8" opacity=".9" ${ocO()}/><rect x="-7" y="-28" width="14" height="30" fill="#fff4d0" ${ocO(2)}/><rect x="-6" y="-68" width="12" height="10" fill="#c98a4c" ${ocO(3)}/></g>`)}
    ${ledge(1920, 7250, 230, rk(2))}${ledge(380, 7490, 260, rk(2))}${ledge(1230, 7630, 170, rk(2))}${ledge(2030, 7980, 260, rk(2))}${ledge(500, 8070, 370, rk(2))}${tap("vents", 680, 8010, smoker(-60, 120) + smoker(40, 170) + `<rect x="-120" y="-240" width="230" height="300" fill="transparent"/>`)}
    ${ledge(2170, 9070, 170, rk(3))}${ledge(620, 9240, 250, rk(3))}${tap("bones", 650, 9216, `<path d="M-150,0 Q-60,-20 60,-10" fill="none" stroke="#e4dcc8" stroke-width="16" stroke-linecap="round"/>${bits(7, i => `<path d="M${-130 + i * 26},-4 q-22,-60 6,-92" fill="none" ${ocO(13, "#1a2050")}/><path d="M${-130 + i * 26},-4 q-22,-60 6,-92" fill="none" stroke="#e4dcc8" stroke-width="7" stroke-linecap="round"/>`)}<path d="M60,-30 Q130,-60 190,-10 L70,14Z" fill="#e4dcc8" ${ocO()}/><circle cx="92" cy="-14" r="8" fill="#1a2050"/>`)}
    ${ledge(480, 9668, 290, rk(3))}
    ${/* Atlantis's shelf, growing out of the right-hand rock (the bit that fell off it is on the sea floor) */ ""}${dn(5644, `<path d="M1330,5644 Q1420,5612 1560,5622 T1880,5618 T2210,5612 L2420,5560 V6010 Q2330,5930 2240,5880 Q2120,5850 2010,5800 Q1840,5800 1720,5742 Q1560,5752 1460,5702 Q1370,5696 1330,5644Z" fill="${K.rock === "blue" ? "#26366a" : RK[2]}" ${ocO(6, "#0a1030")}/><path d="M1480,5690 q60,-18 120,4 M1760,5732 q80,-16 150,14 M2060,5790 q70,-10 130,30" fill="none" stroke="${K.rock === "blue" ? "#3a4e8c" : RK[1]}" stroke-width="7" stroke-linecap="round"/>`)}
    ${tap("sub", 1850, 6690, `<path d="M-90,0 Q-90,-54 -10,-56 Q80,-54 88,0 Q80,48 -10,50 Q-90,48 -90,0Z" fill="#ffcf3a" ${ocO(5)}/><circle cx="34" cy="-4" r="30" fill="#bfeaff" ${ocO(5)}/><path d="M-30,-54 V-84 H10 V-54Z" fill="#ff9a3c" ${ocO()}/><path d="M-88,-10 L-122,-34 V34 L-88,12Z" fill="#ff9a3c" ${ocO()}/><rect x="-66" y="-16" width="56" height="28" rx="4" fill="#fff" ${ocO(3)}/><text x="-38" y="4" text-anchor="middle" font-size="14" font-weight="900" fill="#1a2050">LUNCH</text><path d="M88,0 l250,-70 v170Z" fill="url(#ocbeam)"/>`)}${floor}${tap("column", 1720, 10262, `<g transform="rotate(4)"><rect x="-130" y="-44" width="210" height="46" fill="#cfd6ea" ${ocO()}/><path d="M-126,-32 H76 M-126,-21 H76 M-126,-10 H76" stroke="#98a4c8" stroke-width="4"/><rect x="-160" y="-56" width="32" height="70" rx="6" fill="#e6eaf6" ${ocO()}/></g><path d="M112,14 L104,-24 L134,-44 L168,-22 L172,8Z" fill="#cfd6ea" ${ocO()}/><rect x="-175" y="-80" width="360" height="100" fill="transparent"/>`)}`;
  // The depths, written on the left rock.
  const marks = [[0, OC_TOP + 70], [50], [100], [200], [500], [1000], [2000], [3000], [4000], [5000], [6000], [8000], [10000], [11000]].map(([m, y0]) => { let y = y0 || 0; if (!y) for (y = OC_TOP; y < OCEAN_H && ocDepth(ocY(y)) < m; y += 10); return `<g transform="translate(26 ${ocY(Math.min(y, OCEAN_H - 190))})" opacity=".9"><path d="M0,0 H44" stroke="#fff" stroke-width="5" stroke-linecap="round"/><text x="54" y="9" font-size="26" font-weight="800" fill="#fff" stroke="#0a1a4a" stroke-width="5" paint-order="stroke">${m.toLocaleString("en-GB")} m</text></g>`; }).join("");
  return OC_STILL = { defs, sky, sea: sea + snow + sparks, scenery: scenery + extras.map(ozZoneArt).join(""), marks };
}
const ocCreature = k => { const [, , x, y, s, move, art] = OL_LIFE[k], z = Math.abs(s); return `<g transform="translate(${x} ${ocY(y)})"><g class="ocm-${move}" style="animation-delay:${(-(x * 7 + y) % 60 / 10).toFixed(1)}s"><g class="sdecor" data-sp="ol-${k}"><g transform="scale(${z})">${art()}</g></g></g></g>`; };
function oceanArt() {
  const { defs, sky, sea, scenery, marks } = oceanScene();
  const label = OCEAN_BUILDINGS.map(b => { const n = b.name.length * 13 + 66; return `<g transform="translate(${b.x} ${b.y + b.ly})" pointer-events="none" class="maplab"><rect x="${-n / 2}" y="-24" width="${n}" height="44" rx="22" fill="#1b1848" opacity=".92"/><text x="0" y="7" text-anchor="middle" font-size="24" font-weight="800" fill="#fff">${b.icon} ${esc(b.name)}</text></g>`; }).join("");
  const at = (id, art, hit) => { const b = OCEAN_BUILDINGS.find(b => b.id === id); return `<g transform="translate(${b.x} ${b.y})"><g class="bld" data-b="${id}">${art}<rect ${hit} fill="transparent"/></g></g>`; };
  const names = ocAll().slice(1).map(z => `<g pointer-events="none" transform="translate(${z.x} ${z.y + (z.nat === OCEAN_H ? 120 : 0)})"><path d="M-1000,0 H-300 M300,0 H1060" stroke="#fff" stroke-width="4" stroke-dasharray="4 18" stroke-linecap="round" opacity=".5"/><text y="12" text-anchor="middle" font-size="42" font-weight="800" fill="#fff" opacity=".92" stroke="#0a1a4a" stroke-width="7" paint-order="stroke">${esc(z.name)}</text></g>`).join("");
  return `<div id="ocwrap"><div id="ocgauge"><button data-ocbook data-key="${padName("x")}"></button><span></span><button data-ocup>⬆ Up to the boat</button></div><svg id="worldart" viewBox="0 0 ${OCEAN_W} ${ocH()}" width="${OCEAN_W}" height="${ocH()}" style="display:block;overflow:visible">${defs}${sky}
    ${at("oceanhome", `<g class="btbob"><g transform="scale(1.15)">${boatArt(save.boat)}</g></g>`, `x="-300" y="-330" width="600" height="400"`)}
    ${sea}${scenery}${at("fishshop", fishShopArt(), `x="-216" y="-410" width="490" height="420"`)}${at("atlantis", atlantisArt(), `x="-350" y="-370" width="700" height="410"`)}${at("seahq", uhMapArt(), `x="-330" y="-310" width="660" height="340"`)}${names}${marks}${Object.keys(OL_LIFE).map(ocCreature).join("")}${fishesArt()}${diversArt()}${label}</svg></div>`;
}
// Like drawTown, for the Ocean. Its message never names what's there.
function drawOcean(keep) {
  const el = $("townmap"), z = +document.documentElement.style.zoom || 1, st = el.scrollTop, sl = el.scrollLeft;
  el.style.height = Math.max(300, innerHeight / z - document.querySelector("header").offsetHeight) + "px"; el.innerHTML = oceanArt();
  $("town").classList.add("inspace", "inocean"); $("town").classList.remove("inmonster", "inpole", "popopen", "xmas"); $("town").classList.toggle("editing", townEdit); $("mwweather").className = ""; $("townpanel").innerHTML = townEdit ? oceanPanel() : ""; $("townEditBtn").textContent = "🎨 Customise the sea";   // oceancustom.js
  document.querySelector(".townhint").textContent = "Scroll down to dive! Tap anything that looks interesting.";
  const b = OCEAN_BUILDINGS.find(b => b.id === lastOcean) || OCEAN_BUILDINGS[0];   // back where you went in
  el.scrollLeft = keep ? sl : b.x - el.clientWidth / 2; el.scrollTop = keep ? st : Math.max(0, b.y - el.clientHeight * (b.id === "oceanhome" ? .62 : .75)); ocGauge();
}
function ocGauge() {
  document.querySelector(".townhint")?.classList.toggle("ocgone", $("townmap").scrollTop > 700);   // out of the way once you're diving
  const g = $("ocgauge"); if (!g) return; const el = $("townmap"); g.style.width = el.clientWidth + "px"; const y = el.scrollTop + el.clientHeight * .5, m = ocDepth(y), z = ocZone(y), off = z?.extra, n = ocSeen().length, all = Object.keys(OL_LIFE).length;
  g.lastElementChild.hidden = m < 60; g.querySelector("span").innerHTML = off ? `🤿 <b>Off the charts!</b> <i>${z.icon} ${esc(z.name)}</i>` : m ? `🤿 <b>${m.toLocaleString("en-GB")} m</b> down <i>${z.icon} ${z.name}</i>` : `🌊 <b>${esc(save.ocean.name || "The surface")}</b>`; g.firstElementChild.textContent = `📖 Spotter's book ${n}/${all}`;
}
$("townmap").addEventListener("scroll", () => { if (world === "ocean") ocGauge(); });
$("townmap").addEventListener("click", e => { if (world !== "ocean") return; if (e.target.closest("[data-ocbook]")) ocBook(); if (e.target.closest("[data-ocup]")) ocLevel(-9); });
// Swim to the next layer up (-1) or down (1): LB and RB on a controller. -9 is all the way up to the boat.
function ocLevel(step) {
  const el = $("townmap"), mid = el.scrollTop + el.clientHeight * .5, Y = [770 - el.clientHeight * .12, ...ocAll().slice(1).map(z => z.y + el.clientHeight * .3), ocH() - el.clientHeight * .5];
  const y = step < -1 ? Y[0] : step < 0 ? Y.findLast(v => v < mid - 60) ?? Y[0] : Y.find(v => v > mid + 60) ?? Y.at(-1); el.scrollTo({ top: y - el.clientHeight * .5, behavior: recSilent ? "auto" : "smooth" });
}
function oceanTap(id) {
  const el = $("townmap").querySelector(`[data-sp="${id}"]`); foAgain(el, "boing"); if (id.startsWith("diver-")) return diverSays(id.slice(6)); if (id.startsWith("fish-")) return fishSays(id.slice(5));
  if (!id.startsWith("ol-")) { remark(ozSay(id) || OC_SAYS[id] || "🫧 Blub.", 3200); return tune([[392, .6], [523, 1]], .1, "sine", .06); }
  const k = id.slice(3), [name, icon, , , , , , say] = OL_LIFE[k], isNew = !save.ocean.seen.includes(k), all = Object.keys(OL_LIFE).length;
  if (isNew) { save.ocean.seen.push(k); store(); } remark(`${icon} ${name}! ${say}${isNew ? " 📖 It's in your book." : ""}`, 4600); tune(isNew ? [[523, .7], [659, .7], [784, 1.4]] : [[523, .7], [659, 1]], .1, "sine", .07);
  if (isNew && ocSeen().length === all) { toast("🏆 You've spotted everything in the whole ocean! You're a Captain of the Deep!", 5000); tune([[523, 1], [659, 1], [784, 1], [1047, 1], [784, 1], [1047, 3]], .13, "triangle", .08); }
  ocGauge();
}
// The spotter's book: what you've found, and shadows of what you haven't.
function ocBook() {
  let d = $("ocbook"); if (!d) { d = document.createElement("dialog"); d.id = "ocbook"; document.body.append(d); d.addEventListener("click", e => { if (e.target === d || e.target.closest("[data-padclose]")) d.close(); }); }
  const S = new Set(ocSeen()), all = Object.keys(OL_LIFE), card = k => { const [name, , , y, , , art, say] = OL_LIFE[k], got = S.has(k); return `<button class="ocard${got ? "" : " hid"}"><svg viewBox="-200 -145 400 270">${art()}</svg><b>${got ? name : "???"}</b><span>${got ? say : `Somewhere in ${ocReal(y).name.replace("The", "the")}`}</span></button>`; };
  d.innerHTML = `<div class="mbtop"><h2>📖 My spotter's book</h2><span>${S.size === all.length ? "🏆 Captain of the Deep: you've found them all!" : `${S.size} of ${all.length} spotted. Tap them in the sea to add them.`}</span><button class="big" data-padclose>✕ Close</button></div><div class="ocards">${[...OC_ZONES.map(z => [z.icon + " " + z.name, all.filter(k => !OL_ODD.includes(k) && ocReal(OL_LIFE[k][3]) === z)]), ["❓ Things nobody can explain", OL_ODD]].map(([t, K]) => `<h3>${t}</h3><div class="ocrow">${K.map(card).join("")}</div>`).join("")}</div>`;
  if (!d.open) d.showModal();
}
// --- There and back: a wave rolls up the screen -----------------------------------------------------------------------------------------------
let ocTimer = 0;
function oceanTrip(word, then) {
  if (recSilent) return then(); if ($("octrip")) return; const d = document.createElement("div"); d.id = "octrip";
  d.innerHTML = `<svg viewBox="0 0 1200 60" preserveAspectRatio="none"><path d="M0,60 V30 ${bits(6, () => "q50,-44 100,0 t100,0")} V60Z" fill="#2a9ad8"/></svg><div>${bits(26, i => `<i style="left:${(srnd(i + 500) * 100).toFixed(1)}%;top:${(srnd(i + 540) * 100).toFixed(1)}%;width:${(14 + srnd(i + 580) * 40).toFixed(0)}px"></i>`)}<u>${word}</u></div>`;
  document.body.append(d); tune([[196, 1], [262, 1], [330, 1], [392, 1], [523, 2]], .16, "sine", .07); clearTimeout(ocTimer); ocTimer = setTimeout(then, 900); setTimeout(() => d.remove(), 2100);
}
function oceanGo() { BT_HORN[save.boat.horn][1](); oceanTrip("Anchors aweigh!", () => { world = "ocean"; lastOcean = "oceanhome"; area = "Town"; tab = ""; render(); scrollTo(0, 0); }); }
function oceanHome() { oceanTrip("Home again!", () => { world = "town"; lastBuilding = "boat"; area = "Boat"; tab = ""; render(); scrollTo(0, 0); }); }

// --- Divers: people you've made, in the water by the boat, in their Harbour outfits (outfits.js). save.ocean.divers has {id: "yes"} for each. ---------------------------
if (!save.ocean.divers || typeof save.ocean.divers !== "object") save.ocean.divers = {};
const OC_DIVE_AT = [[880, 1210], [1290, 1130], [1480, 1640], [720, 1560], [1600, 2130], [880, 2010]], OC_DIVERS = OC_DIVE_AT.length;
const ocDivers = () => save.people.filter(p => save.ocean.divers[p.id]).slice(-OC_DIVERS);
for (const id in save.ocean.divers) if (!ocDivers().some(p => String(p.id) === id)) delete save.ocean.divers[id];   // two devices can add up to more than there's room for
const ocWet = p => ocDivers().includes(p);
const diversArt = () => ocDivers().map((p, i) => { const [x, y] = OC_DIVE_AT[i]; return `<g transform="translate(${x} ${y})"><g class="ocm-${i % 2 ? "bob" : "swim"}" style="animation-delay:-${i * 1.7}s"><g class="sdecor" data-sp="diver-${p.id}"><g class="ocdiver${worn(p.pick, "Harbour").suit === "mermaid" ? " mer" : ""}${wears(worn(p.pick, "Harbour"), "held") ? " hold" : ""}" transform="rotate(${[34, -30, 38, -36, 28, -34][i]})">${nest(personArt(p.pick), -100, -120, 200, 240)}</g></g><g class="ocbub">${bits(3, j => `<circle cx="${40 + j * 12}" cy="${-90 - j * 26}" r="${6 + j * 3}" fill="none" stroke="#e8faff" stroke-width="3" opacity=".8"/>`)}</g></g></g>`; }).join("");
function diverSays(id) { const p = save.people.find(p => p.id == id); remark(`🤿 ${p ? whoName(p) : "A diver"}: "${lbAny(["Blub blub blub!", "I can see your house from here! No, wait, that's a rock.", "Something just tickled my foot.", "It's lovely once you're in!", "A fish winked at me.", "Is it lunchtime up there?"])}"`, 3600); tune([[392, .6], [523, 1]], .1, "sine", .06); }
let ocPick = null;
const ocWho = () => save.people.find(p => p.id === ocPick) || save.people.at(-1), OC_NOBODY = `<div class="empty">Make somebody in one of the houses and save them. Then they can come to the Harbour!</div>`;
const ocPeople = (attr, on) => `<div class="strow">${save.people.map(p => btBtn(`${attr}="${p.id}"`, on(p), `<svg viewBox="110 10 380 330">${nest(personArt(p.pick), 0, 0, 600, 720)}</svg>`, esc(whoName(p)) + (ocWet(p) ? " 🤿" : ""))).join("")}</div>`;
// The Divers tab: tap people into the water and out again. The four Outfits tabs (dressPanel) are for anybody at the Harbour.
function diversPanel() {
  return btGo() + (save.people.length ? `<h3>Who's going diving?</h3><p class="ptip">Tap up to ${OC_DIVERS} people. They jump in the water here, and swim about under your boat in the Ocean. Tap them again to bring them back.</p>` + ocPeople("data-ocgo", ocWet) + (ocDivers().length ? `<div class="brow"><button class="big" data-ocgo="out">🏊 Everybody out of the water</button></div>` : "") : OC_NOBODY);
}
function dressPanel(part) {
  const who = ocWho(); return btGo() + (who ? `<h3>Who's getting dressed?</h3>` + ocPeople("data-ocdiver", p => p === who) + `<div class="brow"><button class="big" data-ocgo="${who.id}">${ocWet(who) ? "🏊 Bring" : "🤿 Send"} ${esc(whoName(who))} ${ocWet(who) ? "out of the water" : "diving"}</button></div>` + fitPanel(who, "Harbour", part) : OC_NOBODY);
}
function diverClick(d) {
  const D = save.ocean.divers, P = save.people; if (d.ocdiver) { ocPick = P.find(p => p.id == d.ocdiver)?.id; return render(); }
  if (d.ocgo === "out") { save.ocean.divers = {}; store(); return render(); }
  const id = d.ocgo; ocPick = P.find(p => p.id == id)?.id; if (D[id]) delete D[id]; else { if (ocDivers().length >= OC_DIVERS) return toast(`That's enough divers! Only ${OC_DIVERS} at once.`, 2400); D[id] = "yes"; tune([[330, 1], [262, 1], [196, 2]], .1, "sine", .07); }
  store(); render();
}
