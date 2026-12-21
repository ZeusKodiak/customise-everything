// Customising the Monster Dimension (monsterworld.js): its name and how it looks. save.monsterWorld holds the name ("" for
// the ordinary one) and one choice from each list in MW_LOOKS. mwName() is the name, used everywhere the place is mentioned.
save.monsterWorld = { name: "", land: "night", trees: "scream", lake: "fire", sky: "broken", weather: "clear", portal: "green", trip: "classic", tripsound: "spooky", tripspeed: "normal", loose: "out", ...save.monsterWorld };
const MW_NAME_MAX = 30;
// The name as a title, or (with `mid`) in the middle of a sentence.
const mwName = mid => (mid ? save.monsterWorld.name.replace(/^The /, "the ") : save.monsterWorld.name) || (mid ? "the Monster Dimension" : "The Monster Dimension");
const MW_NAME_A = ["The Realm of", "The Land of", "The Pits of", "The Kingdom of", "The Caves of", "The World of", "The Swamps of"];
const MW_NAME_B = ["Doom", "Gnashing Teeth", "Shadows", "Endless Slime", "Bad Breath", "Bones", "Eternal Night", "Smelly Socks", "Screams", "Black Mist", "Nightmares", "Burps", "Many Heads", "No Bedtime"];
const MW_NAME_C = ["Grumblemoor", "Dreadfang Deep", "Skullgrim", "Shadowgloop", "Grimhollow", "Vorgoth", "Doomsnot", "Nethergnash", "Blackmaw", "Skarnvale", "Goregulch", "Zargania"];
const mwRandomName = was => { for (;;) { const any = L => L[Math.random() * L.length | 0], n = Math.random() < .4 ? any(MW_NAME_C) : any(MW_NAME_A) + " " + any(MW_NAME_B); if (n !== was && n.length <= MW_NAME_MAX) return n; } };

// ground; path: edge, middle, stones; far and near mountains; sky, top and bottom; and the tint of each part: forest, bones, marsh.
const MW_LANDS = {
  night: { name: "Purple night", icon: "🌌", ground: "#1d1630", path: ["#120c20", "#4a3f66", "#5d5180"], ridge: ["#1a1230", "#251a40"], sky: ["#0b0716", "#3a1f4e"], tint: ["#2d1f58", "#7a6040", "#2f5a2a"] },
  blood: { name: "Blood red", icon: "🩸", ground: "#341018", path: ["#1c070c", "#6b2a32", "#8a3c44"], ridge: ["#240a10", "#3c1119"], sky: ["#170306", "#7a1a1e"], tint: ["#571a3a", "#7d4a34", "#5a4a1c"] },
  ice: { name: "Frozen", icon: "❄️", ground: "#28506e", path: ["#17344a", "#8db9d2", "#c6e3f0"], ridge: ["#1c3c58", "#e0f0f8"], sky: ["#0c1c34", "#4f86ac"], tint: ["#3a6f9e", "#8aa9bc", "#37807c"] },
  swamp: { name: "Rotten swamp", icon: "🐸", ground: "#26331a", path: ["#141c0c", "#5c6133", "#7a7d45"], ridge: ["#182210", "#2a391a"], sky: ["#0c1408", "#586a24"], tint: ["#1c4a2c", "#6e6436", "#567a1c"] },
  ash: { name: "Ash and cinders", icon: "🌋", ground: "#2b2828", path: ["#141212", "#5e5654", "#7a706c"], ridge: ["#171414", "#332d2c"], sky: ["#100b0a", "#80381a"], tint: ["#3c3638", "#6a5f54", "#454b34"] },
  deep: { name: "Deep sea", icon: "🐙", ground: "#0d3040", path: ["#061a24", "#22697a", "#39899a"], ridge: ["#08222e", "#11455a"], sky: ["#030f18", "#14607c"], tint: ["#124a6e", "#3f7a72", "#1a6a4c"] },
  gold: { name: "Cursed gold", icon: "👑", ground: "#4a3510", path: ["#261a06", "#a87d22", "#d0a53c"], ridge: ["#2c1f08", "#5e4414"], sky: ["#1a1004", "#a86e14"], tint: ["#5a3f2a", "#a8812c", "#5e6a1a"] },
};
// Lakes: the name on the signpost, what it says, and colours: edge, deep, middle, bright, bubbles, tint of the land round it, rocks.
const MW_LAKES = {
  fire: { name: "Fire", icon: "🔥", says: "🔥 Don't dip your toes in.", c: ["#1a0808", "#e0431a", "#ff7a1a", "#ffb84a", "#ffe08a", "#7a2410", "#3a1c22", "#4a2226"] },
  slime: { name: "Slime", icon: "🤢", says: "🤢 Splosh! It's warm. Why is it warm?", c: ["#10200a", "#4a9a1c", "#74cc2e", "#b4f25a", "#e8ffb0", "#2f5a18", "#25341c", "#314524"] },
  ice: { name: "Ice", icon: "🧊", says: "🧊 Something enormous is frozen in there. It just blinked.", c: ["#143048", "#5aa8d0", "#92d2ee", "#dff6ff", "#ffffff", "#2c5f80", "#34536a", "#4a7088"] },
  ink: { name: "Shadows", icon: "🖤", says: "🖤 It has no bottom. People have checked. Nobody has come back.", c: ["#000000", "#130c22", "#22163a", "#3a2560", "#a87dff", "#1a1230", "#181028", "#241838"] },
  gloop: { name: "Purple Goo", icon: "🔮", says: "🔮 A wizard spilled something here. Nobody knows what.", c: ["#1c0830", "#6a22a8", "#9a42dc", "#c98aff", "#f0dcff", "#4a1c74", "#2a1440", "#3a1c56"] },
  soup: { name: "Soup", icon: "🍅", says: "🍅 Tomato. The monsters are very proud of it.", c: ["#2a0c06", "#b8301a", "#dc5228", "#f0884a", "#ffd0a0", "#6e2a18", "#3c2018", "#503024"] },
};
const mwWood = i => i % 3 ? "#2e2444" : "#3a2b52";
// What grows in the forest, each drawn with its foot at (0, 0).
const MW_TREES = {
  scream: { name: "Screaming Trees", icon: "😱", says: "🌲 Aaaaaaargh! …Was that you, or the trees?", art: i => `<path d="M-44,0 Q-24,-70 -34,-160 L-110,-246 L-92,-254 L-34,-206 L-46,-300 L-24,-304 L-4,-216 L52,-300 L70,-290 L30,-190 L112,-214 L114,-196 L34,-140 Q24,-60 46,0Z" fill="${mwWood(i)}" ${mwo()}/><path d="M-20,-128 l14,8 l-12,8Z M20,-128 l-14,8 l12,8Z" fill="#ffd23f"/><ellipse cx="0" cy="-76" rx="13" ry="24" fill="#0c0814"/>` },
  toad: { name: "Giant Toadstools", icon: "🍄", says: "🍄 Don't lick them. (Why would you lick them?)", art: i => `<path d="M-26,0 Q-16,-90 -22,-160 H22 Q16,-90 26,0Z" fill="#d8d0b0" ${mwo()}/><path d="M-104,-146 Q-96,-272 0,-276 Q96,-272 104,-146 Q0,-112 -104,-146Z" fill="${["#b8283a", "#7a3ad0", "#2a8a8a"][i % 3]}" ${mwo()}/><circle cx="-44" cy="-200" r="18" fill="#ffeec8"/><circle cx="22" cy="-232" r="15" fill="#ffeec8"/><circle cx="56" cy="-176" r="14" fill="#ffeec8"/><path d="M-11,-86 l8,6 l-8,6Z M11,-86 l-8,6 l8,6Z" fill="#0c0814"/>` },
  tentacle: { name: "Tentacles", icon: "🐙", says: "🐙 They're waving hello. Or goodbye.", art: i => { const c = ["#8a3a6a", "#3f7a6a", "#6a4aa8"][i % 3], d = "M0,0 Q-70,-90 -10,-160 Q50,-220 10,-286 Q-8,-312 -34,-296"; return `<path d="${d}" stroke="#0c0814" stroke-width="58" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${c}" stroke-width="47" fill="none" stroke-linecap="round"/>${[[-20, -44], [-32, -90], [-4, -146], [26, -196], [20, -246]].map(([x, y], k) => `<circle cx="${x}" cy="${y}" r="${11 - k}" fill="${shade(c, 1.5)}" ${mwo(3)}/>`).join("")}`; } },
  graves: { name: "Wobbly Gravestones", icon: "🪦", says: "🪦 It says: Here lies Bob. He is still quite cross about it.", art: i => `<g transform="rotate(${i % 5 * 4 - 8})"><path d="M-56,4 V-120 Q-54,-186 0,-188 Q54,-186 56,-120 V4Z" fill="${i % 2 ? "#6a6684" : "#7d7a94"}" ${mwo()}/><path d="${i % 2 ? "M0,-150 V-84 M-22,-128 H22" : "M-26,-134 H26 M-30,-108 H30 M-20,-82 H20"}" stroke="#2b2740" stroke-width="10" stroke-linecap="round"/></g><path d="M-84,6 Q-40,-26 0,-14 Q50,-28 84,6Z" fill="#3a2b3a" ${mwo()}/>${i % 4 ? "" : `<path d="M44,-6 q-6,-40 4,-58 l8,20 l8,-24 l6,26 l12,-16 q0,36 -14,52Z" fill="#8fae5a" ${mwo(4)}/>`}` },
  eyes: { name: "Watching Eyes", icon: "👁️", says: "👁️ Nobody has ever won a staring contest here.", art: i => `<path d="M-18,0 Q-40,-100 6,-190" stroke="#0c0814" stroke-width="34" fill="none" stroke-linecap="round"/><path d="M-18,0 Q-40,-100 6,-190" stroke="#7a4a6a" stroke-width="23" fill="none" stroke-linecap="round"/><circle cx="10" cy="-226" r="62" fill="#f4ecec" ${mwo()}/><path d="M-44,-240 q20,6 28,-4 M62,-210 q-18,-2 -26,6" stroke="#d04a5a" stroke-width="4" fill="none"/><circle cx="${4 + i % 4 * 5}" cy="-222" r="29" fill="${["#ff9a1a", "#5cd06a", "#5ab0ff"][i % 3]}" ${mwo(4)}/><circle cx="${4 + i % 4 * 5}" cy="-222" r="13" fill="#0c0814"/>` },
  swords: { name: "Lost Swords", icon: "🗡️", says: "🗡️ Every sword here belonged to somebody brave. Once.", art: i => `<g transform="rotate(${i % 5 * 7 - 14})"><path d="M-17,8 V-190 H17 V8Z" fill="${i % 2 ? "#8a93a8" : "#a39a8a"}" ${mwo()}/><path d="M0,0 V-184" stroke="#0c0814" stroke-width="4" opacity=".45"/><path d="M-62,-190 H62 L54,-214 H-54Z" fill="#8a6a2c" ${mwo()}/><path d="M-12,-214 V-268 H12 V-214Z" fill="#4a2c2c" ${mwo()}/><circle cx="0" cy="-282" r="18" fill="${["#ff3b30", "#5cd0ff", "#8dff5c"][i % 3]}" ${mwo()}/></g><path d="M-58,8 Q0,-34 58,8Z" fill="#3a2b3a" ${mwo()}/>` },
};
// What hangs in the sky, in a strip 250 high across the top. t is the sky's darkest colour.
const MW_SKIES = {
  broken: { name: "Broken moon", icon: "🌑", art: t => `<circle cx="2400" cy="92" r="62" fill="#ff6a4a"/><path d="M2400,30 l12,40 l-18,22 l16,30 l-10,32 M2412,70 l34,10" stroke="${t}" stroke-width="7" fill="none"/>` },
  three: { name: "Three moons", icon: "🌕", art: () => [[2180, 120, 36, "#8dff9a"], [2400, 84, 58, "#ffe08a"], [2620, 126, 30, "#ff8a6a"]].map(([x, y, r, c]) => `<circle cx="${x}" cy="${y}" r="${r * 1.5}" fill="${c}" opacity=".18"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x - r * .3}" cy="${y - r * .2}" r="${r * .22}" fill="#000" opacity=".16"/><circle cx="${x + r * .3}" cy="${y + r * .3}" r="${r * .16}" fill="#000" opacity=".16"/>`).join("") },
  eye: { name: "The Great Eye", icon: "👁️", art: () => `<ellipse cx="2400" cy="96" rx="260" ry="96" fill="#ffb03a" opacity=".2"/><path d="M2230,96 Q2310,14 2400,14 Q2490,14 2570,96 Q2490,178 2400,178 Q2310,178 2230,96Z" fill="#ffd98a" ${mwo(6)}/><circle cx="2400" cy="96" r="62" fill="#f0641a" ${mwo()}/><ellipse cx="2400" cy="96" rx="14" ry="54" fill="#0c0814"/>` },
  skull: { name: "Skull moon", icon: "💀", art: t => `<circle cx="2400" cy="92" r="100" fill="#e9dfc4" opacity=".16"/><path d="M2330,86 Q2328,20 2400,18 Q2472,20 2470,86 Q2468,112 2446,122 V150 H2354 V122 Q2332,112 2330,86Z" fill="#e9dfc4"/><ellipse cx="2374" cy="86" rx="18" ry="20" fill="${t}"/><ellipse cx="2426" cy="86" rx="18" ry="20" fill="${t}"/><path d="M2400,104 l-9,16 h18Z" fill="${t}"/><path d="M2378,132 v18 M2400,132 v18 M2422,132 v18" stroke="${t}" stroke-width="6"/>` },
  star: { name: "The Black Star", icon: "✴️", art: () => `<circle cx="2400" cy="100" r="120" fill="#a855f7" opacity=".28"/><path d="${Array.from({ length: 16 }, (_, i) => { const a = i * Math.PI / 8, r = i % 2 ? 30 : i % 4 ? 58 : 88; return `${i ? "L" : "M"}${(2400 + Math.sin(a) * r).toFixed(0)},${(100 - Math.cos(a) * r).toFixed(0)}`; }).join("")}Z" fill="#0a0414" stroke="#c77dff" stroke-width="6" stroke-linejoin="round"/>` },
  lights: { name: "Ghost lights", icon: "🌈", art: () => [["#5cff9a", 0], ["#5cd0ff", 60], ["#b06aff", 110]].map(([c, d]) => `<path d="M0,${110 + d / 2} Q600,${20 + d / 2} 1250,${120 + d / 2} T2500,${110 + d / 2} T3750,${120 + d / 2} T5000,${100 + d / 2}" stroke="${c}" stroke-width="${46 - d * .2}" fill="none" opacity=".34"/>`).join("") },
};
// The weather is drawn over the whole map by style.css (#mwweather).
const MW_WEATHER = { clear: { name: "Clear", icon: "🌙" }, mist: { name: "Poisonous mist", icon: "🌫️" }, rain: { name: "Red rain", icon: "🩸" }, ash: { name: "Falling ash", icon: "🌋" }, storm: { name: "Lightning", icon: "⚡" }, snow: { name: "Black snow", icon: "🖤" } };
const MW_PORTALS = { green: { name: "Green", c: ["#5cff9a", "#2ee6c5"] }, purple: { name: "Purple", c: ["#b06aff", "#6a5aff"] }, red: { name: "Red", c: ["#ff5a3c", "#ffb03a"] }, blue: { name: "Blue", c: ["#5cd0ff", "#3a6aff"] }, gold: { name: "Gold", c: ["#ffd54a", "#ff8a1a"] } };
// Going through the Dark Portal (monsterworld.js's portalTrip): what you see, drawn into #portaltrip and moved by style.css's
// .pt-<id> rules, in the portal's colours (--pa, --pb); what you hear; and how long it takes.
const ptMany = (n, f) => Array.from({ length: n }, (_, i) => f(i, ((i * 7919) % 97) / 97, ((i * 104729) % 89) / 89)).join("");
const PT_BAT = `<svg viewBox="-20 -10 40 20"><path d="M0,-3 C-4,-8 -10,-8 -18,-4 C-14,-2 -13,1 -14,4 C-10,1 -7,2 -5,5 C-3,2 -1,2 0,3 C1,2 3,2 5,5 C7,2 10,1 14,4 C13,1 14,-2 18,-4 C10,-8 4,-8 0,-3Z" fill="#0c0814" stroke="var(--pa)" stroke-width="1"/><circle cx="-1.5" cy="-2" r=".8" fill="var(--pb)"/><circle cx="1.5" cy="-2" r=".8" fill="var(--pb)"/></svg>`;
const ptJaw = () => `<svg viewBox="0 0 100 60" preserveAspectRatio="none"><path d="M0,0 H100 V48 ${ptMany(10, i => `L${95 - i * 10},60 L${90 - i * 10},48`)} V0Z" fill="#fff6e0"/><path d="M0,0 H100 V50 H0Z" fill="#5a1030"/><path d="M0,50 H100" stroke="#2a0614" stroke-width="2"/></svg>`;
const MW_TRIPS = {
  classic: { name: "The first swirl", icon: "🌀", art: () => "<i></i><i></i><i></i>" },   // how it always looked, before there were choices: its own colours
  swirl: { name: "Swirl", icon: "🌀", art: () => "<i></i><i></i><i></i>" },
  tunnel: { name: "Tunnel", icon: "🕳️", art: () => ptMany(8, i => `<i style="animation-delay:calc(var(--pt) * ${i / 16} - var(--pt))"></i>`) },
  fall: { name: "Falling", icon: "⬇️", art: () => ptMany(46, (i, a, b) => `<b style="left:${(a * 100).toFixed(1)}%;animation-delay:calc(var(--pt) * ${(b * .3).toFixed(2)} - var(--pt) * .3);height:${8 + b * 22 | 0}vh"></b>`) + "<u>Aaaaaa…</u>" },
  mouth: { name: "Swallowed", icon: "👄", art: () => `<i>${ptJaw(0)}</i><i>${ptJaw(1)}</i><u>GULP!</u>` },
  slime: { name: "Slime", icon: "🟢", art: () => `<i><svg viewBox="0 0 100 130" preserveAspectRatio="none"><path d="M0,0 H100 V100 ${ptMany(10, (i, a) => `Q${97 - i * 10},${104 + a * 22} ${95 - i * 10},${100 + a * 24} Q${92 - i * 10},${100 + a * 10} ${90 - i * 10},100`)} Z" fill="var(--pa)"/><path d="M0,0 H100 V90 Q50,98 0,90Z" fill="var(--pb)" opacity=".45"/>${ptMany(9, (i, a) => `<circle cx="${8 + i * 11}" cy="${20 + a * 60}" r="${2 + a * 3}" fill="#fff" opacity=".35"/>`)}</svg></i><u>SPLOSH!</u>` },
  crack: { name: "Crack open", icon: "⚡", art: () => `<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M50,50 L38,30 L42,18 L30,0 M50,50 L66,38 L74,40 L100,22 M50,50 L58,68 L52,82 L60,100 M50,50 L30,58 L20,54 L0,70 M38,30 L20,26 M66,38 L70,14 M58,68 L80,76" pathLength="1"/></svg><i></i>` },
  eye: { name: "The Eye", icon: "👁️", art: () => `<svg viewBox="-60 -40 120 80"><path d="M-56,0 Q0,-44 56,0 Q0,44 -56,0Z" fill="#f4ecec" stroke="#0c0814" stroke-width="3"/><circle r="22" fill="var(--pa)"/><circle r="22" fill="none" stroke="var(--pb)" stroke-width="5"/><ellipse class="ptpupil" rx="6" ry="17" fill="#0c0814"/><circle cx="-8" cy="-9" r="4" fill="#fff" opacity=".8"/></svg>` },
  bats: { name: "Bats", icon: "🦇", art: () => ptMany(34, (i, a, b) => `<b style="top:${(a * 92).toFixed(1)}%;animation-delay:calc(var(--pt) * ${(b * .45).toFixed(2)});width:${9 + b * 12 | 0}vmax">${PT_BAT}</b>`) },
};
const MW_TRIP_SOUNDS = {
  spooky: { name: "Spooky notes", icon: "🎵", play: s => tune([[110, 1], [147, 1], [196, 1], [262, 1], [349, 2]], .18 * s, "sawtooth", .04) },
  whistle: { name: "Falling whistle", icon: "📉", play: s => tune(Array.from({ length: 16 }, (_, i) => [1500 - i * 85, 1]), .06 * s, "sine", .06) },
  burp: { name: "Huge burp", icon: "🤢", play: s => tune([[82, 1], [73, 1], [65, 1.5], [55, 2]], .16 * s, "sawtooth", .09) },
  laugh: { name: "Evil laugh", icon: "😈", play: s => tune([[392, .6], [0, .25], [370, .6], [0, .25], [349, .6], [0, .25], [311, 1.6]], .15 * s, "square", .035) },
  organ: { name: "Creepy organ", icon: "🎹", play: s => tune([[147, 1.5], [175, 1.5], [220, 1.5], [208, 3]], .2 * s, "triangle", .08) },
  quiet: { name: "Silence", icon: "🤫", play: () => {} },
};
const MW_TRIP_SPEED = { quick: { name: "Quick", icon: "⚡", s: .6 }, normal: { name: "Normal", icon: "🚶", s: 1 }, slow: { name: "Slow and dramatic", icon: "🐌", s: 1.9 } };
const MW_LOOSE = { out: { name: "Let them out!", icon: "😈" }, in: { name: "Keep them in", icon: "⛓️" } };
// The 🎨 panel's rows: title and list. The portal's own choices are chosen inside it (portal.js), from MW_PORTAL_LOOKS.
const MW_PORTAL_LOOKS = { portal: ["The portal's colours", MW_PORTALS], trip: ["Going through looks like…", MW_TRIPS], tripsound: ["…sounds like…", MW_TRIP_SOUNDS], tripspeed: ["…and takes", MW_TRIP_SPEED] };
const MW_LOOKS = { land: ["The land", MW_LANDS], trees: ["The forest is full of…", MW_TREES], lake: ["A lake of…", MW_LAKES], sky: ["In the sky", MW_SKIES], weather: ["Weather", MW_WEATHER], loose: ["The monsters you save in the Pit", MW_LOOSE] };
if (!save.monsterWorld.trip0) { if (save.monsterWorld.trip === "swirl") save.monsterWorld.trip = "classic"; save.monsterWorld.trip0 = 1; }   // the first swirl came back as the start
for (const L of [MW_LOOKS, MW_PORTAL_LOOKS]) for (const k in L) if (!L[k][1][save.monsterWorld[k]]) save.monsterWorld[k] = Object.keys(L[k][1])[0];
const mwLook = k => (MW_LOOKS[k] || MW_PORTAL_LOOKS[k])[1][save.monsterWorld[k]];
function monsterWorldPanel() {
  const M = save.monsterWorld, bg = { land: o => `linear-gradient(${o.sky[1]}, ${o.ground} 45%, ${o.path[1]})`, lake: o => `radial-gradient(${o.c[3]}, ${o.c[2]} 45%, ${o.c[1]})`, portal: o => `conic-gradient(${o.c[0]}, #1b0d33, ${o.c[1]}, #1b0d33, ${o.c[0]})` };
  return `<div class="tp-head"><b>🎨 Customise this place</b><button class="big go" data-tdone>Done</button></div><div class="tp-body">
    <h3>Its name</h3><div class="mwname"><b>${esc(mwName())}</b><div class="tp-row"><button class="big go" data-mwname>✏️ New name</button><button class="big" data-mwroll title="Make up a name">🎲</button>${M.name ? `<button class="big" data-mwnoname title="Back to The Monster Dimension">↺</button>` : ""}</div></div>` +
    Object.entries(MW_LOOKS).map(([k, [title, list]]) => `<h3>${title}</h3><div class="tp-row">` + Object.entries(list).map(([v, o]) =>
      tbtn(`data-mwl="${k}:${v}"`, M[k] === v, `<span class="tpic"${bg[k] ? ` style="background:${bg[k](o)}"` : ""}>${o.icon || ""}</span>${o.name}`, "tbig")).join("") + `</div>`).join("") + `<p class="ptip">The Dark Portal's colours, and what going through it is like, are chosen inside the portal.</p>` +
    `<h3>Surprise</h3><button class="big" data-mwdice>🎲 Change how it looks</button></div>`;
}
// A tap on one of the panel's buttons (towncustom.js).
async function monsterWorldClick(t) {
  const M = save.monsterWorld, d = t.dataset;
  if ("mwname" in d) { const n = await ask("What is this place called?", "💾 Save", "Cancel", M.name || mwRandomName(), MW_NAME_MAX, mwRandomName); if (n === null) return; M.name = n.trim(); }
  else if ("mwroll" in d) M.name = mwRandomName(M.name);
  else if ("mwnoname" in d) M.name = "";
  else if (d.mwl) { const [k, v] = d.mwl.split(":"); M[k] = v; }
  else if ("mwdice" in d) for (const k in MW_LOOKS) if (k !== "loose") M[k] = Object.keys(MW_LOOKS[k][1])[Math.random() * Object.keys(MW_LOOKS[k][1]).length | 0];
  store(); const top = $("townpanel").scrollTop; drawTown(true); $("townpanel").scrollTop = top;
}
