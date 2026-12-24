// The Toy Shop, area "Toys", a feature building on Market Street (it used to be an everyday building). Make a toy from
// a list of normal and outlandish parts, play with it, and put it on the shop's shelves. While the Castle's "Rumours of
// a Jolly Man" quest is on, it has one more tab, Travel to the North Pole (northpole.js).
// save.toyshop: toy (the one being made: TOY_START's keys), toys [{id, name, look}] (on the shelves), editing (the id
// of the one on the stage, or null for a new one). Its own names start with toy/TOY.
// A toy is drawn on a 400 x 400 board, standing on y = 370, middle x = 200.
const TOY_COL = { red: ["Red", "#e04848"], orange: ["Orange", "#ff9a3c"], yellow: ["Yellow", "#ffd54a"], green: ["Green", "#3fae5a"], teal: ["Teal", "#2ee6c5"], blue: ["Blue", "#3f7be0"],
  purple: ["Purple", "#8a4fd6"], pink: ["Pink", "#ff7ab8"], brown: ["Brown", "#a0683a"], white: ["White", "#f4f1ea"], black: ["Black", "#34303e"], gold: ["Gold", "#e8b931"] };
const TOY_O = `stroke="#2a2550" stroke-width="5" stroke-linejoin="round"`;
const toyOv = (cx, cy, rx, ry = rx) => `M${cx - rx},${cy} a${rx},${ry} 0 1 0 ${2 * rx},0 a${rx},${ry} 0 1 0 ${-2 * rx},0Z`;   // an oval, as an outline
const toyC = k => TOY_COL[k]?.[1] || k;
// Each toy: its drawing in colours a (main) and b (second), the outline the pattern fills (body), where its eyes go and
// how big (eyes, er), its mouth [x, y, width], the top of its head [x, y], its middle and half width (for things behind
// it), and its feet (y).
const toyBox = (x, y, w, h, r) => `M${x + r},${y} h${w - 2 * r} a${r},${r} 0 0 1 ${r},${r} v${h - 2 * r} a${r},${r} 0 0 1 ${-r},${r} h${2 * r - w} a${r},${r} 0 0 1 ${-r},${-r} v${2 * r - h} a${r},${r} 0 0 1 ${r},${-r}Z`;
// body's shapes go in the order they are drawn, each starting with a big M: the pattern is kept off their outlines (toyMask).
const TOYS = {
  teddy: { name: "Teddy bear", icon: "🧸", body: toyOv(148, 98, 24) + toyOv(252, 98, 24) + toyOv(160, 345, 32, 26) + toyOv(240, 345, 32, 26) + toyOv(200, 275, 75, 85) + toyOv(200, 150, 62), clip: `<ellipse cx="126" cy="252" rx="22" ry="42" transform="rotate(-24 126 252)"/><ellipse cx="274" cy="252" rx="22" ry="42" transform="rotate(24 274 252)"/>`, eyes: [[178, 142], [222, 142]], er: 8, mouth: [200, 188, 16], top: [200, 90], mid: [200, 260], w: 80, feet: 370, side: 0, box: [88, 370], key: [276, 262, "r"], pack: [200, 230], cape: [200, 200], spikes: [200, 210, 74, 118], tent: [140, 260, 330],
    draw: (a, b) => `${[148, 252].map(x => `<circle cx="${x}" cy="98" r="24" fill="${a}" ${TOY_O}/><circle cx="${x}" cy="98" r="12" fill="${b}"/>`).join("")}${[[160, 345], [240, 345]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="32" ry="26" fill="${a}" ${TOY_O}/><ellipse cx="${x}" cy="${y + 4}" rx="18" ry="14" fill="${b}"/>`).join("")}
      <ellipse cx="200" cy="275" rx="75" ry="85" fill="${a}" ${TOY_O}/>${[[126, -24], [274, 24]].map(([x, r]) => `<ellipse cx="${x}" cy="252" rx="22" ry="42" fill="${a}" ${TOY_O} transform="rotate(${r} ${x} 252)"/>`).join("")}<circle cx="200" cy="150" r="62" fill="${a}" ${TOY_O}/>`,
    over: (a, b) => `${[148, 252].map(x => `<circle cx="${x}" cy="98" r="12" fill="${b}"/>`).join("")}${[160, 240].map(x => `<ellipse cx="${x}" cy="349" rx="18" ry="14" fill="${b}"/>`).join("")}<ellipse cx="200" cy="288" rx="44" ry="50" fill="${b}" opacity=".85"/><ellipse cx="200" cy="174" rx="26" ry="19" fill="${shade(b, 1.15)}" ${TOY_O.replace("5", "3")}/><ellipse cx="200" cy="166" rx="9" ry="6" fill="#2a2550"/>` },
  robot: { name: "Robot", icon: "🤖", body: toyBox(130, 190, 140, 135, 14) + toyBox(148, 88, 104, 92, 12), eyes: [[178, 128], [222, 128]], er: 11, mouth: [200, 162, 30], top: [200, 90], mid: [200, 255], w: 78, feet: 370, side: 0, box: [88, 325], key: [270, 256, "r"], pack: [200, 240], cape: [200, 196], spikes: [200, 200, 72, 112], tent: [150, 250, 326],
    draw: (a, b) => `<rect x="160" y="318" width="30" height="52" rx="6" fill="${shade(a, .8)}" ${TOY_O}/><rect x="210" y="318" width="30" height="52" rx="6" fill="${shade(a, .8)}" ${TOY_O}/>${[[100, -1], [300, 1]].map(([x, s]) => `<rect x="${x - 15}" y="200" width="30" height="90" rx="10" fill="${shade(a, .8)}" ${TOY_O}/><path d="M${x - 16},290 l-6,22 M${x + 16},290 l6,22" stroke="#2a2550" stroke-width="8" stroke-linecap="round"/>`).join("")}
      <rect x="130" y="190" width="140" height="135" rx="14" fill="${a}" ${TOY_O}/><rect x="186" y="176" width="28" height="18" fill="${shade(a, .7)}" ${TOY_O}/><rect x="148" y="88" width="104" height="92" rx="12" fill="${a}" ${TOY_O}/>`,
    bare: (a, b) => `<path d="M200,88 V64" stroke="#2a2550" stroke-width="6"/><circle cx="200" cy="58" r="10" fill="${b}" ${TOY_O.replace("5", "3")}/>`,   // the aerial, only with nothing on its head
    over: (a, b) => `<rect x="160" y="216" width="80" height="70" rx="8" fill="${shade(a, .7)}" ${TOY_O.replace("5", "3")}/><circle cx="182" cy="240" r="9" fill="${b}" class="toyblink"/><circle cx="218" cy="240" r="9" fill="#ffd54a" class="toyblink" style="animation-delay:.4s"/><path d="M172,268 h56" stroke="${b}" stroke-width="6" stroke-linecap="round"/>` },
  car: { name: "Racing car", icon: "🏎️", body: "M50,302 Q48,260 86,254 L140,250 Q156,214 180,208 L236,206 Q268,212 300,250 L346,258 Q364,264 362,302Z", eyes: [[224, 232], [256, 232]], er: 10, mouth: [344, 284, 14], top: [208, 206], mid: [200, 262], w: 150, feet: 340, side: 1, box: [206, 302], key: [120, 258, "u"], pack: [66, 272], cape: [176, 212], wing: [168, 236], ridge: [[[74, 254], [138, 250], [160, 218], [190, 206]], [[228, 206], [262, 214], [298, 248]]], tent: [96, 320, 296],
    draw: (a, b) => `<path d="M50,302 Q48,260 86,254 L140,250 Q156,214 180,208 L236,206 Q268,212 300,250 L346,258 Q364,264 362,302Z" fill="${a}" ${TOY_O}/><path d="M60,262 L42,238 H88 L100,256Z" fill="${b}" ${TOY_O.replace("5", "4")}/>`,
    over: (a, b) => `<ellipse cx="350" cy="268" rx="7" ry="5" fill="#ffe27a" stroke="#2a2550" stroke-width="3"/><path d="M152,248 Q164,220 184,216 L236,216 Q262,222 286,248Z" fill="#cfeefa" ${TOY_O.replace("5", "4")}/>${[[122, 306], [298, 306]].map(([x, y]) => `<g class="toywheel" style="transform-origin:${x}px ${y}px"><circle cx="${x}" cy="${y}" r="34" fill="#34303e" ${TOY_O}/><circle cx="${x}" cy="${y}" r="15" fill="${b}"/><path d="M${x - 15},${y} h30 M${x},${y - 15} v30" stroke="#2a2550" stroke-width="4"/></g>`).join("")}<text x="196" y="292" text-anchor="middle" font-size="30" font-weight="900" fill="${b}" stroke="#2a2550" stroke-width="2">7</text>` },
  rocket: { name: "Rocket", icon: "🚀", body: "M200,46 Q262,110 262,192 V306 H138 V192 Q138,110 200,46Z", eyes: [[186, 168], [214, 168]], er: 7, mouth: [200, 232, 26], top: [200, 50], mid: [200, 220], w: 70, feet: 355, side: 0, box: [46, 306], key: [262, 232, "r"], pack: [200, 230], cape: [200, 150], off: "M200,46 Q232,74 248,108 H152 Q168,74 200,46Z", spikes: [200, 196, 60, 140], tent: [150, 250, 318],
    draw: (a, b) => `${[[-1], [1]].map(([s]) => `<path d="M${200 + s * 62},236 L${200 + s * 108},${318} L${200 + s * 100},355 L${200 + s * 62},314Z" fill="${b}" ${TOY_O}/>`).join("")}<path d="M172,306 h56 l-8,30 h-40Z" fill="#8a8fa0" ${TOY_O}/><path d="M200,46 Q262,110 262,192 V306 H138 V192 Q138,110 200,46Z" fill="${a}" ${TOY_O}/><path d="M200,46 Q232,74 248,108 H152 Q168,74 200,46Z" fill="${b}" ${TOY_O.replace("5", "4")}/>`,
    over: () => `<circle cx="200" cy="170" r="34" fill="#cfeefa" ${TOY_O}/><path d="M138,272 h124" stroke="#2a2550" stroke-width="4"/>${[160, 200, 240].map(x => `<circle cx="${x}" cy="290" r="5" fill="#2a2550"/>`).join("")}` },
  dino: { name: "Dinosaur", icon: "🦖", body: "M115,262 Q60,250 30,214 Q76,230 120,236Z M244,252 C250,196 262,160 290,136 C306,122 342,124 354,146 C364,166 354,190 332,192 C314,194 304,198 300,206 C292,224 294,240 298,256Z" + toyOv(200, 262, 95, 62), eyes: [[304, 152], [326, 153]], er: 7, mouth: [336, 178, 20], top: [314, 128], mid: [190, 248], w: 110, feet: 365, side: 1, box: [124, 324], key: [196, 204, "u"], pack: [150, 206], cape: [262, 206], wing: [176, 226], ridge: [[[44, 220], [116, 236], [150, 212], [196, 200], [240, 208], [256, 172], [286, 138]]], tent: [130, 270, 320],
    draw: (a, b) => `${[[160, 298], [250, 298]].map(([x, y]) => `<rect x="${x - 20}" y="${y}" width="40" height="66" rx="14" fill="${shade(a, .85)}" ${TOY_O}/>`).join("")}${Array.from({ length: 6 }, (_, i) => { const x = 120 + i * 30, y = 212 - Math.sin((i + .5) / 6 * Math.PI) * 18; return `<path d="M${x - 14},${y + 10} L${x},${y - 24} L${x + 14},${y + 10}Z" fill="${b}" ${TOY_O.replace("5", "4")}/>`; }).join("")}
      <path d="M115,262 Q60,250 30,214 Q76,230 120,236Z" fill="${a}" ${TOY_O}/><path d="M244,252 C250,196 262,160 290,136 C306,122 342,124 354,146 C364,166 354,190 332,192 C314,194 304,198 300,206 C292,224 294,240 298,256Z" fill="${a}" ${TOY_O}/><ellipse cx="200" cy="262" rx="95" ry="62" fill="${a}" ${TOY_O}/><path d="M262,250 q14,18 -6,30" stroke="#2a2550" stroke-width="5" fill="none"/>`,
    over: (a, b) => `<ellipse cx="200" cy="284" rx="62" ry="30" fill="${shade(b, 1.2)}" opacity=".7"/><circle cx="350" cy="160" r="3" fill="#2a2550"/>` },
  duck: { name: "Rubber duck", icon: "🦆", body: "M80,280 Q60,210 110,220 Q180,240 230,225 Q300,215 300,280 Q300,345 190,345 Q90,345 80,280Z" + toyOv(270, 170, 55), eyes: [[262, 160], [288, 161]], er: 8, mouth: [330, 198, 14], top: [270, 116], mid: [190, 280], w: 115, feet: 345, side: 1, box: [114, 345], key: [150, 232, "u"], pack: [112, 236], cape: [232, 224], off: "M314,176 Q352,172 358,188 Q346,206 312,200Z", wing: [150, 268], ridge: [[[74, 262], [84, 226], [112, 220], [170, 230], [220, 226]]], tent: [110, 280, 326],
    draw: (a, b) => `<path d="M80,280 Q60,210 110,220 Q180,240 230,225 Q300,215 300,280 Q300,345 190,345 Q90,345 80,280Z" fill="${a}" ${TOY_O}/><circle cx="270" cy="170" r="55" fill="${a}" ${TOY_O}/><path d="M314,176 Q352,172 358,188 Q346,206 312,200Z" fill="${b}" ${TOY_O.replace("5", "4")}/>`,
    over: a => `<path d="M140,262 Q190,240 228,268 Q196,300 140,262Z" fill="${shade(a, .85)}" ${TOY_O.replace("5", "4")}/>` },
  train: { name: "Train engine", icon: "🚂", body: toyBox(76, 170, 112, 140, 6) + toyBox(186, 214, 134, 96, 10), eyes: [[320, 250], [346, 250]], er: 8, mouth: [333, 282, 24], top: [300, 150], mid: [200, 255], w: 130, feet: 350, side: 1, box: [150, 310], key: [116, 154, "u"], pack: [80, 262], cape: [186, 158], off: toyOv(333, 262, 44), wing: [128, 206], ridge: [[[72, 152], [192, 152]], [[200, 214], [284, 214]]], tent: [90, 320, 300],
    draw: (a, b) => `<rect x="76" y="170" width="112" height="140" rx="6" fill="${a}" ${TOY_O}/><path d="M66,170 h132 v-18 h-132Z" fill="${b}" ${TOY_O}/><rect x="186" y="214" width="134" height="96" rx="10" fill="${a}" ${TOY_O}/><rect x="286" y="152" width="34" height="64" fill="#34303e" ${TOY_O}/><path d="M280,152 h46 l-6,-16 h-34Z" fill="#34303e" ${TOY_O}/><circle cx="333" cy="262" r="44" fill="#d8d8e0" ${TOY_O}/>`,
    over: (a, b) => `${[[120, 316, 32], [212, 322, 26], [282, 322, 26]].map(([x, y, r]) => `<g class="toywheel" style="transform-origin:${x}px ${y}px"><circle cx="${x}" cy="${y}" r="${r}" fill="${b}" ${TOY_O}/><circle cx="${x}" cy="${y}" r="7" fill="#2a2550"/><path d="M${x - r + 6},${y} h${2 * r - 12}" stroke="#2a2550" stroke-width="4"/></g>`).join("")}<path d="M186,246 h100" stroke="${b}" stroke-width="8"/><rect x="96" y="190" width="72" height="56" rx="6" fill="#cfeefa" ${TOY_O.replace("5", "4")}/>` },
  jack: { name: "Jack-in-the-box", icon: "🎁", body: toyBox(120, 262, 160, 108, 6), eyes: [[182, 130], [218, 130]], er: 8, mouth: [200, 160, 22], top: [200, 86], mid: [200, 300], w: 88, feet: 370, side: 0, box: [262, 370], key: [282, 312, "r"], pack: [200, 312], cape: [200, 200], spikes: [200, 136, 62, 58], tent: [130, 270, 352],
    draw: (a, b) => `<path d="M120,262 L96,206 L236,190 L280,262Z" fill="${shade(a, .8)}" ${TOY_O}/><path d="M200,262 ${Array.from({ length: 6 }, (_, i) => `L${i % 2 ? 176 : 224},${248 - i * 12}`).join(" ")} L200,180" stroke="#8a8fa0" stroke-width="7" fill="none"/><rect x="120" y="262" width="160" height="108" rx="6" fill="${a}" ${TOY_O}/>
      ${[-1, 1].map(s => [[0, 0, 17], [8, 20, 15], [0, 38, 13]].map(([dx, dy, r]) => `<circle cx="${200 + s * (52 + dx)}" cy="${112 + dy}" r="${r}" fill="${b}" ${TOY_O.replace("5", "4")}/>`).join("")).join("")}<circle cx="200" cy="136" r="54" fill="#f6dcc0" ${TOY_O}/><path d="M140,190 q60,26 120,0 l-10,16 q-50,18 -100,0Z" fill="${b}" ${TOY_O.replace("5", "4")}/>`,
    over: (a, b) => `<path d="M200,282 l30,34 l-30,34 l-30,-34Z" fill="${b}" ${TOY_O.replace("5", "4")}/><circle cx="200" cy="146" r="12" fill="#e04848"/>` },
};
const TOY_PAT = {   // across the whole board, in the second colour, clipped to the toy's body
  plain: { name: "Plain", icon: "⬜", art: () => "" },
  stripes: { name: "Stripes", icon: "🦓", art: b => `<path d="${Array.from({ length: 16 }, (_, i) => `M${i * 40 - 200},0 l400,400`).join(" ")}" stroke="${b}" stroke-width="15" opacity=".6"/>` },
  spots: { name: "Spots", icon: "🔴", art: b => Array.from({ length: 49 }, (_, i) => `<circle cx="${(i % 7) * 60 + (Math.floor(i / 7) % 2) * 30 + 10}" cy="${Math.floor(i / 7) * 56 + 30}" r="12" fill="${b}" opacity=".65"/>`).join("") },
  stars: { name: "Stars", icon: "⭐", art: b => Array.from({ length: 36 }, (_, i) => star((i % 6) * 72 + (Math.floor(i / 6) % 2) * 36 + 20, Math.floor(i / 6) * 66 + 40, 14, b)).join("") },
  checks: { name: "Checks", icon: "🏁", art: b => Array.from({ length: 100 }, (_, i) => (i + Math.floor(i / 10)) % 2 ? `<rect x="${(i % 10) * 40}" y="${Math.floor(i / 10) * 40}" width="40" height="40" fill="${b}" opacity=".5"/>` : "").join("") },
  zigzag: { name: "Zigzags", icon: "⚡", art: b => Array.from({ length: 9 }, (_, j) => `<path d="M0,${j * 48 + 20} ${Array.from({ length: 11 }, (_, i) => `L${i * 40 + 20},${j * 48 + (i % 2 ? 0 : 20)}`).join(" ")}" stroke="${b}" stroke-width="8" fill="none" opacity=".65"/>`).join("") },
  rainbow: { name: "Rainbow", icon: "🌈", weird: 1, art: (b, [top, bot] = [0, 400]) => ["#e04848", "#ff9a3c", "#ffd54a", "#3fae5a", "#3f7be0", "#8a4fd6"].map((c, i, L) => `<rect y="${(top + (bot - top) * i / L.length).toFixed(1)}" width="400" height="${((bot - top) / L.length + 1).toFixed(1)}" fill="${c}" opacity=".7"/>`).join("") + `<rect y="${bot}" width="400" height="80" fill="#8a4fd6" opacity=".7"/>` },
  galaxy: { name: "Outer space", icon: "🌌", weird: 1, art: () => `<rect width="400" height="400" fill="#1b1040" opacity=".85"/>${Array.from({ length: 40 }, (_, i) => `<circle cx="${srnd(i + 700) * 400}" cy="${srnd(i + 760) * 400}" r="${1 + srnd(i + 820) * 3}" fill="#fff"/>`).join("")}<circle cx="120" cy="250" r="26" fill="#ff9a3c"/>` },
};
const toyEyeAt = (x, y, r, k, i = 0) => ({
  dots: `<circle cx="${x}" cy="${y}" r="${r}" fill="#2a2550"/><circle cx="${x - r * .3}" cy="${y - r * .35}" r="${r * .3}" fill="#fff"/>`,
  googly: `<circle cx="${x}" cy="${y}" r="${r * 1.7}" fill="#fff" ${TOY_O.replace("5", "3")}/><g class="toygoog" style="transform-origin:${x}px ${y}px;animation-delay:${i * .13}s"><circle cx="${x + r * .5}" cy="${y + r * .5}" r="${r * .85}" fill="#2a2550"/></g>`,
  button: `<circle cx="${x}" cy="${y}" r="${r * 1.2}" fill="#34303e" ${TOY_O.replace("5", "2")}/>${[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => `<circle cx="${x + a * r * .4}" cy="${y + b * r * .4}" r="${r * .18}" fill="#8a8fa0"/>`).join("")}`,
  sleepy: `<path d="M${x - r * 1.2},${y} q${r * 1.2},${r * 1.1} ${r * 2.4},0" stroke="#2a2550" stroke-width="${r * .5}" fill="none" stroke-linecap="round"/>`,
  laser: `<circle cx="${x}" cy="${y}" r="${r * 2.2}" fill="#ff3b30" opacity=".35" class="toyblink"/><circle cx="${x}" cy="${y}" r="${r}" fill="#ff3b30" stroke="#7a0a0a" stroke-width="2"/><circle cx="${x}" cy="${y}" r="${r * .4}" fill="#fff"/>`,
}[k]);
const TOY_EYES = {
  dots: { name: "Dots", icon: "👀" }, googly: { name: "Googly", icon: "🤪" }, button: { name: "Buttons", icon: "🔘" }, sleepy: { name: "Sleepy", icon: "😴" },
  shades: { name: "Sunglasses", icon: "😎" }, laser: { name: "Laser eyes", icon: "🔴", weird: 1 }, cyclops: { name: "One huge eye", icon: "👁️", weird: 1 }, many: { name: "Lots of eyes", icon: "🕷️", weird: 1 },
};
function toyEyes(T, k) {
  const [[x1, y1], [x2, y2]] = T.eyes, r = T.er, mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  if (k === "shades") return `<path d="M${x1 - r * 2},${y1 - r * .9} H${x2 + r * 2} M${x1 - r * 1.6},${y1 - r} h${r * 3.2} v${r * 1.3} q${-r * 1.6},${r * 1.4} ${-r * 3.2},0Z M${x2 - r * 1.6},${y2 - r} h${r * 3.2} v${r * 1.3} q${-r * 1.6},${r * 1.4} ${-r * 3.2},0Z" fill="#1b1848" stroke="#1b1848" stroke-width="4" stroke-linejoin="round"/><path d="M${x1 - r},${y1 - r * .5} l${r * .8},0" stroke="#fff" stroke-width="3" opacity=".7"/>`;
  if (k === "cyclops") return `<circle cx="${mx}" cy="${my}" r="${r * 2.4}" fill="#fff" ${TOY_O.replace("5", "4")}/><circle cx="${mx}" cy="${my + r * .3}" r="${r * 1.3}" fill="#3fae5a"/><circle cx="${mx}" cy="${my + r * .3}" r="${r * .7}" fill="#2a2550"/><circle cx="${mx - r * .6}" cy="${my - r * .5}" r="${r * .4}" fill="#fff"/>`;
  if (k === "many") return [[x1, y1], [x2, y2], [mx, my - r * 2.4], [x1 - r * 1.6, y1 - r * 2], [x2 + r * 1.6, y2 - r * 2]].map(([x, y], i) => toyEyeAt(x, y, r * (i > 1 ? .7 : 1), "dots")).join("");
  return toyEyeAt(x1, y1, r, k, 0) + toyEyeAt(x2, y2, r, k, 1);
}
const TOY_MOUTH = {
  smile: { name: "Smile", icon: "🙂", art: (x, y, w) => `<path d="M${x - w},${y} q${w},${w * .8} ${w * 2},0" stroke="#2a2550" stroke-width="4" fill="none" stroke-linecap="round"/>` },
  grin: { name: "Big grin", icon: "😁", art: (x, y, w) => `<path d="M${x - w},${y - 2} h${w * 2} q0,${w * .9} ${-w},${w * .9} q${-w},0 ${-w},${-w * .9}Z" fill="#fff" stroke="#2a2550" stroke-width="3.5"/><path d="M${x - w * .5},${y - 2} v${w * .5} M${x},${y - 2} v${w * .7} M${x + w * .5},${y - 2} v${w * .5}" stroke="#2a2550" stroke-width="2"/>` },
  tongue: { name: "Tongue out", icon: "😛", art: (x, y, w) => `<path d="M${x - w},${y} q${w},${w * .5} ${w * 2},0" stroke="#2a2550" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M${x - w * .4},${y + w * .3} q0,${w * .9} ${w * .5},${w * .9} q${w * .5},0 ${w * .4},${-w * .8}Z" fill="#ff7a9a" stroke="#2a2550" stroke-width="3"/>` },
  oh: { name: "Surprised", icon: "😮", art: (x, y, w) => `<ellipse cx="${x}" cy="${y + w * .2}" rx="${w * .45}" ry="${w * .55}" fill="#2a2550"/>` },
  tache: { name: "Moustache", icon: "🥸", weird: 1, art: (x, y, w) => `<path d="M${x},${y - w * .2} q${-w * .6},${-w * .5} ${-w * 1.4},${-w * .1} q${-w * .4},${w * .4} ${-w * .9},0 q${w * .4},${w * .9} ${w * 1.3},${w * .4} q${w * .7},${-w * .3} ${w},${-w * .3} q${w * .3},0 ${w},${w * .3} q${w * .9},${w * .5} ${w * 1.3},${-w * .4} q${-w * .5},${w * .4} ${-w * .9},0 q${-w * .8},${-w * .4} ${-w * 1.4},${w * .1}Z" fill="#3a2414"/>` },
  fangs: { name: "Fangs", icon: "🧛", weird: 1, art: (x, y, w) => `<path d="M${x - w},${y} q${w},${w * .6} ${w * 2},0" stroke="#2a2550" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M${x - w * .6},${y + w * .2} l${w * .2},${w * .7} l${w * .2},${-w * .6}Z M${x + w * .6},${y + w * .2} l${-w * .2},${w * .7} l${-w * .2},${-w * .6}Z" fill="#fff" stroke="#2a2550" stroke-width="2"/>` },
};
const TOY_TOP = {   // on top of the head, its bottom at (0, 0)
  none: { name: "Nothing", icon: "🚫", art: () => "" },
  bow: { name: "Bow", icon: "🎀", art: (a, b) => `<path d="M0,-8 L-34,-30 L-34,10Z M0,-8 L34,-30 L34,10Z" fill="${b}" ${TOY_O.replace("5", "3")}/><circle cy="-8" r="9" fill="${shade(b, .8)}" ${TOY_O.replace("5", "3")}/>` },
  crown: { name: "Crown", icon: "👑", art: () => `<path d="M-34,0 L-40,-44 L-18,-24 L0,-54 L18,-24 L40,-44 L34,0Z" fill="#e8b931" ${TOY_O.replace("5", "3")}/><circle cx="0" cy="-12" r="6" fill="#e04848"/>` },
  cowboy: { name: "Cowboy hat", icon: "🤠", art: () => `<path d="M-62,0 q62,-22 124,0 q-10,10 -62,10 q-52,0 -62,-10Z" fill="#a0683a" ${TOY_O.replace("5", "3")}/><path d="M-30,-4 q-4,-40 12,-44 q18,8 18,0 q16,-4 18,0 q12,6 12,44Z" fill="#a0683a" ${TOY_O.replace("5", "3")}/><path d="M-30,-10 h60" stroke="#5a3416" stroke-width="6"/>` },
  party: { name: "Party hat", icon: "🥳", art: (a, b) => `<path d="M-26,0 L0,-70 L26,0Z" fill="${b}" ${TOY_O.replace("5", "3")}/><path d="M-16,-26 L12,-14 M-8,-48 L6,-40" stroke="#fff" stroke-width="5"/><circle cy="-72" r="9" fill="#ffd54a" ${TOY_O.replace("5", "2")}/>` },
  propeller: { name: "Propeller cap", icon: "🚁", art: (a, b) => `<path d="M-34,0 q0,-36 34,-36 q34,0 34,36Z" fill="${b}" ${TOY_O.replace("5", "3")}/><path d="M0,-36 v-14" stroke="#2a2550" stroke-width="4"/><g class="toyprop"><path d="M0,-52 q-40,-12 -52,-2 q24,8 52,2 q40,-12 52,-2 q-24,8 -52,2Z" fill="#ffd54a" ${TOY_O.replace("5", "2")}/></g>` },
  brain: { name: "Brain in a jar", icon: "🧠", weird: 1, art: () => `<rect x="-34" y="-6" width="68" height="10" rx="3" fill="#8a8fa0" ${TOY_O.replace("5", "3")}/><path d="M-30,-6 v-50 q30,-30 60,0 v50Z" fill="#cfeefa" opacity=".6" ${TOY_O.replace("5", "3")}/><path d="M-20,-20 q-6,-22 12,-26 q10,-12 22,0 q18,4 8,26Z" fill="#ff9ab8" stroke="#c0507a" stroke-width="3"/><path d="M-10,-38 q8,6 4,14 M6,-40 q-6,10 4,16" stroke="#c0507a" stroke-width="2.5" fill="none"/>` },
  volcano: { name: "Tiny volcano", icon: "🌋", weird: 1, art: () => `<path d="M-40,0 L-14,-46 H14 L40,0Z" fill="#6a4a3a" ${TOY_O.replace("5", "3")}/><path d="M-14,-46 q-4,12 4,16 q6,-8 10,4 q6,-12 14,-20Z" fill="#ff7a1a"/><g class="toysmoke"><circle cx="0" cy="-66" r="12" fill="#cfcfd8" opacity=".8"/><circle cx="12" cy="-84" r="9" fill="#cfcfd8" opacity=".6"/></g>` },
};
// Seen from the side: one wing on this side and the tip of the other behind; and spikes standing all along its back.
const toySideWing = (T, far) => { const [x, y] = T.wing; return `<g transform="translate(${x + (far ? 34 : 0)} ${y - (far ? 12 : 0)})${far ? " scale(.9)" : ""}"><g class="toyflap" style="transform-origin:0px 0px"><path d="M20,4 Q12,-70 -44,-112 Q-88,-138 -132,-126 Q-108,-112 -112,-92 Q-94,-92 -96,-68 Q-76,-70 -76,-44 Q-56,-48 -52,-20 Q-20,18 20,4Z" fill="${far ? "#dfe2ee" : "#fff"}" ${TOY_O}/>${far ? "" : `<path d="M4,-16 Q-24,-70 -84,-100 M-4,-8 Q-30,-42 -66,-62" stroke="#c3c8dc" stroke-width="5" fill="none" stroke-linecap="round"/>`}</g></g>`; };
const toyRidge = L => { const len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]), all = L.slice(1).reduce((n, p, i) => n + len(L[i], p), 0), n = Math.max(2, Math.round(all / 27));
  return Array.from({ length: n }, (_, i) => { let d = (i + .5) / n * all, j = 0; while (j < L.length - 2 && d > len(L[j], L[j + 1])) d -= len(L[j], L[j + 1]), j++;
    const [a, b] = [L[j], L[j + 1]], l = len(a, b), ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l, x = a[0] + ux * d, y = a[1] + uy * d, f = v => v.toFixed(1);
    return `<path d="M${f(x - ux * 13 - uy * 10)},${f(y - uy * 13 + ux * 10)} L${f(x + uy * 36)},${f(y - ux * 36)} L${f(x + ux * 13 - uy * 10)},${f(y + uy * 13 + ux * 10)}Z" fill="#8a8fa0" ${TOY_O.replace("5", "4")}/>`; }).join(""); };
const TOY_BACK = {   // art(T, a, b) with the toy's fit; front: drawn over the toy instead of behind it
  none: { name: "Nothing", icon: "🚫", art: () => "" },
  key: { name: "Wind-up key", icon: "🔑", front: () => 1, art: T => { const [x, y, d] = T.key, kx = x + 34;   // drawn pointing right, turned upright for toys seen from the side
    return `<g transform="rotate(${d === "u" ? -90 : 0} ${x} ${y})"><path d="M${x - 4},${y} H${kx}" stroke="#8a8fa0" stroke-width="10" stroke-linecap="round"/><g class="toykey" style="transform-origin:${kx}px ${y}px"><ellipse cx="${kx + 10}" cy="${y - 17}" rx="13" ry="18" fill="#e8b931" ${TOY_O.replace("5", "3")}/><ellipse cx="${kx + 10}" cy="${y + 17}" rx="13" ry="18" fill="#e8b931" ${TOY_O.replace("5", "3")}/><circle cx="${kx + 4}" cy="${y}" r="7" fill="#c8961a" ${TOY_O.replace("5", "3")}/></g></g>`; } },
  cape: { name: "Superhero cape", icon: "🦸", art: (T, a, b) => { const [x, y] = T.cape;
    if (T.side) return `<path d="M${x},${y - 6} C${x - 50},${y - 44} ${x - 110},${y - 4} ${x - 172},${y - 34} L${x - 160},${y - 8} L${x - 176},${y + 14} C${x - 110},${y + 30} ${x - 60},${y + 8} ${x},${y + 22}Z" fill="${b}" ${TOY_O}/><path d="M${x - 24},${y - 2} C${x - 70},${y - 18} ${x - 110},${y + 8} ${x - 158},${y - 10} M${x - 24},${y + 10} C${x - 60},${y + 4} ${x - 100},${y + 20} ${x - 146},${y + 6}" stroke="${shade(b, .7)}" stroke-width="4" fill="none" stroke-linecap="round"/>`;   // streaming out behind
    const w = T.w, f = T.feet; return `<path d="M${x - w * .6},${y} Q${x - w * 1.25},${f - 20} ${x - w * 1.05},${f - 6} Q${x},${f + 4} ${x + w * 1.05},${f - 6} Q${x + w * 1.25},${f - 20} ${x + w * .6},${y}Z" fill="${b}" ${TOY_O}/>${[-1, 1].map(s => `<path d="M${x + s * w * .75},${y + 30} Q${x + s * w * 1.1},${f - 60} ${x + s * w * .95},${f - 12}" stroke="${shade(b, .7)}" stroke-width="4" fill="none" stroke-linecap="round"/>`).join("")}`; } },
  jetpack: { name: "Jetpack", icon: "🎒", weird: 1, front: T => T.side, art: T => { const [x, y] = T.pack;
    if (T.side) return `<path d="M${x - 62},${y - 8} q-56,8 0,16Z" fill="#ff9a3c" class="toyflame toyflamex"/><rect x="${x - 66}" y="${y - 17}" width="70" height="34" rx="15" fill="#8a8fa0" ${TOY_O}/><path d="M${x - 40},${y - 17} v34" stroke="#2a2550" stroke-width="3"/>`;   // a booster on its back, pointing backwards
    return [-1, 1].map(s => `<rect x="${x + s * (T.w + 2) - 18}" y="${y - 50}" width="36" height="90" rx="14" fill="#8a8fa0" ${TOY_O}/><path d="M${x + s * (T.w + 2) - 12},${y + 40} q12,50 24,0Z" fill="#ff9a3c" class="toyflame"/>`).join(""); } },
  wings: { name: "Wings", icon: "🪽", weird: 1, front: T => T.side, far: T => T.side ? toySideWing(T, 1) : "", art: T => { if (T.side) return toySideWing(T); const [x, y] = T.mid; return [-1, 1].map(s => `<g class="toyflap" style="transform-origin:${x + s * T.w * .4}px ${y - 30}px"><path d="M${x + s * T.w * .4},${y - 30} q${s * 90},-110 ${s * 170},-80 q${-s * 30},30 ${-s * 20},50 q${-s * 40},0 ${-s * 40},30 q${-s * 40},-10 ${-s * 50},20 q${-s * 30},-20 ${-s * 60},-20Z" fill="#fff" ${TOY_O}/></g>`).join(""); } },
  tentacles: { name: "Tentacles", icon: "🐙", weird: 1, art: T => { const [x1, x2, y] = T.tent, n = 6, len = T.feet - y + 10;
    return Array.from({ length: n }, (_, i) => { const sx = x1 + (x2 - x1) * i / (n - 1), d = `M${sx},${y} q${i % 2 ? 26 : -26},${len * .7} ${i % 2 ? -8 : 8},${len}`; return `<path d="${d}" stroke="#2a2550" stroke-width="24" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#a04ad6" stroke-width="15" fill="none" stroke-linecap="round" class="toywig" style="animation-delay:${i * .15}s"/>`; }).join(""); } },
  spikes: { name: "Spikes", icon: "🦔", weird: 1, art: T => { if (T.ridge) return T.ridge.map(toyRidge).join(""); const [cx, cy, rx, ry] = T.spikes, n = 11;   // round the top of the toy, all the same length
    return Array.from({ length: n }, (_, i) => { const a = (i / (n - 1) - .5) * 2.5, nx = Math.sin(a), ny = -Math.cos(a), bx = cx + nx * rx * .8, by = cy + ny * ry * .8, tx = cx + nx * rx + nx * 44, ty = cy + ny * ry + ny * 44, px = -ny * 12, py = nx * 12;
      return `<path d="M${(bx + px).toFixed(1)},${(by + py).toFixed(1)} L${tx.toFixed(1)},${ty.toFixed(1)} L${(bx - px).toFixed(1)},${(by - py).toFixed(1)}Z" fill="#8a8fa0" ${TOY_O.replace("5", "3")}/>`; }).join(""); } },
};
const TOY_SIZE = { tiny: { name: "Tiny", icon: "🐜", s: .55 }, small: { name: "Small", icon: "🐁", s: .78 }, normal: { name: "Normal", icon: "🧸", s: 1 }, huge: { name: "Gigantic", icon: "🦕", s: 1.4, weird: 1 } };
// What it does when you play with it: a class on the toy (style.css's .td-<id>), something in #toyfx, and a sound.
// Walking, for the toys that can't: [button name, icon, what it says].
const TOY_GO = { car: ["Drives", "🏁", "Vroom, vroom, vrooooom!"], train: ["Chugs along", "🛤️", "Choo choo! Chuff, chuff, chuff…"], rocket: ["Scoots along", "💨", "Whizz, whizz, whizz…"], duck: ["Waddles", "🦆", "Quack, quack, quack…"], jack: ["Hops", "🐇", "Boing, boing, boing…"] };
const toyDoes = (v, toy) => { const D = TOY_DOES[v], g = v === "walk" && TOY_GO[toy]; return g ? { ...D, name: g[0], icon: g[1], say: g[2] } : D; };
const TOY_DOES = {
  walk: { name: "Walks", icon: "🚶", say: "Tick, tick, tick, tick…", tune: [[523, .5], [0, .5], [523, .5], [0, .5], [523, .5]] },
  bounce: { name: "Bounces", icon: "🏀", say: "Boing! Boing! Boing!", tune: [[392, .5], [523, .5], [392, .5], [523, .5], [392, .5], [659, 1]] },
  spin: { name: "Spins", icon: "🌀", say: "Wheeeeee!", tune: [[523, .3], [587, .3], [659, .3], [698, .3], [784, .3], [880, .3], [988, .3], [1047, 1]] },
  beep: { name: "Beeps and flashes", icon: "🚨", say: "BEEP BOOP! BEEP BOOP!", tune: [[880, .5], [440, .5], [880, .5], [440, .5], [880, .5], [440, .5]] },
  fly: { name: "Flies away", icon: "🛫", weird: 1, say: "Whoooosh! …It came back. Phew!", tune: [[262, 1], [392, 1], [523, 1], [784, 2]] },
  glitter: { name: "Burps glitter", icon: "✨", weird: 1, say: "BUUUURP! Sparkly!", tune: [[98, 1.5], [82, 2]] },
  opera: { name: "Sings opera", icon: "🎤", weird: 1, say: "🎵 LAAA LA LA LAAAAAAA! 🎵", tune: [[523, 1], [659, 1], [784, 1], [1047, 3], [988, 1], [1047, 4]] },
  vanish: { name: "Turns invisible", icon: "👻", weird: 1, say: "Where did it go? …Oh, there it is.", tune: [[784, .5], [659, .5], [523, .5], [0, 2], [523, .5], [784, 1]] },
  copies: { name: "Makes copies", icon: "👯", weird: 1, say: "There are three of them now. That can't be right.", tune: [[523, .5], [659, .5], [784, .5], [1047, 1.5]] },
  confetti: { name: "Explodes into confetti", icon: "🎉", weird: 1, say: "POP! …and it's put itself back together.", tune: [[200, .4], [0, .4], [523, .5], [659, .5], [784, 1]] },
};
// The panel's tabs: their rows, each [key, title, list, kind of button].
const TOY_ROWS = { toy: ["What kind of toy?", TOYS], size: ["How big?", TOY_SIZE], a: ["Main colour", TOY_COL], b: ["Second colour", TOY_COL], pat: ["Pattern", TOY_PAT], eyes: ["Eyes", TOY_EYES], mouth: ["Mouth", TOY_MOUTH], top: ["On its head", TOY_TOP], back: ["Extras", TOY_BACK], does: ["When you play with it, it…", TOY_DOES] };
const TOY_TABS = { "Make a toy": ["toy", "size"], Colours: ["a", "b", "pat"], Face: ["eyes", "mouth"], Extras: ["top", "back"], "What it does": ["does"] };
const TOY_START = { toy: "teddy", size: "normal", a: "brown", b: "orange", pat: "plain", eyes: "dots", mouth: "smile", top: "bow", back: "key", does: "walk", name: "" };
save.toyshop = { toys: [], editing: null, ...save.toyshop }; save.toyshop.toy = { ...TOY_START, ...save.toyshop.toy };
for (const L of [save.toyshop.toy, ...save.toyshop.toys.map(t => t.look)]) for (const k in TOY_ROWS) if (!TOY_ROWS[k][1][L[k]]) L[k] = TOY_START[k];
let toyN = 0;
const toyMask = T => { const L = T.body.match(/M[^M]+/g).map(d => `<path d="${d}"/>`); if (T.clip) L.splice(-1, 0, T.clip); return `<g fill="#fff" stroke="#000" stroke-width="5">${L.join("")}${T.off ? `<path d="${T.off}" fill="#000"/>` : ""}</g>`; };
// What an eye or mouth is drawn on: the toy's own colour, unless it has a window, a muzzle or a face of its own.
const TOY_PALE = { eyes: ["car", "rocket", "train", "jack"], mouth: ["train", "jack"] };
const toyDark = (L, part) => { if (TOY_PALE[part].includes(L.toy)) return false; const beak = part === "mouth" && ["teddy", "duck"].includes(L.toy), c = toyC(beak ? L.b : L.a), n = parseInt(c.slice(1), 16);
  return !beak && L.pat === "galaxy" || (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11 < 80; };
// Drawn first in a pale line round the edge, so a dark eye or mouth shows on a dark toy.
const toyRim = (art, on) => on ? `<g class="toyrim">${art.replace(/ class="[^"]*"/g, "")}</g>${art}` : art;
// The toy: its svg drawing inside a 400 x 400 board, scaled by its size about its feet.
function toyInner(L) {
  const T = TOYS[L.toy], a = toyC(L.a), b = toyC(L.b), s = TOY_SIZE[L.size].s, id = "toyc" + toyN++, [mx, my] = T.mouth, [tx, ty] = T.top;
  const B = TOY_BACK[L.back], back = B.art(T, a, b), behind = !B.front?.(T);
  return `<mask id="${id}" maskUnits="userSpaceOnUse" x="-20" y="-20" width="440" height="440">${L.pat === "plain" ? "" : toyMask(T)}</mask><g transform="translate(200 ${T.feet}) scale(${s}) translate(-200 ${-T.feet})">${B.far?.(T) || ""}${behind ? back : ""}${T.draw(a, b)}${L.pat === "plain" ? "" : `<g mask="url(#${id})">${TOY_PAT[L.pat].art(b, T.box)}</g>`}${T.over(a, b)}
    ${toyRim(toyEyes(T, L.eyes), toyDark(L, "eyes") && L.eyes !== "laser")}${L.toy === "duck" && L.mouth === "smile" ? "" : toyRim(TOY_MOUTH[L.mouth].art(mx, my, T.mouth[2]), toyDark(L, "mouth"))}${L.top === "none" && T.bare ? T.bare(a, b) : ""}<g transform="translate(${tx} ${ty})">${TOY_TOP[L.top].art(a, b)}</g>${behind ? "" : back}</g>`;
}
const toyArt = (L, view = "0 0 400 400") => `<svg viewBox="${view}" width="100%" height="100%" overflow="visible">${toyInner(L)}</svg>`;
const TOY_NAME_A = ["Mr", "Captain", "Professor", "Little", "Big", "Lady", "Sir", "Baby", "Doctor", "Super"], TOY_NAME_B = ["Wobbles", "Snuggles", "Boing", "Sprocket", "Fizz", "Noodle", "Pickles", "Zoom", "Bubbles", "Clank", "Fluffy", "Gizmo", "Tinsel", "Biscuit"];
const toyRandomName = () => {   // never the name it has now, like the other buildings' dice
  const now = save.toyshop?.toy?.name; let n;
  do n = TOY_NAME_A[Math.random() * TOY_NAME_A.length | 0] + " " + TOY_NAME_B[Math.random() * TOY_NAME_B.length | 0]; while (n === now);
  return n;
};
const toyName = L => L.name || TOYS[L.toy].name;

// The stage: the shop, with saved toys on its shelves and the one being made on the counter.
let toyTimers = [];
function drawToyShop() {
  const S = save.toyshop, L = S.toy, shelf = S.toys.slice(-8);
  $("stage").style.background = "#f0d8a8";
  $("nametag").textContent = `🧸 ${toyName(L)}`;
  $("toypad").innerHTML = `<svg viewBox="0 0 560 480" width="560" height="480" class="toyshop"><rect width="560" height="480" fill="#f6e2b8"/><path d="${Array.from({ length: 14 }, (_, i) => `M${i * 40 + 20},0 V300`).join(" ")}" stroke="#ecd19a" stroke-width="16"/>
      ${[110, 210].map(y => `<rect x="12" y="${y}" width="536" height="14" fill="#a0683a" stroke="#5a3416" stroke-width="3"/>`).join("")}
      ${[[40, 108, "🪀"], [500, 108, "🪁"], [44, 208, "🎲"], [516, 208, "🧩"]].map(([x, y, e]) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="34">${e}</text>`).join("")}
      <rect y="300" width="560" height="180" fill="#c84848"/><path d="M0,300 H560" stroke="#5a1a1a" stroke-width="5"/>${Array.from({ length: 8 }, (_, i) => `<path d="M${i * 80},300 l40,40 l40,-40" fill="#e86a6a" opacity=".5"/>`).join("")}
      <path d="M130,410 H430 L450,480 H110Z" fill="#a0683a" stroke="#5a3416" stroke-width="4"/><rect x="122" y="398" width="316" height="18" rx="4" fill="#c88a4a" stroke="#5a3416" stroke-width="4"/></svg>
    ${shelf.map((t, i) => `<button class="toyshelf" data-toyload="${t.id}" style="left:${70 + (i % 4) * 114}px;top:${i < 4 ? 30 : 130}px" title="${esc(t.name)}">${toyArt(t.look)}</button>`).join("")}
    <div id="toyrig">${toyArt(L)}</div><div id="toyfx"></div><div id="toysay"></div>`;
}
function toyStop() { toyTimers.forEach(clearTimeout); toyTimers = []; $("toyrig")?.removeAttribute("class"); if ($("toyfx")) $("toyfx").innerHTML = ""; if ($("toysay")) $("toysay").innerHTML = ""; }
// Play with it: its own trick for 2.8 seconds.
function toyPlay() {
  toyStop();
  const L = save.toyshop.toy, D = toyDoes(L.does, L.toy), rig = $("toyrig");
  void rig.offsetWidth; rig.className = "td-" + L.does;
  $("toysay").innerHTML = `<span>${esc(D.say)}</span>`;
  if (L.does === "glitter" || L.does === "confetti") $("toyfx").innerHTML = Array.from({ length: 34 }, (_, i) => `<i class="toybit" style="--dx:${(srnd(i + 50) - .5) * 420}px;--dy:${(srnd(i + 90) - .8) * 320}px;background:${L.does === "glitter" ? ["#ffd54a", "#fff", "#ff7ab8", "#9ad8ff"][i % 4] : ["#e04848", "#3f7be0", "#ffd54a", "#3fae5a", "#8a4fd6"][i % 5]};animation-delay:${L.does === "confetti" ? .5 : .3 + (i % 6) * .05}s"></i>`).join("");
  if (L.does === "copies") $("toyfx").innerHTML = [-1, 1].map(s => `<div class="toycopy" style="--s:${s}">${toyArt(L)}</div>`).join("");
  if (L.does === "opera") $("toyfx").innerHTML = Array.from({ length: 8 }, (_, i) => `<i class="toynote" style="left:${46 + (i % 4) * 4}%;animation-delay:${i * .3}s">${i % 2 ? "🎵" : "🎶"}</i>`).join("");
  tune(D.tune, .2, L.does === "opera" ? "sine" : "square", .05);
  toyTimers.push(setTimeout(toyStop, 3000));
}
// The panel: a name, the dice, Save and Play at the top, then the tab's rows.
const toyHead = () => { const S = save.toyshop; return `<div class="bkownhead"><button class="ownname" data-toyname>✏️ ${esc(toyName(S.toy))}</button><button class="big" data-toyroll title="Make up a name">🎲</button><button class="big go" data-toyplay>▶ Play!</button><button class="big go" data-toysave>💾 ${S.editing ? "Save changes" : "Put it on the shelf"}</button></div>`; };
function toyRowsPanel(keys) {
  const L = save.toyshop.toy;
  return toyHead() + keys.map(k => { const [title, list] = TOY_ROWS[k]; return `<h3>${title}</h3><div class="strow">` + Object.entries(list).map(([v, o]) => {
    if (list === TOY_DOES) o = toyDoes(v, L.toy);
    const pic = list === TOY_COL ? `<span class="tpic" style="background:${o[1]}"></span>` : list === TOYS ? `<span class="tpic toypic">${toyArt({ ...L, toy: v, size: "normal", top: "none", back: "none" })}</span>` : `<span class="tpic">${o.icon}</span>`;
    return `<button class="tbtn tbig${L[k] === v ? " on" : ""}${o.weird ? " weird" : ""}" data-toy="${k}:${v}">${pic}${o.name || o[0]}</button>`; }).join("") + `</div>`; }).join("") +
    (keys.includes("does") || keys.includes("top") ? `<p class="ptip">✨ The sparkly buttons are the really weird ones.</p>` : "");
}
function toyShelfPanel() {
  const S = save.toyshop;
  return `<p class="ptip">${S.toys.length ? "Your toys, on the shop's shelves. Tap one to play with it or change it." : "No toys yet! Make one, then press <b>Put it on the shelf</b>."}</p><div class="books">` +
    S.toys.slice().reverse().map(t => `<div class="bkmine"><button class="bookcard toycard${S.editing === t.id ? " on" : ""}" data-toyload="${t.id}"><span class="bcover">${toyArt(t.look)}</span><span class="bname">${esc(t.name)}</span></button><button class="ownedit" data-ownx data-toyx="${t.id}" title="Take ${esc(t.name)} off the shelf">✕</button></div>`).join("") + `</div>` +
    `<p class="ptip"><button class="big go" data-toynew>🧸 Make a new toy</button></p>`;
}
async function toyClick(e) {
  const t = e.target.closest("button"); if (!t) return;
  const S = save.toyshop, d = t.dataset;
  if (d.toy) { const [k, v] = d.toy.split(":"); S.toy[k] = v; store(); render(); if (k === "does") toyPlay(); }
  else if ("toyplay" in d) toyPlay();
  else if ("toyroll" in d) { S.toy.name = toyRandomName(); store(); render(); }
  else if ("toyname" in d) { const n = await ask("What's this toy called?", "💾 Save", "Cancel", toyName(S.toy), NAME_MAX, toyRandomName); if (n === null) return; S.toy.name = n.trim(); store(); render(); }
  else if ("toysave" in d) {
    if (!S.toy.name) S.toy.name = toyRandomName();
    const was = S.toys.find(x => x.id === S.editing);
    if (was) Object.assign(was, { name: S.toy.name, look: { ...S.toy } }); else { const id = Date.now(); S.toys.push({ id, name: S.toy.name, look: { ...S.toy } }); S.editing = id; }
    store(); render(); toast(`🧸 ${S.toy.name} is on the shelf!`, 2400);
  }
  else if (d.toyload) { const x = S.toys.find(x => x.id === +d.toyload); if (!x) return; S.toy = { ...TOY_START, ...x.look }; S.editing = x.id; store(); render(); toyPlay(); }
  else if (d.toyx) { const x = S.toys.find(x => x.id === +d.toyx); if (!x || !await ask(`Take ${x.name} off the shelf for good?`, "🗑️ Yes", "Keep it")) return; S.toys = S.toys.filter(y => y !== x); if (S.editing === x.id) S.editing = null; store(); render(); }
  else if ("toynew" in d) { S.toy = { ...TOY_START }; S.editing = null; tab = "Make a toy"; store(); render(); }
  else if ("polego" in d) poleGo();   // northpole.js
}
$("toypad").addEventListener("click", toyClick);
function toySurprise() {
  const S = save.toyshop, any = L => { const k = Object.keys(L); return k[Math.random() * k.length | 0]; };
  for (const k in TOY_ROWS) S.toy[k] = any(TOY_ROWS[k][1]);
  while (S.toy.b === S.toy.a) S.toy.b = any(TOY_COL);
  S.toy.name = ""; S.editing = null; store(); render(); toyPlay();
}

// The Toy Shop on the map, with its front door at (0, 0); your newest toy is in the big window.
BUILDING_ART.toys = () => { const w = bc("toys", "wall", "#ffd54a"), r = bc("toys", "roof", "#e04848"), t = save.toyshop.toys.at(-1);
  return `<rect x="-130" y="-220" width="260" height="220" fill="${w}" ${ol()}/><path d="M-142,-220 h284 l-18,-34 h-248Z" fill="${r}" ${ol()}/>${Array.from({ length: 7 }, (_, i) => `<path d="M${-130 + i * 37},-220 q18,26 37,0" fill="${i % 2 ? "#fff" : r}" ${ol(undefined, 3)}/>`).join("")}
    ${signBoard(-290, 170, "TOY SHOP", "#3f7be0", "#fff", 24)}
    <rect x="-116" y="-176" width="86" height="110" fill="#cfeefa" ${ol(undefined, 3)}/>${t ? nest(toyArt(t.look), -114, -170, 82, 100) : `<text x="-106" y="-100" font-size="48">🧸</text>`}
    <rect x="34" y="-176" width="82" height="110" fill="#cfeefa" ${ol(undefined, 3)}/><text x="46" y="-116" font-size="34">🚀</text><text x="52" y="-82" font-size="24">⚽</text>
    ${doorArt(48, 100, "#3fae5a")}`; };
