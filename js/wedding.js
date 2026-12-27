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

// Wedding clothes, for people only, put onto personArt's drawing (600 × 720 board) by person.js's dressUp:
// the back of the veil behind everything, the dress or suit under the arms, suit sleeves and the flowers under the
// hands, and the headwear on top.
// What pets, trolls and the rest wear (people's wedding outfits are in outfits.js).
const fitOf = key => ({ head: "none", body: "none", held: "none", ...(save.wedding.outfit || {})[key] });
const flower = (x, y, r, c) => [0, 72, 144, 216, 288].map(a => `<circle cx="${(x + Math.cos(a * Math.PI / 180) * r).toFixed(1)}" cy="${(y + Math.sin(a * Math.PI / 180) * r).toFixed(1)}" r="${r * .85}" fill="${c}" stroke="${shade(c, .8)}" stroke-width="1.5"/>`).join("") + `<circle cx="${x}" cy="${y}" r="${r * .55}" fill="#ffd54a"/>`;
// Somebody in an album page: older pages keep their wedding clothes in fit, newer ones have them on already.
const wedArt = (pick, fit, viewBox) => personArt({ ...worn(pick, "own"), ...fitFromWed(fit) }, viewBox);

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
    `<div class="pbody"><div style="width:600px;height:720px;transform:scale(.5);transform-origin:0 0">${personArt(one.pick)}</div></div></div>`;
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
  $("nametag").textContent = C.length === 2 ? `${whoName(C[0].one)} & ${whoName(C[1].one)}` : "Wedding Chapel";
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
  const page = p => ({ k: p.k, id: p.one.id, name: p.one.name, pick: { ...(p.k === "pid" ? worn(p.one.pick, "Wedding") : p.one.pick) }, fit: p.k === "pid" ? {} : fitOf(`${p.k}:${p.one.id}`) });
  const w = { a: page(C[0]), b: page(C[1]), when: new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) };
  // A couple married again gets a fresh page at the front instead of a second one.
  save.wedding.album = save.wedding.album.filter(o => coupleKey(o) !== coupleKey(w));
  save.wedding.album.unshift(w);
  tidyAlbum();
  store();
  toast(`💍 ${whoName(C[0].one)} and ${whoName(C[1].one)} are married!`, 2600);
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
    return `<button class="card${n >= 0 ? " on" : ""}" data-wed="${key}">${cardPic(word, s.pick)}<div class="nm">${esc(whoName(s))}</div>${n >= 0 ? `<span class="wnum">${n + 1}</span>` : ""}</button>`; }).join("");
  const part = (title, k) => { const [word, list] = WED_KINDS[k]; return list().length ? `<h3>${title}</h3><div class="gallery">${cards(list(), k, word)}</div>` : ""; };
  const any = anyoneMade();
  if (any < 2) return `<div class="empty">Save at least two people, pets or trolls first, then come back and marry them!</div>`;
  return `<div class="brow"><button class="big go${C.length < 2 ? " off" : ""}" data-marry>💒 ${C.length < 2 ? "Get married!" : `Marry ${esc(whoName(C[0].one))} and ${esc(whoName(C[1].one))}!`}</button></div>` +
    `<p class="ptip">Who's getting married? Tap two of them. Anyone can marry anyone, even a troll!</p>` +
    part("People", "pid") + part("Pets", "petid") + part("Trolls", "monid") + part("Aliens", "alienid") + part("Droids", "droidid") + part("Old people", "oldid");
}
const albumPic = s => s.k === "pid" ? `<div class="pic" style="background:${BACKDROPS.People}"><div>${wedArt(s.pick, s.fit)}</div></div>` : dressed(s.k, s.pick, s.fit || {}, cardPic(WED_KINDS[s.k][0], s.pick));
// The Outfits tab: for each of the couple, a row of buttons per part, each showing them in it.
// People have wedding outfits (outfits.js); pets and trolls choose from PET_FIT (a veil and a bow tie).
function outfitPanel(part) {
  if (!couple().length) return `<div class="empty">Pick who's getting married in the Couple tab first.</div>`;
  return `<p class="ptip">Dress them up for the big day!</p>` + couple().map(({ k, one }) => {
    const key = `${k}:${one.id}`, fit = fitOf(key);
    if (k !== "pid") return part !== "sets" ? "" : `<h3>${esc(whoName(one))}</h3>` + Object.keys(PET_FIT).map(part => `<div class="wfitrow"><span>${part === "head" ? "Veil" : "Bow tie"}</span><div class="wopts">` +
      Object.entries(PET_FIT[part]).map(([v, name]) => `<button class="opt${fit[part] === v ? " on" : ""}" data-fit="${key}|${part}|${v}" title="${name}"><span class="pthumb wpet">${dressed(k, one.pick, { ...fit, [part]: v }, k === "petid" ? petMini(one.pick) : k === "monid" ? monsterMini(one.pick) : folkMini(k, one.pick))}</span></button>`).join("") + `</div></div>`).join("");
    return `<h2 class="fitname">${esc(whoName(one))}</h2>` + fitPanel(one, "Wedding", part);
  }).join("") + (part !== "sets" && couple().every(c => c.k !== "pid") ? `<div class="empty">These clothes are for people. Everybody else's are in Whole outfits.</div>` : "");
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
  for (const key of [a, b]) { const one = key.startsWith("pid:") && fitWho(key.slice(4)); if (one) { fitSet(one.pick, "Wedding", Object.keys(FIT_SETS.Wedding)[Math.floor(Math.random() * 5)]); fitDone(String(one.id)); } else (save.wedding.outfit ||= {})[key] = { head: Math.random() < .5 ? "veil" : "none", body: "bowtie" }; }
  store(); tab = "Couple"; render(); marry();
}
