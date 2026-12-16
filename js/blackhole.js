// The Black Hole, in the Deep Dark on the space map: area "BlackHole". Pick a volunteer (a saved person, pet or troll)
// and four choices, then 🕳️ Cross the Event Horizon: they get sucked in and a trip plays out on the stage, about
// 13 seconds: how they go in (The Pull), what it's like inside (The Inside), who they meet (The Someone) and how
// they come out (The Way Out). Everything is weird on purpose. The choices' names don't say what they do, and their
// buttons show only a made-up symbol: nothing on the stage changes until you Cross. A choice you've been through
// shows what it did underneath (save.blackhole.seen). Built like the Cinema (cinema.js): CSS animation timed by
// --t, bhStop ends it (game.js's draw calls it). Its own names start with bh/BH, to keep clear of other files'.
save.blackhole = { fall: "noodle", inside: "jelly", meet: "eye", out: "sneeze", who: null, trips: 0, seen: [], ...(save.blackhole || {}) };
const BH_PARTS = { fall: "The Pull", inside: "The Inside", meet: "The Someone", out: "The Way Out" };
const BH_T = 3, BH_END = 1.8;                     // each part lasts BH_T seconds, then the ending card
const bhLength = () => 4 * BH_T + BH_END;
const BH_HOLE = [370, 200];                       // the black hole's middle on the 560 × 480 stage
const bhWho = () => partnerOf(save.blackhole.who);   // wedding.js

// The volunteer, drawn at x (their middle) with their feet at y, at scale s. cls is a CSS animation; from: [x, y]
// sets --dx/--dy, the way from the middle of the drawing to that point (into or out of the hole); d delays it.
function bhActor(x, feet, s, cls = "", o = {}) {
  const who = bhWho(), k = who?.k || "pid", pick = who?.one.pick || lookOf(DEFAULT, PERSON);
  const inner = k === "pid" ? personArt(pick) : k === "petid" ? petStage(pick) : monsterStage(pick), bw = k === "pid" ? 600 : 400;
  const flip = o.flip ? !(k === "petid") : k === "petid";   // pets face right on their own; face them into the scene
  const mid = feet - 330 * s, v = o.from ? `--dx:${o.from[0] - x}px;--dy:${(o.from[1] - mid).toFixed(0)}px;` : "";
  return `<div class="bht ${cls}" style="left:${x - bw / 2 * s}px;top:${feet - 690 * s}px;width:${bw * s}px;height:${720 * s}px;${v}${o.d ? `--d:${o.d}s;` : ""}${o.style || ""}">
    <div style="position:absolute;width:${bw}px;height:720px;transform:scale(${s})${flip ? " scaleX(-1)" : ""};transform-origin:${flip ? `${bw / 2}px` : "0"} 0;${flip ? `left:${-bw / 2 * (1 - s)}px` : ""}">${inner}</div></div>`;
}
const bhName = () => esc(bhWho()?.one.name || "Our hero");
// Something placed on the stage (an emoji or drawing), with its own animation.
const bhThing = (x, y, inner, cls = "", style = "") => `<div class="bhthing ${cls}" style="left:${x}px;top:${y}px;${style}">${inner}</div>`;
const bhSay = (x, y, text, d = .8) => `<div class="bhsay" style="left:${x}px;top:${y}px;--d:${d}s">${text}</div>`;

// --- Backgrounds ---------------------------------------------------------------------------------------------------
const bhStars = (n, seed = 0) => Array.from({ length: n }, (_, i) => `<circle cx="${(srnd(i + seed) * 560).toFixed(0)}" cy="${(srnd(i + seed + 500) * 480).toFixed(0)}" r="${(.8 + srnd(i + seed + 900) * 1.8).toFixed(1)}" fill="#fff" opacity="${(.4 + srnd(i + seed + 1300) * .6).toFixed(2)}"/>`).join("");
const bhSvg = s => `<svg class="bhbgsvg" viewBox="0 0 560 480" width="560" height="480">${s}</svg>`;
// The black hole itself: a glowing disc that spins (.bhdisk) round a black middle that swallows the light.
const bhHoleArt = (x, y, r, white) => `<defs><radialGradient id="bhd${white ? "w" : ""}"><stop offset=".28" stop-color="${white ? "#fff" : "#000"}"/><stop offset=".4" stop-color="${white ? "#fff8d0" : "#ffcf5a"}"/><stop offset=".62" stop-color="${white ? "#9fe8ff" : "#ff6a8a"}" stop-opacity=".8"/><stop offset="1" stop-color="#7a3cff" stop-opacity="0"/></radialGradient></defs>
  <g class="bhdisk" style="transform-origin:${x}px ${y}px">${[0, 60, 120].map(a => `<ellipse cx="${x}" cy="${y}" rx="${r * 3.4}" ry="${r * 1.35}" fill="url(#bhd${white ? "w" : ""})" transform="rotate(${a} ${x} ${y})"/>`).join("")}</g>
  <circle cx="${x}" cy="${y}" r="${r}" fill="${white ? "#fff" : "#000"}" stroke="${white ? "#bff6ff" : "#ffcf5a"}" stroke-width="3"/>`;
// The edge of the Event Horizon: a rock ledge with a warning sign, the hole beyond.
const bhEdge = () => bhSvg(`<defs><linearGradient id="bhsky" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0c0624"/><stop offset="1" stop-color="#1e0a3a"/></linearGradient></defs>
  <rect width="560" height="480" fill="url(#bhsky)"/>${bhStars(70)}
  ${[150, 230, 320].map((r, i) => `<ellipse cx="${BH_HOLE[0]}" cy="${BH_HOLE[1]}" rx="${r}" ry="${r * .42}" fill="none" stroke="#b06aff" stroke-width="2" stroke-dasharray="18 14" opacity="${.5 - i * .12}"/>`).join("")}
  ${bhHoleArt(BH_HOLE[0], BH_HOLE[1], 56)}
  <path d="M-10,420 Q40,392 120,396 Q210,392 250,430 L250,480 L-10,480 Z" fill="#4a4060" stroke="#1b1640" stroke-width="4"/><path d="M20,430 q30,-8 60,0 M140,436 q24,-6 50,2" stroke="#2f2848" stroke-width="5" fill="none"/>
  <path d="M220,404 V340" stroke="#8a94a6" stroke-width="6"/><path d="M196,300 L244,300 L262,322 L244,344 L196,344 Z" fill="#ffd23f" stroke="#1b1640" stroke-width="4"/>
  <text x="225" y="318" text-anchor="middle" font-size="10" font-weight="900" fill="#1b1640">EVENT</text><text x="225" y="332" text-anchor="middle" font-size="10" font-weight="900" fill="#1b1640">HORIZON</text>`);
const bhOutside = () => bhSvg(`<rect width="560" height="480" fill="#0c0624"/>${bhStars(90, 40)}${bhHoleArt(BH_HOLE[0], BH_HOLE[1], 40, true)}`);
const bhInner = (a, b) => `<div class="bhbg" style="background:radial-gradient(circle at 50% 45%, ${a}, ${b})"></div>`;

// A made-up symbol for each choice's button: a circle with strokes between points on it, the same every time.
function bhGlyph(id) {
  const seed = [...id].reduce((n, c) => n * 31 + c.charCodeAt(0), 7) % 997, pt = k => { const a = srnd(seed + k) * 6.28; return [(Math.cos(a) * 22).toFixed(1), (Math.sin(a) * 22).toFixed(1)]; };
  const lines = Array.from({ length: 3 }, (_, k) => { const [a, b] = [pt(k * 2), pt(k * 2 + 1)]; return `M${a} L${b}`; }).join(" ");
  const [dx, dy] = pt(20), arc = srnd(seed + 30) > .5 ? `<path d="M-12,0 A12,12 0 0 1 12,0" fill="none" stroke="#ffcf5a" stroke-width="2.5"/>` : `<circle r="6" fill="none" stroke="#ffcf5a" stroke-width="2.5"/>`;
  return `<svg viewBox="-32 -32 64 64" width="100%" height="100%"><circle r="26" fill="none" stroke="#b06aff" stroke-width="2.5"/><path d="${lines}" stroke="#e8d8ff" stroke-width="3" stroke-linecap="round"/>${arc}<circle cx="${dx}" cy="${dy}" r="4" fill="#5ff2ff"/></svg>`;
}

// --- The choices. name: what the button says (on purpose, nothing to do with it); did: shown once you've seen it;
// cap(A): the caption, A = the volunteer's name; html(): the scene. ----------------------------------------------------
const BH_IN = { from: BH_HOLE };          // animate into (or out of) the hole
const BH = {
  fall: {
    noodle: { name: "Soup Theory", did: "stretched into a noodle", cap: A => `${A} got stretched into a very, very long noodle.`,
      html: () => bhEdge() + bhActor(120, 410, .36, "bh-noodle", BH_IN) },
    hoover: { name: "Grandma's Hoover", did: "hoovered up like a crumb", cap: A => `SHLOOORP! ${A} got hoovered up like a crumb.`,
      html: () => bhEdge() + bhActor(120, 410, .36, "bh-hoover", BH_IN) + bhThing(150, 90, "SHLOOORP!", "bhword bh-pop", "--d:.5s") },
    back: { name: "Backwards Tuesday", did: "fell in upside down and inside out", cap: A => `${A} fell in backwards, upside down and inside out.`,
      html: () => bhEdge() + bhActor(120, 410, .36, "bh-back", BH_IN) },
    ducks: { name: "Eleven", did: "followed eleven ducks in", cap: A => `${A} followed eleven ducks in. The ducks knew the way.`,
      html: () => bhEdge() + Array.from({ length: 11 }, (_, i) => bhThing(150, 300, "🦆", "bhemo bh-into", `--dx:${BH_HOLE[0] - 170}px;--dy:${BH_HOLE[1] - 320}px;--d:${(i * .12).toFixed(2)}s;font-size:36px`)).join("") +
        bhActor(120, 410, .36, "bh-into", { ...BH_IN, d: 1.5 }) },
    polite: { name: "The Polite Way", did: "knocked on a door in the black hole", cap: A => `${A} knocked politely, and the black hole opened a door.`,
      html: () => bhEdge() + bhThing(BH_HOLE[0] - 22, BH_HOLE[1] - 40, `<svg viewBox="0 0 44 70" width="44" height="70"><rect x="2" y="2" width="40" height="66" rx="4" fill="#8a5a36" stroke="#ffcf5a" stroke-width="3"/><circle cx="33" cy="38" r="3.5" fill="#ffd23f"/></svg>`, "bh-pop", "--d:.2s") +
        bhSay(60, 200, "Knock knock!", .5) + bhActor(120, 410, .36, "bh-walkin", BH_IN) },
  },
  inside: {
    jelly: { name: "Ceiling Jam", did: "jelly, upside down on the ceiling", cap: A => `Inside, everything was jelly. ${A} wobbled about on the ceiling.`,
      html: () => bhInner("#ff9ad6", "#6a1a5a") + Array.from({ length: 14 }, (_, i) => bhThing(srnd(i + 3) * 540, 60 + srnd(i + 33) * 400, "", "bhblob", `--s:${(20 + srnd(i + 63) * 50).toFixed(0)}px;animation-delay:${(srnd(i) * 1.5).toFixed(2)}s`)).join("") +
        bhActor(280, 330, .36, "bh-ceil") },
    loud: { name: "The Loud Colour", did: "colours so loud you could hear them", cap: A => `Inside, the colours were so loud ${A} could hear them.`,
      html: () => `<div class="bhbg bhrainbow"></div>` + bhActor(280, 420, .36, "bh-throb") + ["BOOM", "WHEE", "BLAAARP", "TOOT"].map((w, i) => bhThing([40, 380, 60, 400][i], [60, 90, 300, 330][i], w, "bhword bh-pop", `--d:${(.3 + i * .5).toFixed(1)}s`)).join("") },
    spoons: { name: "Spoon Weather", did: "raining spoons", cap: A => `Inside, it was raining spoons. ${A} forgot an umbrella.`,
      html: () => bhInner("#6a4ab0", "#1a0a3a") + Array.from({ length: 22 }, (_, i) => bhThing(srnd(i + 7) * 540, -60, "🥄", "bhemo bh-rain", `--d:${(srnd(i + 17) * 2.2).toFixed(2)}s;font-size:${(24 + srnd(i + 27) * 20).toFixed(0)}px`)).join("") +
        bhActor(280, 430, .36, "bh-look") },
    hallway: { name: "Mirror Stew", did: "a million of you, forever", cap: A => `Inside, there were a million ${A}s, all the way to forever.`,
      html: () => bhInner("#2a5a8a", "#060a1a") + bhSvg([[0, 0], [560, 0], [0, 480], [560, 480]].map(([x, y]) => `<path d="M${x},${y} L280,190" stroke="#9fe8ff" stroke-width="2" opacity=".35"/>`).join("") +
        [1, .6, .36, .22, .13].map((f, i) => `<rect x="${280 - 260 * f}" y="${190 - 180 * f}" width="${520 * f}" height="${420 * f}" fill="none" stroke="#9fe8ff" stroke-width="2" opacity="${.5 - i * .08}"/>`).join("")) +
        [7, 6, 5, 4, 3, 2, 1, 0].map(i => { const f = .62 ** i; return bhActor(280 + (i % 2 ? 1 : -1) * 120 * f, 190 + 250 * f, .36 * f, "bh-bob", { d: i * .15, style: `opacity:${(1 - i * .1).toFixed(1)}` }); }).join("") },
    clocks: { name: "Quiet Room", did: "time going backwards", cap: A => `Inside, time ran backwards. ${A} un-sneezed twice.`,
      html: () => bhInner("#1f6a6a", "#04161a") + bhThing(340, 40, `<svg viewBox="-60 -60 120 120" width="200" height="200"><circle r="56" fill="#f4ecd8" stroke="#ffcf5a" stroke-width="5"/>${Array.from({ length: 12 }, (_, i) => `<path d="M0,-46 V-40" stroke="#1b1640" stroke-width="3" transform="rotate(${i * 30})"/>`).join("")}<path d="M0,0 V-38" stroke="#1b1640" stroke-width="4" stroke-linecap="round" class="bhccw"/><path d="M0,0 V-26" stroke="#e04848" stroke-width="5" stroke-linecap="round" class="bhccw slow"/></svg>`) +
        [[30, 60], [80, 300], [460, 330], [230, 30]].map(([x, y], i) => bhThing(x, y, "🕰️", "bhemo bh-drift", `font-size:44px;animation-delay:${i * .4}s`)).join("") + bhActor(170, 420, .36, "bh-float") },
  },
  meet: {
    eye: { name: "The Accountant", did: "a giant eyeball", cap: A => `${A} met a giant eyeball. It blinked politely.`,
      html: () => bhInner("#4a1a6a", "#0a0418") + bhActor(150, 430, .36, "") + bhThing(290, 50, `<svg viewBox="-100 -100 200 200" width="230" height="230"><circle r="92" fill="#fff" stroke="#1b1640" stroke-width="6"/><path d="M-60,-40 q20,10 40,-6 M30,60 q16,-4 30,10" stroke="#e04848" stroke-width="3" fill="none" opacity=".6"/>
        <g class="bhiris"><circle r="40" fill="#2ee6c5"/><circle r="18" fill="#1d1b26"/><circle cx="-10" cy="-12" r="7" fill="#fff"/></g><ellipse rx="96" ry="96" fill="#7a3cff" class="bhlid"/></svg>`) +
        bhSay(250, 300, "Hello. You are very small.", 1) },
    self: { name: "Last Thursday", did: "another you, from last Thursday", cap: A => `${A} met another ${A}, from last Thursday.`,
      html: () => bhInner("#1a4a6a", "#040a18") + bhActor(170, 430, .36, "bh-jump") + bhActor(390, 430, .36, "bh-jump", { flip: true, d: .25, style: "filter:hue-rotate(150deg) saturate(1.5)" }) + bhSay(330, 110, "Hello, me!", .9) },
    sandwich: { name: "A Rumour", did: "the Sandwich King", cap: A => `${A} met the Sandwich King, ruler of all lunches.`,
      html: () => bhInner("#6a4a1a", "#180a04") + bhActor(150, 430, .36, "") + bhThing(320, 120, `<div style="font-size:150px;line-height:1">🥪</div><div class="bhcrown">👑</div>`, "bhemo bh-bobbig") + bhSay(280, 60, "I am the Sandwich King.", .8) },
    whale: { name: "Mostly Soup", did: "a singing space whale", cap: A => `A space whale swam past and sang ${A} a song.`,
      html: () => bhInner("#1a3a8a", "#020818") + bhActor(150, 430, .36, "bh-look") + bhThing(560, -30, `<span style="display:inline-block;transform:scaleX(-1)">🐋</span>`, "bhemo bh-swim", "font-size:150px") +
        Array.from({ length: 6 }, (_, i) => bhThing(200 + i * 60, 260, "🎵", "bhemo bh-note", `--d:${(.4 + i * .3).toFixed(1)}s;font-size:30px`)).join("") },
    phone: { name: "Wrong Number", did: "a phone call from yourself", cap: A => `A phone rang. It was ${A}, calling from tomorrow.`,
      html: () => bhInner("#6a1a3a", "#18040a") + bhActor(150, 430, .36, "") + bhThing(340, 200, "☎️", "bhemo bh-ring", "font-size:110px") + bhSay(300, 110, "Brrring! It's for you.", .6) },
  },
  out: {
    sneeze: { name: "Pepper", did: "sneezed back out", cap: A => `The black hole sneezed, and out shot ${A}!`,
      html: () => bhOutside() + bhThing(250, 40, "ACHOO!", "bhword big bh-pop", "--d:.2s") + bhActor(140, 430, .36, "bh-outof spin", { ...BH_IN, d: .5 }) },
    purple: { name: "Lemon", did: "came out purple", cap: A => `${A} came out purple. It should wear off by Tuesday.`,
      html: () => bhOutside() + bhActor(160, 430, .36, "bh-outof", { ...BH_IN, d: .3, style: "filter:sepia(1) saturate(4) hue-rotate(225deg)" }) },
    three: { name: "Arithmetic", did: "three of you came out", cap: A => `Three ${A}s came out. That's two more than went in!`,
      html: () => bhOutside() + [100, 230, 470].map((x, i) => bhActor(x, 440, .3, "bh-outof", { ...BH_IN, d: .2 + i * .45 })).join("") },
    gift: { name: "Ribbon Logic", did: "came out gift-wrapped", cap: A => `${A} came out gift-wrapped. Surprise!`,
      html: () => bhOutside() + bhThing(110, 300, "🎁", "bhemo bh-gift", `font-size:120px;--dx:${BH_HOLE[0] - 170}px;--dy:${BH_HOLE[1] - 360}px`) +
        bhActor(170, 430, .36, "bh-appear", { d: 1.6 }) + Array.from({ length: 14 }, (_, i) => bhThing(170, 330, "", "bhconf", `--a:${i * 26}deg;--d:1.6s;background:${["#ffd23f", "#ff5c8a", "#2ee6c5", "#b06aff"][i % 4]}`)).join("") },
    tiny: { name: "Small Print", did: "came out teeny tiny", cap: A => `${A} came out teeny tiny. Squeak!`,
      html: () => bhOutside() + bhActor(200, 430, .09, "bh-outof", { ...BH_IN, d: .3 }) + bhSay(150, 330, "squeak!", 1.3) },
    post: { name: "Second Class", did: "posted home in an envelope", cap: A => `${A} was posted home in an envelope.`,
      html: () => bhOutside() + bhThing(BH_HOLE[0] - 50, BH_HOLE[1] - 50, "✉️", "bhemo bh-post", "font-size:100px") + bhThing(60, 330, `<svg viewBox="0 0 80 60" width="110" height="80"><rect x="4" y="4" width="72" height="52" rx="4" fill="#e04848" stroke="#1b1640" stroke-width="4"/><path d="M14,18 h52" stroke="#fff" stroke-width="6"/></svg>`, "bh-pop", "--d:1.2s") },
  },
};
const bhCount = () => Object.values(BH).reduce((n, p) => n + Object.keys(p).length, 0);

// --- The trip ------------------------------------------------------------------------------------------------------
function bhTripHTML() {
  const A = bhName(), B = save.blackhole;
  return Object.keys(BH_PARTS).map((part, i) => { const o = BH[part][B[part]];
    return `<div class="bhs" style="--t:${i * BH_T}s;--dur:${BH_T}s">${o.html()}<div class="bhcap">${o.cap(A)}</div></div>`; }).join("") +
    `<div class="bhflash" style="--t:${BH_T - .35}s"></div><div class="bhs bhend" style="--t:${4 * BH_T}s;--dur:${BH_END}s"><b>${A} crossed the Event Horizon...</b><span>...and came back. Mostly.</span></div>`;
}
// The stage while you choose: the volunteer on the ledge, leaning towards the hole.
function bhIdleHTML() { return `<div class="bhidle">${bhEdge()}${bhActor(120, 410, .36, "bh-lean")}</div>`; }
let bhTimers = [];
function bhStop() { bhTimers.forEach(clearTimeout); bhTimers = []; const H = $("bhole"); if (H?.classList.contains("playing")) { H.classList.remove("playing"); H.innerHTML = bhIdleHTML(); } }
function drawBlackHole() {
  $("stage").style.background = "#0c0624";
  $("bhole").innerHTML = bhIdleHTML();
}
function bhCross() {
  bhStop(); draw();
  const H = $("bhole"), B = save.blackhole;
  H.innerHTML = bhTripHTML(); void H.offsetWidth; H.classList.add("playing");
  B.trips = (B.trips || 0) + 1;
  const before = B.seen.length;
  for (const part in BH_PARTS) { const key = `${part}:${B[part]}`; if (!B.seen.includes(key)) B.seen.push(key); }
  store();
  const sounds = [[[988, 1], [880, 1], [740, 1], [622, 1], [523, 1], [440, 1], [370, 1], [311, 1], [262, 3]], [[300, 1], [450, 1], [320, 1], [610, 1], [280, 2], [700, 2]],
    [[523, 1], [0, 1], [784, 2], [0, 1], [659, 3]], [[262, 1], [392, 1], [523, 1], [784, 1], [1047, 3]]];
  sounds.forEach((n, i) => bhTimers.push(setTimeout(() => tune(n, .13, i === 1 ? "square" : "sine", i === 1 ? .035 : .06), i * BH_T * 1000)));
  bhTimers.push(setTimeout(() => {
    H.classList.remove("playing"); bhTimers = []; render();
    const n = B.seen.length - before;
    toast(n ? `🕳️ ${n} new weird thing${n > 1 ? "s" : ""} found! You've seen ${B.seen.length} of ${bhCount()}.` : `🕳️ Back again! You've seen ${B.seen.length} of ${bhCount()} weird things.`, 3200);
  }, bhLength() * 1000 + 200));
}

// --- The panels. Every tab has the Cross button on top. --------------------------------------------------------------
const bhCrossButton = () => `<div class="brow"><button class="big go bhgo" data-bhgo>🕳️ Cross the Event Horizon</button></div>`;
const bhPanel = part => () => { const B = save.blackhole;
  return bhCrossButton() + `<p class="ptip">Nobody knows what these do. Pick one, then Cross to find out. Weird things seen: ${B.seen.length} of ${bhCount()}.</p><div class="opts">` +
    Object.entries(BH[part]).map(([id, o]) => { const seen = B.seen.includes(`${part}:${id}`);
      return `<button class="opt crit bhopt${B[part] === id ? " on" : ""}" data-bh="${part}|${id}"><span class="athumb bhglyph">${bhGlyph(part + id)}</span><span class="scenename">${o.name}</span>${seen ? `<span class="bhdid">👁 ${o.did}</span>` : ""}</button>`; }).join("") + `</div>`; };
function bhWhoPanel() {
  const cards = (list, k, word) => list.map(s => { const key = `${k}:${s.id}`, on = save.blackhole.who === key;
    return `<button class="card${on ? " on" : ""}" data-bhwho="${key}">${cardPic(word, s.pick)}<div class="nm">${esc(s.name)}</div></button>`; }).join("");
  const part = (title, k) => { const [word, list] = WED_KINDS[k]; return list().length ? `<h3>${title}</h3><div class="gallery">${cards(list(), k, word)}</div>` : ""; };
  if (!(save.people.length + save.pets.length + save.monsters.length)) return bhCrossButton() + `<div class="empty">Save some people, pets or trolls first, and one of them can go in!</div>`;
  return bhCrossButton() + `<p class="ptip">Who's brave enough to go in?${save.blackhole.trips ? ` Trips so far: ${save.blackhole.trips}.` : ""}</p>` + part("People", "pid") + part("Pets", "petid") + part("Trolls", "monid");
}
function blackHoleClick(e) {
  const o = e.target.closest("[data-bh]"), w = e.target.closest("[data-bhwho]");
  if (e.target.closest("[data-bhgo]")) { bhCross(); return true; }
  if (o) { const [part, id] = o.dataset.bh.split("|"); save.blackhole[part] = id; }
  else if (w) save.blackhole.who = save.blackhole.who === w.dataset.bhwho ? null : w.dataset.bhwho;
  else return true;
  store(); render(); return true;
}
// Surprise: four random choices, and a random volunteer if there isn't one.
function blackHoleSurprise() {
  const any = o => { const v = Object.keys(o); return v[Math.floor(Math.random() * v.length)]; };
  for (const part in BH_PARTS) save.blackhole[part] = any(BH[part]);
  if (!bhWho()) { const all = Object.keys(WED_KINDS).flatMap(k => WED_KINDS[k][1]().map(s => `${k}:${s.id}`)); save.blackhole.who = all[Math.floor(Math.random() * all.length)] || null; }
  store(); render();
}
