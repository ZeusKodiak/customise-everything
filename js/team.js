// Superhero Teams, on Superhero HQ's Team tabs: a name, up to six heroes (saved people who have a superhero outfit) and a logo. Saved, opened
// and named like anything else: save.team is the one being made, save.teams the saved ones, save.editingTeam which is open. The newest one's
// logo can go on Superhero HQ (heroes.js) and the Underwater HQ (seahq.js). The names here start with tm or TM.
const TM_START = { tname: "", members: "", shape: "shield", pic: "star", c1: "blue", c2: "yellow", c3: "white" }, TM_MOST = 6;   // members: people's ids, with commas
// The logo's shapes and pictures, about 100 across with the middle at (0, 0).
const TM_SHAPE = { shield: ["Shield", "M0,-54 Q24,-40 48,-42 V4 Q44,38 0,58 Q-44,38 -48,4 V-42 Q-24,-40 0,-54Z"], circle: ["Circle", "M0,-52 A52,52 0 1 1 -0.1,-52Z"], star: ["Star", "M0,-66 L18,-26 L62,-20 L30,10 L38,54 L0,33 L-38,54 L-30,10 L-62,-20 L-18,-26Z"],
  hex: ["Hexagon", "M-28,-50 H28 L58,0 L28,50 H-28 L-58,0Z"], diamond: ["Diamond", "M0,-64 L60,0 L0,64 L-60,0Z"], gem: ["Gem", "M-36,-46 H36 L62,-14 L0,60 L-62,-14Z"], burst: ["Kapow!", "M0,-66 L14,-42 L38,-56 L38,-28 L66,-24 L46,-2 L64,20 L38,24 L36,52 L14,38 L0,64 L-14,38 L-36,52 L-38,24 L-64,20 L-46,-2 L-66,-24 L-38,-28 L-38,-56 L-14,-42Z"],
  wings: ["Wings", "M0,-44 Q20,-30 30,-30 Q64,-34 96,-58 Q94,-26 74,-10 Q80,-8 86,-10 Q74,16 48,22 Q34,50 0,58 Q-34,50 -48,22 Q-74,16 -86,-10 Q-80,-8 -74,-10 Q-94,-26 -96,-58 Q-64,-34 -30,-30 Q-20,-30 0,-44Z"], pants: ["Pants", "M-56,-40 H56 L52,6 L22,46 H8 Q0,30 -8,46 H-22 L-52,6Z"] };
const TM_PIC = { letter: ["First letter", (c, n) => `<text y="27" text-anchor="middle" font-size="76" font-weight="900" fill="${c}">${esc([...(n || "?").replace(/^the\s+/i, "")][0].toUpperCase())}</text>`],
  ...Object.fromEntries(Object.entries({ star: "Star", bolt: "Lightning", crown: "Crown", paw: "Paw", moon: "Moon", sun: "Sun", heart: "Heart", planet: "Planet", rocket: "Rocket" }).map(([k, n]) => [k, [n, c => `<g transform="scale(.72)">${FL_EMBLEM[k](c)}</g>`]])),
  mask: ["Mask", c => `<path d="M-42,-14 Q-20,-26 0,-12 Q20,-26 42,-14 Q40,20 18,18 Q6,16 0,4 Q-6,16 -18,18 Q-40,20 -42,-14Z M-26,-4 Q-20,8 -10,2 Q-16,-8 -26,-4Z M26,-4 Q20,8 10,2 Q16,-8 26,-4Z" fill="${c}" fill-rule="evenodd"/>`],
  fist: ["Fist", c => `<path d="M-26,-6 V-24 Q-20,-34 -12,-26 Q-6,-36 3,-28 Q10,-36 18,-26 Q28,-30 30,-16 V10 Q28,24 18,28 V42 H-16 V26 L-32,8 Q-36,-6 -26,-6Z" fill="${c}"/><path d="M-12,-24 V-6 M3,-26 V-6 M17,-24 V-6 M-26,-4 H8 Q14,6 2,10" fill="none" stroke="#0007" stroke-width="4" stroke-linecap="round"/>`],
  octopus: ["Octopus", c => `<path d="M-26,2 Q-30,-40 0,-40 Q30,-40 26,2 Q44,10 34,30 Q30,16 20,14 Q26,34 12,42 Q14,24 0,18 Q-14,24 -12,42 Q-26,34 -20,14 Q-30,16 -34,30 Q-44,10 -26,2Z" fill="${c}"/><circle cx="-9" cy="-14" r="5" fill="#0009"/><circle cx="9" cy="-14" r="5" fill="#0009"/>`],
  sock: ["Sock", c => `<path d="M-14,-42 H16 V2 L34,20 Q38,38 18,40 Q4,40 -16,14Z" fill="${c}"/><path d="M-14,-28 H16 M12,38 Q12,22 32,18" stroke="#0007" stroke-width="5" fill="none"/>`],
  duck: ["Duck", c => `<path d="M-40,8 Q-34,-6 -18,-2 Q-6,2 -2,-4 Q-10,-38 14,-38 Q32,-36 30,-20 L46,-14 L28,-8 Q24,0 28,8 Q30,38 -6,38 Q-34,36 -40,8Z" fill="${c}"/><circle cx="16" cy="-24" r="4" fill="#0009"/>`] };
const tmCol = k => FLCOL[k]?.[0] || "#ffffff";
const tmLogo = (L, name) => `<path d="${TM_SHAPE[L.shape][1]}" fill="${tmCol(L.c1)}" stroke="#2a2550" stroke-width="13" stroke-linejoin="round"/><path d="${TM_SHAPE[L.shape][1]}" fill="${tmCol(L.c1)}" stroke="${tmCol(L.c3)}" stroke-width="6" stroke-linejoin="round"/><g transform="translate(0 ${L.shape === "gem" ? -6 : 0}) scale(${["star", "diamond", "pants"].includes(L.shape) ? .72 : L.shape === "burst" ? .82 : .95})">${TM_PIC[L.pic][1](tmCol(L.c2), name)}</g>`;
const tmSvg = (L, name) => `<svg viewBox="-104 -80 208 160" width="100%" height="100%">${tmLogo({ ...TM_START, ...L }, name || L.tname)}</svg>`;

save.teams = Array.isArray(save.teams) ? save.teams : []; if (save.editingTeam === undefined || !save.teams[save.editingTeam]) save.editingTeam = -1; save.team = { ...TM_START, ...save.team };
for (const L of [save.team, ...save.teams.map(t => t.pick)]) for (const [k, T] of [["shape", TM_SHAPE], ["pic", TM_PIC], ["c1", FLCOL], ["c2", FLCOL], ["c3", FLCOL]]) if (!T[L[k]]) L[k] = TM_START[k];
// Anybody saved with a superhero outfit is a hero.
const heroes = () => save.people.filter(p => isHero(p.pick));
const tmMembers = L => String(L?.members || "").split(",").map(id => heroes().find(p => String(p.id) === id)).filter(Boolean);
const tmSaved = () => save.teams[save.editingTeam], tmName = () => tmSaved()?.name || save.team.tname || "";
// The team whose logo is about the place: the one that's open, else the newest.
const tmShown = () => tmSaved() || save.teams.at(-1) || (save.team.members ? { name: save.team.tname, pick: save.team } : null);
const TM_TABS = ["Members", "Logo"], tmOn = () => area === "Hero" && TM_TABS.includes(tab);
const TM_NAME_A = ["The Mighty", "The Midnight", "The Thunder", "The Cosmic", "The Super", "The Secret", "The Fearless", "The Turbo", "The Amazing", "The Unstoppable"], TM_NAME_B = ["Six", "Squad", "Defenders", "Socks", "Legends", "Crumpets", "Avalanche", "Rockets", "Hamsters", "Guardians", "Gang", "Lightnings"];

// On the stage: the heroes in the control room, with their logo over them.
function teamArt() {
  const M = tmMembers(save.team), n = tmName(), k = M.length > 3 ? .3 : .34;
  const who = M.map((p, i) => [p, ...(M.length < 4 ? [[[280]], [[185], [375]], [[280], [130], [430]]][M.length - 1].map(([x]) => [x, 468]) : [[280, 472], [130, 472], [430, 472], [205, 424], [355, 424], [60, 424]])[i]]).sort((a, b) => a[2] - b[2]);
  return `<svg viewBox="0 0 560 480" width="560" height="480" style="position:absolute;inset:0">${hqRoom({ mid: true, bare: true })}<g transform="translate(280 ${M.length ? 92 : 200}) scale(${M.length ? 1.12 : 2})">${tmLogo(save.team, n)}</g>
    ${n ? `<text x="280" y="${M.length ? 196 : 354}" text-anchor="middle" font-size="${n.length > 16 ? 25 : 32}" font-weight="900" fill="#fff" stroke="#1a1640" stroke-width="7" paint-order="stroke">${esc(n)}</text>` : ""}
    ${who.map(([p, x, y]) => `<g class="tmhero" data-tmhop="${p.id}"><ellipse cx="${x}" cy="${y}" rx="${100 * k}" ry="9" fill="#0005"/>${nest(personArt(p.pick), x - 300 * k, y - 690 * k, 600 * k, 720 * k)}</g>`).join("")}
    ${M.length ? "" : `<text x="280" y="420" text-anchor="middle" font-size="22" font-weight="700" fill="#fff" stroke="#1a1640" stroke-width="6" paint-order="stroke">Who's in the team?</text>`}</svg>`;
}
const tmNamePanel = () => `<h3>What's your team called?</h3><div class="brow"><button class="big" data-tm="name">✏️ ${esc(tmName()) || "Give it a name"}</button><button class="big" data-tm="dice" title="Make up a name">🎲</button></div>`;
function tmWhoPanel() {
  const H = heroes(), M = tmMembers(save.team);
  return tmNamePanel() + `<h3>Who's in it? ${M.length ? `(${M.length} of ${TM_MOST})` : ""}</h3>` + (H.length ? `<div class="gallery">${H.map(p => `<button class="card${M.includes(p) ? " on" : ""}" data-tmwho="${p.id}">${cardPic("person", p.pick)}<div class="nm">${esc(whoName(p))}</div></button>`).join("")}</div>${H.length < save.people.length ? `<p class="ptip">Only people with a superhero outfit can join. Give somebody one on the Whole outfits tab, and press Save.</p>` : ""}`
    : `<div class="empty">Nobody has a superhero outfit yet. Choose one for somebody on the Whole outfits tab and press Save, and they can join a team.</div>`);
}
function tmLogoPanel() {
  const L = save.team, n = tmName(), row = (k, title, T, art) => `<h3>${title}</h3><div class="strow">${Object.entries(T).map(([v, o]) => btBtn(`data-tmset="${k}:${v}"`, L[k] === v, art(v), o[0])).join("")}</div>`;
  const col = (k, title) => `<h3>${title}</h3><div class="tp-row">${Object.entries(FLCOL).map(([v, c]) => tbtn(`data-tmset="${k}:${v}" title="${c[1]}"`, L[k] === v, "", "tsw", "background:" + c[0])).join("")}</div>`;
  return row("shape", "Shape", TM_SHAPE, v => tmSvg({ ...L, shape: v }, n)) + row("pic", "Picture", TM_PIC, v => tmSvg({ ...L, pic: v }, n)) + col("c1", "Main colour") + col("c2", "Picture's colour") + col("c3", "Edge");
}
const tmJump = () => $("hqpad").querySelectorAll(".tmhero").forEach(h => foAgain(h, "tmjump"));
async function tmClick(t) {
  const d = t.dataset, L = save.team, named = n => { if (tmSaved()) tmSaved().name = n; else L.tname = n; store(); render(); };
  if (d.tm === "dice") return named(randomName("team"));
  if (d.tm === "name") { const n = await ask("What's your team called?", "💾 Save", "Cancel", tmName(), NAME_MAX, () => randomName("team")); if (n !== null && n.trim()) named(n.trim()); return; }
  if (d.tmset) { const [k, v] = d.tmset.split(":"); L[k] = v; }
  if (d.tmwho) { let M = tmMembers(L).map(p => String(p.id)); if (M.includes(d.tmwho)) M = M.filter(i => i !== d.tmwho); else if (M.length >= TM_MOST) return toast(`That's a full team! Only ${TM_MOST} at once.`, 2400); else M.push(d.tmwho); L.members = M.join(","); }
  store(); render(); if (d.tmwho) { tmJump(); tune([[392, 1], [523, 1], [784, 2]], .1, "square", .04); }
}
function tmSurprise() {
  const L = save.team; for (const [k, T] of [["shape", TM_SHAPE], ["pic", TM_PIC], ["c1", FLCOL], ["c2", FLCOL], ["c3", FLCOL]]) L[k] = lbAny(Object.keys(T)); while (L.c2 === L.c1) L.c2 = lbAny(Object.keys(FLCOL)); while (L.c3 === L.c1) L.c3 = lbAny(Object.keys(FLCOL));
  L.members = heroes().sort(() => Math.random() - .5).slice(0, 3 + Math.random() * 4 | 0).map(p => p.id).join(","); L.tname = randomName("team"); save.editingTeam = -1; store(); render(); tmJump();
}
