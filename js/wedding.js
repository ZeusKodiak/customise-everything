// The Wedding Chapel, area "Wedding": pick two saved characters (people, pets, trolls, aliens or droids) and marry them.
// save.wedding = { pick: ["pid:…", "petid:…"] (the two chosen, in order), album: [past weddings, newest first] }.
// An album page keeps the couple's names and looks as they were, so it stays even if one is removed later.
save.wedding = save.wedding || { pick: [], album: [] };
save.wedding.outfit = save.wedding.outfit || {};   // wedding clothes for people, by "pid:…": { head, body, held }
// The album keeps one page per couple (marrying them again replaces their page) and only the newest ALBUM_MAX pages.
const ALBUM_MAX = 12;
// Who a page is for, the same whichever way round they stood. Pages from before ids were kept use names and looks.
const sideKey = s => s.id != null ? `${s.k}:${s.id}` : `${s.k}:${s.name}:${JSON.stringify(s.pick)}`;
const coupleKey = w => [sideKey(w.a), sideKey(w.b)].sort().join("|");
function tidyAlbum() {
  const seen = new Set();
  save.wedding.album = (save.wedding.album || []).filter(w => !seen.has(coupleKey(w)) && seen.add(coupleKey(w))).slice(0, ALBUM_MAX);
}
tidyAlbum();

const WED_KINDS = { pid: ["person", () => save.people], petid: ["pet", () => save.pets], monid: ["troll", () => save.monsters],
  alienid: ["alien", () => save.aliens || []], droidid: ["droid", () => save.droids || []], oldid: ["resident", () => save.oldies || []] };
const SUIT_KINDS = ["pid", "petid", "monid"];   // who the Rocket Ship, the moon and the Black Hole take (the dice there)
const anyoneMade = () => Object.values(WED_KINDS).reduce((n, [, list]) => n + list().length, 0);   // how many characters are saved
function partnerOf(key) {
  const [k, id] = (key || "").split(":"), one = WED_KINDS[k]?.[1]().find(s => s.id === +id);
  return one ? { k, one } : null;
}
const couple = () => save.wedding.pick.map(partnerOf).filter(Boolean);

// Wedding clothes, for people only. They are laid onto personArt's drawing (600 × 720 board):
// the back of the veil just after <defs>, the dress or suit just before the arms (so the arms stay in front),
// suit sleeves and the flowers just before the hands, and the headwear at the very end.
const WED_FIT = {
  head: { none: "Own hat", veil: "Veil", tophat: "Top hat", flowers: "Flower crown", tiara: "Tiara" },
  body: { none: "Own clothes", dress: "Wedding dress", suit: "Black suit", whitesuit: "White suit" },
  held: { none: "Nothing", bouquet: "Bouquet", rose: "Rose" },
};
const WED_TAB = { head: "Head", body: "Outfit", held: "Holding" };
const fitOf = key => ({ head: "none", body: "none", held: "none", ...(save.wedding.outfit || {})[key] });
const flower = (x, y, r, c) => [0, 72, 144, 216, 288].map(a => `<circle cx="${(x + Math.cos(a * Math.PI / 180) * r).toFixed(1)}" cy="${(y + Math.sin(a * Math.PI / 180) * r).toFixed(1)}" r="${r * .85}" fill="${c}" stroke="${shade(c, .8)}" stroke-width="1.5"/>`).join("") + `<circle cx="${x}" cy="${y}" r="${r * .55}" fill="#ffd54a"/>`;
function wedArt(pick, fit = {}, viewBox) {
  const q = { ...pick };
  if (fit.head && fit.head !== "none") q.hat = "none";
  if (fit.head === "tophat") q.hairfit = "tophat";
  if (fit.held && fit.held !== "none") q.held = "none";
  if (fit.body === "dress") q.sleeves = "none";
  if (fit.body && fit.body !== "none") q.legs = "long";   // no skirt sticking out from under it
  if (fit.head && fit.head !== "none") q.helm = "none";   // wedding clothes go on instead of armour
  if (fit.body && fit.body !== "none") q.chest = q.greaves = "none";
  if (fit.held && fit.held !== "none") q.weapon = q.cshield = "none";
  let s = personArt(q, viewBox);
  const skin = PC.skin[q.skin] || PC.skin[1];
  const put = (at, add, before = true) => { const i = s.indexOf(at); if (i >= 0 && add) s = s.slice(0, before ? i : i + at.length) + add + s.slice(before ? i : i + at.length); };
  const suit = (c, trim, tie) => `<rect x="230" y="494" width="140" height="44" rx="14" fill="${c}"/>` + both(`<rect x="232" y="494" width="62" height="156" rx="20" fill="${c}" stroke="${shade(c, .7)}" stroke-width="3"/>`) +
    `<path d="M204,374 Q204,344 236,340 L364,340 Q396,344 396,374 L390,512 L210,512Z" fill="${c}" stroke="${shade(c, .7)}" stroke-width="3"/>
     <path d="M270,341 L330,341 L300,452Z" fill="${trim}"/>` + both(`<path d="M268,341 L300,452 L250,396 L262,380 L250,366Z" fill="${shade(c, .82)}" stroke="${shade(c, .65)}" stroke-width="2"/>`) +
    `<path d="M300,358 L276,344 L276,374Z M300,358 L324,344 L324,374Z" fill="${tie}"/><circle cx="300" cy="358" r="7" fill="${shade(tie, .8)}"/>
     <circle cx="300" cy="470" r="5" fill="${shade(c, .6)}"/><circle cx="300" cy="494" r="5" fill="${shade(c, .6)}"/>${flower(356, 392, 7, "#ff8fb8")}`;
  const body = {
    dress: `<path d="M238,336 L362,336 L362,372 L238,372Z" fill="${skin}"/>
      <path d="M220,490 L380,490 L444,662 Q300,694 156,662Z" fill="#fdfcff" stroke="#c9cbe0" stroke-width="3"/>
      <path d="M262,500 L226,670 M300,500 L300,680 M338,500 L374,670" stroke="#e4e6f2" stroke-width="4"/>
      <path d="M160,656 Q300,690 440,656" stroke="#ffd1e3" stroke-width="7" fill="none"/>
      <path d="M206,378 Q206,350 234,348 Q300,382 366,348 Q394,350 394,378 L388,500 L212,500Z" fill="#fdfcff" stroke="#c9cbe0" stroke-width="3"/>
      <rect x="212" y="482" width="176" height="18" rx="7" fill="#ffd1e3" stroke="#f2a8c4" stroke-width="2"/>${flower(300, 491, 9, "#ff8fb8")}
      ${[[250, 420], [350, 420], [300, 440], [270, 580], [330, 600], [220, 620], [380, 620]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="#e8d9ff"/>`).join("")}`,
    suit: suit("#25262e", "#fff", "#25262e"),
    whitesuit: suit("#f4f4f6", "#ffd1e3", "#e8457a"),
  }[fit.body];
  const sleeve = c => both(`<path d="M224,364 L198,478" stroke="${shade(c, .7)}" stroke-width="56" stroke-linecap="round"/><path d="M224,364 L198,478" stroke="${c}" stroke-width="50" stroke-linecap="round"/><path d="M190,470 L212,474" stroke="#fff" stroke-width="10" stroke-linecap="round"/>`);
  const sleeves = { suit: sleeve("#25262e"), whitesuit: sleeve("#f4f4f6") }[fit.body] || "";
  const held = {
    bouquet: `<path d="M396,520 L412,450 M404,522 L414,452 M412,520 L418,454" stroke="#4f9a3e" stroke-width="5"/>
      ${[[396, 446, "#fff"], [428, 446, "#ff8fb8"], [412, 424, "#ffd1e3"], [386, 420, "#ff8fb8"], [438, 420, "#fff"], [412, 398, "#ff6b8a"]].map(([x, y, c]) => flower(x, y, 11, c)).join("")}
      <path d="M396,500 L428,500 L420,516 L404,516Z" fill="#ff8fb8"/>`,
    rose: `<path d="M402,530 Q414,470 420,410" stroke="#4f9a3e" stroke-width="6" fill="none"/><path d="M414,470 q18,-6 20,8 q-14,4 -20,-8Z" fill="#4f9a3e"/>
      <circle cx="421" cy="400" r="17" fill="#d6304a" stroke="#9a1f33" stroke-width="2.5"/><path d="M412,398 q9,-12 18,0 q-9,8 -18,0Z" fill="#9a1f33"/>`,
  }[fit.held] || "";
  const head = {
    veil: `<path d="M206,148 Q300,92 394,148" stroke="#fff" stroke-width="12" fill="none" stroke-linecap="round"/>
      ${[0, 1, 2, 3, 4, 5, 6].map(i => { const t = i / 6, x = 206 + 188 * t, y = 148 - 4 * 56 * t * (1 - t) * 1.0; return `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="7" fill="#f6f0ff" stroke="#c9cbe0" stroke-width="1.5"/>`; }).join("")}
      ${flower(214, 148, 12, "#ffd1e3")}${flower(386, 148, 12, "#ffd1e3")}`,
    tophat: `<rect x="228" y="8" width="144" height="120" rx="8" fill="#1d1d24" stroke="#000" stroke-width="3"/><rect x="228" y="96" width="144" height="22" fill="#fff"/>
      <ellipse cx="300" cy="130" rx="130" ry="20" fill="#1d1d24" stroke="#000" stroke-width="3"/><rect x="242" y="18" width="14" height="70" rx="7" fill="#fff" opacity=".15"/>`,
    flowers: `<path d="M196,172 Q300,80 404,172" stroke="#4f9a3e" stroke-width="8" fill="none"/>` +
      [[200, 168], [226, 134], [262, 112], [300, 104], [338, 112], [374, 134], [400, 168]].map(([x, y], i) => flower(x, y, 13, ["#ff8fb8", "#fff", "#ffb877", "#ff6b8a", "#ffb877", "#fff", "#ff8fb8"][i])).join(""),
    tiara: `<path d="M226,134 Q300,108 374,134 L366,104 L344,118 L322,80 L300,104 L278,80 L256,118 L234,104Z" fill="#e6e9f2" stroke="#8c94a8" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="300" cy="112" r="10" fill="#ff5c8a" stroke="#b52c58" stroke-width="2"/><circle cx="278" cy="92" r="5" fill="#7ec8f2"/><circle cx="322" cy="92" r="5" fill="#7ec8f2"/>
      <circle cx="244" cy="116" r="4" fill="#fff"/><circle cx="356" cy="116" r="4" fill="#fff"/>`,
  }[fit.head] || "";
  if (fit.head === "veil") put("</defs>", `<path d="M204,150 Q176,400 136,640 Q300,668 464,640 Q424,400 396,150Z" fill="#fff" opacity=".6" stroke="#dfe2f0" stroke-width="3"/>`, false);
  put('<path d="M224,364 L198,492"', body);
  put('<circle cx="197" cy="500" r="25"', sleeves + held);
  put('<g class="pfront">', head);
  return s;
}

// Pets and trolls can wear a veil and a bow tie. They are laid into the animal's or troll's own <svg>:
// the veil's see-through back behind everything, its band of pearls and the bow tie in front.
const PET_FIT = { head: { none: "No veil", veil: "Veil" }, body: { none: "No bow tie", bowtie: "Bow tie" } };
const bowTie = (x, y, w, c = "#25262e") => `<path d="M${x},${y} L${x - w / 2},${y - w * .3} L${x - w / 2},${y + w * .3}Z M${x},${y} L${x + w / 2},${y - w * .3} L${x + w / 2},${y + w * .3}Z" fill="${c}" stroke="#000" stroke-width="${w / 18}" stroke-linejoin="round"/><circle cx="${x}" cy="${y}" r="${w * .12}" fill="${shade(c, .7)}" stroke="#000" stroke-width="${w / 24}"/>`;
const pearls = (d, pts, r) => `<path d="${d}" stroke="#fff" stroke-width="${r * 1.6}" fill="none" stroke-linecap="round"/>` + pts.map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="#f6f0ff" stroke="#c9cbe0" stroke-width="${r / 5}"/>`).join("");
const quadPts = (a, c, b, n = 5) => Array.from({ length: n }, (_, i) => { const t = i / (n - 1), u = 1 - t; return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]; });
// Where to put them on each animal: worked out from its eye (the first one drawn), with PET_SPOT moving them for
// animals whose head sits differently: [veil dx, dy, bow dx, dy] added to the usual places.
const PET_SPOT = { bunny: [0, 0, -6, 14], koala: [0, 0, 4, 14], panda: [0, 0, 0, 16], elephant: [0, 0, -6, 20], cow: [0, 0, 0, 8], pig: [0, 0, 0, 16],
  monkey: [0, 0, 4, 16], beaver: [0, 0, 0, 16], lion: [0, 0, 0, 16], tiger: [0, 0, 0, 16], hog: [0, 0, 0, 6], caterpillar: [0, 0, 0, 6],
  sheep: [0, 0, 0, 10], frog: [0, 0, 12, 30], owl: [0, 0, 18, 24], octopus: [0, 0, 12, 22] };
function dressPet(html, name, fit = {}) {
  const m = html.match(/<ellipse cx="([\d.]+)" cy="([\d.]+)" rx="([\d.]+)"[^>]*fill="#1d1b26"/), [ex, ey] = m ? [+m[1], +m[2]] : [150, 80];
  const [vx, vy, bx, by] = PET_SPOT[name] || [0, 0, 0, 0], hx = ex - 4 + vx, hy = ey - 14 + vy;
  const a = [hx - 14, hy + 6], c = [hx - 2, hy - 14], b = [hx + 12, hy + 2];
  const back = fit.head === "veil" ? `<path d="M${a[0] + 4},${a[1] - 6} Q${hx - 46},${hy - 4} ${hx - 58},${hy + 52} L${hx - 26},${hy + 58} Q${hx - 22},${hy + 18} ${b[0] - 6},${b[1] - 8}Z" fill="#fff" opacity=".7" stroke="#dfe2f0" stroke-width="1.5"/>` : "";
  const front = (fit.head === "veil" ? pearls(`M${a} Q${c} ${b}`, quadPts(a, c, b), 3) + `<g transform="translate(${c[0]} ${c[1] - 2})">${flower(0, 0, 4, "#ffb3cd")}</g>` : "") +
    (fit.body === "bowtie" ? bowTie(ex - 14 + bx, ey + 26 + by, 22) : "");
  if (!back && !front) return html;
  return html.replace(/(<svg[^>]*>(?:<defs>.*?<\/defs>)?<g[^>]*>)/, (s0) => s0 + back).replace(/<\/g><\/svg>/, front + "</g></svg>");
}
function dressTroll(html, p, fit = {}) {
  const [bw, bh] = M_BODY[p.mbody] || M_BODY.A, bottom = M_GROUND - (M_LEGH[p.mlegs] || 120) + 22, top = bottom - bh, L = M_MID - bw / 2, R = M_MID + bw / 2;
  const a = [M_MID - bw * .36, top + bh * .16], c = [M_MID, top - bh * .13], b = [M_MID + bw * .36, top + bh * .16];
  const back = fit.head === "veil" ? `<path d="M${a} Q${L - 34},${top + bh * .5} ${L - 26},${bottom + 14} L${R + 26},${bottom + 14} Q${R + 34},${top + bh * .5} ${b} Q${c} ${a}Z" fill="#fff" opacity=".6" stroke="#dfe2f0" stroke-width="3"/>` : "";
  const front = (fit.head === "veil" ? pearls(`M${a} Q${c} ${b}`, quadPts(a, c, b, 7), 7) + flower(M_MID, top - 2, 9, "#ffb3cd") : "") +
    (fit.body === "bowtie" ? bowTie(M_MID, bottom - 4, Math.max(56, bw * .32)) : "");
  if (!back && !front) return html;
  return html.replace(/(<svg[^>]*>)/, s0 => s0 + back).replace(/<\/svg>(?![\s\S]*<\/svg>)/, front + "</svg>");
}

// A pet's or troll's picture (any html holding its <svg>) in its veil and bow tie.
const dressed = (k, pick, fit, html) => k === "petid" ? dressPet(html, pick.pet, fit) : k === "monid" ? dressTroll(html, pick, fit) : k === "pid" ? html : dressFolk(html, k, pick, fit);   // dressFolk: droid.js

// A character standing on the chapel floor with their feet at (x, feet); pets on the right turn to face the middle.
const WED_FEET = 452, WED_X = [178, 382];
function partnerHTML({ k, one }, side) {
  const x = WED_X[side];
  if (k === "pid") return `<div class="partner p${side}" style="left:${x - 150}px;top:${WED_FEET - 345}px;width:300px;height:360px">` +
    `<div class="pbody"><div style="width:600px;height:720px;transform:scale(.5);transform-origin:0 0">${wedArt(one.pick, fitOf(`pid:${one.id}`))}</div></div></div>`;
  const z = .58, inner = dressed(k, one.pick, fitOf(`${k}:${one.id}`), stageOf(k, one.pick)), flip = k === "petid" && side ? "transform:scaleX(-1);transform-origin:200px 0;" : "";
  return `<div class="partner p${side}" style="left:${x - 200 * z}px;top:${WED_FEET - 690 * z}px;width:${400 * z}px;height:${720 * z}px">` +
    `<div class="pbody"><div style="position:absolute;width:400px;height:720px;transform:scale(${z});transform-origin:0 0"><div style="position:absolute;inset:0;${flip}">${inner}</div></div></div></div>`;
}

// The chapel inside: cream walls, two stained-glass windows, a flower arch with a bell, a red carpet and pews.
const CHAPEL_ART = (() => {
  const glass = (x) => { const panes = ["#ff6b8a", "#ffd54a", "#7ec8f2", "#a78bfa", "#6cc04a", "#ff9a3c"];
    return `<path d="M${x - 40},250 V120 A40,40 0 0 1 ${x + 40},120 V250Z" fill="#2a2550"/>` +
      bits(6, i => `<path d="M${x - 34 + (i % 2) * 34},${130 + Math.floor(i / 2) * 40} h34 v38 h-34Z" fill="${panes[i]}" opacity=".9"/>`) +
      `<path d="M${x - 34},128 A34,34 0 0 1 ${x + 34},128Z" fill="#ff6b8a"/><circle cx="${x}" cy="118" r="10" fill="#ffd54a"/>` +
      `<path d="M${x - 40},250 V120 A40,40 0 0 1 ${x + 40},120 V250Z M${x},92 V250 M${x - 40},170 h80 M${x - 40},210 h80" fill="none" stroke="#2a2550" stroke-width="4"/>`; };
  const flowers = bits(17, i => { const a = Math.PI * (1 - i / 16), x = 280 + Math.cos(a) * 150, y = 250 - Math.sin(a) * 170;
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${i % 2 ? 14 : 17}" fill="${["#ff8fb8", "#fff", "#ffd1e3"][i % 3]}" stroke="#d45a8a" stroke-width="2"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" fill="#ffd54a"/>`; });
  const pew = (x, y, w) => `<rect x="${x}" y="${y}" width="${w}" height="16" rx="4" fill="#9a6a3e" stroke="#5a3a1e" stroke-width="3"/><rect x="${x}" y="${y + 16}" width="${w}" height="26" fill="#7a4f2c" stroke="#5a3a1e" stroke-width="3"/>`;
  return `<rect width="560" height="480" fill="#fbf3e6"/><rect width="560" height="40" fill="#f2e2c8"/>
    ${bits(8, i => `<path d="M${i * 80},40 V400" stroke="#efe0c6" stroke-width="3"/>`)}
    ${glass(70)}${glass(490)}
    <path d="M130,400 V250 A150,170 0 0 1 430,250 V400" fill="none" stroke="#7ab36a" stroke-width="10"/>${flowers}
    <path d="M280,62 q-22,0 -24,30 h48 q-2,-30 -24,-30Z" fill="#ffd54a" stroke="#c99a1f" stroke-width="3"/><circle cx="280" cy="96" r="6" fill="#c99a1f"/>
    <rect y="400" width="560" height="80" fill="#e8d6b8"/><path d="M220,400 L340,400 L420,480 L140,480Z" fill="#c8323e"/><path d="M228,400 L332,400 L404,480 L156,480Z" fill="none" stroke="#ffd54a" stroke-width="3"/>
    ${pew(-10, 420, 120)}${pew(450, 420, 120)}`;
})();
const CHAPEL_BG = `url('data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 480" width="560" height="480">${CHAPEL_ART}</svg>`)}') center / cover no-repeat`;

function drawChapel() {
  const C = couple();
  $("stage").style.background = CHAPEL_BG;
  $("nametag").textContent = C.length === 2 ? `${C[0].one.name} & ${C[1].one.name}` : "Wedding Chapel";
  $("chapel").classList.remove("wedding");   // the walk in plays only when a wedding starts
  $("chapel").innerHTML = C.map(partnerHTML).join("") + (C.length < 2 ? `<div class="wempty" style="left:${WED_X[C.length] - 50}px">?</div>` : "") + `<div id="wedfx"></div>`;
}

// The ceremony: they walk in to the wedding march, each says "I do!", the rings and a big heart appear,
// then "Just married!" with bells and confetti, and the wedding goes in the album.
let wedTimers = [];
function stopWedding() { wedTimers.forEach(clearTimeout); wedTimers = []; const fx = $("wedfx"); if (fx) fx.innerHTML = ""; }
function marry() {
  const C = couple(); if (C.length < 2) return;
  stopWedding(); draw();
  $("chapel").classList.remove("wedding"); void $("chapel").offsetWidth; $("chapel").classList.add("wedding");
  const conf = bits(40, i => `<i class="wconf" style="left:${(rnd(i) * 100).toFixed(1)}%;background:${["#ff6b8a", "#ffd54a", "#7ec8f2", "#a78bfa", "#6cc04a", "#fff"][i % 6]};animation-delay:${(7.6 + rnd(i + 3) * 1.5).toFixed(2)}s"></i>`);
  const hearts = bits(10, i => `<i class="wheart" style="left:${(20 + rnd(i) * 60).toFixed(1)}%;animation-delay:${(7.9 + rnd(i + 8) * 3).toFixed(2)}s">${["❤️", "💖", "💕"][i % 3]}</i>`);
  $("wedfx").innerHTML = `<div class="wsay w0">I do!</div><div class="wsay w1">I do!</div><div class="wrings">💍</div><div class="wbigheart">💖</div>` +
    `<div class="wkiss">💋</div><div class="wkisstext">Mwah!</div>` +
    `<div class="wbanner">Just married!</div><div class="wbell l">🔔</div><div class="wbell r">🔔</div>` + conf + hearts;
  weddingMarch();
  wedTimers.push(setTimeout(kissSound, 6700), setTimeout(() => { bellSound(); addToAlbum(C); }, 7600));
}
function addToAlbum(C) {
  const page = p => ({ k: p.k, id: p.one.id, name: p.one.name, pick: { ...p.one.pick }, fit: fitOf(`${p.k}:${p.one.id}`) });
  const w = { a: page(C[0]), b: page(C[1]), when: new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) };
  // A couple married again gets a fresh page at the front instead of a second one.
  save.wedding.album = save.wedding.album.filter(o => coupleKey(o) !== coupleKey(w));
  save.wedding.album.unshift(w);
  tidyAlbum();
  store();
  toast(`💍 ${C[0].one.name} and ${C[1].one.name} are married!`, 2600);
}

// Music: the start of the wedding march, then wedding bells.
function tune(notes, beat, type = "triangle", vol = .09) {
  if (location.search.includes("check")) return;
  try {
    const ac = spellSound.ac = spellSound.ac || new AudioContext(); let t = ac.currentTime + .05;
    for (const [f, d] of notes) {
      if (f) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f; o.connect(g); g.connect(ac.destination);
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + d * beat * .95); o.start(t); o.stop(t + d * beat); }
      t += d * beat;
    }
  } catch (e) {}
}
const weddingMarch = () => tune([[262, 1], [349, 1.5], [349, .5], [349, 2], [262, 1], [392, 1.5], [330, .5], [349, 2]], .5);
const kissSound = () => tune([[600, .3], [900, .5]], .25, "sine", .06);
const bellSound = () => tune([[1047, .5], [880, .5], [784, .5], [659, 1], [1047, .5], [880, .5], [784, .5], [659, 1]], .3, "sine", .07);

// The two tabs: choosing the couple, and the album.
function couplePanel() {
  const chosen = save.wedding.pick, C = couple();
  const cards = (list, k, word) => list.map(s => { const key = `${k}:${s.id}`, n = chosen.indexOf(key);
    return `<button class="card${n >= 0 ? " on" : ""}" data-wed="${key}">${cardPic(word, s.pick)}<div class="nm">${esc(s.name)}</div>${n >= 0 ? `<span class="wnum">${n + 1}</span>` : ""}</button>`; }).join("");
  const part = (title, k) => { const [word, list] = WED_KINDS[k]; return list().length ? `<h3>${title}</h3><div class="gallery">${cards(list(), k, word)}</div>` : ""; };
  const any = anyoneMade();
  if (any < 2) return `<div class="empty">Save at least two people, pets or trolls first, then come back and marry them!</div>`;
  return `<div class="brow"><button class="big go${C.length < 2 ? " off" : ""}" data-marry>💒 ${C.length < 2 ? "Get married!" : `Marry ${esc(C[0].one.name)} and ${esc(C[1].one.name)}!`}</button></div>` +
    `<p class="ptip">Who's getting married? Tap two of them. Anyone can marry anyone, even a troll!</p>` +
    part("People", "pid") + part("Pets", "petid") + part("Trolls", "monid") + part("Aliens", "alienid") + part("Droids", "droidid") + part("Old people", "oldid");
}
const albumPic = s => s.k === "pid" ? `<div class="pic" style="background:${BACKDROPS.People}"><div>${wedArt(s.pick, s.fit)}</div></div>` : dressed(s.k, s.pick, s.fit || {}, cardPic(WED_KINDS[s.k][0], s.pick));
// The Outfits tab: for each of the couple, a row of buttons per part, each showing them in it.
// People choose from WED_FIT; pets and trolls from PET_FIT (a veil and a bow tie).
const FIT_VIEW = { head: "150 -10 300 300", body: "110 300 380 400", held: "300 330 200 220" };
function outfitPanel() {
  if (!couple().length) return `<div class="empty">Pick who's getting married in the Couple tab first.</div>`;
  return `<p class="ptip">Dress them up for the big day!</p>` + couple().map(({ k, one }) => {
    const key = `${k}:${one.id}`, fit = fitOf(key);
    if (k !== "pid") return `<h3>${esc(one.name)}</h3>` + Object.keys(PET_FIT).map(part => `<div class="wfitrow"><span>${part === "head" ? "Veil" : "Bow tie"}</span><div class="wopts">` +
      Object.entries(PET_FIT[part]).map(([v, name]) => `<button class="opt${fit[part] === v ? " on" : ""}" data-fit="${key}|${part}|${v}" title="${name}"><span class="pthumb wpet">${dressed(k, one.pick, { ...fit, [part]: v }, k === "petid" ? petMini(one.pick) : k === "monid" ? monsterMini(one.pick) : folkMini(k, one.pick))}</span></button>`).join("") + `</div></div>`).join("");
    return `<h3>${esc(one.name)}</h3>` + Object.keys(WED_FIT).map(part => `<div class="wfitrow"><span>${WED_TAB[part]}</span><div class="wopts">` +
      Object.entries(WED_FIT[part]).map(([v, name]) => `<button class="opt${fit[part] === v ? " on" : ""}" data-fit="${key}|${part}|${v}" title="${name}"><span class="pthumb">${wedArt(one.pick, { ...fit, [part]: v }, FIT_VIEW[part]).replace('width="600" height="720" style="position:absolute;left:0;top:0;overflow:visible"', 'width="100%" height="100%"')}</span></button>`).join("") + `</div></div>`).join("");
  }).join("");
}
function albumPanel() {
  const A = save.wedding.album;
  if (!A.length) return `<div class="empty">No weddings yet. Pick a couple in the Couple tab and press Get married!</div>`;
  return `<h3>Wedding album</h3><p class="ptip">One page for each couple. The album keeps the ${ALBUM_MAX} newest weddings.</p><div class="walbum">` + A.map((w, i) => `<div class="wpage"><div class="card wside">${albumPic(w.a)}</div><div class="wring">💍</div><div class="card wside">${albumPic(w.b)}</div>` +
    `<div class="wnames">${esc(w.a.name)} & ${esc(w.b.name)}</div><div class="wwhen">${esc(w.when)}</div><span class="x" data-unwed="${i}" title="Take out of the album">✕</span></div>`).join("") + `</div>`;
}
async function chapelClick(e) {
  const f = e.target.closest("[data-fit]"), c = e.target.closest("[data-wed]"), m = e.target.closest("[data-marry]"), x = e.target.closest("[data-unwed]");
  if (f) {
    const [key, part, v] = f.dataset.fit.split("|");
    (save.wedding.outfit ||= {})[key] = { ...fitOf(key), [part]: v }; store(); render(); return true;
  }
  if (c) {
    const P = save.wedding.pick, key = c.dataset.wed, i = P.indexOf(key);
    if (i >= 0) P.splice(i, 1); else { P.push(key); if (P.length > 2) P.shift(); }   // tap again to unpick; a third pick replaces the first
    store(); render(); return true;
  }
  if (m) { if (couple().length === 2) marry(); else toast("Tap two characters to marry first"); return true; }
  if (x) {
    const w = save.wedding.album[+x.dataset.unwed];
    if (await ask(`Take ${w.a.name} & ${w.b.name}'s wedding out of the album?`, "Take it out")) { save.wedding.album.splice(+x.dataset.unwed, 1); store(); render(); }
    return true;
  }
  return false;
}
// Surprise: a random couple, married straight away.
function weddingSurprise() {
  const all = Object.keys(WED_KINDS).flatMap(k => WED_KINDS[k][1]().map(s => `${k}:${s.id}`));
  if (all.length < 2) return toast("Save at least two characters first");
  const a = all.splice(Math.floor(Math.random() * all.length), 1)[0], b = all[Math.floor(Math.random() * all.length)];
  save.wedding.pick = [a, b];
  const any = o => { const v = Object.keys(o); return v[1 + Math.floor(Math.random() * (v.length - 1))]; };   // never "none"
  for (const key of [a, b]) (save.wedding.outfit ||= {})[key] = key.startsWith("pid:") ? { head: any(WED_FIT.head), body: any(WED_FIT.body), held: any(WED_FIT.held) } : { head: Math.random() < .5 ? "veil" : "none", body: "bowtie" };
  store(); tab = "Couple"; render(); marry();
}
