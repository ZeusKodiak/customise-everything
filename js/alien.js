// The Alien Spaceship, out in space (space.js): area "Aliens", where you make an alien. Saved like the lab's creatures,
// in save.aliens. An alien is drawn front-on on a 400 x 480 board, middle x = 200, ground at y = 450: a body that is
// head and tummy in one (each ends at y = 380, where the legs start), eyes and a mouth on its face, antennae on top,
// arms out to the sides (drawn for the right and mirrored), legs, and extras.
save.aliens = save.aliens || [];
if (save.editingAlien == null || !save.aliens[save.editingAlien]) save.editingAlien = -1;
for (const a of save.aliens) for (const k of ALIENSLOTS) if (!SLOTS[k][0].includes(a.pick[k])) a.pick[k] = DEFAULT[k];

const ALCOL = { green: ["#7ed957", "Green"], lime: ["#c4f04a", "Lime"], teal: ["#3fd6c0", "Teal"], blue: ["#5aa9f0", "Blue"],
  purple: ["#a77bf0", "Purple"], pink: ["#ff8fc8", "Pink"], orange: ["#ffa64a", "Orange"], red: ["#f05a5a", "Red"],
  yellow: ["#ffe14a", "Yellow"], silver: ["#c9d1dc", "Silver"], white: ["#f4f6fb", "White"], black: ["#4a4466", "Black"] };
const AL_NAME = { blob: "Blob", bean: "Bean", brainy: "Big brain", squat: "Squishy", jelly: "Jelly", one: "One eye", two: "Two eyes",
  three: "Three eyes", many: "Lots of eyes", stalks: "On stalks", smile: "Smile", grin: "Grin", o: "Ooh!", tongue: "Tongue out",
  fangs: "Fangs", zigzag: "Wiggly", none: "None", bobbles: "Bobbles", zap: "Zigzag", curly: "Curly", dish: "Dish", horns: "Horns",
  light: "Light", noodle: "Noodly", claws: "Claws", tentacles: "Tentacles", robot: "Cyborg", stubby: "Stubby", springs: "Springs",
  hover: "Hover disc", wheel: "Wheel", spider: "Spider", plain: "Plain", spots: "Spots", stripes: "Stripes", glow: "Glow",
  stars: "Stars", belly: "Tummy", raygun: "Ray gun", crown: "Crown", bowtie: "Bow tie", cape: "Cape", visor: "Shades", helmet: "Space helmet" };

// Each body: its outline (head is a second shape drawn on top, for the big brain), the top of its head, where the eyes
// go (face), and where the arms join (arm: x from the middle, y).
const ALBODY = {
  blob:   { d: "M110,380 C88,300 118,168 200,164 C282,168 312,300 290,380 Z", top: 166, face: 250, arm: [92, 300] },
  bean:   { d: "M140,380 C118,300 128,112 200,108 C272,112 282,300 260,380 Z", top: 110, face: 190, arm: [68, 285] },
  brainy: { d: "M148,380 C138,320 160,276 200,276 C240,276 262,320 252,380 Z", head: "M82,190 a118,108 0 1 0 236,0 a118,108 0 1 0 -236,0 Z",
            top: 82, face: 196, arm: [50, 335] },
  squat:  { d: "M78,380 C66,318 108,238 200,234 C292,238 334,318 322,380 Z", top: 236, face: 296, arm: [116, 338] },
  jelly:  { d: "M95,374 C95,190 305,190 305,374 Q279,392 253,374 Q227,392 200,374 Q173,392 147,374 Q121,392 95,374 Z", top: 235, face: 292, arm: [100, 335] },
};
const AO = "#2a2550";
const alMirror = s => s + `<g transform="translate(400 0) scale(-1 1)">${s}</g>`;
const alEye = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" ${ol(AO, 4)}/><circle cx="${x}" cy="${y + r * .12}" r="${r * .52}" fill="#1d1b26"/>
  <circle cx="${x - r * .2}" cy="${y - r * .12}" r="${r * .19}" fill="#fff"/>`;
const mouthY = (B, p) => B.face + (p.aleyes === "stalks" ? 14 : 54);

// Eyes: f is the face's middle; stalked eyes stand on top of the head instead (drawn behind the body, see alienArt).
const ALEYES = {
  one: f => alEye(200, f, 34),
  two: f => alEye(168, f, 22) + alEye(232, f, 22),
  three: f => alEye(156, f + 4, 18) + alEye(200, f - 8, 20) + alEye(244, f + 4, 18),
  many: f => [-56, -28, 0, 28, 56].map((dx, i) => alEye(200 + dx, f + Math.abs(dx) * .25 - 6, i % 2 ? 11 : 14)).join(""),
  stalks: () => "",
};
const ALMOUTH = {
  smile: `<path d="M-30,0 Q0,28 30,0" stroke="${AO}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  grin: `<path d="M-34,-4 Q0,36 34,-4 Z" fill="#5a1f3a" ${ol(AO, 4)}/><path d="M-28,-2 L28,-2 L25,7 L-25,7 Z" fill="#fff"/>`,
  o: `<ellipse cx="0" cy="6" rx="12" ry="15" fill="#5a1f3a" ${ol(AO, 4)}/>`,
  tongue: `<path d="M-12,8 q12,30 24,0" fill="#ff7aa8" ${ol(AO, 3)}/><path d="M-30,0 Q0,22 30,0" stroke="${AO}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  fangs: `<path d="M-30,0 Q0,18 30,0" stroke="${AO}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M-18,5 l5,14 l5,-12Z M8,7 l5,12 l5,-14Z" fill="#fff" ${ol(AO, 2.5)}/>`,
  zigzag: `<path d="M-30,0 l10,8 l10,-8 l10,8 l10,-8 l10,8 l10,-8" stroke="${AO}" stroke-width="5" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`,
};
// Antennae, from the top of the head t; a is the second colour (tips, horns, the light).
const alLine = (d, c, w) => `<path d="${d}" stroke="${AO}" stroke-width="${w + 6}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const ALANT = {
  none: () => "",
  bobbles: (t, c, a) => alMirror(alLine(`M180,${t + 12} L160,${t - 58}`, c, 6) + `<circle cx="160" cy="${t - 62}" r="13" fill="${a}" ${ol(AO, 4)}/>`),
  zap: (t, c, a) => alLine(`M200,${t + 10} l-16,-20 l30,-16 l-30,-16 l30,-16`, a, 8),
  curly: (t, c, a) => alMirror(alLine(`M184,${t + 10} C172,${t - 30} 138,${t - 40} 144,${t - 64} C150,${t - 84} 178,${t - 72} 168,${t - 56}`, c, 6)),
  dish: (t, c, a) => alLine(`M200,${t + 10} L200,${t - 34}`, "#9aa4b4", 6) + `<path d="M164,${t - 48} Q200,${t - 6} 236,${t - 48} Z" fill="#e4e9f1" ${ol(AO, 4)}/>
    <path d="M200,${t - 30} L212,${t - 58}" stroke="${AO}" stroke-width="4"/><circle cx="212" cy="${t - 60}" r="6" fill="${a}" ${ol(AO, 3)}/>`,
  horns: (t, c, a) => alMirror(`<path d="M168,${t + 24} Q142,${t - 16} 156,${t - 50} Q168,${t - 12} 190,${t + 14} Z" fill="${a}" ${ol(AO, 4)}/>`),
  light: (t, c, a) => alLine(`M200,${t + 10} L200,${t - 50}`, c, 6) + `<circle cx="200" cy="${t - 62}" r="24" fill="${a}" opacity=".35" class="rblink"/><circle cx="200" cy="${t - 62}" r="14" fill="${a}" ${ol(AO, 4)}/>
    <circle cx="195" cy="${t - 67}" r="4" fill="#fff" opacity=".8"/>`,
};
// Arms, the right one from x (just inside the body) at y; mirrored for the left.
const ALARMS = {
  none: () => "",
  noodle: (x, y, c) => alMirror(alLine(`M${x},${y} C${x + 40},${y - 14} ${x + 34},${y + 46} ${x + 70},${y + 38}`, c, 13) +
    `<circle cx="${x + 74}" cy="${y + 37}" r="12" fill="${c}" ${ol(AO, 4)}/>`),
  claws: (x, y, c, a) => alMirror(alLine(`M${x},${y} L${x + 52},${y + 14}`, c, 14) + `<g transform="translate(${x + 54} ${y + 14})">
    <path d="M0,0 q30,-28 46,-6 q-20,-4 -28,10 Z" fill="${a}" ${ol(AO, 4)}/><path d="M0,0 q30,24 44,4 q-20,2 -28,-10 Z" fill="${a}" ${ol(AO, 4)}/></g>`),
  tentacles: (x, y, c, a) => alMirror(alLine(`M${x},${y} C${x + 42},${y} ${x + 62},${y + 50} ${x + 42},${y + 72} C${x + 28},${y + 86} ${x + 12},${y + 72} ${x + 24},${y + 60}`, c, 13) +
    [[22, 4], [42, 16], [50, 40], [44, 62]].map(([dx, dy]) => `<circle cx="${x + dx}" cy="${y + dy}" r="3.5" fill="${a}"/>`).join("")),
  robot: (x, y) => alMirror(alLine(`M${x},${y} L${x + 40},${y + 8} L${x + 58},${y + 48}`, "#aab3c2", 11) + `<circle cx="${x + 40}" cy="${y + 8}" r="9" fill="#7d8798" ${ol(AO, 3)}/>
    <path d="M${x + 48},${y + 70} L${x + 52},${y + 52} L${x + 66},${y + 52} L${x + 70},${y + 70}" stroke="${AO}" stroke-width="5" fill="none" stroke-linecap="round"/>`),
};
// Legs, from under the body (y = 380) to the ground (y = 450). Hovering has no legs: a glowing disc instead.
const ALLEGS = {
  stubby: (c, a) => [170, 230].map(x => `<rect x="${x - 16}" y="356" width="32" height="82" rx="13" fill="${c}" ${ol(AO, 4)}/><ellipse cx="${x + (x < 200 ? -6 : 6)}" cy="442" rx="26" ry="11" fill="${a}" ${ol(AO, 4)}/>`).join(""),
  tentacles: (c, a) => [138, 170, 200, 230, 262].map((x, i) => alLine(`M${x},360 C${x - 16},398 ${x + 16},412 ${x + (i - 2) * 9},440 q${i < 2 ? -14 : 14},10 ${i < 2 ? -18 : 18},-2`, c, 12)).join(""),
  springs: (c, a) => [170, 230].map(x => `<path d="M${x},356 l14,10 l-28,12 l28,12 l-28,12 l28,12 l-28,12 l14,8" stroke="#9aa4b4" stroke-width="7" fill="none" stroke-linejoin="round"/>
    <ellipse cx="${x}" cy="440" rx="24" ry="11" fill="${a}" ${ol(AO, 4)}/>`).join(""),
  hover: (c, a) => `<path d="M150,404 L110,452 L290,452 L250,404 Z" fill="${a}" opacity=".3"/><ellipse cx="200" cy="400" rx="78" ry="17" fill="#c9d1dc" ${ol(AO, 4)}/>
    ${[150, 180, 220, 250].map((x, i) => `<circle cx="${x}" cy="${403 + (i % 3 ? 3 : 0)}" r="5" fill="${a}" class="rblink" style="animation-delay:${i * .2}s"/>`).join("")}`,
  wheel: (c, a) => `<path d="M200,370 L200,412" stroke="#9aa4b4" stroke-width="12"/><circle cx="200" cy="420" r="29" fill="#3a3550" ${ol(AO, 4)}/>
    <circle cx="200" cy="420" r="17" fill="none" stroke="#6d6790" stroke-width="4"/><circle cx="200" cy="420" r="8" fill="${a}" ${ol(AO, 3)}/>`,
  spider: c => alMirror([0, 1, 2].map(i => alLine(`M${226 + i * 20},370 L${272 + i * 26},${398 - i * 6} L${284 + i * 30},450`, c, 6)).join("")),
};
// Patterns, clipped to the body, in the second colour.
const ALPATTERN = {
  plain: () => "",
  spots: a => [[150, 230], [248, 200], [130, 320], [270, 300], [205, 350], [180, 150], [300, 250], [110, 270], [230, 120], [160, 95]]
    .map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${12 + (i % 3) * 5}" fill="${a}" opacity=".85"/>`).join(""),
  stripes: a => Array.from({ length: 10 }, (_, i) => `<rect x="40" y="${70 + i * 34}" width="320" height="13" fill="${a}" opacity=".7"/>`).join(""),
  glow: a => `<circle cx="200" cy="270" r="170" fill="url(#alglow)"/>`,
  stars: a => [[140, 240], [250, 210], [130, 330], [272, 318], [200, 350], [180, 140], [300, 270], [230, 110]]
    .map(([x, y]) => `<path d="M${x},${y - 12} l3.5,8 l8.5,1 l-6.5,5.5 l2,8.5 l-7.5,-4.5 l-7.5,4.5 l2,-8.5 l-6.5,-5.5 l8.5,-1 Z" fill="${a}"/>`).join(""),
  belly: a => `<ellipse cx="200" cy="370" rx="76" ry="62" fill="${a}" opacity=".9"/>`,
};
const ALEXTRA = { none: 1, raygun: 1, crown: 1, bowtie: 1, cape: 1, visor: 1, helmet: 1 };
// An alien can wear several extras: alextra holds them joined by "+" ("raygun+crown"), or "none". Tapping one turns it
// on or off; ones that can't be worn together (AL_CLASH: the crown would poke through the helmet's glass) swap.
const AL_CLASH = { crown: ["helmet"], helmet: ["crown"] };
const alExtras = v => String(v || "none").split("+").filter(x => x && x !== "none" && ALEXTRA[x]);
function alExtraToggle(cur, v) {
  if (v === "none") return "none";
  let E = alExtras(cur);
  E = E.includes(v) ? E.filter(x => x !== v) : [...E.filter(x => !(AL_CLASH[v] || []).includes(x)), v];
  return E.length ? E.join("+") : "none";
}
let alienN = 0;
function alienArt(p, view = "0 0 400 480") {
  const B = ALBODY[p.albody] || ALBODY.blob, c = ALCOL[p.alcol]?.[0] || ALCOL.green[0], a = ALCOL[p.alcol2]?.[0] || ALCOL.purple[0];
  const id = "al" + (alienN++), m = mouthY(B, p), [ax, ay] = B.arm, t = B.top, X = alExtras(p.alextra);
  const stalks = p.aleyes === "stalks" ? alMirror(alLine(`M184,${t + 16} L162,${t - 56}`, c, 8)) + alEye(160, t - 62, 20) + alEye(240, t - 62, 20) : "";
  const body = `<path d="${B.d}" fill="${c}"/>${B.head ? `<path d="${B.head}" fill="${c}"/>` : ""}`;
  const shine = `<ellipse cx="${200 - 40}" cy="${t + 40}" rx="22" ry="12" fill="#fff" opacity=".35" transform="rotate(-30 160 ${t + 40})"/>`;
  const extraBack = X.includes("cape") ? `<path d="M${200 - ax + 10},${ay - 30} Q200,${ay - 10} ${200 + ax - 10},${ay - 30} L${200 + ax + 50},444 Q200,460 ${200 - ax - 50},444 Z" fill="${a}" ${ol(AO, 4)}/><path d="M${200 - ax + 22},${ay - 24} Q200,${ay - 6} ${200 + ax - 22},${ay - 24} L${200 + ax + 18},446 Q200,454 ${200 - ax - 18},446 Z" fill="${shade(a, .55)}"/>${[-.7, -.25, .25, .7].map(k => `<path d="M${200 + k * (ax - 10)},${ay + 40} L${200 + k * (ax + 24)},444" stroke="${shade(a, .4)}" stroke-width="5" stroke-linecap="round"/>`).join("")}` : "";   // its dark lining shows behind the legs
  const EXF = {
    raygun: `<g transform="translate(${200 + ax + 52} ${ay + 26}) rotate(-12)"><rect x="-6" y="0" width="16" height="30" rx="5" fill="#7d8798" ${ol(AO, 3)}/>
      <rect x="-16" y="-18" width="62" height="22" rx="11" fill="#e4e9f1" ${ol(AO, 4)}/><rect x="44" y="-14" width="12" height="14" rx="4" fill="${a}" ${ol(AO, 3)}/>
      <circle cx="6" cy="-7" r="5" fill="#ff5c8a"/></g>`,
    crown: `<path d="M164,${t + 12} L158,${t - 34} L182,${t - 12} L200,${t - 44} L218,${t - 12} L242,${t - 34} L236,${t + 12} Z" fill="#ffd23f" ${ol(AO, 4)}/>
      <circle cx="200" cy="${t - 4}" r="6" fill="#ff5c8a"/>`,
    bowtie: `<g transform="translate(200 ${Math.min(m + 40, 360)})"><path d="M0,0 L-30,-15 L-30,15 Z M0,0 L30,-15 L30,15 Z" fill="${a}" ${ol(AO, 4)}/><circle r="7" fill="${a}" ${ol(AO, 4)}/></g>`,
    visor: p.aleyes === "stalks" ? `<rect x="134" y="${t - 82}" width="132" height="38" rx="18" fill="#1d1b26" ${ol(AO, 3)}/><path d="M146,${t - 72} h30" stroke="#fff" stroke-width="5" opacity=".5" stroke-linecap="round"/>`
      : `<rect x="122" y="${B.face - 24}" width="156" height="44" rx="20" fill="#1d1b26" ${ol(AO, 4)}/><path d="M136,${B.face - 12} h36" stroke="#fff" stroke-width="5" opacity=".5" stroke-linecap="round"/>`,
    helmet: `<ellipse cx="200" cy="${(t - (stalks ? 90 : 20) + m + 34) / 2}" rx="${Math.max(130, ax + 40)}" ry="${(m + 34 - t + (stalks ? 90 : 20)) / 2}" fill="#bfe8ff" opacity=".22" stroke="#fff" stroke-width="5" stroke-opacity=".8"/>
      <path d="M${200 - Math.max(130, ax + 40) + 26},${t + 20} q20,-40 70,-50" stroke="#fff" stroke-width="7" fill="none" opacity=".7" stroke-linecap="round"/>`,
  };
  const extraFront = ["raygun", "bowtie", "visor", "crown", "helmet"].map(x => X.includes(x) ? EXF[x] : "").join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view}" width="100%" height="100%" overflow="visible">
    <defs><clipPath id="${id}">${B.head ? `<path d="${B.head}"/>` : ""}<path d="${B.d}"/></clipPath>
      <radialGradient id="alglow"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="${a}" stop-opacity="0"/></radialGradient></defs>
    ${extraBack}${(ALLEGS[p.allegs] || ALLEGS.stubby)(c, a)}
    <g class="${p.allegs === "hover" ? "alhover" : ""}">
    ${(ALARMS[p.alarms] || ALARMS.none)(200 + ax - 14, ay, c, a)}${(ALANT[p.alant] || ALANT.none)(t, c, a)}${stalks}
    <path d="${B.d}" fill="none" ${ol(AO, 9)}/>${B.head ? `<path d="${B.head}" fill="none" ${ol(AO, 9)}/>` : ""}
    ${body}<g clip-path="url(#${id})">${(ALPATTERN[p.alpattern] || ALPATTERN.plain)(a)}</g>${shine}
    ${(ALEYES[p.aleyes] || ALEYES.two)(B.face)}<g transform="translate(200 ${m})">${ALMOUTH[p.almouth] || ALMOUTH.smile}</g>${extraFront}
    </g></svg>`;
}
// Option buttons: the face, antennae and things worn on the head are shown close up; colours and the rest whole.
function alienThumb(k, v) {
  const p = { ...save.pick, [k]: v }, B = ALBODY[p.albody] || ALBODY.blob;
  const top = B.top - (["alant", "aleyes"].includes(k) || p.aleyes === "stalks" ? 100 : 40), bot = mouthY(B, p) + 46;
  const close = ["aleyes", "almouth", "alant"].includes(k) || (k === "alextra" && ["crown", "visor"].includes(v)) ? `40 ${top} 320 ${Math.max(bot - top, 200)}` : `40 ${B.top - 80} 320 ${455 - B.top + 80}`;
  const name = k === "alcol" || k === "alcol2" ? ALCOL[v][1] : AL_NAME[v] || v;
  return `<span class="athumb">${alienArt(p, close)}</span><span class="scenename">${name}</span>`;
}

// Inside the spaceship: metal walls, round windows onto the stars, flashing controls, and a glowing teleport pad.
const UFO_ART = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 480" width="560" height="480">
  <defs><linearGradient id="uw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b3170"/><stop offset="1" stop-color="#241d4e"/></linearGradient>
    <radialGradient id="upad"><stop offset="0" stop-color="#7ff7e0"/><stop offset=".6" stop-color="#2ee6c5" stop-opacity=".5"/><stop offset="1" stop-color="#2ee6c5" stop-opacity="0"/></radialGradient></defs>
  <rect width="560" height="480" fill="url(#uw)"/>
  ${[0, 1, 2, 3, 4, 5, 6].map(i => `<path d="M${i * 92 - 10},0 L${i * 92 - 10},372" stroke="#4a3f86" stroke-width="6"/>`).join("")}
  ${[[70, 120], [280, 90], [490, 120]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="52" fill="#a9b2c4" stroke="${AO}" stroke-width="5"/><circle cx="${x}" cy="${y}" r="40" fill="#0d0a2a"/>
    ${[[-14, -12], [10, 6], [-4, 18], [18, -16], [-22, 10]].map(([dx, dy], i) => `<circle cx="${x + dx}" cy="${y + dy}" r="${i % 2 ? 1.6 : 2.4}" fill="#fff"/>`).join("")}
    <path d="M${x - 24},${y - 18} a30,30 0 0 1 20,-14" stroke="#fff" stroke-width="5" fill="none" opacity=".4" stroke-linecap="round"/>`).join("")}
  <rect x="0" y="210" width="560" height="44" fill="#2a2358"/>
  ${Array.from({ length: 14 }, (_, i) => `<circle cx="${22 + i * 40}" cy="232" r="7" fill="${["#ff5c8a", "#ffd23f", "#2ee6c5", "#7ec8f2"][i % 4]}" class="rblink" style="animation-delay:${(i % 5) * .17}s"/>`).join("")}
  <path d="M0,372 L560,372 L560,480 L0,480 Z" fill="#544a8e"/><path d="M0,372 L560,372" stroke="${AO}" stroke-width="5"/>
  ${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<path d="M${i * 80},372 L${i * 80 - 40},480" stroke="#463c7e" stroke-width="4"/>`).join("")}
  <ellipse cx="280" cy="448" rx="150" ry="26" fill="#3a3366" stroke="${AO}" stroke-width="5"/><ellipse cx="280" cy="446" rx="130" ry="20" fill="url(#upad)" class="upad"/>
</svg>`;
const UFO_BG = `url("data:image/svg+xml,${encodeURIComponent(UFO_ART)}") center / cover`;
function drawAliens() {
  const K = kind();
  $("stage").style.background = UFO_BG;
  $("nametag").textContent = save[K.ed] >= 0 ? K.list[save[K.ed]].name : "New alien";
  $("ufo").innerHTML = `<div class="alien" style="left:80px;top:0;width:400px;height:480px">${alienArt(save.pick)}</div>`;
}
