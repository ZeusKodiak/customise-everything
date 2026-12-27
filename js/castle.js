// The Castle: armour and weapons for a person (armour.js draws them; the stage is the ordinary person stage), and
// the Quests tab. A quest is vowed by whoever is on the stage. It puts its own building on the town map, one at a
// time; once that has been explored, coming back here and pressing Complete Quest gives the reward and takes the
// building away. `quest` is only in memory, so every new game starts with no quest and no quest building.
// save.castle: done {quest: times completed}, gold (the treasury), and the mini-games' bests.
// To add a quest: a line in QUESTS, its building in QUEST_BUILDINGS with art in QUEST_ART (below), and a prize in
// options.js's QUEST_PRIZES. Its place calls questExplored(id) when it has been explored.
// For an hour the Monster Rampage's prize was a shield: anybody who has it gets the Magic Slayer instead.
for (const p of [save.pick, ...save.people.map(x => x.pick)]) if (p.cshield === "eye") { p.cshield = "none"; p.weapon = "slayer"; }
save.castle = { done: {}, gold: 0, lairBest: 0, goblinBest: 0, rampBest: 0, ...save.castle };
const QUESTS = {
  goblins: { name: "Stop the Goblin Bandits", icon: "👺", vow: "stop the Goblin Bandits", place: "Bandit Camp", says: "Goblins are robbing travellers in Misty Woods! Find their camp and beat every last one." },
  lair: { name: "Steal the Dragon's Treasure", icon: "🐉", vow: "steal the Dragon's treasure", place: "Dragon's Lair", says: "A dragon sleeps on a mountain of gold in the hills. Pinch what you can, and dodge the flames!" },
  portal: { name: "Explore the Dark Portal", icon: "🌀", vow: "explore the Dark Portal", place: "Dark Portal", get says() { return "A strange gate has opened in Boggy Marsh. Step through, and see " + (save.monsterWorld.name ? `${mwName(true)} on the other side…` : "what lies on the other side…"); } },
};
QUESTS.rampage = { name: "Monster Rampage!", icon: "💥", vow: "stop the monster's rampage", place: "Dark Portal", needs: "portal", hint: "Go through the Dark Portal and find the monster!", get says() { return `${rampMonster().name} has broken out of the Monster Pit! It's stamping all over ${mwName(true)}. Somebody has to stop it!`; } };   // rampage.js
// Christmas's quest stays last in the Castle's list: put new quests above it.
QUESTS.jolly = { name: "Rumours of a Jolly Man", icon: "🎅", vow: "find the Jolly Man", place: "Toy Shop", hint: "Something strange is going on at the Toy Shop. Go and look!", says: "Sleigh bells at midnight. Sooty footprints. Toys in the Toy Shop that nobody made… Find out who's behind it!" };   // no building: the Toy Shop gets a tab (northpole.js)
// A quest that needs another one done first can't be picked until then.
const questLocked = id => QUESTS[id].needs && !save.castle.done[QUESTS[id].needs];
const QUEST_GOLD = 100;
let quest = null;   // {q: which quest, name and pick: who vowed it, id: their saved id, explored}

// The quests' buildings. They always have a clearing kept for them (townplan.js), but only the quest you're on shows.
const QUEST_BUILDINGS = [
  { id: "camp", quest: "goblins", name: "Bandit Camp", icon: "👺", area: "Goblins", x: 1260, y: 660 },        // Misty Woods
  { id: "lair", quest: "lair", name: "Dragon's Lair", icon: "🐉", area: "Lair", x: 5060, y: 800 },            // the hills
  { id: "portal", quest: "portal", also: "rampage", name: "Dark Portal", icon: "🌀", area: "Portal", x: 5960, y: 3290 },           // Boggy Marsh; leads to the Monster Dimension (monsterworld.js)
];
const QUEST_SIZE = { camp: [210, 250], lair: [210, 300], portal: [150, 310] };   // half the width, and the height
const questBuilding = () => quest ? QUEST_BUILDINGS.find(b => b.quest === quest.q || b.also === quest.q) : null;
const questBuildings = () => [questBuilding()].filter(Boolean);   // the Dark Portal too: it's only there while a quest needs it
const QUEST_ART = {
  camp: () => { const tent = (x, s, c) => `<g transform="translate(${x} 0) scale(${s})"><path d="M-84,0 L0,-150 L84,0Z" fill="${c}" ${ol()}/><path d="M-24,0 L0,-96 L24,0Z" fill="#241a2e"/><path d="M0,-150 L-10,-176 M0,-150 L12,-174" stroke="#5e3b20" stroke-width="7" stroke-linecap="round"/><path d="M-58,-30 l22,-8 M36,-70 l18,14" stroke="#2a2550" stroke-width="4"/><rect x="36" y="-44" width="24" height="22" fill="#c9a06a" ${ol("#5e3b20", 3)} transform="rotate(12 48 -33)"/></g>`;
    return `${[-196, -160, 160, 196].map((x, i) => `<path d="M${x - 11},0 V${-88 - i % 2 * 14} l11,-20 l11,20 V0Z" fill="#7a5134" ${ol("#3f2614", 4)}/>`).join("")}${tent(-92, 1.05, "#8a6a3a")}${tent(96, .95, "#6b7a3a")}${tent(0, 1.35, "#9c4a36")}
      <g transform="translate(0 -226)"><path d="M0,20 V-26" stroke="#3f2614" stroke-width="7"/><path d="M3,-26 q34,-10 66,4 l-14,16 l14,18 q-34,-12 -66,-2Z" fill="#241a2e" ${ol("#100b18", 3)}/><circle cx="28" cy="-8" r="9" fill="#f4f2ea"/><circle cx="25" cy="-9" r="2.4" fill="#241a2e"/><circle cx="32" cy="-9" r="2.4" fill="#241a2e"/></g>
      <g transform="translate(-6 16)"><path d="M-34,4 L34,-8 M-34,-8 L34,4" stroke="#5e3b20" stroke-width="11" stroke-linecap="round"/><path d="M-22,-8 Q-28,-38 -6,-58 Q-6,-40 4,-34 Q8,-48 16,-54 Q32,-28 20,-8Z" fill="#ff9a3c" class="tflame"/><path d="M-10,-8 Q-12,-26 2,-36 Q14,-20 10,-8Z" fill="#ffe08a"/></g>
      ${[[-140, -4, 1], [142, 0, -1]].map(([x, y, d]) => `<g transform="translate(${x} ${y}) scale(${.62 * d} .62)">${gobArt("grunt", true)}</g>`).join("")}`; },
  lair: () => `<path d="M-210,0 L-176,-110 L-128,-160 L-96,-246 L-40,-236 L6,-300 L70,-252 L112,-176 L168,-130 L210,0Z" fill="#6d6478" ${ol()}/><path d="M-176,-110 L-120,-84 L-128,-160 M-40,-236 L-58,-190 M112,-176 L92,-130 L168,-130 M6,-300 L20,-240" stroke="#4c4558" stroke-width="5" fill="none"/>
    <path d="M-104,0 Q-112,-150 0,-158 Q112,-150 104,0Z" fill="#160f1c" ${ol("#2a2033", 5)}/>${[-74, -42, -10, 24, 58].map((x, i) => `<path d="M${x},${-140 + Math.abs(x) * .24} l10,${34 + i % 2 * 12} l12,${-34 - i % 2 * 12}Z" fill="#544b60"/>`).join("")}
    <g class="lairglow"><ellipse cx="0" cy="-70" rx="80" ry="50" fill="#ff7a1a" opacity=".28"/></g><g class="laireyes"><path d="M-46,-92 Q-30,-108 -12,-88 Q-30,-80 -46,-92Z M46,-92 Q30,-108 12,-88 Q30,-80 46,-92Z" fill="#ffd23f"/><path d="M-30,-98 V-84 M30,-98 V-84" stroke="#160f1c" stroke-width="5"/></g>
    <path d="M-90,0 Q-60,-34 -20,-26 Q10,-44 46,-24 Q80,-28 96,0Z" fill="#f2c230" ${ol("#a87a12", 4)}/>${[-60, -24, 8, 44, 70].map((x, i) => `<circle cx="${x}" cy="${-10 - i % 2 * 9}" r="7" fill="#ffe89a" stroke="#a87a12" stroke-width="2"/>`).join("")}
    <path d="M128,0 l8,-40 l12,0 l6,40Z M146,-46 a15,15 0 1 0 -8,0Z" fill="#f4f2ea" ${ol("#8a8474", 3)}/><circle cx="136" cy="-60" r="3.5" fill="#2a2033"/><circle cx="147" cy="-60" r="3.5" fill="#2a2033"/><path d="M-160,-4 l34,-9 M-154,-14 l24,16" stroke="#f4f2ea" stroke-width="9" stroke-linecap="round"/>`,
  portal: () => portalArt(...mwLook("portal").c),   // in the colours chosen inside it (portal.js), like the other side
};
// The portal, used here and in the Monster Dimension.
function portalArt(c, c2) {
  return `<path d="M-150,0 L-138,-190 L-96,-280 L-30,-310 H30 L96,-280 L138,-190 L150,0 H96 L88,-176 L58,-236 L0,-256 L-58,-236 L-88,-176 L-96,0Z" fill="#3a3450" ${ol("#17122a", 6)}/>
    <path d="M-96,0 L-88,-176 L-58,-236 L0,-256 L58,-236 L88,-176 L96,0Z" fill="#1b0d33"/><clipPath id="pclip"><path d="M-96,0 L-88,-176 L-58,-236 L0,-256 L58,-236 L88,-176 L96,0Z"/></clipPath><g clip-path="url(#pclip)"><g class="pswirl" style="transform-origin:0 -126px">${[0, 60, 120, 180, 240, 300].map((a, i) => `<path d="M0,-126 q70,-30 66,-112 q60,90 -66,112Z" fill="${i % 2 ? c : c2}" opacity=".6" transform="rotate(${a} 0 -126)"/>`).join("")}</g><circle cx="0" cy="-126" r="30" fill="#fff" opacity=".85"/><circle cx="0" cy="-126" r="56" fill="#fff" opacity=".2"/></g>
    ${[[-122, -90], [122, -90], [-114, -190], [114, -190], [-62, -272], [62, -272], [0, -286]].map(([x, y], i) => `<path d="M${x},${y - 14} l9,14 l-9,14 l-9,-14Z" fill="${c}" class="prune" style="animation-delay:${i * .3}s"/>`).join("")}<path d="M-172,0 l14,-52 l22,-20 l10,72Z M172,0 l-14,-46 l-24,-18 l-8,64Z" fill="#4b4466" ${ol("#17122a", 4)}/>`;
}

// The Castle on the map, with its front door at (0, 0).
BUILDING_ART.castle = () => { const w = bc("castle", "wall", "#a9b0c2"), d = shade(w, .78), r = bc("castle", "roof", "#3f58b8"), e = ol(undefined, 5);
  const teeth = (x1, x2, y, n) => { const s = (x2 - x1) / (2 * n - 1); return Array.from({ length: n }, (_, i) => `<rect x="${(x1 + i * 2 * s).toFixed(1)}" y="${y - 24}" width="${s.toFixed(1)}" height="28" fill="${w}" ${ol(undefined, 4)}/>`).join(""); };
  const bricks = (x1, x2, y1, y2, n) => Array.from({ length: n }, (_, i) => { const x = x1 + 8 + srnd(i + x1 * 3 + 900) * (x2 - x1 - 44), y = y1 + 10 + srnd(i * 7 + y2 + 1200) * (y2 - y1 - 24); return `<path d="M${x.toFixed(0)},${y.toFixed(0)} h26 v12 h-26Z" fill="${d}" opacity=".55"/>`; }).join("");
  const tower = (x, hw, h, roof) => `<rect x="${x - hw}" y="${-h}" width="${hw * 2}" height="${h}" fill="${w}" ${e}/>${bricks(x - hw, x + hw, -h, -30, 9)}<rect x="${x - hw - 10}" y="${-h - 12}" width="${hw * 2 + 20}" height="22" fill="${d}" ${ol(undefined, 4)}/>
    <path d="M${x - hw - 18},${-h - 10} L${x},${-h - roof} L${x + hw + 18},${-h - 10}Z" fill="${r}" ${e}/><path d="M${x - 8},${-h - 10} L${x},${-h - roof + 12} L${x + 14},${-h - 10}Z" fill="#fff" opacity=".16"/>
    <path d="M${x},${-h - roof} v-40" stroke="#2a2550" stroke-width="5"/><path d="M${x + 2},${-h - roof - 40} l44,12 l-44,14Z" fill="#f2c230" ${ol(undefined, 3)} class="cpennant"/>
    <path d="M${x - 11},${-h + 88} v-36 a11,13 0 0 1 22,0 v36Z" fill="#2a2550"/><path d="M${x - 7},${-h + 84} v-30 a7,9 0 0 1 14,0 v30Z" fill="#ffd97a"/>`;
  return `${tower(-118, 44, 300, 110)}${tower(118, 44, 300, 110)}<rect x="-104" y="-250" width="208" height="250" fill="${d}" ${e}/>${teeth(-104, 104, -250, 5)}
    <rect x="-230" y="-150" width="460" height="150" fill="${w}" ${e}/>${teeth(-230, 230, -150, 11)}${bricks(-150, 150, -146, -10, 14)}${tower(-224, 46, 220, 120)}${tower(224, 46, 220, 120)}
    <rect x="-74" y="-196" width="148" height="196" fill="${w}" ${e}/>${teeth(-74, 74, -196, 4)}
    <path d="M-44,0 v-78 a44,46 0 0 1 88,0 v78Z" fill="#241a2e" ${e}/><path d="M-26,0 v-110 M-9,0 v-122 M9,0 v-122 M26,0 v-110 M-44,-34 h88 M-44,-70 h88 M-38,-100 h76" stroke="#8a94a6" stroke-width="5"/><path d="M-44,0 v-78 a44,46 0 0 1 88,0 v78" fill="none" stroke="${d}" stroke-width="10"/>
    ${[-118, 118].map(x => `<path d="M${x - 20},-128 h40 v72 l-20,-16 l-20,16Z" fill="${r}" ${ol(undefined, 4)}/><path d="M${x - 10},-92 l-2,-16 l7,6 l5,-9 l5,9 l7,-6 l-2,16Z" fill="#f2c230"/>`).join("")}
    ${[-62, 62].map(x => `<path d="M${x},-64 v22" stroke="#5e3b20" stroke-width="7"/><path d="M${x - 10},-62 q-4,-18 10,-30 q14,12 10,30Z" fill="#ff9a3c" class="tflame"/>`).join("")}`; };

// Inside: the throne room behind the person (BACKDROPS, art.js), and the treasury's gold on its floor (#castlepad).
BACKDROPS.Castle = `url('data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 480" width="560" height="480"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#39405e"/><stop offset="1" stop-color="#5b6386"/></linearGradient></defs><rect width="560" height="480" fill="url(#g)"/>
  ${Array.from({ length: 11 }, (_, r) => Array.from({ length: 9 }, (_, c) => `<rect x="${c * 72 - (r % 2) * 36}" y="${r * 36}" width="68" height="32" rx="4" fill="#fff" opacity="${(.03 + ((r * 5 + c * 3) % 4) * .012).toFixed(3)}"/>`).join("")).join("")}
  ${[92, 468].map(x => `<path d="M${x - 34},230 V120 a34,44 0 0 1 68,0 V230Z" fill="#8fb8ff" stroke="#23273e" stroke-width="7"/><path d="M${x - 34},176 L${x},120 L${x + 34},176 L${x},230Z" fill="#d23b3b" opacity=".65"/><path d="M${x},76 V230 M${x - 34},160 H${x + 34}" stroke="#23273e" stroke-width="5"/>`).join("")}
  ${[180, 380].map(x => `<path d="M${x - 34},26 H${x + 34} V206 L${x},178 L${x - 34},206Z" fill="#2f3f9c" stroke="#f2c230" stroke-width="5"/><path d="M${x - 17},112 l-4,-30 l13,11 l8,-18 l8,18 l13,-11 l-4,30Z" fill="#f2c230"/><path d="M${x - 44},26 H${x + 44}" stroke="#8a5a34" stroke-width="9" stroke-linecap="round"/>`).join("")}
  <path d="M220,392 V150 L244,118 L262,142 L280,98 L298,142 L316,118 L340,150 V392Z" fill="#a8741f" stroke="#5e3b10" stroke-width="6"/><path d="M238,392 V164 H322 V392Z" fill="#a3262f"/><circle cx="280" cy="126" r="9" fill="#e04848"/>
  ${[38, 522].map(x => `<path d="M${x - 24},0 H${x + 24} V400 H${x - 24}Z" fill="#767f9f" stroke="#23273e" stroke-width="5"/><path d="M${x - 32},392 H${x + 32} V410 H${x - 32}Z M${x - 32},0 H${x + 32} V16 H${x - 32}Z" fill="#8e97b6" stroke="#23273e" stroke-width="4"/>`).join("")}
  <rect y="392" width="560" height="88" fill="#3a3f58"/><path d="M0,392 H560 M0,424 H560 M0,456 H560 M80,392 L40,480 M200,392 L180,480 M360,392 L380,480 M480,392 L520,480" stroke="#2a2e44" stroke-width="3"/><path d="M190,392 H370 L440,480 H120Z" fill="#a3262f"/><path d="M196,392 L132,480 M364,392 L428,480" stroke="#f2c230" stroke-width="6"/></svg>`)}') center / cover no-repeat`;
function goldPile(n) {
  if (!n) return "";
  const coins = Math.min(70, 8 + Math.floor(n / QUEST_GOLD) * 7), row = Math.ceil(Math.sqrt(coins * 2)); let left = coins, s = "";
  for (let r = 0; left > 0; r++) for (let i = 0; i < Math.max(1, row - r) && left > 0; i++, left--) s += `<ellipse cx="${(75 + (i - (Math.max(1, row - r) - 1) / 2) * 13 + srnd(i + r * 9) * 4).toFixed(1)}" cy="${84 - r * 9}" rx="10" ry="6" fill="${(i + r) % 3 ? "#f2c230" : "#ffe08a"}" stroke="#a87a12" stroke-width="2"/>`;
  return `<svg viewBox="0 0 150 96" width="150" height="96" overflow="visible">${s}</svg>`;
}
// Called by draw (game.js) in every building: keeps the hero of the quest looking as they do now, and dresses the Castle.
function castleStage() {
  if (quest && PERSON_AREAS.includes(area) && (save.people[save.editing]?.id ?? null) === quest.id) quest.pick = lookOf(save.pick, PERSON);
  $("castlepad").innerHTML = area === "Castle" ? `<div class="cgold">${goldPile(save.castle.gold)}</div>` : "";
  if (area !== "Castle") castleSay("");
}
let castleTimer = 0;
function castleSay(text, ms = 4200) {
  clearTimeout(castleTimer);
  $("castlesay").innerHTML = text ? `<span>${esc(text)}</span>` : "";
  if (text) castleTimer = setTimeout(() => castleSay(""), ms);
}

// --- The Quests tab -------------------------------------------------------------------------------------------------
const heroNow = () => save.people[save.editing]?.name || "a brave knight";
function questPanel() {
  const C = save.castle, Q = quest && QUESTS[quest.q], total = Object.values(C.done).reduce((a, b) => a + b, 0);
  const now = !Q ? `<p class="ptip">Put your hero in armour, then pick a quest. The person on the stage makes the vow. Tap someone in My people to send them instead.</p>`
    : `<div class="qnow${quest.explored ? " ready" : ""}"><b>${Q.icon} ${esc(quest.name)}'s quest: ${Q.name}</b>` + (quest.explored
      ? `<span>You've done it! Claim your reward.</span><button class="big go" data-qdone>🏆 Complete Quest!</button>`
      : `<span>${Q.hint ? Q.hint.replace("!", ",") + " then come back here." : `The ${Q.place} has appeared somewhere in the town. Go and find it, then come back here.`}</span>`) + `</div>`;
  return now + `<div class="quests">` + Object.entries(QUESTS).map(([id, q]) => { const prize = QUEST_PRIZES[id], n = C.done[id] || 0, on = quest?.q === id;
    if (questLocked(id)) return `<div class="qcard qlocked"><div class="qicon">🔒</div><div class="qtext"><h3>${q.name}</h3><p>Finish “${QUESTS[q.needs].name}” first, and somebody will need your help…</p></div></div>`;
    return `<div class="qcard${on ? " on" : ""}"><div class="qicon">${q.icon}</div><div class="qtext"><h3>${q.name}</h3><p>${esc(q.says)}</p>
      <p class="qprize">${n ? `✅ Completed ${n === 1 ? "once" : n === 2 ? "twice" : n + " times"}. Reward: ${QUEST_GOLD} gold` : `🎁 Reward: the ${prize[2]} and ${QUEST_GOLD} gold`}</p></div>
      <button class="big${on ? "" : " go"}" data-vow="${id}"${on ? " disabled" : ""}>${on ? "On this quest" : "⚔️ I vow to do it!"}</button></div>`; }).join("") +
    `</div><p class="ptip">💰 Castle treasury: <b>${C.gold} gold</b> · Quests completed: <b>${total}</b>${quest ? " · Choosing another quest swaps to it." : ""}</p>`;
}
function vowQuest(id) {
  if (questLocked(id)) return;
  quest = { q: id, id: save.people[save.editing]?.id ?? null, name: heroNow(), pick: lookOf(save.pick, PERSON), explored: false };
  render();
  castleSay(`I, ${quest.name}, vow to ${QUESTS[id].vow}!`);
  tune([[392, 1], [392, .5], [523, 1], [659, 1], [784, 2.5]], .16, "square", .05);
  toast(QUESTS[id].hint ? "🔔 " + QUESTS[id].hint : `🗺️ The ${QUESTS[id].place} has appeared somewhere in the town!`, 3000);
}
// The quest's place has been explored (questgames.js, monsterworld.js).
function questExplored(id) {
  if (!quest || quest.q !== id || quest.explored) return;
  quest.explored = true;
  toast("🏰 Go back to the Castle to complete your quest!", 3400);
}
// Back to the Castle's Quests tab, from a quest's own place.
function toCastle() { world = "town"; lastBuilding = "castle"; area = "Castle"; tab = "Quests"; dressWho(); render(); scrollTo(0, 0); }
function completeQuest() {
  if (!quest?.explored) return;
  const { q, name, id } = quest, first = !save.castle.done[q], [slot, val, prize] = QUEST_PRIZES[q];
  save.castle.done[q] = (save.castle.done[q] || 0) + 1; save.castle.gold += QUEST_GOLD;
  quest = null;
  store(); render();
  castleSay(`Arise, ${name}! Hero of the realm!`, 5200);
  $("fx").insertAdjacentHTML("beforeend", Array.from({ length: 34 }, (_, i) => `<i class="cconf" style="left:${(i * 37) % 100}%;animation-delay:${(i % 9) * .12}s;background:${["#f2c230", "#d23b3b", "#2ee6c5", "#8ab8ff", "#fff"][i % 5]}"></i>`).join(""));
  setTimeout(() => $("fx").querySelectorAll(".cconf").forEach(e => e.remove()), 4600);
  tune([[523, 1], [523, .5], [523, .5], [698, 1.5], [659, .5], [698, .5], [880, 3]], .16, "square", .05);
  if (!first) return toast(`💰 ${QUEST_GOLD} gold for the treasury!`, 3000);
  return ask(`🏆 Quest complete!\n\n${name} wins the ${prize} and ${QUEST_GOLD} gold.`, "Put it on!", "Keep it for later").then(yes => {
    if (!yes) return toast(`🎁 The ${prize} is in the ${["weapon", "cshield"].includes(slot) ? "Weapons" : "Armour"} tab.`, 3000);
    // Onto the hero: the saved one too, so they still have it next time.
    const i = save.people.findIndex(p => p.id === id);
    if (i >= 0) { fitPick(save.people[i].pick, "Castle", slot, val); if (save.editing !== i) { save.editing = i; Object.assign(save.pick, lookOf(save.people[i].pick, PERSON)); return store(), render(); } }
    fitPick(save.pick, "Castle", slot, val); store(); render();
  });
}
function castleClick(e) {
  const v = e.target.closest("[data-vow]");
  if (v) { if (quest?.q !== v.dataset.vow) vowQuest(v.dataset.vow); return true; }
  if (e.target.closest("[data-qdone]")) { completeQuest(); return true; }
  return false;
}
