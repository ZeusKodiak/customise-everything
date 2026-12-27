// The town: the map the game starts on, and the way into everything else. Each building leads to a part of the game
// (an area in AREAS). The map is one big drawing (TOWN_W x TOWN_H) in a box that scrolls: drag it, or use the scroll
// bars or the mouse wheel. Tapping a building goes in; the 🗺️ Town button inside takes you back out.
const TOWN_W = 6400, TOWN_H = 5000;
// x, y: where the building's front door meets the ground on the map. area: the part of the game inside it.
// soon: still being built (shown with a sign, and tapping it just says so).
const BUILDINGS = [
// Each stands in the part of town it belongs to (townplan.js has the layout). The map opens on My House.
  { id: "house", name: "My House", icon: "🏠", area: "Home", x: 1650, y: 3350 },          // Maple Lane, among the houses
  { id: "market", name: "Supermarket", icon: "🛒", area: "Food", x: 2350, y: 2050 },        // High Street
  { id: "people", name: "People Shop", icon: "🧑", area: "People", x: 3550, y: 2050 },      // High Street, by the square
  { id: "clothes", name: "Clothes Shop", icon: "🧥", area: "Clothes", x: 3920, y: 2050 },    // High Street, next to the People Shop (clothes.js)
  { id: "pets", name: "Pet Shop", icon: "🐾", area: "Pets", x: 2300, y: 2750 },             // Market Street
  { id: "party", name: "Party Zone", icon: "🪩", area: "Party", x: 3400, y: 2750 },         // Market Street
  { id: "chapel", name: "Wedding Chapel", icon: "💒", area: "Wedding", x: 1600, y: 3950 },  // Elm Road, by the park
  { id: "hypno", name: "Hypnosis Academy", icon: "🌀", area: "Hypno", x: 1700, y: 1500 },   // the edge of Misty Woods
  { id: "wizard", name: "Wizard's Tower", icon: "🧙", area: "Wizard", x: 800, y: 960 },     // deep in Misty Woods
  { id: "hero", name: "Superhero HQ", icon: "🦸", area: "Hero", x: 5320, y: 1450 },         // Downtown, among the towers
  { id: "lab", name: "Biomedical Research Institute", icon: "🧬", area: "Lab", x: 5800, y: 2050 },  // Downtown, High Street
  { id: "troll", name: "Troll Hole", icon: "👹", area: "Trolls", x: 5850, y: 3800 },        // Boggy Marsh
  { id: "cinema", name: "Cinema", icon: "🎬", area: "Cinema", x: 5180, y: 2050 },            // Downtown, High Street (cinema.js)
  { id: "hall", name: "Town Hall", icon: "🏛️", area: "Hall", x: 3000, y: 1950 },              // High Street, by the square: the town's flag (flag.js)
  { id: "castle", name: "Castle", icon: "🏰", area: "Castle", x: 880, y: 2600 },              // the meadow in the west, at the end of Castle Road (castle.js)
  { id: "library", name: "Library", icon: "📚", area: "Library", x: 3850, y: 2750 },         // Market Street (library.js)
  { id: "bakery", name: "Bakery", icon: "🥐", area: "Bakery", x: 1950, y: 2050 },             // High Street (bakery.js)
  { id: "oldies", name: "Old People's Home", icon: "🧓", area: "Oldies", x: 2480, y: 3350 },     // Maple Lane, by the park (oldies.js)
  { id: "ices", name: "Ice Cream Parlour", icon: "🍦", area: "Ices", x: 3640, y: 3640 },       // on the beach (icecream.js)
  { id: "toys", name: "Toy Shop", icon: "🧸", area: "Toys", x: 2700, y: 2750 },              // Market Street (toyshop.js)
  { id: "school", name: "School", icon: "🏫", area: "School", x: 3240, y: 3330 },     // School Lane (school.js)
  { id: "boat", name: "Harbour", icon: "⛵", area: "Boat", x: 3560, y: 4390 },           // at the harbour (boat.js)
  { id: "records", name: "Record Store", icon: "🎸", area: "Records", x: 1960, y: 2750 },     // Market Street (records.js)
  { id: "rocket", name: "Rocket Ship", icon: "🚀", area: "Rocket", x: 5870, y: 860 },         // up on the hills above Downtown, at the end of Launch Road
];
const buildingOf = a => a === "Rampage" ? RAMP_PLACE : a === "Portal" ? allBuildings().find(b => b.id === (world === "monster" ? "mportal" : "portal")) : (world === "ocean" && OCEAN_BUILDINGS.find(b => b.area === a)) || allBuildings().find(b => b.area === a);   // the Dark Portal has a building on each side   // space.js has the space map's
// Every building on any map: the town's, space's (space.js), the quest's (castle.js), the Monster Dimension's (monsterworld.js) and the North Pole's (northpole.js).
const allBuildings = () => [...BUILDINGS, ...SPACE_BUILDINGS, ...QUEST_BUILDINGS, ...MONSTER_BUILDINGS, ...POLE_BUILDINGS, ...OCEAN_BUILDINGS];
let world = "town";   // which map the map screen shows: "town", "space" (space.js), "monster" (monsterworld.js) "pole" (northpole.js) or "ocean" (ocean.js). Not saved: a new game starts in town.
let lastBuilding = null;   // the building you came out of, so the map opens on it

// Puts one of the game's own drawings (a person, an animal) inside the map at x, y, w x h.
const nest = (svg, x, y, w, h) => svg.replace(/^<svg([^>]*)>/, (m, attrs) =>
  `<svg${attrs.replace(/\s(width|height|style)="[^"]*"/g, "")} x="${x}" y="${y}" width="${w}" height="${h}">`);
// A building's chosen colour for a part ("wall" or "roof"), or its own colour if none has been chosen (towncustom.js).
const bc = (id, part, def) => BCOLOURS[save.town.b[id]?.[part]] || def;
const ol = (c = "#2a2550", w = 4) => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round"`;

// Each building is drawn with its front door at (0, 0), standing up from there (negative y).
const BUILDING_ART = {
  // A shop with a striped awning; its windows show the people (or animals) sold inside.
  people: () => shopArt(bc("people", "roof", "#2ee6c5"), "#ffffff", "#ff9a3c", bc("people", "wall", "#f4efe6"), [
    nest(personArt({ ...DEFAULT, hair: "bob", hairc: "red", shirtc: "green" }), -128, -118, 92, 110),
    nest(personArt({ ...DEFAULT, hair: "spiky", skin: "6", shirtc: "yellow", pantsc: "navy" }), 36, -118, 92, 110)]),
  pets: () => shopArt(bc("pets", "roof", "#a78bfa"), "#ffffff", "#3fb95a", bc("pets", "wall", "#f4efe6"), [
    nest(animalArt("cat"), -122, -100, 80, 80), nest(animalArt("dog", "natural", true), 42, -100, 80, 80)]),
  house: () => {
    // Unless a colour is chosen, the walls are the colour of the living room.
    const wall = bc("house", "wall", WALLS[save.home.living.wall]?.[0] || "#f4efe6");
    const win = (x, y) => `<rect x="${x}" y="${y}" width="56" height="50" rx="4" fill="#9fd8f0" ${ol()}/><path d="M${x + 28},${y} v50 M${x},${y + 25} h56" stroke="#2a2550" stroke-width="3"/>`;
    return `<rect x="60" y="-290" width="34" height="70" fill="#a0522d" ${ol()}/>
      <rect x="-140" y="-190" width="280" height="190" fill="${wall}" ${ol()}/>
      <polygon points="-162,-186 0,-300 162,-186" fill="${bc("house", "roof", "#c0504d")}" ${ol()}/>
      <circle cx="0" cy="-232" r="20" fill="#9fd8f0" ${ol()}/>
      ${win(-118, -160)}${win(62, -160)}${win(-118, -80)}${win(62, -80)}
      <rect x="-30" y="-104" width="60" height="104" rx="6" fill="#3b82f6" ${ol()}/><circle cx="18" cy="-50" r="4" fill="#ffc83d"/>
      <path d="M-60,0 q-10,-18 4,-26 q14,8 4,26Z M60,0 q10,-18 -4,-26 q-14,8 -4,26Z" fill="#3f9a4a"/>`;
  },
  // Based on the real Troll Hole: a white-painted box with grey smudges, green slime dripping down it,
  // the name written on two sticky labels, holes cut for windows and a door, and the box's old printing upside down.
  troll: () => {
    const wall = bc("troll", "wall", "#ecebe6"), side = save.town.b.troll?.wall ? shade(wall, .8) : "#bdbcb7";
    const slime = (x, y, len, wob) => {
      // A dribble: a blob where it was dropped, a thin wobbly run down, and a drop at the bottom.
      const d = `M${x},${y} l${wob},${len * .4} l${-wob * 1.5},${len * .3} l${wob * .5},${len * .3}`, ex = x;
      return `<ellipse cx="${x}" cy="${y + 4}" rx="9" ry="6" fill="#3ee05a" stroke="#16803a" stroke-width="2.5"/>` +
        `<path d="${d}" stroke="#16803a" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="#3ee05a" stroke-width="4.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` +
        `<ellipse cx="${ex}" cy="${y + len + 3}" rx="5" ry="6.5" fill="#3ee05a" stroke="#16803a" stroke-width="2.5"/>`;
    };
    return `<defs><filter id="tsmudge" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9"/></filter></defs>
      <polygon points="-140,-250 140,-250 176,-276 -104,-276" fill="${bc("troll", "roof", "#d9d8d3")}" ${ol("#77777a", 3)}/>
      <path d="M-104,-276 L-40,-262 L60,-270 L140,-250 M-20,-276 L-60,-250" stroke="#a9a8a2" stroke-width="2" fill="none"/>
      <polygon points="140,-250 176,-276 176,-26 140,0" fill="${side}" ${ol("#77777a", 3)}/>
      <rect x="-140" y="-250" width="280" height="250" fill="${wall}" ${ol("#77777a", 3)}/>
      <g filter="url(#tsmudge)" fill="#55555c" opacity=".38"><ellipse cx="-90" cy="-170" rx="34" ry="60"/><ellipse cx="-20" cy="-60" rx="40" ry="30"/>
        <ellipse cx="100" cy="-190" rx="30" ry="40"/><ellipse cx="60" cy="-40" rx="26" ry="30"/><ellipse cx="-110" cy="-40" rx="20" ry="26"/></g>
      <rect x="-118" y="-200" width="40" height="12" fill="#55555c" opacity=".45"/><rect x="-120" y="-130" width="44" height="12" fill="#55555c" opacity=".45"/>
      <rect x="-50" y="-232" width="130" height="50" rx="9" fill="#fbfbf8" stroke="#c9c8c2" stroke-width="2"/>
      <rect x="-54" y="-180" width="128" height="50" rx="9" fill="#fbfbf8" stroke="#c9c8c2" stroke-width="2"/>
      <text x="14" y="-193" text-anchor="middle" font-family="'Gochi Hand', cursive" font-size="38" fill="#111">Troll</text>
      <text x="10" y="-141" text-anchor="middle" font-family="'Gochi Hand', cursive" font-size="38" fill="#111">Hole</text>
      <rect x="-122" y="-100" width="66" height="58" fill="#3b2f24" stroke="#b58b5a" stroke-width="4"/>
      <svg x="-120" y="-98" width="62" height="54" overflow="hidden">${nest(monsterArt({ ...DEFAULT, mbody: "D", mbodyc: "green", meyen: "3", mtop: "horn_small", mtopc: "white" }), -9, -64, 80, 144)}</svg>
      <rect x="-36" y="-118" width="60" height="118" fill="#231c18" stroke="#b58b5a" stroke-width="4"/>
      <rect x="44" y="-114" width="64" height="58" fill="#4a3a2a" stroke="#b58b5a" stroke-width="4"/>
      <svg x="46" y="-112" width="60" height="54" overflow="hidden">${nest(monsterArt({ ...DEFAULT, mbody: "B", mbodyc: "red", meyes: "angry_red", mmouth: "closed_fangs", mtop: "ear" }), -10, -66, 80, 144)}</svg>
      ${slime(-104, -250, 60, 3)}${slime(-66, -250, 130, -4)}${slime(-98, -42, 26, 2)}${slime(100, -250, 46, -3)}${slime(124, -250, 110, 3)}
      ${slime(70, -56, 34, -2)}${slime(158, -263, 110, 3)}${slime(-132, -250, 140, 2)}
      <g fill="#3ee05a" stroke="#16803a" stroke-width="2">${[[-20, -258], [40, -266], [120, -262], [-80, -270]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="10" ry="4"/>`).join("")}</g>`;
  },
  wizard: () => {
    const wall = bc("wizard", "wall", "#9097b3");
    const stones = Array.from({ length: 12 }, (_, i) => `<path d="M-60,${-24 * i - 24} h120 M${i % 2 ? -20 : 20},${-24 * i} v-24" stroke="${shade(wall, .78)}" stroke-width="2"/>`).join("");
    return `<rect x="-60" y="-300" width="120" height="300" fill="${wall}" ${ol()}/>${stones}
      <polygon points="-84,-296 0,-460 84,-296" fill="${bc("wizard", "roof", "#5b3fc4")}" ${ol()}/>
      ${[[-20, -340], [24, -380], [0, -420], [30, -320], [-36, -312]].map(([x, y]) => `<path d="M${x},${y - 7} l2,5 l6,1 l-4,4 l1,6 l-5,-3 l-5,3 l1,-6 l-4,-4 l6,-1Z" fill="#ffd54a"/>`).join("")}
      <path d="M-18,-200 v-30 a18,18 0 0,1 36,0 v30Z M-18,-110 v-30 a18,18 0 0,1 36,0 v30Z" fill="#ffd36b" ${ol()}/>
      <path d="M-28,0 v-50 a28,28 0 0,1 56,0 v50Z" fill="#6b3f24" ${ol()}/>`;
  },
  hero: () => `<rect x="-130" y="-280" width="260" height="280" fill="${bc("hero", "wall", "#2b3a7a")}" ${ol()}/>
      ${Array.from({ length: 24 }, (_, i) => `<rect x="${-112 + (i % 6) * 38}" y="${-250 + Math.floor(i / 6) * 50}" width="30" height="36" fill="#7ec8f2" opacity="${.55 + (i * 37 % 10) / 25}"/>`).join("")}
      <circle cx="0" cy="-300" r="44" fill="${bc("hero", "roof", "#e04848")}" ${ol()}/><path d="M8,-336 L-16,-296 L2,-296 L-8,-262 L18,-306 L0,-306Z" fill="#ffd54a" ${ol("#2a2550", 3)}/>
      <rect x="-40" y="-64" width="80" height="64" fill="#a6d8f2" ${ol()}/><path d="M0,-64 v64" stroke="#2a2550" stroke-width="3"/>`,
  party: () => {
    const roof = bc("party", "roof", "#e04848");
    const stripes = Array.from({ length: 8 }, (_, i) => `<polygon points="${-170 + i * 42.5},-120 ${-170 + (i + 1) * 42.5},-120 0,-270" fill="${i % 2 ? "#ffd54a" : roof}"/>`).join("");
    return `<rect x="-160" y="-120" width="320" height="120" fill="${bc("party", "wall", "#fff4e0")}" ${ol()}/>
      ${Array.from({ length: 8 }, (_, i) => `<rect x="${-160 + i * 40}" y="-120" width="20" height="120" fill="${roof}" opacity=".25"/>`).join("")}
      ${stripes}<polygon points="-170,-120 170,-120 0,-270" fill="none" ${ol()}/>
      <path d="M0,-270 v-40" stroke="#2a2550" stroke-width="4"/><path d="M0,-310 l30,10 l-30,10Z" fill="#2ee6c5" ${ol("#2a2550", 3)}/>
      <path d="M-60,0 v-80 a60,40 0 0,1 120,0 v80Z" fill="#3a1f4a" ${ol()}/>
      <circle cx="0" cy="-160" r="22" fill="#c9d3e6" ${ol()}/><path d="M-22,-160 h44 M0,-182 v44 M-16,-174 l32,28 M16,-174 l-32,28" stroke="#8a96b0" stroke-width="2"/>
      <path d="M-170,-120 q42,26 85,0 t85,0 t85,0 t85,0" fill="none" stroke="#2a2550" stroke-width="2"/>
      ${Array.from({ length: 12 }, (_, i) => `<polygon points="${-164 + i * 28},-116 ${-150 + i * 28},-116 ${-157 + i * 28},-100" fill="${["#2ee6c5", "#a78bfa", "#ff9a3c", "#ffd54a"][i % 4]}"/>`).join("")}`;
  },
};
// The Supermarket: a wide shop with a big sign, glass front with shelves inside, sliding doors and trolleys outside.
BUILDING_ART.market = () => {
  const wall = bc("market", "wall", "#f4efe6"), sign = bc("market", "roof", "#3fb95a"), C = ["#ff6b8a", "#ffd54a", "#2ee6c5", "#a78bfa", "#ff9a3c"];
  const shelves = x => [-84, -54].map(y => `<rect x="${x}" y="${y}" width="92" height="5" fill="#c9a26e"/>` + Array.from({ length: 7 }, (_, i) => `<rect x="${x + 4 + i * 13}" y="${y - 16}" width="9" height="16" fill="${C[(i + y) % 5 < 0 ? (i + 5 + y % 5) % 5 : (i + y) % 5]}"/>`).join("")).join("");
  const trolley = x => `<g transform="translate(${x} 0)"><path d="M-26,-44 h6 l8,30 h34 l6,-22 h-44" fill="none" stroke="#8a96b0" stroke-width="4" stroke-linejoin="round"/><path d="M-12,-36 h38 M-10,-28 h34 M-8,-20 h30" stroke="#aab4cc" stroke-width="2"/><circle cx="-6" cy="-6" r="5" fill="#2a2550"/><circle cx="20" cy="-6" r="5" fill="#2a2550"/></g>`;
  return `<rect x="-180" y="-200" width="360" height="200" fill="${wall}" ${ol()}/>
    <rect x="-196" y="-252" width="392" height="60" rx="10" fill="${sign}" ${ol()}/>
    <text x="0" y="-212" text-anchor="middle" font-size="34" font-weight="900" fill="#fff" letter-spacing="2" stroke="#2a2550" stroke-width="1.5">SUPERMARKET</text>
    <rect x="-160" y="-150" width="112" height="110" fill="#cfeefa" ${ol()}/><rect x="48" y="-150" width="112" height="110" fill="#cfeefa" ${ol()}/>
    ${shelves(-150)}${shelves(58)}
    <rect x="-40" y="-130" width="80" height="130" fill="#bfe6f6" ${ol()}/><path d="M0,-130 v130" stroke="#2a2550" stroke-width="3"/>
    <path d="M-160,-150 l30,0 M-160,-120 l60,-30" stroke="#fff" stroke-width="4" opacity=".6"/>
    ${trolley(-130)}${trolley(-92)}`;
};
// The Biomedical Research Institute: a white science block with a glass dome, a DNA sign, and a glowing tank in the
// window with one of the lab's creatures in it.
// The Hypnosis Academy: a purple hall with a spinning spiral in its gable and two swirly-eye windows.
BUILDING_ART.hypno = () => {
  const wall = bc("hypno", "wall", "#7b54e0"), roof = bc("hypno", "roof", "#3a2080");
  return `<path d="M-186,-218 L0,-322 L186,-218Z" fill="${roof}" ${ol()}/>
    <g class="tspin" style="transform-origin:0px -258px">${swirlEye(0, -258, 30, "classic", "g")}</g>
    <rect x="-170" y="-218" width="340" height="218" fill="${wall}" ${ol()}/>
    <rect x="-180" y="-206" width="360" height="34" rx="6" fill="#ffc83d" ${ol()}/>
    <text x="0" y="-182" text-anchor="middle" font-size="21" font-weight="900" fill="#2a2550" letter-spacing="2">HYPNOSIS ACADEMY</text>
    ${[-110, 110].map(x => `<circle cx="${x}" cy="-108" r="44" fill="#2a2550"/><g class="tspin" style="transform-origin:${x}px -108px">${swirlEye(x, -108, 38, "classic", "g")}</g>`).join("")}
    <path d="M-36,0 V-92 A36,36 0 0 1 36,-92 V0Z" fill="#3a2080" ${ol()}/><path d="M0,-128 V0" stroke="#2a2550" stroke-width="3"/>
    <circle cx="-10" cy="-50" r="4" fill="#ffc83d"/><circle cx="10" cy="-50" r="4" fill="#ffc83d"/>`;
};
// The Wedding Chapel: white walls, a pointed roof and steeple with a golden bell, a round heart window and a pink door.
BUILDING_ART.chapel = () => {
  const wall = bc("chapel", "wall", "#fdf8f2"), roof = bc("chapel", "roof", "#e86a92");
  return `<rect x="-34" y="-330" width="68" height="120" fill="${wall}" ${ol()}/><path d="M-46,-330 L0,-410 L46,-330Z" fill="${roof}" ${ol()}/>
    <path d="M0,-410 v-6" stroke="#c99a1f" stroke-width="5"/><path d="M0,-414 C-18,-428 -16,-446 0,-436 C16,-446 18,-428 0,-414Z" fill="#ffc83d" stroke="#c99a1f" stroke-width="3"/>
    <path d="M-16,-262 V-292 A16,16 0 0 1 16,-292 V-262Z" fill="#2a2550"/><path d="M0,-298 q-12,0 -12,18 h24 q0,-18 -12,-18Z" fill="#ffc83d" stroke="#c99a1f" stroke-width="2"/>
    <path d="M-150,-200 L0,-300 L150,-200Z" fill="${roof}" ${ol()}/>
    <rect x="-136" y="-200" width="272" height="200" fill="${wall}" ${ol()}/>
    <circle cx="0" cy="-232" r="22" fill="#fff" ${ol(undefined, 3)}/><path d="M0,-222 C-14,-232 -12,-246 0,-240 C12,-246 14,-232 0,-222Z" fill="#ff5c8a"/>
    ${[-92, 92].map(x => `<path d="M${x - 22},-70 V-140 A22,22 0 0 1 ${x + 22},-140 V-70Z" fill="#bfe6f6" ${ol(undefined, 3)}/><path d="M${x},-162 V-70 M${x - 22},-125 h44 M${x - 22},-95 h44" stroke="#2a2550" stroke-width="2.5"/>
      <path d="M${x - 26},-70 h52" stroke="#2a2550" stroke-width="5"/>${bits(3, i => `<circle cx="${x - 16 + i * 16}" cy="-64" r="6" fill="${["#ff8fb8", "#fff", "#ffd54a"][i]}" stroke="#d45a8a" stroke-width="1.5"/>`)}`).join("")}
    <path d="M-40,0 V-110 A40,40 0 0 1 40,-110 V0Z" fill="#ff8fb8" ${ol()}/><path d="M0,-150 V0" stroke="#2a2550" stroke-width="3"/>
    <path d="M0,-118 C-10,-126 -8,-136 0,-131 C8,-136 10,-126 0,-118Z" fill="#fff"/><circle cx="-10" cy="-56" r="4" fill="#ffc83d"/><circle cx="10" cy="-56" r="4" fill="#ffc83d"/>`;
};
// The Rocket Ship: the player's own rocket (rocket.js, as customised inside) on a launch pad, with a red launch
// tower beside it and a little mission-control hut in front, whose door is the way in.
// The Town Hall: townplan.js's drawing in the building's chosen colours, flying the town's flag (flag.js).
BUILDING_ART.hall = () => DECOR_ART.townhall().replace('fill="#efe6d2"', `fill="${bc("hall", "wall", "#efe6d2")}"`).replace('L190,-230Z" fill="#d9cdb2"', `L190,-230Z" fill="${bc("hall", "roof", "#d9cdb2")}"`);
// The cinema: townplan.js's everyday drawing, in the building's chosen colours.
BUILDING_ART.cinema = () => DECOR_ART.cinema().replace('fill="#3a2a5a"', `fill="${bc("cinema", "wall", "#3a2a5a")}"`).replace('rx="10" fill="#e04848"', `rx="10" fill="${bc("cinema", "roof", "#e04848")}"`);
BUILDING_ART.rocket = () => {
  const wall = bc("rocket", "wall", "#eef0f4"), roof = bc("rocket", "roof", "#3f7be0");
  const lattice = Array.from({ length: 11 }, (_, i) => `<path d="M-150,${-560 + i * 46} L-118,${-514 + i * 46} M-118,${-560 + i * 46} L-150,${-514 + i * 46}" stroke="#a82e2e" stroke-width="4"/>`).join("");
  return `<ellipse cx="0" cy="-30" rx="170" ry="26" fill="#8d96a6" ${ol()}/>
    <rect x="-150" y="-560" width="32" height="530" fill="none" stroke="#e04848" stroke-width="6"/>${lattice}
    <path d="M-118,-440 H-80 M-118,-300 H-80" stroke="#e04848" stroke-width="6"/><circle cx="-134" cy="-570" r="8" fill="#ff5c5c" ${ol(undefined, 2)}/>
    ${nest(rocketArt(save.rocket.look), -132, -600, 264, 528)}
    <rect x="-80" y="-92" width="160" height="92" rx="6" fill="${wall}" ${ol()}/><path d="M-92,-92 Q0,-130 92,-92Z" fill="${roof}" ${ol()}/>
    <rect x="-66" y="-52" width="30" height="24" rx="3" fill="#9fd8f0" ${ol(undefined, 3)}/><rect x="36" y="-52" width="30" height="24" rx="3" fill="#9fd8f0" ${ol(undefined, 3)}/>
    ${doorArt(36, 56, roof)}`;
};
BUILDING_ART.lab = () => {
  const wall = bc("lab", "wall", "#eef4f6"), trim = bc("lab", "roof", "#2ec4b6");
  return `<path d="M-90,-232 A90,70 0 0 1 90,-232Z" fill="#bfe6f6" ${ol()}/><path d="M-60,-268 A62,46 0 0 1 10,-298" fill="none" stroke="#fff" stroke-width="6" opacity=".7"/>
    <path d="M0,-302 v-16" ${ol()}/><circle cx="0" cy="-322" r="6" fill="${trim}" ${ol(undefined, 3)}/>
    <rect x="-170" y="-232" width="340" height="232" fill="${wall}" ${ol()}/>
    <rect x="-182" y="-244" width="364" height="22" rx="4" fill="${trim}" ${ol()}/>
    <text x="0" y="-198" text-anchor="middle" font-size="19" font-weight="900" fill="#2a2550" letter-spacing="1">BIOMEDICAL RESEARCH</text>
    <text x="0" y="-176" text-anchor="middle" font-size="15" font-weight="800" fill="${trim}" letter-spacing="4">INSTITUTE</text>
    ${helixArt(-128, -304, 56, 13, 1.25, trim, "#7ab8ff", "#ff8fb8", 3.5)}
    <rect x="-150" y="-158" width="110" height="112" rx="8" fill="#123a3a" ${ol()}/><rect x="-142" y="-150" width="94" height="96" rx="6" fill="#2ee6c5" opacity=".35"/>
    ${nest(critterArt({ ...DEFAULT, chead: "axolotl", cbody: "segments", clegs: "tentacles", ctail: "lightning", cwings: "butterfly", ccol: "teal", ccol2: "pink", cpattern: "spots" }), -150, -150, 110, 100)}
    ${bits(5, i => `<circle cx="${-130 + i * 18}" cy="${-62 - (i % 3) * 22}" r="${3 + (i % 2) * 2}" fill="#fff" opacity=".6"/>`)}
    <rect x="40" y="-158" width="110" height="112" fill="#cfeefa" ${ol()}/><path d="M95,-158 v112 M40,-102 h110" stroke="#2a2550" stroke-width="3"/>
    <rect x="-32" y="-128" width="64" height="128" fill="#bfe6f6" ${ol()}/><path d="M0,-128 v128" stroke="#2a2550" stroke-width="3"/>
    <rect x="-24" y="-150" width="48" height="16" rx="4" fill="${trim}" ${ol(undefined, 3)}/><path d="M-6,-142 h12 M0,-148 v12" stroke="#fff" stroke-width="3"/>`;
};
// The two shops share a drawing: walls, a striped awning (a and b), a sign, two windows and a door.
function shopArt(a, b, door, wall, shown) {
  const awning = Array.from({ length: 7 }, (_, i) => `<rect x="${-140 + i * 40}" y="-156" width="40" height="34" fill="${i % 2 ? b : a}"/><circle cx="${-120 + i * 40}" cy="-122" r="20" fill="${i % 2 ? b : a}"/>`).join("");
  return `<rect x="-140" y="-210" width="280" height="210" fill="${wall}" ${ol()}/>
    <rect x="-152" y="-226" width="304" height="22" rx="4" fill="#3a3f8f" ${ol()}/>
    <rect x="-130" y="-120" width="100" height="92" fill="#cfeefa" ${ol()}/><rect x="30" y="-120" width="100" height="92" fill="#cfeefa" ${ol()}/>
    <svg x="-130" y="-120" width="100" height="92" overflow="hidden"><g transform="translate(130 120)">${shown[0]}</g></svg>
    <svg x="30" y="-120" width="100" height="92" overflow="hidden"><g transform="translate(-30 120)">${shown[1]}</g></svg>
    <g>${awning}</g><path d="M-140,-156 h280" stroke="#2a2550" stroke-width="4"/>
    <rect x="-22" y="-104" width="44" height="104" rx="4" fill="${door}" ${ol()}/><circle cx="12" cy="-52" r="4" fill="#2a2550"/>`;
}
// A "coming soon" sign and some road cones, for buildings that aren't open yet.
const soonArt = x => `<g transform="translate(${x} 10)"><rect x="-4" y="-70" width="8" height="70" fill="#8a5a36"/>
  <rect x="-90" y="-108" width="180" height="44" rx="8" fill="#ffd54a" ${ol()}/><text x="0" y="-79" text-anchor="middle" font-size="20" font-weight="800" fill="#2a2550">Coming soon!</text></g>
  ${[-90, -60].map(cx => `<g transform="translate(${x + cx} 14)"><polygon points="-10,0 10,0 4,-30 -4,-30" fill="#ff7a1a" ${ol("#2a2550", 2)}/><rect x="-7" y="-18" width="14" height="5" fill="#fff"/></g>`).join("")}`;


// Back to front: the ground and water, the roads, then everything that stands up (trees, buildings, lamps, secrets)
// in order of how far down the map it stands, the woods' magic, the buildings' name tags, and the time of day on top.
function townArt() {
  const T = SEASONS[save.town.season], P = PATHS[save.town.paths], F = save.town.f, L = townLayout();
  const label = b => `<g transform="translate(0 56)"><rect x="${-b.name.length * 7.5 - 26}" y="-22" width="${b.name.length * 15 + 52}" height="40" rx="20" fill="#1b1848" opacity=".88"/>
    <text x="0" y="6" text-anchor="middle" font-size="22" font-weight="800" fill="#fff">${b.icon} ${b.name}</text></g>`;
  const standing = [
    ...L.trees.map(t => [t[1], treeArt(t, T)]),
    ...BUILDINGS.map(b => { const [w, , , top] = BSHAPE[b.id];
      return [b.y, `<g transform="translate(${b.x} ${b.y})"><g class="bld${b.soon ? " soon" : ""}${townEdit && townSel === b.id ? " picked" : ""}${quest?.q === "jolly" && b.id === "toys" ? " qglow" : ""}" data-b="${b.id}">
      <ellipse cx="0" cy="4" rx="${w + 40}" ry="26" fill="#0002"/>${BUILDING_ART[b.id]()}${extraArt(b.id)}${b.soon ? soonArt(150) : ""}
      <rect x="${-w - 30}" y="${top - 20}" width="${2 * w + 60}" height="${-top + 90}" fill="transparent"/></g></g>`]; }),
    ...questBuildings().map(b => { const [w, h] = QUEST_SIZE[b.id];   // the quest's own building, while the quest is on (castle.js)
      return [b.y, `<g transform="translate(${b.x} ${b.y})"><g class="bld qbld" data-b="${b.id}"><ellipse cx="0" cy="4" rx="${w + 30}" ry="28" fill="#0003"/>${QUEST_ART[b.id]()}<rect x="${-w - 20}" y="${-h - 20}" width="${2 * w + 40}" height="${h + 100}" fill="transparent"/></g></g>`]; }),
    ...DECOR.map(d => [d.y, decorArt(d)]),
    ...(F.lamps === "none" ? [] : L.lamps.map(([x, y]) => [y, lampArt(x, y, F.lamps)])),
    ...(F.woods === "mushrooms" || F.woods === "all" ? L.glow.map(g => [g[1], shroom(g)]) : []),
    ...SECRETS.map(s => [s.z || s.y, secretArt(s)]),
    [SQUARE[1] + 40, squareMiddle(F.square, T)],
    mapSign("town"),   // mapsign.js, as on every map
  ].sort((a, b) => a[0] - b[0]).map(x => x[1]).join("");
  const labels = [...BUILDINGS, ...questBuildings()].map(b => `<g transform="translate(${b.x} ${b.y})" pointer-events="none" class="maplab">${label(b)}</g>`).join("");
  return `<svg id="worldart" viewBox="0 0 ${TOWN_W} ${TOWN_H}" width="${TOWN_W}" height="${TOWN_H}" style="display:block">
    <rect width="${TOWN_W}" height="${TOWN_H}" fill="${T.ground}"/>
    ${Array.from({ length: 300 }, (_, i) => `<ellipse cx="${(i * 557) % TOWN_W}" cy="${(i * 331) % TOWN_H}" rx="${90 + (i * 37) % 120}" ry="${50 + (i * 23) % 60}" fill="${T.blot}" opacity=".5"/>`).join("")}
    ${groundArt(T)}
    ${roadsArt(P)}
    ${standing}
    ${woodsMagic(F.woods)}
    ${labels}
    ${timeArt(save.town.time)}
  </svg>`;
}

// keep: redraw without moving the map (after a change while customising).
function drawTown(keep) {
  if (world === "space") return drawSpace(keep);
  if (world === "monster") return drawMonsterWorld(keep);
  if (world === "pole") return drawPole(keep);   // northpole.js
  if (world === "ocean") return drawOcean(keep);   // ocean.js
  $("town").classList.remove("inspace", "inmonster", "inpole", "inocean"); $("townEditBtn").textContent = "🎨 Customise town";
  $("townmap").style.setProperty("--ground", (SEASONS[save.town.season] || SEASONS.summer).ground);
  const xmas = !!SEASONS[save.town.season]?.xmas; $("town").classList.toggle("xmas", xmas); if (xmas) $("mwweather").className = "mww-xsnow";   // snow falling (towncustom.js)
  document.querySelector(".townhint").textContent = "Tap a building to go in. Drag to look around the town.";
  const el = $("townmap"), z = +document.documentElement.style.zoom || 1, sl = el.scrollLeft, st = el.scrollTop;
  el.style.height = Math.max(300, innerHeight / z - document.querySelector("header").offsetHeight) + "px";
  el.innerHTML = townArt() + (townEdit && townSel ? buildingPopup(townSel) : "");
  $("town").classList.toggle("editing", townEdit);
  $("town").classList.toggle("popopen", townEdit && !!townSel);   // the map panel steps aside while a building's pop-up is open
  $("townpanel").innerHTML = townEdit ? townPanel() : "";
  { const all = found().length === SECRETS.length;   // all found: a gold trophy badge
    $("secrets").classList.toggle("done", all);
    $("secrets").innerHTML = `${all ? "🏆" : "🔍"} ${found().length} / ${SECRETS.length} secrets found${all ? "!" : ""}`; }
  if (keep) { el.scrollLeft = sl; el.scrollTop = st; return; }
  const b = [...BUILDINGS, ...QUEST_BUILDINGS].find(b => b.id === (lastBuilding || "house"));
  const fx = b.x, fy = b.y - 150;
  el.scrollLeft = fx - el.clientWidth / 2; el.scrollTop = fy - el.clientHeight / 2;
}
addEventListener("resize", () => { if (area === "Town") drawTown(); });
// Inside a building: the way back to town, and where you are.
const townNav = () => { const b = buildingOf(area);
  return `<button class="area tohome${townLocked() ? " locked" : ""}" data-town="1">${SPACE_BUILDINGS.includes(b) ? "🌌 Space" : MONSTER_BUILDINGS.includes(b) || b === RAMP_PLACE ? "👹 " + esc(mwName()) : POLE_BUILDINGS.includes(b) ? "🎄 North Pole" : OCEAN_BUILDINGS.includes(b) ? "🌊 Ocean" : townLocked() ? "🔒 Town" : "🗺️ Town"}</button><span class="bldname">${b ? b.icon + " " + esc(b.name) : area}</span>`; };
function enterBuilding(id) {
  const b = allBuildings().find(b => b.id === id);
  if (id === "poledoor") return poleHome();   // from the North Pole back to the Toy Shop (northpole.js)
  // Your rocket, parked in space: asks first, so a stray tap doesn't fly you home.
  if (b.id === "ship") return ask("Fly home in your rocket?", "🚀 Fly home", "Stay in space").then(yes => yes && flyHome());
  if (b.soon) return remark(`${b.icon} The ${b.name} is still being built. Coming soon!`, 2600);
  if (SPACE_BUILDINGS.includes(b)) lastSpace = id; else if (MONSTER_BUILDINGS.includes(b)) lastMonster = id; else if (POLE_BUILDINGS.includes(b)) lastPole = id; else if (OCEAN_BUILDINGS.includes(b)) lastOcean = id; else lastBuilding = id;
  area = b.area; tab = "";
  render();
  scrollTo(0, 0);
}
// Dragging the map moves it; a tap (no real movement) on a building goes in.
let townDrag = null;
$("townmap").addEventListener("pointerdown", e => {
  const el = $("townmap");
  townDrag = { x: e.clientX, y: e.clientY, sl: el.scrollLeft, st: el.scrollTop, moved: false, b: e.target.closest("[data-b]")?.dataset.b,
    d: e.target.closest("[data-d]")?.dataset.d, sp: e.target.closest("[data-sp]")?.dataset.sp, s: e.target.closest("[data-secret]")?.dataset.secret };
  try { el.setPointerCapture(e.pointerId); } catch (err) {}
});
$("townmap").addEventListener("pointermove", e => {
  if (!townDrag) return;
  const el = $("townmap"), z = +document.documentElement.style.zoom || 1, dx = (e.clientX - townDrag.x) / z, dy = (e.clientY - townDrag.y) / z;
  if (Math.hypot(dx, dy) > 6) townDrag.moved = true;
  if (townDrag.moved) { el.scrollLeft = townDrag.sl - dx; el.scrollTop = townDrag.st - dy; el.classList.add("dragging"); }
});
$("townmap").addEventListener("pointerup", () => {
  const d = townDrag; townDrag = null; $("townmap").classList.remove("dragging");
  // While customising the town, a tap on a building opens its pop-up instead of going in; a tap elsewhere closes it.
  if (d && !d.moved && townEdit) pickBuilding(d.b || null);
  else if (d && !d.moved && d.b) enterBuilding(d.b);
  else if (d && !d.moved && d.s) findSecret(d.s);       // a secret (townplan.js)
  else if (d && !d.moved && d.sp) spaceTap(d.sp);       // a planet, a comet... (space.js)
  else if (d && !d.moved && d.d) tapDecor(d.d);         // a building you can't go into says something
});
