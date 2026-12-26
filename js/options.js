// Every choice in the game: the slots, which tabs they sit in, and what is open from the start.
// slot: [values, thumbnail(value, picks)]. The first value is the starting look.
const SLOTS = {
  // The person, drawn in shapes by person.js. Option buttons show the person with that choice (personThumb).
  skin:    [[...range(1, 8), "alien", "ice", "violet", "gold"], null],
  nose:    [range(1, 3), null],
  eyes:    [[...["black", "brown", "blue", "green", "pine"].flatMap(c => [c + "_large"]), ...["black", "brown", "blue", "green", "pine"].map(c => c + "_small"),
             "cat", "star", "heart", "robot", "closed"], null],
  brows:   [range(1, 3), null],
  mouth:   [["happy", "glad", "oh", "straight", "teethupper", "teethlower", "sad", "tongue", "fangs"], null],
  extra:   [["none", "glasses", "sunglasses", "freckles", "blush", "moustache", "beard", "eyepatch", "mask", "visor", "snorkel", "divemask"], null],
  hair:    [["crop", "side", "spiky", "long", "bob", "none", "buzz", "ponytail", "quiff", "bun", "afro", "bunches", "mohawk", "curly", "swept"], null],
  hairc:   [[...Object.keys(PC.hair), "rainbow"], null],
  shirt:   [["tee", "stripes", "collar", "hoodie", "star", "jacket", "armour", "superhero", "wetsuit"], null],
  shirtc:  [Object.keys(PC.shirt), null],
  sleeves: [["long", "short", "shorter"], null],
  legs:    [["long", "short", "shorter", "skirt"], null],
  pantsc:  [Object.keys(PC.pants), null],
  belt:    [["none", "brown", "black", "gold", "utility"], null],
  shoes:   [["trainers", "boots", "smart", "wellies", "rocket", "flippers"], null],
  shoesc:  [Object.keys(PC.shoe), null],
  hat:     [["none", "cap", "beanie", "crown", "wizard", "party", "tophat", "horns", "halo", "antennae", "bunny", "cat", "flower", "divehelm"], null],
  back:    [["none", "backpack", "cape", "angel", "bat", "butterfly", "dragon", "jetpack", "scuba"], null],
  tail:    [["none", "cat", "fox", "dragon", "devil", "lightning"], null],
  held:    [["none", "balloon", "wand", "icecream", "shield", "fishnet"], null],
  magicc:  [Object.keys(PC.magic), null],
  // Armour and medieval weapons, from the Castle (armour.js draws them).
  helm:    [["none", "knight", "great", "barbute", "horned", "kinghelm", "coif"], null],
  chest:   [["none", "plate", "mail", "crusader", "leather", "royal", "dragon"], null],
  greaves: [["none", "plate", "mail", "leather"], null],
  weapon:  [["none", "sword", "greatsword", "axe", "mace", "hammer", "spear", "flail", "bow", "smasher", "shadow", "candy", "slayer"], null],
  cshield: [["none", "heater", "round", "kite", "tower"], null],
  metalc:  [Object.keys(METAL), null],
  trimc:   [Object.keys(TRIM), null],
  scalec:  [Object.keys(SCALES), null],
  scene:   [Object.keys(SCENES), null],
  // The monster, drawn in shapes by monster.js. It has its own area (Monsters), apart from the animal pets.
  mbody:   ["ABCDEF".split(""), null],
  mbodyc:  [MCOL, null],
  meyes:   [["human", "cute_dark", "blue", "yellow", "human_green", "human_blue", "human_red", "cute_light", "red", "angry_blue", "angry_green",
             "angry_red", "psycho_dark", "psycho_light", "closed_happy", "closed_feminine", "dead"], null],
  meyen:   [["2", "1", "3"], null],
  mbrows:  [["none", "A", "B", "C"], null],
  mmouth:  [["A", "closed_happy", "B", "C", "D", "E", "F", "G", "H", "I", "J", "closed_teeth", "closed_fangs", "closed_sad"], null],
  // "snotty" is a red nose with a drip: snot is a kind of nose, not its own choice
  mnose:   [["none", "red", "brown", "yellow", "green", "snotty"], null],
  marms:   ["ABCDE".split(""), null],
  mlegs:   ["ABCDE".split(""), null],
  mlimbc:  [MCOL, null],
  mtop:    [["none", "horn_small", "ear_round", "antenna_small", "horn_large", "ear", "antenna_large", "eye"], null],
  mtopc:   [MCOL, null],
  msize:   [Object.keys(PSIZES), null],
  // Pets: the animals (pets.js).
  pet:     [PETS, null],
  pcolour: [PCOLOURS, null],
  psize:   [Object.keys(PSIZES), null],
  // The Supermarket's food (food.js draws it): what it is, its colour or flavour ("natural" is its own), toppings, size.
  food:    [["cake", "cupcake", "doughnut", "pizza", "burger", "hotdog", "pancakes", "fruit"], null],
  fcolour: [["natural", "pink", "chocolate", "vanilla", "mint", "blue", "lemon", "purple", "rainbow"], null],
  ftop:    [["none", "sprinkles", "cherries", "strawberries", "chocchips", "sweets", "candles", "stars", "cream"], null],
  fsize:   [["normal", "small", "big"], null],
  // The Biomedical Research Institute's creatures (critters.js draws them): a part for each place, a pattern and two colours.
  chead:   [["axolotl", "platypus", "angler", "owl", "chameleon", "shark", "eyeball", "alien"], null],
  ctop:    [["none", "narwhal", "antlers", "antennae", "fin", "crystals", "propeller"], null],
  cbody:   [["round", "segments", "fish", "shell", "slime", "crystal"], null],
  cpattern:[["plain", "spots", "stripes", "scales", "glow"], null],
  clegs:   [["chicken", "frog", "spider", "tentacles", "springs", "wheels", "hover"], null],
  ctail:   [["none", "peacock", "scorpion", "curl", "fishtail", "fox", "lightning"], null],
  cwings:  [["none", "bat", "butterfly", "dragonfly", "feather", "rainbow", "jetpack"], null],
  ccol:    [["pink", "green", "teal", "blue", "purple", "red", "orange", "yellow", "brown", "grey", "white", "black"], null],
  ccol2:   [["yellow", "pink", "green", "teal", "blue", "purple", "red", "orange", "brown", "grey", "white", "black"], null],
  // The Alien Spaceship's aliens (alien.js draws them), out in space.
  albody:   [["blob", "bean", "brainy", "squat", "jelly"], null],
  alpattern:[["plain", "spots", "stripes", "stars", "glow", "belly"], null],
  aleyes:   [["two", "one", "three", "many", "stalks"], null],
  almouth:  [["smile", "grin", "o", "tongue", "fangs", "zigzag"], null],
  alant:    [["bobbles", "none", "zap", "curly", "dish", "horns", "light"], null],
  alarms:   [["noodle", "none", "claws", "tentacles", "robot"], null],
  allegs:   [["stubby", "tentacles", "springs", "hover", "wheel", "spider"], null],
  alextra:  [["none", "raygun", "crown", "bowtie", "cape", "visor", "helmet"], null],
  alcol:    [["green", "lime", "teal", "blue", "purple", "pink", "orange", "red", "yellow", "silver", "white", "black"], null],
  alcol2:   [["purple", "pink", "yellow", "green", "lime", "teal", "blue", "orange", "red", "silver", "white", "black"], null],
  // The Droid Factory's robots (droid.js draws them), out in space.
  drhead:   [["box", "dome", "tv", "can", "bug"], null],
  drtop:    [["antenna", "none", "siren", "propeller", "dish", "bolts"], null],
  dreyes:   [["lenses", "visor", "cyclops", "pixel", "goggles"], null],
  drmouth:  [["grille", "speaker", "smile", "teeth", "none"], null],
  drbody:   [["box", "barrel", "ball", "tank", "slim"], null],
  drchest:  [["dials", "heart", "core", "buttons", "vent", "none"], null],
  drarms:   [["hands", "pincers", "drills", "springs", "blasters", "none"], null],
  drlegs:   [["legs", "tracks", "wheel", "hover", "springs"], null],
  drcol:    [["silver", "steel", "gold", "copper", "red", "blue", "green", "orange", "yellow", "white", "black", "purple"], null],
  drglow:   [["cyan", "green", "red", "yellow", "pink", "purple", "white", "orange"], null],
  drextra:  [["none", "jetpack", "cape", "tophat", "bowtie", "toolbelt"], null],
  // The Town Hall's flag (flag.js draws it): the town's flag, which also goes to the moon.
  flshape:   [["rect", "swallow", "pennant"], null],
  flpattern: [["stripes", "plain", "halves", "bands", "cross", "nordic", "saltire", "diagonal", "quarters", "border", "triangle", "checks", "sunburst"], null],
  flc1:      [["blue", "white", "red", "yellow", "green", "navy", "orange", "purple", "pink", "teal", "black", "gold"], null],
  flc2:      [["white", "blue", "red", "yellow", "green", "navy", "orange", "purple", "pink", "teal", "black", "gold"], null],
  flc3:      [["red", "white", "blue", "yellow", "green", "navy", "orange", "purple", "pink", "teal", "black", "gold"], null],
  flemblem:  [["star", "none", "stars", "moon", "sun", "heart", "crown", "bolt", "paw", "tree", "planet", "rocket"], null],
  flemc:     [["yellow", "white", "red", "blue", "green", "navy", "orange", "purple", "pink", "teal", "black", "gold"], null],
  flspot:    [["middle", "hoist", "corner"], null],
  // The room: paint, and the furniture tabs from furniture.js. Picking furniture puts a new piece in the room.
  wall:    [Object.keys(WALLS), null],
  floor:   [Object.keys(FLOORS), null],
  ...Object.fromEntries(FURN_SLOTS.map(k => [k, [FURN[k], v => FA + v + "_SE.png"]])),
};
const AREAS = {
  // The People Shop: the everyday look. The magical choices (MAGIC, below) are in the Wizard's Tower instead.
  People: { tabs: { Body: { skin: "Skin", nose: "Nose" }, Face: { eyes: "Eyes", brows: "Eyebrows", mouth: "Mouth", extra: "Extras" },
               Hair: { hair: "Style", hairc: "Colour" }, Top: { shirt: "Style", shirtc: "Colour", sleeves: "Sleeves" },
               Bottoms: { legs: "Length", pantsc: "Colour", belt: "Belt" }, Shoes: { shoes: "Style", shoesc: "Colour" },
               Hats: { hat: "Hats", magicc: "Colour" }, "Dress-up": { back: "On your back", held: "In your hand", magicc: "Colour" } } },
  // The Wizard's Tower: the same person, made magical, and spells to cast on them (spells.js).
  Wizard: { tabs: { "Magic look": { skin: "Magic skin", eyes: "Magic eyes", mouth: "Magic mouth", hairc: "Magic hair" },
               "Magic hats": { hat: "Magic hats", magicc: "Colour" }, "Wings & tails": { back: "Wings", tail: "Tails" },
               Wands: { held: "In your hand", magicc: "Colour" }, Spells: "spells" } },
  // Superhero HQ: the same person as a superhero, and powers to use (also spells.js).
  Hero: { tabs: { Suit: { shirt: "Suit", shirtc: "Colour", belt: "Belt" }, "Mask & cape": { extra: "Mask", back: "On your back", magicc: "Colour" },
               Gear: { held: "In your hand", shoes: "Boots", shoesc: "Colour" }, Powers: "powers", Battle: "battle" } },
  // The Castle (castle.js): armour and weapons for the same person, and quests to go on.
  Castle: { tabs: { Armour: { helm: "Helmet", chest: "Body armour", greaves: "Leg armour" }, Weapons: { weapon: "Weapon", cshield: "Shield" },
               Colours: { metalc: "Metal", trimc: "Plumes, cloth and shield", scalec: "Dragon scales" }, Quests: "quests" } },
  // Where quests lead (questgames.js): only on the map during their quest.
  Goblins: { tabs: { "Bandit Camp": "goblins" } },
  Lair: { tabs: { "Dragon's Lair": "lair" } },
  Rampage: { tabs: { "Monster Rampage": "rampage" } },
  // The Library (library.js): books to read.
  Library: { tabs: { Bookshelf: "books", "Adventure book": "lbadv", "Make a comic": "cmmake", Decorate: "lbdeco" } },
  // The Bakery (bakery.js): recipes from the Bakery Takery board game.
  // The Old People's Home (oldies.js, oldninja.js).
  Oldies: { tabs: { Body: "odbody", Face: "odface", Hair: "odhair", Clothes: "odclothes", "Walking aids": "odaids", "Ninja class": "odninja" } },
  // The Ice Cream Parlour (icecream.js).
  Ices: { tabs: { Scoops: "icscoops", "Cones and tubs": "icbase", Sauces: "icsauce", Toppings: "ictops", "Eat it!": "iceat" } },
  // The Boat (boat.js), and out to the Ocean (ocean.js).
  Boat: { tabs: { "Which boat?": "btkind", Paint: "btpaint", "Sail and flag": "btsails", "On board": "btboard", Divers: "ocdivers", "Bits and bobs": "btbits" } },
  Fish: { tabs: { "Sea creature": "fskind", Colours: "fscol", Face: "fsface", "Dressing up": "fsdress", "The tank": "fstank", "In the Ocean": "fsout", Chips: "chips", "Eat them": "cheat" } },
  Atlantis: { tabs: { Buildings: "atlhomes", "Middle and top": "atlmid", "Round about": "atlround", "Sea and lights": "atlwater", Name: "atlname", "Sea serpent": "atlsea" } },
  // The School (school.js, schoolquiz.js).
  School: { tabs: { Room: "sclooks", "Desks and things": "scthings", "Teacher and class": "scclass", Maths: "scmaths", English: "scenglish", Science: "scscience" } },
  // The Record Store (records.js).
  Records: { tabs: { Style: "recstyle", Instruments: "recins", "Write the tune": "rectune", "Special effects": "recfx", Cover: "reccover", Listen: "reclisten" } },
  // The Toy Shop (toyshop.js). While the Jolly Man quest is on it has one more tab (northpole.js's poleTabs).
  Toys: { get tabs() { return { "Make a toy": "toymake", Colours: "toycol", Face: "toyface", Extras: "toyext", "What it does": "toydoes", ...(poleOn() ? { "Travel to the North Pole": "pole" } : {}) }; } },
  // The North Pole (northpole.js): Santa's Grotto (grotto.js), the Elves' Workshop (elfwork.js), the Reindeer Barn (reindeer.js).
  Grotto: { tabs: { "The Palace": "grpalace", Regalia: "grregal", Courtiers: "grcourt" } },
  Workshop: { tabs: { "Wrap presents": "ewplay", Workshop: "ewset" } },
  Barn: { tabs: { Reindeer: "rdpick", Looks: "rdlook", Powers: "rdpow" } },
  // The Dark Portal (portal.js), on both sides: in the town while its quest is on, and in the Monster Dimension.
  Portal: { tabs: { "Go through": "ptgo", "The portal": "ptcol", "The trip": "pttrip" } },
  Bakery: { tabs: { Recipes: "bkrecipes", "Create a recipe": "bkown", Bake: "bkbake", "The Spitooty": "bkspit", "My Bakery": "bkshow" } },
  // The Party Zone (party.js): every tab is a panel of its own.
  Party: { tabs: { Scene: "pscene", Guests: "guests", "Party effects": "pfx" } },
  // The home: one tab per room (furniture.js ROOMS), each with its own furniture and paint, then the visitors.
  Home: { tabs: { "Living room": { fliving: "Furniture", wall: "Walls", floor: "Floor" },
               Bedroom: { fbed: "Furniture", fdesk: "Desk", wall: "Walls", floor: "Floor" },
               Kitchen: { fkitchen: "Furniture", wall: "Walls", floor: "Floor" }, Bathroom: { fbath: "Furniture", wall: "Walls", floor: "Floor" },
               Visitors: "people" } },
  // The Supermarket (food.js): make a food, then feed it to someone in the Feed tab.
  Food: { tabs: { Food: { food: "Food", fsize: "Size" }, Colour: { fcolour: "Colour or flavour" }, Toppings: { ftop: "Toppings" }, Feed: "feed" } },
  // The Biomedical Research Institute (critters.js): weird creatures made by joining body parts.
  Lab: { tabs: { Head: { chead: "Head", ctop: "On top" }, Body: { cbody: "Body", cpattern: "Pattern" }, Legs: { clegs: "Legs" },
               "Tail & wings": { ctail: "Tail", cwings: "Wings" }, Colours: { ccol: "Main colour", ccol2: "Second colour" } } },
  // The Hypnosis Academy (hypno.js): hypnotise saved people in different ways, with swirly eyes.
  Hypno: { tabs: { Hypnotise: "hypno", "Swirly eyes": "swirls" } },
  // The Wedding Chapel (wedding.js): pick two saved characters and marry them; the album keeps every wedding.
  Wedding: { tabs: { Couple: "couple", Outfits: "outfits", "Wedding album": "album" } },
  // The Rocket Ship (rocket.js): customise the rocket, pick a crew, put them in spacesuits and blast off.
  Rocket: { tabs: { Rocket: "rshape", Paint: "rpaint", Crew: "crew", Spacesuits: "suits" } },
  // The Galactic Shipyard (shipyard.js), on the space map: build a spacecraft and fire its weapons.
  Shipyard: { tabs: { Ships: "sship", Hull: "shull", Trim: "strim", Engines: "sglow", Decals: "sdecal", Weapons: "sweapon" } },
  // The Space Beast (beast.js), on the space map: a giant beast hatched from a moon.
  Beast: { tabs: { Body: "bbody", Face: "bface", "Horns & wings": "bhorns", Pattern: "bpattern", Colours: "bcolour", Attack: "battack", "Space Battle": "sbattle" } },
  // The Monster Pit (gribbly.js), in the Monster Dimension: make a huge monster with far too many heads.
  Pit: { tabs: { Body: "gbody", Heads: "gheads", Legs: "glegs", "Back & tail": "gback", Colours: "gcolour", Breath: "gbreath" } },
  // The Doom Fortress (fortress.js), in the Monster Dimension: build it, defend it, then let them attack.
  Fortress: { tabs: { Fortress: "fokeep", Details: "fodetail", "Moat & traps": "fodig", Towers: "foarm", "Attack!": "fowar" } },
  // The Obsidian Throne (throne.js, kingfight.js), in the Monster Dimension: the King of the Monsters, and the battle with him.
  Throne: { tabs: { Body: "kgbody", Face: "kgface", "Throne room": "kghall", Powers: "kgpow", "Name and title": "kgname", "Battle!": "kfbattle" } },
  // The Wall of Horror (horrorwall.js), in the Monster Dimension: make it horrible, then smash it down.
  Horror: { tabs: { Wall: "whwalls", Face: "whfaces", "Nasty bits": "whbits", "Out here": "whout", "Smash!": "whsmash" } },
  // The Crown Monolith (monolith.js), in the Monster Dimension: make a crown or another artefact and fill it with crystals.
  Monolith: { tabs: { Artefact: "mokind", Crystals: "mogems", Looks: "molook", Powers: "mopow", "Try it on": "mowear" } },
  // The Shadow Labyrinth (labyrinth.js), in the Monster Dimension: a maze whose walls move, and doppelgangers to run from.
  Maze: { tabs: { Explorer: "lbwho", Maze: "lbmaze", Doppelgangers: "lbcopy", Treasure: "lbtreasure", Mood: "lbmood" } },
  // The Cinema (cinema.js): pick a genre and a beginning, middle and end, then watch the movie.
  Cinema: { tabs: { Genre: "mgenre", Beginning: "mstart", Middle: "mmiddle", End: "mend", Stars: "mstars" } },
  // The Black Hole (blackhole.js), in space: pick a volunteer and four weird choices, then Cross the Event Horizon.
  // Moon Landing (moon.js), on Earth's moon in space: pick a crew, land the Eagle, then things to do on the moon.
  Moon: { tabs: { Crew: "lucrew", Lander: "luship", Landing: "luland", Moonwalk: "luwalk" } },
  BlackHole: { tabs: { Volunteer: "bhwho", "The Pull": "bhfall", "The Inside": "bhinside", "The Someone": "bhmeet", "The Way Out": "bhout" } },
  // The Alien Spaceship (alien.js), on the space map (space.js): make an alien.
  Aliens: { tabs: { Body: { albody: "Shape", alpattern: "Pattern" }, Face: { aleyes: "Eyes", almouth: "Mouth" }, Antennae: { alant: "On top" },
               "Arms & legs": { alarms: "Arms", allegs: "Legs" }, Colours: { alcol: "Main colour", alcol2: "Second colour" }, Extras: { alextra: "Extras (tap as many as you like)" } } },
  // The Droid Factory (droid.js), on the space map's Sun Side: build a robot.
  Droids: { tabs: { Head: { drhead: "Head", drtop: "On top" }, Face: { dreyes: "Eyes", drmouth: "Mouth" }, Body: { drbody: "Body", drchest: "Chest" },
               "Arms & legs": { drarms: "Arms", drlegs: "Legs" }, Colours: { drcol: "Metal", drglow: "Lights" }, Extras: { drextra: "Extra" } } },
  // The Town Hall (flag.js): design the town's flag.
  Hall: { tabs: { "Shape & pattern": { flshape: "Shape", flpattern: "Pattern" }, Colours: { flc1: "First colour", flc2: "Second colour", flc3: "Third colour" },
               Emblem: { flemblem: "Emblem", flemc: "Emblem colour", flspot: "Where it goes" } } },
  Pets: { tabs: { Animal: { pet: "Animal" }, "Colour & size": { pcolour: "Colour", psize: "Size" } } },
  // The Troll Hole: build a troll (called the monster in the code, and in older saves).
  Trolls: { tabs: { Body: { mbody: "Shape", mbodyc: "Colour", msize: "Size" },
               Face: { meyes: "Eyes", meyen: "How many eyes", mbrows: "Eyebrows", mmouth: "Mouth", mnose: "Nose" },
               "Arms & legs": { marms: "Arms", mlegs: "Legs", mlimbc: "Colour" }, Head: { mtop: "On top", mtopc: "Colour" } } },
};
// A tab is either slots or, as a string, a panel drawn by its own file ("people": room.js).
const slotsOf = a => [...new Set(Object.values(AREAS[a].tabs).filter(t => typeof t === "object").flatMap(Object.keys))];
// Which room each Home tab shows.
const ROOM_OF_TAB = Object.fromEntries(Object.entries(ROOMS).map(([r, R]) => [R.name, r]));
// The buildings where a person is made: the People Shop, the Wizard's Tower and Superhero HQ.
const PERSON_AREAS = ["People", "Wizard", "Hero", "Castle"];
// The slots a saved person, pet or monster keeps. A person keeps what all three buildings offer, and the scene
// from before scenes moved out (the Party Zone will use them).
const PERSON = [...new Set([...PERSON_AREAS.flatMap(slotsOf), "scene"])], PETSLOTS = slotsOf("Pets"), MONSTER = slotsOf("Trolls"), FOODSLOTS = slotsOf("Food"), CRITSLOTS = slotsOf("Lab"), ALIENSLOTS = slotsOf("Aliens"), DROIDSLOTS = slotsOf("Droids"), FLAGSLOTS = slotsOf("Hall");
// The special choices of the Wizard's Tower (MAGIC) and Superhero HQ (HERO): shown in their own building and not in
// the People Shop. Those buildings also show each slot's first, everyday choice ("none", or the ordinary skin), so it
// can be taken off again. Where that isn't "none" (eyes, skin, a shirt…) it's the player's own everyday one (plainOf).
const MAGIC = { skin: ["alien", "ice", "violet", "gold"], eyes: ["cat", "star", "heart", "robot"], mouth: ["fangs"], hairc: ["rainbow"],
  hat: ["wizard", "halo", "horns", "antennae", "bunny", "cat"], back: ["angel", "bat", "butterfly", "dragon"],
  tail: SLOTS.tail[0].filter(v => v !== "none"), held: ["wand"] };
const HERO = { shirt: ["armour", "superhero"], belt: ["utility"], extra: ["mask", "visor"], back: ["cape", "jetpack"], held: ["shield"], shoes: ["rocket"] };
const KNIGHT = Object.fromEntries(slotsOf("Castle").map(k => [k, SLOTS[k][0].slice(1)]));
const SPECIAL = { Wizard: MAGIC, Hero: HERO, Castle: KNIGHT };
// What the first time through each quest wins: a slot and its value, shown in the Castle only once it's won.
const QUEST_PRIZES = { goblins: ["weapon", "smasher", "Goblin Smasher"], lair: ["chest", "dragon", "Dragon Scale armour"], portal: ["weapon", "shadow", "Shadow Sword"], jolly: ["weapon", "candy", "Candy Cane Sword"], rampage: ["weapon", "slayer", "Magic Slayer"] };
const notWon = (k, v) => Object.entries(QUEST_PRIZES).some(([q, [slot, val]]) => slot === k && val === v && !save.castle?.done?.[q]);
// The everyday choice somebody has for slot k: what they're wearing or, under something special, the last one they had
// (save.plain, by person; kept by keepPlain, called before a choice changes).
const isSpecial = (k, v) => Object.values(SPECIAL).some(L => (L[k] || []).includes(v));
const plainWho = () => save.people[save.editing]?.id ?? "new";
const keepPlain = k => { if (SLOTS[k] && SLOTS[k][0][0] !== "none" && (MAGIC[k] || HERO[k]) && !isSpecial(k, save.pick[k])) ((save.plain ||= {})[plainWho()] ||= {})[k] = save.pick[k]; };
const plainOf = k => { const all = SLOTS[k][0], now = save.pick[k], was = save.plain?.[plainWho()]?.[k] ?? save.plain?.new?.[k]; return all[0] === "none" ? "none" : all.includes(now) && !isSpecial(k, now) ? now : all.includes(was) ? was : all[0]; };
// The choices of slot k shown in area a.
const valuesIn = (a, k) => SPECIAL[a] && SPECIAL[a][k] ? (a === "Castle" ? SLOTS[k][0] : [plainOf(k), ...SLOTS[k][0].filter(v => SPECIAL[a][k].includes(v))]).filter((v, i) => (SPECIAL[a][k].includes(v) || i === 0) && !(a === "Castle" && notWon(k, v)))
  : SPECIAL[a] ? SLOTS[k][0] : SLOTS[k][0].filter(v => !Object.values(SPECIAL).some(L => (L[k] || []).includes(v)));

// Everything is open from the start. (The challenges that used to unlock things are kept in parked/, for later.)
