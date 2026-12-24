// The Droid Factory, on Sun Side of the space map (space.js): area "Droids", where you build a robot. Saved like the
// Alien Spaceship's aliens, in save.droids. A droid is drawn front-on on a 400 × 480 board, middle x = 200, feet at
// y = 450: legs from the hips (y = 360) down, a body above them, a neck, a head with eyes and a mouth on its face,
// something on top, arms out to the sides (drawn for the right and mirrored), a chest panel, and an extra.
// Its own names start with dr/DR, to keep clear of other files'.
save.droids = save.droids || [];
if (save.editingDroid == null || !save.droids[save.editingDroid]) save.editingDroid = -1;
for (const a of save.droids) for (const k of DROIDSLOTS) if (!SLOTS[k][0].includes(a.pick[k])) a.pick[k] = DEFAULT[k];

const DRCOL = { silver: ["#c9d1dc", "Silver"], steel: ["#7f8a9c", "Steel"], gold: ["#f0c040", "Gold"], copper: ["#d9844a", "Copper"],
  red: ["#e85a5a", "Red"], blue: ["#5a9cf0", "Blue"], green: ["#5cc46a", "Green"], orange: ["#ff9a3c", "Orange"],
  yellow: ["#ffd84a", "Yellow"], white: ["#f2f4f8", "White"], black: ["#4a4860", "Black"], purple: ["#a07be8", "Purple"] };
const DRGLOW = { cyan: ["#4ff0ff", "Cyan"], green: ["#5cff7a", "Green"], red: ["#ff4a4a", "Red"], yellow: ["#ffe14a", "Yellow"],
  pink: ["#ff6ad5", "Pink"], purple: ["#b77bff", "Purple"], white: ["#ffffff", "White"], orange: ["#ffa040", "Orange"] };
const DR_NAME = { box: "Box", dome: "Dome", tv: "Telly", can: "Tin can", bug: "Bug", lenses: "Lenses", visor: "Visor", cyclops: "One eye",
  pixel: "Pixel eyes", goggles: "Goggles", grille: "Grille", speaker: "Speaker", smile: "Smile", teeth: "Zip", none: "None",
  antenna: "Antenna", siren: "Siren", propeller: "Propeller", dish: "Dish", bolts: "Ear bolts", barrel: "Barrel", ball: "Ball",
  tank: "Tank", slim: "Slim", dials: "Dials", heart: "Heart", core: "Power core", buttons: "Buttons", vent: "Vents", hands: "Hands",
  pincers: "Pincers", drills: "Drills", springs: "Springs", blasters: "Blasters", legs: "Legs", tracks: "Tracks", wheel: "Wheel",
  hover: "Hover", jetpack: "Jetpack", tophat: "Top hat", bowtie: "Bow tie", toolbelt: "Tool belt", cape: "Cape" };
const DO = "#1b1640", DW = `stroke="${DO}" stroke-width="5" stroke-linejoin="round"`, DW3 = `stroke="${DO}" stroke-width="3" stroke-linejoin="round"`;
const drMirror = s => s + `<g transform="translate(400 0) scale(-1 1)">${s}</g>`;
const DR_HIP = 360;

// Each body: its outline, the top (where the neck goes), where the arms join (arm: x from the middle, y) and the
// chest panel's middle (chest y).
const DRBODY = {
  box:    { d: "M118,226 H282 V360 H118 Z", top: 226, arm: [82, 252], chest: 290 },
  barrel: { d: "M134,232 Q200,212 266,232 V352 Q200,372 134,352 Z", top: 222, arm: [66, 256], chest: 292 },
  ball:   { d: "M126,292 A74,74 0 1 1 274,292 A74,74 0 1 1 126,292 Z", top: 220, arm: [72, 276], chest: 292 },
  tank:   { d: "M136,226 H264 L298,360 H102 Z", top: 226, arm: [66, 250], chest: 296 },
  slim:   { d: "M152,214 H248 V360 H152 Z", top: 214, arm: [48, 238], chest: 270 },
};
// Each head, given its bottom hb: its art, where the eyes go (fy), the mouth (my), the top and its half width (w).
const DRHEAD = {
  box:  hb => ({ d: `M130,${hb - 110} H270 V${hb} H130 Z`, fy: hb - 66, my: hb - 30, top: hb - 110, w: 70 }),
  dome: hb => ({ d: `M126,${hb} V${hb - 52} A74,74 0 0 1 274,${hb - 52} V${hb} Z`, fy: hb - 62, my: hb - 26, top: hb - 126, w: 74 }),
  tv:   hb => ({ d: `M118,${hb - 106} H282 V${hb} H118 Z`, screen: [134, hb - 94, 132, 80], fy: hb - 64, my: hb - 32, top: hb - 106, w: 82 }),
  can:  hb => ({ d: `M148,${hb} V${hb - 128} A52,14 0 0 1 252,${hb - 128} V${hb} Z`, fy: hb - 80, my: hb - 36, top: hb - 140, w: 52 }),
  bug:  hb => ({ d: `M104,${hb - 40} Q104,${hb - 84} 200,${hb - 84} Q296,${hb - 84} 296,${hb - 40} Q296,${hb} 200,${hb} Q104,${hb} 104,${hb - 40} Z`, fy: hb - 50, my: hb - 20, top: hb - 84, w: 96 }),
};
// Eyes at the face's middle (y f), in the lights colour g.
const DREYES = {
  lenses: (f, g) => [166, 234].map(x => `<circle cx="${x}" cy="${f}" r="18" fill="#2a2d3a" ${DW3}/><circle cx="${x}" cy="${f}" r="10" fill="${g}" class="drglow"/><circle cx="${x - 4}" cy="${f - 4}" r="3.5" fill="#fff"/>`).join(""),
  visor: (f, g) => `<rect x="138" y="${f - 14}" width="124" height="28" rx="14" fill="#2a2d3a" ${DW3}/><rect x="146" y="${f - 6}" width="34" height="12" rx="6" fill="${g}" class="drscan"/>`,
  cyclops: (f, g) => `<circle cx="200" cy="${f}" r="30" fill="#2a2d3a" ${DW3}/><circle cx="200" cy="${f}" r="18" fill="${g}" class="drglow"/><circle cx="200" cy="${f}" r="7" fill="#1d1b26"/><circle cx="192" cy="${f - 8}" r="4" fill="#fff"/>`,
  pixel: (f, g) => `<rect x="140" y="${f - 24}" width="120" height="48" rx="6" fill="#1d2030" ${DW3}/>` + [160, 214].map(x =>
    [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2], [1, 2]].map(([i, j]) => `<rect x="${x + i * 12}" y="${f - 18 + j * 12}" width="10" height="10" fill="${g}"/>`).join("")).join("") +
    `<g class="drblinkeye"><rect x="140" y="${f - 24}" width="120" height="48" rx="6" fill="#1d2030"/><path d="M158,${f} h26 M212,${f} h26" stroke="${g}" stroke-width="5"/></g>`,
  goggles: (f, g) => `<path d="M100,${f} H300" stroke="#3a3550" stroke-width="10"/>` + [164, 236].map(x => `<circle cx="${x}" cy="${f}" r="24" fill="#9aa3b2" ${DW3}/><circle cx="${x}" cy="${f}" r="15" fill="${g}" opacity=".85" class="drglow"/><path d="M${x - 8},${f - 6} l6,-5" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`).join(""),
};
const DRMOUTH = {
  grille: (m, g) => `<rect x="168" y="${m - 9}" width="64" height="18" rx="4" fill="#2a2d3a" ${DW3}/>` + [180, 192, 204, 216].map(x => `<path d="M${x},${m - 6} V${m + 6}" stroke="#7f8a9c" stroke-width="3"/>`).join(""),
  speaker: (m, g) => `<circle cx="200" cy="${m}" r="13" fill="#2a2d3a" ${DW3}/><circle cx="200" cy="${m}" r="8" fill="none" stroke="#7f8a9c" stroke-width="2"/><circle cx="200" cy="${m}" r="3" fill="#7f8a9c"/>`,
  smile: (m, g) => `<path d="M174,${m - 6} Q200,${m + 14} 226,${m - 6}" stroke="${g}" stroke-width="6" fill="none" stroke-linecap="round" class="drglow"/>`,
  teeth: (m, g) => `<rect x="166" y="${m - 10}" width="68" height="20" rx="4" fill="#fff" ${DW3}/><path d="M166,${m} L174,${m - 8} L182,${m + 8} L190,${m - 8} L198,${m + 8} L206,${m - 8} L214,${m + 8} L222,${m - 8} L230,${m + 8} L234,${m}" stroke="${DO}" stroke-width="2.5" fill="none"/>`,
  none: () => "",
};
// On top of the head (t is the top, w the head's half width, f the eyes' y).
const DRTOP = {
  none: () => "",
  antenna: (t, w, f, c, g) => `<path d="M200,${t} V${t - 46}" stroke="#7f8a9c" stroke-width="5"/><circle cx="200" cy="${t - 52}" r="10" fill="${g}" ${DW3} class="drblink"/>`,
  siren: (t, w, f, c, g) => `<rect x="184" y="${t - 8}" width="32" height="10" fill="#7f8a9c" ${DW3}/><path d="M186,${t - 8} V${t - 26} A14,14 0 0 1 214,${t - 26} V${t - 8} Z" fill="${g}" ${DW3} class="drblink"/>
    <g class="drsiren" style="transform-origin:200px ${t - 22}px"><path d="M200,${t - 22} L260,${t - 40} L260,${t - 4} Z" fill="${g}" opacity=".3"/></g>`,
  propeller: (t, w, f, c, g) => `<path d="M200,${t} V${t - 30}" stroke="#7f8a9c" stroke-width="6"/><g class="drprop" style="transform-origin:200px ${t - 32}px"><ellipse cx="200" cy="${t - 32}" rx="54" ry="8" fill="${c}" ${DW3}/></g><circle cx="200" cy="${t - 32}" r="6" fill="${g}" ${DW3}/>`,
  dish: (t, w, f, c, g) => `<path d="M200,${t} V${t - 22}" stroke="#7f8a9c" stroke-width="5"/><path d="M166,${t - 46} A38,30 0 0 0 234,${t - 46} Z" fill="#dfe5ee" ${DW3} transform="rotate(-18 200 ${t - 30})"/><circle cx="196" cy="${t - 46}" r="5" fill="${g}" class="drblink"/>`,
  bolts: (t, w, f, c, g) => drMirror(`<rect x="${200 + w}" y="${f - 12}" width="16" height="24" rx="3" fill="#9aa3b2" ${DW3}/><circle cx="${200 + w + 22}" cy="${f}" r="8" fill="#9aa3b2" ${DW3}/>
    <path d="M${200 + w + 34},${f - 18} l8,10 l-8,4 l10,12" stroke="${g}" stroke-width="3" fill="none" class="drblink"/>`),
};
// The chest panel at (200, y), lights colour g.
const DRCHEST = {
  dials: (y, g) => `<rect x="160" y="${y - 26}" width="80" height="52" rx="8" fill="#2a2d3a" ${DW3}/>` + [180, 220].map((x, i) => `<circle cx="${x}" cy="${y}" r="14" fill="#f2f4f8" ${DW3}/><path d="M${x},${y} l${i ? 8 : -6},-9" stroke="#e85a5a" stroke-width="3" stroke-linecap="round" class="drneedle" style="transform-origin:${x}px ${y}px;animation-delay:${i * .4}s"/>`).join(""),
  heart: (y, g) => `<rect x="164" y="${y - 26}" width="72" height="52" rx="8" fill="#1d2030" ${DW3}/><path d="M200,${y + 14} C172,${y - 4} 182,${y - 24} 200,${y - 10} C218,${y - 24} 228,${y - 4} 200,${y + 14} Z" fill="${g}" class="drbeat" style="transform-origin:200px ${y}px"/>`,
  core: (y, g) => `<circle cx="200" cy="${y}" r="30" fill="#2a2d3a" ${DW3}/><circle cx="200" cy="${y}" r="20" fill="${g}" opacity=".5" class="drbeat" style="transform-origin:200px ${y}px"/><circle cx="200" cy="${y}" r="10" fill="#fff"/>`,
  buttons: (y, g) => `<rect x="158" y="${y - 26}" width="84" height="52" rx="8" fill="#2a2d3a" ${DW3}/>` + ["#ff4a4a", "#ffe14a", g, "#5cff7a", "#5a9cf0", "#ff6ad5"].map((b, i) =>
    `<circle cx="${174 + (i % 3) * 26}" cy="${y - 10 + Math.floor(i / 3) * 22}" r="8" fill="${b}" ${DW3} class="drblink" style="animation-delay:${i * .23}s"/>`).join(""),
  vent: (y, g) => `<rect x="160" y="${y - 24}" width="80" height="48" rx="8" fill="#2a2d3a" ${DW3}/>` + [0, 1, 2, 3].map(i => `<rect x="168" y="${y - 18 + i * 10}" width="64" height="5" rx="2" fill="#7f8a9c"/>`).join(""),
  none: () => "",
};
// The right arm from its shoulder (sx, sy); the left is mirrored.
const drTube = (x, y, h, c) => `<rect x="${x - 10}" y="${y}" width="20" height="${h}" rx="9" fill="${c}" ${DW}/>` + [1, 2].map(i => `<path d="M${x - 10},${y + h * i / 3} h20" stroke="${DO}" stroke-width="3"/>`).join("");
const DRARMS = {
  hands: (sx, sy, c) => drTube(sx + 16, sy, 74, c) + `<rect x="${sx + 2}" y="${sy + 70}" width="28" height="24" rx="6" fill="${shade(c, .82)}" ${DW}/><path d="M${sx + 9},${sy + 94} v10 M${sx + 16},${sy + 94} v12 M${sx + 23},${sy + 94} v10" stroke="${DO}" stroke-width="6" stroke-linecap="round"/>`,
  pincers: (sx, sy, c) => drTube(sx + 16, sy, 74, c) + `<path d="M${sx + 16},${sy + 72} q-22,10 -14,34 M${sx + 16},${sy + 72} q22,10 14,34" stroke="${DO}" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M${sx + 16},${sy + 72} q-22,10 -14,34 M${sx + 16},${sy + 72} q22,10 14,34" stroke="${shade(c, .82)}" stroke-width="7" fill="none" stroke-linecap="round"/>`,
  drills: (sx, sy, c) => drTube(sx + 16, sy, 66, c) + `<g class="drdrill" style="transform-origin:${sx + 16}px ${sy + 90}px"><path d="M${sx + 2},${sy + 66} H${sx + 30} L${sx + 16},${sy + 118} Z" fill="#c9d1dc" ${DW}/><path d="M${sx + 6},${sy + 78} L${sx + 26},${sy + 72} M${sx + 9},${sy + 92} L${sx + 23},${sy + 86} M${sx + 12},${sy + 104} L${sx + 20},${sy + 100}" stroke="${DO}" stroke-width="3"/></g>`,
  springs: (sx, sy, c) => `<path d="M${sx + 16},${sy} ${Array.from({ length: 7 }, (_, i) => `L${sx + (i % 2 ? 4 : 28)},${sy + 8 + i * 11}`).join(" ")} L${sx + 16},${sy + 86}" stroke="${DO}" stroke-width="10" fill="none" stroke-linejoin="round"/>
    <path d="M${sx + 16},${sy} ${Array.from({ length: 7 }, (_, i) => `L${sx + (i % 2 ? 4 : 28)},${sy + 8 + i * 11}`).join(" ")} L${sx + 16},${sy + 86}" stroke="#c9d1dc" stroke-width="5" fill="none" stroke-linejoin="round"/><circle cx="${sx + 16}" cy="${sy + 96}" r="14" fill="${c}" ${DW}/>`,
  blasters: (sx, sy, c, g) => drTube(sx + 16, sy, 52, c) + `<rect x="${sx}" y="${sy + 48}" width="32" height="44" rx="6" fill="#4a4860" ${DW}/><rect x="${sx + 6}" y="${sy + 90}" width="20" height="10" fill="#2a2d3a" ${DW3}/><circle cx="${sx + 16}" cy="${sy + 104}" r="6" fill="${g}" class="drblink"/>`,
  none: () => "",
};
// Legs from the hips (y = 360) to the ground (y = 450).
const DRLEGS = {
  legs: (c, g) => drMirror(`<rect x="148" y="350" width="30" height="80" rx="6" fill="${shade(c, .82)}" ${DW}/><path d="M148,390 h30" stroke="${DO}" stroke-width="4"/><rect x="134" y="428" width="50" height="22" rx="6" fill="#4a4860" ${DW}/>`),
  // One tank track across the bottom: a rubber belt with treads running round it, and five wheels spaced evenly inside.
  tracks: (c, g) => `<rect x="178" y="350" width="44" height="46" fill="${shade(c, .82)}" ${DW}/><rect x="104" y="392" width="192" height="60" rx="30" fill="#2a2838" ${DW}/>
    <rect x="104" y="392" width="192" height="60" rx="30" fill="none" stroke="#5a5870" stroke-width="6" stroke-dasharray="8 7" class="drtread"/>
    <rect x="114" y="402" width="172" height="40" rx="20" fill="#4a4860"/>` +
    [134, 167, 200, 233, 266].map(x => `<g class="drwheel" style="transform-origin:${x}px 422px"><circle cx="${x}" cy="422" r="15" fill="#9aa3b2" ${DW3}/><path d="M${x - 9},422 H${x + 9} M${x},413 V431" stroke="${DO}" stroke-width="3"/></g>`).join(""),
  wheel: (c, g) => `<path d="M170,352 L184,406 M230,352 L216,406" stroke="${DO}" stroke-width="14" stroke-linecap="round"/><path d="M170,352 L184,406 M230,352 L216,406" stroke="${shade(c, .82)}" stroke-width="7" stroke-linecap="round"/>
    <g class="drwheel" style="transform-origin:200px 406px"><circle cx="200" cy="406" r="44" fill="#3a3850" ${DW}/><circle cx="200" cy="406" r="26" fill="#9aa3b2" ${DW3}/><path d="M174,406 H226 M200,380 V432" stroke="${DO}" stroke-width="4"/></g>`,
  hover: (c, g) => `<ellipse cx="200" cy="446" rx="60" ry="10" fill="${g}" opacity=".35" class="drglow"/><path d="M160,350 L148,384 H252 L240,350 Z" fill="${shade(c, .82)}" ${DW}/><ellipse cx="200" cy="388" rx="64" ry="14" fill="#4a4860" ${DW}/>
    <path d="M164,400 L176,436 M200,402 V440 M236,400 L224,436" stroke="${g}" stroke-width="6" stroke-linecap="round" opacity=".7" class="drblink"/>`,
  springs: (c, g) => drMirror(`<path d="M163,352 ${Array.from({ length: 6 }, (_, i) => `L${i % 2 ? 150 : 176},${362 + i * 11}`).join(" ")} L163,428" stroke="${DO}" stroke-width="10" fill="none" stroke-linejoin="round"/>
    <path d="M163,352 ${Array.from({ length: 6 }, (_, i) => `L${i % 2 ? 150 : 176},${362 + i * 11}`).join(" ")} L163,428" stroke="#c9d1dc" stroke-width="5" fill="none" stroke-linejoin="round"/><rect x="138" y="428" width="50" height="20" rx="8" fill="#4a4860" ${DW}/>`),
};
// Extras: some behind the droid (behind: true), the rest in front.
const DREXTRA = {
  none: { art: () => "" },
  // Two tanks on its back: they stick up past the shoulders and out at the sides, with flames under them.
  jetpack: { behind: true, art: (B, H, c, g) => { const x = 200 - Math.max(B.arm[0] + 6, 70) - 18, y = B.top - 40, e = Math.min(340, B.top + 112);
    return drMirror(`<rect x="${x}" y="${y}" width="36" height="${e - y}" rx="16" fill="#e85a5a" ${DW}/><path d="M${x + 6},${y + 14} V${e - 10}" stroke="#fff" stroke-width="5" opacity=".45" stroke-linecap="round"/>
      <rect x="${x + 2}" y="${y + 30}" width="32" height="10" fill="#9aa3b2" ${DW3}/><path d="M${x + 6},${e} h24 l-4,14 h-16 Z" fill="#4a4860" ${DW3}/>
      <path d="M${x + 8},${e + 14} Q${x + 18},${e + 84} ${x + 28},${e + 14} Z" fill="#ffa040" class="drflame"/><path d="M${x + 12},${e + 14} Q${x + 18},${e + 50} ${x + 24},${e + 14} Z" fill="#fff3a0" class="drflame"/>`); } },
  cape: { behind: true, art: (B, H, c, g) => `<path d="M${200 - B.arm[0] + 10},${B.top + 6} L${200 - B.arm[0] - 30},430 Q200,448 ${200 + B.arm[0] + 30},430 L${200 + B.arm[0] - 10},${B.top + 6} Z" fill="#c03a5a" ${DW}/>` },
  tophat: { art: (B, H) => `<rect x="146" y="${H.top - 10}" width="108" height="14" rx="5" fill="#2a2840" ${DW}/><rect x="162" y="${H.top - 76}" width="76" height="68" rx="4" fill="#2a2840" ${DW}/><rect x="162" y="${H.top - 28}" width="76" height="12" fill="#e85a5a"/>` },
  bowtie: { art: (B, H, c, g) => `<path d="M200,${B.top - 2} L172,${B.top - 16} V${B.top + 14} Z M200,${B.top - 2} L228,${B.top - 16} V${B.top + 14} Z" fill="#e85a5a" ${DW3}/><circle cx="200" cy="${B.top - 2}" r="7" fill="#c03a3a" ${DW3}/>` },
  toolbelt: { art: (B, H, c, g) => `<rect x="${B.d.includes("298") ? 108 : 120}" y="338" width="${B.d.includes("298") ? 184 : 160}" height="18" fill="#8a5a2a" ${DW3}/><rect x="190" y="336" width="20" height="22" rx="3" fill="#f0c040" ${DW3}/>
    <path d="M150,356 V380 M146,356 h8" stroke="#9aa3b2" stroke-width="6" stroke-linecap="round"/><path d="M244,354 v18 a8,8 0 1 0 8,0 v-18" stroke="#9aa3b2" stroke-width="5" fill="none"/>` },
};

// The whole droid. Order: extras behind, legs, arms, body + shine, chest, neck, head, face, top, extras in front.
function droidArt(p, view = "0 0 400 480") {
  const c = DRCOL[p.drcol]?.[0] || DRCOL.silver[0], g = DRGLOW[p.drglow]?.[0] || DRGLOW.cyan[0];
  const B = DRBODY[p.drbody] || DRBODY.box, H = (DRHEAD[p.drhead] || DRHEAD.box)(B.top - 14), X = DREXTRA[p.drextra] || DREXTRA.none;
  const arm = DRARMS[p.drarms] || DRARMS.hands, armArt = drMirror(`<circle cx="${200 + B.arm[0]}" cy="${B.arm[1]}" r="14" fill="#7f8a9c" ${DW}/>` + arm(200 + B.arm[0] - 8, B.arm[1] + 4, c, g));
  const body = `<path d="${B.d}" fill="${c}" ${DW}/><path d="${B.d}" fill="url(#drshine)" opacity=".6"/>` + [[-1, 1], [1, 1]].map(([sx]) => `<circle cx="${200 + sx * (B.arm[0] - 22)}" cy="${B.top + 14}" r="4" fill="${shade(c, .7)}"/>`).join("");
  const head = `<path d="${H.d}" fill="${c}" ${DW}/><path d="${H.d}" fill="url(#drshine)" opacity=".6"/>` + (H.screen ? `<rect x="${H.screen[0]}" y="${H.screen[1]}" width="${H.screen[2]}" height="${H.screen[3]}" rx="10" fill="#1d2030" ${DW3}/>` : "");
  const drawn = (X.behind ? X.art(B, H, c, g) : "") + (DRLEGS[p.drlegs] || DRLEGS.legs)(c, g) + armArt + body + (DRCHEST[p.drchest] || DRCHEST.dials)(B.chest, g) +
    `<rect x="186" y="${B.top - 18}" width="28" height="22" fill="#7f8a9c" ${DW3}/><path d="M186,${B.top - 10} h28" stroke="${DO}" stroke-width="3"/>` +
    head + (DREYES[p.dreyes] || DREYES.lenses)(H.fy, g) + (DRMOUTH[p.drmouth] || DRMOUTH.grille)(H.my, g) + (DRTOP[p.drtop] || DRTOP.antenna)(H.top, H.w, H.fy, c, g) + (X.behind ? "" : X.art(B, H, c, g));
  return `<svg viewBox="${view}" width="100%" height="100%" overflow="visible"><defs><linearGradient id="drshine" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset=".8" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></linearGradient></defs>` +
    `<g class="${p.drlegs === "hover" || p.drextra === "jetpack" ? "drhover" : ""}">${drawn}</g></svg>`;
}
// An option button: the head, face and top close up; everything else the whole droid.
function droidThumb(k, v) {
  const p = { ...save.pick, [k]: v }, B = DRBODY[p.drbody] || DRBODY.box, H = (DRHEAD[p.drhead] || DRHEAD.box)(B.top - 14);
  const close = ["drhead", "dreyes", "drmouth", "drtop"].includes(k) || (k === "drextra" && v === "tophat") ? `60 ${H.top - 80} 280 ${B.top - H.top + 100}`
    : k === "drchest" ? `110 ${B.chest - 70} 180 140` : "20 40 360 430";
  const name = k === "drcol" ? DRCOL[v][1] : k === "drglow" ? DRGLOW[v][1] : DR_NAME[v] || v;
  return `<span class="athumb">${droidArt(p, close)}</span><span class="scenename">${name}</span>`;
}

// Inside the factory: a conveyor belt, robot arms on the ceiling, warning stripes, sparks and gears.
const FACTORY_ART = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 480" width="560" height="480">
  <defs><linearGradient id="fw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a3448"/><stop offset="1" stop-color="#1c2232"/></linearGradient></defs>
  <rect width="560" height="480" fill="url(#fw)"/>
  ${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<rect x="${i * 76 - 8}" y="0" width="60" height="330" fill="#323d54" opacity=".6"/>`).join("")}
  ${[[70, 140, 46], [490, 120, 60], [420, 250, 30]].map(([x, y, r]) => `<g opacity=".35"><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#7f8a9c" stroke-width="${r / 3}" stroke-dasharray="${r / 4} ${r / 5}"/><circle cx="${x}" cy="${y}" r="${r / 3}" fill="#7f8a9c"/></g>`).join("")}
  <rect x="0" y="0" width="560" height="26" fill="#3a3850"/>${Array.from({ length: 16 }, (_, i) => `<path d="M${i * 40 - 20},26 l20,-26 h20 l-20,26 Z" fill="#ffd23f"/>`).join("")}
  <path d="M60,26 V70 L110,110 L96,124 M500,26 V80 L450,120 L464,134" stroke="#7f8a9c" stroke-width="12" fill="none" stroke-linejoin="round"/><circle cx="60" cy="70" r="10" fill="#4a4860"/><circle cx="500" cy="80" r="10" fill="#4a4860"/>
  ${Array.from({ length: 10 }, (_, i) => `<circle cx="${20 + i * 58}" cy="300" r="5" fill="${["#4ff0ff", "#ffd23f", "#ff4a4a"][i % 3]}" class="rblink" style="animation-delay:${(i % 4) * .2}s"/>`).join("")}
  <rect x="0" y="330" width="560" height="150" fill="#3a4660"/><path d="M0,330 H560" stroke="#1b1640" stroke-width="5"/>
  <rect x="40" y="440" width="480" height="30" rx="15" fill="#2a2d3a" stroke="#1b1640" stroke-width="5"/>
  ${Array.from({ length: 12 }, (_, i) => `<circle cx="${60 + i * 40}" cy="455" r="10" fill="#7f8a9c" stroke="#1b1640" stroke-width="3"/>`).join("")}
  <path d="M40,440 H520" stroke="#5a5870" stroke-width="6" stroke-dasharray="14 10"/>
</svg>`;
const FACTORY_BG = `url("data:image/svg+xml,${encodeURIComponent(FACTORY_ART)}") center / cover`;
function drawDroids() {
  const K = kind();
  $("stage").style.background = FACTORY_BG;
  $("nametag").textContent = save[K.ed] >= 0 ? K.list[save[K.ed]].name : "New droid";
  $("droidpad").innerHTML = `<div class="droid" style="left:80px;top:-6px;width:400px;height:480px;transform:scale(.92);transform-origin:200px 446px">${droidArt(save.pick)}</div>`;
}

// --- Aliens and droids visiting the town: the party (party.js) and the house (room.js). Only saved ones, so there's
// nobody to invite until someone has been to space and made one. Both are drawn in a 400 × 480 box, feet at y 450. ---
const FOLK_FEET = 450;
const alienById = id => (save.aliens || []).find(a => a.id === id), droidById = id => (save.droids || []).find(d => d.id === id);
const folkOf = it => it.alienid ? alienById(it.alienid) : it.droidid ? droidById(it.droidid) : it.oldid ? (save.oldies || []).find(o => o.id === it.oldid) : null;
const folkArt = it => it.alienid ? alienArt(folkOf(it).pick) : it.oldid ? odArt(folkOf(it).pick) : droidArt(folkOf(it).pick);
// One drawn at scale z with its feet at (x, y), as a box of its own (class, data and style added by the caller).
const folkInner = (it, z) => `<div style="position:absolute;left:0;top:0;width:400px;height:480px;transform:scale(${z});transform-origin:0 0">${folkArt(it)}</div>`;
// On the 400 × 720 board pets and trolls use (feet at y 690), a bit bigger than drawn, for the Supermarket, the Wedding
// Chapel and the Cinema. stageOf: any pet, troll, alien or droid on that board.
const FOLK_K = 1.12;
const folkPic = (k, p) => k === "alienid" ? alienArt(p) : k === "oldid" ? odArt(p) : droidArt(p);
const folkStage = (k, p) => `<div style="position:absolute;left:${200 - 200 * FOLK_K}px;top:${690 - FOLK_FEET * FOLK_K}px;width:400px;height:480px;transform:scale(${FOLK_K});transform-origin:0 0">${folkPic(k, p)}</div>`;
const folkMini = (k, p) => `<div style="position:absolute;inset:5%">${folkPic(k, p)}</div>`;
const stageOf = (k, p) => k === "petid" ? petStage(p) : k === "monid" ? monsterStage(p) : folkStage(k, p);
// Where things are on one: the top of the head, how wide a veil's band is there and how far it drops at the ends, the
// mouth, where a bow tie goes, and how wide the body is (from the middle).
function folkSpots(k, p) {
  if (k === "oldid") return odSpots(p);
  if (k === "alienid") { const B = ALBODY[p.albody] || ALBODY.blob, m = mouthY(B, p);
    return { top: B.top, w: { bean: 42, brainy: 62 }[p.albody] || 52, drop: 22, mouth: m, tie: Math.min(m + 40, 360), side: B.arm[0] }; }
  const B = DRBODY[p.drbody] || DRBODY.box, H = (DRHEAD[p.drhead] || DRHEAD.box)(B.top - 14), round = p.drhead === "dome";
  return { top: H.top, w: Math.min(H.w - 6, 62), drop: round ? 26 : 8, mouth: H.my, tie: B.top - 6, side: B.arm[0] };
}
// In a wedding veil and bow tie, laid into its own drawing (inside the part that bobs, so they bob too).
function dressFolk(html, k, p, fit = {}) {
  if (fit.head !== "veil" && fit.body !== "bowtie") return html;
  const F = folkSpots(k, p), veil = fit.head === "veil", a = [200 - F.w, F.top + F.drop], b = [200 + F.w, F.top + F.drop], c = [200, F.top - 8 - F.drop];
  const back = veil ? `<path d="M${a} Q${200 - F.side - 70},${F.top + 110} ${200 - F.side - 56},420 L${200 + F.side + 56},420 Q${200 + F.side + 70},${F.top + 110} ${b} Q${c} ${a}Z" fill="#fff" opacity=".6" stroke="#dfe2f0" stroke-width="3"/>` : "";
  const front = (veil ? pearls(`M${a} Q${c} ${b}`, quadPts(a, c, b, 7), 6) + flower(200, F.top - 8, 8, "#ffb3cd") : "") + (fit.body === "bowtie" ? bowTie(200, F.tie, 64) : "");
  return html.replace(/<g class="(?:alhover|drhover|)">/, s => s + back).replace(/<\/g>\s*<\/svg>(?![\s\S]*<\/svg>)/, front + "</g></svg>");
}
