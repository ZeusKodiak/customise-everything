// Outfits: a person's look is their everyday clothes, plus an outfit for each place that has one. They change into it when they go there.
// A person's pick has fits: { Castle: { helm: "knight", … }, Hero: { … } } (only the choices that differ from their everyday ones) and
// wear: the place whose outfit they wear everywhere else too ("" is their everyday clothes). Everything that draws a person goes through
// worn(pick), which gives the plain look for wherever the game is now. The names here start fit or FIT; the clothes are in costumes.js.
const FIT_PLACES = { Castle: ["Castle", "🏰"], Hero: ["superhero", "🦸"], Wizard: ["wizard", "🧙"], Rocket: ["space", "🚀"], Wedding: ["wedding", "💒"], Harbour: ["Harbour", "⛵"], Bakery: ["baking", "🥐"] };   // the keys are saved
const FIT_WHERE = { Castle: "Castle", Goblins: "Castle", Lair: "Castle", Rampage: "Castle", Throne: "Castle", Hero: "Hero", Wizard: "Wizard", Rocket: "Rocket", Moon: "Rocket", BlackHole: "Rocket", Wedding: "Wedding", Boat: "Harbour", SeaHQ: "Hero", Bakery: "Bakery", People: "own", Clothes: "own" };
const FIT_ARMOUR = { helm: "none", chest: "none", greaves: "none", weapon: "none", cshield: "none" };
// What an old save's spacesuit was made of (fitFromSuit). Nobody is given an outfit now: they go everywhere in their own clothes until they choose one.
const FIT_OLDSUIT = { ...FIT_ARMOUR, suit: "space", suitc: "white", topper: "bubble", back: "airtanks" };
// Where the game is now, for clothes: a key of FIT_PLACES, "own" (the houses and the Clothes Shop, where everyday clothes are chosen) or "" (anywhere else).
const fitPlace = () => FIT_WHERE[area] || (world === "ocean" ? "Harbour" : "");
const fitHas = (p, at) => !!p.fits?.[at] && Object.keys(p.fits[at]).length > 0;
function worn(p, at = fitPlace()) {
  if (!p || !p.fits) return p;   // already a plain look, or somebody made up
  const { fits, wear, ...own } = p; if (at === "own") return own;
  return { ...own, ...(fitHas(p, at) ? fits[at] : fits[wear] || {}) };
}
// Change one choice, wherever they are: in their everyday clothes or in that place's outfit. Anything that would hide it comes off (armour.js).
function fitPut(p, at, k, v) {
  if (!at || at === "own") return void (p[k] = v);
  p.fits ||= {};
  if (!fitHas(p, at)) { p.fits[at] = {}; if (at !== "Castle") for (const s in FIT_ARMOUR) if (wears(p, s)) p.fits[at][s] = "none"; }   // the armour stays at the Castle
  const F = p.fits[at]; if (p[k] === v) delete F[k]; else F[k] = v;
  if (!Object.keys(F).length) { delete p.fits[at]; if (p.wear === at) p.wear = ""; }
}
function fitPick(p, at, k, v) {
  const was = worn(p, at || "own"), now = fitTry(was, k, v);
  for (const s in now) if (now[s] !== was[s]) fitPut(p, at, s, now[s]);
}
// A look with one more choice made.
function fitTry(look, k, v) {
  const p = hairFor(armourOff({ ...look }, k), k); p[k] = v;
  if (k === "scalec") { p.chest = "dragon"; p.suit = "none"; }
  const def = s => SUIT_DEF[s] || "white"; if (k === "suit" && v !== "none" && (!wears(look, "suit") || look.suitc === def(look.suit))) p.suitc = def(v);   // a new suit comes in its own colour, unless they'd picked one
  if (k === "suitc" && !wears(p, "suit")) p.suit = { Hero: "hclassic", Rocket: "space", Bakery: "aprons", Wedding: "sparkle", Harbour: "sailor", Wizard: "robe" }[fitPlace()] || "hclassic";
  return p;
}
// Whether a row of choices would change anything on this look: a colour only shows once something in that colour is worn, and nothing under a suit or
// armour does. slots: the rows in the same tab, so the colour of a wand isn't offered beside the hats.
const FIT_TINT = ["suitc", "magicc", "metalc", "trimc", "scalec", "shirtc", "pantsc", "shoesc", "hairc"], FIT_UNDER = ["shirtc", "sleeves", "pantsc", "shoesc"], FIT_ON = ["hat", "helm", "topper", "chest", "suit", "greaves", "back", "tail", "held", "weapon", "cshield", "gloves", "extra", "emblem"];
function fitRowOn(k, look, slots) {
  if ((k === "suitc" && !wears(look, "suit")) || (k === "scalec" && look.chest !== "dragon")) return false;
  if (FIT_UNDER.includes(k)) { const q = armourOff({ ...look }, k); if (Object.keys(q).some(s => q[s] !== look[s])) return false; }
  if (!FIT_TINT.includes(k) || (k === "hairc" && area === "Wizard")) return true;   // the Tower's magic hair grows on anybody
  const p = { ...look }, on = slots?.flatMap(s => area === "Clothes" && ALL_IN[s] || [s]); if (on) for (const s of FIT_ON) if (!on.includes(s)) p[s] = "none";
  const [a, b] = SLOTS[k][0].map(v => personArt({ ...p, [k]: v }).replace(/\bp\d+/g, "")).filter((x, i) => i < 2); return a !== b;
}
// --- Clothes save by themselves: whenever the game stores, a change to the saved person on the stage goes to their card too, wherever it was made. ---
// kept: whose look the stage had last time, and that look. keptWas: what they looked like before each change here, for ↩️ Undo (not saved).
let kept = null, keptWas = []; const KEPT_MOST = 30;
function keepStage() {
  if (!kept) return;   // game.js hasn't started yet
  const one = save.people[save.editing], id = one?.id ?? null, now = JSON.stringify(lookOf(save.pick, PERSON));
  if (one && kept.id === id && kept.look !== now) { keptWas.push({ id, at: area, look: kept.look }); if (keptWas.length > KEPT_MOST) keptWas.shift(); one.pick = JSON.parse(now); starred({ list: save.people, ed: "editing", word: "person" }); }
  kept = { id, look: now };
}
// The stage shows the saved person as they are: when the game opens, and after another device's changes come in.
function stageFromSaved() { const one = save.people[save.editing]; if (one) openSaved({ list: save.people, ed: "editing", slots: PERSON }, save.editing); kept = null; startKeeping(); }
function startKeeping() { kept = { id: null, look: "" }; keepStage(); }
const undoHere = () => { const u = keptWas.at(-1); return !!u && u.at === area && u.id === save.people[save.editing]?.id; };
function undoLook() {
  if (!undoHere()) return; const { look } = keptWas.pop(), one = save.people[save.editing];
  one.pick = JSON.parse(look); fitGone = null; stageFromSaved(); store(); render();
}
const fitClone = p => ({ fits: JSON.parse(JSON.stringify(p?.fits || {})), wear: p?.wear || "" });

// --- Sets of clothes that go together: { place: { name: the look } }. Choosing one starts the outfit again. ----------------------------------------
const FIT_SETS = {
  Hero: { Classic: { suit: "hclassic", suitc: "blue", magicc: "red", back: "cape", emblem: "star", extra: "mask" }, Shadow: { suit: "hstealth", suitc: "black", magicc: "purple", topper: "cowl", back: "ragged", emblem: "paw", held: "grapple" }, Storm: { suit: "hzigzag", suitc: "navy", magicc: "yellow", topper: "winghelm", emblem: "bolt", held: "boltheld" },
    Cosmic: { suit: "hcosmic", suitc: "purple", magicc: "blue", extra: "goggles", back: "lightwings", emblem: "moon", held: "orb" }, Rocketeer: { suit: "hpanel", suitc: "red", magicc: "gold", extra: "visor", back: "jetwings", emblem: "flame" }, Gadgets: { shirt: "armour", belt: "utility", extra: "visor", back: "jetpack", held: "shield", shoes: "rocket", sleeves: "long", legs: "long", suit: "none" } },
  Wizard: { Wizard: { suit: "robe", suitc: "purple", hat: "wizard", magicc: "purple", extra: "longbeard", held: "staff" }, Witch: { suit: "robe", suitc: "black", hat: "wizard", magicc: "black", held: "broom", shoes: "curly" }, Fairy: { suit: "none", back: "butterfly", hat: "antennae", magicc: "yellow", held: "wand" }, Vampire: { suit: "robe", suitc: "red", magicc: "black", mouth: "fangs", back: "bat" }, "Fortune teller": { suit: "robe", suitc: "teal", magicc: "blue", hat: "halo", held: "crystalball" } },
  Castle: { Knight: { helm: "knight", chest: "plate", greaves: "plate", weapon: "sword", cshield: "heater", metalc: "steel" }, Royal: { helm: "kinghelm", chest: "royal", greaves: "plate", weapon: "greatsword", cshield: "none", metalc: "gold" }, Viking: { helm: "horned", chest: "leather", greaves: "leather", weapon: "axe", cshield: "round" }, Archer: { helm: "none", chest: "leather", greaves: "leather", weapon: "bow", cshield: "none" }, Crusader: { helm: "great", chest: "crusader", greaves: "mail", weapon: "sword", cshield: "kite" } },
  Rocket: { Astronaut: { suit: "space", suitc: "white", topper: "visorhelm", back: "airtanks", held: "spaceflag" }, Explorer: { suit: "space", suitc: "orange", topper: "bubble", back: "spacejets", held: "none" }, Pilot: { suit: "flight", suitc: "green", topper: "none", extra: "goggles", back: "none", held: "none" }, "Space cat": { suit: "space", suitc: "pink", topper: "cathelm", magicc: "purple", back: "airtanks", held: "blaster" }, "Old movie": { suit: "space", suitc: "silver", topper: "retro", back: "spacejets", held: "blaster" } },
  Wedding: { "Wedding dress": { suit: "dress", topper: "veil", held: "bouquet", gloves: "silk" }, "Smart suit": { suit: "tux", topper: "wedhat", held: "rose" }, "White suit": { suit: "whitesuit", topper: "none", held: "rose" }, "Ball gown": { suit: "gown", suitc: "pink", topper: "tiara", held: "bouquet" }, Sparkles: { suit: "sparkle", suitc: "purple", magicc: "gold", topper: "flowers", held: "weddingcake" } },
  Harbour: { Snorkel: { suit: "none", topper: "none", extra: "snorkel", shoes: "flippers", hat: "none", back: "none" }, Scuba: { suit: "none", topper: "none", extra: "divemask", shirt: "wetsuit", sleeves: "long", legs: "long", back: "scuba", shoes: "flippers", hat: "none" }, "Brass helmet": { suit: "none", topper: "none", hat: "divehelm", extra: "none", back: "none", shoes: "boots", sleeves: "long", legs: "long" }, Mermaid: { suit: "mermaid", topper: "none", tail: "none", back: "none", legs: "shorter", hat: "none" },
    Captain: { suit: "sailor", suitc: "navy", topper: "captain", held: "spyglass", back: "none" }, Sailor: { suit: "sailor", suitc: "blue", topper: "sailorhat", back: "none" }, Pirate: { suit: "pirate", suitc: "red", topper: "piratehat", extra: "eyepatch", gloves: "hook", back: "none" }, "Duck ring": { suit: "ring", topper: "none", extra: "sunglasses", back: "none", legs: "shorter", sleeves: "shorter" } },
  Bakery: { Baker: { suit: "apron", topper: "chefhat", held: "none" }, Chef: { suit: "chefcoat", suitc: "red", topper: "chefhat", held: "whisk" }, "Stripy baker": { suit: "aprons", suitc: "red", magicc: "red", topper: "bakercap", held: "rollingpin" }, "Cupcake star": { suit: "apronc", suitc: "teal", magicc: "red", topper: "cupcake", held: "cakeheld" }, "Messy cook": { suit: "aprons", suitc: "blue", magicc: "blue", topper: "kerchief", extra: "flour", held: "woodspoon", gloves: "mitts" } },
};
function fitSet(p, at, name) {
  const set = FIT_SETS[at][name], F = { ...(at === "Castle" ? {} : FIT_ARMOUR), ...(at === "Castle" ? { topper: "none", suit: "none" } : {}) };
  if (!set.topper && !set.hat && at !== "Castle") F.topper = "none";
  Object.assign(F, set); if (set.topper && !set.hat) F.hat = "none"; if (F.suit && F.suit !== "none") F.suitc = set.suitc || SUIT_DEF[F.suit] || "white"; for (const k in F) if (p[k] === F[k]) delete F[k];
  (p.fits ||= {})[at] = F;
}
const fitSetLook = (p, at, name) => { const q = { ...p, ...fitClone(p) }; fitSet(q, at, name); return worn(q, at); };

// --- The bar over the choices, and the panels for buildings where you dress people who are already saved ----------------------------------------------
// A person by id ("now": whoever is on the stage), and what to do after changing them.
const fitWho = id => id === "now" ? { name: save.people[save.editing]?.name, pick: save.pick } : save.people.find(p => String(p.id) === String(id));
const fitDone = id => { const one = save.people[save.editing]; if (id !== "now" && one && String(one.id) === String(id)) Object.assign(save.pick, fitClone(one.pick)); store(); render(); };
// Everyday clothes that came from one of the buildings (people made before there were outfits often have some): which buildings, and
// moving them into that place's outfit, leaving ordinary clothes.
const FIT_FROM = { Castle: "Castle", Hero: "Superhero HQ", Wizard: "Wizard's Tower", Rocket: "Rocket Ship", Wedding: "Wedding Chapel", Harbour: "Harbour", Bakery: "Bakery" };
const fitItems = (p, at) => Object.keys(SPECIAL[at]).filter(k => SPECIAL[at][k].includes(p[k]) || (at === "Castle" && k in FIT_ARMOUR && wears(p, k)));
const fitWorn = p => Object.keys(SPECIAL).filter(at => fitItems(p, at).length);
function fitMoveTo(p, at) {
  const F = {}; for (const k of fitItems(p, at)) { F[k] = p[k]; p[k] = SLOTS[k][0].find(v => !isSpecial(k, v)); }
  (p.fits ||= {})[at] = { ...F, ...p.fits[at] };
}
let fitGone = null;   // the last outfit taken off, so it can be put back: { who, at, F, wear }
const fitGoneHere = (id, at) => fitGone && fitGone.at === at && fitGone.who === (id === "now" ? save.people[save.editing]?.id : fitWho(id)?.id);
function fitBar(p, at, id = "now") {
  const [name, icon] = FIT_PLACES[at] || [], b = (d, on, t) => `<button class="tbtn${on ? " on" : ""}" ${d}="${id}|${at}">${t}</button>`;
  if (at === "own") return (area === "Clothes" ? "" : fitWorn(p).map(a => `<div class="fitbar"><span>${FIT_PLACES[a][1]} Some of what they've got on every day is from the ${FIT_FROM[a]}.</span><button class="tbtn" data-fitmove="${id}|${a}">${FIT_PLACES[a][1]} Only wear it there</button></div>`).join("")) + (p.wear ? `<div class="fitbar"><span>${FIT_PLACES[p.wear][1]} Everywhere else, they're wearing their <b>${FIT_PLACES[p.wear][0]} outfit</b>.</span>${`<button class="tbtn" data-fitwear="${id}|">👕 Wear these clothes instead</button>`}</div>` : "");
  const back = fitGoneHere(id, at) ? `<button class="tbtn" data-fitback="${id}|${at}">↩️ Put it back on</button>` : "", hq = at === "Hero" && id === "now";
  if (hq) return hqBar(p, back, b);
  if (!fitHas(p, at)) return `<div class="fitbar"><span>${icon} Anything you choose here is their <b>${name} outfit</b>. They'll change into it whenever they come.</span>${back}</div>`;
  return `<div class="fitbar"><span>${icon} Their <b>${name} outfit</b></span>${b("data-fitwear", p.wear === at, p.wear === at ? "🌍 Wearing it everywhere" : "🌍 Wear it everywhere")}${b("data-fitoff", false, "🧺 Take it off")}</div>`;
}
const fitPic = (look, box = "0 -50 600 750") => personArt(look, box).replace('width="600" height="720" style="position:absolute;left:0;top:0;overflow:visible"', 'width="100%" height="100%"');
const fitSets = (p, at, id = "now") => `<h3>Whole outfits</h3><div class="strow fitsets">${Object.keys(FIT_SETS[at]).map(n => `<button class="tbtn tbig" data-fitset="${id}|${at}|${n}"><span class="fitpic">${fitPic(fitSetLook(p, at, n))}</span>${n}</button>`).join("")}</div>`;
// What each of those buildings offers. The choices themselves are in options.js's SPECIAL.
const FIT_ROWS = {
  Rocket: { suit: "Suit", suitc: "Suit's colour", topper: "Helmet", back: "On their back", held: "In their hand", magicc: "Other colour" },
  Wedding: { suit: "Outfit", suitc: "Outfit's colour", topper: "Head", held: "Holding", gloves: "Gloves", magicc: "Other colour" },
  Harbour: { suit: "Outfit", suitc: "Outfit's colour", topper: "Hats", hat: "Diving helmet", extra: "Face", shirt: "Top", back: "On their back", shoes: "Feet", held: "In their hand", gloves: "Hands", magicc: "Other colour" },
  Bakery: { suit: "Apron", suitc: "Apron's colour", topper: "Hats", held: "In their hand", gloves: "Hands", extra: "Messy face", magicc: "Other colour" },
};
// Each building's outfits are split over four tabs: the whole outfits ("sets"), then these rows.
const FIT_PARTS = { body: ["suit", "suitc", "magicc", "shirt", "shoes"], head: ["topper", "hat", "extra"], hands: ["held", "gloves", "back"] };
function fitPanel(one, at, part, id = one.id) {
  const p = one.pick, look = worn(p, at); p.fits ||= {};
  return fitBar(p, at, id) + (part === "sets" ? fitSets(p, at, id) : "") + Object.entries(FIT_ROWS[at]).filter(([k]) => FIT_PARTS[part]?.includes(k) && fitRowOn(k, look)).map(([k, label]) => `<h3>${label}</h3><div class="opts">${valuesIn(at, k, p).map(v => `<button class="opt${look[k] === v ? " on" : ""}" data-fitk="${id}|${at}|${k}|${v}">${v === "none" ? `<span style="font-size:13px">None</span>` : personThumb(k, v, look)}</button>`).join("")}</div>`).join("");
}
// Taps on any of that, in every building; true if it was one.
function fitClick(e) {
  const b = e.target.closest("[data-fitwear], [data-fitoff], [data-fitback], [data-fitmove], [data-fitset], [data-fitk]"); if (!b) return false;
  const d = b.dataset, [id, at, k, v] = (d.fitwear ?? d.fitoff ?? d.fitback ?? d.fitmove ?? d.fitset ?? d.fitk).split("|"), one = fitWho(id); if (!one) return true; const p = one.pick; p.fits ||= {}; hqSecret = false;
  if ("fitwear" in d) {
    p.wear = p.wear === at ? "" : at; toast(p.wear ? `${FIT_PLACES[at][1]} They'll wear that everywhere, except where they've got another outfit.` : at === "Hero" ? "🕶️ Everywhere else, they're back in their secret identity." : "👕 Back to their everyday clothes.", 2800);
  } else if ("fitmove" in d) { fitMoveTo(p, at); toast(at === "Hero" ? "🕶️ Now they've got a secret identity: ordinary clothes everywhere else." : `${FIT_PLACES[at][1]} That's their ${FIT_PLACES[at][0]} outfit now. They'll change into it when they go there.`, 3000); }
  else if ("fitback" in d) { if (fitGoneHere(id, at)) { p.fits[at] = fitGone.F; p.wear = fitGone.wear; if (fitGone.dive && ocDivers().length < OC_DIVERS) save.ocean.divers[one.id] = "yes"; fitGone = null; } }
  else if ("fitoff" in d) { fitGone = { who: id === "now" ? save.people[save.editing]?.id : one.id, at, F: p.fits[at], wear: p.wear, dive: at === "Harbour" && !!save.ocean.divers[one.id] }; delete p.fits[at]; if (fitGone.dive) { delete save.ocean.divers[one.id]; toast(`🏊 ${whoName(one)} got out of the water and changed.`, 2600); } if (p.wear === at) p.wear = ""; }
  else if ("fitset" in d) fitSet(p, at, k); else fitPick(p, at, k, v);
  fitDone(id); return true;
}

// --- Older saves: spacesuits, wedding clothes and diving gear used to be kept by their own buildings. -------------------------------------------------
const FIT_WED = { head: ["topper", { tophat: "wedhat" }], body: ["suit", { suit: "tux" }], held: ["held", {}] };
const fitFromWed = f => { const F = {}; for (const k in FIT_WED) if (f?.[k] && f[k] !== "none") F[FIT_WED[k][0]] = FIT_WED[k][1][f[k]] || f[k]; if (F.suit) F.suitc = F.suit === "tux" ? "black" : "white"; return Object.keys(F).length ? F : null; };
const fitFromSuit = f => ({ ...FIT_OLDSUIT, ...(f.colour === "none" ? { suit: "none" } : { suitc: f.colour || "white" }), topper: { visor: "visorhelm" }[f.helmet] || f.helmet || "bubble", back: { tanks: "airtanks", jets: "spacejets" }[f.pack] || (f.pack === "none" ? "none" : "airtanks") });
function fitMove(s) {
  for (const pp of [s.pick, ...s.people.map(p => p.pick)]) {
    if (!pp.fits || typeof pp.fits !== "object") pp.fits = {}; if (!FIT_PLACES[pp.wear] || !pp.fits[pp.wear]) pp.wear = "";
    for (const at in pp.fits) { for (const k in pp.fits[at]) if (!SLOTS[k]?.[0].includes(pp.fits[at][k])) delete pp.fits[at][k]; if (!Object.keys(pp.fits[at]).length) delete pp.fits[at]; }
  }
  for (const p of s.people) {
    const key = "pid:" + p.id, wed = s.wedding?.outfit?.[key], suit = s.rocket?.suit?.[key], kit = s.ocean?.divers?.[p.id], F = p.pick.fits;
    if (wed) { const f = fitFromWed(wed); if (f && !F.Wedding) F.Wedding = f; delete s.wedding.outfit[key]; }
    if (suit) { if (!F.Rocket) F.Rocket = fitFromSuit(suit); delete s.rocket.suit[key]; }
    const set = { snorkel: "Snorkel", scuba: "Scuba", brass: "Brass helmet", mermaid: "Mermaid" }[kit];
    if (kit) { if (set && !F.Harbour) fitSet(p.pick, "Harbour", set); s.ocean.divers[p.id] = "yes"; }
  }
  const one = s.people[s.editing]; if (one && !Object.keys(s.pick.fits).length) Object.assign(s.pick, fitClone(one.pick));
}
fitMove(save);
