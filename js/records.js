// The Record Store, on Market Street: make your own music, and the record and cover it comes in.
// save.record is the one being made (REC_START), save.records the saved ones ({id, name, pick}), save.editingRecord as usual,
// so Save, New and the gallery work like every other building (game.js's kind()). The names here start with rec or REC.
// Everything is made by the browser as it plays: a record is 16 steps to a bar, read afresh at every step, so a change is heard
// straight away. The tune is `tune`, 16 digits: 0 a rest, 1 to 8 a note of the mood's five-note scale, so nothing sounds wrong.

// --- The sounds --------------------------------------------------------------------------------------------------------
// How a sound is made (recSound): w the wave; add [[times higher, wave, how loud]]; n how much hiss; bend [start, middle, end] of
// its pitch; a how slowly it starts; hold it lasts as long as the note (otherwise it dies away in d seconds); flt [kind, start,
// middle, end, sharpness] in Hz; vib [times a second, how much]; shake how fast it judders; oct octaves up; v how loud.
const REC_INS = {
  piano: ["Piano", "🎹", { w: "triangle", add: [[2, "sine", .35], [3, "sine", .12]], d: 1.1, v: 1 }],
  guitar: ["Electric guitar", "🎸", { w: "sawtooth", add: [[1.006, "square", .5]], hold: 1, a: .008, flt: ["lowpass", 3200, 2200, 1500, 2], vib: [5, .006], v: .5 }],
  synth: ["Synthesiser", "🎛️", { w: "sawtooth", add: [[1.01, "sawtooth", .8]], hold: 1, a: .01, flt: ["lowpass", 4200, 2400, 1600, 3], v: .42 }],
  trumpet: ["Trumpet", "🎺", { w: "sawtooth", hold: 1, a: .04, flt: ["lowpass", 700, 2800, 1800, 1], vib: [5.5, .007], v: .75 }],
  violin: ["Violin", "🎻", { w: "sawtooth", hold: 1, a: .07, flt: ["lowpass", 2600, 3400, 2400, 1], vib: [6, .01], v: .66 }],
  flute: ["Flute", "🪈", { w: "sine", add: [[2, "sine", .18]], n: .05, hold: 1, a: .04, vib: [5, .006], oct: 1, v: .55 }],
  xylo: ["Xylophone", "🎼", { w: "sine", add: [[4, "sine", .3]], d: .35, oct: 1, v: 1.2 }],
  box: ["Music box", "🩰", { w: "sine", add: [[3, "sine", .25], [5.4, "sine", .08]], d: .9, oct: 1, v: .9 }],
  organ: ["Church organ", "⛪", { w: "sine", add: [[2, "sine", .6], [3, "sine", .35], [4, "sine", .3]], hold: 1, a: .02, v: .42 }],
  banjo: ["Banjo", "🪕", { w: "sawtooth", add: [[2, "square", .2]], d: .32, flt: ["lowpass", 5200, 2600, 900, 2], v: 1.52 }],
  game: ["Old video game", "🕹️", { w: "square", hold: 1, a: .002, v: .3 }],
  choir: ["Choir", "🧑‍🎤", { w: "sawtooth", add: [[1.008, "sawtooth", 1], [.994, "sawtooth", 1]], hold: 1, a: .09, flt: ["bandpass", 700, 950, 800, 2.5], vib: [5, .008], v: .75 }],
  whistle: ["Whistling", "😗", { w: "sine", n: .03, hold: 1, a: .03, bend: [.94, 1, 1], vib: [6, .012], oct: 1, v: .49 }],
  kazoo: ["Kazoo", "🥳", { w: "square", add: [[1.5, "sawtooth", .2]], hold: 1, a: .02, flt: ["bandpass", 1300, 1500, 1300, 1.5], vib: [6, .02], v: 1.04 }],
  cat: ["Singing cat", "🐱", { w: "sawtooth", hold: 1, min: .26, a: .03, bend: [.85, 1.08, .8], flt: ["bandpass", 700, 1900, 700, 3], v: 1.95, weird: 1 }],
  duck: ["Quacking duck", "🦆", { w: "sawtooth", d: .2, a: .004, bend: [1.12, 1, .82], flt: ["bandpass", 1500, 1150, 900, 5], v: 4.32, weird: 1 }],
  robot: ["Robot voice", "🤖", { w: "square", add: [[1.02, "sawtooth", .7]], hold: 1, shake: 26, flt: ["bandpass", 600, 1600, 900, 2], v: 1, weird: 1 }],
  ghost: ["Wailing ghost", "👻", { w: "sine", add: [[1.004, "triangle", .5]], hold: 1, min: .4, a: .1, bend: [.8, 1, 1.06], vib: [5.5, .035], oct: 1, v: .49, weird: 1 }],
  burp: ["Burping troll", "👹", { w: "sawtooth", n: .15, hold: 1, min: .22, a: .01, bend: [1.15, 1, .8], shake: 32, flt: ["lowpass", 900, 600, 350, 4], oct: -1, v: .98, weird: 1 }],
};
const REC_LEAD = ["auto", ...Object.keys(REC_INS)], REC_BACKS = ["auto", "none", "piano", "guitar", "banjo", "synth", "organ", "violin", "trumpet", "box", "game", "choir", "robot", "cat", "burp"];
const REC_BASS = {
  guitar: ["Bass guitar", "🎸", { w: "triangle", add: [[1, "sawtooth", .35]], d: .5, flt: ["lowpass", 900, 600, 300, 1], v: 1 }],
  synth: ["Synth bass", "🎛️", { w: "sawtooth", add: [[.5, "square", .5]], hold: 1, a: .005, flt: ["lowpass", 1500, 500, 220, 6], v: .45 }],
  double: ["Double bass", "🎻", { w: "triangle", add: [[2, "sine", .3]], n: .03, d: .38, v: 1.1 }],
  tuba: ["Tuba", "📯", { w: "sawtooth", hold: 1, a: .03, flt: ["lowpass", 240, 620, 360, 1], v: .66 }],
  boing: ["Boingy spring", "🌀", { w: "triangle", add: [[2, "sine", .3]], d: .4, bend: [.5, 1.5, 1], v: 1.1, weird: 1 }],
  dino: ["Growling dinosaur", "🦖", { w: "sawtooth", n: .12, hold: 1, min: .2, bend: [1.2, 1, .75], shake: 20, flt: ["lowpass", 700, 900, 400, 3], v: .83, weird: 1 }],
};
// The drums: what the big one (k), the snappy one (s) and the tick (h) sound like. f is the pitch, bent as above.
const REC_KITS = {
  rock: ["Rock drums", "🥁", { k: { f: 60, w: "sine", bend: [2.6, 1, .75], d: .26, v: 1.5 }, s: { f: 190, w: "triangle", bend: [1.3, 1, .8], n: 1.6, d: .17, flt: ["highpass", 500, 900, 1200, .7], v: .75 }, h: { n: 1, d: .045, flt: ["highpass", 7000, 7000, 7000, 1], v: .54 } }],
  electro: ["Electronic", "🎚️", { k: { f: 50, w: "sine", bend: [4, 1.1, .8], d: .34, v: 1.6 }, s: { n: 1, d: .15, flt: ["bandpass", 1700, 1500, 1300, .9], v: 2.21 }, h: { n: 1, d: .035, flt: ["highpass", 9000, 9000, 9000, 1], v: .71 } }],
  brush: ["Soft brushes", "🧹", { k: { f: 65, w: "sine", bend: [1.5, 1, .9], d: .2, v: .8 }, s: { n: 1, a: .03, d: .2, flt: ["bandpass", 3200, 2600, 2400, .6], v: .75 }, h: { n: 1, d: .08, flt: ["highpass", 6500, 6500, 6500, .8], v: .37 } }],
  bongos: ["Bongos", "🪘", { k: { f: 130, w: "sine", bend: [1.3, 1, .95], d: .2, v: 1.2 }, s: { f: 260, w: "sine", bend: [1.35, 1, .97], d: .13, v: 1 }, h: { f: 390, w: "sine", bend: [1.3, 1, 1], n: .1, d: .07, v: .77 } }],
  game: ["Old video game", "🕹️", { k: { f: 70, w: "square", bend: [3, 1, .5], d: .12, v: .5 }, s: { n: 1, d: .1, flt: ["lowpass", 6000, 4000, 2000, 1], v: .75 }, h: { n: 1, d: .025, flt: ["highpass", 5000, 5000, 5000, 1], v: .51 } }],
  stomp: ["Stamps and claps", "👏", { k: { f: 48, w: "sine", n: .25, bend: [1.8, 1, .8], d: .22, flt: ["lowpass", 500, 260, 160, 1], v: 2 }, s: { n: 1, d: .13, flt: ["bandpass", 1300, 1100, 1000, 1.4], v: 3 }, h: { n: 1, d: .04, flt: ["bandpass", 2600, 2400, 2200, 2], v: .85 } }],
  bells: ["Sleigh bells", "🔔", { k: { f: 60, w: "sine", bend: [2, 1, .8], d: .22, v: 1 }, s: { f: 2600, w: "square", add: [[1.34, "square", 1], [1.71, "square", 1]], n: .5, d: .16, flt: ["highpass", 5000, 5000, 5000, 1], v: .5 }, h: { f: 3100, w: "square", add: [[1.41, "square", 1]], n: .3, d: .07, flt: ["highpass", 6000, 6000, 6000, 1], v: .59 } }],
  pans: ["Pots and pans", "🍳", { k: { f: 170, w: "square", add: [[1.47, "square", .8], [2.09, "sine", 1]], d: .25, flt: ["bandpass", 420, 420, 420, 1], v: 1.3 }, s: { f: 620, w: "square", add: [[1.52, "square", .8], [2.43, "square", .5]], d: .22, flt: ["bandpass", 1500, 1500, 1500, 1], v: .8 }, h: { f: 1900, w: "square", add: [[1.6, "square", .7]], d: .06, flt: ["highpass", 3000, 3000, 3000, 1], v: .37 }, weird: 1 }],
  mouth: ["Beatboxing", "👄", { k: { f: 75, w: "sine", n: .2, bend: [2.2, 1, .7], d: .16, flt: ["lowpass", 900, 300, 200, 1], v: 1.9 }, s: { n: 1, a: .008, d: .12, flt: ["bandpass", 2100, 1500, 1200, 2], v: 1.9 }, h: { n: 1, a: .006, d: .05, flt: ["highpass", 6000, 7500, 7500, 2], v: .68 }, weird: 1 }],
};
// The beats: 16 steps each for the three drums.
const REC_BEAT = {
  rock: ["Rock", "🤘", "x.....x.x.x.....", "....x.......x...", "x.x.x.x.x.x.x.x."], four: ["Boom boom boom", "🔊", "x...x...x...x...", "....x.......x...", "..x...x...x...x."],
  disco: ["Disco", "🕺", "x...x...x...x...", "....x.......x..x", "x.xxx.xxx.xxx.xx"], hop: ["Hip hop", "🧢", "x..x..x...x.....", "....x..x....x...", "x.x.x.x.x.xxx.x."],
  thrash: ["Super speedy", "💨", "x.x.x.x.x.x.x.x.", "....x.......x...", "x.x.x.x.x.x.x.x."], skank: ["Laid back", "🌴", "........x.......", "........x.......", "x.x.x.x.x.x.x.x."],
  swing: ["Swinging", "🎩", "x.......x.......", "....x.......x...", "x...x..xx...x..x"], march: ["Marching", "💂", "x.......x.......", "....x.x.....xxxx", "x...x...x...x..."],
  samba: ["Carnival", "🎊", "x..xx..xx..xx..x", "..x..x.x..x.x..x", "x.xxx.xxx.xxx.xx"], soft: ["Gentle", "🪶", "x...............", "........x.......", "x...x...x...x..."],
  mad: ["Falling downstairs", "🤪", "x..x....xx...x..", "..x..xx...x..x.x", "x.xx.x.xx.x.xxx."],
};
// Styles: beats a minute, the beat, what it's played on, the bass and chord patterns (0 the chord's note, 5 its fifth, 8 an octave
// up; X a long chord, x a short one, a one note of it at a time), the chords (steps of the scale), swing, and how people dance.
const recSt = (name, icon, bpm, beat, lead, back, bass, kit, bl, ch, prog, dance, swing = 0) => ({ name, icon, bpm, beat, lead, back, bass, kit, bl, ch, prog, dance, swing });
const REC_STYLE = {
  pop: recSt("Pop", "🎤", 112, "rock", "synth", "piano", "guitar", "electro", "0.....0.0.0...5.", "X.....x.X.....x.", [0, 4, 5, 3], "bounce"),
  rock: recSt("Rock", "🎸", 128, "rock", "guitar", "guitar", "guitar", "rock", "0.0.0.0.0.0.0.5.", "X.......X...x.x.", [0, 3, 4, 3], "bang"),
  metal: recSt("Heavy metal", "🤘", 168, "thrash", "guitar", "guitar", "synth", "rock", "0000000000000005", "x.xxx.xxx.xxX...", [0, 0, 5, 6], "bang"),
  disco: recSt("Disco", "🪩", 120, "disco", "violin", "synth", "synth", "electro", "0.8.0.8.0.8.0.8.", "..x...x...x...x.", [0, 5, 3, 4], "point"),
  hop: recSt("Hip hop", "🧢", 88, "hop", "synth", "piano", "synth", "electro", "0..0..0...5.....", "X.......X.......", [0, 0, 5, 4], "sway"),
  techno: recSt("Techno", "🔊", 134, "four", "synth", "synth", "synth", "electro", "..0...0...0...0.", "a.aa.aa.a.aa.aa.", [0, 0, 5, 6], "bounce"),
  game: recSt("Video game", "🕹️", 150, "rock", "game", "game", "synth", "game", "0.8.0.8.0.8.5.8.", "aaaaaaaaaaaaaaaa", [0, 5, 3, 4], "robot"),
  reggae: recSt("Reggae", "🌴", 78, "skank", "trumpet", "organ", "guitar", "rock", "0..0..5.0.......", "....x.......x...", [0, 3, 4, 3], "sway"),
  jazz: recSt("Jazz", "🎷", 126, "swing", "trumpet", "piano", "double", "brush", "0...5...8...5...", "x.....x.....x...", [1, 4, 0, 5], "sway", .3),
  royal: recSt("Royal", "👑", 100, "march", "violin", "violin", "double", "brush", "0.......5.......", "a.a.a.a.a.a.a.a.", [0, 4, 3, 4], "waltz"),
  lull: recSt("Lullaby", "🌙", 66, "soft", "box", "box", "double", "brush", "0...............", "a...a...a...a...", [0, 3, 0, 4], "float"),
  folk: recSt("Country", "🤠", 116, "march", "banjo", "banjo", "double", "stomp", "0.......5.......", "....x.......x...", [0, 3, 0, 4], "bounce"),
  pirate: recSt("Pirate shanty", "🏴‍☠️", 104, "march", "kazoo", "organ", "tuba", "stomp", "0...0...5...0...", "X...x...X...x...", [0, 6, 0, 4], "waltz", .3),
  carnival: recSt("Carnival", "🎊", 116, "samba", "whistle", "trumpet", "guitar", "bongos", "0..05..50..05..5", "x..x..x.x..x..x.", [0, 3, 4, 0], "point"),
  spooky: recSt("Spooky", "🎃", 92, "soft", "ghost", "organ", "tuba", "pans", "0.......5.......", "X.......a.a.a.a.", [0, 1, 0, 4], "float"),
  monster: recSt("Monster mash-up", "👹", 108, "hop", "burp", "choir", "dino", "stomp", "0...0..00...5...", "X.......x...x...", [0, 5, 1, 0], "robot"),
};
// Moods: the seven notes the chords are built on and the five the tune uses.
const REC_MOOD = {
  happy: ["Happy", "😄", [0, 2, 4, 5, 7, 9, 11], [0, 2, 4, 7, 9]], sad: ["Sad", "😢", [0, 2, 3, 5, 7, 8, 10], [0, 3, 5, 7, 10]], cool: ["Cool", "😎", [0, 2, 3, 5, 7, 9, 10], [0, 3, 5, 6, 10]],
  hero: ["Heroic", "🦸", [0, 2, 4, 5, 7, 9, 10], [0, 4, 5, 7, 10]], dream: ["Dreamy", "💭", [0, 2, 4, 6, 7, 9, 11], [0, 2, 4, 7, 11]], creepy: ["Creepy", "🕷️", [0, 1, 3, 5, 7, 8, 11], [0, 1, 3, 7, 8]],
  desert: ["Desert", "🐪", [0, 1, 4, 5, 7, 8, 10], [0, 1, 4, 5, 8]], alien: ["Alien", "👽", [0, 2, 4, 6, 8, 9, 11], [0, 2, 6, 8, 11]],
};
const REC_TEMPO = { snail: ["Snail", "🐌", .55], slow: ["Slow", "🐢", .78], mid: ["Just right", "🚶", 1], fast: ["Fast", "🏃", 1.28], zoom: ["Crazy fast", "🚀", 1.7] };
const REC_PITCH = { deep: ["Very deep", "🐘", 0, -1], low: ["Low", "🐻", -4, 0], mid: ["Middle", "🧑", 0, 0], high: ["High", "🐦", 5, 0], squeak: ["Squeaky", "🐭", 0, 1] };
const REC_FX = { none: ["None", "🚫"], echo: ["Echo", "🏔️"], hall: ["Giant cave", "🦇"], water: ["Underwater", "🐠"], phone: ["Down the phone", "☎️"], old: ["Crackly old record", "📻"], wobble: ["Wobbly", "🍮"], crunch: ["Crunchy", "🥣"] };
// Something extra now and then: when (steps of every second bar), and the sound. f is the pitch it's made at.
const REC_EXTRA = {
  none: ["Nothing", "🚫"], bell: ["Cowbell", "🔔", "x...x...x...x...", { f: 560, w: "square", add: [[1.48, "square", .8]], d: .14, flt: ["bandpass", 900, 900, 900, 2], v: 1.26 }, 1],
  hey: ["Hey! Hey!", "🙌", "........x...x...", { f: 210, w: "sawtooth", add: [[1.26, "sawtooth", .8], [.8, "sawtooth", .8]], n: .2, a: .01, d: .24, bend: [.9, 1.1, .8], flt: ["bandpass", 700, 1500, 900, 1.6], v: 2.7 }],
  zap: ["Laser zaps", "🔫", "......x.......x.", { f: 420, w: "sawtooth", d: .22, bend: [5, 2, .4], v: 1.17 }], scratch: ["DJ scratches", "💿", "........x.x.xx..", { n: 1, d: .1, a: .01, f: 300, w: "sawtooth", bend: [.6, 2.4, .7], flt: ["bandpass", 700, 2600, 800, 4], v: 4.2 }],
  dog: ["Woofs", "🐶", "............x.x.", { f: 230, w: "sawtooth", n: .15, a: .008, d: .15, bend: [.8, 1.5, .6], flt: ["bandpass", 500, 1000, 500, 1.6], v: 2.88 }], cushion: ["Whoopee cushion", "💨", "............x...", { f: 95, w: "sawtooth", n: .15, d: .5, bend: [1.2, .9, 1.3], shake: 24, flt: ["lowpass", 900, 500, 700, 4], v: 1.4 }],
  gong: ["Gong", "🛕", "x...............", { f: 98, w: "sine", add: [[1.48, "sine", .8], [2.3, "sine", .6], [3.7, "sine", .35], [5.1, "sine", .2]], d: 2.2, v: .8 }], roar: ["Monster roars", "🦖", "........x.......", { f: 90, w: "sawtooth", n: .6, a: .08, d: .8, bend: [.8, 1.6, .6], shake: 28, flt: ["lowpass", 500, 1600, 400, 2], v: 1.68 }],
  thunder: ["Thunder", "⛈️", "x...............", { n: 1, a: .02, d: 1.6, f: 40, w: "sine", bend: [1.2, 1, .7], flt: ["lowpass", 800, 240, 90, .7], v: 1.44 }],
};
// Tunes to start from.
const REC_TUNES = { "Bouncy ball": "1030503065030200", "Up the stairs": "1234567808765432", "Hop, skip, jump": "1130445054030100", Question: "5005304050003060", "Fanfare": "1113555088808555", Creeping: "1000200010003020", Zigzag: "1526374815263748", "Round and round": "3535323216161232", "Raindrops": "8006005008003001", "Stomp stomp": "1010103310101055" };

// --- The cover and the record --------------------------------------------------------------------------------------------
const recInk = (w = 5) => `stroke="#1a1430" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const recStar = (r, q, n = 5) => bits(n * 2, i => { const a = i * Math.PI / n - Math.PI / 2, d = i % 2 ? q : r; return `${i ? "L" : "M"}${(Math.cos(a) * d).toFixed(1)},${(Math.sin(a) * d).toFixed(1)}`; }) + "Z";
// The background of the cover, 200 × 200, in the colours a and b.
const REC_ART = {
  rays: ["Sunrays", (a, b) => `<rect width="200" height="200" fill="${a}"/>${bits(12, i => `<path d="M100,96 L${(100 + 200 * Math.cos(i * .5236)).toFixed(0)},${(96 + 200 * Math.sin(i * .5236)).toFixed(0)} L${(100 + 200 * Math.cos(i * .5236 + .26)).toFixed(0)},${(96 + 200 * Math.sin(i * .5236 + .26)).toFixed(0)}Z" fill="${b}"/>`)}`],
  rings: ["Rings", (a, b) => `<rect width="200" height="200" fill="${a}"/>${bits(6, i => `<circle cx="100" cy="96" r="${132 - i * 22}" fill="${i % 2 ? a : b}"/>`)}`],
  stripes: ["Stripes", (a, b) => `<rect width="200" height="200" fill="${a}"/>${bits(6, i => `<path d="M${i * 60 - 140},200 l200,-200 h30 l-200,200Z" fill="${b}"/>`)}`],
  city: ["City at night", (a, b) => `<rect width="200" height="200" fill="${shade(a, .45)}"/><circle cx="150" cy="44" r="20" fill="${b}"/>${bits(8, i => { const h = 50 + i * 37 % 70; return `<rect x="${i * 26 - 4}" y="${200 - h}" width="25" height="${h}" fill="${shade(a, i % 2 ? .75 : .95)}"/>${bits(3, j => `<rect x="${i * 26 + 3}" y="${208 - h + j * 16}" width="6" height="7" fill="${b}"/><rect x="${i * 26 + 12}" y="${208 - h + j * 16}" width="6" height="7" fill="${b}"/>`)}`; })}`],
  splat: ["Paint splats", (a, b) => `<rect width="200" height="200" fill="${a}"/>${bits(15, i => `<circle cx="${(srnd(i + 3) * 200).toFixed(0)}" cy="${(srnd(i + 40) * 200).toFixed(0)}" r="${(6 + srnd(i + 80) * 26).toFixed(0)}" fill="${i % 4 === 3 ? shade(a, .7) : b}"/>`)}`],
  space: ["Outer space", (a, b) => `<rect width="200" height="200" fill="#120c2c"/><ellipse cx="70" cy="70" rx="120" ry="70" fill="${a}" opacity=".55"/><ellipse cx="150" cy="140" rx="90" ry="56" fill="${b}" opacity=".4"/>${bits(36, i => `<circle cx="${(srnd(i + 7) * 200).toFixed(0)}" cy="${(srnd(i + 91) * 200).toFixed(0)}" r="${1 + i % 3}" fill="#fff"/>`)}`],
  checks: ["Checks", (a, b) => `<rect width="200" height="200" fill="${a}"/>${bits(25, i => i % 2 ? "" : `<rect x="${i % 5 * 40}" y="${(i / 5 | 0) * 40}" width="40" height="40" fill="${b}"/>`)}`],
  zigzag: ["Zigzags", (a, b) => `<rect width="200" height="200" fill="${a}"/>${bits(4, i => `<path d="M-10,${30 + i * 50} ${bits(6, j => `L${10 + j * 40},${8 + i * 50} L${30 + j * 40},${30 + i * 50}`)}" fill="none" stroke="${b}" stroke-width="13"/>`)}`],
  flames: ["Flames", (a, b) => `<rect width="200" height="200" fill="${shade(a, .5)}"/>${[[a, 0], [b, 34]].map(([c, d]) => `<path d="M-10,210 V${110 + d} Q10,${120 + d} 14,${60 + d} Q40,${90 + d} 44,${120 + d} Q58,${70 + d} 84,${40 + d} Q84,${100 + d} 104,${110 + d} Q110,${70 + d} 134,${54 + d} Q134,${100 + d} 156,${116 + d} Q160,${80 + d} 186,${66 + d} Q184,${110 + d} 212,${120 + d} V210Z" fill="${c}"/>`).join("")}`],
  hills: ["Sunset", (a, b) => `<rect width="200" height="200" fill="${a}"/><circle cx="100" cy="104" r="62" fill="${b}"/>${bits(4, i => `<rect y="${100 + i * 13}" width="200" height="${3 + i * 1.5}" fill="${a}"/>`)}<path d="M0,200 V146 Q50,118 100,146 T200,140 V200Z" fill="${shade(a, .5)}"/>`],
};
// The picture in the middle, about (0, 0), up to 56 each way.
const REC_PIC = {
  none: ["Nothing", () => ""],
  bolt: ["Lightning", () => `<path d="M14,-56 L-34,8 H-4 L-16,56 L36,-12 H6Z" fill="#ffe04a" ${recInk()}/>`],
  star: ["Star", () => `<path d="${recStar(54, 24)}" fill="#ffd23f" ${recInk()}/>`],
  skull: ["Skull", () => `<path d="M-42,-10 Q-44,-52 0,-52 Q44,-52 42,-10 Q40,14 24,18 V42 H-24 V18 Q-40,14 -42,-10Z" fill="#f6f0dc" ${recInk()}/><circle cx="-18" cy="-8" r="12" fill="#1a1430"/><circle cx="18" cy="-8" r="12" fill="#1a1430"/><path d="M0,6 l-5,10 h10Z" fill="#1a1430"/><path d="M-10,24 V40 M0,24 V40 M10,24 V40" ${recInk(4)}/>`],
  cat: ["Cool cat", () => `<path d="M-44,-46 L-22,-34 Q0,-42 22,-34 L44,-46 L42,4 Q36,42 0,42 Q-36,42 -42,4Z" fill="#ff9a3c" ${recInk()}/><path d="M-40,-12 H40 V-2 Q36,14 20,14 Q6,14 4,-2 H-4 Q-6,14 -20,14 Q-36,14 -40,-2Z" fill="#1a1430"/><path d="M-32,-6 h12 M12,-6 h12" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M-12,26 q6,7 12,0 q6,7 12,0" fill="none" ${recInk(4)}/>`],
  guitar: ["Guitar", () => `<g transform="rotate(38)"><rect x="-6" y="-62" width="12" height="62" fill="#c88a4a" ${recInk()}/><rect x="-11" y="-72" width="22" height="16" rx="4" fill="#1a1430"/><path d="M0,-12 Q26,-22 24,2 Q20,14 32,28 Q36,58 0,58 Q-36,58 -32,28 Q-20,14 -24,2 Q-26,-22 0,-12Z" fill="#e0323c" ${recInk()}/><circle cy="22" r="9" fill="#1a1430"/><path d="M-12,42 h24" stroke="#fff" stroke-width="6"/><path d="M-2,-56 V42 M3,-56 V42" stroke="#fff" stroke-width="1.5"/></g>`],
  monster: ["Monster", () => `<path d="M-30,-40 L-40,-58 L-14,-46 Q0,-50 14,-46 L40,-58 L30,-40 Q50,-10 42,44 L28,34 L14,46 L0,34 L-14,46 L-28,34 L-42,44 Q-50,-10 -30,-40Z" fill="#5fc25a" ${recInk()}/><circle cy="-16" r="17" fill="#fff" ${recInk(4)}/><circle cx="3" cy="-14" r="8" fill="#1a1430"/><path d="M-24,10 Q0,30 24,10 L16,22 L8,17 L0,26 L-8,17 L-16,22Z" fill="#fff" ${recInk(3)}/>`],
  planet: ["Planet", () => `<circle r="36" fill="#8a6ae0" ${recInk()}/><path d="M-34,-10 Q0,6 35,-8 M-32,14 Q0,28 32,14" stroke="#b9a4f4" stroke-width="7" fill="none"/><path d="M-33,-14 Q-66,8 -52,16 Q-30,26 20,8 Q66,-10 54,-22 Q50,-27 33,-20" fill="none" ${recInk(13)}/><path d="M-33,-14 Q-66,8 -52,16 Q-30,26 20,8 Q66,-10 54,-22 Q50,-27 33,-20" fill="none" stroke="#ffd23f" stroke-width="6" stroke-linecap="round"/>`],
  eye: ["Giant eye", () => `<path d="M-56,0 Q0,-60 56,0 Q0,60 -56,0Z" fill="#fff" ${recInk()}/><circle r="23" fill="#2fb3e8" ${recInk(4)}/><circle r="11" fill="#1a1430"/><circle cx="-7" cy="-8" r="5" fill="#fff"/>`],
  crown: ["Crown", () => `<path d="M-46,34 L-52,-28 L-24,-2 L0,-46 L24,-2 L52,-28 L46,34Z" fill="#ffd23f" ${recInk()}/><path d="M-45,20 H45" ${recInk(5)}/>${[[-52, -30, "#e0323c"], [0, -48, "#3fc0e8"], [52, -30, "#e0323c"]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="8" fill="${c}" ${recInk(4)}/>`).join("")}`],
  rocket: ["Rocket", () => `<g transform="rotate(35)"><path d="M-12,34 Q0,72 12,34Z" fill="#ff9a3c" ${recInk(4)}/><path d="M-20,8 L-38,38 L-16,30Z M20,8 L38,38 L16,30Z" fill="#e0323c" ${recInk()}/><path d="M0,-62 Q26,-34 18,34 H-18 Q-26,-34 0,-62Z" fill="#f4f6fb" ${recInk()}/><circle cy="-16" r="10" fill="#3fc0e8" ${recInk(4)}/></g>`],
  dino: ["Dinosaur", () => `<path d="M-48,40 V6 Q-46,-44 -4,-46 H34 Q52,-44 50,-20 V-8 H10 L14,4 H44 V16 H8 Q2,16 0,40Z" fill="#3fae5a" ${recInk()}/><circle cx="6" cy="-28" r="7" fill="#fff" ${recInk(3)}/><circle cx="8" cy="-28" r="3" fill="#1a1430"/><path d="M18,-8 l5,9 l5,-9 l5,9 l5,-9 l5,9 l4,-9Z" fill="#fff" ${recInk(2.5)}/><path d="M-46,-6 l-12,-6 l10,-10 l-8,-10 l16,-4 l-2,-14 l16,6" fill="#ffd23f" ${recInk(4)}/>`],
};
const recCover = (L, name) => { const id = "rcv" + toyN++, t = name === false ? "" : (name || REC_STYLE[L.style].name).toUpperCase();
  return `<svg class="reccover" viewBox="0 0 200 200"><defs><clipPath id="${id}"><rect width="200" height="200" rx="4"/></clipPath></defs><g clip-path="url(#${id})">${REC_ART[L.art][1](TOY_COL[L.a][1], TOY_COL[L.b][1])}<g transform="translate(100 ${t ? 88 : 100}) scale(${t ? 1.12 : 1.3})">${REC_PIC[L.pic][1]()}</g>${t ? `<rect y="160" width="200" height="40" fill="#1a1430"/><text x="100" y="189" text-anchor="middle" font-family="Bangers, sans-serif" font-size="26" fill="#fff"${t.length > 13 ? ` textLength="184" lengthAdjust="spacingAndGlyphs"` : ""}>${esc(t)}</text>` : ""}</g><rect x="1.5" y="1.5" width="197" height="197" rx="4" fill="none" stroke="#1a1430" stroke-width="3"/></svg>`; };
// The record itself, about (0, 0), 96 to its edge. The grooves and the shine are the same on every one that has them.
const recRound = c => `<circle r="96" fill="${c}" ${recInk(3)}/>`;
const REC_DISC = {
  black: ["Black", () => recRound("#1d1a26")], gold: ["Gold", () => recRound("#e8b52c")], red: ["Red", () => recRound("#d8343e")], blue: ["Icy blue", () => recRound("#7fd4f4")],
  split: ["Half and half", (a, b) => recRound(a) + `<path d="M0,-94.5 A94.5,94.5 0 0 1 0,94.500Z" fill="${b}"/>`],
  splat: ["Splattered", (a, b) => recRound(a) + bits(22, i => { const g = srnd(i + 5) * 6.28, q = 40 + srnd(i + 50) * 46; return `<circle cx="${(Math.cos(g) * q).toFixed(0)}" cy="${(Math.sin(g) * q).toFixed(0)}" r="${3 + i % 4 * 1.7}" fill="${b}"/>`; })],
  rainbow: ["Rainbow", () => ["#e04848", "#ff9a3c", "#ffd54a", "#3fae5a", "#3f7be0", "#8a4fd6"].map((c, i) => `<circle r="${96 - i * 11}" fill="${c}" ${i ? "" : recInk(3)}/>`).join("")],
  galaxy: ["Galaxy", () => recRound("#1a1040") + `<path d="M0,0 Q50,-70 86,-20 Q40,-20 0,0 Q-50,70 -86,20 Q-40,20 0,0" fill="#8a4fd6" opacity=".8"/>${bits(26, i => { const g = srnd(i + 9) * 6.28, q = 38 + srnd(i + 70) * 52; return `<circle cx="${(Math.cos(g) * q).toFixed(0)}" cy="${(Math.sin(g) * q).toFixed(0)}" r="${1 + i % 3 * .8}" fill="#fff"/>`; })}`],
  pizza: ["Pizza", () => recRound("#d8944a") + `<circle r="82" fill="#ffd45a"/>${[[56, -30], [-20, -62], [-62, 4], [-30, 56], [40, 48], [66, 14]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="13" fill="#d8402c" stroke="#a82818" stroke-width="2.5"/>`).join("")}${[[14, -66], [-56, -36], [6, 66], [70, -8]].map(([x, y]) => `<path d="M${x},${y} q8,-6 10,4" stroke="#3f8a3a" stroke-width="5" fill="none" stroke-linecap="round"/>`).join("")}`, 1],
  cookie: ["Giant cookie", () => recRound("#d8a05a") + bits(17, i => { const g = i * 2.4, q = 42 + i % 4 * 13; return `<circle cx="${(Math.cos(g) * q).toFixed(0)}" cy="${(Math.sin(g) * q).toFixed(0)}" r="${6 + i % 3 * 1.5}" fill="#5a3420"/>`; }), 1],
  saw: ["Saw blade", () => `<path d="${bits(18, i => { const g = i * .349, h = g + .27; return `${i ? "L" : "M"}${(Math.cos(g) * 84).toFixed(1)},${(Math.sin(g) * 84).toFixed(1)} L${(Math.cos(h) * 98).toFixed(1)},${(Math.sin(h) * 98).toFixed(1)}`; })}Z" fill="#b8c0cc" ${recInk(3)}/>`, 1],
  slime: ["Slime", () => `<path d="M0,-94 Q30,-84 58,-74 Q82,-50 90,-14 Q98,20 80,48 Q64,84 26,88 Q-6,98 -38,86 Q-74,72 -86,36 Q-98,4 -84,-34 Q-66,-78 0,-94Z" fill="#8ad83a" ${recInk(3)}/>${[[50, -40], [-48, -50], [-60, 26], [30, 62]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="#c8f47a"/>`).join("")}`, 1],
};
const recDisc = L => { const a = TOY_COL[L.a][1], b = TOY_COL[L.b][1], D = REC_DISC[L.disc];
  return `${D[1](a, b)}${D[2] ? "" : `<circle r="84" fill="none" stroke="#0004" stroke-width="2"/><circle r="70" fill="none" stroke="#0004" stroke-width="2"/><circle r="56" fill="none" stroke="#0004" stroke-width="2"/>`}<circle r="35" fill="${b}" ${recInk(3)}/><path d="M-33.5,0 A33.5,33.5 0 0 1 33.5,0Z" fill="${a}"/><g transform="translate(0 -17) scale(.24)">${REC_PIC[L.pic][1]()}</g><circle r="5" fill="#1a1430"/>`; };

// --- The record being made ---------------------------------------------------------------------------------------------
const REC_ROWS = { style: ["What kind of music?", REC_STYLE], mood: ["What mood?", REC_MOOD], tempo: ["How fast?", REC_TEMPO], pitch: ["How high?", REC_PITCH], lead: ["What plays the tune?", REC_INS], back: ["What plays along?", REC_INS], bass: ["The bass", REC_BASS], drums: ["The drums", REC_KITS],
  beat: ["The beat", REC_BEAT], fx: ["Special effect", REC_FX], extra: ["Every now and then…", REC_EXTRA], art: ["Cover design", REC_ART], pic: ["Picture", REC_PIC], a: ["First colour", TOY_COL], b: ["Second colour", TOY_COL], disc: ["The record", REC_DISC] };
const REC_AUTO = ["lead", "back", "bass", "drums", "beat"];   // these can be left to match the style
const recKeys = k => k === "lead" ? REC_LEAD : k === "back" ? REC_BACKS : [...(REC_AUTO.includes(k) ? ["auto"] : []), ...(k === "bass" || k === "drums" ? ["none"] : []), ...Object.keys(REC_ROWS[k][1])];
const REC_START = { style: "pop", mood: "happy", tempo: "mid", pitch: "mid", lead: "auto", back: "auto", bass: "auto", drums: "auto", beat: "auto", fx: "none", extra: "none", tune: REC_TUNES["Bouncy ball"], art: "rays", pic: "bolt", a: "purple", b: "gold", disc: "black" };
const REC_NAME_A = ["Midnight", "Electric", "Purple", "Galactic", "Dancing", "Thunder", "Haunted", "Turbo", "Neon", "Wobbly", "Golden", "Secret", "Volcano", "Moonlight", "Super", "Jungle", "Robot", "Crazy"];
const REC_NAME_B = ["Boogie", "Groove", "Goblin", "Lightning", "Dreams", "Party", "Stomp", "Tiger", "Parade", "Rumble", "Dragons", "Pyjamas", "Rocket", "Sunrise", "Chase", "Hiccups", "Wiggle"];
save.records = save.records || []; if (save.editingRecord === undefined) save.editingRecord = -1;
save.record = { ...REC_START, ...save.record };
for (const L of [save.record, ...save.records.map(x => x.pick)]) { for (const k in REC_ROWS) if (!recKeys(k).includes(L[k])) L[k] = REC_START[k]; if (!/^[0-8]{16}$/.test(L.tune)) L.tune = REC_START.tune; }

// --- Playing it ------------------------------------------------------------------------------------------------------------
// One sound: S is how it's made (above), f its pitch in Hz, t when, len how long the note is, vol how loud.
const recNoise = ac => { if (!ac.recNoise) { const b = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; ac.recNoise = b; } return ac.recNoise; };
function recSound(ac, out, S, f, t, len, vol) {
  const T = S.hold ? Math.max(len, S.min || .09) : S.d, a = Math.min(S.a || .003, T * .4), end = t + T + .06, g = ac.createGain(), v = Math.max(.0002, vol * (S.v || 1));
  g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a);
  if (S.hold) { g.gain.setValueAtTime(v, t + Math.max(a, T - .05)); g.gain.linearRampToValueAtTime(.0001, t + T + .03); } else g.gain.exponentialRampToValueAtTime(.0004, t + T);
  let into = g;
  const sweep = (p, x0, x1, x2) => { p.setValueAtTime(x0, t); p.linearRampToValueAtTime(x1, t + T * .4); p.linearRampToValueAtTime(x2, t + T); };
  if (S.shake) { const s = ac.createGain(), l = ac.createOscillator(), d = ac.createGain(); s.gain.value = .55; d.gain.value = .45; l.type = "square"; l.frequency.value = S.shake; l.connect(d); d.connect(s.gain); l.start(t); l.stop(end); s.connect(into); into = s; }
  if (S.flt) { const [type, x0, x1, x2, q] = S.flt, b = ac.createBiquadFilter(); b.type = type; b.Q.value = q; sweep(b.frequency, x0, x1, x2); b.connect(into); into = b; }
  if (S.w) for (const [m, w, k] of [[1, S.w, 1], ...(S.add || [])]) {
    const o = ac.createOscillator(), og = ac.createGain(), B = S.bend || [1, 1, 1], F = f * m * 2 ** (S.oct || 0); o.type = w; og.gain.value = k; if (S.bend) sweep(o.frequency, F * B[0], F * B[1], F * B[2]); else o.frequency.value = F;
    if (S.vib) { const l = ac.createOscillator(), d = ac.createGain(); l.frequency.value = S.vib[0]; d.gain.value = F * S.vib[1]; l.connect(d); d.connect(o.frequency); l.start(t); l.stop(end); }
    o.connect(og); og.connect(into); o.start(t); o.stop(end);
  }
  if (S.n) { const s = ac.createBufferSource(), ng = ac.createGain(); s.buffer = recNoise(ac); s.loop = true; ng.gain.value = S.n; s.connect(ng); ng.connect(into); s.start(t, Math.random() * .8); s.stop(end); }
  g.connect(out);
}
// What everything goes through on its way out: the special effect, then something to keep it from ever being too loud.
function recChain(ac, fx) {
  const inn = ac.createGain(), out = ac.createGain(); out.gain.value = .6; const lim = ac.createDynamicsCompressor(); lim.threshold.value = -12; lim.ratio.value = 10; lim.attack.value = .004; lim.release.value = .16; out.connect(lim); lim.connect(ac.destination);
  const filter = (type, f, q = .7) => { const b = ac.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; }, run = (...n) => n.reduce((x, y) => (x.connect(y), y)), gain = v => { const g = ac.createGain(); g.gain.value = v; return g; };
  const on = []; if (fx !== "phone" && fx !== "water" && fx !== "crunch") inn.connect(out);
  if (fx === "echo") { const d = ac.createDelay(1); d.delayTime.value = .29; const back = gain(.42); run(inn, d, gain(.5), out); run(d, back, d); }
  if (fx === "hall") { const n = ac.sampleRate * 2.4 | 0, b = ac.createBuffer(2, n, ac.sampleRate); for (let c = 0; c < 2; c++) { const x = b.getChannelData(c); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3; } const v = ac.createConvolver(); v.buffer = b; run(inn, v, gain(.55), out); }
  if (fx === "water") { const f = filter("lowpass", 620, 5), l = ac.createOscillator(); l.frequency.value = .5; run(l, gain(260), f.frequency); l.start(); on.push(l); run(inn, f, gain(.8), out); }
  if (fx === "phone") run(inn, filter("highpass", 600), filter("lowpass", 2300), gain(1.5), out);
  if (fx === "crunch") { const w = ac.createWaveShaper(), c = new Float32Array(1025); for (let i = 0; i < 1025; i++) c[i] = Math.round(Math.tanh((i / 512 - 1) * 4) * 6) / 6; w.curve = c; run(inn, w, filter("lowpass", 5200), gain(.42), out); }
  if (fx === "wobble") { inn.disconnect(); const d = ac.createDelay(.1), l = ac.createOscillator(); d.delayTime.value = .02; l.frequency.value = 1.3; run(l, gain(.006), d.delayTime); l.start(); on.push(l); run(inn, d, out); }
  if (fx === "old") { inn.disconnect(); run(inn, filter("highpass", 260), filter("lowpass", 4200), gain(1.2), out); const n = ac.sampleRate * 2, b = ac.createBuffer(1, n, ac.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (Math.random() < .0006 ? .5 : .012); const s = ac.createBufferSource(); s.buffer = b; s.loop = true; s.connect(out); s.start(); on.push(s); }
  return { inn, end() { on.forEach(x => { try { x.stop(); } catch (e) {} }); out.gain.setTargetAtTime(0, ac.currentTime, .03); setTimeout(() => lim.disconnect(), 400); } };
}
const recHz = m => 440 * 2 ** ((m - 69) / 12), recIs = (L, k) => L[k] === "auto" ? REC_STYLE[L.style][{ drums: "kit" }[k] || k] : L[k];
const recBpm = L => REC_STYLE[L.style].bpm * REC_TEMPO[L.tempo][2], recSwing = (L, n) => n % 4 === 2 ? REC_STYLE[L.style].swing * 30 / recBpm(L) : 0;
const recTuneNote = (L, d) => { const P = REC_MOOD[L.mood][3], [, , key, oct] = REC_PITCH[L.pitch]; return 60 + key + oct * 12 + P[(d - 1) % 5] + 12 * ((d - 1) / 5 | 0); };
// Step n (16 to a bar) of record L at time t. The tune lasts two bars, the chords four; every 16 bars there's a middle bit with the tune
// in harmony, and a moment where the drums stop.
function recStep(ac, out, L, n, t) {
  const S = REC_STYLE[L.style], s = n % 16, bar = n / 16 | 0, part = bar % 16, st = 15 / recBpm(L), [, , scale] = REC_MOOD[L.mood], key = REC_PITCH[L.pitch][2]; t += recSwing(L, n);
  const deg = S.prog[bar % 4], at = d => scale[d % 7] + 12 * (d / 7 | 0), chord = [0, 2, 4].map(i => at(deg + i)), hush = part === 12 || part === 13;
  const lead = REC_INS[recIs(L, "lead")][2], back = recIs(L, "back"), bass = recIs(L, "bass"), kit = recIs(L, "drums");
  if (n % 2 === 0) { const i = bar % 2 * 8 + s / 2, d = +L.tune[i]; if (d) { const long = L.tune[(i + 1) % 16] === "0" ? 2 : 1; recSound(ac, out, lead, recHz(recTuneNote(L, d)), t, st * 2 * long * .92, .2); if (part >= 8 && part < 12) recSound(ac, out, lead, recHz(recTuneNote(L, d > 2 ? d - 2 : d + 3)), t, st * 2 * long * .92, .1); } }
  if (back !== "none") { const c = S.ch[s], B = REC_INS[back][2]; if (c === "a") recSound(ac, out, B, recHz(48 + key + [chord[0], chord[1], chord[2], chord[0] + 12][(back === "game" ? n : n / 2 | 0) % 4]), t, st * 1.8, .1); else if (c !== ".") chord.forEach((m, i) => recSound(ac, out, B, recHz(48 + key + m), t + i * (["guitar", "banjo"].includes(back) ? .012 : 0), st * (c === "X" ? 5.5 : 1.3), .062)); }
  if (bass !== "none") { const c = S.bl[s]; if (c !== ".") recSound(ac, out, REC_BASS[bass][2], recHz(36 + key + chord[0] % 12 + (c === "5" ? 7 : c === "8" ? 12 : 0)), t, st * 1.7, .24); }
  if (kit !== "none" && !hush) { const K = REC_KITS[kit][2], [, , k, sn, h] = REC_BEAT[recIs(L, "beat")]; for (const [p, d, v] of [[k, K.k, .3], [part % 4 === 3 && s >= 12 ? "xxxxxxxxxxxxxxxx" : sn, K.s, .2], [h, K.h, .2]]) if (p[s] === "x") recSound(ac, out, d, d.f || 100, t, 0, v); }
  const E = REC_EXTRA[L.extra]; if (E[2] && (bar % 2 || E[4]) && E[2][s] === "x") recSound(ac, out, E[3], E[3].f || 100, t, .2, .16);
}
// rec is the record that's playing: look() reads it afresh, `party` if it's at the Party Zone (party.js).
let rec = null, recAC = null;
const recSilent = location.search.includes("check");
const recAudio = () => { if (recSilent) return null; try { recAC = recAC || new AudioContext(); if (recAC.state === "suspended") recAC.resume(); return recAC; } catch (e) { return null; } };
function recPlay(look = () => save.record, party) {
  recStop(); const ac = recAudio(); rec = { look, party, n: 0, next: ac ? ac.currentTime + .08 : 0, seen: [], fx: "", since: performance.now() };
  if (ac) { rec.timer = setInterval(recTick, 60); recTick(); }
}
function recTick() {
  const ac = recAC, L = rec.look(); if (!L) return recStop();
  if (rec.fx !== L.fx) { rec.chain?.end(); rec.chain = recChain(ac, L.fx); rec.fx = L.fx; }
  if (rec.next < ac.currentTime - .3) rec.next = ac.currentTime + .05;   // the browser went to sleep
  while (rec.next < ac.currentTime + .22) { recStep(ac, rec.chain.inn, L, rec.n, rec.next); if (rec.n % 2 === 0) rec.seen.push([rec.next + recSwing(L, rec.n), rec.n / 2 % 16]); rec.next += 15 / recBpm(L); rec.n++; }
  let c = null; while (rec.seen.length && rec.seen[0][0] <= ac.currentTime + .03) c = rec.seen.shift()[1]; if (c !== null) recLight(c);
}
function recLight(c) { if (rec?.party) return; for (const b of $("options").querySelectorAll(".recn.at")) b.classList.remove("at"); for (const b of $("options").querySelectorAll(`.recn[data-c="${c}"]`)) b.classList.add("at"); }
function recStop() { if (!rec) return; clearInterval(rec.timer); rec.chain?.end(); rec = null; for (const b of $("options").querySelectorAll(".recn.at")) b.classList.remove("at"); }
// Called by draw(): the music goes on through a change of tab, but not when you leave, or go on to a new record.
function recRest() {
  if (!rec) return; if (area !== (rec.party ? "Party" : "Records") && !(rec.party && pyGame?.n === "dance" && pyGame.go)) return recStop();   // musical statues at the Playground may be dancing to it if (rec.party) return;
  const fresh = Object.keys(REC_START).every(k => save.record[k] === REC_START[k]); if (fresh && rec.mine) recStop(); else rec.mine = !fresh;
}
document.addEventListener("visibilitychange", () => { if (document.hidden && rec && !rec.party) { recStop(); if (area === "Records") render(); } });
// A quick taste of what was just picked, when nothing is playing.
function recTaste(k, v) {
  const ac = !rec && recAudio(); if (!ac) return; const L = save.record, ch = recChain(ac, L.fx), t = ac.currentTime + .05, st = 30 / recBpm(L), at = i => t + i * st;
  if (k === "note") recSound(ac, ch.inn, REC_INS[recIs(L, "lead")][2], recHz(recTuneNote(L, v)), t, .3, .2);
  else if (k === "drums" || k === "beat") for (let n = 0; n < 16; n++) { const K = REC_KITS[recIs(L, "drums")]?.[2], B = REC_BEAT[recIs(L, "beat")]; if (K) [["k", 2, .3], ["s", 3, .2], ["h", 4, .2]].forEach(([d, i, vol]) => { if (B[i][n] === "x") recSound(ac, ch.inn, K[d], K[d].f || 100, t + n * st / 2, 0, vol); }); }
  else if (k === "extra") { const E = REC_EXTRA[v]; if (E[3]) recSound(ac, ch.inn, E[3], E[3].f || 100, t, .3, .2); }
  else if (k === "bass") { if (L.bass !== "none") [0, 7, 12].forEach((m, i) => recSound(ac, ch.inn, REC_BASS[recIs(L, "bass")][2], recHz(36 + m), at(i), st * .9, .26)); }
  else if (k === "back") { if (L.back !== "none") [0, 4, 7].forEach(m => recSound(ac, ch.inn, REC_INS[recIs(L, "back")][2], recHz(48 + m), t, st * 2.5, .09)); }
  else if (["lead", "mood", "pitch", "fx"].includes(k)) [1, 3, 4, 6].forEach((d, i) => recSound(ac, ch.inn, REC_INS[recIs(L, "lead")][2], recHz(recTuneNote(L, d)), at(i), st * .9, .2));
  setTimeout(() => ch.end(), 4500);
}

// --- The stage -----------------------------------------------------------------------------------------------------------
const REC_SHOP = `<svg viewBox="0 0 560 480" width="560" height="480"><rect width="560" height="480" fill="#2b2352"/>${bits(14, i => `<rect x="${i * 40}" width="20" height="330" fill="#322a5e"/>`)}<rect y="318" width="560" height="14" fill="#171230"/><rect y="332" width="560" height="148" fill="#5a3a4a"/>${bits(5, i => `<path d="M0,${352 + i * 30} H560" stroke="#472c3a" stroke-width="3"/>`)}
  <rect x="278" y="40" width="266" height="96" rx="8" fill="#1c1640"/><rect x="270" y="126" width="282" height="12" rx="4" fill="#b8784a" ${recInk(3)}/>
  <path d="M262,400 H560 V480 H270Z" fill="#8a5434" ${recInk(4)}/><rect x="254" y="392" width="310" height="16" rx="4" fill="#c08050" ${recInk(4)}/>${bits(3, i => `<rect x="${284 + i * 92}" y="420" width="76" height="60" fill="#6d4028" ${recInk(3)}/>${bits(6, j => `<rect x="${290 + i * 92 + j * 11}" y="${412 - j % 2 * 3}" width="9" height="40" fill="${["#e04848", "#ffd54a", "#3fae5a", "#3f7be0", "#ff9a3c", "#8a4fd6"][(j + i * 2) % 6]}" ${recInk(2)}/>`)}<rect x="${284 + i * 92}" y="444" width="76" height="40" fill="#9a6040" ${recInk(3)}/>`)}</svg>`;
function drawRecords() {
  const L = save.record, on = !!rec, big = tab === "Cover", beat = 60 / recBpm(L), since = on ? (performance.now() - rec.since) / 1000 : 0, name = save.editingRecord >= 0 ? save.records[save.editingRecord].name : "";
  $("stage").style.background = "#2b2352"; $("nametag").textContent = name || "New record";
  $("recpad").innerHTML = REC_SHOP + save.records.slice(-4).map((r, i) => `<button class="recwall" data-recload="${r.id}" style="left:${286 + i * 64}px" title="${esc(r.name)}">${recCover(r.pick, r.name)}</button>`).join("") +
    (big ? `<svg class="recbig" viewBox="0 0 300 200"><g transform="translate(196 100)">${recDisc(L)}</g></svg><div class="recbigc">${recCover(L, name)}</div>` : `<div class="recfan${on ? " dance rd-" + REC_STYLE[L.style].dance : ""}" style="--b:${Math.max(.42, beat * (beat < .42 ? 2 : 1)).toFixed(3)}s;--at:-${since.toFixed(2)}s">${eaterHTML(eaterOf())}</div>`) +
    `<svg class="recdeck" viewBox="0 0 270 190"><rect x="4" y="8" width="262" height="172" rx="14" fill="#c9ccd8" ${recInk(4)}/><rect x="14" y="18" width="242" height="152" rx="9" fill="#3a3f55"/><circle cx="100" cy="94" r="80" fill="#22263a" ${recInk(3)}/><g transform="translate(100 94) scale(.78)"><g class="recspin${on ? " on" : ""}" style="animation-delay:-${since.toFixed(2)}s">${recDisc(L)}</g><path d="M-60,-62 A86,86 0 0 1 -20,-84 L-9,-38 A39,39 0 0 0 -27,-28Z" fill="#fff" opacity=".18"/></g>
      <g class="recarm${on ? " on" : ""}" style="animation-delay:-${since.toFixed(2)}s"><path d="M222,44 V112 L190,150" fill="none" ${recInk(11)}/><path d="M222,44 V112 L190,150" fill="none" stroke="#e8eaf2" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><rect x="178" y="142" width="22" height="13" rx="3" transform="rotate(-50 189 149)" fill="#e04848" ${recInk(3)}/></g><circle cx="222" cy="44" r="15" fill="#e8eaf2" ${recInk(4)}/><circle cx="222" cy="44" r="5" fill="#3a3f55"/><circle cx="236" cy="152" r="7" fill="${on ? "#5dff7a" : "#5a6078"}" ${recInk(2)}/></svg>` +
    (on ? `<div class="recnotes">${bits(5, i => `<i style="left:${300 + i * 42}px;animation-delay:-${i * .7}s;color:${["#ffd54a", "#5dd8ff", "#ff8ab8", "#8aff9a", "#ffb04a"][i]}">${i % 2 ? "♫" : "♪"}</i>`)}</div>` : "");
}
// The panels: a big Play or Stop on every one, then its rows.
const recHead = () => `<div class="brow"><button class="big go" data-recplay>${rec && !rec.party ? "⏹ Stop" : "▶ Play!"}</button></div>`;
function recPanel(keys) {
  const L = save.record;
  return recHead() + keys.map(k => { const [title, list] = REC_ROWS[k]; return `<h3>${title}</h3><div class="strow">` + recKeys(k).map(v => {
    const o = v === "auto" ? ["Matches the style", "🎯"] : v === "none" && !list.none ? ["Nothing", "🚫"] : list[v], nm = k === "style" ? o.name : o[0], weird = o[2]?.weird || (k === "disc" && o[2]);
    const pic = list === TOY_COL ? `<span class="tpic" style="background:${o[1]}"></span>` : k === "art" ? `<span class="tpic recpic"><svg viewBox="0 0 200 200">${o[1](TOY_COL[L.a][1], TOY_COL[L.b][1])}</svg></span>` : k === "pic" ? `<span class="tpic recpic"><svg viewBox="-64 -64 128 128">${o[1]()}</svg></span>` : k === "disc" ? `<span class="tpic recpic"><svg viewBox="-100 -100 200 200">${recDisc({ ...L, disc: v })}</svg></span>` : `<span class="tpic">${k === "style" ? o.icon : o[1]}</span>`;
    return `<button class="tbtn tbig${L[k] === v ? " on" : ""}${weird ? " weird" : ""}" data-rec="${k}:${v}">${pic}${nm}</button>`; }).join("") + `</div>`; }).join("");
}
const REC_NOTE_C = ["#8a4fd6", "#5a6af0", "#3fa0e8", "#2fc0a0", "#5fc850", "#e8c83a", "#ff9a3c", "#f0505a"];
function recTunePanel() {
  const L = save.record;
  return recHead() + `<h3>Write the tune</h3><p class="ptip">Tap a square to put a note there, and tap it again to take it out. Higher squares are higher notes.</p><div class="recgrid">${bits(8, r => bits(16, c => { const d = 8 - r, on = +L.tune[c] === d; return `<button class="recn${on ? " on" : ""}${c % 4 ? "" : " bt"}" data-c="${c}" data-recn="${c}:${d}" style="--c:${REC_NOTE_C[d - 1]}" aria-label="Note ${d}, place ${c + 1}"></button>`; }))}</div>
    <div class="brow"><button class="tbtn" data-rectune="dice">🎲 Make one up</button><button class="tbtn" data-rectune="flip">🔄 Backwards</button><button class="tbtn" data-rectune="over">🙃 Upside down</button><button class="tbtn" data-rectune="clear">🧽 Rub it all out</button></div>
    <h3>Or start with one of these</h3><div class="strow">${Object.entries(REC_TUNES).map(([n, t]) => `<button class="tbtn${L.tune === t ? " on" : ""}" data-rectune="${n}">🎵 ${n}</button>`).join("")}</div>` + recPanel(["pitch"]).replace(recHead(), "");
}
const recListenPanel = () => { const E = eaterOf(); return recHead() + `<p class="ptip">They dance differently to every kind of music. Saved records can be played at the Party Zone too.</p>` + recFileRow() + (anyoneMade() ? `<h3>Who's listening?</h3>` + eaterCards(E) : `<div class="empty">Save somebody first, and they can come and dance. Until then it's the person you're making.</div>`); };
// A tune that wanders up and down, with a few rests, and ends where it started.
function recWander() { let d = 1 + Math.random() * 5 | 0; const t = []; for (let i = 0; i < 16; i++) { d = Math.max(1, Math.min(8, d + [-2, -1, -1, 0, 1, 1, 2, 3][Math.random() * 8 | 0])); t.push(i % 4 && Math.random() < .34 ? 0 : d); } for (let i = 8; i < 12; i++) t[i] = t[i - 8]; t[14] = 1; t[15] = 0; return t.join(""); }
function recClick(e) {
  const t = e.target.closest("button"); if (!t) return; const d = t.dataset, L = save.record; let taste = null;
  if (d.rec) { const [k, v] = d.rec.split(":"); L[k] = v; taste = [k, v]; }
  else if ("recplay" in d) { if (rec) recStop(); else recPlay(); }
  else if (d.recn) { const [c, n] = d.recn.split(":").map(Number), was = +L.tune[c] === n; L.tune = L.tune.slice(0, c) + (was ? 0 : n) + L.tune.slice(c + 1); if (!was) taste = ["note", n]; }
  else if (d.rectune) L.tune = d.rectune === "dice" ? recWander() : d.rectune === "flip" ? [...L.tune].reverse().join("") : d.rectune === "over" ? [...L.tune].map(x => +x ? 9 - x : 0).join("") : d.rectune === "clear" ? "0".repeat(16) : REC_TUNES[d.rectune];
  else if (d.recload) { const i = save.records.findIndex(x => x.id === +d.recload); if (i < 0) return; save.editingRecord = i; Object.assign(L, REC_START, save.records[i].pick); recPlay(); }
  else if (d.eat) save.feed = d.eat;
  else if (d.recfile) return recFile(d.recfile);
  else return;
  store(); render(); if (taste) recTaste(...taste);
}
$("recpad").addEventListener("click", recClick);
function recSurprise() {
  const L = save.record, any = a => a[Math.random() * a.length | 0];
  for (const k in REC_ROWS) L[k] = REC_AUTO.includes(k) && Math.random() < .6 ? "auto" : any(recKeys(k)); if (Math.random() < .5) L.tempo = "mid"; if (Math.random() < .6) L.fx = "none";
  while (L.b === L.a) L.b = any(Object.keys(TOY_COL)); L.tune = recWander(); store(); if (!rec) recPlay(); render();
}
// The Party Zone's music: one of your records, or its own tune (party.js).
const recPartyRow = () => save.records.length ? `<h3>What's playing?</h3><div class="strow"><button class="tbtn tbig${save.records.some(r => r.id === save.party.record) ? "" : " on"}" data-precord="0"><span class="tpic">🎵</span>The party tune</button>${save.records.map(r => `<button class="tbtn tbig${save.party.record === r.id ? " on" : ""}" data-precord="${r.id}"><span class="tpic recpic">${recCover(r.pick, r.name)}</span>${esc(r.name)}</button>`).join("")}</div>` : "";
// On the map, its front door at (0, 0): a giant record on the roof, and your newest one in the window.
BUILDING_ART.records = () => { const w = bc("records", "wall", "#7a4fd0"), r = bc("records", "roof", "#2b2352"), L = save.records.at(-1);
  return `<g transform="translate(0 -262) scale(.8)">${recDisc(L?.pick || REC_START)}</g><rect x="-135" y="-210" width="270" height="210" fill="${w}" ${ol()}/><rect x="-146" y="-226" width="292" height="24" rx="4" fill="${r}" ${ol()}/>${signBoard(-196, 216, "RECORD STORE", "#ffd23f", "#1a1430", 24)}
    <rect x="-120" y="-142" width="104" height="98" fill="#cfeefa" ${ol(undefined, 3)}/>${nest(recCover(L?.pick || REC_START, L?.name || "Hits"), -110, -136, 84, 84)}<rect x="-126" y="-46" width="116" height="12" rx="3" fill="${shade(w, .7)}" ${ol(undefined, 3)}/>
    <rect x="86" y="-142" width="36" height="98" fill="#cfeefa" ${ol(undefined, 3)}/><path d="M98,-64 V-104 l16,-5 V-70" fill="none" ${ol("#7a4fd0", 5)}/><circle cx="94" cy="-64" r="6" fill="#7a4fd0"/><circle cx="110" cy="-70" r="6" fill="#7a4fd0"/><g transform="translate(34 0)">${doorArt(58, 116, "#ff9a3c")}</g>`; };
