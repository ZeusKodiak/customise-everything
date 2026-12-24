// The Library's comic book maker, its tab "Make a comic" → cmmake. You build a comic page by page out of ready-made
// pages (comicpages.js), grouped by what they do in a story, starring your own characters. Every word can be changed.
// save.comics: [{id, name, cast: {H, S, B: "people:12"…}, hue, bg, pages: [{k: page key, w: {word number: own words}, at: place}]}];
// save.library.comic: the id of the one being made. It's saved as you go, so there's no Save button to forget.
// On the shelf and in the reader (library.js) a comic's book key is "c" + its id.
save.comics = save.comics || [];
const CM_W = 560, CM_H = 420, CM_MOST = 30, CM_WORDS = 90;
const CM_PAGE = {}; for (const b in CM_BEATS) for (const [k, name, lay, ...panels] of CM_BEATS[b][2]) CM_PAGE[k] = { k, b, name, lay, panels: panels.map(cmParse) };
const CM_HUES = ["#ffd23f", "#ff5a4a", "#3fa9f5", "#5fd35a", "#b06aff", "#ff9a3c", "#2ee6c5", "#ff6fb5"];
const CM_PLACES = { meadow: "Meadow", forest: "Forest", night: "Dark wood", city: "City", castle: "Castle", tower: "Wizard's tower", hq: "Hero HQ", home: "At home", cave: "Dragon's cave", monster: "Monster land", slime: "Slime swamp", sea: "Seaside", underwater: "Under the sea", desert: "Desert", snow: "Snow", volcano: "Volcano", sky: "Up in the sky", sunset: "Sunset", space: "Space" };
let cmAt = 0, cmView = "add", cmBeat = "start", cmRole = "H";   // the page on the stage (0 is the cover), and what the panel shows

// --- Reading the pages ----------------------------------------------------------------------------------------------
function cmParse(s) {
  const [place, who, cap, says, sfx] = s.split("|");
  const cast = who.split(" ").filter(Boolean).map(t => { const m = t.match(/^(@\D+?|[HSB])(\d+)(.*)$/u), opt = (c, d) => { const x = m[3].match(new RegExp("\\" + c + "(-?\\d+)")); return x ? +x[1] : d; };
    return { r: m[1][0] === "@" ? "@" : m[1], pic: m[1].slice(1), x: +m[2] / 100, size: opt("*", 100) / 100, up: opt("^", 0) / 100, tilt: opt("~", 0), flip: /f$/.test(m[3]) }; });
  const words = [];
  if (cap) words.push({ t: "cap", s: cap });
  for (const l of says ? says.split(" / ") : []) { const m = l.match(/^(.):([!~]?)(.*)$/); words.push({ t: "say", who: m[1], how: m[2], s: m[3] }); }
  if (sfx) { const [w, at] = sfx.split("@"), [x, y] = at.split(","); words.push({ t: "sfx", s: w, x: x / 100, y: y / 100 }); }
  return { place, cast, words };
}
const cmWords = p => CM_PAGE[p.k].panels.flatMap(P => P.words);
const cmNames = (C, s) => s.replace(/\{([HSB])\}/g, (m, r) => cmWho(C.cast[r], r).name);
const cmText = (C, p, i) => p.w?.[i] ?? cmNames(C, cmWords(p)[i].s);

// --- Who's in it ----------------------------------------------------------------------------------------------------
// Everybody you've made, of every kind: [the saved list, icon, how to draw one, its box with its feet at (0, 0) where a person is 100 high, how tall].
const CM_KINDS = {
  people: ["🧑", "People", p => personArt(p), [-50, -115, 100, 120], 97],
  pets: ["🐾", "Pets", p => animalFit(p), [-31, -59, 62, 62], 54],
  monsters: ["👹", "Trolls", p => monsterArt(p), [-46, -158, 92, 166], 92],
  gribblies: ["👾", "Monsters from the Pit", p => gribArt({ ...GRIB_START, ...p }).replace("<svg ", '<svg overflow="visible" '), [-72, -128, 144, 134], 120],
  critters: ["🦎", "Creatures", p => critterArt(p), [-50, -84, 100, 90], 78],
  beasts: ["🐉", "Beasts", p => beastArt(p), [-80, -118, 160, 124], 112],
  oldies: ["🧓", "Old people", p => odArt(p), [-46, -104, 92, 110], 86],
  aliens: ["👽", "Aliens", p => alienArt(p), [-46, -104, 92, 110], 92],
  droids: ["🤖", "Droids", p => droidArt(p), [-46, -104, 92, 110], 92],
};
// If nobody's been made yet, or they've been deleted: these stand in.
const CM_STAND_IN = {
  H: () => ["people", save.people[save.editing] || save.people[0] || { name: "Captain Custard", pick: lookOf(save.pick, PERSON) }],
  S: () => ["pets", save.pets[0] || { name: "Biscuit", pick: { pet: PETS[0], pcolour: "natural", psize: "normal" } }],
  B: () => ["gribblies", save.gribblies?.at(-1) || { name: "The Beast", pick: GRIB_START }],
};
const CM_ROLES = { H: ["🦸", "The hero"], S: ["🤝", "The sidekick"], B: ["😈", "The baddie"] };
function cmWho(ref, role) {
  const [kind, id] = (ref || "").split(":"), one = CM_KINDS[kind] && (save[kind] || []).find(x => String(x.id) === id);
  const [k, x] = one ? [kind, one] : CM_STAND_IN[role](), K = CM_KINDS[k];
  return { kind: k, name: x.name || "Somebody", pick: x.pick, ref: `${k}:${x.id ?? "0"}`, tall: K[4], art: K[2], box: K[3] };
}
// Drawings are made once, in a hidden corner of the page, and every picture that needs one points at it. That keeps a
// screen full of little pages quick to draw.
const cmMade = {};
function cmDef(id, what, art) {
  if (cmMade[id] === what && $(id)) return id;
  let box = $("cmdefs"); if (!box) { document.body.insertAdjacentHTML("beforeend", `<svg id="cmdefs" width="0" height="0" aria-hidden="true"><defs></defs></svg>`); box = $("cmdefs"); }
  $(id)?.remove(); box.firstElementChild.insertAdjacentHTML("beforeend", `<g id="${id}">${art()}</g>`); cmMade[id] = what; return id;
}
const cmFigure = W => cmDef("cmc-" + W.ref.replace(":", "-"), JSON.stringify(W.pick), () => nest(W.art(W.pick), ...W.box));

// --- The places -----------------------------------------------------------------------------------------------------
const cmSvg = (w, s) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} 480" width="${w}" height="480">${s}</svg>`;
const cmOwnSvg = s => s.replace(/<svg /, '<svg xmlns="http://www.w3.org/2000/svg" ');
const CM_OWN = {
  tower: () => cmSvg(560, BACKDROP_ART.Wizard), hq: () => cmSvg(560, BACKDROP_ART.Hero),
  cave: () => cmOwnSvg(lairBg()), monster: () => cmOwnSvg(rampBg()),
  home: () => cmSvg(560, `<rect width="560" height="480" fill="#f0c98a"/>${Array.from({ length: 14 }, (_, i) => `<rect x="${i * 40}" width="20" height="372" fill="#e8ba74"/>`).join("")}<rect y="372" width="560" height="108" fill="#a5683c"/><rect y="364" width="560" height="12" fill="#fff6e0"/><path d="M0,410 H560 M0,446 H560" stroke="#8a5230" stroke-width="3"/><ellipse cx="280" cy="444" rx="210" ry="26" fill="#c84a4a"/><ellipse cx="280" cy="444" rx="176" ry="19" fill="none" stroke="#ffd97a" stroke-width="4"/>
    <rect x="52" y="104" width="130" height="150" fill="#8fd0f0" stroke="#fff6e0" stroke-width="12"/><path d="M117,104 v150 M52,178 h130" stroke="#fff6e0" stroke-width="7"/><circle cx="146" cy="138" r="14" fill="#fff2a0"/><path d="M36,92 H198 L186,262 Q168,180 150,96 H84 Q66,180 48,262Z" fill="#3f7be0" opacity=".9"/><rect x="392" y="120" width="110" height="80" fill="#fff" stroke="#8a5230" stroke-width="8"/><path d="M400,192 l28,-40 l20,24 l14,-14 l32,30Z" fill="#5fae5a"/><path d="M402,360 v-84 h112 v84Z" fill="#8a5230"/><rect x="396" y="264" width="124" height="14" fill="#6b3f22"/><path d="M446,264 v-24 h20 v24Z" fill="#e8b830"/><path d="M430,242 L440,212 H472 L482,242Z" fill="#fff2b0"/>`),
  night: () => cmSvg(560, `<defs><linearGradient id="n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c1230"/><stop offset="1" stop-color="#2c3f6a"/></linearGradient></defs><rect width="560" height="480" fill="url(#n)"/><circle cx="430" cy="96" r="44" fill="#f4efc8"/><circle cx="412" cy="86" r="40" fill="#111a3c"/>${Array.from({ length: 24 }, (_, i) => `<circle cx="${(srnd(i) * 560).toFixed(0)}" cy="${(srnd(i + 40) * 210).toFixed(0)}" r="${1 + i % 2}" fill="#fff"/>`).join("")}
    ${[[-10, 1.2], [70, .9], [150, 1.1], [420, 1.1], [500, .95], [572, 1.2]].map(([x, s]) => `<path transform="translate(${x} 400) scale(${s})" d="M-14,0 Q-6,-120 -18,-190 L-70,-250 L-60,-256 L-14,-222 L-22,-310 L-10,-312 L0,-230 L46,-290 L54,-282 L8,-196 Q8,-90 18,0Z" fill="#0a0f26"/>`).join("")}${[[70, 300], [486, 290], [150, 340]].map(([x, y]) => `<path d="M${x - 13},${y} l10,-4 l-2,8Z M${x + 13},${y} l-10,-4 l2,8Z" fill="#ffe34a"/>`).join("")}<path d="M0,392 Q140,370 280,390 T560,386 V480 H0Z" fill="#16223e"/><path d="M0,430 Q200,410 560,436 V480 H0Z" fill="#1f2f50"/>`),
  slime: () => cmSvg(560, `<rect width="560" height="480" fill="#c8e88a"/><circle cx="110" cy="100" r="44" fill="#eaffb0"/><path d="M0,300 Q90,210 190,290 T400,270 T560,290 V480 H0Z" fill="#8cc24a"/><path d="M0,360 Q140,330 280,358 T560,350 V480 H0Z" fill="#5fa030"/><path d="M0,0 H560 V40 q-14,60 -30,6 q-20,-12 -34,30 q-14,50 -30,-20 q-20,-22 -40,4 q-16,80 -34,8 q-22,-30 -46,-6 q-14,46 -30,2 q-30,-34 -60,-2 q-14,90 -32,10 q-24,-28 -44,-8 q-16,54 -32,4 q-26,-26 -48,0 q-12,40 -26,0Z" fill="#4f9a1e"/>${[[90, 430, 46], [250, 452, 60], [440, 424, 52]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .24}" fill="#b6f04a"/><circle cx="${x + 8}" cy="${y - 8}" r="9" fill="#d8ff8a"/>`).join("")}`),
};
function cmPlace(k) {
  const wide = k === "cave" || k === "monster" ? 860 : 560, id = "cmb-" + k;
  cmDef(id, k === "monster" ? save.monsterWorld.land : k, () => `<image width="${wide}" height="480" href="data:image/svg+xml,${encodeURIComponent(CM_OWN[k] ? CM_OWN[k]() : cmSvg(560, SCENE_ART[k]))}"/>`); return [id, wide];
}
const cmScene = (k, w, h) => { const [id, W] = cmPlace(k), s = Math.max(w / W, h / 480); return `<use href="#${id}" transform="translate(${((w - W * s) / 2).toFixed(1)} ${(h - 480 * s).toFixed(1)}) scale(${s.toFixed(3)})"/>`; };

// --- Drawing a page -------------------------------------------------------------------------------------------------
const CM_LAYOUT = (() => { const g = 8, W = CM_W - 2 * g, H = CM_H - 2 * g, w = (W - g) / 2, h = (H - g) / 2, x = g + w + g, y = g + h + g;
  return { 1: [[g, g, W, H]], 2: [[g, g, w, H], [x, g, w, H]], "=": [[g, g, W, h], [g, y, W, h]], 3: [[g, g, W, h], [g, y, w, h], [x, y, w, h]], E: [[g, g, w, h], [x, g, w, h], [g, y, W, h]], 4: [[g, g, w, h], [x, g, w, h], [g, y, w, h], [x, y, w, h]] }; })();
// The words broken into lines, as big as will fit in w by h.
function cmFit(text, w, h, most, wide = .46 + .15 * (text.match(/[A-Z…]/g) || []).length / Math.max(1, text.length)) {   // capitals are wider
  for (let fs = most; ; fs -= 1) {
    const cols = Math.max(4, Math.floor(w / (fs * wide))), L = [];
    for (let t of text.split(/\s+/)) { while (t.length > cols) { L.push(t.slice(0, cols)); t = t.slice(cols); } if (L.length && (L.at(-1) + " " + t).length <= cols) L[L.length - 1] += " " + t; else L.push(t); }
    if (L.length * fs * 1.08 <= h || fs <= 8) return { fs, L, w: Math.max(...L.map(l => l.length)) * fs * wide, h: L.length * fs * 1.08 };
  }
}
const cmLines = (F, x, y, more = "") => `<text text-anchor="middle" font-family="'Gochi Hand', sans-serif" font-size="${F.fs}" fill="#16122e" ${more}>${F.L.map((l, i) => `<tspan x="${x.toFixed(1)}" y="${(y + F.fs * (.86 + i * 1.08)).toFixed(1)}">${esc(l)}</tspan>`).join("")}</text>`;
// A speech bubble with its middle at x, its top at y, and its tail pointing towards (tx, ty), or none if ty is null.
function cmBubble(F, x, y, tx, ty, how) {
  const w = Math.max(30, F.w + 20), h = F.h + 12, l = x - w / 2, o = `fill="#fff" stroke="#16122e" stroke-width="2.6" stroke-linejoin="round"`, by = y + h, a = Math.min(l + w - 22, Math.max(l + 22, x + (tx - x) * .4)), far = Math.hypot(tx - a, ty - by) || 1, len = Math.min(40, far * .8) / far, ey = Math.max(by + 9, by + (ty - by) * len), ex = a + (tx - a) * len, none = ty === null;
  if (how === "~") { const d = i => [a + (ex - a) * i, by + 4 + (ey - by) * i]; return `<rect x="${l}" y="${y}" width="${w}" height="${h}" rx="${Math.min(22, h / 2)}" ${o} stroke-dasharray="9 3"/>${none ? "" : [[.15, 6], [.55, 4], [.95, 2.5]].map(([i, r]) => `<circle cx="${d(i)[0].toFixed(1)}" cy="${d(i)[1].toFixed(1)}" r="${r}" ${o}/>`).join("")}${cmLines(F, x, y + 6)}`; }
  const tail = none ? "" : `L${a + 9},${by} L${ex.toFixed(1)},${ey.toFixed(1)} L${a - 9},${by}`;
  if (how === "!") {   // a shout: spikes all round
    const nx = Math.max(3, Math.round(w / 22)), ny = Math.max(1, Math.round(h / 20)), up = 6, P = [];
    for (let i = 0; i < nx; i++) P.push([l + w * i / nx, y], [l + w * (i + .5) / nx, y - up]); for (let i = 0; i < ny; i++) P.push([l + w, y + h * i / ny], [l + w + up, y + h * (i + .5) / ny]);
    const B = []; for (let i = 0; i < nx; i++) B.push([l + w - w * i / nx, by], [l + w - w * (i + .5) / nx, by + up]); for (let i = 0; i < ny; i++) B.push([l, by - h * i / ny], [l - up, by - h * (i + .5) / ny]);
    const f = L => L.map(p => p.map(v => v.toFixed(1)).join(",")).join(" L");
    return `${none ? "" : `<path d="M${a + 9},${by - 2} L${ex.toFixed(1)},${ey.toFixed(1)} L${a - 9},${by - 2}Z" ${o}/>`}<path d="M${f(P)} L${f(B)}Z" ${o}/>${none ? "" : `<path d="M${a + 6},${by - 3} L${(a + (ex - a) * .3).toFixed(1)},${(by + (ey - by) * .3).toFixed(1)} L${a - 6},${by - 3}Z" fill="#fff"/>`}${cmLines(F, x, y + 6, 'font-weight="700"')}`;
  }
  const r = Math.min(14, h / 2);
  return `<path d="M${l + r},${y} H${l + w - r} Q${l + w},${y} ${l + w},${y + r} V${by - r} Q${l + w},${by} ${l + w - r},${by} ${tail} H${l + r} Q${l},${by} ${l},${by - r} V${y + r} Q${l},${y} ${l + r},${y}Z" ${o}/>${cmLines(F, x, y + 6)}`;
}
function cmSound(s, x, y, w) {
  const F = cmFit(s, w * .7, 90, Math.min(46, w * .16), .5), R = F.w / 2 + 16, r = F.h / 2 + 12, pts = Array.from({ length: 22 }, (_, i) => { const a = i * Math.PI / 11, k = i % 2 ? .86 : 1.22; return `${(Math.cos(a) * R * k).toFixed(1)},${(Math.sin(a) * r * k).toFixed(1)}`; }).join(" L");
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(-7)"><path d="M${pts}Z" fill="#ffe34a" stroke="#16122e" stroke-width="3" stroke-linejoin="round"/><text text-anchor="middle" font-family="Bangers, sans-serif" font-size="${F.fs}" fill="#ff3a2a" stroke="#fff" stroke-width="5" paint-order="stroke" letter-spacing="1">${F.L.map((l, i) => `<tspan x="0" y="${(-F.h / 2 + F.fs * (.9 + i * 1.08)).toFixed(1)}">${esc(l)}</tspan>`).join("")}</text></g>`;
}
// One picture. `n`: the number of its first word on the page; `tap`: the words can be tapped to change them.
function cmPanel(C, p, P, [bx, by, w, h], n, tap) {
  const id = `cmk${w | 0}x${h | 0}`, base = h * .965, unit = Math.min(h * .57, w * .68), at = {}, heads = [];
  // Whoever speaks first stands on the left, so the bubbles read in order and their tails don't cross.
  const first = P.words.filter(W => W.t === "say" && W.who !== "?").map(W => P.cast.find(c => c.r === W.who)?.x), mirror = first.length > 1 && first[0] > first[1];
  const cast = P.cast.map(c => {
    const x = (mirror ? 1 - c.x : c.x) * w, y = base - c.up * h;
    if (c.r === "@") { const s = unit * c.size * .8; return `<text x="${x.toFixed(1)}" y="${(y - s * .1).toFixed(1)}" font-size="${s.toFixed(1)}" text-anchor="middle"${c.tilt ? ` transform="rotate(${c.tilt} ${x.toFixed(1)} ${y.toFixed(1)})"` : ""}>${c.pic}</text>`; }
    const W = cmWho(C.cast[c.r], c.r), k = unit / 100 * c.size * (W.kind === "pets" ? 1.15 : 1); at[c.r] ||= [x, y - W.tall * k * .96]; heads.push([x, y - W.tall * k, 26 * k]);
    return `<ellipse cx="${x.toFixed(1)}" cy="${(base + 1).toFixed(1)}" rx="${(34 * k).toFixed(1)}" ry="${(5 * k).toFixed(1)}" fill="#000" opacity=".25"/><use href="#${cmFigure(W)}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${c.tilt}) scale(${(k * (c.flip || W.kind === "pets" && x > w * .55 ? -1 : 1)).toFixed(3)} ${k.toFixed(3)})"/>`;
  }).join("");
  const hit = (i, s) => `<g${tap ? ` data-cm="word:${n + i}" class="cmtap"` : ""}>${s}</g>`;
  let top = 7, out = "", sounds = "";
  P.words.forEach((W, i) => { const t = cmText(C, p, n + i); if (!t) return;
    if (W.t === "cap") { const F = cmFit(t, w - 26, h * .24, Math.min(17, w * .055)); out += hit(i, `<rect x="6" y="6" width="${(F.w + 18).toFixed(1)}" height="${(F.h + 8).toFixed(1)}" fill="#ffe98a" stroke="#16122e" stroke-width="2.4"/>${cmLines(F, 6 + (F.w + 18) / 2, 10)}`); top = F.h + 21; }
    if (W.t === "sfx") sounds += hit(i, cmSound(t, W.x * w, W.y * h, w)); });
  // The speech bubbles share the width, in the order they're said, each a little lower than the last.
  const says = P.words.map((W, i) => [W, i, cmText(C, p, n + i)]).filter(([W, , t]) => W.t === "say" && t), m = says.length, share = m === 1 ? w * .8 : w / m - 8, room = Math.max(h * .2, base - unit * .98 - top - 8);
  says.forEach(([W, i, t], j) => {
    const [tx, ty] = at[W.who] || [w * .5, null], F = cmFit(t, share - 26, room - (m > 1 ? (m - 1) * 5 : 0), Math.min(24, w * .075)), bw = Math.max(30, F.w + 20);
    const want = m === 1 ? tx : w * (j + .5) / m, x = Math.min(w - bw / 2 - 9, Math.max(bw / 2 + 9, want)); const over = heads.filter(([hx, , r]) => Math.abs(hx - x) < bw / 2 + r).map(H => H[1]);   // not over anybody's face
    out += hit(i, cmBubble(F, x, Math.max(top + j * 5, ty === null ? 0 : Math.min(ty - Math.min(34, h * .1), ...over.map(v => v - 8)) - F.h - 12), tx, ty, W.how));
  });
  return `<svg x="${bx}" y="${by}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${cmScene(p.at || P.place, w, h)}${cast}${sounds}${out}<rect x="1.5" y="1.5" width="${w - 3}" height="${h - 3}" fill="none" stroke="#16122e" stroke-width="4"/></svg>`;
}
function cmDraw(C, p, tap) {
  const T = CM_PAGE[p.k], L = CM_LAYOUT[T.lay]; let n = 0;
  return `<svg class="cmpage" viewBox="0 0 ${CM_W} ${CM_H}"><rect width="${CM_W}" height="${CM_H}" fill="#fff"/>${T.panels.map((P, i) => { const s = cmPanel(C, p, P, L[i], n, tap); n += P.words.length; return s; }).join("")}</svg>`;
}
// The cover, on the same 200 × 280 board as every book's (library.js's coverArt).
function cmCover(C) {
  const T = cmFit(C.name.toUpperCase(), 180, 76, 40, .45), [H, S, B] = ["H", "S", "B"].map(r => cmWho(C.cast[r], r)), put = (W, x, y, k) => `<use href="#${cmFigure(W)}" transform="translate(${x} ${y}) scale(${(k * 97 / Math.max(80, W.tall)).toFixed(3)})"/>`, n = save.comics.indexOf(C) + 1;
  return `<svg viewBox="0 0 200 280" width="100%" height="100%"><clipPath id="cmcv"><rect x="4" y="4" width="192" height="272" rx="4"/></clipPath><g clip-path="url(#cmcv)"><rect width="200" height="280" fill="${C.hue}"/>${Array.from({ length: 12 }, (_, i) => `<path d="M100,170 L${(100 + Math.cos(i * Math.PI / 6) * 260).toFixed(0)},${(170 + Math.sin(i * Math.PI / 6) * 260).toFixed(0)} L${(100 + Math.cos((i + .5) * Math.PI / 6) * 260).toFixed(0)},${(170 + Math.sin((i + .5) * Math.PI / 6) * 260).toFixed(0)}Z" fill="#fff" opacity=".28"/>`).join("")}
    ${put(B, 100, 226, 1.25)}${put(S, 154, 262, .8)}${put(H, 78, 268, 1.15)}</g>
    <text text-anchor="middle" font-family="Bangers, sans-serif" font-size="${T.fs}" fill="#fff" stroke="#16122e" stroke-width="7" stroke-linejoin="round" paint-order="stroke" letter-spacing=".5">${T.L.map((l, i) => `<tspan x="100" y="${(14 + T.fs * (.86 + i * 1.02)).toFixed(1)}">${esc(l)}</tspan>`).join("")}</text>
    ${n ? `<g transform="translate(25 255) rotate(-10)"><circle r="17" fill="#ffe34a" stroke="#16122e" stroke-width="2.5"/><text text-anchor="middle" y="5" font-family="Bangers, sans-serif" font-size="${n > 9 ? 13 : 16}" fill="#16122e">#${n}</text></g>` : ""}<rect x="2" y="2" width="196" height="276" rx="6" fill="none" stroke="#16122e" stroke-width="5"/></svg>`;
}

// --- Making one -----------------------------------------------------------------------------------------------------
// The page being tried out: shown big on the stage, not in the comic until Add is pressed. Only while adding pages.
let cmTry = null;
const cmTrying = C => C && cmTry && cmView === "add" ? cmTry : null, cmSpot = C => cmAt || C.pages.length;   // where it would go: after the page you're on, or at the end
const cmNow = () => save.comics.find(c => c.id === save.library.comic) || save.comics.at(-1);
const cmBook = C => ({ title: C.name, tag: C.name, hue: C.hue, comic: C, chapters: C.pages });
const cmOf = b => typeof b === "string" && b[0] === "c" ? save.comics.find(c => "c" + c.id === b) : undefined;
const cmRnd = L => L[Math.random() * L.length | 0];
const cmTitle = () => { const h = cmWho(cmNow()?.cast.H, "H").name; return cmRnd([() => `${h} and the ${cmRnd(["Custard", "Haunted", "Giggling", "Golden", "Exploding", "Invisible", "Upside-Down", "Cheesy"])} ${cmRnd(["Volcano", "Pants", "Castle", "Robot", "Moon", "Sandwich", "Dragon", "Egg"])}`, () => `The Amazing ${h}`, () => `${h} Saves the Day`, () => `The ${cmRnd(["Curse", "Secret", "Revenge", "Return"])} of the ${cmRnd(["Soggy Sock", "Purple Goo", "Giant Biscuit", "Ghostly Goose", "Midnight Moose"])}`])().slice(0, 40); };
function cmNew(pages = []) {
  const id = Math.max(Date.now(), ...save.comics.map(c => c.id + 1)), cast = {}; for (const r in CM_ROLES) { const W = cmWho(null, r); cast[r] = W.ref.endsWith(":0") ? null : W.ref; }
  const C = { id, name: "", cast, hue: CM_HUES[save.comics.length % CM_HUES.length], pages }; save.comics.push(C); save.library.comic = id; C.name = cmTitle(); cmAt = 0; cmTry = null; return C;
}
// A whole story by the dice: a start, something from the groups in between, and an end.
function cmSurprise() {
  const pages = Object.keys(CM_BEATS).filter(b => b !== "silly" && b !== "meet" && b !== "oops" || Math.random() < .5).map(b => ({ k: cmRnd(CM_BEATS[b][2])[0] }));
  const C = cmNew(pages); for (const r in CM_ROLES) { const all = cmEverybody(); if (all.length > 3) C.cast[r] = cmRnd(all.filter(x => !Object.values(C.cast).includes(x))) || C.cast[r]; }
  C.name = cmTitle(); cmAt = 0; store(); render(); toast("📖 A whole new comic! Change anything you like.", 2600);
}
const cmEverybody = () => Object.keys(CM_KINDS).flatMap(k => (save[k] || []).filter(x => x.id != null && x.pick).map(x => `${k}:${x.id}`));
const cmFace = ref => { const W = cmWho(ref, "H"), [x, y, w, h] = W.box; return `<svg viewBox="${W.kind === "people" ? "-32 -100 64 64" : `${x} ${y} ${w} ${h}`}" width="60" height="60"><use href="#${cmFigure(W)}"/></svg>`; };

function comicPanel() {
  const C = cmNow();
  if (!C) return `<p class="ptip">Make your own comic! Pick pages one at a time, choose who's in it, and change the words in the speech bubbles.</p><p class="ptip"><button class="big go" data-cm="new">✏️ Start a comic</button> <button class="big" data-cm="dice">🎲 Make one for me</button></p>`;
  cmAt = Math.min(cmAt, C.pages.length);
  const views = { add: "➕ Add pages", words: "💬 Words", cast: "🎭 Who's in it", mine: `📚 My comics` };
  return `<div class="cmhead"><b>${esc(C.name)}</b><button class="tbtn" data-cm="name" title="Change the title">✏️ Title</button><button class="big go" data-cm="read"${C.pages.length ? "" : " disabled"}>📖 Read it</button></div>
    <div class="cmviews">${Object.entries(views).map(([k, t]) => `<button class="tbtn${cmView === k ? " on" : ""}" data-cm="view:${k}">${t}</button>`).join("")}</div>${{ add: cmAddView, words: cmWordView, cast: cmCastView, mine: cmMineView }[cmView](C)}`;
}
const cmAddView = C => `<p class="ptip">${C.pages.length >= CM_MOST ? `That's ${CM_MOST} pages, which is as long as a comic can be.` : `What happens next? Tap a page to see it big, then press ➕ Add if you like it.`}</p><div class="cmbeats">${Object.entries(CM_BEATS).map(([k, [icon, name]]) => `<button class="tbtn${cmBeat === k ? " on" : ""}" data-cm="beat:${k}">${icon} ${name}</button>`).join("")}</div>
  <div class="cmpick">${CM_BEATS[cmBeat][2].map(([k, name]) => `<button data-cm="try:${k}"${cmTry === k ? ' class="on"' : ""}>${cmDraw(C, { k })}<span>${name}</span></button>`).join("")}</div>`;
function cmWordView(C) {
  const p = C.pages[cmAt - 1];
  if (!p) return `<p class="ptip">This is the cover. ${C.pages.length ? "Turn to a page with ▶ to change its words." : "Add a page first, then you can change its words."}</p>`;
  const icon = W => W.t === "cap" ? "📜" : W.t === "sfx" ? "💥" : W.who === "?" ? "💬" : CM_ROLES[W.who][0], who = W => W.t === "cap" ? "The story" : W.t === "sfx" ? "Sound" : W.who === "?" ? "Somebody" : cmWho(C.cast[W.who], W.who).name;
  return `<p class="ptip">Tap the words to write your own, or roll the dice for something else. You can tap a speech bubble in the picture too.</p>${cmWords(p).map((W, i) => `<div class="cmword"><span>${icon(W)} ${esc(who(W))}</span><button class="tbtn" data-cm="word:${i}">${esc(cmText(C, p, i)) || "<i>(nothing)</i>"}</button><button class="tbtn" data-cm="roll:${i}" title="Something else">🎲</button>${p.w?.[i] !== undefined ? `<button class="tbtn" data-cm="back:${i}" title="Back to how it was">↺</button>` : ""}</div>`).join("")}
    <h3>Where is it?</h3><div class="cmplaces"><button class="tbtn${p.at ? "" : " on"}" data-cm="at:">As it comes</button>${Object.entries(CM_PLACES).map(([k, n]) => `<button class="tbtn cmplace${p.at === k ? " on" : ""}" data-cm="at:${k}"><svg viewBox="0 0 84 54" width="84" height="54">${cmScene(k, 84, 54)}</svg>${n}</button>`).join("")}</div>`;
}
function cmCastView(C) {
  const all = Object.entries(CM_KINDS).map(([k, [icon, name]]) => [icon, name, (save[k] || []).filter(x => x.id != null && x.pick).map(x => `${k}:${x.id}`)]).filter(x => x[2].length), on = cmWho(C.cast[cmRole], cmRole).ref;
  return `<div class="cmroles">${Object.entries(CM_ROLES).map(([r, [icon, name]]) => { const W = cmWho(C.cast[r], r); return `<button class="tbtn${cmRole === r ? " on" : ""}" data-cm="role:${r}">${W.ref.endsWith(":0") ? `<svg viewBox="${W.box.join(" ")}" width="60" height="60"><use href="#${cmFigure(W)}"/></svg>` : cmFace(W.ref)}<span>${icon} ${name}<b>${esc(W.name)}</b></span></button>`; }).join("")}</div>
    <p class="ptip">Who's ${CM_ROLES[cmRole][1].toLowerCase()}? ${all.length ? "Anybody you've made can be in your comic." : "Make and save people, pets and monsters around town, and they can star in your comics."}</p>${all.map(([icon, name, L]) => `<h3>${icon} ${name}</h3><div class="cmfaces">${L.map(ref => `<button class="tbtn${ref === on ? " on" : ""}" data-cm="who:${ref}">${cmFace(ref)}<span>${esc(cmWho(ref, "H").name)}</span></button>`).join("")}</div>`).join("")}
    <h3>Cover colour</h3><div class="strow">${CM_HUES.map(h => `<button class="tbtn tsw${C.hue === h ? " on" : ""}" style="background:${h}" data-cm="hue:${h}" title="Cover colour"></button>`).join("")}</div>`;
}
const cmCard = (C, on) => `<div class="bkmine"><button class="bookcard${on ? " on" : ""}" data-read="c${C.id}" style="--h:${C.hue}"><span class="bcover">${cmCover(C)}</span><span class="bname">${esc(C.name)}</span><span class="bat">${C.pages.length} ${C.pages.length === 1 ? "page" : "pages"}</span></button>`;
const cmMineView = C => `<p class="ptip"><button class="big go" data-cm="new">✏️ Start a new comic</button> <button class="big" data-cm="dice">🎲 Make one for me</button></p><div class="books">${[...save.comics].reverse().map(c => `${cmCard(c, c === C)}<div class="cmcardb"><button class="tbtn" data-cm="edit:${c.id}">✏️ ${c === C ? "Making it now" : "Work on it"}</button><button class="tbtn" data-cm="bin:${c.id}" title="Throw it away">🗑️</button></div></div>`).join("")}</div>`;

// The stage while you're making one: the page you're on, big, on a desk, with buttons to turn, move and take out pages.
function drawComicDesk() {
  const C = cmNow(); if (C) cmAt = Math.min(cmAt, C.pages.length);
  $("stage").style.background = "#6b4226"; $("nametag").textContent = "";
  const t = cmTrying(C), p = t ? { k: t } : C?.pages[cmAt - 1], n = C?.pages.length || 0;
  $("librarypad").innerHTML = `<svg viewBox="0 0 560 480" width="560" height="480" class="cmdesk"><rect width="560" height="480" fill="#7a4c2c"/>${[70, 166, 250, 342, 424].map((y, i) => `<path d="M0,${y} H560" stroke="#5c3820" stroke-width="3"/><path d="M${60 + i * 90},${y + 26} q60,-12 130,2" stroke="#6a4226" stroke-width="3" fill="none"/>`).join("")}</svg>
    <div class="cmsheet${t ? " trying" : p ? "" : " cover"}">${p ? cmDraw(C, p, !t) : C ? cmCover(C) : `<svg viewBox="0 0 200 280"><rect x="2" y="2" width="196" height="276" rx="6" fill="#fff" stroke="#16122e" stroke-width="5"/><text x="100" y="130" text-anchor="middle" font-family="Bangers, sans-serif" font-size="30" fill="#b9b2d6">YOUR COMIC</text><text x="100" y="164" text-anchor="middle" font-family="Bangers, sans-serif" font-size="30" fill="#b9b2d6">GOES HERE</text></svg>`}</div>
    ${t ? `<div class="cmturn"><button data-cm="flip:-1" title="The one before">◀</button><button class="cmadd" data-cm="add:${t}"${n >= CM_MOST ? " disabled" : ""}>➕ Add as page ${cmSpot(C) + 1}</button><button data-cm="flip:1" title="The next one">▶</button><i></i><button data-cm="untry" title="Back to your comic">✕</button></div>` : C ? `<div class="cmturn"><button data-cm="go:-1"${cmAt ? "" : " disabled"} title="Back a page">◀</button><b>${cmAt ? `Page ${cmAt} of ${n}` : "The cover"}</b><button data-cm="go:1"${cmAt < n ? "" : " disabled"} title="On a page">▶</button>${p ? `<i></i><button data-cm="move:-1"${cmAt > 1 ? "" : " disabled"} title="Move this page earlier">⏪</button><button data-cm="move:1"${cmAt < n ? "" : " disabled"} title="Move this page later">⏩</button><button data-cm="out" title="Take this page out">🗑️</button>` : ""}</div>` : ""}`;
}
// On a phone the stage is above the pages: bring it back into view, or the page you tapped would be out of sight.
const showStage = () => { if ($("stage").getBoundingClientRect().top < 0) $("stage").scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); };
function comicClick(e) {
  const el = e.target.closest("[data-cm]"); if (!el || el.disabled) return false;
  const i = el.dataset.cm.indexOf(":"), a = i < 0 ? el.dataset.cm : el.dataset.cm.slice(0, i), v = i < 0 ? "" : el.dataset.cm.slice(i + 1), C = cmNow(), p = C?.pages[cmAt - 1], done = () => { store(); render(); return true; };
  if (a === "new") { cmNew(); cmView = "add"; cmBeat = "start"; return done(); }
  if (a === "dice") { cmSurprise(); return true; }
  if (!C) return true;
  if (!["try", "flip"].includes(a)) cmTry = null;
  if (a === "try") { cmTry = v; showStage(); } else if (a === "flip") { const L = CM_BEATS[cmBeat][2].map(x => x[0]); cmTry = L[(L.indexOf(cmTry) + +v + L.length) % L.length]; }
  else if (a === "view") cmView = v; else if (a === "beat") cmBeat = v; else if (a === "role") cmRole = v;
  else if (a === "go") cmAt += +v;
  else if (a === "read") { openBook("c" + C.id); return true; }
  else if (a === "add") { if (C.pages.length >= CM_MOST) return true; const at = cmSpot(C); C.pages.splice(at, 0, { k: v }); cmAt = at + 1; tune([[523, .6], [784, 1]], .07, "triangle", .06); }
  else if (a === "move" && p) { const to = cmAt - 1 + +v; C.pages.splice(cmAt - 1, 1); C.pages.splice(to, 0, p); cmAt = to + 1; }
  else if (a === "out" && p) { C.pages.splice(cmAt - 1, 1); cmAt = Math.min(cmAt, C.pages.length); }
  else if (a === "hue") C.hue = v;
  else if (a === "who") C.cast[cmRole] = v;
  else if (a === "at" && p) { if (v) p.at = v; else delete p.at; }
  else if (a === "back" && p) delete p.w[v];
  else if (a === "roll" && p) { const W = cmWords(p)[v], L = CM_LINES[W.t === "say" ? W.how : W.t], was = cmText(C, p, v); let t; do t = cmRnd(L); while (t === was); (p.w ||= {})[v] = t; }
  else if (a === "word" && p) { const W = cmWords(p)[v], L = CM_LINES[W.t === "say" ? W.how : W.t]; ask(W.t === "cap" ? "What happens?" : W.t === "sfx" ? "What's the sound?" : "What do they say?", "Done", "Cancel", cmText(C, p, v), W.t === "sfx" ? 20 : CM_WORDS, () => cmRnd(L)).then(t => { if (t === null) return; (p.w ||= {})[v] = t.trim(); store(); render(); }); return true; }
  else if (a === "name") { ask("What's your comic called?", "Done", "Cancel", C.name, 40, cmTitle).then(t => { if (t?.trim()) { C.name = t.trim(); store(); render(); } }); return true; }
  else if (a === "edit") { save.library.comic = +v; cmAt = 0; cmView = "add"; }
  else if (a === "bin") { const x = save.comics.find(c => c.id === +v); ask(`Throw away “${x.name}” for good?`, "🗑️ Yes", "Keep it").then(yes => { if (!yes) return; save.comics = save.comics.filter(c => c !== x); cmAt = 0; store(); render(); }); return true; }
  return done();
}

// --- Reading one: library.js's #bookbox, a page at a time from the cover. ---
function comicOpen(b) {
  const C = cmOf(b), d = bookDialog(); save.library.book = b; reading = { b, c: 0 };
  d.style.setProperty("--h", C.hue); d.classList.remove("contents");
  d.innerHTML = `<div class="bktop"><b>${esc(C.name)}</b><span><button class="big" data-padclose title="Close the comic">✕</button></span></div><div class="bkpage cmread" id="cmread" tabindex="-1"></div>
    <div class="bkfoot"><button class="big" data-turn="-1">◀ Back</button><span id="bkat"></span><button class="big go" data-turn="1">Next ▶</button></div>`;
  if (!d.open) d.showModal(); comicShow(0);
}
function comicShow(c) {
  const C = cmOf(reading.b), n = C.pages.length; reading.c = c; $("cmread").innerHTML = c ? cmDraw(C, C.pages[c - 1]) : cmCover(C); $("cmread").classList.toggle("cover", !c);
  $("bkat").textContent = c ? `${c} of ${n}` : "";
  const [prev, next] = $("bookbox").querySelectorAll(".bkfoot button"); prev.disabled = !c; next.textContent = c >= n ? "✔ The end" : c ? "Next ▶" : "Open it ▶"; tune([[330 + c % 5 * 30, .4]], .05, "triangle", .04);
}
function comicTurn(step) { const c = reading.c + step; if (c > cmOf(reading.b).pages.length) return $("bookbox").close(); if (c >= 0) comicShow(c); }
// A page that's gone from a newer version, or a comic that arrived half made.
for (const C of save.comics) { C.pages = (C.pages || []).filter(p => CM_PAGE[p.k]); C.cast ||= {}; C.hue ||= CM_HUES[0]; C.name ||= "My comic"; }
