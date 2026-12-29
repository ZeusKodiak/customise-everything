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
  extra:   [["none", "glasses", "sunglasses", "freckles", "blush", "moustache", "beard", "eyepatch", "mask", "visor", "snorkel", "divemask", "goggles", "bandit", "longbeard", "thirdeye", "flour", "chocface"], null],
  hair:    [["crop", "side", "spiky", "long", "bob", "none", "buzz", "ponytail", "quiff", "bun", "afro", "bunches", "mohawk", "curly", "swept"], null],
  hairc:   [[...Object.keys(PC.hair), "rainbow"], null],
  shirt:   [["tee", "stripes", "collar", "hoodie", "star", "jacket", "armour", "superhero", "wetsuit"], null],
  shirtc:  [Object.keys(PC.shirt), null],
  sleeves: [["long", "short", "shorter"], null],
  legs:    [["long", "short", "shorter", "skirt"], null],
  pantsc:  [Object.keys(PC.pants), null],
  belt:    [["none", "brown", "black", "gold", "utility"], null],
  shoes:   [["trainers", "boots", "smart", "wellies", "rocket", "flippers", "heroboots", "curly"], null],
  shoesc:  [Object.keys(PC.shoe), null],
  hat:     [["none", "cap", "beanie", "crown", "wizard", "party", "tophat", "horns", "halo", "antennae", "bunny", "cat", "flower", "divehelm"], null],
  back:    [["none", "backpack", "cape", "angel", "bat", "butterfly", "dragon", "jetpack", "scuba", "airtanks", "spacejets", "ragged", "lightwings", "jetwings"], null],
  tail:    [["none", "cat", "fox", "dragon", "devil", "lightning"], null],
  held:    [["none", "balloon", "wand", "icecream", "shield", "fishnet", ...Object.keys(MORE_CLOTHES.held)], null],
  magicc:  [Object.keys(PC.magic), null],
  // Costumes (costumes.js): a whole suit and its colour, something on the head, gloves, and a hero's emblem.
  suit:    [["none", ...Object.keys(COS_SUIT)], null],
  suitc:   [Object.keys(SUIT_COL), null],
  topper:  [["none", ...Object.keys(COS_TOP)], null],
  gloves:  [["none", ...Object.keys(COS_GLOVE)], null],
  emblem:  [["none", ...Object.keys(COS_EMBLEM)], null],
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
  // The Café's food (food.js draws it) and drinks (drinks.js): what it is, its colour or flavour ("natural" is its own), toppings, size.
  food:    [["cake", "cupcake", "doughnut", "pizza", "burger", "hotdog", "pancakes", "fruit", "tea", "coffee", "cappuccino", "hotchoc", "berry", "milkshake", "smoothie", "lemonade", "cola", "juice", "slushy", "bubbletea", "potion"], null],
  fcolour: [["natural", "pink", "chocolate", "vanilla", "mint", "blue", "lemon", "purple", "rainbow"], null],
  ftop:    [["none", "sprinkles", "cherries", "strawberries", "chocchips", "sweets", "candles", "stars", "cream", "marshmallows", "umbrella", "lemon", "choccystick", "gummyworm"], null],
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
// A house's main tabs: the second and third make a person (the area People), the others are the house itself (Home).
const HOUSE_GROUPS = { "👪 Who lives here": ["Who lives here"], "🙂 Make a person": ["Body", "Face", "Hair"], "👕 Their clothes": ["Top", "Bottoms", "Shoes", "Hats", "Dress-up"],
  "🛋️ Rooms": ["Living room", "Bedroom", "Kitchen", "Bathroom", "Visitors"], "🏡 Outside": ["Kind of house", "Doors and windows", "Garden", "Roof and extras"] };
const AREAS = {
  // Making a person: the everyday look. This is inside every house (houses.js), so it shares its row of main tabs with Home. The magical
  // choices (MAGIC, below) are in the Wizard's Tower instead.
  People: { get groups() { return HOUSE_GROUPS; },
            tabs: { Body: { skin: "Skin", nose: "Nose" }, Face: { eyes: "Eyes", brows: "Eyebrows", mouth: "Mouth", extra: "Extras" },
               Hair: { hair: "Style", hairc: "Colour" }, Top: { shirt: "Style", shirtc: "Colour", sleeves: "Sleeves" },
               Bottoms: { legs: "Length", pantsc: "Colour", belt: "Belt" }, Shoes: { shoes: "Style", shoesc: "Colour" },
               Hats: { hat: "Hats", magicc: "Colour" }, "Dress-up": { back: "On your back", held: "In your hand", magicc: "Colour" } } },
  // The Clothes Shop (clothes.js): everything there is to wear, from every building, for their everyday look. A row shows all of ALL_IN.
  Clothes: { groups: { "🧥 Clothes": ["Head", "Body", "Legs and feet", "Hands", "Back and tail"], "🙂 Body": ["Face", "Hair", "Skin"], "🧺 Outfits": ["Outfits"] },
             tabs: { Head: { hat: "Hats, helmets and crowns", magicc: "Colour", metalc: "Helmet's metal", trimc: "Helmet's plumes and cloth" }, Body: { shirt: "Tops, suits and armour", shirtc: "Top's colour", sleeves: "Sleeves", suitc: "Suit's colour", magicc: "Second colour", metalc: "Armour's metal", trimc: "Armour's cloth", emblem: "Emblem", scalec: "Dragon scales" },
               "Legs and feet": { legs: "Bottoms", pantsc: "Colour", belt: "Belt", greaves: "Leg armour", metalc: "Leg armour's metal", shoes: "Shoes", shoesc: "Shoes' colour" }, Hands: { held: "In your hand", weapon: "Weapons", cshield: "Shields", metalc: "Metal", trimc: "Shield's colour", gloves: "Gloves", magicc: "Colour" }, "Back and tail": { back: "On your back", tail: "Tails", magicc: "Colour" },
               Face: { extra: "On your face", eyes: "Eyes", brows: "Eyebrows", nose: "Nose", mouth: "Mouth" }, Hair: { hair: "Style", hairc: "Colour" }, Skin: { skin: "Skin" }, Outfits: "clfits" } },
  // The Wizard's Tower: the same person, made magical, and spells to cast on them (spells.js).
  Wizard: { groups: { "🧍 Your wizard": ["Whole outfits", "Magic look", "Robes and hats", "Wings & tails", "In your hand"], "🪄 Spells": ["Spells"] },
            tabs: { "Whole outfits": "fitsets", "Magic look": { skin: "Magic skin", eyes: "Magic eyes", mouth: "Magic mouth", hairc: "Magic hair", extra: "On your face" },
               "Robes and hats": { suit: "Robe", suitc: "Robe's colour", hat: "Magic hats", magicc: "Hat's colour", shoes: "Shoes" }, "Wings & tails": { back: "Wings", tail: "Tails", magicc: "Colour" },
               "In your hand": { held: "In your hand", magicc: "Colour" }, Spells: "spells" } },
  // Superhero HQ: the same person as a superhero, and powers to use (also spells.js).
  // Its other tabs are the building itself (heroes.js) and the Superhero Teams (team.js).
  Hero: { groups: { "🧍 Your hero": ["Whole outfits", "Suit", "Mask & cape", "Gear", "Secret identity"], "🏢 HQ": ["Outside", "Roof and door", "Control room", "Gadgets", "HQ's name"], "🦸 Team": ["Members", "Logo"], "💥 Powers": ["Powers"], "⚔️ Battle": ["Battle"] },
          tabs: { "Whole outfits": "fitsets", Suit: { suit: "Suit", suitc: "Suit's colour", magicc: "Second colour", emblem: "Emblem", shirt: "Just the top", shirtc: "Top's colour", belt: "Belt" }, "Mask & cape": { extra: "Mask", topper: "On your head", back: "On your back", magicc: "Colour" },
               Gear: { held: "In your hand", gloves: "Gloves", shoes: "Boots", shoesc: "Boots' colour" }, "Secret identity": "hqwho", Outside: "hqout", "Roof and door": "hqtop", "Control room": "hqroom", Gadgets: "hqgear", "HQ's name": "hqname", Members: "tmwho", Logo: "tmlogo", Powers: "powers", Battle: "battle" } },
  // The Castle (castle.js): armour and weapons for the same person, and quests to go on.
  Castle: { groups: { "🧍 Your knight": ["Whole outfits", "Armour", "Weapons", "Colours"], "📜 Quests": ["Quests"] },
            tabs: { "Whole outfits": "fitsets", Armour: { helm: "Helmet", chest: "Body armour", greaves: "Leg armour", hat: "Crown" }, Weapons: { weapon: "Weapon", cshield: "Shield" },
               Colours: { metalc: "Metal", trimc: "Plumes, cloth and shield", scalec: "Dragon scales" }, Quests: "quests" } },
  // Where quests lead (questgames.js): only on the map during their quest.
  Goblins: { tabs: { "Bandit Camp": "goblins" } },
  Lair: { tabs: { "Dragon's Lair": "lair" } },
  Rampage: { tabs: { "Monster Rampage": "rampage" } },
  // The Library (library.js): books to read.
  Library: { tabs: { Bookshelf: "books", "Adventure book": "lbadv", "Make a comic": "cmmake", Decorate: "lbdeco" } },
  // The Bakery (bakery.js): recipes from the Bakery Takery board game.
  // The Old People's Home (oldies.js, oldninja.js).
  Oldies: { groups: { "🧓 Old person": ["Body", "Eyes", "Nose and mouth", "Hair", "Top", "Bottoms and shoes", "Walking aids"], "🥷 Ninja class": ["Ninja class"] },
    tabs: { Body: "odbody", Eyes: "odeyes", "Nose and mouth": "odface", Hair: "odhair", Top: "odtop", "Bottoms and shoes": "odlegs", "Walking aids": "odaids", "Ninja class": "odninja" } },
  // The Ice Cream Parlour (icecream.js).
  Ices: { groups: { "🍦 Ice cream": ["Scoops", "Cones and tubs", "Sauces", "Toppings"], "😋 Eat it!": ["Eat it!"] },
    tabs: { Scoops: "icscoops", "Cones and tubs": "icbase", Sauces: "icsauce", Toppings: "ictops", "Eat it!": "iceat" } },
  // The Boat (boat.js), and out to the Ocean (ocean.js).
  Boat: { groups: { "⛵ Boat": ["Which boat?", "Paint", "Sail and flag", "On board", "Bits and bobs"], "🤿 Divers": ["Divers"], "👕 Outfits": ["Whole outfits", "Clothes", "Hats and faces", "Hands and back"] },
    tabs: { "Which boat?": "btkind", Paint: "btpaint", "Sail and flag": "btsails", "On board": "btboard", "Bits and bobs": "btbits", Divers: "ocdivers", "Whole outfits": "ocsets", Clothes: "ocbody", "Hats and faces": "ochead", "Hands and back": "ochands" } },
  Fish: { groups: { "🐟 Sea creature": ["Sea creature", "Colours", "Face", "Dressing up"], "🌊 Tank and Ocean": ["The tank", "In the Ocean"], "🍟 Chips": ["Chips", "Eat them"] },
    tabs: { "Sea creature": "fskind", Colours: "fscol", Face: "fsface", "Dressing up": "fsdress", "The tank": "fstank", "In the Ocean": "fsout", Chips: "chips", "Eat them": "cheat" } },
  // The Underwater HQ (seahq.js) and its game (perils.js).
  SeaHQ: { groups: { "🌊 Outside": ["The base", "On top", "Round about", "Name"], "🖥️ Inside": ["Control room", "Gadgets"], "🦸 On duty": ["On duty"], "🚨 Missions": ["Missions"] },
    tabs: { "The base": "uhbase", "On top": "uhtop", "Round about": "uhround", Name: "uhname", "Control room": "uhroom", Gadgets: "uhgear", "On duty": "uhduty", Missions: "uhperil" } },
  Atlantis: { groups: { "🏛️ City": ["Buildings", "Middle and top", "Round about", "Sea and lights", "Name"], "🐉 Sea serpent": ["Sea serpent"] },
    tabs: { Buildings: "atlhomes", "Middle and top": "atlmid", "Round about": "atlround", "Sea and lights": "atlwater", Name: "atlname", "Sea serpent": "atlsea" } },
  // The School (school.js, schoolquiz.js).
  School: { groups: { "🏫 Classroom": ["Room", "Desks and things", "Teacher and class"], "✏️ Lessons": ["Maths", "English", "Science"] },
    tabs: { Room: "sclooks", "Desks and things": "scthings", "Teacher and class": "scclass", Maths: "scmaths", English: "scenglish", Science: "scscience" } },
  // The Record Store (records.js).
  Records: { groups: { "🎵 Music": ["Style", "Instruments", "Write the tune", "Special effects"], "💿 Cover": ["Cover"], "🎧 Listen": ["Listen"] },
    tabs: { Style: "recstyle", Instruments: "recins", "Write the tune": "rectune", "Special effects": "recfx", Cover: "reccover", Listen: "reclisten" } },
  // The Toy Shop (toyshop.js). While the Jolly Man quest is on it has one more tab (northpole.js's poleTabs).
  Toys: { get tabs() { return { "Make a toy": "toymake", Colours: "toycol", Face: "toyface", Extras: "toyext", "What it does": "toydoes", ...(poleOn() ? { "Travel to the North Pole": "pole" } : {}) }; } },
  // The North Pole (northpole.js): Santa's Grotto (grotto.js), the Elves' Workshop (elfwork.js), the Reindeer Barn (reindeer.js).
  Grotto: { tabs: { "The Palace": "grpalace", Regalia: "grregal", Courtiers: "grcourt" } },
  Workshop: { tabs: { "Wrap presents": "ewplay", Workshop: "ewset" } },
  Barn: { tabs: { Reindeer: "rdpick", Looks: "rdlook", Powers: "rdpow" } },
  // The Dark Portal (portal.js), on both sides: in the town while its quest is on, and in the Monster Dimension.
  Portal: { tabs: { "Go through": "ptgo", "The portal": "ptcol", "The trip": "pttrip" } },
  Bakery: { groups: { "🥣 Baking": ["Recipes", "Create a recipe", "Bake", "The Spitooty"], "🧑‍🍳 Baker": ["Whole outfits", "Aprons", "Hats and faces", "In their hands"], "🏪 My Bakery": ["My Bakery"] },
    tabs: { Recipes: "bkrecipes", "Create a recipe": "bkown", Bake: "bkbake", "The Spitooty": "bkspit", "Whole outfits": "bksets", Aprons: "bkbody", "Hats and faces": "bkhead", "In their hands": "bkhands", "My Bakery": "bkshow" } },
  // The Party Zone (party.js): every tab is a panel of its own.
  Party: { tabs: { Scene: "pscene", Guests: "guests", "Party effects": "pfx" } },
  // The home: one tab per room (furniture.js ROOMS), each with its own furniture and paint, then the visitors.
  Home: { get groups() { return HOUSE_GROUPS; }, tabs: { "Living room": { fliving: "Furniture", wall: "Walls", floor: "Floor" },
               Bedroom: { fbed: "Furniture", fdesk: "Desk", wall: "Walls", floor: "Floor" },
               Kitchen: { fkitchen: "Furniture", wall: "Walls", floor: "Floor" }, Bathroom: { fbath: "Furniture", wall: "Walls", floor: "Floor" },
               Visitors: "people", "Who lives here": "lives", "Kind of house": "hokind", "Doors and windows": "hodoors", "Garden": "hogarden", "Roof and extras": "horoof" } },
  // The Supermarket (market.js): products for its eight aisles, and the Trolley Dash (trolley.js).
  Market: { groups: { "🥫 Products": ["What it is", "Packet", "Colours", "Faces and extras", "Name and price"], "🛒 Shopping": ["Trolley Dash", "Your trolley"] },
    tabs: { "What it is": "mkwhat", Packet: "mkpack", Colours: "mkcol", "Faces and extras": "mkface", "Name and price": "mkname", "Trolley Dash": "tdgame", "Your trolley": "tdlook" } },
  // The Playground (playground.js, playkit.js), and playing in it (playtime.js).
  Playground: { groups: { "🛝 Playground": ["Things to play on", "Colours and extras", "The place"], "🎉 Play": ["Playtime", "Who's coming?"] },
    tabs: { "Things to play on": "pgkit", "Colours and extras": "pglook", "The place": "pgplace", Playtime: "pgplay", "Who's coming?": "pgwho" } },
  // The Town Square (square.js).
  Square: { tabs: { "In the middle": "tqmid", "The town's power": "tqheart", "Round the edge": "tqplace", "Name and ground": "tqname" } },
  // The Board Games Shop (boardgames.js), and playing the games (boardplay.js).
  Games: { groups: { "🎲 The game": ["Which game?", "Look", "Pieces"], "📜 Rules": ["Twists", "Rules"], "🎉 Play": ["Play it!"] }, tabs: { "Which game?": "gmkind", Look: "gmlook", Pieces: "gmparts", Twists: "gmsquares", Rules: "gmrules", "Play it!": "bqplay" } },
  // The Farm (farm.js), and the jobs to do there (farmwork.js).
  Farm: { groups: { "🏡 The farm": ["Farm", "Crops"], "🐄 Animals": ["Cows", "Sheep", "Hens", "Friends"], "👩‍🌾 Jobs": ["Grow crops", "Milk the cows", "Shear the sheep", "Collect the eggs"] },
    tabs: { Farm: "fmfarm", Crops: "fmcrops", Cows: "fmcow", Sheep: "fmsheep", Hens: "fmhen", Friends: "fmpals", "Grow crops": "fjcrop", "Milk the cows": "fjmilk", "Shear the sheep": "fjshear", "Collect the eggs": "fjegg" } },
  // The Café (food.js, drinks.js): make a food or a drink, then serve it to someone. FOOD_TABS says which are in which tab.
  Food: { tabs: { Food: { food: "Food", fsize: "Size" }, "Hot drinks": { food: "Hot drinks", fsize: "Size" }, "Cold drinks": { food: "Cold drinks", fsize: "Size" }, Colour: { fcolour: "Colour or flavour" }, "On top": { ftop: "On top" }, "Serve it": "feed" } },
  // The Biomedical Research Institute (critters.js): weird creatures made by joining body parts.
  Lab: { tabs: { Head: { chead: "Head", ctop: "On top" }, Body: { cbody: "Body", cpattern: "Pattern" }, Legs: { clegs: "Legs" },
               "Tail & wings": { ctail: "Tail", cwings: "Wings" }, Colours: { ccol: "Main colour", ccol2: "Second colour" } } },
  // The Hypnosis Academy (hypno.js): hypnotise saved people in different ways, with swirly eyes.
  Hypno: { tabs: { Hypnotise: "hypno", "Swirly eyes": "swirls" } },
  // The Wedding Chapel (wedding.js): pick two saved characters and marry them; the album keeps every wedding.
  Wedding: { groups: { "💒 Wedding": ["Couple"], "👗 Outfits": ["Whole outfits", "Clothes", "On their heads", "Holding"], "📖 Album": ["Wedding album"] },
    tabs: { Couple: "couple", "Whole outfits": "wdsets", Clothes: "wdbody", "On their heads": "wdhead", Holding: "wdhands", "Wedding album": "album" } },
  // The Rocket Ship (rocket.js): customise the rocket, pick a crew, put them in spacesuits and blast off.
  Rocket: { groups: { "🚀 Rocket": ["Rocket", "Paint"], "🧑‍🚀 Crew": ["Crew"], "👩‍🚀 Spacesuits": ["Whole outfits", "Suits", "Helmets", "Hands and back"] },
    tabs: { Rocket: "rshape", Paint: "rpaint", Crew: "crew", "Whole outfits": "rksets", Suits: "rkbody", Helmets: "rkhead", "Hands and back": "rkhands" } },
  // The Galactic Shipyard (shipyard.js), on the space map: build a spacecraft and fire its weapons.
  Shipyard: { groups: { "🛸 Ship": ["Ships", "Hull", "Trim", "Engines", "Decals"], "💥 Weapons": ["Weapons"] },
    tabs: { Ships: "sship", Hull: "shull", Trim: "strim", Engines: "sglow", Decals: "sdecal", Weapons: "sweapon" } },
  // The Space Beast (beast.js), on the space map: a giant beast hatched from a moon.
  Beast: { groups: { "🐲 Beast": ["Body", "Face", "Horns & wings", "Pattern", "Colours", "Attack"], "⚔️ Space Battle": ["Space Battle"] },
    tabs: { Body: "bbody", Face: "bface", "Horns & wings": "bhorns", Pattern: "bpattern", Colours: "bcolour", Attack: "battack", "Space Battle": "sbattle" } },
  // The Monster Pit (gribbly.js), in the Monster Dimension: make a huge monster with far too many heads.
  Pit: { tabs: { Body: "gbody", Heads: "gheads", Legs: "glegs", "Back & tail": "gback", Colours: "gcolour", Breath: "gbreath" } },
  // The Doom Fortress (fortress.js), in the Monster Dimension: build it, defend it, then let them attack.
  Fortress: { groups: { "🏰 Fortress": ["Fortress", "Roofs", "Gate and lights", "Decorations"], "🛡️ Defences": ["Moat & traps", "Towers"], "⚔️ Attack!": ["Attack!"] },
    tabs: { Fortress: "fokeep", Roofs: "foroof", "Gate and lights": "fogate", Decorations: "fodetail", "Moat & traps": "fodig", Towers: "foarm", "Attack!": "fowar" } },
  // The Obsidian Throne (throne.js, kingfight.js), in the Monster Dimension: the King of the Monsters, and the battle with him.
  Throne: { groups: { "👑 King": ["Body", "Cloak and arms", "Eyes", "Mouth and crown", "Name and title"], "🏰 Throne room": ["Throne room"], "⚔️ Battle": ["Powers", "Battle!"] },
    tabs: { Body: "kgbody", "Cloak and arms": "kgcloak", Eyes: "kgeyes", "Mouth and crown": "kgface", "Throne room": "kghall", Powers: "kgpow", "Name and title": "kgname", "Battle!": "kfbattle" } },
  // The Wall of Horror (horrorwall.js), in the Monster Dimension: make it horrible, then smash it down.
  Horror: { groups: { "🧱 Wall": ["Wall", "Face", "Nasty bits", "Out here"], "💥 Smash!": ["Smash!"] },
    tabs: { Wall: "whwalls", Face: "whfaces", "Nasty bits": "whbits", "Out here": "whout", "Smash!": "whsmash" } },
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
// Buildings with a lot of tabs sort them into groups: { group: [its tabs] }, shown as a row above them (tabGroup: the one a tab is in).
const tabGroup = (a, t) => AREAS[a].groups && Object.keys(AREAS[a].groups).find(g => AREAS[a].groups[g].includes(t));
// A tab is either slots or, as a string, a panel drawn by its own file ("people": room.js).
const slotsOf = a => [...new Set(Object.values(AREAS[a].tabs).filter(t => typeof t === "object").flatMap(Object.keys))];
// Which room each Home tab shows.
const ROOM_OF_TAB = Object.fromEntries(Object.entries(ROOMS).map(([r, R]) => [R.name, r]));
// Where My people are listed: the houses, where people are made, and the buildings that only dress people already made (DRESS_AREAS).
const PERSON_AREAS = ["People", "Clothes", "Wizard", "Hero", "Castle"];
const DRESS_AREAS = ["Clothes", "Wizard", "Hero", "Castle"];
// The slots a saved person, pet or monster keeps. A person keeps what all three buildings offer, and the scene
// from before scenes moved out (the Party Zone will use them).
const PERSON = [...new Set([...PERSON_AREAS.flatMap(slotsOf), "suit", "suitc", "topper", "gloves", "emblem", "helm", "chest", "weapon", "scene"])], PETSLOTS = slotsOf("Pets"), MONSTER = slotsOf("Trolls"), FOODSLOTS = slotsOf("Food"), CRITSLOTS = slotsOf("Lab"), ALIENSLOTS = slotsOf("Aliens"), DROIDSLOTS = slotsOf("Droids"), FLAGSLOTS = slotsOf("Hall");
// The special choices of each building that has outfits: shown there (and in the Clothes Shop), and not where people are made. Those
// buildings also show what the person has on every day, so it can go back to that.
const MAGIC = { skin: ["alien", "ice", "violet", "gold"], eyes: ["cat", "star", "heart", "robot"], mouth: ["fangs"], hairc: ["rainbow"], extra: ["longbeard", "thirdeye"],
  suit: ["robe"], hat: ["wizard", "halo", "horns", "antennae", "bunny", "cat"], back: ["angel", "bat", "butterfly", "dragon"], shoes: ["curly"],
  tail: SLOTS.tail[0].filter(v => v !== "none"), held: ["wand", "staff", "broom", "spellbook", "crystalball"] };
const HERO = { suit: ["hclassic", "hpanel", "hzigzag", "hstealth", "hcosmic"], shirt: ["armour", "superhero"], belt: ["utility"], extra: ["mask", "visor", "goggles", "bandit"], topper: ["cowl", "winghelm", "hood"], back: ["cape", "ragged", "jetpack", "jetwings", "lightwings"],
  held: ["shield", "orb", "boltheld", "grapple"], gloves: ["gauntlets"], shoes: ["rocket", "heroboots"], emblem: Object.keys(COS_EMBLEM) };
const KNIGHT = { ...Object.fromEntries(["helm", "chest", "greaves", "weapon", "cshield"].map(k => [k, SLOTS[k][0].slice(1)])), hat: ["crown"] };
const SPACE_WEAR = { suit: ["space", "flight"], topper: ["bubble", "visorhelm", "retro", "cathelm"], back: ["airtanks", "spacejets"], held: ["blaster", "spaceflag"] };
const WED_WEAR = { suit: ["dress", "gown", "tux", "whitesuit", "sparkle"], topper: ["veil", "wedhat", "flowers", "tiara", "bigbow"], held: ["bouquet", "rose", "weddingcake"], gloves: ["silk"] };
const SEA_WEAR = { suit: ["sailor", "pirate", "lifejacket", "ring", "mermaid"], topper: ["captain", "sailorhat", "piratehat"], hat: ["divehelm"], extra: ["snorkel", "divemask", "eyepatch"], shirt: ["wetsuit"], back: ["scuba"], shoes: ["flippers"], held: ["fishnet", "trident", "spyglass"], gloves: ["hook"] };
const BAKE_WEAR = { suit: ["apron", "aprons", "apronc", "chefcoat"], topper: ["chefhat", "bakercap", "kerchief", "cupcake"], held: ["rollingpin", "whisk", "woodspoon", "cakeheld"], gloves: ["mitts"], extra: ["flour", "chocface"] };
const SPECIAL = { Wizard: MAGIC, Hero: HERO, Castle: KNIGHT, Rocket: SPACE_WEAR, Wedding: WED_WEAR, Harbour: SEA_WEAR, Bakery: BAKE_WEAR };
// The Clothes Shop puts these together in one row: whichever is on the outside is the one that's lit.
const ALL_IN = { hat: ["hat", "helm", "topper"], shirt: ["shirt", "chest", "suit"] };
// What the first time through each quest wins: a slot and its value, shown in the Castle only once it's won.
const QUEST_PRIZES = { goblins: ["weapon", "smasher", "Goblin Smasher"], lair: ["chest", "dragon", "Dragon Scale armour"], portal: ["weapon", "shadow", "Shadow Sword"], jolly: ["weapon", "candy", "Candy Cane Sword"], rampage: ["weapon", "slayer", "Magic Slayer"] };
const notWon = (k, v) => Object.entries(QUEST_PRIZES).some(([q, [slot, val]]) => slot === k && val === v && !save.castle?.done?.[q]);
const isSpecial = (k, v) => Object.values(SPECIAL).some(L => (L[k] || []).includes(v));
// The choices of slot k shown in area (or for the outfit of) a; p is who it's for. The special ones come after what they have on every day.
const FOOD_TABS = { Food: SLOTS.food[0].slice(0, 8), "Hot drinks": SLOTS.food[0].slice(8, 13), "Cold drinks": SLOTS.food[0].slice(13) };
const valuesIn = (a, k, p = save.pick) => {
  const all = SLOTS[k][0], L = SPECIAL[a]; if (k === "food" && a === "Food") return FOOD_TABS[tab] || all;
  if (a === "Clothes") return all.filter(v => !notWon(k, v));
  if (!L) return PERSON.includes(k) ? all.filter(v => !isSpecial(k, v) || k === "magicc") : all;
  if (!L[k]) return all;   // colours
  return [...new Set([...(all[0] === "none" ? ["none"] : []), p[k], ...all.filter(v => L[k].includes(v))])].filter(v => !notWon(k, v));
};

// Everything is open from the start. (The challenges that used to unlock things are kept in parked/, for later.)
