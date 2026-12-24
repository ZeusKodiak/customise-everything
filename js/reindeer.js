// The Reindeer Barn, area "Barn", at the North Pole (northpole.js): Santa's nine reindeer in their stalls. Pick one
// (tab Reindeer → rdpick, or tap its stall), name it, change how it looks (Looks → rdlook) and what it can do
// (Powers → rdpow); ✨ Show off! plays its power. Shares body.atwed.
// save.reindeer: sel (which one), deer [{name, coat, antlers, nose, harness, extra, power}] × 9. Names start rd/RD.
// A reindeer is drawn side-on facing right on a 400 × 320 board, hooves on y = 300.
const RD_COAT = { brown: ["Brown", "#8a5a32"], light: ["Fawn", "#c08a4e"], white: ["Snow white", "#f0ece4"], grey: ["Silver grey", "#9a9aa6"], black: ["Midnight", "#3a3040"],
  gold: ["Golden", "#d8a520"], purple: ["Purple", "#7a4ab0"], spotty: ["Spotty", "#a8683a"], mint: ["Mint", "#7ad8b0"] };
const rdO = (w = 4, c = "#2a1a14") => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round"`;
// Antlers from the top of the head at (0, 0), drawn for one side; the other is drawn smaller behind.
const rdBranch = (c, s, w = 9) => `<path d="M0,0 Q-6,-40 8,-70 Q20,-96 10,-120 M2,-40 Q-20,-52 -30,-76 M8,-70 Q30,-80 40,-104 M-14,-58 Q-30,-60 -40,-56" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" transform="scale(${s})"/>`;
const RD_ANTLERS = {
  classic: { name: "Branching", icon: "🦌", art: () => rdBranch("#7a5a3a", 1) },
  huge: { name: "Enormous", icon: "📏", art: () => rdBranch("#7a5a3a", 1.6, 8) },
  tiny: { name: "Teeny", icon: "🐜", art: () => rdBranch("#7a5a3a", .45, 12) },
  golden: { name: "Golden", icon: "✨", art: () => rdBranch("#e8b931", 1.1) + `<circle cx="11" cy="-132" r="6" fill="#fff" class="grtwinkle"/>` },
  candy: { name: "Candy canes", icon: "🍭", art: () => `<path d="M0,0 V-90 a20,20 0 0 1 40,0 v14" stroke="#2a1a14" stroke-width="15" fill="none" stroke-linecap="round"/><path d="M0,0 V-90 a20,20 0 0 1 40,0 v14" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M0,0 V-90 a20,20 0 0 1 40,0 v14" stroke="#e04848" stroke-width="9" fill="none" stroke-dasharray="7 7"/>` },
  ice: { name: "Ice crystals", icon: "❄️", art: () => `<path d="M0,0 L-6,-60 L-24,-80 L-4,-74 L2,-120 L12,-76 L34,-96 L14,-58 L8,0Z" fill="#bfe6ff" ${rdO(3, "#5a90c8")}/><path d="M2,-110 V-20" stroke="#fff" stroke-width="3"/>` },
  lights: { name: "With fairy lights", icon: "💡", art: () => rdBranch("#7a5a3a", 1.1) + [[2, -30], [-24, -66], [8, -70], [30, -92], [11, -118], [-38, -60]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="6" fill="${["#e04848", "#ffd54a", "#4fc3ff", "#3fae5a"][i % 4]}" class="xlit" style="animation-delay:${i * .25}s"/>`).join("") },
  none: { name: "No antlers", icon: "🚫", art: () => "" },
};
const RD_NOSE = { black: { name: "Black", icon: "⚫", c: "#1a1410" }, red: { name: "Glowing red", icon: "🔴", c: "#ff2a1a", glow: 1 }, blue: { name: "Glowing blue", icon: "🔵", c: "#3fb0ff", glow: 1 },
  gold: { name: "Gold", icon: "🟡", c: "#e8b931", glow: 1 }, rainbow: { name: "Rainbow", icon: "🌈", c: "#ff4fd8", glow: 1, cls: "rdrain" }, disco: { name: "Disco ball", icon: "🪩", c: "#d8dce8", disco: 1 } };
const RD_HARNESS = { red: { name: "Red with gold bells", icon: "🔔", c: ["#c42a2a", "#e8b931"] }, green: { name: "Green with silver bells", icon: "🟢", c: ["#1f7a3a", "#d8dce8"] }, gold: { name: "Golden", icon: "🟡", c: ["#e8b931", "#fff"] },
  blue: { name: "Blue with snowflakes", icon: "🔵", c: ["#3f7be0", "#fff"] }, none: { name: "None", icon: "🚫" } };
const RD_EXTRA = {   // [behind, in front]
  none: { name: "Nothing", icon: "🚫", art: () => ["", ""] },
  scarf: { name: "Woolly scarf", icon: "🧣", art: () => ["", `<path d="M250,120 Q276,140 300,124 L304,140 Q276,158 248,138Z" fill="#3f7be0" ${rdO(3)}/><path d="M262,136 l-12,48 l18,0 l6,-44Z" fill="#3f7be0" ${rdO(3)}/><path d="M252,176 h18" stroke="#fff" stroke-width="5"/>`] },
  saddle: { name: "Saddle", icon: "🐴", art: () => ["", `<path d="M150,124 Q190,104 236,124 L232,170 Q190,182 154,170Z" fill="#c42a2a" ${rdO(3)}/><path d="M150,124 Q140,108 152,100 M236,124 Q248,108 238,98" stroke="#7a3a1a" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M154,170 Q190,182 232,170" stroke="#e8b931" stroke-width="5" fill="none"/>`] },
  wings: { name: "Wings", icon: "🪽", art: () => [`<g class="toyflap" style="transform-origin:190px 130px"><path d="M190,130 q-30,-110 -130,-120 q20,30 20,50 q-30,0 -40,20 q30,10 40,24 q-20,14 -16,30 q60,-20 126,-4Z" fill="#fff" ${rdO(3)}/></g>`, ""] },
  boots: { name: "Rocket boots", icon: "🚀", art: () => ["", [130, 155, 225, 250].map(x => `<rect x="${x - 13}" y="270" width="26" height="26" rx="5" fill="#8a8fa0" ${rdO(3)}/><path d="M${x - 8},296 q8,26 16,0Z" fill="#ff9a3c" class="toyflame"/>`).join("")] },
  tophat: { name: "Top hat", icon: "🎩", art: () => ["", `<g transform="translate(306 56) rotate(8)"><rect x="-20" y="-50" width="40" height="46" rx="3" fill="#2e2836" ${rdO(3)}/><rect x="-32" y="-7" width="64" height="11" rx="5" fill="#2e2836" ${rdO(3)}/><rect x="-20" y="-16" width="40" height="8" fill="#c42a2a"/></g>`] },
  lights: { name: "Fairy lights", icon: "💡", art: () => ["", `<path d="M110,150 Q150,190 200,150 Q240,120 270,150" stroke="#2f6a3a" stroke-width="3" fill="none"/>${[[120, 162], [146, 176], [176, 168], [204, 150], [232, 136], [258, 142]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="7" fill="${["#e04848", "#ffd54a", "#4fc3ff", "#3fae5a"][i % 4]}" class="xlit" style="animation-delay:${i * .25}s"/>`).join("")}`] },
  bowtie: { name: "Bow tie", icon: "🎀", art: () => ["", `<path d="M268,150 l-20,-12 v24Z M268,150 l20,-12 v24Z" fill="#e04848" ${rdO(3)}/><circle cx="268" cy="150" r="6" fill="#a01a14"/>`] },
};
const RD_POWER = {
  none: { name: "No power yet", icon: "🚫", say: "No special power yet. Just flying, like every reindeer!", tune: [[392, 1], [523, 1], [659, 1], [784, 2]] },
  zoom: { name: "Super speed", icon: "⚡", say: "Zoom! Round the world and back!", tune: [[880, .3], [1175, .3], [1568, .6], [0, 1], [1568, .3], [1175, .3], [880, .6]] },
  glow: { name: "Glows in the dark", icon: "💡", say: "Lights out! Follow the nose!", tune: [[523, 1], [659, 1], [784, 2]] },
  invisible: { name: "Invisible", icon: "👻", say: "Now you see me… now you don't!", tune: [[784, .5], [659, .5], [523, .5], [392, 2]] },
  rainbow: { name: "Rainbow trail", icon: "🌈", say: "Wheeeee! Look at the colours!", tune: [[523, .5], [587, .5], [659, .5], [698, .5], [784, .5], [880, .5], [988, .5], [1047, 1.5]] },
  snow: { name: "Snow breath", icon: "🌨️", say: "Hoooooo! A white Christmas!", tune: [[1568, .5], [1319, .5], [1175, .5], [1047, 2]] },
  teleport: { name: "Teleporting", icon: "✨", say: "POP! Over here! POP! Back again!", tune: [[1047, .4], [0, .8], [1319, .4], [0, .8], [1568, .8]] },
  giant: { name: "Grows enormous", icon: "🦕", say: "Uh oh. It's a bit cosy in here now.", tune: [[131, 1], [165, 1], [196, 1], [262, 2]] },
  dance: { name: "Tap dancing", icon: "💃", say: "Tippy-tappy-tippy-tap! Ta-daa!", tune: [[659, .5], [784, .5], [659, .5], [784, .5], [880, .5], [784, .5], [659, 1], [523, 1]] },
  sing: { name: "Sings carols", icon: "🎶", say: "🎵 Jingle bells, jingle bells… 🎵", tune: [[659, .5], [659, .5], [659, 1], [659, .5], [659, .5], [659, 1], [659, .5], [784, .5], [523, .75], [587, .25], [659, 2]] },
  freeze: { name: "Stops time", icon: "⏸️", say: "Time stopped! That's how Santa does it all in one night.", tune: [[262, 2], [0, 1], [262, .5], [392, .5]] },
};
const RD_ROWS = { coat: ["Coat", RD_COAT], antlers: ["Antlers", RD_ANTLERS], nose: ["Nose", RD_NOSE], harness: ["Harness", RD_HARNESS], extra: ["Extras", RD_EXTRA], power: ["Its special power", RD_POWER] };
const RD_NAMES0 = ["Dasher", "Dancer", "Prancer", "Vixen", "Comet", "Cupid", "Donner", "Blitzen", "Rudolph"];
// Every reindeer flies already, so that isn't a power. Only Rudolph starts with one: his nose glows.
const RD_POW0 = ["none", "none", "none", "none", "none", "none", "none", "none", "glow"];
const RD_POW_WAS = ["zoom", "dance", "fly", "invisible", "rainbow", "sing", "giant", "teleport", "glow"];   // what they started with until 20 December 2026
const RD_NAMES = ["Sparkle", "Thunderhoof", "Twinkletoes", "Biscuit", "Jingles", "Snowball", "Rocket", "Nutmeg", "Pudding", "Frostbite", "Captain Antlers", "Tinsel", "Glitterhoof", "Moonbeam", "Sprout", "Clatter", "Sleighbelle", "Gingersnap", "Hoofington", "Blizzard"];
const rdStart = i => ({ name: RD_NAMES0[i], coat: i === 8 ? "light" : ["brown", "light", "brown", "grey", "brown", "light", "black", "grey"][i], antlers: i === 8 ? "tiny" : "classic", nose: i === 8 ? "red" : "black", harness: "red", extra: "none", power: RD_POW0[i] });
save.reindeer = { sel: 0, deer: [], ...save.reindeer };
// A reindeer still on the power it was given at the start loses it: it was never chosen.
if (!save.reindeer.pow0) { save.reindeer.deer.forEach((D, i) => { if (D && D.power === RD_POW_WAS[i] && i < 8) D.power = "none"; }); save.reindeer.pow0 = 1; }
for (let i = 0; i < 9; i++) { const D = save.reindeer.deer[i] = { ...rdStart(i), ...save.reindeer.deer[i] }; for (const k in RD_ROWS) if (!RD_ROWS[k][1][D[k]]) D[k] = rdStart(i)[k]; }
const rdNow = () => save.reindeer.deer[save.reindeer.sel];
// The reindeer. Its body, neck, head and near legs are one shape: every outline first, then every colour over the joins.
// In a top hat the antlers lean back behind it.
function rdArt(D) {
  const c = RD_COAT[D.coat][1], belly = shade(c, 1.3), dark = shade(c, .72), N = RD_NOSE[D.nose], H = RD_HARNESS[D.harness], [behind, front] = RD_EXTRA[D.extra].art(), A = RD_ANTLERS[D.antlers].art(), hat = D.extra === "tophat";
  const legD = x => `M${x},190 Q${x - 4},240 ${x + 2},288`, hoof = x => `<path d="M${x - 10},286 h24 l2,14 h-28Z" fill="#2a1a14"/>`, line = (d, w, col) => `<path d="${d}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
  const far = x => line(legD(x), 24, "#2a1a14") + line(legD(x), 16, dark) + hoof(x);
  const spots = D.coat === "spotty" ? [[150, 150], [190, 138], [220, 160], [170, 180], [124, 172], [208, 128]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="10" ry="7" fill="#fff" opacity=".85"/>`).join("") : "";
  const NECK = "M226,132 Q262,108 280,66 L320,92 Q300,124 282,172 Q250,196 226,180Z", HEAD = "M280,66 Q300,52 322,64 Q352,80 352,96 Q350,110 330,110 Q306,112 288,98Z", edge = `fill="#2a1a14" stroke="#2a1a14" stroke-width="8" stroke-linejoin="round"`;
  return `<svg viewBox="0 0 400 320" width="100%" height="100%" overflow="visible">${behind}<g transform="translate(${hat ? "284 66) rotate(-52" : "296 58"}) scale(-.8 .8)" opacity=".85">${A}</g>${far(155)}${far(250)}
    <path d="M102,150 q-26,-14 -18,-34 q16,6 22,22" fill="#fff" ${rdO(3)}/>
    <ellipse cx="190" cy="160" rx="96" ry="50" ${edge}/><path d="${NECK}" ${edge}/><path d="${HEAD}" ${edge}/>${line(legD(130), 24, "#2a1a14")}${line(legD(225), 24, "#2a1a14")}
    <g transform="translate(${hat ? "288 66) rotate(-38" : "304 58"})">${A}</g><path d="M284,68 q-24,-16 -34,-4 q12,16 32,12Z" fill="${c}" ${rdO(3)}/>
    <ellipse cx="190" cy="160" rx="96" ry="50" fill="${c}"/><path d="${NECK}" fill="${c}"/><path d="${HEAD}" fill="${c}"/><path d="M110,178 Q190,214 270,178 Q190,200 110,178Z" fill="${belly}"/>${spots}
    ${line(legD(130), 16, c)}${line(legD(225), 16, c)}${hoof(130)}${hoof(225)}${line("M117,196 Q116,180 126,170 M212,196 Q211,182 220,172", 3, dark)}
    <path d="M318,96 Q334,104 350,98" stroke="${dark}" stroke-width="3" fill="none"/>
    <circle cx="308" cy="76" r="6" fill="#1a1410"/><circle cx="306" cy="74" r="2" fill="#fff"/><path d="M300,68 q8,-6 14,0" stroke="#1a1410" stroke-width="2.5" fill="none"/>
    ${N.glow ? `<circle cx="352" cy="92" r="22" fill="${N.c}" opacity=".35" class="rdglow ${N.cls || ""}"/>` : ""}<circle cx="352" cy="92" r="${N.disco ? 11 : 10}" fill="${N.c}" ${rdO(3)} class="${N.cls || ""}"/>${N.disco ? `<path d="M344,88 h16 M342,94 h20 M352,82 v20" stroke="#8a8fa0" stroke-width="1.5"/><circle cx="348" cy="88" r="2.5" fill="#fff" class="grtwinkle"/>` : `<circle cx="348" cy="88" r="3" fill="#fff" opacity=".6"/>`}
    ${H.c ? `<path d="M254,112 Q262,150 252,192" stroke="${H.c[0]}" stroke-width="12" fill="none"/><path d="M98,150 Q180,130 254,150" stroke="${H.c[0]}" stroke-width="10" fill="none"/>${[[254, 140], [254, 166], [252, 190]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8" fill="${H.c[1]}" ${rdO(2)}/>`).join("")}` : ""}${front}</svg>`;
}
// The barn: stalls with every reindeer's name along the back, hay, lanterns; the chosen one in front.
function drawBarn() {
  const R = save.reindeer;
  $("stage").style.background = "#3a2414";
  $("nametag").textContent = `🦌 ${R.deer[R.sel].name}`;
  $("rdpad").innerHTML = `<svg viewBox="0 0 560 480" width="560" height="480"><rect width="560" height="480" fill="#6a3e22"/>${Array.from({ length: 20 }, (_, i) => `<path d="M${i * 30},0 V320" stroke="#4a2a14" stroke-width="3"/>`).join("")}
      <path d="M0,40 H560" stroke="#3a2010" stroke-width="22"/><path d="M0,40 L80,0 M560,40 L480,0" stroke="#3a2010" stroke-width="14"/>${[[140, 30], [420, 30]].map(([x, y], i) => `<path d="M${x},${y + 10} v14" stroke="#1a1410" stroke-width="3"/><rect x="${x - 12}" y="${y + 24}" width="24" height="30" rx="5" fill="#ffd97a" ${rdO(3)} class="grglow" style="animation-delay:${i * .6}s"/>`).join("")}
      <rect x="236" y="56" width="88" height="60" fill="#1a2a5a" ${rdO()}/><path d="M280,56 v60 M236,86 h88" stroke="#3a2010" stroke-width="5"/>${[0, 1, 2, 3, 4].map(i => `<circle cx="${246 + i * 18}" cy="${66 + (i * 23) % 40}" r="2.5" fill="#fff" class="grflake" style="animation-delay:${i * .7}s"/>`).join("")}
      <rect y="320" width="560" height="160" fill="#c8a04a"/>${Array.from({ length: 50 }, (_, i) => `<path d="M${srnd(i + 900) * 560},${330 + srnd(i + 950) * 150} l${(srnd(i + 990) - .5) * 30},-6" stroke="#a8802a" stroke-width="3"/>`).join("")}
      ${[[30, 330], [520, 340]].map(([x, y]) => `<rect x="${x - 40}" y="${y - 40}" width="80" height="50" rx="8" fill="#e0b85a" ${rdO(3)}/><path d="M${x - 40},${y - 24} h80 M${x - 40},${y - 8} h80" stroke="#a8802a" stroke-width="3"/>`).join("")}</svg>
    <div id="rdstalls">${R.deer.map((D, i) => `<button class="rdstall${i === R.sel ? " on" : ""}" data-rdpick="${i}" title="${esc(D.name)}"><span class="rdhead">${rdArt({ ...D, extra: "none", harness: "none" })}</span><b>${esc(D.name)}</b></button>`).join("")}</div>
    <div id="rdrig">${rdArt(R.deer[R.sel])}</div><div id="rdfx"></div><div id="rdsay"></div>`;
}
let rdTimers = [];
function rdStop() { rdTimers.forEach(clearTimeout); rdTimers = []; const p = $("rdpad"); if (p) { p.className = ""; if ($("rdfx")) $("rdfx").innerHTML = ""; if ($("rdsay")) $("rdsay").innerHTML = ""; } }
function rdShow() {
  rdStop();
  const D = rdNow(), P = RD_POWER[D.power], pad = $("rdpad"); void pad.offsetWidth; pad.className = "rp-" + D.power;
  $("rdsay").innerHTML = `<span>${esc(D.name)}: ${esc(P.say)}</span>`;
  const fx = $("rdfx");
  if (D.power === "snow") fx.innerHTML = Array.from({ length: 24 }, (_, i) => `<i class="rdflake" style="--dx:${(80 + srnd(i + 10) * 220).toFixed(0)}px;--dy:${((srnd(i + 40) - .5) * 160).toFixed(0)}px;animation-delay:${(i * .07).toFixed(2)}s">❄️</i>`).join("");
  if (D.power === "rainbow") fx.innerHTML = `<svg class="rdtrail" viewBox="0 0 420 260">${["#e04848", "#ff9a3c", "#ffd54a", "#3fae5a", "#3f7be0", "#8a4fd6"].map((c, i) => `<path d="M${20 + i * 9},260 A${190 - i * 9},${220 - i * 9} 0 0 1 ${400 - i * 9},260" stroke="${c}" stroke-width="10" fill="none"/>`).join("")}</svg>`;
  if (D.power === "teleport") fx.innerHTML = `<i class="rdpop" style="left:270px;top:300px">💥</i><i class="rdpop" style="left:90px;top:300px;animation-delay:.9s">✨</i><i class="rdpop" style="left:270px;top:300px;animation-delay:1.9s">✨</i>`;
  if (D.power === "sing" || D.power === "dance") fx.innerHTML = Array.from({ length: 8 }, (_, i) => `<i class="toynote" style="left:${56 + (i % 4) * 4}%;top:52%;animation-delay:${i * .3}s">${i % 2 ? "🎵" : "🎶"}</i>`).join("");
  if (D.power === "freeze") fx.innerHTML = `<div class="rdclock">⏸️</div>`;
  tune(P.tune, .18, D.power === "sing" ? "triangle" : "square", .05);
  rdTimers.push(setTimeout(rdStop, D.power === "zoom" ? 5200 : 3200));
}
// The panels.
const rdTop = () => `<div class="bkownhead"><button class="ownname" data-rdname>✏️ ${esc(rdNow().name)}</button><button class="big" data-rdroll title="Make up a name">🎲</button><button class="big go" data-rdshow>✨ Show off!</button></div>`;
function rdPickPanel() {
  const R = save.reindeer;
  return rdTop() + `<p class="ptip">Santa's nine reindeer. Tap one to look after it.</p><div class="books">` + R.deer.map((D, i) => `<button class="bookcard toycard${i === R.sel ? " on" : ""}" data-rdpick="${i}"><span class="bcover">${rdArt(D)}</span><span class="bname">${esc(D.name)}</span><span class="bat">${RD_POWER[D.power].icon} ${RD_POWER[D.power].name}</span></button>`).join("") + `</div>`;
}
function rdPanel(keys) {
  const D = rdNow();
  return rdTop() + keys.map(k => { const [title, list] = RD_ROWS[k]; return `<h3>${title}</h3><div class="strow">` + Object.entries(list).map(([v, o]) => {
    const pic = list === RD_COAT ? `<span class="tpic" style="background:${o[1]}"></span>` : `<span class="tpic">${o.icon}</span>`;
    return `<button class="tbtn tbig${D[k] === v ? " on" : ""}" data-rd="${k}:${v}">${pic}${o.name || o[0]}</button>`; }).join("") + `</div>`; }).join("");
}
async function barnClick(e) {
  const t = e.target.closest("button"); if (!t) return;
  const d = t.dataset, R = save.reindeer, D = rdNow();
  if (d.rdpick != null) { R.sel = +d.rdpick; store(); render(); }
  else if (d.rd) { const [k, v] = d.rd.split(":"); D[k] = v; store(); render(); if (k === "power") rdShow(); }
  else if ("rdshow" in d) rdShow();
  else if ("rdroll" in d) { D.name = rdRandomName(); store(); render(); }
  else if ("rdname" in d) { const n = await ask("What's this reindeer called?", "💾 Save", "Cancel", D.name, NAME_MAX, rdRandomName); if (n === null || !n.trim()) return; D.name = n.trim(); store(); render(); }
}
const rdRandomName = () => { const used = save.reindeer.deer.map(d => d.name), free = RD_NAMES.filter(n => !used.includes(n)); return free[Math.random() * free.length | 0] || RD_NAMES[0]; };
$("rdpad").addEventListener("click", barnClick);
function barnSurprise() { const D = rdNow(), any = o => { const k = Object.keys(o); return k[Math.random() * k.length | 0]; }; for (const k in RD_ROWS) D[k] = any(RD_ROWS[k][1]); D.name = rdRandomName(); store(); render(); rdShow(); }

// The barn on the map: red, with big doors, a hay loft, antlers over the door and a reindeer weathervane. Door at (0, 0).
POLE_BUILDING_ART.barn = () => { const D = save.reindeer.deer[save.reindeer.sel];
  return `<ellipse cx="0" cy="6" rx="260" ry="34" fill="#a8c4ea"/><path d="M-220,0 V-200 L-130,-300 H130 L220,-200 V0Z" fill="#b8302a" ${poleO()}/>${Array.from({ length: 14 }, (_, i) => `<path d="M${-200 + i * 30},-6 V${-200 - Math.max(0, 100 - Math.abs(-200 + i * 30) * .75)}" stroke="#8a2018" stroke-width="3"/>`).join("")}
    <path d="M-236,-196 L-136,-310 H136 L236,-196" stroke="#fff" stroke-width="22" fill="none" stroke-linejoin="round"/><path d="M-226,-196 L-130,-304 H130 L226,-196" stroke="#26304a" stroke-width="4" fill="none"/>
    <rect x="-50" y="-260" width="100" height="70" fill="#3a2418" ${poleO(4)}/><path d="M-46,-190 V-222 Q-30,-236 -10,-226 Q10,-240 28,-226 Q42,-232 46,-218 V-190Z" fill="#e8c15a"/><path d="M-36,-214 l8,-6 M-8,-220 l4,-8 M18,-216 l8,-6 M-30,-200 l10,-4 M6,-204 l10,-6" stroke="#b8902a" stroke-width="3"/><rect x="-50" y="-260" width="100" height="70" fill="none" stroke="#fff" stroke-width="6"/>
    <rect x="-90" y="-160" width="180" height="160" fill="#fff" ${poleO()}/><rect x="-80" y="-150" width="76" height="150" fill="#b8302a"/><rect x="4" y="-150" width="76" height="150" fill="#b8302a"/><path d="M-80,-150 l76,150 M-4,-150 l-76,150 M4,-150 l76,150 M80,-150 l-76,150" stroke="#fff" stroke-width="7"/>
    <circle cx="0" cy="-174" r="16" fill="none" stroke="#2f8a4a" stroke-width="8"/><circle cx="0" cy="-160" r="4" fill="#e04848"/>
    <filter id="rdvane" color-interpolation-filters="sRGB"><feColorMatrix values="0 0 0 0 .15  0 0 0 0 .19  0 0 0 0 .29  0 0 0 1 0"/></filter><path d="M0,-310 V-392 M-34,-360 H34" stroke="#26304a" stroke-width="5"/><path d="M34,-360 l-12,-8 v16Z M-34,-360 l10,-7 v14Z" fill="#26304a"/><g filter="url(#rdvane)">${nest(rdArt({ ...rdStart(0), antlers: "classic" }), -44, -452, 88, 70)}</g>
    ${[-160, 160].map(x => `<rect x="${x - 30}" y="-140" width="60" height="50" fill="#ffd97a" ${poleO(3)}/><path d="M${x},-140 v50 M${x - 30},-115 h60" stroke="#fff" stroke-width="5"/>`).join("")}
    ${nest(rdArt({ ...D, extra: "none" }), 96, -128, 160, 128)}`; };   // the chosen reindeer, waiting by the door
