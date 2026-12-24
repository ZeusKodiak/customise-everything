// The Monster Pit, a building in the Monster Dimension (monsterworld.js): make a huge monster, called a gribbly
// in the code (the game says monster). They are the huge monsters of
// the King of the Mythical Creature Kingdom books (books.js): far too many heads, legs and eyes, blank glowing eyes, and a
// breath of poisonous mist. They are kept unlike trolls (one lumpy body on two legs), aliens (small and cheerful) and the
// Space Beast (a two-legged giant): a gribbly is a great bulk on 4 to 100 legs with heads on necks, drawn vast, with tiny
// knights at its feet. The names here start with gb or GB.
// A gribbly is drawn on a board 560 wide, from y = -90 down to the ground at y = 420, its middle at x = 280.
const GRIB_START = { body: "hulk", head: "devourer", heads: "3", eyes: "2", horns: "bull", legs: "claw", legn: "6", back: "spikes", tail: "none", belly: "none", skin: "scales", col: "obsidian", col2: "blood", glow: "white", breath: "mist" };
save.gribblies = save.gribblies || [];
save.gribbly = { ...GRIB_START, ...save.gribbly };
if (save.editingGribbly === undefined) save.editingGribbly = -1;
const GBO = "#08060c", gbo = (w = 5) => `stroke="${GBO}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const GB_VIEW = "0 -90 560 520", GB_BONE = "#e9dfc4";
const GBCOL = { obsidian: ["#39344e", "Obsidian"], blood: ["#8a2233", "Blood red"], swamp: ["#55722f", "Swamp"], bruise: ["#6b3a8a", "Bruise"], midnight: ["#2c4a86", "Midnight"], rust: ["#a5562a", "Rust"],
  bone: ["#cdbd95", "Old bone"], ash: ["#767a88", "Ash"], slime: ["#6fb83a", "Slime"], ice: ["#6fb4cf", "Ice"], gold: ["#c9952c", "Cursed gold"], pale: ["#b9b0c9", "Ghostly"] };
const GBGLOW = { white: ["#f4fbff", "White"], red: ["#ff3b30", "Red"], green: ["#8dff5c", "Poison green"], purple: ["#c77dff", "Purple"], gold: ["#ffc93a", "Gold"], blue: ["#5cd0ff", "Lightning blue"], void: ["#1a0a2c", "The Void"] };
// Each body: its outline, how wide it is where the necks join and how high that is, and where its legs join (half width, y).
const GBBODY = {
  hulk: { name: "Hulk", d: "M92,300 Q84,178 176,142 Q280,104 384,142 Q476,178 468,300 Q440,352 280,356 Q120,352 92,300Z", neck: [150, 140], hip: [170, 310], belly: [280, 262] },
  shell: { name: "Shell", d: "M44,290 Q70,172 280,156 Q490,172 516,290 Q440,346 280,350 Q120,346 44,290Z", neck: [190, 172], hip: [205, 310], belly: [280, 270],
    over: c => `<path d="M44,290 Q280,220 516,290 M120,206 Q104,240 108,264 M200,172 Q190,210 192,246 M280,158 V240 M360,172 Q370,210 368,246 M440,206 Q456,240 452,264" stroke="${shade(c, .55)}" stroke-width="7" fill="none" stroke-linecap="round"/>` },
  slug: { name: "Slug", d: "M14,392 Q44,340 104,326 Q106,196 190,158 Q280,116 370,158 Q454,196 456,326 Q516,340 546,392 Q420,416 280,416 Q140,416 14,392Z", neck: [130, 156], hip: [190, 336], belly: [280, 270],
    over: c => `<path d="M104,326 Q280,370 456,326 M60,372 Q280,404 500,372" stroke="${shade(c, .6)}" stroke-width="7" fill="none" stroke-linecap="round"/>` },
  lumps: { name: "Lumps", d: "M86,346 Q36,292 96,252 Q64,190 136,168 Q160,118 220,136 Q280,100 340,136 Q400,118 424,168 Q496,190 464,252 Q524,292 474,346 Q380,366 280,362 Q180,366 86,346Z", neck: [150, 144], hip: [180, 322], belly: [280, 262],
    over: c => `<path d="M96,252 Q160,290 220,250 Q280,296 340,250 Q400,290 464,252 M136,168 Q190,204 220,136 M424,168 Q370,204 340,136" stroke="${shade(c, .6)}" stroke-width="7" fill="none" stroke-linecap="round"/>` },
  ball: { name: "Ball", d: "M280,122 C376,122 420,184 420,244 C420,312 366,360 280,360 C194,360 140,312 140,244 C140,184 184,122 280,122Z", neck: [104, 134], hip: [112, 300], belly: [280, 254] },
  root: { name: "Rotten tree", d: "M128,350 Q176,300 150,236 Q120,180 176,166 L190,120 L222,150 L262,104 L288,146 L336,110 L346,152 L392,134 L388,178 Q440,190 408,244 Q386,300 436,350 Q360,338 320,360 Q280,338 240,360 Q200,338 128,350Z", neck: [120, 156], hip: [128, 316], belly: [280, 256],
    over: c => `<path d="M196,190 Q214,260 190,330 M240,170 Q250,200 244,214 M330,170 Q318,196 324,214 M366,190 Q346,260 372,330" stroke="${shade(c, .5)}" stroke-width="7" fill="none" stroke-linecap="round"/>` },
};
// A row of n teeth from (x0, y0) to (x1, y1), bowed down by sag in the middle, each h long (up if h is negative).
function gbTeeth(x0, y0, x1, y1, sag, n, h, c = "#fff8e4", w = 2.5) {
  const at = t => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + 4 * sag * t * (1 - t)];
  return `<path d="${Array.from({ length: n }, (_, i) => { const [a, b] = at(i / n), [p, q] = at((i + 1) / n), [m, o] = at((i + .5) / n), k = h * (.72 + .5 * srnd(i * 3 + n)); return `M${a.toFixed(1)},${b.toFixed(1)} L${m.toFixed(1)},${(o + k).toFixed(1)} L${p.toFixed(1)},${q.toFixed(1)}Z`; }).join("")}" fill="${c}" ${gbo(w)}/>`;
}
// Heads, about (0, 0), chin at about y = 70. eye: [y, half width] of where the eyes go; top: where the horns grow.
const GBHEAD = {
  devourer: { name: "Devourer", eye: [-36, 34], top: -56, art: (c, c2) => `<path d="M-68,2 Q-70,-64 0,-68 Q70,-64 68,2 Q74,54 36,72 Q0,84 -36,72 Q-74,54 -68,2Z" fill="${c}" ${gbo()}/><path d="M-64,-2 Q0,22 64,-2 Q64,48 30,62 Q0,70 -30,62 Q-64,48 -64,-2Z" fill="#2a0612" ${gbo(4)}/><path d="M-24,62 Q-20,36 0,36 Q20,36 24,62 Q0,70 -24,62Z" fill="${c2}"/>${gbTeeth(-62, 0, 62, 0, 10, 11, 23)}${gbTeeth(-46, 52, 46, 52, 13, 9, -20)}` },
  jaws: { name: "Gravemaw", eye: [-40, 30], top: -62, art: (c, c2) => `<path d="M-40,18 L-34,78 Q0,98 34,78 L40,18Z" fill="#2a0612" ${gbo()}/><path d="M-15,74 Q0,30 15,74 Q0,86 -15,74Z" fill="${c2}"/>${gbTeeth(-31, 80, 31, 80, 7, 7, -17)}<path d="M-50,-46 Q0,-84 50,-46 Q60,-16 42,8 L36,44 Q0,66 -36,44 L-42,8 Q-60,-16 -50,-46Z" fill="${c}" ${gbo()}/>${gbTeeth(-38, 40, 38, 40, 10, 8, 18)}<ellipse cx="-13" cy="34" rx="5" ry="7" fill="${GBO}"/><ellipse cx="13" cy="34" rx="5" ry="7" fill="${GBO}"/><path d="M-20,-6 Q0,2 20,-6 M-18,10 Q0,18 18,10" stroke="${shade(c, .55)}" stroke-width="5" fill="none" stroke-linecap="round"/>` },
  wolf: { name: "Grimfang", eye: [-18, 36], top: -56, art: (c, c2) => `<path d="M-62,-28 L-62,-104 L-26,-62 Q0,-70 26,-62 L62,-104 L62,-28 L74,-6 L56,2 L62,24 L34,28 L26,66 Q0,82 -26,66 L-34,28 L-62,24 L-56,2 L-74,-6Z" fill="${c}" ${gbo()}/><path d="M-52,-50 L-54,-82 L-36,-60Z M52,-50 L54,-82 L36,-60Z" fill="${c2}"/><path d="M-30,24 Q0,40 30,24 L24,62 Q0,76 -24,62Z" fill="#2a0612" ${gbo(4)}/>${gbTeeth(-28, 27, 28, 27, 7, 6, 21)}${gbTeeth(-21, 63, 21, 63, 5, 5, -14)}<path d="M-15,8 Q0,-2 15,8 L0,26Z" fill="${GBO}"/>` },
  skull: { name: "Bone skull", eye: [-14, 25], top: -62, art: () => `<path d="M-58,-8 Q-62,-72 0,-74 Q62,-72 58,-8 Q56,18 38,26 L34,48 H-34 L-38,26 Q-56,18 -58,-8Z" fill="${GB_BONE}" ${gbo()}/><path d="M-30,54 H30 L24,78 Q0,86 -24,78Z" fill="${shade(GB_BONE, .85)}" ${gbo()}/><path d="M-48,-14 Q-40,-36 -10,-24 Q-6,8 -26,12 Q-46,10 -48,-14Z M48,-14 Q40,-36 10,-24 Q6,8 26,12 Q46,10 48,-14Z M0,8 L-9,26 H9Z" fill="${GBO}"/>${gbTeeth(-32, 46, 32, 46, 0, 8, 15)}<path d="M-20,-70 L-12,-48 L-20,-40 M30,-60 L24,-46" stroke="${shade(GB_BONE, .5)}" stroke-width="4" fill="none" stroke-linecap="round"/>` },
  faceless: { name: "Nightfall", eye: [-46, 22], top: -70, art: c => `<path d="M0,-84 Q60,-72 54,0 Q50,64 0,84 Q-50,64 -54,0 Q-60,-72 0,-84Z" fill="${c}" ${gbo()}/><path d="M0,-28 Q26,14 0,72 Q-26,14 0,-28Z" fill="#2a0612" ${gbo(4)}/>${Array.from({ length: 9 }, (_, i) => { const y = -14 + i * 9, w = 13 * Math.sin((i + 1) / 10.4 * Math.PI); return `<path d="M${-w - 3},${y} L${-w + 9},${y + 4} L${-w - 3},${y + 8}Z M${w + 3},${y} L${w - 9},${y + 4} L${w + 3},${y + 8}Z" fill="#fff8e4" ${gbo(1.5)}/>`; }).join("")}` },
  lamprey: { name: "Sand serpent", eye: [-60, 44], top: -66, art: (c, c2) => `<circle r="70" fill="${c}" ${gbo()}/><circle cy="8" r="50" fill="${c2}" ${gbo(4)}/><circle cy="8" r="34" fill="#4a0a1c"/><circle cy="8" r="15" fill="${GBO}"/>${[[50, 24, 14], [33, 16, 10]].map(([R, h, n]) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.283, d = 3 / R * 2.4, p = (r, b) => `${(Math.cos(b) * r).toFixed(1)},${(8 + Math.sin(b) * r).toFixed(1)}`; return `<path d="M${p(R, a - d)} L${p(R - h, a)} L${p(R, a + d)}Z" fill="#fff8e4" ${gbo(2)}/>`; }).join("")).join("")}` },
  flower: { name: "Root Titan", eye: [-40, 42], top: -70, art: (c, c2) => `${[0, 60, 120, 180, 240, 300].map(a => `<path d="M0,0 Q-44,-46 0,-92 Q44,-46 0,0Z" fill="${c2}" ${gbo(4)} transform="rotate(${a})"/><path d="M0,-30 V-70" stroke="${shade(c2, .6)}" stroke-width="5" stroke-linecap="round" transform="rotate(${a})"/>`).join("")}<circle r="38" fill="${c}" ${gbo(4)}/><circle r="28" cy="4" fill="#2a0612"/>${Array.from({ length: 10 }, (_, i) => `<path d="M-7,-27 L0,-9 L7,-27Z" fill="#fff8e4" ${gbo(2)} transform="translate(0 4) rotate(${i * 36})"/>`).join("")}` },
};
const GBHEADS = { 1: "One", 2: "Two", 3: "Three", 5: "Five", 7: "Seven", 12: "Too many" };
// Eyes on each head: [x as a share of the eye width, y, size].
const GBEYES = { none: ["None", []], 1: ["One", [[0, 0, 19]]], 2: ["Two", [[-.62, 0, 13], [.62, 0, 13]]], 3: ["Three", [[-.8, 4, 11], [.8, 4, 11], [0, -11, 12]]],
  6: ["Six", [[-.95, -7, 8], [-.5, -13, 9], [-.55, 7, 9], [.95, -7, 8], [.5, -13, 9], [.55, 7, 9]]], 12: ["Twelve", [[-1.1, 2, 6], [-.8, -13, 7], [-.4, -19, 6], [-.65, 5, 8], [-.2, -2, 7], [-.3, 13, 5], [1.1, 2, 6], [.8, -13, 7], [.4, -19, 6], [.65, 5, 8], [.2, -2, 7], [.3, 13, 5]]] };
function gbEyes(n, [cy, rx], glow) {
  const g = GBGLOW[glow][0], halo = glow === "void" ? "#a855f7" : g;
  return (GBEYES[n] || GBEYES[2])[1].map(([x, y, r]) => { const X = x * rx, tilt = X ? Math.sign(X) * -16 : 0; return `<g transform="translate(${X.toFixed(1)} ${cy + y}) rotate(${tilt})"><ellipse rx="${r * 1.75}" ry="${r * 1.4}" fill="${halo}" opacity=".3"/><path d="M${-r * 1.2},${-r * .2} Q0,${-r * .9} ${r * 1.2},${-r * .2} Q${r * .7},${r} 0,${r} Q${-r * .7},${r} ${-r * 1.2},${-r * .2}Z" fill="${g}" stroke="${glow === "void" ? halo : GBO}" stroke-width="3.5" stroke-linejoin="round"/></g>`; }).join("");
}
// Horns on each head, drawn behind it; right side, mirrored. (0, 0) is the top of the head.
const gbPair = s => s + `<g transform="scale(-1 1)">${s}</g>`;
const GBHORNS = {
  none: ["None", () => ""],
  bull: ["Two horns", c => gbPair(`<path d="M22,22 Q66,24 78,-12 Q82,-34 72,-52 Q104,-30 98,10 Q88,52 34,48Z" fill="${c}" ${gbo()}/>`)],
  four: ["Four horns", c => gbPair(`<path d="M10,14 Q22,-30 8,-62 Q46,-36 40,18Z M36,26 Q72,22 92,-22 Q100,36 46,52Z" fill="${c}" ${gbo()}/>`)],
  branch: ["Dead branches", c => gbPair(`<path d="M18,20 Q40,-12 46,-48 M34,-4 Q62,-14 82,-44 M44,-30 Q36,-56 22,-70 M66,-24 Q86,-18 102,-30" stroke="${GBO}" stroke-width="16" fill="none" stroke-linecap="round"/><path d="M18,20 Q40,-12 46,-48 M34,-4 Q62,-14 82,-44 M44,-30 Q36,-56 22,-70 M66,-24 Q86,-18 102,-30" stroke="${c}" stroke-width="8" fill="none" stroke-linecap="round"/>`)],
  six: ["Six spikes", c => [-62, -38, -13, 13, 38, 62].map(a => `<path d="M-11,24 L0,-50 L11,24Z" fill="${c}" ${gbo(4)} transform="rotate(${a} 0 50)"/>`).join("")],
  crown: ["King's crown", () => `<path d="M-46,18 L-54,-38 L-27,-14 L0,-52 L27,-14 L54,-38 L46,18Z" fill="#3a3550" ${gbo()}/><path d="M-44,8 H44" stroke="#8a7fb8" stroke-width="5"/>${[-54, 0, 54].map((x, i) => `<circle cx="${x}" cy="${i === 1 ? -54 : -40}" r="8" fill="#ff3b30" ${gbo(3)}/>`).join("")}`],
};
const GBLEGN = { 4: "Four", 6: "Six", 8: "Eight", 12: "Twelve", 100: "One hundred" };
const gbLimb = (d, w, c) => `<path d="${d}" stroke="${GBO}" stroke-width="${w + 10}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const GBLEGS = {
  claw: ["Claws", (hx, hy, fx, w, c) => gbLimb(`M${hx},${hy} Q${hx + 40},${hy + 24} ${fx},404`, w, c) + `<path d="M${fx - w * .9},420 l${w * .35},${-w * .8} l${w * .3},${w * .5} l${w * .3},${-w * .7} l${w * .3},${w * .7} l${w * .3},${-w * .5} l${w * .35},${w * .8}Z" fill="${GB_BONE}" ${gbo(3)}/>`],
  spider: ["Spider", (hx, hy, fx, w, c) => { const kx = (hx + fx) / 2 + 26, ky = hy - 74 - fx * .12, t = w * .62; return gbLimb(`M${hx},${hy} L${kx},${ky}`, t, c) + `<path d="M${kx - t * .7},${ky} L${kx + t * .8},${ky - t * .3} L${fx + 10},420Z" fill="${c}" ${gbo()}/><path d="M${kx - t},${ky + 2} l-4,-22 l14,12Z" fill="${GB_BONE}" ${gbo(3)}/>`; }],
  tentacle: ["Tentacles", (hx, hy, fx, w, c, c2) => gbLimb(`M${hx},${hy} C${hx + 50},${hy + 10} ${fx - 50},410 ${fx},408 Q${fx + 34},406 ${fx + 24},380`, w * .85, c) + [.3, .5, .7, .9].map(t => { const u = 1 - t, p = (a, b, e, d) => u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * e + t * t * t * d; return `<circle cx="${p(hx, hx + 50, fx - 50, fx).toFixed(1)}" cy="${p(hy, hy + 10, 410, 408).toFixed(1)}" r="${w * .2}" fill="${c2}"/>`; }).join("")],
  stone: ["Stone pillars", (hx, hy, fx, w, c) => `<path d="M${hx - w * .7},${hy} L${hx + w * .8},${hy - 6} L${fx + w * .85},372 L${fx + w * 1.05},420 H${fx - w * 1.05} L${fx - w * .75},372Z" fill="${c}" ${gbo()}/><path d="M${fx - w * .6},386 l${w * .5},-12 l${w * .6},10" stroke="${shade(c, .55)}" stroke-width="5" fill="none"/>${[-.6, 0, .6].map(k => `<path d="M${fx + k * w - w * .24},420 q${w * .24},${-w * .5} ${w * .48},0Z" fill="${GB_BONE}" ${gbo(3)}/>`).join("")}`],
  slime: ["Slime", (hx, hy, fx, w, c) => `<path d="M${hx - w * .8},${hy} Q${hx + w},${hy + 40} ${fx - w * .4},384 Q${fx - w * 1.6},400 ${fx - w * 1.7},420 H${fx + w * 1.7} Q${fx + w * 1.5},398 ${fx + w * .5},384 Q${hx + w * 2.2},${hy + 30} ${hx + w * .8},${hy - 8}Z" fill="${c}" ${gbo()}/><circle cx="${fx}" cy="400" r="${w * .22}" fill="#fff" opacity=".45"/>`],
};
function gbLegs(L, B, c, c2) {
  const art = GBLEGS[L.legs][1], [hw, hy] = B.hip;
  const n = +L.legn === 100 ? 11 : +L.legn / 2, w = n > 10 ? 13 : n > 5 ? 22 : n > 3 ? 27 : n > 2 ? 32 : 40;   // a "hundred" legs is as many as fit
  return Array.from({ length: n }, (_, k) => n - 1 - k).map(i => { const t = n === 1 ? .5 : i / (n - 1), hx = 34 + t * (hw - 34), fx = 46 + t * (w < 20 ? 204 : 200);
    const s = art(hx, hy - t * 26, fx, w, shade(c, i % 2 ? .78 : .9), c2); return `<g class="gbleg" style="animation-delay:-${(i * .37 % 1.4).toFixed(2)}s"><g transform="translate(280 0)">${s}</g><g transform="translate(280 0) scale(-1 1)">${s}</g></g>`; }).join("");
}
// What's on its back, behind the body.
const gbAbout = s => `<g transform="translate(280 0)">${s}</g><g transform="translate(280 0) scale(-1 1)">${s}</g>`;
const GBBACK = {
  none: ["None", () => ""],
  spikes: ["Spikes", () => gbAbout([[20, 130, -6], [70, 140, 12], [118, 160, 28], [160, 196, 48], [186, 244, 68]].map(([x, y, a]) => `<path d="M-22,24 L0,-74 L22,24Z" fill="${GB_BONE}" ${gbo()} transform="translate(${x} ${y}) rotate(${a})"/>`).join(""))],
  wings: ["Bat wings", (c, c2) => gbAbout(`<g class="gbwing"><path d="M80,200 Q120,40 258,-50 Q250,10 272,60 Q244,66 240,110 Q206,108 196,156 Q160,160 150,220Z" fill="${c2}" ${gbo()}/><path d="M80,200 Q120,40 258,-50 M100,150 Q190,60 272,60 M110,160 Q180,110 240,110" stroke="${shade(c, .7)}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M252,-46 l22,-30 l-4,36Z" fill="${GB_BONE}" ${gbo(3)}/></g>`)],
  sixwings: ["Six wings", (c, c2) => gbAbout(`<g class="gbwing">${[[-40, 1], [-4, .9], [34, .78]].map(([a, k]) => `<path d="M60,0 Q110,-62 216,-66 Q190,-36 200,-8 Q160,-14 146,18 Q106,10 72,34Z" fill="${c2}" ${gbo()} transform="translate(30 200) rotate(${a}) scale(${k})"/>`).join("")}</g>`)],
  tentacles: ["Tentacles", (c, c2) => gbAbout([["M60,170 Q60,40 150,0 Q190,-20 180,-56", 24], ["M120,190 Q160,90 226,86 Q262,80 250,40", 22], ["M150,230 Q210,170 250,190 Q276,196 270,160", 18]].map(([d, w], i) => `<g class="gbwave" style="animation-delay:-${i * .6}s">${gbLimb(d, w, i % 2 ? c : c2)}</g>`).join(""))],
  crystals: ["Crystals", (c, c2, g) => gbAbout([[24, 140, -4, 1.1], [84, 150, 18, .9], [140, 180, 38, 1]].map(([x, y, a, k]) => `<path d="M-24,30 L-28,-50 L0,-100 L28,-50 L24,30Z M0,-100 V30" fill="${g}" fill-opacity=".85" ${gbo()} transform="translate(${x} ${y}) rotate(${a}) scale(${k})"/>`).join(""))],
  fortress: ["A whole castle", (c, c2, g) => `<path d="M170,170 V46 h-10 v-26 h16 v12 h14 v-12 h16 v12 h14 v-12 h16 v26 h-8 V-24 h-10 v-28 h16 v13 h16 v-13 h20 v13 h16 v-13 h20 v13 h16 v-13 h16 v28 h-10 V46 h-8 v-26 h16 v12 h14 v-12 h16 v12 h14 v-12 h16 v26 h-10 V170Z" fill="#4c465f" ${gbo()}/><path d="M280,-52 v-34 l40,11 l-40,12" fill="#d8303a" ${gbo(4)}/>${[[194, 80], [366, 80], [262, 4], [298, 4], [280, 44]].map(([x, y]) => `<path d="M${x - 8},${y + 20} v-16 a8,9 0 0 1 16,0 v16Z" fill="${g}" ${gbo(3)}/>`).join("")}`],
};
const GBTAIL = {
  none: ["None", () => ""],
  sting: ["Poison sting", (c, c2) => gbLimb("M420,290 Q556,300 530,170 Q516,96 452,80", 28, c) + `<path d="M466,104 Q420,92 396,40 Q450,44 478,74Z" fill="#8dff5c" ${gbo()}/><circle cx="396" cy="62" r="7" fill="#8dff5c" class="gbdrip"/>`],
  club: ["Spiked club", c => gbLimb("M420,300 Q520,310 524,210", 30, c) + `<circle cx="520" cy="170" r="36" fill="${shade(c, .75)}" ${gbo()}/>${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<path d="M-9,-32 L0,-58 L9,-32Z" fill="${GB_BONE}" ${gbo(3)} transform="translate(520 170) rotate(${a})"/>`).join("")}`],
  snake: ["Another head", (c, c2, g) => gbLimb("M420,300 Q556,300 516,190 Q504,150 520,120", 28, c) + `<g transform="translate(520 92) scale(.52) rotate(12)">${GBHEAD.jaws.art(c, c2)}${gbEyes("2", GBHEAD.jaws.eye, g)}</g>`],
  fire: ["Burning tail", c => gbLimb("M420,300 Q530,310 520,200", 26, c) + `<g class="gbflick"><path d="M520,90 Q566,150 552,186 Q540,220 514,214 Q478,206 486,164 Q500,170 502,152 Q500,118 520,90Z" fill="#ff7a1a" ${gbo()}/><path d="M522,140 Q544,172 530,196 Q512,206 506,186 Q516,170 522,140Z" fill="#ffd54a"/></g>`],
};
const GBBELLY = {
  none: ["None", () => ""],
  maw: ["Huge mouth", (c, c2) => `<path d="M-96,-34 Q0,-4 96,-34 Q92,50 46,66 Q0,76 -46,66 Q-92,50 -96,-34Z" fill="#2a0612" ${gbo()}/><path d="M-34,66 Q-26,26 0,30 Q26,26 34,66 Q0,76 -34,66Z" fill="${c2}"/>${gbTeeth(-92, -32, 92, -32, 14, 12, 30)}${gbTeeth(-66, 48, 66, 48, 18, 10, -26)}`],
  eye: ["Giant eye", (c, c2, g) => `<path d="M-92,6 Q-50,-58 0,-58 Q50,-58 92,6 Q50,64 0,64 Q-50,64 -92,6Z" fill="#f3ece6" ${gbo()}/><path d="M-80,4 q24,-8 34,2 M-60,30 q18,-8 28,0 M82,4 q-22,-10 -34,0 M58,34 q-18,-10 -28,-2" stroke="#c8404e" stroke-width="4" fill="none"/><circle cy="3" r="38" fill="${c2}" ${gbo(4)}/><ellipse cy="3" rx="10" ry="31" fill="${GBO}"/><circle cx="-14" cy="-13" r="8" fill="#fff"/>`],
  star: ["The Black Star", () => `<circle r="66" fill="#a855f7" opacity=".3" class="gbpulse"/><path d="${Array.from({ length: 16 }, (_, i) => { const a = i * Math.PI / 8, r = i % 2 ? 24 : i % 4 ? 44 : 66; return `${i ? "L" : "M"}${(Math.sin(a) * r).toFixed(1)},${(-Math.cos(a) * r).toFixed(1)}`; }).join("")}Z" fill="#0c0616" stroke="#c77dff" stroke-width="6" stroke-linejoin="round"/><circle r="9" fill="#f0dcff"/>`],
  cage: ["Bone cage", () => `<path d="M-74,-44 Q0,-72 74,-44 V42 Q0,74 -74,42Z" fill="#120a1c" ${gbo()}/>${[[-38, 12, "#8dff5c"], [2, 22, "#ffc93a"], [40, 8, "#5cd0ff"]].map(([x, y, c], i) => `<g class="gbwave" style="animation-delay:-${i * .7}s"><path d="M${x - 15},${y + 22} q0,-42 15,-42 q15,0 15,42 l-8,-7 l-7,7 l-7,-7Z" fill="${c}" opacity=".9"/><circle cx="${x - 5}" cy="${y}" r="3" fill="${GBO}"/><circle cx="${x + 5}" cy="${y}" r="3" fill="${GBO}"/></g>`).join("")}${[-72, -44, -15, 15, 44, 72].map(x => `<path d="M${x},-46 Q${x * 1.12},0 ${x},46" stroke="${GBO}" stroke-width="15" fill="none" stroke-linecap="round"/><path d="M${x},-46 Q${x * 1.12},0 ${x},46" stroke="${GB_BONE}" stroke-width="8" fill="none" stroke-linecap="round"/>`).join("")}`],
};
// What its body is covered in, clipped to the body.
const gbGrid = (dx, dy, f) => { let s = ""; for (let y = 110, j = 0; y < 420; y += dy, j++) for (let x = 20 + (j % 2) * dx / 2; x < 560; x += dx) s += f(x, y, Math.round(x + y * 7)); return s; };
const GBSKIN = {
  smooth: ["Smooth", () => ""],
  scales: ["Scales", c => `<path d="${gbGrid(38, 24, (x, y) => `M${x - 18},${y} q18,28 36,0`)}" stroke="${shade(c, .6)}" stroke-width="5" fill="none"/>`],
  fur: ["Shaggy fur", c => `<path d="${gbGrid(30, 26, (x, y, i) => `M${x},${y} q${i % 2 ? 6 : -6},14 ${i % 3 - 1},30`)}" stroke="${shade(c, .62)}" stroke-width="6" fill="none" stroke-linecap="round"/>`],
  warts: ["Warts", (c, c2) => gbGrid(62, 46, (x, y, i) => `<circle cx="${x + i % 17 - 8}" cy="${y + i % 13 - 6}" r="${8 + i % 9}" fill="${i % 3 ? shade(c, .72) : c2}" stroke="${shade(c, .5)}" stroke-width="3"/>`)],
  ribs: ["Ribs", c => `<path d="M150,160 Q280,400 410,160Z" fill="${shade(c, .4)}"/><path d="M280,140 V350" stroke="${GBO}" stroke-width="24"/><path d="M280,140 V350" stroke="${GB_BONE}" stroke-width="13"/>${[176, 214, 252, 290].map((y, i) => `<path d="M${130 + i * 14},${y} Q280,${y + 46} ${430 - i * 14},${y}" stroke="${GBO}" stroke-width="23" fill="none" stroke-linecap="round"/><path d="M${130 + i * 14},${y} Q280,${y + 46} ${430 - i * 14},${y}" stroke="${GB_BONE}" stroke-width="12" fill="none" stroke-linecap="round"/>`).join("")}`],
  stone: ["Stone armour", c => `<path d="${gbGrid(92, 52, (x, y, i) => `M${x - 46},${y - 18} L${x - 10},${y - 26} L${x + 40},${y - 16} L${x + 44},${y + 20} L${x - 4},${y + 28} L${x - 44},${y + 18}Z`)}" fill="${shade(c, 1.25)}" fill-opacity=".5" stroke="${shade(c, .45)}" stroke-width="6" stroke-linejoin="round"/>`],
  lava: ["Molten cracks", () => `<g class="gbglowing"><path d="M120,160 L160,210 L140,260 L186,300 L170,350 M220,130 L236,180 L208,216 L250,262 L236,320 M340,130 L326,186 L360,220 L322,268 L340,330 M440,170 L404,214 L424,262 L386,300 L400,346 M160,210 L208,216 M360,220 L404,214 M186,300 L236,320 M340,330 L386,300" stroke="#c22f1c" stroke-width="15" fill="none" stroke-linejoin="round"/><path d="M120,160 L160,210 L140,260 L186,300 L170,350 M220,130 L236,180 L208,216 L250,262 L236,320 M340,130 L326,186 L360,220 L322,268 L340,330 M440,170 L404,214 L424,262 L386,300 L400,346 M160,210 L208,216 M360,220 L404,214 M186,300 L236,320 M340,330 L386,300" stroke="#ffb03a" stroke-width="6" fill="none" stroke-linejoin="round"/></g>`],
  runes: ["Ancient runes", (c, c2, g) => `<g class="gbglowing" stroke="${GBGLOW[g][0] === GBGLOW.void[0] ? "#a855f7" : GBGLOW[g][0]}" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round">${[[150, 220], [204, 180], [196, 300], [280, 152], [364, 300], [356, 180], [410, 220], [150, 300], [410, 300]].map(([x, y], i) => `<path transform="translate(${x} ${y})" d="${["M-12,-16 V16 M-12,-16 L12,0 L-12,6", "M0,-18 L14,0 L0,18 L-14,0Z M0,-18 V18", "M-12,16 L0,-16 L12,16 M-12,0 H12", "M-14,-10 H14 M0,-10 V18 M-10,6 L0,18 L10,6", "M12,-16 L-10,0 L12,16"][i % 5]}"/>`).join("")}</g>`],
};
// Breath: [name, two colours, the shape of each puff]. Roar! blows it (gbRoar).
const GBBREATH = { mist: ["Poisonous green mist", "#7dff4a", "#2f8a1e", "mist"], black: ["Black death mist", "#4a3a66", "#120a1c", "mist"], fire: ["Fire", "#ffc93a", "#f0441a", "fire"], blue: ["Blue fire", "#a8ecff", "#2a6cf0", "fire"],
  ice: ["Ice", "#ffffff", "#6fc8f0", "ice"], bolt: ["Lightning", "#fff6a8", "#5c8dff", "bolt"], slime: ["Slime", "#b8ff3a", "#5f9a12", "slime"], bees: ["Bees", "", "", "bees"] };
// Where the heads go: their middles, sizes and tilts. One big one, or a crowd of smaller ones.
function gbHeads(n) {
  if (+n === 12) return [...gbHeads(7).map(h => ({ ...h, y: h.y - 34, s: .46 })), ...[-.8, -.4, 0, .4, .8].map(t => ({ t: t * .9, x: 280 + t * 214, y: 92 + Math.abs(t) * 60, s: .5 }))];
  const N = +n, s = { 1: 1.32, 2: 1.02, 3: .88, 5: .64, 7: .55 }[N], W = { 1: 0, 2: 108, 3: 168, 5: 214, 7: 232 }[N], y = { 1: 82, 2: 40, 3: 24, 5: 4, 7: 4 }[N];
  return Array.from({ length: N }, (_, i) => { const t = N === 1 ? 0 : i / (N - 1) * 2 - 1; return { t, x: 280 + t * W, y: y + t * t * (N > 2 ? 104 : 0) + (N > 3 && i % 2 ? 30 : 0), s }; });
}
let gbId = 0;
function gribArt(L = save.gribbly, view = GB_VIEW) {
  const id = "gb" + ++gbId, B = GBBODY[L.body] || GBBODY.hulk, H = GBHEAD[L.head] || GBHEAD.devourer, c = GBCOL[L.col][0], c2 = GBCOL[L.col2][0], g = GBGLOW[L.glow][0] === GBGLOW.void[0] ? "#a855f7" : GBGLOW[L.glow][0];
  const horn = L.horns === "branch" ? "#6b5a48" : GB_BONE;
  // The heads at the sides first, so the middle ones are in front.
  const heads = gbHeads(L.heads).sort((a, b) => Math.abs(b.t) - Math.abs(a.t) || a.y - b.y).map((h, i) => {
    const nx = 280 + h.t * B.neck[0] * .72, ny = B.neck[1] + 34 + h.t * h.t * 34, w = 50 * h.s + 10, d = `M${nx.toFixed(0)},${ny.toFixed(0)} Q${(nx + (h.x - nx) * .2).toFixed(0)},${(h.y + 60).toFixed(0)} ${h.x.toFixed(0)},${(h.y + 20).toFixed(0)}`;
    return `<g class="gbhead" style="animation-delay:-${(i * .83 % 3).toFixed(2)}s">${gbLimb(d, w, shade(c, .86))}<path d="${d}" stroke="${shade(c, .6)}" stroke-width="${(w * .86).toFixed(0)}" stroke-dasharray="5 15" fill="none"/><g transform="translate(${h.x.toFixed(0)} ${h.y.toFixed(0)}) rotate(${(h.t * 20).toFixed(0)}) scale(${h.s})"><g transform="translate(0 ${H.top})">${GBHORNS[L.horns][1](horn)}</g>${H.art(c, c2)}${gbEyes(L.eyes, H.eye, L.glow)}</g></g>`; }).join("");
  return `<svg viewBox="${view}" width="100%" height="100%"><clipPath id="${id}"><path d="${B.d}"/></clipPath><linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(c, 1.18)}"/><stop offset="1" stop-color="${shade(c, .7)}"/></linearGradient>
    ${GBBACK[L.back][1](c, c2, g)}${GBTAIL[L.tail][1](c, c2, L.glow)}${gbLegs(L, B, c, c2)}<path d="${B.d}" fill="url(#${id}g)" ${gbo(6)}/>${B.over ? B.over(c) : ""}<g clip-path="url(#${id})">${GBSKIN[L.skin][1](c, c2, L.glow)}</g><path d="${B.d}" fill="none" ${gbo(6)}/>
    <g transform="translate(${B.belly[0]} ${B.belly[1]}) scale(${B.neck[0] < 110 ? .86 : 1})">${GBBELLY[L.belly][1](c, c2, g)}</g>${heads}</svg>`;
}

// --- The stage: the bottom of the pit -------------------------------------------------------------------------------
const PIT_ART = `<svg viewBox="0 0 560 480" width="560" height="480"><rect width="560" height="480" fill="#1a1328"/><radialGradient id="pitg" cx=".5" cy=".3" r=".75"><stop offset="0" stop-color="#5d4a86"/><stop offset=".6" stop-color="#2f2549"/><stop offset="1" stop-color="#140e20"/></radialGradient><rect width="560" height="480" fill="url(#pitg)"/>
  ${Array.from({ length: 40 }, (_, i) => `<rect x="${(i % 8) * 78 - (Math.floor(i / 8) % 2) * 38}" y="${Math.floor(i / 8) * 74}" width="72" height="68" rx="10" fill="#000" opacity="${(.06 + srnd(i + 20) * .16).toFixed(2)}"/>`).join("")}
  <path d="M0,0 H560 V22 L530,52 L504,20 L470,60 L440,18 L396,44 L360,14 L318,34 L280,12 L236,38 L198,14 L160,46 L122,18 L88,58 L52,20 L26,48 L0,24Z" fill="#0d0916"/>
  ${[36, 524].map((x, i) => `<path d="M${x - 7},236 h14 l-4,70 h-6Z" fill="#6b4a2c" stroke="#0d0916" stroke-width="4"/><g class="gbflick"><path d="M${x},186 q24,30 12,48 q-12,10 -24,0 q-12,-18 12,-48Z" fill="#7dff4a" stroke="#0d0916" stroke-width="4"/><path d="M${x},208 q10,16 4,26 q-6,4 -10,-2 q-4,-10 6,-24Z" fill="#e6ffc8"/></g><circle cx="${x}" cy="216" r="62" fill="#7dff4a" opacity=".1"/>`).join("")}
  ${[[86, 0, 5], [474, 0, 6]].map(([x, y, n]) => Array.from({ length: n }, (_, i) => `<ellipse cx="${x}" cy="${y + 12 + i * 24}" rx="${i % 2 ? 4 : 9}" ry="15" fill="none" stroke="#0d0916" stroke-width="9"/><ellipse cx="${x}" cy="${y + 12 + i * 24}" rx="${i % 2 ? 4 : 9}" ry="15" fill="none" stroke="#7a7590" stroke-width="4"/>`).join("")).join("")}
  <path d="M0,394 Q140,374 280,380 Q420,374 560,394 V480 H0Z" fill="#3b2f4a" stroke="#0d0916" stroke-width="5"/>${[[40, 450], [180, 466], [400, 462], [520, 444]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="44" ry="8" fill="#000" opacity=".2"/>`).join("")}
  <g transform="translate(70 452) rotate(-12)"><path d="M-26,0 H26" stroke="#0d0916" stroke-width="13" stroke-linecap="round"/><path d="M-26,0 H26" stroke="#e9dfc4" stroke-width="7" stroke-linecap="round"/></g><path d="M478,458 q-12,-30 14,-32 q26,2 14,32 l-6,-3 v6 h-16 v-6Z" fill="#e9dfc4" stroke="#0d0916" stroke-width="4"/><circle cx="486" cy="444" r="4.5" fill="#0d0916"/><circle cx="498" cy="444" r="4.5" fill="#0d0916"/></svg>`;
// Tiny knights, to show how big a gribbly is; the first is Lily, holding up the Crystal of Light.
const gbKnight = (x, i) => `<g transform="translate(${x} 0)"><g class="gbtiny" style="--go:${x < 280 ? -1 : 1};animation-delay:${(i * .09).toFixed(2)}s"><path d="M-5,0 v-9 M5,0 v-9" stroke="#0d0916" stroke-width="5"/><rect x="-8" y="-23" width="16" height="16" rx="5" fill="${i ? "#9aa4b8" : "#d8303a"}" stroke="#0d0916" stroke-width="2.5"/><circle cy="-29" r="7.5" fill="${i ? "#c4ccda" : "#f0c39a"}" stroke="#0d0916" stroke-width="2.5"/>${i ? `<path d="M-5,-30 h10" stroke="#0d0916" stroke-width="3"/><path d="M12,0 V-42" stroke="#0d0916" stroke-width="4"/><path d="M12,-50 l5,11 h-10Z" fill="#e8eef8" stroke="#0d0916" stroke-width="2"/>` : `<path d="M-8,-28 q-3,-12 8,-12 q11,0 8,12 l4,10 l-6,-2 l0,-8 q-6,-5 -12,0Z" fill="#7a3f1c" stroke="#0d0916" stroke-width="2"/><path d="M7,-19 L14,-36" stroke="#0d0916" stroke-width="4"/><circle cx="15" cy="-44" r="15" fill="#ffe27a" opacity=".4"/><path d="M15,-54 l6,9 l-6,11 l-6,-11Z" fill="#ffe27a" stroke="#0d0916" stroke-width="2"/>`}</g></g>`;
const PIT_AT = [32, 4, .886];   // where the gribbly's board goes on the stage (x, y, scale); its feet at y = 456
function drawPit() {
  $("stage").style.background = "#1a1328";
  $("nametag").textContent = save.editingGribbly >= 0 ? save.gribblies[save.editingGribbly].name : "New monster";
  $("pitpad").innerHTML = `${PIT_ART}<div id="gbody">${gribArt()}</div><svg class="gbknights" viewBox="0 0 560 60" width="560" height="60">${[58, 96, 462, 500].map(gbKnight).join("")}</svg><div id="gbfx"></div>`;
}
let gbTimers = [];
const gbLater = (ms, f) => gbTimers.push(setTimeout(f, ms));
function pitStop() { gbTimers.forEach(clearTimeout); gbTimers = []; }
const gbAt = h => [PIT_AT[0] + h.x * PIT_AT[2], PIT_AT[1] + (h.y + 90) * PIT_AT[2]];   // a head's place on the stage
function gbDo(cls) { const b = $("pitpad"); b.classList.remove("gbroar", "gbgulp"); void b.offsetWidth; b.classList.add(cls); gbLater(2300, () => b.classList.remove(cls)); }
// Roar!: every head breathes at once, the pit shakes and the knights run for it.
function gbRoar() {
  const fx = $("gbfx"); if (!fx) return;
  pitStop(); gbDo("gbroar");
  const [, a, b, kind] = GBBREATH[save.gribbly.breath], hs = gbHeads(save.gribbly.heads), each = Math.max(5, Math.round(44 / hs.length)), k = Math.max(.6, hs[0].s);
  fx.innerHTML = hs.map((h, j) => { const [x, y] = gbAt(h); return Array.from({ length: each }, (_, i) => { const r = srnd(i * 7 + j * 31), q = srnd(i * 5 + j * 17 + 3), ang = (kind === "bolt" ? 30 : 46) * (r - .5) * 2 + h.t * -18, far = 150 + q * 190, dx = Math.sin(ang * Math.PI / 180) * far * 1.3, dy = Math.cos(ang * Math.PI / 180) * far;
    return `<i class="gbp gbp-${kind}" style="left:${x.toFixed(0)}px;top:${(y + 30 * h.s).toFixed(0)}px;--x:${dx.toFixed(0)}px;--y:${dy.toFixed(0)}px;--a:${a};--b:${b};--k:${(k * (.8 + q * .9)).toFixed(2)};--r:${(-ang).toFixed(0)}deg;animation-delay:${(i / each * .9 + .15).toFixed(2)}s">${kind === "bees" ? "🐝" : ""}</i>`; }).join(""); }).join("");
  gbLater(2300, () => fx.innerHTML = "");
  gbSound(hs.length);
}
function gbSound(n) {
  if (location.search.includes("check")) return;
  try {
    const ac = spellSound.ac = spellSound.ac || new AudioContext(), t = ac.currentTime;
    for (let i = 0; i < Math.min(4, n); i++) { const o = ac.createOscillator(), g = ac.createGain(), w = ac.createOscillator(), m = ac.createGain(), at = t + i * .06;
      o.type = "sawtooth"; o.frequency.setValueAtTime(58 + i * 23, at); o.frequency.linearRampToValueAtTime(104 + i * 30, at + .4); o.frequency.exponentialRampToValueAtTime(34 + i * 9, at + 1.7);
      w.frequency.value = 21 + i * 5; m.gain.value = 22; w.connect(m).connect(o.frequency); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(.07, at + .15); g.gain.exponentialRampToValueAtTime(.0005, at + 1.8);
      o.connect(g).connect(ac.destination); o.start(at); w.start(at); o.stop(at + 1.9); w.stop(at + 1.9); }
  } catch (e) {}
}
// Feed it!: something silly drops into the pit and is gone in one gulp.
const GB_SNACKS = { "🛋️": "One sofa. It wants the cushions too.", "🚌": "It swallowed a bus! (It was empty.)", "🍕": "Pizza! It ate the box as well.", "🧦": "A thousand smelly socks. Delicious!", "🎂": "It isn't even its birthday.", "🚽": "Nobody knows why it likes toilets.", "🥦": "Broccoli. BLEURGH!", "⛵": "Crunchy on the outside, soggy in the middle.", "🗿": "That one will take a week to digest.", "🧀": "Extra stinky. Just how it likes it.", "🚲": "It burped up the bell. Ding!", "🍉": "Pips and all." };
let gbLastSnack = "";
function gbFeed() {
  const fx = $("gbfx"); if (!fx) return;
  pitStop(); fx.innerHTML = "";
  const L = Object.keys(GB_SNACKS).filter(s => s !== gbLastSnack), s = gbLastSnack = L[Math.random() * L.length | 0], hs = gbHeads(save.gribbly.heads), h = hs[Math.random() * hs.length | 0], [x, y] = gbAt(h);
  fx.innerHTML = `<span class="gbsnack" style="left:${x.toFixed(0)}px;top:${(y + 34 * h.s).toFixed(0)}px">${s}</span>`;
  gbLater(800, () => { gbDo("gbgulp"); tune([[180, 1], [120, 1], [70, 2]], .09, "sawtooth", .06); fx.innerHTML = `<span class="gbword" style="left:${Math.max(90, Math.min(470, x)).toFixed(0)}px;top:${Math.max(60, y).toFixed(0)}px">GULP!</span>`; remark(`${s} ${GB_SNACKS[s]}`, 2600); gbLater(1400, () => fx.innerHTML = ""); });
}

// --- The panel ------------------------------------------------------------------------------------------------------
// Each choice: its title and list (an object of things with a name, or a [name, …], or just a name).
const GBROWS = { body: ["Body", GBBODY], skin: ["Covered in", GBSKIN], belly: ["On its belly", GBBELLY], heads: ["How many heads?", GBHEADS], head: ["Kind of head", GBHEAD], eyes: ["Eyes on each head", GBEYES], horns: ["Horns", GBHORNS],
  legn: ["How many legs?", GBLEGN], legs: ["Kind of legs", GBLEGS], back: ["On its back", GBBACK], tail: ["Tail", GBTAIL], col: ["Body colour", GBCOL], col2: ["Second colour", GBCOL], glow: ["Glowing eyes", GBGLOW], breath: ["Breath", GBBREATH] };
const gbName = o => typeof o === "string" ? o : o.name || (o[0][0] === "#" ? o[1] : o[0]);
function gbThumb(part, v) {
  const L = { ...save.gribbly, [part]: v };
  if (["col", "col2", "glow"].includes(part)) return `<span class="gbsw" style="background:${GBROWS[part][1][v][0]}${v === "void" ? ";border-color:#a855f7" : ""}"></span>`;
  if (part === "breath") { const [, a, b, k] = GBBREATH[v]; return k === "bees" ? `<span class="gbsw gbbees">🐝</span>` : `<span class="gbsw gbp-${k}s" style="--a:${a};--b:${b}"></span>`; }
  if (part === "head" || part === "eyes" || part === "horns") return gribArt({ ...L, heads: "1", back: "none" }, part === "eyes" ? "180 -40 200 180" : part === "horns" ? "130 -100 300 270" : "160 -60 240 230");
  if (part === "legs" || part === "legn") return gribArt(L, "0 130 560 300");
  return gribArt(L);
}
const gribPanel = parts => `<div class="brow"><button class="big go" data-gbroar>😤 ROAR!</button><button class="big" data-gbfeed>🍖 Feed it!</button></div>` + parts.map(part => { const [title, list] = GBROWS[part], cols = ["col", "col2", "glow", "breath"].includes(part);
  return `<h3>${title}</h3><div class="opts sopts">` + Object.entries(list).map(([v, o]) => `<button class="opt sopt${String(save.gribbly[part]) === v ? " on" : ""}" data-gb="${part}|${v}" title="${gbName(o)}"><span class="pthumb sthumb gbthumb${cols ? " gbcol" : ""}">${gbThumb(part, v)}</span><span class="scenename">${gbName(o)}</span></button>`).join("") + `</div>`; }).join("");
function gribClick(e) {
  if (e.target.closest("[data-gbroar]")) return gbRoar();
  if (e.target.closest("[data-gbfeed]")) return gbFeed();
  const o = e.target.closest("[data-gb]"); if (!o) return;
  const [part, v] = o.dataset.gb.split("|"); save.gribbly[part] = v;
  store(); render();
  if (part === "breath") gbRoar();   // show the breath straight away
}
function gribSurprise() {
  const any = o => { const v = Object.keys(o); return v[Math.floor(Math.random() * v.length)]; };
  for (const part in GBROWS) save.gribbly[part] = any(GBROWS[part][1]);
  while (save.gribbly.eyes === "none") save.gribbly.eyes = any(GBEYES);
  while (save.gribbly.col2 === save.gribbly.col) save.gribbly.col2 = any(GBCOL);
  save.editingGribbly = -1;   // a surprise is a new gribbly
  store(); render();
}
// An older save might hold a choice that's gone.
for (const part in GBROWS) if (!GBROWS[part][1][save.gribbly[part]]) save.gribbly[part] = GRIB_START[part];

// --- On the map -----------------------------------------------------------------------------------------------------
// A hole in the ground ringed with bones, and your newest monster looming out of it.
// (With overflow, so that antlers and tentacles aren't cut off at the edge of the board.)
const gribNest = (L, ...box) => nest(gribArt(L), ...box).replace("<svg ", '<svg overflow="visible" ');
MONSTER_BUILDING_ART.pit = () => {
  const L = { ...GRIB_START, ...save.gribblies.at(-1)?.pick }, spike = (x, y, r, k = 1) => `<path d="M-17,8 Q-6,-40 8,-74 Q20,-36 17,8Z" fill="${GB_BONE}" ${gbo()} transform="translate(${x} ${y}) rotate(${r}) scale(${k})"/>`;
  return `<ellipse cx="0" cy="-30" rx="262" ry="84" fill="#120c1c" ${gbo(6)}/><ellipse cx="0" cy="-26" rx="236" ry="66" fill="#000"/><ellipse cx="0" cy="-20" rx="190" ry="44" fill="#7dff4a" opacity=".2"/>${[[-214, -74, -22], [-130, -100, -12], [-44, -110, -4], [44, -110, 4], [130, -100, 12], [214, -74, 22]].map(a => spike(...a, .8)).join("")}
    <clipPath id="pitclip"><path d="M-320,-520 H320 V-26 H236 Q200,40 0,40 Q-200,40 -236,-26 H-320Z"/></clipPath><g clip-path="url(#pitclip)">${rampLoose() ? `<path d="M-150,-60 L-90,-20 L-120,10 M120,-70 L80,-24 L130,4" stroke="#7dff4a" stroke-width="6" fill="none" opacity=".5"/>` : `<g class="mwstomp">${gribNest(L, -236, -376, 472, 438)}</g>`}</g>
    <path d="M-262,-30 Q-258,56 0,56 Q258,56 262,-30 Q240,38 0,38 Q-240,38 -262,-30Z" fill="#5d5180" ${gbo(6)}/>${[[-230, 14, -24], [-150, 40, -12], [150, 40, 12], [230, 14, 24]].map(a => spike(...a)).join("")}
    <g transform="translate(0 46)"><path d="M-112,-30 L106,-36 L120,8 L-106,14Z" fill="#5e4430" ${gbo()}/><text x="4" y="0" text-anchor="middle" font-size="27" font-weight="900" fill="#8dff5c">${rampLoose() ? "GONE OUT" : "MONSTER PIT"}</text></g>`;
};
