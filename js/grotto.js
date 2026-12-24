// Santa's Grotto, area "Grotto", at the North Pole (northpole.js): a grand Christmas throne room. Santa sits on his throne; the player chooses the palace's features (tabs The Palace →
// grpalace) and Santa's regalia (Regalia → grregal), and picks courtiers who kowtow to him (Courtiers → grcourt).
// Shares body.atwed (no Save, New or gallery). Meeting Santa explores the Jolly Man quest (castle.js).
// save.grotto: look (GR_START's keys), court (up to GR_MAX "pid:…"-style keys). Its own names start with gr/GR.
// The stage is 560 × 480: the floor starts at y = 400, the dais's top step is at y = 340, Santa sits in the middle.
const GR_MAX = 6;
const grO = (w = 4, c = "#2a1a1a") => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round"`;
const GR_WALL = { red: { name: "Deep red", icon: "🟥", c: ["#7a1a1e", "#5a1014", "#e8b931"] }, gold: { name: "Gold", icon: "🟨", c: ["#a8741f", "#7a5010", "#ffe08a"] },
  night: { name: "Midnight blue", icon: "🟦", c: ["#1a2a5a", "#101a3a", "#e8b931"] }, jade: { name: "Holly green", icon: "🟩", c: ["#1f5a3a", "#123a24", "#e8b931"] }, snow: { name: "Snowy white", icon: "⬜", c: ["#e8eef8", "#c8d4e8", "#c42a2a"] } };
const GR_PILLAR = {
  lacquer: { name: "Red and gold", icon: "🔴", art: x => grCol(x, "#b8262a", "#e8b931") },
  jade: { name: "Green marble", icon: "🟢", art: x => grCol(x, "#2f8a5a", "#e8b931") },
  gold: { name: "Solid gold", icon: "🥇", art: x => grCol(x, "#d8a520", "#fff3b0") },
  ice: { name: "Ice", icon: "🧊", art: x => grCol(x, "#bfe6ff", "#fff", .85) },
  candy: { name: "Candy cane", icon: "🍭", art: x => grCol(x, "#fff", "#e04848") + `<clipPath id="grcc${x}"><rect x="${x - 24}" y="40" width="48" height="360"/></clipPath><g clip-path="url(#grcc${x})">${Array.from({ length: 16 }, (_, i) => `<path d="M${x - 30},${40 + i * 26} l60,-30 v14 l-60,30Z" fill="#e04848"/>`).join("")}</g><rect x="${x - 24}" y="40" width="48" height="360" fill="none" ${grO()}/>` },
  ginger: { name: "Gingerbread", icon: "🍪", art: x => grCol(x, "#b8743a", "#fff") + `<path d="M${x - 24},${70} ${Array.from({ length: 12 }, (_, i) => `q12,${i % 2 ? 14 : -14} 24,0 q12,${i % 2 ? -14 : 14} 24,0 m-48,28`).join(" ")}" stroke="#fff" stroke-width="5" fill="none"/>` },
};
function grCol(x, c, band, op = 1) {
  return `<rect x="${x - 24}" y="40" width="48" height="360" fill="${c}" opacity="${op}" ${grO()}/><rect x="${x - 10}" y="40" width="9" height="360" fill="#fff" opacity=".18"/>${[60, 120, 330, 380].map(y => `<rect x="${x - 30}" y="${y}" width="60" height="14" rx="4" fill="${band}" ${grO(3)}/>`).join("")}<path d="M${x - 40},404 h80 l-6,-16 h-68Z" fill="${band}" ${grO(3)}/>`;
}
const GR_LANTERN = {
  red: { name: "Lanterns", icon: "💡", art: (x, y, i) => `<path d="M${x},20 V${y - 40}" stroke="#2a1a1a" stroke-width="3"/><path d="M${x - 14},${y - 40} h28 l6,10 h-40Z" fill="#3a3030" ${grO(2)}/><rect x="${x - 17}" y="${y - 30}" width="34" height="50" fill="#ffe7a0" class="grglow" style="animation-delay:${i * .4}s"/><rect x="${x - 4}" y="${y - 4}" width="8" height="20" fill="#fff"/><path d="M${x},${y - 6} q-6,-8 0,-16 q6,8 0,16Z" fill="#ff9a2a"/><path d="M${x - 17},${y - 30} h34 v50 h-34Z M${x},${y - 30} v50" stroke="#3a3030" stroke-width="3" fill="none"/><path d="M${x - 20},${y + 20} h40 l-6,8 h-28Z" fill="#3a3030" ${grO(2)}/>` },
  stars: { name: "Paper stars", icon: "⭐", art: (x, y, i) => `<path d="M${x},20 V${y - 30}" stroke="#2a1a1a" stroke-width="3"/>${star(x, y, 34, "#ffd54a", `${grO(3)} class="grglow" style="animation-delay:${i * .4}s"`)}` },
  baubles: { name: "Giant baubles", icon: "🔴", art: (x, y, i) => `<path d="M${x},20 V${y - 34}" stroke="#2a1a1a" stroke-width="3"/><rect x="${x - 9}" y="${y - 40}" width="18" height="10" fill="#e8b931" ${grO(2)}/><circle cx="${x}" cy="${y}" r="32" fill="${["#3f7be0", "#3fae5a", "#e04848", "#8a4fd6"][i % 4]}" ${grO(3)}/><path d="M${x - 30},${y} q30,14 60,0" stroke="#ffd54a" stroke-width="5" fill="none"/><circle cx="${x - 12}" cy="${y - 12}" r="7" fill="#fff" opacity=".6"/>` },
  bells: { name: "Golden bells", icon: "🔔", art: (x, y, i) => `<path d="M${x},20 V${y - 30}" stroke="#c42a2a" stroke-width="6"/><g class="grswing" style="transform-origin:${x}px ${y - 30}px;animation-delay:${i * .3}s"><path d="M${x - 30},${y + 26} Q${x - 26},${y - 32} ${x},${y - 32} Q${x + 26},${y - 32} ${x + 30},${y + 26}Z" fill="#e8b931" ${grO(3)}/><circle cx="${x}" cy="${y + 30}" r="8" fill="#a87a12"/></g><path d="M${x - 18},${y - 34} q18,-16 36,0" stroke="#3fae5a" stroke-width="8" fill="none"/>` },
  icicles: { name: "Icicles", icon: "🧊", art: (x, y, i) => Array.from({ length: 4 }, (_, k) => `<path d="M${x - 45 + k * 30},44 l9,${50 + (k + i) % 3 * 26} l9,${-50 - (k + i) % 3 * 26}Z" fill="#cdeeff" ${grO(2, "#7ab0e0")}/>`).join("") },
  none: { name: "Nothing", icon: "🚫", art: () => "" },
};
const GR_WINDOW = {
  snow: { name: "Falling snow", icon: "🌨️", art: () => `<rect x="150" y="20" width="260" height="260" fill="#1a2a5a"/><path d="M150,250 Q220,190 290,230 Q350,180 410,240 V280 H150Z" fill="#e8f2ff"/>${Array.from({ length: 26 }, (_, i) => `<circle cx="${150 + srnd(i + 50) * 260}" cy="${20 + srnd(i + 80) * 240}" r="${2 + srnd(i + 110) * 3}" fill="#fff" class="grflake" style="animation-delay:${(srnd(i + 140) * 4).toFixed(1)}s"/>`).join("")}` },
  aurora: { name: "Northern lights", icon: "🌌", art: () => `<rect x="150" y="20" width="260" height="260" fill="#0a1a3a"/>${["#4affb0", "#7a6aff", "#4affe0"].map((c, i) => `<path d="M140,${110 + i * 30} Q210,${40 + i * 40} 280,${110 + i * 20} T420,${90 + i * 30}" stroke="${c}" stroke-width="${36 - i * 8}" fill="none" opacity=".45" class="poleaur" style="animation-delay:${i}s"/>`).join("")}<path d="M150,250 Q260,210 410,250 V280 H150Z" fill="#e8f2ff"/>` },
  reindeer: { name: "Reindeer flying", icon: "🦌", art: () => `<rect x="150" y="20" width="260" height="260" fill="#1a2a5a"/><circle cx="330" cy="110" r="58" fill="#fff6d0"/><g class="grfly">${[0, 1, 2, 3].map(i => `<g transform="translate(${190 + i * 34} ${150 - i * 14}) scale(.55)"><path d="M-20,0 q20,-14 40,0 l14,-12 l4,8 l-10,8 v14 h-6 v-10 h-30 v10 h-6Z M22,-14 l6,-18 m-2,6 l8,-6 m-12,0 l-6,-8" fill="#1a1020" stroke="#1a1020" stroke-width="3"/></g>`).join("")}<path d="M196,166 l120,-50" stroke="#1a1020" stroke-width="2"/></g><path d="M150,250 Q260,210 410,250 V280 H150Z" fill="#e8f2ff"/>` },
  moon: { name: "Big moon", icon: "🌕", art: () => `<rect x="150" y="20" width="260" height="260" fill="#14204a"/><circle cx="280" cy="150" r="90" fill="#fff6d0"/><circle cx="250" cy="130" r="16" fill="#e8dcaa"/><circle cx="310" cy="180" r="22" fill="#e8dcaa"/><circle cx="300" cy="110" r="9" fill="#e8dcaa"/>` },
  fireworks: { name: "Fireworks", icon: "🎆", art: () => `<rect x="150" y="20" width="260" height="260" fill="#0a0a2a"/>${[[210, 90, "#ffd54a"], [330, 70, "#ff4fd8"], [280, 150, "#4affe0"]].map(([x, y, c], i) => `<g class="grbang" style="transform-origin:${x}px ${y}px;animation-delay:${i * .6}s">${Array.from({ length: 12 }, (_, k) => `<path d="M${x},${y} l${(Math.cos(k / 12 * 6.28) * 40).toFixed(1)},${(Math.sin(k / 12 * 6.28) * 40).toFixed(1)}" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`).join("")}</g>`).join("")}` },
};
const GR_CARPET = { red: { name: "Royal red", icon: "🟥", c: ["#c42a2a", "#e8b931"] }, gold: { name: "Gold", icon: "🟨", c: ["#d8a520", "#c42a2a"] }, tartan: { name: "Green tartan", icon: "🟩", c: ["#1f6a3a", "#e04848", 1] },
  ice: { name: "Ice", icon: "🧊", c: ["#bfe6ff", "#fff"] }, candy: { name: "Candy stripes", icon: "🍬", c: ["#fff", "#e04848", 2] } };
const GR_DECO = {   // a pair, standing beside the dais, feet at (0, 0), drawn for the left side
  reindeer: { name: "Golden reindeer", icon: "🦌", art: () => `<rect x="-50" y="-30" width="100" height="30" fill="#7a5010" ${grO(3)}/><g transform="translate(0 -30) scale(1.2)"><path d="M-40,0 V-30 Q-40,-50 -10,-52 H20 L34,-84 L46,-80 L36,-48 V0 H26 V-30 H-26 V0Z" fill="#e8b931" ${grO(3)}/><path d="M36,-84 l-10,-30 m4,12 l-14,-8 m22,22 l10,-30 m-4,12 l14,-8" stroke="#a87a12" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="44" cy="-80" r="5" fill="#e04848"/></g>` },
  trees: { name: "Christmas trees", icon: "🎄", art: () => xmasTree(0, 0, .9, 3) },
  presents: { name: "Piles of presents", icon: "🎁", art: () => [[-34, 0, 60, 50, "#e04848"], [30, 0, 50, 64, "#3f7be0"], [-6, -50, 54, 46, "#3fae5a"], [-2, -96, 36, 30, "#8a4fd6"]].map(([x, y, w, h, c]) => `<rect x="${x - w / 2}" y="${y - h}" width="${w}" height="${h}" fill="${c}" ${grO(3)}/><path d="M${x},${y - h} v${h} M${x - w / 2},${y - h / 2} h${w}" stroke="#ffd54a" stroke-width="6"/>`).join("") },
  baubles: { name: "Giant baubles", icon: "🔮", art: () => `<circle cx="0" cy="-60" r="58" fill="#c42a2a" ${grO()}/><path d="M-56,-70 q56,24 112,0 M-50,-34 q50,20 100,0" stroke="#e8b931" stroke-width="7" fill="none"/><rect x="-12" y="-128" width="24" height="14" fill="#e8b931" ${grO(3)}/><circle cx="-20" cy="-84" r="12" fill="#fff" opacity=".5"/>` },
  candles: { name: "Giant candles", icon: "🕯️", art: () => `<path d="M-30,0 h60 l-6,-14 h-48Z" fill="#e8b931" ${grO(3)}/><rect x="-20" y="-150" width="40" height="136" fill="#f4ecd8" ${grO(3)}/><path d="M-20,-150 h40 v18 q-6,10 -10,0 q-6,22 -12,0 q-6,12 -10,0 q-4,8 -8,0Z" fill="#fff" ${grO(2, "#c8c0b0")}/><path d="M0,-150 v-10" stroke="#2a1a1a" stroke-width="3"/><path d="M0,-158 q-12,-14 0,-34 q12,20 0,34Z" fill="#ffb030" class="grglow"/><path d="M0,-162 q-5,-6 0,-16 q5,10 0,16Z" fill="#fff6c0"/>` },
  snowmen: { name: "Snowman guards", icon: "☃️", art: () => `<circle cy="-40" r="42" fill="#fff" ${grO()}/><circle cy="-108" r="30" fill="#fff" ${grO()}/><path d="M-26,-130 h52 l-6,-36 h-40Z" fill="#c42a2a" ${grO(3)}/><rect x="-30" y="-134" width="60" height="9" fill="#e8b931"/><circle cx="-10" cy="-112" r="4" fill="#2a1a1a"/><circle cx="10" cy="-112" r="4" fill="#2a1a1a"/><path d="M0,-104 l20,4 l-20,4Z" fill="#ff9a3c"/><path d="M44,-170 V10" stroke="#8a5a2a" stroke-width="7"/><path d="M34,-170 l10,-26 l10,26Z" fill="#cfd6e0" ${grO(2)}/>` },
};
const GR_ROBE = { red: { name: "Classic red", icon: "🔴", c: ["#c42a2a", "#fff"] }, gold: { name: "Gold", icon: "🟡", c: ["#e8b931", "#c42a2a"] }, green: { name: "Holly green", icon: "🟢", c: ["#1f7a3a", "#fff"] },
  purple: { name: "Royal purple", icon: "🟣", c: ["#6a2a9a", "#e8b931"] }, frost: { name: "Frosty blue", icon: "🔵", c: ["#4a8ad0", "#fff"] }, black: { name: "Black and gold", icon: "⚫", c: ["#2a2430", "#e8b931"] } };
// On his head, at the top of his head (280, 120).
const GR_HAT = {
  classic: { name: "Santa hat", icon: "🎅", art: ([c, t]) => `<path d="M244,124 Q250,60 300,58 Q340,62 350,104 L330,100 Q320,80 300,82 Q290,110 316,124Z" fill="${c}" ${grO(3)}/><rect x="240" y="114" width="80" height="20" rx="10" fill="${t}" ${grO(3)}/><circle cx="350" cy="108" r="13" fill="${t}" ${grO(3)}/>` },
  crown: { name: "Golden crown", icon: "👑", art: () => `<path d="M246,126 L240,74 L262,96 L280,64 L298,96 L320,74 L314,126Z" fill="#e8b931" ${grO(3)}/>${[[262, 112, "#e04848"], [280, 108, "#3fae5a"], [298, 112, "#3f7be0"]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="6" fill="${c}"/>`).join("")}<circle cx="280" cy="62" r="6" fill="#fff"/>` },
  holly: { name: "Holly crown", icon: "🌿", art: () => `<path d="M244,122 Q280,106 316,122" stroke="#1f6a3a" stroke-width="12" fill="none" stroke-linecap="round"/>${[[248, 116, -30], [262, 108, -15], [280, 106, 0], [298, 108, 15], [312, 116, 30]].map(([x, y, a]) => `<path d="M${x},${y} q-6,-14 0,-26 q6,12 0,26Z" fill="#2f8a4a" ${grO(2, "#123a24")} transform="rotate(${a} ${x} ${y})"/>`).join("")}${[[256, 116], [271, 109], [289, 109], [304, 116]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#e0342a" ${grO(2)}/>`).join("")}` },
  bobble: { name: "Huge bobble hat", icon: "🧶", art: ([c, t]) => `<path d="M240,126 Q236,66 280,62 Q324,66 320,126Z" fill="${c}" ${grO(3)}/><path d="M246,96 h68 M243,110 h74" stroke="${t}" stroke-width="6"/><circle cx="280" cy="34" r="36" fill="${t}" ${grO(3)}/>` },
  antlers: { name: "Antlers", icon: "🦌", art: () => `<path d="M246,116 Q280,96 314,116" stroke="#3fae5a" stroke-width="8" fill="none"/>${[-1, 1].map(s => `<path d="M${280 + s * 26},108 q${s * 14},-40 ${s * 4},-70 m${-s * 2},26 l${s * 22},-16 m${-s * 30},30 l${-s * 18},-14" stroke="#8a5a2a" stroke-width="9" fill="none" stroke-linecap="round"/>`).join("")}` },
};
// In his hand, at (352, 244).
const GR_HELD = {
  none: { name: "Nothing", icon: "🚫", art: () => "" },
  sceptre: { name: "Candy cane sceptre", icon: "🍭", art: () => `<path d="M352,300 V178 a18,18 0 0 1 36,0" stroke="#2a1a1a" stroke-width="16" fill="none" stroke-linecap="round"/><path d="M352,300 V178 a18,18 0 0 1 36,0" stroke="#fff" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M352,300 V178 a18,18 0 0 1 36,0" stroke="#e04848" stroke-width="10" fill="none" stroke-dasharray="8 8"/>${star(370, 150, 16, "#ffd54a", grO(2))}` },
  bell: { name: "Golden bell", icon: "🔔", art: () => `<g class="grswing" style="transform-origin:352px 252px"><path d="M352,252 v18" stroke="#c42a2a" stroke-width="6"/><path d="M330,318 Q332,270 352,270 Q372,270 374,318Z" fill="#e8b931" ${grO(3)}/><circle cx="352" cy="322" r="7" fill="#a87a12"/></g>` },
  list: { name: "The Nice List", icon: "📜", art: () => `<g transform="translate(0 18)"><path d="M340,236 h44 v150 q-10,12 -22,0 q-10,-12 -22,0Z" fill="#f6ecd0" ${grO(3)}/>${Array.from({ length: 8 }, (_, i) => `<path d="M346,${252 + i * 15} h${20 + i * 7 % 13}" stroke="#7a6a5a" stroke-width="3"/>`).join("")}<text x="362" y="250" text-anchor="middle" font-size="11" font-weight="900" fill="#c42a2a">NICE</text><rect x="334" y="228" width="56" height="12" rx="6" fill="#c8a060" ${grO(2)}/></g>` },
  cocoa: { name: "Hot cocoa", icon: "☕", art: () => `<g transform="translate(0 -38)"><path d="M336,226 h32 v30 q0,10 -10,10 h-12 q-10,0 -10,-10Z" fill="#fff" ${grO(3)}/><path d="M368,232 q12,0 12,10 q0,10 -12,10" stroke="#2a1a1a" stroke-width="4" fill="none"/><path d="M344,216 q-6,-10 0,-20 M356,216 q-6,-10 0,-20" stroke="#fff" stroke-width="4" fill="none" class="grsteam"/></g>` },
  globe: { name: "Snow globe", icon: "❄️", art: () => `<path d="M330,232 h44 l-5,-14 h-34Z" fill="#8a5a2a" ${grO(3)}/><circle cx="352" cy="194" r="28" fill="#cfeaff" opacity=".85" ${grO(3, "#5a90c8")}/><path d="M352,176 l-12,22 h24Z M352,190 l-14,22 h28Z" fill="#2f8a4a"/><path d="M330,206 q22,10 44,0 v6 h-44Z" fill="#fff"/>${[[340, 184], [364, 180], [356, 200], [344, 198], [366, 196]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="2.4" fill="#fff" class="grflake" style="animation-delay:${i * .4}s"/>`).join("")}<circle cx="342" cy="182" r="6" fill="#fff" opacity=".6"/>` },
  pie: { name: "Mince pie", icon: "🥧", art: () => `<g transform="translate(0 -26)"><ellipse cx="352" cy="244" rx="26" ry="10" fill="#fff" ${grO(2)}/><path d="M332,240 q20,-22 40,0Z" fill="#d8a060" ${grO(3)}/>${star(352, 230, 7, "#f6dca0")}</g>` },
};
const GR_THRONE = {   // back (behind Santa) and front (the arms, over him)
  gold: { name: "Golden throne", icon: "🪑", back: () => `<path d="M196,340 V150 Q196,96 280,84 Q364,96 364,150 V340Z" fill="#e8b931" ${grO()}/><path d="M216,320 V158 Q216,116 280,108 Q344,116 344,158 V320Z" fill="#c42a2a"/>${[-1, 1].map(s => `<g transform="translate(${280 + s * 84} 96)"><path d="M0,0 q${s * 10},-34 ${s * 2},-56 m${-s * 2},20 l${s * 18},-12 m${-s * 24},22 l${-s * 14},-10" stroke="#a87a12" stroke-width="7" fill="none" stroke-linecap="round"/></g>`).join("")}<circle cx="280" cy="84" r="12" fill="#3fae5a" ${grO(3)}/>`, front: () => [196, 336].map(x => `<rect x="${x}" y="250" width="28" height="90" rx="6" fill="#e8b931" ${grO()}/><circle cx="${x + 14}" cy="248" r="16" fill="#e8b931" ${grO()}/>`).join("") },
  ice: { name: "Ice throne", icon: "🧊", back: () => `<path d="M190,340 L184,170 L206,190 L214,110 L240,150 L258,70 L280,120 L302,70 L320,150 L346,110 L354,190 L376,170 L370,340Z" fill="#bfe6ff" ${grO(4, "#5a90c8")}/><path d="M258,70 L268,160 M302,70 L292,160 M214,110 L224,200" stroke="#fff" stroke-width="5"/>`, front: () => [192, 336].map(x => `<path d="M${x},340 V256 L${x + 16},240 L${x + 32},256 V340Z" fill="#dff2ff" ${grO(4, "#5a90c8")}/>`).join("") },
  sleigh: { name: "Sleigh throne", icon: "🛷", back: () => `<path d="M188,340 V220 Q176,120 240,104 Q300,96 360,140 Q384,170 372,340Z" fill="#c42a2a" ${grO()}/><path d="M204,320 V220 Q198,140 244,124 Q296,116 346,152 Q362,176 356,320Z" fill="#8a1a1a"/><path d="M188,240 Q178,130 240,112" stroke="#e8b931" stroke-width="8" fill="none"/>`, front: () => `<path d="M176,340 H392 Q420,340 414,310" stroke="#e8b931" stroke-width="10" fill="none" stroke-linecap="round"/>${[192, 340].map(x => `<path d="M${x},336 V270 Q${x},250 ${x + 14},250 Q${x + 28},250 ${x + 28},270 V336Z" fill="#c42a2a" ${grO()}/>`).join("")}` },
  armchair: { name: "Comfy armchair", icon: "🛋️", back: () => `<path d="M200,340 V150 Q200,110 240,108 H320 Q360,110 360,150 V340Z" fill="#2f7a4a" ${grO()}/><path d="M230,140 v170 M280,130 v180 M330,140 v170" stroke="#1f5a34" stroke-width="5"/>`, front: () => [180, 340].map(x => `<rect x="${x}" y="236" width="40" height="104" rx="20" fill="#3a8a5a" ${grO()}/>`).join("") },
  presents: { name: "Throne of presents", icon: "🎁", back: () => [[200, 120, 70, 90, "#3f7be0"], [270, 90, 80, 120, "#e04848"], [290, 150, 70, 100, "#8a4fd6"], [210, 210, 140, 130, "#3fae5a"]].map(([x, y, w, h, c]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" ${grO()}/><path d="M${x + w / 2},${y} v${h} M${x},${y + h / 2} h${w}" stroke="#ffd54a" stroke-width="8"/>`).join("") + `<path d="M310,90 q-30,-30 -10,-34 q14,4 10,34 q20,-30 34,-22 q4,16 -34,22Z" fill="#ffd54a" ${grO(3)}/>`, front: () => [[186, 250, "#e8b931"], [336, 250, "#ff7ab8"]].map(([x, y, c]) => `<rect x="${x}" y="${y}" width="40" height="90" fill="${c}" ${grO()}/><path d="M${x + 20},${y} v90" stroke="#fff" stroke-width="6"/>`).join("") },
  candy: { name: "Candy throne", icon: "🍬", back: () => `<path d="M196,340 V140 a42,42 0 0 1 84,0 a42,42 0 0 1 84,0 V340Z" fill="#fff" ${grO()}/><path d="M196,340 V140 a42,42 0 0 1 84,0 a42,42 0 0 1 84,0 V340" stroke="#e04848" stroke-width="16" fill="none" stroke-dasharray="18 18"/><path d="M220,320 V160 H340 V320Z" fill="#ff9ac8"/>`, front: () => [196, 336].map(x => `<rect x="${x}" y="250" width="28" height="90" rx="14" fill="#fff" ${grO()}/><circle cx="${x + 14}" cy="246" r="20" fill="#3fae5a" ${grO()}/><path d="M${x + 4},236 q10,10 20,0" stroke="#fff" stroke-width="4" fill="none"/>`).join("") },
};
const GR_BEARD = {
  classic: { name: "Fluffy", icon: "🧔", art: () => `<path d="M246,150 Q240,206 262,226 Q280,240 298,226 Q320,206 314,150 Q300,176 280,178 Q260,176 246,150Z" fill="#fff" ${grO(3, "#b8c0d0")}/>` },
  long: { name: "Very, very long", icon: "📏", art: () => `<path d="M246,150 Q236,240 254,300 Q270,336 280,346 Q292,336 306,300 Q324,240 314,150 Q300,176 280,178 Q260,176 246,150Z" fill="#fff" ${grO(3, "#b8c0d0")}/><path d="M266,200 q4,60 12,120 M292,200 q-2,60 -8,110" stroke="#d8e0ec" stroke-width="4" fill="none"/>` },
  plaited: { name: "Plaited", icon: "🪢", art: () => `<path d="M246,150 Q244,190 262,200 Q280,206 298,200 Q316,190 314,150 Q300,176 280,178 Q260,176 246,150Z" fill="#fff" ${grO(3, "#b8c0d0")}/>${Array.from({ length: 5 }, (_, i) => `<ellipse cx="280" cy="${210 + i * 18}" rx="${14 - i}" ry="11" fill="#fff" ${grO(3, "#b8c0d0")}/>`).join("")}<path d="M270,298 h20" stroke="#e04848" stroke-width="7" stroke-linecap="round"/>` },
  curly: { name: "Curly", icon: "🌀", art: () => `<path d="M246,150 ${Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (1 - (i + 1) / 10), x = 280 - Math.cos(a) * 40, y = 170 + Math.sin(a) * 66; return `A14,14 0 0 0 ${x.toFixed(0)},${y.toFixed(0)}`; }).join(" ")} A14,14 0 0 0 314,150 Q300,176 280,178 Q260,176 246,150Z" fill="#fff" ${grO(3, "#b8c0d0")}/>` },
  sparkly: { name: "Sparkly", icon: "✨", art: () => GR_BEARD.classic.art() + [[262, 200], [290, 214], [300, 186], [270, 222], [282, 192]].map(([x, y], i) => `<g class="grtwinkle" style="animation-delay:${i * .3}s">${star(x, y, 6, ["#ffd54a", "#4affe0", "#ff7ab8"][i % 3])}</g>`).join("") },
};
const GR_ROWS = { wall: ["Walls", GR_WALL], pillar: ["Pillars", GR_PILLAR], lantern: ["Hanging from the ceiling", GR_LANTERN], window: ["Through the moon window", GR_WINDOW], carpet: ["Carpet", GR_CARPET], deco: ["Either side of the throne", GR_DECO],
  robe: ["Robe", GR_ROBE], hat: ["On his head", GR_HAT], beard: ["Beard", GR_BEARD], held: ["In his hand", GR_HELD], throne: ["Throne", GR_THRONE] };
const GR_START = { wall: "red", pillar: "lacquer", lantern: "red", window: "snow", carpet: "red", deco: "reindeer", robe: "red", hat: "classic", beard: "classic", held: "sceptre", throne: "gold" };
save.grotto = { court: [], ...save.grotto }; save.grotto.look = { ...GR_START, ...save.grotto.look };
for (const k in GR_ROWS) if (!GR_ROWS[k][1][save.grotto.look[k]]) save.grotto.look[k] = GR_START[k];
const grLook = k => GR_ROWS[k][1][save.grotto.look[k]];
// Where the courtiers kneel: feet [x, y], left side first.
const GR_SPOTS = [[125, 472], [52, 458], [94, 424], [435, 472], [508, 458], [466, 424]];

// Santa, sitting, with everything he's wearing and holding.
function grSanta(L = save.grotto.look) {
  const [c, t] = GR_ROBE[L.robe].c, skin = "#f6d0b0";
  return `<g id="grsanta"><ellipse cx="255" cy="336" rx="22" ry="11" fill="#1a1020"/><ellipse cx="305" cy="336" rx="22" ry="11" fill="#1a1020"/>
    <path d="M216,270 Q280,258 344,270 L352,324 Q280,334 208,324Z" fill="${c}" ${grO()}/><path d="M210,318 Q280,330 350,318 L352,330 Q280,342 208,330Z" fill="${t}" ${grO(3)}/>
    <path d="M232,182 Q280,164 328,182 L344,282 H216Z" fill="${c}" ${grO()}/><path d="M280,172 V280" stroke="${t}" stroke-width="16"/><rect x="220" y="246" width="120" height="16" fill="#1a1020"/><rect x="268" y="243" width="24" height="22" rx="3" fill="none" stroke="#e8b931" stroke-width="5"/>
    <path d="M240,190 Q214,230 224,272" stroke="#2a1a1a" stroke-width="32" fill="none" stroke-linecap="round"/><path d="M240,190 Q214,230 224,272" stroke="${c}" stroke-width="24" fill="none" stroke-linecap="round"/><circle cx="226" cy="276" r="14" fill="#fff" ${grO(3)}/>
    <path d="M320,190 Q350,206 352,240" stroke="#2a1a1a" stroke-width="32" fill="none" stroke-linecap="round"/><path d="M320,190 Q350,206 352,240" stroke="${c}" stroke-width="24" fill="none" stroke-linecap="round"/>
    <circle cx="280" cy="148" r="32" fill="${skin}" ${grO(3)}/><circle cx="262" cy="156" r="8" fill="#ff9a9a" opacity=".7"/><circle cx="298" cy="156" r="8" fill="#ff9a9a" opacity=".7"/>
    <path d="M264,140 q5,-5 10,0 M286,140 q5,-5 10,0" stroke="#2a1a1a" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M262,130 q8,-6 14,-2 M284,128 q8,-4 14,2" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none"/>
    ${GR_BEARD[L.beard].art()}<path d="M280,166 q-14,-10 -30,2 q16,8 30,0 q14,8 30,0 q-16,-12 -30,-2Z" fill="#fff" ${grO(2, "#b8c0d0")}/><circle cx="280" cy="158" r="8" fill="#f4a0a0" ${grO(2)}/>
    ${GR_HAT[L.hat].art([c, t])}</g>`;
}
// What he holds and the hand holding it: drawn after the throne's arms, so they never hide it.
const grHand = (L = save.grotto.look) => `<g id="grhand">${GR_HELD[L.held].art()}<circle cx="352" cy="244" r="14" fill="#fff" ${grO(3)}/></g>`;
function grRoom(L = save.grotto.look) {
  const [w, w2, gold] = GR_WALL[L.wall].c, [k1, k2, kind] = GR_CARPET[L.carpet].c, P = GR_PILLAR[L.pillar], D = GR_DECO[L.deco].art(), T = GR_THRONE[L.throne];
  const carpet = `<path d="M206,400 H354 L414,480 H146Z" fill="${k1}" ${grO()}/>` + (kind === 1 ? [0, 1, 2, 3].map(i => `<path d="M${226 + i * 36},400 L${190 + i * 60},480" stroke="${k2}" stroke-width="6" opacity=".7"/><path d="M${170 + i * 3},${420 + i * 16} H${390 - i * 3}" stroke="#ffd54a" stroke-width="3" opacity=".6"/>`).join("") : kind === 2 ? [0, 1, 2, 3, 4].map(i => `<path d="M${214 + i * 30},400 L${160 + i * 54},480 L${178 + i * 54},480 L${228 + i * 30},400Z" fill="${k2}"/>`).join("") : `<path d="M216,406 H344 L398,474 H162Z" fill="none" stroke="${k2}" stroke-width="5"/>`);
  return `<svg viewBox="0 0 560 480" width="560" height="480"><rect width="560" height="480" fill="${w}"/>${Array.from({ length: 7 }, (_, i) => `<path d="M${i * 90 - 10},40 V400" stroke="${w2}" stroke-width="3"/>`).join("")}
    <path d="M0,330 H560" stroke="${gold}" stroke-width="4" opacity=".6"/>${[30, 530].map(x => `<path d="M${x - 20},300 V200 a20,20 0 0 1 40,0 V300Z" fill="${w2}" stroke="${gold}" stroke-width="3" opacity=".7"/>`).join("")}
    <circle cx="280" cy="134" r="128" fill="${w2}" ${grO(5)}/><clipPath id="grwin"><circle cx="280" cy="134" r="114"/></clipPath><g clip-path="url(#grwin)"><g transform="translate(280 134) scale(.905) translate(-280 -150)">${GR_WINDOW[L.window].art()}</g></g><circle cx="280" cy="134" r="114" fill="none" stroke="${gold}" stroke-width="10"/>
    <rect y="400" width="560" height="80" fill="${shade(w2, .8)}"/><path d="M0,400 H560 M0,430 H560 M0,460 H560" stroke="#0004" stroke-width="2"/>${carpet}
    ${[[150, 380, 260], [170, 360, 220], [190, 340, 180]].map(([x, y, wd]) => `<rect x="${x}" y="${y}" width="${wd}" height="20" fill="${shade(w2, 1.3)}" ${grO(3)}/><path d="M${x},${y + 3} h${wd}" stroke="${gold}" stroke-width="3"/>`).join("")}
    ${P.art(66)}${P.art(494)}
    <path d="M-10,0 H570 V30 Q540,46 520,40 L480,34 H80 L40,40 Q20,46 -10,30Z" fill="${w2}" ${grO()}/><path d="M60,38 H500" stroke="${gold}" stroke-width="5"/>${Array.from({ length: 12 }, (_, i) => `<circle cx="${30 + i * 46}" cy="16" r="6" fill="${gold}"/>`).join("")}
    <path d="M14,40 q-14,-22 -30,-12 M546,40 q14,-22 30,-12" stroke="${gold}" stroke-width="6" fill="none"/>
    ${[[136, 120], [424, 120], [196, 80], [364, 80]].map(([x, y], i) => (i > 1 && L.lantern !== "icicles") ? "" : GR_LANTERN[L.lantern].art(x, y, i)).join("")}
    <g transform="translate(112 400) scale(.85)">${D}</g><g transform="translate(448 400) scale(-.85 .85)">${D}</g>
    <g transform="translate(280 340) scale(.78) translate(-280 -340)">${T.back()}${grSanta(L)}${T.front()}${grHand(L)}</g></svg>`;
}
// A courtier, feet at (x, y), about h tall, facing the throne.
function grCourtier(key, i) {
  const P = partnerOf(key); if (!P) return "";
  const { k, one } = P, [x, y] = GR_SPOTS[i], person = k === "pid", bw = person ? 600 : 400, left = x < 280, near = y > 460;
  if (k === "petid") { const s = (PSIZES[one.pick.psize] || 1) * (near ? .62 : .55);   // an animal: its own 200 × 200 box, feet at (100, 190), facing the throne
    return `<div class="grc ${left ? "grl" : "grr"}" style="left:${x}px;top:${y}px;z-index:${y};--d:${i * .12}s"><div class="grcb" style="left:${-100 * s}px;top:${-190 * s}px;width:${200 * s}px;height:${200 * s}px"><div style="width:200px;height:200px;transform:scale(${s});transform-origin:0 0">${animalArt(one.pick.pet, one.pick.pcolour, !left)}</div></div></div>`; }
  const z = (near ? 1.12 : 1) * (person ? .19 : k === "petid" ? .3 : .22), flip = !left && k === "petid";
  const inner = person ? personArt(one.pick) : stageOf(k, one.pick);
  return `<div class="grc ${left ? "grl" : "grr"}" style="left:${x}px;top:${y}px;z-index:${y};--d:${i * .12}s"><div class="grcb" style="left:${(-bw / 2 * z).toFixed(1)}px;top:${(-690 * z).toFixed(1)}px;width:${(bw * z).toFixed(1)}px;height:${(720 * z).toFixed(1)}px"><div style="width:${bw}px;height:720px;transform:scale(${flip ? -z : z},${z});transform-origin:${flip ? "100%" : "0"} 0;${flip ? `margin-left:${(-bw + bw * z).toFixed(1)}px` : ""}">${inner}</div></div></div>`;
}
let grTimers = [];
function drawGrotto() {
  $("stage").style.background = "#2a1014";
  $("nametag").textContent = "🎅 Santa's Grotto";
  $("grottopad").innerHTML = grRoom() + save.grotto.court.slice(0, GR_MAX).map(grCourtier).join("") + `<div id="grsay"></div>`;
  if (poleOn() && !quest.explored) { questExplored("jolly"); grSay(`Ho ho ho! So you're the one who's been looking for me, ${quest.name}! Yes, it was me in the Toy Shop.`, 6000); }
}
function grStop() { grTimers.forEach(clearTimeout); grTimers = []; $("grottopad")?.classList.remove("grbowing", "grho"); }
function grSay(text, ms = 3400) { const el = $("grsay"); if (!el) return; el.innerHTML = `<span>${esc(text)}</span>`; grTimers.push(setTimeout(() => { if (el.isConnected) el.innerHTML = ""; }, ms)); }
const GR_REPLIES = ["Ho ho ho! Rise, my loyal subjects!", "Very good. You may each have ONE mince pie.", "Ho ho ho! Have you all been good this year?", "That's quite enough bowing. My elves need a hand!", "Splendid! Now, who's been feeding my reindeer carrots?", "Rise! And somebody fetch me a cocoa."];
function grKowtow() {
  grStop();
  const pad = $("grottopad");
  if (!save.grotto.court.length) return grSay("Ho ho ho! Pick some courtiers first, and they'll bow to me!");
  void pad.offsetWidth; pad.classList.add("grbowing");
  tune([[98, 3]], .3, "sine", .09); grTimers.push(setTimeout(() => tune([[98, 3]], .3, "sine", .09), 800), setTimeout(() => tune([[98, 3]], .3, "sine", .09), 1600));
  grTimers.push(setTimeout(() => { grSay(GR_REPLIES[Math.random() * GR_REPLIES.length | 0]); tune([[392, .5], [330, .5], [262, 1]], .14, "square", .05); }, 2500), setTimeout(() => pad.classList.remove("grbowing"), 2700));
}
function grHo() {
  grStop(); const pad = $("grottopad"); void pad.offsetWidth; pad.classList.add("grho");
  grSay("Ho ho ho! Merry Christmas!"); tune([[196, .7], [0, .3], [196, .7], [0, .3], [196, 1.4]], .16, "triangle", .07);
  grTimers.push(setTimeout(() => pad.classList.remove("grho"), 1800));
}
// The panels.
const grTop = () => `<div class="brow"><button class="big go" data-grbow>🙇 Kowtow!</button><button class="big" data-grho>🎅 Ho ho ho!</button></div>`;
function grPanel(keys) {
  const L = save.grotto.look;
  return grTop() + keys.map(k => { const [title, list] = GR_ROWS[k]; return `<h3>${title}</h3><div class="strow">` + Object.entries(list).map(([v, o]) => `<button class="tbtn tbig${L[k] === v ? " on" : ""}" data-gr="${k}:${v}"><span class="tpic">${o.icon}</span>${o.name}</button>`).join("") + `</div>`; }).join("");
}
function grCourtPanel() {
  const chosen = save.grotto.court;
  const cards = (list, k, word) => list.map(s => { const key = `${k}:${s.id}`, n = chosen.indexOf(key); return `<button class="card${n >= 0 ? " on" : ""}" data-grwho="${key}">${cardPic(word, s.pick)}<div class="nm">${esc(s.name)}</div>${n >= 0 ? `<span class="wnum">${n + 1}</span>` : ""}</button>`; }).join("");
  const part = (title, k) => { const [word, list] = WED_KINDS[k]; return list().length ? `<h3>${title}</h3><div class="gallery">${cards(list(), k, word)}</div>` : ""; };
  return grTop() + `<p class="ptip">Who kneels before Santa? Tap up to ${GR_MAX}. Tap one again to send them home.</p>` +
    (anyoneMade() ? part("People", "pid") + part("Pets", "petid") + part("Trolls", "monid") + part("Aliens", "alienid") + part("Droids", "droidid") + part("Old people", "oldid") : `<div class="empty">Save somebody first, and they can come and bow to Santa!</div>`);
}
function grottoClick(e) {
  const t = e.target.closest("button"); if (!t) return;
  const d = t.dataset, G = save.grotto;
  if (d.gr) { const [k, v] = d.gr.split(":"); G.look[k] = v; store(); render(); }
  else if (d.grwho) { const i = G.court.indexOf(d.grwho); if (i >= 0) G.court.splice(i, 1); else { G.court.push(d.grwho); if (G.court.length > GR_MAX) G.court.shift(); } store(); render(); }
  else if ("grbow" in d) grKowtow();
  else if ("grho" in d) grHo();
}
function grottoSurprise() {
  const G = save.grotto, any = o => { const k = Object.keys(o); return k[Math.random() * k.length | 0]; };
  for (const k in GR_ROWS) G.look[k] = any(GR_ROWS[k][1]);
  const all = Object.entries(WED_KINDS).flatMap(([k, [, list]]) => list().map(s => `${k}:${s.id}`)).sort(() => Math.random() - .5);
  G.court = all.slice(0, Math.min(GR_MAX, all.length)); store(); render();
}

// The Grotto on the map: a palace with curling roofs under the snow. Door at (0, 0).
POLE_BUILDING_ART.grotto = () => { const L = save.grotto.look, [w, w2, gold] = GR_WALL[L.wall].c, roof = (y, hw, h) => `<path d="M${-hw - 34},${y} L${-hw * .5},${y - h} H${hw * .5} L${hw + 34},${y}Z" fill="#2f6a4a" ${poleO(5)}/><path d="M${-hw * .5},${y - h} H${hw * .5} L${hw * .5 + h * .5},${y - h * .5} Q0,${y - h * .7} ${-hw * .5 - h * .5},${y - h * .5}Z" fill="#fff"/><path d="M${-hw - 34},${y} H${hw + 34}" stroke="${gold}" stroke-width="6"/>`;
  return `<ellipse cx="0" cy="6" rx="300" ry="40" fill="#a8c4ea"/><path d="M-250,0 h500 v-24 h-500Z" fill="#cfd6e0" ${poleO()}/>
    <rect x="-200" y="-210" width="400" height="186" fill="#c42a2a" ${poleO()}/>${[-170, -100, 100, 170].map(x => `<rect x="${x - 12}" y="-210" width="24" height="186" fill="${gold}" ${poleO(3)}/>`).join("")}
    <circle cx="0" cy="-90" r="70" fill="${w2}" ${poleO(5)}/><path d="M-60,-24 V-90 a60,60 0 0 1 120,0 V-24Z" fill="#ffd97a" ${poleO(4)}/><path d="M0,-150 V-24 M-60,-90 H60" stroke="${gold}" stroke-width="5"/>
    ${roof(-200, 220, 60)}<rect x="-130" y="-340" width="260" height="90" fill="#c42a2a" ${poleO()}/>${[-100, 0, 100].map(x => `<rect x="${x - 26}" y="-322" width="52" height="56" fill="#ffd97a" ${poleO(3)}/><path d="M${x},-322 v56 M${x - 26},-294 h52" stroke="${gold}" stroke-width="3"/>`).join("")}${roof(-340, 140, 80)}
    <path d="M0,-420 V-500" stroke="${gold}" stroke-width="8"/>${star(0, -508, 26, "#ffd54a", poleO(3))}
    ${[-150, 150].map((x, i) => `<path d="M${x},-200 v30" stroke="#2a1a1a" stroke-width="3"/><rect x="${x - 15}" y="-170" width="30" height="40" fill="#ffe7a0" ${poleO(3)} class="grglow" style="animation-delay:${i * .5}s"/><path d="M${x - 18},-170 h36 l-6,-8 h-24Z M${x - 18},-130 h36 l-6,8 h-24Z" fill="#3a3030"/>`).join("")}
    <circle cx="0" cy="-232" r="26" fill="none" stroke="#2f8a4a" stroke-width="12"/><circle cx="0" cy="-206" r="6" fill="#e04848"/>`; };
