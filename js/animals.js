// The animals, drawn in SVG shapes like the people. Each one is drawn side-on, facing right, in a 200 x 200 box with
// the middle of its feet at (100, 190). animalArt(name, colour, flip) gives the <svg>; flip makes it face left.
// Colour: "natural" uses the animal's own coat colour (main, the first value in ANIMAL); any other colour replaces the
// coat and keeps the tummy, muzzle and markings; "rainbow" gives a rainbow coat.
const PTINT = { blue: "#3b82f6", green: "#3fb95a", purple: "#8b5cf6", red: "#e04848", gold: "#f2c84b" };
const K = "#2b2b30";   // near-black, for noses, hooves and stripes
let animalId = 0;

// Little drawing helpers. o is the outline (stroke) attributes for the coat colour.
const aEye = (x, y, r = 5) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 1.15}" fill="#1d1b26"/><circle cx="${x - r * .3}" cy="${y - r * .4}" r="${r * .38}" fill="#fff"/>`;
const aLeg = (x, y, w, h, fill, o) => `<rect x="${x - w / 2}" y="${y}" width="${w}" height="${h}" rx="${w / 2}" fill="${fill}" ${o}/>`;
const aTube = (d, w, fill, line) => `<path d="${d}" stroke="${line}" stroke-width="${w + 6}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${fill}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
const aEll = (cx, cy, rx, ry, fill, o = "", rot = 0) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" ${o}${rot ? ` transform="rotate(${rot} ${cx} ${cy})"` : ""}/>`;
const aCirc = (cx, cy, r, fill, o = "") => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" ${o}/>`;
const aPoly = (pts, fill, o = "") => `<polygon points="${pts}" fill="${fill}" ${o}/>`;
const aPath = (d, fill, o = "") => `<path d="${d}" fill="${fill}" ${o}/>`;
const aLine = (d, stroke, w = 3, extra = "") => `<path d="${d}" stroke="${stroke}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
// A four-legged animal's legs: the far pair (darker) or the near pair, at two x positions.
const legs = (xs, y, w, h, fill, o) => xs.map(x => aLeg(x, y, w, h, fill, o)).join("");

// Horses: the horse, unicorn and zebra share one drawing. mane: its colour; kind: "unicorn" adds a horn, "zebra" stripes.
const horseArt = (mane, kind = "") => ({ a, aD, line, o }) => {
  const stripes = kind === "zebra" ? aLine("M70,92 q-4,18 2,40 M88,88 q-4,20 2,48 M106,90 q-4,18 2,42 M54,100 q-4,14 0,30 M124,96 q-2,12 2,24", K, 5) : "";
  const neckStripes = kind === "zebra" ? aLine("M126,96 l16,6 M132,80 l16,6 M138,64 l14,6", K, 4) : "";
  return legs([68, 118], 122, 13, 68, aD, o) + aPath("M40,104 C22,110 18,142 28,162 C36,146 40,128 48,114Z", mane) +
    aEll(90, 112, 52, 28, a, o) + stripes + legs([56, 106], 122, 14, 68, a, o) +
    [56, 106].map(x => `<rect x="${x - 7}" y="182" width="14" height="8" rx="3" fill="${K}"/>`).join("") +
    aPath("M116,106 L138,52 L162,58 L138,120Z", a, o) + neckStripes +
    aPoly("146,52 148,32 160,50", a, o) + aEll(166, 70, 26, 14, a, o, 35) + aEll(182, 84, 11, 10, kind === "zebra" ? K : aD) + aCirc(186, 86, 2, kind === "zebra" ? "#888" : K) +
    aPath("M136,46 C124,60 116,86 110,106 L122,110 C128,90 136,70 148,54Z", mane) + aEye(162, 64, 4.5) +
    (kind === "unicorn" ? aPoly("150,46 166,10 162,50", "#f2c84b", `stroke="#c9a032" stroke-width="2" stroke-linejoin="round"`) + aLine("M153,38 l10,-2 M156,28 l8,-2", "#c9a032", 2) : "");
};

// name: [natural coat colour, draw(C)]. C has a (coat), aD (darker coat), aL (lighter coat), line (outline colour),
// o (outline attributes for coat-coloured shapes), ob(c) (outline attributes for any other colour) and id.
const ANIMAL = {
  cat: ["#f0a04b", ({ a, aD, line, o, ob, id }) => { const b = "#fbe6c8";
    return legs([72, 124], 140, 16, 50, aD, o) + aTube("M42,120 C14,112 12,72 30,54", 12, a, line) +
      aEll(92, 128, 52, 30, a, o) + aEll(96, 144, 32, 11, b) +
      aLine("M78,100 q5,9 0,18 M94,98 q5,10 0,20 M110,102 q4,8 0,16", aD, 5) +
      legs([58, 112], 140, 17, 50, a, o) +
      aPoly("126,76 132,42 152,64", aD, o) + aCirc(152, 88, 32, a, o) + aPoly("148,62 168,36 178,72", a, o) + aPoly("156,62 167,44 172,66", "#f2b8b0") +
      aEll(170, 101, 16, 11, b) + aEye(160, 82, 6) + aPoly("180,93 189,93 184.5,99", "#e86a7a") +
      aLine("M184.5,99 q-2,6 -9,5", line, 2.5) + aLine("M176,100 L198,95 M176,104 L198,106", line, 1.5, 'opacity=".6"'); }],
  dog: ["#c98a4b", ({ a, aD, line, o, ob }) => { const b = "#f3dcc0";
    return legs([70, 124], 138, 18, 52, aD, o) + aTube("M40,118 C24,102 26,86 36,74", 10, a, line) +
      aEll(90, 126, 54, 30, a, o) + aEll(94, 142, 34, 11, b) + legs([56, 112], 138, 19, 52, a, o) +
      aCirc(146, 86, 30, a, o) + aEll(174, 98, 20, 14, b, ob(b)) + aEll(192, 92, 7, 6, K) + aEye(152, 78, 6) +
      aLine("M190,101 q-6,8 -14,4", line, 2.5) +
      aPath("M128,62 C110,62 106,98 118,110 C130,106 136,84 138,66Z", aD, o) +
      aLine("M124,106 Q138,118 160,112", "#e04848", 8) + aCirc(144, 120, 5, "#f2c84b", ob("#f2c84b")); }],
  bunny: ["#ddd6cf", ({ a, aD, line, o, ob }) => { const b = "#fbf8f4", pink = "#f2b8c0";
    return aEll(128, 50, 9, 30, aD, o, -14) + aEll(98, 146, 52, 40, a, o) + aCirc(46, 138, 14, b, ob(b)) +
      aEll(80, 158, 27, 25, a, o) + aEll(98, 185, 27, 7, a, o) + aEll(134, 184, 10, 6, a, o) +
      aCirc(142, 104, 28, a, o) + aEll(148, 52, 10, 32, a, o, 8) + aEll(148, 54, 5, 24, pink, "", 8) +
      aEll(157, 116, 12, 9, b) + aEye(150, 98, 6) + aEll(168, 108, 4, 3, "#e86a7a"); }],
  chick: ["#ffd23f", ({ a, aD, line, o }) => { const or = "#ff9a3c";
    return aLine("M88,168 v20 M112,168 v20 M80,190 h16 M104,190 h16", or, 5) + aCirc(100, 122, 52, a, o) +
      aEll(84, 130, 24, 15, aD, o, -18) + aPoly("150,111 174,120 150,129", or, `stroke="#c46a1a" stroke-width="3" stroke-linejoin="round"`) +
      aEye(132, 107, 7) + aCirc(138, 128, 7, "#ff8a6a", 'opacity=".5"') +
      aPath("M96,74 q-6,-16 6,-22 q0,10 6,14 q2,-10 12,-12 q-4,10 -6,20Z", a, o); }],
  fish: ["#ff8a3d", ({ a, aD, line, o }) => { const glass = "#a9dcf7";
    return aEll(100, 188, 30, 5, glass) + aCirc(100, 114, 74, "#d8f0ff", 'opacity=".45"') +
      aPath("M30,124 A72,72 0 0,0 170,124 Z", "#5fb6f0", 'opacity=".35"') + aEll(100, 172, 44, 9, "#d9c39a") +
      aLine("M70,170 q-8,-16 2,-30 q-8,-12 0,-24 M126,172 q8,-14 0,-26", "#3fae5a", 5) +
      aPoly("78,112 56,94 58,130", a, o) + aEll(106, 112, 30, 20, a, o) + aPath("M92,94 q14,-12 26,0Z", aD, o) +
      aEll(98, 120, 10, 6, aD, "", 20) + aEye(122, 106, 5) + aLine("M132,118 q-4,3 -8,1", line, 2) +
      [[140, 80, 5], [150, 62, 4], [142, 48, 3]].map(([x, y, r]) => aCirc(x, y, r, "none", `stroke="#fff" stroke-width="2"`)).join("") +
      aCirc(100, 114, 74, "none", `stroke="${glass}" stroke-width="4"`) + aEll(100, 42, 34, 7, "none", `stroke="${glass}" stroke-width="4"`) +
      aLine("M52,80 q-10,24 -4,50", "#fff", 5, 'opacity=".6"'); }],
  penguin: ["#2b2f3a", ({ a, aD, o }) => { const or = "#ff9a3c", w = "#fbfbf8";
    return aEll(92, 187, 14, 5, or) + aEll(118, 187, 14, 5, or) + aEll(102, 122, 46, 66, a, o) + aEll(116, 132, 29, 50, w) +
      aEll(84, 128, 11, 30, aD, o, 14) + aEll(122, 88, 17, 15, w) + aEye(126, 86, 6) +
      aPoly("140,90 164,97 140,104", or, `stroke="#c46a1a" stroke-width="3" stroke-linejoin="round"`) + aCirc(132, 100, 5, "#ff8a8a", 'opacity=".5"'); }],
  koala: ["#9aa0a8", ({ a, aD, o, ob }) => { const b = "#ece8e3";
    return aCirc(150, 58, 18, aD, o) + aEll(96, 140, 46, 48, a, o) + aEll(104, 150, 26, 32, b) +
      aEll(80, 184, 18, 8, aD, o) + aEll(122, 184, 18, 8, aD, o) + aEll(124, 140, 12, 24, a, o, -24) +
      aCirc(122, 86, 34, a, o) + aCirc(96, 62, 20, a, o) + aCirc(96, 62, 11, b) +
      aEll(148, 94, 10, 13, K) + aEye(132, 80, 5) + aLine("M140,110 q4,4 10,2", K, 2.5); }],
  panda: ["#f4f4f0", ({ a, o }) => { const k = K;
    return aCirc(100, 60, 13, k) + aCirc(148, 58, 12, k) + aEll(96, 140, 48, 46, a, o) +
      aPath("M58,112 Q96,96 138,112 L136,130 Q96,114 60,130Z", k) + aEll(84, 180, 22, 13, k) + aEll(126, 182, 18, 11, k) +
      aEll(124, 140, 13, 27, k, "", -22) + aCirc(124, 88, 34, a, o) + aEll(138, 84, 11, 14, k, "", 25) +
      aCirc(140, 82, 4.5, "#fff") + aCirc(141, 82, 2.4, "#1d1b26") + aEll(154, 98, 6, 4, k) + aLine("M150,106 q4,4 8,0", k, 2.5); }],
  elephant: ["#9aa3b5", ({ a, aD, line, o }) => legs([68, 120], 136, 22, 54, aD, o) + aTube("M36,112 q-10,14 -6,30", 4, a, line) +
      aEll(88, 118, 56, 38, a, o) + legs([54, 104], 136, 24, 54, a, o) +
      [54, 104].map(x => aEll(x, 186, 9, 4, "#f4f1ea")).join("") +
      aCirc(146, 88, 32, a, o) + aTube("M168,100 C184,118 184,144 172,160", 14, a, line) + aLine("M172,112 h6 M176,126 h7 M176,140 h6", aD, 2) +
      aPath("M134,62 C104,58 100,114 126,122 C140,116 144,88 140,68Z", a, o) + aPath("M130,72 C114,74 112,104 126,110 C132,104 134,88 132,76Z", aD) +
      aLine("M164,112 q10,8 22,4", "#fbfbf8", 6) + aEye(154, 80, 5)],
  giraffe: ["#f2c14e", ({ a, aD, line, o }) => { const sp = "#b8742a";
    return legs([66, 106], 128, 11, 62, aD, o) + aTube("M40,112 q-8,14 -6,32", 3, aD, line) + aEll(34, 146, 4, 7, sp) +
      aEll(84, 116, 46, 26, a, o) + [[70, 110, 7], [92, 104, 6], [100, 122, 7], [62, 124, 5], [80, 128, 5]].map(([x, y, r]) => aCirc(x, y, r, sp)).join("") +
      legs([56, 100], 126, 12, 64, a, o) + [56, 100].map(x => `<rect x="${x - 6}" y="182" width="12" height="8" rx="3" fill="${K}"/>`).join("") +
      aPath("M104,104 L138,30 L158,40 L126,118Z", a, o) + [[138, 52, 5], [130, 74, 5], [122, 96, 5], [144, 44, 3]].map(([x, y, r]) => aCirc(x, y, r, sp)).join("") +
      aLine("M150,22 l-2,-12 M160,22 l2,-12", sp, 4) + aCirc(148, 9, 4, sp) + aCirc(162, 9, 4, sp) +
      aEll(142, 24, 9, 4, a, o, -30) + aEll(158, 32, 20, 13, a, o, 18) + aEll(172, 40, 10, 8, aD) + aEye(158, 28, 4); }],
  cow: ["#f4f1ea", ({ a, aD, line, o }) => { const pink = "#f5b5c0";
    return legs([70, 122], 136, 18, 54, aD, o) + aTube("M38,112 q-6,22 -2,40", 3, a, line) + aEll(36, 156, 5, 8, K) +
      aEll(90, 118, 56, 34, a, o) + aPath("M70,94 q18,-6 24,8 q-4,16 -20,12 q-12,-6 -4,-20Z", K) + aCirc(112, 128, 9, K) + aCirc(60, 126, 6, K) +
      aEll(96, 150, 12, 7, pink) + legs([56, 112], 136, 19, 54, a, o) + [56, 112].map(x => `<rect x="${x - 9.5}" y="180" width="19" height="10" rx="4" fill="${K}"/>`).join("") +
      aLine("M136,64 q-8,-14 2,-22 M162,62 q8,-14 -2,-22", "#e8dcc0", 6) + aEll(126, 74, 13, 6, a, o, 20) +
      aEll(150, 88, 26, 30, a, o) + aPath("M138,70 q12,-6 18,6 q-6,10 -16,6Z", K) + aEll(156, 112, 22, 15, pink, `stroke="#c98a94" stroke-width="3"`) +
      aEll(150, 112, 3, 4, "#9a5a64") + aEll(164, 112, 3, 4, "#9a5a64") + aEye(158, 84, 5); }],
  pig: ["#f5a3b5", ({ a, aD, aL, o }) => legs([72, 120], 140, 16, 50, aD, o) +
      aLine("M40,112 c-14,-4 -12,-18 -2,-16 c8,2 4,12 -4,8", aD, 4) + aEll(92, 122, 54, 34, a, o) +
      legs([58, 110], 140, 17, 50, a, o) + [58, 110].map(x => `<rect x="${x - 8.5}" y="182" width="17" height="8" rx="3" fill="${aD}"/>`).join("") +
      aCirc(146, 96, 30, a, o) + aEll(176, 104, 11, 14, aL, o) + aEll(173, 100, 2.5, 4, aD) + aEll(179, 108, 2.5, 4, aD) +
      aPath("M126,72 L140,50 L154,72Z", a, o) + aEye(152, 88, 5) + aCirc(156, 106, 6, "#ff7a8a", 'opacity=".35"')],
  monkey: ["#8b5a3c", ({ a, aD, line, o, ob }) => { const b = "#f1c9a0";
    return aTube("M60,162 C22,162 14,122 34,112 C46,106 52,124 40,128", 7, a, line) + aCirc(86, 86, 12, a, o) + aCirc(86, 86, 6, b) +
      aEll(98, 140, 36, 42, a, o) + aEll(106, 148, 22, 28, b) + aEll(82, 180, 22, 10, a, o) + aEll(104, 185, 14, 6, b, ob(b)) +
      aTube("M114,124 Q136,150 126,170", 12, a, line) + aCirc(126, 172, 8, b, ob(b)) +
      aCirc(118, 86, 32, a, o) + aEll(128, 98, 22, 17, b) + aCirc(120, 82, 11, b) + aCirc(136, 82, 11, b) +
      aEye(122, 82, 4) + aEye(137, 82, 4) + aCirc(140, 94, 1.8, aD) + aCirc(134, 94, 1.8, aD) + aLine("M126,104 q8,6 16,0", line, 2.5); }],
  crab: ["#e8513f", ({ a, aD, line, o }) => {
    const claw = (x, s) => aTube(`M${100 + s * 36},128 Q${100 + s * 58},104 ${x},84`, 8, a, line) +
      aPath(`M${x},56 a16,16 0 1,${s > 0 ? 1 : 0} ${s * 14},24 L${x + s * 2},70Z`, a, o);
    return [-1, 1].map(s => [0, 1, 2].map(i => aTube(`M${100 + s * (26 + i * 8)},146 l${s * 22},${10 + i * 2} l${s * 6},${24 - i * 4}`, 5, aD, line)).join("")).join("") +
      claw(50, -1) + claw(150, 1) + aLine("M88,116 L84,92 M112,116 L116,92", a, 5) +
      aEll(100, 140, 48, 30, a, o) + aCirc(84, 88, 9, "#fff", o) + aCirc(116, 88, 9, "#fff", o) + aCirc(86, 89, 4, "#1d1b26") + aCirc(118, 89, 4, "#1d1b26") +
      aLine("M90,148 q10,8 20,0", line, 3) + aCirc(76, 132, 5, aD, 'opacity=".6"') + aCirc(124, 132, 5, aD, 'opacity=".6"'); }],
  parrot: ["#e53e3e", ({ a, aD, line, o }) => { const wood = "#8a5a36", wing = "#3b82f6", y = "#f2c84b";
    return `<rect x="96" y="120" width="8" height="66" fill="${wood}"/>` + aEll(100, 188, 30, 5, "#6b4426") + `<rect x="58" y="114" width="84" height="9" rx="4" fill="${wood}"/>` +
      aPoly("88,112 62,170 76,174 98,118", wing, `stroke="#1f4fa8" stroke-width="3" stroke-linejoin="round"`) +
      aEll(106, 86, 26, 36, a, o, 18) + aEll(98, 94, 13, 28, wing, `stroke="#1f4fa8" stroke-width="3"`, 22) + aEll(104, 74, 9, 12, y, "", 22) +
      aLine("M100,116 v6 M112,114 v8", "#5a5a66", 4) + aCirc(118, 52, 22, a, o) + aEll(128, 54, 10, 8, "#fbfbf8") +
      aPath("M134,48 q18,2 14,22 q-6,-8 -14,-8Z", "#3b3b44") + aEye(126, 50, 4); }],
  fox: ["#ee7a2f", ({ a, aD, line, o, ob }) => { const w = "#fbfbf8";
    const sock = x => aLeg(x, 140, 14, 50, a, o) + `<rect x="${x - 7}" y="168" width="14" height="22" rx="7" fill="${K}"/>`;
    return [72, 122].map(sock).join("") + aPath("M44,112 C8,102 4,152 30,162 C54,168 62,134 50,118Z", a, o) +
      aPath("M12,138 C8,156 22,166 34,162 C24,158 18,148 12,138Z", w) + aEll(92, 122, 50, 26, a, o) + aEll(128, 130, 13, 15, w) +
      [58, 108].map(sock).join("") + aPoly("150,76 160,52 168,80", aD, o) + aCirc(146, 98, 24, a, o) +
      aPath("M156,88 L192,104 L156,114Z", a, o) + aEll(160, 108, 14, 8, w) + aPoly("132,84 136,56 154,76", a, o) + aPoly("138,78 140,64 148,76", K) +
      aCirc(191, 104, 4, K) + aEye(156, 92, 4); }],
  deer: ["#b9763f", ({ a, aD, line, o }) => { const b = "#f3e2c8", ant = "#e8d6b0";
    return legs([70, 108], 118, 10, 72, aD, o) + aEll(40, 106, 9, 5, b) + aEll(86, 112, 46, 26, a, o) +
      [[72, 100, 4], [88, 96, 4], [102, 104, 4], [80, 112, 3], [62, 108, 3]].map(([x, y, r]) => aCirc(x, y, r, b)).join("") + aEll(90, 126, 30, 7, b) +
      legs([58, 98], 118, 11, 72, a, o) + [58, 98].map(x => `<rect x="${x - 5.5}" y="182" width="11" height="8" rx="3" fill="${K}"/>`).join("") +
      aPath("M110,104 L132,62 L148,72 L124,116Z", a, o) + aLine("M140,48 l-6,-22 M136,34 l-9,-5 M150,46 l4,-24 M153,32 l9,-6", ant, 4) +
      aEll(130, 52, 11, 5, a, o, -25) + aEll(130, 52, 6, 2.5, b, "", -25) + aEll(148, 62, 18, 15, a, o) + aEll(162, 70, 10, 8, a, o) +
      aCirc(170, 68, 4, K) + aEye(150, 58, 4); }],
  beaver: ["#8a5a36", ({ a, aD, line, o, ob }) => { const b = "#c79a6e", t = "#5b4636";
    return aEll(46, 176, 32, 10, t, ob(t), -10) + aLine("M26,172 l40,4 M36,166 l-4,18 M50,166 l-4,20 M62,170 l-3,14", shade(t, .7), 2) +
      aEll(98, 140, 42, 44, a, o) + aEll(110, 150, 22, 30, b) + aEll(96, 186, 20, 6, t) + aEll(128, 138, 8, 18, a, o, -30) +
      aCirc(108, 64, 7, a, o) + aCirc(122, 88, 28, a, o) + aEll(140, 100, 15, 11, b) +
      `<rect x="134" y="106" width="12" height="11" rx="2" fill="#fbfbf8" stroke="#c9c2b0" stroke-width="2"/>` + aLine("M140,107 v9", "#c9c2b0", 1.5) +
      aEll(152, 94, 6, 4, K) + aEye(130, 82, 4); }],
  lion: ["#e8b04a", ({ a, aD, line, o, ob }) => { const m = "#b8642a", b = "#f6dfb0";
    const mane = Array.from({ length: 12 }, (_, i) => { const t = i / 12 * Math.PI * 2; return aCirc(148 + Math.cos(t) * 30, 90 + Math.sin(t) * 30, 14, m); }).join("");
    return legs([70, 122], 138, 17, 52, aD, o) + aTube("M40,118 C24,110 20,92 26,80", 5, a, line) + aEll(26, 74, 7, 10, m) +
      aEll(90, 124, 52, 28, a, o) + legs([56, 110], 138, 18, 52, a, o) + mane + aCirc(148, 90, 34, m) +
      aCirc(152, 92, 26, a, o) + aCirc(138, 68, 7, a, o) + aEll(166, 102, 13, 9, b) + aPoly("170,93 178,93 174,99", "#6b3a24") + aEye(158, 86, 5) +
      aLine("M174,99 q-2,6 -8,4", line, 2); }],
  tiger: ["#f08a2c", ({ a, aD, line, o }) => { const w = "#fbfbf8";
    return legs([72, 124], 140, 17, 50, aD, o) + aTube("M42,120 C16,112 12,76 28,58", 10, a, line) +
      aLine("M24,96 l10,-3 M20,80 l10,0", K, 4) + aEll(92, 128, 54, 30, a, o) + aEll(98, 145, 34, 10, w) +
      aLine("M70,100 q6,10 0,22 M86,98 q6,12 0,24 M102,98 q6,12 0,24 M118,102 q5,10 0,20", K, 5) +
      legs([58, 112], 140, 18, 50, a, o) + aCirc(136, 64, 9, a, o) + aCirc(150, 88, 32, a, o) + aCirc(168, 62, 8, a, o) +
      aEll(168, 102, 16, 11, w) + aLine("M142,64 q4,8 0,14 M154,60 q4,8 0,12", K, 4) + aEye(158, 82, 6) +
      aPoly("178,94 187,94 182.5,100", "#e86a7a") + aLine("M174,102 L198,98 M174,106 L198,108", line, 1.5, 'opacity=".6"'); }],
  hog: ["#8a6a4e", ({ a, aD, o, ob }) => { const b = "#e9cfa8";
    const spines = Array.from({ length: 23 }, (_, i) => { const t = Math.PI + i / 22 * Math.PI * .9, r = i % 2 ? 46 : 62;
      return (96 + Math.cos(t) * r * 1.1).toFixed(1) + "," + (158 + Math.sin(t) * r).toFixed(1); }).join(" ");
    return aEll(82, 186, 9, 5, K) + aEll(118, 186, 9, 5, K) + aEll(100, 154, 50, 32, b, ob(b)) + aPoly(spines + " 150,158 44,166", a, o) +
      aEll(146, 154, 22, 18, b, ob(b)) + aEll(164, 160, 15, 10, b, ob(b)) + aCirc(178, 158, 5, K) + aCirc(138, 136, 5, b, ob(b)) + aEye(150, 148, 4); }],
  bee: ["#ffcf3a", ({ a, line, o, id }) => `<clipPath id="${id}b"><ellipse cx="100" cy="112" rx="40" ry="30"/></clipPath>` +
      aEll(100, 188, 26, 5, "#0003") + aLine("M56,150 q10,14 22,6 q12,-8 22,10", "#ffffff", 2, 'stroke-dasharray="4 6" opacity=".7"') +
      aEll(86, 80, 20, 28, "#dff4ff", `stroke="#9cc4d8" stroke-width="2" opacity=".85"`, -20) + aEll(108, 76, 18, 26, "#dff4ff", `stroke="#9cc4d8" stroke-width="2" opacity=".85"`, 20) +
      aPoly("62,108 46,112 62,118", K) + aEll(100, 112, 40, 30, a, o) +
      `<g clip-path="url(#${id}b)"><rect x="78" y="80" width="10" height="64" fill="${K}"/><rect x="98" y="80" width="10" height="64" fill="${K}"/></g>` +
      aEll(100, 112, 40, 30, "none", o) + aLine("M136,92 q-2,-18 -10,-24 M146,94 q4,-18 14,-22", K, 3) + aCirc(126, 68, 4, K) + aCirc(160, 72, 4, K) +
      aCirc(142, 108, 18, a, o) + aEye(148, 104, 5) + aLine("M150,116 q-4,4 -9,2", line, 2)],
  caterpillar: ["#7ccf4a", ({ a, aD, aL, o }) => [40, 62, 84, 106, 128].map((x, i) =>
      aEll(x, 188, 5, 3, K) + aCirc(x, 170, 18, i % 2 ? aL : a, o) + aCirc(x - 4, 164, 4, aD, 'opacity=".7"')).join("") +
      aLine("M148,132 L142,108 M160,130 L170,108", K, 3) + aCirc(142, 106, 5, "#f2c84b") + aCirc(170, 106, 5, "#f2c84b") +
      aCirc(154, 152, 24, a, o) + aEye(162, 146, 5) + aLine("M158,162 q6,6 12,0", "#1d1b26", 2.5) + aCirc(168, 156, 4, "#ff8a6a", 'opacity=".5"')],
  polar: ["#f3f3ee", ({ a, aD, o }) => legs([74, 124], 136, 20, 54, aD, o) + aCirc(38, 116, 7, a, o) + aEll(92, 124, 56, 34, a, o) +
      legs([58, 110], 136, 22, 54, a, o) + aCirc(138, 76, 8, a, o) + aCirc(150, 98, 26, a, o) + aEll(172, 106, 14, 11, a, o) +
      aEll(184, 102, 5, 4, K) + aEye(156, 92, 4) + aLine("M184,108 q-4,6 -10,4", K, 2)],
  // Added December 2026.
  horse: ["#a0663a", horseArt("#4a2e1c")],
  unicorn: ["#f6f3fb", horseArt("#c58cf2", "unicorn")],
  zebra: ["#f7f7f2", horseArt(K, "zebra")],
  sheep: ["#f4f1ea", ({ a, o }) => { const f = "#3a3540";
    const wool = (cx, cy, rx, ry, n, r) => Array.from({ length: n }, (_, i) => { const t = i / n * Math.PI * 2; return aCirc((cx + Math.cos(t) * rx).toFixed(1), (cy + Math.sin(t) * ry).toFixed(1), r, a, o); }).join("");
    return legs([72, 122], 134, 10, 56, f, "") + wool(94, 118, 44, 24, 14, 15) + aEll(94, 118, 48, 28, a) + legs([58, 110], 134, 11, 56, f, "") +
      aEll(150, 104, 17, 22, f, "", 20) + aEll(134, 92, 12, 5, f, "", -25) + wool(146, 84, 9, 6, 6, 9) + aCirc(146, 84, 10, a) +
      aCirc(156, 100, 5, "#fff") + aCirc(157, 100, 2.6, "#1d1b26") + aCirc(162, 120, 2, "#9a8a90"); }],
  duck: ["#f6f6f0", ({ a, aD, line, o }) => { const or = "#ff9a3c";
    return aLine("M90,164 v22 M110,164 v22", or, 5) + aEll(86, 188, 11, 4, or) + aEll(112, 188, 11, 4, or) +
      aPath("M28,112 Q36,98 56,108 L148,112 Q156,156 116,170 Q60,176 40,148 Q30,132 28,112Z", a, o) +
      aEll(90, 134, 32, 17, aD, o, -8) + aTube("M132,118 Q130,102 140,92", 20, a, line) + aCirc(146, 84, 22, a, o) +
      aPath("M163,82 q22,0 26,8 q-10,10 -28,4Z", or, `stroke="#c46a1a" stroke-width="3" stroke-linejoin="round"`) + aEye(152, 78, 5); }],
  frog: ["#5cbf4a", ({ a, aD, line, o }) => { const b = "#e6f5c8";
    return aEll(100, 150, 54, 34, a, o) + aEll(118, 162, 30, 20, b) + aEll(68, 160, 28, 22, a, o) + aEll(86, 186, 28, 6, aD, o) +
      aTube("M132,160 l6,24", 9, a, line) + aEll(144, 187, 11, 4, aD, o) +
      aCirc(112, 110, 17, a, o) + aCirc(142, 112, 17, a, o) + aEye(114, 108, 8) + aEye(144, 110, 8) +
      aLine("M116,136 q24,14 42,-4", line, 3) + aCirc(146, 128, 5, "#ff8a8a", 'opacity=".4"'); }],
  owl: ["#9a6a44", ({ a, aD, o }) => { const b = "#f1dcb8", or = "#f2a33a";
    return aLine("M92,176 v12 M114,176 v12", or, 5) + aEll(104, 128, 44, 54, a, o) + aEll(108, 140, 28, 36, b) +
      aLine("M96,128 l6,5 l6,-5 M104,144 l6,5 l6,-5 M96,160 l6,5 l6,-5", aD, 2.5) + aEll(72, 132, 14, 36, aD, o, 8) +
      aPoly("68,72 72,44 92,66", a, o) + aPoly("116,66 136,42 140,72", a, o) + aEll(104, 84, 42, 32, a, o) +
      aCirc(88, 84, 17, b) + aCirc(122, 84, 17, b) + aEye(90, 84, 8) + aEye(124, 84, 8) + aPoly("100,94 112,94 106,108", or); }],
  turtle: ["#5a9a3c", ({ a, aD, o }) => { const s = "#9ad06a", so = `stroke="${shade(s, .7)}" stroke-width="3" stroke-linejoin="round"`, ln = `stroke="${aD}" stroke-width="3" fill="none"`;
    return aEll(62, 180, 13, 10, s, so) + aEll(134, 180, 13, 10, s, so) + aPoly("40,160 22,168 40,170", s, so) +
      aTube("M140,152 Q160,142 166,124", 16, s, shade(s, .7)) + aCirc(168, 118, 17, s, so) + aEye(175, 113, 4.5) + aLine("M176,126 q6,2 10,-2", shade(s, .6), 2) +
      aPath("M36,166 Q38,96 100,94 Q160,96 162,166Z", a, o) +
      `<path d="M80,118 l20,-9 l20,9 l0,22 l-20,9 l-20,-9Z M80,118 l-22,-2 M120,118 l22,-2 M80,140 l-26,10 M120,140 l26,10 M100,149 v17 M100,109 v-14" ${ln}/>` +
      aPath("M30,166 h140 q-4,9 -14,9 h-112 q-10,0 -14,-9Z", s, so); }],
  mouse: ["#a7a7b2", ({ a, line, o }) => { const pink = "#f2b8c0";
    return aLine("M54,168 C20,172 12,140 32,128", pink, 4) + aEll(96, 154, 46, 30, a, o) + aEll(82, 184, 12, 5, pink) + aEll(122, 186, 10, 5, pink) +
      aPath("M118,128 Q150,124 178,152 Q150,170 122,168Z", a, o) + aCirc(126, 118, 19, a, o) + aCirc(126, 118, 12, pink) +
      aCirc(178, 152, 5, "#e86a7a") + aEye(148, 140, 4.5) + aLine("M166,154 L194,148 M166,158 L194,162", line, 1.5, 'opacity=".6"'); }],
  dragon: ["#4caf6a", ({ a, aD, line, o }) => { const b = "#f2d98a";
    return aTube("M58,162 C24,172 10,142 24,120", 10, a, line) + aPoly("14,124 22,102 34,122", b) +
      aPath("M86,112 L58,38 L76,56 L88,30 L102,58 L118,42 L110,112Z", aD, o) +
      aPoly("62,124 68,108 76,120 82,104 90,116 96,102 104,114", b) + aEll(96, 146, 44, 36, a, o) + aEll(112, 154, 22, 28, b) +
      aLine("M98,140 h26 M98,152 h28 M100,164 h24", shade(b, .8), 2) + aEll(78, 182, 18, 8, a, o) + aEll(118, 184, 14, 6, a, o) +
      aTube("M122,138 Q140,150 134,164", 9, a, line) + aTube("M118,122 Q130,100 142,90", 18, a, line) +
      aPoly("140,66 132,42 150,62", b) + aPoly("154,62 156,38 166,62", b) + aEll(152, 80, 26, 20, a, o) + aEll(174, 88, 16, 12, a, o) +
      aCirc(184, 84, 2.2, K) + aEye(152, 74, 5) + aLine("M168,96 q8,2 14,-2", line, 2); }],
  dino: ["#7cb342", ({ a, aD, line, o }) => { const b = "#f2e2b0";
    return aPath("M66,116 Q24,124 8,162 Q44,142 76,142Z", a, o) + aLeg(106, 150, 13, 36, aD, o) + aEll(110, 187, 13, 4, aD, o) +
      aEll(100, 120, 40, 30, a, o, -25) + aEll(114, 130, 17, 22, b, "", -25) + aTube("M116,100 Q124,86 134,80", 20, a, line) +
      aPath("M118,62 Q128,38 160,42 Q188,46 188,66 Q188,84 160,86 L132,92 Q118,82 118,62Z", a, o) +
      aPath("M146,85 l3,6 l3,-6 l3,6 l3,-6 l3,6 l3,-6Z", "#fff") + aEye(150, 56, 5) + aCirc(182, 56, 2.2, K) +
      [[96, 104], [84, 114], [108, 96]].map(([x, y]) => aCirc(x, y, 4, aD)).join("") +
      aEll(82, 142, 24, 28, a, o) + aLeg(88, 158, 16, 30, a, o) + aEll(96, 187, 16, 5, aD, o) + aLine("M128,118 l10,8 l5,-2", line, 7) + aLine("M128,118 l10,8 l5,-2", a, 4); }],
  octopus: ["#b06ad9", ({ a, aD, line, o }) =>
    [-3, -2, -1, 0, 1, 2, 3].map(i => aTube(`M${100 + i * 10},132 Q${100 + i * 16},170 ${100 + i * 22},184 q${i < 0 ? -10 : 10},6 ${i < 0 ? -12 : 12},-4`, 10, i % 2 ? aD : a, line)).join("") +
    aEll(100, 104, 44, 48, a, o) + aCirc(82, 78, 6, aD) + aCirc(112, 70, 4, aD) + aCirc(120, 86, 5, aD) +
    aEye(88, 112, 7) + aEye(116, 112, 7) + aLine("M96,130 q6,5 12,0", line, 2.5) + aCirc(76, 124, 5, "#ff8a8a", 'opacity=".4"') + aCirc(128, 124, 5, "#ff8a8a", 'opacity=".4"')],
};

function animalArt(name, colour = "natural", flip = false) {
  const [nat, draw] = ANIMAL[name], id = "an" + (++animalId), rb = colour === "rainbow";
  const a = rb ? `url(#${id}r)` : PTINT[colour] || nat, base = rb ? "#8b5cf6" : a;
  const aD = rb ? `url(#${id}d)` : shade(base, .8), aL = rb ? `url(#${id}r)` : shade(base, 1.18), line = shade(base, .6);
  const C = { a, aD, aL, line, id, o: `stroke="${line}" stroke-width="3" stroke-linejoin="round"`, ob: c => `stroke="${shade(c, .7)}" stroke-width="3" stroke-linejoin="round"` };
  const grad = (gid, f) => `<linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1">${RAINBOW.map((c, i) => `<stop offset="${i / 5}" stop-color="${shade(c, f)}"/>`).join("")}</linearGradient>`;
  const defs = rb ? `<defs>${grad(id + "r", 1)}${grad(id + "d", .8)}</defs>` : "";
  return `<svg viewBox="0 0 200 200" width="200" height="200" overflow="visible">${defs}<g${flip ? ' transform="translate(200 0) scale(-1 1)"' : ""}>${draw(C)}</g></svg>`;
}
