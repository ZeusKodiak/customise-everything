// The Wall of Horror, a building in the Monster Dimension (monsterworld.js): a giant living wall blocking a narrow canyon. This
// file is what it looks like and its panels; smashing it down is wallsmash.js. save.wall is the one being made (like the Doom
// Fortress: own/start in game.js's kind()), save.walls the saved ones. Creepy but funny, never nasty.
// It's seen from the front on the wide stage (860 × 480). The wall is WH_C × WH_R blocks, WH_W × WH_H each, from (WH_X, WH_Y)
// down to the ground at WH_G. The face is painted on the wall, and what's left of the wall is a clip path of the blocks still
// standing, so the eyes and mouth break up with it. The names here start with wh or WH.
const WH_START = { mat: "brick", top: "spikes", canyon: "red", sky: "storm", eyes: "two", eye: "veins", mouth: "fangs", glow: "fire", arms: "zombie", deco: "none", crawl: "spiders", voice: "spooky", beyond: "treasure" };
save.walls = save.walls || [];
save.wall = { ...WH_START, ...save.wall };
if (save.editingWall === undefined) save.editingWall = -1;
const WH_C = 14, WH_R = 9, WH_W = 42, WH_H = 38, WH_X = 136, WH_Y = 74, WH_G = WH_Y + WH_R * WH_H;
const whFill = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const whSkull = (x, y, s, c = "#e8dcc0") => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-17,-4 Q-18,-20 0,-20 Q18,-20 17,-4 Q16,5 10,6 V15 H-10 V6 Q-16,5 -17,-4Z" fill="${c}" ${foo(4)}/><circle cx="-7" cy="-4" r="5" fill="${FO_INK}"/><circle cx="7" cy="-4" r="5" fill="${FO_INK}"/><path d="M-4,8 V15 M4,8 V15" ${foo(2.5)}/></g>`;

// --- The choices ----------------------------------------------------------------------------------------------------
// What it's built of: name, the colour its bits are when they fall, and an 84 × 76 tile.
const whBricks = (c, l, hi) => `<rect width="84" height="76" fill="${c}"/><path d="M0,0 H84 M0,38 H84 M21,0 V38 M63,0 V38 M0,38 V76 M42,38 V76 M84,38 V76" stroke="${l}" stroke-width="5"/><path d="M27,8 H54 M5,46 H30 M48,46 H70" stroke="${hi}" stroke-width="4" stroke-linecap="round"/>`;
const WH_MAT = {
  brick: ["Black brick", "#4a4262", () => whBricks("#4a4262", "#2a2440", "#665c86")],
  skulls: ["Skulls", "#cfc2a4", () => `<rect width="84" height="76" fill="#2e2430"/>${[[21, 21], [63, 21], [0, 59], [42, 59], [84, 59]].map(([x, y]) => whSkull(x, y, 1, "#d8ccae")).join("")}`],
  scales: ["Dragon scales", "#2f7a52", () => `<rect width="84" height="76" fill="#1d4a34"/>${[[57, 0], [38, 1], [19, 0], [0, 1], [-19, 0]].map(([y, o]) => whFill(3, i => `<path d="M${i * 42 - (o ? 21 : 0)},${y} q0,27 21,27 q21,0 21,-27Z" fill="${o ? "#2f7a52" : "#38905f"}" stroke="#12301f" stroke-width="3.5"/>`)).join("")}`],
  iron: ["Rusty iron", "#8a5a42", () => `<rect width="84" height="76" fill="#7a5444"/><path d="M8,76 Q16,50 30,60 T60,40 Q74,30 84,44 V76Z" fill="#9c5a34" opacity=".7"/><path d="M0,0 H84 V76 H0Z" fill="none" stroke="#3a2620" stroke-width="6"/>${[[12, 12], [72, 12], [12, 64], [72, 64], [42, 12], [42, 64]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#b89078" stroke="#3a2620" stroke-width="3"/>`).join("")}`],
  graves: ["Gravestones", "#8a90a0", () => `<rect width="84" height="76" fill="#1f2a24"/>${[[21, 0], [63, 0], [0, 38], [42, 38], [84, 38]].map(([x, y], i) => `<path d="M${x - 17},${y + 38} V${y + 16} Q${x - 17},${y + 3} ${x},${y + 3} Q${x + 17},${y + 3} ${x + 17},${y + 16} V${y + 38}Z" fill="${i % 2 ? "#8a90a0" : "#747a8c"}" stroke="#12161a" stroke-width="3.5"/><path d="M${x},${y + 11} V${y + 27} M${x - 6},${y + 17} H${x + 6}" stroke="#3a4050" stroke-width="4" stroke-linecap="round"/>`).join("")}`],
  ice: ["Haunted ice", "#9adcf4", () => whBricks("#6fb8d8", "#3f86ac", "#d8f4ff") + `<path d="M34,32 L48,10 M66,68 L76,50" stroke="#fff" stroke-width="4" opacity=".7" stroke-linecap="round"/>`],
  doors: ["Locked doors", "#9a5a34", () => [["#8a4a2c", 0], ["#4a5a3a", 42]].map(([c, x]) => `<rect x="${x}" width="42" height="76" fill="#241a18"/><path d="M${x + 4},76 V20 Q${x + 4},5 ${x + 21},5 Q${x + 38},5 ${x + 38},20 V76Z" fill="${c}" stroke="#140c0a" stroke-width="3.5"/><path d="M${x + 15},12 V74 M${x + 27},12 V74" stroke="#140c0a" stroke-width="2" opacity=".6"/><circle cx="${x + 31}" cy="44" r="4" fill="#ffcf4a" stroke="#140c0a" stroke-width="2"/>`).join("")],
};
// Along the top: each is drawn once a block, its middle at x = 0 and its bottom at y = 0, up to 60 high.
const WH_TOP = {
  none: ["Nothing", () => ""],
  spikes: ["Spikes", i => `<path d="M-19,4 L0,${i % 2 ? -56 : -40} L19,4Z" fill="#8a94a6" ${foo(4)}/><path d="M0,${i % 2 ? -44 : -30} L-9,-4" stroke="#c8d0de" stroke-width="4" stroke-linecap="round"/>`],
  horns: ["Horns", i => i % 2 ? "" : `<g transform="scale(${i < 7 ? 1 : -1} 1)"><path d="M-18,4 Q-40,-40 -8,-60 Q-18,-30 20,4Z" fill="#e0d2b0" ${foo(4)}/><path d="M-20,-14 l18,-6 M-21,-30 l11,-4" ${foo(3)}/></g>`],
  skulls: ["Skulls on sticks", i => i % 2 ? "" : `<path d="M0,6 V-26" ${foo(9)}/><path d="M0,6 V-26" stroke="#8a6a44" stroke-width="4"/>${whSkull(0, -36, 1.15)}`],
  candles: ["Candles", i => { const h = 14 + i * 7 % 5 * 6; return `<path d="M-9,6 V${-h} H9 V6Z" fill="#efe6cc" ${foo(4)}/><path d="M0,${-h - 3} q-8,-9 0,-20 q8,11 0,20Z" fill="#ffb02a" class="foglow" style="animation-delay:-${i * .23}s"/>`; }],
  thorns: ["Thorns", i => `<path d="M-24,4 Q-10,-44 4,-20 Q14,0 26,-30" ${foo(13)} fill="none"/><path d="M-24,4 Q-10,-44 4,-20 Q14,0 26,-30" stroke="#5a7a3a" stroke-width="6" fill="none"/><path d="M-13,-22 l-10,-10 l15,1Z M-2,-27 l4,-14 l5,13Z M14,-8 l10,9 l-4,-14Z" fill="#d8e0a0" ${foo(2.5)}/>`],
  teeth: ["Giant teeth", i => `<path d="M-20,6 Q-20,-${30 + i % 3 * 9} 0,-${36 + i % 3 * 9} Q20,-${30 + i % 3 * 9} 20,6Z" fill="#f4ecd4" ${foo(4)}/><path d="M-12,4 Q-12,-18 -3,-24" stroke="#d8c48a" stroke-width="4" fill="none" stroke-linecap="round"/>`],
  gargoyles: ["Gargoyles", i => i % 4 !== 1 ? "" : `<path d="M-12,-24 Q-46,-62 -50,-18 Q-36,-26 -16,-6Z M12,-24 Q46,-62 50,-18 Q36,-26 16,-6Z" fill="#5a6478" ${foo(4)}/><path d="M-18,6 Q-24,-26 0,-28 Q24,-26 18,6Z" fill="#7a8498" ${foo(4)}/><path d="M-15,-30 L-22,-56 L-6,-44 H6 L22,-56 L15,-30 Q0,-16 -15,-30Z" fill="#7a8498" ${foo(4)}/><circle cx="-6" cy="-35" r="3.5" fill="#ff5a4a"/><circle cx="6" cy="-35" r="3.5" fill="#ff5a4a"/>`],
};
const WH_CANYON = { red: ["#a84a30", "Red rock"], purple: ["#6a4a9a", "Purple rock"], ice: ["#7ab4cc", "Ice"], bone: ["#c8b890", "Old bone"], black: ["#3a3440", "Black lava"], moss: ["#4a7a3a", "Mossy"] };
// The eyes: how many and where [x, y, size], then what kind. WH_EYE draws one at (0, 0); .whpup follows where you aim.
const WH_EYES = { none: ["None", []], one: ["One giant eye", [[430, 172, 66]]], two: ["Two", [[326, 176, 46], [534, 176, 46]]], three: ["Three", [[290, 196, 38], [430, 144, 46], [570, 196, 38]]],
  spider: ["Like a spider", [[376, 176, 36], [484, 176, 36], [304, 142, 24], [556, 142, 24], [316, 218, 20], [544, 218, 20], [406, 112, 17], [454, 112, 17]]], lots: ["Far too many", [[220, 128, 26], [330, 182, 34], [430, 122, 38], [530, 182, 34], [640, 128, 26], [186, 226, 21], [674, 226, 21], [250, 344, 24], [610, 344, 24]]] };
const whPupil = s => `<g class="whpup">${s}</g>`;
const WH_EYE = {
  veins: ["Tired", (r, g) => `<circle r="${r}" fill="#f6ecec" ${foo()}/><path d="M${-r * .9},${-r * .2} q${r * .3},${r * .1} ${r * .4},${-r * .1} M${-r * .7},${r * .55} q${r * .3},${-r * .1} ${r * .35},${-r * .3} M${r * .9},${-r * .2} q${-r * .3},${r * .1} ${-r * .4},${-r * .1} M${r * .7},${r * .55} q${-r * .3},${-r * .1} ${-r * .35},${-r * .3}" stroke="#e04a5a" stroke-width="3" fill="none" stroke-linecap="round"/>${whPupil(`<circle r="${r * .5}" fill="${g}" ${foo(4)}/><circle r="${r * .22}" fill="${FO_INK}"/><circle cx="${-r * .18}" cy="${-r * .2}" r="${r * .1}" fill="#fff"/>`)}`],
  cat: ["Cat", (r, g) => `<path d="M${-r * 1.15},0 Q0,${-r * 1.5} ${r * 1.15},0 Q0,${r * 1.5} ${-r * 1.15},0Z" fill="${g}" ${foo()}/>${whPupil(`<ellipse rx="${r * .17}" ry="${r * .6}" fill="${FO_INK}"/>`)}`],
  empty: ["Nobody home", (r, g) => `<circle r="${r}" fill="#0c0814" ${foo()}/><circle r="${r * .93}" fill="none" stroke="#3a2f52" stroke-width="4"/>${whPupil(`<circle r="${r * .34}" fill="${g}" opacity=".4" class="foglow"/><circle r="${r * .17}" fill="${g}"/>`)}`],
  swirl: ["Hypnotic", (r, g) => `<circle r="${r}" fill="#fff" ${foo()}/><g class="fospin" style="transform-origin:0 0;animation-duration:5s"><path d="M0,0 ${whFill(60, i => { const a = i * .34, q = i / 60 * r * .9; return `L${(Math.cos(a) * q).toFixed(1)},${(Math.sin(a) * q).toFixed(1)} `; })}" stroke="${g}" stroke-width="${(r * .15).toFixed(1)}" fill="none"/></g>${whPupil(`<circle r="${r * .18}" fill="${FO_INK}"/>`)}`],
  button: ["Sewn-on buttons", (r, g) => `<circle r="${r}" fill="${shade(g, .7)}" ${foo()}/><circle r="${r * .74}" fill="${g}" ${foo(3)}/>${whPupil([[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, y]) => `<circle cx="${x * r * .22}" cy="${y * r * .22}" r="${r * .11}" fill="${FO_INK}"/>`).join("") + `<path d="M${-r * .22},${-r * .22} L${r * .22},${r * .22} M${r * .22},${-r * .22} L${-r * .22},${r * .22}" stroke="#f4ecd4" stroke-width="3"/>`)}`],
  fly: ["Fly", (r, g) => `<circle r="${r}" fill="#7a1f3a" ${foo()}/>${whFill(19, i => { const q = i ? i < 7 ? .42 : .8 : 0, a = i < 7 ? i * 1.047 : i * .5236; return `<circle cx="${(Math.cos(a) * q * r).toFixed(1)}" cy="${(Math.sin(a) * q * r).toFixed(1)}" r="${(r * .17).toFixed(1)}" fill="${i % 3 ? "#c83a5a" : g}" stroke="#4a0f22" stroke-width="2"/>`; })}${whPupil(`<circle cx="${-r * .3}" cy="${-r * .4}" r="${r * .13}" fill="#fff" opacity=".8"/>`)}`],
};
// The mouth, open, about (0, 0): up to 150 to each side and 60 up and down.
const whTeeth = (n, x0, x1, y, h, c = "#f6eed6") => whFill(n, i => { const w = (x1 - x0) / n, x = x0 + i * w; return `<path d="M${x.toFixed(1)},${y} L${(x + w / 2).toFixed(1)},${y + h} L${(x + w).toFixed(1)},${y}Z" fill="${c}" ${foo(3)}/>`; });
const WH_MOUTH = {
  none: ["None", null], fangs: ["Fangs", () => `<path d="M-140,-26 Q0,-62 140,-26 Q120,60 0,62 Q-120,60 -140,-26Z" fill="#5a1024" ${foo(6)}/><path d="M-60,40 Q0,14 60,40 Q0,66 -60,40Z" fill="#d8506a"/>${whTeeth(9, -126, 126, -32, 26)}<path d="M-84,-38 L-66,26 L-46,-42Z M84,-38 L66,26 L46,-42Z" fill="#f6eed6" ${foo(3.5)}/>${whTeeth(5, -62, 62, 52, -22)}`],
  grin: ["Horrible grin", () => `<path d="M-150,-40 Q0,24 150,-40 Q116,62 0,64 Q-116,62 -150,-40Z" fill="#f2e6b8" ${foo(6)}/><path d="M-136,-8 Q0,44 136,-8 M-104,-24 L-92,32 M-62,-12 L-56,50 M-20,-5 L-18,60 M20,-5 L18,60 M62,-12 L56,50 M104,-24 L92,32" ${foo(4)} fill="none"/>`],
  graves: ["Gravestone teeth", () => `<path d="M-140,-44 H140 Q150,58 0,60 Q-150,58 -140,-44Z" fill="#2a0f1c" ${foo(6)}/>${[-104, -52, 0, 52, 104].map((x, i) => `<path d="M${x - 22},-46 V${4 + i % 2 * 12} Q${x},${26 + i % 2 * 12} ${x + 22},${4 + i % 2 * 12} V-46Z" fill="#9aa0b0" ${foo(4)}/><text x="${x}" y="${-8 + i % 2 * 5}" text-anchor="middle" font-size="15" font-weight="900" fill="#3a4050">RIP</text>`).join("")}`],
  tongue: ["Big slobbery tongue", () => `<path d="M-130,-34 Q0,-56 130,-34 Q110,50 0,52 Q-110,50 -130,-34Z" fill="#4a0f22" ${foo(6)}/>${whTeeth(7, -112, 112, -38, 20)}<path d="M-50,-2 Q0,-22 50,-2 L56,74 Q50,104 0,104 Q-50,104 -56,74Z" fill="#e0607a" ${foo(5)}/><path d="M0,10 V84" stroke="#a83a54" stroke-width="5" stroke-linecap="round"/><path d="M-30,104 v16 M22,104 v24" stroke="#a8f07a" stroke-width="9" stroke-linecap="round"/>`],
  worm: ["Ring of teeth", () => `<circle r="66" fill="#7a2438" ${foo(6)}/><circle r="42" fill="#3a0c1a" ${foo(4)}/>${[[62, 24, 14], [40, 17, 10]].map(([q, h, n]) => whFill(n, i => `<path transform="rotate(${i * 360 / n}) translate(0 ${-q})" d="M-9,0 L0,${h} L9,0Z" fill="#f6eed6" ${foo(2.5)}/>`)).join("")}`],
  sewn: ["Sewn shut (nearly)", () => `<path d="M-136,-10 Q0,-40 136,-10 Q110,36 0,38 Q-110,36 -136,-10Z" fill="#3a0c1a" ${foo(6)}/>${whFill(7, i => `<path d="M${-102 + i * 34},${-34 + Math.abs(i - 3) * 4} L${-96 + i * 34},${46 - Math.abs(i - 3) * 5}" ${foo(10)}/><path d="M${-102 + i * 34},${-34 + Math.abs(i - 3) * 4} L${-96 + i * 34},${46 - Math.abs(i - 3) * 5}" stroke="#e0c890" stroke-width="4.5" stroke-linecap="round"/>`)}`],
};
const WH_MOUTH_AT = [430, 306, 130, 52];   // its middle, and half its width and height
// The arms that reach out of the canyon to catch things: name, colour, how thick, and the hand, open, about (0, 0).
const whHand = (c, nail, w = 15) => `${[[-27, -34, -20], [-9, -44, -7], [10, -43, 7], [27, -31, 20]].map(([x, y, a]) => `<path d="M${x * .55},-8 L${x},${y}" ${foo(w + 8)}/>`).join("")}<path d="M22,8 L44,-6" ${foo(w + 8)}/><ellipse cy="6" rx="27" ry="25" fill="${c}" ${foo(5)}/>${[[-27, -34], [-9, -44], [10, -43], [27, -31]].map(([x, y]) => `<path d="M${x * .55},-4 L${x},${y}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>${nail ? `<path d="M${x - 5},${y - 3} L${x * 1.12},${y - 20} L${x + 5},${y - 3}Z" fill="${nail}" ${foo(2.5)}/>` : ""}`).join("")}<path d="M18,8 L44,-6" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
const WH_ARMS = {
  none: ["None"], zombie: ["Zombie hands", "#7ab05a", 26, () => whHand("#7ab05a", "#e8e0b0") + `<path d="M-12,4 l10,10 M-12,14 l10,-10" ${foo(3)}/>`],
  tentacle: ["Tentacles", "#a0409a", 30, () => `<path d="M-30,30 Q-44,-24 0,-34 Q40,-36 36,0 Q30,26 6,16 Q-8,4 8,-6" ${foo(30)} fill="none"/><path d="M-30,30 Q-44,-24 0,-34 Q40,-36 36,0 Q30,26 6,16 Q-8,4 8,-6" stroke="#a0409a" stroke-width="20" fill="none" stroke-linecap="round"/>${[[-32, 8], [-22, -18], [2, -32], [28, -20], [32, 6]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#f0a8e0"/>`).join("")}`],
  bones: ["Skeleton hands", "#efe6cc", 11, () => whHand("#efe6cc", null, 9) + `<path d="M-10,-4 V18 M2,-6 V20 M12,-4 V16" ${foo(3)}/>`],
  claws: ["Hairy claws", "#5a4030", 30, () => `${whHand("#5a4030", "#f4ecd4", 17)}<path d="M-22,14 l-8,8 M-10,24 l-3,10 M6,26 l3,9 M20,18 l8,7" ${foo(4)}/>`],
  trap: ["Snapping plants", "#4a8a3a", 18, () => `<g><path d="M0,6 Q-52,0 -44,-44 Q-14,-40 0,6Z M0,6 Q52,0 44,-44 Q14,-40 0,6Z" fill="#c8406a" ${foo(5)}/><path d="M-44,-44 l-14,-6 M-48,-28 l-15,0 M-42,-12 l-14,7 M44,-44 l14,-6 M48,-28 l15,0 M42,-12 l14,7" ${foo(6)}/><circle r="12" cy="8" fill="#4a8a3a" ${foo(4)}/></g>`],
  mummy: ["Mummy's hands", "#e0d4b0", 26, () => whHand("#e0d4b0") + `<path d="M-24,2 L22,-4 M-25,12 L26,8 M-18,22 L20,20" stroke="#a89468" stroke-width="3"/>`],
};
const whArm = (kind, x, y, bx, by) => { const [, c, w, hand] = WH_ARMS[kind], mx = (x + bx) / 2, my = Math.max(y, by) + 46, d = `M${bx.toFixed(0)},${by.toFixed(0)} Q${mx.toFixed(0)},${my.toFixed(0)} ${x.toFixed(0)},${(y + 16).toFixed(0)}`; return `<path d="${d}" ${foo(w + 10)} fill="none"/><path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/><g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(${bx < 430 ? 1 : -1} 1)">${hand()}</g>`; };
const WH_ARM_AT = [[110, 372, 196, 300], [750, 372, 664, 300]];   // where each comes out, and where its hand waits
// What's hung, stuck or dripping on it.
const WH_DECO = {
  none: ["Nothing", () => ""],
  chains: ["Chains", () => `${[[150, 96, 710, 400], [710, 96, 150, 400]].map(([a, b, c, d]) => `<path d="M${a},${b} L${c},${d}" ${foo(17)}/><path d="M${a},${b} L${c},${d}" stroke="#a8b0c0" stroke-width="10" stroke-dasharray="16 9"/>`).join("")}<path d="M412,238 V224 Q412,206 430,206 Q448,206 448,224 V238" ${foo(13)} fill="none"/><path d="M412,238 V224 Q412,206 430,206 Q448,206 448,224 V238" stroke="#c8d0de" stroke-width="6" fill="none"/><rect x="402" y="234" width="56" height="44" rx="7" fill="#e0a82c" ${foo()}/><circle cx="430" cy="252" r="6" fill="${FO_INK}"/><path d="M430,252 V266" ${foo(5)}/>`],
  webs: ["Cobwebs", () => [[136, 74, 1, 1.3], [724, 74, -1, 1.5], [724, 416, -1, -.8]].map(([x, y, sx, s]) => `<g transform="translate(${x} ${y}) scale(${sx * Math.abs(s)} ${s})" stroke="#e8e4f4" stroke-width="2.6" fill="none" opacity=".9"><path d="M0,0 L120,10 M0,0 L100,52 M0,0 L56,94 M0,0 L8,118 M40,3 Q34,14 33,17 Q24,24 19,31 Q10,34 3,39 M76,6 Q66,26 63,33 Q46,48 36,60 Q18,68 5,76 M110,9 Q96,38 92,48 Q70,70 52,87 Q28,100 8,110"/></g>`).join("")],
  slime: ["Slime", (g) => `<path d="M130,60 H730 V104 ${whFill(12, i => { const x = 730 - i * 50, h = 30 + i * 37 % 90; return `Q${x},${100 + h} ${x - 14},${102 + h} Q${x - 26},${100 + h} ${x - 28},120 Q${x - 38},96 ${x - 50},112 `; })}V60Z" fill="${g}" opacity=".88" ${foo(4)}/>${whFill(8, i => `<circle cx="${180 + i * 70}" cy="${88 + i % 2 * 12}" r="5" fill="#fff" opacity=".7"/>`)}`],
  runes: ["Glowing runes", g => [[176, 110], [684, 110], [176, 330], [684, 330], [250, 250], [610, 250], [330, 386], [530, 386], [240, 96], [620, 96]].map(([x, y], i) => `<path class="foglow" style="animation-delay:-${i * .37}s" transform="translate(${x} ${y})" d="${["M-10,-18 V18 M-10,-18 L12,-4 L-10,6", "M0,-18 L14,0 L0,18 L-14,0Z", "M-12,18 L0,-18 L12,18 M-8,4 H8", "M-14,-12 H14 M0,-12 V18"][i % 4]}" stroke="${g}" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`).join("")],
  signs: ["Rude signs", () => [[228, 354, -7, "GO AWAY"], [640, 366, 6, "NO KIDS"], [650, 112, 5, "I BITE"], [214, 100, -5, "BOO!"]].map(([x, y, r, t]) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-56" y="-19" width="112" height="38" rx="4" fill="#8a5a34" ${foo(4)}/><circle cx="-47" cy="-11" r="2.5" fill="#d8d0c0"/><circle cx="47" cy="-11" r="2.5" fill="#d8d0c0"/><text y="7" text-anchor="middle" font-size="20" font-weight="900" fill="#fff2d0">${t}</text></g>`).join("")],
  hair: ["Straggly hair", () => whFill(26, i => { const x = 146 + i * 23, n = 66 + i * 53 % 74; return `<path d="M${x},66 q${i % 2 ? 16 : -14},${n * .5} ${i % 3 ? 4 : -8},${n}" stroke="${i % 2 ? "#1a1420" : "#34283c"}" stroke-width="${9 + i % 3 * 3}" fill="none" stroke-linecap="round"/>`; })],
};
// Things that creep about on it: name and one of them, feet at (0, 0), about 34 wide.
const WH_CRAWL = {
  none: ["Nothing"],
  spiders: ["Spiders", () => `<path d="M-6,-10 L-20,-20 L-24,-4 M-6,-8 L-18,-8 L-20,4 M6,-10 L20,-20 L24,-4 M6,-8 L18,-8 L20,4" ${foo(3.5)} fill="none"/><circle cy="-10" r="11" fill="#3a2f52" ${foo(3)}/><circle cx="-4" cy="-12" r="3" fill="#ff5a4a"/><circle cx="4" cy="-12" r="3" fill="#ff5a4a"/>`],
  eyeballs: ["Eyeballs with legs", () => `<path d="M-6,-8 V4 H-12 M6,-8 V4 H12" ${foo(4)} fill="none"/><circle cy="-18" r="13" fill="#f6ecec" ${foo(3.5)}/><circle cx="3" cy="-18" r="6" fill="#4aa0e0"/><circle cx="4" cy="-18" r="3" fill="${FO_INK}"/>`],
  rats: ["Rats", () => `<path d="M-16,-6 Q-34,-4 -32,-18" ${foo(3.5)} fill="none"/><path d="M-18,0 Q-20,-20 0,-18 Q14,-18 24,-4 Q22,2 -18,0Z" fill="#7a6a78" ${foo(3.5)}/><circle cx="4" cy="-18" r="6" fill="#c898a8" ${foo(3)}/><circle cx="14" cy="-9" r="2.5" fill="${FO_INK}"/>`],
  ghosts: ["Little ghosts", () => `<path d="M-14,0 V-18 Q-14,-34 0,-34 Q14,-34 14,-18 V0 L7,-6 L0,0 L-7,-6Z" fill="#e4f0ff" opacity=".92" ${foo(3.5)}/><circle cx="-5" cy="-20" r="3" fill="${FO_INK}"/><circle cx="5" cy="-20" r="3" fill="${FO_INK}"/><ellipse cy="-11" rx="3" ry="4" fill="${FO_INK}"/>`],
  slugs: ["Giant slugs", () => `<path d="M-26,0 Q-18,-14 2,-12 Q10,-12 14,-22 Q26,-24 26,-8 Q26,0 18,0Z" fill="#b0c040" ${foo(3.5)}/><path d="M16,-22 L12,-34 M22,-22 L26,-34" ${foo(3)}/><circle cx="12" cy="-35" r="3.5" fill="#fff" ${foo(2)}/><circle cx="26" cy="-35" r="3.5" fill="#fff" ${foo(2)}/>`],
};
const WH_CRAWL_AT = [[200, 170, 74], [600, 108, -60], [420, 246, 90], [250, 300, -50], [660, 286, -70], [500, 396, 66]];
// What it shouts: as you aim, when it's hit, and when it wins.
const WH_VOICE = {
  spooky: ["Spooky", ["You shall not pass!", "Turn back, little one!", "Mwah ha ha haaa!", "I am the Wall. I am eternal."], ["Ouch! Very eternal!", "My beautiful bricks!", "You'll pay for that!"], "Nobody passes the Wall of Horror!"],
  grumpy: ["Grumpy", ["I was asleep!", "Get off my canyon!", "Not today, thank you.", "I've only just been painted!"], ["Oi!", "That's coming out of your pocket money!", "Right, I'm telling your mum!"], "Good. Now, peace and quiet."],
  jokes: ["Terrible jokes", ["Knock knock. No, don't!", "What's brown and sticky? A stick!", "I'm feeling a bit cracked today.", "Why did the wall cross the road? It didn't!"], ["You crack me up!", "That's a smash hit!", "I'm falling to pieces!"], "Looks like you've hit a wall!"],
  posh: ["Very posh", ["One does not simply walk past me.", "Do you have an appointment?", "Kindly wipe your feet.", "How frightfully rude."], ["I say!", "My good sir, my plaster!", "Most uncivilised!"], "Splendid. Off you pop."],
  baby: ["Like a baby", ["Waaaah!", "Want my blankie!", "Goo goo. GRRR!", "Mine! My canyon!"], ["Owie!", "Waaah! Mummy!", "Kiss it better!"], "Nap time! Bye bye!"],
};
// What's on the other side, filling 120–740 across and 0–420 down.
const whHills = (c, d) => `<path d="M100,420 V300 Q220,230 340,300 T600,290 T760,300 V420Z" fill="${c}"/><path d="M100,420 V350 Q260,300 420,352 T760,340 V420Z" fill="${d}"/>`;
const WH_BEYOND = {
  treasure: ["Heaps of treasure", "heaps of treasure", () => `<rect x="100" width="660" height="420" fill="#3a2a5a"/><circle cx="430" cy="250" r="210" fill="#ffd95a" opacity=".25" class="foglow"/><path d="M110,420 Q200,300 300,330 Q390,200 480,290 Q600,270 750,420Z" fill="#e8b02c" ${foo(6)}/>${whFill(46, i => `<ellipse cx="${(150 + srnd(i + 4) * 560).toFixed(0)}" cy="${(366 + srnd(i + 60) * 46).toFixed(0)}" rx="13" ry="8" fill="${i % 3 ? "#ffe06a" : "#fff0a8"}" ${foo(2.5)}/>`)}${[[260, 320, "#e0384a"], [400, 260, "#4ad0ff"], [520, 300, "#7adf5a"], [620, 330, "#c07aff"]].map(([x, y, c]) => `<path d="M${x - 18},${y} l9,-14 h18 l9,14 l-18,22Z" fill="${c}" ${foo(4)}/>`).join("")}<g transform="translate(430 262) scale(1.5)">${FO_PRIZE.crown[2]("#ff5a3a")}</g>`],
  meadow: ["A sunny meadow", "a sunny meadow", () => `<rect x="100" width="660" height="420" fill="#8adcff"/><circle cx="560" cy="100" r="44" fill="#ffe34a" class="foglow"/><path d="M220,120 q16,-30 44,-16 q26,-22 46,6 q30,0 24,24 h-120 q-10,-12 6,-14Z" fill="#fff"/>${whHills("#8ad85a", "#5fb83f")}${whFill(26, i => { const x = 140 + srnd(i + 9) * 580, y = 352 + srnd(i + 33) * 60; return `<path d="M${x.toFixed(0)},${y.toFixed(0)} v14" stroke="#2f7a2a" stroke-width="4"/><circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="8" fill="${["#ff6a8a", "#ffd23f", "#fff", "#b07aff"][i % 4]}" ${foo(2)}/>`; })}`],
  feast: ["An enormous cake", "an enormous cake", () => `<rect x="100" width="660" height="420" fill="#ffd0e0"/>${whFill(9, i => `<path d="M${130 + i * 72},0 q36,46 72,0Z" fill="${["#ff6a8a", "#4ad0c0", "#ffd23f"][i % 3]}" ${foo(3)}/>`)}<path d="M250,400 V290 H610 V400Z" fill="#c8804a" ${foo(6)}/><path d="M300,290 V200 H560 V290Z" fill="#d8925a" ${foo(6)}/><path d="M350,200 V130 H510 V200Z" fill="#c8804a" ${foo(6)}/>${[[250, 610, 290], [300, 560, 200], [350, 510, 130]].map(([a, b, y]) => `<path d="M${a - 6},${y} H${b + 6} V${y + 18} ${whFill(Math.round((b - a) / 40), i => `q-${(b - a + 12) / Math.round((b - a) / 40) / 2},${i % 2 ? 26 : 12} -${((b - a + 12) / Math.round((b - a) / 40)).toFixed(2)},0 `)}Z" fill="#fff" ${foo(4)}/>`).join("")}${whFill(5, i => `<path d="M${370 + i * 30},126 V96" stroke="#ff6a8a" stroke-width="9"/><path d="M${370 + i * 30},92 q-7,-8 0,-18 q7,10 0,18Z" fill="#ffb02a"/>`)}<rect x="100" y="396" width="660" height="24" fill="#b04a6a"/>`],
  dragon: ["A sleeping dragon", "a sleeping dragon. Shhh", () => `<rect x="100" width="660" height="420" fill="#20304a"/>${whHills("#2c4460", "#1a2a3c")}<path d="M210,400 Q190,260 340,250 Q430,170 540,260 Q660,280 650,400Z" fill="#c23a2c" ${foo(6)}/><path d="M330,256 l16,-34 l22,24 l20,-40 l26,26 l26,-38 l22,36 l28,-22 l6,36" fill="#7a1810" ${foo(4)}/><path d="M220,400 Q170,330 270,318 Q350,316 352,400Z" fill="#d84a38" ${foo(6)}/><path d="M236,352 q14,12 30,0" ${foo(5)} fill="none"/><circle cx="206" cy="372" r="5" fill="${FO_INK}"/><path d="M290,324 L300,286 L322,322Z" fill="#f4ecd4" ${foo(4)}/><text x="220" y="280" font-size="54" font-weight="900" fill="#cfe6ff" class="foglow">Z</text><text x="184" y="230" font-size="40" font-weight="900" fill="#cfe6ff" class="foglow">z</text><text x="206" y="190" font-size="28" font-weight="900" fill="#cfe6ff" class="foglow">z</text>`],
  beach: ["The seaside", "the seaside", () => `<rect x="100" width="660" height="260" fill="#8adcff"/><rect x="100" y="230" width="660" height="110" fill="#2f9ad8"/><path d="M100,262 q24,-12 48,0 t48,0 t48,0 t48,0 t48,0 t48,0 t48,0 t48,0 t48,0 t48,0 t48,0 t48,0 t48,0 t48,0" stroke="#bfeaff" stroke-width="5" fill="none"/><path d="M100,420 V330 Q300,306 760,336 V420Z" fill="#f4d890"/><circle cx="250" cy="90" r="42" fill="#ffe34a" class="foglow"/><path d="M560,396 L540,230" ${foo(10)}/><path d="M452,260 Q520,170 640,236Z" fill="#ff5a6a" ${foo(5)}/><path d="M500,220 Q512,226 518,252 M560,206 Q574,222 580,244" stroke="#fff" stroke-width="10"/><path d="M300,396 L330,330 L360,396Z M330,344 v-30" fill="#e8c060" ${foo(5)}/><path d="M330,314 l24,9 l-24,9Z" fill="#4ad0c0" ${foo(3)}/>`],
  bed: ["A very comfy bed", "a very comfy bed", () => `<rect x="100" width="660" height="420" fill="#2c2a5a"/>${whFill(16, i => `<circle cx="${130 + srnd(i + 2) * 600}" cy="${20 + srnd(i + 22) * 160}" r="${2 + i % 3}" fill="#fff" class="foglow" style="animation-delay:-${i * .3}s"/>`)}<path d="M230,400 V190 Q230,160 260,160 H280 V400 M580,400 V250 H610 V400" fill="#8a5a34" ${foo(6)}/><path d="M262,372 V290 H600 V372Z" fill="#e8f0ff" ${foo(6)}/><path d="M350,372 V276 Q480,256 600,286 V372Z" fill="#7a5ae0" ${foo(6)}/><path d="M272,290 Q270,250 310,252 H344 Q372,256 364,292Z" fill="#fff" ${foo(5)}/><path d="M420,300 l8,16 l18,2 l-13,12 l4,18 l-17,-9 l-16,9 l4,-18 l-13,-12 l18,-2Z" fill="#ffd95a"/>`],
  wall: ["Another wall", "another wall. Oh no", () => `<rect x="100" width="660" height="420" fill="#5a4a7a"/><rect x="180" y="90" width="500" height="330" fill="#8a7aa8" ${foo(6)}/><path d="M180,145 H680 M180,200 H680 M180,255 H680 M180,310 H680 M180,365 H680 ${whFill(6, r => whFill(5, i => `M${230 + i * 100 + r % 2 * 50},${90 + r * 55} v55 `))}" stroke="#5a4a7a" stroke-width="5"/><circle cx="370" cy="190" r="30" fill="#fff" ${foo()}/><circle cx="490" cy="190" r="30" fill="#fff" ${foo()}/><circle cx="376" cy="196" r="11" fill="${FO_INK}"/><circle cx="484" cy="196" r="11" fill="${FO_INK}"/><path d="M360,270 Q430,330 500,270" ${foo(8)} fill="none"/><g transform="translate(430 366) rotate(-3)"><rect x="-92" y="-24" width="184" height="48" rx="5" fill="#e0a82c" ${foo(5)}/><text y="10" text-anchor="middle" font-size="28" font-weight="900" fill="#2a1a08">WALL 2</text></g>`],
};
const WH_ROWS = { mat: ["What it's built of", WH_MAT], top: ["Along the top", WH_TOP], canyon: ["The canyon", WH_CANYON], eyes: ["How many eyes", WH_EYES], eye: ["What sort of eyes", WH_EYE], mouth: ["The mouth", WH_MOUTH], glow: ["The glow", FO_GLOW], arms: ["Arms that grab", WH_ARMS], deco: ["Hung on it", WH_DECO], crawl: ["Creeping about on it", WH_CRAWL], voice: ["How it talks", WH_VOICE], sky: ["The sky", FO_SKY], beyond: ["What's on the other side", WH_BEYOND] };
for (const L of [save.wall, ...save.walls.map(w => w.pick)]) for (const k in WH_ROWS) if (!WH_ROWS[k][1][L[k]]) L[k] = WH_START[k];
const whSwatch = k => k === "canyon" || k === "glow", whName = (k, v) => WH_ROWS[k][1][v][whSwatch(k) ? 1 : 0];

// --- Drawing it -----------------------------------------------------------------------------------------------------
// The corners of the blocks, a little crooked (but straight along the outside), so a broken edge looks broken.
const whCorner = (c, r) => [WH_X + c * WH_W + (c % WH_C ? (srnd(c * 17 + r * 5) - .5) * 15 : 0), WH_Y + r * WH_H + (r % WH_R ? (srnd(c * 7 + r * 23) - .5) * 13 : 0)];
const whPt = p => p.map(v => v.toFixed(1)).join(",");
const WH_ALL = () => Array.from({ length: WH_C * WH_R }, () => 1);
const whUp = (B, c, r) => c >= 0 && c < WH_C && r >= 0 && r < WH_R && B[r * WH_C + c] > 0;
// The shape of the blocks still standing (the top row reaches up over whatever's along the top), and its broken edges.
function whShape(B) {
  let d = ""; for (let r = 0; r < WH_R; r++) for (let c = 0; c < WH_C; c++) if (whUp(B, c, r)) d += r ? `M${whPt(whCorner(c, r))}L${whPt(whCorner(c + 1, r))}L${whPt(whCorner(c + 1, r + 1))}L${whPt(whCorner(c, r + 1))}Z` : `M${whPt([WH_X + c * WH_W, -10])}H${WH_X + (c + 1) * WH_W}L${whPt(whCorner(c + 1, 1))}L${whPt(whCorner(c, 1))}Z`;
  return d || "M0,0Z";
}
function whEdges(B) {
  let d = ""; const seg = (a, b) => d += `M${whPt(a)}L${whPt(b)}`;
  for (let r = 0; r < WH_R; r++) for (let c = 0; c < WH_C; c++) if (whUp(B, c, r)) {
    if (!r || !whUp(B, c, r - 1)) seg(whCorner(c, r), whCorner(c + 1, r)); if (!whUp(B, c, r + 1) && r < WH_R - 1) seg(whCorner(c, r + 1), whCorner(c + 1, r + 1));
    if (!whUp(B, c - 1, r)) seg(whCorner(c, r), whCorner(c, r + 1)); if (!whUp(B, c + 1, r)) seg(whCorner(c + 1, r), whCorner(c + 1, r + 1));
  }
  return d;
}
const WH_AIM = `<svg width="60" height="60" viewBox="-30 -30 60 60"><g fill="none" stroke-linecap="round"><path d="M0,-27 V-13 M0,27 V13 M-27,0 H-13 M27,0 H13" stroke="#14081c" stroke-width="10"/><circle r="17" stroke="#14081c" stroke-width="9"/><circle r="17" stroke="#fff" stroke-width="4"/><path d="M0,-27 V-13 M0,27 V13 M-27,0 H-13 M27,0 H13" stroke="#fff" stroke-width="5"/></g><circle r="3.5" fill="#ff3a3a"/></svg>`;
let whId = 0;
const whEyes = L => WH_EYES[L.eyes][1];
const whFace = L => { const g = FO_GLOW[L.glow][0], [mx, my] = WH_MOUTH_AT; return `${whEyes(L).map(([x, y, r], i) => `<g class="wheye" data-i="${i}" transform="translate(${x} ${y})"><circle r="${r * 1.22}" fill="#000" opacity=".28"/>${WH_EYE[L.eye][1](r, g)}<g class="whshut"><circle r="${r * 1.06}" fill="#6a5a80" ${foo()}/><path d="M${-r * .8},${r * .1} Q0,${r * .7} ${r * .8},${r * .1} M${-r * .5},${r * .42} l-6,10 M0,${r * .5} v12 M${r * .5},${r * .42} l6,10" ${foo()} fill="none"/></g></g>`).join("")}${L.mouth === "none" ? "" : `<g transform="translate(${mx} ${my})"><g class="whmouth">${WH_MOUTH[L.mouth][1]()}</g></g>`}`; };
// The wall, its canyon and the ground. `beyond`: draw what's behind it too (not needed while it's whole).
function wallInner(L = save.wall, B = null, beyond = false) {
  const id = "wh" + ++whId, all = !B, d = all ? `M${WH_X},-10 H${WH_X + WH_C * WH_W} V${WH_G} H${WH_X}Z` : whShape(B), rock = WH_CANYON[L.canyon][0], g = FO_GLOW[L.glow][0], side = (dark, pts) => `<path d="${pts}" fill="${shade(rock, dark)}" ${foo(6)}/>`;
  const cliff = `<g transform="translate(32 0)">${side(.62, "M-10,490 V-10 H96 L110,40 L92,96 L124,150 L104,214 L128,276 L112,340 L140,420 L150,490Z")}</g>${side(1, "M-10,490 V-10 H52 L70,50 L48,120 L84,196 L60,268 L92,346 L78,420 L104,490Z")}<path d="M10,60 L36,74 M4,170 L44,184 M14,300 L50,290 M8,392 L46,404" stroke="${shade(rock, .62)}" stroke-width="6" stroke-linecap="round"/>`;
  return `${beyond ? `<clipPath id="${id}b"><rect id="whbey" x="100" y="${WH_Y}" width="660" height="${430 - WH_Y}"/></clipPath><g clip-path="url(#${id}b)" id="whbeyond">${WH_BEYOND[L.beyond][2]()}</g>` : ""}
    <clipPath id="${id}"><path d="${d}"${B ? ' id="whclip"' : ""}/></clipPath><pattern id="${id}p" patternUnits="userSpaceOnUse" x="${WH_X}" y="${WH_Y}" width="84" height="76">${WH_MAT[L.mat][2]()}</pattern>
    <path d="M-10,490 V${WH_G - 4} H870 V490Z" fill="${shade(rock, .5)}" ${foo(6)}/><path d="M180,446 H250 M380,460 H470 M600,444 H660" stroke="${shade(rock, .36)}" stroke-width="6" stroke-linecap="round"/>
    <g transform="translate(9 4)"><g clip-path="url(#${id})"><rect x="${WH_X - 9}" y="${WH_Y - 4}" width="${WH_C * WH_W}" height="${WH_R * WH_H}" fill="${shade(WH_MAT[L.mat][1], .38)}"/></g></g>
    <g clip-path="url(#${id})">${whFill(WH_C, i => `<g transform="translate(${WH_X + (i + .5) * WH_W} ${WH_Y})">${WH_TOP[L.top][1](i)}</g>`)}<rect x="${WH_X}" y="${WH_Y}" width="${WH_C * WH_W}" height="${WH_R * WH_H}" fill="url(#${id}p)"/>${WH_DECO[L.deco][1](g)}${whFace(L)}<g id="${B ? "whcracks" : ""}"></g></g>
    <path ${B ? 'id="whedge"' : ""} d="${B ? whEdges(B) : `M${WH_X},${WH_Y} H${WH_X + WH_C * WH_W}`}" ${foo(6)} fill="none"/>${cliff}<g transform="translate(860 0) scale(-1 1)">${cliff}</g>`;
}
const whArms = L => L.arms === "none" ? "" : WH_ARM_AT.map(([bx, by, x, y]) => `<g class="wharm">${whArm(L.arms, x, y, bx, by)}</g>`).join("");
const whCrawlers = L => L.crawl === "none" ? "" : WH_CRAWL_AT.map(([x, y, w], i) => `<g transform="translate(${x} ${y})"><g class="whcrawl" style="--w:${w}px;animation-duration:${5 + i}s;animation-delay:-${i * 1.7}s">${WH_CRAWL[L.crawl][1]()}</g></g>`).join("");
const horrorArt = (L = save.wall, view = "60 -4 740 470") => { const [, [a, b]] = FO_SKY[L.sky]; return `<svg viewBox="${view}"><rect x="-20" y="-20" width="900" height="520" fill="${a}"/><rect x="-20" y="30" width="900" height="470" fill="${b}"/>${wallInner(L)}${whCrawlers(L)}${whArms(L)}</svg>`; };
function drawHorror() {
  if (whLive()) return;   // it's being smashed (whRest)
  const L = save.wall, [, [a, b], , sky] = FO_SKY[L.sky];
  $("stage").style.background = "#171630";
  $("nametag").textContent = save.editingWall >= 0 ? save.walls[save.editingWall].name : "New wall";
  $("wallpad").innerHTML = `${foSvg(`<rect width="860" height="480" fill="${b}"/><rect width="860" height="60" fill="${a}"/>${sky()}${wallInner(L, WH_ALL(), true)}`, "whwall")}${foSvg(whCrawlers(L), "whbugs")}${foSvg(whArms(L), "wharms")}<div id="whfx"></div><div id="whaim">${WH_AIM}</div><div id="whhud"></div><div id="whtray"></div><div id="whcard"></div>`;
}

// --- The panels -----------------------------------------------------------------------------------------------------
const whGo = () => `<div class="brow"><button class="big go${whLive() ? " fofire" : ""}" data-whgo>${whGoText()}</button><button class="big" data-whroar>😱 Scare me!</button></div>`;
const WH_VIEW = { mat: "140 76 252 220", top: "136 -6 220 190", eyes: "150 60 560 240", mouth: "270 222 320 180", deco: "110 40 640 380" };
function whThumb(k, v) {
  const L = { ...save.wall, [k]: v }, box = s => `<svg viewBox="-50 -50 100 88">${s}</svg>`, none = box(`<path d="M-18,-24 L18,12 M18,-24 L-18,12" stroke="#8a7ab8" stroke-width="8" stroke-linecap="round"/>`);
  if (v === "none") return none;
  if (k === "sky") return foThumb("sky", v);
  if (k === "mat") return horrorArt({ ...L, top: "none", eyes: "none", mouth: "none", deco: "none", arms: "none", crawl: "none" }, WH_VIEW.mat);
  if (WH_VIEW[k]) return horrorArt({ ...L, arms: "none", crawl: "none", ...(k === "top" ? { deco: "none" } : {}) }, WH_VIEW[k]);
  if (k === "eye") return box(`<g transform="translate(0 -6)">${WH_EYE[v][1](34, FO_GLOW[L.glow][0])}</g>`);
  if (k === "arms") return `<svg viewBox="-62 -76 124 110">${whArm(v, 0, 0, -30, 60)}</svg>`;
  if (k === "crawl") return box(`<g transform="translate(0 22) scale(1.7)">${WH_CRAWL[v][1]()}</g>`);
  if (k === "beyond") return `<svg viewBox="110 10 640 410">${WH_BEYOND[v][2]()}</svg>`;
  return `<span class="whsay">${{ spooky: "👻", grumpy: "😠", jokes: "🤡", posh: "🎩", baby: "🍼" }[v]}</span>`;
}
const whRow = k => `<h3>${WH_ROWS[k][0]}</h3><div class="opts sopts">` + Object.entries(WH_ROWS[k][1]).map(([v, o]) =>
  `<button class="opt sopt${save.wall[k] === v ? " on" : ""}" data-wh="${k}:${v}"><span class="pthumb sthumb gbthumb${whSwatch(k) ? " gbcol" : ""}">${whSwatch(k) ? `<span class="gbsw" style="background:linear-gradient(135deg, ${shade(o[0], 1.3)}, ${o[0]} 50%, ${shade(o[0], .6)})"></span>` : whThumb(k, v)}</span><span class="scenename">${whName(k, v)}</span></button>`).join("") + `</div>`;
const whPanel = parts => whGo() + parts.map(whRow).join("");
function wallClick(e) {
  const at = k => e.target.closest(`[data-${k}]`), d = k => at(k).dataset[k];
  if (at("wham")) return whPick(d("wham"));
  if (at("whgo")) return whLive() ? (whStop(), render()) : whStart();
  if (at("whroar")) return whRoar();
  if (at("whtough")) save.smash.tough = d("whtough");
  else if (at("wh")) { const [k, v] = d("wh").split(":"); save.wall[k] = v; }
  else return;
  store(); render();
  if (at("wh") && d("wh").startsWith("voice")) whRoar();
}
$("wallpad").addEventListener("click", wallClick);
// Scare me!: it roars, with everything on it moving at once.
const whShake = () => { const pad = $("wallpad"); foAgain(pad, "whroar"); setTimeout(() => pad.classList.remove("whroar"), 1500); };
function whRoar() {
  if (whLive()) return; const [, says] = WH_VOICE[save.wall.voice]; whShake();
  $("whfx").innerHTML = ""; whPop(430, 236, lbAny(says), "big"); tune([[98, 1], [82, 1], [110, 1], [65, 4]], .12, "sawtooth", .07);
}
function wallSurprise() {
  for (const k in WH_ROWS) { const L = Object.keys(WH_ROWS[k][1]); save.wall[k] = lbAny(["eyes", "mouth", "arms"].includes(k) ? L.filter(v => v !== "none") : L); }
  save.editingWall = -1; store(); render();   // a surprise is a new wall
}
// Made-up names (names.js).
const WH_NAME_A = ["Wall of", "Great Wall of", "Gate of"], WH_NAME_B = ["Moaning", "Nightmares", "Doom", "Screams", "Bad Breath", "Stinky Feet", "Bogeys", "Nope", "Creeping", "Shrieks", "Wobbles", "Grumbling", "Dribble", "Shadows", "Bones", "Mondays", "Go Away", "Teeth"];

// --- On the map -----------------------------------------------------------------------------------------------------
// Your newest wall (or the one you're making) between its cliffs, with its name on a sign.
MONSTER_BUILDING_ART.wall = () => {
  const mine = save.walls.at(-1), name = (mine?.name || "Wall of Horror").toUpperCase(), L = { ...WH_START, ...(mine?.pick || save.wall) }, rock = WH_CANYON[L.canyon][0];
  return `<ellipse cx="0" cy="16" rx="640" ry="56" fill="#000" opacity=".45"/><path d="M-660,14 L-628,-120 L-640,-190 L-560,-330 L-500,-350 L-400,-440 L-380,14Z M660,14 L622,-96 L640,-210 L570,-300 L520,-372 L400,-440 L380,14Z" fill="${shade(rock, .8)}" ${mwo(7)}/><path d="M-600,-100 L-540,-84 M-580,-236 L-500,-214 M-520,-20 L-460,-32 M600,-130 L530,-110 M560,-250 L490,-236 M530,-30 L470,-40" stroke="${shade(rock, .55)}" stroke-width="8" stroke-linecap="round"/><g transform="translate(-430 -421)"><clipPath id="whmap"><path d="M30,426 L10,300 L34,160 L20,60 L62,-10 L142,2 V-14 H718 V2 L798,-10 L842,64 L826,170 L852,310 L830,426Z"/></clipPath><g clip-path="url(#whmap)">${wallInner(L)}</g><path d="M30,426 L10,300 L34,160 L20,60 L62,-10 L142,2 M718,2 L798,-10 L842,64 L826,170 L852,310 L830,426 M30,426 H830" ${mwo(7)} fill="none"/>${whArms(L)}</g>
    <path d="M-424,10 L-380,-22 L-330,12Z M330,12 L372,-30 L428,10Z" fill="${shade(rock, .8)}" ${mwo()}/><g transform="translate(0 60)"><path d="M-190,-32 L186,-38 L200,10 L-184,16Z" fill="#5e4430" ${mwo()}/><text x="3" y="1" text-anchor="middle" font-size="${Math.min(30, 500 / name.length).toFixed(1)}" font-weight="900" fill="#ffd23f">${esc(name)}</text></g>`;
};
