// The Space Beast, area "Beast", a building on the space map (space.js): a gigantic beast that hatched out of a moon.
// You customise it (tabs Body, Face, Horns & wings, Pattern, Colours, Attack); going in, or 🌕 Hatch!, cracks the moon
// open and it climbs out, and 😤 Roar! makes it throw its attack across the stage.
// save.beast = { body, eyes, mouth, horns, wings, pattern, skin, second, glow, attack }: one beast, kept as you leave it.
// The beast is drawn front-on on a 400 × 440 board, middle x = 200, feet at y = 430 (BEAST_VIEW shows its wings too).
const BEAST_START = { body: "dragon", eyes: "two", mouth: "fangs", horns: "horns", wings: "bat", pattern: "spots", skin: "green", second: "yellow", glow: "orange", attack: "fire" };
save.beast = { ...BEAST_START, ...save.beast };
// Saved beasts, like saved aliens: save.beasts ({name, pick, id}, pick a look like save.beast without wins), save.editingBeast.
save.beasts = save.beasts || [];
if (save.editingBeast == null || !save.beasts[save.editingBeast]) save.editingBeast = -1;

const BCOL = { green: ["#5cc96b", "Green"], teal: ["#2ec4b6", "Teal"], blue: ["#3f7be0", "Blue"], purple: ["#8a5ad6", "Purple"], pink: ["#ff7eb6", "Pink"],
  red: ["#e04848", "Red"], orange: ["#f08a3c", "Orange"], yellow: ["#ffd23f", "Yellow"], brown: ["#9a6a44", "Brown"], grey: ["#8a8fa0", "Grey"],
  black: ["#34303f", "Black"], white: ["#eef1f6", "White"], gold: ["#e8b84a", "Gold"] };
const BGLOW = { orange: ["#ffad42", "Fire orange"], green: ["#6dff8a", "Toxic green"], blue: ["#5cd0ff", "Ice blue"], purple: ["#c08bff", "Purple"],
  pink: ["#ff8fd0", "Pink"], yellow: ["#ffe94a", "Yellow"], red: ["#ff5c5c", "Red"], white: ["#ffffff", "White"] };
const BO = `stroke="#1b1640" stroke-width="6" stroke-linejoin="round"`, BO3 = `stroke="#1b1640" stroke-width="3.5" stroke-linejoin="round"`;
const BEAST_VIEW = "-110 -40 620 480";
// Mirror a drawing from the left side to the right (the board is 400 wide).
const bMirror = s => `${s}<g transform="translate(400 0) scale(-1 1)">${s}</g>`;
// A thick limb drawn as an outlined stroke (tentacles, bug legs).
const bLimb = (d, c, w) => `<path d="${d}" stroke="#1b1640" stroke-width="${w + 10}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;

// The bodies. d: the outline (the pattern is clipped to it); top: the head's top at the middle (horns); eye, mouth: their
// y; wing: the left shoulder [x, y] (wings mirror to the right); back(c, c2, g): drawn behind the body; front(c, c2, g):
// over it; belly(c, c2, g): over the pattern.
const BEASTS = {
  dragon: { name: "Dragon", top: 72, eye: 150, mouth: 218, wing: [104, 190],
    d: "M200,70 C292,70 318,150 316,230 C314,330 280,392 200,392 C120,392 86,330 84,230 C82,150 108,70 200,70 Z",
    back: c => `<path d="M286,352 C346,372 384,324 374,262 L398,232 L396,282 C404,340 370,404 276,388 Z" fill="${c}" ${BO}/><path d="M386,236 L412,214 L404,252 Z" fill="${c}" ${BO3}/>
      ${bMirror(`<path d="M120,356 L114,428 L180,428 L174,368 Z" fill="${c}" ${BO}/><path d="M118,428 l8,-14 l8,14 M140,428 l8,-14 l8,14 M162,428 l8,-14 l8,14" fill="#fff" ${BO3}/>`)}`,
    belly: (c, c2) => `<ellipse cx="200" cy="292" rx="76" ry="90" fill="${c2}" ${BO3}/><path d="M140,262 Q200,276 260,262 M134,300 Q200,314 266,300 M144,338 Q200,350 256,338" stroke="#1b1640" stroke-width="3" fill="none" opacity=".35"/>`,
    front: c => bMirror(`<path d="M94,226 C50,248 38,292 52,326 L74,320 C68,292 80,272 106,262 Z" fill="${c}" ${BO}/><path d="M50,324 l-6,16 l14,-6 M62,326 l0,16 l10,-12 M72,322 l8,14 l4,-14" fill="#fff" ${BO3}/>`) },
  blob: { name: "Jelly blob", top: 98, eye: 200, mouth: 290, wing: [76, 220],
    d: "M200,96 C318,96 362,200 362,300 C362,396 308,428 200,428 C92,428 38,396 38,300 C38,200 82,96 200,96 Z",
    back: () => "",
    belly: () => `<ellipse cx="136" cy="170" rx="30" ry="46" fill="#fff" opacity=".28" transform="rotate(28 136 170)"/><circle cx="170" cy="130" r="9" fill="#fff" opacity=".35"/>`,
    front: c => bMirror(`<path d="M44,296 C10,300 2,336 22,350 C38,358 52,344 50,326 Z" fill="${c}" ${BO}/>`) + [[120, 424, 14], [250, 426, 18], [300, 420, 11]].map(([x, y, r]) =>
      `<path d="M${x - r},${y - 6} Q${x - r},${y + r * 1.4} ${x},${y + r * 1.6} Q${x + r},${y + r * 1.4} ${x + r},${y - 6} Z" fill="${c}" ${BO3}/>`).join("") },
  squid: { name: "Space squid", top: 42, eye: 150, mouth: 238, wing: [80, 150],
    d: "M200,40 C318,40 350,140 336,250 C330,292 300,302 200,302 C100,302 70,292 64,250 C50,140 82,40 200,40 Z",
    back: (c, c2) => [[96, -34], [140, -14], [178, -4], [222, 4], [260, 14], [304, 34]].map(([x, sway]) => {
      const d = `M${x},270 C${x + sway * .3},330 ${x - sway},360 ${x + sway * .6},428`;
      return bLimb(d, c, 30) + [0.35, 0.6, 0.85].map(t => `<circle cx="${(x + sway * (t - .3) * .9).toFixed(0)}" cy="${(270 + t * 158).toFixed(0)}" r="6" fill="${c2}" ${BO3.replace("3.5", "2")}/>`).join(""); }).join(""),
    belly: (c, c2) => `<path d="M76,232 Q200,262 324,232" stroke="${c2}" stroke-width="10" fill="none" opacity=".7"/>`,
    front: () => "" },
  rock: { name: "Rock golem", top: 66, eye: 150, mouth: 232, wing: [82, 170],
    d: "M124,64 L276,64 L332,140 L328,330 L268,384 L132,384 L72,330 L68,140 Z",
    back: c => bMirror(`<path d="M118,366 L176,366 L180,428 L112,428 Z" fill="${c}" ${BO}/>`),
    belly: (c, c2, g) => `<path d="M150,250 L180,290 L160,330 M250,240 L226,286 L250,320 M110,180 L136,200 M290,190 L266,214" stroke="${g}" stroke-width="7" fill="none" stroke-linecap="round"/>
      <path d="M150,250 L180,290 L160,330 M250,240 L226,286 L250,320" stroke="#fff" stroke-width="2.5" fill="none" opacity=".8"/>`,
    front: c => bMirror(`<path d="M76,160 L26,244 L42,292 L88,244 Z" fill="${c}" ${BO}/><path d="M-6,300 L16,254 L66,250 L86,296 L62,344 L14,342 Z" fill="${c}" ${BO}/><path d="M18,290 L58,288" stroke="#1b1640" stroke-width="3" opacity=".4"/>`) },
  bug: { name: "Mega bug", top: 122, eye: 206, mouth: 290, wing: [82, 210],
    d: "M200,120 C300,120 340,190 340,270 C340,360 280,410 200,410 C120,410 60,360 60,270 C60,190 100,120 200,120 Z",
    back: c => bMirror([240, 300, 352].map((y, i) => bLimb(`M86,${y} L${26 - i * 4},${y - 34} L${4 + i * 6},${y + 56 - i * 6}`, c, 13)).join("")),
    belly: () => `<path d="M200,124 V408" stroke="#1b1640" stroke-width="4" opacity=".5"/><ellipse cx="140" cy="200" rx="22" ry="40" fill="#fff" opacity=".25" transform="rotate(30 140 200)"/>`,
    front: () => "" },
};

// The eyes, at (200, eye). g = the glow colour.
const BEYES = {
  two: { name: "Two eyes", art: (y, g) => bMirror(`<circle cx="154" cy="${y}" r="34" fill="#fff" ${BO}/><circle cx="162" cy="${y + 4}" r="15" fill="#1b1640"/><circle cx="168" cy="${y - 3}" r="5" fill="#fff"/>`) },
  one: { name: "One big eye", art: (y, g) => `<circle cx="200" cy="${y}" r="58" fill="#fff" ${BO}/><circle cx="200" cy="${y + 4}" r="32" fill="${g}" ${BO3}/><ellipse cx="200" cy="${y + 4}" rx="9" ry="24" fill="#1b1640"/><circle cx="214" cy="${y - 10}" r="8" fill="#fff"/>` },
  three: { name: "Three eyes", art: (y, g) => [[134, y + 8, 26], [200, y - 16, 30], [266, y + 8, 26]].map(([x, yy, r]) =>
    `<circle cx="${x}" cy="${yy}" r="${r}" fill="#fff" ${BO}/><circle cx="${x}" cy="${yy + 3}" r="${r * .45}" fill="#1b1640"/><circle cx="${x + 5}" cy="${yy - 3}" r="4" fill="#fff"/>`).join("") },
  many: { name: "Lots of eyes", art: (y, g) => [[146, y - 10, 22], [200, y - 26, 18], [254, y - 10, 22], [176, y + 26, 15], [228, y + 26, 15], [112, y + 26, 11], [288, y + 26, 11]].map(([x, yy, r]) =>
    `<circle cx="${x}" cy="${yy}" r="${r}" fill="#fff" ${BO3}/><circle cx="${x}" cy="${yy + 2}" r="${r * .5}" fill="#1b1640"/>`).join("") },
  angry: { name: "Angry", art: (y, g) => bMirror(`<path d="M120,${y - 6} Q154,${y - 26} 188,${y + 2} Q154,${y + 36} 120,${y - 6} Z" fill="#fff" ${BO}/><circle cx="164" cy="${y + 4}" r="12" fill="#1b1640"/>
    <path d="M110,${y - 40} L190,${y - 12}" stroke="#1b1640" stroke-width="16" stroke-linecap="round"/>`) },
  glow: { name: "Glowing", art: (y, g) => bMirror(`<path d="M116,${y} Q154,${y - 32} 190,${y + 4} Q154,${y + 30} 116,${y} Z" fill="${g}" ${BO}/><path d="M134,${y} Q154,${y - 12} 174,${y + 2} Q154,${y + 10} 134,${y} Z" fill="#fff" opacity=".85"/>`) +
    `<ellipse cx="200" cy="${y}" rx="100" ry="34" fill="${g}" opacity=".18"/>` },
};
// The mouths, at (200, mouth).
const BMOUTH = {
  fangs: { name: "Fangs", art: y => `<path d="M136,${y} Q200,${y + 56} 264,${y} Q200,${y + 22} 136,${y} Z" fill="#3a1030" ${BO}/><path d="M152,${y + 8} L162,${y + 40} L172,${y + 15} Z M248,${y + 8} L238,${y + 40} L228,${y + 15} Z" fill="#fff" ${BO3}/>` },
  grin: { name: "Toothy grin", art: y => `<path d="M126,${y - 6} Q200,${y + 70} 274,${y - 6} Z" fill="#3a1030" ${BO}/><path d="M134,${y} ${Array.from({ length: 9 }, (_, i) => `L${146 + i * 15},${y + (i % 2 ? 0 : 16)}`).join(" ")} L266,${y} Z" fill="#fff" ${BO3}/>` },
  roar: { name: "Roar", art: y => `<ellipse cx="200" cy="${y + 18}" rx="52" ry="38" fill="#3a1030" ${BO}/><ellipse cx="200" cy="${y + 40}" rx="28" ry="12" fill="#ff5c8a"/>
    <path d="M160,${y - 6} L172,${y + 14} L184,${y - 10} L200,${y + 12} L216,${y - 10} L228,${y + 14} L240,${y - 6} Z M168,${y + 50} L180,${y + 34} L192,${y + 54} L208,${y + 54} L220,${y + 34} L232,${y + 50} Z" fill="#fff" ${BO3}/>` },
  tusks: { name: "Tusks", art: y => `<path d="M144,${y + 12} Q200,${y + 30} 256,${y + 12}" stroke="#1b1640" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M150,${y + 16} Q132,${y - 10} 138,${y - 34} Q154,${y - 8} 164,${y + 18} Z M250,${y + 16} Q268,${y - 10} 262,${y - 34} Q246,${y - 8} 236,${y + 18} Z" fill="#f3e6c8" ${BO3}/>` },
  tongue: { name: "Silly tongue", art: y => `<path d="M150,${y} Q200,${y + 40} 250,${y}" stroke="#1b1640" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M206,${y + 18} Q214,${y + 64} 200,${y + 84} L210,${y + 70} L222,${y + 86} Q232,${y + 56} 226,${y + 14} Z" fill="#ff5c8a" ${BO3}/>` },
};
// On top of the head, at (200, top); drawn before the body so they grow from behind it.
const BHORNS = {
  none: { name: "None", art: () => "" },
  horns: { name: "Horns", art: (t, c2) => bMirror(`<path d="M148,${t + 34} C116,${t} 104,${t - 44} 84,${t - 76} C126,${t - 54} 160,${t - 24} 178,${t + 18} Z" fill="#f3e6c8" ${BO}/>`) },
  spikes: { name: "Spikes", art: (t, c2) => [[-80, 16, 36], [-40, 2, 46], [0, -4, 56], [40, 2, 46], [80, 16, 36]].map(([dx, dy, h]) =>
    `<path d="M${200 + dx - 22},${t + dy + 30} L${200 + dx},${t + dy - h} L${200 + dx + 22},${t + dy + 30} Z" fill="${c2}" ${BO}/>`).join("") },
  antennae: { name: "Antennae", art: (t, c2, g) => bMirror(`${bLimb(`M176,${t + 20} Q160,${t - 40} 124,${t - 74}`, c2, 8)}<circle cx="122" cy="${t - 78}" r="17" fill="${g}" ${BO3}/><circle cx="116" cy="${t - 84}" r="5" fill="#fff"/>`) },
  crystals: { name: "Crystals", art: (t, c2, g) => [[-50, 30, 52, -14], [0, 64, 26, 0], [50, 30, 52, 14]].map(([dx, h, , r]) =>
    `<g transform="rotate(${r} ${200 + dx} ${t + 20})"><path d="M${200 + dx - 18},${t + 30} L${200 + dx - 14},${t - h + 10} L${200 + dx},${t - h - 10} L${200 + dx + 14},${t - h + 10} L${200 + dx + 18},${t + 30} Z" fill="${g}" ${BO}/>
      <path d="M${200 + dx - 6},${t + 10} L${200 + dx - 4},${t - h + 6}" stroke="#fff" stroke-width="5" opacity=".75" stroke-linecap="round"/></g>`).join("") },
};
// Wings, behind everything: drawn for the left shoulder at (x, y) and mirrored.
const BWINGS = {
  none: { name: "None", art: () => "" },
  bat: { name: "Bat wings", art: (x, y, c, c2) => bMirror(`<path d="M${x},${y} L${x - 120},${y - 150} Q${x - 118},${y - 96} ${x - 150},${y - 70} Q${x - 120},${y - 40} ${x - 160},${y - 6} Q${x - 110},${y + 10} ${x - 120},${y + 50} Q${x - 70},${y + 30} ${x - 30},${y + 60} Z" fill="${c2}" ${BO}/>
    <path d="M${x},${y} L${x - 150},${y - 70} M${x},${y} L${x - 160},${y - 6} M${x},${y} L${x - 120},${y + 50}" stroke="#1b1640" stroke-width="4" opacity=".5"/>`) },
  fire: { name: "Fire wings", art: (x, y, c, c2, g) => bMirror(`<path d="M${x},${y + 20} Q${x - 70},${y - 10} ${x - 90},${y - 120} Q${x - 110},${y - 70} ${x - 140},${y - 140} Q${x - 160},${y - 40} ${x - 170},${y - 70} Q${x - 160},${y + 20} ${x - 110},${y + 60} Z" fill="${c2}" ${BO}/>
    <path d="M${x},${y + 20} Q${x - 60},${y + 6} ${x - 80},${y - 60} Q${x - 100},${y - 20} ${x - 120},${y - 50} Q${x - 120},${y + 20} ${x - 70},${y + 44} Z" fill="${g}" opacity=".75" class="bflick"/>`) },
  crystal: { name: "Crystal wings", art: (x, y, c, c2, g) => bMirror(`<path d="M${x},${y} L${x - 60},${y - 150} L${x - 80},${y - 60} Z M${x},${y + 10} L${x - 140},${y - 90} L${x - 110},${y + 10} Z M${x},${y + 24} L${x - 150},${y + 30} L${x - 70},${y + 70} Z" fill="${c2}" opacity=".9" ${BO}/>
    <path d="M${x - 40},${y - 60} L${x - 56},${y - 120} M${x - 70},${y - 30} L${x - 120},${y - 70}" stroke="#fff" stroke-width="4" opacity=".7" stroke-linecap="round"/>`) },
  fins: { name: "Space fins", art: (x, y, c, c2) => bMirror(`<path d="M${x},${y - 10} Q${x - 130},${y - 110} ${x - 150},${y - 20} Q${x - 110},${y - 30} ${x - 120},${y + 40} Q${x - 70},${y + 10} ${x},${y + 40} Z" fill="${c2}" ${BO}/>
    <path d="M${x - 20},${y} L${x - 130},${y - 40} M${x - 20},${y + 20} L${x - 100},${y + 30}" stroke="#1b1640" stroke-width="3.5" opacity=".4"/>`) },
};
// Patterns, clipped to the body.
const BPATTERN = {
  none: { name: "Plain", art: () => "" },
  spots: { name: "Spots", art: c2 => [[130, 130, 20], [280, 150, 26], [100, 260, 22], [300, 290, 18], [150, 360, 16], [260, 380, 20], [340, 210, 14], [60, 190, 14]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c2}" opacity=".9"/>`).join("") },
  stripes: { name: "Stripes", art: c2 => [110, 170, 230, 290, 350, 410].map(y => `<path d="M0,${y} Q100,${y - 22} 200,${y} T400,${y}" stroke="${c2}" stroke-width="18" fill="none" opacity=".9"/>`).join("") },
  scales: { name: "Scales", art: () => Array.from({ length: 9 }, (_, r) => Array.from({ length: 10 }, (_, i) => `<path d="M${i * 44 + (r % 2) * 22 - 22},${r * 40 + 80} q22,26 44,0" stroke="#1b1640" stroke-width="3" fill="none" opacity=".3"/>`).join("")).join("") },
  stars: { name: "Cosmic", art: (c2, g) => `<rect width="400" height="440" fill="#1b1640" opacity=".35"/>` + Array.from({ length: 26 }, (_, i) => { const x = (i * 83) % 380 + 10, y = (i * 47) % 380 + 50, s = 3 + (i % 3) * 2;
    return `<path d="M${x},${y - s * 2} L${x + s * .6},${y - s * .6} L${x + s * 2},${y} L${x + s * .6},${y + s * .6} L${x},${y + s * 2} L${x - s * .6},${y + s * .6} L${x - s * 2},${y} L${x - s * .6},${y - s * .6} Z" fill="${i % 3 ? "#fff" : g}"/>`; }).join("") },
};
// What it throws: each drawn around (0, 0), flying left, in the glow colour.
const BATTACK = {
  fire: { name: "Fireballs", art: g => `<path d="M-6,-22 Q40,-30 70,0 Q40,30 -6,22 Z" fill="${g}" opacity=".6"/><circle r="24" fill="${g}" ${BO3}/><circle cx="-6" cy="-4" r="11" fill="#fff" opacity=".8"/>` },
  slime: { name: "Slime blobs", art: g => `<path d="M-26,0 Q-26,-26 0,-26 Q34,-26 40,-6 Q56,0 40,8 Q34,26 0,26 Q-26,26 -26,0 Z" fill="${g}" ${BO3}/><circle cx="-8" cy="-8" r="7" fill="#fff" opacity=".7"/><circle cx="52" cy="-14" r="6" fill="${g}" ${BO3}/>` },
  rocks: { name: "Meteors", art: g => `<path d="M0,-18 L60,-8 L70,0 L60,8 L0,18 Z" fill="${g}" opacity=".55"/><path d="M-24,-10 L-12,-24 L12,-22 L24,-4 L18,18 L-6,24 L-22,14 Z" fill="#8a7f72" ${BO3}/><circle cx="-4" cy="-6" r="6" fill="#6c6358"/>` },
  zap: { name: "Lightning", art: g => `<path d="M30,-30 L-4,-4 L10,-2 L-30,30 L2,4 L-12,2 Z" fill="${g}" ${BO3}/><circle r="34" fill="${g}" opacity=".2"/>` },
  stars: { name: "Star bursts", art: g => `<path d="M0,-30 L8,-9 L30,-8 L13,6 L19,28 L0,15 L-19,28 L-13,6 L-30,-8 L-8,-9 Z" fill="${g}" ${BO3}/><circle r="8" fill="#fff"/>` },
};

// The whole beast. view: which part of the board to show; L: the look (save.beast by default).
function beastArt(L = save.beast, view = BEAST_VIEW) {
  const B = BEASTS[L.body] || BEASTS.dragon, c = BCOL[L.skin]?.[0] || BCOL.green[0], c2 = BCOL[L.second]?.[0] || BCOL.yellow[0], g = BGLOW[L.glow]?.[0] || BGLOW.orange[0];
  const id = "bst" + (beastArt.n = (beastArt.n || 0) + 1), [wx, wy] = B.wing;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view}" width="100%" height="100%" overflow="visible">
    <defs><clipPath id="${id}"><path d="${B.d}"/></clipPath></defs>
    <g class="bwings">${(BWINGS[L.wings] || BWINGS.none).art(wx, wy, c, c2, g)}</g>${(BHORNS[L.horns] || BHORNS.none).art(B.top, c2, g)}${B.back(c, c2, g)}
    <path d="${B.d}" fill="${c}"/><g clip-path="url(#${id})">${(BPATTERN[L.pattern] || BPATTERN.none).art(c2, g)}<path d="${B.d}" fill="#fff" opacity=".1" transform="translate(-10 -12)"/></g>
    <path d="${B.d}" fill="none" ${BO}/>${B.belly(c, c2, g)}${B.front(c, c2, g)}
    ${(BEYES[L.eyes] || BEYES.two).art(B.eye, g)}${(BMOUTH[L.mouth] || BMOUTH.fangs).art(B.mouth)}</svg>`;
}
const attackArt = (L = save.beast, size = 80) => `<svg viewBox="-50 -50 130 100" width="${size * 1.3}" height="${size}" overflow="visible">${(BATTACK[L.attack] || BATTACK.fire).art(BGLOW[L.glow]?.[0] || BGLOW.orange[0])}</svg>`;

// The moon it hatched from: the bottom of the shell, and the top that flies off when it hatches. Both are drawn round
// (0, 0), the middle of the whole moon, r = R.
const MOON_RIM = R => Array.from({ length: 11 }, (_, i) => `${(-R + i * R / 5).toFixed(0)},${i % 2 ? -18 : 14}`).join(" L");
const moonShell = (R, top) => { const rim = MOON_RIM(R);
  return top ? `<path d="M-${R},14 A${R},${R} 0 0 1 ${R},14 L${rim.split(" L").reverse().join(" L")} Z" fill="#c9cbd6" ${BO}/>
      <circle cx="-50" cy="-80" r="26" fill="#a9abbc"/><circle cx="40" cy="-110" r="16" fill="#a9abbc"/><circle cx="80" cy="-40" r="20" fill="#a9abbc"/>`
    : `<path d="M${rim} A${R},${R} 0 0 1 -${R},14 Z" fill="#b5b7c6" ${BO}/><path d="M-${R - 20},40 Q0,${R - 30} ${R - 20},40" stroke="#fff" stroke-width="6" fill="none" opacity=".25"/>
      <circle cx="-70" cy="80" r="22" fill="#9a9caf"/><circle cx="60" cy="110" r="14" fill="#9a9caf"/><circle cx="100" cy="50" r="10" fill="#9a9caf"/>`; };

// The stage: space, the beast standing in the bottom of its moon.
const BEAST_ART = (() => {
  const stars = Array.from({ length: 70 }, (_, i) => `<circle cx="${(i * 89) % 560}" cy="${(i * 61) % 480}" r="${i % 6 ? 1.2 : 2.4}" fill="#fff" opacity="${.35 + (i % 3) * .2}"/>`).join("");
  return `<rect width="560" height="480" fill="#0d0a2a"/><radialGradient id="bneb"><stop offset="0" stop-color="#8a5aff" stop-opacity=".45"/><stop offset="1" stop-color="#8a5aff" stop-opacity="0"/></radialGradient>
    <ellipse cx="300" cy="200" rx="320" ry="220" fill="url(#bneb)"/>${stars}<circle cx="70" cy="70" r="34" fill="#ff9a3c" opacity=".7"/><circle cx="500" cy="90" r="18" fill="#5cd0ff" opacity=".6"/>`;
})();
const BEAST_BG = `url('data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 480" width="560" height="480">${BEAST_ART}</svg>`)}') center / cover no-repeat`;
let beastHatched = false;   // hatched since you came in (so redrawing after a change doesn't hatch it again)
function drawBeast() {
  if (tab === "Space Battle") return drawSpaceBattle();   // spacebattle.js
  $("stage").style.background = BEAST_BG;
  $("nametag").textContent = `🐲 ${save.editingBeast >= 0 ? save.beasts[save.editingBeast].name : "New Space Beast"}`;
  const hatch = !beastHatched; beastHatched = true;
  $("beastpad").innerHTML = `<div id="bbeast">${beastArt()}</div>
    <svg id="bshell" viewBox="-190 -190 380 380" width="380" height="380">${moonShell(170, false)}</svg>
    <svg id="bshelltop" viewBox="-190 -190 380 380" width="380" height="380">${moonShell(170, true)}</svg><div id="beastfx"></div>`;
  $("beastpad").classList.toggle("bhatch", hatch);
  if (hatch) beastSound("hatch");
}
// Leaving the building: the next time you come in, it hatches again (game.js's render calls this going to the map).
const beastAway = () => { beastHatched = false; };
function hatchAgain() { beastHatched = false; drawBeast(); }

// 😤 Roar!: the beast shakes and throws its attack across the stage, three times.
let beastTimers = [];
function stopRoar() { beastTimers.forEach(clearTimeout); beastTimers = []; const fx = $("beastfx"); if (fx) fx.innerHTML = ""; }
function beastRoar() {
  const fx = $("beastfx"); if (!fx) return;
  stopRoar(); beastSound("roar");
  $("bbeast").classList.remove("broar"); void $("bbeast").offsetWidth; $("bbeast").classList.add("broar");
  [0, 260, 520].forEach((t, i) => beastTimers.push(setTimeout(() => {
    const a = document.createElement("div"); a.className = "battack"; a.style.top = `${170 + i * 60}px`; a.innerHTML = attackArt(save.beast, 120);
    fx.append(a); beastTimers.push(setTimeout(() => a.remove(), 1300));
  }, t)));
}
// A rumbling roar; or for the hatching, soft cracks while the moon shakes, then a rising sparkle as the beast comes out.
function beastSound(kind) {
  if (location.search.includes("check")) return;
  if (kind === "hatch") {
    beastTimers.push(setTimeout(() => tune([[392, 1], [0, 1], [349, 1], [0, 1], [330, 1]], .07, "triangle", .06), 150),
      setTimeout(() => tune([[523, 1], [659, 1], [784, 1], [1047, 1], [1319, 3]], .09, "sine", .06), 950));
    return;
  }
  try {
    const ac = spellSound.ac = spellSound.ac || new AudioContext(), t = ac.currentTime, o = ac.createOscillator(), gn = ac.createGain();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(90, t); o.frequency.linearRampToValueAtTime(160, t + .3); o.frequency.exponentialRampToValueAtTime(50, t + 1);
    gn.gain.setValueAtTime(0, t); gn.gain.linearRampToValueAtTime(.14, t + .05); gn.gain.exponentialRampToValueAtTime(.001, t + 1.1);
    o.connect(gn); gn.connect(ac.destination); o.start(t); o.stop(t + 1.5);
  } catch (e) {}
}

// --- The panels: Hatch! and Roar! on top, then rows of choices, each button showing the beast with that choice.
const BROWS = { body: ["Body", BEASTS], eyes: ["Eyes", BEYES], mouth: ["Mouth", BMOUTH], horns: ["On its head", BHORNS], wings: ["Wings", BWINGS],
  pattern: ["Pattern", BPATTERN], skin: ["Skin colour", BCOL], second: ["Pattern, belly and wing colour", BCOL], glow: ["Glow colour (eyes, crystals and attack)", BGLOW], attack: ["Attack", BATTACK] };
// The part of the board each row's buttons show.
function beastCrop(part) {
  const B = BEASTS[save.beast.body] || BEASTS.dragon;
  if (part === "eyes" || part === "mouth") return `${part === "eyes" ? 80 : 110} ${(part === "eyes" ? B.eye - 100 : B.mouth - 70).toFixed(0)} ${part === "eyes" ? 240 : 180} ${part === "eyes" ? 190 : 160}`;
  if (part === "horns") return `40 ${B.top - 120} 320 230`;
  return BEAST_VIEW;
}
const beastButtons = () => `<div class="brow"><button class="big go" data-hatch>🌕 Hatch!</button><button class="big" data-roar>😤 Roar!</button></div>`;
const beastRows = parts => parts.map(part => { const [title, list] = BROWS[part];
  return `<h3>${title}</h3><div class="opts sopts">` + Object.entries(list).map(([v, o]) => { const name = o.name || o[1];
    const pic = part === "attack" ? attackArt({ ...save.beast, attack: v }, 60) : beastArt({ ...save.beast, [part]: v }, beastCrop(part));
    return `<button class="opt sopt${save.beast[part] === v ? " on" : ""}" data-bst="${part}|${v}" title="${name}"><span class="pthumb sthumb bthumb">${pic}</span><span class="scenename">${name}</span></button>`; }).join("") + `</div>`; }).join("");
const beastPanel = parts => beastButtons() + (parts.includes("attack") ? `<p class="ptip">Pick what your beast throws, then press Roar! to see it.</p>` : "") + beastRows(parts);
function beastClick(e) {
  if (e.target.closest("[data-sbgo]")) { sbStart(); return true; }
  const ship = e.target.closest("[data-sbship]");
  if (ship) { save.sbShip = ship.dataset.sbship ? +ship.dataset.sbship : null; store(); render(); return true; }
  if (e.target.closest("[data-hatch]")) { hatchAgain(); return true; }
  if (e.target.closest("[data-roar]")) { beastRoar(); return true; }
  const o = e.target.closest("[data-bst]"); if (!o) return true;
  const [part, v] = o.dataset.bst.split("|"); save.beast[part] = v;
  store(); render();
  if (part === "attack" || part === "glow") beastRoar();   // show the attack straight away
  return true;
}
function beastSurprise() {
  const any = o => { const v = Object.keys(o); return v[Math.floor(Math.random() * v.length)]; };
  for (const part in BROWS) save.beast[part] = any(BROWS[part][1]);
  while (save.beast.second === save.beast.skin) save.beast.second = any(BCOL);
  save.editingBeast = -1;   // a surprise is a new beast
  store(); render();
}
