// The Biomedical Research Institute, area "Lab": make a weird creature by joining body parts together. Some parts come
// from real weird animals (an axolotl's frilly head, a platypus bill, a narwhal horn, octopus legs), and some are made up
// (marked ✨: an eyeball head, springs for legs, a jetpack). Saved like pets, in save.critters.
// A creature is drawn side-on, facing right, on a 400 x 360 board with the ground at y = 330. The body says where the
// other parts join on (its neck, tail, back and hips); each part is drawn from its joining point.
save.critters = save.critters || [];
if (save.editingCritter == null || !save.critters[save.editingCritter]) save.editingCritter = -1;
for (const c of save.critters) for (const k of CRITSLOTS) if (!SLOTS[k][0].includes(c.pick[k])) c.pick[k] = DEFAULT[k];

const CCOL = { pink: ["#ff8fb8", "Pink"], green: ["#6cc04a", "Green"], teal: ["#2ec4b6", "Teal"], blue: ["#4a90e2", "Blue"], purple: ["#9b6bdf", "Purple"],
  red: ["#e04848", "Red"], orange: ["#ff9a3c", "Orange"], yellow: ["#ffd54a", "Yellow"], brown: ["#9a6a42", "Brown"], grey: ["#9aa3b5", "Grey"],
  white: ["#f4f1ea", "White"], black: ["#3a3550", "Black"] };
// The names on the buttons. ✨ marks the made-up parts; the rest come from real (weird) animals.
const CRIT_NAME = {
  axolotl: "Axolotl", platypus: "Platypus", angler: "Anglerfish", owl: "Owl", chameleon: "Chameleon", shark: "Shark", eyeball: "✨ Eyeball", alien: "✨ Three eyes",
  none: "None", narwhal: "Narwhal horn", antlers: "Antlers", antennae: "Antennae", fin: "Fin", crystals: "✨ Crystals", propeller: "✨ Propeller",
  round: "Furry", segments: "Caterpillar", fish: "Fish", shell: "Armadillo", slime: "✨ Slime", crystal: "✨ Crystal",
  plain: "Plain", spots: "Spots", stripes: "Stripes", scales: "Scales", glow: "✨ Glowing dots",
  chicken: "Chicken", frog: "Frog", spider: "Spider", tentacles: "Octopus", springs: "✨ Springs", wheels: "✨ Wheels", hover: "✨ Rocket jets",
  peacock: "Peacock", scorpion: "Scorpion", curl: "Chameleon", fishtail: "Fish", fox: "Fox", lightning: "✨ Lightning",
  bat: "Bat", butterfly: "Butterfly", dragonfly: "Dragonfly", feather: "Bird", rainbow: "✨ Rainbow", jetpack: "✨ Jetpack",
};
const CL = (w = 4, c = "#2a2550") => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const GROUND = 330;
let critN = 0;   // each drawing gets its own ids
const f1 = n => +n.toFixed(1);
const circ = (x, y, r) => `M${x - r},${y} a${r},${r} 0 1 0 ${2 * r},0 a${r},${r} 0 1 0 ${-2 * r},0Z`;
const eye = (x, y, r = 8) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" ${CL(3)}/><circle cx="${x + r * .25}" cy="${y}" r="${r * .5}" fill="#1a1530"/><circle cx="${x + r * .45}" cy="${y - r * .3}" r="${r * .18}" fill="#fff"/>`;

// Bodies: the outline (d), the belly or markings drawn inside it, and where everything joins on.
// hipY is roughly where the legs start; under is the body's measured bottom edge at each leg's x, so every
// kind of leg starts just inside the body, whatever its shape (they are drawn behind it, down to the ground).
const CBODY = {
  round: { d: "M113,208 a87,60 0 1 0 174,0 a87,60 0 1 0 -174,0Z", hipY: 248, under: { 160: 261, 187: 267, 215: 267, 242: 260 }, hips: [160, 242], neck: [270, 182], tail: [118, 204], back: [192, 152],
    inner: c2 => `<ellipse cx="214" cy="236" rx="56" ry="26" fill="${c2}" opacity=".85"/>` },
  segments: { d: [[118, 226], [168, 218], [218, 226], [266, 218]].map(([x, y]) => circ(x, y, 35)).join(""), hipY: 246, under: { 118: 261, 168: 253, 218: 261, 266: 253 }, hips: [118, 168, 218, 266], neck: [294, 206], tail: [86, 226], back: [192, 186],
    inner: c2 => [[118, 226], [168, 218], [218, 226], [266, 218]].map(([x, y]) => `<ellipse cx="${x}" cy="${y + 24}" rx="24" ry="10" fill="${c2}" opacity=".8"/>`).join("") },
  fish: { d: "M100,206 Q190,108 302,196 Q196,288 100,206Z", hipY: 232, under: { 168: 241, 193: 244, 219: 241, 244: 233 }, hips: [168, 244], neck: [292, 194], tail: [106, 206], back: [198, 156],
    inner: c2 => `<path d="M112,214 Q196,250 296,202 Q196,280 112,214Z" fill="${c2}" opacity=".85"/>` },
  shell: { d: "M106,252 Q106,126 200,126 Q294,126 294,252Z", hipY: 250, under: { 150: 252, 183: 252, 217: 252, 250: 252 }, hips: [150, 250], neck: [286, 222], tail: [110, 238], back: [200, 134],
    inner: c2 => `<rect x="100" y="238" width="200" height="16" rx="8" fill="${c2}"/>` + ["M124,168 Q200,146 276,168", "M112,198 Q200,174 288,198", "M108,226 Q200,204 292,226"]
      .map(d => `<path d="${d}" fill="none" ${CL(4)}/>`).join("") },
  slime: { d: "M122,250 Q104,250 110,214 Q118,148 200,144 Q282,148 290,214 Q296,250 280,250 Q272,270 260,250 Q246,262 232,250 Q214,276 198,250 Q182,264 166,250 Q150,272 140,250Z",
    hipY: 246, under: { 160: 256, 187: 256, 215: 262, 242: 255 }, hips: [160, 242], neck: [272, 186], tail: [116, 214], back: [200, 148],
    inner: () => `<ellipse cx="170" cy="176" rx="22" ry="10" fill="#fff" opacity=".55" transform="rotate(-20 170 176)"/><circle cx="232" cy="214" r="9" fill="#fff" opacity=".35"/><circle cx="198" cy="226" r="5" fill="#fff" opacity=".35"/><circle cx="150" cy="212" r="6" fill="#fff" opacity=".35"/>` },
  crystal: { d: "M108,236 L134,164 L190,132 L256,148 L294,200 L276,254 L138,256Z", hipY: 246, under: { 160: 255, 189: 255, 217: 254, 246: 254 }, hips: [160, 246], neck: [280, 180], tail: [116, 226], back: [204, 138],
    inner: () => ["134,164", "190,132", "256,148", "294,200", "276,254", "138,256", "108,236"].map(p => `<path d="M206,202 L${p}" ${CL(2.5)} opacity=".5"/>`).join("") +
      `<path d="M150,170 L188,148 L176,176Z" fill="#fff" opacity=".5"/>` },
};
// Patterns, cut to the body's outline.
const CPATTERN = {
  plain: () => "",
  spots: c2 => [[150, 190], [196, 170], [244, 186], [176, 222], [226, 228], [128, 224], [262, 216], [210, 146], [150, 150]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${9 + (i % 3) * 3}" fill="${c2}"/>`).join(""),
  stripes: c2 => [120, 156, 192, 228, 264].map(x => `<path d="M${x},100 q12,80 -4,180 h16 q16,-100 4,-180Z" fill="${c2}"/>`).join(""),
  scales: c2 => [130, 160, 190, 220, 250, 280].flatMap((x, i) => [150, 176, 202, 228, 254].map((y, j) => `<path d="M${x + (j % 2) * 15 - 12},${y} q12,14 24,0" fill="none" stroke="${c2}" stroke-width="4" stroke-linecap="round"/>`)).join(""),
  glow: c2 => [[146, 184], [190, 164], [236, 178], [170, 214], [218, 220], [262, 206], [128, 216], [204, 196]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="${c2}" opacity=".45"/><circle cx="${x}" cy="${y}" r="4.5" fill="#fff"/>`).join(""),
};

// Heads, drawn at the body's neck (x, y). top: where a horn or the like goes, from the neck.
const CHEAD = {
  axolotl: { top: [40, -44], draw: (x, y, c1, c2) =>
    [[-28, -52], [-38, -24], [-26, 4]].map(([dx, dy]) => `<path d="M${x + 8},${y - 18} Q${x + dx / 2},${y + dy / 2 - 12} ${x + dx},${y + dy}" fill="none" ${CL(9, c2)}/><path d="M${x + 8},${y - 18} Q${x + dx / 2},${y + dy / 2 - 12} ${x + dx},${y + dy}" fill="none" stroke="#2a2550" stroke-width="2" opacity=".3"/>` +
      [.35, .65, 1].map(t => `<circle cx="${f1(x + 8 + (dx - 8) * t)}" cy="${f1(y - 18 + (dy + 18) * t)}" r="${6 + t * 3}" fill="${c2}" ${CL(2.5)}/>`).join("")).join("") +
    `<ellipse cx="${x + 40}" cy="${y - 8}" rx="52" ry="38" fill="${c1}" ${CL()}/><circle cx="${x + 62}" cy="${y - 20}" r="6" fill="#1a1530"/><circle cx="${x + 64}" cy="${y - 22}" r="2" fill="#fff"/>
     <path d="M${x + 58},${y + 8} q16,12 32,-2" fill="none" ${CL(3.5)}/><ellipse cx="${x + 70}" cy="${y + 2}" rx="7" ry="4" fill="#ff6b8a" opacity=".5"/>` },
  platypus: { top: [28, -46], draw: (x, y, c1) => `<circle cx="${x + 30}" cy="${y - 10}" r="36" fill="${c1}" ${CL()}/>
     <path d="M${x + 54},${y - 20} q52,-8 66,8 q4,14 -10,16 q-32,4 -56,-4Z" fill="#6a5a4a" ${CL()}/><path d="M${x + 70},${y - 12} q20,-2 34,4" fill="none" stroke="#8a7a68" stroke-width="3"/>
     <circle cx="${x + 104}" cy="${y - 13}" r="2" fill="#1a1530"/>${eye(x + 38, y - 24, 7)}` },
  angler: { top: [18, -50], draw: (x, y, c1, c2) => `<path d="M${x + 36},${y - 46} Q${x + 70},${y - 96} ${x + 108},${y - 70}" fill="none" ${CL(4)}/><circle cx="${x + 110}" cy="${y - 68}" r="20" fill="${c2}" opacity=".35"/><circle cx="${x + 110}" cy="${y - 68}" r="10" fill="#fffbd0" ${CL(3)}/>
     <path d="M${x - 8},${y - 40} Q${x + 70},${y - 64} ${x + 98},${y - 6} L${x + 90},${y + 26} Q${x + 40},${y + 46} ${x - 8},${y + 30} Q${x - 40},${y - 4} ${x - 8},${y - 40}Z" fill="${c1}" ${CL()}/>
     <path d="M${x + 30},${y + 4} Q${x + 70},${y - 8} ${x + 96},${y - 2} L${x + 88},${y + 22} Q${x + 50},${y + 34} ${x + 30},${y + 18}Z" fill="#2a1630" ${CL(3)}/>
     ${[42, 54, 66, 78].map(t => `<path d="M${x + t},${y + 1 - (t - 42) * .15} l5,10 l5,-11Z" fill="#fff"/>`).join("")}${[46, 60, 74].map(t => `<path d="M${x + t},${y + 26 - (t - 46) * .1} l5,-9 l5,8Z" fill="#fff"/>`).join("")}
     ${eye(x + 52, y - 24, 10)}` },
  owl: { top: [26, -70], draw: (x, y, c1, c2) => `<path d="M${x - 6},${y - 52} l-4,-28 l22,18Z M${x + 58},${y - 52} l4,-28 l-22,18Z" fill="${c1}" ${CL()}/>
     <circle cx="${x + 26}" cy="${y - 26}" r="44" fill="${c1}" ${CL()}/><circle cx="${x + 10}" cy="${y - 30}" r="18" fill="${c2}" opacity=".7"/><circle cx="${x + 42}" cy="${y - 30}" r="18" fill="${c2}" opacity=".7"/>
     ${[10, 42].map(ex => `<circle cx="${x + ex}" cy="${y - 30}" r="12" fill="#ffb02e" ${CL(3)}/><circle cx="${x + ex + 2}" cy="${y - 30}" r="6" fill="#1a1530"/><circle cx="${x + ex + 4}" cy="${y - 33}" r="2" fill="#fff"/>`).join("")}
     <path d="M${x + 20},${y - 16} l12,0 l-6,14Z" fill="#ff9a3c" ${CL(3)}/>` },
  chameleon: { top: [26, -64], draw: (x, y, c1, c2) => `<path d="M${x - 12},${y - 28} L${x + 26},${y - 64} L${x + 60},${y - 30} Q${x + 92},${y - 22} ${x + 88},${y + 4} Q${x + 50},${y + 26} ${x - 8},${y + 22} Q${x - 36},${y - 2} ${x - 12},${y - 28}Z" fill="${c1}" ${CL()}/>
     <path d="M${x + 4},${y - 34} L${x + 26},${y - 56} L${x + 44},${y - 36}" fill="none" stroke="${c2}" stroke-width="5" stroke-linecap="round"/>
     <circle cx="${x + 50}" cy="${y - 16}" r="16" fill="${c1}" ${CL()}/><circle cx="${x + 50}" cy="${y - 16}" r="10" fill="${c2}" ${CL(2.5)}/><circle cx="${x + 54}" cy="${y - 16}" r="4" fill="#1a1530"/>
     <path d="M${x + 44},${y + 10} L${x + 88},${y + 2}" ${CL(3)}/>` },
  shark: { top: [34, -46], draw: (x, y, c1) => `<path d="M${x - 12},${y - 36} Q${x + 62},${y - 52} ${x + 114},${y - 6} Q${x + 84},${y + 28} ${x - 12},${y + 30} Q${x - 42},${y - 2} ${x - 12},${y - 36}Z" fill="${c1}" ${CL()}/>
     <path d="M${x},${y + 14} Q${x + 60},${y + 26} ${x + 100},${y + 4} Q${x + 80},${y + 26} ${x},${y + 28}Z" fill="#fff" opacity=".8"/>
     <path d="M${x + 50},${y + 4} Q${x + 80},${y + 2} ${x + 102},${y - 2} Q${x + 84},${y + 18} ${x + 52},${y + 18}Z" fill="#2a1630" ${CL(3)}/>
     ${[56, 66, 76, 86].map(t => `<path d="M${x + t},${y + 3 - (t - 56) * .12} l4,8 l4,-8Z" fill="#fff"/>`).join("")}
     ${[10, 20, 30].map(t => `<path d="M${x + t},${y - 10} q-4,12 0,22" fill="none" ${CL(3)}/>`).join("")}
     <circle cx="${x + 72}" cy="${y - 18}" r="5.5" fill="#1a1530"/><circle cx="${x + 74}" cy="${y - 20}" r="1.8" fill="#fff"/>` },
  eyeball: { top: [36, -74], draw: (x, y, c1, c2) => `<circle cx="${x + 36}" cy="${y - 26}" r="48" fill="#fff" ${CL()}/>
     <path d="M${x - 2},${y - 2} q10,-6 16,2 M${x + 2},${y - 50} q10,4 12,14 M${x + 60},${y + 10} q-4,-10 4,-16" fill="none" stroke="#e04858" stroke-width="2.5" stroke-linecap="round"/>
     <circle cx="${x + 56}" cy="${y - 26}" r="24" fill="${c2}" ${CL(3)}/><circle cx="${x + 60}" cy="${y - 26}" r="11" fill="#1a1530"/><circle cx="${x + 64}" cy="${y - 32}" r="4" fill="#fff"/>
     <path d="M${x - 10},${y - 40} Q${x + 36},${y - 92} ${x + 82},${y - 40} Q${x + 36},${y - 66} ${x - 10},${y - 40}Z" fill="${c1}" ${CL(3.5)}/>` },
  alien: { top: [36, -80], draw: (x, y, c1) => `<ellipse cx="${x + 36}" cy="${y - 30}" rx="42" ry="50" fill="${c1}" ${CL()}/>
     ${[[18, -42], [40, -52], [62, -40]].map(([dx, dy]) => `<ellipse cx="${x + dx}" cy="${y + dy}" rx="10" ry="12" fill="#1a1530"/><circle cx="${x + dx + 3}" cy="${y + dy - 4}" r="3.5" fill="#fff"/>`).join("")}
     <path d="M${x + 34},${y - 6} q12,10 26,0" fill="none" ${CL(3.5)}/>` },
};
// Things on top of the head, drawn at (x, y) = the head's top.
const CTOP = {
  none: () => "",
  narwhal: (x, y) => `<path d="M${x - 8},${y + 6} L${x + 40},${y - 72} L${x + 8},${y + 6}Z" fill="#f6efd6" ${CL(3.5)}/>` +
    [.2, .4, .6, .8].map(t => `<path d="M${f1(x - 8 + 48 * t)},${f1(y + 6 - 78 * t)} l${f1(16 - 16 * t)},${f1(4 - 2 * t)}" ${CL(2.5)}/>`).join(""),
  antlers: (x, y) => [-1, 1].map(s => `<path d="M${x},${y + 4} q${s * 10},-30 ${s * 30},-52 M${x + s * 14},${y - 24} q${s * 14},-4 ${s * 22},-20 M${x + s * 24},${y - 40} q${-s * 2},-14 ${-s * 12},-24" fill="none" ${CL(7, "#7a4a2a")}/>`).join(""),
  antennae: (x, y, c2) => [-1, 1].map(s => `<path d="M${x + s * 6},${y + 4} q${s * 4},-30 ${s * 24},-44" fill="none" ${CL(4)}/><circle cx="${x + s * 30}" cy="${y - 42}" r="8" fill="${c2}" ${CL(3)}/>`).join(""),
  fin: (x, y, c2) => `<path d="M${x - 28},${y + 10} Q${x - 10},${y - 46} ${x + 26},${y - 40} Q${x + 10},${y - 10} ${x + 22},${y + 10}Z" fill="${c2}" ${CL()}/>`,
  crystals: (x, y) => [[-18, 22, -14], [0, 34, 0], [18, 24, 16]].map(([dx, h, r]) => `<path d="M${x + dx - 8},${y + 6} L${x + dx},${y - h} L${x + dx + 8},${y + 6}Z" fill="#9ff0ff" ${CL(3)} transform="rotate(${r} ${x + dx} ${y + 6})"/><path d="M${x + dx},${y - h + 6} L${x + dx},${y + 2}" stroke="#fff" stroke-width="2" transform="rotate(${r} ${x + dx} ${y + 6})"/>`).join(""),
  propeller: (x, y, c2) => `<path d="M${x - 22},${y + 8} Q${x},${y - 22} ${x + 22},${y + 8}Z" fill="${c2}" ${CL(3.5)}/><path d="M${x},${y - 14} v-10" ${CL(4)}/>
    <g class="prop" style="transform-origin:${x}px ${y - 26}px"><ellipse cx="${x}" cy="${y - 26}" rx="30" ry="6" fill="#ff6b8a" ${CL(3)}/></g><circle cx="${x}" cy="${y - 26}" r="4" fill="#ffd54a" ${CL(2)}/>`,
};
// Legs, from hipY down to the ground, at the body's hips. Two-legged kinds use the front and back hips only.
// Where a leg at x starts: just inside the body's bottom edge.
const legTop = (B, x) => (B.under?.[Math.round(x)] ?? B.hipY + 10) - 10;
const twoHips = h => [h[0], h[h.length - 1]];
const manyHips = h => h.length >= 4 ? h : [h[0], h[0] + (h[1] - h[0]) / 3, h[0] + (h[1] - h[0]) * 2 / 3, h[1]];
const CLEGS = {
  chicken: (h, topAt) => twoHips(h).map(x => { const top = topAt(x), len = GROUND - top;
    return `<path d="M${x},${top} L${x + 6},${top + len * .5} L${x - 4},${GROUND - 4}" fill="none" ${CL(11)}/><path d="M${x},${top} L${x + 6},${top + len * .5} L${x - 4},${GROUND - 4}" fill="none" stroke="#f2a33a" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M${x - 4},${GROUND - 2} l20,0 M${x - 4},${GROUND - 2} l-16,2 M${x - 4},${GROUND - 2} l10,-10" fill="none" ${CL(9)}/><path d="M${x - 4},${GROUND - 2} l20,0 M${x - 4},${GROUND - 2} l-16,2 M${x - 4},${GROUND - 2} l10,-10" fill="none" stroke="#f2a33a" stroke-width="4.5" stroke-linecap="round"/>`; }).join(""),
  frog: (h, topAt, c1, c2) => twoHips(h).map(x => { const top = topAt(x); return `<path d="M${x - 4},${top} Q${x - 46},${top + 30} ${x - 14},${GROUND - 20} L${x + 4},${GROUND - 8}" fill="none" ${CL(20)}/><path d="M${x - 4},${top} Q${x - 46},${top + 30} ${x - 14},${GROUND - 20} L${x + 4},${GROUND - 8}" fill="none" stroke="${c1}" stroke-width="13" stroke-linecap="round"/>
      <path d="M${x - 6},${GROUND} l34,-12 l6,12Z" fill="${c2}" ${CL(3.5)}/>`; }).join(""),
  spider: (h, topAt) => manyHips(h).flatMap(x => [-1, 1].map(s => `<path d="M${x},${topAt(x)} Q${x + s * 30},${topAt(x) - 30} ${x + s * 40},${GROUND}" fill="none" ${CL(5)}/>`)).join(""),
  tentacles: (h, topAt, c1, c2) => manyHips(h).map((x, i) => { const top = topAt(x), s = i % 2 ? 1 : -1, d = `M${x},${top} Q${x + s * 6},${top + 44} ${x + s * 4},${GROUND - 14} Q${x + s * 8},${GROUND - 2} ${x + s * 24},${GROUND - 6}`;
    // A thick curling line (outline under the colour), with suckers.
    return `<path d="${d}" fill="none" ${CL(22)}/><path d="${d}" fill="none" stroke="${c1}" stroke-width="15" stroke-linecap="round"/>` +
      [.5, .72, .88].map(t => `<circle cx="${f1(x + s * 5 * t - s * 4)}" cy="${f1(top + (GROUND - 14 - top) * t)}" r="3" fill="${c2}"/>`).join(""); }).join(""),
  springs: (h, topAt) => twoHips(h).map(x => { const top = topAt(x), n = 7, step = (GROUND - 18 - top) / n;
    return `<path d="M${x},${top} ${Array.from({ length: n }, (_, i) => `L${x + (i % 2 ? -13 : 13)},${f1(top + step * (i + .5))}`).join(" ")} L${x},${GROUND - 18}" fill="none" ${CL(9)}/><path d="M${x},${top} ${Array.from({ length: n }, (_, i) => `L${x + (i % 2 ? -13 : 13)},${f1(top + step * (i + .5))}`).join(" ")} L${x},${GROUND - 18}" fill="none" stroke="#c9d3e6" stroke-width="4.5" stroke-linejoin="round"/>
      <ellipse cx="${x}" cy="${GROUND - 9}" rx="20" ry="10" fill="#e04858" ${CL(3.5)}/>`; }).join(""),
  wheels: (h, topAt) => twoHips(h).map(x => `<path d="M${x},${topAt(x)} V${GROUND - 26}" ${CL(9, "#5a6078")}/>
      <circle cx="${x}" cy="${GROUND - 24}" r="24" fill="#2a2550"/><circle cx="${x}" cy="${GROUND - 24}" r="13" fill="#c9d3e6" ${CL(3)}/>
      <g class="spin" style="transform-origin:${x}px ${GROUND - 24}px"><path d="M${x - 12},${GROUND - 24} h24 M${x},${GROUND - 36} v24" ${CL(3)}/></g>`).join(""),
  hover: (h, topAt) => twoHips(h).map(x => { const n = topAt(x) + 30; return `<path d="M${x - 16},${topAt(x) + 6} h32 l-7,24 h-18Z" fill="#9aa3b5" ${CL(3.5)}/>
      <path class="flame" d="M${x - 10},${n} Q${x},${n + 50} ${x + 10},${n}Z" fill="#ffb02e"/><path class="flame" d="M${x - 5},${n} Q${x},${n + 28} ${x + 5},${n}Z" fill="#fff3a0"/>`; }).join(""),
};
// Tails, at the body's tail point (x, y), pointing back.
const CTAIL = {
  none: () => "",
  peacock: (x, y, c1, c2) => Array.from({ length: 7 }, (_, i) => { const a = (-170 + i * 22) * Math.PI / 180, ex = x + 12 + Math.cos(a) * 118, ey = y + Math.sin(a) * 118;
    return `<path d="M${x + 12},${y} L${f1(ex)},${f1(ey)}" ${CL(3)}/><ellipse cx="${f1(ex)}" cy="${f1(ey)}" rx="20" ry="13" fill="${c2}" ${CL(3)} transform="rotate(${-170 + i * 22} ${f1(ex)} ${f1(ey)})"/><circle cx="${f1(ex)}" cy="${f1(ey)}" r="7" fill="#2a6fd0" ${CL(2)}/><circle cx="${f1(ex)}" cy="${f1(ey)}" r="3" fill="#1a1530"/>`; }).join(""),
  scorpion: (x, y, c1) => [[0, 0, 16], [-22, -14, 15], [-36, -42, 14], [-32, -74, 13], [-14, -98, 12], [10, -106, 11]].map(([dx, dy, r]) => `<circle cx="${x + dx}" cy="${y + dy}" r="${r}" fill="${c1}" ${CL(3.5)}/>`).join("") +
    `<path d="M${x + 18},${y - 108} q20,4 18,24 q-6,-12 -18,-12Z" fill="#3a3550" ${CL(3)}/>`,
  curl: (x, y, c1) => `<path d="M${x + 6},${y} C${x - 40},${y - 6} ${x - 72},${y + 18} ${x - 64},${y + 46} C${x - 58},${y + 70} ${x - 24},${y + 68} ${x - 26},${y + 46} C${x - 28},${y + 30} ${x - 48},${y + 34} ${x - 44},${y + 46}" fill="none" ${CL(19)}/>` +
    `<path d="M${x + 6},${y} C${x - 40},${y - 6} ${x - 72},${y + 18} ${x - 64},${y + 46} C${x - 58},${y + 70} ${x - 24},${y + 68} ${x - 26},${y + 46} C${x - 28},${y + 30} ${x - 48},${y + 34} ${x - 44},${y + 46}" fill="none" stroke="${c1}" stroke-width="12" stroke-linecap="round"/>`,
  fishtail: (x, y, c1, c2) => `<path d="M${x + 10},${y} L${x - 52},${y - 48} Q${x - 36},${y} ${x - 52},${y + 48}Z" fill="${c2}" ${CL()}/><path d="M${x - 8},${y - 6} L${x - 36},${y - 30} M${x - 8},${y + 6} L${x - 36},${y + 30}" ${CL(2.5)} opacity=".5"/>`,
  fox: (x, y, c1) => `<path d="M${x + 8},${y - 4} Q${x - 40},${y - 74} ${x - 96},${y - 46} Q${x - 74},${y - 14} ${x - 88},${y + 8} Q${x - 40},${y + 24} ${x + 8},${y + 12}Z" fill="${c1}" ${CL()}/>
    <path d="M${x - 70},${y - 54} Q${x - 86},${y - 54} ${x - 96},${y - 46} Q${x - 84},${y - 30} ${x - 78},${y - 22} Q${x - 70},${y - 40} ${x - 70},${y - 54}Z" fill="#fff"/>`,
  lightning: (x, y, c1, c2) => `<path d="M${x + 8},${y - 6} L${x - 30},${y - 34} L${x - 22},${y - 14} L${x - 66},${y - 40} L${x - 52},${y - 8} L${x - 96},${y - 24} L${x - 40},${y + 14} L${x - 48},${y - 2} L${x - 4},${y + 18} L${x - 14},${y + 4} L${x + 8},${y + 10}Z" fill="${c2}" ${CL(3.5)}/>`,
};
// Wings, at the body's back (x, y), behind the body. They flap.
const CWINGS = {
  none: () => "",
  bat: (x, y, c1, c2) => `<path d="M${x + 14},${y + 14} L${x - 6},${y - 96} Q${x - 26},${y - 62} ${x - 56},${y - 60} Q${x - 58},${y - 34} ${x - 88},${y - 30} Q${x - 80},${y - 4} ${x - 104},${y + 6}Z" fill="${c2}" ${CL()}/>
    <path d="M${x - 6},${y - 96} L${x - 56},${y - 60} M${x - 6},${y - 96} L${x - 88},${y - 30} M${x - 6},${y - 96} L${x - 104},${y + 6}" ${CL(3)} opacity=".6"/>`,
  butterfly: (x, y, c1, c2) => `<path d="M${x + 6},${y + 8} Q${x - 20},${y - 120} ${x - 90},${y - 96} Q${x - 110},${y - 40} ${x + 6},${y + 8}Z" fill="${c2}" ${CL()}/>
    <path d="M${x + 6},${y + 12} Q${x - 80},${y - 10} ${x - 74},${y + 30} Q${x - 50},${y + 50} ${x + 6},${y + 12}Z" fill="${c2}" ${CL()}/>
    <circle cx="${x - 56}" cy="${y - 70}" r="13" fill="${c1}" ${CL(3)}/><circle cx="${x - 30}" cy="${y - 40}" r="8" fill="#fff" ${CL(2.5)}/><circle cx="${x - 44}" cy="${y + 20}" r="8" fill="${c1}" ${CL(2.5)}/>`,
  dragonfly: (x, y) => [[-22, -70, -30], [-8, -76, -62]].map(([dx, dy, r]) => `<ellipse cx="${x + dx}" cy="${y + dy / 2 + 10}" rx="16" ry="62" fill="#d8f4ff" opacity=".75" ${CL(3)} transform="rotate(${r} ${x} ${y})"/>`).join("") +
    `<path d="M${x},${y} l-40,-60 M${x},${y} l-70,-34" ${CL(2)} opacity=".35"/>`,
  feather: (x, y, c1) => `<path d="M${x + 10},${y + 12} Q${x - 10},${y - 92} ${x - 50},${y - 100} Q${x - 52},${y - 80} ${x - 70},${y - 74} Q${x - 70},${y - 52} ${x - 90},${y - 46} Q${x - 84},${y - 20} ${x - 104},${y - 12} Q${x - 60},${y + 20} ${x + 10},${y + 12}Z" fill="#fff" ${CL()}/>
    <path d="M${x - 2},${y - 40} Q${x - 30},${y - 30} ${x - 60},${y - 30} M${x + 2},${y - 10} Q${x - 40},${y - 4} ${x - 74},${y - 2}" fill="none" stroke="${c1}" stroke-width="5" stroke-linecap="round" opacity=".7"/>`,
  rainbow: (x, y) => ["#9b6bdf", "#4a90e2", "#6cc04a", "#ffd54a", "#ff9a3c", "#e04848"].map((c, i) => `<path d="M0,8 C-20,-24 -21,-${72 + i * 6} 0,-${92 + i * 6} C21,-${72 + i * 6} 20,-24 0,8Z" fill="${c}" ${CL()} transform="translate(${x + 4} ${y + 10}) rotate(${-84 + i * 14})"/>`).join(""),   // a fan of feathers, one of each colour
  jetpack: (x, y) => `<rect x="${x - 34}" y="${y - 30}" width="44" height="56" rx="12" fill="#9aa3b5" ${CL()}/><rect x="${x - 26}" y="${y - 22}" width="12" height="18" rx="4" fill="#e04858" ${CL(2.5)}/>
    <path d="M${x - 30},${y + 26} h14 l-3,12 h-8Z M${x - 10},${y + 26} h14 l-3,12 h-8Z" fill="#5a6078" ${CL(3)}/>
    <path class="flame" d="M${x - 28},${y + 38} Q${x - 23},${y + 74} ${x - 18},${y + 38}Z M${x - 8},${y + 38} Q${x - 3},${y + 74} ${x + 2},${y + 38}Z" fill="#ffb02e"/>`,
};

// A whole creature, as an <svg>. view: the part of the board to show (the stage shows all of it).
function critterArt(p, view = "0 0 400 360") {
  const B = CBODY[p.cbody] || CBODY.round, H = CHEAD[p.chead] || CHEAD.axolotl, id = "cr" + (++critN);
  const c1 = CCOL[p.ccol]?.[0] || "#ff8fb8", c2 = CCOL[p.ccol2]?.[0] || "#ffd54a";
  const [nx, ny] = B.neck, [tx, ty] = B.tail, [bx, by] = B.back, tp = [nx + H.top[0], ny + H.top[1]];
  const wings = CWINGS[p.cwings] || CWINGS.none, tail = CTAIL[p.ctail] || CTAIL.none, legs = CLEGS[p.clegs] || CLEGS.chicken;
  return `<svg viewBox="${view}" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg"><defs><clipPath id="${id}"><path d="${B.d}"/></clipPath></defs>` +
    `<ellipse cx="200" cy="${GROUND}" rx="${p.clegs === "hover" ? 70 : 110}" ry="12" fill="#0003"/>` +
    (p.cwings !== "jetpack" ? `<g class="wing" style="transform-origin:${bx}px ${by}px">${wings(bx, by, c1, c2)}</g>` : "") +
    (p.ctail === "peacock" ? tail(tx, ty, c1, c2) : "") +
    `<g${p.clegs === "hover" ? ' class="hovering"' : ""}>` + legs(B.hips, x => legTop(B, x), c1, c2) +
    (p.ctail !== "peacock" ? tail(tx, ty, c1, c2) : "") +
    `<path d="${B.d}" fill="${c1}"/><g clip-path="url(#${id})">${B.inner(c2)}${(CPATTERN[p.cpattern] || CPATTERN.plain)(c2)}</g><path d="${B.d}" fill="none" ${CL()}/>` +
    (p.cwings === "jetpack" ? `<g clip-path="url(#${id})"><path d="M${bx - 48},${by - 30} Q${bx - 60},${by + 60} ${bx - 44},${by + 160} M${bx - 16},${by - 30} Q${bx - 4},${by + 60} ${bx - 18},${by + 160}" stroke="#2a2550" stroke-width="15" fill="none"/><path d="M${bx - 48},${by - 30} Q${bx - 60},${by + 60} ${bx - 44},${by + 160} M${bx - 16},${by - 30} Q${bx - 4},${by + 60} ${bx - 18},${by + 160}" stroke="#7a5236" stroke-width="8" fill="none"/></g>` + wings(bx - 20, by + 16, c1, c2) : "") + H.draw(nx, ny, c1, c2) + (CTOP[p.ctop] || CTOP.none)(tp[0], tp[1], c2) + `</g></svg>`;
}
// How far each head and topper reaches from where it's drawn (measured), for framing their buttons.
const HEAD_BOX = { axolotl: [-47, -61, 92, 30], platypus: [-6, -46, 121, 26], angler: [-26, -88, 130, 37], owl: [-18, -80, 70, 18],
  chameleon: [-24, -64, 88, 23], shark: [-28, -40, 114, 30], eyeball: [-12, -74, 84, 22], alien: [-6, -80, 78, 20] };
const TOP_BOX = { none: [0, 0, 0, 0], narwhal: [-8, -72, 40, 6], antlers: [-36, -64, 36, 4], antennae: [-38, -50, 38, 4], fin: [-28, -41, 26, 10],
  crystals: [-33, -34, 34, 8], propeller: [-30, -32, 30, 8] };
// The option buttons: the creature with that one choice changed, and the part's name underneath.
function critterThumb(k, v) {
  if (k === "ccol" || k === "ccol2") return `<span class="athumb">${critterArt({ ...save.pick, [k]: v })}</span><span class="scenename">${CCOL[v][1]}</span>`;
  // Heads and what's on them are shown close up, framed round the head and its topper with a little room to spare.
  const [nx, ny] = (CBODY[save.pick.cbody] || CBODY.round).neck, p = { ...save.pick, [k]: v };
  let close;
  if (k === "chead" || k === "ctop") {
    const H = CHEAD[p.chead] || CHEAD.axolotl, [x1, y1, x2, y2] = HEAD_BOX[p.chead] || HEAD_BOX.axolotl, [a1, b1, a2, b2] = TOP_BOX[p.ctop] || TOP_BOX.none;
    const l = Math.min(x1, H.top[0] + a1) - 22, r = Math.max(x2, H.top[0] + a2) + 10, t = Math.min(y1, H.top[1] + b1) - 10, b = y2 + 12;
    const w = Math.max(r - l, (b - t) * 76 / 70), h = w * 70 / 76, cx = nx + (l + r) / 2, cy = ny + (t + b) / 2;
    close = `${cx - w / 2} ${cy - h / 2} ${w} ${h}`;
  }
  return `<span class="athumb">${critterArt({ ...save.pick, [k]: v }, close)}</span><span class="scenename">${CRIT_NAME[v] || v}</span>`;
}

// The lab behind: white tiles, a window, shelves of test tubes, a DNA poster and a round platform the creature stands on.
// A DNA double helix seen from the side: two strands half a turn apart, with
// rungs between them. Parts of a strand behind the other are drawn fainter.
function helixArt(cx, top, h, amp, turns, colA, colB, rung, sw = 4) {
  const n = Math.round(turns * 24), pt = (i, s) => { const a = i / n * turns * Math.PI * 2 + s;
    return [cx + Math.sin(a) * amp, top + i / n * h, Math.cos(a)]; };
  let back = "", front = "", rungs = "";
  for (let i = 0; i < n; i++) for (const [s, col] of [[0, colA], [Math.PI, colB]]) {
    const [x1, y1, z] = pt(i, s), [x2, y2] = pt(i + 1, s);
    const seg = `<path d="M${x1.toFixed(1)},${y1.toFixed(1)} L${x2.toFixed(1)},${y2.toFixed(1)}" stroke="${col}" stroke-width="${sw}" stroke-linecap="round"`;
    if (z >= 0) front += seg + "/>"; else back += seg + ` opacity=".45"/>`;
  }
  for (let i = 2; i < n; i += 4) { const [x1, y] = pt(i, 0), [x2] = pt(i, Math.PI);
    if (Math.abs(x1 - x2) > amp * .3) rungs += `<path d="M${x1.toFixed(1)},${y.toFixed(1)} H${x2.toFixed(1)}" stroke="${rung}" stroke-width="${sw * .7}" stroke-linecap="round"/>`; }
  return back + rungs + front;
}

const LAB_ART = (() => {
  const tube = (x, y, c) => `<rect x="${x}" y="${y}" width="12" height="40" rx="6" fill="#ffffffa0" stroke="#2a2550" stroke-width="2"/><rect x="${x + 1}" y="${y + 18}" width="10" height="21" rx="5" fill="${c}"/>`;
  const flask = (x, y, c) => `<path d="M${x + 8},${y} h12 v18 l14,26 q2,6 -6,6 h-28 q-8,0 -6,-6 l14,-26Z" fill="#ffffffa0" stroke="#2a2550" stroke-width="2"/><path d="M${x - 2},${y + 34} h32 l4,8 q2,6 -6,6 h-28 q-8,0 -6,-6Z" fill="${c}"/>`;
  return `<rect width="560" height="480" fill="#e6f1f2"/>
    ${bits(14, i => `<path d="M${i * 40},0 V340" stroke="#d2e2e4" stroke-width="2"/>`)}${bits(9, i => `<path d="M0,${i * 40} H560" stroke="#d2e2e4" stroke-width="2"/>`)}
    <rect x="30" y="40" width="130" height="110" rx="10" fill="#1b2a4a" stroke="#2a2550" stroke-width="4"/>
    ${helixArt(95, 56, 76, 20, 1.5, "#2ee6c5", "#7ab8ff", "#ff8fb8", 4)}
    <text x="95" y="146" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="11" font-weight="800" fill="#9fdfe0">DNA</text>
    <rect x="360" y="100" width="180" height="10" fill="#9aa3b5" stroke="#2a2550" stroke-width="2"/>
    ${tube(370, 60, "#6cc04a")}${tube(390, 60, "#ff8fb8")}${tube(410, 60, "#4a90e2")}${flask(440, 52, "#ffd54a")}${flask(490, 52, "#9b6bdf")}
    <rect x="360" y="190" width="180" height="10" fill="#9aa3b5" stroke="#2a2550" stroke-width="2"/>
    ${flask(372, 142, "#2ec4b6")}${tube(420, 150, "#e04848")}${tube(440, 150, "#ffd54a")}${flask(470, 142, "#ff9a3c")}
    <rect y="340" width="560" height="140" fill="#c9d6dc"/><rect y="340" width="560" height="6" fill="#aebcc4"/>
    <ellipse cx="280" cy="438" rx="200" ry="30" fill="#5a6078" stroke="#2a2550" stroke-width="4"/><ellipse cx="280" cy="430" rx="200" ry="30" fill="#9aa3b5" stroke="#2a2550" stroke-width="4"/>
    <ellipse cx="280" cy="430" rx="170" ry="22" fill="none" stroke="#2ee6c5" stroke-width="4" stroke-dasharray="14 10"/>`;
})();
const LAB_BG = `url('data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 480" width="560" height="480">${LAB_ART}</svg>`)}') center / cover no-repeat`;

// The stage: the creature being made, standing on the platform (its ground on the platform at y = 430).
function drawLab() {
  const K = kind();
  $("stage").style.background = LAB_BG;
  $("nametag").textContent = save[K.ed] >= 0 ? K.list[save[K.ed]].name : "New creature";
  const k = 1.2;
  $("lab").innerHTML = `<div class="critter" style="left:${280 - 200 * k}px;top:${430 - GROUND * k}px;width:${400 * k}px;height:${360 * k}px">${critterArt(save.pick)}</div>`;
}
