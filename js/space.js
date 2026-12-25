// Space: a second map, reached by blasting off in the Rocket Ship and pressing Explore space (rocket.js's land).
// It is drawn into the same #townmap box as the town, and works the same way: drag to look around, tap a building to
// go in. world (town.js) says which map is showing. Your rocket waits here; tapping it flies you home to the town.
const SPACE_W = 6400, SPACE_H = 4400;   // as big as the town (town.js's TOWN_W × TOWN_H)
// Like BUILDINGS: x, y is the door. The rocket has no area: it takes you home (town.js's enterBuilding).
const SPACE_BUILDINGS = [
  { id: "saucer", name: "Alien Spaceship", icon: "🛸", area: "Aliens", x: 4300, y: 2250, ly: 80 },
  { id: "ship", name: "Earth: fly home", icon: "🌍", x: 700, y: 2660, ly: 70 },   // Earth, with your rocket going round it: tap to fly home
  // In the Asteroid Belt, near each other: build a ship, then go and fight your beast with it.
  { id: "shipyard", name: "Galactic Shipyard", icon: "🛰️", area: "Shipyard", x: 2850, y: 3620, ly: 90 },
  { id: "droids", name: "Droid Factory", icon: "🤖", area: "Droids", x: 4800, y: 1240, ly: 150 },   // solar powered, on Sun Side (droid.js)
  { id: "moon", name: "Moon Landing", icon: "🌙", area: "Moon", x: 1480, y: 1900, ly: 60 },   // Earth's moon, in Home Orbit (moon.js)
  { id: "beast", name: "Space Beast", icon: "🐲", area: "Beast", x: 3560, y: 3360, ly: 150 },
  { id: "blackhole", name: "Black Hole", icon: "🕳️", area: "BlackHole", x: 5700, y: 3730, ly: 110 },   // in the Deep Dark (blackhole.js)
];
// The parts of space, like the town's woods, marsh and fields: each has its own colour wash, its own things floating
// about (zoneBits) and a signpost buoy (data-sp "z-<id>", which says what it is when tapped). x, y, rx, ry: an ellipse.
const SPACE_ZONES = [
  { id: "home", name: "Home Orbit", icon: "🌍", x: 900, y: 2250, rx: 1000, ry: 760, c: "#4aa0ff", sign: [1280, 2980], says: "🌍 Home Orbit: Earth, its moon, and your rocket waiting to fly you home." },
  { id: "nebula", name: "The Nebula", icon: "🌸", x: 1500, y: 820, rx: 1650, ry: 860, c: "#ff6ab4", sign: [1700, 1000], says: "🌸 The Nebula: giant glowing clouds where new stars are born." },
  { id: "sun", name: "Sun Side", icon: "☀️", x: 5650, y: 700, rx: 1250, ry: 900, c: "#ff9a3c", sign: [4600, 380], says: "☀️ Sun Side: it's roasting here! Don't forget your sun cream." },
  { id: "alien", name: "Alien Quarter", icon: "👽", x: 4350, y: 2050, rx: 1000, ry: 720, c: "#5cff9a", sign: [3600, 1700], says: "👽 The Alien Quarter: aliens live in the little domes. Wave hello!" },
  { id: "ice", name: "Ice Fields", icon: "❄️", x: 950, y: 3750, rx: 1150, ry: 720, c: "#9fe8ff", sign: [380, 3260], says: "❄️ The Ice Fields: frozen rocks and comets. Brrr!" },
  { id: "belt", name: "Asteroid Belt", icon: "🪨", x: 3200, y: 3600, rx: 1450, ry: 620, c: "#c9a27a", sign: [2200, 3150], says: "🪨 The Asteroid Belt: millions of rocks, a shipyard, and a very big beast." },
  { id: "dark", name: "The Deep Dark", icon: "🕳️", x: 5650, y: 3550, rx: 1050, ry: 900, c: "#7a3cff", sign: [4850, 2900], says: "🕳️ The Deep Dark: hardly any stars, and the Black Hole in the middle. Spooky!" },
];
const inZone = (z, x, y, pad = 0) => ((x - z.x) / (z.rx + pad)) ** 2 + ((y - z.y) / (z.ry + pad)) ** 2 < 1;
let lastSpace = null;   // the space building you came out of
const srnd = i => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };

// The things floating in space. A tap on one says something (SPACE_SAYS).
const SPACE_SAYS = {
  zorch: "🔥 Planet Zorch is far too hot to land on!",
  ringo: "🪐 Planet Ringo. Its rings are made of ice and rock.",
  frostia: "❄️ Brrr! Frostia is the coldest planet in space.",
  stripey: "🟠 Big Stripey is a giant ball of gas. There's nowhere to stand!",
  sun: "☀️ A star, far too bright to look at!",
  sat: "🛰️ A satellite, beaming cartoons down to Earth.",
  comet: "☄️ Whoosh! A comet zooming past.",
  galaxy: "🌌 A whole galaxy, with billions of stars in it!",
  pip: "🟡 Planet Pip. It's the size of a football pitch!", bloop: "🟢 Planet Bloop is made of jelly. Wobble wobble!",
  zag: "🩷 Planet Zag spins round so fast it's dizzy.", tiny: "🔵 The tiniest planet in space. Only room for one!",
  wib: "🟠 Planet Wib has volcanoes that burp out bubbles.", glim: "🟣 Planet Glim glows in the dark.",
};
function spaceTap(id) { if (id === "mapsign") return openMap(); if (world === "monster") return monsterTap(id); if (world === "pole") return poleTap(id); if (world === "ocean") return oceanTap(id); remark(SPACE_SAYS[id] || SPACE_ZONES.find(z => "z-" + z.id === id)?.says || "✨ Space is big!", 2600); }

const OL = `stroke="#1b1640" stroke-width="5"`;
// A round planet: its own colours, extra markings kept inside it, and shading on the dark side.
const planet = (id, x, y, r, c1, c2, inside = "") => `<defs><radialGradient id="pg-${id}" cx=".38" cy=".35" r=".75"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient>
  <clipPath id="pc-${id}"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath></defs>
  <circle cx="${x}" cy="${y}" r="${r}" fill="url(#pg-${id})" ${OL}/><g clip-path="url(#pc-${id})">${inside}<circle cx="${x}" cy="${y}" r="${r}" fill="url(#pshade)"/></g><circle cx="${x}" cy="${y}" r="${r}" fill="none" ${OL}/>`;   // the outline again on top, so stripes and craters never cover its inner half
const craters = (x, y, r, n, c, seed) => Array.from({ length: n }, (_, i) => {
  const a = srnd(seed + i) * 6.28, d = srnd(seed + i + 50) * r * .75, cr = r * (.08 + srnd(seed + i + 9) * .12);
  return `<circle cx="${(x + Math.cos(a) * d).toFixed(0)}" cy="${(y + Math.sin(a) * d).toFixed(0)}" r="${cr.toFixed(0)}" fill="${c}" opacity=".55"/>`; }).join("");
const SPACE_ART = {
  zorch: () => planet("zorch", 5250, 760, 190, "#ffb06a", "#e0452e", craters(5250, 760, 190, 9, "#a8301f", 3)),
  ringo: () => { const x = 3350, y = 1150, R = `transform="rotate(-14 ${x} ${y})"`;
    return `<ellipse cx="${x}" cy="${y}" rx="350" ry="74" fill="none" stroke="#f4d9a8" stroke-width="26" opacity=".8" ${R}/>` +
      planet("ringo", x, y, 200, "#e2c6ff", "#8a5ad6", [-120, -50, 30, 100].map((d, i) => `<path d="M${x - 220},${y + d} Q${x},${y + d + 30} ${x + 220},${y + d}" stroke="${i % 2 ? "#b38af0" : "#f3d8ff"}" stroke-width="26" fill="none" opacity=".7"/>`).join("")) +
      `<path d="M${x - 350},${y} A350,74 0 0 0 ${x + 350},${y}" fill="none" stroke="#f4d9a8" stroke-width="26" opacity=".9" ${R}/>`; },
  frostia: () => planet("frostia", 820, 3780, 210, "#f2fbff", "#7cc4ec", `<ellipse cx="820" cy="3580" rx="190" ry="64" fill="#fff"/><ellipse cx="820" cy="3980" rx="180" ry="56" fill="#fff"/>
    <path d="M690,3750 l60,30 l40,-40 l70,50 M790,3840 l50,-20 l60,40" stroke="#5fa8d6" stroke-width="5" fill="none" opacity=".7"/>`),
  stripey: () => planet("stripey", 2450, 2250, 330, "#ffe2b0", "#d98a3c", [-240, -150, -60, 30, 120, 210].map((d, i) =>
    `<path d="M1750,${2250 + d} q175,${i % 2 ? 40 : -40} 350,0 t350,0 t350,0 t350,0" stroke="${["#e8a25a", "#fff0d0", "#c97a3a"][i % 3]}" stroke-width="46" fill="none" opacity=".8"/>`).join("") +
    `<ellipse cx="2560" cy="2160" rx="70" ry="38" fill="#c2552e" ${OL}/>`),
  sun: () => `<defs><radialGradient id="sglow"><stop offset=".45" stop-color="#fff7c2"/><stop offset=".6" stop-color="#ffd23f" stop-opacity=".8"/><stop offset="1" stop-color="#ff9a3c" stop-opacity="0"/></radialGradient></defs>
    <circle cx="6300" cy="140" r="700" fill="url(#sglow)"/>`,
  sat: () => `<g transform="translate(1450 2330) rotate(-20)"><rect x="-150" y="-30" width="100" height="60" fill="#3f7be0" ${OL}/><rect x="50" y="-30" width="100" height="60" fill="#3f7be0" ${OL}/>
    <path d="M-125,-30 v60 M-100,-30 v60 M-75,-30 v60 M75,-30 v60 M100,-30 v60 M125,-30 v60 M-150,0 h100 M50,0 h100" stroke="#9fd0ff" stroke-width="3"/>
    <path d="M-50,0 h100" stroke="#9aa4b4" stroke-width="8"/><rect x="-30" y="-40" width="60" height="80" rx="8" fill="#e4e9f1" ${OL}/>
    <path d="M-24,-40 Q0,-90 24,-40" fill="#c9d1dc" ${OL}/><circle cx="0" cy="-78" r="8" fill="#ff5c8a" class="rblink"/></g>`,
  comet: () => `<defs><linearGradient id="ctail" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#bff6ff"/><stop offset="1" stop-color="#bff6ff" stop-opacity="0"/></linearGradient></defs>
    <path d="M1500,3300 L1950,3000 L1990,3060 L1516,3326 Z" fill="url(#ctail)" opacity=".8"/><circle cx="1500" cy="3310" r="44" fill="#bff6ff" opacity=".35"/><circle cx="1500" cy="3310" r="26" fill="#fff" ${OL}/>`,
  // Little worlds dotted about: each says something different.
  ...Object.fromEntries([["pip", 700, 950, 50, "#ffe0a8", "#e0a040"], ["bloop", 2150, 1050, 66, "#b8ffd8", "#3fbf7f"], ["zag", 2750, 520, 46, "#ffb3d9", "#d0508c"],
    ["tiny", 560, 2800, 34, "#d8e0ff", "#7a88d0"], ["wib", 4700, 1250, 60, "#ffd0b0", "#c86a3a"], ["glim", 5250, 4050, 76, "#d8b0ff", "#7a3cd0"]].map(([id, x, y, r, a, b]) =>
    [id, () => planet(id, x, y, r, a, b, craters(x, y, r, 4, b, x))])),
  galaxy: () => `<defs><radialGradient id="gglow"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".25" stop-color="#e2c6ff" stop-opacity=".6"/><stop offset="1" stop-color="#7a3cff" stop-opacity="0"/></radialGradient></defs>
    ${[0, 36, 72, 108, 144].map(a => `<ellipse cx="1350" cy="420" rx="260" ry="52" fill="url(#gglow)" opacity=".55" transform="rotate(${a} 1350 420)"/>`).join("")}<circle cx="1350" cy="420" r="44" fill="#fff" opacity=".85"/>`,
  // The zones' signposts: a little buoy floating in space with the zone's name on a banner.
  ...Object.fromEntries(SPACE_ZONES.map(z => ["z-" + z.id, () => { const [x, y] = z.sign, w = z.name.length * 15 + 70;
    return `<g transform="translate(${x} ${y})"><path d="M0,40 V-60" stroke="#8a94a6" stroke-width="8"/><circle cx="0" cy="-66" r="12" fill="${z.c}" ${OL.replace("5", "3")} class="rblink"/>
      <path d="M-34,40 Q0,90 34,40 Z" fill="#5c6580" ${OL}/><rect x="${-w / 2}" y="-30" width="${w}" height="44" rx="12" fill="#1b1848" stroke="${z.c}" stroke-width="4"/>
      <text x="0" y="0" text-anchor="middle" font-size="24" font-weight="800" fill="#fff">${z.icon} ${z.name}</text></g>`; }])),
};
// The buildings, each with its door at (0, 0).
const SPACE_BUILDING_ART = {
  // The Droid Factory: a floating metal platform, a factory with a sawtooth roof and solar panels facing the Sun, a
  // spinning gear, a smoking chimney, and your newest droid at the door.
  droids: () => { const look = save.droids.at(-1)?.pick || lookOf(DEFAULT, DROIDSLOTS);
    return `<path d="M-260,20 L-220,110 H220 L260,20 Z" fill="#4a5162" ${OL}/>${[-180, -100, -20, 60, 140].map(x => `<rect x="${x}" y="40" width="40" height="14" rx="4" fill="#ffd23f" class="rblink" style="animation-delay:${(x + 180) / 400}s"/>`).join("")}
    <rect x="-260" y="0" width="520" height="24" fill="#8a94a6" ${OL}/>
    <rect x="110" y="-300" width="50" height="170" fill="#7f8a9c" ${OL}/><rect x="104" y="-312" width="62" height="18" fill="#4a5162" ${OL}/>
    <g class="drsmoke"><circle cx="135" cy="-340" r="18" fill="#c9d1dc" opacity=".6"/><circle cx="150" cy="-376" r="24" fill="#c9d1dc" opacity=".45"/><circle cx="170" cy="-420" r="30" fill="#c9d1dc" opacity=".3"/></g>
    <path d="M-220,0 V-150 L-160,-210 V-150 L-100,-210 V-150 L-40,-210 V-150 L20,-210 V-150 L80,-210 V-150 L200,-150 V0 Z" fill="#5a6a86" ${OL}/>
    ${[-220, -160, -100, -40, 20].map(x => `<path d="M${x + 4},-154 L${x + 56},-204" stroke="#4ff0ff" stroke-width="10" opacity=".7"/>`).join("")}
    ${[[-190, -110], [-120, -110], [130, -110]].map(([x, y]) => `<rect x="${x}" y="${y}" width="50" height="40" rx="4" fill="#ffe9a8" ${OL.replace("5", "4")}/>`).join("")}
    <g class="drgear" style="transform-origin:-150px -40px"><circle cx="-150" cy="-40" r="34" fill="none" stroke="#ffd23f" stroke-width="16" stroke-dasharray="12 9"/><circle cx="-150" cy="-40" r="26" fill="#c9a032" ${OL.replace("5", "4")}/><circle cx="-150" cy="-40" r="8" fill="#4a5162"/></g>
    <path d="M-60,0 V-100 H60 V0 Z" fill="#2a2d3a" ${OL}/><path d="M-60,-100 H60" stroke="#ffd23f" stroke-width="10" stroke-dasharray="12 12"/>
    ${nest(droidArt(look), 70, -176, 160, 192)}
    <rect x="-120" y="-262" width="240" height="44" rx="10" fill="#1d2030" ${OL}/><text x="0" y="-231" text-anchor="middle" font-family="Segoe UI, sans-serif" font-weight="900" font-size="26" fill="#4ff0ff">DROID FACTORY</text>`; },
  saucer: () => `<g transform="scale(.62)">${SPACE_BUILDING_ART.saucerBig()}</g>`,   // drawn smaller than it was
  saucerBig: () => { const look = save.aliens.at(-1)?.pick || lookOf(DEFAULT, ALIENSLOTS);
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
  // Moon Landing (moon.js): Earth's moon as it really looks, with the Eagle landed on top and a flag.
  moon: () => realMoon(0, -140, 130, "map") + nest(lmArt(), -42, -318, 54, 54) + `<g transform="translate(26 -332) scale(.44)">${luFlagArt().replace(/<\/?svg[^>]*>/g, "")}</g>`,
  // The Black Hole (blackhole.js): a spinning glowing disc round a hole of pure black, and a warning buoy pointing into it.
  blackhole: () => `<defs><radialGradient id="hdisc"><stop offset=".3" stop-color="#000"/><stop offset=".42" stop-color="#ffcf5a"/><stop offset=".6" stop-color="#ff6a8a" stop-opacity=".8"/><stop offset="1" stop-color="#7a3cff" stop-opacity="0"/></radialGradient></defs>
    <g class="bhole">${[0, 60, 120].map(a => `<ellipse cx="0" cy="-170" rx="300" ry="120" fill="url(#hdisc)" transform="rotate(${a} 0 -170)"/>`).join("")}</g>
    <circle cx="0" cy="-170" r="84" fill="#000" stroke="#ffcf5a" stroke-width="5"/>
    <g transform="translate(230 20)"><path d="M0,30 V-50" stroke="#8a94a6" stroke-width="7"/><path d="M50,-110 L-40,-110 L-64,-80 L-40,-50 L50,-50 Z" fill="#ffd23f" ${OL}/>
      <text x="0" y="-86" text-anchor="middle" font-size="17" font-weight="900" fill="#1b1640">EVENT</text><text x="0" y="-62" text-anchor="middle" font-size="17" font-weight="900" fill="#1b1640">HORIZON</text>
      <path d="M-30,30 Q0,70 30,30 Z" fill="#5c6580" ${OL}/></g>`,
  // The Space Beast (beast.js): a giant moon cracked open, the top half floating off, and your beast climbing out.
  beast: () => `${nest(`<svg viewBox="-190 -190 380 380">${moonShell(170, true)}</svg>`, 120, -420, 240, 240).replace("<svg", '<svg class="bmtop"')}
    ${nest(beastArt(save.beast), -230, -400, 460, 356)}<g transform="translate(0 -40) scale(1.25)">${moonShell(170, false)}</g>`,
  // Earth, as big as a home planet should be next to its moon, with your rocket going round it on a dashed orbit.
  // Tapping it flies you home (town.js). The rocket is drawn by rocket.js's rocketArt, its flame on.
  ship: () => `<ellipse cx="0" cy="-330" rx="470" ry="150" fill="none" stroke="#9fe8ff" stroke-width="5" stroke-dasharray="18 16" opacity=".55" transform="rotate(-12 0 -330)"/>
    <g transform="translate(0 -330)">${planet("earth", 0, 0, 300, "#7cc4ff", "#2a6fd0", `<path d="M-230,-150 c40,-60 150,-70 180,-15 c20,40 -25,60 -5,100 c25,50 -35,100 -90,80 c-45,-15 -30,-65 -75,-85 c-40,-20 -45,-50 -10,-80 Z M20,-70 c55,-45 145,-35 185,20 c30,45 0,90 -45,100 c-35,10 -30,70 -75,80 c-45,10 -70,-30 -55,-75 c10,-45 -40,-80 -10,-125 Z M-140,130 c35,-12 80,10 70,45 c-20,25 -70,15 -70,-45 Z M150,150 c30,-5 50,20 30,40 c-25,15 -45,-20 -30,-40 Z" fill="#5fc86a"/><path d="M-200,-130 c30,-30 90,-40 120,-10 M50,-60 c40,-30 100,-20 130,15" stroke="#8fe08f" stroke-width="12" fill="none" opacity=".6" stroke-linecap="round"/>
      <ellipse cx="-40" cy="-262" rx="140" ry="30" fill="#fff" opacity=".85"/><ellipse cx="30" cy="268" rx="120" ry="26" fill="#fff" opacity=".85"/>
      <path d="M-250,-20 q120,-40 240,10 M-150,160 q120,-30 260,0" stroke="#fff" stroke-width="16" fill="none" opacity=".35" stroke-linecap="round"/>`)}</g>
    <g transform="rotate(-12 0 -330)"><g><g transform="rotate(90)">${nest(rocketArt(save.rocket.look, { fire: true }, "0 0 240 480"), -30, -60, 60, 120)}</g>
      <animateMotion dur="16s" repeatCount="indefinite" rotate="auto" path="M470,-330 A470,150 0 1 1 -470,-330 A470,150 0 1 1 470,-330"/></g></g>`,
};

// Each zone's colour wash and its own scattered things (drawn under the planets and buildings).
const zoneSpot = (z, i, k = 0) => { const a = srnd(i * 3 + k) * 6.28, d = Math.sqrt(srnd(i * 5 + k + 1)) * .92; return [z.x + Math.cos(a) * z.rx * d, z.y + Math.sin(a) * z.ry * d]; };
const ZONE_BITS = {
  home: z => `<circle cx="700" cy="2330" r="960" fill="none" stroke="#9fd0ff" stroke-width="3" stroke-dasharray="10 22" opacity=".3"/>`,   // the moon's orbit round Earth
  nebula: z => ["#ff6ab4", "#b06aff", "#ff9ad6"].map((c, i) => `<radialGradient id="nbl${i}"><stop offset="0" stop-color="${c}" stop-opacity=".3"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`).join("") + Array.from({ length: 26 }, (_, i) => { const [x, y] = zoneSpot(z, i, 11), r = 90 + srnd(i + 400) * 180;
    return `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(0)}" fill="url(#nbl${i % 3})"/>`; }).join("") +
    Array.from({ length: 30 }, (_, i) => { const [x, y] = zoneSpot(z, i, 77); return `<path d="M${x.toFixed(0)},${(y - 14).toFixed(0)} l4,10 l10,4 l-10,4 l-4,10 l-4,-10 l-10,-4 l10,-4 Z" fill="#ffe0f4" class="tw" style="animation-delay:${(srnd(i) * 2).toFixed(2)}s"/>`; }).join(""),
  sun: z => Array.from({ length: 40 }, (_, i) => { const [x, y] = zoneSpot(z, i, 23), r = 4 + srnd(i + 90) * 9;
    return `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(r * 2.4).toFixed(0)}" fill="#ff9a3c" opacity=".18"/><circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(0)}" fill="#ffcf5a"/>`; }).join(""),
  // The alien domes, in a ring round the saucer.
  alien: z => [[3880, 2140], [4720, 2140], [3960, 2440], [4640, 2440], [4080, 1880], [4520, 1880]].map(([x, y], i) => `<g transform="translate(${x} ${y})">
    <path d="M-80,10 Q-60,70 0,74 Q60,70 80,10 Z" fill="#5a5478" ${OL}/><ellipse cx="0" cy="10" rx="80" ry="20" fill="#7d76a0" ${OL}/>
    <path d="M-50,8 A50,46 0 0 1 50,8 Z" fill="#9fffcf" opacity=".55" ${OL}/><rect x="-14" y="-18" width="28" height="26" rx="6" fill="#3fbf7f" ${OL.replace("5", "3")}/>
    <circle cx="0" cy="-48" r="7" fill="${["#5cff9a", "#ffd23f", "#ff5c8a"][i % 3]}" class="rblink" style="animation-delay:${i * .3}s"/></g>`).join(""),
  ice: z => Array.from({ length: 34 }, (_, i) => { const [x, y] = zoneSpot(z, i, 41), sz = 14 + srnd(i + 300) * 30;
    return `<path d="M${x.toFixed(0)},${(y - sz).toFixed(0)} l${(sz * .6).toFixed(0)},${sz.toFixed(0)} l${(-sz * .6).toFixed(0)},${sz.toFixed(0)} l${(-sz * .6).toFixed(0)},${-sz.toFixed(0)} Z" fill="#dff8ff" stroke="#7cc4ec" stroke-width="3" opacity=".85" transform="rotate(${(srnd(i) * 60 - 30).toFixed(0)} ${x.toFixed(0)} ${y.toFixed(0)})"/>`; }).join(""),
  belt: z => Array.from({ length: 190 }, (_, i) => { const t = i / 190, x = 1700 + t * 3200 + (srnd(i + 70) - .5) * 60, y = 3600 + Math.sin(t * 7) * 160 + (srnd(i + 140) - .5) * 520, s = 10 + srnd(i + 210) * 30;
    if (SPACE_BUILDINGS.some(b => b.area && Math.abs(x - b.x) < 330 && y > b.y - 420 && y < b.y + 160)) return "";   // keep the buildings clear
    const j = k => (.6 + srnd(i * 7 + k) * .8).toFixed(2), pts = Array.from({ length: 7 }, (_, k) => { const a = k / 7 * 6.28; return `${(x + Math.cos(a) * s * j(k)).toFixed(0)},${(y + Math.sin(a) * s * .8 * j(k)).toFixed(0)}`; });
    return `<path d="M${pts.join(" L")} Z" fill="${i % 3 ? "#7d7f94" : "#9a8f86"}" ${OL.replace("5", "3")}/>`; }).join(""),
  dark: z => `<ellipse cx="${z.x}" cy="${z.y}" rx="${z.rx}" ry="${z.ry}" fill="url(#zdark)"/>` +
    [260, 420, 600].map((r, i) => `<ellipse cx="5700" cy="3560" rx="${r * 1.5}" ry="${r * .7}" fill="none" stroke="#b06aff" stroke-width="3" opacity="${.35 - i * .1}" stroke-dasharray="40 30" class="bswirl" style="animation-duration:${20 + i * 10}s"/>`).join(""),
};
const zonesArt = () => SPACE_ZONES.map((z, i) => `<radialGradient id="zw${i}"><stop offset="0" stop-color="${z.c}" stop-opacity=".22"/><stop offset=".7" stop-color="${z.c}" stop-opacity=".1"/><stop offset="1" stop-color="${z.c}" stop-opacity="0"/></radialGradient>
  <ellipse cx="${z.x}" cy="${z.y}" rx="${z.rx * 1.12}" ry="${z.ry * 1.12}" fill="url(#zw${i})"/>`).join("") + SPACE_ZONES.map(z => ZONE_BITS[z.id](z)).join("");
function spaceArt() {
  const label = b => `<g transform="translate(${b.x} ${b.y + b.ly})" pointer-events="none" class="maplab"><rect x="${-b.name.length * 7.5 - 26}" y="-22" width="${b.name.length * 15 + 52}" height="40" rx="20" fill="#1b1848" opacity=".88"/>
    <text x="0" y="6" text-anchor="middle" font-size="22" font-weight="800" fill="#fff">${b.icon} ${b.name}</text></g>`;
  const dark = SPACE_ZONES.find(z => z.id === "dark");
  const stars = Array.from({ length: 2000 }, (_, i) => { const x = srnd(i) * SPACE_W, y = srnd(i + 3000) * SPACE_H, r = .8 + srnd(i + 6000) * 2.4;
    if (i % 5 && inZone(dark, x, y)) return "";   // the Deep Dark has hardly any
    return `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(1)}" fill="${i % 9 ? "#fff" : i % 2 ? "#ffe9a8" : "#bfe0ff"}"${i % 14 ? "" : ` class="tw" style="animation-delay:${(srnd(i + 9) * 2.4).toFixed(2)}s"`}/>`; }).join("");
  const shoots = [[3000, 300], [1900, 120], [3900, 900], [5200, 2300], [2200, 2900], [800, 1400]].map(([x, y], i) =>
    `<path d="M${x},${y} l160,-86" stroke="#fff" stroke-width="5" stroke-linecap="round" class="shoot" style="animation-delay:${i * 2}s"/>`).join("");
  const decor = Object.keys(SPACE_ART).map(id => `<g class="sdecor" data-sp="${id}">${SPACE_ART[id]()}</g>`).join("");
  const blds = SPACE_BUILDINGS.map(b => `<g transform="translate(${b.x} ${b.y})"><g class="bld" data-b="${b.id}">${SPACE_BUILDING_ART[b.id]()}
    <rect x="-300" y="-340" width="600" height="${b.id === "saucer" ? 560 : 480}" fill="transparent"/></g></g>`).join("");
  return `<svg id="worldart" viewBox="0 0 ${SPACE_W} ${SPACE_H}" width="${SPACE_W}" height="${SPACE_H}" style="display:block">
    <defs><linearGradient id="sbg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#140c3a"/><stop offset=".5" stop-color="#0a0824"/><stop offset="1" stop-color="#1c0f3e"/></linearGradient>
      <radialGradient id="pshade" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".25"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></radialGradient></defs>
    <radialGradient id="zdark"><stop offset="0" stop-color="#000" stop-opacity=".85"/><stop offset=".75" stop-color="#05020f" stop-opacity=".6"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
    <rect width="${SPACE_W}" height="${SPACE_H}" fill="url(#sbg)"/>${zonesArt()}${stars}${shoots}${decor}${blds}${mapSign("space")[1]}
    ${SPACE_BUILDINGS.map(label).join("")}</svg>`;
}
// Like drawTown, for space: keep redraws without moving the map.
function drawSpace(keep) {
  const el = $("townmap"), z = +document.documentElement.style.zoom || 1, sl = el.scrollLeft, st = el.scrollTop;
  el.style.height = Math.max(300, innerHeight / z - document.querySelector("header").offsetHeight) + "px";
  townEdit = false;
  el.innerHTML = spaceArt();
  $("town").classList.add("inspace"); $("town").classList.remove("inmonster", "inpole", "inocean"); $("town").classList.remove("editing", "popopen");
  $("townpanel").innerHTML = "";
  document.querySelector(".townhint").textContent = "Drag to look around space. Tap a building to go in, or Earth to fly home.";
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
  toast("🛸 You've landed in space! Drag around to explore.", 3000);
}
// Your rocket, tapped on the space map: back to the town, which opens on the Rocket Ship.
function flyHome() {
  world = "town"; lastBuilding = "rocket"; area = "Town"; tab = "";
  render(); scrollTo(0, 0);
  tune([[1175, 1], [880, 1], [659, 2]], .16, "sine", .06);
  toast("🌍 Home sweet home! You're back on Earth.", 2600);
}
