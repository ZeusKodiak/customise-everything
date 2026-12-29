// The screen: drawing, messages, the options panel, saving people, pets and monsters, and the buttons.
// (There used to be challenges that unlocked things. They are switched off and kept in parked/; everything is open.)
function draw() {
  const p = save.pick, inRoom = area === "Home", K = kind();
  $("stage").classList.toggle("roommode", inRoom);
  // The Party Zone and the Battle Arena use the wide stage (body.atparty), without Save, New and the gallery.
  $("stage").classList.toggle("partymode", area === "Party");
  $("stage").classList.toggle("battlemode", inBattle());
  $("stage").classList.toggle("foodmode", area === "Food"); $("stage").classList.toggle("marketmode", area === "Market"); $("stage").classList.toggle("playmode", area === "Playground"); $("stage").classList.toggle("squaremode", area === "Square"); $("stage").classList.toggle("farmmode", area === "Farm"); $("stage").classList.toggle("gamemode", area === "Games");
  $("stage").classList.toggle("labmode", area === "Lab");
  $("stage").classList.toggle("chapelmode", area === "Wedding");
  $("stage").classList.toggle("rocketmode", area === "Rocket");
  $("stage").classList.toggle("alienmode", area === "Aliens");
  $("stage").classList.toggle("droidmode", area === "Droids");
  $("stage").classList.toggle("hallmode", area === "Hall");
  $("stage").classList.toggle("librarymode", area === "Library"); $("stage").classList.toggle("cmmode", area === "Library" && tab === "Make a comic");
  $("stage").classList.toggle("bakerymode", area === "Bakery");
  $("stage").classList.toggle("toymode", area === "Toys");
  $("stage").classList.toggle("oldmode", area === "Oldies");
  $("stage").classList.toggle("icemode", area === "Ices");
  $("stage").classList.toggle("recmode", area === "Records");
  $("stage").classList.toggle("schoolmode", area === "School");
  $("stage").classList.toggle("boatmode", area === "Boat");
  $("stage").classList.toggle("fishmode", area === "Fish");
  $("stage").classList.toggle("atlmode", area === "Atlantis");
  $("stage").classList.toggle("hqmode", hqOutside() || tmOn()); $("stage").classList.toggle("uhmode", area === "SeaHQ"); if (area !== "Hero") hqSecret = false;
  // Clothes save by themselves on somebody already saved (outfits.js), so the dressing buildings have Undo instead of Save.
  if (keptWas.length && !undoHere()) keptWas = [];
  const dressing = DRESS_AREAS.includes(area) && K.word === "person";
  $("saveBtn").style.display = dressing ? "none" : ""; $("undoBtn").style.display = (dressing && !hqDeco() || area === "People") && save.editing >= 0 ? "" : "none"; $("undoBtn").disabled = !undoHere(); $("selfsave").style.display = dressing && !hqDeco() && save.editing >= 0 ? "" : "none";
  $("newBtn").style.display = dressing ? "none" : "";   // new people are only made in the houses
  $("stage").classList.toggle("grottomode", area === "Grotto");
  $("stage").classList.toggle("ewmode", area === "Workshop");
  $("stage").classList.toggle("barnmode", area === "Barn");
  $("stage").classList.toggle("portalmode", area === "Portal");
  $("stage").classList.toggle("questmode", qgOn());
  $("stage").classList.toggle("cinemamode", area === "Cinema");
  $("stage").classList.toggle("bholemode", area === "BlackHole");
  $("stage").classList.toggle("moonmode", area === "Moon");
  $("stage").classList.toggle("shipmode", area === "Shipyard");
  $("stage").classList.toggle("beastmode", area === "Beast");
  $("stage").classList.toggle("pitmode", area === "Pit");
  $("stage").classList.toggle("monomode", area === "Monolith");
  $("stage").classList.toggle("fortmode", area === "Fortress");
  $("stage").classList.toggle("wallmode", area === "Horror");
  $("stage").classList.toggle("kingmode", area === "Throne");
  $("stage").classList.toggle("mazemode", lbOn());
  $("stage").classList.toggle("sbmode", area === "Beast" && tab === "Space Battle");
  if (!feeding() && eating) stopEating();
  stopWedding();   // and any wedding still going
  stopRocket();    // and any trip to space
  stopMovie();     // and any movie
  bhStop();        // and any trip into the Black Hole
  luStop(); luActStop();   // and any moon landing or moonwalk
  stopFiring();    // and any shots still flying in the shipyard
  stopRoar();      // and the Space Beast's attacks
  pitStop();       // and any roaring in the Monster Pit
  moStop();        // and any power let loose in the Crown Monolith
  whRest();        // and any smashing of the Wall of Horror
  kfRest();        // and any battle with the King of the Monsters
  spRest(); peRest(); tdRest(); pgRest(); fjRest(); bqRest();   // or the sea serpent, or an underwater mission, or a trolley, or anyone at the Playground
  foRest();        // and any attack on the Doom Fortress
  sbStop();        // and any space battle
  bkStop();        // and anything in the Bakery's oven
  icStop();        // and anyone eating an ice cream
  odStop();        // and anything going on at the Old People's Home
  toyStop();       // and any toy being played with
  grStop(); rdStop();   // and any bowing to Santa, or a reindeer showing off
  if (area !== "Workshop") ewStop(true);   // and a shift in the Elves' Workshop, once you leave it
  qgStop();        // and any quest game
  lbStop();        // and any run through the Shadow Labyrinth
  document.body.classList.toggle("atwed", area === "Wedding" || area === "Rocket" || area === "Cinema" || area === "BlackHole" || area === "Moon" || area === "Library" || area === "Bakery" || area === "Grotto" || area === "Workshop" || area === "Barn" || area === "Portal" || area === "Home" || chOn() || tdOn() || fjTab() || gmPlayTab() || odNinja() || hqDeco());   // no Save, New or gallery: picking a card would leave for a house
  document.body.classList.toggle("atquest", qgOn());
  document.body.classList.toggle("atsb", area === "Beast" && tab === "Space Battle");   // the gallery stays, to pick a beast
  stopHypno();   // any redraw ends a hypnosis (hypnotise draws first, then starts one)
  document.body.classList.toggle("athypno", area === "Hypno");
  document.body.classList.toggle("atparty", area === "Games" || area === "Square" || area === "Farm" || area === "Party" || inBattle() || qgOn() || lbOn() || area === "Playground" || area === "Market" || area === "Fortress" || area === "Horror" || area === "Throne" || area === "School" || area === "Boat" || area === "Fish" || area === "Atlantis" || area === "SeaHQ");
  document.body.classList.toggle("atfort", area === "Games" || area === "Square" || area === "Farm" || area === "Playground" || area === "Market" || area === "Fortress" || area === "Horror" || area === "Throne" || area === "School" || area === "Boat" || area === "Fish" || area === "Atlantis" || area === "SeaHQ");   // wide, but with Save, New and the gallery
  fit();   // the wide stage needs a different zoom on a small screen (index.html)
  if (area !== "Party" && !(pyGame?.n === "dance" && pyGame.go)) partyMusic(false);
  recRest();       // a record stops when you leave it (records.js)
  sqRest();        // and a lesson (schoolquiz.js)
  if (!inBattle() && fight) stopBattle();   // leaving the arena ends the fight
  castleStage();   // the Castle's gold, and the quest's hero (castle.js)
  if (area === "Library") return drawLibrary();
  if (area === "Bakery") return drawBakery();
  if (area === "Toys") return drawToyShop();
  if (area === "Oldies") return drawOldies();
  if (area === "Ices") return drawIces();
  if (area === "Records") return drawRecords();
  if (area === "School") return drawSchool();
  if (area === "Boat") return drawBoat();
  if (area === "Fish") return drawFish();
  if (area === "Atlantis") return drawAtlantis();
  if (area === "SeaHQ") return drawSeaHQ();
  if (hqOutside() || tmOn()) return drawHqPad();
  if (area === "Grotto") return drawGrotto();
  if (area === "Workshop") return drawWorkshop();
  if (area === "Barn") return drawBarn();
  if (area === "Portal") return drawPortal();
  if (qgOn()) return drawQuestGame();
  if (lbOn()) return drawLabyrinth();
  if (area === "Party") return drawParty();
  if (inBattle()) return drawBattle();
  if (area === "Food") return drawFood();
  if (area === "Market") return drawMarket();
  if (area === "Playground") return drawPlayground();
  if (area === "Square") return drawSquare();
  if (area === "Farm") return drawFarm();
  if (area === "Games") return drawGames();
  if (area === "Lab") return drawLab();
  if (area === "Hypno") return drawHypno();
  if (area === "Wedding") return drawChapel();
  if (area === "Rocket") return drawRocket();
  if (area === "Aliens") return drawAliens();
  if (area === "Droids") return drawDroids();
  if (area === "Hall") return drawHall();
  if (area === "Cinema") return drawCinema();
  if (area === "BlackHole") return drawBlackHole();
  if (area === "Moon") return drawMoon();
  if (area === "Shipyard") return drawShipyard();
  if (area === "Beast") return drawBeast();
  if (area === "Pit") return drawPit();
  if (area === "Monolith") return drawMonolith();
  if (area === "Fortress") return drawFortress();
  if (area === "Horror") return drawHorror();
  if (area === "Throne") return drawThrone();
  if (hoOutside()) { $("stage").style.background = ""; $("nametag").textContent = "🏡 " + houseName(save.houseAt); $("room").innerHTML = outsideArt(); return; }
  if (inRoom) { $("stage").style.background = ""; $("nametag").textContent = ROOMS[save.homeRoom].icon + " " + ROOMS[save.homeRoom].name; drawRoom(); return; }
  // Each building has its own background: a plain wall for making people, the tower room; the others still show the person's scene.
  $("stage").style.background = area === "Hero" ? hqBackdrop() : BACKDROPS[area] || SCENES[p.scene];
  // People: the person on their own. Pets and Trolls: the person beside the pet or troll being made.
  const buddy = area === "Pets" ? petStage(p) : area === "Trolls" ? monsterStage(p) : "";
  $("stage").classList.toggle("duo", !!buddy);
  $("nametag").textContent = area === "Hero" ? hqStageName() : save[K.ed] >= 0 ? whoName(K.list[save[K.ed]]) : "New " + K.word;
  $("rig").innerHTML = personArt(hqSecret ? worn(p, "own") : p);
  $("mrig").innerHTML = buddy;
}

// Messages wait their turn, so two at once are both seen.
const queue = [];
let toastTimer = 0, lastRemark = "";
function toast(msg, ms = 1800, small = false) {
  queue.push([msg, ms, small]);
  if (queue.length === 1) showNext();
}
// What something on a map says when it's tapped: it takes over from the last one straight away, so quick taps never
// leave old words queued up. Other messages still get their turn.
function remark(msg, ms) {
  lastRemark = msg;
  const showing = queue[0]?.[2];
  for (let i = queue.length - 1; i > 0; i--) if (queue[i][2]) queue.splice(i, 1);
  if (!showing) return toast(msg, ms, true);
  clearTimeout(toastTimer); queue[0] = [msg, ms, true]; showNext();
}
function showNext() {
  const [msg, ms] = queue[0], t = $("toast");
  t.textContent = msg;
  t.classList.add("show");
  toastTimer = setTimeout(() => { t.classList.remove("show"); toastTimer = setTimeout(() => { queue.shift(); if (queue.length) showNext(); }, 300); }, ms);
}
// Paint belongs to the room on the stage; every other choice is part of the look being made.
const PAINT = ["wall", "floor"];
const chosen = k => PAINT.includes(k) ? here()[k] : PERSON.includes(k) ? worn(save.pick)[k] : save.pick[k];
function pick(k, v) {
  if (PERSON.includes(k) && k !== "scene") { hqSecret = false; fitPick(save.pick, fitPlace(), k, v); store(); return render(); }   // into their everyday clothes, or this building's outfit (outfits.js)
  if (FURN_SLOTS.includes(k)) addFurniture(v); else if (PAINT.includes(k)) here()[k] = v; else save.pick[k] = k === "alextra" ? alExtraToggle(save.pick[k], v) : v;   // alien extras: several at once (alien.js)
  store(); render();
}
// The monster builder slots (all named m…; the person's "mouth" is not one of them).
const MONSTER_SLOTS = ["mbody", "mbodyc", "meyes", "meyen", "mbrows", "mmouth", "mnose", "marms", "mlegs", "mlimbc", "mtop", "mtopc"];
const sizeWord = v => `<span style="font-size:${{ small: 12, normal: 15, big: 20 }[v]}px">${v[0].toUpperCase() + v.slice(1)}</span>`;
function thumb(k, v) {
  if (k === "wall" || k === "floor") return roomSwatch(k, v);
  if (k === "scene") return `<span class="scenethumb" style="background:${SCENES[v]}"></span><span class="scenename">${SCENE_NAME[v]}</span>`;
  if (k === "pet") return `<span class="athumb">${animalFit({ pet: v, pcolour: "natural" })}</span>`;
  if (k === "psize" || k === "msize") return sizeWord(v);
  if (FOODSLOTS.includes(k)) return foodThumb(k, v);
  if (CRITSLOTS.includes(k)) return critterThumb(k, v);
  if (ALIENSLOTS.includes(k)) return alienThumb(k, v);
  if (DROIDSLOTS.includes(k)) return droidThumb(k, v);
  if (FLAGSLOTS.includes(k)) return flagThumb(k, v);
  if (k === "pcolour") { const p = { ...save.pick, pcolour: v }; return `<span class="athumb ${petClass(p)}">${animalFit(p)}</span>`; }
  if (MONSTER_SLOTS.includes(k)) return monsterThumb(k, v);   // the monster, drawn with this choice
  if (v === "none" && k !== "hair") return `<span style="font-size:13px">None</span>`;
  if (k === "meyen") return `<span style="font-size:15px">${{ 1: "One", 2: "Two", 3: "Three" }[v]}</span>`;
  if (PART_VIEW[k]) return personThumb(k, v);   // the person, drawn with this choice
  return `<img src="${SLOTS[k][1]?.(v, { ...save.pick, [k]: v })}" alt="">`;
}
// First play: the town stays shut until a person is saved, and shuts again if the last one is deleted. Until then
// you're kept where people are made, in the first house, and its Town button shows a padlock (town.js's townNav). Off in the self-check,
// which turns it on to test it.
let townLockOff = location.search.includes("check");
const townLocked = () => !townLockOff && !save.people.length;
const TOWN_LOCK_SAYS = "👋 This is your first house! Make somebody to live in it and press 💾 Save. Then the whole town opens up!";
function render() {
  if (area === "Town" && townLocked()) {
    area = "People"; tab = ""; world = "town"; save.houseAt = "house";
    if (!document.documentElement.classList.contains("intro")) toast(TOWN_LOCK_SAYS, 3600);
  }
  // The town map is the way into everything (town.js); inside a building, the top row leads back to it.
  document.body.classList.toggle("intown", area === "Town");
  if (area === "Town") { stopMovie(); partyMusic(false); recStop(); sqRest(); bhStop(); toyStop(); ewStop(true); beastAway(); luAway(); bkStop(); lbStop(); foStop(); whStop(); kfStop(); spStop(); peStop(); tdStop(); pgStop(); fjRest(); bqRest(); return drawTown(); }
  $("areas").innerHTML = townNav();
  if (isHouse(area)) area = AREAS.People.tabs[tab] ? "People" : AREAS.Home.tabs[tab] ? "Home" : area;   // a house's tabs are two areas
  const TABS = AREAS[area].tabs, K = kind();
  if (area === "Home" && !TABS[tab]) tab = ROOMS[save.homeRoom].name;   // back into the room you were last in
  if (!TABS[tab]) tab = Object.keys(TABS)[0];
  if (area === "Home" && ROOM_OF_TAB[tab] && ROOM_OF_TAB[tab] !== save.homeRoom) { save.homeRoom = ROOM_OF_TAB[tab]; roomSel = null; store(); }
  const GR = AREAS[area].groups, group = tabGroup(area, tab), shown = GR ? GR[group] || Object.keys(TABS) : Object.keys(TABS); if (GR) tabWas[groupKey(group)] = tab;
  $("tabs").innerHTML = (GR ? `<div class="tabgroups">${Object.keys(GR).map(g => `<button class="tabgroup${g === group ? " on" : ""}" data-group="${g}">${g}</button>`).join("")}</div>` : "") + (GR && shown.length < 2 ? "" : shown.map(t => `<button class="tab${t === tab ? " on" : ""}" data-tab="${t}">${t}</button>`).join(""));
  const look = worn(save.pick), top = area === "Clothes" && (s => (ALL_IN[s] || [s]).findLast(x => wears(look, x)));   // the Clothes Shop's rows: which is on the outside
  const rows = typeof TABS[tab] === "object" ? Object.entries(TABS[tab]).filter(([k]) => !PERSON.includes(k) || fitRowOn(k, look, Object.keys(TABS[tab]))) : [];   // a colour waits until there's something to colour (outfits.js)
  $("options").innerHTML = typeof TABS[tab] === "string" ? PANELS[TABS[tab]]() : (PERSON_AREAS.includes(area) ? fitBar(save.pick, fitPlace()) : "") + (rows.length ? "" : `<div class="empty">There's nothing on to colour yet. Put some armour on first!</div>`) + rows.map(([k, label]) =>
    `<h3>${label}</h3><div class="opts">` + (top && ALL_IN[k] ? ALL_IN[k].flatMap(s => valuesIn(area, s).filter(v => s === k || v !== "none").map(v => `<button class="opt${(top(k) || k) === s && look[s] === v ? " on" : ""}" data-k="${s}" data-v="${v}">${thumb(s, v)}</button>`)) : valuesIn(area, k).map(v =>
      `<button class="opt${CRITSLOTS.includes(k) || ALIENSLOTS.includes(k) || DROIDSLOTS.includes(k) || FLAGSLOTS.includes(k) || (FOODSLOTS.includes(k) && k !== "fsize") ? " crit" : ""}${(k === "alextra" ? (v === "none" ? !alExtras(chosen(k)).length : alExtras(chosen(k)).includes(v)) : chosen(k) === v) && !FURN_SLOTS.includes(k) ? " on" : ""}" data-k="${k}" data-v="${v}">${thumb(k, v)}</button>`)).join("") + "</div>").join("");
  $("galleryTitle").textContent = "My " + K.many;
  $("newBtn").textContent = "✨ New " + K.word;
  $("gallery").innerHTML = K.list.map((pp, i) =>
    `<button class="card${i === save[K.ed] ? " on" : ""}" data-i="${i}" title="${esc(whoName(pp))}">` + cardPic(K.word, pp.pick, pp.name) +
    `<div class="nm">${esc(whoName(pp))}</div><span class="x" data-del="${i}" title="Remove">✕</span></button>`).join("")
    || `<div class="empty">No ${K.many} saved yet. Press Save to give this ${K.word} a name.</div>`;
  draw();
  fitMonsters();   // monster cards (here and in the Visitors tab) are cropped once they are on the page
}
// The four outfit tabs of a building that dresses people (outfits.js's FIT_PARTS), as panels named after it: wdsets, wdbody, wdhead, wdhands.
const fitTabs = (w, panel) => Object.fromEntries(["sets", "body", "head", "hands"].map(part => [w + part, () => panel(part)]));
// Tabs that are a panel of their own instead of option buttons: the Visitors (room.js), the Spells and Powers (spells.js).
const PANELS = { gmkind: () => gmKindPanel(), gmlook: () => gmLookPanel(), gmparts: () => gmPartsPanel(), gmsquares: () => gmSquaresPanel(), gmrules: () => gmRulesPanel(), bqplay: () => bqPanel(), fmfarm: () => fmFarmPanel(), fmcrops: () => fmCropPanel(), fmcow: () => fmCowPanel(), fmsheep: () => fmSheepPanel(), fmhen: () => fmHenPanel(), fmpals: () => fmPalPanel(), fjcrop: () => fjPanel(), fjmilk: () => fjPanel(), fjshear: () => fjPanel(), fjegg: () => fjPanel(), tqmid: () => tqMidPanel(), tqheart: () => tqHeartPanel(), tqplace: () => tqPlacePanel(), tqname: () => tqNamePanel(), fitsets: () => fitBar(save.pick, area) + fitSets(save.pick, area), clfits: () => clFitsPanel(), people: () => peoplePanel(), spells: () => spellsPanel(SPELLS, "Tap a spell to cast it"), powers: () => spellsPanel(POWERS, "Tap a power to use it"),
  pscene: () => partyScenes(), guests: () => partyGuests(), pfx: () => partyEffects(), battle: () => battlePanel(), feed: () => feedPanel(),
  hypno: () => hypnoPanel(), swirls: () => swirlPanel(), couple: () => couplePanel(), ...fitTabs("wd", outfitPanel), ...fitTabs("rk", suitsPanel), ...fitTabs("bk", bakerPanel), ...fitTabs("oc", dressPanel), lives: () => livesPanel(), hokind: () => outPanel(["style", "mat", "wall", "roof"]), hodoors: () => outPanel(["door", "doorc", "win", "winc"]), hogarden: () => outPanel(["garden", "ride"]), horoof: () => outPanel(["top", "extra"]), album: () => albumPanel(),
  mgenre: () => genrePanel(), mstart: storyPanel("start"), mmiddle: storyPanel("middle"), mend: storyPanel("end"), mstars: () => starsPanel(),
  quests: () => questPanel(), goblins: () => questGamePanel("Goblins"), lair: () => questGamePanel("Lair"), rampage: () => questGamePanel("Rampage"), books: () => booksPanel(), lbadv: () => advPanel(), cmmake: () => comicPanel(), ptgo: () => portalPanel("go"), ptcol: () => portalPanel("col"), pttrip: () => portalPanel("trip"), lbdeco: () => libDecoPanel(), toymake: () => toyRowsPanel(TOY_TABS["Make a toy"]), toycol: () => toyRowsPanel(TOY_TABS.Colours), toyface: () => toyRowsPanel(TOY_TABS.Face), toyext: () => toyRowsPanel(TOY_TABS.Extras), toydoes: () => toyRowsPanel(TOY_TABS["What it does"]), pole: () => polePanel(), grpalace: () => grPanel(["wall", "pillar", "lantern", "window", "carpet", "deco"]), grregal: () => grPanel(["robe", "hat", "beard", "held", "throne"]), grcourt: () => grCourtPanel(), ewplay: () => ewPlayPanel(), ewset: () => ewSetPanel(), rdpick: () => rdPickPanel(), rdlook: () => rdPanel(["coat", "antlers", "nose", "harness", "extra"]), rdpow: () => rdPanel(["power"]), bkspit: () => spitootyPanel(), bkbake: () => bakePanel(), bkrecipes: () => recipesPanel(), bkown: () => ownPanel(), bkshow: () => bkShowPanel(),
  mokind: () => moPanel(["kind", "shape", "metal"]), mogems: () => moGemPanel(), molook: () => moPanel(["mark", "extra", "aura"]), mopow: () => moPowPanel(), mowear: () => moWearPanel(),
  btkind: () => btPanel(["kind"]), btpaint: () => btPanel(["col", "col2", "pat"]), btsails: () => btPanel(["sail", "sailc", "flag"]), btboard: () => btBoardPanel(), ocdivers: () => diversPanel(), btbits: () => btPanel(["nose", "smoke", "horn", "sea"]),
  fskind: () => fsPanel(["kind", "size", "zone"]), fscol: () => fsPanel(["col", "col2", "pat"]), fsface: () => fsPanel(["eyes", "mouth"]), fsdress: () => fsPanel(["hat", "extra", "fin", "fx"]), fstank: () => fsPanel(["tank"]), fsout: () => fsOutPanel(), chips: () => chPanel(), cheat: () => chEatPanel(),
  atlhomes: () => atlPanel(["style", "col", "col2"]), atlmid: () => atlPanel(["mid", "cover"]), atlround: () => atlPanel(["folk", "garden", "extras"]), atlwater: () => atlPanel(["water", "light"]), atlname: () => atlNamePanel(), atlsea: () => spPanel(),
  sclooks: () => scPanel(SC_TABS.sclooks), scthings: () => scPanel(SC_TABS.scthings), scclass: () => scClassPanel(), scmaths: () => sqPanel("maths"), scenglish: () => sqPanel("english"), scscience: () => sqPanel("science"),
  kgbody: () => kgPanel(["form", "col"]), kgcloak: () => kgPanel(["cloak", "arms", "chest"]), kgeyes: () => kgPanel(["eyes", "eye", "glow"]), kgface: () => kgPanel(["mouth", "crown"]), kghall: () => kgPanel(["throne", "hall", "around"]), kgpow: () => kgPowPanel(), kgname: () => kgNamePanel(), kfbattle: () => kfPanel(),
  whwalls: () => whPanel(["mat", "top", "deco"]), whfaces: () => whPanel(["eyes", "eye", "mouth", "glow"]), whbits: () => whPanel(["arms", "crawl", "voice"]), whout: () => whPanel(["canyon", "sky", "beyond"]), whsmash: () => whSmashPanel(),
  fokeep: () => foPanel(["keep", "wall"]), foroof: () => foPanel(["roof", "roofc"]), fogate: () => foPanel(["gate", "glow"]), fodetail: () => foPanel(["top", "deco", "sky"]), fodig: () => foPanel(["moat", "pit", "trap"]), foarm: () => foPanel(["towers", "weapon", "drop", "guard"]), fowar: () => foWarPanel(),
  gbody: () => gribPanel(["body", "skin", "belly"]), gheads: () => gribPanel(["heads", "head", "eyes", "horns"]), glegs: () => gribPanel(["legn", "legs"]), gback: () => gribPanel(["back", "tail"]), gcolour: () => gribPanel(["col", "col2", "glow"]), gbreath: () => gribPanel(["breath"]),
  lbwho: () => lbWhoPanel(), lbmaze: () => lbPanel(["size", "walls", "faces"]), lbcopy: () => lbPanel(["trick", "tint", "copies"], "Doppelgangers can turn into anybody. They never get it quite right."), lbtreasure: () => lbPanel(["prize", "find"], `Treasures found: ${save.maze.found.length} of ${Object.keys(LB_PRIZES).length}.`), lbmood: () => lbPanel(["lamp", "air"]),
  lucrew: () => luCrewPanel(), luship: () => luShipPanel(), luland: () => luLandPanel(), luwalk: () => luWalkPanel(),
  bhwho: () => bhWhoPanel(), bhfall: bhPanel("fall"), bhinside: bhPanel("inside"), bhmeet: bhPanel("meet"), bhout: bhPanel("out"),
  sship: () => shipPanel(), shull: () => shipPaintPanel("hull"), strim: () => shipPaintPanel("trim"), sglow: () => shipPaintPanel("glow"), sdecal: () => shipPaintPanel("decal"), sweapon: () => shipWeaponPanel(),
  bbody: () => beastPanel(["body"]), bface: () => beastPanel(["eyes", "mouth"]), bhorns: () => beastPanel(["horns", "wings"]), bpattern: () => beastPanel(["pattern"]),
  bcolour: () => beastPanel(["skin", "second", "glow"]), battack: () => beastPanel(["attack"]), sbattle: () => sbPanel(),
 recstyle: () => recPanel(["style", "mood", "tempo"]), recins: () => recPanel(["lead", "back", "bass", "drums", "beat"]), rectune: () => recTunePanel(), recfx: () => recPanel(["fx", "extra"]), reccover: () => recPanel(["art", "pic", "a", "b", "disc"]), reclisten: () => recListenPanel(),
  icscoops: () => icScoops(), icbase: () => icPanel(["base"]), icsauce: () => icPanel(["sauce", "much"]), ictops: () => icPanel(["bits", "top", "stick", "face"]), iceat: () => icEatPanel(),
  odbody: () => odPanel(["body", "skin", "lines"]), odeyes: () => odPanel(["eyes", "specs", "brows"]), odface: () => odPanel(["nose", "mouth", "fuzz"]), odhair: () => odPanel(["hair", "hairc", "hat"]), odtop: () => odPanel(["top", "topc", "topc2"]), odlegs: () => odPanel(["legs", "legc", "feet", "feetc"]), odaids: () => odPanel(["aid", "aidc", "hold"]), odninja: () => ninjaPanel(),
  mkwhat: () => mkPanel(["aisle", "what", "size"]) + mkTip(), mkpack: () => mkPanel(["pack", "pat", "lab"]), mkcol: () => mkPanel(["col", "col2"]), mkface: () => mkPanel(["face", "extra"]), mkname: () => mkNamePanel(), tdgame: () => tdPanel(), tdlook: () => tdLookPanel(), pgkit: () => pgKitPanel(), pglook: () => pgLookPanel(), pgplace: () => pgPlacePanel(), pgplay: () => pgPlayPanel(), pgwho: () => pgWhoPanel(),
  hqwho: () => hqWhoPanel(), hqout: () => hqPanel(["style", "wall", "roof"]), hqtop: () => hqPanel(["top", "by", "extra"]), hqroom: () => hqPanel(["room", "floor", "light", "left", "right"]), hqname: () => hqNamePanel(), hqgear: () => hqPanel(["gear", "gear2"]), tmwho: () => tmWhoPanel(), tmlogo: () => tmLogoPanel(),
  uhbase: () => uhPanel(["style", "col", "col2"]), uhtop: () => uhPanel(["top", "light"]), uhround: () => uhPanel(["by", "pal", "water"]), uhname: () => uhNamePanel(), uhroom: () => uhPanel(["room", "floor", "view", "left", "right"]), uhgear: () => uhPanel(["gear", "gear2"]), uhduty: () => uhDutyPanel(), uhperil: () => pePanel(),
  rshape: () => rshapePanel(), rpaint: () => rpaintPanel(), crew: () => crewPanel() };
// The picture on a saved person's, pet's or monster's card (also used in the Visitors tab).
const cardPic = (word, p, name) => word === "board game" ? `<div class="pic petpic icpic">${gmBoxSvg({ ...GM_START, ...p }, name || "")}</div>` : word === "farm" ? `<div class="pic petpic icpic scpicc">${fmScene({ ...FM_START, ...p }, { box: "130 30 600 450" })}</div>` : word === "square" ? `<div class="pic petpic icpic scpicc">${tqScene({ ...TQ_START, ...p }, { box: "130 10 600 465" })}</div>` : word === "playground" ? `<div class="pic petpic icpic scpicc">${pgScene({ ...PG_START, ...p }, { box: "330 60 1060 860" })}</div>` : word === "product" ? `<div class="pic petpic icpic">${mkSvg({ ...MK_START, ...p }, "", "-190 -345 380 360", 1)}</div>` : word === "team" ? `<div class="pic petpic icpic tmpic">${tmSvg(p, p.tname)}</div>` : word === "base" ? `<div class="pic petpic icpic scpicc">${uhScene(p, "", "100 20 660 460")}</div>` : word === "city" ? `<div class="pic petpic icpic scpicc">${atlScene(p, "", "100 20 660 460")}</div>` : word === "sea creature" ? `<div class="pic petpic icpic scpicc">${fsScene({ ...FS_START, ...p }, "130 20 600 440")}</div>` : word === "boat" ? `<div class="pic petpic icpic scpicc">${btScene({ ...BT_START, ...p }, "130 20 570 480")}</div>` : word === "classroom" ? `<div class="pic petpic icpic scpicc">${schoolArt({ ...SC_START, ...p }, SC_CARD)}</div>` : word === "record" ? `<div class="pic petpic icpic">${recCover({ ...REC_START, ...p }, false)}</div>` : word === "toy" ? `<div class="pic petpic icpic">${toyArt({ ...TOY_START, ...p })}</div>` : word === "ice cream" ? `<div class="pic petpic icpic">${icArt(p)}</div>` : word === "resident" ? `<div class="pic petpic oldpic">${odArt(p, "20 30 360 430")}</div>` : word === "flag" ? `<div class="pic petpic flagpic">${flagArt(p)}</div>` : word === "droid" ? `<div class="pic petpic alienpic droidpic">${droidArt(p)}</div>` : word === "alien" ? `<div class="pic petpic alienpic">${alienArt(p)}</div>` : word === "creature" ? `<div class="pic petpic critpic">${critterArt(p)}</div>` : word === "food" ? `<div class="pic petpic foodpic">${foodArt(p)}</div>` : word === "pet" ? `<div class="pic petpic">${petMini(p)}</div>`
  : word === "troll" ? `<div class="pic petpic">${monsterMini(p)}</div>`
  : word === "ship" ? `<div class="pic petpic shippic">${shipArt({ ...SHIP_START, ...p }, "0 0 440 240", false)}</div>`
  : word === "monster" ? `<div class="pic petpic gribpic">${gribArt({ ...GRIB_START, ...p })}</div>`
  : word === "artefact" ? `<div class="pic petpic gribpic">${moArt({ ...MO_START, ...p })}</div>`
  : word === "king" ? `<div class="pic petpic gribpic">${kingArt({ ...KG_START, ...p }, KG_CARD)}</div>`
  : word === "wall" ? `<div class="pic petpic gribpic">${horrorArt({ ...WH_START, ...p })}</div>`
  : word === "fortress" ? `<div class="pic petpic gribpic">${fortArt({ ...FO_START, ...p })}</div>`
  : word === "beast" ? `<div class="pic petpic beastpic">${beastArt({ ...BEAST_START, ...p })}</div>`
  : `<div class="pic" style="background:${BACKDROPS.People}"><div>${personArt(p)}</div></div>`;

// Saving, naming and starting again: pets in the Pet Shop, trolls in the Troll Hole, people everywhere else.
const kind = () => area === "Pets" ? { list: save.pets, ed: "editingPet", slots: PETSLOTS, word: "pet", many: "pets", key: "petid" }
  : area === "Trolls" ? { list: save.monsters, ed: "editingMonster", slots: MONSTER, word: "troll", many: "trolls", key: "monid" }
  : area === "Lab" ? { list: save.critters, ed: "editingCritter", slots: CRITSLOTS, word: "creature", many: "creatures", key: "critid" }
  : area === "Aliens" ? { list: save.aliens, ed: "editingAlien", slots: ALIENSLOTS, word: "alien", many: "aliens", key: "alienid" }
  : area === "Droids" ? { list: save.droids, ed: "editingDroid", slots: DROIDSLOTS, word: "droid", many: "droids", key: "droidid" }
  : area === "Hall" ? { list: save.flags, ed: "editingFlag", slots: FLAGSLOTS, word: "flag", many: "flags", key: "flagid" }
  : area === "Games" ? { list: save.boardgames, ed: "editingBoardgame", own: save.boardgame, start: GM_START, word: "board game", many: "board games", key: "gameid" }
  : area === "Farm" ? { list: save.farms, ed: "editingFarm", own: save.farm, start: FM_START, word: "farm", many: "farms", key: "farmid" }
  : area === "Square" ? { list: save.squares, ed: "editingSquare", own: save.square, start: TQ_START, word: "square", many: "squares", key: "squareid" }
  : area === "Playground" ? { list: save.playgrounds, ed: "editingPlayground", own: save.playground, start: PG_START, word: "playground", many: "playgrounds", key: "playgroundid" }
  : area === "Market" ? { list: save.products, ed: "editingProduct", own: save.product, start: MK_START, word: "product", many: "products", key: "productid" }
  : area === "Food" ? { list: save.foods, ed: "editingFood", slots: FOODSLOTS, word: "food", many: "food and drinks", key: "foodid" }
  // Ships and beasts keep their look in save.shipyard and save.beast instead of save.pick (`own`, with `start` the new look).
  : area === "Shipyard" ? { list: save.ships, ed: "editingShip", own: save.shipyard, start: SHIP_START, word: "ship", many: "ships", key: "shipid" }
  : area === "Beast" ? { list: save.beasts, ed: "editingBeast", own: save.beast, start: BEAST_START, word: "beast", many: "beasts", key: "beastid" }
  : area === "Toys" ? { list: save.toys, ed: "editingToy", own: save.toy, start: TOY_START, word: "toy", many: "toys", key: "toyid" }
  : area === "Records" ? { list: save.records, ed: "editingRecord", own: save.record, start: REC_START, word: "record", many: "records", key: "recid" }
  : area === "Boat" ? { list: save.boats, ed: "editingBoat", own: save.boat, start: BT_START, word: "boat", many: "boats", key: "boatid" }
  : area === "Fish" ? { list: save.fishes, ed: "editingFish", own: save.fish, start: FS_START, word: "sea creature", many: "sea creatures", key: "fishid" }
  : tmOn() ? { list: save.teams, ed: "editingTeam", own: save.team, start: TM_START, word: "team", many: "teams", key: "teamid" }
  : area === "SeaHQ" ? { list: save.seahqs, ed: "editingBase", own: save.seahq, start: UH_START, word: "base", many: "bases", key: "baseid" }
  : area === "Atlantis" ? { list: save.cities, ed: "editingCity", own: save.city, start: ATL_START, word: "city", many: "cities", key: "cityid" }
  : area === "School" ? { list: save.schools, ed: "editingSchool", own: save.school, start: SC_START, word: "classroom", many: "classrooms", key: "schoolid" }
  : area === "Ices" ? { list: save.icecreams, ed: "editingIce", own: save.icecream, start: IC_START, word: "ice cream", many: "ice creams", key: "iceid" }
  : area === "Oldies" ? { list: save.oldies, ed: "editingOldie", own: save.oldie, start: OD_START, word: "resident", many: "residents", key: "oldid" }
  : area === "Pit" ? { list: save.gribblies, ed: "editingGribbly", own: save.gribbly, start: GRIB_START, word: "monster", many: "monsters", key: "gribid" }
  : area === "Monolith" ? { list: save.relics, ed: "editingRelic", own: save.relic, start: MO_START, word: "artefact", many: "artefacts", key: "relicid" }
  : area === "Throne" ? { list: save.kings, ed: "editingKing", own: save.king, start: KG_START, word: "king", many: "kings", key: "kingid" }
  : area === "Horror" ? { list: save.walls, ed: "editingWall", own: save.wall, start: WH_START, word: "wall", many: "walls", key: "wallid" }
  : area === "Fortress" ? { list: save.forts, ed: "editingFort", own: save.fort, start: FO_START, word: "fortress", many: "fortresses", key: "fortid" }
  : { list: save.people, ed: "editing", slots: PERSON, word: "person", many: "people", key: "pid" };
const lookOf = (p, slots) => ({ ...Object.fromEntries(slots.map(k => [k, p[k]])), ...(slots === PERSON ? fitClone(p) : {}) });   // a person brings their outfits
const isDefault = K => K.own ? Object.keys(K.start).every(k => K.own[k] === K.start[k]) : K.slots.every(k => save.pick[k] === DEFAULT[k]) && !(K.slots === PERSON && Object.keys(save.pick.fits).length);
// Who the title screen shows: whoever is being made; but if that's still a blank new one (Save goes straight on to
// one), the last saved one worked on (save.star, by list; else the first). The same for the troll beside them.
function titleLook() {
  const look = { ...save.pick };
  for (const [list, ed, slots] of [["people", "editing", PERSON], ["monsters", "editingMonster", MONSTER]]) {
    const L = save[list], one = L.find(x => x.id === save.star?.[list]) || L[0];
    if (one && save[ed] < 0 && slots.every(k => save.pick[k] === DEFAULT[k])) for (const k of slots) { if (SLOTS[k][0].includes(one.pick[k])) look[k] = one.pick[k]; if (slots === PERSON) Object.assign(look, fitClone(one.pick)); }
  }
  return look;
}
const starred = K => { const one = K.list[save[K.ed]]; if (one && (K.word === "person" || K.word === "troll")) (save.star ||= {})[K.word === "person" ? "people" : "monsters"] = one.id; };
const lookNow = K => K.own ? lookOf(K.own, Object.keys(K.start)) : lookOf(save.pick, K.slots);
const freshLook = K => K.own ? Object.assign(K.own, K.start) : (K.slots.forEach(k => save.pick[k] = DEFAULT[k]), K.slots === PERSON && Object.assign(save.pick, fitClone()));
// Opens saved thing i of the list on the stage.
function openSaved(K, i) {
  hqSecret = false;
  save[K.ed] = i;
  for (const k of K.slots) { const v = K.list[i].pick[k]; save.pick[k] = SLOTS[k][0].includes(v) ? v : DEFAULT[k]; }
  if (K.slots === PERSON) { Object.assign(save.pick, fitClone(K.list[i].pick)); if (kept) startKeeping(); }   // any change from here on is theirs (outfits.js)
}
// People are only made in the houses. Anywhere else that shows one dresses somebody already saved: going in brings out the last one worked
// on, and a new person who isn't finished is put by (save.draft) until you're next in a house.
function dressWho() {
  if (!(DRESS_AREAS.includes(area) || area === "Hypno") || save.editing >= 0 || !save.people.length) return;
  const K = kind(); if (!isDefault(K)) save.draft = lookNow(K);
  const i = save.people.findIndex(p => p.id === save.star?.people); openSaved(K, i < 0 ? save.people.length - 1 : i);
}
function backToNew() {
  if (!save.draft) return; for (const k of PERSON) save.pick[k] = SLOTS[k][0].includes(save.draft[k]) ? save.draft[k] : DEFAULT[k];
  Object.assign(save.pick, fitClone(save.draft)); save.editing = -1; delete save.draft;
}
$("saveBtn").onclick = () => {
  const K = kind(), old = K.list[save[K.ed]];
  hoPick = K.word === "person" ? old ? old.house || "" : save.houseAt : old?.house || "";
  $("nameHome").innerHTML = K.word === "person" || K.word === "pet" ? hoChoices() : "";
  if (save[K.ed] < 0 && K.list.length >= 40) return toast(`That's a lot of ${K.many}! Remove one to make room.`, 3000);
  $("nameTitle").textContent = K.word === "person" ? "What's their name?" : `What's your ${K.word} called?`;
  $("nameIn").value = save[K.ed] >= 0 ? K.list[save[K.ed]].name : K.word === "king" ? save.king.kname : K.word === "city" ? save.city.cname : K.word === "team" ? save.team.tname : K.word === "base" ? save.seahq.bname : K.word === "product" ? save.product.pname : K.word === "square" ? save.square.pname : K.word === "farm" ? save.farm.pname : K.word === "board game" ? save.boardgame.gname : K.word === "playground" ? save.playground.pname : "";   // he may have been named already
  $("nameBox").returnValue = "";
  $("nameBox").showModal();
  $("nameIn").focus();
};
$("nameHome").onclick = e => { const b = e.target.closest("[data-hopick]"); if (!b) return; hoPick = b.dataset.hopick; for (const x of $("nameHome").querySelectorAll("[data-hopick]")) x.classList.toggle("on", x === b); };
$("dice").onclick = () => { $("nameIn").value = randomName(kind().word); $("nameIn").focus(); };
$("nameBox").onclose = () => {
  if ($("nameBox").returnValue !== "ok") return;
  const K = kind(), name = $("nameIn").value.trim() || randomName(K.word);
  const one = { ...K.list[save[K.ed]], name, pick: lookNow(K), id: save[K.ed] >= 0 ? K.list[save[K.ed]].id : Date.now() };   // and where they live
  if (save[K.ed] >= 0) K.list[save[K.ed]] = one;
  else { K.list.push(one); save[K.ed] = K.list.length - 1; }
  if ((K.word === "person" || K.word === "pet") && $("nameHome").innerHTML) moveIn(K.key, one, hoPick); $("nameHome").innerHTML = "";
  starred(K);
  if (K.word === "square") { toast(`💾 Saved ${name}! It's in the middle of town.`, 2400); store(); return render(); }   // the town keeps the one just saved: there's only one square
  if (K.word === "farm") { toast(`💾 Saved ${name}! It's the one on the map.`, 2400); store(); return render(); }   // and there's only one farm
  if (K.word === "board game") save.gameplay.game = one.id;   // it's the one to play next
  toast(K.word === "board game" ? `💾 Saved ${name}! You can play it in 🎉 Play.` : `💾 Saved ${name}! Here's a new ${K.word} to make.`, 2400);
  // Then straight on to a new one, so the saved one isn't changed by accident (changes to somebody saved are kept straight away). Tap their card to change them again.
  freshLook(K);
  save[K.ed] = -1;
  store(); render();
};
$("undoBtn").onclick = undoLook;
$("newBtn").onclick = async () => {
  const K = kind();
  if (save[K.ed] < 0 && !isDefault(K) && !await ask(`Start a new ${K.word}? This one hasn't been saved.`, `New ${K.word}`, "Keep this one")) return;
  freshLook(K);
  save[K.ed] = -1; if (!K.own) tab = "";
  if (K.word === "person" && !PERSON_AREAS.includes(area)) area = "People";
  store(); render();
};
$("gallery").onclick = async e => {
  const del = e.target.closest("[data-del]"), card = e.target.closest(".card"), K = kind();
  if (del) {
    const i = +del.dataset.del;
    if (!await ask(`Remove ${K.list[i].name}?`, "Remove")) return;
    for (const R of everyRoom()) R.items = R.items.filter(it => it[K.key] !== K.list[i].id);
    save.party.guests = save.party.guests.filter(g => g[K.key] !== K.list[i].id);
    K.list.splice(i, 1);
    if (save[K.ed] === i) save[K.ed] = -1; else if (save[K.ed] > i) save[K.ed]--;
    if (K.word === "person" && DRESS_AREAS.includes(area)) { if (save.people.length) dressWho(); else { area = "People"; toast("👋 Make somebody new to dress up!", 2600); } }
  } else if (card) {
    const i = +card.dataset.i;
    save[K.ed] = i; starred(K);
    if (K.own) { for (const k in K.start) K.own[k] = K.list[i].pick[k] ?? K.start[k]; if (K.word === "beast") beastAway(); store(); return render(); }   // hatches again
    tab = "";
    if (K.word === "person" && !PERSON_AREAS.includes(area) && area !== "Hypno") area = "People";   // the academy just picks who
    openSaved(K, i);
  } else return;
  store(); render();
};

// Back out to the map the building stands on: the town, or space (space.js).
$("areas").onclick = e => { if (e.target.closest("[data-town]")) { const b = buildingOf(area); world = SPACE_BUILDINGS.includes(b) ? "space" : MONSTER_BUILDINGS.includes(b) || b === RAMP_PLACE ? "monster" : POLE_BUILDINGS.includes(b) ? "pole" : OCEAN_BUILDINGS.includes(b) ? "ocean" : "town"; area = "Town"; render(); } };
const tabWas = {};   // the tab you were last on in each group
const groupKey = g => (isHouse(area) ? "House" : area) + g;
$("tabs").onclick = e => { const g = e.target.closest(".tabgroup")?.dataset.group; if (g) { const L = AREAS[area].groups[g], was = tabWas[groupKey(g)]; tab = L.includes(was) ? was : L[0]; return render(); } const t = e.target.closest(".tab"); if (t) { tab = t.dataset.tab; render(); } };
$("options").onclick = e => {
  const b = e.target.closest(".opt"), guest = e.target.closest("[data-pid]"), pet = e.target.closest("[data-petid]"), mon = e.target.closest("[data-monid]");
  const spell = e.target.closest("[data-spell]");
  if (fitClick(e)) return;
  if (area === "Home" && hoClick(e)) return;
  if (area === "Hero" && hqClick(e)) return;
  if (area === "Clothes" && clothesClick(e)) return;
  if (area === "Party" && partyClick(e)) return;
  if (inBattle() && battleClick(e)) return;
  if (area === "Market") return marketClick(e);
  if (area === "Playground") return playgroundClick(e);
  if (area === "Square") return squareClick(e);
  if (area === "Farm") return farmClick(e);
  if (area === "Games") return gamesClick(e);
  if (area === "Food" && foodClick(e)) return;
  if (area === "Hypno" && hypnoClick(e)) return;
  if (area === "Castle" && castleClick(e)) return;
  if (area === "Library") return libraryClick(e);
  if (area === "Bakery") return bakeryClick(e);
  if (area === "Toys") return toyClick(e);
  if (area === "Oldies") return oldiesClick(e);
  if (area === "Ices") return icesClick(e);
  if (area === "Records") return recClick(e);
  if (area === "School") return schoolClick(e);
  if (area === "Boat") return boatClick(e);
  if (area === "Fish") return fishClick(e);
  if (area === "Atlantis") return atlClick(e);
  if (area === "SeaHQ") return uhClick(e);
  if (area === "Grotto") return grottoClick(e);
  if (area === "Workshop") return workshopClick(e);
  if (area === "Barn") return barnClick(e);
  if (area === "Portal") return portalClick(e);
  if (qgOn()) return questGameClick(e);
  if (area === "Wedding") return chapelClick(e);
  if (area === "Rocket") return rocketClick(e);
  if (area === "Cinema") return cinemaClick(e);
  if (area === "BlackHole") return blackHoleClick(e);
  if (area === "Moon") return lunarClick(e);
  if (area === "Shipyard") return shipClick(e);
  if (area === "Beast") return beastClick(e);
  if (area === "Pit") return gribClick(e);
  if (area === "Monolith") return moClick(e);
  if (area === "Fortress") return fortClick(e);
  if (area === "Horror") return wallClick(e);
  if (area === "Throne") return kingClick(e);
  if (lbOn()) return labyrinthClick(e);
  if (b) pick(b.dataset.k, b.dataset.v);
  else if (spell) castSpell(spell.dataset.spell);
  else if (guest) addPerson(+guest.dataset.pid);
  else if (pet) addPet(+pet.dataset.petid);
  else if (mon) addMonster(+mon.dataset.monid);
  else if (e.target.closest("[data-folk]")) { const [k, id] = e.target.closest("[data-folk]").dataset.folk.split(":"); addFolk(k, +id); }
};
// Reset, for testing: start again from scratch, clearing saved people, pets, monsters and the home.
// The old save is kept under BACKUP, so it can be brought back.
$("resetBtn").onclick = async () => {
  if (!await ask("Start this test profile again from scratch?\n\nAll saved people, pets, trolls and the home will be cleared. A copy of everything is kept, so it can be brought back.", "Start again")) return;
  try { localStorage.setItem(BACKUP, localStorage.getItem(KEY) || ""); localStorage.removeItem(KEY); } catch (e) {}
  location.reload();
};
// Full screen: the game goes full screen on the first click or tap (browsers only allow it after one, and a page
// reload such as changing player leaves it, so each page load asks again). The ⛶ button switches it; Esc leaves it.
// Pictures can't be dragged off the page (dragging in rooms and the town uses the pointer instead).
addEventListener("dragstart", e => e.preventDefault());
const isFull = () => !!document.fullscreenElement;
const goFull = () => { if (!isFull()) document.documentElement.requestFullscreen?.().catch(() => {}); };
function firstTap(e) { removeEventListener("pointerdown", firstTap, true); if (!e.target.closest?.("#fullBtn")) goFull(); }
if (!location.search.includes("check")) addEventListener("pointerdown", firstTap, true);
$("fullBtn").onclick = () => isFull() ? document.exitFullscreen() : goFull();
// Who is playing. Test profiles show the Reset button; the name button goes back to the title screen to change player.
document.body.classList.toggle("testing", !!profile.test);
$("who").textContent = (profile.test ? "🧪 " : "👤 ") + profile.name;
$("who").onclick = () => location.replace(location.pathname + "?intro=title");
$("surprise").onclick = () => {
  // A random look from what this building offers (a house never picks magic, the tower only picks magic).
  const any = k => { const vs = valuesIn(area, k), v = vs[Math.floor(Math.random() * vs.length)]; if (PERSON.includes(k)) fitPick(save.pick, fitPlace(), k, v); else save.pick[k] = v; };
  if (hoOutside()) return hoSurprise();
  if (area === "Library") return librarySurprise();
  if (area === "Bakery") return bakerySurprise();
  if (area === "Toys") return toySurprise();
  if (area === "Oldies") return oldiesSurprise();
  if (area === "Ices") return icesSurprise();
  if (area === "Records") return recSurprise();
  if (area === "School") return schoolSurprise();
  if (area === "Boat") return boatSurprise();
  if (area === "Fish") return fishSurprise();
  if (area === "Atlantis") return atlSurprise();
  if (area === "SeaHQ") return uhSurprise();
  if (area === "Market") return mkSurprise();
  if (area === "Playground") return pgSurprise();
  if (area === "Square") return tqSurprise();
  if (area === "Farm") return fmSurprise();
  if (area === "Games") return gmSurprise();
  if (tmOn()) return tmSurprise();
  if (hqDeco()) return hqSurprise();
  hqSecret = false;
  if (area === "Grotto") return grottoSurprise();
  if (area === "Workshop") return workshopSurprise();
  if (area === "Barn") return barnSurprise();
  if (area === "Portal") return portalSurprise();
  if (area === "Hypno") return hypnoSurprise();
  if (area === "Wedding") return weddingSurprise();
  if (area === "Rocket") return rocketSurprise();
  if (area === "Cinema") return cinemaSurprise();
  if (area === "BlackHole") return blackHoleSurprise();
  if (area === "Moon") return lunarSurprise();
  if (area === "Shipyard") return shipSurprise();
  if (area === "Beast") return beastSurprise();
  if (area === "Pit") return gribSurprise();
  if (area === "Monolith") return moSurprise();
  if (area === "Fortress") return fortSurprise();
  if (area === "Horror") return wallSurprise();
  if (area === "Throne") return kingSurprise();
  if (lbOn()) return labyrinthSurprise();
  if (area === "Party") partySurprise();
  else if (inBattle()) battleSurprise();
  else if (area === "Home") PAINT.forEach(k => { any(k); here()[k] = save.pick[k]; });
  else if (SPECIAL[area]) { const L = Object.keys(FIT_SETS[area]); fitSet(save.pick, area, L[Math.floor(Math.random() * L.length)]); for (const k of slotsOf(area)) if (/c$/.test(k) && k !== "hairc" || Math.random() < .3) any(k); }   // an outfit, with a few things changed
  else { const K = kind(); slotsOf(area).filter(k => area !== "Clothes" || !FIT_ARMOUR[k] || Math.random() < .3).forEach(any); if (!DRESS_AREAS.includes(area)) save[K.ed] = -1;   // a made-up look is a new one, except where you dress somebody

    if (area === "Clothes") { const r = Math.random(); if (r < .5) any("topper"); if (r > .4) any("suit"); }
    while (area === "Lab" && save.pick.ccol2 === save.pick.ccol) any("ccol2");
    while (area === "Aliens" && save.pick.alcol2 === save.pick.alcol) any("alcol2");
    if (area === "Droids" && Math.random() < .6) save.pick.drextra = "none";
    while (area === "Hall" && save.pick.flc2 === save.pick.flc1) any("flc2");   // every colour of a flag different, so it all shows
    while (area === "Hall" && [save.pick.flc1, save.pick.flc2].includes(save.pick.flc3)) any("flc3");
    while (area === "Hall" && save.pick.flemblem !== "none" && [save.pick.flc1, save.pick.flc2].includes(save.pick.flemc)) any("flemc"); }   // extras now and then, not every time   // two different colours, so the pattern shows
  store(); render();
};
// Until 27 December 2026 changes waited for Save, so an older save may have some still on the stage: they stay there this once.
if (save.selfkeep) stageFromSaved(); else { save.selfkeep = 1; startKeeping(); }
store(); render();
