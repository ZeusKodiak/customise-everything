// Moon Landing, on Earth's moon on the space map: area "Moon". Inspired by Apollo 11. Pick a crew (up to three saved
// people, pets or trolls, in the spacesuits they wear at the Rocket Ship), then land the Eagle, the lunar module, in
// a little game: steer it onto the glowing landing spot and touch down gently, or it bounces off and goes round for
// another pass. Landed, the first of the crew takes "one small step", and the Moonwalk tab has things to do on the
// moon, from the real landings: bounce in low gravity, golf, footprints, the flag, moon rocks, the moon buggy.
// Everything is in stage pixels (560 × 480). Its own names start with lu/LU (lunar), to keep clear of other files'.
save.moon = { crew: [...(save.rocket?.crew || [])].slice(0, 3), landings: 0, rocks: 0, ...(save.moon || {}) };
// The lander's look and name, from the Lander tab.
const LU_LOOK0 = { name: "Eagle", body: "gold", cabin: "silver", legs: "classic", extra: "dish" };
save.moon.lander = { ...LU_LOOK0, ...(save.moon.lander || {}) };
const luName = () => save.moon.lander.name || "Eagle";
const LU_CREW_MAX = 3;
const luCrew = () => save.moon.crew.map(partnerOf).filter(Boolean);   // wedding.js
const LU_KIND = { pid: "mankind", petid: "petkind", monid: "trollkind" };
let luLanded = false, luFirst = false, luPrints = [], luFlag = false;   // this visit only: luAway resets them
function luAway() { luStop(); luActStop(); luLanded = luFirst = luFlag = false; luPrints = []; }

// --- The real moon, as seen from Earth: dark seas (the maria) with soft edges, bright highlands, craters with a lit
// rim, and Tycho's long bright rays. Used on the space map and in orbit. -------------------------------------------
function realMoon(cx, cy, r, id) {
  const at = (x, y) => [(cx + x * r).toFixed(1), (cy + y * r).toFixed(1)];
  // The seas, by where they are on the real moon's near side: [x, y, rx, ry, turn], as fractions of the radius.
  const MARIA = [[-.55, -.02, .3, .5, -10], [-.27, -.42, .3, .25, 0], [.17, -.4, .17, .15, 0], [.32, -.08, .22, .17, 15], [.66, -.3, .11, .09, 0],
    [.56, .16, .12, .2, 10], [.36, .32, .09, .09, 0], [-.18, .36, .22, .13, 0], [-.5, .37, .1, .1, 0], [-.05, -.05, .12, .1, 0], [-.38, -.66, .2, .06, 0]];
  const seas = MARIA.map(([x, y, rx, ry, a]) => { const [px, py] = at(x, y); return `<ellipse cx="${px}" cy="${py}" rx="${(rx * r).toFixed(1)}" ry="${(ry * r).toFixed(1)}" transform="rotate(${a} ${px} ${py})"/>`; }).join("");
  const crater = (x, y, cr, bright) => { const [px, py] = at(x, y), c = cr * r;
    return `<circle cx="${(+px + c * .18).toFixed(1)}" cy="${(+py + c * .18).toFixed(1)}" r="${c.toFixed(1)}" fill="#fbfbf6" opacity="${bright ? .8 : .45}"/>
      <circle cx="${px}" cy="${py}" r="${(c * .86).toFixed(1)}" fill="${bright ? "#d8d8d2" : "#8f9095"}" opacity="${bright ? .9 : .55}"/>`; };
  const small = Array.from({ length: 60 }, (_, i) => { const a = srnd(i * 3 + 1) * 6.28, d = Math.sqrt(srnd(i * 3 + 2)) * .92, y = Math.sin(a) * d;
    return crater(Math.cos(a) * d, y > -.2 || i % 3 ? y : -y, .012 + srnd(i * 3 + 3) * (y > .1 ? .05 : .03)); }).join("");
  const [tx, ty] = at(-.12, .7);
  const rays = Array.from({ length: 16 }, (_, i) => { const a = i / 16 * 6.28 + srnd(i + 70) * .3, L = r * (.3 + srnd(i + 90) * .8);
    return `<path d="M${tx},${ty} L${(+tx + Math.cos(a) * L).toFixed(1)},${(+ty + Math.sin(a) * L).toFixed(1)}" stroke="#fbfbf6" stroke-width="${(r * .014).toFixed(1)}" opacity=".28" stroke-linecap="round"/>`; }).join("");
  return `<defs><radialGradient id="rmg-${id}" cx=".42" cy=".38" r=".7"><stop offset="0" stop-color="#f0f0ec"/><stop offset=".75" stop-color="#c9c9c5"/><stop offset="1" stop-color="#9c9c98"/></radialGradient>
    <clipPath id="rmc-${id}"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath><filter id="rmb-${id}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${(r * .03).toFixed(1)}"/></filter></defs>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#rmg-${id})" ${OL}/>
    <g clip-path="url(#rmc-${id})"><g fill="#6f7178" opacity=".62" filter="url(#rmb-${id})">${seas}</g>${small}${rays}
    ${crater(-.12, .7, .045, true)}${crater(-.3, -.13, .055, true)}${crater(-.56, -.1, .03, true)}${crater(.62, -.62, .04)}${crater(.1, .56, .06)}${crater(.45, .62, .05)}${crater(-.6, .62, .05)}
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#pshade)" opacity=".7"/></g><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" ${OL}/>`;
}

// --- The lander (the Eagle, unless renamed): the lunar module, in a 200 × 200 box, feet at the bottom, middle x = 100.
// Its look (save.moon.lander, the Lander tab): the colour of its foil-wrapped base, of its cabin, its legs and an extra.
const LU_OL = `stroke="#1b1640" stroke-width="4" stroke-linejoin="round"`;
// [colour, light, dark]
const LU_FOIL = { gold: ["#e8b53a", "#f5d57a", "#c98f1e", "Gold foil"], silver: ["#c9ced8", "#eef1f6", "#9aa3b2", "Silver"], copper: ["#d07a3a", "#f0a870", "#a0522d", "Copper"],
  red: ["#e05050", "#ff9a9a", "#a83030", "Red"], blue: ["#3f7be0", "#8ab8ff", "#2a56a8", "Blue"], green: ["#4cbf6a", "#9be8a8", "#2e8a48", "Green"],
  purple: ["#8a5ce0", "#c4a8ff", "#5e3aa8", "Purple"], black: ["#3a3850", "#6a6880", "#22202e", "Black"] };
const LU_CABIN = { silver: ["#c9ced8", "#9aa3b2", "Silver"], white: ["#f4f6fa", "#c9ced8", "White"], gold: ["#f0c850", "#c9a032", "Gold"], blue: ["#8ab8ff", "#5a88d0", "Blue"],
  red: ["#ff8a8a", "#d05a5a", "Red"], green: ["#9be8a8", "#5fb870", "Green"], purple: ["#c4a8ff", "#8a6ad0", "Purple"], black: ["#6a6880", "#3a3850", "Black"] };
const LU_LEGS = {
  classic: ["Classic", (f, d) => `<path d="M60,128 L18,186 M140,128 L182,186 M100,146 L100,186 M66,140 L30,172 M134,140 L170,172" stroke="${d}" stroke-width="5" ${LU_OL.replace('stroke="#1b1640" ', "")}/>
    <path d="M60,128 L18,186 M140,128 L182,186 M100,146 L100,186" stroke="${f}" stroke-width="5" fill="none"/>
    ${[[18, 190], [182, 190], [100, 191]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="14" ry="5" fill="${d}" ${LU_OL}/>`).join("")}`],
  spider: ["Spider", (f, d) => [-1, 1].map(s => `<path d="M${100 + s * 44},124 L${100 + s * 92},104 L${100 + s * 96},188 M${100 + s * 40},140 L${100 + s * 66},132 L${100 + s * 62},188" stroke="#1b1640" stroke-width="11" fill="none" stroke-linejoin="round"/>
    <path d="M${100 + s * 44},124 L${100 + s * 92},104 L${100 + s * 96},188 M${100 + s * 40},140 L${100 + s * 66},132 L${100 + s * 62},188" stroke="${f}" stroke-width="5" fill="none" stroke-linejoin="round"/>
    <circle cx="${100 + s * 92}" cy="104" r="6" fill="${d}" ${LU_OL}/><circle cx="${100 + s * 96}" cy="190" r="6" fill="${d}" ${LU_OL}/><circle cx="${100 + s * 62}" cy="190" r="6" fill="${d}" ${LU_OL}/>`).join("")],
  springs: ["Springs", (f, d) => [62, 138].map(x => `<path d="M${x},140 ${[0, 1, 2, 3, 4].map(i => `L${x - 12},${146 + i * 8} L${x + 12},${150 + i * 8}`).join(" ")} L${x},184" stroke="#1b1640" stroke-width="9" fill="none" stroke-linejoin="round"/>
    <path d="M${x},140 ${[0, 1, 2, 3, 4].map(i => `L${x - 12},${146 + i * 8} L${x + 12},${150 + i * 8}`).join(" ")} L${x},184" stroke="#c9ced8" stroke-width="4" fill="none" stroke-linejoin="round"/>
    <rect x="${x - 20}" y="182" width="40" height="10" rx="5" fill="${d}" ${LU_OL}/>`).join("")],
  skis: ["Skis", (f, d) => `<path d="M66,140 L56,180 M134,140 L144,180 M80,146 L80,180 M120,146 L120,180" stroke="#1b1640" stroke-width="10"/><path d="M66,140 L56,180 M134,140 L144,180 M80,146 L80,180 M120,146 L120,180" stroke="${f}" stroke-width="4"/>
    <path d="M14,178 Q8,190 22,190 H178 Q192,190 186,178" stroke="#1b1640" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M14,178 Q8,190 22,190 H178 Q192,190 186,178" stroke="${d}" stroke-width="6" fill="none" stroke-linecap="round"/>`],
  wheels: ["Wheels", (f, d) => [36, 164].map(x => `<path d="M${x < 100 ? 62 : 138},132 L${x},170" stroke="#1b1640" stroke-width="11"/><path d="M${x < 100 ? 62 : 138},132 L${x},170" stroke="${f}" stroke-width="5"/>
    <g class="luwheel" style="transform-origin:${x}px 172px"><circle cx="${x}" cy="172" r="19" fill="#4a5060" ${LU_OL}/><path d="M${x - 13},172 H${x + 13} M${x},159 V185" stroke="#c9ced8" stroke-width="4"/></g>`).join("")],
};
const LU_EXTRA = {
  dish: ["Dish", () => `<path d="M128,32 L150,12" stroke="#8a94a6" stroke-width="4"/><path d="M140,6 A14,14 0 0 0 162,20 Z" fill="#e4e9f1" stroke="#1b1640" stroke-width="3"/>`],
  solar: ["Solar panels", () => [-1, 1].map(s => `<path d="M${100 + s * 40},60 H${100 + s * 52}" stroke="#8a94a6" stroke-width="4"/>
    <rect x="${s < 0 ? 4 : 148}" y="38" width="48" height="40" fill="#2a56a8" ${LU_OL}/><path d="M${s < 0 ? 20 : 164},38 V78 M${s < 0 ? 36 : 180},38 V78 M${s < 0 ? 4 : 148},58 H${s < 0 ? 52 : 196}" stroke="#8ab8ff" stroke-width="2"/>`).join("")],
  lights: ["Lights", () => [[66, 52, "#ff5c8a"], [134, 52, "#5cff9a"], [56, 104, "#ffd23f"], [144, 104, "#4ff0ff"], [100, 26, "#ff5c8a"]].map(([x, y, c], i) =>
    `<circle cx="${x}" cy="${y}" r="6" fill="${c}" stroke="#1b1640" stroke-width="2.5" class="rblink" style="animation-delay:${i * .25}s"/>`).join("")],
  boosters: ["Boosters", (f, d) => [-1, 1].map(s => `<rect x="${s < 0 ? 30 : 152}" y="92" width="18" height="50" rx="8" fill="#e4e9f1" ${LU_OL}/><path d="M${s < 0 ? 31 : 153},142 l2,8 h12 l2,-8 Z" fill="#4a5060" ${LU_OL}/>
    <path d="M${s < 0 ? 33 : 155},106 h12" stroke="#e05050" stroke-width="5"/>`).join("")],
  none: ["Nothing", () => ""],
};
const LU_LOOK_TABS = [["body", "Base", LU_FOIL], ["cabin", "Cabin", LU_CABIN], ["legs", "Legs", LU_LEGS], ["extra", "Extra", LU_EXTRA]];
const lmArt = (L = save.moon.lander) => { const [f, fl, fd] = LU_FOIL[L.body] || LU_FOIL.gold, [cb, cd] = LU_CABIN[L.cabin] || LU_CABIN.silver;
  const legs = (LU_LEGS[L.legs] || LU_LEGS.classic)[1](f, fd), extra = (LU_EXTRA[L.extra] || LU_EXTRA.none)[1](f, fd);
  return `<svg viewBox="0 0 200 200" width="100%" height="100%" overflow="visible">
  <g class="luflame"><path d="M86,160 Q100,214 114,160 Z" fill="#ffd23f"/><path d="M92,160 Q100,190 108,160 Z" fill="#fff"/></g>
  <g class="lujet l"><path d="M40,64 L20,58 L20,70 Z" fill="#fff"/></g><g class="lujet r"><path d="M160,64 L180,58 L180,70 Z" fill="#fff"/></g>
  ${legs}
  <path d="M88,150 L84,162 H116 L112,150 Z" fill="#4a5060" ${LU_OL}/>
  <path d="M50,100 L70,88 H130 L150,100 V140 L130,152 H70 L50,140 Z" fill="${f}" ${LU_OL}/>
  <path d="M58,104 L78,96 L84,146 L62,138 Z M118,94 L140,102 L138,138 L122,146 Z" fill="${fl}" opacity=".8"/><path d="M90,96 L108,98 L106,148 L92,146 Z" fill="${fd}" opacity=".6"/>
  <path d="M62,88 L58,52 L80,30 H122 L142,52 L138,88 Z" fill="${cb}" ${LU_OL}/><path d="M122,30 L142,52 L138,88 H118 Z" fill="${cd}"/><path d="M62,88 L58,52 L80,30 H122 L142,52 L138,88 Z" fill="none" ${LU_OL}/>
  <path d="M76,52 L92,40 L92,62 Z M124,52 L108,40 L108,62 Z" fill="#2a3550" stroke="#1b1640" stroke-width="3"/><path d="M80,52 L88,46" stroke="#9fe8ff" stroke-width="3"/>
  <rect x="91" y="66" width="18" height="20" rx="2" fill="#aab3c2" stroke="#1b1640" stroke-width="3"/>
  <rect x="44" y="58" width="14" height="12" fill="#aab3c2" stroke="#1b1640" stroke-width="3"/><rect x="142" y="58" width="14" height="12" fill="#aab3c2" stroke="#1b1640" stroke-width="3"/>
  ${extra}</svg>`; };
// Names for the dice: the real Apollo landers, and some made up.
const LU_NAMES = ["Eagle", "Intrepid", "Aquarius", "Antares", "Falcon", "Orion", "Challenger", "Spider", "Snoopy", "Moonhopper", "Star Bug", "Dusty", "Crater Cat", "Lunar Lark", "Space Frog", "Silver Moth",
  "Moon Muffin", "Comet Kid", "Big Bouncer", "Star Skipper", "Rocky", "Tin Turtle", "Night Owl", "Cheese Hunter"];
const luRandomName = not => { const L = LU_NAMES.filter(n => n !== not); return L[Math.floor(Math.random() * L.length)]; };   // never the one it has
// --- The moon's surface (the Moonwalk tab, the landing game): black sky, Earth half lit, grey ground with craters. ---
const LU_GROUND = 430;   // where the lander's feet touch down
function luEarth(x, y, r) {
  return `<circle cx="${x}" cy="${y}" r="${r * 1.5}" fill="#4aa0ff" opacity=".12" class="luearth"/><circle cx="${x}" cy="${y}" r="${r}" fill="#2a6fd0"/>
    <path d="M${x - r * .5},${y - r * .4} q${r * .4},-${r * .3} ${r * .7},0 q${r * .2},${r * .4} -${r * .2},${r * .6} q-${r * .5},${r * .1} -${r * .5},-${r * .6} Z M${x + r * .1},${y + r * .3} q${r * .4},0 ${r * .5},${r * .3} q-${r * .3},${r * .3} -${r * .5},0 Z" fill="#5fc86a"/>
    <ellipse cx="${x - r * .1}" cy="${y - r * .75}" rx="${r * .45}" ry="${r * .12}" fill="#fff" opacity=".85"/>
    <path d="M${x + r * .2},${y - r * .98} A${r},${r} 0 0 1 ${x + r * .2},${y + r * .98} A${r * .55},${r} 0 0 0 ${x + r * .2},${y - r * .98} Z" fill="#000" opacity=".55"/>`;
}
function luSurface() {
  const stars = Array.from({ length: 60 }, (_, i) => `<circle cx="${(srnd(i + 400) * 560).toFixed(0)}" cy="${(srnd(i + 800) * 280).toFixed(0)}" r="${(.7 + srnd(i + 1200) * 1.4).toFixed(1)}" fill="#fff" opacity="${(.4 + srnd(i + 1600) * .6).toFixed(2)}"/>`).join("");
  const hole = (x, y, rx) => `<ellipse cx="${x}" cy="${y + rx * .05}" rx="${rx}" ry="${rx * .3}" fill="#e2e2df"/><ellipse cx="${x}" cy="${y}" rx="${rx * .9}" ry="${rx * .26}" fill="#7d7e83"/><ellipse cx="${x + rx * .1}" cy="${y + rx * .04}" rx="${rx * .7}" ry="${rx * .18}" fill="#93949a"/>`;
  const rocks = [[40, 452, 10], [150, 470, 7], [262, 446, 6], [390, 468, 9], [520, 440, 8], [330, 380, 5], [470, 360, 4]].map(([x, y, s]) =>
    `<path d="M${x - s},${y} L${x - s * .6},${y - s * .9} L${x + s * .5},${y - s} L${x + s},${y} Z" fill="#8d8e93" stroke="#55565c" stroke-width="2"/>`).join("");
  return `<svg viewBox="0 0 560 480" width="560" height="480" style="position:absolute;left:0;top:0"><defs><linearGradient id="lusky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#0c0c1c"/></linearGradient></defs>
    <rect width="560" height="480" fill="url(#lusky)"/>${stars}${luEarth(470, 82, 32)}
    <path d="M0,304 Q140,290 280,298 Q420,306 560,294 V480 H0 Z" fill="#7f8085"/>
    <path d="M0,338 Q220,326 560,344 V480 H0 Z" fill="#9c9da1"/><path d="M0,400 Q280,386 560,402 V480 H0 Z" fill="#b2b3b6"/>
    ${hole(90, 320, 40)}${hole(380, 330, 60)}${hole(250, 372, 36)}${hole(500, 410, 44)}${hole(150, 420, 30)}${rocks}</svg>`;
}
// A crew member in their spacesuit (the Rocket Ship's), feet at (x, feet). With no crew, a made-up astronaut.
function luSuit(c, x, feet, z, cls = "", style = "") {
  const k = c?.k || "pid", key = c ? `${k}:${c.one.id}` : "", pick = c?.one.pick || lookOf(DEFAULT, PERSON);
  if (k === "pid") return `<div class="lucrew ${cls}" style="left:${(x - 300 * z).toFixed(1)}px;top:${(feet - 690 * z).toFixed(1)}px;width:${(600 * z).toFixed(1)}px;height:${(720 * z).toFixed(1)}px;${style}">` +
    `<div style="width:600px;height:720px;transform:scale(${z});transform-origin:0 0">${suitArt(pick, suitOf(key))}</div></div>`;
  const s = z * (k === "petid" ? 1.05 : .95), fit = { helmet: "bubble", ...save.rocket.suit[key] };
  const inner = bubbleUp(k, pick, fit, k === "petid" ? petStage(pick) : monsterStage(pick));
  return `<div class="lucrew ${cls}" style="left:${(x - 200 * s).toFixed(1)}px;top:${(feet - 690 * s).toFixed(1)}px;width:${(400 * s).toFixed(1)}px;height:${(720 * s).toFixed(1)}px;${style}">` +
    `<div style="position:absolute;width:400px;height:720px;transform:scale(${s});transform-origin:0 0">${inner}</div></div>`;
}
const LU_SPOT = [56, 148, 240], LU_FEET = 432, LU_Z = .3, LU_LM = [382, 232, 190], LU_FLAG = 296;   // crew x; the lander's left, top, size
// The town's flag from the Town Hall (flag.js), held out by a pole along its top, as on the real landings.
const luFlagArt = () => `<svg viewBox="0 0 90 140" width="90" height="140" overflow="visible"><path d="M8,6 V138" stroke="#c9ced8" stroke-width="5"/>
  <g transform="translate(10 9) scale(.25 .24)">${flagInner(save.pick)}</g><path d="M8,8 H86" stroke="#c9ced8" stroke-width="4"/></svg>`;
function luPrint(x, y, i) { return `<ellipse class="luprint" cx="${x}" cy="${y}" rx="7" ry="3.2" fill="#6e6f74" style="animation-delay:${i}"/>`; }
// The Moonwalk tab's stage: the surface, the Eagle, footprints, the flag, and the crew.
function luWalkHTML() {
  const C = luCrew(), who = C.length ? C : [null], [lx, ly, ls] = LU_LM;
  return luSurface() + `<svg id="luprints" viewBox="0 0 560 480" width="560" height="480">${luPrints.map(([x, y]) => luPrint(x, y, "0s")).join("")}</svg>` +
    `<div class="lulm" style="left:${lx}px;top:${ly}px;width:${ls}px;height:${ls}px">${lmArt()}</div>` +
    (luFlag ? `<div class="luflag" style="left:${LU_FLAG}px;top:${LU_FEET - 136}px">${luFlagArt()}</div>` : "") +
    who.map((c, i) => luSuit(c, LU_SPOT[i], LU_FEET, LU_Z, `c${i}${luFirst ? (i ? " lu-join" : " lu-step") : ""}`, `--i:${i};--dx:${lx + ls / 2 - LU_SPOT[i]}px`)).join("") +
    `<div id="lufx"></div><div id="lucap"></div>`;
}
// Before landing: in orbit above the moon, the Eagle and its crew floating.
function luOrbitHTML() {
  const C = luCrew(), who = C.length ? C : [null];
  const stars = Array.from({ length: 70 }, (_, i) => `<circle cx="${(srnd(i + 50) * 560).toFixed(0)}" cy="${(srnd(i + 150) * 480).toFixed(0)}" r="${(.7 + srnd(i + 250) * 1.4).toFixed(1)}" fill="#fff" opacity="${(.4 + srnd(i + 350) * .6).toFixed(2)}"/>`).join("");
  return `<svg viewBox="0 0 560 480" width="560" height="480" style="position:absolute;left:0;top:0"><defs><radialGradient id="pshade" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".25"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></radialGradient></defs>
    <rect width="560" height="480" fill="#04040c"/>${stars}${luEarth(90, 80, 40)}${realMoon(300, 1060, 720, "orbit").replaceAll(OL, 'stroke="#1b1640" stroke-width="3"')}</svg>` +
    `<div class="lulm lufloat" style="left:300px;top:90px;width:190px;height:190px">${lmArt()}</div>` +
    who.map((c, i) => luSuit(c, 70 + i * 90, 300 + (i % 2) * 40, .26, "lufloat", `animation-delay:${i * .5}s`)).join("");
}

// --- The landing game: steer the Eagle onto the glowing spot. Gentle moon gravity; ▲ fires the engine, ◀ ▶ the side
// jets. Too fast, too much sideways or off the spot, and it bounces off for another pass. -----------------------------
const LU_G = 26, LU_UP = 70, LU_SIDE = 60, LU_SOFT = 52, LU_SLIDE = 38, LU_SIZE = 80;
let lu = null;   // {x, y, vx, vy, pad: {x, w}, pass, bounce, over, raf, last}
const luIn = { keys: {}, touch: {}, pad: null };
const luOn = () => area === "Moon" && tab === "Landing";
const luLive = () => !!(lu && !lu.over);
const luCtl = () => { const K = luIn.keys, T = luIn.touch, P = luIn.pad;
  return { left: K.ArrowLeft || K.a || T.left || P?.x < -.3, right: K.ArrowRight || K.d || T.right || P?.x > .3, up: K.ArrowUp || K.w || K[" "] || T.up || P?.up }; };
function luLayout(msg) {
  $("stage").style.background = "#000";
  $("moonpad").innerHTML = luSurface() + `<div id="lupad"><i></i><i></i><i></i><i></i></div><div id="luship" class="lulm">${lmArt()}</div><div id="lufx"></div>
    <div id="luhud"><span id="lupass"></span><span class="lumeter">⬇️<span class="lubar"><i id="luspeed"></i></span></span></div><div id="lumsg">${msg || ""}</div>
    <div class="lukeys"><span><button class="lubtn" data-luk="left">◀</button><button class="lubtn" data-luk="right">▶</button></span><button class="lubtn" data-luk="up">▲</button></div>`;
}
const luCard = (title, line, go) => `<div class="sbcard"><b>${title}</b>${line ? `<span>${line}</span>` : ""}${go ? `<button class="big go" data-lugo>${go}</button>` : ""}</div>`;
function luNewPass(pass) {
  const padX = lu?.pad.x ?? 200 + Math.random() * 160, fromLeft = padX > 280;
  return { x: fromLeft ? 70 : 490, y: 100, vx: fromLeft ? 26 : -26, vy: 8, pad: { x: padX, w: 120 }, pass, bounce: 0, over: null, last: performance.now() };
}
function drawLanding() {
  luStop();
  luLayout(luCard(`🌙 Land the ${esc(luName())}`, "Steer onto the glowing landing spot and touch down gently.", "🚀 Start!"));
  lu = null; luPlace({ ...luNewPass(1), over: "ready" });
}
function luStart() {
  luStop(); luLayout();
  lu = luNewPass(1); luIn.keys = {}; luIn.touch = {};
  luPlace(lu);
  if (!location.search.includes("check")) lu.raf = requestAnimationFrame(luLoop);
}
function luStop() { if (lu?.raf) cancelAnimationFrame(lu.raf); if (lu) lu.raf = 0; lu = null; luIn.touch = {}; }
function luLoop(now) {
  if (!lu) return;
  const dt = Math.min(.05, (now - lu.last) / 1000); lu.last = now;
  luStep(dt);
  if (lu && lu.over !== "landed") lu.raf = requestAnimationFrame(luLoop);
}
// One moment of the landing, dt seconds long.
function luStep(dt) {
  const L = lu, c = L.bounce > 0 ? {} : luCtl();
  L.vy += (LU_G - (c.up ? LU_UP : 0)) * dt;
  L.vx += ((c.right ? LU_SIDE : 0) - (c.left ? LU_SIDE : 0)) * dt;
  L.vx = Math.max(-140, Math.min(140, L.vx)); L.vy = Math.max(-140, Math.min(170, L.vy));
  L.x += L.vx * dt; L.y += L.vy * dt;
  if (L.x < 45 || L.x > 515) { L.x = Math.max(45, Math.min(515, L.x)); L.vx = 0; }
  if (L.y < 40) { L.y = 40; L.vy = Math.max(L.vy, 0); }
  L.fire = c;
  if (L.bounce > 0) { L.bounce -= dt; if (L.bounce <= 0) { Object.assign(L, luNewPass(L.pass + 1)); $("lumsg").innerHTML = ""; } }
  else if (L.y >= LU_GROUND) luTouch();
  luPlace(L);
}
function luTouch() {
  const L = lu, onPad = Math.abs(L.x - L.pad.x) <= L.pad.w / 2 - 12, soft = L.vy <= LU_SOFT, slow = Math.abs(L.vx) <= LU_SLIDE;
  L.y = LU_GROUND;
  luDust(L.x);
  if (onPad && soft && slow) {
    L.over = "landed"; L.vx = L.vy = 0; L.fire = {};
    save.moon.landings = (save.moon.landings || 0) + 1; store();
    $("lumsg").innerHTML = luCard(`The ${esc(luName())} has landed!`, L.pass > 1 ? `Landed on pass ${L.pass}. Well flown!` : "First time! Amazing flying!", "");
    tune([[523, 1], [659, 1], [784, 1], [1047, 3]], .14, "triangle", .07);
    if (!location.search.includes("check")) luTimers.push(setTimeout(luFirstStep, 2200));   // the check calls it itself
    return;
  }
  const why = !onPad ? "Missed the landing spot!" : !soft ? "Too fast! Hold ▲ to slow down." : "Too much sideways!";
  L.vy = -110; L.vx *= .4; L.bounce = 1.8;
  $("lumsg").innerHTML = `<div class="lubounce"><b>BOING!</b><span>${why}</span><span>Going round again...</span></div>`;
  tune([[330, 1], [220, 2]], .12, "square", .04);
}
function luDust(x) {
  const fx = $("lufx"); if (!fx) return;
  fx.insertAdjacentHTML("beforeend", Array.from({ length: 8 }, (_, i) => `<i class="ludust" style="left:${x}px;top:${LU_GROUND - 6}px;--dx:${(i - 3.5) * 18}px"></i>`).join(""));
}
// Positions everything (also the check, which steps the landing by hand).
function luPlace(L) {
  const s = $("luship"); if (!s) return;
  s.style.transform = `translate(${(L.x - LU_SIZE / 2).toFixed(1)}px, ${(L.y - LU_SIZE).toFixed(1)}px)`;
  s.classList.toggle("up", !!L.fire?.up); s.classList.toggle("left", !!L.fire?.right); s.classList.toggle("right", !!L.fire?.left);
  $("lupad").style.left = L.pad.x - L.pad.w / 2 + "px"; $("lupad").style.width = L.pad.w + "px";
  $("lupass").textContent = `Pass ${L.pass}`;
  const sp = $("luspeed"); sp.style.width = Math.min(100, Math.max(0, L.vy) / 1.4) + "%"; sp.classList.toggle("bad", L.vy > LU_SOFT);
}
// Landed: the first of the crew climbs down and takes one small step; the others follow.
function luFirstStep() {
  luLanded = luFirst = true; luTimers = [];
  if (!luOn()) return;
  tab = "Moonwalk"; render();
  const C = luCrew(), first = C[0], name = first ? esc(first.one.name) : "our astronaut", kind = LU_KIND[first?.k || "pid"];
  luCaption(`“One small step for ${name}, one giant leap for ${kind}.”`, "big");
  tune([[392, 2], [523, 2], [659, 2], [784, 4]], .22, "sine", .06);
  luTimers.push(setTimeout(() => { luFirst = false; }, 4000));
}
function luCaption(text, cls = "") { const c = $("lucap"); if (c) { c.className = cls; c.innerHTML = `<span>${text}</span>`; } }

// --- Things to do on the moon, from the real landings. Each plays for a few seconds; some leave something behind. ------
const LU_ACTS = {
  bounce: { icon: "🦘", name: "Bounce", says: "The moon's gravity is weak, so you can jump six times as high!", ms: 3400 },
  golf: { icon: "⛳", name: "Golf", says: "An astronaut really played golf on the moon. The ball went for miles and miles!", ms: 3400 },
  prints: { icon: "👣", name: "Footprints", says: "There's no wind or rain on the moon, so footprints stay for millions of years.", ms: 3600 },
  flag: { icon: "🚩", name: "Plant the flag", says: "Our town's flag from the Town Hall! There's no wind on the moon, so a pole along the top holds it out.", ms: 3400 },
  rocks: { icon: "🪨", name: "Moon rocks", says: "", ms: 2800 },
  buggy: { icon: "🚙", name: "Moon buggy", says: "The moon buggy drives at 18 km an hour. Bumpy!", ms: 3800 },
  wave: { icon: "🌍", name: "Wave at Earth", says: "Hello, Earth! It's 384,400 km away.", ms: 3200 },
};
let luTimers = [];
function luActStop() { luTimers.forEach(clearTimeout); luTimers = []; $("moonpad")?.classList.forEach(c => c.startsWith("act-") && $("moonpad").classList.remove(c)); }
function luAct(id) {
  draw();
  const P = $("moonpad"), fx = $("lufx"), A = LU_ACTS[id], x0 = LU_SPOT[0];
  P.classList.add("act-" + id);
  if (id === "golf") fx.innerHTML = `<div class="luclub" style="left:${x0 + 10}px;top:${LU_FEET - 70}px"></div><i class="luball" style="left:${x0 + 34}px;top:${LU_FEET - 8}px"></i>`;
  if (id === "bounce") [0, 1, 2].forEach(i => luTimers.push(setTimeout(() => luDust(LU_SPOT[i]), 1500 + i * 200)));
  if (id === "prints") { const pts = Array.from({ length: 12 }, (_, i) => [x0 + 14 + i * 20, LU_FEET + (i % 2 ? 6 : -2)]);
    $("luprints").insertAdjacentHTML("beforeend", pts.map(([x, y], i) => luPrint(x, y, (.15 + i * .26).toFixed(2) + "s")).join("")); luPrints.push(...pts); }
  if (id === "flag") { fx.innerHTML = `<div class="luflag drop" style="left:${LU_FLAG}px;top:${LU_FEET - 136}px">${luFlagArt()}</div>`; luTimers.push(setTimeout(() => { luFlag = true; luDust(LU_FLAG + 8); }, 700)); }
  if (id === "rocks") { const n = 3; save.moon.rocks = (save.moon.rocks || 0) + n; store();
    fx.innerHTML = [[150, 452], [230, 470], [300, 448]].map(([x, y], i) => `<i class="lurock" style="left:${x}px;top:${y}px;--dx:${x0 + 10 - x}px;--dy:${LU_FEET - 90 - y}px;animation-delay:${i * .4}s"></i>`).join("");
    A.says = `Moon rocks collected: ${save.moon.rocks}. Scientists still study the real ones!`; }
  if (id === "buggy") fx.innerHTML = `<div class="lubuggy">${luBuggyArt()}</div>`;
  luCaption(A.says);
  tune([[523, 1], [659, 1], [784, 2]], .12, "sine", .05);
  luTimers.push(setTimeout(() => { P.classList.remove("act-" + id); luCaption(""); if (id === "flag") draw(); }, A.ms));
}
const luBuggyArt = () => `<svg viewBox="0 0 220 120" width="220" height="120"><path d="M20,62 H200 L188,80 H32 Z" fill="#c9ced8" stroke="#1b1640" stroke-width="4"/>
  <path d="M70,62 V34 H120 V62 M86,34 V20 M150,62 L162,30" stroke="#8a94a6" stroke-width="5" fill="none"/><path d="M150,30 A16,16 0 0 0 176,26 Z" fill="#e4e9f1" stroke="#1b1640" stroke-width="3"/>
  ${[50, 170].map(x => `<g class="luwheel" style="transform-origin:${x}px 92px"><circle cx="${x}" cy="92" r="22" fill="#4a5060" stroke="#1b1640" stroke-width="4"/><path d="M${x - 16},92 H${x + 16} M${x},76 V108" stroke="#c9ced8" stroke-width="4"/></g>`).join("")}</svg>`;

// --- The panels ---------------------------------------------------------------------------------------------------
function luCrewPanel() {
  const chosen = save.moon.crew;
  const cards = (list, k, word) => list.map(s => { const key = `${k}:${s.id}`, n = chosen.indexOf(key);
    return `<button class="card${n >= 0 ? " on" : ""}" data-lucrew="${key}">${cardPic(word, s.pick)}<div class="nm">${esc(s.name)}</div>${n >= 0 ? `<span class="wnum">${n + 1}</span>` : ""}</button>`; }).join("");
  const part = (title, k) => { const [word, list] = WED_KINDS[k]; return list().length ? `<h3>${title}</h3><div class="gallery">${cards(list(), k, word)}</div>` : ""; };
  if (!(save.people.length + save.pets.length + save.monsters.length)) return `<div class="empty">Save some people, pets or trolls first, and they can land on the moon!</div>`;
  return `<p class="ptip">Who's going to the moon? Tap up to ${LU_CREW_MAX}. Number 1 takes the first step. They wear the spacesuits from the Rocket Ship.</p>` +
    part("People", "pid") + part("Pets", "petid") + part("Trolls", "monid");
}
function luShipPanel() {
  const L = save.moon.lander;
  return `<div class="brow"><button class="big" data-luname>✏️ Name it: ${esc(luName())}</button><button class="big" data-luroll title="Make up a name">🎲 Random name</button></div>` + LU_LOOK_TABS.map(([k, title, set]) => `<h3>${title}</h3><div class="opts">` +
    Object.keys(set).map(v => `<button class="opt crit${L[k] === v ? " on" : ""}" data-lulook="${k}:${v}"><span class="athumb luthumb">${lmArt({ ...L, [k]: v })}</span><span class="scenename">${set[v][set[v].length - 1] && typeof set[v][set[v].length - 1] === "string" ? set[v][set[v].length - 1] : set[v][0]}</span></button>`).join("") + "</div>").join("");
}
const luLandPanel = () => `<div class="brow"><button class="big go" data-lugo>🚀 Start landing</button></div>
  <ul class="sbhow"><li>👆 Hold the ◀ ▲ ▶ buttons on the stage.</li><li>⌨️ Arrow keys: ▲ fires the engine to slow down, ◀ ▶ steer.</li><li>🎮 Stick or D-pad, A for the engine.</li></ul>
  <p class="ptip">Land on the glowing spot, slowly (keep the ⬇️ bar green). Miss, and you go round again. Landings so far: <b>${save.moon.landings || 0}</b></p>`;
function luWalkPanel() {
  if (!luLanded) return `<div class="empty">🌙 Land on the moon first, in the Landing tab!</div><div class="brow"><button class="big go" data-luland>🚀 Go to Landing</button></div>`;
  return `<p class="ptip">What shall we do on the moon? Moon rocks collected: ${save.moon.rocks || 0}.</p><div class="opts">` +
    Object.entries(LU_ACTS).map(([id, a]) => `<button class="opt crit luact" data-luact="${id}"><span class="athumb luicon">${a.icon}</span><span class="scenename">${a.name}</span></button>`).join("") + `</div>`;
}
function drawMoon() {
  luActStop();
  const P = $("moonpad"); P.className = "";
  $("nametag").textContent = "🌙 Moon Landing";
  if (tab === "Landing") return drawLanding();
  luStop();
  $("stage").style.background = "#000";
  P.innerHTML = tab === "Lander" ? luSurface() + `<div class="lulm" style="left:150px;top:150px;width:260px;height:260px">${lmArt()}</div>`
    : luLanded && tab === "Moonwalk" ? luWalkHTML() : luOrbitHTML();
  if (tab === "Lander") $("nametag").textContent = "🚀 The " + luName();
}
function lunarClick(e) {
  const c = e.target.closest("[data-lucrew]"), a = e.target.closest("[data-luact]");
  if (e.target.closest("[data-lugo]")) { if (!luOn()) { tab = "Landing"; render(); } luStart(); return true; }
  if (e.target.closest("[data-luland]")) { tab = "Landing"; render(); return true; }
  if (a) { luAct(a.dataset.luact); return true; }
  const look = e.target.closest("[data-lulook]");
  if (look) { const [k, v] = look.dataset.lulook.split(":"); save.moon.lander[k] = v; store(); render(); return true; }
  if (e.target.closest("[data-luroll]")) { save.moon.lander.name = luRandomName(luName()); store(); render(); return true; }
  if (e.target.closest("[data-luname]")) { ask("What's your lander called?", "Save", "Cancel", luName(), 16, luRandomName).then(n => { n = (n || "").trim(); if (n) { save.moon.lander.name = n; store(); render(); } }); return true; }
  if (c) { const P = save.moon.crew, key = c.dataset.lucrew, i = P.indexOf(key);
    if (i >= 0) P.splice(i, 1); else { P.push(key); if (P.length > LU_CREW_MAX) P.shift(); }
    store(); render(); }
  return true;
}
// The dice: a random crew.
function lunarSurprise() {
  if (tab === "Lander") { const any = o => { const k = Object.keys(o); return k[Math.floor(Math.random() * k.length)]; };
    save.moon.lander = { name: luRandomName(luName()), body: any(LU_FOIL), cabin: any(LU_CABIN), legs: any(LU_LEGS), extra: any(LU_EXTRA) }; store(); render(); return; }
  const all = SUIT_KINDS.flatMap(k => WED_KINDS[k][1]().map(s => `${k}:${s.id}`)).sort(() => Math.random() - .5);
  save.moon.crew = all.slice(0, 1 + Math.floor(Math.random() * LU_CREW_MAX)); store(); render();
}
// Controls: the stage's ◀ ▲ ▶ buttons are held; keys; Start on the card is a click (a controller's A works on it).
$("moonpad").addEventListener("pointerdown", e => { const b = e.target.closest("[data-luk]"); if (!b) return; luIn.touch[b.dataset.luk] = true; b.classList.add("on");
  try { b.setPointerCapture(e.pointerId); } catch (err) {} e.preventDefault(); });
for (const t of ["pointerup", "pointercancel", "lostpointercapture"]) $("moonpad").addEventListener(t, e => { const b = e.target.closest?.("[data-luk]"); if (b) { delete luIn.touch[b.dataset.luk]; b.classList.remove("on"); } });
$("moonpad").addEventListener("click", e => { if (luOn() && !luLive() && e.target.closest("#lumsg [data-lugo]")) luStart(); });
const LU_KEYS = ["ArrowUp", "ArrowLeft", "ArrowRight", "ArrowDown", " ", "w", "a", "d"];
addEventListener("keydown", e => {
  if (!luOn() || e.target.closest?.("input, textarea")) return;
  if (!luLive() && e.key === "Enter" && !document.querySelector("dialog[open]") && $("lumsg")?.querySelector("[data-lugo]")) { e.preventDefault(); luStart(); return; }
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (luLive() && LU_KEYS.includes(k)) { luIn.keys[k] = true; e.preventDefault(); }
});
addEventListener("keyup", e => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; delete luIn.keys[k]; });
