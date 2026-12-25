// The North Pole: a small fourth map (world = "pole"), reached from the Toy Shop's "Travel to the North Pole" tab
// while the Castle's "Rumours of a Jolly Man" quest is on (castle.js). Drawn on the same map screen as the town
// (#town.inspace.inpole). Three buildings: Santa's Grotto (grotto.js), the Elves' Workshop (elfwork.js) and the
// Reindeer Barn (reindeer.js), and the shop's back door, which leads home. Meeting Santa explores the quest.
// Its own names start with pole/POLE.
const POLE_W = 3600, POLE_H = 2400;
const POLE_BUILDINGS = [
  { id: "poledoor", name: "Back to the Toy Shop", icon: "🚪", area: null, x: 1800, y: 2080, ly: 56 },
  { id: "grotto", name: "Santa's Grotto", icon: "🎅", area: "Grotto", x: 1800, y: 1080, ly: 96, tall: 560 },
  { id: "workshop", name: "Elves' Workshop", icon: "⚙️", area: "Workshop", x: 820, y: 1720, ly: 96, tall: 520 },
  { id: "barn", name: "Reindeer Barn", icon: "🦌", area: "Barn", x: 2800, y: 1720, ly: 96, tall: 420 },
];
let lastPole = "poledoor";
const POLE_SAYS = {
  pole: "🧭 The very top of the world! Every way from here is south.",
  bear: "🐻‍❄️ The polar bear is guarding the cocoa. It's very good at it.",
  penguin: "🐧 \"Is this the South Pole?\" No. \"Oh dear.\"",
  snowman: "☃️ Its nose is a carrot. Nobody knows who keeps eating it.",
  pond: "⛸️ The elves skate here after work. Mostly on their bottoms.",
  sleigh: "🛷 Santa's sleigh! The seat is still warm.",
  lights: "🌌 The northern lights. Elves say they're Santa's night light.",
  post: "📮 The letters to Santa come in here. Millions of them.",
};
const poleO = (w = 4, c = "#26304a") => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round"`;
// A snowy pine with its foot at (x, y).
const polePine = (x, y, s, lit) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-9" y="-30" width="18" height="34" fill="#6a4a30" ${poleO(3)}/>${[0, 1, 2].map(i => `<path d="M${-74 + i * 16},${-24 - i * 62} L0,${-120 - i * 62} L${74 - i * 16},${-24 - i * 62}Z" fill="#2e7a4a" ${poleO(4)}/><path d="M${-40 + i * 8},${-62 - i * 62} L0,${-120 - i * 62} L${40 - i * 8},${-62 - i * 62} ${[0, 1, 2, 3].map(() => `q${-(10 - i * 2)},12 ${-(20 - i * 4)},0`).join(" ")}Z" fill="#fff"/>`).join("")}${lit ? [[-30, -60, "#ff4f4f"], [24, -84, "#ffd54a"], [-12, -130, "#4fc3ff"], [20, -170, "#ff4f4f"], [-34, -40, "#ffd54a"]].map(([a, b, c], i) => `<circle cx="${a}" cy="${b}" r="8" fill="${c}" class="xlit" style="animation-delay:${i * .3}s"/>`).join("") : ""}</g>`;

// The land: drawn once.
let POLE_STILL = null;
function poleLand() {
  if (POLE_STILL) return POLE_STILL;
  const r = (i, n) => srnd(i * 5.3 + n * 37 + 7000), bits = [];
  const clear = (x, y) => !nearMapSign("pole", x, y) && !POLE_BUILDINGS.some(b => Math.abs(b.x - x) < (b.id === "poledoor" ? 200 : 420) && y > b.y - (b.tall || 300) - 80 && y < b.y + 280) && Math.abs(x - 1800) > 140 && !(y > 1100 && y < 2200 && Math.abs(x - 1800) < 230) && !inEllipse(x, y, [2900, 820, 360, 150], 1.2) && Math.hypot(x - 1520, y - 1470) > 240 && !(Math.abs(x - 1210) < 260 && y > 840 && y < 1060);   // the pole, and the bear
  for (let gy = 0, i = 0; gy < POLE_H / 120; gy++) for (let gx = 0; gx < POLE_W / 120; gx++, i++) {
    const x = Math.round(gx * 120 + r(i, 1) * 90), y = Math.round(gy * 120 + r(i, 2) * 80 + 420), k = r(i, 3);
    if (y > POLE_H - 20 || x < 40 || x > POLE_W - 40 || !clear(x, y)) continue;
    const edge = x < 500 || x > 3100 || y > 2200 || y < 640;
    if (k < (edge ? .5 : .07)) bits.push([y, polePine(x, y, (.6 + r(i, 4) * .6).toFixed(2), k < .05)]);
    else if (k < (edge ? .56 : .1)) bits.push([y, `<ellipse cx="${x}" cy="${y}" rx="${50 + r(i, 5) * 40}" ry="20" fill="#fff" ${poleO(3, "#b8cde8")}/>`]);
  }
  // Things to tap: the pole itself, a polar bear, a lost penguin, a snowman, the sleigh, the postbox.
  const tap = (id, x, y, art) => bits.push([y, `<g transform="translate(${x} ${y})"><g class="sdecor" data-sp="${id}">${art}</g></g>`]);
  tap("pole", 1520, 1470, `<ellipse cx="0" cy="4" rx="90" ry="22" fill="#a8c4ea"/><rect x="-16" y="-330" width="32" height="334" fill="#fff" ${poleO()}/>${Array.from({ length: 9 }, (_, i) => `<path d="M-16,${-310 + i * 36} L16,${-330 + i * 36} V${-312 + i * 36} L-16,${-292 + i * 36}Z" fill="#e04848"/>`).join("")}<rect x="-16" y="-330" width="32" height="334" fill="none" ${poleO()}/><circle cy="-344" r="26" fill="#ffd54a" ${poleO()}/><rect x="-110" y="-318" width="220" height="44" rx="8" fill="#c23b3b" ${poleO()}/><text y="-286" text-anchor="middle" font-size="25" font-weight="900" fill="#fff">NORTH POLE</text><path d="M24,-250 h120 l20,24 l-20,24 h-120Z" fill="#3f7be0" ${poleO()}/><text x="86" y="-218" text-anchor="middle" font-size="26" font-weight="900" fill="#fff">SOUTH</text><path d="M-24,-190 h-120 l-20,24 l20,24 h120Z" fill="#3fae5a" ${poleO()}/><text x="-86" y="-158" text-anchor="middle" font-size="26" font-weight="900" fill="#fff">SOUTH</text>`);
  // The bear sits facing you with its cocoa: side-on, its neck always looked wrong.
  tap("bear", 1210, 990, `<ellipse cx="0" cy="0" rx="150" ry="22" fill="#a8c4ea"/><path d="M-98,-30 C-104,-96 -76,-150 0,-150 C76,-150 104,-96 98,-30 C94,8 -94,8 -98,-30Z" fill="#f6f8ff" ${poleO()}/><ellipse cx="0" cy="-52" rx="58" ry="48" fill="#fff"/><ellipse cx="-72" cy="-18" rx="36" ry="31" fill="#f6f8ff" ${poleO()}/><ellipse cx="-73" cy="-12" rx="15" ry="12" fill="#b9c3d8"/><circle cx="-90" cy="-31" r="5.5" fill="#b9c3d8"/><circle cx="-73" cy="-36" r="5.5" fill="#b9c3d8"/><circle cx="-56" cy="-31" r="5.5" fill="#b9c3d8"/><ellipse cx="72" cy="-18" rx="36" ry="31" fill="#f6f8ff" ${poleO()}/><ellipse cx="73" cy="-12" rx="15" ry="12" fill="#b9c3d8"/><circle cx="56" cy="-31" r="5.5" fill="#b9c3d8"/><circle cx="73" cy="-36" r="5.5" fill="#b9c3d8"/><circle cx="90" cy="-31" r="5.5" fill="#b9c3d8"/><path d="M26,-92 h16 a15,15 0 0 1 0,32 h-16" fill="none" stroke="#e04848" stroke-width="8"/><path d="M-28,-102 H28 V-58 Q28,-46 16,-46 H-16 Q-28,-46 -28,-58Z" fill="#e04848" ${poleO(3)}/><ellipse cx="0" cy="-102" rx="28" ry="8" fill="#6b3f24" ${poleO(3)}/><circle cx="-8" cy="-103" r="5" fill="#fff"/><circle cx="6" cy="-101" r="5" fill="#fff"/><path d="M-66,-140 C-112,-112 -92,-54 -50,-54 C-26,-54 -20,-80 -40,-86 C-54,-90 -58,-104 -56,-118" fill="#f6f8ff" ${poleO()}/><path d="M66,-140 C112,-112 92,-54 50,-54 C26,-54 20,-80 40,-86 C54,-90 58,-104 56,-118" fill="#f6f8ff" ${poleO()}/><path d="M-66,-146 Q0,-112 66,-146 L62,-124 Q0,-92 -62,-124Z" fill="#2f9e6a" ${poleO(3)}/><circle cx="-54" cy="-232" r="20" fill="#f6f8ff" ${poleO()}/><circle cx="-54" cy="-231" r="10" fill="#c8d0e0"/><circle cx="54" cy="-232" r="20" fill="#f6f8ff" ${poleO()}/><circle cx="54" cy="-231" r="10" fill="#c8d0e0"/><path d="M-78,-182 C-80,-226 -44,-248 0,-248 C44,-248 80,-226 78,-182 C76,-146 44,-128 0,-128 C-44,-128 -76,-146 -78,-182Z" fill="#f6f8ff" ${poleO()}/><ellipse cx="0" cy="-162" rx="36" ry="27" fill="#fff" stroke="#dfe6f2" stroke-width="4"/><ellipse cx="0" cy="-176" rx="14" ry="10" fill="#26304a"/><ellipse cx="-4" cy="-179" rx="4" ry="2.5" fill="#fff" opacity=".6"/><path d="M0,-166 V-157 M-14,-155 Q-7,-148 0,-157 Q7,-148 14,-155" fill="none" stroke="#26304a" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="-32" cy="-196" r="7" fill="#26304a"/><circle cx="-30" cy="-198.5" r="2.2" fill="#fff"/><circle cx="32" cy="-196" r="7" fill="#26304a"/><circle cx="34" cy="-198.5" r="2.2" fill="#fff"/>`);
  tap("penguin", 2480, 1290, `<ellipse cx="0" cy="0" rx="50" ry="12" fill="#a8c4ea"/><path d="M-34,-4 Q-46,-90 0,-110 Q46,-90 34,-4Z" fill="#26304a" ${poleO(3)}/><path d="M-20,-8 Q-28,-70 0,-84 Q28,-70 20,-8Z" fill="#fff"/><circle cx="-10" cy="-88" r="5" fill="#fff"/><circle cx="10" cy="-88" r="5" fill="#fff"/><path d="M-8,-78 h16 l-8,12Z" fill="#ff9a3c"/><path d="M-22,0 l-10,6 h22Z M22,0 l10,6 h-22Z" fill="#ff9a3c"/><text x="34" y="-110" font-size="34">❓</text>`);
  tap("snowman", 1200, 2000, `<ellipse cx="0" cy="0" rx="80" ry="18" fill="#a8c4ea"/><circle cy="-56" r="62" fill="#fff" ${poleO()}/><circle cy="-150" r="44" fill="#fff" ${poleO()}/><g transform="rotate(-5 0 -180)"><path d="M-38,-182 L-42,-262 Q0,-272 42,-262 L38,-182Z" fill="#26304a"/><path d="M-39,-202 Q0,-194 39,-202 L38,-182 H-38Z" fill="#e04848"/><ellipse cx="0" cy="-181" rx="62" ry="11" fill="#26304a"/></g><circle cx="-14" cy="-158" r="5" fill="#26304a"/><circle cx="14" cy="-158" r="5" fill="#26304a"/><path d="M0,-146 l44,8 l-44,6Z" fill="#ff9a3c"/><path d="M14,-104 L38,-110 L46,-62 H24Z" fill="#c93a3a" ${poleO(3)}/><path d="M-38,-128 Q0,-100 38,-128 L42,-110 Q0,-82 -42,-110Z" fill="#e04848" ${poleO(3)}/>`);
  tap("sleigh", 2400, 2040, `<ellipse cx="0" cy="0" rx="160" ry="24" fill="#a8c4ea"/><path d="M-140,-10 H120 Q160,-10 150,-50 M-130,-10 v-20 M80,-10 v-20" stroke="#e8b931" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M-130,-34 Q-150,-130 -80,-140 L-70,-90 H90 Q130,-90 120,-34Z" fill="#c42a2a" ${poleO()}/><path d="M-110,-60 H100" stroke="#e8b931" stroke-width="7"/><path d="M40,-92 Q30,-150 80,-160 Q120,-140 100,-92Z" fill="#8a5a2a" ${poleO(3)}/><text x="44" y="-110" font-size="30">🎁</text>`);
  tap("post", 2140, 1340, `<ellipse cx="0" cy="0" rx="50" ry="12" fill="#a8c4ea"/><rect x="-30" y="-140" width="60" height="140" rx="26" fill="#e04848" ${poleO()}/><path d="M-30,-118 Q0,-150 30,-118" fill="#fff"/><rect x="-18" y="-96" width="36" height="8" rx="4" fill="#26304a"/><text x="0" y="-40" text-anchor="middle" font-size="16" font-weight="900" fill="#fff">SANTA</text>`);
  const lights = `<g class="sdecor" data-sp="lights">${[["#4affb0", 0], ["#7a6aff", 1], ["#4affe0", 2]].map(([c, i]) => `<path d="M0,${150 + i * 50} ${Array.from({ length: 9 }, (_, k) => `Q${k * 400 + 200},${(k + i) % 2 ? 60 + i * 40 : 260 + i * 30} ${(k + 1) * 400},${150 + i * 50}`).join(" ")}" stroke="${c}" stroke-width="${70 - i * 16}" fill="none" opacity=".3" class="poleaur" style="animation-delay:${i * 1.3}s"/>`).join("")}</g>`;
  const ground = `<linearGradient id="pls" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a1a3a"/><stop offset="1" stop-color="#2a4a7a"/></linearGradient><rect width="${POLE_W}" height="440" fill="url(#pls)"/>${Array.from({ length: 70 }, (_, i) => `<circle cx="${(r(i, 20) * POLE_W).toFixed(0)}" cy="${(r(i, 21) * 380).toFixed(0)}" r="${(1.5 + r(i, 22) * 2.5).toFixed(1)}" fill="#fff" class="tw" style="animation-delay:${(r(i, 23) * 3).toFixed(1)}s"/>`).join("")}${lights}
    <path d="M0,440 ${Array.from({ length: 12 }, (_, i) => `L${i * 300 + 150},${300 + r(i, 30) * 90} L${(i + 1) * 300},${430 - r(i, 31) * 40}`).join(" ")} V460 H0Z" fill="#dfeaff" ${poleO(4, "#8fa8d0")}/>
    <rect y="440" width="${POLE_W}" height="${POLE_H - 440}" fill="#f2f7ff"/>${Array.from({ length: 80 }, (_, i) => `<ellipse cx="${(r(i, 40) * POLE_W).toFixed(0)}" cy="${(480 + r(i, 41) * (POLE_H - 500)).toFixed(0)}" rx="${(90 + r(i, 42) * 150).toFixed(0)}" ry="${(20 + r(i, 43) * 24).toFixed(0)}" fill="#c9daf4" opacity=".45"/>`).join("")}
    <g class="sdecor" data-sp="pond"><ellipse cx="2900" cy="820" rx="360" ry="150" fill="#9fd0f0" ${poleO(6, "#6a9ad0")}/><path d="M2700,780 q60,-30 140,-10 M2920,860 q80,20 160,-10" stroke="#fff" stroke-width="8" fill="none" opacity=".7"/></g>
    ${[[[1800, 2080], [1800, 1700], [1800, 1180]], [[1800, 1700], [1400, 1760], [1000, 1760], [820, 1760]], [[1800, 1700], [2200, 1760], [2600, 1760], [2800, 1760]]].map(P => `<path d="${curveD(P)}" stroke="#b8cde8" stroke-width="96" fill="none" stroke-linecap="round"/><path d="${curveD(P)}" stroke="#fff" stroke-width="76" fill="none" stroke-linecap="round"/><path d="${curveD(P)}" stroke="#e04848" stroke-width="8" fill="none" stroke-dasharray="24 30" opacity=".5"/>`).join("")}`;
  return POLE_STILL = { ground, bits };
}
// The buildings' drawings, door at (0, 0): the grotto's is grotto.js's, the workshop's elfwork.js's, the barn's reindeer.js's.
const POLE_BUILDING_ART = {
  poledoor: () => `<ellipse cx="0" cy="4" rx="130" ry="26" fill="#a8c4ea"/><path d="M-110,0 Q-120,-150 0,-170 Q120,-150 110,0Z" fill="#fff" ${poleO()}/><path d="M-52,0 V-110 a52,52 0 0 1 104,0 V0Z" fill="#c42a2a" ${poleO()}/><path d="M-40,-10 V-104 a40,40 0 0 1 80,0 V-10Z" fill="none" stroke="#8a1a1a" stroke-width="4"/><circle cx="30" cy="-56" r="7" fill="#e8b931"/><text x="0" y="-70" text-anchor="middle" font-size="40">🧸</text><path d="M-70,-150 q70,-40 140,0" stroke="#3fae5a" stroke-width="14" fill="none"/><circle cx="0" cy="-168" r="12" fill="#e04848"/>`,
};
function poleArt() {
  const { ground, bits } = poleLand();
  const standing = [...bits, mapSign("pole"), ...POLE_BUILDINGS.map(b => [b.y, `<g transform="translate(${b.x} ${b.y})"><g class="bld" data-b="${b.id}">${POLE_BUILDING_ART[b.id]()}<rect x="${b.area ? -300 : -140}" y="${-(b.tall || 200)}" width="${b.area ? 600 : 280}" height="${(b.tall || 200) + 90}" fill="transparent"/></g></g>`])].sort((a, b) => a[0] - b[0]).map(s => s[1]).join("");
  const label = b => `<g transform="translate(${b.x} ${b.y + b.ly})" pointer-events="none" class="maplab"><rect x="${-b.name.length * 7.5 - 26}" y="-22" width="${b.name.length * 15 + 52}" height="40" rx="20" fill="#1b1848" opacity=".92"/><text x="0" y="6" text-anchor="middle" font-size="22" font-weight="800" fill="#fff">${b.icon} ${b.name}</text></g>`;
  return `<svg id="worldart" viewBox="0 0 ${POLE_W} ${POLE_H}" width="${POLE_W}" height="${POLE_H}" style="display:block">${ground}${standing}${POLE_BUILDINGS.map(label).join("")}</svg>`;
}
// Like drawTown, for the North Pole. Its message never names the buildings.
function drawPole(keep) {
  const el = $("townmap"), z = +document.documentElement.style.zoom || 1, sl = el.scrollLeft, st = el.scrollTop;
  el.style.height = Math.max(300, innerHeight / z - document.querySelector("header").offsetHeight) + "px";
  townEdit = false;
  el.innerHTML = poleArt();
  $("town").classList.add("inspace", "inpole"); $("town").classList.remove("inmonster", "inocean", "editing", "popopen", "xmas");
  $("mwweather").className = "mww-xsnow";
  $("townpanel").innerHTML = "";
  document.querySelector(".townhint").textContent = "The North Pole! Tap a building to go in, or the red door to go back to the Toy Shop.";
  if (keep) { el.scrollLeft = sl; el.scrollTop = st; return; }
  const b = POLE_BUILDINGS.find(b => b.id === lastPole);
  el.scrollLeft = b.x - el.clientWidth / 2; el.scrollTop = b.y - (b.area ? 200 : 260) - el.clientHeight / 2;
}
function poleTap(id) { remark(POLE_SAYS[id] || "❄️ Brrrr!", 2600); const el = $("townmap").querySelector(`[data-sp="${id}"]`); if (el && id !== "lights" && id !== "pond") { el.classList.remove("boing"); void el.getBBox(); el.classList.add("boing"); } tune([[1319, .5], [1568, .5], [1760, 1]], .1, "sine", .05); }
// There and back: through the Toy Shop's secret door, in a flurry of snow.
let poleTimer = 0;
function poleTrip(then) {
  clearTimeout(poleTimer); $("poletrip")?.remove();
  const d = document.createElement("div"); d.id = "poletrip";
  d.innerHTML = Array.from({ length: 60 }, (_, i) => `<i style="left:${(srnd(i + 300) * 100).toFixed(1)}%;animation-delay:${(srnd(i + 360) * .5).toFixed(2)}s;font-size:${(18 + srnd(i + 420) * 30).toFixed(0)}px">${i % 7 ? "❄️" : "✨"}</i>`).join("") + `<u>Whoooosh!</u>`;
  document.body.append(d); tune([[784, .5], [988, .5], [1175, .5], [1568, .5], [1760, .5], [2093, 2]], .12, "sine", .05);
  if (new URLSearchParams(location.search).has("check")) { d.remove(); return then(); }
  poleTimer = setTimeout(then, 700); setTimeout(() => d.remove(), 1500);
}
function poleGo() { poleTrip(() => { toyStop(); world = "pole"; lastPole = "poledoor"; area = "Town"; tab = ""; render(); scrollTo(0, 0); }); }
function poleHome() { poleTrip(() => { world = "town"; lastBuilding = "toys"; area = "Toys"; tab = poleOn() ? "Travel to the North Pole" : "Make a toy"; render(); scrollTo(0, 0); }); }
const poleOn = () => quest?.q === "jolly";   // the Toy Shop's extra tab is there while the quest is on
// The Toy Shop's extra tab.
function polePanel() {
  return `<div class="polecard"><div class="polepic">🚪❄️</div><h3>Something strange is going on…</h3><p>There's a little red door at the back of the shop that was never there before. Cold air whistles under it, and you can hear sleigh bells, the clank of machines, and somebody laughing <i>"Ho ho ho!"</i></p>
    <button class="big go" data-polego>❄️ Travel to the North Pole</button></div>`;
}
