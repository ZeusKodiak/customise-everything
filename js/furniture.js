// Furniture and paint for the room. Art: Kenney "Furniture Kit" (CC0), in art/furniture, drawn from four angles.
const FA = "art/furniture/", DIRS = ["SE", "SW", "NW", "NE"];   // turning goes through these in order; SE and SW face the viewer
// Size of each picture, per angle in DIRS order: [width, height, x of the point nearest the viewer where it meets the floor].
// Measured from the pictures, so each piece stands with that point on its spot in the room.
const FSIZE = {
  bedSingle: [[175,162,118],[176,162,57],[176,146,57],[176,146,119]],
  bedDouble: [[215,190,118],[216,190,96],[216,174,96],[216,174,119]],
  bedBunk: [[172,211,113],[173,211,59],[173,211,59],[173,211,114]],
  cabinetBedDrawerTable: [[50,62,22],[50,62,27],[50,63,26],[50,63,24]],
  bookcaseOpen: [[67,140,26],[67,140,41],[67,140,41],[68,140,26]],
  bookcaseClosedWide: [[109,160,26],[109,160,83],[109,160,83],[109,160,26]],
  bear: [[51,55,5],[51,54,44],[51,57,36],[51,57,13]],
  lampRoundTable: [[24,49,12],[25,49,12],[25,49,12],[24,48,12]],
  lampSquareFloor: [[24,108,12],[25,108,12],[25,108,12],[24,107,12]],
  lampRoundFloor: [[24,105,12],[25,105,12],[25,105,12],[24,105,12]],
  rugRound: [[134,97,67],[135,98,67],[135,98,67],[136,97,68]],
  rugRectangle: [[257,184,95],[258,184,163],[258,184,162],[258,185,95]],
  rugRounded: [[202,144,67],[202,145,135],[202,145,134],[203,145,67]],
  rugSquare: [[189,135,95],[189,135,94],[189,135,93],[189,136,95]],
  rugDoormat: [[64,47,22],[65,48,42],[65,48,42],[64,47,22]],
  loungeSofa: [[141,141,40],[142,142,102],[142,137,101],[143,137,40]],
  loungeSofaLong: [[179,141,40],[142,166,50],[142,151,101],[180,137,78]],
  loungeSofaCorner: [[204,149,102],[142,186,40],[142,185,101],[204,137,102]],
  loungeChair: [[91,106,40],[91,106,51],[91,101,50],[92,101,40]],
  loungeChairRelax: [[105,133,72],[106,133,33],[106,101,51],[105,101,54]],
  loungeDesignSofa: [[156,142,39],[157,142,116],[157,142,116],[157,143,40]],
  loungeDesignChair: [[116,114,40],[116,113,76],[116,113,75],[117,114,40]],
  loungeSofaOttoman: [[92,87,46],[93,87,45],[92,86,45],[92,87,46]],
  tableCoffee: [[110,102,41],[110,102,68],[110,103,68],[110,103,41]],
  tableCoffeeGlass: [[110,102,41],[110,102,68],[110,103,68],[110,103,41]],
  televisionModern: [[74,93,3],[74,94,70],[74,93,60],[74,93,14]],
  televisionVintage: [[63,74,21],[63,73,43],[63,74,42],[64,74,21]],
  cabinetTelevision: [[109,110,26],[109,110,83],[109,110,83],[109,110,26]],
  speaker: [[30,89,15],[31,89,15],[31,88,15],[30,88,15]],
  radio: [[41,50,11],[41,51,30],[41,51,30],[41,51,11]],
  pottedPlant: [[28,85,12],[28,84,15],[28,84,15],[28,85,12]],
  plantSmall1: [[14,18,7],[12,19,6],[12,19,6],[14,18,7]],
  kitchenFridgeLarge: [[91,158,35],[92,158,56],[91,160,53],[92,160,38]],
  kitchenStove: [[92,109,43],[91,110,49],[91,109,44],[92,110,47]],
  kitchenSink: [[92,109,43],[91,110,49],[91,109,44],[92,110,47]],
  kitchenCabinet: [[92,109,43],[91,110,49],[91,109,44],[92,110,47]],
  kitchenMicrowave: [[50,55,21],[51,54,31],[51,55,30],[50,56,19]],
  toaster: [[29,34,10],[29,33,18],[29,34,18],[29,33,10]],
  kitchenCoffeeMachine: [[35,43,22],[35,43,12],[35,38,11],[35,38,24]],
  table: [[133,129,46],[134,130,87],[134,129,87],[133,130,46]],
  tableRound: [[113,95,56],[113,95,56],[113,95,56],[113,95,56]],
  tableCloth: [[133,129,46],[134,130,87],[134,129,87],[133,130,46]],
  chair: [[42,79,21],[41,79,21],[41,68,20],[42,67,21]],
  chairCushion: [[42,78,21],[41,78,21],[41,67,20],[42,66,21]],
  stoolBar: [[38,67,18],[37,68,19],[37,67,19],[38,68,19]],
  bathtub: [[177,163,56],[178,163,121],[178,163,122],[178,163,56]],
  toilet: [[74,98,57],[73,98,16],[73,63,34],[74,62,39]],
  bathroomSink: [[58,81,22],[58,82,36],[58,87,27],[58,87,31]],
  showerRound: [[116,174,58],[84,197,25],[84,197,59],[116,174,58]],
  washer: [[76,102,34],[77,102,42],[77,103,41],[76,102,36]],
  trashcan: [[33,64,23],[33,64,9],[33,62,14],[33,62,18]],
  desk: [[116,122,40],[117,121,76],[117,122,76],[116,122,40]],
  chairDesk: [[60,97,24],[60,97,36],[60,77,28],[60,78,31]],
  computerScreen: [[47,59,6],[47,59,41],[47,54,35],[46,55,2]],
  laptop: [[50,52,24],[51,53,26],[51,33,34],[50,34,16]],
  books: [[26,27,9],[24,28,14],[24,28,14],[26,27,10]],
  cardboardBoxOpen: [[60,67,30],[60,66,30],[60,66,30],[60,67,30]],
  coatRackStanding: [[32,100,16],[32,100,16],[32,100,16],[32,100,16]],
};
// The furniture tabs. The first in each list is open from the start (the challenges, now parked, used to unlock the rest).
const FURN = {
  fbed: ["bedSingle", "cabinetBedDrawerTable", "lampRoundTable", "bookcaseOpen", "bedDouble", "lampSquareFloor", "bookcaseClosedWide",
         "bedBunk", "bear", "coatRackStanding", "cardboardBoxOpen"],
  fliving: ["loungeSofa", "loungeChair", "tableCoffee", "rugRound", "televisionVintage", "pottedPlant", "rugRectangle", "rugRounded", "rugSquare",
            "loungeSofaLong", "loungeChairRelax", "televisionModern", "cabinetTelevision", "loungeSofaCorner", "loungeDesignSofa", "loungeDesignChair",
            "loungeSofaOttoman", "speaker", "radio", "plantSmall1", "lampRoundFloor", "tableCoffeeGlass", "rugDoormat"],
  fkitchen: ["table", "chair", "kitchenFridgeLarge", "kitchenStove", "kitchenSink", "tableRound", "chairCushion", "kitchenCabinet",
             "kitchenMicrowave", "toaster", "kitchenCoffeeMachine", "stoolBar", "tableCloth", "washer"],
  fbath: ["toilet", "bathroomSink", "bathtub", "showerRound", "trashcan"],
  fdesk: ["desk", "chairDesk", "computerScreen", "laptop", "books"],
};
const FURN_SLOTS = Object.keys(FURN);
const FURN_SLOT = {};   // furniture name → its tab's slot
for (const k in FURN) FURN[k].forEach(n => FURN_SLOT[n] = k);
// Rugs lie flat, under everything. Small things can stand on a surface and are then drawn on top of it.
const FLAT = ["rugRound", "rugRectangle", "rugRounded", "rugSquare", "rugDoormat"];
const SMALL = ["lampRoundTable", "televisionModern", "televisionVintage", "radio", "plantSmall1", "kitchenMicrowave", "toaster",
               "kitchenCoffeeMachine", "computerScreen", "laptop", "books"];
const SURFACE = ["cabinetBedDrawerTable", "tableCoffee", "tableCoffeeGlass", "cabinetTelevision", "kitchenStove", "kitchenSink", "kitchenCabinet",
                 "table", "tableRound", "tableCloth", "desk", "bookcaseOpen"];

// Paint. Walls: [colour, pattern colour, pattern]. Floors: [colour, line colour, pattern].
const WALLS = { white: ["#f3efe7"], cream: ["#ecdcb8"], mint: ["#bfe3cf"], sky: ["#b6d8f0"], yellow: ["#f4d77a"],
                navy: ["#2c3c63"], stripes: ["#cfe5f4", "#a8cae5", "stripes"], stars: ["#1c2350", "#ffffff", "stars"] };
const FLOORS = { wood: ["#d79c5f", "#bf8247", "planks"], light: ["#ecc994", "#d6ae74", "planks"], blue: ["#4f72a8", "#46679a", "plain"],
                 green: ["#5d9a6a", "#548c60", "plain"], tiles: ["#e9e9e6", "#c9c9c4", "grid"], checks: ["#f1f1ee", "#2b2f3a", "checks"],
                 dark: ["#7a4f33", "#5f3c26", "planks"], grass: ["#6cbf5a", "#5aa84a", "grass"] };

// Which way each piece faces. At angle d most pieces face FACING[d] (room.js); these face a quarter-turn on from that.
const FRONTV = ["kitchenFridgeLarge", "bookcaseOpen", "kitchenSink", "kitchenStove", "kitchenCabinet", "toilet", "bathroomSink", "televisionModern"];
// Things that hang on a wall rather than stand on the floor (the bear's head): always flat against the nearer wall,
// facing out of it, and drawn up the wall by HANG art pixels. MOUNT_D: the angle that faces out of each wall [left (u), right (v)].
const MOUNT = ["bear"], MOUNT_D = { bear: [0, 1] }, HANG = 70;
// How much floor a piece covers at angle d, in tiles back from its spot: [along u, along v]. Worked out from the picture:
// one tile is 104 art pixels each side of its front corner.
const footOf = (f, d) => { const [w, , fx] = FSIZE[f][d]; return [fx / 104, (w - fx) / 104]; };
// How high a surface's top is above the floor, in art pixels: the picture's height less its floor diamond.
const topOf = (f, d) => { const [u, v] = footOf(f, d); return Math.max(0, FSIZE[f][d][1] - (u + v) * 72); };

// The home: rooms you step between. Each has its own furniture tabs, and a doorway in each back wall
// ([left wall, right wall]) leading to the next room. The plan is two by two: bedroom and bathroom, living room and kitchen.
const ROOMS = {
  living:   { name: "Living room", icon: "🛋️", slots: ["fliving"],        doors: ["bedroom", "kitchen"], wall: "cream", floor: "wood" },
  bedroom:  { name: "Bedroom",     icon: "🛏️", slots: ["fbed", "fdesk"], doors: ["bathroom", "living"], wall: "mint",  floor: "wood" },
  kitchen:  { name: "Kitchen",     icon: "🍳", slots: ["fkitchen"],       doors: ["living", "bathroom"], wall: "white", floor: "light" },
  bathroom: { name: "Bathroom",    icon: "🛁", slots: ["fbath"],          doors: ["kitchen", "bedroom"], wall: "white", floor: "light" },
};
const ROOM_OF_SLOT = {};
for (const r in ROOMS) ROOMS[r].slots.forEach(k => ROOM_OF_SLOT[k] = r);
