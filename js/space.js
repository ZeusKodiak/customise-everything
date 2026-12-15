// Space: a second map, reached by blasting off in the Rocket Ship and pressing Explore space (rocket.js's land).
// It is drawn into the same #townmap box as the town, and works the same way: drag to look around, tap a building to
// go in. world (town.js) says which map is showing. Your rocket waits here; tapping it flies you home to the town.
const SPACE_W = 4000, SPACE_H = 2600;
// Like BUILDINGS: x, y is the door. The rocket has no area: it takes you home (town.js's enterBuilding).
const SPACE_BUILDINGS = [
  { id: "saucer", name: "Alien Spaceship", icon: "🛸", area: "Aliens", x: 3000, y: 1480, ly: 110 },
  { id: "ship", name: "Your rocket", icon: "🚀", x: 1050, y: 1520, ly: 90 },
  { id: "shipyard", name: "Galactic Shipyard", icon: "🛰️", area: "Shipyard", x: 1750, y: 2380, ly: 90 },
  { id: "beast", name: "Space Beast", icon: "🐲", area: "Beast", x: 2180, y: 1240, ly: 150 },
];
let lastSpace = null;   // the space building you came out of
const srnd = i => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };

// The things floating in space. A tap on one says something (SPACE_SAYS).
const SPACE_SAYS = {
  zorch: "🔥 Planet Zorch is far too hot to land on!",
  ringo: "🪐 Planet Ringo. Its rings are made of ice and rock.",
  frostia: "❄️ Brrr! Frostia is the coldest planet in space.",
  stripey: "🟠 Big Stripey is a giant ball of gas. There's nowhere to stand!",
  earth: "🌍 That's Earth, way back home! Tap your rocket to fly back.",
  moon: "🌕 A quiet little moon. Nobody lives here... yet!",
  hole: "🕳️ A black hole! Best not get too close.",
  sun: "☀️ A star, far too bright to look at!",
  sat: "🛰️ A satellite, beaming cartoons down to Earth.",
  comet: "☄️ Whoosh! A comet zooming past.",
  galaxy: "🌌 A whole galaxy, with billions of stars in it!",
  pip: "🟡 Planet Pip. It's the size of a football pitch!", bloop: "🟢 Planet Bloop is made of jelly. Wobble wobble!",
  zag: "🩷 Planet Zag spins round so fast it's dizzy.", tiny: "🔵 The tiniest planet in space. Only room for one!",
  wib: "🟠 Planet Wib has volcanoes that burp out bubbles.", glim: "🟣 Planet Glim glows in the dark.",
};
function spaceTap(id) { toast(SPACE_SAYS[id] || "✨ Space is big!", 2600); }

const OL = `stroke="#1b1640" stroke-width="5"`;
// A round planet: its own colours, extra markings kept inside it, and shading on the dark side.
const planet = (id, x, y, r, c1, c2, inside = "") => `<defs><radialGradient id="pg-${id}" cx=".38" cy=".35" r=".75"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient>
  <clipPath id="pc-${id}"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath></defs>
  <circle cx="${x}" cy="${y}" r="${r}" fill="url(#pg-${id})" ${OL}/><g clip-path="url(#pc-${id})">${inside}<circle cx="${x}" cy="${y}" r="${r}" fill="url(#pshade)"/></g>`;
const craters = (x, y, r, n, c, seed) => Array.from({ length: n }, (_, i) => {
  const a = srnd(seed + i) * 6.28, d = srnd(seed + i + 50) * r * .75, cr = r * (.08 + srnd(seed + i + 9) * .12);
  return `<circle cx="${(x + Math.cos(a) * d).toFixed(0)}" cy="${(y + Math.sin(a) * d).toFixed(0)}" r="${cr.toFixed(0)}" fill="${c}" opacity=".55"/>`; }).join("");
const SPACE_ART = {
  zorch: () => planet("zorch", 560, 560, 170, "#ffb06a", "#e0452e", craters(560, 560, 170, 9, "#a8301f", 3)),
  ringo: () => { const x = 3150, y = 560, R = `transform="rotate(-14 ${x} ${y})"`;
    return `<ellipse cx="${x}" cy="${y}" rx="350" ry="74" fill="none" stroke="#f4d9a8" stroke-width="26" opacity=".8" ${R}/>` +
      planet("ringo", x, y, 200, "#e2c6ff", "#8a5ad6", [-120, -50, 30, 100].map((d, i) => `<path d="M${x - 220},${y + d} Q${x},${y + d + 30} ${x + 220},${y + d}" stroke="${i % 2 ? "#b38af0" : "#f3d8ff"}" stroke-width="26" fill="none" opacity=".7"/>`).join("")) +
      `<path d="M${x - 350},${y} A350,74 0 0 0 ${x + 350},${y}" fill="none" stroke="#f4d9a8" stroke-width="26" opacity=".9" ${R}/>`; },
  frostia: () => planet("frostia", 3450, 1950, 190, "#f2fbff", "#7cc4ec", `<ellipse cx="3450" cy="1770" rx="170" ry="60" fill="#fff"/><ellipse cx="3450" cy="2130" rx="160" ry="50" fill="#fff"/>
    <path d="M3330,1920 l60,30 l40,-40 l70,50 M3420,2010 l50,-20 l60,40" stroke="#5fa8d6" stroke-width="5" fill="none" opacity=".7"/>`),
  stripey: () => planet("stripey", 820, 2420, 320, "#ffe2b0", "#d98a3c", [-240, -150, -60, 30, 120, 210].map((d, i) =>
    `<path d="M480,${2420 + d} q170,${i % 2 ? 40 : -40} 340,0 t340,0" stroke="${["#e8a25a", "#fff0d0", "#c97a3a"][i % 3]}" stroke-width="46" fill="none" opacity=".8"/>`).join("") +
    `<ellipse cx="930" cy="2330" rx="70" ry="38" fill="#c2552e" ${OL}/>`),
  earth: () => planet("earth", 240, 1500, 80, "#7cc4ff", "#2a6fd0", `<path d="M190,1450 q30,-30 60,0 q20,30 -10,50 q-40,10 -50,-50 Z M250,1520 q30,-10 50,20 q-10,40 -40,30 Z M170,1530 q20,0 20,20 q-20,10 -20,-20 Z" fill="#5fc86a"/>
    <ellipse cx="240" cy="1424" rx="40" ry="10" fill="#fff" opacity=".9"/>`),
  moon: () => planet("moon", 2750, 1900, 110, "#f1f1f4", "#9a9cb0", craters(2750, 1900, 110, 8, "#7d7f94", 21)),
  hole: () => `<defs><radialGradient id="hdisc"><stop offset=".3" stop-color="#000"/><stop offset=".42" stop-color="#ffcf5a"/><stop offset=".6" stop-color="#ff6a8a" stop-opacity=".8"/><stop offset="1" stop-color="#7a3cff" stop-opacity="0"/></radialGradient></defs>
    <g class="bhole">${[0, 60, 120].map(a => `<ellipse cx="3620" cy="1150" rx="220" ry="90" fill="url(#hdisc)" transform="rotate(${a} 3620 1150)"/>`).join("")}</g>
    <circle cx="3620" cy="1150" r="62" fill="#000" stroke="#ffcf5a" stroke-width="4"/>`,
  sun: () => `<defs><radialGradient id="sglow"><stop offset=".45" stop-color="#fff7c2"/><stop offset=".6" stop-color="#ffd23f" stop-opacity=".8"/><stop offset="1" stop-color="#ff9a3c" stop-opacity="0"/></radialGradient></defs>
    <circle cx="3920" cy="110" r="440" fill="url(#sglow)"/>`,
  sat: () => `<g transform="translate(2400 560) rotate(-20)"><rect x="-150" y="-30" width="100" height="60" fill="#3f7be0" ${OL}/><rect x="50" y="-30" width="100" height="60" fill="#3f7be0" ${OL}/>
    <path d="M-125,-30 v60 M-100,-30 v60 M-75,-30 v60 M75,-30 v60 M100,-30 v60 M125,-30 v60 M-150,0 h100 M50,0 h100" stroke="#9fd0ff" stroke-width="3"/>
    <path d="M-50,0 h100" stroke="#9aa4b4" stroke-width="8"/><rect x="-30" y="-40" width="60" height="80" rx="8" fill="#e4e9f1" ${OL}/>
    <path d="M-24,-40 Q0,-90 24,-40" fill="#c9d1dc" ${OL}/><circle cx="0" cy="-78" r="8" fill="#ff5c8a" class="rblink"/></g>`,
  comet: () => `<defs><linearGradient id="ctail" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#bff6ff"/><stop offset="1" stop-color="#bff6ff" stop-opacity="0"/></linearGradient></defs>
    <path d="M1700,820 L2150,520 L2190,580 L1716,846 Z" fill="url(#ctail)" opacity=".8"/><circle cx="1700" cy="830" r="44" fill="#bff6ff" opacity=".35"/><circle cx="1700" cy="830" r="26" fill="#fff" ${OL}/>`,
  // Little worlds dotted about: each says something different.
  ...Object.fromEntries([["pip", 1500, 1180, 46, "#ffe0a8", "#e0a040"], ["bloop", 2500, 1450, 60, "#b8ffd8", "#3fbf7f"], ["zag", 3000, 950, 40, "#ffb3d9", "#d0508c"],
    ["tiny", 600, 950, 34, "#d8e0ff", "#7a88d0"], ["wib", 2350, 2000, 52, "#ffd0b0", "#c86a3a"], ["glim", 3800, 1700, 70, "#d8b0ff", "#7a3cd0"]].map(([id, x, y, r, a, b]) =>
    [id, () => planet(id, x, y, r, a, b, craters(x, y, r, 4, b, x))])),
  galaxy: () => `<defs><radialGradient id="gglow"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".25" stop-color="#e2c6ff" stop-opacity=".6"/><stop offset="1" stop-color="#7a3cff" stop-opacity="0"/></radialGradient></defs>
    ${[0, 36, 72, 108, 144].map(a => `<ellipse cx="1250" cy="380" rx="230" ry="46" fill="url(#gglow)" opacity=".55" transform="rotate(${a} 1250 380)"/>`).join("")}<circle cx="1250" cy="380" r="40" fill="#fff" opacity=".85"/>`,
};

// The buildings, each with its door at (0, 0).
const SPACE_BUILDING_ART = {
  saucer: () => { const look = save.aliens.at(-1)?.pick || lookOf(DEFAULT, ALIENSLOTS);
    return `<path d="M-300,24 Q-250,180 -60,200 Q0,236 60,200 Q250,180 300,24 Z" fill="#4a3d80" ${OL}/>${craters(0, 110, 120, 5, "#2f2660", 7)}
    <ellipse cx="0" cy="24" rx="300" ry="52" fill="#8b78c8" ${OL}/><ellipse cx="0" cy="20" rx="250" ry="36" fill="#9d8bd6"/>
    <path d="M-150,-110 L-196,14 M150,-110 L196,14" stroke="#7d8798" stroke-width="14" stroke-linecap="round"/><ellipse cx="-198" cy="16" rx="26" ry="8" fill="#7d8798" ${OL}/><ellipse cx="198" cy="16" rx="26" ry="8" fill="#7d8798" ${OL}/>
    <path d="M-44,-120 L-72,6 L72,6 L44,-120 Z" fill="#c9d1dc" ${OL}/><path d="M-60,-40 h120 M-66,-12 h132" stroke="#9aa4b4" stroke-width="4"/>
    <ellipse cx="0" cy="-128" rx="230" ry="44" fill="#8a94a6" ${OL}/>
    ${nest(alienArt(look), -100, -355, 200, 240)}
    <ellipse cx="0" cy="-152" rx="270" ry="58" fill="#dfe5ee" ${OL}/><path d="M-250,-160 Q0,-120 250,-160" stroke="#fff" stroke-width="8" fill="none" opacity=".7"/>
    ${Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (.12 + i * .095); return `<circle cx="${(-Math.cos(a) * 236).toFixed(0)}" cy="${(-150 + Math.sin(a) * 40).toFixed(0)}" r="11" fill="${["#ffd23f", "#ff5c8a", "#2ee6c5"][i % 3]}" ${OL.replace("5", "3")} class="rblink" style="animation-delay:${i * .15}s"/>`; }).join("")}
    <path d="M-124,-176 A124,116 0 0 1 124,-176 Z" fill="#9fe8ff" opacity=".4" ${OL}/><path d="M-86,-230 q20,-40 70,-56" stroke="#fff" stroke-width="9" fill="none" opacity=".7" stroke-linecap="round"/>
    <path d="M0,-292 L0,-326" stroke="#7d8798" stroke-width="6"/><circle cx="0" cy="-332" r="11" fill="#ff5c8a" ${OL.replace("5", "3")} class="rblink"/>
    <ellipse cx="0" cy="-118" rx="34" ry="10" fill="#7ff7e0" class="upad"/>`; },
  // The Galactic Shipyard (shipyard.js): a docking station on a rock, holding the ship being built in the yard.
  shipyard: () => `<path d="M-230,20 Q-190,120 0,130 Q190,120 230,20 Z" fill="#6c6358" ${OL}/>${craters(0, 70, 120, 5, "#544c43", 31)}
    <rect x="-210" y="-20" width="420" height="44" rx="12" fill="#5c6580" ${OL}/>${[-160, -80, 0, 80, 160].map(x => `<circle cx="${x}" cy="2" r="8" fill="#5cd0ff" class="rblink"/>`).join("")}
    <path d="M-190,-20 V-300 M190,-20 V-300 M-190,-300 H190" stroke="#8a94a6" stroke-width="16" fill="none" stroke-linecap="round"/>
    <path d="M-190,-300 H190" stroke="#ffd23f" stroke-width="5" stroke-dasharray="20 14"/>
    ${nest(shipArt(save.shipyard, "0 0 440 240", false), -176, -250, 352, 192)}
    <path d="M-190,-190 L-150,-150 M190,-190 L150,-150" stroke="#8a94a6" stroke-width="10" stroke-linecap="round"/>
    <rect x="-46" y="-70" width="92" height="50" rx="10" fill="#c9d1dc" ${OL}/><rect x="-30" y="-58" width="60" height="18" rx="6" fill="#9fe8ff"/>`,
  // The Space Beast (beast.js): a giant moon cracked open, the top half floating off, and your beast climbing out.
  beast: () => `${nest(`<svg viewBox="-190 -190 380 380">${moonShell(170, true)}</svg>`, 120, -420, 240, 240).replace("<svg", '<svg class="bmtop"')}
    ${nest(beastArt(save.beast), -230, -400, 460, 356)}<g transform="translate(0 -40) scale(1.25)">${moonShell(170, false)}</g>`,
  ship: () => `<path d="M-160,30 Q-120,130 0,140 Q120,130 160,30 Z" fill="#7d7f94" ${OL}/><ellipse cx="0" cy="30" rx="160" ry="40" fill="#c9cbd6" ${OL}/>
    ${[[-90, 26, 16], [60, 44, 12], [-20, 50, 9], [100, 22, 8]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r * 1.6}" ry="${r * .6}" fill="#9a9cb0"/>`).join("")}
    ${nest(rocketArt(save.rocket.look), -80, -288, 160, 320)}
    <path d="M110,20 L110,-110" stroke="#9aa4b4" stroke-width="6"/><path d="M110,-110 L170,-92 L110,-74 Z" fill="#ff5c5c" ${OL.replace("5", "3")}/>`,
};
function spaceArt() {
  const label = b => `<g transform="translate(${b.x} ${b.y + b.ly})" pointer-events="none"><rect x="${-b.name.length * 7.5 - 26}" y="-22" width="${b.name.length * 15 + 52}" height="40" rx="20" fill="#1b1848" opacity=".88"/>
    <text x="0" y="6" text-anchor="middle" font-size="22" font-weight="800" fill="#fff">${b.icon} ${b.name}</text></g>`;
  const stars = Array.from({ length: 760 }, (_, i) => { const x = srnd(i) * SPACE_W, y = srnd(i + 3000) * SPACE_H, r = .8 + srnd(i + 6000) * 2.4;
    return `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(1)}" fill="${i % 9 ? "#fff" : i % 2 ? "#ffe9a8" : "#bfe0ff"}"${i % 14 ? "" : ` class="tw" style="animation-delay:${(srnd(i + 9) * 2.4).toFixed(2)}s"`}/>`; }).join("");
  const nebula = [[700, 1200, "#ff6ab4"], [2900, 1250, "#2ee6c5"], [1650, 1950, "#8a5aff"], [3300, 300, "#4aa0ff"], [400, 200, "#ff9a3c"]].map(([x, y, c], i) =>
    `<radialGradient id="neb${i}"><stop offset="0" stop-color="${c}" stop-opacity=".32"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>
     <ellipse cx="${x}" cy="${y}" rx="${600 + i * 40}" ry="${380 + i * 20}" fill="url(#neb${i})" transform="rotate(${i * 25 - 30} ${x} ${y})"/>`).join("");
  const belt = Array.from({ length: 70 }, (_, i) => { const x = 1300 + i * 40 + srnd(i + 70) * 30, y = 2380 + Math.sin(i / 6) * 90 + (srnd(i + 140) - .5) * 120, s = 10 + srnd(i + 210) * 26;
    const j = k => (.6 + srnd(i * 7 + k) * .8).toFixed(2), pts = Array.from({ length: 7 }, (_, k) => { const a = k / 7 * 6.28; return `${(x + Math.cos(a) * s * j(k)).toFixed(0)},${(y + Math.sin(a) * s * .8 * j(k)).toFixed(0)}`; });
    return `<path d="M${pts.join(" L")} Z" fill="${i % 3 ? "#7d7f94" : "#9a8f86"}" ${OL.replace("5", "3")}/>`; }).join("");
  const shoots = [[3000, 200], [1900, 120], [3700, 900]].map(([x, y], i) =>
    `<path d="M${x},${y} l160,-86" stroke="#fff" stroke-width="5" stroke-linecap="round" class="shoot" style="animation-delay:${i * 2}s"/>`).join("");
  const decor = Object.keys(SPACE_ART).map(id => `<g class="sdecor" data-sp="${id}">${SPACE_ART[id]()}</g>`).join("");
  const blds = SPACE_BUILDINGS.map(b => `<g transform="translate(${b.x} ${b.y})"><g class="bld" data-b="${b.id}">${SPACE_BUILDING_ART[b.id]()}
    <rect x="-300" y="-340" width="600" height="${b.id === "saucer" ? 560 : 480}" fill="transparent"/></g></g>`).join("");
  return `<svg viewBox="0 0 ${SPACE_W} ${SPACE_H}" width="${SPACE_W}" height="${SPACE_H}" style="display:block">
    <defs><linearGradient id="sbg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#140c3a"/><stop offset=".5" stop-color="#0a0824"/><stop offset="1" stop-color="#1c0f3e"/></linearGradient>
      <radialGradient id="pshade" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".25"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></radialGradient></defs>
    <rect width="${SPACE_W}" height="${SPACE_H}" fill="url(#sbg)"/>${nebula}${stars}${shoots}${belt}${decor}${blds}
    ${SPACE_BUILDINGS.map(label).join("")}</svg>`;
}
// Like drawTown, for space: keep redraws without moving the map.
function drawSpace(keep) {
  const el = $("townmap"), z = +document.documentElement.style.zoom || 1, sl = el.scrollLeft, st = el.scrollTop;
  el.style.height = Math.max(300, innerHeight / z - document.querySelector("header").offsetHeight) + "px";
  townEdit = false;
  el.innerHTML = spaceArt();
  $("town").classList.add("inspace"); $("town").classList.remove("editing", "popopen");
  $("townpanel").innerHTML = "";
  document.querySelector(".townhint").textContent = "Drag to look around space. Tap a building to go in, or your rocket to fly home.";
  if (keep) { el.scrollLeft = sl; el.scrollTop = st; return; }
  const b = SPACE_BUILDINGS.find(b => b.id === (lastSpace || "ship"));
  el.scrollLeft = b.x - el.clientWidth / 2; el.scrollTop = b.y - 150 - el.clientHeight / 2;
}
// The end of a trip to space (rocket.js): land, and the space map opens on your rocket; the rest is out there to find.
function land() {
  stopRocket();
  world = "space"; lastSpace = null; area = "Town"; tab = "";
  render(); scrollTo(0, 0);
  tune([[659, 1], [880, 1], [1175, 2]], .16, "sine", .06);
  toast("🛸 You've landed in space! Drag around to find the Alien Spaceship, the Galactic Shipyard and the Space Beast.", 3800);
}
// Your rocket, tapped on the space map: back to the town, which opens on the Rocket Ship.
function flyHome() {
  world = "town"; lastBuilding = "rocket"; area = "Town"; tab = "";
  render(); scrollTo(0, 0);
  tune([[1175, 1], [880, 1], [659, 2]], .16, "sine", .06);
  toast("🌍 Home sweet home! You're back on Earth.", 2600);
}
