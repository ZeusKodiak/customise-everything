// The Cinema, Downtown: area "Cinema". Make a movie from a genre (only its look and music) and three story blocks:
// a beginning, a middle and an end, starring up to two saved people, pets or trolls. Watch it plays it on the big
// screen, about 11 seconds: a title card, the three scenes of 3 s each, then The End. Everything is CSS animation,
// timed by --t (when each scene starts); stopMovie ends it (game.js's draw calls it).
save.cinema = save.cinema || {};
save.cinema = { genre: "action", start: "home", middle: "dragon", end: "party", stars: [], shows: 0, ...save.cinema };
const STARS_MAX = 2;
const movieStars = () => save.cinema.stars.map(partnerOf).filter(Boolean);   // partnerOf: wedding.js

// The genres. Each only changes the look (a filter and an overlay on the film, the title's lettering) and the music.
const GENRES = {
  action: { name: "Action", icon: "💥", filter: "saturate(1.35) contrast(1.15)", font: "Bangers, Impact, sans-serif", col: "#ffb020", poster: ["#3a0d0d", "#c8401a"],
    music: [[220, 1], [220, 1], [330, 1], [294, 1], [220, 1], [220, 1], [392, 2]] },
  spooky: { name: "Spooky", icon: "👻", filter: "grayscale(.55) brightness(.78) contrast(1.2)", font: "Creepster, fantasy", col: "#9dff9a", poster: ["#0d1a14", "#2f5a3a"],
    music: [[330, 2], [311, 2], [294, 2], [277, 2], [262, 4]] },
  scifi: { name: "Sci-fi", icon: "🛸", filter: "saturate(1.2) contrast(1.1)", font: "Orbitron, monospace", col: "#5ff2ff", poster: ["#061a33", "#145a8a"],
    music: [[523, 1], [784, 1], [659, 1], [988, 1], [523, 1], [784, 1], [1175, 2]] },
  fairy: { name: "Fairy tale", icon: "🧚", filter: "saturate(.9) brightness(1.1)", font: "'Dancing Script', cursive", col: "#ffd0f2", poster: ["#3a1450", "#b04a9a"],
    music: [[784, 1], [988, 1], [1175, 1], [1568, 2], [1175, 1], [988, 1], [784, 2]] },
  comedy: { name: "Comedy", icon: "🤪", filter: "saturate(1.6)", font: "Bangers, sans-serif", col: "#ffe14a", poster: ["#3a2a00", "#d68a00"],
    music: [[392, .5], [330, .5], [392, .5], [523, 1], [0, .5], [392, .5], [330, .5], [262, 2]] },
  old: { name: "Old movie", icon: "🎞️", filter: "grayscale(1) sepia(.35) contrast(1.15)", font: "'Special Elite', serif", col: "#f4ecd8", poster: ["#1e1a14", "#5a5040"],
    music: [[523, .5], [659, .5], [784, .5], [659, .5], [587, .5], [698, .5], [880, .5], [698, .5], [523, 2]] },
};
// Overlays on top of the film, by genre (CSS animates them).
const GENRE_FX = {
  action: () => `<div class="gstreak"></div>`,
  spooky: () => `<div class="gfog f1"></div><div class="gfog f2"></div><div class="gvig"></div>`,
  scifi: () => `<div class="gtint"></div><div class="gscan"></div>`,
  fairy: () => bits(14, i => `<i class="gsparkle" style="left:${(rnd(i) * 96).toFixed(0)}%;top:${(rnd(i + 5) * 90).toFixed(0)}%;animation-delay:${(rnd(i + 9) * 2).toFixed(2)}s">✦</i>`),
  comedy: () => "",
  old: () => `<div class="ggrain"></div><div class="gscratch"></div><div class="gvig"></div>`,
};

// --- Drawing the scenes: 520 × 292, ground at y = 262. -----------------------------------------------------------
const MW = 520, MGROUND = 262;
const mSky = (a, b) => `<defs><linearGradient id="sk${a.slice(1)}${b.slice(1)}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
  <rect width="${MW}" height="292" fill="url(#sk${a.slice(1)}${b.slice(1)})"/>`;
const mGrass = (c = "#5fb85a") => `<rect y="250" width="${MW}" height="42" fill="${c}"/><path d="M0,250 H${MW}" stroke="#2a2550" stroke-width="3"/>`;
const mTree = (x, s = 1, c = "#3f9a4a") => `<rect x="${x - 8 * s}" y="${250 - 60 * s}" width="${16 * s}" height="${60 * s}" fill="#7a4a2a"/><circle cx="${x}" cy="${250 - 80 * s}" r="${40 * s}" fill="${c}" stroke="#2a2550" stroke-width="3"/>`;
const mStars = n => Array.from({ length: n }, (_, i) => `<circle cx="${(rnd(i) * MW).toFixed(0)}" cy="${(rnd(i + 40) * 180).toFixed(0)}" r="${(1 + rnd(i + 80) * 1.6).toFixed(1)}" fill="#fff"/>`).join("");
const mSvg = s => `<svg class="mbg" viewBox="0 0 ${MW} 292" width="${MW}" height="292">${s}</svg>`;
// A prop: HTML placed in the scene, with its own animation (cls) that starts `at` seconds into the scene.
const mProp = (x, y, w, h, inner, cls = "", at = 0) => `<div class="mprop ${cls}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;--at:${at}s">${inner}</div>`;
// Side-on and flying left: fire, head, neck, body with a wing each side, two legs and a long tail with a spike on the end.
const M_DRAGON = `<svg viewBox="-64 -22 324 180" width="100%" height="100%" overflow="visible"><g transform="translate(-14 2)"><g class="mwing"><path d="M126,90 Q116,40 150,-8 Q196,-4 232,30 Q206,30 200,50 Q178,42 172,66 Q156,64 156,92 Z" fill="#2f8a48" stroke="#2a2550" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><path d="M150,-8 Q148,40 142,86 M150,-8 Q180,20 172,66 M150,-8 Q196,14 200,50" stroke="#236a38" stroke-width="4" fill="none" stroke-linecap="round"/></g></g>
  <path d="M226,62 L214,48 L240,20 L252,58 L238,66Z" fill="#ffd23f" stroke="#2a2550" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>
  <path d="M84,40 C92,62 104,76 130,76 C160,76 176,92 196,90 C214,88 224,76 228,58 L238,62 C236,94 218,112 194,114 C178,134 140,140 114,124 C88,110 70,94 62,66Z" fill="#5fd06a" stroke="#2a2550" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>
  <path d="M66,72 C74,96 92,110 115,121 C138,133 166,130 186,114 C160,116 134,114 114,102 C96,92 86,80 80,64Z" fill="#ffe9a8"/><path d="M76,84 L88,76 M90,102 L101,90 M110,116 L118,104 M134,126 L137,112 M158,126 L157,114" stroke="#c9a04a" stroke-width="3" stroke-linecap="round"/>
  <path d="M92,54 l14,-8 l0,18Z M108,68 l15,-10 l2,18Z M170,82 l16,-10 l0,17Z M192,88 l15,-11 l1,15Z" fill="#ffd23f" stroke="#2a2550" stroke-width="3" stroke-linejoin="round"/>
  <path d="M108,118 q-10,16 -24,14 q-6,8 2,10 l18,2 q18,-4 22,-20Z M158,124 q4,16 -8,20 q-4,8 4,9 l18,-2 q14,-12 8,-32Z" fill="#4fbf5c" stroke="#2a2550" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><path d="M82,142 l-8,2 M88,145 l-6,5 M150,153 l-7,4 M157,154 l-4,6" stroke="#2a2550" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>
  <g class="mfire"><path d="M40,57 Q16,34 -10,42 Q-2,48 -24,46 Q-46,46 -58,60 Q-38,60 -30,70 Q0,84 40,58Z" fill="#ff7a2a" stroke="#c8321a" stroke-width="3" stroke-linejoin="round"/><path d="M38,57 Q18,46 2,50 Q4,56 -20,58 Q4,72 38,58Z" fill="#ffe14a"/></g>
  <path d="M78,22 Q94,14 104,-4 Q108,18 92,34Z M66,20 Q78,8 84,-8 Q92,10 80,28Z" fill="#ffd23f" stroke="#2a2550" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>
  <path d="M30,46 L66,56 L36,66Z" fill="#8a1f3a"/><path d="M94,38 C94,22 76,16 62,22 L32,32 C20,36 20,48 32,49 L62,55 L38,62 C30,66 34,76 44,76 L72,76 C90,74 96,56 94,38Z" fill="#5fd06a" stroke="#2a2550" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>
  <path d="M34,49 l4,8 l5,-6Z M48,52 l3,7 l5,-5Z M44,61 l3,-6 l4,4Z" fill="#fff" stroke="#2a2550" stroke-width="1.5" stroke-linejoin="round"/><circle cx="31" cy="39" r="2.5" fill="#2a2550"/><ellipse cx="64" cy="36" rx="8" ry="9" fill="#fff" stroke="#2a2550" stroke-width="3"/><circle cx="61" cy="37" r="4" fill="#1d1b26"/><path d="M52,24 L72,28" stroke="#2a2550" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>
  <g><g class="mwing"><path d="M126,90 Q116,40 150,-8 Q196,-4 232,30 Q206,30 200,50 Q178,42 172,66 Q156,64 156,92 Z" fill="#3fae5a" stroke="#2a2550" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><path d="M150,-8 Q148,40 142,86 M150,-8 Q180,20 172,66 M150,-8 Q196,14 200,50" stroke="#2f8a48" stroke-width="4" fill="none" stroke-linecap="round"/></g></g></svg>`;
const M_SAUCER = `<svg viewBox="0 0 200 90" width="100%" height="100%"><path d="M60,40 A40,36 0 0 1 140,40 Z" fill="#9fe8ff" stroke="#2a2550" stroke-width="4"/>
  <ellipse cx="100" cy="50" rx="94" ry="22" fill="#d8dee8" stroke="#2a2550" stroke-width="4"/>${[40, 70, 100, 130, 160].map((x, i) => `<circle cx="${x}" cy="54" r="6" fill="${["#ffd23f", "#ff5c8a", "#2ee6c5"][i % 3]}" class="rblink" style="animation-delay:${i * .15}s"/>`).join("")}</svg>`;
const M_CHEST = `<svg viewBox="0 0 120 100" width="100%" height="100%" overflow="visible"><rect x="10" y="44" width="100" height="52" rx="6" fill="#a8642e" stroke="#2a2550" stroke-width="4"/>
  <rect x="52" y="54" width="16" height="20" fill="#ffd23f" stroke="#2a2550" stroke-width="3"/><g class="mlid"><path d="M10,46 Q60,4 110,46 Z" fill="#c07a3a" stroke="#2a2550" stroke-width="4"/></g></svg>`;

// The story blocks. Each gives its name, an icon, the caption (A is the star's name, B the sidekick's), the
// background, any props, and how the star (a) and sidekick (b) move: a CSS class from the m-… keyframes.
const BLOCKS = {
  start: {
    home: { name: "A little house", icon: "🏠", cap: A => `Once upon a time, ${A} lived in a little house.`,
      bg: () => mSky("#7ec8f2", "#cdeeff") + `<circle cx="450" cy="50" r="26" fill="#ffd23f"/>` + mGrass() + mTree(470) +
        `<rect x="40" y="160" width="110" height="90" fill="#ffe2b0" stroke="#2a2550" stroke-width="4"/><path d="M30,164 L95,110 L160,164 Z" fill="#e04848" stroke="#2a2550" stroke-width="4"/><rect x="80" y="200" width="30" height="50" fill="#8a5a36" stroke="#2a2550" stroke-width="3"/>`,
      a: "m-walkin", b: "m-pop" },
    map: { name: "A treasure map", icon: "🗺️", cap: A => `One day, ${A} found a mysterious treasure map!`,
      bg: () => mSky("#8fd0f8", "#d8f2ff") + mGrass("#6cc060") + mTree(60, .9) + mTree(480, 1.1),
      props: () => mProp(340, 70, 110, 80, `<svg viewBox="0 0 110 80" width="100%" height="100%"><rect x="6" y="6" width="98" height="68" rx="6" fill="#f4d9a8" stroke="#8a5a36" stroke-width="4"/><path d="M20,56 q20,-30 40,-10 t30,-20" stroke="#8a5a36" stroke-width="3" stroke-dasharray="6 5" fill="none"/><path d="M82,20 l12,12 M94,20 l-12,12" stroke="#e04848" stroke-width="5"/></svg>`, "m-drop", .3),
      a: "m-jump", b: "m-jump" },
    rocket: { name: "A homemade rocket", icon: "🚀", cap: A => `${A} built a rocket in the back garden.`,
      bg: () => mSky("#ff9a6a", "#ffd9a8") + mGrass("#58a858") + `<path d="M0,226 H520" stroke="#8a5a36" stroke-width="6"/>${Array.from({ length: 14 }, (_, i) => `<rect x="${i * 38 + 4}" y="200" width="12" height="50" fill="#a87048"/>`).join("")}`,
      props: () => mProp(360, 108, 77, 154, rocketArt(save.rocket.look), "m-rumble", 1.4), a: "m-wave", b: "m-wave" },
    woods: { name: "The dark woods", icon: "🌲", cap: A => `${A} tiptoed into the dark, dark woods...`,
      bg: () => mSky("#141a3a", "#2a3a5a") + `<circle cx="420" cy="50" r="24" fill="#f4f1d0"/>` + mStars(20) + mGrass("#1f3a2a") + [30, 130, 400, 490].map(x => mTree(x, 1.3, "#244a30")).join("") +
        `<circle cx="124" cy="120" r="5" fill="#ffd23f" class="rblink"/><circle cx="138" cy="120" r="5" fill="#ffd23f" class="rblink"/>`,
      a: "m-tiptoe", b: "m-tiptoe" },
    egg: { name: "A giant egg", icon: "🥚", cap: A => `${A} found a giant, wobbly egg!`,
      bg: () => mSky("#a8e0ff", "#e8f8ff") + mGrass("#7acc6a") + mTree(40) + `<circle cx="80" cy="44" r="22" fill="#ffd23f"/>`,
      props: () => mProp(330, 120, 100, 140, `<svg viewBox="0 0 100 140" width="100%" height="100%"><ellipse cx="50" cy="76" rx="44" ry="60" fill="#fff6e0" stroke="#2a2550" stroke-width="4"/>${[[30, 50], [64, 70], [40, 100], [70, 110]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#8fd0a0"/>`).join("")}<path class="mcrack" d="M14,70 l14,-8 l10,10 l12,-12 l12,10 l12,-8 l14,8" stroke="#2a2550" stroke-width="4" fill="none"/></svg>`, "m-wobble", .2),
      a: "m-jump", b: "m-pop" },
  },
  middle: {
    dragon: { name: "A dragon!", icon: "🐉", title: "the Dragon", cap: () => `Suddenly... a DRAGON!`,
      bg: () => mSky("#ff8a5a", "#ffd08a") + mGrass("#6a9a4a") + `<path d="M380,250 V170 h20 v-14 h16 v14 h20 v-14 h16 v14 h20 V250 Z" fill="#b0a8c0" stroke="#2a2550" stroke-width="4"/>`,
      props: () => mProp(520, 0, 300, 167, M_DRAGON, "m-flyleft", .2), a: "m-shake", b: "m-shake" },
    aliens: { name: "Aliens!", icon: "👽", title: "the Aliens", cap: A => `Whoosh! Aliens beamed ${A} up into their spaceship!`,
      bg: () => mSky("#0c0a2a", "#2a1f5a") + mStars(40) + mGrass("#2a4a3a"),
      props: () => mProp(170, 4, 200, 90, M_SAUCER, "m-hover", 0) + mProp(200, 60, 140, 200, `<svg viewBox="0 0 140 200" width="100%" height="100%"><path d="M50,0 L90,0 L140,200 L0,200 Z" fill="#9ffff0" opacity=".45"/></svg>`, "m-beamon", .7),
      a: "m-beamup", b: "m-shake" },
    storm: { name: "A big storm", icon: "⛈️", title: "the Great Storm", cap: () => `Then a huge storm blew in!`,
      bg: () => mSky("#3a4050", "#6a7080") + mGrass("#3f6a4a") + mTree(460, 1.1, "#2f5a3a") + [[60, 40], [220, 26], [380, 44]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="90" ry="34" fill="#2a2e3a"/>`).join(""),
      props: () => bits(26, i => `<i class="mrain" style="left:${(rnd(i) * 100).toFixed(0)}%;animation-delay:calc(var(--t) + ${(rnd(i + 3) * .6).toFixed(2)}s)"></i>`) + `<div class="mflash"></div>`,
      a: "m-wobble2", b: "m-wobble2" },
    troll: { name: "A troll bridge", icon: "🌉", title: "the Troll Bridge", cap: A => `A grumpy troll blocked the bridge! "Nobody crosses!"`,
      bg: () => mSky("#9fd8ff", "#e0f4ff") + `<rect y="250" width="${MW}" height="42" fill="#5fb85a"/><rect x="250" y="236" width="270" height="56" fill="#4aa0e0"/><path d="M240,212 Q380,160 520,212 L520,226 Q380,178 240,226 Z" fill="#a87048" stroke="#2a2550" stroke-width="4"/>`,
      props: () => mActor({ k: "monid", one: { pick: lookOf(DEFAULT, MONSTER) } }, 440, "m-stomp"), a: "m-walkstop", b: "m-walkstop" },
    race: { name: "The big race", icon: "🏁", title: "the Big Race", cap: () => `Ready, steady... it's the big race!`,
      bg: () => mSky("#8fd0f8", "#dff4ff") + `<rect y="250" width="${MW}" height="42" fill="#c8603a"/>${[262, 276].map(y => `<path d="M0,${y} H520" stroke="#fff" stroke-width="3"/>`).join("")}` +
        Array.from({ length: 26 }, (_, i) => `<circle cx="${10 + i * 20}" cy="${226 + (i % 2) * 6}" r="9" fill="${["#ff8fb8", "#ffd23f", "#7ec8f2", "#8fe08a"][i % 4]}"/>`).join("") +
        `<path d="M480,250 V170" stroke="#2a2550" stroke-width="4"/><rect x="480" y="170" width="34" height="24" fill="url(#chk)"/><defs><pattern id="chk" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#fff"/><rect width="6" height="6" fill="#1d1b26"/><rect x="6" y="6" width="6" height="6" fill="#1d1b26"/></pattern></defs>`,
      a: "m-run", b: "m-run2" },
  },
  end: {
    party: { name: "A big party", icon: "🎉", cap: () => `...and they had the best party EVER!`,
      bg: () => mSky("#3a1a6a", "#7a3aaa") + `<rect y="250" width="${MW}" height="42" fill="#2a1450"/>` + [0, 1, 2, 3].map(i => `<path d="M260,0 L${40 + i * 150},250" stroke="${["#ff5c8a", "#ffd23f", "#2ee6c5", "#7ec8f2"][i]}" stroke-width="30" opacity=".25"/>`).join("") +
        `<path d="M260,0 V24" stroke="#ccc" stroke-width="3"/><circle cx="260" cy="44" r="22" fill="#c9d1dc" stroke="#2a2550" stroke-width="3"/>`,
      props: () => bits(30, i => `<i class="mconf" style="left:${(rnd(i) * 100).toFixed(0)}%;background:${["#ff5c8a", "#ffd23f", "#2ee6c5", "#7ec8f2", "#fff"][i % 5]};animation-delay:calc(var(--t) + ${(rnd(i + 7) * 1.5).toFixed(2)}s)"></i>`),
      a: "m-bounce", b: "m-bounce2" },
    treasure: { name: "Treasure!", icon: "💰", cap: () => `They found the treasure! Gold everywhere!`,
      bg: () => mSky("#7ec8f2", "#cdeeff") + `<rect y="246" width="${MW}" height="46" fill="#f4d9a8"/><path d="M0,246 H520" stroke="#2a2550" stroke-width="3"/><rect y="200" width="${MW}" height="46" fill="#4aa0e0" opacity=".9"/>` +
        `<path d="M470,246 q-6,-80 -30,-120 M470,246 q10,-90 30,-110" stroke="#8a5a36" stroke-width="8" fill="none"/><path d="M440,126 q30,-20 60,-10 M440,126 q-10,20 -40,20" stroke="#3f9a4a" stroke-width="10" fill="none"/>`,
      props: () => mProp(350, 170, 100, 84, M_CHEST, "", 0) + bits(9, i => `<i class="mcoin" style="left:${380 + i * 5}px;--cx:${((i - 4) * 26).toFixed(0)}px;animation-delay:calc(var(--t) + ${(1 + i * .08).toFixed(2)}s)"></i>`),
      a: "m-jump", b: "m-jump" },
    hero: { name: "Saved the day", icon: "🏆", cap: A => `${A} saved the day! Hooray!`,
      bg: () => mSky("#5aa9f0", "#bfe6ff") + mGrass("#6cc060") + [40, 110, 410, 470].map((x, i) => `<rect x="${x - 26}" y="${150 - i * 10}" width="52" height="${100 + i * 10}" fill="${["#c9d1dc", "#a8b2c4", "#b8c0cc", "#d8dee8"][i]}" stroke="#2a2550" stroke-width="3"/>`).join(""),
      props: () => mProp(240, 20, 60, 60, `<div class="mbig">🏆</div>`, "m-pop2", 1) + bits(10, i => `<i class="mburst" style="--a:${i * 36}deg;animation-delay:calc(var(--t) + 1.1s)"></i>`),
      a: "m-jump", b: "m-bounce" },
    sunset: { name: "Happily ever after", icon: "🌅", cap: () => `And they all lived happily ever after.`,
      bg: () => mSky("#ff7a5a", "#ffd08a") + `<circle cx="260" cy="210" r="70" fill="#ffe36a"/><rect y="210" width="${MW}" height="82" fill="#e0607a"/><path d="M0,210 H520" stroke="#2a2550" stroke-width="3"/>${[230, 250, 270].map(y => `<path d="M180,${y} h160" stroke="#ffb0a0" stroke-width="4" opacity=".6"/>`).join("")}`,
      props: () => bits(8, i => `<i class="mheart" style="left:${(30 + rnd(i) * 40).toFixed(0)}%;animation-delay:calc(var(--t) + ${(.6 + i * .25).toFixed(2)}s)">❤</i>`),
      a: "m-sway", b: "m-sway" },
    cliff: { name: "To be continued...", icon: "❓", cap: () => `But then... something even stranger happened!`,
      bg: () => mSky("#3a0a1a", "#8a1a2a") + mGrass("#2a1a2a") + `<text x="260" y="190" font-size="150" font-weight="900" text-anchor="middle" fill="#ffd23f" opacity=".18" font-family="Bangers, sans-serif">?</text>`,
      props: () => mProp(330, 30, 120, 90, `<div class="mbig">?!</div>`, "m-pop2", 1.2), a: "m-zoom", b: "m-shake" },
  },
};
const MPARTS = { start: "Beginning", middle: "Middle", end: "End" };
const movieTitle = () => { const S = movieStars(); return `${S[0] ? whoName(S[0].one) : "Our Hero"} and ${BLOCKS.middle[save.cinema.middle].title}`; };

// A cast member in a scene at x (their middle), feet on the ground; who: {k, one}, or a made-up person if nobody is picked.
function mActor(who, x, cls, flip) {
  const s = .2, k = who?.k || "pid", pick = who?.one.pick || lookOf(DEFAULT, PERSON);
  const inner = k === "pid" ? personArt(pick) : stageOf(k, pick), bw = k === "pid" ? 600 : 400;
  return `<div class="mact ${cls}" style="left:${x - bw / 2 * s}px;top:${MGROUND - 690 * s}px;width:${bw * s}px;height:${720 * s}px">
    <div style="position:absolute;width:${bw}px;height:720px;transform:scale(${s})${flip ? " scaleX(-1)" : ""};transform-origin:${flip ? `${bw / 2}px` : "0"} 0;${flip ? `left:${-bw / 2 * (1 - s)}px` : ""}">${inner}</div></div>`;
}
const MTIMES = { title: [0, 1], scene: 3, end: 1.2 };
function movieHTML() {
  const G = GENRES[save.cinema.genre], S = movieStars(), A = esc(S[0] ? whoName(S[0].one) : "Our Hero"), B = S[1];
  const scenes = ["start", "middle", "end"].map((part, i) => {
    const b = BLOCKS[part][save.cinema[part]], t = MTIMES.title[1] + i * MTIMES.scene;
    return `<div class="msc" style="--t:${t}s;--dur:${MTIMES.scene}s">${mSvg(b.bg())}${b.props ? b.props() : ""}
      ${mActor(S[0], B ? 200 : 250, b.a)}${B ? mActor(B, 320, b.b, B.k === "petid") : ""}<div class="mcap">${b.cap(A)}</div></div>`;
  }).join("");
  const endT = MTIMES.title[1] + 3 * MTIMES.scene;
  return `<div class="mframe g-${save.cinema.genre}" style="filter:${G.filter};--gf:${G.font};--gc:${G.col}">
    <div class="msc mtitle" style="--t:0s;--dur:${MTIMES.title[1]}s;background:linear-gradient(${G.poster[0]},${G.poster[1]})"><small>${G.icon} ${G.name.toUpperCase()} PICTURES PRESENTS</small><b style="${mTitleFs(movieTitle(), 42)}">${esc(movieTitle())}</b></div>
    ${scenes}
    <div class="msc mtitle mend" style="--t:${endT}s;--dur:${MTIMES.end}s;background:#000"><b>${save.cinema.end === "cliff" ? "To be continued..." : "The End"}</b></div>
    <div class="gfx">${GENRE_FX[save.cinema.genre]()}</div></div>`;
}
const movieLength = () => MTIMES.title[1] + 3 * MTIMES.scene + MTIMES.end;
// The poster on the screen while you choose.
// Titles with long names get smaller letters, so they stay on the screen (names can be 24 letters long).
const mTitleFs = (t, big) => `font-size:${Math.round(big * (t.length <= 22 ? 1 : t.length <= 32 ? .84 : .7))}px`;
function posterHTML() {
  const G = GENRES[save.cinema.genre], S = movieStars(), B = S[1];
  return `<div class="mframe mposter g-${save.cinema.genre}" style="filter:${G.filter};--gf:${G.font};--gc:${G.col};background:linear-gradient(${G.poster[0]},${G.poster[1]})">
    <small>NOW SHOWING</small><b style="${mTitleFs(movieTitle(), 34)}">${esc(movieTitle())}</b>
    ${mActor(S[0], B ? 210 : 260, "")}${B ? mActor(B, 320, "", B.k === "petid") : ""}
    <div class="micons">${["start", "middle", "end"].map(p => BLOCKS[p][save.cinema[p]].icon).join(" ➜ ")}</div>
    <div class="gfx">${GENRE_FX[save.cinema.genre]()}</div></div>`;
}

// --- The cinema hall: the screen, curtains and rows of seats with the audience. -----------------------------------
const CINEMA_ART = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 480" width="560" height="480">
  <defs><linearGradient id="cw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a1a2a"/><stop offset="1" stop-color="#2a0c18"/></linearGradient></defs>
  <rect width="560" height="480" fill="url(#cw)"/>${[60, 500].map(x => `<rect x="${x - 6}" y="40" width="12" height="40" rx="4" fill="#ffd23f" opacity=".7"/>`).join("")}
  <rect x="12" y="16" width="536" height="308" fill="#120810" stroke="#c9a24a" stroke-width="6"/>
  <rect y="330" width="560" height="150" fill="#1a0810"/></svg>`;
const CINEMA_BG = `url("data:image/svg+xml,${encodeURIComponent(CINEMA_ART)}") center / cover`;
const seatsHTML = () => [0, 1].map(r => `<div class="mrow r${r}">` + Array.from({ length: r ? 9 : 8 }, (_, i) =>
  `<span class="mhead" style="animation-delay:${(i * .13 + r * .07).toFixed(2)}s;background:${["#3a2a4a", "#2a2238", "#4a3050"][(i + r) % 3]}"></span>`).join("") + `</div>`).join("");
let movieTimers = [];
function stopMovie() { movieTimers.forEach(clearTimeout); movieTimers = []; $("cinema")?.classList.remove("playing", "clap"); }
function drawCinema() {
  $("stage").style.background = CINEMA_BG;
  $("nametag").textContent = "🎬 " + movieTitle();
  $("cinema").innerHTML = `<div class="mdim"></div><div class="mscreen">${posterHTML()}</div><div class="mcurt l"></div><div class="mcurt r"></div><div class="mseats">${seatsHTML()}</div>`;
}
function watchMovie() {
  stopMovie(); draw();
  const C = $("cinema");
  C.querySelector(".mscreen").innerHTML = movieHTML();
  void C.offsetWidth; C.classList.add("playing");
  save.cinema.shows = (save.cinema.shows || 0) + 1; store();
  const M = GENRES[save.cinema.genre].music, beat = save.cinema.genre === "spooky" ? .32 : .2;
  [0, 3.6, 7.2].forEach(s => movieTimers.push(setTimeout(() => tune(M, beat, save.cinema.genre === "scifi" ? "square" : "triangle", .06), s * 1000)));
  const L = movieLength() * 1000;
  movieTimers.push(setTimeout(() => { C.classList.add("clap"); tune([[523, 1], [659, 1], [784, 1], [1047, 3]], .14, "triangle", .07); }, L - 900));
  movieTimers.push(setTimeout(() => { C.classList.remove("playing"); C.querySelector(".mscreen").innerHTML = posterHTML(); toast("👏 The audience loved it!", 2400); }, L + 300));
  movieTimers.push(setTimeout(() => C.classList.remove("clap"), L + 2600));
}

// --- The panels. Every tab has the Watch button on top. -----------------------------------------------------------
const watchButton = () => `<div class="brow"><button class="big go" data-watch>🎬 Watch the movie</button></div>`;
const genrePanel = () => watchButton() + `<p class="ptip">The genre changes how your movie looks and sounds.</p><div class="opts">` + Object.entries(GENRES).map(([id, G]) =>
  `<button class="opt crit mgenre${save.cinema.genre === id ? " on" : ""}" data-genre="${id}"><span class="athumb" style="background:linear-gradient(${G.poster[0]},${G.poster[1]});filter:${G.filter}"><span style="font-family:${G.font};color:${G.col}">${G.icon}</span></span><span class="scenename">${G.name}</span></button>`).join("") + `</div>`;
const storyPanel = part => () => watchButton() + `<p class="ptip">${{ start: "How does your movie begin?", middle: "What happens in the middle?", end: "How does it end?" }[part]}</p><div class="opts">` +
  Object.entries(BLOCKS[part]).map(([id, b]) => `<button class="opt crit mblock${save.cinema[part] === id ? " on" : ""}" data-story="${part}|${id}"><span class="athumb">${mSvg(b.bg())}</span><span class="scenename">${b.icon} ${b.name}</span></button>`).join("") + `</div>`;
function starsPanel() {
  const chosen = save.cinema.stars;
  const cards = (list, k, word) => list.map(s => { const key = `${k}:${s.id}`, n = chosen.indexOf(key);
    return `<button class="card${n >= 0 ? " on" : ""}" data-star="${key}">${cardPic(word, s.pick)}<div class="nm">${esc(whoName(s))}</div>${n >= 0 ? `<span class="wnum">${n ? "2" : "★"}</span>` : ""}</button>`; }).join("");
  const part = (title, k) => { const [word, list] = WED_KINDS[k]; return list().length ? `<h3>${title}</h3><div class="gallery">${cards(list(), k, word)}</div>` : ""; };
  if (!anyoneMade()) return watchButton() + `<div class="empty">Save some people, pets or trolls first, and they can star in your movies!</div>`;
  return watchButton() + `<p class="ptip">Who's in your movie? Tap the star (★), then a sidekick if you like.${save.cinema.shows ? ` Movies watched so far: ${save.cinema.shows}.` : ""}</p>` +
    part("People", "pid") + part("Pets", "petid") + part("Trolls", "monid") + part("Aliens", "alienid") + part("Droids", "droidid") + part("Old people", "oldid");
}
function cinemaClick(e) {
  const g = e.target.closest("[data-genre]"), s = e.target.closest("[data-story]"), st = e.target.closest("[data-star]"), w = e.target.closest("[data-watch]");
  if (g) save.cinema.genre = g.dataset.genre;
  else if (s) { const [part, id] = s.dataset.story.split("|"); save.cinema[part] = id; }
  else if (st) { const P = save.cinema.stars, key = st.dataset.star, i = P.indexOf(key);
    if (i >= 0) P.splice(i, 1); else { P.push(key); if (P.length > STARS_MAX) P.shift(); } }
  else if (w) { watchMovie(); return true; }
  else return true;
  store(); render(); return true;
}
// Surprise: a random genre and story, and a random cast if there isn't one.
function cinemaSurprise() {
  const any = o => { const v = Object.keys(o); return v[Math.floor(Math.random() * v.length)]; };
  save.cinema.genre = any(GENRES);
  for (const part in MPARTS) save.cinema[part] = any(BLOCKS[part]);
  if (!movieStars().length) save.cinema.stars = Object.keys(WED_KINDS).flatMap(k => WED_KINDS[k][1]().map(s => `${k}:${s.id}`)).sort(() => Math.random() - .5).slice(0, STARS_MAX);
  store(); render();
}
