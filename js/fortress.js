// The Doom Fortress, a building in the Monster Dimension (monsterworld.js): build a huge fortress, dig its moat and pits, set
// its traps, arm its towers and choose what it's guarding. The attack on it is fortsiege.js. save.fort is the fortress being
// built (like the Space Beast: own/start in game.js's kind()), save.forts the saved ones.
// It's on the wide stage (860 × 480, body.atparty) but keeps Save, New and the gallery (body.atfort). The ground is cut through,
// so you can see into the pit and the moat: the grass is at FO_Y. A fortress is drawn with the middle of its gate at (0, 0),
// 225 to each side and up to 400 high. Nobody gets hurt: everyone who's stopped runs home. The names here start with fo or FO.
const FO_START = { keep: "black", wall: "stone", roof: "cone", roofc: "purple", gate: "bars", glow: "fire", top: "skull", deco: "torches", sky: "storm",
  moat: "water", pit: "none", trap: "none", towers: "2", weapon: "cannon", drop: "none", guard: "none", prize: "doom" };
save.forts = save.forts || [];
save.fort = { ...FO_START, ...save.fort };
if (save.editingFort === undefined) save.editingFort = -1;
const FO_Y = 404, FO_X = 612, FO_K = .92, FO_INK = "#0c0814";   // the grass, the middle of the gate, how big the fortress is drawn, and the outline colour
const foo = (w = 5, c = FO_INK) => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const foTwo = s => `${s}<g transform="scale(-1 1)">${s}</g>`;   // the same on both sides

// --- What it looks like ---------------------------------------------------------------------------------------------
// The walls: colour, name, and what's on them (a 48 × 48 tile).
const FO_WALL = { stone: ["#4b4560", "Black stone", "M0,1 H48 M0,25 H48 M14,1 V25 M36,25 V49"], blood: ["#8a3038", "Red brick", "M0,1 H48 M0,17 H48 M0,33 H48 M10,1 V17 M34,1 V17 M22,17 V33 M46,17 V33 M10,33 V49 M34,33 V49"], slime: ["#4c7a4a", "Slimy stone", "M0,8 q8,14 12,0 q4,22 12,0 q6,12 12,0 q4,16 12,0 M6,36 h14 M30,40 h12"], ice: ["#86c4e0", "Solid ice", "M4,44 L20,4 M18,46 L28,22 M36,30 L46,6"], iron: ["#6a7486", "Iron plates", "M0,1 H48 M1,0 V48 M9,9 h.1 M39,9 h.1 M9,39 h.1 M39,39 h.1"], gold: ["#d8a52c", "Cursed gold", "M0,1 H48 M0,25 H48 M20,9 l6,7 l-6,7 l-6,-7Z M42,32 l5,6 l-5,6 l-5,-6Z"], lava: ["#3a2a30", "Cracked lava rock", "M0,10 L14,20 L10,34 L24,48 M14,20 L34,12 L48,22 M34,12 L30,0"], jelly: ["#a04ac0", "Wobbly jelly", "M10,12 h.1 M34,8 h.1 M22,28 h.1 M42,34 h.1 M8,40 h.1"] };
const FO_COL = { purple: ["#6a3fa0", "Purple"], red: ["#b02a36", "Red"], black: ["#2c2838", "Black"], green: ["#3f8a48", "Green"], blue: ["#2c5fa8", "Blue"], gold: ["#e0aa2c", "Gold"], bone: ["#dcd0b0", "Bone white"], pink: ["#d04a8a", "Hot pink"] };
const FO_GLOW = { fire: ["#ffae3a", "Firelight"], green: ["#7dff5c", "Witch green"], purple: ["#c07aff", "Purple"], red: ["#ff4a4a", "Angry red"], blue: ["#5cd0ff", "Ghost blue"], white: ["#fff6c8", "Bright white"] };
// Roofs: [name, how tall for its half width w, drawing in colour c with the middle of its bottom at (0, 0)].
const FO_ROOF = {
  cone: ["Witch's hats", 1.7, (w, c) => `<path d="M${-w - 8},2 Q${-w * .34},${-w * .5} 0,${-w * 1.7} Q${w * .34},${-w * .5} ${w + 8},2Z" fill="${c}" ${foo()}/><path d="M${-w * .5},${-w * .16} Q${-w * .2},${-w * .7} ${-w * .06},${-w * 1.2}" stroke="#fff" stroke-width="4" opacity=".3" fill="none" stroke-linecap="round"/>`],
  battle: ["Battlements", .62, (w, c) => `<path d="M${-w - 7},2 V${-w * .62} H${-w * .58} V${-w * .3} H${-w * .24} V${-w * .62} H${w * .24} V${-w * .3} H${w * .58} V${-w * .62} H${w + 7} V2Z" fill="${c}" ${foo()}/>`],
  dome: ["Onion domes", 1.75, (w, c) => `<path d="M${-w * .9},2 C${-w * 1.75},${-w * .8} ${-w * .4},${-w * 1.05} 0,${-w * 1.75} C${w * .4},${-w * 1.05} ${w * 1.75},${-w * .8} ${w * .9},2Z" fill="${c}" ${foo()}/><path d="M${-w * .4},0 Q${-w * .7},${-w * .7} 0,${-w * 1.6} Q${w * .7},${-w * .7} ${w * .4},0" stroke="${shade(c, .6)}" stroke-width="4" fill="none"/>`],
  horns: ["Horns", 1.5, (w, c) => foTwo(`<path d="M${w * .2},0 Q${w * 1.1},${-w * .3} ${w * .78},${-w * 1.5} Q${w * 1.8},${-w * .7} ${w + 8},2Z" fill="${shade(c, 1.2)}" ${foo()}/>`) + `<path d="M${-w - 7},2 V${-w * .34} H${w + 7} V2Z" fill="${c}" ${foo()}/>`],
  spikes: ["Spikes", 1.55, (w, c) => `<path d="M${-w - 7},2 L${-w * 1.2},${-w * .95} L${-w * .62},${-w * .3} L${-w * .5},${-w * 1.25} L${-w * .16},${-w * .36} L0,${-w * 1.55} L${w * .16},${-w * .36} L${w * .5},${-w * 1.25} L${w * .62},${-w * .3} L${w * 1.2},${-w * .95} L${w + 7},2Z" fill="${c}" ${foo()}/>`],
  crystal: ["Crystals", 1.7, (w, c) => `${foTwo(`<path d="M${w * .25},2 L${w * .5},${-w * .95} L${w * .86},${-w * 1.15} L${w},${-w * .6} L${w * .9},2Z" fill="${shade(c, .85)}" ${foo()}/>`)}<path d="M${-w * .42},2 L${-w * .46},${-w * 1.1} L0,${-w * 1.7} L${w * .42},${-w * 1.05} L${w * .4},2Z" fill="${shade(c, 1.2)}" ${foo()}/><path d="M${-w * .2},${-w * .1} L${-w * .24},${-w * 1.05} L0,${-w * 1.45}Z" fill="#fff" opacity=".4"/>`],
};
// The great keep in the middle. B(path, how light) is a block of the wall, W(x, y, w, h) a window, R(x, y, w) a roof, g the glow.
// `at` is [height, half width] of the roof on the very top.
const FO_KEEP = {
  black: ["The black keep", [262, 66], ({ B, W, R }) => `${B("M-116,0 V-186 H116 V0Z", .92)}${R(-98, -186, 22)}${R(98, -186, 22)}${B("M-66,-180 V-262 H66 V-180Z")}${W(-30, -222, 16, 34)}${W(30, -222, 16, 34)}${W(0, -150, 22, 40)}${W(-70, -146, 14, 30)}${W(70, -146, 14, 30)}`],
  spires: ["Twisted spires", [282, 34], ({ B, W, R }) => `${B("M-138,0 C-168,-70 -92,-120 -122,-208 H-82 C-58,-120 -110,-70 -70,0Z", .86)}${B("M138,0 C168,-70 92,-120 122,-208 H82 C58,-120 110,-70 70,0Z", .86)}${R(-102, -208, 20)}${R(102, -208, 20)}${B("M-84,0 C-104,-90 -10,-160 -34,-282 H34 C60,-170 -10,-130 84,0Z")}${W(0, -246, 18, 34)}${W(8, -190, 16, 28)}${W(-8, -140, 18, 30)}${W(-104, -180, 12, 22)}${W(104, -180, 12, 22)}`],
  skull: ["Skull Rock", [300, 40], ({ B, g }) => `${B("M-100,-84 Q-150,-140 -134,-212 Q-112,-304 0,-306 Q112,-304 134,-212 Q150,-140 100,-84 L92,0 H-92Z")}${foTwo(`<path d="M18,-190 Q30,-236 74,-224 Q108,-206 96,-166 Q62,-146 26,-158 Q16,-168 18,-190Z" fill="${FO_INK}"/><circle cx="60" cy="-188" r="17" fill="${g}" class="foglow"/><circle cx="60" cy="-188" r="7" fill="#fff"/>`)}<path d="M0,-158 L-16,-126 H16Z" fill="${FO_INK}"/><path d="M-60,-296 l12,26 l-10,18 l14,20" ${foo(4)} fill="none" opacity=".7"/>`],
  volcano: ["Volcano", [268, 22], ({ B, W, R, g }) => `<ellipse cx="0" cy="-280" rx="80" ry="34" fill="${g}" opacity=".35" class="foglow"/>${B("M-196,0 L-62,-272 L-34,-254 L-6,-272 L26,-252 L60,-270 L196,0Z", .9)}<path d="M-50,-262 L-34,-254 L-6,-272 L26,-252 L50,-263 Q42,-206 62,-150 Q40,-138 30,-176 Q20,-226 4,-176 Q-6,-120 -26,-150 Q-30,-210 -50,-190 Q-62,-220 -50,-262Z" fill="${g}" ${foo(4)}/><path d="M-30,-248 Q-24,-200 -18,-170 M28,-246 Q32,-210 44,-170" stroke="#fff" stroke-width="5" opacity=".55" fill="none" stroke-linecap="round"/>${B("M-124,-96 V-190 H-84 V-120Z")}${R(-104, -190, 22)}${W(-104, -160, 12, 24)}${B("M124,-96 V-190 H84 V-120Z")}${R(104, -190, 22)}${W(104, -160, 12, 24)}`, true],
  helmet: ["Giant's helmet", [304, 30], ({ B, g, roof }) => `${foTwo(`<path d="M92,-214 Q190,-214 168,-332 Q232,-232 176,-166 Q140,-140 98,-160Z" fill="${shade(roof, 1.15)}" ${foo()}/>`)}${B("M-108,0 V-190 Q-108,-306 0,-310 Q108,-306 108,-190 V0Z")}<path d="M-92,-204 Q-40,-176 0,-176 Q40,-176 92,-204 L86,-168 Q40,-148 0,-148 Q-40,-148 -86,-168Z" fill="${FO_INK}"/>${foTwo(`<ellipse cx="46" cy="-173" rx="19" ry="9" fill="${g}" class="foglow"/>`)}<path d="M-10,-308 V-150 L0,-110 L10,-150 V-308Z" fill="${roof}" ${foo(4)}/>${foTwo([0, 1, 2].map(i => `<path d="M${34 + i * 20},-132 v14" ${foo(6)}/>`).join(""))}`],
  steps: ["Temple of Doom", [286, 50], ({ B, W, g }) => `${B("M-178,0 V-96 H178 V0Z", .8)}${B("M-140,-92 V-164 H140 V-92Z", .88)}${B("M-100,-160 V-228 H100 V-160Z", .96)}${B("M-58,-224 V-286 H58 V-224Z", 1.06)}<path d="M-30,-252 Q0,-284 30,-252 Q0,-224 -30,-252Z" fill="${g}" ${foo(4)} class="foglow"/><ellipse cx="0" cy="-253" rx="6" ry="15" fill="${FO_INK}"/>${[-78, -42, 42, 78].map(x => W(x, -194, 13, 28)).join("")}${[-114, -76, 76, 114].map(x => W(x, -128, 13, 26)).join("")}`],
};
// The gate, 70 wide and 92 high, its bottom middle at (0, 0). g is the glow, c the roofs' colour.
const FO_GATE = {
  bars: ["Iron bars", g => `<path d="M-35,0 V-58 Q-35,-92 0,-92 Q35,-92 35,-58 V0Z" fill="${shade(g, .55)}" ${foo()}/><path d="M-22,-82 V-4 M-7,-90 V-4 M8,-90 V-4 M22,-82 V-4 M-35,-62 H35 M-35,-34 H35" stroke="#1c1828" stroke-width="6"/><path d="M-26,-6 l4,10 l4,-10Z M-11,-6 l4,10 l4,-10Z M4,-6 l4,10 l4,-10Z M18,-6 l4,10 l4,-10Z" fill="#1c1828"/>`],
  mouth: ["A huge mouth", g => `<path d="M-44,2 Q-58,-60 -34,-88 Q0,-112 34,-88 Q58,-60 44,2Z" fill="#8a2438" ${foo()}/><path d="M-32,0 Q-40,-52 -24,-72 Q0,-88 24,-72 Q40,-52 32,0Z" fill="#1c0812"/><path d="M-16,0 Q-20,-26 0,-30 Q20,-26 16,0Z" fill="#e0607a"/><path d="M-27,-70 l7,24 l8,-30Z M-9,-79 l8,27 l8,-27Z M13,-76 l8,30 l6,-25Z M-32,0 l6,-22 l8,22Z M32,0 l-6,-22 l-8,22Z" fill="#fff6dc" ${foo(3)}/><circle cx="0" cy="-58" r="0" fill="${g}"/>`],
  doors: ["Mighty doors", (g, c) => `<path d="M-35,0 V-58 Q-35,-92 0,-92 Q35,-92 35,-58 V0Z" fill="${shade(c, .8)}" ${foo()}/><path d="M0,-92 V0" ${foo(4)}/><path d="M-34,-62 H34 M-34,-22 H34" stroke="#b8bccb" stroke-width="7"/>${foTwo(`<circle cx="22" cy="-62" r="2.6" fill="${FO_INK}"/><circle cx="22" cy="-22" r="2.6" fill="${FO_INK}"/><circle cx="10" cy="-42" r="6" fill="none" stroke="${g}" stroke-width="4"/>`)}`],
  eye: ["A watching eye", g => `<circle cx="0" cy="-45" r="46" fill="#f2ecec" ${foo()}/><path d="M-42,-58 q16,4 20,-6 M-40,-28 q14,-2 18,6 M42,-56 q-14,4 -18,-6 M40,-26 q-12,-4 -18,4" stroke="#d04a5a" stroke-width="3" fill="none"/><g class="folook"><circle cx="0" cy="-45" r="24" fill="${g}" ${foo(4)}/><ellipse cx="0" cy="-45" rx="7" ry="19" fill="${FO_INK}"/><circle cx="-9" cy="-54" r="5" fill="#fff"/></g><path d="M-50,-44 Q-44,-96 0,-96 Q44,-96 50,-44 Q28,-76 0,-76 Q-28,-76 -50,-44Z" fill="#5a3a5a" ${foo(4)}/>`],
  vault: ["Bank vault", g => `<circle cx="0" cy="-45" r="46" fill="#8a94a6" ${foo()}/><circle cx="0" cy="-45" r="34" fill="#b8c0ce" ${foo(4)}/>${[0, 45, 90, 135].map(a => `<path d="M0,-71 V-19" stroke="#59637a" stroke-width="7" stroke-linecap="round" transform="rotate(${a} 0 -45)"/>`).join("")}<circle cx="0" cy="-45" r="12" fill="${g}" ${foo(4)}/>`],
  portal: ["Swirling portal", g => {
    const id = "fop" + ++foId, arch = "M-33,0 V-58 Q-33,-89 0,-89 Q33,-89 33,-58 V0Z", R = [5, 9, 14, 20, 28, 38, 50, 64];
    const at = (r, a) => { a -= Math.log(r / 5) * 1.35; return `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r - 46).toFixed(1)}`; };
    const arms = (n, c, w, secs, o) => `<g class="fospin" style="transform-origin:0 -46px;animation-duration:${secs}s" opacity="${o}">${Array.from({ length: n }, (_, i) => `<path d="M${R.map(r => at(r, i / n * 6.283)).join(" L")} L${[...R].reverse().map(r => at(r, i / n * 6.283 + w * r / 64 + .12)).join(" L")}Z" fill="${c}"/>`).join("")}</g>`;
    return `<path d="M-41,0 V-60 Q-41,-99 0,-99 Q41,-99 41,-60 V0Z" fill="#2c2838" ${foo()}/><clipPath id="${id}"><path d="${arch}"/></clipPath><radialGradient id="${id}g" gradientUnits="userSpaceOnUse" cx="0" cy="-46" r="58"><stop offset="0" stop-color="${g}"/><stop offset=".45" stop-color="${shade(g, .45)}"/><stop offset="1" stop-color="${shade(g, .12)}"/></radialGradient>
      <g clip-path="url(#${id})"><path d="${arch}" fill="url(#${id}g)"/>${arms(5, shade(g, .75), .75, 11, .8)}${arms(3, shade(g, 1.35), .5, 6, .9)}<circle cx="0" cy="-46" r="13" fill="${g}" opacity=".55" class="foglow"/><circle cx="0" cy="-46" r="7" fill="#fff"/>${[[-20, -66, 2.4], [17, -72, 1.8], [22, -24, 2.6], [-16, -20, 2]].map(([x, y, r], i) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" class="foglow" style="animation-delay:-${i * .6}s"/>`).join("")}</g>
      <path d="${arch}" fill="none" ${foo(4)}/>${foTwo([[37, -14], [37, -36], [36, -58], [26, -81]].map(([x, y], i) => `<path d="M${x},${y - 4} l3,4 l-3,4 l-3,-4Z" fill="${g}" class="foglow" style="animation-delay:-${i * .4}s"/>`).join(""))}`; }],
};
// On the very top, its bottom at (0, 0), up to 50 high. c: the roofs' colour.
const foPole = s => `<path d="M0,4 V-52" ${foo(6)}/>${s}`;
const FO_TOP = {
  none: ["Nothing", () => ""],
  skull: ["Skull flag", () => foPole(`<g class="foflag"><path d="M2,-52 Q22,-60 42,-50 T74,-50 L70,-18 Q50,-12 34,-20 T2,-18Z" fill="#17121f" ${foo(3)}/><path d="M24,-38 q0,-11 12,-11 q12,0 12,11 q0,6 -5,7 v5 h-14 v-5 q-5,-1 -5,-7Z" fill="#f4ecd4"/><circle cx="31" cy="-38" r="3" fill="#17121f"/><circle cx="41" cy="-38" r="3" fill="#17121f"/></g>`)],
  flag: ["The town's flag", () => foPole(`<g class="foflag">${nest(flagArt(save.pick, "0 0 300 200"), 2, -54, 66, 44)}</g>`)],
  eye: ["All-seeing eye", (c, g) => foTwo(`<path d="M8,4 Q44,-14 34,-56 Q62,-14 26,6Z" fill="${c}" ${foo(4)}/>`) + `<path d="M-26,-26 Q0,-56 26,-26 Q0,2 -26,-26Z" fill="${g}" ${foo(4)} class="foglow"/><ellipse cx="0" cy="-26" rx="5" ry="14" fill="${FO_INK}"/>`],
  bats: ["Bats", () => [[-52, -14, 1], [44, -34, .85], [2, -44, .7]].map(([x, y, s], i) => `<g transform="translate(${x} ${y}) scale(${s * .55})"><g class="mwfloat" style="animation-delay:-${i * .6}s"><path d="M0,-8 Q-18,-34 -60,-28 Q-48,-16 -48,-4 Q-34,-10 -26,4 Q-14,-4 0,12 Q14,-4 26,4 Q34,-10 48,-4 Q48,-16 60,-28 Q18,-34 0,-8Z" fill="#8a7ab8" ${foo(5)}/><circle cx="-4" cy="-3" r="3" fill="#ff4a4a"/><circle cx="4" cy="-3" r="3" fill="#ff4a4a"/></g></g>`).join("")],
  crown: ["A giant crown", (c, g) => `<path d="M-32,2 L-40,-38 L-18,-18 L0,-50 L18,-18 L40,-38 L32,2Z" fill="#ffc93a" ${foo(4)}/>${[[-40, -38], [0, -50], [40, -38]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="${g}" ${foo(3)}/>`).join("")}`],
};
// Along the front wall, which is 225 to each side and 104 high, with the gatehouse 54 to each side of the middle.
const FO_DECO = {
  none: ["Plain", () => ""],
  torches: ["Torches", (c, g) => foTwo([84, 138].map(x => `<path d="M${x},-34 v-22" ${foo(8)}/><path d="M${x},-54 q-13,-8 -3,-28 q2,9 7,10 q10,10 -4,18Z" fill="${g}" ${foo(3)} class="foflick"/>`).join(""))],
  banners: ["Banners", (c, g) => foTwo([96, 152].map(x => `<path d="M${x - 14},-92 H${x + 14} V-26 L${x},-38 L${x - 14},-26Z" fill="${c}" ${foo(4)}/><path d="M${x},-78 l7,10 l-7,10 l-7,-10Z" fill="${g}"/>`).join(""))],
  spikes: ["Spikes", () => foTwo([74, 104, 134, 164].map(x => `<path d="M${x - 9},-40 L${x},-86 L${x + 9},-40Z" fill="#c8cede" ${foo(4)}/>`).join("") + `<path d="M62,-36 H176" ${foo(11)}/><path d="M62,-36 H176" stroke="#59637a" stroke-width="5"/>`)],
  gargoyles: ["Gargoyles", (c, g) => foTwo(`<g transform="translate(114 -62)"><path d="M-12,-18 Q-46,-44 -40,2 Q-28,-8 -14,6Z M12,-18 Q46,-44 40,2 Q28,-8 14,6Z" fill="#5a5470" ${foo(4)}/><path d="M-18,28 Q-22,-8 0,-10 Q22,-8 18,28Z" fill="#7a7492" ${foo(4)}/><path d="M-16,-32 L-18,-46 L-6,-36 H6 L18,-46 L16,-32 Q16,-10 0,-10 Q-16,-10 -16,-32Z" fill="#7a7492" ${foo(4)}/><circle cx="-6" cy="-26" r="3.5" fill="${g}"/><circle cx="6" cy="-26" r="3.5" fill="${g}"/><path d="M-6,-17 l3,5 l3,-5 l3,5 l3,-5" stroke="#fff" stroke-width="2.5" fill="none"/></g>`)],
  chains: ["Huge chains", () => foTwo(`<path d="M60,-92 Q104,-18 148,-92 Q178,-40 208,-92" fill="none" ${foo(16)}/><path d="M60,-92 Q104,-18 148,-92 Q178,-40 208,-92" fill="none" stroke="#a8adc0" stroke-width="9" stroke-dasharray="13 6"/>`)],
  vines: ["Thorny vines", () => foTwo(`<path d="M70,0 Q60,-40 92,-52 T108,-104 M170,0 Q186,-34 158,-54 T172,-104" fill="none" ${foo(13)}/><path d="M70,0 Q60,-40 92,-52 T108,-104 M170,0 Q186,-34 158,-54 T172,-104" fill="none" stroke="#4f9a3a" stroke-width="6"/>${[[68, -30, -40], [98, -60, 30], [104, -84, -50], [176, -28, 20], [162, -62, -30], [172, -88, 40]].map(([x, y, a]) => `<path d="M0,0 l-5,-15 l13,9Z" fill="#8ad05a" ${foo(2.5)} transform="translate(${x} ${y}) rotate(${a})"/>`).join("")}`)],
};
// The sky: two colours, a ridge colour, then what's in it.
const foStars = n => Array.from({ length: n }, (_, i) => `<circle cx="${(srnd(i + 3) * 860).toFixed(0)}" cy="${(srnd(i + 60) * 300).toFixed(0)}" r="${(1 + srnd(i + 9) * 1.6).toFixed(1)}" fill="#fff" opacity=".8"/>`).join("");
const foCloud = (x, y, s, c) => `<path transform="translate(${x} ${y}) scale(${s})" d="M-90,20 Q-120,-10 -76,-20 Q-70,-54 -28,-42 Q0,-70 34,-42 Q78,-54 82,-18 Q120,-8 92,20Z" fill="${c}"/>`;
const FO_SKY = {
  storm: ["Thunderstorm", ["#171630", "#4a4470"], "#1d1a30", () => `<path d="M150,70 l-28,62 h24 l-22,60 l62,-82 h-26 l24,-40Z" fill="#ffe83a" class="fobolt"/><path d="M372,60 l-20,44 h18 l-16,44 l46,-60 h-20 l18,-28Z" fill="#ffe83a" class="fobolt" style="animation-delay:-2.6s"/>${[[120, 50, 1.2], [330, 40, 1], [520, 60, 1.1], [760, 44, 1.2]].map(([x, y, s], i) => foCloud(x, y, s, i % 2 ? "#3a3658" : "#2c2946")).join("")}`],
  moon: ["Blood moon", ["#2a0a1c", "#7a2030"], "#2a0f1c", () => `${foStars(34)}<circle cx="170" cy="120" r="66" fill="#e0503a"/><circle cx="150" cy="104" r="12" fill="#b83a2c"/><circle cx="192" cy="140" r="17" fill="#b83a2c"/><circle cx="186" cy="94" r="7" fill="#b83a2c"/>`],
  fog: ["Green fog", ["#12251c", "#4f7a44"], "#17301f", () => `${[[90, 130], [330, 90], [560, 140], [780, 100], [220, 250], [60, 310], [420, 300]].map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="${150 + i * 12}" ry="26" fill="#a8ff8a" opacity=".14" class="fodrift" style="animation-delay:-${i * 1.3}s"/>`).join("")}`],
  night: ["Starry night", ["#0e0b2c", "#3a2f7a"], "#1a1440", () => `${foStars(70)}<path d="M180,60 a56,56 0 1 0 44,92 a46,46 0 1 1 -44,-92Z" fill="#f4f0d0"/>`],
  snow: ["Snowstorm", ["#4a5a7a", "#a8bcd4"], "#5c6c8a", () => Array.from({ length: 46 }, (_, i) => `<circle cx="${(srnd(i + 5) * 860).toFixed(0)}" cy="-10" r="${(2 + srnd(i + 40) * 3).toFixed(1)}" fill="#fff" class="fosnow" style="animation-delay:-${(srnd(i + 80) * 6).toFixed(2)}s"/>`).join("")],
  sunny: ["Lovely sunny day", ["#4ab4f0", "#c8ecff"], "#7ab87a", () => `<circle cx="150" cy="96" r="44" fill="#ffd93a"/><g class="fospin" style="transform-origin:150px 96px">${Array.from({ length: 12 }, (_, i) => `<path d="M150,36 v-22" stroke="#ffd93a" stroke-width="8" stroke-linecap="round" transform="rotate(${i * 30} 150 96)"/>`).join("")}</g>${foCloud(330, 70, .8, "#fff")}${foCloud(60, 190, .6, "#fff")}`],
};

// --- The defences ---------------------------------------------------------------------------------------------------
// Each is [name, drawing, what happens to whoever it stops (a class in style.css), what they say]. The moat: colour, lighter colour.
const FO_MOAT = {
  none: ["No moat"], water: ["Cold water", ["#2c6fb8", "#7cc4f0"], "", "fosink", ["Brrrr!", "My socks!", "Glub glub!"]],
  sharks: ["Hungry sharks", ["#1f5a96", "#5cb0e0"], [0, 1].map(i => `<g class="fofin" style="animation-delay:-${i * 1.4}s"><path d="M${-22 + i * 34},12 q4,-26 24,-28 q-6,14 0,28Z" fill="#59637a" ${foo(3)}/></g>`).join(""), "fosink", ["SHARK!", "Nice fishy!", "It ate my shoe!"]],
  lava: ["Bubbling lava", ["#d8401c", "#ffc23a"], "", "foboing", ["Hot hot HOT!", "My bum's on fire!", "Ooh! Aah! Ooh!"]],
  slime: ["Green slime", ["#4f9a1e", "#b0f05a"], "", "fosink", ["Bleurgh!", "It's up my nose!", "Squelch!"]],
  custard: ["Cold custard", ["#e0b02c", "#fff0a0"], "", "fosink", ["Mmm, custard!", "It's LUMPY!", "Got a spoon?"]],
  stink: ["Stinky swamp", ["#5a4a2a", "#a0884a"], `<path d="M-24,-6 q-10,-12 0,-22 t0,-20 M22,-6 q-10,-12 0,-22 t0,-20" stroke="#b8d04a" stroke-width="5" fill="none" stroke-linecap="round" class="foglow"/>`, "fosink", ["POO-EE!", "It wasn't me!", "I need a bath!"]],
};
// Pits: what's at the bottom, round (0, 0), 80 wide.
const FO_PIT = {
  none: ["No pit"], deep: ["Bottomless pit", `<ellipse cx="0" cy="-2" rx="34" ry="9" fill="#000"/>`, "fofall", ["Aaaaaaah…", "Still faaaalling!", "Wheeeeee!"]],
  spikes: ["Spiky pit", `<path d="M-38,2 L-30,-30 L-20,2 L-12,-34 L-2,2 L8,-30 L16,2 L26,-34 L38,2Z" fill="#c8cede" ${foo(3)}/>`, "foboing", ["OUCH! My bum!", "Pointy!", "Yowch!"]],
  balls: ["Ball pit", [[-28, "#ff5d6c"], [-14, "#ffd23f"], [0, "#4ab4ff"], [14, "#6fd04a"], [28, "#c07aff"], [-21, "#4ab4ff", -13], [-7, "#6fd04a", -13], [7, "#ff5d6c", -13], [21, "#ffd23f", -13]].map(([x, c, y = -1]) => `<circle cx="${x}" cy="${y}" r="9" fill="${c}" ${foo(2.5)}/>`).join(""), "fofall", ["Best day EVER!", "I live here now!", "Wheee!"]],
  snakes: ["Snake pit", [[-24, "#5fbf3a"], [2, "#d8a52c"], [26, "#c04a8a"]].map(([x, c], i) => `<g class="fosway" style="animation-delay:-${i * .5}s"><path d="M${x},6 q-10,-12 0,-20 t0,-16" ${foo(13)} fill="none"/><path d="M${x},6 q-10,-12 0,-20 t0,-16" stroke="${c}" stroke-width="7" stroke-linecap="round" fill="none"/><circle cx="${x - 2}" cy="-31" r="2" fill="#fff"/></g>`).join(""), "foboing", ["Hissss? HISSSS?!", "Why is it always snakes?", "Nice snakey!"]],
  socks: ["Smelly sock pit", [[-28, "#e0e0ea", -20], [-6, "#ff8a4a", 10], [16, "#5cc0b0", -30], [30, "#b088e0", 24]].map(([x, c, a]) => `<path transform="translate(${x} 0) rotate(${a})" d="M-7,-24 H6 V-8 Q18,-6 17,2 H-7Z" fill="${c}" ${foo(3)}/>`).join(""), "fofall", ["Somebody wash these!", "Is that… cheese?", "I can taste it!"]],
};
// Traps, standing on the grass at (0, 0).
const FO_TRAP = {
  none: ["No trap"], spring: ["Giant spring", `<path d="M-22,0 H22 M-18,-5 L18,-12 L-18,-19 L18,-26" ${foo(9)} fill="none"/><path d="M-18,-5 L18,-12 L-18,-19 L18,-26" stroke="#c8cede" stroke-width="4" fill="none"/><rect x="-26" y="-36" width="52" height="10" rx="4" fill="#e04848" ${foo(4)}/>`, "fofling", ["BOINNNNG!", "Wheeeee!", "I can see my house!"]],
  mouse: ["Giant mousetrap", `<rect x="-36" y="-9" width="72" height="10" rx="3" fill="#c98a4a" ${foo(4)}/><path d="M-30,-10 V-30 Q-30,-36 -24,-34 L6,-14" ${foo(6)} fill="none"/><path d="M10,-10 L32,-10 L30,-26Z" fill="#ffd23f" ${foo(3)}/><circle cx="26" cy="-15" r="2.5" fill="#c9952a"/>`, "fosquash", ["SNAP! Ow!", "But… cheese!", "I only wanted a nibble!"]],
  glue: ["Super-sticky glue", `<path d="M-40,2 Q-44,-8 -22,-8 Q0,-14 20,-8 Q44,-8 40,2Z" fill="#f4f4ff" ${foo(4)}/><path d="M-18,-12 q6,-10 0,-16 M12,-12 q8,-8 2,-14" stroke="#f4f4ff" stroke-width="5" fill="none" stroke-linecap="round"/>`, "fostick", ["I'm stuck!", "My shoe!", "Has anyone got a wet wipe?"]],
  banana: ["Banana skin", `<path d="M0,-18 Q-34,-16 -34,2 Q-20,-8 -8,-6 Q-6,4 2,4 Q4,-6 12,-6 Q26,-6 36,2 Q32,-16 0,-18 V-28" fill="#ffd93a" ${foo(4)}/>`, "fofling", ["Whoooops!", "Who left that there?", "Wa-a-a-ah!"]],
  glove: ["Boxing glove", `<g transform="scale(-1 1)"><path d="M-8,-16 l6,-5 l4,10 l5,-10 l4,10" ${foo(4)} fill="none" class="fospring"/><path d="M-34,0 V-30 H-6 V0Z" fill="#7a5a3a" ${foo(4)}/><path d="M-27,-22 H-13 M-27,-9 H-13" stroke="#4a3420" stroke-width="3"/><g class="fofist"><path d="M10,-32 Q36,-38 36,-17 Q36,3 14,1 Q3,-1 5,-14 Q3,-30 10,-32Z" fill="#e0303e" ${foo(4)}/><path d="M9,-24 q13,-1 13,9 q-5,6 -14,3" ${foo(3)} fill="#c8202e"/></g></g>`, "fofling", ["BIFF!", "Right on the nose!", "I'll get my coat."]],
  net: ["Net from the sky", `<path d="M-24,-1 L24,3 M24,-1 L-24,3" stroke="#e04848" stroke-width="6" stroke-linecap="round"/>${[-34, 34].map((x, i) => `<g transform="translate(${x} -232) scale(.42)"><g class="mwfloat" style="animation-delay:-${i * .5}s"><path d="M0,-8 Q-18,-34 -60,-28 Q-48,-16 -48,-4 Q-34,-10 -26,4 Q-14,-4 0,16 Q14,-4 26,4 Q34,-10 48,-4 Q48,-16 60,-28 Q18,-34 0,-8Z" fill="#8a7ab8" ${foo(8)}/><circle cx="-5" cy="-3" r="4" fill="#ff4a4a"/><circle cx="5" cy="-3" r="4" fill="#ff4a4a"/></g></g>`).join("")}<g class="fonet"><path d="M-34,-224 Q-40,-190 -24,-172 Q0,-160 24,-172 Q40,-190 34,-224 Q0,-204 -34,-224Z" fill="#c8b878" fill-opacity=".35" ${foo(4)}/><path d="M-36,-206 Q0,-188 36,-206 M-33,-188 Q0,-172 33,-188 M-20,-218 Q-22,-186 -12,-168 M0,-213 V-164 M20,-218 Q22,-186 12,-168" stroke="#f0e0a0" stroke-width="3" fill="none"/></g>`, "fostick", ["Let me out!", "I'm not a fish!", "Who's throwing nets?"]],
};
// What's being guarded, in the vault under the keep: the button, its name in a sentence, and its drawing in the glow g, its
// bottom middle at (0, 0), about 44 high.
const FO_PRIZE = {
  doom: ["The Doomstone", "the Doomstone", g => `<ellipse cx="0" cy="-24" rx="27" ry="27" fill="${g}" opacity=".35" class="foglow"/><path d="M-12,0 L-17,-24 L-5,-46 L10,-42 L17,-20 L11,0Z" fill="#2a1c44" ${foo(4)}/><path d="M-5,-46 L-3,-22 L-12,0 M-3,-22 L17,-20 M-3,-22 L-17,-24" stroke="${g}" stroke-width="3" fill="none" class="foglow"/>`],
  crown: ["The Crown of Shadows", "the Crown of Shadows", g => `<path d="M-21,-2 L-28,-32 L-12,-18 L0,-42 L12,-18 L28,-32 L21,-2Z" fill="#4a4268" ${foo(4)}/><path d="M-20,-8 H20" stroke="#d8a52c" stroke-width="5"/>${[[-28, -33], [0, -43], [28, -33]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="${g}" ${foo(3)} class="foglow"/>`).join("")}`],
  egg: ["The last dragon's egg", "the last dragon's egg", () => `<path d="M0,-46 Q19,-34 18,-18 Q16,-3 0,-3 Q-16,-3 -18,-18 Q-19,-34 0,-46Z" fill="#3f9a6a" ${foo(4)}/><path d="M-9,-30 q4,6 8,0 M3,-34 q4,6 8,0 M-13,-20 q4,6 8,0 M-1,-22 q4,6 8,0" stroke="#a8f0c0" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M-26,0 Q-30,-12 -18,-10 Q0,-4 18,-10 Q30,-12 26,0Z" fill="#a8834a" ${foo(3)}/>`],
  book: ["A forbidden spell book", "the forbidden spell book", g => `<path d="M-22,0 V-40 H18 Q24,-40 24,-34 V0Z" fill="#7a2a50" ${foo(4)}/><path d="M-20,-5 H23" stroke="#f4ecd4" stroke-width="5" fill="none"/><path d="M1,-36 l4,8 l9,1 l-7,6 l2,8 l-8,-4 l-8,4 l2,-8 l-7,-6 l9,-1Z" fill="${g}" ${foo(2.5)} class="foglow"/>`],
  gold: ["A dragon's hoard", "the dragon's hoard", () => `<path d="M-30,0 Q-22,-18 -8,-24 Q4,-30 14,-20 Q28,-12 30,0Z" fill="#e8b02c" ${foo(4)}/><path d="M-12,-20 L-15,-42 H7 L4,-20 Q-4,-14 -12,-20Z" fill="#ffd95a" ${foo(3)}/>${[[-18, -6], [-4, -8], [10, -5], [21, -5], [2, -15]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="6" ry="4" fill="#ffe68a" ${foo(2)}/>`).join("")}<path d="M13,-24 l6,-6 l6,6 l-6,8Z" fill="#e0384a" ${foo(2.5)}/>`],
  skull: ["The crystal skull", "the crystal skull", g => `<path d="M-19,-24 Q-19,-45 0,-45 Q19,-45 19,-24 Q19,-14 11,-11 V0 H-11 V-11 Q-19,-14 -19,-24Z" fill="#b8e8ff" ${foo(4)}/><path d="M-12,-36 Q-8,-41 -2,-41" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="-8" cy="-23" r="5.5" fill="#17121f"/><circle cx="8" cy="-23" r="5.5" fill="#17121f"/><circle cx="-8" cy="-23" r="2.5" fill="${g}" class="foglow"/><circle cx="8" cy="-23" r="2.5" fill="${g}" class="foglow"/><path d="M-4,-9 V-1 M4,-9 V-1" ${foo(2.5)}/>`],
  lamp: ["A genie's lamp", "the genie's lamp", g => `<path d="M-31,-28 q10,-4 4,-12 q-4,-8 8,-9" stroke="${g}" stroke-width="5" fill="none" stroke-linecap="round" class="foglow"/><path d="M20,-20 Q34,-30 30,-16 Q26,-8 16,-9" ${foo(8)} fill="none"/><path d="M20,-20 Q34,-30 30,-16 Q26,-8 16,-9" stroke="#e8b02c" stroke-width="3.5" fill="none"/><path d="M-32,-24 Q-18,-18 -14,-10 Q-6,-4 6,-4 Q22,-6 22,-24 H-4 Q-18,-24 -32,-24Z" fill="#e8b02c" ${foo(4)}/><path d="M-7,-25 Q5,-42 17,-25Z" fill="#ffd95a" ${foo(3)}/><path d="M-8,0 H18 L11,-5 H-1Z" fill="#e8b02c" ${foo(3)}/>`],
  biscuits: ["The last biscuits", "the last biscuits", () => `${[[-13, -34], [3, -37], [15, -32]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10" fill="#d89a4a" ${foo(3)}/><circle cx="${x - 3}" cy="${y - 3}" r="1.8" fill="#5a3010"/><circle cx="${x + 4}" cy="${y - 1}" r="1.8" fill="#5a3010"/>`).join("")}<path d="M-24,0 V-27 H24 V0Z" fill="#b03a5a" ${foo(4)}/><path d="M-12,-13 H12" stroke="#ffe0b0" stroke-width="6" stroke-linecap="round"/>`],
};
// Tower weapons: the weapon in the window, pointing left, and what it fires (about 0, 0).
const FO_WEAPON = {
  none: ["No weapons"], cannon: ["Cannons", `<path d="M18,-11 L-26,-8 V10 L18,12 Q28,0 18,-11Z" fill="#3a3a4c" ${foo(4)}/><ellipse cx="-26" cy="1" rx="5" ry="10" fill="#12101a" ${foo(3)}/>`, `<circle r="11" fill="#2c2b38" ${foo(3)}/><circle cx="-4" cy="-4" r="3" fill="#fff" opacity=".7"/>`],
  plunger: ["Plunger crossbows", `<path d="M14,-18 Q-16,0 14,18" ${foo(9)} fill="none"/><path d="M14,-18 Q-16,0 14,18" stroke="#a8642e" stroke-width="4" fill="none"/><path d="M20,0 H-18" ${foo(6)}/><path d="M-18,-9 Q-32,0 -18,9Z" fill="#e0603a" ${foo(3)}/>`, `<path d="M-2,0 H20" ${foo(6)}/><path d="M-2,-10 Q-18,0 -2,10Z" fill="#e0603a" ${foo(3)}/>`],
  fire: ["Fireballs", `<path d="M20,-14 H-2 Q-22,-16 -30,-4 L-20,0 L-28,8 Q-12,16 20,14Z" fill="#b03a2c" ${foo(4)}/><circle cx="-4" cy="-6" r="3.5" fill="#ffe34a"/>`, `<path d="M-14,2 Q-12,-12 2,-12 Q16,-14 26,-6 Q16,-4 22,4 Q12,4 12,12 Q-10,16 -14,2Z" fill="#ff7a2a" ${foo(3)}/><circle cx="-2" cy="1" r="6" fill="#ffe34a"/>`],
  bolt: ["Lightning", `<path d="M18,-6 H-12 V6 H18Z" fill="#59637a" ${foo(4)}/><circle cx="-20" cy="0" r="10" fill="#ffe83a" ${foo(4)} class="foglow"/><path d="M4,-12 V12 M-6,-10 V10" ${foo(4)}/>`, `<path d="M-16,4 L4,-12 L0,-1 L18,-5 L-4,13 L1,2Z" fill="#ffe83a" ${foo(3)}/>`],
  cabbage: ["Cabbage catapults", `<path d="M22,14 L-12,-10" ${foo(9)}/><path d="M22,14 L-12,-10" stroke="#a8642e" stroke-width="4"/><circle cx="-16" cy="-10" r="12" fill="#7dc04a" ${foo(4)}/><path d="M-22,-16 q8,4 6,14" ${foo(2)} fill="none"/>`, `<circle r="13" fill="#7dc04a" ${foo(3)}/><path d="M-8,-8 q10,6 8,18 M6,-10 q-2,10 4,16" stroke="#3f7a2a" stroke-width="3" fill="none"/>`],
  teddy: ["Teddy bear cannons", `<path d="M18,-13 L-24,-10 V12 L18,14 Q28,0 18,-13Z" fill="#d04a8a" ${foo(4)}/><ellipse cx="-24" cy="1" rx="5" ry="11" fill="#5a1838" ${foo(3)}/>`, `<circle cx="-8" cy="-9" r="5" fill="#b8793e" ${foo(3)}/><circle cx="8" cy="-9" r="5" fill="#b8793e" ${foo(3)}/><circle r="12" fill="#b8793e" ${foo(3)}/><circle cx="-4" cy="-2" r="2" fill="${FO_INK}"/><circle cx="4" cy="-2" r="2" fill="${FO_INK}"/><ellipse cy="5" rx="4" ry="3" fill="#f0d0a0"/>`],
};
const FO_HITS = { cannon: ["BOOM!", "Right in the tummy!"], plunger: ["SHLUPP!", "Get it off my face!"], fire: ["FWOOSH!", "My eyebrows!"], bolt: ["ZZZAP!", "My hair!"], cabbage: ["SPLAT!", "I hate cabbage!"], teddy: ["FLUMP!", "Aww, cuddly!"] };
// Dropped from the wall: the drawing of one lump, about (0, 0).
const FO_DROP = {
  none: ["Nothing"], rocks: ["Boulders", `<path d="M-18,8 L-14,-12 L4,-18 L19,-5 L14,13 L-6,17Z" fill="#8a849c" ${foo(4)}/><path d="M-6,-6 L4,0 L2,9" ${foo(3)} fill="none" opacity=".6"/>`, "fosquash", ["BONK!", "That rocks!", "My poor head!"]],
  gunge: ["Buckets of gunge", `<path d="M-16,-18 Q0,-26 14,-16 Q22,0 12,12 Q10,22 4,12 Q-2,26 -8,12 Q-22,6 -16,-18Z" fill="#8dff5c" ${foo(4)}/>`, "fostick", ["GUNGED!", "It's in my ears!", "Splurrrt!"]],
  sprouts: ["Cold sprouts", [[-12, -6], [8, -10], [0, 6], [15, 7], [-14, 11]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8" fill="#8ac04a" ${foo(3)}/>`).join(""), "fosquash", ["Not SPROUTS!", "I've had enough veg!", "Bleurgh!"]],
  soup: ["Hot tomato soup", `<path d="M-18,-16 Q0,-26 16,-14 Q24,2 10,12 Q6,24 0,12 Q-10,24 -12,10 Q-24,0 -18,-16Z" fill="#e8502a" ${foo(4)}/><circle cx="-4" cy="-6" r="4" fill="#ffb08a"/>`, "foboing", ["Too hot!", "Needs salt!", "Where's my bread?"]],
  pants: ["Giant pants", `<path d="M-26,-14 H26 L22,10 Q8,6 4,16 H-4 Q-8,6 -22,10Z" fill="#f4f4ff" ${foo(4)}/>${[[-14, -5], [2, -4], [14, -6]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.5" fill="#ff5d8f"/>`).join("")}`, "fostick", ["Who turned the lights off?", "Whose are THESE?", "They're still warm!"]],
};
// The guard at the gate: whoever you made last, or a hammer. Drawn with its feet at (0, 0).
const foHammer = `<path d="M-26,0 H26 L16,-14 H-16Z" fill="#59637a" ${foo(4)}/><g class="fohammer"><path d="M0,-10 V-76" ${foo(12)}/><path d="M0,-10 V-76" stroke="#a8642e" stroke-width="6"/><rect x="-34" y="-104" width="68" height="34" rx="6" fill="#8a94a6" ${foo(5)}/><path d="M-20,-100 V-74 M20,-100 V-74" ${foo(4)}/></g>`;
const FO_GUARD = {
  none: ["Nobody"], pit: ["Your newest monster", () => gribNest({ ...GRIB_START, ...save.gribblies.at(-1)?.pick }, -62, -112, 124, 115), "foflee", ["MUMMY!", "It's got HOW many heads?", "Nope nope nope!"]],
  troll: ["Your newest troll", () => nest(monsterArt({ ...lookOf(DEFAULT, MONSTER), ...save.monsters.at(-1)?.pick }), -54, -186, 108, 194), "foflee", ["T-t-troll!", "Wrong house, sorry!", "Bye!"]],
  hammer: ["Swinging hammer", () => foHammer, "fofling", ["WALLOP!", "Going up!", "That's a big hammer!"]],
  dragon: ["Sleepy dragon", () => `<g transform="scale(.5)">${nest(M_DRAGON, -130, -190, 324, 180)}</g>`, "foflee", ["It's not asleep!", "Nice dragon…", "Hot hot hot!"]],
};
const FO_TOWERS = { 2: ["Two towers", [[196, 150]]], 4: ["Four towers", [[203, 126], [143, 180]]], 6: ["Six towers", [[206, 112], [162, 160], [117, 208]]] };
// Who attacks: one of them, drawn as HTML with their feet at (0, 0), about 75 high.
const foBox = (art, w, h, z, foot = h) => `<div class="foart" style="left:${(-w / 2 * z).toFixed(1)}px;top:${(-foot * z).toFixed(1)}px;width:${w}px;height:${h}px;transform:scale(${z})">${art}</div>`;
const foKnight = i => `<svg viewBox="-40 -80 84 84" width="84" height="84"><path d="M-10,-2 V-22 M10,-2 V-22" ${foo(13)}/><path d="M-10,-4 V-22 M10,-4 V-22" stroke="#8a94a6" stroke-width="6"/><rect x="-19" y="-48" width="38" height="31" rx="9" fill="${["#c83a44", "#3a6ac8", "#d8a52c", "#4a9a4a"][i % 4]}" ${foo(4)}/><path d="M0,-44 V-22 M-12,-34 H12" stroke="#fff" stroke-width="5"/><path d="M-18,-52 Q-20,-78 0,-78 Q20,-78 18,-52 Q0,-44 -18,-52Z" fill="#c4ccda" ${foo(4)}/><path d="M-8,-62 H16" ${foo(6)}/><path d="M0,-78 q-4,-12 -18,-8 q8,4 10,9" fill="${["#ffd23f", "#ff5d6c", "#6fd04a", "#c07aff"][i % 4]}" ${foo(3)}/><path d="M22,-28 L34,-66" ${foo(8)}/><path d="M22,-28 L34,-66" stroke="#e8eef8" stroke-width="4"/><path d="M16,-36 L30,-30" ${foo(6)}/></svg>`;
const FO_FROM = {
  knights: ["Brave knights", i => foBox(foKnight(i), 84, 84, .95, 80)],
  goblins: ["Greedy goblins", i => foBox(gobArt(["grunt", "runner", "brute"][i % 3], true).replace(/ x="-60" y="-122"/, ""), 120, 124, .62, 121)],
  animals: ["Escaped pets", i => { const L = Object.keys(ANIMAL); return foBox(animalArt(L[i * 7 % L.length], "natural"), 200, 200, .4, 190); }],
  made: ["Everyone you've made", i => { const all = Object.entries(WED_KINDS).flatMap(([k, [, list]]) => list().map(p => [k, p])); if (!all.length) return FO_FROM.knights[1](i); const [k, p] = all[i * 5 % all.length]; return k === "pid" ? foBox(personArt(p.pick), 600, 720, .115, 690) : foBox(stageOf(k, p.pick), 400, 720, k === "petid" ? .19 : .135, 690); }],
};
// Every choice, by its part of save.fort: [title, choices].
const FO_ROWS = { keep: ["The great keep", FO_KEEP], wall: ["The walls", FO_WALL], roof: ["The roofs", FO_ROOF], roofc: ["Colour of the roofs", FO_COL], gate: ["The gate", FO_GATE], glow: ["Light in the windows", FO_GLOW], top: ["On the very top", FO_TOP], deco: ["On the walls", FO_DECO], sky: ["The weather", FO_SKY],
  moat: ["The moat", FO_MOAT], pit: ["The pit", FO_PIT], trap: ["The trap", FO_TRAP], towers: ["How many towers?", FO_TOWERS], weapon: ["What do the towers fire?", FO_WEAPON], drop: ["What gets dropped off the wall?", FO_DROP], guard: ["Who guards the gate?", FO_GUARD], prize: ["What are you guarding?", FO_PRIZE] };
// An older save might hold a choice that's gone.
for (const k in FO_ROWS) if (!FO_ROWS[k][1][save.fort[k]]) save.fort[k] = FO_START[k];
for (const f of save.forts) for (const k in FO_ROWS) if (f.pick[k] && !FO_ROWS[k][1][f.pick[k]]) f.pick[k] = FO_START[k];
const foName = (k, v) => ["wall", "roofc", "glow"].includes(k) ? FO_ROWS[k][1][v][1] : FO_ROWS[k][1][v][0];

// --- Drawing it -----------------------------------------------------------------------------------------------------
let foId = 0;
// The towers, [x, height], from left to right.
const foTowers = L => FO_TOWERS[L.towers][1].flatMap(([x, h]) => [[-x, h], [x, h]]).sort((a, b) => a[0] - b[0]);
function fortInner(L) {
  const id = "fo" + ++foId, [wc, , tile] = FO_WALL[L.wall], c = FO_COL[L.roofc][0], g = FO_GLOW[L.glow][0], dots = /h\.1/.test(tile);
  const fire = L.wall === "lava" ? g : shade(wc, .6);
  const B = (d, k = 1) => `<path d="${d}" fill="${shade(wc, k)}"/><path d="${d}" fill="url(#${id})"/><path d="${d}" fill="none" ${foo()}/>`;
  const W = (x, y, w, h) => `<path d="M${x - w / 2},${y + h / 2} V${y - h / 2 + w / 2} Q${x - w / 2},${y - h / 2} ${x},${y - h / 2 - 3} Q${x + w / 2},${y - h / 2} ${x + w / 2},${y - h / 2 + w / 2} V${y + h / 2}Z" fill="${g}" ${foo(4)} class="foglow" style="animation-delay:-${Math.abs(x * 7 + y) % 19 / 8}s"/>`;
  const R = (x, y, w) => `<g transform="translate(${x} ${y})">${FO_ROOF[L.roof][2](w, c)}</g>`;
  const [, [kh, kw], keep, open] = FO_KEEP[L.keep], teeth = (a, b, y) => { const n = Math.round((b - a) / 26), s = (b - a) / n; return Array.from({ length: n }, (_, i) => `H${(a + i * s).toFixed(1)} V${i % 2 ? y + 14 : y}`).join(" ") + ` H${b}`; };
  const tower = ([x, h]) => `${B(`M${x - 26},0 V${-h} H${x + 26} V0Z`, .94)}${W(x, -h + 42, 11, 22)}${B(`M${x - 28},${-h + 2} L${x - 36},${-h - 10} V${-h - 48} H${x + 36} V${-h - 10} L${x + 28},${-h + 2}Z`, 1.08)}<rect x="${x - 24}" y="${-h - 40}" width="48" height="29" rx="4" fill="${shade(g, .5)}" ${foo(4)}/>${L.weapon === "none" ? "" : `<g transform="translate(${x - 6} ${-h - 25})">${FO_WEAPON[L.weapon][1]}</g>`}${R(x, -h - 48, 33)}`;
  const T = foTowers(L).sort((a, b) => b[1] - a[1]);   // the tallest ones stand at the back
  return `<pattern id="${id}" width="48" height="48" patternUnits="userSpaceOnUse"><path d="${tile}" fill="none" stroke="${fire}" stroke-width="${dots ? 7 : L.wall === "lava" ? 5 : 3.5}" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/></pattern>
    ${keep({ B, W, R, g, roof: c })}${open ? "" : R(0, -kh, kw)}<g transform="translate(0 ${open ? -kh - 4 : (-kh - FO_ROOF[L.roof][1] * kw * (L.roof === "horns" ? .3 : .97)).toFixed(0)})">${FO_TOP[L.top][1](c, g)}</g>
    ${T.map(tower).join("")}${B(`M-225,0 V-100 ${teeth(-225, 225, -104)} V0Z`)}${FO_DECO[L.deco][1](c, g)}${B("M-56,0 V-122 H-40 V-110 H-22 V-122 H22 V-110 H40 V-122 H56 V0Z", 1.14)}${FO_GATE[L.gate][1](g, c)}`;
}
const fortArt = (L = save.fort, view = "-250 -425 500 440") => `<svg viewBox="${view}" width="100%" height="100%">${fortInner(L)}</svg>`;
// Where things are on the stage: the trap, the pit and the moat (from, to), under the wall, and the guard.
const FO_AT = { trap: 118, pit: [184, 268], moat: [292, 392], drop: 470, guard: 540, gate: 612 };
const foGrass = L => L.sky === "snow" ? "#e4eef8" : L.sky === "sunny" ? "#6fb84a" : "#4a6a3a";
// The land, cut through: earth with a hole for the pit and one for the moat.
function foLand(L) {
  const [p, q] = FO_AT.pit, [a, b] = FO_AT.moat, G = foGrass(L), top = `M-6,${FO_Y} ${L.pit === "none" ? "" : `H${p} L${p + 5},474 H${q - 5} L${q},${FO_Y}`} ${L.moat === "none" ? "" : `H${a} Q${a + 4},462 ${a + 30},462 H${b - 30} Q${b - 4},462 ${b},${FO_Y}`} H866`;
  return `${L.pit === "none" ? "" : `<rect x="${p}" y="${FO_Y}" width="${q - p}" height="74" fill="#17101f"/><g transform="translate(${(p + q) / 2} 470)">${FO_PIT[L.pit][1]}</g>`}${L.moat === "none" ? "" : `<path d="M${a},${FO_Y} Q${a + 4},462 ${a + 30},462 H${b - 30} Q${b - 4},462 ${b},${FO_Y}Z" fill="#17101f"/>`}
    <path d="${top} V486 H-6Z" fill="#3a2a36"/>${[[40, 440, 12], [90, 462, 8], [150, 436, 9], [440, 446, 12], [520, 464, 9], [600, 440, 8], [650, 466, 7], [838, 450, 9]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .7}" fill="#54404e"/>`).join("")}<path d="${top}" fill="none" ${foo(12)}/><path d="${top}" fill="none" stroke="${G}" stroke-width="6" stroke-linejoin="round"/>
    <path d="M672,486 V436 Q672,414 694,414 H786 Q808,414 808,436 V486Z" fill="#17101f" ${foo()}/><ellipse cx="740" cy="448" rx="56" ry="30" fill="${FO_GLOW[L.glow][0]}" opacity=".2" class="foglow"/><path d="M712,486 L718,470 H762 L768,486Z" fill="#5a5470" ${foo(4)}/><g transform="translate(740 470)"><g id="foprize">${FO_PRIZE[L.prize][2](FO_GLOW[L.glow][0])}</g></g>
    ${L.trap === "none" ? "" : `<g transform="translate(${FO_AT.trap} ${FO_Y - 4})"><g id="fotrap" class="t-${L.trap}">${FO_TRAP[L.trap][1]}</g></g>`}`;
}
// What's in the moat goes in front of whoever falls in.
function foLiquid(L) {
  if (L.moat === "none") return "";
  const [a, b] = FO_AT.moat, [c, hi] = FO_MOAT[L.moat][1], m = (a + b) / 2;
  return `<g transform="translate(${m} ${FO_Y + 14})">${FO_MOAT[L.moat][2]}</g><path d="M${a + 3},${FO_Y + 16} q12,-7 24,0 t24,0 t24,0 t22,0 Q${b - 8},458 ${b - 30},458 H${a + 30} Q${a + 8},458 ${a + 3},${FO_Y + 16}Z" fill="${c}" opacity=".88"/><path d="M${a + 3},${FO_Y + 16} q12,-7 24,0 t24,0 t24,0 t22,0" stroke="${hi}" stroke-width="5" fill="none" stroke-linecap="round"/>${[[-30, 34, 5], [4, 26, 4], [26, 38, 6]].map(([x, y, r], i) => `<circle cx="${m + x}" cy="${FO_Y + y}" r="${r}" fill="${hi}" class="mwbub" style="animation-delay:${i * .8}s"/>`).join("")}`;
}
const foSvg = (s, id = "") => `<svg${id ? ` id="${id}"` : ""} viewBox="0 0 860 480" width="860" height="480">${s}</svg>`;
function foScene(L) {
  const [, [s0, s1], ridge, sky] = FO_SKY[L.sky];
  return foSvg(`<linearGradient id="fosk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s0}"/><stop offset="1" stop-color="${s1}"/></linearGradient><rect width="860" height="480" fill="url(#fosk)"/>${sky()}<path d="M0,404 V330 L60,268 L110,318 L176,236 L236,312 L300,262 L372,330 L460,270 L540,330 L640,250 L760,330 L860,264 V404Z" fill="${ridge}" opacity=".9"/>${foLand(L)}<g transform="translate(${FO_X} ${FO_Y}) scale(${FO_K})">${fortInner(L)}<g id="focrack"></g></g>${L.guard === "none" ? "" : `<g transform="translate(${FO_AT.guard - 4} ${FO_Y + 4})"><g id="foguard">${FO_GUARD[L.guard][1]()}</g></g>`}`);
}
function drawFortress() {
  if (foLive()) return;   // an attack's going on (foRest)
  const L = save.fort;
  $("stage").style.background = "#171630";
  $("nametag").textContent = save.editingFort >= 0 ? save.forts[save.editingFort].name : "New fortress";
  $("fortpad").innerHTML = `${foScene(L)}<div id="fothings"></div>${foSvg(foLiquid(L), "foliquid")}<div id="fobars"></div><div id="fofx"></div><div id="foaim"><svg viewBox="-30 -30 60 60" width="60" height="60"><circle r="19" fill="none" ${foo(8)}/><circle r="19" fill="none" stroke="#ff4a3a" stroke-width="4"/><path d="M0,-28 V-11 M0,28 V11 M-28,0 H-11 M28,0 H11" ${foo(8)}/><path d="M0,-27 V-12 M0,27 V12 M-27,0 H-12 M27,0 H12" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/><circle r="3" fill="#ff4a3a"/></svg></div><div id="fohud"></div><button id="fodoom" data-fodoom></button><div id="focard"></div>`;
}

// --- The panels -----------------------------------------------------------------------------------------------------
const foGo = () => `<div class="brow"><button class="big go${foLive() ? " fofire" : ""}" data-fogo>${foGoText()}</button></div>`;
// What each button shows: the fortress close up, or the defence by itself.
const FO_VIEW = { keep: "-232 -420 464 426", wall: "-232 -300 200 190", roof: "-120 -400 240 226", gate: "-62 -118 124 124", top: "-84 -430 168 150", deco: "-222 -124 170 130", towers: "-250 -350 500 360" };
const foPic = s => `<svg viewBox="-50 -50 100 88">${s}</svg>`;
function foThumb(k, v) {
  const L = { ...save.fort, [k]: v }, none = v === "none" ? `<path d="M-18,-24 L18,12 M18,-24 L-18,12" stroke="#8a7ab8" stroke-width="8" stroke-linecap="round"/>` : "";
  if (k === "top") { const c = FO_COL[L.roofc][0]; return `<svg viewBox="-60 -66 120 90">${v === "none" ? none : `<g transform="translate(0 14)">${FO_TOP[v][1](c, FO_GLOW[L.glow][0])}</g>`}</svg>`; }
  if (FO_VIEW[k]) return fortArt(k === "roof" ? { ...L, keep: "black", top: "none" } : k === "wall" ? { ...L, keep: "black" } : L, k === "roof" ? "-128 -385 256 240" : FO_VIEW[k]);
  if (k === "sky") { const [, [a, b], r, s] = FO_SKY[v]; return `<svg viewBox="20 0 440 385" preserveAspectRatio="xMidYMid slice"><rect x="0" width="860" height="480" fill="${a}"/><rect y="200" width="860" height="280" fill="${b}"/>${s().replace(/cy="-10"/g, () => `cy="${Math.random() * 300 | 0}"`)}<path d="M0,404 V330 L60,268 L110,318 L176,236 L236,312 L300,262 L372,330 L460,270 V404Z" fill="${r}"/></svg>`; }
  if (none) return foPic(none);
  if (k === "moat") { const [c, hi] = FO_MOAT[v][1]; return `<svg viewBox="-50 -50 100 88"><g transform="translate(0 2)">${FO_MOAT[v][2]}</g><path d="M-50,4 q12,-8 25,0 t25,0 t25,0 t25,0 V40 H-50Z" fill="${c}"/><path d="M-50,4 q12,-8 25,0 t25,0 t25,0 t25,0" stroke="${hi}" stroke-width="6" fill="none"/><circle cx="-18" cy="22" r="5" fill="${hi}"/><circle cx="20" cy="26" r="7" fill="${hi}"/></svg>`; }
  if (k === "pit") return `<svg viewBox="-50 -50 100 88"><path d="M-50,-28 H-41 L-38,26 H38 L41,-28 H50 V40 H-50Z" fill="#54404e" ${foo(4)}/><g transform="translate(0 20)">${FO_PIT[v][1]}</g></svg>`;
  if (k === "prize") return `<svg viewBox="-40 -56 80 64">${FO_PRIZE[v][2](FO_GLOW[L.glow][0])}</svg>`;
  if (v === "net") return `<svg viewBox="-68 -252 136 100">${FO_TRAP[v][1]}</svg>`;
  if (k === "trap") return foPic(`<g transform="translate(0 18) scale(1.15)">${FO_TRAP[v][1]}</g>`);
  if (k === "weapon") return foPic(`<g transform="translate(6 -8) scale(1.4)">${FO_WEAPON[v][1]}</g>`);
  if (k === "drop") return foPic(`<g transform="translate(0 -6) scale(1.5)">${FO_DROP[v][1]}</g>`);
  return `<svg viewBox="-70 -118 140 126">${FO_GUARD[v][1]()}</svg>`;
}
const foRow = k => `<h3>${FO_ROWS[k][0]}</h3>${k === "weapon" && FO_GUN[save.fort.weapon] ? `<p class="ptip">${FO_GUN[save.fort.weapon].says}</p>` : k === "towers" ? `<p class="ptip">${FO_GUNS[save.fort.towers][2]}</p>` : ""}<div class="opts sopts">` + Object.entries(FO_ROWS[k][1]).map(([v, o]) =>
  `<button class="opt sopt${save.fort[k] === v ? " on" : ""}" data-fo="${k}:${v}"><span class="pthumb sthumb gbthumb${k === "roofc" || k === "glow" ? " gbcol" : ""}">${k === "roofc" || k === "glow" ? `<span class="gbsw" style="background:linear-gradient(135deg, ${shade(o[0], 1.3)}, ${o[0]} 50%, ${shade(o[0], .6)})"></span>` : foThumb(k, v)}</span><span class="scenename">${foName(k, v)}</span></button>`).join("") + `</div>`;
const foPanel = parts => foGo() + parts.map(foRow).join("");
// Taps on the stage and in the panel.
function fortClick(e) {
  const at = k => e.target.closest(`[data-${k}]`), d = k => at(k).dataset[k];
  if (at("fogo")) return foLive() ? (foStop(), render()) : foStart();
  if (at("fodoom")) return foDoom();
  if (at("foreset")) { save.fortress.beaten[save.fortress.tough] = 0; store(); return render(); }
  if (at("fofrom")) save.fortress.from = d("fofrom");
  else if (at("fotough")) save.fortress.tough = d("fotough");
  else if (at("fo")) { const [k, v] = d("fo").split(":"); save.fort[k] = v; }
  else return;
  store(); render();
}
$("fortpad").addEventListener("click", fortClick);
function fortSurprise() {
  for (const k in FO_ROWS) { const L = Object.keys(FO_ROWS[k][1]); save.fort[k] = lbAny(["moat", "pit", "trap", "weapon", "drop", "guard"].includes(k) ? L.filter(v => v !== "none") : L); }
  save.editingFort = -1;   // a surprise is a new fortress
  store(); render();
}
// Made-up names: "Castle Grumblegut" (names.js).
const FO_NAME_A = ["Castle", "Fort", "The Towers of", "The Halls of"], FO_NAME_B = ["Grimgut", "Doom", "Dreadmoor", "Nightfang", "Skullduggery", "Gloomhorn", "Bonkmore", "Dragonbum", "Stormfist", "No Return", "Grumblegut", "Mudwick", "Blackthorn", "Wobblestone", "Trollsnot", "Darkwater", "Badbreath", "Go Away"];

// --- On the map -----------------------------------------------------------------------------------------------------
// Your newest fortress (or the one you're building), with its moat round the front and its name on the sign.
MONSTER_BUILDING_ART.fortress = () => {
  const mine = save.forts.at(-1), name = (mine?.name || "Doom Fortress").toUpperCase(), L = { ...FO_START, ...(mine?.pick || save.fort) }, M = L.moat !== "none" && FO_MOAT[L.moat][1];
  return `<ellipse cx="0" cy="12" rx="390" ry="62" fill="#000" opacity=".45"/>${M ? `<ellipse cx="0" cy="10" rx="372" ry="58" fill="${M[0]}" ${mwo(7)}/><ellipse cx="0" cy="6" rx="340" ry="44" fill="none" stroke="${M[1]}" stroke-width="6" stroke-dasharray="60 34" opacity=".8"/><path d="M-58,-6 L-76,64 H76 L58,-6Z" fill="#7a5230" ${mwo()}/><path d="M-63,14 H63 M-69,36 H69" ${mwo(4)}/>` : ""}
    <g transform="scale(1.32)">${fortInner(L)}</g>
    <g transform="translate(0 88)"><path d="M-160,-32 L156,-38 L170,10 L-154,16Z" fill="#5e4430" ${mwo()}/><text x="3" y="1" text-anchor="middle" font-size="${Math.min(27, 430 / name.length).toFixed(1)}" font-weight="900" fill="#ff8a3c">${esc(name)}</text></g>`;
};
