// The Galactic Shipyard, area "Shipyard", a building on the space map (space.js): make your own spacecraft and fire
// its weapons at a drifting asteroid. Tabs: Ships (the base model), Hull, Trim, Engines (the glow), Decals, Weapons.
// save.shipyard = { model, hull, trim, glow, decal, weapon } (older saves may still hold a hits count, unused)
// Every ship is drawn side-on facing right in a 440 × 240 box (middle line y = 120) by shipArt. The models are our own
// designs in the style of classic sci-fi craft, not copies of any film's ships.
const SHIP_START = { model: "fighter", hull: "silver", trim: "blue", glow: "blue", decal: "stripes", weapon: "laser" };
save.shipyard = { ...SHIP_START, ...save.shipyard };
// Saved ships, like saved aliens: save.ships ({name, pick, id}, pick a look like save.shipyard), save.editingShip (-1: a new one).
save.ships = save.ships || [];
if (save.editingShip == null || !save.ships[save.editingShip]) save.editingShip = -1;

const SHCOL = { white: ["#eef1f6", "White"], silver: ["#c3cad6", "Silver"], grey: ["#6f7787", "Gunmetal"], black: ["#2c2f3a", "Black"],
  red: ["#e04848", "Red"], orange: ["#f08a3c", "Orange"], yellow: ["#ffd23f", "Yellow"], green: ["#5cc96b", "Green"], teal: ["#2ec4b6", "Teal"],
  blue: ["#3f7be0", "Blue"], purple: ["#8a5ad6", "Purple"], pink: ["#ff7eb6", "Pink"], gold: ["#e8b84a", "Gold"] };
const SHGLOW = { blue: ["#5cd0ff", "Blue"], red: ["#ff5c5c", "Red"], green: ["#6dff8a", "Green"], purple: ["#c08bff", "Purple"],
  orange: ["#ffad42", "Orange"], pink: ["#ff8fd0", "Pink"], white: ["#ffffff", "White"] };
const SO = `stroke="#1b1640" stroke-width="5" stroke-linejoin="round"`;

// The models. hull: the outline decals are clipped to; art(h, t, g): the drawing; guns: where weapons are fixed;
// engines: [x, y, size] of each engine's glow at the back.
const SHIPS = {
  fighter: { name: "Star Fighter", guns: [[392, 121], [214, 192]], engines: [[38, 120, 22]],
    hull: "M40,106 L130,94 L330,102 L424,120 L330,138 L130,146 L40,134 Z",
    art: (h, t) => `<path d="M70,104 L118,98 L86,40 L58,40 Z" fill="${t}" ${SO}/><path d="M150,128 L262,128 L196,198 L130,198 Z" fill="${t}" ${SO}/>
      <path d="M40,106 L130,94 L330,102 L424,120 L330,138 L130,146 L40,134 Z" fill="${h}" ${SO}/>` },
  freighter: { name: "Space Freighter", guns: [[226, 50]], engines: [[46, 92, 20], [46, 152, 20]],
    hull: "M50,74 h260 q70,0 92,46 q-22,46 -92,46 h-260 Z",
    art: (h, t) => `<rect x="96" y="44" width="70" height="34" rx="6" fill="${t}" ${SO}/><rect x="176" y="50" width="56" height="28" rx="6" fill="${t}" ${SO}/>
      <rect x="110" y="160" width="120" height="30" rx="8" fill="${t}" ${SO}/>
      <path d="M50,74 h260 q70,0 92,46 q-22,46 -92,46 h-260 Z" fill="${h}" ${SO}/><path d="M60,120 h230" stroke="#1b1640" stroke-width="3" opacity=".35"/>` },
  saucer: { name: "Flying Saucer", guns: [[372, 136], [250, 164]], engines: [[220, 170, 34]],
    hull: "M50,132 Q220,72 390,132 Q220,176 50,132 Z",
    art: (h, t) => `<path d="M50,132 Q220,72 390,132 Q220,176 50,132 Z" fill="${h}" ${SO}/><path d="M60,132 Q220,160 380,132" stroke="${t}" stroke-width="10" fill="none"/>
      ${[110, 165, 220, 275, 330].map(x => `<circle cx="${x}" cy="${x === 220 ? 146 : 142}" r="7" fill="${t}" ${SO.replace("5", "2")}/>`).join("")}` },
  cruiser: { name: "Battle Cruiser", guns: [[268, 108], [342, 116]], engines: [[34, 104, 18], [34, 152, 18]],
    hull: "M30,92 L428,124 L30,168 Z",
    art: (h, t) => `<path d="M84,90 L96,52 L156,52 L170,96 Z" fill="${t}" ${SO}/><rect x="104" y="60" width="44" height="12" rx="4" fill="#bfe8ff" ${SO.replace("5", "2")}/>
      <path d="M30,92 L428,124 L30,168 Z" fill="${h}" ${SO}/><path d="M40,128 L380,126" stroke="${t}" stroke-width="8"/>` },
  racer: { name: "Comet Racer", guns: [[196, 92], [196, 150]], engines: [[44, 92, 16], [44, 150, 16]],
    hull: "M60,112 Q250,98 428,121 Q250,144 60,130 Z",
    art: (h, t) => `<rect x="44" y="80" width="150" height="24" rx="12" fill="${t}" ${SO}/><rect x="44" y="138" width="150" height="24" rx="12" fill="${t}" ${SO}/>
      <path d="M120,104 L150,112 M120,138 L150,130" stroke="#1b1640" stroke-width="6"/><path d="M60,112 Q250,98 428,121 Q250,144 60,130 Z" fill="${h}" ${SO}/>` },
  spaceplane: { name: "Space Plane", guns: [[300, 158]], engines: [[52, 110, 16], [52, 136, 16]],
    hull: "M52,96 L320,96 Q414,104 426,124 Q404,146 320,150 L52,150 Z",
    art: (h, t) => `<path d="M58,98 L100,98 L72,30 L50,30 Z" fill="${t}" ${SO}/><path d="M52,96 L320,96 Q414,104 426,124 Q404,146 320,150 L52,150 Z" fill="${h}" ${SO}/>
      <path d="M118,146 L306,146 L140,200 L104,200 Z" fill="${t}" ${SO}/>` },
  // A star explorer: a saucer up front on a neck, a long hull below and an engine pod up behind.
  explorer: { name: "Star Explorer", guns: [[418, 82], [302, 158]], engines: [[44, 58, 12]],
    hull: "M206,80 A112,22 0 1 0 430,80 A112,22 0 1 0 206,80 Z",
    art: (h, t) => `<path d="M122,138 L104,64 L124,64 L160,138 Z" fill="${h}" ${SO}/><rect x="40" y="46" width="190" height="24" rx="12" fill="${t}" ${SO}/><path d="M110,140 h160 q34,0 38,14 q-4,14 -38,14 h-160 q-14,-14 0,-28 Z" fill="${h}" ${SO}/>
      <circle cx="306" cy="154" r="9" fill="#ffad42" ${SO.replace("5", "3")}/><path d="M246,96 L290,96 L262,142 L222,142 Z" fill="${h}" ${SO}/>
      <path d="M206,80 A112,22 0 1 0 430,80 A112,22 0 1 0 206,80 Z" fill="${h}" ${SO}/>` },
  // A space smuggler, seen from above (it only looks like itself from there): a round freighter with two prongs at
  // the front, a cockpit tube out to one side, a dish, and a wide engine glow round its back edge (glowArt).
  smuggler: { name: "Space Smuggler", guns: [[384, 97], [384, 143]], engines: [],
    glowArt: g => `<path class="sglow" d="M116,58 A105,105 0 0 0 116,182" stroke="${g}" stroke-width="14" fill="none" opacity=".9"/>`,
    hull: "M95,120 A105,105 0 1 0 305,120 A105,105 0 1 0 95,120 Z",
    art: (h, t) => `<path d="M270,84 L392,84 L392,110 L282,110 Z M270,156 L392,156 L392,130 L282,130 Z" fill="${h}" ${SO}/>
      <path d="M95,120 A105,105 0 1 0 305,120 A105,105 0 1 0 95,120 Z" fill="${h}" ${SO}/>
      <circle cx="200" cy="120" r="44" fill="none" stroke="${t}" stroke-width="9"/><path d="M110,120 h46 M244,120 h50 M200,26 v50 M200,164 v50" stroke="${t}" stroke-width="7"/>
      <circle cx="200" cy="120" r="20" fill="${t}" ${SO.replace("5", "3")}/>` },
};
// The cockpit window of each model (drawn over the hull and its decal).
const SHIP_GLASS = { fighter: `<path d="M262,104 Q306,84 352,110 Z" fill="#bfe8ff" ${SO}/>`, freighter: `<path d="M330,86 q50,8 64,34 h-64 Z" fill="#bfe8ff" ${SO}/>`,
  saucer: `<path d="M150,112 Q150,52 220,52 Q290,52 290,112 Z" fill="#bfe8ff" opacity=".85" ${SO}/><path d="M178,82 q12,-16 30,-18" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  cruiser: "", racer: `<ellipse cx="330" cy="112" rx="40" ry="12" fill="#bfe8ff" ${SO}/>`, explorer: `<ellipse cx="318" cy="60" rx="26" ry="9" fill="#bfe8ff" ${SO.replace("5", "3")}/>`, smuggler: `<circle cx="160" cy="62" r="16" fill="#c3cad6" ${SO.replace("5", "3")}/><circle cx="160" cy="62" r="5" fill="#1b1640"/>
    <path d="M226,180 L318,206 L312,226 L214,198 Z" fill="#c3cad6" ${SO}/><circle cx="318" cy="214" r="16" fill="#bfe8ff" ${SO.replace("5", "3")}/><path d="M310,206 l10,10 M316,202 l8,8" stroke="#1b1640" stroke-width="3"/>`, spaceplane: `<path d="M330,100 Q372,98 394,112 L330,112 Z" fill="#bfe8ff" ${SO}/>` };

const SHDECAL = { none: "None", stripes: "Stripes", racing: "Racing band", flames: "Flames", stars: "Stars", checks: "Checks", lightning: "Lightning", shark: "Shark teeth" };
const decalArt = (d, t) => ({
  stripes: [0, 1, 2].map(i => `<path d="M${180 + i * 34},0 l-60,240" stroke="${t}" stroke-width="14"/>`).join(""),
  racing: `<rect x="0" y="112" width="440" height="16" fill="${t}"/><rect x="0" y="108" width="440" height="3" fill="#fff"/>`,
  flames: `<path d="M330,120 Q290,92 250,104 Q270,112 220,112 Q250,120 200,124 Q250,128 222,136 Q270,132 252,142 Q294,148 330,120 Z" fill="#ff8a3c"/><path d="M320,120 Q290,106 262,112 Q280,120 250,124 Q284,130 268,136 Q300,136 320,120 Z" fill="#ffd23f"/>`,
  stars: [[120, 110], [180, 132], [240, 108], [300, 128], [160, 96], [220, 150]].map(([x, y]) => `<path d="M${x},${y - 10} l3,7 l7,1 l-5,5 l2,7 l-7,-4 l-7,4 l2,-7 l-5,-5 l7,-1 Z" fill="${t}"/>`).join(""),
  checks: Array.from({ length: 48 }, (_, i) => (i + Math.floor(i / 12)) % 2 ? `<rect x="${130 + (i % 12) * 14}" y="${92 + Math.floor(i / 12) * 14}" width="14" height="14" fill="${t}"/>` : "").join(""),
  lightning: `<path d="M110,100 L190,116 L176,124 L270,140 L196,128 L208,120 L110,100 Z" fill="${t}" stroke="#fff" stroke-width="2"/>`,
  shark: `<path d="M352,112 L362,124 L372,113 L382,126 L392,115 L400,127 L408,121 L402,134 L340,134 Z" fill="#fff" ${SO.replace("5", "2")}/><circle cx="356" cy="104" r="5" fill="#1b1640"/>`,
}[d] || "");

// The weapons, fixed at each gun point and pointing forwards. shot: how Fire! looks (the CSS .sh-<weapon>); ms: how long
// a shot takes to reach the asteroid.
const SHWEAP = {
  laser: { name: "Laser cannon", ms: 260, art: g => `<rect x="-6" y="-5" width="48" height="10" rx="4" fill="#5a6070" ${SO.replace("5", "3")}/><rect x="40" y="-3" width="10" height="6" fill="${g}"/>` },
  blaster: { name: "Twin blasters", ms: 420, art: g => `<rect x="-6" y="-11" width="34" height="8" rx="3" fill="#5a6070" ${SO.replace("5", "3")}/><rect x="-6" y="3" width="34" height="8" rx="3" fill="#5a6070" ${SO.replace("5", "3")}/><circle cx="30" cy="-7" r="3" fill="${g}"/><circle cx="30" cy="7" r="3" fill="${g}"/>` },
  missiles: { name: "Missiles", ms: 900, art: () => `<rect x="-14" y="-12" width="30" height="24" rx="5" fill="#5a6070" ${SO.replace("5", "3")}/><path d="M16,-8 l14,4 l-14,4 Z M16,4 l14,4 l-14,4 Z" fill="#ff5c5c" ${SO.replace("5", "2")}/>` },
  plasma: { name: "Plasma cannon", ms: 700, art: g => `<rect x="-8" y="-9" width="40" height="18" rx="8" fill="#5a6070" ${SO.replace("5", "3")}/><circle cx="34" cy="0" r="9" fill="${g}" ${SO.replace("5", "2")}/>` },
  torpedo: { name: "Star torpedoes", ms: 800, art: g => `<rect x="-8" y="-8" width="36" height="16" rx="8" fill="#5a6070" ${SO.replace("5", "3")}/><path d="M28,-8 l6,8 l-6,8" fill="none" stroke="${g}" stroke-width="4"/>` },
  bubbles: { name: "Bubble blaster", ms: 1100, art: g => `<path d="M-8,-8 h30 l10,-6 v28 l-10,-6 h-30 Z" fill="#ff7eb6" ${SO.replace("5", "3")}/><circle cx="40" cy="-10" r="6" fill="#fff" opacity=".7" stroke="${g}" stroke-width="2"/>` },
};

function shipArt(L = save.shipyard, view = "0 0 440 240", fire = true) {
  const S = SHIPS[L.model] || SHIPS.fighter, h = SHCOL[L.hull]?.[0] || SHCOL.silver[0], t = SHCOL[L.trim]?.[0] || SHCOL.blue[0], g = SHGLOW[L.glow]?.[0] || SHGLOW.blue[0];
  const id = "sh" + (shipArt.n = (shipArt.n || 0) + 1), W = SHWEAP[L.weapon] || SHWEAP.laser;
  const flames = (S.glowArt ? S.glowArt(g) : "") + S.engines.map(([x, y, r]) => L.model === "saucer"
    ? `<ellipse class="sglow" cx="${x}" cy="${y}" rx="${r * 2.4}" ry="${r / 3}" fill="${g}" opacity=".8"/>`
    : `<g class="sflame"><path d="M${x},${y - r * .7} Q${x - r * 3.4},${y} ${x},${y + r * .7} Z" fill="${g}" opacity=".85"/><path d="M${x},${y - r * .35} Q${x - r * 1.8},${y} ${x},${y + r * .35} Z" fill="#fff"/></g>
       <rect x="${x - 4}" y="${y - r * .8}" width="${r * .9}" height="${r * 1.6}" rx="4" fill="#5a6070" ${SO.replace("5", "3")}/>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view}" width="100%" height="100%" overflow="visible">
    <defs><clipPath id="${id}"><path d="${S.hull}"/></clipPath></defs>${fire ? flames : ""}${S.art(h, t)}
    <g clip-path="url(#${id})">${decalArt(L.decal, t)}<path d="${S.hull}" fill="#fff" opacity=".12" transform="translate(0 -10)"/></g>
    <path d="${S.hull}" fill="none" ${SO}/>${SHIP_GLASS[L.model] || ""}
    ${S.guns.map(([x, y]) => `<g transform="translate(${x} ${y})">${W.art(g)}</g>`).join("")}</svg>`;
}

// The shipyard: a dock with gantries, and a big window onto space where the target asteroid drifts.
const YARD_ART = (() => {
  const stars = Array.from({ length: 50 }, (_, i) => `<circle cx="${(i * 97) % 560}" cy="${(i * 53) % 330}" r="${i % 5 ? 1.3 : 2.4}" fill="#fff" opacity="${.4 + (i % 3) * .2}"/>`).join("");
  return `<rect width="560" height="480" fill="#0b0a24"/>${stars}<circle cx="470" cy="70" r="40" fill="#8a5ad6" opacity=".5"/>
    <rect y="0" width="560" height="22" fill="#2e3346"/><rect y="400" width="560" height="80" fill="#2e3346"/><path d="M0,400 h560" stroke="#ffd23f" stroke-width="5" stroke-dasharray="26 14"/>
    ${[40, 300].map(x => `<rect x="${x}" y="22" width="18" height="70" fill="#4a5168"/><rect x="${x - 10}" y="86" width="38" height="12" rx="4" fill="#5c6580"/>`).join("")}
    ${[60, 180, 300, 420, 540].map(x => `<circle cx="${x}" cy="440" r="6" fill="#5cd0ff" class="rblink"/>`).join("")}`;
})();
const YARD_BG = `url('data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 480" width="560" height="480">${YARD_ART}</svg>`)}') center / cover no-repeat`;
const SHIP_AT = [6, 132, .9];   // the ship's box on the stage: left, top, scale
const ROCK_AT = [470, 250];     // the asteroid's middle
function drawShipyard() {
  $("stage").style.background = YARD_BG;
  const L = save.shipyard, [x, y, z] = SHIP_AT;
  $("nametag").textContent = `🛰️ ${save.editingShip >= 0 ? save.ships[save.editingShip].name : "New " + SHIPS[L.model].name}`;
  $("shippad").innerHTML = `<div id="sship" style="left:${x}px;top:${y}px;width:${440 * z}px;height:${240 * z}px">${shipArt(L)}</div>
    <div id="srock" style="left:${ROCK_AT[0] - 40}px;top:${ROCK_AT[1] - 40}px"><svg viewBox="-44 -44 88 88" width="80" height="80"><path d="M-30,-22 L-6,-38 L24,-30 L38,-4 L30,26 L4,38 L-26,30 L-38,4 Z" fill="#8a7f72" ${SO.replace("5", "4")}/>
      <circle cx="-10" cy="-10" r="8" fill="#6c6358"/><circle cx="14" cy="12" r="6" fill="#6c6358"/><circle cx="12" cy="-16" r="4" fill="#6c6358"/></svg></div><div id="shipfx"></div>`;
}

// --- Fire! Each gun fires its weapon's shot at the asteroid; when it arrives there's a boom.
let shipTimers = [];
function stopFiring() { shipTimers.forEach(clearTimeout); shipTimers = []; const fx = $("shipfx"); if (fx) fx.innerHTML = ""; }
function fireShip() {
  const L = save.shipyard, S = SHIPS[L.model], W = SHWEAP[L.weapon] || SHWEAP.laser, g = SHGLOW[L.glow][0], [sx, sy, z] = SHIP_AT, fx = $("shipfx");
  if (!fx) return;
  zap(L.weapon);
  for (const [gx, gy] of S.guns) {
    const x = sx + (gx + 40) * z, y = sy + gy * z, dx = ROCK_AT[0] - x, dy = ROCK_AT[1] - y;
    const shot = document.createElement("div");
    shot.className = `sshot sh-${L.weapon}`;
    shot.style.cssText = `left:${x}px;top:${y}px;--dx:${dx.toFixed(0)}px;--dy:${dy.toFixed(0)}px;--len:${Math.hypot(dx, dy).toFixed(0)}px;--a:${Math.atan2(dy, dx).toFixed(3)}rad;--g:${g};--ms:${W.ms}ms`;
    shot.innerHTML = L.weapon === "blaster" ? "<i></i><i></i><i></i>" : L.weapon === "bubbles" ? "<i></i><i></i><i></i><i></i><i></i>" : L.weapon === "torpedo" ? "✦" : "<i></i>";
    fx.append(shot);
    shipTimers.push(setTimeout(() => shot.remove(), W.ms + 700));
  }
  shipTimers.push(setTimeout(() => {
    const boom = document.createElement("div"); boom.className = "sboom"; boom.style.cssText = `left:${ROCK_AT[0]}px;top:${ROCK_AT[1]}px;--g:${g}`;
    boom.innerHTML = L.weapon === "bubbles" ? "POP!" : "BOOM!"; fx.append(boom); $("srock")?.classList.remove("shit"); void $("srock")?.offsetWidth; $("srock")?.classList.add("shit");
    shipTimers.push(setTimeout(() => boom.remove(), 900));
  }, W.ms));
}
// A quick sound for each weapon: a falling zap for beams, a whoosh for missiles, a wobble for bubbles.
function zap(w) {
  if (location.search.includes("check")) return;
  try {
    const ac = spellSound.ac = spellSound.ac || new AudioContext(), t = ac.currentTime, o = ac.createOscillator(), gn = ac.createGain();
    const [a, b, len, type] = { laser: [1400, 200, .25, "sawtooth"], blaster: [900, 300, .12, "square"], missiles: [200, 80, .8, "sawtooth"], plasma: [300, 900, .5, "sine"],
      torpedo: [600, 1200, .4, "triangle"], bubbles: [500, 900, .3, "sine"] }[w] || [1000, 200, .2, "square"];
    o.type = type; o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(b, t + len);
    gn.gain.setValueAtTime(.12, t); gn.gain.exponentialRampToValueAtTime(.001, t + len);
    o.connect(gn); gn.connect(ac.destination); o.start(t); o.stop(t + len);
    if (w === "blaster") for (const d of [.12, .24]) { const o2 = ac.createOscillator(), g2 = ac.createGain(); o2.type = type; o2.frequency.setValueAtTime(a, t + d);
      o2.frequency.exponentialRampToValueAtTime(b, t + d + len); g2.gain.setValueAtTime(.1, t + d); g2.gain.exponentialRampToValueAtTime(.001, t + d + len);
      o2.connect(g2); g2.connect(ac.destination); o2.start(t + d); o2.stop(t + d + len); }
  } catch (e) {}
}

// --- The panels: Fire! on top, then rows of choices, each button showing the ship with that choice.
const fireButton = () => `<div class="brow"><button class="big go" data-fire>💥 Fire!</button></div>`;
const SHROWS = { model: ["Base model", SHIPS], hull: ["Hull colour", SHCOL], trim: ["Trim colour", SHCOL], glow: ["Engine glow and window lights", SHGLOW], decal: ["Decal", SHDECAL], weapon: ["Weapons", SHWEAP] };
const shipRows = parts => parts.map(part => { const [title, list] = SHROWS[part];
  return `<h3>${title}</h3><div class="opts sopts">` + Object.entries(list).map(([v, o]) => { const name = o.name || (Array.isArray(o) ? o[1] : o);
    return `<button class="opt sopt${save.shipyard[part] === v ? " on" : ""}" data-sy2="${part}|${v}" title="${name}"><span class="pthumb sthumb">${shipArt({ ...save.shipyard, [part]: v }, "-10 20 460 200")}</span><span class="scenename">${name}</span></button>`; }).join("") + `</div>`; }).join("");
const shipPanel = () => fireButton() + shipRows(["model"]);
const shipPaintPanel = part => fireButton() + shipRows([part]);
const shipWeaponPanel = () => fireButton() + `<p class="ptip">Pick a weapon, then press Fire! to blast the asteroid.</p>` + shipRows(["weapon"]);
function shipClick(e) {
  const o = e.target.closest("[data-sy2]");
  if (e.target.closest("[data-fire]")) { fireShip(); return true; }
  if (!o) return true;
  const [part, v] = o.dataset.sy2.split("|"); save.shipyard[part] = v;
  store(); render(); return true;
}
function shipSurprise() {
  const any = o => { const v = Object.keys(o); return v[Math.floor(Math.random() * v.length)]; };
  for (const part in SHROWS) save.shipyard[part] = any(SHROWS[part][1]);
  while (save.shipyard.trim === save.shipyard.hull) save.shipyard.trim = any(SHCOL);
  save.editingShip = -1;   // a surprise is a new ship, so Save doesn't change a saved one
  store(); render();
}
