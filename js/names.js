// Made-up names for the dice in the name box. Three kinds: plain names, titled names built from two parts
// ("Captain" + "Sock"), and, for pets, pet-ish names. randomName(word) never gives a name already saved, and
// doesn't repeat one until it has been through the rest (each pool is a shuffled bag that refills when empty).
const NAME_FIRST = [
  // Short and punchy
  "Zog", "Pip", "Rex", "Jet", "Kit", "Dot", "Fizz", "Moss", "Bean", "Zap", "Bop", "Fen", "Wren", "Ash", "Bo", "Cy", "Dex", "Echo",
  "Finn", "Gus", "Hux", "Ivy", "Jax", "Kai", "Lux", "Max", "Ned", "Oz", "Pez", "Quin", "Rio", "Sky", "Taz", "Uma", "Vex", "Wiz",
  "Xan", "Yo-Yo", "Zed", "Ace", "Bix", "Cog", "Dash", "Flick", "Gizmo", "Hop", "Ink", "Jinx", "Koda", "Lark", "Mox", "Nix",
  // Space and sky
  "Luna", "Nova", "Comet", "Orbit", "Astro", "Cosmo", "Nebula", "Starla", "Sol", "Vega", "Pluto", "Juno", "Rocket", "Meteor",
  "Galaxy", "Zenith", "Aurora", "Blaze", "Thunder", "Storm", "Breeze", "Misty", "Rainbow", "Sunny", "Frost", "Hail", "Flash",
  // Food
  "Biscuit", "Pickle", "Waffles", "Noodle", "Toast", "Mango", "Muffin", "Nugget", "Pretzel", "Crumpet", "Dumpling", "Sprinkles",
  "Pancake", "Jellybean", "Cupcake", "Marmite", "Custard", "Peaches", "Pumpkin", "Turnip", "Radish", "Kiwi", "Coconut", "Olive",
  "Pepper", "Ginger", "Nutmeg", "Cocoa", "Fudge", "Toffee", "Popcorn", "Sherbet", "Wasabi", "Taco", "Burrito", "Gnocchi", "Bagel",
  "Pudding", "Crouton", "Meatball", "Brownie", "Churro", "Macaroni", "Ravioli", "Lolly", "Gumdrop", "Treacle", "Banoffee",
  // Nature
  "Sprout", "Pebble", "Acorn", "Clover", "Fern", "Maple", "Willow", "Hazel", "Basil", "Sage", "Juniper", "Thistle", "Poppy",
  "Daisy", "Bramble", "Conker", "Puddle", "Boulder", "Cobble", "Twig", "Rowan", "Briar", "Pinecone", "Seaweed", "Coral", "Reef",
  // Silly sounds
  "Bubbles", "Ziggy", "Wobble", "Boing", "Squeak", "Zoom", "Kerplunk", "Fizzwick", "Bonk", "Snorkel", "Doodle", "Flapjack",
  "Gadget", "Widget", "Sprocket", "Bloop", "Zippy", "Wiggles", "Bumble", "Tumble", "Jumble", "Snickers", "Giggles", "Hiccup",
  "Kazoo", "Banjo", "Tuba", "Bongo", "Pogo", "Scooter", "Skipper", "Yodel", "Wibble", "Flump", "Splodge", "Gloop", "Fluff",
  // Proper-sounding
  "Arlo", "Bea", "Cleo", "Dora", "Elsie", "Felix", "Gwen", "Hugo", "Iris", "Jude", "Kip", "Lottie", "Milo", "Nell", "Otis",
  "Percy", "Rosie", "Stan", "Tilly", "Ursula", "Vince", "Winnie", "Yara", "Zara", "Albie", "Bertie", "Cecil", "Doris", "Ernie",
  "Florence", "Gordon", "Hattie", "Ivor", "Jasper", "Kenneth", "Lionel", "Mabel", "Norris", "Olga", "Prudence", "Reggie",
  "Sylvia", "Trevor", "Agatha", "Barnaby", "Clarence", "Dorothy", "Edwin", "Fenella", "Gertrude", "Horace", "Imogen", "Mildred",
];
const NAME_TITLE = ["Captain", "Sir", "Lady", "Professor", "Doctor", "Little", "Big", "King", "Queen", "Agent", "Prince",
  "Princess", "Major", "Granny", "Grandpa", "Uncle", "Auntie", "Baron", "Duchess", "Count", "Mister", "Madam", "Chief",
  "Admiral", "Detective", "Wizard", "Lord", "Commander", "Sergeant", "Mayor", "Judge", "Coach", "Chef", "Super", "Mega", "Tiny"];
const NAME_SILLY = ["Sock", "Wobble", "Pants", "Noodle", "Sprinkles", "Biscuit", "Fluffybottom", "Puddle", "Wigglesworth",
  "Crumpet", "Bumblebee", "Toenail", "Spoon", "Kettle", "Teapot", "Jellyfish", "Cabbage", "Parsnip", "Sausage", "Muffin",
  "Bubblegum", "Doughnut", "Snail", "Custard", "Gherkin", "Pigeon", "Trousers", "Slipper", "Bobblehat", "Moustache", "Sneeze",
  "Hiccups", "Bellybutton", "Pickles", "Waffle", "Jelly", "Banana", "Potato", "Turnip", "Scramble", "Fishfinger", "Lightning",
  "Thunderpants", "Sparkle", "Glitter", "Rainbow", "Rocket", "Comet", "Stardust", "Moonbeam", "Fizzlepop", "Doodle", "Bonkers",
  "McFluff", "von Wiggle", "Splatt", "Kazoo", "Marmalade", "Pudding", "Crisp", "Nibbles", "Cheesecake", "Pancake", "Lollipop"];
const NAME_PET = ["Whiskers", "Fluffy", "Patch", "Socks", "Mittens", "Buttons", "Paws", "Snowy", "Shadow", "Smudge", "Tiger",
  "Bandit", "Biscuit", "Peanut", "Pepper", "Pumpkin", "Coco", "Rolo", "Oreo", "Fudge", "Nibbles", "Squeaky", "Wriggles",
  "Fuzzy", "Scruffy", "Spot", "Stripes", "Bubbles", "Muffin", "Noodle", "Pickle", "Teddy", "Bear", "Honey", "Ginger", "Toffee",
  "Marshmallow", "Pudding", "Sprout", "Snowball", "Puffball", "Furball", "Wagner", "Barkley", "Woofles", "Purrcy", "Meowzart",
  "Hopscotch", "Thumper", "Flopsy", "Waddles", "Quackers", "Hoots", "Squawk", "Nibbler", "Chomper", "Snappy", "Slinky",
  "Ziggy", "Comet", "Rocket", "Bolt", "Chip", "Dash", "Skippy", "Bounce", "Tumbles", "Snuggles", "Cuddles", "Jellybean",
  "Wiggly", "Mr Tickles", "Mrs Fluff", "Lord Woofington", "Sir Purrs-a-lot", "Duke Waggles", "Baby Beans", "Toast", "Mochi",
  "Sushi", "Dumpling", "Tofu", "Wasabi", "Kiwi", "Mango", "Olive", "Pistachio", "Cashew", "Hazelnut", "Acorn", "Conker"];

// Foods: a yummy word and a food word ("Mega Munch"), or a plain food-ish name.
const NAME_YUM = ["Mega", "Super", "Tasty", "Yummy", "Giant", "Tiny", "Silly", "Crunchy", "Squishy", "Sticky", "Fizzy", "Sparkly", "Rainbow", "Monster", "Deluxe", "Magic", "Double", "Triple", "Wobbly", "Gooey"];
const NAME_MUNCH = ["Munch", "Treat", "Feast", "Snack", "Delight", "Surprise", "Stack", "Crunch", "Bite", "Nibble", "Wonder", "Dream", "Blast", "Special", "Splodge", "Swirl", "Tower", "Gobble"];
// Creatures from the lab: a weird start and a weird end joined up ("Glimsnoot", "Zorbsaurus").
const NAME_WEIRD_A = ["Zorb", "Blib", "Squon", "Gloop", "Fizz", "Wum", "Snor", "Blop", "Quib", "Zib", "Glim", "Nog", "Plim", "Wib", "Frob", "Grub", "Splod", "Mung"];
const NAME_WEIRD_B = ["bonk", "floop", "wiggle", "snoot", "tron", "opus", "zilla", "nugget", "boing", "squelch", "saurus", "doodle", "wump", "blat", "ington", "flapper"];
const nameBags = {};
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// The next name from a pool's bag, refilling (and reshuffling) it when it runs out.
function fromBag(key, make) {
  if (!nameBags[key]?.length) nameBags[key] = shuffle(make());
  return nameBags[key].pop();
}
const titled = () => NAME_TITLE.flatMap(t => NAME_SILLY.map(s => t + " " + s));   // over 2,000 of them
// Aliens: "Zorp", "Glorbix", "Quibbletron".
const NAME_ALIEN_A = ["Zor", "Glor", "Blee", "Xy", "Quib", "Mor", "Splo", "Nub", "Kree", "Yib", "Wub", "Vrex", "Plon", "Zub", "Gleep"];
// Droids: "Bolt-7", "Sprocket X", "Zappy 3000".
const NAME_DROID_A = ["Bolt", "Sprocket", "Zappy", "Clank", "Widget", "Gizmo", "Rusty", "Beep", "Cog", "Sparky", "Tinker", "Volt", "Pixel", "Bleep"];
const NAME_DROID_B = ["-7", "-9", " X", " 3000", "-42", " Mk II", "-1", "bot", "tron", " Prime", "-5", " Zero"];
// Flags: "Mighty Banner", "Starry Flag".
const NAME_FLAG_A = ["Mighty", "Sunny", "Royal", "Brave", "Starry", "Wild", "Happy", "Stormy", "Grand", "Lucky", "Proud", "Jolly", "Super"];
const NAME_FLAG_B = ["Banner", "Flag", "Colours", "Pennant", "Flyer"];
const NAME_ALIEN_B = ["p", "bix", "ble", "la", "zor", "ork", "tron", "nk", "doo", "zle", "o", "ax", "ix", "oid"];
// Ships ("Star Hawk") and Space Beasts ("Kraknok").
const NAME_SHIP_A = ["Star", "Comet", "Nova", "Thunder", "Shadow", "Galaxy", "Meteor", "Solar", "Turbo", "Lunar", "Cosmic", "Silver"];
const NAME_SHIP_B = ["Hawk", "Runner", "Blade", "Falcon", "Dart", "Storm", "Rider", "Arrow", "Wing", "Bolt", "Viper", "Ranger"];
const NAME_BEAST_A = ["Grom", "Zar", "Krak", "Moon", "Skor", "Vor", "Blar", "Thun", "Gor", "Rax", "Mog", "Drak"];
const NAME_BEAST_B = ["zilla", "gor", "thrax", "mungus", "nok", "fang", "doom", "rok", "jaw", "maw", "tor", "grim"];
// The Monster Pit's monsters: "Gnashgor the Dreadful".
const NAME_GRIB_A = ["Gnashgor", "Zargoth", "Morbulon", "Skullgrim", "Vorgrath", "Dreadmaw", "Grolmax", "Slobberfang", "Krag", "Ulgoth", "Nox", "Grizzlegut", "Throg", "Malgrax", "Boggoth", "Scab"];
const NAME_GRIB_B = ["Devourer", "Dreadful", "Many", "Hungry", "Infinite", "Smelly", "Terrible", "Endless", "Unspeakable", "Drooling", "Very Cross", "Undefeated", "Horrid", "World Eater"];
// The Ice Cream Parlour: "Colossal Mint Mountain".
const NAME_ICE_A = ["Colossal", "Wobbly", "Frosty", "Volcanic", "Secret", "Double", "Intergalactic", "Forbidden", "Drippy", "Legendary", "Upside-down", "Brain-freezing"];
const NAME_ICE_B = ["Avalanche", "Mountain", "Melter", "Whopper", "Sundae", "Blizzard", "Tower", "Swirl", "Iceberg", "Snowdrift", "Disaster", "Dream"];
// The Old People's Home: "Grandma Doris".
const NAME_OLD_A = ["Grandma", "Grandad", "Nana", "Old", "Auntie", "Uncle", "Great-Gran", "Sergeant", "Professor", "Madame"];
const NAME_OLD_B = ["Doris", "Stan", "Mabel", "Wilf", "Edna", "Norman", "Ethel", "Reg", "Gladys", "Bert", "Agnes", "Cyril", "Dot", "Harold", "Winnie", "Sid", "Pearl", "Ernie", "Ivy", "Alf", "Maud", "Percy"];
function randomName(word = "person") {
  const taken = new Set([...save.people, ...(save.fishes || []), ...(save.cities || []), ...(save.teams || []), ...(save.seahqs || []), ...save.people.filter(p => p.hero).map(p => ({ name: p.hero })), ...save.pets, ...save.monsters, ...(save.foods || []), ...(save.products || []), ...(save.playgrounds || []), ...(save.squares || []), ...(save.farms || []), ...(save.boardgames || []), ...(save.critters || []), ...(save.aliens || []), ...(save.droids || []), ...(save.flags || []), ...(save.ships || []), ...(save.beasts || []), ...(save.gribblies || []), ...(save.relics || []), ...(save.oldies || []), ...(save.icecreams || []), ...(save.forts || []), ...(save.walls || []), ...(save.toys || []), ...(save.records || []), ...(save.kings || []), ...(save.schools || []), ...(save.boats || [])].map(pp => pp.name.toLowerCase()));
  for (let tries = 0; tries < 50; tries++) {
    const r = Math.random();
    const name = word === "ship" ? fromBag("ship", () => NAME_SHIP_A.flatMap(a => NAME_SHIP_B.map(b => a + " " + b)))
      : word === "beast" ? fromBag("beast", () => NAME_BEAST_A.flatMap(a => NAME_BEAST_B.map(b => a + b)))
      : word === "monster" ? fromBag("gribbly", () => NAME_GRIB_A.flatMap(a => NAME_GRIB_B.map(b => a + " the " + b)))
      : word === "ice cream" ? fromBag("ice cream", () => NAME_ICE_A.flatMap(a => NAME_ICE_B.map(b => a + " " + b)))
      : word === "toy" ? fromBag("toy", () => TOY_NAME_A.flatMap(a => TOY_NAME_B.map(b => a + " " + b)))
      : word === "record" ? fromBag("record", () => REC_NAME_A.flatMap(a => REC_NAME_B.map(b => a + " " + b)))
      : word === "boat" ? fromBag("boat", () => BT_NAME_A.flatMap(a => BT_NAME_B.map(b => a + " " + b)))
      : word === "sea creature" ? fromBag("fish", () => FS_NAME_A.flatMap(a => FS_NAME_B.map(b => a + " " + b)))
      : word === "hero" ? fromBag("hero", () => HERO_NAME_A.flatMap(a => HERO_NAME_B.map(b => a + " " + b)))
      : word === "team" ? fromBag("team", () => TM_NAME_A.flatMap(a => TM_NAME_B.map(b => a + " " + b)))
      : word === "hq" ? fromBag("hq", () => HQ_NAME_A.flatMap(a => HQ_NAME_B.map(b => a + " " + b)))
      : word === "product" ? fromBag("product", () => MK_NAME_A.flatMap(a => MK_NAME_B.map(b => a + " " + b)))
      : word === "board game" ? fromBag("board game " + save.boardgame.type + save.boardgame.theme, gmNames)
      : word === "farm" ? fromBag("farm", () => FM_NAME_A.flatMap(a => FM_NAME_B.map(b => a + " " + b)))
      : word === "square" ? fromBag("square", () => TQ_NAME_A.flatMap(a => TQ_NAME_B.map(b => a + " " + b)))
      : word === "power" ? fromBag("power", () => TQ_POW_A.flatMap(a => TQ_POW_B.map(b => "The " + a + b)))
      : word === "playground" ? fromBag("playground", () => PG_NAME_A.flatMap(a => PG_NAME_B.map(b => a + " " + b)))
      : word === "base" ? fromBag("base", () => UH_NAME_A.flatMap(a => UH_NAME_B.map(b => a + " " + b)))
      : word === "city" ? fromBag("city", () => ATL_NAME_A.flatMap(a => ATL_NAME_B.map(b => a + b)))
      : word === "classroom" ? fromBag("classroom", () => SC_NAME_A.flatMap(a => SC_NAME_B.map(b => a.replace("*", b))))
      : word === "king" ? fromBag("king", () => KG_NAME_A.flatMap(a => KG_NAME_B.map(b => a + b)))
      : word === "resident" ? fromBag("resident", () => NAME_OLD_A.flatMap(a => NAME_OLD_B.map(b => a + " " + b)))
      : word === "wall" ? fromBag("wall", () => WH_NAME_A.flatMap(a => WH_NAME_B.map(b => a + " " + b)))
      : word === "fortress" ? fromBag("fortress", () => FO_NAME_A.flatMap(a => FO_NAME_B.map(b => a + " " + b)))
      : word === "artefact" ? MO_KINDS[save.relic.kind].name + " of " + fromBag("artefact", () => [...MO_OF])
      : word === "flag" ? fromBag("flag", () => NAME_FLAG_A.flatMap(a => NAME_FLAG_B.map(b => a + " " + b)))
      : word === "droid" ? fromBag("droid", () => NAME_DROID_A.flatMap(a => NAME_DROID_B.map(b => a + b)))
      : word === "alien" ? fromBag("alien", () => NAME_ALIEN_A.flatMap(a => NAME_ALIEN_B.map(b => a + b)))
      : word === "creature" ? fromBag("creature", () => NAME_WEIRD_A.flatMap(a => NAME_WEIRD_B.map(b => a + b)))
      : word === "food" ? fromBag("food", () => NAME_YUM.flatMap(a => NAME_MUNCH.map(b => a + " " + b)))
      : word === "pet" && r < .5 ? fromBag("pet", () => [...NAME_PET])
      : r < (word === "pet" ? .75 : word === "troll" ? .3 : .6) ? fromBag("first", () => [...NAME_FIRST]) : fromBag("titled", titled);
    if (name.length <= (["monster", "resident", "ice cream", "artefact", "fortress", "wall", "toy", "record", "king", "classroom", "boat", "sea creature", "city", "hero", "team", "base", "hq", "product", "playground", "square", "farm", "board game", "power"].includes(word) ? 24 : 14) && !taken.has(name.toLowerCase())) return name;   // made-up names stay short, though a typed one can be longer
  }
  return fromBag("first", () => [...NAME_FIRST]);
}
