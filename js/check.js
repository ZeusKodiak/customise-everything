// Self-check, for after any change. Open index.html?check and the result appears at the top of the page
// (and in the page as #check, so headless Edge's --dump-dom can read it). It opens every tab of every area, draws every
// choice, every animal in every colour and every monster part, loads every picture, and brings visitors into a room.
// Normal play skips all this. It never saves (saving is switched off while it runs), so progress on this computer is safe.
if (location.search.includes("check")) (async () => {
  const problems = [];
  // Nothing may flash: kept safe for anyone sensitive to flashing. Looks at every animation running now, and anything bigger
  // than a quarter of the stage that gets lighter and darker (see-through-ness and brightness) more than twice a second,
  // or a big spinning pattern whose colour bands pass a spot more than 2.5 times a second, is a problem.
  const flashSeen = new Set();
  const flashScan = where => {
    for (const a of document.getAnimations()) {
      const el = a.effect?.target, T = a.effect?.getComputedTiming(); if (!el?.isConnected || !T?.duration) continue;
      const box = el.getBoundingClientRect(); if (box.width * box.height < 560 * 480 / 4) continue;
      const dur = T.duration / 1000, many = T.iterations > 1, name = a.animationName || "", say = `${where}: ${name} on ${el.id || el.getAttribute("class") || el.tagName}`;
      const L = a.effect.getKeyframes().map(k => ({ at: k.computedOffset, v: (k.opacity != null ? +k.opacity : null) === null && !/brightness/.test(k.filter || "") ? null : (k.opacity != null ? +k.opacity : 1) * +(((k.filter || "").match(/brightness\(([\d.]+)/) || [])[1] || 1) }));
      L.forEach((k, i) => { if (k.v === null) k.v = i === 0 || i === L.length - 1 ? 1 : null; });
      for (let i = 1; i < L.length - 1; i++) if (L[i].v === null) { const p = L.slice(0, i).reverse().find(k => k.v !== null), n = L.slice(i + 1).find(k => k.v !== null); L[i].v = p.v + (n.v - p.v) * (L[i].at - p.at) / ((n.at - p.at) || 1); }
      // the changes of .1 or more, each going one way
      const turns = [L[0]]; let dir = 0;
      for (let i = 1; i < L.length; i++) { const d = Math.sign(L[i].v - L[i - 1].v); if (!d) continue; if (dir && d !== dir) turns.push(L[i - 1]); dir = d; }
      turns.push(L.at(-1));
      const swings = turns.slice(1).map((q, i) => [turns[i], q]);
      const big = swings.filter(([p, q]) => Math.abs(q.v - p.v) >= .1);
      let rate = 0;
      if (big.length >= 2) rate = big.length / 2 / Math.max((big.at(-1)[1].at - big[0][0].at) * dur, .05);
      if (many && big.length) rate = Math.max(rate, (big.length + (Math.abs(L.at(-1).v - L[0].v) >= .1 && T.direction === "normal" ? 1 : 0)) / 2 / dur);
      if (rate > 2.05 && !flashSeen.has(say)) { flashSeen.add(say); problems.push(`${say} flashes ${rate.toFixed(1)} times a second`); }
      const bg = getComputedStyle(el, a.effect.pseudoElement).backgroundImage;
      if (/spin/.test(name) && /conic-gradient/.test(bg) && many) { const bands = (bg.match(/rgba?\(|color\(/g) || []).length; if (bands / dur > 2.5 && !flashSeen.has(say)) { flashSeen.add(say); problems.push(`${say} spins its colours past ${(bands / dur).toFixed(1)} times a second`); } }
    }
  };
  Storage.prototype.setItem = () => {};
  save.people = []; save.editing = -1; save.pets = []; save.editingPet = -1; save.monsters = []; save.editingMonster = -1;
  save.home = emptyHome(); save.homeRoom = "living";
  for (const k in SLOTS) if (new Set(SLOTS[k][0]).size !== SLOTS[k][0].length) problems.push(`${k} lists a choice twice`);
  for (const a in AREAS) for (const [t, s] of Object.entries(AREAS[a].tabs)) if (typeof s === "object") for (const k in s) if (!SLOTS[k]) problems.push(`${a} / ${t} has no slot ${k}`);
  const shown = new Set(Object.keys(AREAS).flatMap(slotsOf));
  // (The scene is kept in saved people for the Party Zone, so it has no tab until then.)
  for (const k in SLOTS) if (!shown.has(k) && k !== "scene") problems.push(`${k} is not in any tab`);
  // Every choice can be picked somewhere: magic ones in the tower, the rest in the shop.
  for (const k in SLOTS) for (const v of SLOTS[k][0]) if (k !== "scene" && !Object.keys(AREAS).some(a => [...slotsOf(a), ...(a === "Clothes" ? Object.values(ALL_IN).flat() : [])].includes(k) && valuesIn(a, k).includes(v)) && !Object.values(QUEST_PRIZES).some(([s, p]) => s === k && p === v)) problems.push(`${k}:${v} can't be picked anywhere`);
  for (const s in SCENES) if (!SCENE_NAME[s]) problems.push(`the scene ${s} has no name`);
  // Every tab of every area, with every button drawn.
  let buttons = 0;
  for (const a in AREAS) for (const t in AREAS[a].tabs) {
    area = a; tab = t;
    try { render(); buttons += $("options").querySelectorAll(".opt").length; } catch (e) { problems.push(`${a} / ${t}: ${e.message}`); }
  }
  // The town: every building is drawn, and every open one leads to a real area.
  area = "Town";
  try { render(); } catch (e) { problems.push(`town: ${e.message}`); }
  for (const b of BUILDINGS) {
    if (!$("townmap").querySelector(`[data-b="${b.id}"]`)) problems.push(`the ${b.name} is not on the map`);
    if (!b.soon && !AREAS[b.area]) problems.push(`the ${b.name} leads to ${b.area}, which isn't an area`);
  }
  // Every season, path and time of day, and every building in every colour with every extra, while customising.
  try {
    townEdit = true;
    for (const season in SEASONS) for (const paths of Object.keys(PATHS)) { Object.assign(save.town, { season, paths, time: "day" }); townArt(); }
    for (const time in TIMES) { save.town.time = time; townArt(); }
    for (const b of BUILDINGS) { for (const c in BCOLOURS) for (const extra in EXTRAS) { save.town.b[b.id] = { wall: c, roof: c, extra }; BUILDING_ART[b.id](); extraArt(b.id); } }
    // Every choice of every town feature.
    for (const f in FEATURES) for (const k in FEATURES[f][1]) { save.town.f = { ...FEATURE_START, [f]: k }; townArt(); }
    save.town.f = { ...FEATURE_START };
    drawTown(true); if (!$("townpanel").querySelector("[data-tdone]")) problems.push("the town's customise panel didn't open");
    for (const h of HOUSES) { pickBuilding(h.id); if (townSel || $("bpop")) problems.push("a house can be changed from the town's menu"); }
    pickBuilding("square"); if (townSel || $("bpop")) problems.push("the square can be changed from the town's menu");
    for (const b of BUILDINGS.filter(b => b.area !== "Home" && b.id !== "square")) { townSel = b.id; drawTown(true); if (!$("bpop")?.querySelector("[data-tb]")) problems.push(`the ${b.name}'s pop-up didn't open`); }
    townSel = null;
  } catch (e) { problems.push(`customising the town: ${e.message}`); }
  townEdit = false; save.town = { season: "summer", paths: "sand", time: "day", b: {}, f: { ...FEATURE_START } }; drawTown();
  // The layout: nothing that stands on the map is on top of anything else, or in the water.
  try {
    const L = townLayout(), boxes = [...BUILDINGS.map(b => [b.name, b.x, b.y, BSHAPE[b.id][0], -BSHAPE[b.id][3]]), ...DECOR.map(d => [d.id, d.x, d.y, ...DECOR_SIZE[d.kind]])];
    for (const [n, x, y, w, h] of boxes) {
      for (const [m, x2, y2, w2, h2] of boxes) if (n < m && Math.abs(x - x2) < w + w2 - 10 && y > y2 - h2 + 10 && y2 > y - h + 10) problems.push(`on the map, ${n} and ${m} overlap`);
      if (inEllipse(x, y, LAKE, 1.05) || near(x, y, L.river, 100)) problems.push(`on the map, ${n} is in the water`);
    }
    for (const b of BUILDINGS) if (b.id !== "square" && !L.drives.some(([a]) => a[0] === b.x && a[1] === b.y + 6)) problems.push(`the ${b.name} has no path to its door`);
    // Every kind of secret draws, and every hiding place is somewhere sensible: on dry land off the roads and
    // buildings, in the water for water ones, on top of a building for roof ones.
    for (const k in SECRET_KINDS) { SECRET_ART[k](); if (!SECRET_KINDS[k].at.some(t => SPOTS.some(s => s[2] === t))) problems.push(`${SECRET_KINDS[k].name} has nowhere to hide`); }
    for (const [x, y, t] of SPOTS) {
      const wet = inEllipse(x, y, LAKE, .95) || near(x, y, L.river, 70) || inEllipse(x, y, POND, .9) || inSea(x, y), where = `the hiding place at ${x}, ${y}`;
      if (t === "water" || t === "sea" ? !wet : wet) problems.push(`${where} is ${wet ? "" : "not "}in the water`);
      if (t === "roof") { if (!boxes.some(([, bx, by, w, h]) => Math.abs(x - bx) < w && Math.abs(y - (by - h)) < 260)) problems.push(`${where} isn't on a roof`); continue; }
      if (L.roads.some(r => near(x, y, r.at, r.w / 2 + 20))) problems.push(`${where} is on a road`);
      if (boxes.some(([, bx, by, w, h]) => Math.abs(x - bx) < w + 20 && y > by - h - 20 && y < by + 60)) problems.push(`${where} is in a building`);
    }
    // A hunt has ten different secrets, each in a place it can be, and the hunts change.
    const hunts = Array.from({ length: 30 }, newHunt);
    for (const h of hunts) {
      if (h.length !== HUNT_SIZE || new Set(h.map(s => s.id)).size !== HUNT_SIZE || new Set(h.map(s => s.x + "," + s.y)).size !== HUNT_SIZE) problems.push("a hunt doesn't have ten different secrets in ten places");
      for (const s of h) if (!SPOTS.some(([x, y, t]) => x === s.x && y === s.y && SECRET_KINDS[s.id].at.includes(t))) problems.push(`${s.name} was hidden somewhere it can't be`);
    }
    if (new Set(hunts.map(h => h.map(s => s.id + s.x).sort().join())).size < 20) problems.push("the secrets hardly change from one game to the next");
    // Every secret can be found, once; a tap on an everyday building says something.
    for (const s of SECRETS) { findSecret(s.id); if (!$("townmap").querySelector(`[data-secret="${s.id}"].got`)) problems.push(`finding ${s.name} didn't mark it found`); }
    if (huntFound.length !== SECRETS.length || !$("secrets").textContent.includes(`${SECRETS.length} / `)) problems.push("the secrets found don't add up");
    if ($("hunted")?.querySelectorAll(".hsec").length !== SECRETS.length) problems.push("finding every secret doesn't show the celebration with all of them");
    $("hunted")?.querySelector("[data-yay]")?.click(); if ($("hunted")) problems.push("the secrets celebration doesn't close");
    for (const d of DECOR) tapDecor(d.id);
  } catch (e) { problems.push(`the town's layout: ${e.message}`); }
  huntFound = []; drawTown();
  for (const a in AREAS) if (!buildingOf(a)) problems.push(`no building leads to ${a}`);
  // A tap on a building reaches it at every time of day (the sunset and night tints lie over the whole map).
  area = "Town"; tab = ""; render();
  for (const t in TIMES) {
    save.town.time = t; drawTown();
    const bl = $("townmap").querySelector('[data-b="house"]'), r = bl?.getBoundingClientRect();
    const hit = r && document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest("[data-b]")?.dataset.b;
    if (hit !== "house") problems.push(`at ${t} a tap on a house doesn't reach it (it hits ${hit || "something else"})`);
  }
  save.town.time = "day"; drawTown();
  // Saving one of each kind, then bringing them into a room that already has a sofa and a rug in the middle:
  // none of them should land on the sofa, or on each other.
  save.people = [{ name: "Test", pick: lookOf(DEFAULT, PERSON), id: 1 }];
  save.pets = [{ name: "Pet", pick: { ...lookOf(DEFAULT, PETSLOTS), psize: "big" }, id: 2 }];
  save.monsters = [{ name: "Monster", pick: lookOf(DEFAULT, MONSTER), id: 3 }];
  area = "Home"; tab = "Visitors";
  here().items = [{ f: "loungeSofa", u: 2.6, v: 2.6, d: 0 }, { f: "rugRectangle", u: 3.2, v: 1.6, d: 0 }].filter(it => FSIZE[it.f]);
  try { addPerson(1); addPet(2); addMonster(3); } catch (e) { problems.push(`visitors: ${e.message}`); }
  const guests = here().items.filter(it => !it.f), sofa = here().items.find(it => it.f === "loungeSofa");
  if (guests.length !== 3) problems.push(`only ${guests.length} of 3 visitors came into the room`);
  for (const g of guests) if (sofa && onTop(g, sofa, .1)) problems.push(`a visitor landed on the sofa (${JSON.stringify(g)})`);
  // Each keeps the room its size needs (roomFor: a big pet more than a person) from furniture and from each other.
  for (const g of guests) for (const o of here().items) if (o.f && !FLAT.includes(o.f) && onTop(g, o, roomFor(g) * .9)) problems.push(`a visitor landed squashed against the ${o.f}`);
  for (const g of guests) for (const h of guests) if (g !== h && floorGap(g, h) < (roomFor(g) + roomFor(h)) * .9) problems.push("two visitors landed squashed together");
  // Dropping a visitor on each doorway sends them through to that room, and the middle of the floor is no doorway.
  ROOMS[save.homeRoom].doors.forEach((to, i) => {
    const a = i ? toScreen(2.4, 0) : toScreen(0, 3.3), b = i ? toScreen(3.3, 0) : toScreen(0, 2.4), [x, y] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 50 * RS];
    if (doorAt(x, y) !== to) problems.push(`dragging onto the doorway to the ${to} isn't seen (got ${doorAt(x, y)})`);
    const g = here().items.find(it => !it.f); if (!g) return;
    try { sendThrough(g, to); } catch (e) { problems.push(`sending a visitor through a doorway: ${e.message}`); }
    if (here().items.includes(g) || !save.home[to].items.includes(g)) problems.push(`a visitor dropped on the doorway didn't go into the ${to}`);
  });
  if (doorAt(...toScreen(2, 2))) problems.push("the middle of the floor counts as a doorway");
  // Saved monsters keep only choices that exist.
  if (!save.monsters.every(m => MONSTER.every(k => SLOTS[k][0].includes(m.pick[k])))) problems.push("a saved monster has a choice that doesn't exist");
  // Every picture, for every option, in every colour it can be drawn in.
  const srcs = new Set();
  for (const k in SLOTS) if (SLOTS[k][1]) for (const v of SLOTS[k][0].filter(v => v !== "none")) { const s = SLOTS[k][1](v, DEFAULT); if (s) srcs.add(s); }
  for (const n in FSIZE) for (const d of DIRS) srcs.add(`${FA}${n}_${d}.png`);
  // Every animal and the monster are drawn, not pictures: check each one draws in every colour without an error.
  for (const n of PETS) {
    if (!ANIMAL[n]) problems.push(`no drawing for the pet ${n}`);
    else for (const pc of PCOLOURS) try { animalArt(n, pc, true); } catch (e) { problems.push(`${n} in ${pc}: ${e.message}`); }
  }
  for (const n in ANIMAL) if (!PETS.includes(n)) problems.push(`${n} is drawn but is not a pet`);
  for (const k of MONSTER_SLOTS) for (const v of SLOTS[k][0]) try { monsterArt({ ...DEFAULT, [k]: v }); } catch (e) { problems.push(`monster ${k}:${v}: ${e.message}`); }
  const bad = (await Promise.all([...srcs].map(s => new Promise(r => { const i = new Image(); i.onload = () => r(null); i.onerror = () => r(s); i.src = s; })))).filter(Boolean);
  bad.forEach(s => problems.push(`missing picture ${s}`));
  // A party with one of each kind of guest and every effect on: all drawn, inside the stage.
  save.people = [{ name: "P", pick: lookOf(DEFAULT, PERSON), id: 11 }]; save.pets = [{ name: "Q", pick: lookOf(DEFAULT, PETSLOTS), id: 12 }];
  save.monsters = [{ name: "M", pick: lookOf(DEFAULT, MONSTER), id: 13 }];
  save.party = { scene: Object.keys(SCENES)[0], guests: [], fx: PARTY_FX.map(f => f.id) };
  area = "Party"; tab = "Guests";
  try { for (const g of ["pid:11", "petid:12", "monid:13"]) { render(); $("options").querySelector(`[data-guest="${g}"]`).click(); } }
  catch (e) { problems.push(`party: ${e.message}`); }
  if ($("party").querySelectorAll(".guest").length !== 3) problems.push("not every guest came to the party");
  for (const el of $("party").querySelectorAll(".guest .hit")) { const r = el.getBoundingClientRect(), s = $("stage").getBoundingClientRect();
    if (r.left < s.left - 1 || r.right > s.right + 1 || r.bottom > s.bottom + 1) problems.push("a party guest is off the edge"); }
  partyMusic(false);
  // The Café: every food and drink in every colour with every topping draws; a food saves; the Serve it tab shows who's fed
  // beside the food, feeding starts, and leaving stops it.
  try { for (const f of SLOTS.food[0]) for (const c of SLOTS.fcolour[0]) for (const t of SLOTS.ftop[0]) foodArt({ food: f, fcolour: c, ftop: t }); }
  catch (e) { problems.push(`food drawing: ${e.message}`); }
  try {
    area = "Food"; tab = "Food"; save.foods = [{ name: randomName("food"), pick: lookOf(DEFAULT, FOODSLOTS), id: 21 }]; render();
    if (!$("gallery").querySelector(".foodpic svg")) problems.push("a saved food has no picture on its card");
    if (!$("market").querySelector("#dish svg")) problems.push("the food isn't on the counter");
    save.feed = "pid:11"; tab = Object.keys(AREAS.Food.tabs).find(t => AREAS.Food.tabs[t] === "feed"); render();
    if (!$("market").querySelector(".eater") || !$("options").querySelector("[data-feed]")) problems.push("the Serve it tab doesn't show who's being fed");
    feedNow(); if (!eating) problems.push("feeding didn't start");
    area = "Pets"; render(); if (eating) problems.push("leaving the Café doesn't stop the eating");
  } catch (e) { problems.push(`café: ${e.message}`); }
  stopEating();
  // The lab: every part on every body draws, a creature saves with a picture on its card, and the stage shows it.
  try {
    for (const b of SLOTS.cbody[0]) for (const k of CRITSLOTS) for (const v of SLOTS[k][0]) critterArt({ ...lookOf(DEFAULT, CRITSLOTS), cbody: b, [k]: v });
    // Every leg starts inside the body, so none floats below a body of any shape.
    const legSvg = document.createElementNS("http://www.w3.org/2000/svg", "svg"); document.body.append(legSvg);
    for (const b of SLOTS.cbody[0]) {
      const B = CBODY[b]; legSvg.innerHTML = `<path d="${B.d}"/>`;
      for (const x of new Set([...twoHips(B.hips), ...manyHips(B.hips)])) if (!legSvg.firstChild.isPointInFill(new DOMPoint(x, legTop(B, x)))) problems.push(`a leg doesn't join the ${b} body at x = ${Math.round(x)}`);
    }
    legSvg.remove();
    area = "Lab"; tab = "Head"; save.critters = [{ name: randomName("creature"), pick: { ...lookOf(DEFAULT, CRITSLOTS), cwings: "bat", clegs: "hover" }, id: 31 }]; render();
    if (!$("gallery").querySelector(".critpic svg")) problems.push("a saved creature has no picture on its card");
    if (!$("lab").querySelector(".critter svg")) problems.push("the lab doesn't show the creature");
    if (!/^[A-Z][a-z]+$/.test(randomName("creature"))) problems.push("creature names should be one made-up word");
  } catch (e) { problems.push(`lab: ${e.message}`); }
  // The Hypnosis Academy: every way gives swirly eyes and its own effect, waking up ends it, every swirl draws, and leaving stops it.
  try {
    area = "Hypno"; tab = "Hypnotise"; render();
    for (const h of HYPNO) {
      hypnotise(h.id);
      if ($("rig").querySelectorAll(".hswirl").length !== 2) problems.push(`${h.name} doesn't give swirly eyes`);
      if (!$("stage").classList.contains("hyp-" + h.id) || !$("fx").innerHTML) problems.push(`${h.name} has no effect`);
      wakeUp();
      if ($("rig").querySelector(".hswirl") || /hyp-/.test($("stage").className)) problems.push(`waking up from ${h.name} doesn't end it`);
    }
    for (const id in SWIRLS) { save.hypno.swirl = id; if (!swirlEye(0, 0, 20).includes("<path")) problems.push(`the ${id} swirly eyes don't draw`); }
    save.hypno.swirl = "classic";
    hypnotise("wheel"); area = "People"; render();
    if (hypnoOn || $("rig").querySelector(".hswirl")) problems.push("leaving the Hypnosis Academy doesn't stop the hypnosis");
  } catch (e) { problems.push(`hypnosis: ${e.message}`); }
  // The Wedding Chapel: a person, a pet and a troll can each be picked and drawn, a wedding goes in the album, and leaving stops it.
  try {
    const keep = { people: save.people, pets: save.pets, monsters: save.monsters, wedding: save.wedding };
    save.people = [{ name: "Ann", pick: lookOf(DEFAULT, PERSON), id: 9901 }]; save.pets = [{ name: "Rex", pick: lookOf(DEFAULT, PETSLOTS), id: 9902 }];
    save.monsters = [{ name: "Grub", pick: lookOf(DEFAULT, MONSTER), id: 9903 }]; save.wedding = { pick: [], album: [] };
    area = "Wedding"; tab = "Couple"; render();
    for (const pair of [["pid:9901", "petid:9902"], ["petid:9902", "monid:9903"]]) {
      save.wedding.pick = pair; render();
      if ($("chapel").querySelectorAll(".partner svg").length < 2) problems.push(`the chapel doesn't show both of ${pair.join(" and ")}`);
      marry(); addToAlbum(couple());
    }
    if (save.wedding.album.length !== 2) problems.push("weddings don't go in the album");
    // Marrying the same couple again (either way round) replaces their page; the album keeps only the newest pages.
    save.wedding.pick = ["petid:9902", "pid:9901"]; addToAlbum(couple());
    if (save.wedding.album.length !== 2 || save.wedding.album[0].a.id !== 9902) problems.push("marrying a couple again adds a second page");
    { const keep = save.wedding.album.slice();
      save.wedding.album = Array.from({ length: ALBUM_MAX + 5 }, (_, i) => ({ a: { k: "pid", id: 100 + i, name: "A", pick: {} }, b: { k: "petid", id: 200 + i, name: "B", pick: {} }, when: "" }));
      addToAlbum(couple()); if (save.wedding.album.length !== ALBUM_MAX) problems.push(`the album keeps ${save.wedding.album.length} pages, not ${ALBUM_MAX}`);
      save.wedding.album = keep; }
    // Every animal and troll can wear the veil and bow tie (each animal's eye is found, so they go on its head).
    for (const n of PETS) { const a = animalArt(n); if (!/fill="#1d1b26"/.test(a) || dressPet(a, n, { head: "veil", body: "bowtie" }).length < a.length + 400) problems.push(`the ${n} can't wear a veil and bow tie`); }
    { const m = lookOf(DEFAULT, MONSTER), a = monsterArt(m); if (dressTroll(a, m, { head: "veil", body: "bowtie" }).length < a.length + 400) problems.push("trolls can't wear a veil and bow tie"); }
    save.wedding.pick = ["pid:9901", "monid:9903"]; tab = "Whole outfits"; render(); const allTabs = g => AREAS[area].groups[g].map(t => { tab = t; render(); return $("options").innerHTML; }).join("");
    const nFit = o => Object.values(o).reduce((n, v) => n + Object.keys(v).length, 0);
    if ($("options").querySelectorAll("[data-fit]").length !== nFit(PET_FIT) || $("options").querySelectorAll("[data-fitset]").length !== Object.keys(FIT_SETS.Wedding).length || Object.entries(WED_WEAR).some(([k, L]) => L.some(v => !allTabs("👗 Outfits").includes(`data-fitk="9901|Wedding|${k}|${v}"`)))) problems.push("the Outfits tab doesn't show every outfit");
    tab = "Wedding album"; render();
    if ($("options").querySelectorAll(".wpage").length !== 2) problems.push("the wedding album doesn't show the weddings");
    marry(); area = "People"; render();
    if (wedTimers.length || $("chapel").querySelector(".wsay")) problems.push("leaving the chapel doesn't stop the wedding");
    Object.assign(save, keep);
  } catch (e) { problems.push(`wedding: ${e.message}`); }
  // The Rocket Ship: every rocket choice draws, a person, pet and troll can fly in spacesuits, every suit draws,
  // blast-off shows the countdown and faces in the windows, space has the alien, and leaving ends the trip.
  try {
    const keep = { people: save.people, pets: save.pets, monsters: save.monsters, rocket: save.rocket };
    save.people = [{ name: "Ann", pick: lookOf(DEFAULT, PERSON), id: 9901 }]; save.pets = [{ name: "Rex", pick: lookOf(DEFAULT, PETSLOTS), id: 9902 }];
    save.monsters = [{ name: "Grub", pick: lookOf(DEFAULT, MONSTER), id: 9903 }];
    save.rocket = { look: { ...keep.rocket.look }, crew: [], suit: {} };
    area = "Rocket";
    for (const t of ["Rocket", "Paint"]) { tab = t; render(); }
    for (const part in ROCKET) for (const v in ROCKET[part]) rocketArt({ ...save.rocket.look, [part]: v }, { fire: true });
    tab = "Crew"; render();
    if ($("options").querySelectorAll("[data-crew]").length !== 3) problems.push("the Crew tab doesn't show everyone");
    for (const k of ["pid:9901", "petid:9902", "monid:9903", "pid:9901"]) $("options").querySelector(`[data-crew="${k}"]`)?.click();
    if (save.rocket.crew.join() !== "petid:9902,monid:9903") problems.push("tapping the crew doesn't pick and unpick them");
    save.rocket.crew = ["pid:9901", "petid:9902", "monid:9903"]; tab = "Whole outfits"; render();
    if ($("rocketpad").querySelectorAll(".crew svg").length !== 3) problems.push("the launch pad doesn't show the whole crew");
    if ($("options").querySelectorAll("[data-suit]").length !== 2 * Object.keys(PET_SUIT.helmet).length || (h => Object.entries(SPACE_WEAR).some(([k, L]) => L.some(v => !h.includes(`data-fitk="9901|Rocket|${k}|${v}"`))))(AREAS.Rocket.groups["👩‍🚀 Spacesuits"].map(t => { tab = t; render(); return $("options").innerHTML; }).join(""))) problems.push("the Spacesuits tab doesn't show every suit");
    for (const p of PETS) bubbleUp("petid", { ...lookOf(DEFAULT, PETSLOTS), pet: p }, { helmet: "bubble" }, petStage({ ...lookOf(DEFAULT, PETSLOTS), pet: p }));
    blastOff();
    if (!$("rocketpad").classList.contains("launch") || $("rfx").querySelectorAll(".rcount").length !== 4) problems.push("blasting off doesn't start the countdown");
    if ($("rship").querySelectorAll(".rfaces").length !== 3) problems.push("the crew aren't in the rocket's windows");
    toSpace(crew());
    if (!$("rspace")?.querySelector(".ralien text") || !$("rspace").textContent.includes("SPACE")) problems.push("the trip to space doesn't end with the welcoming alien");
    area = "People"; render();
    if (rocketTimers.length || $("rspace")) problems.push("leaving the Rocket Ship doesn't end the trip");
    rocketSurprise(); if (!save.rocket.crew.length) problems.push("the dice don't pick a crew");
    Object.assign(save, keep);
  } catch (e) { problems.push(`rocket ship: ${e.message}`); }
  // The map signs: every map has one, clear of everything, and it opens the whole map with every building and where you are.
  try {
    const was = [world, area, tab, quest, townEdit]; townEdit = false; quest = { q: "goblins", id: 0, name: "Test", pick: DEFAULT };
    for (const w in MAP_SIGNS) {
      const M = MAP_SIGNS[w], [x, y] = M.at, [W, H] = M.size(); world = w; area = "Town"; tab = ""; render();
      if ($("townmap").querySelectorAll('[data-sp="mapsign"]').length !== 1) { problems.push(`no map sign on the ${w} map`); continue; }
      if (Math.abs(x / W - .5) > .1 || Math.abs(y / H - .5) > .2) problems.push(`the ${w} map's sign isn't near the middle`);
      if (w === "town" && (SPOTS.some(s => Math.abs(s[0] - x) < 160 && Math.abs(s[1] - y + 100) < 200) || townLayout().lamps.some(l => Math.abs(l[0] - x) < 100 && Math.abs(l[1] - y) < 60) || townLayout().trees.some(t => Math.abs(t[0] - x) < 120 && t[1] > y && t[1] < y + 110))) problems.push("something is in the way of the town's map sign");
      spaceTap("mapsign"); const d = $("mapbox"), all = M.all();
      if (!d?.open || !d.querySelector(".mbhere")?.textContent.includes("You are here")) { problems.push(`the ${w} map's sign doesn't open the map`); continue; }
      if (all.some(b => d.querySelectorAll(`[data-mapgo="${b.id}"]`).length !== 2) || w === "town" && !d.querySelector('[data-mapgo="camp"]')) problems.push(`a building is missing from the whole ${w} map`);
      if (/undefined|NaN/.test(d.innerHTML)) problems.push(`the whole ${w} map isn't drawn properly`);
      if (w === "town" && getComputedStyle(d.querySelector(".mbart")).getPropertyValue("--secrets").trim() !== "hidden") problems.push("the whole town map gives the secrets away");
      const B = [...d.querySelectorAll(".mbname, .mbhere > *")].map(e => e.getBoundingClientRect()).filter(r => r.width);
      if (B.some((a, i) => B.some((b, j) => j > i && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1))) problems.push(`names cover each other on the whole ${w} map`);
      d.querySelector("[data-mapgo]").click(); if (d.open || area !== "Town") problems.push(`tapping a place on the whole ${w} map doesn't go back to the map`);
      openMap(); d.querySelector("[data-padclose]").click(); if (d.open) problems.push(`the whole ${w} map doesn't close`);
    }
    // Whatever is put in the middle of the square, in any season, the town's sign stands clear of it.
    { const f = save.town.f, season = save.town.season, right = MAP_SIGNS.town.at[0] + 104, svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"); document.body.append(svg);
      const see = (o, s, n) => { svg.innerHTML = `<g>${tqOnMap({ ...TQ_START, ...o }, SEASONS[s])}</g>`; const b = svg.firstChild.getBBox(), x = b.x + 3000; if (x < right - 2) problems.push(`the map sign is in the way of the square's ${n} (${s}, ${Math.round(right - x)} too far)`); };
      for (const s in SEASONS) for (const k in TQ_MID) see({ mid: k }, s, k); for (const k in TQ_HEART) see({ mid: "none", heart: k, hs: "big", pow: "hum" }, "summer", k); for (const k in TQ_EDGE) for (const l of ["none", "lanterns"]) see({ edge: k, lit: l }, "summer", k + " and " + l); for (const k of ["tree", "chess", "bandstand"]) see({ mid: k, heart: "stones", side: "left" }, "summer", k);
      svg.remove(); Object.assign(save.town, { f, season }); }
    [world, area, tab, quest, townEdit] = was; render();
  } catch (e) { problems.push(`map signs: ${e.message}`); $("mapbox")?.close(); }
  // Space: the trip lands on the space map, the Alien Spaceship makes aliens, and the rocket flies home.
  try {
    const keep = { pick: { ...save.pick }, aliens: save.aliens, editingAlien: save.editingAlien };
    for (const b of SLOTS.albody[0]) for (const k of ALIENSLOTS) for (const v of SLOTS[k][0]) alienArt({ ...lookOf(DEFAULT, ALIENSLOTS), albody: b, [k]: v });
    area = "Rocket"; tab = "Rocket"; render(); toSpace(crew());
    $("rspace").querySelector("[data-rland]").click();
    if (world !== "space" || area !== "Town" || !$("townmap").querySelector('[data-b="saucer"]')) problems.push("landing doesn't open the space map");
    for (const id in SPACE_ART) spaceTap(id);
    enterBuilding("saucer");
    if (area !== "Aliens") problems.push("the Alien Spaceship doesn't lead inside");
    save.aliens = [{ name: randomName("alien"), pick: { ...lookOf(DEFAULT, ALIENSLOTS), allegs: "hover", alextra: "helmet+raygun+cape" }, id: 41 }];
    if (alExtraToggle("raygun+crown", "helmet") !== "raygun+helmet" || alExtraToggle("raygun", "raygun") !== "none" || alExtraToggle("cape+bowtie", "none") !== "none" || alExtras("visor+crown").length !== 2) problems.push("alien extras don't add, remove and swap as they should"); save.editingAlien = -1; render();
    if (!$("ufo").querySelector(".alien svg")) problems.push("the Alien Spaceship doesn't show the alien");
    if (!$("gallery").querySelector(".alienpic svg")) problems.push("a saved alien has no picture on its card");
    if (!$("areas").textContent.includes("Space")) problems.push("the way out of the Alien Spaceship doesn't say Space");
    $("areas").querySelector("[data-town]").click();
    if (world !== "space" || area !== "Town") problems.push("leaving the Alien Spaceship doesn't go back to space");
    enterBuilding("ship");
    if (!$("askBox")?.open) problems.push("flying home from space doesn't ask first");
    $("askBox").querySelector(".go").click(); await new Promise(r => setTimeout(r, 30));
    if (world !== "town" || !$("townmap").querySelector('[data-b="rocket"]')) problems.push("the rocket in space doesn't fly home");
    Object.assign(save, keep);
  } catch (e) { problems.push(`space: ${e.message}`); world = "town"; }
  // The Town Hall: on the town map; every flag choice draws; the flag on the stage flies over the Town Hall on the map
  // and is the one planted on the moon; a saved flag's card shows it; the dice makes a flag with different colours.
  try {
    const keep = { pick: { ...save.pick }, flags: save.flags, editingFlag: save.editingFlag };
    for (const s of SLOTS.flshape[0]) for (const k of FLAGSLOTS) for (const v of SLOTS[k][0]) {
      const svg = flagInner({ ...lookOf(DEFAULT, FLAGSLOTS), flshape: s, [k]: v });
      if (/undefined|NaN/.test(svg)) { problems.push(`the flag's ${k} "${v}" doesn't draw on the ${s} shape`); break; } }
    area = "Town"; render();
    if (!$("townmap").querySelector('[data-b="hall"]')) problems.push("the Town Hall isn't a building on the map");
    enterBuilding("hall");
    if (area !== "Hall") problems.push("the Town Hall doesn't lead inside");
    Object.assign(save.pick, { flpattern: "cross", flc1: "purple", flc2: "gold" }); render();
    if (!$("hallpad").querySelector(".flag svg")?.innerHTML.includes(FLCOL.purple[0])) problems.push("the Town Hall doesn't show the flag");
    save.flags = [{ name: randomName("flag"), pick: lookOf(save.pick, FLAGSLOTS), id: 61 }]; save.editingFlag = -1; render();
    if (!$("gallery").querySelector(".flagpic svg")) problems.push("a saved flag has no picture on its card");
    if (!save.flags[0].name) problems.push("the dice can't name a flag");
    if (!luFlagArt().includes(FLCOL.purple[0])) problems.push("the flag planted on the moon isn't the town's flag");
    area = "Town"; render();
    if (!$("townmap").querySelector('[data-b="hall"] .tflag')?.innerHTML.includes(FLCOL.purple[0])) problems.push("the town's flag doesn't fly over the Town Hall");
    area = "Hall"; render();
    for (let i = 0; i < 20; i++) { $("surprise").onclick(); const p = save.pick;
      if (p.flc1 === p.flc2 || [p.flc1, p.flc2].includes(p.flc3)) { problems.push("the dice makes a flag with two colours the same"); break; } }
    Object.assign(save, keep); area = "Town";
  } catch (e) { problems.push(`town hall: ${e.message}`); }
  // The Droid Factory: on the space map; every part draws on every body and head; saving a droid shows it on the
  // stage, its card and the factory on the map; the dice makes one.
  try {
    const keep = { pick: { ...save.pick }, droids: save.droids, editingDroid: save.editingDroid };
    for (const b of SLOTS.drbody[0]) for (const h of SLOTS.drhead[0]) for (const k of DROIDSLOTS) for (const v of SLOTS[k][0]) {
      const svg = droidArt({ ...lookOf(DEFAULT, DROIDSLOTS), drbody: b, drhead: h, [k]: v });
      if (/undefined|NaN/.test(svg)) { problems.push(`the droid's ${k} "${v}" doesn't draw on the ${b} body and ${h} head`); break; } }
    for (const k of DROIDSLOTS) for (const v of SLOTS[k][0]) if (/undefined|NaN/.test(droidThumb(k, v))) problems.push(`the droid's ${k} button "${v}" doesn't draw`);
    world = "space"; area = "Town"; render();
    if (!$("townmap").querySelector('[data-b="droids"]')) problems.push("the Droid Factory isn't on the space map");
    enterBuilding("droids");
    if (area !== "Droids") problems.push("the Droid Factory doesn't lead inside");
    save.pick.drhead = "tv"; save.pick.drlegs = "tracks";
    save.droids = [{ name: randomName("droid"), pick: lookOf(save.pick, DROIDSLOTS), id: 51 }]; save.editingDroid = -1; render();
    if (!$("droidpad").querySelector(".droid svg")) problems.push("the Droid Factory doesn't show the droid");
    if (!$("gallery").querySelector(".droidpic svg")) problems.push("a saved droid has no picture on its card");
    if (!save.droids[0].name || save.droids[0].name.length > 14) problems.push("the dice can't name a droid");
    $("surprise").onclick();
    if (!DROIDSLOTS.every(k => SLOTS[k][0].includes(save.pick[k]))) problems.push("the dice makes a droid with a part that doesn't exist");
    area = "Town"; render();
    if (!$("townmap").querySelector('[data-b="droids"] svg')) problems.push("the Droid Factory on the map doesn't show your droid");
    Object.assign(save, keep); world = "town";
  } catch (e) { problems.push(`droid factory: ${e.message}`); world = "town"; }
  // The Galactic Shipyard: it stands on the space map, every model, colour, decal and weapon draws, every tab has Fire!,
  // every weapon fires at the asteroid and hits it, and leaving stops the shots.
  try {
    const keep = { ...save.shipyard };
    world = "space"; area = "Town"; render();
    if (!$("townmap").querySelector(`[data-b="shipyard"]`)) problems.push("the Galactic Shipyard isn't on the space map");
    enterBuilding("shipyard");
    if (area !== "Shipyard") problems.push("the Galactic Shipyard doesn't lead inside");
    for (const part in SHROWS) for (const v in SHROWS[part][1]) if (!shipArt({ ...save.shipyard, [part]: v }).includes("<path")) problems.push(`the ship doesn't draw with ${part} ${v}`);
    for (const t of Object.keys(AREAS.Shipyard.tabs)) { tab = t; render(); if (!$("options").querySelector("[data-fire]")) problems.push(`the Shipyard's ${t} tab has no Fire! button`); }
    for (const w in SHWEAP) { save.shipyard.weapon = w; render(); fireShip();
      if ($("shipfx").querySelectorAll(`.sh-${w}`).length !== SHIPS[save.shipyard.model].guns.length) problems.push(`${SHWEAP[w].name} doesn't fire from every gun`);
      await new Promise(r => setTimeout(r, SHWEAP[w].ms + 60));
      if (!$("shipfx").querySelector(".sboom")) problems.push(`${SHWEAP[w].name} doesn't hit the asteroid`); }
    fireShip(); tab = "Paint"; render();
    if (shipTimers.length || $("shipfx").children.length) problems.push("leaving the Fire! doesn't stop the shots");
    save.shipyard = keep; world = "town"; area = "Town"; render();
  } catch (e) { problems.push(`shipyard: ${e.message}`); world = "town"; }
  // The Space Beast: on the space map, hatches when you go in (not again on a redraw), every choice draws, every tab has
  // Hatch! and Roar!, a roar throws its attack, and leaving stops it.
  try {
    const keep = { ...save.beast };
    world = "space"; area = "Town"; render();
    if (!$("townmap").querySelector(`[data-b="beast"]`)) problems.push("the Space Beast isn't on the space map");
    enterBuilding("beast");
    if (area !== "Beast") problems.push("the Space Beast doesn't lead inside");
    if (!$("beastpad").classList.contains("bhatch")) problems.push("the Space Beast doesn't hatch when you go in");
    for (const part in BROWS) for (const v in BROWS[part][1]) {
      const pic = part === "attack" ? attackArt({ ...save.beast, attack: v }) : beastArt({ ...save.beast, [part]: v });
      if (!pic.includes("<path") && !pic.includes("<circle")) problems.push(`the beast doesn't draw with ${part} ${v}`);
    }
    for (const t of Object.keys(AREAS.Beast.tabs).filter(t => t !== "Space Battle")) { tab = t; render();
      if (!$("options").querySelector("[data-hatch]") || !$("options").querySelector("[data-roar]")) problems.push(`the Space Beast's ${t} tab has no Hatch! and Roar!`); }
    if ($("beastpad").classList.contains("bhatch")) problems.push("the Space Beast hatches again on every change");
    if (String(roar).includes("beastfx")) problems.push("the Space Beast's roar has replaced the Rocket Ship's blast-off sound");
    tab = "Attack"; render(); $("options").querySelector('[data-bst^="attack|"]:not(.on)').click(); await new Promise(r => setTimeout(r, 40));
    if (!$("beastfx").querySelector(".battack")) problems.push("picking an attack doesn't show it");
    beastRoar(); await new Promise(r => setTimeout(r, 40));
    if (!$("beastfx").querySelector(".battack")) problems.push("Roar! doesn't throw the beast's attack");
    render();
    if ($("beastfx").children.length) problems.push("a redraw doesn't stop the beast's attacks");
    beastSurprise();
    if (save.beast.second === save.beast.skin) problems.push("the dice gives the beast one colour all over");
    save.beast = keep; world = "space"; area = "Town"; render(); enterBuilding("beast");
    if (!$("beastpad").classList.contains("bhatch")) problems.push("the Space Beast doesn't hatch again after going out and back in");
    world = "town"; area = "Town"; render();
  } catch (e) { problems.push(`space beast: ${e.message}`); world = "town"; }
  // The Space Battle: lined up and firing, the ship beats the beast (counted as a win); sitting still, the beast's
  // attacks knock the ship out; every weapon fires; and leaving the tab stops a battle.
  try {
    const keepB = { ...save.beast }, keepS = { ...save.shipyard };
    area = "Beast"; tab = "Space Battle"; render();
    if (!$("options").querySelector("[data-sbgo]") || !$("sbmsg").querySelector("[data-sbgo]")) problems.push("the Space Battle has no Start button");
    sbStart();
    if (!$("sbship")?.querySelector("svg") || !$("sbbeast")?.querySelector("svg")) problems.push("the Space Battle doesn't show the ship and the beast");
    sbIn.fire = true;
    for (let n = 0; n < 6000 && sb && !sb.over; n++) { const b = sbBeastBox(); sb.ship.y = (b.y1 + b.y2) / 2; sb.foes.forEach(f => f.gone = true); sbStep(1 / 30); }
    if (sb?.over !== "win") problems.push("the ship can't beat the Space Beast");
    else { if (!$("sbbeast").classList.contains("sbdown")) problems.push("the beaten beast doesn't flop over");
      if ((save.beast.wins || 0) !== (keepB.wins || 0) + 1) problems.push("a won space battle isn't counted"); }
    sbStart(); sb.hurt = sb.t - .2; sbPlace(sb); if (!$("sbbeast").classList.contains("sbhurt")) problems.push("the space beast blinks when hit instead of staying lit while it's being hit");
    sbIn.fire = false; sbStart();
    for (let n = 0; n < 6000 && sb && !sb.over; n++) sbStep(1 / 30);
    if (sb?.over !== "lose") problems.push("the beast's attacks never knock the ship out");
    else if (!$("sbmsg").querySelector("[data-sbgo]")) problems.push("a lost space battle has no Try again");
    for (const w in SHWEAP) { save.shipyard.weapon = w; sbStart(); sbIn.fire = true; sbStep(1 / 30);
      if (!$("sbfx").querySelector(".sbshot")) problems.push(`${SHWEAP[w].name} doesn't fire in the Space Battle`); }
    sbIn.fire = false;
    // With a controller: the stick flies the ship and A fires; B does nothing, so it can't end a battle by accident.
    const keepPad = { ...padSet }; padSet.on = true; padSet.swap = false; sbStart();
    const gp = (a, b, ly) => ({ buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: (a && i === PAD_B.a) || (b && i === PAD_B.b) })), axes: [0, ly, 0, 0] });
    const y0 = sb.ship.y; padTick(gp(true, false, 1)); sbStep(1 / 10);
    if (!(sb.ship.y > y0)) problems.push("the controller's stick doesn't fly the ship");
    if (!$("sbfx").querySelector(".sbshot")) problems.push("the controller's A doesn't fire in the Space Battle");
    padTick(gp(false, false, 0)); padTick(gp(false, true, 0));
    if (!sbLive()) problems.push("the controller's B stops the Space Battle");
    padTick(gp(false, false, 0)); Object.assign(padSet, keepPad); sbIn.pad = null;
    // The card's Start on the stage works as an ordinary click (a controller's A is one), and after a battle its button
    // waits a moment, so a tap meant as firing doesn't start the next one.
    drawSpaceBattle(); $("sbmsg").querySelector("[data-sbgo]").click();
    if (!sbLive()) problems.push("Start on the Space Battle's stage doesn't start it");
    sbEnd(true);
    const again = $("sbmsg").querySelector("[data-sbgo]");
    if (!again?.disabled) problems.push("Battle again can be pressed straight after winning");
    else { again.click(); if (sb?.over !== "win") problems.push("Battle again works before its moment is up");
      await new Promise(r => setTimeout(r, SB_WAIT + 100)); if (again.disabled) problems.push("Battle again never comes on"); }
    // With a controller, just after a battle ends nothing works until its moment is up and every button is let go;
    // then the highlight is on Battle again.
    { const keepPad2 = { ...padSet }; padSet.on = true; padSet.swap = false; sbStart(); sbEnd(false);
      const areaWas = area; padTick(gp(false, true, 0)); padTick(gp(false, false, 0)); padTick(gp(false, true, 0));
      if (area !== areaWas || !sb?.padLock) problems.push("the controller's B leaves the Space Battle's end screen straight away");
      sb.overAt -= SB_WAIT + 10; padTick(gp(true, false, 0));
      if (!sb.padLock) problems.push("the controller works again after a battle while A is still held");
      padTick(gp(false, false, 0));
      if (sb.padLock) problems.push("the controller stays locked after a battle");
      Object.assign(padSet, keepPad2); padShow(null); }
    save.beast.wins = keepB.wins;
    tab = "Body"; render();
    if (sb) problems.push("leaving the Space Battle doesn't stop it");
    save.beast = keepB; save.shipyard = keepS; world = "town"; area = "Town"; render();
  } catch (e) { problems.push(`space battle: ${e.message}`); sbStop(); world = "town"; }
  // Every pair of wings is painted in the wing colour; names can be NAME_MAX letters long everywhere they're typed.
  for (const w in BWINGS) if (w !== "none") {
    if (!BWINGS[w].art(100, 100, "#111112", "#222223", "#333334").includes("#222223")) problems.push(`${BWINGS[w].name} aren't in the wing colour`); }
  if ($("nameIn").maxLength !== NAME_MAX) problems.push("the name box doesn't take names as long as NAME_MAX");
  // Saving ships and beasts: Save names one and starts a new one, its card shows it and brings it back, and the
  // Space Battle can fly a saved ship.
  const keepSV = { ships: save.ships, beasts: save.beasts, editingShip: save.editingShip, editingBeast: save.editingBeast, shipyard: { ...save.shipyard }, beast: { ...save.beast }, sbShip: save.sbShip };
  try {
    save.ships = []; save.beasts = []; save.editingShip = save.editingBeast = -1; world = "space";
    const saveOne = async (ar, own, start, part, list, word) => {
      area = ar; tab = ""; render(); const v = Object.keys(part).find(k => k !== start[Object.keys(start)[0]]);
      if (!$("saveBtn").offsetParent || !$("gallery").offsetParent) problems.push(`there's no Save or My ${word}s in the ${ar}`);
      Object.assign(own(), start); own()[Object.keys(start)[0]] = v;
      $("saveBtn").click(); $("nameIn").value = "Check " + word; $("nameBox").close("ok"); await new Promise(r => setTimeout(r, 30));
      if (list().length !== 1 || list()[0].pick[Object.keys(start)[0]] !== v) return problems.push(`saving a ${word} doesn't keep it`);
      if (own()[Object.keys(start)[0]] !== start[Object.keys(start)[0]]) problems.push(`after saving a ${word} a new one doesn't start`);
      const card = $("gallery").querySelector(".card");
      if (!card?.querySelector("svg")) problems.push(`a saved ${word}'s card has no picture`);
      card.click();
      if (own()[Object.keys(start)[0]] !== v) problems.push(`tapping a saved ${word}'s card doesn't bring it back`);
      if (!$("nametag").textContent.includes("Check " + word)) problems.push(`a saved ${word}'s name isn't on the stage`);
      return v;
    };
    const model = await saveOne("Shipyard", () => save.shipyard, SHIP_START, SHIPS, () => save.ships, "ship");
    await saveOne("Beast", () => save.beast, BEAST_START, BEASTS, () => save.beasts, "beast");
    save.shipyard.model = SHIP_START.model; tab = "Space Battle"; render();
    if ($("saveBtn").offsetParent) problems.push("Save shows in the Space Battle");
    const pickShip = $("options").querySelector(`[data-sbship="${save.ships[0].id}"]`);
    if (!pickShip) problems.push("a saved ship can't be picked for the Space Battle");
    else { pickShip.click(); sbStart();
      if (sbShipLook().model !== model || !$("sbship").querySelector("svg")) problems.push("the Space Battle doesn't fly the saved ship"); sbStop(); }
  } catch (e) { problems.push(`saving ships and beasts: ${e.message}`); }
  Object.assign(save, keepSV); world = "town"; area = "Town"; tab = ""; render();
  // Backing up: a backup file reads back as the same save, other files are refused, and with a file to keep up to date
  // (a pretend file here, never a real one) a save rewrites it a moment later.
  try {
    const b = readBackup(backupText());
    if (!b || JSON.stringify(b.save) !== JSON.stringify(save) || b.name !== profile.name) problems.push("a backup doesn't read back as the same save");
    if (readBackup("not a backup") || readBackup(JSON.stringify({ game: "something else", save: {} })) || readBackup(JSON.stringify({ game: BACKUP_GAME }))) problems.push("restoring accepts a file that isn't a backup");
    {
      let text = "";
      const keep = [backupFile, backupState], h = { name: "check.json", createWritable: async () => ({ write: async t => { text = t; }, close: async () => {} }) };
      backupFile = h; backupState = "on"; const n = backupWrites; save.checkMark = 7; store(); store();
      await new Promise(r => setTimeout(r, 1600));
      if (backupWrites !== n + 1 || readBackup(text)?.save.checkMark !== 7) problems.push("saving doesn't keep the backup file up to date (once, a moment later)");
      delete save.checkMark; [backupFile, backupState] = keep; clearTimeout(backupTimer);
    }
  } catch (e) { problems.push(`backup: ${e.message}`); }
  // Saving online: a player code is tidied as typed, two saves send one save a moment later (to a pretend service, never
  // the real one), and if another computer saved in between the two are combined.
  try {
    if (syncCode(" tiger rocket_4821 ") !== "TIGER-ROCKET-4821") problems.push("a typed player code isn't tidied");
    const realFetch = window.fetch, keepWait = syncWait, sent = [];
    let answers = [];
    window.fetch = async (url, o) => { const b = JSON.parse(o.body); sent.push({ path: url.slice(SYNC_URL.length), base: b.base, mark: b.save?.checkMark }); const [status, body] = answers.shift() || [200, { ver: b.base + 1 }]; return { status, json: async () => body }; };
    syncWait = 100; syncCheckLink = { code: "CHECK-CHECK-0000", ver: 3 }; save.checkMark = 8;
    store(); store(); await new Promise(r => setTimeout(r, 400));
    if (sent.length !== 1 || sent[0].path !== "/save" || sent[0].base !== 3 || sent[0].mark !== 8 || syncCheckLink.ver !== 4 || syncCheckLink.dirty) problems.push("saving doesn't send one online save a moment later");
    sent.length = 0; store(); if (sent.length || syncTimer) problems.push("a save that changed nothing is sent online");
    // Another computer made a pet and won gold since: both sides are kept, and that is what's sent.
    const pet = { id: 987654321, name: "Elsewhere", pick: { ...save.pets[0]?.pick, pet: PETS[0] } }, gold = save.castle.gold, keepPets = save.pets;
    answers = [[409, { ver: 9 }], [200, { ver: 9, save: { ...JSON.parse(syncCheckBase), pets: [...keepPets, pet], castle: { ...save.castle, gold: gold + 700 } } }]];
    save.checkMark = 9; store(); await new Promise(r => setTimeout(r, 500));
    if (sent.length !== 3 || sent[2].base !== 9 || sent[2].mark !== 9 || syncCheckLink.ver !== 10 || syncCheckLink.dirty) problems.push("a save made elsewhere in between isn't combined and sent");
    if (!save.pets.some(p => p.id === pet.id) || save.castle.gold !== gold + 700) problems.push("progress made on another computer is lost");
    save.pets = save.pets.filter(p => p.id !== pet.id); save.castle.gold = gold;
    syncReady = false; delete syncCheckLink.dirty; save.checkMark = 10; syncSoon(); if (syncCheckLink.dirty || syncTimer) problems.push("a save as the game opens counts as new progress"); syncReady = true;
    // merge.js on its own: what one side changed, removals, records, looks, and an update's new parts.
    const B = { people: [{ id: 1, name: "a", pick: { hat: "x", tie: "y" } }, { id: 2, name: "b" }], editing: 1, castle: { gold: 100, done: { portal: 1 } }, maze: { best: { huge: 60 }, found: ["egg"] }, town: { season: "winter", time: "day" } };
    const A = JSON.parse(JSON.stringify(B)), T = JSON.parse(JSON.stringify(B));
    A.people = [{ id: 1, name: "a", pick: { hat: "z", tie: "y" } }, { id: 2, name: "b" }, { id: 3, name: "c" }]; A.editing = 2; A.maze = { best: { huge: 50 }, found: ["egg", "cup"] }; A.town.time = "night"; A.castle.gold = 200;
    T.people = [{ id: 1, name: "a", pick: { hat: "x", tie: "w" } }, { id: 4, name: "d" }]; T.maze = { best: { huge: 55 }, found: ["egg", "gem"] }; T.town.season = "summer"; T.castle = { gold: 500, done: { portal: 2 } };
    const M = mergeSaves(A, T, B);
    if (M.people.map(p => p.id).sort().join() !== "1,3,4" || M.people[M.editing]?.id !== 3 || M.people.find(p => p.id === 1).pick.hat !== "z" || M.people.find(p => p.id === 1).pick.tie !== "y") problems.push("combining two saves gets the made things wrong");
    if (M.castle.gold !== 500 || M.castle.done.portal !== 2 || M.maze.best.huge !== 50 || M.maze.found.length !== 3 || M.town.season !== "summer" || M.town.time !== "night") problems.push("combining two saves loses progress");
    const old = { castle: { gold: 0, done: {} }, people: [{ id: 1 }] }, on = { castle: { gold: 900, done: { lair: 1 } }, people: [{ id: 1 }, { id: 2 }] }, U = mergeSaves(old, on);
    if (U.castle.gold !== 900 || U.castle.done.lair !== 1 || U.people.length !== 2) problems.push("an old save without a shared copy undoes newer progress");
    if (mergeSaves({ a: 1, toy: "teddy" }, { a: 1, toy: "car" }, addNewParts({ a: 1 }, { a: 1 }, { a: 1, toy: "teddy" })).toy !== "car") problems.push("an update's new parts count as progress");
    window.fetch = realFetch; syncWait = keepWait; syncCheckLink = null; syncCheckBase = null; delete save.checkMark; clearTimeout(syncTimer);
  } catch (e) { problems.push(`sync: ${e.message}`); }
  // The Cinema: every genre and story block draws, the poster names the star, the movie plays its scenes, and leaving stops it.
  try {
    const keep = JSON.parse(JSON.stringify(save.cinema));
    enterBuilding("cinema");
    if (area !== "Cinema") problems.push("the Cinema doesn't lead inside");
    save.cinema.stars = save.people.length ? [`pid:${save.people[0].id}`] : [];
    for (const g in GENRES) { save.cinema.genre = g; for (const part in MPARTS) for (const id in BLOCKS[part]) { save.cinema[part] = id; movieHTML(); } }
    for (const t of ["Genre", "Beginning", "Middle", "End", "Stars"]) { tab = t; render(); if (!$("options").querySelector("[data-watch]")) problems.push(`the Cinema's ${t} tab has no Watch button`); }
    if (save.people.length && !$("cinema").querySelector(".mposter").textContent.includes(save.people[0].name)) problems.push("the cinema poster doesn't name the star");
    for (const g in GENRES) { save.cinema.genre = g; render(); watchMovie(); flashScan(`the ${g} movie`); stopMovie(); }
    save.cinema.genre = Object.keys(GENRES)[0]; for (const part in MPARTS) for (const id in BLOCKS[part]) { const was = save.cinema[part]; save.cinema[part] = id; render(); watchMovie(); flashScan(`the movie's ${id} scene`); stopMovie(); save.cinema[part] = was; }
    render(); watchMovie();
    if ($("cinema").querySelectorAll(".msc").length !== 5 || !$("cinema").classList.contains("playing")) problems.push("the movie doesn't play a title, three scenes and The End");
    if (movieLength() > 12) problems.push("the movie is longer than about 10 seconds");
    area = "Town"; render();
    if (movieTimers.length) problems.push("leaving the Cinema doesn't stop the movie");
    save.cinema = keep;
  } catch (e) { problems.push(`cinema: ${e.message}`); }
  // The Black Hole: in space; every tab has Cross; a choice's button shows only its symbol and picking one leaves the
  // stage as it was; every choice draws; Cross plays four parts and an ending naming the volunteer, marks the four
  // choices seen (shown on their buttons), and leaving stops it.
  try {
    const keep = JSON.parse(JSON.stringify(save.blackhole));
    world = "space"; area = "Town"; render();
    if (!$("townmap").querySelector('[data-b="blackhole"]')) problems.push("the Black Hole isn't on the space map");
    enterBuilding("blackhole");
    if (area !== "BlackHole") problems.push("the Black Hole doesn't lead inside");
    save.blackhole.who = save.people.length ? `pid:${save.people[0].id}` : null; save.blackhole.seen = [];
    for (const t in AREAS.BlackHole.tabs) { tab = t; render(); if (!$("options").querySelector("[data-bhgo]")) problems.push(`the Black Hole's ${t} tab has no Cross button`); }
    for (const part in BH_PARTS) for (const id in BH[part]) { save.blackhole[part] = id; bhTripHTML(); }
    for (const part in BH_PARTS) for (const id in BH[part]) { const was = save.blackhole[part]; save.blackhole[part] = id; bhCross(); flashScan(`the Black Hole's ${id}`); bhStop(); save.blackhole[part] = was; }
    save.blackhole.seen = [];
    tab = "The Inside"; render();
    const plain = () => $("bhole").innerHTML.replace(/\d+/g, ""), stage = plain(), btn = $("options").querySelector("[data-bh]");
    if (btn.querySelector(".bhs, .bht, .bhbg")) problems.push("a Black Hole button gives away what it does");
    $("options").querySelector("[data-bh]:not(.on)").click();
    if (plain() !== stage) problems.push("picking a Black Hole choice changes the stage before you Cross");
    $("options").querySelector("[data-bhgo]").click();
    if ($("bhole").querySelectorAll(".bhs").length !== 5 || !$("bhole").classList.contains("playing")) problems.push("crossing the Event Horizon doesn't play four parts and an ending");
    if (save.people.length && !$("bhole").querySelector(".bhend").textContent.includes(save.people[0].name)) problems.push("the Black Hole trip doesn't name the volunteer");
    if (save.blackhole.seen.length !== 4) problems.push("crossing doesn't mark the four choices as seen");
    if (bhLength() > 15) problems.push("the Black Hole trip is longer than about 14 seconds");
    area = "Town"; render();
    if (bhTimers.length || $("bhole").classList.contains("playing")) problems.push("leaving the Black Hole doesn't stop the trip");
    area = "BlackHole"; tab = "The Inside"; render();
    if ($("options").querySelector("[data-bh]").textContent !== Object.values(BH.inside)[0].name) problems.push("a Black Hole button you've crossed with gives away what it did");
    blackHoleSurprise();
    save.blackhole = keep; world = "town"; area = "Town";
  } catch (e) { problems.push(`black hole: ${e.message}`); bhStop(); world = "town"; }
  // Moon Landing: on the space map; the crew panel picks; the landing game bounces a bad landing off for another pass,
  // lands a good one (counted), and the first step names the first of the crew; every moonwalk thing plays; leaving
  // stops it all, and the Moonwalk waits for a landing again next visit.
  try {
    const keep = JSON.parse(JSON.stringify(save.moon));
    world = "space"; area = "Town"; render();
    if (!$("townmap").querySelector('[data-b="moon"]')) problems.push("the Moon Landing isn't on the space map");
    enterBuilding("moon");
    if (area !== "Moon") problems.push("the Moon Landing doesn't lead inside");
    save.moon.crew = [];
    if (save.people.length) { tab = "Crew"; render(); $("options").querySelector("[data-lucrew^=\"pid:\"]").click();
      if (save.moon.crew[0] !== `pid:${save.people[0].id}`) problems.push("tapping a crew card doesn't pick them for the moon"); }
    tab = "Moonwalk"; render();
    if (luLanded || !$("options").querySelector("[data-luland]")) problems.push("the Moonwalk is open before landing");
    // The Lander tab: every look draws; picking one changes the lander; the dice makes one; its name is on the cards.
    for (const [k, , set] of LU_LOOK_TABS) for (const v in set) if (/undefined|NaN/.test(lmArt({ ...save.moon.lander, [k]: v }))) problems.push(`the lander's ${k} "${v}" doesn't draw`);
    tab = "Lander"; render();
    $("options").querySelector('[data-lulook="legs:wheels"]')?.click();
    if (save.moon.lander.legs !== "wheels" || !$("moonpad").querySelector(".luwheel")) problems.push("picking the lander's legs doesn't change it");
    { const was = luName(); $("options").querySelector("[data-luroll]").click();
      if (luName() === was || !$("options").querySelector("[data-luname]").textContent.includes(luName())) problems.push("Random name doesn't rename the lander"); }
    $("options").querySelector("[data-luname]").click();
    { const was = $("askIn").value; $("askDice")?.click(); const now = $("askIn").value; if (now === was || !LU_NAMES.includes(now)) problems.push("the lander's name box has no working dice");
      $("askBox").close("ok"); await new Promise(r => setTimeout(r, 30)); if (save.moon.lander.name !== now) problems.push("the lander doesn't take the name the dice made"); }
    if (LU_NAMES.some(n => n.length > 16)) problems.push("a lander name is too long for its box");
    lunarSurprise(); if (!LU_NAMES.includes(save.moon.lander.name)) problems.push("the dice doesn't make a lander");
    save.moon.lander.name = "Zoomer";
    tab = "Landing"; render();
    if (!$("lumsg").textContent.includes("Land the Zoomer")) problems.push("the landing doesn't use the lander's name");
    if (!$("moonpad").querySelector("#lumsg [data-lugo]")) problems.push("the landing has no Start on the stage");
    $("moonpad").querySelector("#lumsg [data-lugo]").click();
    if (!luLive()) problems.push("Start doesn't start the landing");
    const was = save.moon.landings || 0;
    luIn.keys.ArrowUp = true; for (let i = 0; i < 20; i++) luStep(.05); luIn.keys = {};
    if (lu.vy >= 8) problems.push("the engine doesn't slow the Eagle down");
    Object.assign(lu, { x: lu.pad.x + 100, y: LU_GROUND - 1, vx: 0, vy: 30 }); luStep(.05);
    if (lu.over || lu.bounce <= 0 || lu.vy >= 0) problems.push("landing off the spot doesn't bounce off");
    for (let i = 0; i < 60; i++) luStep(.05);
    if (lu.pass !== 2) problems.push("after a bounce the Eagle doesn't go round for another pass");
    Object.assign(lu, { x: lu.pad.x, y: LU_GROUND - 1, vx: 0, vy: 120 }); luStep(.05);
    if (lu.over === "landed" || lu.bounce <= 0) problems.push("landing too fast doesn't bounce off");
    lu.bounce = .01; luStep(.05);
    Object.assign(lu, { x: lu.pad.x, y: LU_GROUND - 1, vx: 0, vy: 20 }); luStep(.05);
    if (lu.over !== "landed" || save.moon.landings !== was + 1) problems.push("a gentle landing on the spot doesn't land");
    if (!$("lumsg").textContent.includes("The Zoomer has landed")) problems.push("landing doesn't say the lander's name");
    luFirstStep();
    const kind = LU_KIND[save.moon.crew[0]?.split(":")[0] || "pid"], cap = $("lucap").textContent;
    if (tab !== "Moonwalk" || !cap.includes("one giant leap for " + kind) || (save.people.length && !cap.includes("step for " + save.people[0].name))) problems.push("landing doesn't take one small step");
    if (!$("moonpad").querySelector(".lucrew")) problems.push("the crew isn't on the moon");
    for (const id in LU_ACTS) { $("options").querySelector(`[data-luact="${id}"]`).click();
      if (!$("moonpad").classList.contains("act-" + id)) problems.push(`the moonwalk's ${LU_ACTS[id].name} doesn't play`); }
    if (!luPrints.length) problems.push("footprints don't stay");
    tab = "Landing"; render(); luStart(); area = "Town"; render();
    if (lu || luTimers.length || luLanded) problems.push("leaving the Moon Landing doesn't stop it");
    lunarSurprise();
    save.moon = keep; world = "town"; area = "Town";
  } catch (e) { problems.push(`moon landing: ${e.message}`); luStop(); world = "town"; }
  // Aliens and droids at the party and in the house: none to pick until some are saved; then they come and are drawn.
  try {
    const keepA = save.aliens, keepD = save.droids, keepParty = JSON.parse(JSON.stringify(save.party)), keepHome = JSON.parse(JSON.stringify(save.home));
    save.aliens = []; save.droids = [];
    area = "Party"; tab = "Guests"; render();
    if (/Aliens|Droids/.test($("options").textContent)) problems.push("the party offers aliens or droids before any are made");
    area = "Home"; tab = "Visitors"; render();
    if ($("options").querySelector("[data-folk]")) problems.push("the house offers aliens or droids before any are made");
    save.aliens = [{ name: "Zib", pick: lookOf(DEFAULT, ALIENSLOTS), id: 9951 }]; save.droids = [{ name: "Bolt", pick: lookOf(DEFAULT, DROIDSLOTS), id: 9952 }];
    area = "Party"; tab = "Guests"; render();
    for (const g of ["alienid:9951", "droidid:9952"]) $("options").querySelector(`[data-guest="${g}"]`)?.click();
    if (save.party.guests.filter(g => g.alienid || g.droidid).length !== 2 || $("party").querySelectorAll(".guest svg").length < 2) problems.push("aliens and droids don't come to the party");
    area = "Home"; tab = "Visitors"; render();
    for (const g of ["alienid:9951", "droidid:9952"]) $("options").querySelector(`[data-folk="${g}"]`)?.click();
    if (here().items.filter(it => it.alienid || it.droidid).length !== 2 || $("room").querySelectorAll(".it svg").length < 2) problems.push("aliens and droids can't come into the house");
    Object.assign(save, { aliens: keepA, droids: keepD, party: keepParty, home: keepHome }); area = "Town"; render();
  } catch (e) { problems.push(`aliens and droids visiting: ${e.message}`); }
  // Aliens and droids in the Supermarket, the Chapel and the Cinema: offered only once saved, then fed, dressed, married
  // and filmed. Every body and head can wear the veil and bow tie. The space trips' dice never picks them.
  try {
    const keep = JSON.parse(JSON.stringify({ aliens: save.aliens, droids: save.droids, feed: save.feed, wedding: save.wedding, cinema: save.cinema, moon: save.moon }));
    const PLACES = [["Food", Object.keys(AREAS.Food.tabs).find(t => AREAS.Food.tabs[t] === "feed"), "eat"], ["Wedding", "Couple", "wed"], ["Cinema", "Stars", "star"]], keys = ["alienid:9951", "droidid:9952"];
    save.aliens = []; save.droids = [];
    for (const [a, t, d] of PLACES) { area = a; tab = t; render(); if ($("options").querySelector(`[data-${d}^="alienid"], [data-${d}^="droidid"]`)) problems.push(`${a} offers aliens or droids before any are made`); }
    save.aliens = [{ name: "Zib", pick: lookOf(DEFAULT, ALIENSLOTS), id: 9951 }]; save.droids = [{ name: "Bolt", pick: lookOf(DEFAULT, DROIDSLOTS), id: 9952 }];
    save.wedding = { pick: [], album: [], outfit: {} }; save.cinema.stars = [];
    for (const [a, t, d] of PLACES) for (const k of keys) { area = a; tab = t; render();
      const b = $("options").querySelector(`[data-${d}="${k}"]`); if (!b) { problems.push(`${a} doesn't offer ${k}`); continue; }
      b.click();
      if (a === "Food") { if (!$("market").querySelector(".eater svg")) problems.push(`${k} isn't drawn to be fed`);
        const [x, y] = mouthOf(eaterOf()); if (!(y > 150 && y < 440)) problems.push(`${k}'s mouth is at ${x}, ${y}`);
        feedNow(); if (!eating) problems.push(`${k} can't be fed`); stopEating(); } }
    if (movieStars().length !== 2 || /undefined|NaN/.test(movieHTML())) problems.push("an alien and a droid can't star in a movie");
    area = "Wedding"; tab = "Whole outfits"; render();
    for (const k of keys) for (const f of ["head|veil", "body|bowtie"]) $("options").querySelector(`[data-fit="${k}|${f}"]`)?.click();
    if (keys.some(k => fitOf(k).head !== "veil" || fitOf(k).body !== "bowtie") || $("chapel").querySelectorAll(".partner svg").length < 2) problems.push("an alien and a droid can't dress up for a wedding");
    marry(); addToAlbum(couple()); tab = "Wedding album"; render();
    if ($("options").querySelectorAll(".wpage svg").length < 2) problems.push("an alien and droid's wedding doesn't show in the album");
    const both = { head: "veil", body: "bowtie" }, dress = (k, p) => { const h = folkPic(k, p), o = dressFolk(h, k, p, both); if (o.length < h.length + 800 || /undefined|NaN/.test(o)) problems.push(`${k} ${JSON.stringify(p)} can't wear a veil and bow tie`); };
    for (const b in ALBODY) for (const l of ["stubby", "hover"]) dress("alienid", { ...save.aliens[0].pick, albody: b, allegs: l });
    for (const b in DRBODY) for (const h in DRHEAD) dress("droidid", { ...save.droids[0].pick, drbody: b, drhead: h });
    for (let i = 0; i < 12; i++) { tab = "Crew"; lunarSurprise(); if (save.moon.crew.some(k => /^(alien|droid)/.test(k))) { problems.push("the moon's dice picks an alien or droid, who have no spacesuit"); break; } }
    Object.assign(save, keep); area = "Town"; render();
  } catch (e) { problems.push(`aliens and droids in town: ${e.message}`); }
  // First play: with no saved people the town is shut (you're kept where people are made, its Town button padlocked).
  try {
    const keepPeople = save.people; townLockOff = false; save.people = [];
    area = "Town"; render();
    if (area !== "People" || !$("areas").textContent.includes("🔒")) problems.push("with no saved people the town isn't shut");
    save.people = keepPeople;
    if (!keepPeople.length) save.people = [{ name: "Test", pick: {}, id: "locktest" }];
    area = "Town"; render();
    if (area !== "Town") problems.push("with a saved person the town doesn't open");
    save.people = keepPeople; townLockOff = true; area = "Town"; render();
  } catch (e) { problems.push(`town lock: ${e.message}`); townLockOff = true; }
  // A game controller (pad.js), pretend: the stick shows the highlight on a building, A goes in, the D-pad moves the
  // highlight, RB changes tab, B goes back to the map, B closes the setup box, and swapped A and B swap.
  try {
    const keep = { ...padSet }; padSet.on = true; padSet.swap = false;
    const press = (...names) => { const gp = n => ({ buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: n.some(k => PAD_B[k] === i) })), axes: [0, 0, 0, 0] });
      padTick(gp(names)); padTick(gp([])); };
    world = "town"; area = "Town"; render(); padShow(null);
    // At an edge of the map the ring moves on towards it, so things near the edges can be reached; it comes back after.
    $("townmap").scrollLeft = 0; $("townmap").scrollTop = 0;
    for (let i = 0; i < 12; i++) press("left", "up");
    if (!(padOff.x < -50 && padOff.y < -50)) problems.push("at the map's edge the controller's ring doesn't move towards it");
    for (let i = 0; i < 12; i++) press("right", "down");
    if (padOff.x || padOff.y) problems.push("the controller's ring doesn't come back to the middle");
    padAimOff(); render(); padShow(null);
    const sx = $("townmap").scrollLeft; press("right");
    if ($("townmap").scrollLeft === sx) problems.push("the controller doesn't scroll the map");
    if (!$("town").classList.contains("aiming")) problems.push("the controller's aiming ring doesn't show on the map");
    press("y"); if (!townEdit || !padEl?.closest("#townpanel")) problems.push("the controller's Y doesn't open Customise town"); press("b"); if (townEdit) problems.push("the controller's B doesn't close Customise town"); press("right");
    if (!padEl?.matches("[data-b]") || !padEl.classList.contains("padfocus")) problems.push("the controller's ring doesn't find the building in the middle");
    const into = BUILDINGS.find(b => b.id === padEl.dataset.b);
    press("a");
    if (area === "Town" || (into && !into.soon && area !== into.area)) problems.push("pressing A on a building doesn't go in");
    if (area !== "Town") {
      press("down"); const first = padEl, moved = ["down", "right", "up", "left"].some(k => { press(k); return padEl && padEl !== first; });
      if (!first || !moved) problems.push("the D-pad doesn't move the controller's highlight");
      const was = tab; press("rb");
      if (Object.keys(AREAS[area].tabs).length > 1 && tab === was) problems.push("RB doesn't change tab");
      press("b");
      if (area !== "Town") problems.push("B doesn't go back to the map");
    }
    // Pick up a thing in a room with A, move it with the stick, put it down with A.
    area = "Home"; tab = Object.keys(AREAS.Home.tabs)[0]; render();
    const keepItems = here().items; here().items = []; addFurniture(Object.keys(FSIZE).find(f => !FLAT.includes(f) && !MOUNT.includes(f))); render();
    const it = here().items[0], u0 = it.u, v0 = it.v;
    padShow($("stage").querySelector(".it")); press("a");
    if (!padHold) problems.push("A doesn't pick up a thing in a room");
    for (let n = 0; n < 12; n++) padTick({ buttons: Array.from({ length: 17 }, () => ({ pressed: false })), axes: [1, 0, 0, 0] });
    press("a");
    if (padHold) problems.push("A doesn't put a carried thing down");
    if (it.u === u0 && it.v === v0) problems.push("the stick doesn't move a carried thing");
    here().items = keepItems; roomSel = null;
    // The Playground by controller only: a ride tried, the hand to the stage, somebody picked up and put on a ride and pushed, every game started and
    // something tapped in it; and one thing going wrong can't stop the controller.
    { const pk = structuredClone([save.people, save.playground, save.playtime ?? null]), pad = (names, x = 0, y = 0) => padTick({ buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: names.some(k => PAD_B[k] === i) })), axes: [x, y, 0, 0] });
      save.people = [5, 6, 7].map(id => ({ id, name: "P" + id, pick: lookOf(DEFAULT, PERSON) })); save.playground = { ...PG_START }; save.playtime = {}; world = "town"; area = "Playground"; tab = "Things to play on"; render(); pad([]);
      const ride = $("pgart").querySelector('[data-pgspot="3"]'); padShow(ride); if (Object.keys(pgGo).length) problems.push("moving the controller's highlight on to a ride sets it off"); press("a"); if (!pgGo[3]) problems.push("A doesn't have a go on a ride at the Playground");
      const goTo = (x, y) => { for (let i = 0; i < 200 && padHand && Math.hypot(padHand.x - x, padHand.y - y) > 6; i++) pad([], Math.max(-1, Math.min(1, (x - padHand.x) / 10)), Math.max(-1, Math.min(1, (y - padHand.y) / 10))); pad([]); }, still = () => { for (const i in pgGo) pyOffRide(+i, true); pyKids.forEach((k, i) => { pyHome(k); k.x = 500 + i * 330; k.y = 920; pyStand(k, 999); pyPut(k); }); };
      tab = "Playtime"; render(); padShow($("options").querySelector("[data-pgride]")); for (let i = 0; i < 6 && !padHand; i++) press("left"); if (!padHand) problems.push("the controller can't get to the Playground's stage"); else {
        still(); const k = pyKids[0]; goTo(k.x / 2, k.y / 2 - 40); if (padHand.el !== k.el) problems.push("the hand doesn't find somebody under it"); press("a"); goTo(774, 330); if (k.do.n !== "held") problems.push("A doesn't pick anybody up at the Playground"); press("a"); if (pgGo[4]?.kid !== k) problems.push("A doesn't put them down on a ride"); for (let i = 0; i < 5; i++) press("a"); if (k.do.n !== "fly") problems.push("A doesn't push them till they fly");
        still(); goTo(k.x / 2, k.y / 2 - 40); press("a"); press("a"); if (k.do.n !== "trick" || pyHold) problems.push("A twice on somebody doesn't make them do a trick"); }
      for (const n in PY_GAMES) { padShow($("options").querySelector(`[data-pygame="${n}"]`)); still(); press("a"); if (pyGame?.n !== n || !padHand) { problems.push(`A doesn't start ${n} and go to the stage`); continue; } for (let i = 0; i < 80; i++) pgTick(.05); if (n === "ball") { const k = pyKids[0]; k.x = pyGame.ball.x; k.y = 938; pyStand(k, 999); pyPut(k); pySort(); }   // somebody right in front of it
        const T = pyGame.things?.[0]; if (T) { const m = padMid(T.el), r = $("stage").getBoundingClientRect(), z = r.width / PARTY_W; goTo((m.x - r.left) / z, Math.min(460, (m.y - r.top) / z)); const before = JSON.stringify([T.wob, T.vz, pyGame.things.length]); press("a"); if (JSON.stringify([T.wob, T.vz, pyGame.things.length]) === before) problems.push(`A doesn't work on anything in ${n}`); }
        if (n === "dance") { press("y"); if (pyGame.go) problems.push("Y doesn't stop the music"); press("x"); if (!pyGame) problems.push("X ends musical statues"); { const q = $("pyhud").querySelector("[data-pymusic]").getBoundingClientRect(), s = $("stage").getBoundingClientRect(), z = s.width / PARTY_W; goTo((q.left + q.width / 2 - s.left) / z, (q.top + q.height / 2 - s.top) / z); } press("a"); if (!pyGame?.go || !padHand) problems.push("the music button on the stage doesn't work with the hand"); } if (!$("pyhud").querySelector("[data-pyquit]")) problems.push(`there's no way to stop ${n} on the stage`); press("b"); if (padHand || pyGame || area !== "Playground" || !padEl?.closest("#options")) problems.push(`B doesn't go back to the buttons from ${n}`); }
      padShow($("pgpad")); for (let i = 0; i < 90 && padHand; i++) pad([], 1, 0); for (const [x, y] of [[0, 1], [-1, 0], [0, -1]]) for (let i = 0; i < 90; i++) pad([], x, y); for (const k of ["rb", "lb", "down", "right"]) for (let i = 0; i < 9; i++) press(k); if (!padHand || tab !== "Playtime" || padHand.x < 0 || padHand.y > 470) problems.push("the hand can get off the Playground's stage by accident"); press("b"); if (padHand) problems.push("B doesn't leave the Playground's stage"); press("b"); if (area !== "Town" || $("pyhand")) problems.push("B doesn't leave the Playground");
      padOops({ buttons: Array.from({ length: 17 }, () => ({ pressed: true })), axes: [0, 0, 0, 0] }, "a pretend mistake, for the self-check"); if (!padWas.a || padHold || padHand) problems.push("the controller doesn't get over a mistake"); pad([]);
      save.people = pk[0]; save.playground = pk[1]; save.playtime = pk[2] || {}; }
    { area = "Playground"; tab = "Things to play on"; render(); scrollTo(0, 0); moreCheck(); const on = () => $("more0").classList.contains("on"), a = on(); document.scrollingElement.scrollTo(0, 1e6); moreCheck(); if (!a || on()) problems.push("the More below sign isn't right"); scrollTo(0, 0); area = "Town"; tab = ""; render(); }
    padSetup();
    if (!$("padBox").open || !$("padBox").textContent.includes("A and B")) problems.push("the controller setup doesn't open");
    press("b");
    if ($("padBox").open) problems.push("B doesn't close the controller setup");
    padSet.swap = true; padSetup(); padTick({ buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: i === 0 })), axes: [0, 0, 0, 0] });
    padTick({ buttons: Array.from({ length: 17 }, () => ({ pressed: false })), axes: [0, 0, 0, 0] });
    if ($("padBox").open) problems.push("with A and B swapped, A doesn't go back"); else if (false) {}
    $("padBox").open && $("padBox").close();
    Object.assign(padSet, keep); padShow(null); world = "town"; area = "Town"; render();
  } catch (e) { problems.push(`controller: ${e.message}`); }
  // Old saves with the People Shop's sword or viking helmet: they become the Castle's, and never replace what's already there.
  for (const [k, v, slot, val] of MOVED_TO_CASTLE) { const a = movedToCastle({ [k]: v }), b = movedToCastle({ [k]: v, [slot]: SLOTS[slot][0][3] }), c = movedToCastle({ [k]: SLOTS[k][0][1], [slot]: "none" });
    if (SLOTS[k][0].includes(v) || a[k] !== "none" || a[slot] !== val || b[k] !== "none" || b[slot] !== SLOTS[slot][0][3] || c[k] !== SLOTS[k][0][1] || c[slot] !== "none") problems.push(`an old ${v} doesn't become the Castle's ${val}`); }
  { const was = { ...save.pick }, tabWas = tab, areaWas = area; area = "People"; tab = "Hats"; save.pick.helm = "horned"; const [r, b] = [personThumb("magicc", "red"), personThumb("magicc", "blue")].map(h => h.replace(/p\d+\w*/g, "")); if (r === b || r.includes("#fff6dc")) problems.push("a helmet hides the hat colours' buttons"); save.pick = was; tab = tabWas; area = areaWas; }
  // The Castle: every piece of armour draws, new clothes come out from under it, and a whole quest, then both games.
  try {
    const was = { pick: { ...save.pick }, castle: save.castle, people: save.people, editing: save.editing, lib: save.library }, ids = ["helm", "chest", "greaves", "weapon", "cshield"];
    save.castle = { done: {}, gold: 0, lairBest: 0, goblinBest: 0 }; save.people = [{ name: "Knight", id: 77, pick: lookOf(save.pick, PERSON) }]; save.editing = 0;
    if (quest || questBuildings().length) problems.push("a new game starts with a quest on");
    for (const k of ids) for (const v of SLOTS[k][0]) for (const m of SLOTS.metalc[0]) { const a = personArt({ ...DEFAULT, [k]: v, metalc: m, trimc: SLOTS.trimc[0].at(-1) }); if (/undefined|NaN/.test(a)) problems.push(`${k}:${v} in ${m} isn't drawn properly`); }
    for (const v of SLOTS.chest[0]) if (v !== "none" && personArt({ ...DEFAULT, chest: v }) === personArt(DEFAULT)) problems.push(`the ${v} armour doesn't show`);
    for (const [slot, val] of Object.values(QUEST_PRIZES)) if (valuesIn("Castle", slot).includes(val)) problems.push(`${val} shows before it's won`);
    world = "town"; area = "Town"; render(); enterBuilding("castle");
    if (area !== "Castle") problems.push("tapping the Castle doesn't go in");
    for (const t of Object.keys(AREAS.Castle.tabs)) { tab = t; render(); }
    Object.assign(save.pick, { helm: "knight", chest: "plate", greaves: "plate" });
    area = "People"; tab = ""; render(); pick("hat", SLOTS.hat[0][1]); if (save.pick.helm !== "none" || save.pick.chest !== "plate") problems.push("putting on a hat should take off only the helmet");
    for (const [q, b] of QUEST_BUILDINGS.map(b => [b.quest, b])) {
      toCastle(); $("options").querySelector(`[data-vow="${q}"]`).click();
      if (questBuildings().length !== 1 || questBuilding().id !== b.id) problems.push(`vowing to ${QUESTS[q].vow} should put only the ${b.name} on the map`);
      world = "town"; lastBuilding = "castle"; area = "Town"; tab = ""; render();
      const on = [...$("townmap").querySelectorAll(".qbld")].map(e => e.dataset.b).join();
      if (on !== b.id) problems.push(`the map should show just the ${b.name}, not "${on}"`);
    }
    // The portal, there and back, then claiming the reward.
    enterBuilding("portal"); if (area !== "Portal") problems.push("the Dark Portal isn't a building you go into"); $("options").querySelector("[data-ptgo]").click();
    if (world !== "monster" || !$("townmap").querySelector('[data-b="mportal"]')) problems.push("the Dark Portal doesn't lead to the Monster Dimension");
    if ($("townmap").querySelectorAll("[data-b]").length !== MONSTER_BUILDINGS.length) problems.push("the Monster Dimension should show the Dark Portal, the Monster Pit and the Shadow Labyrinth");
    if (/undefined|NaN/.test($("townmap").innerHTML)) problems.push("the Monster Dimension isn't drawn properly");
    for (const el of $("townmap").querySelectorAll("[data-sp]")) spaceTap(el.dataset.sp); $("mapbox")?.close();
    enterBuilding("mportal"); $("options").querySelector("[data-ptgo]").click(); if (world !== "town" || $("town").classList.contains("inmonster")) problems.push("the Dark Portal doesn't lead back to the town");
    enterBuilding("castle"); tab = "Quests"; render();
    const done = $("options").querySelector("[data-qdone]"); if (!done) problems.push("there's no Complete Quest button after exploring");
    done?.click(); if ($("askBox")?.open) $("askBox").close();
    if (quest || save.castle.gold !== QUEST_GOLD || !valuesIn("Castle", "weapon").includes("shadow")) problems.push("completing a quest doesn't give the reward and end it");
    lastBuilding = "portal"; area = "Town"; render(); if ($("townmap").querySelector(".qbld")) problems.push("a finished quest's building is still glowing on the map"); if ($("townmap").querySelector("[data-b=portal]")) problems.push("the Dark Portal is on the town map with no quest that needs it");
    // The goblins: bashing every one wins. A controller moves the hero.
    vowQuest("goblins"); enterBuilding("camp"); qgStart();
    const x0 = qg.hero.x; qgIn.pad = { vx: 1, vy: 0 }; for (let i = 0; i < 20; i++) qgStep(.03); qgIn.pad = null; if (!(qg.hero.x > x0 + 30)) problems.push("a controller doesn't move the hero");
    for (let i = 0; i < 9000 && !qg.over; i++) { qgStep(.03); const o = qg.things[0]; if (o && i % 8 === 0) qg.G.hit({ x: o.x, y: o.y - GOB[o.kind].size * .5 }); }
    if (qg.over !== "win" || qg.beaten !== GOB_ALL || !quest.explored) problems.push(`the goblins can't be beaten (${qg.beaten} of ${GOB_ALL})`);
    // The dragon: standing still loses all three hearts and, with no gold, doesn't count; stealing some does, and is the high score.
    vowQuest("lair"); enterBuilding("lair"); qgStart(); qg.things.forEach(o => { o.x = 60; o.y = 290; });
    for (let i = 0; i < 4000 && !qg.over; i++) { qg.things.forEach(o => { o.x = qg.hero.x > 430 ? 60 : 800; }); qgStep(.03); }
    if (!qg.over || qg.gold || quest.explored) problems.push("standing still in the Dragon's Lair should lose, with no gold");
    qgStart(); for (let i = 0; i < 4000 && !qg.over; i++) { const o = qg.things[0]; if (i < 200 && o) { qg.hero.x = o.x; qg.hero.y = o.y; } qgStep(.03); }
    if (!qg.over || !qg.gold || save.castle.lairBest !== qg.gold || !quest.explored) problems.push("stolen treasure isn't counted as the high score");
    toCastle(); if (qg) problems.push("leaving doesn't stop a quest's game");
    // Monster Rampage!: locked until the Dark Portal is done; the newest monster is out of its pit and on the map; the fight can be won and lost.
    { const had = save.gribblies, done = save.castle.done.portal; quest = null; save.castle.done.portal = 0; render(); if ($("options").querySelector('[data-vow="rampage"]')) problems.push("Monster Rampage can be picked before the Dark Portal is explored"); vowQuest("rampage"); if (quest) problems.push("a locked quest can be vowed");
      save.castle.done.portal = done || 1; save.gribblies = [{ id: 901, name: "Zog", pick: { ...GRIB_START, col: "slime" in GBCOL ? "slime" : GRIB_START.col } }]; save.monsterWorld.loose = "out"; render(); $("options").querySelector('[data-vow="rampage"]').click();
      if (questBuilding()?.id !== "portal") problems.push("Monster Rampage doesn't open the Dark Portal");
      enterBuilding("portal"); $("options").querySelector("[data-ptgo]").click();
      if (!$("ramp") || $("ramp").querySelector(".rpname").textContent !== "💥 Zog is loose!" || $("townmap").querySelector("[data-sp=roam0]") || !$("townmap").innerHTML.includes("GONE OUT")) problems.push("the monster isn't loose on the map, or it's in two places at once");
      spaceTap("ramp"); if (area !== "Rampage") problems.push("tapping the monster doesn't start the fight");
      $("areas").querySelector("[data-town]").click(); if (world !== "monster" || area !== "Town" || !$("ramp")) problems.push("leaving the fight doesn't go back to the monster's map"); spaceTap("ramp");
      for (const breath in GBBREATH) { save.gribblies[0].pick.breath = breath; qgStart(); qg.temper = 2; qg.turn = 0; qg.t = 99; qg.hero.hit = 98; for (let i = 0; i < 120 && qg && !qg.over; i++) qgStep(.03); if (/undefined|NaN/.test($("questpad").innerHTML)) problems.push(`the rampaging monster's ${breath} isn't drawn properly`); }
      qgStart(); for (let i = 0; i < 9000 && !qg.over; i++) { const k = qg.marks[0]; if (k) { qg.hero.x = k.x; qg.hero.y = k.y; } else if (qg.mon.st === "charge") qg.hero.y = qg.mon.y; qgStep(.03); }
      if (qg.over !== "out" || quest.explored) problems.push(`standing on every red patch should lose the fight, without finishing the quest (${qg.over})`);
      const seen = new Set(); qgStart(); for (let i = 0; i < 9000 && !qg.over; i++) { qg.hero.hit = qg.t; seen.add(qg.mon.st); qgStep(.03); if (i % 7 === 0) qg.G.hit({ x: qg.mon.x, y: qg.mon.y - 120 }); }
      if (qg.over !== "win" || !quest.explored || !save.castle.rampBest) problems.push(`the rampaging monster can't be beaten (${qg.over})`); else if (qg.t < 25 || qg.t > 150) problems.push(`beating the monster takes ${qg.t.toFixed(0)} seconds`);
      for (const st of ["warn-stomp", "warn-charge", "warn-spit", "charge", "dizzy", "roar", "tired"]) if (!seen.has(st)) problems.push(`the monster never does its ${st}`);
      flashScan("the monster fight");
      toCastle(); area = "Town"; render(); if ($("ramp")) problems.push("the monster follows you out of its own map"); toCastle(); $("options").querySelector("[data-qdone]").click(); if ($("askBox")?.open) $("askBox").close(); if (!valuesIn("Castle", "weapon").includes("slayer")) problems.push("stopping the rampage doesn't win the Magic Slayer");
      save.gribblies = had; }
    quest = null; world = "town"; area = "Town"; tab = ""; render();
    // The Library: all seven books open at every chapter, and your place is kept.
    enterBuilding("library"); if (area !== "Library" || BOOKS.length !== 7 || $("options").querySelectorAll("[data-read]:not([data-read=adv])").length !== 7) problems.push("the Library doesn't show its seven books");
    save.library = { at: {}, done: {}, size: 22, book: 0, look: { ...was.lib.look }, adv: { at: "start", path: ["start"], ends: {} } };
    BOOKS.forEach((B, b) => { openBook(b, 0); B.chapters.forEach((C, c) => { if (c) turnPage(1); if (reading.c !== c || !$("bktext").textContent.includes(C.name) || $("bktext").textContent.length < 60) problems.push(`${B.title}: ${C.name} doesn't open`); }); turnPage(1); if ($("bookbox").open) problems.push(`${B.title} doesn't close at the end`); });
    if (Object.keys(save.library.done).length !== 7) problems.push("finished books aren't marked");
    save.library.done = {}; openBook(0, 2); $("bookbox").close(); reading = null; openBook(0); if (reading.c !== 2) problems.push("a book doesn't open where you left it");
    bookSize(1); if (save.library.size !== 26) problems.push("the book's words don't get bigger");
    $("bookbox").close(); reading = null;
    // Decorating, and the adventure book: every page can be reached, every choice leads somewhere, and every ending can be found by choosing.
    tab = "Decorate"; render(); for (const k in LIB_LOOK) for (const v in LIB_LOOK[k][1]) { $("options").querySelector(`[data-lbl="${k}:${v}"]`).click(); if (save.library.look[k] !== v || /undefined|NaN/.test($("librarypad").innerHTML)) problems.push(`the Library's ${k} ${v} isn't drawn`); }
    for (const v of ["clock", "fish", "cat"]) { save.library.look.thing = v; render(); for (const el of $("librarypad").querySelectorAll(".lbpend, .lbhand, .lbfish, .lbbreathe")) if (getComputedStyle(el).transformBox !== "fill-box" || getComputedStyle(el).animationName === "none") problems.push(`the Library's ${v} doesn't move round its own middle`); }
    { const sv = $("librarypad").querySelector("svg"); save.library.look.thing = "clock"; render(); const g = $("librarypad").querySelector("svg > g[transform]"), r = g.getBoundingClientRect(), s = $("librarypad").querySelector("svg").getBoundingClientRect(); if ((r.top - s.top) / s.height * 480 < 280) problems.push("the Library's clock reaches up into the shelf"); }
    { const nums = Object.values(ADV).map(P => P.n).sort((x, y) => x - y), from = { start: null }, todo = ["start"];
      if (nums.some((n, i) => n !== i + 1)) problems.push("the adventure book's pages aren't numbered 1 to " + nums.length);
      while (todo.length) { const k = todo.shift(); for (const [t, to] of ADV[k].go || []) { if (!ADV[to]) problems.push(`the adventure's "${t}" goes to a page that isn't there`); else if (!(to in from)) { from[to] = k; todo.push(to); } } }
      for (const k in ADV) { if (!(k in from)) problems.push(`the adventure's page ${ADV[k].n} can't be reached`); if (!ADV[k].end && !ADV[k].go?.length) problems.push(`the adventure's page ${ADV[k].n} goes nowhere`); if (ADV[k].text.some(s => /undefined|\[object/.test(s))) problems.push(`the adventure's page ${ADV[k].n} has broken words`); }
      if (ADV_ENDS.length !== 12) problems.push("the adventure book doesn't have 12 endings");
      tab = "Bookshelf"; render(); if (!$("librarypad").querySelector('[data-book="adv"]') || !$("options").querySelector('[data-read="adv"]')) problems.push("the adventure book isn't on the shelf");
      tab = "Adventure book"; render(); $("options").querySelector('[data-read="adv"]').click();
      if (!reading || reading.b !== "adv" || !$("bktext").textContent.includes("Page 1") || $("bktext").querySelectorAll("[data-adv]").length !== 3) problems.push("the adventure book doesn't open on page 1 with three choices");
      for (const e of ADV_ENDS) {   // choose the way to every ending, tapping the choices at the bottom of each page
        if (!(e in from)) continue;   // already reported as not reachable
        const way = []; for (let k = e; k !== "start"; k = from[k]) way.unshift(k);
        $("bookbox").querySelector("[data-advagain]").click();
        for (const k of way) { const btn = $("bktext").querySelector(`.advgo [data-adv="${k}"]`); if (!btn) { problems.push(`the way to "${ADV[e].end[1]}" can't be chosen`); break; } if (!btn.textContent.includes("page " + ADV[k].n)) problems.push(`a choice doesn't say which page it goes to`); btn.click(); }
        if (save.library.adv.at !== e || !$("bktext").textContent.includes("THE END") || !$("bktext").textContent.includes(ADV[e].end[1])) problems.push(`the ending "${ADV[e].end[1]}" doesn't show`);
      }
      if (advFound() !== 12 || !$("bktext").textContent.includes("12 of the 12")) problems.push("the endings found aren't counted");
      const was2 = save.library.adv.at; $("bookbox").querySelector("[data-advback]").click(); if (save.library.adv.at === was2 || !$("bktext").querySelector(".advgo")) problems.push("Back doesn't go back a page in the adventure");
      $("bookbox").querySelector("[data-advagain]").click(); if (save.library.adv.at !== "start" || save.library.adv.path.length !== 1 || !$("bookbox").querySelector("[data-advback]").disabled) problems.push("Start again doesn't go back to page 1");
      advGo("peak"); turnPage(1); if (save.library.adv.at !== "cave") problems.push("on a page with one way on, Next doesn't turn to it"); turnPage(-1); if (save.library.adv.at !== "peak") problems.push("the left arrow doesn't go back in the adventure");
      $("bookbox").close(); reading = null; render(); if (!$("options").textContent.includes("12 of 12") || $("options").querySelectorAll(".adve.on").length !== 12) problems.push("the Adventure book tab doesn't show the endings found");
      if (!$("options").textContent.includes("page " + ADV.peak.n)) problems.push("the adventure book doesn't say which page you'd carry on from");
      save.library.book = "adv"; render(); if (!$("nametag").textContent.includes(ADV_TITLE)) problems.push("the adventure book isn't on the stand");
    }
    // The comic book maker: every page is drawn with every kind of character, its words can be changed, and it's read from cover to end.
    { const had = { comics: save.comics, at: save.library.comic }; save.comics = []; area = "Library"; tab = "Make a comic"; render();
      const keys = Object.values(CM_BEATS).flatMap(b => b[2].map(p => p[0])); if (keys.length < 55 || new Set(keys).size !== keys.length) problems.push(`the comic has ${keys.length} pages to choose from, some with the same key`);
      $("options").querySelector('[data-cm="new"]').click(); const C = cmNow(); if (!C || !$("options").querySelector('[data-cm="try:st1"]')) problems.push("starting a comic doesn't offer pages");
      { const tap = s => (document.querySelector(`#librarypad ${s}`) || document.querySelector(`#options ${s}`)).click(), L = CM_BEATS.start[2]; tap('[data-cm="try:st1"]'); if (C.pages.length || !$("librarypad").querySelector(".cmpage") || $("librarypad").querySelector(".cmtap")) problems.push("tapping a comic page should only show it"); tap('[data-cm="flip:1"]'); if (cmTry !== L[1][0]) problems.push("can't flip to the next comic page to try"); tap('[data-cm="flip:-1"]'); tap('[data-cm="flip:-1"]'); if (cmTry !== L.at(-1)[0]) problems.push("flipping back past the first comic page doesn't go round"); tap('[data-cm="untry"]'); if (cmTry || C.pages.length || $("librarypad").querySelector(".cmadd")) problems.push("can't put back a comic page you were trying"); }
      for (const b in CM_BEATS) { $("options").querySelector(`[data-cm="beat:${b}"]`).click(); if ($("options").querySelectorAll(".cmpick .cmpage").length !== CM_BEATS[b][2].length) problems.push(`the comic's ${b} pages don't all show`); }
      for (const k of keys) { const T = CM_PAGE[k], s = cmDraw(C, { k }), who = new Set(T.panels.flatMap(P => P.cast.map(c => c.r)));
        if (T.panels.length !== CM_LAYOUT[T.lay].length || /undefined|NaN|\{[HSB]\}/.test(s)) problems.push(`the comic page ${k} isn't drawn properly`);
        for (const P of T.panels) { if (!CM_PLACES[P.place]) problems.push(`the comic page ${k} is nowhere`); for (const W of P.words) if (W.t === "say" && W.who !== "?" && !P.cast.some(c => c.r === W.who)) problems.push(`somebody who isn't there talks on the comic page ${k}`); if (P.words.filter(W => W.t === "say").length > 2) problems.push(`too much talking on the comic page ${k}`); } }
      for (const p in CM_PLACES) if (/undefined|NaN/.test(decodeURIComponent(cmScene(p, 84, 54) + $("cmb-" + p).innerHTML))) problems.push(`the comic place ${p} isn't drawn properly`);
      const like = { people: () => lookOf(DEFAULT, PERSON), pets: () => ({ pet: PETS[0], pcolour: "natural", psize: "normal" }), monsters: () => lookOf(DEFAULT, MONSTER), gribblies: () => GRIB_START, critters: () => lookOf(DEFAULT, CRITSLOTS), oldies: () => ({ ...OD_START }), icecreams: () => ({ ...IC_START }), beasts: () => save.beast, aliens: () => lookOf(DEFAULT, ALIENSLOTS), droids: () => lookOf(DEFAULT, DROIDSLOTS) };
      for (const k in CM_KINDS) { const was3 = save[k], pick = like[k](); if (!pick) { problems.push(`the check has no ${k} to put in a comic`); continue; } save[k] = [{ id: 951, name: "Zed", pick }]; cmView = "cast"; cmRole = "B"; render(); $("options").querySelector(`[data-cm="who:${k}:951"]`)?.click(); if (C.cast.B !== k + ":951" || cmWho(C.cast.B, "B").name !== "Zed" || /undefined|NaN/.test($(cmFigure(cmWho(C.cast.B, "B")))?.innerHTML || "NaN")) problems.push(`${k} can't star in a comic`); save[k] = was3; if (/undefined|NaN/.test(cmDraw(C, { k: "tr1" }))) problems.push("a comic breaks when somebody in it has been deleted"); }
      cmView = "add"; cmBeat = "trouble"; render(); for (const k of ["tr1", "tr3", "tr5"]) { $("options").querySelector(`[data-cm="try:${k}"]`).click(); $("librarypad").querySelector(".cmadd").click(); }
      cmAt = 1; render(); $("librarypad").querySelector('[data-cm="move:1"]').click(); if (C.pages.map(p => p.k).join() !== "tr3,tr1,tr5" || cmAt !== 2) problems.push("a comic's page can't be moved"); $("librarypad").querySelector('[data-cm="out"]').click(); if (C.pages.map(p => p.k).join() !== "tr3,tr5") problems.push("a comic's page can't be taken out");
      cmAt = 1; cmView = "words"; render(); $("librarypad").querySelector('.cmtap[data-cm="word:1"]').dispatchEvent(new MouseEvent("click", { bubbles: true })); $("askIn").value = "I like <b>jam</b>"; $("askBox").querySelector(".go").click(); await new Promise(r => setTimeout(r, 60)); if (!$("librarypad").textContent.includes("I like <b>jam</b>")) problems.push("your own words don't go in the speech bubble");
      $("options").querySelector('[data-cm="roll:1"]').click(); if ($("librarypad").textContent.includes("jam</b>")) problems.push("the dice doesn't change the words"); $("options").querySelector('[data-cm="back:1"]').click(); if (cmText(C, C.pages[0], 1) !== "You'll never escape!") problems.push("the words don't go back to how they were");
      $("options").querySelector('[data-cm="at:snow"]').click(); if (!$("librarypad").innerHTML.includes("#cmb-snow")) problems.push("a comic's page can't be moved to another place");
      openBook("c" + C.id); for (let i = 0; i < 3; i++) { if (i && !$("cmread").querySelector(".cmpage")) problems.push(`page ${i} of the comic doesn't open`); turnPage(1); } if ($("bookbox").open) problems.push("the comic doesn't close at the end"); reading = null;
      tab = "Bookshelf"; render(); if (!$("options").querySelector(`[data-read="c${C.id}"]`) || !$("nametag").textContent.includes(C.name)) problems.push("a finished comic isn't on the shelf");
      tab = "Make a comic"; librarySurprise(); if (save.comics.length !== 2 || cmNow() === C || cmNow().pages.length < 6) problems.push("the dice doesn't make a whole new comic"); if (/undefined|NaN/.test(cmNow().pages.map(p => cmDraw(cmNow(), p)).join("") + cmCover(cmNow()))) problems.push("the dice's comic isn't drawn properly");
      save.comics = had.comics; save.library.comic = had.at; save.library.book = 0; cmAt = 0; cmView = "add"; }
    Object.assign(save.pick, was.pick); save.castle = was.castle; save.people = was.people; save.editing = was.editing; save.library = was.lib; world = "town"; area = "Town"; tab = ""; render();
  } catch (e) { problems.push(`castle: ${e.message} ${(e.stack || "").split("\n")[1] || ""}`); }
  // The Monster Pit and customising the Monster Dimension.
  try {
    const was = { gribblies: save.gribblies, gribbly: { ...save.gribbly }, editingGribbly: save.editingGribbly, monsterWorld: save.monsterWorld }, M = save.monsterWorld = { name: "", land: "night", trees: "scream", lake: "fire", sky: "broken", weather: "clear", portal: "green", trip: "swirl", tripsound: "quiet", tripspeed: "normal", loose: "out" };
    save.gribblies = []; save.editingGribbly = -1; world = "monster"; lastMonster = "mportal"; area = "Town"; tab = ""; render();
    enterBuilding("pit"); if (area !== "Pit" || !$("gbody")?.querySelector("svg")) problems.push("the Monster Pit doesn't open");
    for (const b in GBBODY) for (const part in GBROWS) for (const v in GBROWS[part][1]) if (/undefined|NaN/.test(gribArt({ ...GRIB_START, body: b, [part]: v }))) problems.push(`gribbly ${part} ${v} on a ${b} isn't drawn properly`);
    for (const t of Object.keys(AREAS.Pit.tabs)) { tab = t; render(); if (!$("options").querySelector("[data-gbroar]") || /undefined|NaN/.test($("options").innerHTML)) problems.push(`the Pit's ${t} tab isn't drawn properly`); for (const b of $("options").querySelectorAll("[data-gb]")) buttons++; }
    for (const v in GBBREATH) { save.gribbly.breath = v; gbRoar(); if (!$("gbfx").querySelector(".gbp-" + GBBREATH[v][3])) problems.push(`the ${v} breath doesn't show`); } gbFeed(); if (!$("gbfx").querySelector(".gbsnack")) problems.push("a gribbly can't be fed"); render(); if (gbTimers.length) problems.push("a redraw doesn't stop the roaring");
    gribSurprise(); const look = JSON.stringify(lookNow(kind())); $("nameIn").value = "Test the Many"; $("nameBox").returnValue = "ok"; $("nameBox").onclose(); if (save.gribblies.length !== 1 || JSON.stringify(save.gribblies[0].pick) !== look || !$("gallery").querySelector(".gribpic svg")) problems.push("a gribbly isn't saved"); if (!randomName("monster").includes(" the ")) problems.push("gribblies aren't given their names");
    $("areas").querySelector("[data-town]").click(); if (world !== "monster" || area !== "Town") problems.push("leaving the Pit doesn't go back to the Monster Dimension"); if (!$("townmap").querySelector('[data-sp="roam0"]')) problems.push("a saved gribbly isn't out on the map"); else { spaceTap("roam0"); if (!queue.some(q => q[0].includes("Test the Many"))) problems.push("a gribbly on the map doesn't say who it is"); }
    $("townEditBtn").click(); for (const k in MW_LOOKS) for (const v in MW_LOOKS[k][1]) { $("townpanel").querySelector(`[data-mwl="${k}:${v}"]`).click(); flashScan(`the Monster Dimension's ${k} ${v}`); if (M[k] !== v || /undefined|NaN/.test($("townmap").innerHTML)) problems.push(`the Monster Dimension's ${k} ${v} isn't drawn properly`); } if ($("townmap").querySelector('[data-sp="roam0"]')) problems.push("gribblies kept in are still out");
    if ($("townpanel").querySelector("[data-mwtry], [data-mwl^=trip], [data-mwl^=portal]")) problems.push("the portal's choices are still in the Monster Dimension's 🎨 panel");
    townEdit = false;
    // The Dark Portal, a building on both sides: its tabs, every choice, Try it, and through it either way.
    if (Object.keys(MW_TRIPS)[0] !== "swirl" || MW_TRIPS.classic) problems.push("the swirl isn't the portal trip a new game starts with, or the copy of it is back");
    world = "monster"; area = "Town"; tab = ""; render(); enterBuilding("mportal");
    if (area !== "Portal" || !$("portalpad").querySelector(".ptgate") || !$("areas").textContent.includes(mwName())) problems.push("the Dark Portal doesn't open as a building in the Monster Dimension");
    for (const t of Object.keys(AREAS.Portal.tabs)) { tab = t; render(); if (!$("options").querySelector(t === "The trip" ? "[data-pttry]" : "[data-ptgo]")) problems.push(`the Dark Portal's ${t} tab has no button`); }
    tab = "The portal"; render(); for (const v in MW_PORTALS) { $("options").querySelector(`[data-pt="portal:${v}"]`).click(); if (M.portal !== v || !$("portalpad").innerHTML.includes(MW_PORTALS[v].c[0])) problems.push(`the Dark Portal's colour ${v} doesn't show`); }
    tab = "The trip"; render(); for (const k of ["trip", "tripsound", "tripspeed"]) for (const v in MW_PORTAL_LOOKS[k][1]) { $("portaltrip")?.remove(); $("options").querySelector(`[data-pt="${k}:${v}"]`).click(); if (M[k] !== v) problems.push(`the Dark Portal's ${k} ${v} can't be chosen`); if (k === "trip" && (!$("portaltrip")?.classList.contains("pt-" + v) || /undefined|NaN/.test($("portaltrip").innerHTML))) problems.push(`the portal trip ${v} doesn't play`); }
    // Nothing flashes: whatever the speed, nothing in a trip repeats faster than 0.3 s, and what spins or zooms takes 2 s or more.
    for (const sp in MW_TRIP_SPEED) for (const k in MW_TRIPS) { M.trip = k; M.tripspeed = sp; portalTrip(); flashScan(`the portal trip ${k} at ${sp} speed`); for (const el of [$("portaltrip"), ...$("portaltrip").querySelectorAll("*")]) { const s = getComputedStyle(el), n = s.animationName, d = parseFloat(s.animationDuration) * (s.animationDuration.endsWith("ms") ? .001 : 1); if (n === "none" || s.animationIterationCount !== "infinite") continue; if (d < .3 || (/sspin|pttunnel/.test(n) && d < 2)) problems.push(`the portal trip ${k} at ${sp} speed flickers (${n} every ${d} s)`); } $("portaltrip").remove(); } M.tripspeed = "normal";
    if (!/M68,[^"]* h-120 l-22,/.test($("portalpad").innerHTML)) problems.push("the Dark Portal's signpost doesn't point at the portal");
    $("portaltrip")?.remove(); $("options").querySelector("[data-pttry]").click(); if (!$("portaltrip") || world !== "monster" || area !== "Portal") problems.push("trying the portal trip goes somewhere"); $("portaltrip")?.remove();
    $("areas").querySelector("[data-town]").click(); if (world !== "monster" || area !== "Town") problems.push("leaving the Dark Portal doesn't go back to the Monster Dimension");
    enterBuilding("mportal"); $("options").querySelector("[data-ptgo]").click(); if (world !== "town" || area !== "Town") problems.push("the Dark Portal doesn't take you back to the town");
    enterBuilding("portal"); if (area !== "Portal" || !$("options").textContent.includes(mwName(true))) problems.push("the town's Dark Portal doesn't open as a building"); $("areas").querySelector("[data-town]").click(); if (world !== "town") problems.push("leaving the town's Dark Portal goes to the wrong map");
    enterBuilding("portal"); $("portalpad").querySelector(".ptgate").dispatchEvent(new MouseEvent("click", { bubbles: true })); if (world !== "monster") problems.push("tapping the portal doesn't take you through");
    world = "monster"; area = "Town"; tab = ""; render(); $("townEditBtn").click();
    $("townpanel").querySelector("[data-mwroll]").click(); if (!M.name || M.name.length > MW_NAME_MAX) problems.push("the dice doesn't name the Monster Dimension"); M.name = "Test <b>Land"; $("townpanel").querySelector("[data-tdone]").click(); if (townEdit) problems.push("Done doesn't close the Monster Dimension's panel");
    const map = $("town").textContent; if (!map.includes("Test <b>Land") || map.includes("Monster Dimension") || !$("townEditBtn").textContent.includes("Test <b>Land")) problems.push("the Monster Dimension's new name isn't used on its map"); enterBuilding("pit"); if (!$("areas").textContent.includes("Test <b>Land")) problems.push("the Monster Dimension's new name isn't on the button back to it"); if (!QUESTS.portal.says.includes("Test <b>Land")) problems.push("the Monster Dimension's new name isn't in its quest");
    Object.assign(save.gribbly, was.gribbly); Object.assign(save, { gribblies: was.gribblies, editingGribbly: was.editingGribbly, monsterWorld: was.monsterWorld }); queue.splice(0); clearTimeout(toastTimer); world = "monster"; area = "Town"; render(); throughPortal(false); if ($("townEditBtn").textContent !== "🎨 Customise town") problems.push("the town's customise button has the wrong name"); area = "Town"; tab = ""; render();
  } catch (e) { problems.push(`pit: ${e.message} ${(e.stack || "").split("\n")[1] || ""}`); }
  // The Shadow Labyrinth: every choice is drawn, the moving walls never shut a square off, and it can be won.
  try {
    const was = { maze: save.maze, people: save.people, pets: save.pets, monsters: save.monsters, aliens: save.aliens, droids: save.droids }; save.maze = { ...LB_START, best: {}, found: [] };
    save.people = [{ name: "Maze Person", id: 1, pick: lookOf(DEFAULT, PERSON) }]; save.pets = [{ name: "Maze Pet", id: 2, pick: lookOf(DEFAULT, PETSLOTS) }]; save.monsters = [{ name: "Maze Troll", id: 3, pick: lookOf(DEFAULT, MONSTER) }];
    world = "monster"; lastMonster = "mportal"; area = "Town"; tab = ""; render(); enterBuilding("maze"); if (area !== "Maze" || !document.querySelector("#lbmsg [data-lbgo]")) problems.push("the Shadow Labyrinth doesn't open"); if (!document.querySelector("#lbmsg .lbintro")) problems.push("the Labyrinth doesn't say what to do as you come in");
    for (const t of Object.keys(AREAS.Maze.tabs)) { tab = t; render(); if (!$("options").querySelector("[data-lbgo]") || /undefined|NaN/.test($("options").innerHTML)) problems.push(`the Labyrinth's ${t} tab isn't drawn properly`); buttons += $("options").querySelectorAll("[data-lb]").length; }
    save.aliens = [{ name: "Maze Alien", id: 4, pick: lookOf(DEFAULT, ALIENSLOTS) }]; save.droids = [{ name: "Maze Droid", id: 5, pick: lookOf(DEFAULT, DROIDSLOTS) }];
    for (const who of ["pid:1", "petid:2", "monid:3", "alienid:4", "droidid:5"]) { save.maze.who = who; for (const k in LB_ROWS) for (const v in LB_ROWS[k][1]) { save.maze[k] = v; render(); if (/undefined|NaN/.test($("mazepad").innerHTML)) problems.push(`the Labyrinth's ${k} ${v} isn't drawn properly for ${who}`); } }
    Object.assign(save.maze, LB_START, { who: "pid:1" });
    for (const size in LB_SIZES) for (const copies in LB_COPIES) for (let n = 0; n < 8; n++) { Object.assign(save.maze, { size, copies }); const M = lbMake(size), H = lbHomes(M), F = lbHide(M, LB_SIZES[size].n, [0, M.rows - 1]); if (F.length !== LB_SIZES[size].n || F.some(([c, r]) => H.some(([a, b]) => a === c && b === r))) problems.push(`a key can be where a doppelganger starts (${size})`); } Object.assign(save.maze, LB_START, { who: "pid:1" });
    for (const size in LB_SIZES) for (let n = 0; n < 6; n++) { const M = lbMake(size), all = M.cols * M.rows; for (let i = 0; i < 12; i++) { if (lbSteps(M, 0, 0).size !== all) { problems.push(`part of a ${size} maze can't be reached`); break; } lbShift(M, [[0, 0]]); } }
    // Walks to the next thing to find, then the middle. With the doppelgangers kept at home it wins; then one tags, and runs from the light.
    const steer = () => { const M = lb.M, o = lb.finds.find(q => !q.got), [a, b] = o ? [o.c, o.r] : M.mid, D = lbSteps(M, a, b), h = lb.hero, [c, r] = lbCells(h).at(-1); lbIn.keys = h.d && c === a && r === b ? [h.d] : lbWays(M, c, r).sort((x, y) => lbStepsAt(D, c, r, x) - lbStepsAt(D, c, r, y)).slice(0, 1); };
    for (const size in LB_SIZES) { save.maze.size = size; lbStart(); lb.copies.forEach(o => o.wait = 1e9); for (let i = 0; i < 6000 && lb && !lb.over; i++) { steer(); lbStep(.03); } if (lb?.over !== "win" || !save.maze.best[size]) problems.push(`a ${size} maze can't be won`); }
    if (!save.maze.found.includes("soul") || !$("lbmsg").querySelector("[data-lbback]")) problems.push("winning the Labyrinth doesn't show the treasure");
    save.maze.size = "small"; lbStart(); lb.copies[0].wait = 0; lb.nextCrystal = 1e9; lbIn.keys = []; const was0 = lb.finds.map(o => [o.c, o.r]); for (let i = 0; i < 4000 && !lb.tags; i++) lbStep(.03); if (!lb.tags || lb.hero.c !== 0 || lb.over || lb.finds.some((o, i) => o.c === was0[i][0] && o.r === was0[i][1])) problems.push("a doppelganger's tag should send the hero back to the start and move the keys, and no more");
    lb.lit = lb.t + 99; lb.copies[0].wait = 0; Object.assign(lb.copies[0], { c: 0, r: lb.M.rows - 1 }); lbStep(.03); if (lb.tags !== 1 || lb.copies[0].wait < lb.t + 3) problems.push("the Crystal of Light doesn't send a doppelganger home");
    const x0 = lb.hero; lbIn.pad = { vx: 1, vy: -1 }; for (let i = 0; i < 20; i++) lbStep(.03); lbIn.pad = null; if (!x0.d && x0.c === 0 && x0.r === lb.M.rows - 1) problems.push("a controller doesn't walk in the Labyrinth");
    labyrinthSurprise(); if (lb) problems.push("a redraw doesn't stop the Labyrinth"); lbStart(); $("areas").querySelector("[data-town]").click(); if (lb || world !== "monster") problems.push("leaving the Labyrinth doesn't stop it and go back to the Monster Dimension");
    Object.assign(save, was); queue.splice(0); clearTimeout(toastTimer); throughPortal(false); area = "Town"; tab = ""; render();
  } catch (e) { problems.push(`labyrinth: ${e.message} ${(e.stack || "").split("\n")[1] || ""}`); }
  // The Crown Monolith: every choice on every artefact is drawn, crystals go in, every power can be found, and it can be saved and tried on.
  try {
    const keys = ["relic", "relics", "editingRelic", "monolith", "people"], was = Object.fromEntries(keys.map(k => [k, save[k]]));
    const L = { ...was.relic }, put = o => Object.assign(save.relic, MO_START, o), tap = q => $("options").querySelector(q).click();
    save.relics = []; save.editingRelic = -1; save.monolith = { who: null };
    world = "monster"; area = "Monolith"; tab = "Powers"; render(); if ($("options").querySelectorAll("[data-mopow]").length !== 29 || $("options").querySelector(".mopows [disabled]")) problems.push("not every power can be used from the start"); save.people = [{ name: "Test King", id: 7, pick: lookOf(DEFAULT, PERSON) }]; put({});
    world = "monster"; lastMonster = "mportal"; area = "Town"; tab = ""; render(); enterBuilding("monolith"); if (area !== "Monolith" || !$("monopad").querySelector("#momsg")) problems.push("the Crown Monolith doesn't open");
    moPower(); if (moTimers.length) problems.push("an artefact with no crystals has a power");
    for (const t of Object.keys(AREAS.Monolith.tabs)) { tab = t; render(); if (!$("options").querySelector("[data-moboom]") || /undefined|NaN/.test($("options").innerHTML)) problems.push(`the Monolith's ${t} tab isn't drawn properly`); buttons += $("options").querySelectorAll("[data-mo]").length; }
    for (const kind in MO_KINDS) for (const shape in MO_KINDS[kind].shapes) { put({ kind, shape, g1: "fire", g2: "time" }); if (MO_KINDS[kind].shapes[shape].slots.length > 7) problems.push(`${kind} ${shape} has too many holes`); for (const k in MO_ROWS) if (k !== "kind" && k !== "shape") for (const v in MO_ROWS[k][1]) if (/undefined|NaN/.test(moArt({ ...save.relic, [k]: v }, 0))) problems.push(`${kind} ${shape} with ${k} ${v} isn't drawn properly`); save.monolith.who = 7; render(); if (!$("mowearer") || /undefined|NaN/.test($("monopad").innerHTML)) problems.push(`nobody can try on the ${kind}`); }
    save.monolith.who = null; put({}); moSel = 0; tab = "Crystals"; render(); for (const e of moKeys) tap(`[data-moel="${e}"]`); if (moPowerOf(save.relic) !== "all" || moSel !== 0) problems.push("seven different crystals don't give the secret power");
    for (const id in MO_POWERS) { moFillWith(id === "all" ? moKeys : id.split("+")); if (moPowerOf(save.relic) !== id) problems.push(`the power ${id} can't be made`); moPower(); } if (Object.keys(MO_POWERS).length !== 29) problems.push("there should be 29 powers");
    tab = "Powers"; render(); if ($("options").querySelectorAll("[data-mopow]").length !== 29 || moTimers.length) problems.push("found powers aren't listed, or a redraw doesn't stop one");
    moSurprise(); const look = JSON.stringify(lookNow(kind())); if (!randomName("artefact").startsWith(MO_KINDS[save.relic.kind].name + " of ")) problems.push("artefacts aren't given their names"); $("nameIn").value = "Test Relic"; $("nameBox").returnValue = "ok"; $("nameBox").onclose(); if (save.relics.length !== 1 || JSON.stringify(save.relics[0].pick) !== look) problems.push("an artefact isn't saved");
    $("areas").querySelector("[data-town]").click(); if (world !== "monster" || area !== "Town" || /undefined|NaN/.test($("townmap").innerHTML)) problems.push("leaving the Monolith doesn't go back to the Monster Dimension");
    Object.assign(save, was); Object.assign(save.relic, L); queue.splice(0); clearTimeout(toastTimer); world = "town"; area = "Town"; tab = ""; render();
  } catch (e) { problems.push(`monolith: ${e.message} ${(e.stack || "").split("\n")[1] || ""}`); }
  // The Doom Fortress: every choice is drawn, each defence stops somebody, an empty one loses its biscuits, a full one holds.
  try {
    const keys = ["fort", "forts", "editingFort", "fortress"], was = Object.fromEntries(keys.map(k => [k, save[k]]));
    const bare = { moat: "none", pit: "none", trap: "none", weapon: "none", drop: "none", guard: "none" }, put = o => { foStop(); save.fort = { ...FO_START, ...bare, ...o }; }, tap = q => $("options").querySelector(q).click();
    const run = fire => { foStart(); for (let i = 0; i < 3000 && foLive(); i++) { foStep(.05); const m = fire && foHere(foGame).sort((a, b) => b.x - a.x)[0]; if (m && foLive()) { foIn.x = m.x + (m.x < m.stand ? m.v * .6 : 0); foIn.y = foMidY(m); foFire(); foDoom(); } } return foGame.over; };
    save.forts = []; save.editingFort = -1; save.fortress = { from: "knights", tough: "siege", beaten: { raid: 0, siege: 0, doom: 0 }, at: { raid: 1, siege: 1, doom: 1 } }; save.fort = { ...FO_START };
    world = "monster"; lastMonster = "mportal"; area = "Town"; tab = ""; render(); enterBuilding("fortress"); if (area !== "Fortress" || !$("fortpad").querySelector("#foliquid")) problems.push("the Doom Fortress doesn't open");
    for (const t of Object.keys(AREAS.Fortress.tabs)) { tab = t; render(); if (!$("options").querySelector("[data-fogo]") || /undefined|NaN/.test($("options").innerHTML)) problems.push(`the Fortress's ${t} tab isn't drawn properly`); buttons += $("options").querySelectorAll("[data-fo]").length; }
    for (const k in FO_ROWS) for (const v in FO_ROWS[k][1]) { put({ [k]: v }); drawFortress(); if (/undefined|NaN/.test($("fortpad").innerHTML + MONSTER_BUILDING_ART.fortress())) problems.push(`fortress ${k} ${v} isn't drawn properly`); }
    put({}); if (run() !== "lost" || foGame.stopped || foBeaten()) problems.push("a fortress with no defences isn't beaten"); for (let i = 0; i < 100; i++) foStep(.05); if (!$("focard").querySelector("[data-foat]:disabled")) problems.push("nobody runs off with the prize, or a button on the card works at once");
    put({ weapon: "cannon" }); foStart(); foAdd("walk", 1); for (let i = 0; i < 12; i++) if (!foFire()) problems.push("the towers run out of shots");
    put({}); save.fortress.beaten.siege = 4; save.fortress.at.siege = 3; render(); $("options").querySelector("[data-fogo]").click(); if (foGame || [...$("focard").querySelectorAll("[data-foat]")].map(b => b.dataset.foat).join() !== "3,5,1") problems.push("the fortress doesn't ask which attack"); else { $("focard").querySelector('[data-foat="1"]').click(); if (foGame?.n !== 1 || foAt() !== 1 || foBeaten() !== 4) problems.push("starting the attacks again doesn't work, or loses the record"); } foStop(); 
    // Starting again from 1 goes on to 2, whatever the record is; the card after an attack offers no jump to the furthest.
    save.fortress.beaten.siege = 6; save.fortress.at.siege = 7; foStart(1); foEnd("won"); { const B = [...$("focard").querySelectorAll("[data-foat]")].map(b => b.dataset.foat).join(); if (foAt() !== 2 || B !== "2,1" || foBeaten() !== 6) problems.push(`after starting again and winning attack 1, the next is ${B}`); }
    { const go = $("focard").querySelector("[data-foat]"), tap = setInterval(() => dispatchEvent(new Event("pointerdown")), 60); await new Promise(r => setTimeout(r, 1700)); clearInterval(tap); if (go.disabled) problems.push("tapping keeps the next attack locked for too long"); }
    foStop(); save.fortress.beaten.siege = 0; save.fortress.at.siege = 1;
    for (const kind in FO_FOES) { put({ weapon: "cannon" }); foStart(); const m = foAdd(kind, 3); if (/undefined|NaN/.test(m.el.innerHTML)) problems.push(`${kind} isn't drawn properly`); for (let i = 0; i < FO_FOES[kind].hp; i++) foHurt(m, 1, "fofling", ["Ow"]); if (m.out === undefined) problems.push(`${kind} can't be stopped`); }
    for (const keep in FO_KEEP) { put({ keep }); foStart(); foAdd("walk", 1); if (foDoom()) problems.push("the doom power doesn't need filling"); foGame.doom = 1; if (!foDoom() || foGame.stopped !== 1) problems.push(`the ${keep} doom power does nothing`); }
    for (const k of ["moat", "pit", "trap", "drop", "guard", "weapon"]) for (const v in FO_ROWS[k][1]) if (v !== "none") { put({ [k]: v }); run(k === "weapon"); if (!foGame.stopped) problems.push(`fortress ${k} ${v} stops nobody`); }
    for (const from in FO_FROM) { save.fortress.from = from; save.fortress.beaten.siege = 0; save.fortress.at.siege = 1; put({ moat: "sharks", pit: "snakes", trap: "banana", drop: "pants", guard: "hammer", weapon: "teddy", towers: "6" }); if (run(true) !== "won" || foBeaten() !== 1 || foAt() !== 2) problems.push(`a full fortress doesn't hold against ${from}`); }
    foStart(); tab = "Moat & traps"; render(); if (!foLive()) problems.push("another tab stops the attack"); tap('[data-fo="moat:lava"]'); if (foGame || !$("options").querySelector("[data-fogo]").textContent.includes("attack")) problems.push("changing the fortress doesn't stop the attack");
    fortSurprise(); const look = JSON.stringify(lookNow(kind())); const made = randomName("fortress"); if (!FO_NAME_A.some(a => made.startsWith(a))) problems.push("fortresses aren't given their names"); $("nameIn").value = "Test Fort"; $("nameBox").returnValue = "ok"; $("nameBox").onclose();
    if (save.forts.length !== 1 || JSON.stringify(save.forts[0].pick) !== look || !MONSTER_BUILDING_ART.fortress().includes("TEST FORT")) problems.push("saving a fortress doesn't keep it or put its name on the map");
    foStart(); $("areas").querySelector("[data-town]").click(); if (foGame || world !== "monster" || area !== "Town") problems.push("leaving the Fortress doesn't stop the attack or go back to the Monster Dimension");
    foStop(); Object.assign(save, was); queue.splice(0); clearTimeout(toastTimer); world = "town"; area = "Town"; tab = ""; render();
  } catch (e) { problems.push(`fortress: ${e.message} ${(e.stack || "").split("\n")[1] || ""}`); }
  // The Wall of Horror: every choice is drawn, everything thrown breaks it, its hands and mouth stop the light things, the bottom
  // holds up the top, and it can be won, lost and left.
  try {
    const keys = ["wall", "walls", "editingWall", "smash"], was = Object.fromEntries(keys.map(k => [k, save[k]])), quiet = { mouth: "none", arms: "none", eyes: "none" }, go = (o, tough = "solid") => { whStop(); save.wall = { ...WH_START, ...o }; save.smash.tough = tough; whStart(); }, run = s => { for (let i = 0; i < s * 20 && whLive(); i++) whStep(.05); };
    const at = (k, x, y, s = 1.6) => { wh.kind = k; wh.load = {}; whIn.x = x; whIn.y = y; const n = whStands(); whThrow(); run(s); return n - whStands(); };
    save.walls = []; save.editingWall = -1; save.smash = { tough: "solid", best: {} }; save.wall = { ...WH_START };
    world = "monster"; lastMonster = "mportal"; area = "Town"; tab = ""; render(); enterBuilding("wall"); if (area !== "Horror" || !$("whclip")) problems.push("the Wall of Horror doesn't open");
    for (const t of Object.keys(AREAS.Horror.tabs)) { tab = t; render(); if (!$("options").querySelector("[data-whgo]") || /undefined|NaN/.test($("options").innerHTML)) problems.push(`the Wall's ${t} tab isn't drawn properly`); buttons += $("options").querySelectorAll("[data-wh]").length; }
    for (const k in WH_ROWS) for (const v in WH_ROWS[k][1]) { save.wall = { ...WH_START, [k]: v }; drawHorror(); if (/undefined|NaN/.test($("wallpad").innerHTML + MONSTER_BUILDING_ART.wall())) problems.push(`wall ${k} ${v} isn't drawn properly`); }
    for (const k in WH_AMMO) { go(quiet, "crumbly"); if (!(at(k, 420, 200) > 0) || /undefined|NaN/.test($("whfx").innerHTML)) problems.push(`${WH_AMMO[k][0]} don't break the wall`); if (whReady(k) && WH_AMMO[k][4] > 2) problems.push(`${WH_AMMO[k][0]} don't need a rest`); }
    go(quiet, "crumbly"); whBreak(Array.from({ length: WH_C }, (_, c) => (WH_R - 2) * WH_C + c)); if (whStands() !== WH_C) problems.push("blocks stay up with nothing under them");
    go({ ...quiet, arms: "bones" }); if (at("person", ...WH_ARM_AT[0].slice(2)) || !at("hammer", wh.arms[0].x, wh.arms[0].y) || !(wh.arms[0].off > wh.t)) problems.push("the wall's hands don't catch people, or a hammer doesn't stop them");
    go({ ...quiet, mouth: "fangs" }); wh.mouth.open = true; wh.mouth.next = 99; if (at("person", WH_MOUTH_AT[0], WH_MOUTH_AT[1])) problems.push("the wall doesn't eat people"); wh.mouth.open = true; wh.mouth.next = 99; if (at("bomb", WH_MOUTH_AT[0], WH_MOUTH_AT[1], 1) < 8 || !wh.mouth.gone) problems.push("a bomb in the mouth does nothing");
    go({ ...quiet, eyes: "two" }); at("hammer", WH_EYES.two[1][0][0], WH_EYES.two[1][0][1]); if (!wh.eyes[0].shut) problems.push("hitting the wall's eye does nothing");
    go(quiet); at("hammer", 420, 200); const gap = whStands(); run(8); if (!(whStands() > gap)) problems.push("the wall doesn't grow back");
    go({}); run(40); if (!whLive()) problems.push("the wall falls down on its own"); wh.B = wh.B.map(() => 99); for (let i = 0; i < 60; i++) at("person", 420, 200, .1); if (!whLive() || wh.thrown !== 60) problems.push("the throws run out");
    for (const t in WH_TOUGH) { go({}, t); wh.B = wh.B.map((h, i) => i % WH_C < 11 ? 0 : h); whRedraw(); run(.1); if (wh.over !== "won" || save.smash.best[t] === undefined || !$("whcard").textContent.includes("through")) problems.push(`the ${t} wall can't be won`); }
    save.smash.best = { solid: 9 }; for (const [n, want] of [[12, 9], [5, 5]]) { go({}); wh.thrown = n; wh.B = wh.B.map(() => 0); run(.1); if (save.smash.best.solid !== want || /record!/.test($("whcard").textContent) !== (n < 9) || !$("whcard").querySelector("button:disabled")) problems.push("the wall's record isn't the fewest throws"); }
    const mockPad = ({ press = -1, axes = [0, 0] }) => ({ buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: i === press })), axes: [...axes, 0, 0] }), keepPad = { ...padSet }; Object.assign(padSet, { on: true, swap: false });
    go({}); padTick(mockPad({ axes: [1, 0] })); if (!(whIn.pad?.vx > .9)) problems.push("a controller doesn't aim at the wall"); padTick(mockPad({ press: 5 })); if (wh.kind !== "pet") problems.push("RB doesn't choose what to throw"); padTick(mockPad({})); padTick(mockPad({ press: 0 })); if (!wh.shots.length) problems.push("A doesn't throw"); padTick(mockPad({})); Object.assign(padSet, keepPad);
    go({}); tab = "Face"; render(); if (!whLive()) problems.push("another tab stops the smashing"); $("options").querySelector('[data-wh="eyes:one"]').click(); if (wh) problems.push("changing the wall doesn't stop the smashing");
    wallSurprise(); const look = JSON.stringify(lookNow(kind())), made = randomName("wall"); if (!WH_NAME_A.some(a => made.startsWith(a))) problems.push("walls aren't given their names"); $("nameIn").value = "Test Wall"; $("nameBox").returnValue = "ok"; $("nameBox").onclose();
    if (save.walls.length !== 1 || JSON.stringify(save.walls[0].pick) !== look || !MONSTER_BUILDING_ART.wall().includes("TEST WALL")) problems.push("saving a wall doesn't keep it or put its name on the map");
    whStart(); $("areas").querySelector("[data-town]").click(); if (wh || world !== "monster" || area !== "Town") problems.push("leaving the Wall doesn't stop the smashing or go back to the Monster Dimension");
    whStop(); Object.assign(save, was); queue.splice(0); clearTimeout(toastTimer); world = "town"; area = "Town"; tab = ""; render();
  } catch (e) { problems.push(`wall: ${e.message} ${(e.stack || "").split("\n")[1] || ""}`); }
  // The School: every choice is drawn, every question has one right answer, and lessons can be done, got wrong, left and saved.
  try {
    const keys = ["school", "schools", "editingSchool", "lessons", "people"], was = JSON.stringify(keys.map(k => save[k])), lb = lastBuilding; save.schools = []; save.editingSchool = -1; Object.assign(save.school, SC_START); save.lessons = JSON.parse(JSON.stringify(SQ_START));
    world = "town"; area = "Town"; tab = ""; render(); enterBuilding("school"); const bad = () => /undefined|NaN/.test($("schoolpad").innerHTML + $("options").innerHTML);
    if (area !== "School" || !$("schoolpad").querySelector(".scteacher")) problems.push("the School doesn't open");
    for (const t of Object.keys(AREAS.School.tabs)) { tab = t; render(); if (!$("options").querySelector("button") || bad()) problems.push(`the School's ${t} tab isn't drawn properly`); buttons += $("options").querySelectorAll("button").length; for (const b of [...$("options").querySelectorAll("[data-sc]")]) { const [k, v] = b.dataset.sc.split(":"); $("options").querySelector(`[data-sc="${b.dataset.sc}"]`).click(); if (save.school[k] !== v || bad()) problems.push(`classroom ${k} ${v} isn't drawn properly`); } }
    for (const [s, B] of [["english", SC_ENGLISH], ["science", SC_SCIENCE]]) for (const k in B) { const L = B[k][2].split("\n"); if (L.length < 18) problems.push(`${s} ${k} has too few questions`); for (const l of L) { const a = l.split(" # ")[0].split("|").slice(1); if (a.length < 2 || a.length > 4 || new Set(a.map(x => x.toLowerCase())).size !== a.length && k !== "dots" || a.some(x => !x.trim() || x.length > 36) || l.split(" # ").length > 2) problems.push(`a ${k} question isn't right: ${l.slice(0, 50)}`); } }
    const sum = q => { const m = /^(\d+) ([+−×÷]) (\d+) = \?$/.exec(q); return m && { "+": +m[1] + +m[3], "−": m[1] - m[3], "×": m[1] * m[3], "÷": m[1] / m[3] }[m[2]]; };
    for (const k in SQ_MATHS) for (const l of [1, 2, 3]) for (let i = 0; i < 40; i++) { const Q = SQ_MATHS[k][2](l), all = [Q.a, ...Q.wrong].map(String), v = sum(Q.q); if (new Set(all).size !== 4 || all.some(x => /undefined|NaN|-|Infinity/.test(x)) || v != null && v !== Q.a || /undefined|NaN/.test(Q.q + (Q.show || "") + (Q.pic || "") + Q.say)) { problems.push(`a level ${l} ${k} sum isn't right: ${Q.q} ${all}`); break; } }
    for (const s in SQ_SUBJECTS) {
      save.lessons[s] = Object.keys(SQ_SUBJECTS[s][2]).join(","); tab = SQ_SUBJECTS[s][0]; render(); $("options").querySelector("[data-sqgo]").click(); if (!sqLive()) { problems.push(`the ${s} lesson doesn't start`); continue; }
      for (let i = 0; i < 10; i++) {
        const Q = sq.Q[i], good = Q.all.indexOf(Q.a), box = $("sqbox").querySelector(".sqq"); if (box.scrollHeight > box.clientHeight + 2 || box.scrollWidth > box.clientWidth + 2) problems.push(`a ${s} question doesn't fit on the board: ${Q.q}`);
        if (Q.show && i < 4) { sqHint(); if (!$("sqbox").querySelector(".sqshow")) problems.push("the lesson's hint doesn't show"); sqHint(); }
        if (i === 0) { const w = Q.all.findIndex(a => a !== Q.a); sqPick(w); if (sq.phase !== (Q.all.length > 2 ? "ask" : "told")) problems.push("a wrong answer doesn't get a second go"); if (sq.phase === "ask") sqPick(Q.all.findIndex((a, j) => a !== Q.a && j !== w)); if (sq.phase !== "told") problems.push("two wrong answers don't show the right one"); }
        else { dispatchEvent(new KeyboardEvent("keydown", { key: String(good + 1) })); if (sq.phase !== "right") problems.push(`the right answer isn't taken: ${Q.q}`); if (i === 2) { flashScan("a lesson"); render(); if (!$("sqbox")?.querySelector("[data-sqnext]")) problems.push("redrawing the page loses the lesson"); } }
        if (bad()) problems.push(`a ${s} question isn't drawn properly: ${Q.q}`); sqNext();
      }
      if (!sq?.done || !$("sqbox").querySelector(".focard") || save.lessons.stars[s] !== 9 || save.lessons.best[s] !== 9) problems.push(`the ${s} lesson doesn't finish properly`);
    }
    sqStart("maths"); $("schoolpad").querySelector("[data-sqleave]").click(); if (sq || !$("schoolpad").querySelector(".sqjar")) problems.push("leaving a lesson doesn't work"); save.lessons.english = ""; sqStart("english"); if (sq) problems.push("a lesson starts with nothing chosen"); queue.splice(0);
    { const Q = Object.values(SC_ENGLISH).concat(Object.values(SC_SCIENCE)).flatMap(b => b[2].split("\n")).map(l => l.split(" # ")); sqStart("science"); for (const [q, say] of Q) { const p = q.split("|"); sq.Q[0] = { q: p[0], a: p[1], wrong: p.slice(2), all: p.slice(1), say, topic: SC_SCIENCE.space }; for (const ph of ["ask", "told"]) { sq.phase = ph; sqShow(); const b = $("sqbox").querySelector(".sqq"); if (b.scrollHeight > b.clientHeight + 2 || [...$("sqbox").querySelectorAll(".sqa")].some(x => x.scrollHeight > x.clientHeight + 2 || x.scrollWidth > x.clientWidth + 2)) problems.push(`this doesn't fit in a lesson: ${ph} ${q.slice(0, 60)}`); } } }
    schoolSurprise(); if (sq || save.editingSchool !== -1 || bad()) problems.push("the School's Surprise me doesn't work");
    const look = JSON.stringify(lookNow(kind())); $("nameIn").value = "Test Class"; $("nameBox").returnValue = "ok"; $("nameBox").onclose(); if (save.schools.length !== 1 || JSON.stringify(save.schools[0].pick) !== look || !$("gallery").querySelector(".scpicc svg") || !/\w/.test(randomName("classroom")) || ($("gallery").querySelector(".card").click(), scName() !== "Test Class")) problems.push("saving a classroom doesn't work");
    sqStart("maths"); $("areas").querySelector("[data-town]").click(); if (sq || area !== "Town" || world !== "town") problems.push("leaving the School doesn't stop the lesson");
    JSON.parse(was).forEach((v, i) => { if (keys[i] === "school") Object.assign(save.school, v); else save[keys[i]] = v; }); ocFresh(); area = "Town"; tab = ""; lastBuilding = lb; queue.splice(0); clearTimeout(toastTimer); render();
  } catch (e) { problems.push(`school: ${e.message} ${(e.stack || "").split("\n")[1] || ""}`); }
  // The Boat and the Ocean: every choice is drawn, a boat can be saved, Set Sail! and home again, everything can be found, and nothing is off the map.
  try {
    const keys = ["boat", "boats", "editingBoat", "ocean", "people"], was = JSON.stringify(keys.map(k => save[k])), lb = lastBuilding; save.boats = []; save.editingBoat = -1; Object.assign(save.boat, BT_START); save.ocean = { seen: [], divers: {}, look: { ...OZ_LOOK }, name: "", zones: [] }; ocFresh();
    world = "town"; area = "Town"; tab = ""; render(); enterBuilding("boat"); const bad = () => /undefined|NaN/.test($("boatpad").innerHTML + $("options").innerHTML); if (area !== "Boat" || !$("areas").textContent.includes("Harbour") || !$("boatpad").querySelector("[data-btboat]")) problems.push("the Boat doesn't open");
    for (const t of Object.keys(AREAS.Boat.tabs)) { tab = t; render(); if (!$("options").querySelector("[data-btset]") || bad()) problems.push(`the Boat's ${t} tab isn't drawn properly, or has no Set Sail!`); buttons += $("options").querySelectorAll("button").length;
      for (const b of [...$("options").querySelectorAll("[data-bt]")]) { const [k, v] = b.dataset.bt.split(":"); $("options").querySelector(`[data-bt="${b.dataset.bt}"]`).click(); if (save.boat[k] !== v || bad()) problems.push(`boat ${k} ${v} isn't drawn properly`); }
      for (const b of [...$("options").querySelectorAll("[data-btcap], [data-btdeck]")]) { const q = b.dataset.btcap ? `[data-btcap="${b.dataset.btcap}"]` : `[data-btdeck="${b.dataset.btdeck}"]`; $("options").querySelector(q).click(); if (bad() || (b.dataset.btcap ? save.boat.cap !== b.dataset.btcap : !save.boat.deck.split(",").includes(b.dataset.btdeck))) problems.push(`boat ${q} doesn't work`); } }
    if (save.boat.deck.split(",").length !== 3) problems.push("a boat takes more than three things on its deck");
    for (const kind in BT_KIND) for (const sail of ["auto", "stripes", "none"]) if (/undefined|NaN/.test(boatArt({ kind, sail, deck: "chest,palm,tub", nose: "dragon", smoke: "steam" }))) problems.push(`the ${kind} boat isn't drawn properly`);
    save.boat.cap = "p999"; drawBoat(); if (bad()) problems.push("a boat whose captain has gone isn't drawn"); boatSurprise(); flashScan("the Boat"); const look = JSON.stringify(lookNow(kind())); $("nameIn").value = "Test Boat"; $("nameBox").returnValue = "ok"; $("nameBox").onclose();
    if (save.boats.length !== 1 || JSON.stringify(save.boats[0].pick) !== look || !$("gallery").querySelector(".card svg") || !/\w \w/.test(randomName("boat")) || ($("gallery").querySelector(".card").click(), boatName() !== "Test Boat") || !BUILDING_ART.boat().includes("HARBOUR")) problems.push("saving a boat doesn't work");
    $("options").querySelector("[data-btset]").click(); if (world !== "ocean" || area !== "Town" || !$("town").classList.contains("inocean") || !$("ocgauge")) problems.push("Set Sail! doesn't go to the Ocean");
    if (/undefined|NaN/.test($("townmap").innerHTML)) problems.push("the Ocean isn't drawn properly"); if (OCEAN_BUILDINGS.some(b => OCEAN_BUILDINGS.some(c => c !== b && Math.abs(b.y - c.y) < 1200))) problems.push("two of the Ocean's buildings are at the same depth"); if (OCEAN_BUILDINGS.some(b => document.querySelector(".townhint").textContent.includes(b.name))) problems.push("the Ocean's message names what's there"); flashScan("the Ocean");
    const L = Object.entries(OL_LIFE); for (const [k, [n, , x, y, , , , say]] of L) { if (x < 180 || x > OCEAN_W - 140 || y < OC_TOP + 60 || y > OCEAN_H - 150 || say.length > 110) problems.push(`the ${n} is off the map, or says too much`); for (const [m, [n2, , x2, y2]] of L) if (k < m && Math.abs(x - x2) < 230 && Math.abs(y - y2) < 170) problems.push(`in the Ocean, the ${n} and the ${n2} are on top of each other`); }
    if (ocDepth(OC_TOP) !== 0 || ocDepth(2600) !== 200 || ocDepth(ocY(OCEAN_H)) !== 11000 || OC_ZONES.some((z, i) => i && ocDepth(z.y) <= ocDepth(OC_ZONES[i - 1].y))) problems.push("the Ocean's depths are wrong");
    for (const k in OC_SAYS) if (!$("townmap").querySelector(`[data-sp="${k}"]`)) problems.push(`the Ocean has no ${k} to tap`);
    for (const el of [...$("townmap").querySelectorAll("[data-sp]")]) if (el.dataset.sp === "mapsign") problems.push("the Ocean has a map sign again"); else spaceTap(el.dataset.sp); if (ocSeen().length !== L.length || !$("ocgauge").textContent.includes(`${L.length}/${L.length}`)) problems.push("not everything in the Ocean can be spotted");
    queue.splice(0); $("ocgauge").querySelector("button").click(); if (!$("ocbook")?.open || $("ocbook").querySelectorAll(".ocard").length !== L.length || $("ocbook").querySelector(".hid")) problems.push("the spotter's book doesn't show what's been found"); $("ocbook")?.close();
    { const m = $("townmap"), up = $("ocgauge").querySelector("[data-ocup]"); ocLevel(-9); ocGauge(); if (!up.hidden) problems.push("the way up shows at the surface"); const Z = OC_ZONES.slice(1).map(z => { padTab(1); ocGauge(); return $("ocgauge").querySelector("span").textContent.includes(z.name); }); padTab(1); if (Z.includes(false) || ocDepth(m.scrollTop + m.clientHeight) < 10900) problems.push("LB and RB don't swim from layer to layer"); ocGauge(); if (up.hidden) problems.push("there's no quick way up from the deep"); up.click(); if (m.scrollTop > 700) problems.push("the way up doesn't go to the boat"); PAD_DO.x(); if (!$("ocbook")?.open) problems.push("a controller's X doesn't open the spotter's book"); $("ocbook").close(); }
    if (!boatArt({ ...BT_START, kind: "shark", col: "red" }).match(/M-20,-74[^>]*#e0444a/)) problems.push("the shark boat's fin isn't the boat's colour"); if (BT_WEIRD.has("slime")) problems.push("slime green is marked as special"); if (Object.keys(BT_FLAG).some(v => v !== "none" && !btFlagArt(v).includes('overflow="hidden"'))) problems.push("a flag's picture can stick out of it");
    for (const [id, K] of Object.entries(BT_KIND)) if (!K.sails && K.flag[1] + (K.pole || 60) < -140) problems.push(`the ${id} boat's flag is floating`);
    if (mergeSaves({ ocean: { seen: ["a", "b"] } }, { ocean: { seen: ["b", "c"] } }, { ocean: { seen: ["b"] } }).ocean.seen.length !== 3) problems.push("two devices' spotter's books aren't joined");
    { save.people = [{ id: 71, name: "Test Diver", pick: lookOf(DEFAULT, PERSON) }]; enterBuilding("oceanhome"); if (world !== "ocean" || area !== "Boat" || !$("areas").textContent.includes("Ocean")) problems.push("your boat in the Ocean doesn't open");
      tab = "Divers"; render(); $("options").querySelector('[data-ocgo="71"]').click(); if (!save.ocean.divers[71]) problems.push("nobody can be sent diving"); tab = "Whole outfits"; ocPick = 71; render(); $("options").querySelector("[data-fitset]").click(); $("options").querySelector("[data-fitoff]").click(); if (save.ocean.divers[71]) problems.push("a diver who takes their outfit off stays in the water"); $("options").querySelector("[data-fitback]").click(); if (!save.ocean.divers[71]) problems.push("a diver can't go back in"); $("options").querySelector('[data-ocgo="71"]').click(); if (save.ocean.divers[71]) problems.push("a diver can't be brought out from the outfits"); tab = "Divers"; render(); $("options").querySelector('[data-ocgo="71"]').click(); $("options").querySelector('[data-ocgo="out"]').click(); if (ocDivers().length) problems.push("everybody can't be brought out of the water"); $("options").querySelector('[data-ocgo="71"]').click(); delete save.people.find(p => p.id === 71).pick.fits.Harbour; fitGone = null;
      world = "town"; save.boat.cap = "p71"; render(); if (btCapWho(save.boat) || !btDivers().includes("svg")) problems.push("a diver is on the boat, not in the water beside it"); world = "ocean"; tab = "Whole outfits"; render();
      for (const k in FIT_SETS.Harbour) { $("options").querySelector(`[data-fitset="71|Harbour|${k}"]`).click(); if (!fitHas(save.people[0].pick, "Harbour") || bad()) problems.push(`the ${k} outfit doesn't work`); }
      $("areas").querySelector("[data-town]").click(); if (world !== "ocean" || area !== "Town" || !$("townmap").querySelector('[data-sp="diver-71"]')) problems.push("a diver isn't in the Ocean, or leaving the boat there doesn't go back to it"); spaceTap("diver-71"); flashScan("the Ocean with a diver");
      if ($("townmap").scrollWidth < 2300 || $("ocgauge").offsetWidth > $("townmap").clientWidth) problems.push("the Ocean isn't wider than the screen, or its gauge is off it"); }
    enterBuilding("oceanhome"); $("options").querySelector("[data-btset]").click(); if (world !== "town" || area !== "Boat") problems.push("the boat doesn't sail home"); $("areas").querySelector("[data-town]").click(); if (world !== "town" || area !== "Town" || $("town").classList.contains("inocean")) problems.push("leaving the Boat doesn't go back to the town");
    for (const s in SEASONS) if (SEASONS[s].snow && (!SEASONS[s].sea || SEASONS[s].sea[0] === SEASONS[s].lake[0])) problems.push(`the sea is frozen in ${s}`);
    { const was = save.town.season; save.town.season = "winter"; if (BUILDING_ART.boat().includes(SEASONS.winter.lake[0])) problems.push("the moored boat is sitting in ice"); save.town.season = was; }
    { const M = townLayout(); if (M.trees.some(([x, y]) => inSea(x, y)) || M.lamps.some(([x, y]) => inSea(x, y)) || BUILDINGS.some(b => inSea(b.x, b.y)) || SPOTS.some(([x, y, t]) => t !== "water" && t !== "sea" && inSea(x, y))) problems.push("something in the town is standing in the sea"); }
    JSON.parse(was).forEach((v, i) => { if (keys[i] === "boat") Object.assign(save.boat, v); else save[keys[i]] = v; }); area = "Town"; tab = ""; lastBuilding = lb; queue.splice(0); clearTimeout(toastTimer); render();
  } catch (e) { problems.push(`boat and ocean: ${e.message} ${(e.stack || "").split("\n")[1] || ""}`); }
  // Customising the Ocean: every choice draws, extra zones go where they're put without changing the real ones' depths, and creatures can live in them.
  try {
    const was = JSON.parse(JSON.stringify({ ocean: save.ocean, fishes: save.fishes, fishOut: save.fishOut, fish: save.fish, editingFish: save.editingFish })), O = save.ocean, P = $("townpanel"), M = $("townmap"), press = q => { const b = P.querySelector(q); if (!b) throw Error("no " + q); b.click(); }, bad = () => /undefined|NaN/.test(M.innerHTML + P.innerHTML), depths = () => JSON.stringify(OC_ZONES.map(z => [ocDepth(ocY(z.y)), ocDepth(ocY(z.y) + 300)]).concat(OCEAN_BUILDINGS.map(b => ocDepth(b.y))));
    O.zones = []; O.look = { ...OZ_LOOK }; O.name = ""; save.fishes = [1, 2].map(id => ({ id, name: "Check " + id, pick: { ...FS_START, zone: "oz-sun" } })); save.fishOut = {}; save.editingFish = -1; ocFresh(); const real = depths(), plain = ocH();
    world = "ocean"; area = "Town"; tab = ""; render(); $("townEditBtn").click(); if (!townEdit || !P.querySelector("[data-oz]")) problems.push("the Ocean has no 🎨 panel"); ozTab = "sea"; drawOcean(true);
    for (const k in OZ_LOOKS) for (const v of [...Object.keys(OZ_LOOKS[k][1]).slice(1), Object.keys(OZ_LOOKS[k][1])[0]]) { press(`[data-oz="sea:${k}:${v}"]`); buttons++; if (O.look[k] !== v || bad()) problems.push(`the Ocean's ${k} ${v} isn't drawn properly`); if (["isle", "wreck"].includes(k) && v !== "none") spaceTap(k); }
    press('[data-oztab="zones"]'); press('[data-ozsel="oz-twi"]'); press("[data-ozadd]"); const E = O.zones[0], order = () => ocAll().map(z => z.id); if (order().indexOf(E.id) !== 2 || ocZone(ocAll()[2].y + 100).id !== E.id) problems.push("a new zone isn't under the one that was chosen");
    for (const k in OZ_ROWS) for (const v in OZ_ROWS[k][1]) { press(`[data-oz="zone:${k}:${v}"]`); buttons++; if (E[k] !== v || bad() || ocH() !== plain + OZ_SIZE[E.size][2]) problems.push(`an ocean zone's ${k} ${v} isn't drawn properly`); if (k === "big" && v !== "none") { if (!ozSay("ozb-" + E.id) || !M.querySelector(`[data-sp="ozb-${E.id}"]`)) problems.push(`the ${v} in an ocean zone can't be tapped`); spaceTap("ozb-" + E.id); } }
    if (depths() !== real) problems.push("an extra zone changes how deep the real ones are"); if (ocDepth(ocAll()[2].y + 500) !== ocDepth(ocAll()[3].y)) problems.push("it gets deeper on the way through an extra zone");
    const seen = new Set(); for (let i = 0; i < 9 && !P.querySelector('[data-ozmove="1"]').disabled; i++) { seen.add(order().indexOf(E.id)); press('[data-ozmove="1"]'); if (depths() !== real || bad()) problems.push("moving a zone changes the real ones"); } seen.add(order().indexOf(E.id)); if (seen.size !== 4 || E.at !== "oz-tre") problems.push("a zone can't be moved all the way down");
    for (let i = 0; i < 9 && !P.querySelector('[data-ozmove="-1"]').disabled; i++) press('[data-ozmove="-1"]'); if (order().indexOf(E.id) !== 1) problems.push("a zone can't be moved all the way up"); if (OL_LIFE.shark[3] !== 2230 || !M.innerHTML.includes(`translate(${OL_LIFE.sword[2]} ${ocY(OL_LIFE.sword[3])})`)) problems.push("what lives in the Ocean doesn't move down with its zone");
    press('[data-ozfish="1"]'); if (save.fishes[0].pick.zone !== E.id || !save.fishOut[1] || ocZone(fsPlaces()[1][1]).id !== E.id) problems.push("a sea creature can't live in an extra zone"); press('[data-ozsel="oz-aby"]'); press('[data-ozfish="2"]'); if (ocZone(fsPlaces()[2][1]).id !== "oz-aby") problems.push("a sea creature can't be put in a real zone from the map"); press('[data-ozfish="2"]'); if (save.fishOut[2]) problems.push("a sea creature can't be sent back to the shop from the map"); if (!FS_ZONE[E.id] || Object.keys(FS_ZONE).length !== 6 || !fsPanel(["zone"]).includes(E.id)) problems.push("the Fish Shop doesn't know about an extra zone");
    while (!P.querySelector("[data-ozadd]").disabled) press("[data-ozadd]"); if (O.zones.length !== OZ_MOST || new Set(O.zones.map(z => z.id)).size !== OZ_MOST || depths() !== real) problems.push("the Ocean can't have as many zones as it should"); flashScan("an Ocean full of zones");
    save.fishes = O.zones.flatMap((z, i) => [0, 1, 2, 3].map(j => ({ id: 500 + i * 10 + j, name: "C" + j, pick: { ...FS_START, zone: z.id, size: j ? "normal" : "giant" } }))); save.fishOut = Object.fromEntries(save.fishes.map(f => [f.id, 1])); const at = fsPlaces(); for (const f of save.fishes) if (ocZone(at[f.id][1]).id !== f.pick.zone) problems.push("a sea creature has swum out of its extra zone");
    ozSel = E.id; drawOcean(true); press("[data-ozgone]"); document.querySelector("#askBox .go").click(); await new Promise(r => setTimeout(r, 60)); if (O.zones.includes(E) || save.fishes.some(f => f.pick.zone === E.id)) problems.push("a zone that's taken away leaves its creatures lost"); press(`[data-ozsel="${O.zones[0].id}"]`); press("[data-ozname]"); $("askIn").value = "Test <b>Deep"; document.querySelector("#askBox .go").click(); await new Promise(r => setTimeout(r, 60)); if (!M.textContent.includes("Test <b>Deep")) problems.push("a zone's new name isn't on the map");
    ozTab = "sea"; drawOcean(true); press("[data-ozdice]"); if (bad()) problems.push("a surprise sea isn't drawn properly"); if (moreWhere().length !== 1) problems.push("the Ocean's panel has no More below sign"); press("[data-tdone]"); if (townEdit || $("town").classList.contains("editing")) problems.push("Done doesn't close the Ocean's panel"); padCustom(); if (!townEdit) problems.push("a controller's Y doesn't customise the Ocean"); if (padItems().some(el => el.closest("#townmap"))) problems.push("a controller gets lost on the Ocean's map while customising"); padBack(); if (townEdit) problems.push("a controller's B doesn't close the Ocean's panel");
    { const a = { ocean: { zones: [{ id: "a", at: "oz-sun" }] } }, b = { ocean: { zones: [{ id: "b", at: "oz-mid" }] } }; if (mergeSaves(a, b, { ocean: { zones: [] } }).ocean.zones.length !== 2) problems.push("two devices' ocean zones aren't joined"); }
    Object.assign(save, was); ocFresh(); ozSel = "oz-sun"; world = "town"; area = "Town"; tab = ""; queue.splice(0); clearTimeout(toastTimer); render();
  } catch (e) { townEdit = false; problems.push(`customising the Ocean: ${e.message} ${(e.stack || "").split("\n")[1] || ""}`); }
  // The Fish Shop: every choice is drawn, a creature can be named and sent into the Ocean and brought back, and the chips can be eaten.
  try {
    const keys = ["fish", "fishes", "editingFish", "fishOut", "chips", "feed", "people"], was = Object.fromEntries(keys.map(k => [k, save[k]])), junk = () => /undefined|NaN/.test($("fishpad").innerHTML + $("options").innerHTML);
    save.fishes = []; save.editingFish = -1; save.fish = { ...FS_START }; save.fishOut = {}; save.chips = { ...CH_START, extras: ["salt"] }; save.people = [{ id: 71, name: "Test Eater", pick: lookOf(DEFAULT, PERSON) }]; save.feed = "pid:71";
    world = "ocean"; area = "Town"; tab = ""; render(); $("townmap").querySelector('[data-b="fishshop"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true })); enterBuilding("fishshop"); if (area !== "Fish" || !$("fishpad").querySelector("svg")) problems.push("the Fish Shop doesn't open");
    for (const t of Object.keys(AREAS.Fish.tabs)) { tab = t; render(); if (junk()) problems.push(`the Fish Shop's ${t} tab isn't drawn properly`); buttons += $("options").querySelectorAll("[data-fs], [data-ch]").length; }
    for (const k in FS_ROWS) for (const v in FS_ROWS[k][1]) if (/undefined|NaN/.test(fsScene({ ...FS_START, [k]: v }))) problems.push(`sea creature ${k} ${v} isn't drawn properly`);
    for (const kind in FS_KIND) { const s = document.createElementNS("http://www.w3.org/2000/svg", "svg"); s.setAttribute("viewBox", "-300 -300 600 600"); s.style.cssText = "position:absolute;width:600px;height:600px"; s.innerHTML = `<path d="${FS_KIND[kind].body}"/>`; document.body.append(s); const b = s.firstChild.getBBox(); s.remove(); if (b.width < 80 || b.x < -210 || b.x + b.width > 230 || b.y < -175 || b.y + b.height > 175) problems.push(`the ${kind} sea creature is the wrong size`); }
    tab = "Sea creature"; render(); $("options").querySelector('[data-fs="kind:crab"]').click(); if (save.fish.kind !== "crab") problems.push("choosing a sea creature doesn't work"); $("options").querySelector("[data-fsadd]").click(); if (!$("nameBox").open) problems.push("adding a new sea creature to the Ocean doesn't ask its name");
    $("nameIn").value = "Check Crab"; $("nameBox").close("ok"); await new Promise(r => setTimeout(r, 60)); const f = save.fishes[0]; if (!f || !save.fishOut[f.id]) problems.push("a named sea creature doesn't go into the Ocean");
    else { $("options").querySelector("[data-fssee]").click(); if (area !== "Town" || world !== "ocean" || !$("townmap").querySelector(`[data-sp="fish-${f.id}"]`)) problems.push("the sea creature isn't in the Ocean"); spaceTap("fish-" + f.id); flashScan("the Ocean with a sea creature");
      save.fishes = Object.keys(FS_ZONE).flatMap((z, i) => Array.from({ length: 6 }, (_, j) => j).map(j => ({ id: 100 + i * 10 + j, name: "C" + j, pick: { ...FS_START, zone: z } }))); save.fishOut = Object.fromEntries(save.fishes.map(f => [f.id, 1])); const at = fsPlaces(); for (const f of save.fishes) { const [x, y] = at[f.id]; if (ocZone(y).id !== f.pick.zone || x < 200 || x > OCEAN_W - 200) problems.push(`a sea creature is out of its depth (${x}, ${y})`); }
      save.fishes = [f]; save.fishOut = { [f.id]: 1 }; save.editingFish = 0; enterBuilding("fishshop"); tab = "In the Ocean"; render(); $("options").querySelector("[data-fsout]").click(); if (save.fishOut[f.id]) problems.push("a sea creature can't be brought back to the shop"); }
    for (const k in CH_ROWS) for (const v in CH_ROWS[k][1]) { const C = { ...CH_START, [k]: k === "extras" ? [v] : v }; if (/undefined|NaN/.test(chipsArt(C) + chThumb(k, v))) problems.push(`chips ${k} ${v} isn't drawn properly`); }
    tab = "Eat them"; render(); if (!$("fishpad").querySelector(".eater") || !document.body.classList.contains("atwed")) problems.push("nobody is there to eat the chips"); save.chips.size = "cone"; render(); $("options").querySelector("[data-cheat]").click(); await new Promise(r => setTimeout(r, 700)); if (!$("chtray").querySelector(".chpile").style.clipPath) problems.push("the chips don't get eaten"); flashScan("eating chips"); chStop();
    Object.assign(save, was); area = "Town"; world = "town"; tab = ""; queue.splice(0); clearTimeout(toastTimer); render();
  } catch (e) { problems.push(`fish shop: ${e.message} ${(e.stack || "").split("\n")[1] || ""}`); }
  // Atlantis: every choice is drawn, it can be named and saved, and the newest is on the map. The sea serpent can be beaten, lost to, bonked and left.
  try {
    const keys = ["city", "cities", "editingCity", "serpent", "fishes"], was = Object.fromEntries(keys.map(k => [k, save[k]])), junk = () => /undefined|NaN/.test($("atlpad").innerHTML + $("options").innerHTML);
    save.cities = []; save.editingCity = -1; save.city = { ...ATL_START }; save.serpent = { level: "wild", col: "green", best: {} }; world = "ocean"; area = "Town"; tab = ""; render(); if (!$("townmap").querySelector('[data-b="atlantis"]')) problems.push("Atlantis isn't in the Ocean");
    enterBuilding("atlantis"); if (area !== "Atlantis" || !$("atlart").querySelector("[data-atlcity]")) problems.push("Atlantis doesn't open");
    for (const t of Object.keys(AREAS.Atlantis.tabs)) { tab = t; render(); if (junk() || !$("options").querySelector("[data-spgo]")) problems.push(`Atlantis's ${t} tab isn't drawn properly`); buttons += $("options").querySelectorAll("[data-atl], [data-splevel], [data-spcol]").length; }
    for (const k in ATL_ROWS) for (const v in ATL_ROWS[k][1]) if (/undefined|NaN/.test(atlScene({ ...ATL_START, [k]: v }, "Test"))) problems.push(`Atlantis ${k} ${v} isn't drawn properly`);
    tab = "Buildings"; render(); $("options").querySelector('[data-atl="style:welly"]').click(); tab = "Name"; render(); $("options").querySelector("[data-atldice]").click(); const nm = save.city.cname; if (save.city.style !== "welly" || nm === "Atlantis" || !$("atlart").textContent.includes(nm)) problems.push("a city's new name isn't on its sign");
    $("saveBtn").click(); if ($("nameIn").value !== nm) problems.push("saving a city forgets the name it was given"); $("nameBox").close("ok"); await new Promise(r => setTimeout(r, 30)); if (save.cities[0]?.name !== nm || save.city.cname !== "Atlantis" || OCEAN_BUILDINGS.find(b => b.id === "atlantis").name !== nm) problems.push("a saved city isn't the one on the map");
    { const L = save.city; L.extras = "gate,guards,flags,lamps"; tab = "Round about"; render(); $("options").querySelector('[data-atl="extras:taxi"]').click(); if (atlExtras(L).join() !== "guards,flags,lamps,taxi") problems.push("a fifth extra for the city doesn't replace the first"); flashScan("Atlantis"); }
    // A player who aims where the nearest glowing scale is, and gets to the red circle.
    const play = (level, good) => { const pad = good === "pad"; save.serpent.level = level; spStop(); spStart(); for (let i = 0; i < 9000 && spLive(); i++) { if (good) { const P = sp.P || spBody(), [x, y] = spOn(sp.a), H = sp.haz.filter(h => !(h.wait > 0) && h.y > 190).sort((a, b) => b.y - a.y)[0], o = sp.spots.map(o => P[o.i]).sort((a, b) => Math.hypot(a[0] - x, a[1] - y) - Math.hypot(b[0] - x, b[1] - y))[0]; [spIn.x, spIn.y] = sp.lunge && !sp.lunge.done ? [sp.lunge.x, 100] : H ? [H.x, H.y] : o; spIn.down = true; if (pad) { const [tx, ty] = [spIn.x, spIn.y], to = sp.lunge && !sp.lunge.done ? sp.lunge.a : Math.atan2(tx - SP_C[0], (SP_C[1] - ty) * 1.1); spIn.x = null; spIn.pad = { vx: Math.max(-1, Math.min(1, (to - sp.a) * 6)), fire: true }; } if (sp.charge >= SP_FULL) spHelp(); } spStep(1 / 30); } return sp?.over; };
    for (const v in SP_LEVEL) if (play(v, true) !== "won" || !save.serpent.best[v] || !$("spcard").querySelector("[data-spgo]")) problems.push(`the ${v} sea serpent can't be beaten`);
    for (const v of ["baby", "wild"]) if (play(v, "pad") !== "won") problems.push(`the ${v} sea serpent can't be beaten with a controller`);
    if (play("wild", false) !== "lost" || !$("spcard").textContent.includes("popped")) problems.push("the dome never pops");
    for (const k in SP_DO) { spStop(); spStart(); sp.phase = 2; SP_DO[k](sp, spBody()); sp.next = 99; for (let i = 0; i < 24; i++) spStep(1 / 30); if (junk()) problems.push(`the serpent's ${k} isn't drawn properly`); if (k === "lunge") { const a = sp.lunge.a; sp.a = a; for (let i = 0; i < 60 && !(sp.dizzy > sp.t); i++) { sp.a = a; spStep(1 / 30); } if (!(sp.dizzy > sp.t)) problems.push("the serpent can't be bonked"); } flashScan("the serpent's " + k); }
    // Help has to be seen: the sea creatures swim in from outside the picture, so it mustn't cut them off, and the serpent feels them arrive.
    spStart(); spStep(1 / 30); sp.charge = SP_FULL - 1; spHelp(); if ($("spfx").querySelector(".sphelp") || !/fill up/.test($("spfx").textContent)) problems.push("calling the sea creatures too soon doesn't say why nothing came"); sp.charge = SP_FULL; const hp0 = sp.spots.reduce((n, o) => n + o.hp, 0); spHelp(); const shoal = $("spfx").querySelector(".sphelp"); if (!shoal || getComputedStyle(shoal).overflow !== "visible" || shoal.querySelectorAll(".spswim").length !== 9) problems.push("the sea creatures who come to help can't be seen");
    for (let i = 0; i < 100; i++) spStep(1 / 30); if (sp.bump.length || sp.spots.reduce((n, o) => n + o.hp, 0) >= hp0 || !$("spfx").querySelector(".spbump")) problems.push("the serpent doesn't feel the sea creatures"); flashScan("the sea creatures coming to help");
    spStart(); area = "Town"; tab = ""; render(); if (sp) problems.push("the serpent carries on after you leave Atlantis"); if (mergeSaves({ serpent: { best: { wild: 60 } } }, { serpent: { best: { wild: 50 } } }, {}).serpent.best.wild !== 50) problems.push("two devices' serpent records don't join up");
    Object.assign(save, was); area = "Town"; world = "town"; tab = ""; queue.splice(0); clearTimeout(toastTimer); render();
  } catch (e) { problems.push(`atlantis: ${e.message} ${(e.stack || "").split("\n")[1] || ""}`); }
  // Superhero HQ: second names, the building, teams; then the Underwater HQ and its perils.
  try {
    const old = Object.fromEntries(["people", "editing", "pick", "teams", "team", "editingTeam", "hq", "seahq", "seahqs", "editingBase", "duty", "perils", "perilHero"].map(k => [k, structuredClone(save[k])])), hero0 = structuredClone(save.town.b.hero);
    const mk = (id, name, hero, set) => { const p = { id, name, pick: { ...DEFAULT, fits: {}, wear: "" } }; if (set) fitSet(p.pick, "Hero", set); if (hero) p.hero = hero; return p; }, go = (a, t) => { world = a === "SeaHQ" ? "ocean" : "town"; area = a; tab = t; render(); }, tap = s => { const b = $("options").querySelector(s); if (!b) throw Error("no button " + s); b.click(); };
    save.people = [mk(901, "Ana", "Captain Test", "Classic"), mk(902, "Bo", "", "Shadow"), mk(903, "Cy", "The Wrong Name")]; save.teams = []; save.seahqs = []; save.editingTeam = save.editingBase = -1; save.team = { ...TM_START }; save.hq = { ...HQ_START }; save.seahq = { ...UH_START }; save.duty = []; save.perils = { level: "tricky", at: "leak", best: {}, done: [] };
    const [A, B, C] = save.people; go("Hero", "Whole outfits"); openSaved({ list: save.people, ed: "editing", slots: PERSON }, 0);
    if (whoName(A) !== "Captain Test" || asHero(A, "Food") || asHero(A, "own") || whoName(B) !== "Bo" || whoName(C) !== "Cy" || whoName({ name: "You" }) !== "You") problems.push("superhero names are used in the wrong places");
    A.pick.wear = "Hero"; if (!asHero(A, "Food") || asHero(A, "own")) problems.push("somebody out in their superhero outfit isn't called by their superhero name"); A.pick.wear = "";
    go("Hero", "Secret identity"); if ($("nametag").textContent !== "Captain Test") problems.push("the hero's superhero name isn't on the stage"); const rigNow = () => $("rig").innerHTML.replace(/p\d+/g, ""), suited = rigNow(); tap('[data-hq="secret"]'); if ($("nametag").textContent !== "Ana" || rigNow() === suited) problems.push("the secret identity doesn't show");
    for (const t of ["Whole outfits", "Secret identity"]) { go("Hero", t); if (!hqSecret || $("options").querySelector("[data-fitoff]")) problems.push(`the secret identity can lose the superhero outfit on ${t}`); tap('.hqswitch [data-hq="hero"]'); if (hqSecret || $("nametag").textContent !== "Captain Test" || rigNow() !== suited) problems.push(`there's no way back from the secret identity on ${t}`); tap('.hqswitch [data-hq="secret"]'); }
    tap('.hqswitch [data-hq="hero"]'); tap("[data-fitoff]"); if (isHero(save.pick)) problems.push("a superhero outfit can't be thrown away"); tap("[data-fitback]"); if (!fitHas(save.pick, "Hero") || $("nametag").textContent !== "Captain Test") problems.push("a superhero outfit can't be put back"); tap('.hqswitch [data-hq="secret"]'); openSaved({ list: save.people, ed: "editing", slots: PERSON }, 1); render(); if (hqSecret) problems.push("the next hero opens in their secret identity");
    { const D = mk(904, "Old Hero", "Everyday Man"); Object.assign(D.pick, FIT_SETS.Hero.Classic); save.people.push(D); if (!heroes().includes(D) || whoName(D) !== "Everyday Man" || asHero(D, "own")) problems.push("a hero from before there were outfits isn't a hero"); openSaved({ list: save.people, ed: "editing", slots: PERSON }, 3); go("Hero", "Secret identity"); tap('[data-fitmove="now|Hero"]'); if (!fitHas(save.pick, "Hero") || isHero({ ...save.pick, fits: {} }) || worn(save.pick, "Hero").back !== "cape") problems.push("an old hero can't be given a secret identity"); save.people.pop(); openSaved({ list: save.people, ed: "editing", slots: PERSON }, 0); render(); tap('[data-hq="secret"]'); }
    go("Food", Object.keys(AREAS.Food.tabs)[0]); if (hqSecret) problems.push("the secret identity stays on after leaving the HQ"); go("Hero", "Secret identity"); tap('[data-hq="dice"]'); if (!A.hero || A.hero === "Captain Test") problems.push("a superhero name can't be made up"); A.hero = "Captain Test";
    for (const t of ["Outside", "Roof and door", "Control room", "Gadgets"]) { go("Hero", t); if ($("saveBtn").offsetWidth) problems.push(`the HQ's ${t} tab has a Save button`); for (const b of [...$("options").querySelectorAll("[data-hqset]")].map(b => b.dataset.hqset)) { tap(`[data-hqset="${b}"]`); if (/undefined|NaN/.test($("hqpad").innerHTML + hqRoom() + hqOutArt())) problems.push(`the HQ's ${b} is broken`); } }
    for (const k in HQ_STYLE) { save.hq.style = k; const [w, y, , t] = hqShape(); if (!(w > 90 && w <= 160 && y < -100 && t > -345)) problems.push(`the HQ's ${k} is the wrong size for the town (${w}, ${y}, ${t})`); }
    go("Hero", "Members"); tap('[data-tmwho="901"]'); tap('[data-tmwho="902"]'); if ($("options").querySelector('[data-tmwho="903"]')) problems.push("somebody without a superhero outfit can join a team"); if (tmMembers(save.team).length !== 2 || $("hqpad").querySelectorAll(".tmhero").length !== 2) problems.push("the team isn't on the stage"); if (!$("newBtn").offsetWidth) problems.push("there's no New team button");
    go("Hero", "Logo"); for (const b of [...$("options").querySelectorAll("[data-tmset]")].map(b => b.dataset.tmset)) tap(`[data-tmset="${b}"]`); if (/undefined|NaN/.test($("hqpad").innerHTML)) problems.push("a team logo is broken");
    $("saveBtn").click(); $("nameIn").value = "Testers"; $("nameBox").close("ok"); await new Promise(r => setTimeout(r, 30)); if (save.teams.length !== 1 || save.teams[0].name !== "Testers" || tmMembers(save.teams[0].pick).length !== 2 || tmShown().name !== "Testers") problems.push("a team isn't saved");
    for (const t in AREAS.SeaHQ.tabs) { go("SeaHQ", t); if ($("options").querySelector("[data-k]")) problems.push(`the Underwater HQ's ${t} tab can dress people`); for (const b of [...$("options").querySelectorAll("[data-uh]")].map(b => b.dataset.uh)) { tap(`[data-uh="${b}"]`); if (/undefined|NaN/.test($("uhart").innerHTML)) problems.push(`the Underwater HQ's ${b} is broken`); } }
    // The superhero name on every Your hero tab, the flag on the roof, and the HQ's own name.
    openSaved({ list: save.people, ed: "editing", slots: PERSON }, 0); for (const t of AREAS.Hero.groups["🧍 Your hero"]) { go("Hero", t); if ($("options").querySelectorAll('[data-hq="name"]').length !== 1) problems.push(`the superhero name can't be chosen on ${t}`); }
    save.town.b.hero = { extra: "flag" }; if (Object.keys(HQ_TOP).some(k => !HQ_POLE[k])) problems.push("something for the HQ's roof has no height for the flag (HQ_POLE)"); if (!hqOutArt().includes("data-hqflag") || extraArt("hero")) problems.push("the HQ's flag isn't on its roof");
    go("Hero", "HQ's name"); tap('[data-hq="hqdice"]'); const hqn = save.hq.bname; if (!hqn || !$("nametag").textContent.includes(hqn) || BUILDINGS.find(b => b.id === "hero").name !== hqn) problems.push("the HQ can't be given a name"); tap('[data-hq="hqplain"]'); if (hqName() !== "Superhero HQ") problems.push("the HQ can't have its own name back");
    go("SeaHQ", "On duty"); if (uhDuty().length !== 2) problems.push("the team isn't on duty"); tap('[data-uhduty="902"]'); if (uhDuty().map(p => p.id).join() !== "901") problems.push("somebody can't go off duty"); tap("[data-uhteam]"); if (uhDuty().length !== 2 || uhTeam()?.name !== "Testers") problems.push("a whole team can't be sent");
    $("saveBtn").click(); $("nameIn").value = "Fort Test"; $("nameBox").close("ok"); await new Promise(r => setTimeout(r, 30)); if (save.seahqs[0]?.name !== "Fort Test" || !/Fort Test/.test(oceanArt())) problems.push("a base isn't saved, or isn't in the Ocean");
    const near = (G, L) => [...L].sort((a, b) => Math.hypot(a.x - G.x, a.y - G.y) - Math.hypot(b.x - G.x, b.y - G.y))[0];
    const aim = { leak: G => near(G, G.leaks), squid: G => near(G, G.arms.filter(a => a.lit)), volcano: G => G.carry ? near(G, G.vents.filter(v => v.open)) : near(G, PE_ROCKS.map(([x, y]) => ({ x, y }))), sharks: G => { const s = [...G.sharks].sort((a, b) => b.x - a.x)[0]; return s && { x: s.x + 150, y: s.y }; }, whales: G => G.babies.some(b => b.line) ? PERILS.whales.mum : near(G, G.babies) };
    for (const k of PE_KEYS) {
      save.perils.at = k; save.perils.level = "easy"; go("SeaHQ", "Missions"); let won = 0;
      for (let go = 0; go < 4 && !won; go++) { peStart(); const G = pe; if (!go) { for (let i = 0; i < 60; i++) peStep(1 / 30); if (/undefined|NaN/.test($("peart").innerHTML + $("pehud").innerHTML) || $("pecrew").children.length !== 2 || $("pecrew").querySelectorAll(".peyou").length !== 1 || !$("pehud").querySelector(".peme")) problems.push(`the peril ${k} is drawn wrong`); flashScan(`the peril ${k}`); G.blind = true; } peIn.down = true; while (!G.over && G.t < 150) { const to = aim[k](G); if (to) { peIn.x = to.x; peIn.y = to.y; } peStep(1 / 30); } won = G.over === "won"; }
      if (!won) problems.push(`the peril ${k} can't be foiled`); peStart(); pe.n = pe.need - 1; peDid(pe, 400, 200, ["x"]); if (!save.perils.done.includes(k) || !(save.perils.best[k + "-easy"] > 0) || !$("pecard").querySelector("[data-penext]")) problems.push(`foiling ${k} isn't kept`);
      peStart(); pe.bad = 100; peStep(1 / 30); if (pe.over !== "lost" || !$("pecard").querySelector("[data-pego]")) problems.push(`the peril ${k} can't be tried again`); peStop();
    }
    go("SeaHQ", "Control room"); if (($("uhart").innerHTML.match(/scale\(\.72\)/g) || []).length < 5) problems.push("the medals aren't in the control room");
    save.people = [C]; save.duty = []; go("SeaHQ", "On duty"); if ($("options").querySelector("[data-uhduty]")) problems.push("somebody without a superhero outfit is on duty"); go("SeaHQ", "Missions"); peStart(); if (!pe.lead) problems.push("no mystery hero turns up"); go("SeaHQ", "The base"); if (pe) problems.push("a peril carries on after leaving its tab");
    const m = mergeSaves?.({ perils: { best: { "leak-easy": 9 }, done: ["leak"] } }, { perils: { best: { "leak-easy": 5 }, done: ["squid"] } }); if (m && (m.perils.best["leak-easy"] !== 5 || m.perils.done.length !== 2)) problems.push("perils from two devices aren't put together");
    Object.assign(save, old); if (hero0) save.town.b.hero = hero0; else delete save.town.b.hero; world = "town"; area = "Town"; tab = ""; render();
  } catch (e) { problems.push(`the HQs: ${e.message} ${(e.stack || "").split("\n")[1] || ""}`); }

  // Sea creatures: each has a place for its name, a gigantic one keeps off the rocks, and in the serpent game the hearts and tips go where they should.
  try {
    const F = save.fishes, O = save.fishOut, C = save.city, SV = save.serpent; if (Object.keys(FS_KIND).some(k => !(FS_LOW[k] > 40))) problems.push("a sea creature has no place for its name (FS_LOW)");
    save.fishes = Array.from({ length: 12 }, (_, i) => ({ id: 7001 + i * 613, name: "Big " + i, pick: { ...FS_START, kind: "sofa", size: "giant", zone: Object.keys(FS_ZONE)[i % 5] } })); save.fishOut = Object.fromEntries(save.fishes.map(f => [f.id, 1])); for (const [x] of Object.values(fsPlaces())) if (x < 380 || x > OCEAN_W - 380) problems.push("a gigantic sea creature is stuck in the rocks");
    save.fishes = F; save.fishOut = O; save.city = { ...ATL_START }; save.serpent = { level: "baby", col: "green", best: {} }; world = "ocean"; area = "Atlantis"; tab = "Sea serpent"; render(); spStart(); SP_DO.whirl(sp); SP_DO.lunge(sp); const tips = $("spfx").querySelectorAll(".tip"); if (tips.length !== 1 || parseFloat(tips[0].style.top) < 420) problems.push("the serpent game's tips get in the way");
    $("spfx").innerHTML = '<i class="heart">x</i>'; if (getComputedStyle($("spfx").firstChild).position !== "absolute") problems.push("the serpent game's hearts bunch up in the corner");
    spStart(); sp.lunge = { a: 0, x: 430, y: 260, t: sp.t - 9, warn: 1, k: 1, done: sp.t }; sp.charge = SP_FULL; const y0 = spBody()[0][1]; spHelp(); spStep(1 / 60); if (Math.abs(spBody()[0][1] - y0) > 40) problems.push("the serpent jumps when help arrives"); spStop(); save.city = C; save.serpent = SV; area = "Town"; world = "town"; tab = ""; queue.splice(0); clearTimeout(toastTimer); render();
  } catch (e) { problems.push(`sea polish: ${e.message}`); }
  // The Obsidian Throne: every choice is drawn, his powers can all be seen and dodged, only magic hurts him, and the battle can be won, lost and left.
  try {
    const keys = ["king", "kings", "editingKing", "kingfight", "relics"], was = Object.fromEntries(keys.map(k => [k, save[k]])), crown = (id, ...els) => { const pick = { ...MO_START }; moSlots(pick).forEach((g, i) => { if (els[i]) pick[g] = els[i]; }); return { id, name: "Test " + id, pick }; };
    const run = (s, f) => { for (let i = 0; i < s * 30 && kfLive(); i++) { f?.(); kfStep(1 / 30); } }, go = (pow = "fist", level = "awake") => { kfStop(); save.king.pow = pow; save.kingfight.level = level; kfStart(); };
    save.kings = []; save.editingKing = -1; save.king = { ...KG_START }; save.kingfight = { level: "awake", hero: null, bring: [], best: {} }; save.relics = [crown(1, "fire", "water"), crown(2, "time")];
    world = "monster"; lastMonster = "mportal"; area = "Town"; tab = ""; render(); enterBuilding("throne"); if (area !== "Throne" || !$("kgart")) problems.push("the Obsidian Throne doesn't open");
    for (const t of Object.keys(AREAS.Throne.tabs)) { tab = t; render(); if (!$("options").querySelector("[data-kfgo]") || /undefined|NaN/.test($("options").innerHTML)) problems.push(`the Throne's ${t} tab isn't drawn properly`); buttons += $("options").querySelectorAll("[data-kg], [data-kgpow], [data-kgt]").length; }
    for (const k in KG_ROWS) for (const v in KG_ROWS[k][1]) { save.king = { ...KG_START, [k]: v }; drawThrone(); if (/undefined|NaN/.test($("kingpad").innerHTML)) problems.push(`king ${k} ${v} isn't drawn properly`); }
    save.king = { ...KG_START }; tab = "Powers"; render(); flashScan("the Obsidian Throne"); $("options").querySelector('[data-kgpow="rocks"]').click(); if (kgPows(save.king).join() !== "stare,dark,rocks" || !kf?.demo) problems.push("choosing a fourth power doesn't drop the first, or it isn't shown");
    tab = "Name and title"; render(); $("options").querySelector('[data-kgt="rank:1"]').click(); $("options").querySelector('[data-kgt="of:10"]').click(); if ($("kgbanner").querySelector("span").textContent !== kgTitle() || !kgTitle().includes(KG_OF[10])) problems.push("his title isn't shown");
    for (const b of MONSTER_BUILDINGS) if (!MW_SITES[b.id]) problems.push(`nothing stands round ${b.name} (MW_SITES)`);
    go("hypno"); kf.throwAt = kf.next = 1e9; kfTrance(); { const n = kf.hearts, until = kf.trance; kfIn.pad = { vx: 1, fire: true }; kfStep(.02); kfIn.pad = { vx: -1, fire: true }; kfStep(.02); if (kf.trance > until - .4 || kf.shots.length || kf.hearts !== n) problems.push("wiggling doesn't wake you from being hypnotised, or you can fire while you are"); kfIn.pad = null; }
    for (const p in KG_POW) { go(p); const G = kf; G.throwAt = G.next = 1e9; G.hero.safe = 1e9; KF_DO[p](G); let odd = 0; run(4, () => { if (/undefined|NaN/.test($("kfart").innerHTML)) odd = 1; }); if (odd) problems.push(`his power ${p} isn't drawn properly`); go(p); const D = kf; D.throwAt = D.next = 1e9; { const r = Math.random; Math.random = () => .5; try { KF_DO[p](D); } finally { Math.random = r; } } /* the rocks land at random, and can miss */ if (["tentacle", "fist", "rocks", "bats"].includes(p)) { run(5); if (D.hearts >= D.T[2]) problems.push(`standing still in his ${p} does nothing`); } }
    go("fist"); if (kf.arms.length !== 3 || !kf.arms.at(-1).spoon) problems.push("the artefacts aren't all taken to the battle"); { const G = kf; G.next = G.throwAt = 1e9; kfWield(G.arms.findIndex(a => a.id === 2)); G.orbs = G.orbs.slice(0, 2); G.orbs[0].e = "time"; G.orbs[1].e = "earth"; const hit = o => kfHit({ A: G.arms[G.arm], e: "time" }, o), b = G.orbs[1]; hit(G.orbs[0]); hit(b); if (G.orbs.length !== 1 || b.hp !== 4) problems.push("an orb's own element doesn't break it in one"); G.arms[G.arm].charge = KF_FULL; kfPower(); flashScan("an artefact's power"); if (G.mode !== "open" || G.arms[G.arm].charge) problems.push("the artefact's power doesn't break the orbs"); kfFire(); run(2); if (!(G.hp < G.T[4])) problems.push("his heart can't be hit"); G.until = 0; run(.1); if (G.mode !== "shadow" || !G.orbs.length) problems.push("he doesn't hide again"); }
    for (const l in KF_LEVEL) { go("fist", l); const G = kf; for (let i = 0; i < 3; i++) { G.orbs = []; kfCheck(); G.hp = 0; kfCheck(); } if (G.over !== "won" || save.kingfight.best[l] === undefined || !$("kfcard").textContent.includes("You beat") || !$("kfcard").querySelector("button:disabled")) problems.push(`he can't be beaten ${l}`); }
    save.kingfight.best = { awake: 50 }; for (const [t, want] of [[60, 50], [40, 40]]) { go(); kf.t = t; kfEnd(true); if (save.kingfight.best.awake !== want) problems.push("the King's record isn't the fewest seconds"); }
    go(); kf.hearts = 1; kfOuch(); if (kf.over !== "lost" || !/home/.test($("kfcard").textContent)) problems.push("the King can't win"); if (MERGE_FEWEST.test("kingfight.best.awake") !== true) problems.push("two saves don't keep the quickest battle");
    const relics = save.relics; save.relics = []; go(); { const G = kf; if (G.arms.length !== 1) problems.push("there's magic without an artefact"); const o = G.orbs[0]; for (let i = 0; i < 16; i++) kfHit({ A: G.arms[0] }, o); if (o.hp !== 5 || G.over !== "spoon" || !$("kfcard").querySelector("[data-kfmono]")) problems.push("a spoon hurts him, or doesn't send you to the Monolith"); } save.relics = relics;
    const mockPad = ({ press = -1, axes = [0, 0] }) => ({ buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: i === press })), axes: [...axes, 0, 0] }), keepPad = { ...padSet }; Object.assign(padSet, { on: true, swap: false }); navigator.getGamepads = () => [{ ...mockPad({}), connected: true }];
    go(); padTick(mockPad({ axes: [1, 0] })); run(.3); if (!(kf.hero.x > 480)) problems.push("a controller doesn't run in the battle"); padTick(mockPad({})); [0, 2, 3].forEach((press, i) => { kf.shots = []; kf.reload = 0; padTick(mockPad({ press })); run(.1); if (kf.arm !== i || kf.shots[0]?.A !== kf.arms[i]) problems.push(`the controller's ${KF_PAD[i]} doesn't fire artefact ${i + 1}`); padTick(mockPad({})); if (kfIn.pad.fire) problems.push("letting go of the button doesn't stop the firing"); }); kfWield(0, true); kf.arms[0].charge = KF_FULL; padTick(mockPad({ press: 7 })); if (kf.arms[0].charge) problems.push("RT isn't the artefact's power"); padTick(mockPad({})); if ($("kftray").querySelectorAll(".kfpad").length !== 4) problems.push("the artefacts don't show their controller buttons"); kfStop(); tab = "Battle!"; render(); $("options").querySelector('[data-kfbring="1"]').click(); if (kfArms().length !== 2 || $("options").querySelectorAll(".kfbring .on").length !== 1) problems.push("an artefact can't be left behind"); $("options").querySelector('[data-kfbring="2"]').click(); if (kfArms().length !== 2) problems.push("the last artefact can be left behind"); $("options").querySelector('[data-kfbring="1"]').click(); Object.assign(padSet, keepPad); delete navigator.getGamepads;
    go(); tab = "Eyes"; render(); if (!kfLive()) problems.push("another tab stops the battle"); $("options").querySelector('[data-kg="eyes:one"]').click(); if (kf) problems.push("changing the King doesn't stop the battle");
    kingSurprise(); const look = JSON.stringify(lookNow(kind())), named = $("nameIn"), made = randomName("king"); if (!KG_NAME_A.some(a => made.startsWith(a))) problems.push("kings aren't given their names"); named.value = "Test King"; $("nameBox").returnValue = "ok"; $("nameBox").onclose();
    if (save.kings.length !== 1 || JSON.stringify(save.kings[0].pick) !== look || ($("gallery").querySelector(".card").click(), kgName() !== "Test King") || /undefined|NaN/.test(MONSTER_BUILDING_ART.throne())) problems.push("saving a king doesn't keep him or put him on the map");
    kfStart(); $("areas").querySelector("[data-town]").click(); if (kf || world !== "monster" || area !== "Town") problems.push("leaving the Throne doesn't stop the battle or go back to the Monster Dimension");
    kfStop(); Object.assign(save, was); queue.splice(0); clearTimeout(toastTimer); world = "town"; area = "Town"; tab = ""; render();
  } catch (e) { problems.push(`throne: ${e.message} ${(e.stack || "").split("\n")[1] || ""}`); }
  // No building shows My people where tapping one would leave for a house (only the people-making buildings
  // and the Hypnosis Academy pick a person in place). Tried as on a computer screen, where a wider rule once won.
  try {
    const was = { people: save.people, editing: save.editing, wasStacked: document.documentElement.classList.contains("stacked") };
    save.people = [{ name: "Gal", id: 91, pick: lookOf(DEFAULT, PERSON) }]; document.documentElement.classList.remove("stacked");
    for (const a of Object.keys(AREAS)) {
      const b = allBuildings().find(b => b.area === a); if (!b) continue;
      world = SPACE_BUILDINGS.includes(b) ? "space" : MONSTER_BUILDINGS.includes(b) ? "monster" : POLE_BUILDINGS.includes(b) ? "pole" : OCEAN_BUILDINGS.includes(b) ? "ocean" : "town";
      area = a; tab = Object.keys(AREAS[a].tabs)[0]; render();
      if (getComputedStyle($("people")).display !== "none" && kind().word === "person" && !PERSON_AREAS.includes(a) && a !== "Hypno") problems.push(`${a} shows My people, and tapping one would leave for a house`);
    }
    document.documentElement.classList.toggle("stacked", was.wasStacked); save.people = was.people; save.editing = was.editing; world = "town"; area = "Town"; tab = ""; render();
  } catch (e) { problems.push(`galleries: ${e.message}`); }
  // The Old People's Home: every part drawn, one saved and taken round the town, and the ninja class from white belt to black.
  {
    const was = JSON.stringify([save.oldies, save.oldie, save.editingOldie, save.ninja, save.people, save.editing]), lb = lastBuilding; save.oldies = []; save.editingOldie = -1; Object.assign(save.oldie, OD_START); save.ninja = { best: {}, team: [], sensei: null }; world = "town"; area = "Town"; tab = ""; render();
    enterBuilding("oldies"); if (area !== "Oldies" || !$("odbig")?.querySelector("svg")) problems.push("the Old People's Home doesn't open");
    for (const t of Object.keys(AREAS.Oldies.tabs)) { tab = t; render(); if (!$("options").querySelector("button")) problems.push(`the Old People's Home's ${t} tab is empty`); }
    for (const k in OD_ROWS) for (const v in OD_ROWS[k][1]) for (const body of k === "aid" || k === "hold" || k === "top" ? Object.keys(OD_BODY) : ["stoop"]) { const a = odArt({ ...OD_START, body, [k]: v }); if (/undefined|NaN/.test(a)) problems.push(`an old person with ${k} ${v} isn't drawn properly`); if (v !== OD_START[k] && k !== "body" && odArt({ ...OD_START, [k]: v }).replace(/od\d+b/g, "") === odArt({ ...OD_START }).replace(/od\d+b/g, "")) problems.push(`choosing ${k} ${v} for an old person changes nothing`); }
    for (const h in OD_HAIR) for (const t in OD_HAT) if (/undefined|NaN/.test(odArt({ ...OD_START, hair: h, hat: t }))) problems.push(`${h} hair under a ${t} hat isn't drawn properly`);
    tab = "Walking aids"; render(); $("options").querySelector('[data-od="aid|turbo"]').click(); if (save.oldie.aid !== "turbo") problems.push("can't choose a walking aid");
    $("options").querySelector("[data-odsay]").click(); if (!$("odsay").textContent) problems.push("the old person has nothing to say"); $("options").querySelector("[data-odshow]").click(); if (!$("odfig") || $("odfig").querySelector(".odaid").innerHTML) problems.push("showing a move should put the walking aid down"); odStop();
    $("nameIn").value = "Test Doris"; $("nameBox").returnValue = "ok"; $("nameBox").onclose(); const o = save.oldies[0]; if (save.oldies.length !== 1 || o.pick.aid !== "turbo") problems.push("saving an old person doesn't work");
    if (o) { if (/undefined|NaN/.test(BUILDING_ART.oldies()) || /undefined|NaN/.test(stageOf("oldid", o.pick)) || !partnerOf("oldid:" + o.id) || !folkArt({ oldid: o.id }).includes("oldie")) problems.push("an old person can't go out and about"); for (const fit of [{ head: "veil" }, { body: "bowtie" }]) if (/undefined|NaN/.test(dressFolk(stageOf("oldid", o.pick), "oldid", o.pick, fit)) || dressFolk(stageOf("oldid", o.pick), "oldid", o.pick, fit).length <= stageOf("oldid", o.pick).length) problems.push("an old person can't dress up for a wedding"); }
    save.people = [{ id: 5, name: "Copy", pick: lookOf(DEFAULT, PERSON) }]; save.ninja.team = ["pid:5", "oldid:" + o?.id]; tab = "Ninja class"; render(); if ($("oldpad").querySelectorAll(".njyou").length !== 2 || !$("njcard").querySelector("[data-njgo=white]")) problems.push("the ninja class isn't ready to start");
    if ($("oldpad").querySelectorAll(".njwatch .njlegs .njleg").length !== 4 || /undefined|NaN/.test($("oldpad").innerHTML)) problems.push("the old people watching the ninja class have no legs");
    { const keepPad = { ...padSet }, P = k => ({ buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: i === PAD_B[k] })), axes: [0, 0, 0, 0] }), M = Object.values(NJ_MOVES).map(m => m.pad); Object.assign(padSet, { on: true, swap: false }); padWas = {};
      if (new Set(M).size !== 8 || M.some(k => !(k in PAD_B))) problems.push("every ninja move needs its own controller button");
      njGo("black"); njTimers.forEach(clearTimeout); NJ.seq = Object.keys(NJ_MOVES); NJ.phase = "show"; padTick(P("a")); padTick(P("none")); if (NJ.at) problems.push("a controller can go before it's your turn"); NJ.phase = "you"; njHud();
      for (const m of Object.keys(NJ_MOVES)) { padTick(P(NJ_MOVES[m].pad)); padTick(P("none")); } njTimers.forEach(clearTimeout); if (NJ.at !== 8 || NJ.hearts !== NJ_HEARTS) problems.push("the controller's buttons don't do the ninja moves");
      njEnd(false); njTimers.forEach(clearTimeout); padTick(P("a")); if (NJ?.phase !== "over") problems.push("a late press starts the ninja class again"); padTick(P("none")); $("njcard").querySelector(".njbox").classList.remove("wait"); padTick(P("none")); if (!padEl?.matches("[data-njgo]")) problems.push("the controller doesn't go to Try again after the ninja class");
      Object.assign(padSet, keepPad); padShow(null); njStop(); render(); }
    if (!$("options").querySelector('[data-njbelt="yellow"]').disabled) problems.push("the yellow belt should wait for the white one");
    for (const m in NJ_MOVES) { njDo($("njold"), m, 900); if (!$("njold").getAnimations().length) problems.push(`the ${m} ninja move doesn't move`); flashScan(`the ninja move ${m}`); }
    for (const belt of njKeys) { const B = NJ_BELTS[belt]; $("oldpad").querySelector(`[data-njgo="${belt}"]`)?.click(); if (NJ?.belt !== belt) { problems.push(`can't try for the ${belt} belt`); break; }
      for (let g = 0; g < 3; g++) { njTimers.forEach(clearTimeout); if (NJ.seq.length !== B.goes[g]) problems.push(`the ${belt} belt's go ${g + 1} has the wrong number of moves`); njPress(NJ.seq[0]); if (NJ.at) problems.push("moves count before it's your turn"); NJ.phase = "you"; njHud();
        if (g === 1) { const bad = [...$("njpad").querySelectorAll("[data-njm]")].find(b => b.dataset.njm !== NJ.seq[0]); bad.click(); if (NJ.hearts !== 2) problems.push("a wrong ninja move doesn't cost a heart"); njTimers.forEach(clearTimeout); NJ.phase = "you"; njHud(); }
        for (const m of [...NJ.seq]) $("njpad").querySelector(`[data-njm="${m}"]`).click(); njTimers.forEach(clearTimeout); if (g < 2) { njNew(); } }
      njEnd(true); if (save.ninja.best[belt] !== 2 || !$("njcard").textContent.includes(B.name)) problems.push(`winning the ${belt} belt isn't kept`); }
    njGo("white"); njTimers.forEach(clearTimeout); NJ.hearts = 0; njEnd(false); if (!$("njcard").textContent.includes("tea") || save.ninja.best.white !== 2) problems.push("running out of hearts doesn't end in a cup of tea");
    odStop(); for (let i = 0; i < 20; i++) { tab = "Body"; oldiesSurprise(); if (/undefined|NaN/.test($("odbig").innerHTML)) problems.push("the dice makes a broken old person"); }
    [save.oldies, save.people] = [JSON.parse(was)[0], JSON.parse(was)[4]]; Object.assign(save.oldie, JSON.parse(was)[1]); save.editingOldie = JSON.parse(was)[2]; save.ninja = JSON.parse(was)[3]; save.editing = JSON.parse(was)[5]; world = "town"; area = "Town"; tab = ""; lastBuilding = lb; queue.splice(0); clearTimeout(toastTimer); render();
  }
  // The Café's drinks: hot and cold on their own tabs, and every one can be drunk. Then the Supermarket: every product drawn, one designed and saved
  // onto its shelf, and the Trolley Dash won at every size of shop by a pretend player who sticks to the middle aisle.
  try {
    const KEYS = ["foods", "editingFood", "feed", "people", "products", "product", "editingProduct", "trolley"], old = Object.fromEntries(KEYS.map(k => [k, structuredClone(save[k])])), food0 = save.pick.food, lb = lastBuilding, tap = q => { const b = $("options").querySelector(q); if (!b) problems.push(`the Supermarket has no ${q}`); else b.click(); }, bad = s => /undefined|NaN/.test(s);
    const go = (a, t) => { area = a; tab = t; render(); }; save.people = [{ id: 5, name: "Shopper", pick: lookOf(DEFAULT, PERSON) }]; world = "town"; go("Town", ""); enterBuilding("cafe"); if (area !== "Food") problems.push("the Café doesn't open");
    for (const [t, how] of [["Hot drinks", "hot"], ["Cold drinks", "cold"], ["Food", undefined]]) { tab = t; render(); const vs = [...$("options").querySelectorAll('[data-k="food"]')].map(b => b.dataset.v); if (vs.length < 5 || vs.some(v => FOODS[v].sip !== how)) problems.push(`the Café's ${t} tab has the wrong things on it`); }
    save.feed = "pid:5"; tab = Object.keys(AREAS.Food.tabs).find(t => AREAS.Food.tabs[t] === "feed"); for (const v of SLOTS.food[0]) if (FOODS[v].sip) { save.pick.food = v; render(); if (bad($("market").innerHTML)) problems.push(`the drink ${v} isn't drawn properly`); feedNow(); if (!eating) problems.push(`nobody drinks the ${v}`); stopEating(); }
    save.products = []; save.editingProduct = -1; Object.assign(save.product, MK_START); go("Town", ""); enterBuilding("market"); if (area !== "Market" || !$("mkart").querySelector("[data-mkbig]")) problems.push("the Supermarket doesn't open");
    for (const t in AREAS.Market.tabs) { tab = t; render(); if (!$("options").querySelector("button")) problems.push(`the Supermarket's ${t} tab is empty`); if (bad($("options").innerHTML + $("mkpad").innerHTML)) problems.push(`the Supermarket's ${t} tab isn't drawn properly`); }
    for (const a of MK_AISLES) { if (bad(mkScene(mkPlain(a, Object.keys(MK_AISLE[a][4])[0]), ""))) problems.push(`aisle ${a} isn't drawn properly`); for (const w in MK_AISLE[a][4]) { const p = mkPlain(a, w); if (JSON.stringify(mkTidy({ ...p })) !== JSON.stringify(p) || bad(mkArt(p) + mkArt(p, "", 1))) problems.push(`the product ${w} isn't right`); } }
    { const base = { ...MK_START, aisle: "cereal", what: "monster", pat: "stripes" }, plain = s => s.replace(/mk\d+/g, ""); for (const pack in MK_PACK) for (const k in MK_ROWS) if (!["aisle", "what", "pack", "size", "price"].includes(k)) for (const v in MK_ROWS[k][1]) { const p = { ...base, pack, [k]: v }, art = mkArt(p, "Bo's Best"); if (bad(art)) problems.push(`a ${pack} with ${k} ${v} isn't drawn properly`); if (v !== base[k] && !(k === "lab" && MK_PACK[pack].pile) && plain(art) === plain(mkArt({ ...p, [k]: base[k] }, "Bo's Best"))) problems.push(`choosing ${k} ${v} on a ${pack} changes nothing`); } }
    go("Market", "What it is"); tap('[data-mk="aisle:sweets"]'); tap('[data-mk="what:cake"]'); if (save.product.pack !== "box") problems.push("a cake doesn't come in its box"); tab = "Name and price"; render(); tap("[data-mkdice]"); const nm = save.product.pname; if (!nm) problems.push("the dice doesn't name a product"); $("saveBtn").click(); if ($("nameIn").value !== nm) problems.push("saving a product forgets its name"); $("nameBox").close("ok"); await new Promise(r => setTimeout(r, 30));
    const mine = save.products[0]; if (save.products.length !== 1 || mine.pick.what !== "cake" || mkShelf("sweets")[6].name !== nm) problems.push("a saved product isn't on its shelf"); for (let i = 0; i < 15; i++) { mkSurprise(); if (bad($("mkart").innerHTML)) problems.push("the dice makes a broken product"); }
    go("Market", "Trolley Dash"); save.trolley = { col: "red", extra: "none", who: 5, level: "big", best: {} }; for (const c in BT_COL) for (const x in TD_EXTRA) if (bad(tdTrolley({ ...save.trolley, col: c, extra: x }))) problems.push(`the trolley with ${x} isn't drawn properly`);
    for (const lev in TD_LEVEL) {
      save.trolley.level = lev; render(); tdStart(); const G = td; if (G.list.length !== TD_LEVEL[lev][2] || new Set(G.list).size !== G.list.length || !G.list.some(o => o.id === mine.id)) problems.push(`the ${lev} shopping list isn't right`); if (lev === "party") { for (let i = 0; i < 20; i++) tdStep(1 / 30); if (bad($("mkpad").innerHTML)) problems.push("the Trolley Dash isn't drawn properly"); flashScan("the Trolley Dash"); }
      G.blind = true; while (!G.over && G.t < 260) { const o = G.list.find(q => !q.got), to = o ? tdSlot(o.a, o.i) : { x: 850, y: 1060 }, far = Math.abs(to.y - G.y) > 24, X = far ? 850 : to.x, dx = X - G.x, up = far && Math.abs(dx) < 26; tdIn.pad = { vx: Math.max(-1, Math.min(1, dx / 60)), vy: up || !far ? Math.max(-1, Math.min(1, (to.y - G.y) / 40)) : 0 }; tdStep(1 / 30); }
      if (!G.over) problems.push(`the ${lev} shop can't be finished`); else if (!(save.trolley.best[lev] > 0) || !$("tdcard").querySelector("[data-tdgo]")) problems.push(`finishing the ${lev} shop isn't kept`);
    }
    tdStart(); { const x = td.x, y = td.y; for (let i = 0; i < 30; i++) tdStep(1 / 30); if (Math.hypot(td.x - x, td.y - y) > 1 || td.clock) problems.push("the trolley goes off by itself"); } go("Market", "Colours"); if (td) problems.push("the Trolley Dash carries on after leaving its tab");
    const m = mergeSaves?.({ trolley: { best: { big: 90 } } }, { trolley: { best: { big: 60 } } }); if (m && m.trolley.best.big !== 60) problems.push("trolley records from two devices aren't put together");
    for (const k of KEYS) save[k] = old[k]; save.pick.food = food0; lastBuilding = lb; queue.splice(0); clearTimeout(toastTimer); go("Town", "");
  } catch (e) { problems.push(`shops: ${e.message} ${e.stack?.split("\n")[1]}`); }
  // The Town Square: every choice drawn on the stage, the map and its button, names, saving one, its lamps, and what used to be in the middle kept.
  try {
    const KEYS = ["people", "square", "squares", "editingSquare"], old = Object.fromEntries(KEYS.map(k => [k, structuredClone(save[k])])), town = structuredClone(save.town), lb = lastBuilding, bad = s => /undefined|NaN|Infinity/.test(s), tap = q => { const b = $("options").querySelector(q); if (!b) problems.push(`the Town Square has no ${q}`); else b.click(); };
    save.people = [5, 6].map(id => ({ id, name: "P" + id, pick: lookOf(DEFAULT, PERSON) })); save.squares = []; save.editingSquare = -1; save.square = { ...TQ_START }; area = "Town"; tab = ""; render(); enterBuilding("square"); if (area !== "Square" || !$("tqpad").querySelector('[data-sq="mid"]')) problems.push("the Town Square doesn't open");
    for (const k in TQ_ROWS) { const seen = new Set(); for (const v in TQ_ROWS[k][1]) { const p = { ...TQ_START, mid: k === "metal" ? "statue" : k.startsWith("col") ? "carousel" : "fountain", heart: ["hc", "hd", "hs", "side"].includes(k) ? "tower" : k === "pow" ? "orb" : "none", [k]: v }, a = tqScene(p).replace(/pgs\d+/g, ""), m = tqOnMap(p, SEASONS.summer); if (bad(a + m)) problems.push(`the Town Square's ${k} ${v} isn't drawn properly`); if (!(k === "pow" && ["hum", "lamps"].includes(v))) { if (seen.has(a)) problems.push(`the Town Square's ${k} ${v} looks like another one`); seen.add(a); } } }
    for (const t in AREAS.Square.tabs) { tab = t; render(); if (!$("options").querySelector("button") || bad($("options").innerHTML)) problems.push(`the Town Square's ${t} tab isn't right`); }
    tab = "In the middle"; render(); tap('[data-tqset="mid:statue"]'); tap('[data-tqwho="6"]'); if (!$("tqpad").textContent.includes("P6")) problems.push("the statue isn't of who was chosen"); tab = "The town's power"; render(); tap('[data-tqset="heart:crystals"]'); tap('[data-tqdice="power"]'); if (!save.square.hname || !$("tqpad").textContent.includes(save.square.hname)) problems.push("the town's power can't be given a name");
    tap('[data-tqset="pow:lamps"]'); tap('[data-tqset="hc:pink"]'); if (!tqLamps(lampArt(0, 0, "classic")).includes(BT_COL.pink[1])) problems.push("the town's power doesn't change the lamps"); for (const w of ["mid", "heart"]) { const g = $("tqpad").querySelector(`[data-sq="${w}"]`); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); if (!g.classList.contains("sqhop")) problems.push(`nothing happens when the square's ${w} is tapped`); if (!padItems().includes(g)) problems.push(`the controller can't get to the square's ${w}`); } flashScan("the Town Square");
    save.square.pname = "Test Plaza"; $("saveBtn").click(); if ($("nameIn").value !== "Test Plaza") problems.push("saving a square forgets its name"); $("nameBox").close("ok"); await new Promise(r => setTimeout(r, 30)); if (save.squares.length !== 1 || tqName() !== "Test Plaza" || !BUILDINGS.find(b => b.id === "square").name.includes("Plaza")) problems.push("a square isn't saved, or its name isn't on the map"); if (save.square.heart !== "crystals") problems.push("saving the square takes it off the map"); tab = "In the middle"; render(); tap('[data-tqset="mid:well"]'); if (save.squares[0].pick.mid !== "well") problems.push("changing a saved square isn't kept"); for (let i = 0; i < 8; i++) { tqSurprise(); if (bad($("tqpad").innerHTML)) problems.push("the dice makes a broken square"); }
    area = "Town"; tab = ""; townEdit = true; render(); $("townpanel").querySelector('[data-ts="season:christmas"]').click(); if (save.square.mid !== "xmas") problems.push("Christmas doesn't put up the tree in the square"); if ($("townpanel").querySelector('[data-tf^="square"]')) problems.push("the square is still in the town's menu"); townEdit = false;
    Object.assign(save, old); save.town = town; lastBuilding = lb; area = "Town"; tab = ""; render();
  } catch (e) { problems.push(`the Town Square: ${e.message} ${e.stack?.split("\n")[1]}`); townEdit = false; }
  // The Farm: every choice drawn on the stage and the map, a name, saving one, and each of its four jobs done from start to finish.
  try {
    const KEYS = ["farm", "farms", "editingFarm", "farmwork"], old = Object.fromEntries(KEYS.map(k => [k, structuredClone(save[k])])), lb = lastBuilding, bad = s => /undefined|NaN|Infinity/.test(s), plain = s => s.replace(/(pgs|fmc|an)\d+/g, ""), go = t => { area = "Farm"; tab = t; render(); }, tap = q => { const b = $("options").querySelector(q); if (!b) problems.push(`the Farm has no ${q}`); else b.click(); };
    save.farms = []; save.editingFarm = -1; save.farm = { ...FM_START }; save.farmwork = { grow: "wheat", times: {}, best: {}, grown: {} }; world = "town"; area = "Town"; tab = ""; render(); enterBuilding("farm"); if (area !== "Farm" || !$("fmart").querySelector('[data-fm="cow"]')) problems.push("the Farm doesn't open");
    for (const k in FM_ROWS) { const seen = new Set(), view = { c: "cows", m: "cows", s: "sheep", h: "hens", e: "hens" }[/^(cow|milk|shp|hen|egg)/.test(k) ? k[0] : ""] || ""; for (const v in FM_ROWS[k][1]) { const p = { ...FM_START, [k]: v }, a = plain(k === "milk" ? fmThumb(k, v) : fmScene(p, { t: view })); if (bad(a)) problems.push(`the Farm's ${k} ${v} isn't drawn properly`); if (seen.has(a)) problems.push(`the Farm's ${k} ${v} looks like another one`); seen.add(a); } }
    for (const k in FM_CROP) for (let n = 0; n < 4; n++) if (bad(fmPlant(k, n)) || n && !fmPlant(k, n)) problems.push(`${k} doesn't grow properly`); for (const k in FM_PALS) if (bad(fmPal(k))) problems.push(`the Farm's ${k} isn't drawn properly`);
    for (const t in AREAS.Farm.tabs) { go(t); if (!$("options").querySelector("button") || bad($("options").innerHTML + $("frpad").innerHTML)) problems.push(`the Farm's ${t} tab isn't right`); }
    go("Friends"); tap('[data-fmpal="horse"]'); tap('[data-fmpal="cat"]'); tap('[data-fmpal="bee"]'); if (fmPals(save.farm).length !== FM_PALMOST) problems.push("the Farm takes too many friends"); tap('[data-fmpal="pig"]'); if (fmPals(save.farm).includes("pig")) problems.push("a farm friend can't be sent home");
    go("Crops"); tap('[data-fmset="c1:eye"]'); if (!groundArt(SEASONS.summer).includes(FM_CROP.eye[1]()) || bad(groundArt(SEASONS.summer) + BUILDING_ART.farm())) problems.push("the Farm's crops aren't on the map");
    go("Farm"); tap("[data-fmdice]"); save.farm.pname = "Test Farm"; $("saveBtn").click(); if ($("nameIn").value !== "Test Farm") problems.push("saving a farm forgets its name"); $("nameBox").close("ok"); await new Promise(r => setTimeout(r, 30)); if (save.farms.length !== 1 || !BUILDINGS.find(b => b.id === "farm").name.includes("Test Farm") || save.farm.c1 !== "eye") problems.push("a farm isn't saved, or saving takes it off the map"); tap('[data-fmset="barn:boot"]'); if (save.farms[0].pick.barn !== "boot") problems.push("changing a saved farm isn't kept"); for (let i = 0; i < 6; i++) { $("surprise").click(); if (bad($("frpad").innerHTML)) problems.push("the Farm's dice makes a broken farm"); }
    const play = { crop: G => { const i = G.step === 0 ? G.cells.findIndex(c => !c) : G.step === 2 ? G.spots.findIndex(s => s.st < 3 && !(s.grow > 0)) : G.spots.findIndex(s => s.st === 3), [x, y] = i < 0 ? [430, 346] : G.step ? fjSpot(i) : fjCell(i); fjIn.x = x + (G.step === 2 ? 66 : 0); fjIn.y = y - (G.step === 2 ? 40 : 0); if (G.step === 1 && G.spots.some((s, j) => !s.st && (j / 6 | 0) === G.row && Math.abs(fjSpot(j)[0] - G.x + 90) < 20)) fjIn.press = "go"; },
      milk: (G, n) => { if (n % 6 === 0 && !G.up) fjIn.press = "go"; }, shear: G => { const i = FM_PUFF.findIndex((p, j) => !G.off.has(j)); if (i >= 0) { fjIn.x = 390 + G.sx + FM_PUFF[i][0] * FJ_BIG + (G.t * 30 & 1) * 6; fjIn.y = FJ_SHY + FM_PUFF[i][1] * FJ_BIG; } }, egg: G => { const o = G.fall.filter(o => o.k !== "plop").sort((a, b) => b.y - a.y)[0]; fjIn.x = o ? o.x : 430; fjIn.y = 430; } };
    for (const j in FJ_JOB) { go(FJ_JOB[j][0]); if (fjJob() !== j || !$("fjcard").querySelector("[data-fjgo]")) problems.push(`the Farm's ${j} job has no start button`); if (!document.body.classList.contains("atwed")) problems.push("Save is still there on the Farm's jobs"); $("fjcard").querySelector("[data-fjgo]").click(); const G = fj; if (!G) { problems.push(`the Farm's ${j} job doesn't start`); continue; }
      let n = 0; const seen = new Set(); for (; !G.over && G.t < 200; n++) { play[j](G, n); G.blind = n % 40 > 1; fjStep(1 / 30); if (!G.blind && bad($("frpad").innerHTML)) { problems.push(`the Farm's ${j} job isn't drawn properly`); break; } if (!seen.has(G.step) && !G.blind) { seen.add(G.step); flashScan(`the Farm's ${j} job`); } }
      if (!G.over) problems.push(`the Farm's ${j} job can't be finished`); else if (save.farmwork.times[j] !== 1 || !$("fjcard").querySelector("[data-fjgo]") || bad($("fjcard").innerHTML)) problems.push(`finishing the Farm's ${j} job isn't kept`); if (G.stars !== 3) problems.push(`doing the Farm's ${j} job perfectly gets ${G.stars} stars`); }
    if (save.farmwork.grown.wheat !== 18 && !Object.values(save.farmwork.grown).includes(18)) problems.push("what's grown isn't counted"); fjClick({ ...$("fjcard").querySelector("[data-fjnext]").dataset }); if (fjJob() !== "crop" || fj) problems.push("the next job's button goes wrong");
    { go("Grow crops"); fjStart(); cancelAnimationFrame(fj.raf); const all = [...Object.values(FZ).flat(), ...Object.values(FZ_WHEN)], z = $("stage").getBoundingClientRect().width / 860; if (new Set(all).size !== all.length) problems.push("a farm fact is there twice"); for (const f of all) { fzShow(fj, f); const r = $("fjfact").firstChild.getBoundingClientRect(); if (r.width > 836 * z || r.height > 34 * z) problems.push(`the farm fact "${f}" doesn't fit on its line`); }
      fjStop(); if ($("fjfact").innerHTML) problems.push("a farm fact is left behind"); go("Milk the cows"); if (!padStart(padItems()).matches("#fjcard .go")) problems.push("a controller doesn't start at a farm job's start button"); go("Collect the eggs"); fjClick({ fjgo: "" }); if (!$("fjfact").textContent) problems.push("a farm job has no facts"); fjStop(); }
    // Doing nothing, or everything wrong, never breaks a job. A silly haircut is allowed, and leaving stops it all.
    go("Milk the cows"); fjStart(); { const G = fj; G.blind = true; for (let i = 0; i < 2500 && !G.over; i++) { fjIn.press = G.up || i % 9 === 0 ? "go" : ""; fjStep(1 / 30); } if (!G.over || !(G.spill > 0) || G.stars > 2) problems.push("kicking the bucket over doesn't count, or never ends"); }
    go("Shear the sheep"); fjStart(); for (let i = 0; i < 14; i++) fj.off.add(i); fjHud(); $("fjhud").querySelector("[data-fjenough]")?.click(); fjStep(1 / 30); if (fj.silly !== 1 || fj.wool !== 14) problems.push("a silly haircut can't be given"); fjStart(); { const x = fj.x, y = fj.y; for (let i = 0; i < 30; i++) fjStep(1 / 30); if (fj.x !== x || fj.y !== y || fj.off.size) problems.push("the clippers go off by themselves"); }
    go("Cows"); if (fj || $("fjcard").innerHTML || $("fjhud").innerHTML) problems.push("a farm job carries on after leaving its tab"); { const m = mergeSaves?.({ farmwork: { times: { egg: 4 }, best: { egg: 20 } } }, { farmwork: { times: { egg: 2 }, best: { egg: 31 } } }); if (m && (m.farmwork.times.egg !== 4 || m.farmwork.best.egg !== 31)) problems.push("farm records from two devices aren't put together"); }
    for (const k of KEYS) save[k] = old[k]; lastBuilding = lb; queue.splice(0); clearTimeout(toastTimer); area = "Town"; tab = ""; render(); if ($("fmart").innerHTML) problems.push("the Farm is still drawn after leaving");
  } catch (e) { problems.push(`the Farm: ${e.message} ${e.stack?.split("\n")[1]}`); }
  // The Board Games Shop: every choice drawn, every kind of game saved, picked and played to the end by its rules, with people and computers.
  try {
    const KEYS = ["boardgame", "boardgames", "editingBoardgame", "gameplay"], old = Object.fromEntries(KEYS.map(k => [k, structuredClone(save[k])])), lb = lastBuilding, bad = s => /undefined|NaN|Infinity/.test(s), go = t => { area = "Games"; tab = t; render(); }, say = t => problems.push("the Board Games Shop: " + t);
    save.boardgames = []; save.editingBoardgame = -1; save.boardgame = { ...GM_START }; save.gameplay = { game: 0, who: "you,bot,none,none", level: "normal", played: {}, won: {} }; world = "town"; area = "Town"; tab = ""; render(); enterBuilding("games"); if (area !== "Games" || !$("gmart").querySelector("svg")) say("it doesn't open");
    for (const k in GM_PIC) if (bad(GM_PIC[k]())) say(`the picture ${k} is broken`); for (const t in GM_THEME) if (t !== "mine" && (GM_THEME[t][2].length !== 8 || new Set(GM_THEME[t][2]).size !== 8 || GM_THEME[t][2].some(k => !GM_PIC[k]))) say(`the ${t} theme hasn't eight pictures`);
    for (const type in GM_TYPE) { save.boardgame = { ...GM_START, type }; for (const t in AREAS.Games.tabs) { go(t); if (bad($("options").innerHTML + $("gmart").innerHTML)) say(`${t} is broken for ${type}`); } }
    for (const k in GM_ROWS) for (const v in GM_ROWS[k][1]) for (const type in GM_TYPE) { const p = gmTidy({ ...GM_START, type, [k]: v }); if (bad(gmScene(p, "A Game", "box") + gmScene(p, "A Game", "") + gmRules(p).join())) say(`${k} ${v} is drawn wrong`); }
    for (const len in GM_GRID) for (const path in GM_ROWS.path[1]) { const p = { ...GM_START, len, path }, L = gmCells(p), z = gmSquareSize(p); if (L.length !== +len) say(`a ${path} board of ${len} has ${L.length} squares`); for (let i = 0; i < L.length; i++) { if (L[i][0] < z / 2 || L[i][0] > 620 - z / 2 || L[i][1] < z / 2 || L[i][1] > 440 - z / 2) say(`square ${i} is off the ${path} board`); for (let j = 0; j < i; j++) if (Math.max(Math.abs(L[i][0] - L[j][0]), Math.abs(L[i][1] - L[j][1])) < z) say(`squares ${j} and ${i} overlap on a ${path} board of ${len}`); } }
    save.boardgame = { ...GM_START }; go("Twists"); $("options").querySelector('[data-gmbrush="s"]').click(); $("gmart").querySelector('[data-gmsq="1"]').dispatchEvent(new MouseEvent("click", { bubbles: true })); if (save.boardgame.sq[0] !== "s") say("tapping a square doesn't change it"); $("gmart").querySelector('[data-gmsq="1"]').dispatchEvent(new MouseEvent("click", { bubbles: true })); if (save.boardgame.sq[0] !== ".") say("tapping a square again doesn't clear it");
    for (const type in GM_TYPE) { go("Which game?"); $("options").querySelector(`[data-gmset="type:${type}"]`).click(); save.boardgame.gname = "Test " + type; $("saveBtn").click(); if ($("nameIn").value !== "Test " + type) say("saving forgets the name"); $("nameBox").close("ok"); await new Promise(r => setTimeout(r, 30)); }
    if (save.boardgames.length !== 3 || save.boardgames.some(g => !GM_TYPE[g.pick.type] || g.name !== "Test " + g.pick.type)) say("the games aren't saved"); if (new Set(save.boardgames.map(g => g.id)).size !== 3) say("two games have the same number"); if (bad(BUILDING_ART.games())) say("it's drawn wrong on the map");
    go("Play it!"); if (!document.body.classList.contains("atwed")) say("Save is still there on the Play tab"); if (save.gameplay.game !== save.boardgames[2].id) say("the game just saved isn't the one to play");
    for (const g of save.boardgames) { $("options").querySelector(`[data-bqpick="${g.id}"]`)?.click(); if (!$("bqcard").textContent.includes(g.name)) say(`${g.name} can't be picked to play`); $("bqcard").querySelector("[data-bqgo]").click(); if (bq?.title !== g.name || bad($("gmart").innerHTML + $("bqhud").innerHTML)) say(`${g.name} doesn't start`); for (let i = 0; i < 60; i++) { bqIn.press = i % 9 ? "" : "go"; bqStep(1 / 30); } if (bad($("gmart").innerHTML + $("bqhud").innerHTML + $("bqfx").innerHTML)) say(`${g.name} is drawn wrong while it's played`); bqStop(); }
    // Played through: ordinary rules, and then all sorts of mixtures.
    const run = (q, who, level = "normal") => { save.boardgames = []; save.editingBoardgame = -1; save.boardgame = gmTidy({ ...GM_START, gname: "Test", ...q }); save.gameplay.game = 0; save.gameplay.who = who; save.gameplay.level = level; bqStart(); const G = bq; G.blind = true; let i = 0; for (; i < 120000 && !G.over; i++) { const P = G.pl[G.turn]; if (G.type === "race") bqIn.press = "go"; else if (G.type === "snap") bqIn.press = G.match && !G.hold ? "go" : ""; else if (!G.wait && !P.bot) bqIn.press = "at:" + lbAny(bqFree(G)); bqStep(1 / 15); } const what = JSON.stringify(q) + " " + who; if (!G.over) say(`a game never ends: ${what}`); else { if (!$("bqcard").querySelector("[data-bqgo]") || bad($("bqcard").innerHTML)) say(`the end is wrong: ${what}`); if (G.type === "race" && G.turns <= 500 && G.pl[G.winner].pos !== gmLast(G.p)) say("somebody wins without finishing"); if (G.type === "snap" && G.pl.some(P => P.cards < 0)) say("somebody has fewer than no cards"); } return G; };
    for (const type in GM_TYPE) for (const who of ["you,bot,none,none", "you,you,bot,you", "bot,bot,bot,bot"]) run({ type }, who);
    for (let i = 0; i < 40; i++) { const q = {}; for (const k in GM_ROWS) q[k] = lbAny(Object.keys(GM_ROWS[k][1])); q.type = Object.keys(GM_TYPE)[i % 3]; q.sq = gmMix(3); if (q.type === "race" && q.len === "40") q.len = "20"; run(q, lbAny(["you,bot,none,none", "you,bot,you,none", "bot,bot,none,none"]), lbAny(Object.keys(BQ_LEVEL))); }
    if (!save.gameplay.played.race || !save.gameplay.played.snap || !save.gameplay.played.ox) say("games played aren't counted");
    // The computer: tricky never loses at ordinary noughts and crosses, and every twist does what it says.
    for (let i = 0; i < 12; i++) if (run({ type: "ox" }, "you,bot,none,none", "tricky").winner === 0) say("the tricky computer loses at noughts and crosses");
    const set = q => { save.boardgame = gmTidy({ ...GM_START, type: "ox", ...q }); save.gameplay.who = "you,you,none,none"; bqStart(); bq.blind = true; return bq; }; { const G = set({ twist: "drop", grid: "4" }); bqPut(1); if (G.cells[13] !== 0) say("marks don't drop"); } { const G = set({ twist: "vanish" }); for (const [w, i] of [[0, 0], [0, 1], [0, 3], [0, 8]]) { G.turn = w; bqPut(i); } if (G.cells[0] !== -1 || G.cells[8] !== 0) say("old marks don't disappear"); } { const G = set({ twist: "bomb" }); bqPut(0); bqIn.press = "bomb"; bqStep(.01); bqPut(0); if (G.cells[0] !== -1 || G.bomb[1]) say("the bomb doesn't work"); } { const G = set({ goal: "lose" }); for (const i of [0, 3, 1, 4, 2]) bqPut(i); for (let i = 0; i < 90; i++) bqStep(1 / 30); if (G.winner !== 1) say("making a line doesn't lose"); } if (set({ twist: "rocks", grid: "5" }).cells.filter(c => c === 9).length !== 3) say("there aren't enough rocks");
    save.boardgame = { ...GM_START, type: "ox" }; for (const n of ["6", "4"]) { go("Pieces"); $("options").querySelector(`[data-gmset="grid:${n}"]`).click(); if (save.boardgame.row !== n) say(`a line isn't ${n} on a grid of ${n}`); go("Rules"); $("options").querySelector('[data-gmset="row:3"]').click(); if (save.boardgame.row !== "3") say("the line can't be changed"); }
    { const G = set({}); for (const i of [0, 1, 2, 4, 3, 5, 7, 6]) if (!G.wait) bqPut(i); if (!bqStuck(G)) say("it doesn't notice nobody can win"); const H = set({}); bqPut(0); bqPut(1); if (bqStuck(H)) say("it stops too soon"); }
    for (const type in GM_TYPE) { save.boardgame = { ...GM_START, type, spec: "both" }; bqStart(); if (type === "race") bqCard(bq.pl[0], () => {}); flashScan("a board game: " + type); if (type === "race" && !$("bqfx").querySelector(".bqbonus")) say("a bonus card isn't shown"); bqStop(); }
    { save.boardgame = { ...GM_START, sq: "f..m".padEnd(39, ".") }; save.gameplay.who = "you,bot,none,none"; bqStart(); const G = bq, P = G.pl[0]; G.blind = true; let fin = 0; const all = () => { for (let i = 0; i < 400 && !fin; i++) bqStep(1 / 30); }; bqWalk(P, 1, () => bqSquare(P, 0, () => fin++)); all(); if (P.pos !== 4 || P.miss) say("a square sets off the next one when it shouldn't"); P.pos = 0; fin = 0; G.p.chain = "yes"; bqWalk(P, 1, () => bqSquare(P, 0, () => fin++)); all(); if (P.pos !== 4 || P.miss !== 1) say("one square doesn't set off the next"); P.pos = 27; fin = 0; G.p.end = "exact"; bqWalk(P, 5, () => fin++); all(); if (P.pos !== 27) say("the exact number isn't needed"); fin = 0; G.p.end = "bounce"; bqWalk(P, 5, () => fin++); all(); if (P.pos !== 26) say("it doesn't bounce back"); }
    { save.boardgame = { ...GM_START, type: "snap" }; bqStart(); const G = bq; G.blind = true; bqDeal(G); G.pl[0].cards = 5; G.match = false; bqShout(0); if (G.pl[0].cards !== 2 || G.pl[1].cards !== 3) say("shouting wrongly costs nothing"); G.tried = {}; G.match = true; bqShout(0); if (G.pl[0].cards !== 3) say("shouting first doesn't win the pile"); }
    go("Look"); if (bq || $("bqcard").innerHTML || $("bqhud").innerHTML) say("a game carries on after leaving its tab"); for (let i = 0; i < 12; i++) { $("surprise").click(); if (bad($("gmart").innerHTML)) say("Surprise me! makes something broken"); } { const m = mergeSaves?.({ gameplay: { played: { ox: 4 }, won: { ox: 1 } } }, { gameplay: { played: { ox: 2 }, won: { ox: 3 } } }); if (m && (m.gameplay.played.ox !== 4 || m.gameplay.won.ox !== 3)) say("counts from two devices aren't put together"); }
    for (const k of KEYS) save[k] = old[k]; lastBuilding = lb; queue.splice(0); clearTimeout(toastTimer); area = "Town"; tab = ""; render(); if ($("gmart").innerHTML) say("it's still drawn after leaving");
  } catch (e) { problems.push(`the Board Games Shop: ${e.message} ${e.stack?.split("\n")[1]}`); }
  // The Café's food stays where it is when it's served. The Playground: everything on it drawn, coloured and ridden from start to finish, one saved, and
  // Playtime: who's coming, picking somebody up and dropping them on something, pushing them till they fly off, and every game played to its end.
  try {
    const KEYS = ["people", "playgrounds", "playground", "editingPlayground", "playtime", "pets", "feed"], old = Object.fromEntries(KEYS.map(k => [k, structuredClone(save[k])])), lb = lastBuilding, bad = s => /undefined|NaN|Infinity/.test(s), go = (a, t) => { area = a; tab = t; render(); }, tap = q => { const b = $("options").querySelector(q); if (!b) problems.push(`the Playground has no ${q}`); else b.click(); };
    save.people = [{ id: 5, name: "Player", pick: lookOf(DEFAULT, PERSON) }, { id: 6, name: "Two", pick: lookOf(DEFAULT, PERSON) }]; world = "town"; save.feed = "pid:5"; { const at = t => { go("Food", t); return $("dish").style.cssText; }; if (at("Food") !== at("Serve it")) problems.push("the food jumps when it's served"); }
    save.playgrounds = []; save.editingPlayground = -1; save.playground = { ...PG_START }; go("Town", ""); enterBuilding("playground"); if (area !== "Playground" || $("pgart").querySelectorAll("[data-pgspot]").length !== 5) problems.push("the Playground doesn't open");
    for (const t in AREAS.Playground.tabs) { tab = t; render(); if (!$("options").querySelector("button")) problems.push(`the Playground's ${t} tab is empty`); if (bad($("options").innerHTML + $("pgpad").innerHTML)) problems.push(`the Playground's ${t} tab isn't drawn properly`); }
    for (const k in PG_KIND) { const K = PG_KIND[k], arts = new Set(), goes = new Set(); for (const t in K.tw) { const p = { ...PG_START, k2: k, t2: t }, art = pgItem(p, 2); arts.add(art); if (bad(art) || !K.say.length) problems.push(`the ${k} (${t}) isn't drawn properly`); let way = ""; for (let i = 0; i <= 40; i++) { const q = K.step(i / 40, t); way += JSON.stringify(q); if (![q.x, q.y, q.r].every(Number.isFinite) || Math.abs(q.x) > 300 || q.y > 90 || bad(JSON.stringify(q.mv || {}))) { problems.push(`going on the ${k} (${t}) goes wrong at ${i / 40}`); break; } for (const n in q.mv) if (!art.includes(`data-mv="${n}"`) && n !== "b" && !(k === "round" && n === "u") && !(k === "tunnel" && n === "p")) problems.push(`the ${k} (${t}) has no moving ${n}`); } goes.add(way);
        if (k !== "none") for (const s of ["c", "d", "b"]) for (const v in PG_SPOT[s][1]) if (v !== p[s + 2] && pgItem({ ...p, [s + 2]: v }, 2) === art) problems.push(`choosing ${s} ${v} on the ${k} (${t}) changes nothing`); } if (goes.size !== Object.keys(K.tw).length) problems.push(`two kinds of ${k} go the same way`); }
    for (const k in PG_PLACE) { const seen = new Set(Object.keys(PG_PLACE[k][1]).map(v => pgScene({ ...PG_START, [k]: v }).replace(/pgs\d+/g, ""))); if (seen.size !== Object.keys(PG_PLACE[k][1]).length || [...seen].some(bad)) problems.push(`the Playground's ${k} choices aren't all drawn, or two are the same`); }
    go("Playground", "Things to play on"); { const had = save.playground.k0; tap('[data-pgkind="zip"]'); if (pgUsed().length !== 5 || save.playground.k0 !== had) problems.push("a sixth thing gets into the Playground"); tap(`[data-pgkind="${had}"]`); if (save.playground.k0 !== "none" || pgUsed().length !== 4) problems.push("tapping something again doesn't take it out of the Playground"); } tap('[data-pgkind="tramp"]'); tap('[data-pgkind="tramp"]'); tap('[data-pgkind="zip"]'); if (save.playground.k0 !== "tramp" || pgUsed().length !== 5) problems.push("choosing something doesn't put it in the Playground, or nobody tries it");
    { const L = save.playground, k1 = L.k1; tap('[data-pgmove="0:1"]'); if (L.k1 !== "tramp" || L.k0 !== k1) problems.push("things don't move along in the Playground"); tap('[data-pgmove="1:-1"]'); tab = "Colours and extras"; render(); tap('[data-pgsel="0"]'); tap('[data-pgsel="2"]'); tap('[data-pgset="c:green"]'); const g = [0, 1, 2, 3, 4].filter(i => L["c" + i] === "green").join(); if (!g.includes("0") || !g.includes("2") || g.length > 3 && g !== "0,2") problems.push("colouring two things at the Playground colours " + g); tap('[data-pgsel="all"]'); tap('[data-pgset="c:blue"]'); if ([0, 1, 2, 3, 4].some(i => L["c" + i] !== "blue")) problems.push("colouring everything at the Playground misses some"); if (/<g data-mv="b"(?![^>]*display="none")/.test(BUILDING_ART.playground())) problems.push("something's dropping on the see-saw on the map"); tab = "Things to play on"; render(); } tap('[data-pg="t0:moon"]'); for (let i = 0; i < 400 && pgGo[0]; i++) pgTick(.05); if (pgGo[0]) problems.push("a go on something never finishes");
    save.playground.pname = "Test Park"; $("saveBtn").click(); if ($("nameIn").value !== "Test Park") problems.push("saving a playground forgets its name"); $("nameBox").close("ok"); await new Promise(r => setTimeout(r, 30)); if (save.playgrounds[0]?.pick.t0 !== "moon" || save.playground.k0 !== PG_START.k0) problems.push("a playground isn't saved");
    for (let i = 0; i < 8; i++) { pgSurprise(); if (bad($("pgart").innerHTML)) problems.push("the dice makes a broken playground"); } save.playground = { ...PG_START }; save.playtime = {}; save.pets = [{ id: 7, name: "Dog", pick: { ...lookOf(DEFAULT, PETSLOTS), pet: PETS[0] } }];
    const run = (secs, until = () => false) => { for (let i = 0; i < secs * 20 && !until(); i++) pgTick(.05); return until(); }, press = (type, el, x, y) => { const r = $("stage").getBoundingClientRect(), z = r.width / 1720; el.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, clientX: r.left + x * z, clientY: r.top + y * z, pointerId: 78 })); };
    go("Playground", "Who's coming?"); if (pyKids.length !== 2) problems.push("the people saved don't come to the Playground by themselves"); tap('[data-pywho="petid:7"]'); if (pyKids.length !== 3 || !save.playtime.who.includes("petid:7")) problems.push("inviting a pet to the Playground doesn't work"); tap('[data-pywho="pid:6"]'); if (!run(20, () => pyKids.length === 2) || pyKids.some(k => k.key === "pid:6")) problems.push("somebody sent home from the Playground doesn't go");
    go("Playground", "Playtime"); { const k = pyKids[0]; pyStand(k, 99); k.y = 900; pyHome(k); pyPut(k); if (pgGo[4]) pyOffRide(4, true); press("pointerdown", k.el, k.x, 820); press("pointermove", $("stage"), 1548, 640); press("pointerup", $("stage"), 1548, 640); if (pgGo[4]?.kid !== k) problems.push("dropping somebody on the roundabout doesn't put them on it"); for (let i = 0; i < 5; i++) pyRide(4); if (k.do.n !== "fly") problems.push("pushing somebody faster and faster doesn't send them flying"); if (!run(9, () => k.do.n !== "fly")) problems.push("they never come down"); }
    tap("[data-pgall]"); if (!run(15, () => Object.keys(pgGo).length === 2)) problems.push("not everybody plays"); flashScan("the Playground"); tap("[data-pgall]"); if (Object.keys(pgGo).length) problems.push("they don't stop for a rest");
    const same = $("pgart").firstElementChild; for (const n in PY_GAMES) {
      tap(`[data-pygame="${n}"]`); if (pyGame?.n !== n) { problems.push(`the Playground's ${n} doesn't start`); continue; } run(3.5); if (bad($("pgpad").innerHTML)) problems.push(`the Playground's ${n} isn't drawn properly`); flashScan(`the Playground's ${n}`);
      if (n === "hide") { if ($("pycover").className || pyKids.some(k => k.do.n !== "hide")) problems.push("they don't hide"); [...pyGame.things].forEach(p => { pyLook(p); pyLook(p); }); if (!run(6, () => !pyGame)) problems.push("hide and seek doesn't end when everybody's found"); }
      if (n === "ball") { const o = pyGame.ball; pyTap("ball"); run(.3); if (o.z < 40) problems.push("the ball can't be kicked"); }
      if (n === "ice") { if (!run(12, () => pyKids.some(k => k.do.has))) problems.push("nobody gets an ice cream"); else { const k = pyKids.find(q => q.do.has); for (let i = 0; i < 9 && k.do.has; i++) pyTap(null, k); if (k.do.has) problems.push("the ice cream never topples"); } if (!run(60, () => !pyGame)) problems.push("the ice cream van never goes"); }
      if (n === "bubble") { run(1, () => pyKids.some(k => k.do.n === "bubble")); const k = pyKids[0]; if (k.do.n !== "bubble") { pyDo(k, "bubble", { b: pyBlow(k.x, 500, 112, k) }); } pyPop(k.do.b); if (k.do.n !== "fly") problems.push("popping a bubble doesn't let them out"); run(3); }
      if (n === "dance") { const R = [save.records, save.party.record]; save.records = [{ id: 91, name: "Mine", pick: { ...REC_START } }]; save.party.record = 91; render(); if (rec) problems.push("musical statues uses the party's record without being asked"); tap('[data-pyrecord="91"]'); render(); if (rec?.party !== 91 || musicTimer) problems.push("musical statues doesn't play your record"); tap('[data-pyrecord="0"]'); if (rec) problems.push("musical statues doesn't go back to the usual tune"); [save.records, save.party.record] = R; if (!run(6, () => pyKids.every(k => k.do.n === "dance"))) problems.push("not everybody dances"); { const L = save.records, was = save.playtime.record; save.records = [{ id: 5, name: "Check Song", pick: {} }]; save.playtime.record = 0; const go = pyGame.go; pyGame.go = false; const T = pyNext; T(); if (save.playtime.record !== 5) problems.push("the next song button doesn't choose a saved record"); T(); if (save.playtime.record !== 0) problems.push("the next song button doesn't go back to the usual tune"); if (!$("pyhud").querySelector("[data-pynext]")) problems.push("there's no next song button on the stage"); pyGame.go = go; save.records = L; save.playtime.record = was; }
        $("pyhud").querySelector("[data-pymusic]").click(); if (pyKids.some(k => k.do.n !== "statue")) problems.push("they don't freeze when the music stops"); if (!run(15, () => pyKids.some(k => k.do.n !== "statue"))) problems.push("nobody wobbles"); $("pyhud").querySelector("[data-pymusic]").click(); }
      if (pyGame) tap(`[data-pygame="${n}"]`); if (pyGame) problems.push(`the Playground's ${n} doesn't stop`); run(2);
    } if ($("pgart").firstElementChild !== same) problems.push("the Playground starts again when a button's pressed"); if ($("pykids").children.length + Object.keys(pgGo).length !== pyKids.length) problems.push("something's left behind after the Playground's games");
    go("Town", ""); if (pgAll || pyKids.length || Object.keys(pgGo).length) problems.push("they're still playing after you've left the Playground");
    for (const k of KEYS) save[k] = old[k]; lastBuilding = lb; queue.splice(0); clearTimeout(toastTimer); go("Town", "");
  } catch (e) { problems.push(`the Playground: ${e.message} ${e.stack?.split("\n")[1]}`); }
  // The Ice Cream Parlour: every flavour and topping drawn, one saved and eaten to the end, and old ice creams from the Supermarket and Bakery kept.
  {
    const was = JSON.stringify([save.icecreams, save.icecream, save.editingIce, save.people, save.feed]), lb = lastBuilding, tap = q => { const b = $("options").querySelector(q); if (!b) problems.push(`the parlour has no ${q}`); else b.click(); };
    save.icecreams = []; save.editingIce = -1; Object.assign(save.icecream, IC_START); world = "town"; area = "Town"; tab = ""; render(); enterBuilding("ices"); if (area !== "Ices" || !$("iccone")?.querySelector("svg")) problems.push("the Ice Cream Parlour doesn't open");
    for (const t of Object.keys(AREAS.Ices.tabs)) { tab = t; render(); if (!$("options").querySelector("button")) problems.push(`the parlour's ${t} tab is empty`); }
    const plain = s => s.replace(/icc\d+/g, ""), full = { ...IC_START, sauce: "choc" };
    for (const k in IC_START) for (const v in icListOf(k)) for (const stack in IC_STACK) for (const count of ["1", "4", "7"]) { const p = { ...full, stack, count, [k]: v }; if (/undefined|NaN/.test(icArt(p))) problems.push(`an ice cream with ${k} ${v} isn't drawn properly`); if (count === "7" && v !== full[k] && plain(icArt(p)) === plain(icArt({ ...full, stack, count, [k]: full[k] })) && k !== "stack") problems.push(`choosing ${k} ${v} changes nothing`); }
    for (const b in IC_BASE) if (IC_BASE[b].bed && (icBed(full, IC_BASE[b]).includes("NaN") || icArt({ ...full, base: b }, undefined, { left: 0 }).includes(icBed(full, IC_BASE[b])))) problems.push(`the ${b}'s ice cream isn't right, or is still there once it's eaten`);
    for (const v in IC_FLAV) if (!IC_DO[IC_FLAV[v][4]]) problems.push(`the ${v} ice cream doesn't do anything`);
    tab = "Scoops"; render(); tap('[data-ic="count|3"]'); if (icSel !== 3) problems.push("adding a scoop should pick the new one"); tap('[data-icsel="1"]'); tap('[data-ic="s1|lava"]'); if (save.icecream.s1 !== "lava" || icSel !== 2) problems.push("choosing a flavour doesn't move on to the next scoop");
    $("nameIn").value = "Test Melter"; $("nameBox").returnValue = "ok"; $("nameBox").onclose(); const c = save.icecreams[0]; if (save.icecreams.length !== 1 || c.pick.s1 !== "lava" || c.pick.count !== "3") problems.push("saving an ice cream doesn't work"); if (/undefined|NaN/.test(BUILDING_ART.ices())) problems.push("the parlour's sign isn't drawn properly");
    save.people = [{ id: 5, name: "Taster", pick: lookOf(DEFAULT, PERSON) }]; save.feed = "pid:5"; tab = "Eat it!"; render();
    for (const f in IC_DO) { const el = $("icpad").querySelector(".eater"); el.className = "eater icdo-" + f; if (f !== "yum" && !el.getAnimations().length) problems.push(`the ${f} flavour doesn't do anything to anyone`); flashScan(`the ${f} ice cream`); } render();
    { const real = icSoon, run = []; icSoon = (ms, f) => run.push([ms, f]); tap("[data-iceat]"); run.sort((a, b) => a[0] - b[0]); let fewest = 9, crunch = 0; for (const [, f] of run) { f(); const n = $("iccone")?.querySelectorAll("[data-icscoop]").length; if (icEating) fewest = Math.min(fewest, n); if ($("icfx")?.textContent.includes("CRUNCH")) crunch = 1; } icSoon = real; if (fewest !== 0 || !crunch) problems.push("the ice cream isn't all eaten"); if (icEating || $("iccone").querySelectorAll("[data-icscoop]").length !== +save.icecream.count) problems.push("there isn't a fresh ice cream after eating one"); }
    if (SLOTS.food[0].includes("icecream") || DECOR.some(d => d.kind === "icecream")) problems.push("ice creams are still in the Café or the old kiosk is still there");
    if (!ownArt({ ...OWN_START, shape: "sundae" }).includes("circle")) problems.push("an ice cream recipe saved before the parlour opened isn't drawn");
    for (let i = 0; i < 20; i++) { icesSurprise(); if (/undefined|NaN/.test($("iccone").innerHTML)) problems.push("the dice makes a broken ice cream"); }
    icStop(); const W = JSON.parse(was); save.icecreams = W[0]; Object.assign(save.icecream, W[1]); save.editingIce = W[2]; save.people = W[3]; save.feed = W[4]; area = "Town"; tab = ""; lastBuilding = lb; queue.splice(0); clearTimeout(toastTimer); render();
  }
  // The Record Store: every choice drawn, the tune's squares, playing, saving, the wall, the dice and the Party Zone.
  try {
    const was = JSON.stringify([save.records, save.record, save.editingRecord, save.party, save.feed]), lb = lastBuilding; save.records = []; save.editingRecord = -1; Object.assign(save.record, REC_START); world = "town"; area = "Town"; tab = ""; render(); enterBuilding("records");
    if (area !== "Records" || !$("recpad").querySelector(".recdeck")) problems.push("the Record Store doesn't open");
    for (const t of Object.keys(AREAS.Records.tabs)) { tab = t; render(); if (!$("options").querySelector("button")) problems.push(`the Record Store's ${t} tab is empty`); for (const b of [...$("options").querySelectorAll("[data-rec]")]) { $("options").querySelector(`[data-rec="${b.dataset.rec}"]`).click(); const [k, v] = b.dataset.rec.split(":"); if (save.record[k] !== v || /undefined|NaN/.test($("recpad").innerHTML + $("options").innerHTML)) problems.push(`the record with ${k} ${v} isn't right`); } }
    for (const [n, s] of Object.entries(REC_STYLE)) { if (!REC_INS[s.lead] || !REC_INS[s.back] || !REC_BASS[s.bass] || !REC_KITS[s.kit] || !REC_BEAT[s.beat] || s.bl.length !== 16 || s.ch.length !== 16) problems.push(`${s.name} music has something missing`); Object.assign(save.record, REC_START, { style: n }); tab = "Listen"; render(); recPlay(); render(); if (!$("recpad").querySelector(".recfan .chewer").getAnimations().length) problems.push(`nobody dances to ${s.name}`); if (n === "metal" || n === "game") flashScan(`dancing to ${s.name}`); recStop(); }
    for (const [n, B] of Object.entries(REC_BEAT)) if (B.slice(2).some(x => x.length !== 16)) problems.push(`the ${n} beat is the wrong length`); for (const [n, t] of Object.entries(REC_TUNES)) if (!/^[0-8]{16}$/.test(t)) problems.push(`the tune ${n} is the wrong length`);
    // Its files: every speed comes out about a minute long, the .wav is put together right, and the buttons are there.
    for (const style in REC_STYLE) for (const tempo in REC_TEMPO) { const L = { ...REC_START, style, tempo }, s = recBars(L) * 240 / recBpm(L); if (s < 38 || s > 85) problems.push(`a ${tempo} ${style} music file lasts ${s.toFixed(0)} seconds`); }
    if (recWav({ sides: [new Float32Array(10)], SR: 44100 }).size !== 64 || recWav({ sides: [new Float32Array(10), new Float32Array(10)], SR: 44100 }).size !== 84) problems.push("the music file is the wrong size"); if (recFileName('A/B: "C"?', ".wav") !== "AB C.wav" || recFileName("..", ".wav") !== "My record.wav") problems.push("a record's file name isn't safe");
    tab = "Listen"; render(); if ($("options").querySelectorAll("[data-recfile]").length !== 2) problems.push("the Listen tab can't save the music or the cover");
    tab = "Write the tune"; Object.assign(save.record, REC_START); render(); $("options").querySelector('[data-recn="1:6"]').click(); if (save.record.tune[1] !== "6") problems.push("a note doesn't go in the tune"); $("options").querySelector('[data-recn="1:6"]').click(); if (save.record.tune[1] !== "0") problems.push("a note doesn't come out of the tune");
    for (const b of ["dice", "flip", "over"]) { $("options").querySelector(`[data-rectune="${b}"]`).click(); if (!/^[0-8]{16}$/.test(save.record.tune)) problems.push(`the tune's ${b} button breaks it`); } recLight(3); if ($("options").querySelectorAll(".recn.at").length !== 8) problems.push("the place in the tune doesn't light up");
    $("options").querySelector("[data-recplay]").click(); if (!rec || !$("recpad").querySelector(".recspin.on")) problems.push("Play doesn't play the record"); tab = "Style"; render(); if (!rec) problems.push("the music stops when you change tab");
    $("nameIn").value = "Test Tune"; $("nameBox").returnValue = "ok"; $("nameBox").onclose(); const r = save.records[0]; if (save.records.length !== 1 || !$("gallery").querySelector(".reccover") || !BUILDING_ART.records().includes("TEST TUNE")) problems.push("saving a record doesn't work"); if (rec) problems.push("the old record goes on playing after it's saved");
    save.records.push({ id: 77, name: "Other", pick: { ...REC_START, style: "jazz" } }); render(); $("recpad").querySelector('[data-recload="77"]').click(); if (save.record.style !== "jazz" || save.editingRecord !== 1 || !rec) problems.push("a record on the wall doesn't play");
    for (let i = 0; i < 20; i++) { recSurprise(); if (/undefined|NaN/.test($("recpad").innerHTML)) problems.push("the dice makes a broken record"); } $("areas").querySelector("[data-town]").click(); if (rec) problems.push("the music goes on after leaving the Record Store");
    area = "Party"; tab = Object.keys(AREAS.Party.tabs).find(t => AREAS.Party.tabs[t] === "pfx"); save.party.fx = []; render(); $("options").querySelector('[data-precord="77"]').click(); if (rec?.party !== 77 || !partyOn("music")) problems.push("your record doesn't play at the party"); $("options").querySelector('[data-pfx="music"]').click(); if (rec) problems.push("the party's music doesn't switch off");
    { const [a, b, c, d, f] = JSON.parse(was); save.records = a; Object.assign(save.record, b); save.editingRecord = c; save.party = d; save.feed = f; } area = "Town"; tab = ""; lastBuilding = lb; queue.splice(0); clearTimeout(toastTimer); render();
  } catch (e) { problems.push(`record store: ${e.message} ${(e.stack || "").split("\n")[1] || ""}`); }
  // With a controller, the last row of every tab scrolls fully into view, with room for its glow.
  try {
    const lb = lastBuilding, real = Element.prototype.scrollIntoView, hr = save.homeRoom; Element.prototype.scrollIntoView = function (o) { real.call(this, { ...o, behavior: "instant" }); };
    try { for (const a of Object.keys(AREAS)) if (!["Town", "Maze"].includes(a)) for (const t of Object.keys(AREAS[a].tabs)) { area = a; tab = t; render(); scrollTo(0, 0);
      const low = [...$("options").querySelectorAll("button:not([disabled])")].filter(b => b.offsetParent).map(b => [b.getBoundingClientRect().bottom, b]).sort((p, q) => q[0] - p[0])[0]?.[1]; if (!low) continue;
      padShow(low); if (low.getBoundingClientRect().bottom > innerHeight - 16) problems.push(`the bottom row of ${a}, ${t} isn't fully in view with a controller`); } }
    finally { Element.prototype.scrollIntoView = real; padShow(null); save.homeRoom = hr; area = "Town"; tab = ""; lastBuilding = lb; queue.splice(0); clearTimeout(toastTimer); render(); scrollTo(0, 0); }
  } catch (e) { problems.push(`bottom rows: ${e.message}`); }
  // The Toy Shop: every part on every toy, every trick, and toys saved on the shelf, on the map and changed.
  try {
    const was = JSON.stringify([save.toys, save.toy, save.editingToy]), lb = lastBuilding; save.toys = []; save.editingToy = -1; Object.assign(save.toy, TOY_START); world = "town"; area = "Town"; tab = ""; render();
    enterBuilding("toys"); if (area !== "Toys" || !$("toyrig")?.querySelector("svg")) problems.push("the Toy Shop doesn't open with a toy on the counter");
    for (const t of Object.keys(AREAS.Toys.tabs)) { tab = t; render(); if (!$("options").querySelector("button")) problems.push(`the Toy Shop's ${t} tab is empty`); }
    for (const toy in TOYS) for (const k in TOY_ROWS) if (k !== "toy") for (const v in TOY_ROWS[k][1]) { const a = toyArt({ ...TOY_START, toy, [k]: v, b: k === "a" ? "gold" : TOY_START.b }); if (/undefined|NaN/.test(a)) problems.push(`the ${TOYS[toy].name} with ${k} ${v} isn't drawn properly`); }
    for (const toy in TOYS) { const T = TOYS[toy]; if (!T.key || !T.pack || !T.cape || !(T.side ? T.ridge && T.wing : T.spikes) || !T.tent || !T.box) problems.push(`the ${T.name} doesn't say where its extras go`); }
    if (/M200,88 V64/.test(toyArt({ ...TOY_START, toy: "robot", top: "crown" })) || !/V64/.test(toyArt({ ...TOY_START, toy: "robot", top: "none" }))) problems.push("the robot's aerial pokes through what's on its head");
    if (toyDoes("walk", "car").name !== "Drives" || toyDoes("walk", "teddy").name !== "Walks") problems.push("a car walks instead of driving");
    if (!(TOYS.car.mouth[0] > TOYS.car.mid[0] && TOYS.car.pack[0] < TOYS.car.mid[0])) problems.push("the car doesn't face the way it drives off");
    for (const v in TOY_DOES) { save.toy.does = v; toyPlay(); flashScan(`the toy trick ${v}`); if (!$("toyrig").classList.contains("td-" + v) || !$("toysay").textContent) problems.push(`the toy doesn't ${TOY_DOES[v].name.toLowerCase()}`); }
    tab = "Colours"; render(); if ($("toyrig").className) problems.push("a redraw doesn't stop the toy playing");
    const keep = name => { $("nameIn").value = name; $("nameBox").returnValue = "ok"; $("nameBox").onclose(); };
    Object.assign(save.toy, { toy: "dino", a: "green" }); tab = "Make a toy"; render(); if (getComputedStyle($("saveBtn")).display === "none" || !$("newBtn").textContent.includes("toy")) problems.push("the Toy Shop has no Save and New like the other buildings"); keep("Rexy");
    if (save.toys.length !== 1 || save.toys[0].pick.a !== "green" || !$("toypad").querySelector(".toyshelf") || !$("gallery").querySelector(".icpic svg")) problems.push("a saved toy isn't on the shelf and among the toys under the stage");
    if (save.editingToy !== -1 || save.toy.toy !== TOY_START.toy) problems.push("saving a toy doesn't go on to a new one");
    if (!BUILDING_ART.toys().includes("#3fae5a")) problems.push("the Toy Shop's window doesn't show the newest toy");
    $("toypad").querySelector("[data-toyload]").click(); if (save.toy.toy !== "dino" || save.editingToy !== 0) problems.push("tapping a toy on the shelf doesn't bring it back");
    tab = "Colours"; render(); $("options").querySelector('[data-toy="a:red"]').click(); keep("Rexy"); if (save.toys.length !== 1 || save.toys[0].pick.a !== "red") problems.push("changing a saved toy makes a copy instead");
    { const old = toysMoved({ toyshop: { toy: { ...TOY_START, name: "x" }, toys: [{ id: 4, name: "Old Ted", look: { ...TOY_START, a: "blue", name: "Old Ted" } }], editing: 4 } }); if (old.toyshop || old.toys[0]?.name !== "Old Ted" || old.toys[0].pick.a !== "blue" || "name" in old.toys[0].pick || old.editingToy !== 0) problems.push("toys from before aren't kept"); }
    for (let i = 0; i < 20; i++) { toySurprise(); if (/undefined|NaN/.test($("toyrig").innerHTML) || save.toy.a === save.toy.b) problems.push("the dice makes a broken toy"); }
    $("areas").querySelector("[data-town]").click(); if (area !== "Town" || toyTimers.length) problems.push("leaving the Toy Shop doesn't stop the toy");
    { const [a, b, d] = JSON.parse(was); save.toys = a; Object.assign(save.toy, b); save.editingToy = d; } lastBuilding = lb; queue.splice(0); clearTimeout(toastTimer); render();
  } catch (e) { problems.push(`toy shop: ${e.message} ${(e.stack || "").split("\n")[1] || ""}`); }
  // The Jolly Man quest: the Toy Shop's secret door, the North Pole, Santa's Grotto, the Workshop's game and the Reindeer Barn.
  try {
    const was = { castle: save.castle, people: save.people, editing: save.editing, pets: save.pets, grotto: save.grotto, workshop: save.workshop, reindeer: save.reindeer, pick: { ...save.pick } }, lb = lastBuilding;
    save.castle = { done: {}, gold: 0, lairBest: 0, goblinBest: 0 }; save.people = [{ name: "Holly", id: 81, pick: lookOf(DEFAULT, PERSON) }]; save.pets = [{ name: "Pip", id: 82, pick: { pet: PETS[0], pcolour: "natural", psize: "normal" } }]; save.editing = 0;
    save.grotto = { look: { ...GR_START }, court: [] }; save.workshop = { ...EW_START, best: {} }; save.reindeer = { sel: 0, deer: Array.from({ length: 9 }, (_, i) => rdStart(i)) };
    if (valuesIn("Castle", "weapon").includes("candy")) problems.push("the Candy Cane Sword shows before it's won");
    world = "town"; area = "Town"; render(); enterBuilding("toys");
    if (AREAS.Toys.tabs["Travel to the North Pole"]) problems.push("the Toy Shop's North Pole tab shows with no quest on");
    toCastle(); $("options").querySelector('[data-vow="jolly"]').click();
    drawTown(); if ($("townmap").querySelector("[data-b=portal]")) problems.push("the Dark Portal shows during the Jolly Man quest");
    if (quest?.q !== "jolly" || questBuildings().length) problems.push("vowing to find the Jolly Man should put nothing new on the map");
    world = "town"; area = "Town"; render(); enterBuilding("toys"); tab = "Travel to the North Pole"; render();
    const go = $("options").querySelector("[data-polego]"); if (!go) problems.push("the Toy Shop has no Travel to the North Pole tab on the quest");
    go?.click(); if (world !== "pole" || area !== "Town" || !$("town").classList.contains("inpole")) problems.push("Travel to the North Pole doesn't go to the North Pole");
    if (/undefined|NaN/.test($("townmap").innerHTML)) problems.push("the North Pole isn't drawn properly");
    if ($("townmap").querySelectorAll("[data-b]").length !== POLE_BUILDINGS.length) problems.push("the North Pole should show its three buildings and the way home");
    if (POLE_BUILDINGS.some(b => b.area && document.querySelector(".townhint").textContent.includes(b.name))) problems.push("the North Pole's message names a building");
    for (const el of $("townmap").querySelectorAll("[data-sp]")) spaceTap(el.dataset.sp); $("mapbox")?.close();
    for (const b of POLE_BUILDINGS.filter(b => b.area)) { world = "pole"; area = "Town"; render(); enterBuilding(b.id); if (area !== b.area) problems.push(`tapping the ${b.name} doesn't go in`); for (const t of Object.keys(AREAS[b.area].tabs)) { tab = t; render(); }
      if (!$("areas").querySelector("[data-town]")?.textContent.includes("North Pole")) problems.push(`the ${b.name}'s way out doesn't say North Pole`);
      $("areas").querySelector("[data-town]").click(); if (world !== "pole" || area !== "Town") problems.push(`leaving the ${b.name} doesn't go back to the North Pole`); }
    if (!quest?.explored) problems.push("meeting Santa doesn't explore the Jolly Man quest");
    enterBuilding("poledoor"); if (world !== "town" || area !== "Toys") problems.push("the red door doesn't lead back to the Toy Shop");
    toCastle(); $("options").querySelector("[data-qdone]")?.click(); if ($("askBox")?.open) $("askBox").close();
    if (quest || !valuesIn("Castle", "weapon").includes("candy")) problems.push("finding the Jolly Man doesn't give the Candy Cane Sword");
    if (/undefined|NaN/.test(personArt({ ...DEFAULT, weapon: "candy" }))) problems.push("the Candy Cane Sword isn't drawn properly");
    if (AREAS.Toys.tabs["Travel to the North Pole"]) problems.push("the Toy Shop's North Pole tab stays after the quest");
    // Santa's Grotto: every choice draws, courtiers of every kind kneel and bow.
    world = "pole"; area = "Grotto"; tab = "The Palace"; render();
    for (const k in GR_ROWS) for (const v in GR_ROWS[k][1]) { const a = grRoom({ ...GR_START, [k]: v }); if (/undefined|NaN/.test(a)) problems.push(`the Grotto with ${k} ${v} isn't drawn properly`); }
    tab = "Courtiers"; render(); $("options").querySelector('[data-grwho="pid:81"]')?.click(); $("options").querySelector('[data-grwho="petid:82"]')?.click();
    if ($("grottopad").querySelectorAll(".grc").length !== 2 || /undefined|NaN/.test($("grottopad").innerHTML)) problems.push("the courtiers don't kneel before Santa");
    { const svg = $("grottopad").querySelector("svg"); if (svg.querySelector("#grsanta").parentNode.lastElementChild?.id !== "grhand") problems.push("Santa's hand and what he holds should be drawn over his throne"); }
    if (GR_HAT.emperor || GR_HELD.fan || GR_DECO.screens) problems.push("the Grotto still has the emperor's crown, the fan or the screens");
    $("options").querySelector("[data-grbow]").click(); if (!$("grottopad").classList.contains("grbowing")) problems.push("Kowtow! doesn't make them bow");
    for (let i = 0; i < 9; i++) save.grotto.court.push("pid:81"); render(); if ($("grottopad").querySelectorAll(".grc").length > GR_MAX) problems.push("too many courtiers");
    grottoSurprise(); if (/undefined|NaN/.test($("grottopad").innerHTML)) problems.push("the Grotto's dice makes a broken room");
    // The Workshop: a perfect shift, wrong paper, a toy missed, a controller, and leaving.
    area = "Workshop"; tab = "Wrap presents"; save.workshop.length = "short"; render(); $("options").querySelector("[data-ewgo]").click();
    if (!ewLive() || !$("ewpad").classList.contains("ewlive")) problems.push("Start the shift doesn't start it");
    let wrong = false;
    for (let i = 0; i < 6000 && !ew.over; i++) { ewStep(.02); const o = ew.items.find(o => o.wrapped == null && Math.abs(o.x - EW_AT) < 10);
      if (o && o.id === 2 && !ew.missed) continue;
      if (o && o.id === 3 && !wrong) { wrong = true; ewWrap((o.want + 1) % 4); continue; }
      if (o) ewWrap(o.want); }
    if (!ew?.over || ew.done !== 10 || ew.perfect !== 9 || ew.missed < 1) problems.push(`a shift should end with 10 presents, 9 perfect and one round again (${ew?.done}, ${ew?.perfect}, ${ew?.missed})`);
    if (save.workshop.best.short !== 9 || !$("ewmsg").querySelector("[data-ewgo]")) problems.push("the end of a shift doesn't keep the record or offer another");
    if (!$("ewmsg").querySelector("[data-ewgo]").disabled) problems.push("Another shift can be tapped by accident straight away");
    { const keepPad = { ...padSet }; Object.assign(padSet, { on: true, swap: false }); ewStart(); const n = toyN; for (let i = 0; i < 400 && !ew.items.some(o => Math.abs(o.x - EW_AT) < 10); i++) ewStep(.02);
      const o = ew.items.find(o => Math.abs(o.x - EW_AT) < 20), P = k => ({ buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: i === PAD_B[k] })), axes: [0, 0, 0, 0] });
      padTick(P("x")); padTick(P("none")); if (!o || o.wrapped !== 2) problems.push("a controller's X doesn't wrap in snowflake paper"); Object.assign(padSet, keepPad); }
    tab = "Workshop"; render(); if (!ewLive()) problems.push("changing tab stops the shift");
    ewStop(true); render(); if ($("ewmsg").textContent.trim() || $("ewitems").querySelectorAll(".ewslide").length < 3) problems.push("the Workshop tab should show toys going along the belt, with nothing in the way");
    for (const k in EW_ROWS) for (const v in EW_ROWS[k][1]) { $("options").querySelector(`[data-ew="${k}:${v}"]`).click(); if (/undefined|NaN/.test($("ewpad").innerHTML)) problems.push(`the Workshop with ${k} ${v} isn't drawn properly`); }
    if (ew) problems.push("changing the Workshop doesn't stop the shift");
    tab = "Wrap presents"; render(); ewStart(); $("areas").querySelector("[data-town]").click(); if (ew) problems.push("leaving the Workshop doesn't stop the shift");
    // The Reindeer Barn: every choice on every reindeer, every power, names.
    enterBuilding("barn"); if (area !== "Barn" || $("rdpad").querySelectorAll(".rdstall").length !== 9) problems.push("the Reindeer Barn should have nine stalls");
    if (save.reindeer.deer[8].nose !== "red" || save.reindeer.deer[8].name !== "Rudolph") problems.push("the ninth reindeer should be Rudolph, with a red nose");
    if (save.reindeer.deer.some((D, i) => D.power !== (i === 8 ? "glow" : "none")) || RD_POWER.fly) problems.push("only Rudolph should start with a power, and flying isn't one (they all fly)");
    tab = "Powers"; render(); $("options").querySelector('[data-rd="power:none"]').click(); if (getComputedStyle($("rdrig")).animationName !== "tdfly") problems.push("a reindeer with no power doesn't fly when it shows off"); rdStop();
    for (const k in RD_ROWS) for (const v in RD_ROWS[k][1]) { const a = rdArt({ ...rdStart(0), [k]: v }); if (/undefined|NaN/.test(a)) problems.push(`a reindeer with ${k} ${v} isn't drawn properly`); }
    $("rdpad").querySelector('[data-rdpick="4"]').click(); if (save.reindeer.sel !== 4 || !$("nametag").textContent.includes("Comet")) problems.push("tapping a stall doesn't pick that reindeer");
    tab = "Powers"; render(); for (const v in RD_POWER) { $("options").querySelector(`[data-rd="power:${v}"]`).click(); if ($("rdpad").className !== "rp-" + v || !$("rdsay").textContent) problems.push(`the ${RD_POWER[v].name} power doesn't show off`); }
    $("options").querySelector("[data-rdroll]").click(); const nm = save.reindeer.deer[4].name; if (nm === "Comet" || save.reindeer.deer.filter(d => d.name === nm).length > 1) problems.push("the dice doesn't give a reindeer a new name");
    if (!POLE_BUILDING_ART.barn().includes("<svg")) problems.push("the barn on the map doesn't show the chosen reindeer");
    barnSurprise(); if (/undefined|NaN/.test($("rdpad").innerHTML)) problems.push("the Barn's dice makes a broken reindeer");
    $("areas").querySelector("[data-town]").click(); rdStop();
    Object.assign(save, was); save.pick = was.pick; quest = null; world = "town"; lastBuilding = lb; area = "Town"; tab = ""; queue.splice(0); clearTimeout(toastTimer); render();
  } catch (e) { problems.push(`north pole: ${e.message} ${(e.stack || "").split("\n")[1] || ""}`); }
  // The Bakery: every recipe bakes from its own ingredients, epics wait for theirs, and the Spitooty from start to last bite.
  try {
    const was = save.bakery, lb = lastBuilding; save.bakery = { n: {}, r: -1, own: [] }; world = "town"; area = "Town"; tab = ""; render();
    enterBuilding("bakery"); if (area !== "Bakery" || tab !== "Recipes") problems.push("the Bakery doesn't open on its recipes");
    const all = BAKE_ZONES.flatMap(z => z[1]); for (const k of all) if (!ING_ART[k] && !ING_EMOJI[k]) problems.push(`no picture of ${k}`);
    BAKES.forEach((b, i) => { if (b.need.some(k => !all.includes(k)) || b.first.some(f => bakeNo(f) < 0)) problems.push(`${b.name} needs something that isn't there`); if (BAKES.some((c, j) => j > i && sameMix(b.need, c.need))) problems.push(`${b.name} has the same ingredients as another recipe`); });
    tab = "Bake"; render(); $("options").querySelector('[data-ing="milk"]').click(); $("options").querySelector('[data-ing="lemons"]').click(); if (bk.bowl.length !== 2) problems.push("ingredients don't go in the bowl");
    bkBake(); bkFinish(bowlMakes()); if (bk.done !== "mush" || Object.keys(save.bakery.n).length) problems.push("milk and lemons should make mush");
    bk.done = null; bk.bowl = [...BAKES[SPIT].need]; bkBake(); if (bk.busy || baked(SPIT) || !bk.say.includes("Waffles")) problems.push("the Spitooty can be baked without its Waffles");
    const cake = BUILDING_ART.bakery();
    BAKES.forEach((b, i) => { if (i === SPIT) return; save.bakery.r = i; bk.done = null; bk.bowl = []; render(); for (const k of b.need) $("options").querySelector(`[data-ing="${k}"]`).click(); bkBake(); if (bk.busy !== "mix") problems.push(`${b.name} won't bake`); bkFinish(bowlMakes()); if (bk.done !== i || baked(i) !== 1) problems.push(`${b.name} came out wrong`); for (let n = 0; n < 4; n++) $("bakerypad").querySelector("[data-bite]")?.click(); if (bk.bites !== 4 || $("bakerypad").querySelector("[data-bite]") || !$("bakerypad").querySelector("[data-again]")) problems.push(`${b.name} can't be eaten`); });
    save.bakery.r = SPIT; bk.done = null; bk.bowl = []; render(); for (const k of BAKES[SPIT].need) bkAdd(k); bkBake(); if (bk.busy !== "stir") problems.push("the Spitooty doesn't need stirring");
    for (let i = 0; i < STIRS; i++) $("bakerypad").querySelector("[data-stir]").click(); if (bk.busy !== "oven") problems.push("stirring doesn't put the Spitooty in the oven");
    bkFinish(SPIT); bkParty(); flashScan("the Spitooty party"); if (bk.done !== SPIT || bakeStars() !== BAKES.reduce((a, b) => a + BAKE_LEVELS[b.level][1], 0)) problems.push("the Spitooty isn't baked");
    for (let i = 0; i < SPIT_BITES; i++) $("bakerypad").querySelector("[data-bite]").click(); if (!$("bakerypad").querySelector("[data-again]")) problems.push("the Spitooty can't be finished");
    const spitRoof = BUILDING_ART.bakery(); if (spitRoof === cake) problems.push("the Bakery's roof doesn't get its Spitooty");
    bkGo("My Bakery"); $("options").querySelector('[data-bkshow="roof:20"]').click(); $("options").querySelector('[data-bkshow="wall:4"]').click(); if (BUILDING_ART.bakery() === spitRoof || !$("bakerypad").querySelector(".bkframe.mine")) problems.push("a recipe can't go on the Bakery's roof or wall");
    $("options").querySelector('[data-bkshow="roof:cupcake"]').click(); if (BUILDING_ART.bakery() !== cake) problems.push("the Bakery's cupcake can't go back on the roof");
    for (const t of Object.keys(AREAS.Bakery.tabs)) { tab = t; render(); if (/undefined|NaN/.test($("options").innerHTML + $("bakerypad").innerHTML)) problems.push(`the Bakery's ${t} tab isn't drawn properly`); }
    // Your own recipes: make one, be told when it's another recipe, bake it, and turn mush into one.
    for (const [k, L] of [["shape", OWN_SHAPE], ["col", OWN_COL], ["ice", OWN_COL], ["top", OWN_TOP]]) for (const v in L) if (/undefined|NaN/.test(ownArt({ ...OWN_START, [k]: v }))) problems.push(`own bake ${k} ${v} isn't drawn properly`);
    const stars = bakeStars(), tap = q => $("options").querySelector(q).click(); bk.done = null; bk.bites = 0; bkGo("Recipes"); tap("[data-ownnew]"); if (tab !== "Create a recipe") problems.push("there's no way to create a recipe");
    for (const k of BAKES[0].need) tap(`[data-owning="${k}"]`); bk.own.name = "<Test> Cake"; tap("[data-ownsave]"); if (save.bakery.own.length || !bk.say.includes(BAKES[0].name)) problems.push("a recipe that's already in the book can be saved as your own");
    tap('[data-owning="gummies"]'); tap('[data-ownset="shape:volcano"]'); tap('[data-ownset="top:fire"]'); tap("[data-ownsave]");
    const mine = save.bakery.own[0]; if (!mine || mine.shape !== "volcano" || mine.need.length !== 5 || tab !== "Bake" || save.bakery.r !== mine.id) problems.push("your own recipe isn't saved");
    else { for (const k of mine.need) tap(`[data-ing="${k}"]`); bkBake(); bkFinish(bowlMakes()); if (bk.done !== mine.id || baked(mine.id) !== 1 || bakeStars() !== stars) problems.push("your own recipe doesn't bake");
      if (!$("bakerypad").querySelector(".bkdish .own") || $("bakerypad").querySelector("test")) problems.push("your own bake isn't drawn properly"); bkGo("Recipes"); if ($("options").querySelectorAll("[data-ownx]").length !== 1) problems.push("your own recipe isn't in the book"); tap("[data-owne]"); if (bk.own.id !== mine.id) problems.push("your own recipe can't be changed"); tap("[data-ownsave]"); if (save.bakery.own.length !== 1) problems.push("changing your own recipe makes another"); }
    save.bakery.r = -1; bk.done = null; bk.bowl = ["milk", "lemons"]; bkBake(); bkFinish(bowlMakes()); $("bakerypad").querySelector("[data-ownmush]").click(); if (tab !== "Create a recipe" || bk.own.need.length !== 2) problems.push("mush can't be made into a recipe"); ownRandom(); if (bk.own.need.length < 3 || !bk.own.name) problems.push("the dice doesn't make up a recipe");
    area = "Town"; tab = ""; render(); if (bk.bowl.length || bk.done !== null || bk.timers.length) problems.push("leaving the Bakery doesn't clear up"); save.bakery = was; lastBuilding = lb; render();
    // Quick taps on the map: the newest words take over at once, and nothing old is left waiting.
    queue.splice(0); clearTimeout(toastTimer); tapDecor("s-beach"); tapDecor("s-maple"); tapDecor("s-marsh"); if (queue.length !== 1 || !$("toast").textContent.includes("Boggy Marsh")) problems.push("quick taps on the map leave old messages waiting");
    toast("Important!"); tapDecor("s-beach"); if (queue.length !== 2 || queue[1][0] !== "Important!") problems.push("a tap on the map loses another message");
    queue.splice(0); clearTimeout(toastTimer);
  } catch (e) { problems.push(`bakery: ${e.message} ${(e.stack || "").split("\n")[1] || ""}`); }
  // Armour: helmets cover the ears, weapons and shields are in front of everything, and dragon scales come in every colour.
  { const ear = '<circle cx="194" cy="226" r="22"', all = { ...DEFAULT, helm: "knight", weapon: "hammer", cshield: "kite", chest: "plate" }, art = personArt(all), at = art.indexOf('class="pfront"');
    if (!personArt(DEFAULT).includes(ear)) problems.push("the ears have gone");
    for (const p of [DEFAULT, all]) for (const k of DRESS_PLACES) if (personArt(p).split(`<!--@${k}-->`).length !== 2) problems.push(`personArt has no one place for ${k}`);
    { const base = personArt(DEFAULT), seen = { [base.replace(/p\d+\w*/g, "")]: "nothing" };   // every costume and new thing to wear shows, and looks different from the rest
      for (const k of ["suit", "topper", "gloves", "emblem", "back", "held", "extra", "shoes"]) for (const v of SLOTS[k][0].slice(1)) { const a = personArt({ ...DEFAULT, [k]: v }), b = a.replace(/p\d+\w*/g, "");
        if (/undefined|NaN/.test(a)) problems.push(`${k}:${v} isn't drawn properly`); if (seen[b]) problems.push(`${k}:${v} looks the same as ${seen[b]}`); seen[b] = `${k}:${v}`; }
      for (const v of SLOTS.suit[0].slice(1)) if (personArt({ ...DEFAULT, suit: v, suitc: "red" }) === personArt({ ...DEFAULT, suit: v, suitc: "blue" })) problems.push(`the ${v} suit ignores its colour`); }
    { const a = personArt({ ...DEFAULT, legs: "skirt", shoes: "wellies" }); if (a.indexOf("M216,494 L384,494") < a.indexOf("M228,690 L230,588")) problems.push("tall boots are drawn over a skirt"); }
    if (personArt({ ...DEFAULT, hair: "mohawk", hat: "crown" }).includes(HAIR.mohawk.front)) problems.push("a mohawk pokes through the crown");
    for (const t in TOYS) if (/undefined|NaN/.test(["wings", "spikes"].map(back => toyArt({ ...TOY_START, toy: t, back })).join(""))) problems.push(`the ${t}'s wings or spikes aren't drawn properly`);
    if (!toyArt({ ...TOY_START, a: "black" }).includes("toyrim") || toyArt({ ...TOY_START, a: "yellow" }).includes("toyrim")) problems.push("a dark toy's eyes need a pale edge, and a pale toy's don't"); for (const v of SLOTS.helm[0].slice(1)) if (personArt({ ...DEFAULT, helm: v }).includes(ear)) problems.push(`ears stick out of the ${v} helmet`);
    if (at < art.lastIndexOf(armourArt(all, "x").head.slice(0, 60)) || at < 0) problems.push("weapons and shields aren't in front of the helmet");
    if (new Set(SLOTS.scalec[0].map(v => personArt({ ...DEFAULT, chest: "dragon", scalec: v }).replace(/p\d+/g, ""))).size !== SLOTS.scalec[0].length) problems.push("the dragon scales' colours don't show"); }
  // Hats, helmets and space helmets cut away the hair they cover; crowns and ears don't.
  for (const [k, v, want] of [["hat", "cap", 1], ["hat", "tophat", 1], ["hat", "crown", 0], ["hat", "none", 0], ...SLOTS.helm[0].slice(1).map(v => ["helm", v, 1])]) if (personArt({ ...DEFAULT, hair: "long", [k]: v }).includes('class="phair" clip-path') !== !!want) problems.push(`hair and the ${v}: wrong`);
  // The quests' clearings: clear of buildings, roads and hiding places.
  for (const b of QUEST_BUILDINGS) { const [w, h] = QUEST_SIZE[b.id];
    for (const [n, x, y, w2, h2] of [...BUILDINGS.map(b => [b.name, b.x, b.y, BSHAPE[b.id][0], -BSHAPE[b.id][3]]), ...DECOR.map(d => [d.id, d.x, d.y, ...DECOR_SIZE[d.kind]]), ...SPOTS.map(([x, y]) => [`the hiding place at ${x}, ${y}`, x, y, 40, 60])]) if (Math.abs(b.x - x) < w + w2 - 10 && b.y > y - h2 + 10 && y > b.y - h + 10) problems.push(`on the map, the ${b.name} and ${n} overlap`);
    if (townLayout().roads.some(r => near(b.x, b.y, r.at, r.w / 2 + 20) || near(b.x - w, b.y, r.at, r.w / 2) || near(b.x + w, b.y, r.at, r.w / 2))) problems.push(`the ${b.name} stands on a road`); }
  // A battle in the arena: both fighters drawn, every power used both ways, the loser falls over, and leaving ends it.
  area = "Hero"; tab = "Battle"; save.battle = { me: 11, foe: "random" }; render();
  if ($("battle").querySelectorAll(".fighter").length !== 2) problems.push("the battle arena doesn't show two fighters");
  try {
    save.powersWon = 0;
    startBattle(); stopBattle(); startBattle(); battleTimers.forEach(clearTimeout); battleTimers = [];
    const won = POWERS.filter(p => p.unlock).length;
    if ($("options").querySelectorAll(".spell.locked").length !== won) problems.push(`the arena should show ${won} locked powers before any win`);
    for (const p of POWERS) if (BATTLE_POWERS[p.id].dmg) { fight.safe = [0, 0]; battleImpact(0, p.id); battleImpact(1, p.id); fight.hp = [100, 100]; fight.over = null; }
    for (const p of POWERS) for (const a of [0, 1]) { fight.ready = 0; usePower(a, p.id); flashScan(`the arena's ${p.name}`); battleTimers.forEach(clearTimeout); battleTimers = []; fight.safe = [0, 0]; }
    for (let n = 0; n < 40 && fight.over == null; n++) battleImpact(0, "laser");
    if (fight.over !== 1) problems.push("the computer's fighter can't be beaten");
    if (!$("fighter1").classList.contains("down")) problems.push("the beaten fighter doesn't fall over");
    battleTimers.forEach(clearTimeout); battleTimers = [];
    render(); if (!$("battle").querySelector(".winner")) problems.push("nobody is shown as the winner");
    if (!$("battle").querySelector(".btrophy")) problems.push("the winner gets no trophy");
    if (save.powersWon !== 1 || !$("options").querySelector(".newpower")) problems.push("winning doesn't unlock the first new power");
    tab = "Powers"; render();
    if ($("options").querySelectorAll(".spell.locked").length !== won - 1) problems.push("the Powers tab doesn't show the unlocked power as open");
    // Healing works only twice a fight, and the computer winning gives nobody a trophy.
    save.powersWon = 6; tab = "Battle"; startBattle(); battleTimers.forEach(clearTimeout); battleTimers = [];
    fight.hp[0] = 10; for (let n = 0; n < 3; n++) { fight.ready = 0; usePower(0, "heal"); }
    if (fight.hp[0] !== 60) problems.push(`healing three times should give 50 health back, not ${fight.hp[0] - 10}`);
    const before = JSON.stringify(winsOf());
    for (let n = 0; n < 40 && fight.over == null; n++) battleImpact(1, "laser");
    battleTimers.forEach(clearTimeout); battleTimers = []; render();
    if (fight.over !== 0 || JSON.stringify(winsOf()) !== before || $("battle").querySelector(".btrophy")) problems.push("the computer's hero shouldn't win a trophy");
    tab = "Suit"; render(); if (fight) problems.push("leaving the arena doesn't end the fight");
  } catch (e) { problems.push(`battle: ${e.message}`); }
  stopBattle();
  // Whatever somebody's wearing, every choice in the tower looks different on its button, and picking one shows on the stage.
  try {
    const keep = { ...save.pick }; area = "Wizard"; tab = "Magic look";
    for (const extra of ["none", "mask", "visor", "sunglasses"]) for (const helm of SLOTS.helm[0]) {
      Object.assign(save.pick, { extra, helm, hair: "none", eyes: "black_large" });
      for (const k of ["skin", "eyes", "mouth", "hairc"]) { const vs = valuesIn("Wizard", k), pics = new Set(vs.map(v => personThumb(k, v).replace(/p\d+/g, ""))); if (pics.size !== vs.length) problems.push(`the tower's choices of ${k} look the same with ${extra} and ${helm}`); }
      pick("eyes", "star"); if (worn(save.pick).extra !== "none" || worn(save.pick).helm !== "none" || worn(save.pick).eyes !== "star") problems.push("something still hides the magic eyes");
    }
    { // The title screen never shows a blank new person when somebody is saved: Save goes straight on to a new one.
      const was = JSON.stringify([save.pick, save.people, save.editing, save.star]), fresh = lookOf(DEFAULT, PERSON); save.people = [{ id: 71, name: "A", pick: { ...fresh, hat: "wizard" } }, { id: 72, name: "B", pick: { ...fresh, hat: "bunny" } }]; save.editing = -1; Object.assign(save.pick, fresh); save.star = {};
      const a = titleLook().hat; save.star = { people: 72 }; const b = titleLook().hat; save.pick.hat = "halo"; const d = titleLook().hat;
      if (a !== "wizard" || b !== "bunny" || d !== "halo") problems.push(`the title screen shows the wrong person (${a}, ${b}, ${d})`);
      [save.pick, save.people, save.editing, save.star] = JSON.parse(was);
    }
    // Whichever everyday look somebody has, it has a lit button of its own in the tower and at the HQ, and it's there to go back to.
    for (const [a, t, k] of [["Wizard", "Magic look", "eyes"], ["Wizard", "Magic look", "skin"], ["Wizard", "Magic look", "mouth"], ["Wizard", "Magic look", "hairc"], ["Hero", "Suit", "shirt"], ["Hero", "Gear", "shoes"]]) for (const v of valuesIn("People", k)) {
      area = a; tab = t; save.pick[k] = v; save.pick.helm = "none"; const L = valuesIn(a, k); if (!L.includes(v)) { problems.push(`${a} has no button for the ${k} ${v}`); continue; }
      save.pick.fits = {}; pick(k, L.at(-1)); if (save.pick[k] !== v) problems.push(`choosing ${k} in ${a} changes their everyday clothes`); if (!valuesIn(a, k).includes(v)) problems.push(`after magic, ${a} can't go back to the ${k} ${v}`); pick(k, v);
    }
    area = "Wizard"; tab = "Magic look"; save.pick.hair = "none"; pick("hairc", "rainbow"); if (worn(save.pick).hair === "none") problems.push("rainbow hair doesn't show on somebody bald");
    Object.assign(save.pick, keep);
  } catch (e) { problems.push(`tower looks: ${e.message}`); }
  // The neighbourhood (houses.js): every outside draws in its limits, each house has its own rooms and look, people and pets choose where
  // they live or don't, the houses are named after them, and people are only made in the houses.
  try {
    const keys = ["people", "pets", "home", "houses", "houseAt", "homeRoom", "editing", "pick", "town", "star", "draft"], was = JSON.stringify(keys.map(k => save[k] ?? null)), bad = s => /undefined|NaN/.test(s);
    for (const k in HO_ROWS) for (const v in HO_ROWS[k][1] || BCOLOURS) { const s = houseArt({ ...hoLook("house"), [k]: HO_ROWS[k][1] ? v : BCOLOURS[v] }); if (bad(s)) problems.push(`a house with ${k} ${v} isn't drawn properly`); }
    for (const [k, o] of Object.entries(HO_STYLE)) if (o[1][0] > 160 || o[1][3] < -330) problems.push(`the ${k} house is too big for its plot`);
    save.people = [{ id: 1, name: "Mik", pick: lookOf(DEFAULT, PERSON) }, { id: 2, name: "Beauty", pick: lookOf(DEFAULT, PERSON) }]; save.pets = [{ id: 3, name: "Rex", pick: lookOf(DEFAULT, PETSLOTS) }]; save.editing = -1; save.town.b = {};
    const nm = () => houseName("house2"), empty = nm(); if (!/^\d+ \w/.test(empty)) problems.push("an empty house has no address");
    enterBuilding("house2"); if (tab !== "Who lives here" || Object.keys(HOUSE_GROUPS)[0] !== "👪 Who lives here" || !$("options").querySelector("[data-honew]")) problems.push("a house doesn't open on who lives there"); const tap = k => $("options").querySelector(`[data-live="${k}"]`).click();
    tap("petid:3"); if (nm() !== "Rex's House") problems.push(`a pet's house is called ${nm()}`); tap("pid:1"); if (nm() !== "Mik's House") problems.push(`Mik's house is called ${nm()}`); tap("pid:2"); if (nm() !== "Mik and Beauty's House") problems.push(`two people's house is called ${nm()}`);
    if (!$("areas").textContent.includes("Beauty") || save.houses.house2.living.items.length !== 3) problems.push("whoever moves in isn't in the living room, or on the sign");
    tab = "Kind of house"; render(); $("options").querySelector('[data-ho="style:castle"]').click(); if (hoLook("house2").style !== "castle" || hoLook("house3").style === "castle" || BSHAPE.house2 !== HO_STYLE.castle[1] || !$("room").innerHTML.includes("svg")) problems.push("changing a house's outside doesn't work, or changes another's");
    tab = "Living room"; render(); pick("wall", "navy"); if (save.houses.house2.living.wall !== "navy" || save.home.living.wall === "navy" && JSON.parse(was)[2].living.wall !== "navy") problems.push("painting a room paints another house's");
    enterBuilding("house3"); tab = "Who lives here"; render(); tap("pid:1"); if (nm() !== "Beauty's House" || save.houses.house2.living.items.some(it => it.pid === 1) || everyRoom().flatMap(R => R.items).filter(it => it.pid === 1).length !== 1) problems.push("somebody who moves is in two houses");
    tap("pid:1"); tap("petid:3"); tap("petid:3"); if (houseName("house3") !== houseOf("house3").at) problems.push("a house everybody has left keeps their name");
    // A new person chooses in the box where they're named; "Nowhere yet" is a choice too.
    for (const [where, want] of [["house4", "house4"], ["", undefined]]) { area = "People"; tab = ""; render(); $("saveBtn").click(); if ($("nameHome").querySelectorAll("[data-hopick]").length !== HOUSES.length + 1) problems.push("the naming box doesn't offer every house"); $("nameHome").querySelector(`[data-hopick="${where}"]`).click(); $("nameIn").value = "New" + where; $("nameBox").close("ok"); await new Promise(r => setTimeout(r, 30)); if (save.people.at(-1).house !== want) problems.push("a new person doesn't live where they were put"); }
    // Half a new person is kept while you dress somebody else, and is there when you're back in a house.
    pick("hair", "mohawk"); enterBuilding("castle"); if (save.editing < 0 || save.pick.hair === "mohawk" || $("newBtn").offsetWidth) problems.push("the Castle doesn't bring out somebody already made"); const n = save.people.length, at = save.editing; pick("helm", "great"); if ($("saveBtn").offsetWidth || $("undoBtn").disabled || save.people.length !== n || save.editing !== at || save.people[at].pick.fits.Castle?.helm !== "great") problems.push("choosing something at the Castle doesn't save by itself");
      $("undoBtn").click(); if (save.people[at].pick.fits.Castle?.helm === "great" || worn(save.pick, "Castle").helm === "great" || !$("undoBtn").disabled) problems.push("Undo doesn't put the clothes back");
      { const was = JSON.stringify(save.people[at].pick), others = JSON.stringify(save.people.filter((_, i) => i !== at)); area = "Clothes"; tab = "Head"; render(); $("surprise").click(); if (save.editing !== at || JSON.stringify(save.people[at].pick) === was) problems.push("Surprise me! in the Clothes Shop doesn't dress who's there"); $("undoBtn").click(); if (JSON.stringify(save.people[at].pick) !== was) problems.push("Undo doesn't put a surprise back"); if (JSON.stringify(save.people.filter((_, i) => i !== at)) !== others) problems.push("dressing somebody changes somebody else");
        pick("hat", "crown"); openSaved(kind(), at ? 0 : 1); store(); render(); if (!$("undoBtn").disabled || save.people[at].pick.hat !== "crown") problems.push("a change is lost, or can be undone on somebody else, after opening another person"); openSaved(kind(), at); Object.assign(save.pick, lookOf(JSON.parse(was), PERSON)); store();
        save.people[at].pick.hat = "bunny"; stageFromSaved(); if (save.pick.hat !== "bunny") problems.push("a change from another device isn't on the stage"); save.people[at].pick = JSON.parse(was); stageFromSaved(); }
    enterBuilding("house"); if (save.pick.hair !== "mohawk" || save.editing >= 0) problems.push("a half-made person is lost by going to the Castle");
    JSON.parse(was).forEach((v, i) => { if (v === null) delete save[keys[i]]; else save[keys[i]] = v; });
  } catch (e) { problems.push(`the neighbourhood: ${e.message} ${(e.stack || "").split("\n")[1] || ""}`); }
  // Outfits: each place has its own, they change by themselves, it can be worn everywhere or taken off, and old saves' suits come across.
  try {
    const was = JSON.stringify([save.pick, save.people, save.editing, save.wedding, save.rocket, save.ocean]), go = (a, t) => { area = a; tab = t || ""; render(); }, at = (a, k) => { go(a); return worn(save.pick)[k]; };
    save.people = []; save.editing = -1; Object.assign(save.pick, lookOf(DEFAULT, PERSON)); const suit0 = save.pick.shirt;
    for (const a of ["Castle", "Hero", "Wizard"]) for (const n in FIT_SETS[a]) { go(a, "Whole outfits"); $("options").querySelector(`[data-fitset="now|${a}|${n}"]`).click(); for (const [k, v] of Object.entries(FIT_SETS[a][n])) if (worn(save.pick)[k] !== v) problems.push(`the ${n} outfit's ${k} isn't ${v}`); }
    for (const a in FIT_SETS) for (const n in FIT_SETS[a]) for (const [k, v] of Object.entries(FIT_SETS[a][n])) if (!SLOTS[k]?.[0].includes(v)) problems.push(`the ${n} outfit has a ${k} called ${v}`); else if (/undefined|NaN/.test(personArt(fitSetLook(save.pick, a, n)))) problems.push(`the ${n} outfit isn't drawn properly`);
    save.pick.fits = {}; go("Castle"); pick("helm", "great"); go("Hero"); pick("back", "cape"); go("Wizard"); pick("skin", "ice");
    if (at("Castle", "helm") !== "great" || at("Castle", "back") === "cape" || at("Hero", "back") !== "cape" || at("Hero", "helm") !== "none" || at("Wizard", "skin") !== "ice") problems.push("they don't change into each place's outfit");
    if (at("People", "helm") !== "none" || at("Cinema", "skin") === "ice" || save.pick.helm !== "none" || at("Goblins", "helm") !== "great") problems.push("outfits get worn in the wrong places");
    if (at("Rocket", "suit") !== "none" || at("Bakery", "topper") !== "none") problems.push("they're given a spacesuit or an apron nobody chose");
    go("Castle"); $("options").querySelector("[data-fitwear]").click(); if (at("Cinema", "helm") !== "great" || at("Hero", "back") !== "cape" || at("Hero", "helm") !== "none" || at("People", "helm") !== "none") problems.push("wearing an outfit everywhere doesn't work");
    go("People"); $("options").querySelector("[data-fitwear]")?.click(); if (at("Cinema", "helm") !== "none") problems.push("they can't put their own clothes back on at home");
    go("Castle"); $("options").querySelector("[data-fitoff]").click(); if (at("Castle", "helm") !== "none" || at("Hero", "back") !== "cape") problems.push("taking an outfit off doesn't work");
    go("Wizard"); pick("skin", save.pick.skin); if (save.pick.fits.Wizard) problems.push("an outfit that's back to everyday clothes doesn't go");
    // Saving keeps the outfits, the next new person starts without any, and choosing them again brings them back.
    { const p = { ...DEFAULT, helm: "knight", chest: "plate", skin: "alien", fits: {}, wear: "" }; if (fitWorn(p).join() !== "Castle,Wizard" && fitWorn(p).join() !== "Wizard,Castle") problems.push(`armour every day isn't spotted (${fitWorn(p)})`); fitMoveTo(p, "Castle"); if (p.helm !== "none" || p.chest !== "none" || p.skin !== "alien" || worn(p, "Castle").chest !== "plate") problems.push("everyday armour can't be kept for the Castle"); }
    if (worn(fitSetLook(save.pick, "Harbour", "Brass helmet")).hat !== "divehelm") problems.push("the brass helmet outfit has no helmet");
    go("Hero"); if ($("newBtn").offsetWidth) problems.push("the HQ can make new people"); go("People"); $("saveBtn").click(); $("nameIn").value = "Tester"; $("nameBox").close("ok"); await new Promise(r => setTimeout(r, 30)); const one = save.people.at(-1); if (one?.pick.fits.Hero?.back !== "cape" || Object.keys(save.pick.fits).length) problems.push("saving somebody doesn't keep their outfits, or the next person starts with them");
    Object.assign(save.pick, lookOf(one.pick, PERSON)); save.pick.fits.Hero.back = "jetpack"; if (one.pick.fits.Hero.back !== "cape") problems.push("the stage and the saved person share an outfit");
    // Making a person at home has nothing special in it; the Clothes Shop has everything that's been won.
    for (const k of slotsOf("People")) if (k !== "magicc") for (const v of valuesIn("People", k)) if (isSpecial(k, v)) problems.push(`making a person at home has ${k}:${v}`);
    for (const k of PERSON) if (k !== "scene") for (const v of valuesIn("Clothes", k)) if (![...slotsOf("Clothes"), ...Object.values(ALL_IN).flat()].includes(k)) problems.push(`the Clothes Shop has no ${k}`);
    { const was = structuredClone(save.pick), has = k => !!$("options").querySelector(`[data-k="${k}"]`); Object.assign(save.pick, lookOf(DEFAULT, PERSON), { fits: {}, wear: "" });   // colours only when there's something to colour
      for (const [t, k, s, v] of [["Head", "metalc", "helm", "knight"], ["Head", "trimc", "helm", "knight"], ["Head", "magicc", "hat", "wizard"], ["Body", "metalc", "chest", "plate"], ["Body", "suitc", "suit", "hclassic"], ["Hands", "magicc", "held", "wand"], ["Hands", "trimc", "cshield", "heater"], ["Back and tail", "magicc", "back", "cape"]]) { save.pick[s] = "none"; go("Clothes", t); if (has(k)) problems.push(`the Clothes Shop shows ${k} on ${t} with nothing to colour`); save.pick[s] = v; render(); if (!has(k)) problems.push(`the Clothes Shop hides ${k} on ${t} with a ${v} on`); save.pick[s] = "none"; }
      save.pick.suit = "hclassic"; go("Clothes", "Body"); if (has("shirtc")) problems.push("a top's colour is offered under a suit"); Object.assign(save.pick, was); }
    go("Clothes", "Head"); $("options").querySelector('[data-k="helm"][data-v="horned"]').click(); if (save.pick.helm !== "horned" || $("options").querySelectorAll(".opts")[0].querySelectorAll(".on").length !== 1) problems.push("the Clothes Shop's hats don't work");
    $("options").querySelector('[data-k="topper"][data-v="veil"]').click(); if (save.pick.topper !== "veil" || save.pick.helm !== "none") problems.push("a helmet stays on under a veil"); fitSet(save.pick, "Bakery", Object.keys(FIT_SETS.Bakery)[0]); go("Clothes", "Outfits"); $("options").querySelector('[data-clcopy="Bakery"]').click(); if (save.pick.suit !== "apron") problems.push("an outfit can't be made their everyday clothes");
    // Old saves.
    save.people = [{ id: 71, name: "Old", pick: Object.fromEntries(Object.entries(DEFAULT).filter(([k]) => k !== "suit")) }]; save.wedding.outfit = { "pid:71": { head: "tophat", body: "suit", held: "rose" } }; save.rocket.suit = { "pid:71": { colour: "red", helmet: "visor", pack: "jets" } }; save.ocean.divers = { 71: "brass" }; fitMove(save); const F = save.people[0].pick.fits;
    if (F.Wedding?.suit !== "tux" || F.Wedding.topper !== "wedhat" || F.Rocket?.suitc !== "red" || F.Rocket.topper !== "visorhelm" || F.Rocket.back !== "spacejets" || F.Harbour?.hat !== "divehelm" || save.ocean.divers[71] !== "yes") problems.push("an old save's suits don't come across");
    const once = JSON.stringify(save); fitMove(save); if (JSON.stringify(save) !== once) problems.push("an old save changes again when it's opened twice");
    // Grouped tabs: every tab is in one group, LB and RB reach them all, and a group remembers its tab.
    for (const a in AREAS) if (AREAS[a].groups) { const T = isHouse(a) ? [...Object.keys(AREAS.People.tabs), ...Object.keys(AREAS.Home.tabs)] : Object.keys(AREAS[a].tabs), G = Object.values(AREAS[a].groups).flat(); if (G.length !== T.length || T.some(t => !G.includes(t))) problems.push(`${a}'s groups don't have every tab`); }
    go("Hero", "Suit"); const seenT = new Set(); for (let i = 0; i < 20; i++) { seenT.add(tab); padTab(1); } if (seenT.size !== Object.keys(AREAS.Hero.tabs).length) problems.push("a controller can't reach every tab of the HQ");
    go("Hero", "Gear"); $("tabs").querySelectorAll(".tabgroup")[4].click(); if (tab !== "Battle") problems.push("a group's button doesn't open its tab"); $("tabs").querySelectorAll(".tabgroup")[0].click(); if (tab !== "Gear") problems.push("a group forgets which tab you were on");
    const old = JSON.parse(was); ["pick", "people", "editing", "wedding", "rocket", "ocean"].forEach((k, i) => save[k] = old[i]);
  } catch (e) { problems.push(`outfits: ${e.message} ${(e.stack || "").split("\n")[1] || ""}`); }
  // Every spell casts without an error (in the tower, with its own timers stopped afterwards).
  area = "Wizard"; tab = "Spells"; render();
  for (const s of [...SPELLS, ...POWERS]) try { castSpell(s.id); flashScan(`the ${s.name} spell`); if (s.swap) $("rig").innerHTML = s.swap(); } catch (e) { problems.push(`spell ${s.id}: ${e.message}`); }
  spellTimers.forEach(clearTimeout); $("fx").innerHTML = "";
  area = "Town"; tab = "";
  render();
  const el = document.createElement("pre");
  el.id = "check";
  el.style.cssText = "position:fixed;left:0;right:0;top:0;margin:0;padding:12px;z-index:99;font:14px monospace;white-space:pre-wrap;" +
    (problems.length ? "background:#5a1020;color:#fff" : "background:#0d4d3a;color:#fff");
  el.textContent = problems.length ? `CHECK FAILED (${problems.length})\n` + problems.join("\n")
    : `CHECK PASSED: town with ${BUILDINGS.length} buildings, ${DECOR.length} everyday buildings and signs, ${Object.keys(SECRET_KINDS).length} kinds of secret in ${SPOTS.length} hiding places, ${Object.keys(AREAS).length} areas, ${buttons} option buttons drawn, ${SPELLS.length} spells, ${POWERS.length} powers, ${PARTY_FX.length} party effects, ${SLOTS.food[0].length} foods, ${HYPNO.length} ways to hypnotise, ${CRITSLOTS.reduce((n, k) => n * SLOTS[k][0].length, 1).toLocaleString()} possible creatures, ${PETS.length} animals, ${Object.keys(SCENES).length} scenes, ${srcs.size} pictures load, visitors land on clear floor.`;
  document.body.append(el);
})();
