// The Obsidian Throne, a building in the Monster Dimension (monsterworld.js): here sits the King of the Monsters, giant and
// cloaked in shadow. This file is what he looks like, his powers, his name and title; the battle with him is kingfight.js.
// save.king is the one being made (KG_START, with `kname` his name until he's saved), save.kings the saved ones,
// save.editingKing as usual (game.js's kind()). Eldritch but not too scary, and always a bit funny.
// Seen from the front on the wide stage (860 × 480). His middle is x = 430; his head is about (430, 140), drawn 0,0 there.
// On the stage he's drawn at .84, so that his crown fits (drawThrone).
// The names here start with kg or KG.
const KG_START = { form: "hood", col: "void", cloak: "tatters", arms: "claws", eyes: "three", eye: "glow", glow: "purple", mouth: "beard", crown: "spikes", chest: "eye", around: "rocks", throne: "shards", hall: "cavern",
  pow: "tentacle,stare,dark", voice: "grand", rank: "King", of: "the Monsters", kname: "" };
const kgG = (x, y, s, art) => `<g transform="translate(${x} ${y})${s === 1 ? "" : ` scale(${Array.isArray(s) ? s.join(" ") : s})`}">${art}</g>`;

// --- What he looks like ----------------------------------------------------------------------------------------------
const KG_COL = { void: ["#33265a", "The void"], midnight: ["#23407e", "Midnight"], deep: ["#17585a", "The deep"], blood: ["#6e1f38", "Dark red"], poison: ["#4d7524", "Poison"], ash: ["#5b5f72", "Ash"], bone: ["#b9ab86", "Old bone"], rose: ["#8a3a78", "Dead roses"] };
// The head: how high its top is, and its drawing in colour c (d darker, l lighter).
const KG_FORM = {
  hood: ["Hooded shadow", -120, (c, d, l) => `<path d="M0,-122 Q-112,-104 -124,20 Q-128,92 -66,116 H66 Q128,92 124,20 Q112,-104 0,-122Z" fill="${c}" ${foo(6)}/><path d="M0,-92 Q-80,-78 -92,18 Q-92,82 -48,98 H48 Q92,82 92,18 Q80,-78 0,-92Z" fill="#07040e" ${foo(4)}/><path d="M-106,-4 Q-92,-84 -24,-108" stroke="${l}" stroke-width="7" fill="none" stroke-linecap="round" opacity=".6"/>`],
  squid: ["Thing from the deep", -134, (c, d, l) => `<path d="M0,-136 Q-128,-130 -122,4 Q-120,58 -84,92 H84 Q120,58 122,4 Q128,-130 0,-136Z" fill="${c}" ${foo(6)}/>${[[-62, -92, 15], [-24, -112, 9], [58, -86, 18], [22, -104, 8], [92, -48, 10], [-94, -44, 9]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${l}" opacity=".5"/>`).join("")}<path d="M-120,-10 Q-168,-22 -176,28 Q-142,34 -116,40Z M120,-10 Q168,-22 176,28 Q142,34 116,40Z" fill="${d}" ${foo(5)}/>`],
  skull: ["Giant skull", -122, (c, d, l) => `<path d="M0,-124 Q-124,-120 -118,6 Q-114,46 -78,58 L-66,112 H66 L78,58 Q114,46 118,6 Q124,-120 0,-124Z" fill="${shade(c, 1.35)}" ${foo(6)}/><path d="M-96,-4 Q-92,-44 -46,-40 Q-6,-34 -14,12 Q-24,40 -58,36 Q-94,30 -96,-4Z M96,-4 Q92,-44 46,-40 Q6,-34 14,12 Q24,40 58,36 Q94,30 96,-4Z" fill="#07040e"/><path d="M0,28 L-14,56 H14Z" fill="#07040e"/><path d="M30,-118 L18,-90 L36,-74 L26,-54" ${foo(4)} fill="none"/>`],
  goat: ["Horned beast", -96, (c, d, l) => { const h = `<path d="M-52,-70 Q-104,-150 -168,-104 Q-214,-60 -178,-10 Q-150,20 -122,-6 Q-156,-6 -160,-42 Q-154,-88 -112,-72 Q-84,-60 -70,-30Z" fill="#d8caa0" ${foo(5)}/><path d="M-88,-104 l-10,32 M-126,-112 l0,34 M-164,-92 l18,26 M-184,-52 l26,8" ${foo(4)}/>`; return `${h}<g transform="scale(-1 1)">${h}</g><path d="M-74,-90 H74 Q104,-30 80,30 L48,116 Q0,132 -48,116 L-80,30 Q-104,-30 -74,-90Z" fill="${c}" ${foo(6)}/><path d="M-82,-34 L-134,-14 L-88,12Z M82,-34 L134,-14 L88,12Z" fill="${d}" ${foo(5)}/><path d="M-24,-88 q8,34 -4,52 M0,-90 V-46 M24,-88 q-8,34 4,52" stroke="${l}" stroke-width="7" stroke-linecap="round" fill="none"/>`; }],
  moth: ["Moon moth", -104, (c, d, l) => { const a = `<path d="M-34,-84 Q-58,-150 -124,-150" ${foo(9)} fill="none"/>${bits(6, i => `<path d="M${-48 - i * 13},${-112 - i * 6} l-14,-18 M${-48 - i * 13},${-112 - i * 6} l-22,8" ${foo(8)}/><path d="M${-48 - i * 13},${-112 - i * 6} l-14,-18 M${-48 - i * 13},${-112 - i * 6} l-22,8" stroke="${l}" stroke-width="4" stroke-linecap="round"/>`)}`; return `${a}<g transform="scale(-1 1)">${a}</g><path d="${bits(26, i => { const g = i / 26 * 6.283, r = i % 2 ? 128 : 108; return `${i ? "L" : "M"}${(Math.sin(g) * r).toFixed(0)},${(8 - Math.cos(g) * r * .94).toFixed(0)}`; })}Z" fill="${c}" ${foo(6)}/><ellipse cy="16" rx="82" ry="76" fill="${d}"/>`; }],
  hole: ["Hole in the sky", -118, (c, d, l) => `<g class="kgturn">${bits(9, i => `<path transform="rotate(${i * 40})" d="M0,-70 Q48,-134 118,-92 Q76,-86 66,-26Z" fill="${i % 2 ? c : l}" ${foo(4)}/>`)}</g><circle r="96" fill="#05030b" ${foo(6)}/><circle r="84" fill="none" stroke="${l}" stroke-width="5" stroke-dasharray="60 26 12 26" opacity=".7"/>`],
  mask: ["Obsidian mask", -122, (c, d, l) => `<path d="M0,-126 L-86,-92 L-116,-6 L-84,78 L0,126 L84,78 L116,-6 L86,-92Z" fill="${c}" ${foo(6)}/><path d="M0,-126 L-86,-92 L-40,-34Z M0,126 L-84,78 L-30,46Z" fill="${l}" opacity=".5"/><path d="M0,-126 L86,-92 L40,-34Z M116,-6 L84,78 L44,20Z" fill="${d}"/><path d="M-116,-6 L-40,-34 L0,-126 L40,-34 L116,-6 M-30,46 L0,126 L30,46" ${foo(3)} fill="none"/>`],
};
// What he wears: drawn over the body, in his colour. The body itself is kgBody.
const kgBody = "M20,500 Q50,330 214,270 Q320,238 352,186 H508 Q540,238 646,270 Q810,330 840,500Z";
const KG_CLOAK = {
  tatters: ["Shadows", (c, d, l) => bits(11, i => `<path d="M${90 + i * 66},500 q${i % 2 ? 26 : -22},-70 ${i % 2 ? -10 : 14},-${120 + i * 53 % 70} q${i % 2 ? 30 : 8},70 26,190Z" fill="${i % 2 ? d : l}" opacity=".5"/>`)],
  stars: ["Night sky", (c, d, l) => `<ellipse cx="250" cy="410" rx="170" ry="70" fill="#5a3ab0" opacity=".5"/><ellipse cx="620" cy="390" rx="150" ry="80" fill="#2a6ac0" opacity=".45"/>${bits(70, i => `<circle cx="${(40 + srnd(i + 2) * 780).toFixed(0)}" cy="${(270 + srnd(i + 90) * 220).toFixed(0)}" r="${(1 + srnd(i + 40) * 3).toFixed(1)}" fill="#fff" opacity="${(.5 + srnd(i) * .5).toFixed(2)}"/>`)}${[[180, 340], [650, 330], [560, 440], [300, 440]].map(([x, y]) => `<path transform="translate(${x} ${y})" d="M0,-13 L3,-3 L13,0 L3,3 L0,13 L-3,3 L-13,0 L-3,-3Z" fill="#fff"/>`).join("")}`],
  scales: ["Dragon scales", (c, d, l) => bits(6, r => bits(18, i => `<path d="M${i * 52 - 26 + r % 2 * 26},${276 + r * 38} q0,34 26,34 q26,0 26,-34" fill="${(i + r) % 3 ? c : l}" ${foo(4)}/>`))],
  feathers: ["Raven feathers", (c, d, l) => bits(5, r => bits(15, i => `<path d="M${i * 62 - 20 + r % 2 * 31},${268 + r * 42} q-22,40 8,74 q30,-34 8,-74Z" fill="${r % 2 ? d : shade(c, .85)}" ${foo(4)}/><path d="M${i * 62 - 12 + r % 2 * 31},${276 + r * 42} v52" stroke="${l}" stroke-width="3" opacity=".6"/>`))],
  eyes: ["Hundreds of eyes", (c, d, l, g) => bits(26, i => { const x = 60 + srnd(i + 5) * 740, y = 300 + srnd(i + 33) * 170, r = 8 + srnd(i + 71) * 12; return Math.abs(x - 430) < 76 && y < 420 ? "" : `<path d="M${(x - r * 1.7).toFixed(0)},${y.toFixed(0)} q${(r * 1.7).toFixed(0)},${(-r * 1.8).toFixed(0)} ${(r * 3.4).toFixed(0)},0 q${(-r * 1.7).toFixed(0)},${(r * 1.8).toFixed(0)} ${(-r * 3.4).toFixed(0)},0Z" fill="${g}" ${foo(3)}/><circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(r * .5).toFixed(1)}" fill="#07040e"/>`; })],
  armour: ["Obsidian armour", (c, d, l) => `<path d="M214,270 L330,250 L430,300 L530,250 L646,270 L600,500 H260Z" fill="#2a2440" ${foo(6)}/><path d="M330,250 L430,300 L372,500 H260Z" fill="#4a4270" opacity=".8"/><path d="M430,300 L530,250 L600,500 H488Z" fill="#151024"/>${[1, -1].map(s => `<g transform="translate(430 0) scale(${s} 1)"><path d="M190,262 L300,214 L392,330 L330,420 L230,380Z" fill="#372f56" ${foo(6)}/><path d="M190,262 L300,214 L270,316Z" fill="#6a60a0" opacity=".7"/><path d="M286,222 L330,120 L340,250Z M340,262 L418,190 L386,322Z" fill="#241d3a" ${foo(5)}/></g>`).join("")}`],
  slime: ["Slime", (c, d, l) => `<path d="M130,300 Q300,240 430,262 Q560,240 730,300 ${bits(11, i => { const x = 730 - i * 55, h = 40 + i * 47 % 110; return `Q${x},${330 + h} ${x - 16},${332 + h} Q${x - 30},${330 + h} ${x - 32},350 Q${x - 44},326 ${x - 55},342 `; })}Z" fill="#8ad83a" opacity=".85" ${foo(5)}/>${bits(12, i => `<circle cx="${170 + i * 46}" cy="${300 + i % 3 * 12}" r="${5 + i % 3 * 2}" fill="#d8ff9a"/>`)}`],
};
// The arms, lying along the arms of the throne: one side, drawn at the left (the other is the same turned round).
const kgLimb = (d, w, c) => `<path d="${d}" ${foo(w + 11)} fill="none"/><path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const kgHand = (c, nail, w = 22) => `${[[-50, 34], [-24, 48], [6, 50], [34, 40]].map(([x, y]) => kgLimb(`M${x * .5},4 L${x},${y}`, w, c) + `<path d="M${x - w * .4},${y + 4} L${x * 1.16},${y + 34} L${x + w * .4},${y + 4}Z" fill="${nail}" ${foo(3)}/>`).join("")}<ellipse rx="42" ry="28" fill="${c}" ${foo(5)}/>${kgLimb("M34,-8 L62,10", w * .9, c)}`;
const KG_ARMS = {
  claws: ["Great claws", (c, d, l) => kgLimb("M232,300 Q110,300 128,388", 54, c) + kgG(128, 396, 1, kgHand(c, "#e8dcc0"))],
  tentacle: ["Tentacles", (c, d, l) => [["M250,300 Q90,250 70,360 Q60,440 130,430 Q170,420 150,386", 42], ["M280,330 Q160,340 176,430 Q196,480 250,452", 34]].map(([p, w]) => `${kgLimb(p, w, c)}<path d="${p}" stroke="${l}" stroke-width="${w * .3}" stroke-dasharray="1 ${w * .62}" stroke-linecap="round" fill="none"/>`).join("")],
  bones: ["Bony hands", () => kgLimb("M232,300 L120,330", 20, "#d8ccae") + kgLimb("M120,330 L130,392", 18, "#d8ccae") + `<circle cx="120" cy="330" r="17" fill="#d8ccae" ${foo(5)}/>` + kgG(130, 402, .95, kgHand("#d8ccae", "#8a7a5a", 12))],
  many: ["Far too many hands", (c, d, l) => [["M240,290 Q90,220 60,262", 60, 268, .62], ["M240,310 Q110,300 96,360", 96, 366, .7], ["M270,340 Q200,380 216,424", 216, 428, .74]].map(([p, x, y, s]) => kgLimb(p, 30, c) + kgG(x, y, s, kgHand(c, "#e8dcc0"))).join("")],
  wings: ["Folded wings", (c, d, l) => `<path d="M250,290 Q120,150 14,66 Q30,190 -10,300 Q40,290 60,360 Q100,340 128,420 Q170,380 230,470Z" fill="${d}" ${foo(6)}/><path d="M250,290 Q110,180 14,66 M242,310 Q110,250 -10,300 M238,330 Q130,310 60,360 M236,360 Q170,360 128,420" stroke="${l}" stroke-width="7" fill="none" stroke-linecap="round"/>`],
  sleeves: ["Hidden in his sleeves", (c, d, l) => `<path d="M250,290 Q80,290 60,440 Q130,480 220,440 Q230,360 280,330Z" fill="${c}" ${foo(6)}/><ellipse cx="140" cy="446" rx="78" ry="22" fill="#05030b" ${foo(5)}/><circle cx="118" cy="446" r="6" fill="#ffe08a" class="foglow"/><circle cx="142" cy="446" r="6" fill="#ffe08a" class="foglow"/>`],
};
const KG_EYES = { none: ["Hidden", []], one: ["One", [[0, -6, 42]]], two: ["Two", [[-46, -4, 26], [46, -4, 26]]], three: ["Three", [[-48, 6, 23], [48, 6, 23], [0, -46, 20]]], six: ["Six", [[-30, 6, 18], [30, 6, 18], [-66, -14, 14], [66, -14, 14], [-34, -44, 12], [34, -44, 12]]],
  lots: ["Too many to count", [[-30, 10, 20], [34, 4, 17], [2, -34, 16], [-64, -20, 13], [66, -30, 14], [-34, -62, 11], [36, -66, 10], [-72, 28, 9], [70, 22, 11], [2, -78, 8], [4, 34, 9]]] };
// One eye, size r, glowing in g.
const KG_EYE = {
  glow: ["Glowing", (r, g) => `<ellipse rx="${r * 1.5}" ry="${r * 1.2}" fill="${g}" opacity=".22"/><path d="M${-r * 1.2},${-r * .35} Q0,${-r * .9} ${r * 1.2},${-r * .35} Q${r * .7},${r * .85} 0,${r * .8} Q${-r * .7},${r * .85} ${-r * 1.2},${-r * .35}Z" fill="${g}" ${foo(4)}/><g class="kgpup"><circle r="${r * .32}" fill="#fff"/></g>`],
  slit: ["Like a cat", (r, g) => `<ellipse rx="${r * 1.15}" ry="${r}" fill="${g}" ${foo(4)}/><g class="kgpup"><ellipse rx="${r * .2}" ry="${r * .8}" fill="#07040e"/></g><circle cx="${-r * .45}" cy="${-r * .4}" r="${r * .16}" fill="#fff"/>`],
  swirl: ["Hypnotic", (r, g) => `<circle r="${r}" fill="#0c0818" ${foo(4)}/><g class="kgturn"><path d="M0,0 ${bits(44, i => { const a = i * .4, q = i / 44 * r * .88; return `L${(Math.cos(a) * q).toFixed(1)},${(Math.sin(a) * q).toFixed(1)} `; })}" stroke="${g}" stroke-width="${(r * .17).toFixed(1)}" fill="none" stroke-linecap="round"/></g>`],
  star: ["Dying stars", (r, g) => `<circle r="${r * 1.2}" fill="${g}" opacity=".25" class="foglow"/><path d="M0,${-r * 1.3} L${r * .3},${-r * .3} L${r * 1.3},0 L${r * .3},${r * .3} L0,${r * 1.3} L${-r * .3},${r * .3} L${-r * 1.3},0 L${-r * .3},${-r * .3}Z" fill="${g}" ${foo(4)}/><circle r="${r * .26}" fill="#fff"/>`],
  goat: ["Goaty", (r, g) => `<ellipse rx="${r * 1.2}" ry="${r * .95}" fill="${g}" ${foo(4)}/><g class="kgpup"><rect x="${-r * .7}" y="${-r * .22}" width="${r * 1.4}" height="${r * .44}" rx="${r * .16}" fill="#07040e"/></g>`],
  sleepy: ["Very bored", (r, g) => `<circle r="${r}" fill="${g}" ${foo(4)}/><g class="kgpup"><circle cy="${r * .3}" r="${r * .36}" fill="#07040e"/></g><path d="M${-r * 1.05},${r * .06} Q${-r},${-r * 1.1} 0,${-r * 1.08} Q${r},${-r * 1.1} ${r * 1.05},${r * .06}Z" fill="#1c1430" ${foo(4)}/>`],
};
// The mouth, its middle at (0, 0), which is (430, 206) on the stage.
const kgFang = (n, x0, x1, y, h) => bits(n, i => { const w = (x1 - x0) / n, x = x0 + i * w; return `<path d="M${x.toFixed(1)},${y} L${(x + w / 2).toFixed(1)},${y + h} L${(x + w).toFixed(1)},${y}Z" fill="#f2e8d0" ${foo(2.5)}/>`; });
const KG_MOUTH = {
  none: ["None", () => ""], beard: ["Tentacles", (c, d, l) => [[-58, -92, 74, 21], [58, 92, 74, 21], [-34, -52, 106, 24], [34, 52, 106, 24], [0, 8, 122, 27]].map(([x, tx, h, w]) => { const p = `M${x},-10 q${(tx - x) * .2},${h * .5} ${(tx - x) * .6},${h * .7} t${(tx - x) * .7 + (x < 0 ? -10 : 10)},${h * .1}`; return `<g class="kgsway" style="animation-delay:-${Math.abs(x + tx) % 7 * .4}s">${kgLimb(p, w, c)}<path d="${p}" stroke="${l}" stroke-width="6" stroke-dasharray="1 13" stroke-linecap="round" fill="none"/></g>`; }).join("")],
  fangs: ["Fangs", () => `<path d="M-56,-14 Q0,6 56,-14 Q48,34 0,36 Q-48,34 -56,-14Z" fill="#3a0a1c" ${foo(5)}/>${kgFang(7, -48, 48, -8, 20)}${kgFang(5, -32, 32, 31, -14)}`], grin: ["Enormous grin", (c, d, l, g) => `<path d="M-86,-34 Q0,26 86,-34 Q66,40 0,42 Q-66,40 -86,-34Z" fill="${g}" ${foo(5)}/><path d="M-76,-10 Q0,34 76,-10 M-56,-16 L-46,26 M-28,-4 L-24,38 M0,-1 V41 M28,-4 L24,38 M56,-16 L46,26" ${foo(4)} fill="none"/>`],
  zip: ["Zipped shut", () => `<path d="M-60,2 H60" ${foo(17)}/><path d="M-58,2 H58" stroke="#c8ccd8" stroke-width="9" stroke-dasharray="6 5"/><path d="M56,2 l14,20" ${foo(12)}/><path d="M56,2 l14,20" stroke="#ffc93a" stroke-width="6" stroke-linecap="round"/>`],
  tache: ["Splendid moustache", () => `<path d="M0,-6 Q-30,-28 -58,-4 Q-78,14 -98,-10 Q-92,34 -52,28 Q-18,24 0,6 Q18,24 52,28 Q92,34 98,-10 Q78,14 58,-4 Q30,-28 0,-6Z" fill="#e8e4f0" ${foo(5)}/>`],
  tongue: ["Long tongue", () => `<path d="M-50,-12 Q0,0 50,-12 Q44,22 0,24 Q-44,22 -50,-12Z" fill="#3a0a1c" ${foo(5)}/>${kgFang(6, -42, 42, -8, 13)}<g class="kgsway">${kgLimb("M0,12 Q-14,60 14,84 Q46,104 60,74", 22, "#c83a7a")}</g>`],
};
// On his head: its bottom middle at (0, 0).
const KG_CROWN = {
  none: ["Nothing", () => ""], spikes: ["Obsidian crown", (g) => `<path d="M-78,16 L-104,-50 L-62,-24 L-50,-88 L-22,-34 L0,-112 L22,-34 L50,-88 L62,-24 L104,-50 L78,16 Q0,34 -78,16Z" fill="#241b3c" ${foo(6)}/><path d="M-50,-88 L-22,-34 L-40,14 M0,-112 L-22,-34 M0,-112 L4,20" stroke="#6a5aa8" stroke-width="5" fill="none" opacity=".8"/>${[[-46, -4], [0, 0], [46, -4]].map(([x, y]) => `<path d="M${x},${y - 14} l9,14 l-9,14 l-9,-14Z" fill="${g}" ${foo(3)} class="foglow"/>`).join("")}`],
  antlers: ["Antlers", () => [1, -1].map(s => `<g transform="scale(${s} 1)">${kgLimb("M34,10 Q50,-40 110,-60 Q150,-74 156,-116 M84,-50 Q92,-90 72,-112 M124,-66 Q160,-60 184,-76", 13, "#a8875a")}</g>`).join("")],
  halo: ["Broken halo", (g) => `<g class="kgturn" style="transform-origin:0 -34px"><circle cy="-34" r="66" fill="none" ${foo(17)} stroke-dasharray="92 30"/><circle cy="-34" r="66" fill="none" stroke="${g}" stroke-width="8" stroke-dasharray="86 36"/></g>`],
  gold: ["Golden crown", (g) => `<path d="M-74,16 L-84,-56 L-42,-18 L0,-78 L42,-18 L84,-56 L74,16 Q0,34 -74,16Z" fill="#ffc93a" ${foo(6)}/>${[[-84, -58], [0, -82], [84, -58]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10" fill="#e0384a" ${foo(4)}/>`).join("")}<path d="M-72,2 Q0,20 72,2" stroke="#c88a1a" stroke-width="6" fill="none"/>`],
  candles: ["Burning candles", () => [[-64, 26], [-34, 40], [0, 52], [34, 40], [64, 26]].map(([x, h], i) => `<path d="M${x - 10},${12 - Math.abs(x) * .06} V${-h} H${x + 10} V${12 - Math.abs(x) * .06}Z" fill="#efe6cc" ${foo(4)}/><path d="M${x},${-h - 4} q-10,-12 0,-28 q10,16 0,28Z" fill="#ffb02a" class="foglow" style="animation-delay:-${i * .3}s"/>`).join("") + `<path d="M-84,8 Q0,34 84,8 V22 Q0,48 -84,22Z" fill="#4a3a6a" ${foo(5)}/>`],
  castle: ["A whole castle", () => `<path d="M-86,18 V-34 H-70 V-46 H-58 V-34 H-44 V-46 H-30 V-74 H-18 V-86 H-6 V-74 H6 V-86 H18 V-74 H30 V-46 H44 V-34 H58 V-46 H70 V-34 H86 V18 Q0,36 -86,18Z" fill="#6a6480" ${foo(5)}/><path d="M-10,22 V-6 Q0,-20 10,-6 V22Z" fill="#1a1230"/>${[[-64, -14], [64, -14], [-22, -46], [22, -46]].map(([x, y]) => `<rect x="${x - 5}" y="${y - 8}" width="10" height="15" fill="#ffd95a" class="foglow"/>`).join("")}<path d="M0,-86 V-116 l24,9 l-24,9" fill="#e0384a" ${foo(4)}/>`],
  party: ["A tiny party hat", () => `<path d="M-24,12 L0,-52 L24,12 Q0,22 -24,12Z" fill="#ff5a9a" ${foo(5)}/><path d="M-16,-8 L14,-16 M-20,6 L20,-2" stroke="#ffe04a" stroke-width="7"/><circle cy="-56" r="10" fill="#4ad8ff" ${foo(4)}/>`],
};
// In the middle of his chest, about (430, 334): what you aim at when the shadows fall.
const KG_CHEST = {
  eye: ["One more eye", (g) => `<path d="M-56,0 Q0,-56 56,0 Q0,56 -56,0Z" fill="#f2ecd8" ${foo(6)}/><circle r="24" fill="${g}" ${foo(4)}/><ellipse rx="8" ry="20" fill="#07040e"/>`], heart: ["Burning heart", (g) => `<path d="M0,46 L-42,4 A25,25 0 0 1 0,-26 A25,25 0 0 1 42,4Z" fill="${g}" ${foo(6)} class="kgbeat"/><path d="M0,24 L-20,2 A12,12 0 0 1 0,-10 A12,12 0 0 1 20,2Z" fill="#fff" opacity=".7"/>`],
  hole: ["Black hole", (g) => `<circle r="50" fill="${g}" opacity=".3"/><g class="kgturn"><path d="M0,-44 Q46,-40 42,4 M0,44 Q-46,40 -42,-4" stroke="${g}" stroke-width="9" fill="none" stroke-linecap="round"/></g><circle r="28" fill="#03020a" ${foo(5)}/>`], door: ["A little door", (g) => `<path d="M-30,46 V-16 Q-30,-48 0,-48 Q30,-48 30,-16 V46Z" fill="#7a4a2a" ${foo(6)}/><path d="M-10,-44 V46 M10,-44 V46" ${foo(3)}/><rect x="-14" y="-26" width="28" height="18" rx="3" fill="${g}" ${foo(3)} class="foglow"/><circle cx="19" cy="10" r="5" fill="#ffcf4a" ${foo(2)}/>`],
  clock: ["A stopped clock", (g) => `<circle r="46" fill="#e8dcc0" ${foo(6)}/>${bits(12, i => `<path transform="rotate(${i * 30})" d="M0,-40 V-32" ${foo(4)}/>`)}<path d="M0,0 V-28 M0,0 L18,10" ${foo(6)}/><circle r="5" fill="${g}"/>`], gem: ["Giant gem", (g) => `<path d="M-26,-34 H26 L48,-8 L0,46 L-48,-8Z" fill="${g}" ${foo(6)}/><path d="M-26,-34 L-16,-8 L0,-34 L16,-8 L26,-34 M-48,-8 H48 M-16,-8 L0,46 L16,-8" stroke="#fff" stroke-width="3" fill="none" opacity=".7"/>`],
};
// In the air round him.
const KG_ROUND = {
  none: ["Nothing", () => ""], rocks: ["Floating rocks", (g) => [[176, 96, 1.1], [690, 84, 1.2], [104, 190, .7], [768, 196, .8], [250, 40, .6], [612, 30, .55]].map(([x, y, s], i) => `<g class="kgbob" style="animation-delay:-${i * .7}s">${kgG(x, y, s, `<path d="M-32,-8 L-12,-26 L22,-20 L34,4 L12,24 L-20,20Z" fill="#4a4068" ${foo(5)}/><path d="M-12,-26 L-4,0 L22,-20 M-4,0 L-20,20" ${foo(3)} fill="none"/><path d="M4,4 l10,6" stroke="${g}" stroke-width="5" stroke-linecap="round"/>`)}</g>`).join("")],
  skulls: ["Floating skulls", () => [[180, 100, 1.4], [684, 92, 1.4], [100, 200, 1], [764, 204, 1]].map(([x, y, s], i) => `<g class="kgbob" style="animation-delay:-${i * .8}s">${whSkull(x, y, s)}</g>`).join("")], bats: ["Bats", () => [[170, 90, .8], [694, 70, .9], [100, 170, .6], [770, 180, .65], [262, 36, .5]].map(([x, y, s], i) => `<g class="kgbob" style="animation-delay:-${i * .6}s">${kgG(x, y, s, `<path d="M0,-8 Q-18,-34 -60,-28 Q-48,-16 -48,-4 Q-34,-10 -26,4 Q-14,-4 0,12 Q14,-4 26,4 Q34,-10 48,-4 Q48,-16 60,-28 Q18,-34 0,-8Z" fill="#7a6ab0" ${foo(5)}/><circle cx="-4" cy="-3" r="3" fill="#ff4a4a"/><circle cx="4" cy="-3" r="3" fill="#ff4a4a"/>`)}</g>`).join("")],
  planets: ["Captured planets", () => [[170, 96, "#e0803a", 30, 1], [696, 88, "#4a90d8", 36], [96, 200, "#8ac04a", 18], [772, 196, "#d85a8a", 20, 1]].map(([x, y, c, r, ring], i) => `<g class="kgbob" style="animation-delay:-${i * .9}s"><circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${foo(5)}/><path d="M${x - r * .8},${y - r * .2} q${r * .8},${r * .5} ${r * 1.6},0" stroke="#fff" stroke-width="4" opacity=".4" fill="none"/>${ring ? `<path d="M${x - r * .9},${y - r * .3} Q${x - r * 1.9},${y + r * .5} ${x},${y + r * .35} Q${x + r * 1.9},${y - r * .2} ${x + r * .9},${y - r * .5}" ${foo(5)} fill="none"/>` : ""}</g>`).join("")],
  eyes: ["Watching eyes", (g) => [[176, 90, 1], [690, 84, 1.1], [100, 186, .7], [770, 192, .75], [254, 34, .5], [610, 30, .5]].map(([x, y, s], i) => `<g class="kgbob" style="animation-delay:-${i * .5}s">${kgG(x, y, s, `<circle r="28" fill="#f2ecd8" ${foo(5)}/><circle r="13" fill="${g}" ${foo(3)}/><circle r="6" fill="#07040e"/>`)}</g>`).join("")], bubbles: ["Bath bubbles", () => bits(14, i => `<g class="kgbob" style="animation-delay:-${i * .4}s"><circle cx="${i % 2 ? 60 + i * 17 : 800 - i * 16}" cy="${40 + i * 47 % 190}" r="${10 + i * 7 % 20}" fill="#bfe8ff" opacity=".3" stroke="#eafaff" stroke-width="3"/></g>`)],
};
// The throne behind him, black glass whatever its shape, with its light in g.
const KG_THRONE = {
  shards: ["Shards of glass", (g) => { const S = [[-330, 60, 150], [-262, 60, 70], [-196, 66, 4], [-128, 60, -40]]; return [1, -1].map(s => `<g transform="translate(430 0) scale(${s} 1)">${S.map(([x, w, y]) => `<path d="M${x - w * .6},500 L${x - w * .3},${y + 60} L${x},${y} L${x + w * .5},${y + 80} L${x + w * .8},500Z" fill="#1c1530" ${foo(5)}/><path d="M${x - w * .3},${y + 60} L${x},${y} L${x + 4},500 H${x - w * .5}Z" fill="#3a2f5c"/><path d="M${x},${y + 14} L${x + 4},300" stroke="${g}" stroke-width="3" opacity=".6"/>`).join("")}</g>`).join("") + `<rect x="300" y="-20" width="260" height="520" fill="#1c1530"/>`; }],
  ribs: ["Dragon's ribs", (g) => `<rect x="330" y="-20" width="200" height="520" fill="#1c1530" ${foo(5)}/>${[1, -1].map(s => `<g transform="translate(430 0) scale(${s} 1)">${bits(4, i => kgLimb(`M60,${30 + i * 86} Q${250 + i * 26},${-30 + i * 70} ${270 + i * 36},${130 + i * 84}`, 24 - i * 2, "#4a4070"))}</g>`).join("")}`],
  skulls: ["A thousand skulls", () => `<path d="M170,500 L210,60 Q430,-90 650,60 L690,500Z" fill="#1c1530" ${foo(6)}/>${bits(7, r => bits(9, i => { const x = 206 + i * 56 + r % 2 * 28; return x > 660 ? "" : whSkull(x, 74 + r * 58 - (r ? 0 : Math.abs(x - 430) < 170 ? 30 : 0), 1.25, r % 2 ? "#5a5080" : "#6a5f94"); }))}`],
  clock: ["Endless clock", (g) => `<circle cx="430" cy="190" r="246" fill="#1c1530" ${foo(7)}/><circle cx="430" cy="190" r="218" fill="none" stroke="#4a4070" stroke-width="10"/>${bits(12, i => `<g transform="translate(430 190) rotate(${i * 30})"><path d="M-9,-206 h18 l-5,34 h-8Z" fill="${g}" ${foo(3)} class="foglow" style="animation-delay:-${i * .25}s"/></g>`)}<path d="M200,300 H660 V500 H200Z" fill="#1c1530"/>`],
  roots: ["Twisted roots", (g) => `<path d="M250,500 V40 Q430,-60 610,40 V500Z" fill="#1c1530" ${foo(5)}/>${[1, -1].map(s => `<g transform="translate(430 0) scale(${s} 1)">${["M170,500 Q260,360 190,240 Q130,120 230,-20", "M230,500 Q360,380 280,260 Q230,160 340,60 Q370,20 420,40", "M280,320 Q360,260 410,300"].map((d, i) => kgLimb(d, 34 - i * 8, i % 2 ? "#3a2f5c" : "#2a2146")).join("")}</g>`).join("")}`],
  coral: ["Sunken coral", (g) => `<path d="M230,500 Q210,80 430,-20 Q650,80 630,500Z" fill="#1c1530" ${foo(5)}/>${[1, -1].map(s => `<g transform="translate(430 0) scale(${s} 1)">${["M200,470 Q230,300 300,250 M240,330 Q220,230 270,170 M262,280 Q340,240 372,190", "M190,250 Q200,120 260,60 M206,160 Q180,90 200,30"].map((d, i) => kgLimb(d, 24 - i * 4, i ? "#6a3a7a" : "#3a5a8a")).join("")}${[[300, 250], [270, 170], [372, 190], [260, 60], [200, 30]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="13" fill="${g}" ${foo(4)} class="foglow"/>`).join("")}</g>`).join("")}`],
};
// The hall round it: far bigger than any castle. [name, sky top, sky bottom, floor, the rest].
const kgPillars = (c, d) => [30, 96, 158, 702, 764, 830].map((x, i) => { const w = [44, 30, 20][i < 3 ? i : 5 - i]; return `<rect x="${x - w / 2}" y="-10" width="${w}" height="440" fill="${c}" ${foo(3)}/><rect x="${x - w / 2}" y="-10" width="${w * .35}" height="440" fill="${d}"/>`; }).join("");
const KG_HALL = {
  cavern: ["Endless cavern", "#0c0818", "#3a2a62", "#191128", () => kgPillars("#241a3e", "#34285a") + bits(16, i => `<path d="M${i * 58 - 20},-10 l26,${50 + i * 43 % 80} l26,-${50 + i * 43 % 80}Z" fill="#150e26"/>`)],
  stars: ["The end of space", "#05030f", "#23185a", "#120c28", () => `<ellipse cx="200" cy="120" rx="240" ry="90" fill="#6a3ab8" opacity=".3"/><ellipse cx="690" cy="200" rx="200" ry="90" fill="#2a7ab8" opacity=".25"/>${bits(80, i => `<circle cx="${(srnd(i + 4) * 860).toFixed(0)}" cy="${(srnd(i + 70) * 400).toFixed(0)}" r="${(1 + srnd(i + 9) * 2.2).toFixed(1)}" fill="#fff"/>`)}`],
  lava: ["Lava falls", "#1a0808", "#7a2412", "#2a0e0a", () => [70, 780].map(x => `<path d="M${x - 34},-10 h68 l10,440 h-88Z" fill="#ff7a1a" ${foo(4)}/><path d="M${x - 12},-10 q14,120 0,220 t4,220" stroke="#ffd95a" stroke-width="12" fill="none"/>`).join("") + kgPillars("#2e1412", "#4a201a").replace(/<rect x="8"[^>]*>|<rect x="808"[^>]*>/g, "")],
  sea: ["Bottom of the sea", "#031a2a", "#0f5a6a", "#0a2a34", () => bits(9, i => `<path class="kgsway" style="animation-delay:-${i * .5}s;transform-origin:50% 100%" d="M${i < 5 ? 14 + i * 38 : 660 + (i - 5) * 52},430 q-22,-70 0,-130 t0,-${90 + i * 31 % 70}" stroke="${i % 2 ? "#1f7a5a" : "#2f9a5a"}" stroke-width="15" fill="none" stroke-linecap="round"/>`) + bits(12, i => `<circle cx="${40 + i * 71}" cy="${60 + i * 97 % 300}" r="${4 + i % 4 * 3}" fill="none" stroke="#9ae0f0" stroke-width="3" opacity=".6"/>`)],
  ice: ["Frozen palace", "#0c1a34", "#5a90c0", "#c8e4f4", () => kgPillars("#4a7aa8", "#9acbe8") + bits(16, i => `<path d="M${i * 58 - 20},-10 l18,${60 + i * 43 % 90} l18,-${60 + i * 43 % 90}Z" fill="#b8e0f4"/>`)],
  attic: ["Your attic", "#1c140e", "#5a4028", "#6a4a2c", () => bits(9, i => `<path d="M${i * 108 - 30},-10 L${i * 108 + 60},430" stroke="#3a2818" stroke-width="16"/>`) + [[70, 392, "#a8784a"], [140, 402, "#c8945a"], [780, 392, "#b8864a"]].map(([x, y, c]) => `<rect x="${x - 42}" y="${y - 44}" width="84" height="62" fill="${c}" ${foo(4)}/><path d="M${x - 42},${y - 26} h84 M${x},${y - 44} v18" ${foo(3)}/>`).join("") + `<path d="M716,410 V330 M698,340 h36 l-8,-34 h-20Z" fill="#e8c87a" ${foo(4)}/>`],
};

// --- His powers, his voice, his name -----------------------------------------------------------------------------------
// The dark powers, up to three of them: name, picture, what it does. What each does in the battle is KF_DO in kingfight.js.
const KG_POW = {
  tentacle: ["Tentacles", "🐙", "They burst up out of the floor."], stare: ["The Stare", "👁️", "A beam from his eyes sweeps across the hall."], dark: ["Lights out", "🌑", "He puts out every light but yours."],
  rocks: ["Falling stars", "☄️", "He pulls the sky down, a bit at a time."], fist: ["Giant fist", "✊", "THUD. Watch for its shadow."], bats: ["Nightmares", "🦇", "Bad dreams that swoop down at you."],
  hole: ["Black hole", "🕳️", "It pulls in everything. Even sandwiches."], muddle: ["Muddle", "😵‍💫", "Left is right, and right is left."], slime: ["Slime", "🟢", "Very hard to run in, and hard to get out of socks."],
};
const kgPows = L => L.pow.split(",").filter(p => KG_POW[p]);
// What he says: when he's looked at, in the battle, when he's hurt, and when he has lost.
const KG_VOICE = {
  grand: ["Grand", "🎭", ["I was old when the stars were eggs.", "Kneel. Or curtsey. I'm not fussy.", "You are very small. I am very not."], ["TREMBLE!", "I have eaten bigger things than you!", "The dark has no end!"], ["OW! How dare you!", "That was my favourite shadow!", "Impossible!"], "How… how did you… I need a sit down."],
  whisper: ["Whispery", "🤫", ["…I know what you had for breakfast…", "…come closer… not that close…", "…the shadows told me your name…"], ["…run, little light…", "…there is no door…", "…I am behind you… and in front…"], ["…ouch…", "…that tickled horribly…", "…rude…"], "…well played… I'll be under your bed. To say sorry."],
  bored: ["Bored", "🥱", ["Oh. Another hero. Lovely.", "Ten thousand years and nobody's brought a cake.", "Do you mind? I was brooding."], ["Must we?", "Doom, doom, doom. Yes, very scary.", "I suppose I should smite you."], ["Ow. Well, that's new.", "Hey! I was using that!", "All right, I'm awake now."], "Finally! Something interesting happened. Same time tomorrow?"],
  polite: ["Very polite", "🎩", ["Do come in. Mind the endless pit.", "Would you like a biscuit before your doom?", "Such lovely manners you have."], ["Terribly sorry about this!", "Please hold still. Thank you.", "Excuse me while I destroy you."], ["Good gracious!", "I beg your pardon!", "My word, that stung!"], "Oh, well done! Truly. I shall write you a thank-you letter."],
  grumpy: ["Grumpy", "😠", ["WHO LEFT THE DOOR OPEN?", "Get off my floor. I just mopped it.", "In MY day, heroes knocked."], ["STAY STILL!", "RIGHT. THAT'S IT.", "NO RUNNING IN THE THRONE ROOM!"], ["OI!", "THAT HURT MY GOOD EYE!", "STOP THAT!"], "FINE. You win. Nobody tell the monsters."],
};
const KG_RANK = ["King", "Emperor", "Ruler", "Warlord", "Lord", "Overlord", "Great Old One", "Tyrant", "Grandmaster", "Big Boss"];
const KG_OF = ["the Monsters", "the Endless Dark", "Nightmares", "the Black Stars", "a Thousand Eyes", "the Deep", "Forgotten Things", "Everything", "the Last Shadow", "Things Under the Bed", "Smelly Socks", "Mondays", "All the Biscuits", "Naughty Spoons"];
const KG_NAME_A = ["Azgo", "Vel", "Mor", "Xul", "Nyar", "Oth", "Gloo", "Skar", "Ub", "Thra", "Zog", "Umbr"], KG_NAME_B = ["thoth", "goroth", "zaroon", "mungus", "lathor", "dreth", "bulax", "noctis", "gimmel", "rakkul", "oomoth", "wobbulon"];
const KG_ROWS = { form: ["What is he?", KG_FORM], col: ["His colour", KG_COL], cloak: ["Cloaked in", KG_CLOAK], arms: ["Arms", KG_ARMS], eyes: ["How many eyes?", KG_EYES], eye: ["What sort of eyes?", KG_EYE], mouth: ["Mouth", KG_MOUTH], glow: ["What colour does he glow?", FO_GLOW], crown: ["On his head", KG_CROWN], chest: ["In his chest", KG_CHEST], around: ["In the air round him", KG_ROUND], throne: ["The throne", KG_THRONE], hall: ["The throne room", KG_HALL], voice: ["How does he talk?", KG_VOICE] };
save.kings = save.kings || []; if (save.editingKing === undefined) save.editingKing = -1;
save.king = { ...KG_START, ...save.king };
for (const L of [save.king, ...save.kings.map(k => k.pick)]) { for (const k in KG_ROWS) if (!KG_ROWS[k][1][L[k]]) L[k] = KG_START[k]; if (!kgPows(L).length) L.pow = KG_START.pow; }

// --- The drawing -------------------------------------------------------------------------------------------------------
const kgHallArt = L => { const [, a, b, f, rest] = KG_HALL[L.hall], id = "kgh" + L.hall; return `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient><rect y="-60" width="860" height="600" fill="url(#${id})"/>${rest()}<path d="M-10,424 H870 V560 H-10Z" fill="${f}" ${foo(4)}/>${bits(9, i => `<path d="M${i * 120 - 50},560 L${200 + i * 58},424" stroke="#000" stroke-width="3" opacity=".25"/>`)}`; };
// Him, sitting on it. The eyes are .kgeyes, the head .kghead and the chest .kgchest, for kingfight.js.
function kgInner(L) {
  const c = KG_COL[L.col][0], d = shade(c, .62), l = shade(c, 1.5), g = FO_GLOW[L.glow][0], [, top, head] = KG_FORM[L.form], arms = KG_ARMS[L.arms][1](c, d, l), id = "kgc" + toyN++;
  const pair = `${arms}<g transform="translate(860 0) scale(-1 1)">${arms}</g>`, wings = L.arms === "wings";
  return `${KG_THRONE[L.throne][1](g)}${KG_ROUND[L.around][1](g)}<g class="kgself">${wings ? pair : ""}<clipPath id="${id}"><path d="${kgBody}"/></clipPath><path d="${kgBody}" fill="${c}"/><g clip-path="url(#${id})">${KG_CLOAK[L.cloak][1](c, d, l, g)}</g><path d="${kgBody}" fill="none" ${foo(7)}/>
    <g class="kgchest" transform="translate(430 340)">${KG_CHEST[L.chest][1](g)}</g>${wings ? "" : pair}
    <g class="kghead"><g transform="translate(430 140)">${head(c, d, l)}<g class="kgeyes">${KG_EYES[L.eyes][1].map(([x, y, r]) => `<g transform="translate(${x} ${y})">${KG_EYE[L.eye][1](r, g)}</g>`).join("")}</g>${kgG(0, 66, 1, KG_MOUTH[L.mouth][1](c, d, l, g))}${kgG(0, top + 12, 1, KG_CROWN[L.crown][1](g))}</g></g></g>`;
}
// The shadow over him: darker towards the floor and the edges.
const kgShade = `<radialGradient id="kgsh" cx=".5" cy=".3" r=".75"><stop offset="0" stop-color="#05030b" stop-opacity="0"/><stop offset=".45" stop-color="#05030b" stop-opacity=".25"/><stop offset="1" stop-color="#05030b" stop-opacity=".9"/></radialGradient><rect y="-60" width="860" height="600" fill="url(#kgsh)"/>`;
const kingArt = (L, view = "0 -60 860 560") => `<svg viewBox="${view}" width="100%" height="100%">${kgHallArt(L)}${kgInner(L)}${view === "0 -60 860 560" ? kgShade : ""}</svg>`;
const KG_CARD = "190 -90 480 540";
const kgSaved = () => save.kings[save.editingKing], kgName = () => kgSaved()?.name || save.king.kname || "The Nameless One", kgTitle = (L = save.king) => `${L.rank} of ${L.of}`;
const kgMist = () => `<g class="kgmist">${bits(7, i => `<ellipse cx="${i * 150 - 20}" cy="${476 - i % 2 * 12}" rx="150" ry="${34 + i % 3 * 8}" fill="#0a0616" opacity=".62"/>`)}</g>`;
function drawThrone() {
  const L = save.king, live = kfLive(); $("stage").style.background = "#0c0818"; $("nametag").textContent = kgSaved() ? kgSaved().name : save.king.kname || "New king";
  if (live) return;   // the battle goes on through a change of tab (kingfight.js's kfRest)
  $("kingpad").innerHTML = `${foSvg(kgHallArt(L), "kghall")}${foSvg(kgG(68.8, 76.8, .84, kgInner(L)), "kgart")}${foSvg(kgShade + kgMist(), "kgdark")}<div id="kfart"></div><div id="kfhero"></div><div id="kffx"></div><div id="kgbanner"><b>${esc(kgName())}</b><span>${esc(kgTitle())}</span></div><div id="kfhud"></div><div id="kftray"></div><div id="kfcard"></div>`;
}
let kgSaid = 0;
const kgSay = (text, ms = 3200) => { const box = $("kffx"); if (!box) return; box.querySelector(".kgsay")?.remove(); box.insertAdjacentHTML("beforeend", `<div class="kgsay">${esc(text)}</div>`); const el = box.lastChild; setTimeout(() => el.remove(), ms); };
// Speak!: he leans in and says something, with a rumble.
function kgSpeak() { const V = KG_VOICE[save.king.voice][2]; if (kfLive()) return; kgSay(V[kgSaid++ % V.length]); foAgain($("kgart"), "kgroar"); tune([[55, 2], [49, 2], [41, 4]], .16, "sawtooth", .06); }

// --- The panels ----------------------------------------------------------------------------------------------------------
const kgGo = () => `<div class="brow"><button class="big go${kfLive() ? " fofire" : ""}" data-kfgo>${kfGoText()}</button><button class="big" data-kgspeak>💬 Speak!</button></div>`;
const KG_VIEW = { form: "270 -20 320 290", eyes: "310 40 240 220", eye: "310 40 240 220", mouth: "310 100 240 220", crown: "240 -100 380 260", chest: "350 260 160 160", col: "190 -40 480 460", cloak: "120 200 620 300", arms: "0 160 430 330", glow: "310 40 240 220" };
function kgPanel(keys) {
  const L = save.king;
  return kgGo() + keys.map(k => `<h3>${KG_ROWS[k][0]}</h3><div class="opts sopts">` + Object.entries(KG_ROWS[k][1]).map(([v, o]) => { const T = { ...L, [k]: v };
    return `<button class="opt sopt${L[k] === v ? " on" : ""}" data-kg="${k}:${v}"><span class="pthumb sthumb gbthumb${k === "col" || k === "glow" ? " gbcol" : ""}">${k === "voice" ? `<span class="fotough">${o[1]}</span>` : k === "col" || k === "glow" ? `<span class="gbsw" style="background:${o[0]}"></span>` : k === "chest" ? `<svg viewBox="-66 -66 132 132">${o[1](FO_GLOW[L.glow][0])}</svg>` : kingArt(T, KG_VIEW[k])}</span><span class="scenename">${k === "col" || k === "glow" ? o[1] : o[0]}</span></button>`; }).join("") + `</div>`).join("");
}
function kgPowPanel() {
  const on = kgPows(save.king);
  return kgGo() + `<h3>His dark powers</h3><p class="ptip">Choose up to three. Tap one to see it. He uses them all in the battle!</p><div class="mopows">${Object.entries(KG_POW).map(([k, [n, e, says]]) => `<button class="${on.includes(k) ? "won" : ""}" data-kgpow="${k}" aria-pressed="${on.includes(k)}"><i>${e}</i><b>${n}</b><span>${says}</span></button>`).join("")}</div>` + kgPanel(["voice"]).replace(kgGo(), "");
}
function kgNamePanel() {
  const L = save.king, row = (title, k, list) => `<h3>${title}</h3><div class="strow">${list.map((v, i) => `<button class="tbtn${L[k] === v ? " on" : ""}" data-kgt="${k}:${i}">${v}</button>`).join("")}${list.includes(L[k]) ? "" : `<button class="tbtn on">${esc(L[k])}</button>`}<button class="tbtn" data-kgown="${k}">✏️ Write your own</button></div>`;
  return kgGo() + `<h3>His name</h3><div class="brow"><button class="big" data-kgown="kname">✏️ ${esc(kgName())}</button><button class="big" data-kgdice title="Make up a name">🎲</button></div>${row("His title", "rank", KG_RANK)}${row("…of what?", "of", KG_OF)}`;
}
async function kingClick(e) {
  const t = e.target.closest("button"), L = save.king; if (!t || t.disabled) return; const d = t.dataset;
  if (kfClick(d)) return;
  if (d.kg) { const [k, v] = d.kg.split(":"); L[k] = v; store(); render(); if (k === "voice") kgSpeak(); return; }
  if ("kgspeak" in d) return kgSpeak();
  if (d.kgpow) {
    const on = kgPows(L), was = on.includes(d.kgpow); if (was && on.length === 1) return toast("He needs at least one power!", 2200);
    L.pow = (was ? on.filter(p => p !== d.kgpow) : [...on, d.kgpow].slice(-3)).join(","); store(); render(); if (!was) kfDemo(d.kgpow); return;
  }
  if (d.kgt) { const [k, i] = d.kgt.split(":"); L[k] = (k === "rank" ? KG_RANK : KG_OF)[i]; }
  else if ("kgdice" in d) { const n = randomName("king"); if (kgSaved()) kgSaved().name = n; else L.kname = n; }
  else if (d.kgown) {
    const k = d.kgown, n = await ask(k === "kname" ? "What's his name?" : k === "rank" ? "What's his title?" : `${L.rank} of what?`, "💾 Save", "Cancel", k === "kname" ? kgSaved()?.name || L.kname : L[k], NAME_MAX, k === "kname" ? () => randomName("king") : undefined); if (n === null || !n.trim()) return;
    if (k === "kname" && kgSaved()) kgSaved().name = n.trim(); else L[k] = n.trim();
  } else return;
  store(); render();
}
$("kingpad").addEventListener("click", kingClick);
function kingSurprise() {
  const L = save.king; for (const k in KG_ROWS) L[k] = lbAny(Object.keys(KG_ROWS[k][1])); L.rank = lbAny(KG_RANK); L.of = lbAny(KG_OF);
  L.pow = Object.keys(KG_POW).sort(() => Math.random() - .5).slice(0, 3).join(","); save.editingKing = -1; L.kname = randomName("king"); store(); render();
}

// --- On the map: the throne, taller than anything else there, with your newest king on it ------------------------------------
MONSTER_BUILDING_ART.throne = () => {
  const K = save.kings.at(-1), L = K?.pick || KG_START, g = FO_GLOW[L.glow][0];
  return `<ellipse cx="0" cy="10" rx="300" ry="46" fill="#000" opacity=".5"/><g transform="translate(-301 -388) scale(.7)">${kgInner({ ...KG_START, ...L, around: "none" })}</g>
    <path d="M-300,14 L-270,-46 H270 L300,14Z" fill="#241b3c" ${foo(6)}/><path d="M-270,-46 H270 L280,-26 H-280Z" fill="#4a3f74" ${foo(4)}/><path d="M-60,14 L-50,-20 H50 L60,14Z" fill="#0c0814"/>
    ${[1, -1].map(s => `<g transform="scale(${s} 1)"><path d="M206,-46 L214,-120 L240,-150 L258,-112 L264,-46Z" fill="#1c1530" ${foo(5)}/><path d="M236,-150 q-16,-24 0,-52 q18,26 4,52Z" fill="${g}" class="foglow"/></g>`).join("")}
    <g transform="translate(0 48)"><path d="M-172,-32 L168,-38 L182,10 L-166,16Z" fill="#5e4430" ${foo()}/><text x="3" y="1" text-anchor="middle" font-size="27" font-weight="900" fill="#ffd54a">OBSIDIAN THRONE</text></g>`;
};
