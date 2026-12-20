// The Crown Monolith, a building in the Monster Dimension (monsterworld.js): make a crown or another artefact (MO_KINDS),
// fill its slots with crystals of the seven elements (MO_EL), and let the power out. The two elements used most decide
// which power it is (MO_POWERS): one for each element, one for each pair, and a secret one for all seven at once.
// save.relic is the artefact being made (like the Space Beast: own/start in game.js's kind()), save.relics the saved ones,
// save.monolith = { who: the id of the saved person trying it on (null: on its stand), found: [powers] }.
// An artefact is drawn on a 400 × 400 board. The names here start with mo or MO.
const MO_SLOTS = ["g1", "g2", "g3", "g4", "g5", "g6", "g7"];
const MO_START = { kind: "crown", shape: "1", metal: "gold", cut: "point", mark: "none", extra: "none", aura: "glow", ...Object.fromEntries(MO_SLOTS.map(g => [g, "none"])) };
save.relics = save.relics || [];
save.relic = { ...MO_START, ...save.relic };
save.monolith = { who: null, found: [], ...save.monolith };
if (save.editingRelic === undefined) save.editingRelic = -1;
const moo = (w = 6, c = "#0c0814") => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

// --- The choices ----------------------------------------------------------------------------------------------------
// The elements: name, picture, colour, darker colour, and the shape of its bits when the power comes out (style.css).
const MO_EL = { fire: ["Fire", "🔥", "#ff7a2a", "#c22a10", "gbp-fire"], water: ["Water", "💧", "#4ab4ff", "#1a5fc8", "gbp-slime"], bolt: ["Lightning", "⚡", "#ffe83a", "#d89a10", "gbp-bolt"], dark: ["Darkness", "🌑", "#8a3cf0", "#2a0c5c", "gbp-mist"],
  light: ["Light", "✨", "#fffbe0", "#e8cf7a", "mop-light"], earth: ["Earth", "🌿", "#6fd04a", "#2c7a2a", "mop-earth"], time: ["Time", "⏳", "#3fe8d0", "#127a78", "mop-time"] };
const MO_METAL = { gold: ["#ffc93a", "Gold"], silver: ["#cfd8e6", "Silver"], bronze: ["#c47a3c", "Bronze"], obsidian: ["#4a4266", "Obsidian"], ice: ["#a8e0f4", "Solid ice"], ruby: ["#c8303f", "Ruby"], jade: ["#46a878", "Jade"], moon: ["#b9a6ff", "Moonstone"] };
// Crystal shapes, about (0, 0), 20 across the middle.
const MO_CUT = {
  point: ["Pointed", (c, d) => `<path d="M0,-28 L15,-12 L13,14 L0,26 L-13,14 L-15,-12Z" fill="${c}" ${moo(4)}/><path d="M0,-28 L-4,-8 L0,26 L-13,14 L-15,-12Z" fill="#fff" opacity=".42"/><path d="M0,-28 L5,-8 L0,26 L13,14 L15,-12Z" fill="${d}" opacity=".5"/>`],
  orb: ["Round", (c, d) => `<circle r="20" fill="${c}" ${moo(4)}/><path d="M-14,10 A18,18 0 0 0 16,8 A22,22 0 0 1 -14,10Z" fill="${d}" opacity=".7"/><ellipse cx="-7" cy="-9" rx="6" ry="4.5" fill="#fff" opacity=".85" transform="rotate(-35 -7 -9)"/>`],
  diamond: ["Diamond", (c, d) => `<path d="M-13,-17 H13 L24,-4 L0,24 L-24,-4Z" fill="${c}" ${moo(4)}/><path d="M-24,-4 H24 L0,24Z" fill="${d}" opacity=".45"/><path d="M-13,-17 L-8,-4 L0,-17 L8,-4 L13,-17 M-8,-4 L0,24 L8,-4" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/>`],
  star: ["Star", (c, d) => `<path d="M0,-26 L7,-9 L25,-8 L11,4 L16,22 L0,12 L-16,22 L-11,4 L-25,-8 L-7,-9Z" fill="${c}" ${moo(4)}/><path d="M0,-26 L0,12 L-16,22 L-11,4 L-25,-8 L-7,-9Z" fill="#fff" opacity=".3"/><circle r="5" fill="${d}" opacity=".5"/>`],
  heart: ["Heart", (c, d) => `<path d="M0,22 L-20,0 A12,12 0 0 1 0,-14 A12,12 0 0 1 20,0Z" fill="${c}" ${moo(4)}/><path d="M0,22 L20,0 A12,12 0 0 0 12,-16 Q14,2 0,22Z" fill="${d}" opacity=".45"/><ellipse cx="-9" cy="-7" rx="5" ry="3.5" fill="#fff" opacity=".85" transform="rotate(-35 -9 -7)"/>`],
  eye: ["Dragon's eye", (c, d) => `<path d="M-26,0 Q0,-30 26,0 Q0,30 -26,0Z" fill="${c}" ${moo(4)}/><path d="M-16,4 Q0,22 18,3 Q0,28 -16,4Z" fill="${d}" opacity=".7"/><ellipse rx="4.5" ry="14" fill="#0c0814"/><circle cx="-8" cy="-7" r="3.5" fill="#fff"/>`],
};
// The kinds of artefact. mid: the middle of the part things wrap round, and half its width; on: where it goes on a person,
// as an SVG transform onto personArt's 600 × 720 board (held: it goes behind their head; hand: the hand is drawn back over it, at x). Each of the three
// shapes: its outline d (filled with the metal), what's under and over it, and its slots [x, y, size].
const moGrip = (y, h, c) => `<rect x="187" y="${y}" width="26" height="${h}" rx="6" fill="#4a2f3a" ${moo()}/>${Array.from({ length: Math.round(h / 15) - 1 }, (_, i) => `<path d="M189,${y + 12 + i * 15} L211,${y + 6 + i * 15}" stroke="${c}" stroke-width="4"/>`).join("")}`;
const moHilt = c => `<path d="M100,262 Q200,286 300,262 L306,292 Q200,318 94,292Z" fill="${shade(c, .85)}" ${moo()}/>${moGrip(306, 54, c)}<circle cx="200" cy="374" r="21" fill="${c}" ${moo()}/>`;
const moPole = c => `<rect x="188" y="140" width="24" height="256" rx="8" fill="#4a3346" ${moo()}/>${[204, 250, 296, 342, 382].map(y => `<rect x="182" y="${y}" width="36" height="11" rx="5" fill="${c}" ${moo(4)}/>`).join("")}`;
const moChain = c => `<path d="M200,156 Q40,120 78,8 M200,156 Q360,120 322,8" fill="none" ${moo(17)}/><path d="M200,156 Q40,120 78,8 M200,156 Q360,120 322,8" fill="none" stroke="${c}" stroke-width="9" stroke-dasharray="13 6" stroke-linecap="butt"/>`;
const moRim = (d, c, k = .84) => `<g transform="translate(200 200) scale(${k}) translate(-200 -200)"><path d="${d}" fill="none" stroke="${shade(c, .58)}" stroke-width="8" stroke-linejoin="round"/></g>`;
const MO_SHIELD = ["M200,30 Q270,64 346,58 Q354,250 200,372 Q46,250 54,58 Q130,64 200,30Z", "M200,34 A166,166 0 1 1 199.9,34Z", "M200,66 L238,26 L256,74 Q310,72 366,36 Q350,108 370,168 Q330,180 324,228 Q290,232 272,282 Q230,302 200,378 Q170,302 128,282 Q110,232 76,228 Q70,180 30,168 Q50,108 34,36 Q90,72 144,74 L162,26Z"];
const MO_KINDS = {
  crown: { name: "Crown", mid: [200, 312, 150], on: "translate(300 122) scale(.6) translate(-200 -336)", shapes: {
    1: { name: "Royal", d: "M62,342 L50,150 L105,238 L130,112 L168,228 L200,80 L232,228 L270,112 L295,238 L350,150 L338,342 Q200,370 62,342Z", slots: [[50, 138, 19], [130, 98, 20], [200, 62, 24], [270, 98, 20], [350, 138, 19], [142, 324, 16], [258, 324, 16]],
      under: c => `<path d="M60,304 L84,206 Q200,176 316,206 L340,304Z" fill="${shade(c, .45)}" ${moo()}/>`, over: c => `<path d="M60,292 Q200,320 340,292" fill="none" stroke="${shade(c, .58)}" stroke-width="7"/>` },
    2: { name: "Wild spikes", d: "M58,346 L22,166 Q70,196 92,258 L84,88 Q128,150 146,242 L200,32 L254,242 Q272,150 316,88 L308,258 Q330,196 378,166 L342,346 Q200,374 58,346Z", slots: [[82, 314, 15], [120, 322, 16], [160, 326, 17], [200, 328, 20], [240, 326, 17], [280, 322, 16], [318, 314, 15]],
      under: c => `<path d="M56,306 L80,220 Q200,190 320,220 L344,306Z" fill="${shade(c, .45)}" ${moo()}/>`, over: c => `<path d="M48,288 Q200,316 352,288" fill="none" stroke="${shade(c, .58)}" stroke-width="7"/><path d="M200,70 V250 M98,130 L116,252 M302,130 L284,252" stroke="${shade(c, 1.3)}" stroke-width="5" stroke-linecap="round" opacity=".7"/>` },
    3: { name: "Emperor", d: "M62,272 Q200,296 338,272 L334,344 Q200,370 66,344Z", slots: [[200, 76, 27], [92, 184, 17], [308, 184, 17], [200, 186, 18], [112, 318, 17], [200, 326, 21], [288, 318, 17]],
      under: () => `<path d="M72,284 Q50,120 200,112 Q350,120 328,284Z" fill="#7a1a3c" ${moo()}/><path d="M120,262 Q110,170 160,130 M280,262 Q290,170 240,130" stroke="#a83a5c" stroke-width="7" fill="none" stroke-linecap="round"/>`,
      over: c => { const a = "M78,280 Q58,130 200,114 Q342,130 322,280 M200,114 V284"; return `<path d="${a}" fill="none" ${moo(31)}/><path d="${a}" fill="none" stroke="${c}" stroke-width="20" stroke-linecap="round"/><path d="M64,290 Q200,314 336,290" fill="none" stroke="${shade(c, .58)}" stroke-width="6"/>`; } } } },
  sword: { name: "Sword", mid: [200, 284, 100], on: "translate(198 500) rotate(-12) scale(1.05) translate(-200 -332)", held: true, hand: 197, shapes: {
    1: { name: "Hero's blade", d: "M174,272 V76 L200,20 L226,76 V272Z", slots: [[200, 286, 21], [110, 278, 14], [290, 278, 14], [200, 220, 12], [200, 374, 14]], over: c => `<path d="M200,66 V196" stroke="${shade(c, .6)}" stroke-width="8" stroke-linecap="round"/>${moHilt(c)}` },
    2: { name: "Flame blade", d: "M174,272 Q152,238 176,206 Q198,176 172,146 Q152,110 180,74 L206,16 L224,74 Q248,110 228,146 Q204,176 228,206 Q250,238 226,272Z", slots: [[200, 286, 21], [110, 278, 14], [290, 278, 14], [200, 224, 12], [200, 374, 14]], over: c => `<path d="M202,64 Q220,110 204,144 Q186,172 200,196" stroke="${shade(c, .6)}" stroke-width="7" fill="none" stroke-linecap="round"/>${moHilt(c)}` },
    3: { name: "Jagged blade", d: "M168,272 V206 L136,186 L168,170 V128 L136,108 L168,92 V66 L200,18 L232,66 V92 L264,108 L232,128 V170 L264,186 L232,206 V272Z", slots: [[200, 286, 21], [110, 278, 14], [290, 278, 14], [200, 150, 17], [200, 374, 14]], over: c => `<path d="M200,52 V108 M200,192 V240" stroke="${shade(c, .6)}" stroke-width="8" stroke-linecap="round"/>${moHilt(c)}` } } },
  shield: { name: "Shield", mid: [200, 210, 160], on: "translate(408 486) scale(.62) translate(-200 -200)", held: true, shapes: {
    1: { name: "Knight's", d: MO_SHIELD[0], slots: [[200, 190, 38], [110, 112, 19], [290, 112, 19], [134, 244, 18], [266, 244, 18]], over: c => moRim(MO_SHIELD[0], c) },
    2: { name: "Round", d: MO_SHIELD[1], slots: [[200, 200, 40], [112, 112, 19], [288, 112, 19], [112, 288, 19], [288, 288, 19]], over: c => moRim(MO_SHIELD[1], c) + `<circle cx="200" cy="200" r="66" fill="none" stroke="${shade(c, .58)}" stroke-width="8"/>` },
    3: { name: "Bat", d: MO_SHIELD[2], slots: [[200, 190, 36], [112, 124, 19], [288, 124, 19], [150, 238, 16], [250, 238, 16]], over: c => moRim(MO_SHIELD[2], c, .85) } } },
  staff: { name: "Staff", mid: [200, 170, 90], on: "translate(198 500) rotate(-17) scale(1.22) translate(-200 -268)", held: true, hand: 197, shapes: {
    1: { name: "Claw", d: "M186,184 Q88,160 90,66 Q96,34 130,14 Q122,68 148,104 Q170,130 200,130 Q230,130 252,104 Q278,68 270,14 Q304,34 310,66 Q312,160 214,184Z", slots: [[200, 74, 34], [114, 108, 13], [286, 108, 13], [200, 158, 14]], under: moPole },
    2: { name: "Moon", d: "M200,176 Q96,164 100,84 Q108,18 186,8 Q138,48 156,96 Q182,138 240,122 Q282,108 292,64 Q314,150 200,176Z", slots: [[210, 70, 30], [122, 104, 13], [204, 150, 13], [276, 126, 12]], under: moPole },
    3: { name: "Sun", d: "M200,0 L222,44 L268,26 L254,72 L300,92 L256,116 L270,164 L222,146 L200,190 L178,146 L130,164 L144,116 L100,92 L146,72 L132,26 L178,44Z", slots: [[200, 95, 34], [200, 230, 14], [200, 276, 14], [200, 322, 14]], under: moPole, after: true } } },
  amulet: { name: "Amulet", mid: [200, 256, 112], on: "translate(300 352) scale(.5) translate(-200 -60)", shapes: {
    1: { name: "Moon disc", d: "M200,144 A112,112 0 1 1 199.9,144Z", slots: [[200, 256, 42], [200, 172, 14], [128, 298, 14], [272, 298, 14]], under: moChain, over: c => `<circle cx="200" cy="256" r="62" fill="none" stroke="${shade(c, .58)}" stroke-width="7"/>` },
    2: { name: "All-seeing", d: "M46,252 Q124,148 200,146 Q276,148 354,252 Q276,356 200,358 Q124,356 46,252Z", slots: [[200, 252, 46], [92, 252, 14], [308, 252, 14], [200, 334, 13]], under: moChain, over: c => `<path d="M86,224 Q200,120 314,224" fill="none" stroke="${shade(c, .58)}" stroke-width="7"/>` },
    3: { name: "Pyramid", d: "M200,388 L70,170 Q200,124 330,170Z", slots: [[200, 232, 38], [110, 188, 14], [290, 188, 14], [200, 338, 16]], under: moChain, over: c => `<path d="M200,360 L98,186 Q200,152 302,186Z" fill="none" stroke="${shade(c, .58)}" stroke-width="6"/>` } } },
  goblet: { name: "Goblet", mid: [200, 150, 115], on: "translate(402 500) scale(.5) translate(-200 -262)", held: true, hand: 403, shapes: {
    1: { name: "Feast cup", d: "M94,62 H306 Q304,198 220,224 V298 Q280,308 290,354 H110 Q120,308 180,298 V224 Q96,198 94,62Z", slots: [[200, 136, 28], [136, 122, 14], [264, 122, 14], [200, 330, 14]],
      under: c => `<path d="M100,90 Q30,80 44,134 Q60,180 124,176 M300,90 Q370,80 356,134 Q340,180 276,176" fill="none" ${moo(25)}/><path d="M100,90 Q30,80 44,134 Q60,180 124,176 M300,90 Q370,80 356,134 Q340,180 276,176" fill="none" stroke="${c}" stroke-width="13" stroke-linecap="round"/>`, over: () => moBrew(200, 62, 106) },
    2: { name: "Skull cup", d: "M88,84 H312 Q330,184 280,208 L270,246 H218 V306 Q278,314 288,354 H112 Q122,314 182,306 V246 H130 L120,208 Q70,184 88,84Z", slots: [[148, 142, 27], [252, 142, 27], [200, 330, 14]], over: c => `${moBrew(200, 84, 112)}<path d="M200,168 l-11,22 h22Z" fill="#0c0814"/><path d="M148,220 V244 M174,222 V246 M200,222 V246 M226,222 V246 M252,220 V244 M130,218 H270" stroke="#0c0814" stroke-width="6" stroke-linecap="round"/><path d="M110,116 Q146,94 180,118 M290,116 Q254,94 220,118" stroke="${shade(c, .58)}" stroke-width="7" fill="none" stroke-linecap="round"/>` },
    3: { name: "Cauldron", d: "M76,108 H324 Q356,252 272,312 L290,356 H256 L240,324 H160 L144,356 H110 L128,312 Q44,252 76,108Z", slots: [[200, 214, 36], [126, 194, 17], [274, 194, 17], [200, 290, 13]], over: () => moBrew(200, 108, 126) } } },
};
// Something bubbling in the top of a goblet.
const moBrew = (x, y, r) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="20" fill="#2c5a1c" ${moo()}/><ellipse cx="${x}" cy="${y + 2}" rx="${r - 14}" ry="11" fill="#8dff5c"/>${[[-44, -8, 13], [8, -14, 17], [52, -6, 11]].map(([a, b, q]) => `<circle cx="${x + a}" cy="${y + b}" r="${q}" fill="#b8ff8a" ${moo(4)}/><circle cx="${x + a - q * .3}" cy="${y + b - q * .3}" r="${q * .25}" fill="#fff"/>`).join("")}`;
// What's carved in the metal: a 46 × 46 tile.
const MO_MARK = { none: ["Plain", ""], runes: ["Old runes", "M10,8 V30 M10,8 L20,18 L10,24 M32,14 L40,24 L32,34 L24,24Z"], scales: ["Dragon scales", "M0,0 Q11,20 23,0 Q34,20 46,0 M-11,23 Q0,43 11,23 Q23,43 34,23 Q46,43 57,23"], swirls: ["Swirls", "M8,24 q0,-14 13,-14 q12,0 12,11 q0,9 -9,9 q-7,0 -7,-7 M36,40 q6,0 6,-7"], stars: ["Stars", "M23,7 V31 M11,19 H35 M15,11 L31,27 M31,11 L15,27"], cracks: ["Cracks", "M0,10 L14,18 L10,32 L24,46 M14,18 L34,10 L46,20 M34,10 L30,0"], waves: ["Waves", "M0,12 q11,-12 23,0 t23,0 M0,35 q11,-12 23,0 t23,0"] };
// Things added to it: [name, drawn behind, drawn in front], round mid (x, y, half the width).
const moTwo = (x, y, s) => `<g transform="translate(${x} ${y})">${s}</g><g transform="translate(${400 - x} ${y}) scale(-1 1)">${s}</g>`;
const MO_EXTRA = {
  none: ["Nothing", () => "", () => ""],
  wings: ["Bat wings", ([x, y, w]) => moTwo(x + w - 14, y - 10, `<path d="M-6,34 Q20,-92 132,-118 Q118,-82 136,-48 Q100,-52 98,-10 Q62,-20 44,24 Q20,18 4,50Z" fill="#4a2a6a" ${moo()}/><path d="M0,30 Q40,-60 132,-118 M6,26 Q50,-40 136,-48 M10,30 Q50,-8 98,-10" stroke="#7a52a8" stroke-width="6" fill="none" stroke-linecap="round"/>`), () => ""],
  feathers: ["Feather wings", ([x, y, w]) => moTwo(x + w - 14, y - 4, [[-64, 1.15], [-40, 1.1], [-16, 1], [8, .84]].map(([a, k]) => `<path d="M-6,-16 Q60,-34 118,0 Q60,30 -6,16Z" fill="#f4f0ff" ${moo()} transform="rotate(${a}) scale(${k})"/>`).join("")), () => ""],
  snake: ["A snake", () => "", ([x, y, w]) => { const d = `M${x - w - 8},${y + 30} Q${x - w * .5},${y + 52} ${x - w * .2},${y + 12} T${x + w * .5},${y + 6} Q${x + w * .95},${y + 10} ${x + w + 6},${y - 34}`; return `<path d="${d}" fill="none" ${moo(30)}/><path d="${d}" fill="none" stroke="#5fbf3a" stroke-width="19" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#2c7a2a" stroke-width="8" stroke-dasharray="4 17" stroke-linecap="round"/><g transform="translate(${x + w + 6} ${y - 48}) rotate(-12)"><path d="M0,-36 V-50 M0,-48 l-7,-9 M0,-48 l7,-9" stroke="#ff3b5c" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M-19,16 Q-31,-12 -14,-28 Q0,-42 14,-28 Q31,-12 19,16 Q0,28 -19,16Z" fill="#5fbf3a" ${moo()}/><circle cx="-10" cy="-10" r="7" fill="#ffe83a" ${moo(3)}/><circle cx="10" cy="-10" r="7" fill="#ffe83a" ${moo(3)}/><path d="M-10,-15 v10 M10,-15 v10" stroke="#0c0814" stroke-width="4"/></g>`; }],
  vines: ["Thorny vines", () => "", ([x, y, w]) => { const d = `M${x - w - 10},${y + 22} Q${x - w * .6},${y - 44} ${x - w * .2},${y + 14} T${x + w * .5},${y + 8} T${x + w + 14},${y - 12}`; return `<path d="${d}" fill="none" ${moo(17)}/><path d="${d}" fill="none" stroke="#4f9a3a" stroke-width="9" stroke-linecap="round"/>${[[-.95, 6, -30], [-.5, -14, 20], [-.1, 14, 150], [.3, 18, -10], [.7, 2, 160], [1, -6, 30]].map(([k, b, a]) => `<path d="M0,0 Q14,-20 34,-14 Q28,8 0,0Z" fill="#7dd03a" ${moo(4)} transform="translate(${(x + w * k).toFixed(0)} ${y + b}) rotate(${a})"/>`).join("")}<g transform="translate(${x - w * .72} ${y - 8})">${[0, 72, 144, 216, 288].map(a => `<circle cx="0" cy="-12" r="10" fill="#d8304f" ${moo(3)} transform="rotate(${a})"/>`).join("")}<circle r="8" fill="#ffd54a" ${moo(3)}/></g>`; }],
  chains: ["Chains", () => "", ([x, y, w]) => { const d = `M${x - w},${y - 6} Q${x},${y + 110} ${x + w},${y - 6} M${x - w},${y - 6} V${y + 74} M${x + w},${y - 6} V${y + 60}`; return `<path d="${d}" fill="none" ${moo(17)}/><path d="${d}" fill="none" stroke="#a8adc0" stroke-width="10" stroke-dasharray="14 7"/>`; }],
  web: ["Cobwebs", () => "", ([x, y, w]) => `<g transform="translate(${x - w} ${y - 34})" fill="none" stroke="#f0ecff" stroke-width="4" stroke-linecap="round" opacity=".92"><path d="M0,0 L104,4 M0,0 L88,46 M0,0 L50,82 M0,0 L4,98 M34,1 Q34,14 29,16 Q24,24 17,28 Q10,32 1,33 M70,3 Q66,28 60,32 Q50,52 35,57 Q18,66 3,67 M98,4 Q92,36 82,43 Q66,72 47,77 Q22,90 4,92"/></g><path d="M${x + w * .6},${y - 10} V${y + 62}" stroke="#f0ecff" stroke-width="3"/><g transform="translate(${x + w * .6} ${y + 76})"><path d="M-10,-4 l-18,-10 M-10,2 l-20,2 M-9,7 l-16,12 M10,-4 l18,-10 M10,2 l20,2 M9,7 l16,12" ${moo(5)} fill="none"/><circle r="15" fill="#3c2f56" ${moo(4)}/><circle cx="-5" cy="-2" r="3.4" fill="#ff5a5a"/><circle cx="5" cy="-2" r="3.4" fill="#ff5a5a"/></g>`],
};
// What hangs in the air behind it, in the colours of its crystals (C).
const MO_AURA = {
  none: ["Nothing", () => ""],
  glow: ["A glow", C => `<g class="moaura">${C.map((c, i) => `<circle cx="${200 + Math.cos(i / C.length * 6.28) * (C.length > 1 ? 66 : 0)}" cy="${200 + Math.sin(i / C.length * 6.28) * (C.length > 1 ? 66 : 0)}" r="170" fill="url(#ID${i})"/>`).join("")}</g>`, true],
  rays: ["Beams of light", C => `<g class="mospin">${Array.from({ length: 14 }, (_, i) => `<path d="M200,200 L176,-40 H224Z" fill="${C[i % C.length]}" opacity=".42" transform="rotate(${i * 360 / 14} 200 200)"/>`).join("")}</g>`],
  rings: ["Magic rings", C => `<g class="mospin" fill="none" stroke-linecap="round">${[[186, 8, "60 26"], [214, 5, "8 22"], [158, 5, "90 40"]].map(([r, w, d], i) => `<circle cx="200" cy="200" r="${r}" stroke="${C[i % C.length]}" stroke-width="${w}" stroke-dasharray="${d}" opacity=".85"/>`).join("")}</g>`],
  stars: ["Stars", C => Array.from({ length: 18 }, (_, i) => { const a = i * 2.4, r = 150 + srnd(i + 9) * 80; return `<path class="motw" style="animation-delay:-${(i * .37 % 1.8).toFixed(2)}s" d="M0,-15 L4,-4 L15,0 L4,4 L0,15 L-4,4 L-15,0 L-4,-4Z" fill="${C[i % C.length]}" transform="translate(${(200 + Math.cos(a) * r).toFixed(0)} ${(200 + Math.sin(a) * r * .9).toFixed(0)})"/>`; }).join("")],
  flames: ["Cold flames", C => `<g class="gbflick">${[0, -74, 74, -140, 140, -196, 196].map((x, i) => `<path d="M-34,0 Q-76,-90 -22,-178 Q-18,-120 4,-104 Q26,-150 6,-236 Q84,-130 44,0 Q5,30 -34,0Z" fill="${C[i % C.length]}" opacity=".62" transform="translate(${200 + x} ${404 - Math.abs(x) * .16}) scale(1 ${(1.72 - Math.abs(x) * .0042).toFixed(2)})"/>`).join("")}</g>`],
  bats: ["Bats", () => [[40, 60, 1], [354, 40, .8], [374, 190, .7], [20, 210, .75], [200, -14, .6]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0,-8 Q-18,-34 -60,-28 Q-48,-16 -48,-4 Q-34,-10 -26,4 Q-14,-4 0,12 Q14,-4 26,4 Q34,-10 48,-4 Q48,-16 60,-28 Q18,-34 0,-8Z" fill="#8a7ab8" ${moo(5)}/><circle cx="-4" cy="-3" r="2.5" fill="#ff4a4a"/><circle cx="4" cy="-3" r="2.5" fill="#ff4a4a"/></g>`).join("")],
};
const MO_ROWS = { kind: ["What is it?", MO_KINDS], shape: ["Which sort?", null], metal: ["Made of", MO_METAL], cut: ["Shape of the crystals", MO_CUT], mark: ["Carved with", MO_MARK], extra: ["Wrapped in", MO_EXTRA], aura: ["In the air round it", MO_AURA] };
const moList = k => k === "shape" ? MO_KINDS[save.relic.kind].shapes : MO_ROWS[k][1];
const moLabel = (k, o) => k === "metal" ? o[1] : o.name || o[0];
// An older save might hold a choice that's gone.
for (const k in MO_ROWS) if (!moList(k)[save.relic[k]]) save.relic[k] = MO_START[k];
for (const g of MO_SLOTS) if (save.relic[g] !== "none" && !MO_EL[save.relic[g]]) save.relic[g] = "none";

// --- The drawing ----------------------------------------------------------------------------------------------------
const moShape = L => (MO_KINDS[L.kind] || MO_KINDS.crown).shapes[L.shape] || MO_KINDS.crown.shapes[1];
const moSlots = L => MO_SLOTS.slice(0, moShape(L).slots.length);
const moGems = L => moSlots(L).map(g => L[g]).filter(e => MO_EL[e]);   // the elements in it, in order
const moGem = (cut, e) => MO_EL[e] ? MO_CUT[cut][1](MO_EL[e][2], MO_EL[e][3]) : `<circle r="17" fill="#120c1c" ${moo(4)}/><circle r="11" fill="none" stroke="#6a6290" stroke-width="2.5" stroke-dasharray="5 4"/>`;
let moId = 0;
// Only the inside of the drawing (to go in another one), `sel` the slot being filled (-1: none).
function moInner(L, sel = -1, air = true) {
  const K = MO_KINDS[L.kind] || MO_KINDS.crown, P = moShape(L), c = MO_METAL[L.metal][0], id = "mo" + ++moId, els = [...new Set(moGems(L))], C = els.length ? els.map(e => MO_EL[e][2]) : ["#8a7ab8"], A = MO_AURA[L.aura], X = MO_EXTRA[L.extra], mark = MO_MARK[L.mark][1];
  return `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${shade(c, 1.28)}"/><stop offset=".5" stop-color="${c}"/><stop offset="1" stop-color="${shade(c, .66)}"/></linearGradient>${mark ? `<pattern id="${id}m" width="46" height="46" patternUnits="userSpaceOnUse"><path d="${mark}" fill="none" stroke="${shade(c, .5)}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></pattern>` : ""}
    ${air && A[2] ? C.map((k, i) => `<radialGradient id="${id}a${i}"><stop offset="0" stop-color="${k}" stop-opacity=".75"/><stop offset="1" stop-color="${k}" stop-opacity="0"/></radialGradient>`).join("") : ""}${air ? A[1](C).replaceAll("#ID", `#${id}a`) : ""}
    ${X[1](K.mid)}${P.under ? P.under(c) : ""}<path d="${P.d}" fill="url(#${id})"/>${mark ? `<path d="${P.d}" fill="url(#${id}m)"/>` : ""}<path d="${P.d}" fill="none" ${moo()}/>${P.over ? P.over(c) : ""}
    ${X[2](K.mid)}${P.slots.map(([x, y, r], i) => `<g transform="translate(${x} ${y}) scale(${(r / 20).toFixed(2)})" data-moslot="${i}">${i === sel ? `<circle class="mopick" r="${31 + 20 / r * 2}" fill="none" stroke="#2ee6c5" stroke-width="6"/>` : ""}<circle r="24" fill="transparent"/><g class="mogem" style="animation-delay:${i * .07}s">${moGem(L.cut, L[MO_SLOTS[i]])}</g></g>`).join("")}`;
}
const moArt = (L = save.relic, sel = -1, view = /wings|feathers/.test(L.extra) ? "-95 -95 590 590" : "-34 -34 468 468") => `<svg viewBox="${view}" width="100%" height="100%">${moInner(L, sel)}</svg>`;

// --- The powers -----------------------------------------------------------------------------------------------------
// [picture, name, what happens]. One element alone, then every pair (in MO_EL's order), then all seven.
const MO_POWERS = {
  fire: ["🔥", "Fireball", "Somebody's eyebrows are on fire."], water: ["🌊", "Giant Wave", "Everyone's socks are soaked."], bolt: ["⚡", "Lightning", "Your hair is sticking straight up."], dark: ["🌑", "Lights Out", "Who turned off the sun?"], light: ["🌟", "Bright Light", "Quick, put your sunglasses on!"], earth: ["⛰️", "New Mountain", "That wasn't there a minute ago."], time: ["⏰", "Time Stop", "Nobody move. Oh. Nobody can."],
  "fire+water": ["♨️", "Hot Steam", "Perfect for a bath. Or a dumpling."], "fire+bolt": ["🎆", "Fireworks", "Ooooh! Aaaaah!"], "fire+dark": ["🐲", "Dragon Breath", "It smells of burnt toast."], "fire+light": ["☀️", "Second Sun", "Two suns! Twice as much sun cream."], "fire+earth": ["🌋", "Volcano", "Lava everywhere! Don't touch the floor!"], "fire+time": ["🐣", "Phoenix", "It burned up, then hatched again."],
  "water+bolt": ["⛈️", "Thunderstorm", "Rain, thunder, and one very wet troll."], "water+dark": ["🐙", "Sea Monster", "It has eight arms and wants eight snacks."], "water+light": ["🌈", "Rainbow", "Somebody's already looking for the gold."], "water+earth": ["💩", "Mudslide", "It's mud. Definitely just mud."], "water+time": ["🧊", "Ice Age", "A mammoth just asked for directions."],
  "bolt+dark": ["🦇", "Bat Storm", "Ten thousand bats, all a bit confused."], "bolt+light": ["💫", "Super Speed", "You've already finished. Well done."], "bolt+earth": ["🫨", "Earthquake", "The mountains are wobbling like jelly."], "bolt+time": ["🚀", "Fast Forward", "It's next Tuesday now."],
  "dark+light": ["🌘", "Eclipse", "The sun and moon bumped into each other."], "dark+earth": ["🕳️", "Bottomless Pit", "Don't look down. Don't fall down either."], "dark+time": ["👻", "Ghost Party", "They've brought their own music."],
  "light+earth": ["🌻", "Giant Flowers", "That sunflower is taller than a castle."], "light+time": ["👶", "Everyone's a Baby", "The trolls are wearing nappies."], "earth+time": ["🦕", "Dinosaurs", "They're back, and they're hungry."],
  all: ["🌌", "EVERYTHING AT ONCE", "All seven! The whole sky lit up!"],
};
const moKeys = Object.keys(MO_EL);
// Which power an artefact has: all seven elements, the only one in it, or the two there are most of (first come wins a draw).
function moPowerOf(L) {
  const G = moGems(L), n = {}; G.forEach(e => n[e] = (n[e] || 0) + 1);
  const els = Object.keys(n); if (!els.length) return null; if (els.length === 7) return "all"; if (els.length === 1) return els[0];
  return els.sort((a, b) => n[b] - n[a] || G.indexOf(a) - G.indexOf(b)).slice(0, 2).sort((a, b) => moKeys.indexOf(a) - moKeys.indexOf(b)).join("+");
}
let moTimers = [], moSel = 0;
const moLater = (ms, f) => moTimers.push(setTimeout(f, ms));
function moStop() { moTimers.forEach(clearTimeout); moTimers = []; $("monopad").classList.remove("moboom"); }
function moPower() {
  const fx = $("mofx"), id = moPowerOf(save.relic); if (!fx) return;
  moStop(); fx.innerHTML = "";
  if (!id) { remark("💎 Nothing happened. It needs at least one crystal!", 2400); return tune([[196, 1], [165, 2]], .16, "triangle", .06); }
  const M = save.monolith, isNew = !M.found.includes(id); if (isNew) { M.found.push(id); store(); if (tab === "Powers") $("options").innerHTML = moPowPanel(); }
  const [icon, name, says] = MO_POWERS[id], E = (id === "all" ? moKeys : id.split("+")).map(e => MO_EL[e]), big = id === "all", pad = $("monopad"); void pad.offsetWidth; pad.classList.add("moboom");
  tune(moGems(save.relic).map((_, i) => [330 * 2 ** (i * 2 / 12), 1]), .09, "triangle", .08);
  moLater(900, () => {
    const n = big ? 84 : 48; pad.classList.remove("moboom");
    fx.innerHTML = `<div id="moflash" style="--a:${E[0][2]};--b:${E.at(-1)[3]}"></div>` + Array.from({ length: n }, (_, i) => { const e = E[i % E.length], a = i * 2.39996, far = 150 + srnd(i + 3) * 230; return `<i class="gbp ${e[4]}" style="left:280px;top:214px;--x:${(Math.cos(a) * far * 1.15).toFixed(0)}px;--y:${(Math.sin(a) * far).toFixed(0)}px;--a:${e[2]};--b:${e[3]};--k:${(.8 + srnd(i + 50) * 1.1).toFixed(2)};--r:${(a * 57.3 % 360).toFixed(0)}deg;animation-duration:1.7s;animation-delay:${(srnd(i + 80) * (big ? 1.3 : .7)).toFixed(2)}s"></i>`; }).join("") +
      `<div class="moword" style="font-size:${Math.min(50, 800 / name.length).toFixed(0)}px"><i>${icon}</i>${name}!</div>`;
    tune(big ? [[523, 1], [659, 1], [784, 1], [1047, 1], [1319, 3]] : [[110, 1], [82, 2], [262, 1], [392, 2]], .12, big ? "square" : "sawtooth", .05);
    remark(`${icon} ${says}${isNew ? ` ⭐ New power! ${M.found.length} of ${Object.keys(MO_POWERS).length} found.` : ""}`, 3600);
  });
  moLater(3700, () => fx.innerHTML = "");
}

// --- The stage: inside the Monolith ---------------------------------------------------------------------------------
const MO_ROOM = `<svg viewBox="0 0 560 480" width="560" height="480"><radialGradient id="mor" cx=".5" cy=".42" r=".7"><stop offset="0" stop-color="#4b3a78"/><stop offset=".6" stop-color="#241a40"/><stop offset="1" stop-color="#0e0919"/></radialGradient><rect width="560" height="480" fill="url(#mor)"/>
  <path d="M232,0 H328 L420,420 H140Z" fill="#fff" opacity=".07"/><path d="M256,0 H304 L350,420 H210Z" fill="#fff" opacity=".07"/>
  ${[[-12, 92], [86, 74], [400, 74], [480, 92]].map(([x, w], i) => `<path d="M${x},-10 H${x + w} L${x + w + (i < 2 ? -10 : 8)},420 H${x + (i < 2 ? -8 : 10)}Z" fill="${i % 3 ? "#1a1230" : "#140d24"}" ${moo(5)}/>`).join("")}
  ${[[40, 70, "fire"], [44, 170, "water"], [38, 270, "bolt"], [122, 120, "dark"], [438, 120, "light"], [524, 80, "earth"], [520, 190, "time"], [120, 240, "earth"], [440, 240, "fire"], [526, 296, "dark"]].map(([x, y, e], i) => `<path class="motw" style="animation-delay:-${i * .4}s" transform="translate(${x} ${y})" d="${["M-10,-16 V16 M-10,-16 L10,0 L-10,6", "M0,-18 L13,0 L0,18 L-13,0Z M0,-18 V18", "M-11,16 L0,-16 L11,16 M-10,2 H10", "M-13,-10 H13 M0,-10 V18 M-9,7 L0,18 L9,7"][i % 4]}" stroke="${MO_EL[e][2]}" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`).join("")}
  <path d="M0,404 H560 V480 H0Z" fill="#2a1f44" ${moo(5)}/><path d="M60,404 L0,480 M180,404 L150,480 M380,404 L410,480 M500,404 L560,480 M0,438 H560" stroke="#0c0814" stroke-width="3" opacity=".5"/></svg>`;
const MO_STAND = `<svg viewBox="0 0 560 480" width="560" height="480"><ellipse cx="280" cy="452" rx="130" ry="20" fill="#000" opacity=".4"/><path d="M196,458 L214,404 H346 L364,458Z" fill="#4a4266" ${moo()}/><ellipse cx="280" cy="402" rx="82" ry="17" fill="#6a6290" ${moo()}/><ellipse cx="280" cy="399" rx="60" ry="9" fill="#c9a8ff" class="moaura"/><path d="M280,420 l12,14 l-12,14 l-12,-14Z" fill="#2ee6c5" ${moo(4)}/></svg>`;
const moWho = () => save.people.find(p => p.id === save.monolith.who);
// Somebody wearing or holding it. Anything held goes behind their head (so it never hides their face) and in front of the rest of
// them, so it's drawn twice: all of it behind them, then the part below the chin in front.
function moWorn(p) {
  const K = MO_KINDS[save.relic.kind], look = { ...p.pick, held: "none", weapon: "none", cshield: "none", ...(save.relic.kind === "crown" ? { hat: "none", helm: "none" } : {}) }, skin = PC.skin[look.skin] || PC.skin[1];
  const it = below => `<svg viewBox="0 0 600 720">${below ? `<clipPath id="mochin"><path d="M-400,318 H225 Q240,352 300,354 Q360,352 375,318 H1000 V1100 H-400Z"/></clipPath><g clip-path="url(#mochin)">` : "<g>"}<g transform="${K.on}">${moInner(save.relic, tab === "Crystals" ? moSel : -1, false)}</g></g></svg>`;
  return `${K.held ? it() : ""}${personArt(look)}${it(K.held)}<svg viewBox="0 0 600 720" style="pointer-events:none">${K.hand ? `<circle cx="${K.hand}" cy="500" r="25" fill="${skin}" stroke="${shade(skin, .7)}" stroke-width="3"/>` : ""}</svg>`;
}
function drawMonolith() {
  const who = moWho(), n = moSlots(save.relic).length, left = n - moGems(save.relic).length; moSel = Math.min(moSel, n - 1);
  $("stage").style.background = "#140d24";
  $("nametag").textContent = save.editingRelic >= 0 ? save.relics[save.editingRelic].name : "New artefact";
  $("monopad").innerHTML = `${MO_ROOM}${who ? `<div id="mowearer">${moWorn(who)}</div>` : `${MO_STAND}<div id="morelic">${moArt(save.relic, tab === "Crystals" ? moSel : -1, "-34 -34 468 468")}</div>`}<div id="mofx"></div>${left === n ? `<div id="momsg">💎 The crystals are missing! Select a slot to place one.</div>` : ""}`;
}

// --- The panels -----------------------------------------------------------------------------------------------------
const moGo = `<div class="brow"><button class="big go" data-moboom>⚡ Power up!</button></div>`;
const moPanel = parts => moGo + parts.map(k => `<h3>${MO_ROWS[k][0]}</h3><div class="opts sopts">` + Object.entries(moList(k)).map(([v, o]) =>
  `<button class="opt sopt${save.relic[k] === v ? " on" : ""}" data-mo="${k}:${v}"><span class="pthumb sthumb gbthumb${k === "metal" ? " gbcol" : ""}">${k === "metal" ? `<span class="gbsw" style="background:linear-gradient(135deg, ${shade(o[0], 1.3)}, ${o[0]} 50%, ${shade(o[0], .6)})"></span>` : k === "cut" ? `<svg viewBox="-34 -34 68 68">${moGem(v, moGems(save.relic)[0] || "water")}</svg>` : moArt({ ...save.relic, ...(k === "kind" ? { shape: "1" } : {}), [k]: v })}</span><span class="scenename">${moLabel(k, o)}</span></button>`).join("") + `</div>`).join("");
const moBtn = (attr, on, e, label) => `<button ${attr} class="${on ? "on" : ""}"><svg viewBox="-32 -32 64 64">${moGem(save.relic.cut, e)}</svg>${label}</button>`;
function moGemPanel() {
  const L = save.relic, S = moSlots(L); moSel = Math.min(moSel, S.length - 1); const now = L[S[moSel]];
  return moGo + `<p class="ptip">The two kinds you use most decide the power. Try mixing them!</p><h3>1. Select a slot</h3><div class="mogems">${S.map((g, i) => moBtn(`data-moslot="${i}"`, i === moSel, L[g], i + 1)).join("")}</div>
    <h3>2. Place a crystal</h3><div class="mogems">${moKeys.map(e => moBtn(`data-moel="${e}"`, now === e, e, `${MO_EL[e][1]} ${MO_EL[e][0]}`)).join("")}${moBtn(`data-moel="none"`, now === "none", "none", "Empty")}</div>
    <div class="brow">${now === "none" ? "" : `<button class="big" data-mofill>💎 Fill them all with ${MO_EL[now][0]}</button>`}<button class="big" data-moempty>↺ Take them all out</button></div>` + moPanel(["cut"]).replace(moGo, "");
}
function moPowPanel() {
  const F = save.monolith.found, need = id => id === "all" ? "🤫 A secret" : id.includes("+") ? id.split("+").map(e => MO_EL[e][1]).join(" + ") : `Only ${MO_EL[id][1]}`;
  return moGo + `<p class="ptip">⭐ <b>${F.length}</b> of ${Object.keys(MO_POWERS).length} powers found. The two kinds of crystal you use most decide which one you get.</p><div class="mopows">${Object.entries(MO_POWERS).map(([id, [icon, name]]) => F.includes(id) ? `<button class="won" data-mopow="${id}"><i>${icon}</i><b>${name}</b><span>${need(id)}</span></button>` : `<button disabled><i>❔</i><b>???</b><span>${need(id)}</span></button>`).join("")}</div>`;
}
const moWearPanel = () => moGo + (save.people.length ? `<p class="ptip">Who's trying it on? Tap them again to put it back on its stand.</p><div class="gallery">${save.people.map(p => `<button class="card${save.monolith.who === p.id ? " on" : ""}" data-mowho="${p.id}">${cardPic("person", p.pick)}<div class="nm">${esc(p.name)}</div></button>`).join("")}</div>` : `<div class="empty">Save somebody first and they can try it on!</div>`);
// Fill the slots with these elements in turn (all seven need a crown).
function moFillWith(els) { const L = save.relic; if (els.length > moSlots(L).length) { L.kind = "crown"; L.shape = "1"; } moSlots(L).forEach((g, i) => L[g] = els[i % els.length]); }
// Taps on the stage and in the panel.
function moClick(e) {
  const at = k => e.target.closest(`[data-${k}]`), d = k => at(k).dataset[k], L = save.relic;
  if (at("moboom")) return moPower();
  if (at("moslot")) { moSel = +d("moslot"); if (tab !== "Crystals") { tab = "Crystals"; moStop(); } return render(); }
  if (at("moel")) { const S = moSlots(L), i = moSel; L[S[i]] = d("moel"); tune([[520 + i * 70, 1], [780 + i * 70, 1]], .06, "triangle", .06); if (d("moel") !== "none") moSel = (i + 1) % S.length; }   // on to the next slot
  else if (at("mofill")) moFillWith([L[moSlots(L)[moSel]]]);
  else if (at("moempty")) MO_SLOTS.forEach(g => L[g] = "none");
  else if (at("mopow")) { const id = d("mopow"); moFillWith(id === "all" ? moKeys : id.split("+")); store(); render(); return moPower(); }
  else if (at("mowho")) { const id = +d("mowho"); save.monolith.who = save.monolith.who === id ? null : id; }
  else if (at("mo")) { const [k, v] = d("mo").split(":"); L[k] = v; if (k === "kind") { L.shape = "1"; moSel = 0; } }
  else return;
  store(); render();
}
$("monopad").addEventListener("click", moClick);
function moSurprise() {
  const any = o => lbAny(Object.keys(o)), L = save.relic;
  for (const k of ["kind", "metal", "cut", "mark", "extra", "aura"]) L[k] = any(MO_ROWS[k][1]);
  L.shape = any(MO_KINDS[L.kind].shapes); for (const g of MO_SLOTS) L[g] = any(MO_EL);
  save.editingRelic = -1;   // a surprise is a new artefact
  store(); render();
}
// Made-up names: "Crown of Thunder" (names.js).
const MO_OF = ["Thunder", "Doom", "Midnight", "Dragons", "Storms", "Starlight", "Shadows", "Giants", "Burps", "Wobbling", "Smelly Socks", "Endless Cake", "Lost Kings", "Pure Chaos", "Ice", "Bad Ideas", "Seven Suns", "Good Luck", "Old Magic", "Bedtime", "Destiny", "Loud Noises", "Moonlight", "No Homework"];

// --- On the map -----------------------------------------------------------------------------------------------------
// A huge black stone with glowing runes, and your newest artefact floating over the top (or a crown with every crystal).
MONSTER_BUILDING_ART.monolith = () => {
  const L = { ...MO_START, ...(save.relics.at(-1)?.pick || Object.fromEntries(MO_SLOTS.map((g, i) => [g, moKeys[i]]))), aura: "none" }, rune = (x, y, i) => `<path class="motw" style="animation-delay:-${i * .5}s" transform="translate(${x} ${y}) scale(1.25)" d="${["M-10,-16 V16 M-10,-16 L10,0 L-10,6", "M0,-18 L13,0 L0,18 L-13,0Z M0,-18 V18", "M-11,16 L0,-16 L11,16 M-10,2 H10", "M-13,-10 H13 M0,-10 V18 M-9,7 L0,18 L9,7"][i % 4]}" stroke="${MO_EL[moKeys[i]][2]}" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  return `<g transform="scale(.8)"><ellipse cx="0" cy="8" rx="250" ry="42" fill="#000" opacity=".45"/><circle cx="0" cy="-520" r="170" fill="#ffe08a" opacity=".12"/><circle cx="0" cy="-520" r="112" fill="#ffe08a" opacity=".14"/>
    <path d="M-214,10 L-196,-76 L-150,-112 L-128,10Z M134,10 L152,-92 L196,-60 L220,10Z" fill="#2c2444" ${moo()}/>
    <path d="M-146,8 L-112,-372 L-30,-424 L92,-388 L146,8Z" fill="#3a3156" ${moo(7)}/><path d="M-30,-424 L-10,8 H-146 L-112,-372Z" fill="#2a2142"/><path d="M-30,-424 L92,-388 L66,-340 L-22,-366Z" fill="#5d5180"/><path d="M-30,-424 L-10,8" stroke="#0c0814" stroke-width="4" opacity=".6"/><path d="M-146,8 L-112,-372 L-30,-424 L92,-388 L146,8Z" fill="none" ${moo(7)}/>
    ${[[-74, -318], [-78, -244], [-84, -170], [40, -300], [48, -232], [56, -164], [-20, -206]].map(([x, y], i) => rune(x, y, i)).join("")}
    <path d="M-48,8 V-74 L0,-122 L48,-74 V8Z" fill="#ffc93a" ${moo(7)}/><path d="M-32,8 V-66 L0,-98 L32,-66 V8Z" fill="#0c0814"/><path d="M-32,8 V-30 L0,-62 L32,-30 V8Z" fill="#8a3cf0" opacity=".55"/>
    <g class="mwfloat"><svg x="-105" y="-630" width="210" height="210" viewBox="-20 -20 440 440" overflow="visible">${moInner(L, -1, false).replace(/ data-moslot="\d"/g, "")}</svg></g></g>
    <g transform="translate(0 46)"><path d="M-160,-32 L156,-38 L170,10 L-154,16Z" fill="#5e4430" ${mwo()}/><text x="3" y="1" text-anchor="middle" font-size="27" font-weight="900" fill="#ffd54a">CROWN MONOLITH</text></g>`;
};
