// The Ocean: a fifth map (world = "ocean"), reached from the Boat's Set Sail! button (boat.js). It isn't very wide, but it goes a long
// way down: scroll, and the water gets darker from the waves to the bottom of the deepest trench. Your boat floats at the top, and a
// tap on it sails home. Tapping what lives here (oceanlife.js) puts it in the spotter's book: save.ocean.seen, a list of their keys.
// On the same map screen as the town (#town.inspace.inocean). The names here start with oc or OC.
const OCEAN_W = 1500, OCEAN_H = 10400, OC_TOP = 760;   // OC_TOP is where the sea starts
const OCEAN_BUILDINGS = [{ id: "oceanhome", name: "Sail home", icon: "⚓", area: null, x: 750, y: 770, ly: 110 }];
// The five layers, with their real names and depths in metres: from y down to the next one's.
const OC_ZONES = [
  { id: "oz-sun", name: "The Sunlight Zone", icon: "🌞", x: 750, y: OC_TOP, m: 0, c: "#2aa8dc", say: "It's bright and warm enough here for coral and seaweed." },
  { id: "oz-twi", name: "The Twilight Zone", icon: "🌆", x: 750, y: 2600, m: 200, c: "#14609c", say: "Only a little blue light gets down this far." },
  { id: "oz-mid", name: "The Midnight Zone", icon: "🌑", x: 750, y: 4500, m: 1000, c: "#0c2a62", say: "No sunlight at all. The only lights belong to the animals." },
  { id: "oz-aby", name: "The Abyss", icon: "🥶", x: 750, y: 6500, m: 4000, c: "#0a1640", say: "Almost freezing, and the water presses down like a stack of elephants." },
  { id: "oz-tre", name: "The Trench", icon: "🕳️", x: 750, y: 8400, m: 6000, c: "#080c28", say: "Fewer people have been to the very bottom than have been into space." },
];
const OC_DEEP = 11000;   // metres, at the bottom
const ocDepth = y => { if (y <= OC_TOP) return 0; const i = OC_ZONES.findLastIndex(z => y >= z.y), z = OC_ZONES[i], n = OC_ZONES[i + 1] || { y: OCEAN_H - 160, m: OC_DEEP }; return Math.min(OC_DEEP, Math.round(z.m + (y - z.y) / (n.y - z.y) * (n.m - z.m))); };
const ocZone = y => OC_ZONES.findLast(z => y >= z.y);
save.ocean = { ...save.ocean }; if (!Array.isArray(save.ocean.seen)) save.ocean.seen = [];
const ocSeen = () => save.ocean.seen.filter(k => OL_LIFE[k]);
// Things that aren't alive (or won't say), by what a tap on them says.
const OC_SAYS = {
  sun: "🌞 Lovely day for it.", gull: "🕊️ \"CHIPS?\"", isle: "🏝️ A very small desert island. There's room for one, if they breathe in.", bottle: "🍾 There's a message inside: \"Please send more bottles.\"",
  wreck: "🏴‍☠️ A sunken ship! The fish have done it up nicely.", chest: "💰 A treasure chest, full of… sand. The crab won't say where the gold went.", vents: "♨️ Hot vents! Boiling black water shoots out of the sea floor, and whole families of animals live round it.",
  sub: "🤿 Somebody's little submarine. They've popped out for lunch.", ice: "🧊 \"I'm not lost,\" says the penguin. \"The land is.\"", bones: "🦴 Whale bones. They feed a whole neighbourhood down here for years.",
};
const ocO = olO;

// --- The water, the rocks and the scenery: drawn once. X runs from well off the left to well off the right, for wide screens. --------------------
let OC_STILL = null;
function oceanScene() {
  if (OC_STILL) return OC_STILL;
  const r = (i, n) => srnd(i * 7.1 + n * 41 + 9000), L = -1300, R = OCEAN_W + 1300, W = R - L;
  // The rock walls, coming in further the deeper it gets.
  const wall = s => { const P = []; for (let y = 1250, i = 0; y < OCEAN_H + 60; y += 150, i++) { const deep = (y - 1250) / (OCEAN_H - 1250), d = 6 + deep * 90 + r(i, s > 0 ? 3 : 4) * 90 + (i % 5 === 2 ? 60 : 0); P.push([s > 0 ? OCEAN_W - d : d, y]); } return P; };
  const wallArt = s => { const P = wall(s), e = s > 0 ? R : L, line = P.map(([x, y], i) => i % 2 ? `L${x.toFixed(0)},${y}` : `L${x.toFixed(0)},${y} l${s * -14},44`).join(" "); return `<path d="M${e},1160 L${P[0][0]},1180 ${line} L${e},${OCEAN_H + 60}Z" fill="url(#ocrock)" ${ocO(6, "#0a1030")}/>`; };
  // Coral and weed on the shallow rocks.
  const weed = (x, y, h, c) => `<path class="ocweed" d="M${x},${y} q-22,${-h * .3} 0,${-h * .55} q20,${-h * .22} 2,${-h * .45}" fill="none" stroke="${c}" stroke-width="13" stroke-linecap="round"/>`;
  const ledge = (x, y, w, c = "#5a6a8a") => `<path d="M${x - w},${y} Q${x - w * .5},${y - 22} ${x},${y - 14} T${x + w},${y} Q${x + w * .6},${y + 60} ${x},${y + 74} Q${x - w * .7},${y + 60} ${x - w},${y}Z" fill="${c}" ${ocO(5, "#0a1030")}/>`;
  const coral = (x, y, s, c, k) => `<g transform="translate(${x} ${y}) scale(${s})">${k === 0 ? `<path d="M0,0 V-40 M0,-24 L-26,-56 V-84 M0,-24 L26,-60 V-92 M0,-40 V-100 M-26,-56 L-44,-72 M26,-60 L46,-78" fill="none" ${ocO(20)}/><path d="M0,0 V-40 M0,-24 L-26,-56 V-84 M0,-24 L26,-60 V-92 M0,-40 V-100 M-26,-56 L-44,-72 M26,-60 L46,-78" fill="none" stroke="${c}" stroke-width="12" stroke-linecap="round"/>` : k === 1 ? `<path d="M-44,0 Q-54,-60 0,-64 Q54,-60 44,0Z" fill="${c}" ${ocO()}/><path d="M-30,-14 q8,-18 18,-4 t18,-4 t18,2 M-28,-36 q10,-14 18,0 t18,-4 t14,4" fill="none" stroke="#fff" stroke-width="5" opacity=".6"/>` : bits(5, i => `<path d="M${-40 + i * 20},0 V${-40 - i * 29 % 46}" ${ocO(22)}/><path d="M${-40 + i * 20},0 V${-40 - i * 29 % 46}" stroke="${c}" stroke-width="14" stroke-linecap="round"/><ellipse cx="${-40 + i * 20}" cy="${-42 - i * 29 % 46}" rx="5" ry="3" fill="#1a2050"/>`)}</g>`;
  const reef = (x, y, w, n) => ledge(x, y, w) + bits(n, i => { const cx = x - w * .8 + i * w * 1.6 / Math.max(1, n - 1); return i % 3 === 2 ? weed(cx, y - 8, 120 + r(i + x, 5) * 80, "#3fae6a") : coral(cx, y - 6, .8 + r(i + y, 6) * .5, ["#ff7a9a", "#ffb03a", "#b07af0", "#ff6a5a", "#4ad0c8"][(i + n) % 5], (i + (x | 0)) % 3); });
  const tap = (id, x, y, art) => `<g transform="translate(${x} ${y})"><g class="sdecor" data-sp="${id}">${art}</g></g>`;
  const defs = `<defs><linearGradient id="ocsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4ab4ee"/><stop offset="1" stop-color="#d4f1ff"/></linearGradient>
    <linearGradient id="ocsea" gradientUnits="userSpaceOnUse" x1="0" y1="${OC_TOP}" x2="0" y2="${OCEAN_H}">${[[0, "#3cc0ea"], ...OC_ZONES.slice(0, 4).map((z, i) => [((OC_ZONES[i + 1].y - 700 - OC_TOP) / (OCEAN_H - OC_TOP)), z.c]), [1, "#05071a"]].map(([o, c]) => `<stop offset="${(+o).toFixed(3)}" stop-color="${c}"/>`).join("")}</linearGradient>
    <linearGradient id="ocrock" gradientUnits="userSpaceOnUse" x1="0" y1="1200" x2="0" y2="${OCEAN_H}"><stop offset="0" stop-color="#5a7a9a"/><stop offset=".3" stop-color="#34507c"/><stop offset=".6" stop-color="#1c2a54"/><stop offset="1" stop-color="#141a3a"/></linearGradient>
    <linearGradient id="ocbeam"><stop offset="0" stop-color="#fff6c0" stop-opacity=".45"/><stop offset="1" stop-color="#fff6c0" stop-opacity="0"/></linearGradient>
    <linearGradient id="ocray" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>`;
  const sky = `<rect x="${L}" width="${W}" height="${OC_TOP + 40}" fill="url(#ocsky)"/>${tap("sun", 1240, 170, `<circle r="70" fill="#ffd84a"/><circle r="92" fill="#ffd84a" opacity=".3"/>`)}${bits(9, i => `<path transform="translate(${L + 150 + i * 480} ${110 + r(i, 1) * 260}) scale(${(1.1 + r(i, 2)).toFixed(2)})" d="M-60,20 Q-80,-10 -44,-14 Q-34,-44 0,-34 Q30,-52 46,-18 Q80,-16 62,20Z" fill="#fff" opacity=".9"/>`)}
    ${tap("isle", 230, 762, `<path d="M-170,10 Q-120,-56 0,-60 Q120,-56 170,10Z" fill="#f4dc9a" ${ocO()}/><g transform="translate(-10 -52) scale(2.1)">${BT_DECK.palm[1]()}</g><path d="M50,-54 l-8,-46 M86,-44 l4,-44 M46,-90 Q68,-80 90,-82" fill="none" ${ocO(5, "#a8703f")}/><path d="M46,-92 Q68,-62 90,-84 L88,-72 Q68,-52 48,-78Z" fill="#ff7a9a" ${ocO(3)}/>`)}
    ${tap("ice", 1330, 770, `<path d="M-120,10 L-86,-70 L-30,-50 L10,-120 L90,-60 L120,10Z" fill="#fff" ${ocO(4, "#8ab8d8")}/><path d="M10,-120 L0,10 M-30,-50 L-50,10" stroke="#c4e0f0" stroke-width="6"/><g transform="translate(-56 -58) scale(.8)"><path d="M-20,0 Q-26,-50 0,-60 Q26,-50 20,0Z" fill="#2a2550"/><path d="M-12,-2 Q-16,-38 0,-44 Q16,-38 12,-2Z" fill="#fff"/><circle cx="-6" cy="-48" r="3" fill="#fff"/><circle cx="6" cy="-48" r="3" fill="#fff"/><path d="M-5,-44 h10 l-5,8Z" fill="#f0883a"/></g>`)}
    ${[[420, 380], [520, 320], [1010, 260]].map(([x, y], i) => tap("gull", x, y, `<path d="M-46,4 Q-24,-26 0,0 Q24,-26 46,4 Q22,-8 0,12 Q-22,-8 -46,4Z" fill="#fff" ${ocO(4)}/><rect x="-50" y="-40" width="100" height="70" fill="transparent"/>`)).join("")}`;
  const sea = `<path d="M${L},${OC_TOP} ${bits(Math.ceil(W / 100), () => "q25,-20 50,0 t50,0")} V${OCEAN_H + 40} H${L}Z" fill="url(#ocsea)"/><path d="M${L},${OC_TOP} ${bits(Math.ceil(W / 100), () => "q25,-20 50,0 t50,0")}" fill="none" stroke="#e8faff" stroke-width="9" opacity=".8"/>
    ${bits(7, i => `<path d="M${120 + i * 210},${OC_TOP + 10} l70,0 l${-150 - i * 12},${1300 + r(i, 8) * 500} l-140,0Z" fill="url(#ocray)"/>`)}`;
  // Specks of "sea snow" drifting down in the dark, and bubbles higher up.
  const snow = bits(230, i => { const y = 1000 + r(i, 9) * (OCEAN_H - 1100), dark = y > 2600; return `<circle cx="${(L + r(i, 10) * W).toFixed(0)}" cy="${y.toFixed(0)}" r="${(2 + r(i, 11) * (dark ? 3 : 7)).toFixed(1)}" fill="${dark ? "#c8d8ff" : "none"}" stroke="#d8f4ff" stroke-width="${dark ? 0 : 3}" opacity="${dark ? .35 : .55}"/>`; });
  // Living sparks in the deep, glowing slowly on and off.
  const sparks = bits(54, i => { const y = 4700 + r(i, 14) * 5300, x = 150 + r(i, 15) * 1200; return `<g class="ocspark" style="animation-delay:${(-r(i, 16) * 7).toFixed(1)}s">${olGlow(x.toFixed(0), y.toFixed(0), 2.5 + r(i, 17) * 3, ["#7af0ff", "#b8ff9a", "#ff9ad8", "#9ab8ff"][i % 4])}</g>`; });
  // A few shoals of little fish.
  const shoal = (x, y, c, n, s) => bits(n, i => `<path transform="translate(${(x + r(i + y, 12) * 300 - 150).toFixed(0)} ${(y + r(i + y, 13) * 130 - 65).toFixed(0)}) scale(${s} 1)" d="M-14,0 L-28,-9 V9Z M-16,0 Q0,-13 18,0 Q0,13 -16,0Z" fill="${c}" stroke="#1a2050" stroke-width="2"/>`);
  const wreck = `<g transform="rotate(-11)"><path d="M-250,-70 L-210,-90 H-140 V-50 H40 L80,-56 L120,-40 L170,-60 Q176,30 90,74 H-170 Q-240,30 -250,-70Z" fill="#6a4a34" ${ocO(6)}/><path d="M-60,-50 L-40,-250 M-110,-190 L30,-170 M-40,-250 l-4,-10" ${ocO(12)}/><path d="M-60,-50 L-40,-250 M-110,-190 L30,-170" stroke="#8a6444" stroke-width="6"/><path d="M-104,-186 L22,-166 L6,-100 L-20,-116 L-36,-84 L-60,-112 L-92,-96Z" fill="#c8c0b0" ${ocO()}/><path d="M-10,-8 q26,-34 56,-4 q10,34 -20,40 q-40,0 -36,-36Z" fill="#141a34" ${ocO()}/>${[-190, -140, -90].map(x => `<rect x="${x}" y="-20" width="28" height="24" fill="#141a34" ${ocO(3)}/>`).join("")}<path d="M-240,-30 H-30 M50,-30 H150 M-216,20 H-20 M44,20 H130" stroke="#4a3222" stroke-width="5"/></g>`;
  const smoker = (x, h) => `<path d="M${x - 40},60 L${x - 20},${-h} H${x + 20} L${x + 44},60Z" fill="#4a3c50" ${ocO(5)}/>${bits(4, i => `<ellipse class="ocsmoke" style="animation-delay:${i * -1.2}s" cx="${x}" cy="${-h - 10}" rx="${22 + i * 4}" ry="${18 + i * 3}" fill="#565070" opacity=".8"/>`)}<ellipse cx="${x}" cy="${-h}" rx="20" ry="7" fill="#ff8a3c"/>`;
  const floor = `<path d="M${L},10290 Q${L + 400},10180 0,10250 Q300,10190 560,10236 T1000,10230 T1500,10240 Q1900,10170 ${R},10280 V${OCEAN_H + 60} H${L}Z" fill="#4a4668" ${ocO(6, "#0a1030")}/>`;
  const scenery = `${wallArt(-1)}${wallArt(1)}${reef(180, 1640, 240, 6)}${reef(1330, 1680, 230, 5)}${reef(640, 1830, 190, 5)}${shoal(720, 1080, "#ffd84a", 12, 1)}${shoal(1000, 1560, "#ff8ab0", 10, -1)}${shoal(840, 2380, "#c8e4ff", 14, 1)}${shoal(1150, 3300, "#a8c8e8", 12, -1)}
    ${ledge(1190, 4250, 300, "#2c4470")}${tap("wreck", 1160, 4170, wreck)}${ledge(330, 4400, 170, "#2c4470")}${tap("chest", 330, 4376, `<g transform="scale(2)">${BT_DECK.chest[1]()}</g>`)}
    ${tap("bottle", 1000, 772, `<g transform="rotate(-24)"><path d="M-14,10 V-34 L-7,-46 V-60 H7 V-46 L14,-34 V10 Q0,18 -14,10Z" fill="#8ae0a8" opacity=".9" ${ocO()}/><rect x="-7" y="-28" width="14" height="30" fill="#fff4d0" ${ocO(2)}/><rect x="-6" y="-68" width="12" height="10" fill="#c98a4c" ${ocO(3)}/></g>`)}
    ${ledge(1080, 7250, 230, "#1e2a52")}${ledge(320, 7490, 260, "#1e2a52")}${ledge(780, 7630, 170, "#1e2a52")}${ledge(1190, 7980, 260, "#1e2a52")}${ledge(440, 8070, 370, "#1e2a52")}${tap("vents", 620, 8010, smoker(-60, 120) + smoker(40, 170) + `<rect x="-120" y="-240" width="230" height="300" fill="transparent"/>`)}
    ${ledge(1330, 9070, 170, "#1a2246")}${ledge(560, 9240, 250, "#1a2246")}${tap("bones", 590, 9216, `<path d="M-150,0 Q-60,-20 60,-10" fill="none" stroke="#e4dcc8" stroke-width="16" stroke-linecap="round"/>${bits(7, i => `<path d="M${-130 + i * 26},-4 q-22,-60 6,-92" fill="none" ${ocO(13, "#1a2050")}/><path d="M${-130 + i * 26},-4 q-22,-60 6,-92" fill="none" stroke="#e4dcc8" stroke-width="7" stroke-linecap="round"/>`)}<path d="M60,-30 Q130,-60 190,-10 L70,14Z" fill="#e4dcc8" ${ocO()}/><circle cx="92" cy="-14" r="8" fill="#1a2050"/>`)}
    ${ledge(1110, 9956, 260, "#1a2246")}${ledge(420, 9668, 290, "#1a2246")}
    ${tap("sub", 1150, 6690, `<path d="M-90,0 Q-90,-54 -10,-56 Q80,-54 88,0 Q80,48 -10,50 Q-90,48 -90,0Z" fill="#ffcf3a" ${ocO(5)}/><circle cx="34" cy="-4" r="30" fill="#bfeaff" ${ocO(5)}/><path d="M-30,-54 V-84 H10 V-54Z" fill="#ff9a3c" ${ocO()}/><path d="M-88,-10 L-122,-34 V34 L-88,12Z" fill="#ff9a3c" ${ocO()}/><rect x="-66" y="-16" width="56" height="28" rx="4" fill="#fff" ${ocO(3)}/><text x="-38" y="4" text-anchor="middle" font-size="14" font-weight="900" fill="#1a2050">LUNCH</text><path d="M88,0 l250,-70 v170Z" fill="url(#ocbeam)"/>`)}${floor}`;
  // The depths, written on the left rock.
  const marks = [[0, OC_TOP + 70], [50], [100], [200], [500], [1000], [2000], [3000], [4000], [5000], [6000], [8000], [10000], [11000]].map(([m, y0]) => { let y = y0 || 0; if (!y) for (y = OC_TOP; y < OCEAN_H && ocDepth(y) < m; y += 10); return `<g transform="translate(26 ${Math.min(y, OCEAN_H - 190)})" opacity=".9"><path d="M0,0 H44" stroke="#fff" stroke-width="5" stroke-linecap="round"/><text x="54" y="9" font-size="26" font-weight="800" fill="#fff" stroke="#0a1a4a" stroke-width="5" paint-order="stroke">${m.toLocaleString("en-GB")} m</text></g>`; }).join("");
  return OC_STILL = { defs, sky, sea: sea + snow + sparks, scenery, marks };
}
const ocCreature = k => { const [, , x, y, s, move, art] = OL_LIFE[k], z = Math.abs(s); return `<g transform="translate(${x} ${y})"><g class="ocm-${move}" style="animation-delay:${(-(x * 7 + y) % 60 / 10).toFixed(1)}s"><g class="sdecor" data-sp="ol-${k}"><g transform="scale(${z})">${art()}</g></g></g></g>`; };
function oceanArt() {
  const { defs, sky, sea, scenery, marks } = oceanScene(), [sx, sy] = MAP_SIGNS.ocean.at, h = OCEAN_BUILDINGS[0];
  const label = `<g transform="translate(${h.x} ${h.y + h.ly})" pointer-events="none" class="maplab"><rect x="-96" y="-24" width="192" height="44" rx="22" fill="#1b1848" opacity=".92"/><text x="0" y="7" text-anchor="middle" font-size="24" font-weight="800" fill="#fff">${h.icon} ${h.name}</text></g>`;
  const names = OC_ZONES.slice(1).map(z => `<g pointer-events="none" transform="translate(750 ${z.y})"><path d="M-550,0 H-300 M300,0 H620" stroke="#fff" stroke-width="4" stroke-dasharray="4 18" stroke-linecap="round" opacity=".5"/><text y="12" text-anchor="middle" font-size="42" font-weight="800" fill="#fff" opacity=".92" stroke="#0a1a4a" stroke-width="7" paint-order="stroke">${z.name}</text></g>`).join("");
  return `<div id="ocwrap"><div id="ocgauge"><button data-ocbook data-key="${padName("y")}"></button><span></span><button data-ocup>⬆ Up to the boat</button></div><svg id="worldart" viewBox="0 0 ${OCEAN_W} ${OCEAN_H}" width="${OCEAN_W}" height="${OCEAN_H}" style="display:block;overflow:visible">${defs}${sky}
    <g transform="translate(${h.x} ${h.y})"><g class="bld" data-b="oceanhome"><g class="btbob"><g transform="scale(1.15)">${boatArt(save.boat)}</g></g><rect x="-300" y="-330" width="600" height="400" fill="transparent"/></g></g>
    ${sea}${scenery}${names}${marks}<g transform="translate(${sx} ${sy})"><path d="M-120,14 Q0,-6 120,14 L104,52 H-104Z" fill="#e0444a" ${ocO(5)}/><path d="M-112,30 H112" stroke="#fff" stroke-width="10"/></g>${mapSign("ocean")[1]}${Object.keys(OL_LIFE).map(ocCreature).join("")}${label}</svg></div>`;
}
// Like drawTown, for the Ocean. Its message never names what's there.
function drawOcean(keep) {
  const el = $("townmap"), z = +document.documentElement.style.zoom || 1, st = el.scrollTop, sl = el.scrollLeft;
  el.style.height = Math.max(300, innerHeight / z - document.querySelector("header").offsetHeight) + "px"; townEdit = false; el.innerHTML = oceanArt();
  $("town").classList.add("inspace", "inocean"); $("town").classList.remove("inmonster", "inpole", "editing", "popopen", "xmas"); $("mwweather").className = ""; $("townpanel").innerHTML = "";
  document.querySelector(".townhint").textContent = "Scroll down to dive! Tap anything that looks interesting, or your boat to sail home.";
  el.scrollLeft = keep ? sl : (OCEAN_W - el.clientWidth) / 2; el.scrollTop = keep ? st : Math.max(0, 770 - el.clientHeight * .62); ocGauge();
}
function ocGauge() {
  document.querySelector(".townhint")?.classList.toggle("ocgone", $("townmap").scrollTop > 700);   // out of the way once you're diving
  const g = $("ocgauge"); if (!g) return; const el = $("townmap"), y = el.scrollTop + el.clientHeight * .5, m = ocDepth(y), z = ocZone(y), n = ocSeen().length, all = Object.keys(OL_LIFE).length;
  g.lastElementChild.hidden = m < 60; g.querySelector("span").innerHTML = m ? `🤿 <b>${m.toLocaleString("en-GB")} m</b> down <i>${z.icon} ${z.name}</i>` : `🌊 <b>The surface</b>`; g.firstElementChild.textContent = `📖 Spotter's book ${n}/${all}`;
}
$("townmap").addEventListener("scroll", () => { if (world === "ocean") ocGauge(); });
$("townmap").addEventListener("click", e => { if (world !== "ocean") return; if (e.target.closest("[data-ocbook]")) ocBook(); if (e.target.closest("[data-ocup]")) ocLevel(-9); });
// Swim to the next layer up (-1) or down (1): LB and RB on a controller. -9 is all the way up to the boat.
function ocLevel(step) {
  const el = $("townmap"), mid = el.scrollTop + el.clientHeight * .5, Y = [770 - el.clientHeight * .12, ...OC_ZONES.slice(1).map(z => z.y + el.clientHeight * .3), OCEAN_H - el.clientHeight * .5];
  const y = step < -1 ? Y[0] : step < 0 ? Y.findLast(v => v < mid - 60) ?? Y[0] : Y.find(v => v > mid + 60) ?? Y.at(-1); el.scrollTo({ top: y - el.clientHeight * .5, behavior: recSilent ? "auto" : "smooth" });
}
function oceanTap(id) {
  const el = $("townmap").querySelector(`[data-sp="${id}"]`); foAgain(el, "boing");
  if (!id.startsWith("ol-")) { remark(OC_SAYS[id] || "🫧 Blub.", 3200); return tune([[392, .6], [523, 1]], .1, "sine", .06); }
  const k = id.slice(3), [name, icon, , , , , , say] = OL_LIFE[k], isNew = !save.ocean.seen.includes(k), all = Object.keys(OL_LIFE).length;
  if (isNew) { save.ocean.seen.push(k); store(); } remark(`${icon} ${name}! ${say}${isNew ? " 📖 It's in your book." : ""}`, 4600); tune(isNew ? [[523, .7], [659, .7], [784, 1.4]] : [[523, .7], [659, 1]], .1, "sine", .07);
  if (isNew && ocSeen().length === all) { toast("🏆 You've spotted everything in the whole ocean! You're a Captain of the Deep!", 5000); tune([[523, 1], [659, 1], [784, 1], [1047, 1], [784, 1], [1047, 3]], .13, "triangle", .08); }
  ocGauge();
}
// The spotter's book: what you've found, and shadows of what you haven't.
function ocBook() {
  let d = $("ocbook"); if (!d) { d = document.createElement("dialog"); d.id = "ocbook"; document.body.append(d); d.addEventListener("click", e => { if (e.target === d || e.target.closest("[data-padclose]")) d.close(); }); }
  const S = new Set(ocSeen()), all = Object.keys(OL_LIFE), card = k => { const [name, , , y, , , art, say] = OL_LIFE[k], got = S.has(k); return `<button class="ocard${got ? "" : " hid"}"><svg viewBox="-200 -145 400 270">${art()}</svg><b>${got ? name : "???"}</b><span>${got ? say : `Somewhere in ${ocZone(y).name.replace("The", "the")}`}</span></button>`; };
  d.innerHTML = `<div class="mbtop"><h2>📖 My spotter's book</h2><span>${S.size === all.length ? "🏆 Captain of the Deep: you've found them all!" : `${S.size} of ${all.length} spotted. Tap them in the sea to add them.`}</span><button class="big" data-padclose>✕ Close</button></div><div class="ocards">${[...OC_ZONES.map(z => [z.icon + " " + z.name, all.filter(k => !OL_ODD.includes(k) && ocZone(OL_LIFE[k][3]) === z)]), ["❓ Things nobody can explain", OL_ODD]].map(([t, K]) => `<h3>${t}</h3><div class="ocrow">${K.map(card).join("")}</div>`).join("")}</div>`;
  if (!d.open) d.showModal();
}
// --- There and back: a wave rolls up the screen -----------------------------------------------------------------------------------------------
let ocTimer = 0;
function oceanTrip(word, then) {
  if (recSilent) return then(); if ($("octrip")) return; const d = document.createElement("div"); d.id = "octrip";
  d.innerHTML = `<svg viewBox="0 0 1200 60" preserveAspectRatio="none"><path d="M0,60 V30 ${bits(6, () => "q50,-44 100,0 t100,0")} V60Z" fill="#2a9ad8"/></svg><div>${bits(26, i => `<i style="left:${(srnd(i + 500) * 100).toFixed(1)}%;top:${(srnd(i + 540) * 100).toFixed(1)}%;width:${(14 + srnd(i + 580) * 40).toFixed(0)}px"></i>`)}<u>${word}</u></div>`;
  document.body.append(d); tune([[196, 1], [262, 1], [330, 1], [392, 1], [523, 2]], .16, "sine", .07); clearTimeout(ocTimer); ocTimer = setTimeout(then, 900); setTimeout(() => d.remove(), 2100);
}
function oceanGo() { BT_HORN[save.boat.horn][1](); oceanTrip("Anchors aweigh!", () => { world = "ocean"; area = "Town"; tab = ""; render(); scrollTo(0, 0); }); }
function oceanHome() { oceanTrip("Home again!", () => { world = "town"; lastBuilding = "boat"; area = "Boat"; tab = ""; render(); scrollTo(0, 0); }); }
