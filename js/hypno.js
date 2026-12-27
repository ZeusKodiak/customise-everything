// The Hypnosis Academy, area "Hypno": pick someone from My people and hypnotise them. Each way has its own tool
// and its own effect, and every one gives them swirly eyes. Nothing is saved except which swirly eyes are chosen.
save.hypno = save.hypno || { swirl: "classic" };

// A spiral from the middle (cx, cy) out to radius r, as a list of points.
function spiralPoints(cx, cy, r, turns = 3, start = 0) {
  const n = Math.max(72, Math.round(turns * 36));
  return Array.from({ length: n + 1 }, (_, i) => { const t = i / n, a = start + t * turns * Math.PI * 2;
    return [cx + Math.cos(a) * r * t, cy + Math.sin(a) * r * t]; });
}
const spiralD = pts => "M" + pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" L");

// The swirly eyes: a disc (a) with a spiral (b) on it. Rainbow colours the spiral in bands; double has two spirals.
const SWIRLS = {
  classic: { name: "Classic", a: "#fff", b: "#1b1b2a" },
  candy: { name: "Candy", a: "#fff", b: "#e0344b" },
  rainbow: { name: "Rainbow", a: "#fff", rainbow: true },
  toxic: { name: "Toxic", a: "#17240c", b: "#8cf23a" },
  galaxy: { name: "Galaxy", a: "#2a1050", b: "#ff7ae0" },
  gold: { name: "Gold", a: "#fff3c2", b: "#d79a12" },
  ice: { name: "Ice", a: "#e8f8ff", b: "#3aa0e8" },
  fire: { name: "Fire", a: "#ffe08a", b: "#ff4d1f" },
  double: { name: "Double", a: "#fff", b: "#5b2bd6", double: true },
  heart: { name: "Love heart", a: "#ffe3ef", b: "#ff5c9a", heart: true },
};
// A gold pocket watch on its ring, ticking.
const watchArt = size => `<svg viewBox="0 0 60 70" width="${size}" height="${size * 7 / 6}"><circle cx="30" cy="8" r="6" fill="none" stroke="#c99a1f" stroke-width="3.5"/><rect x="25" y="12" width="10" height="7" rx="2" fill="#e8b830" stroke="#8a6a12" stroke-width="1.5"/><circle cx="30" cy="42" r="26" fill="#e8b830" stroke="#8a6a12" stroke-width="2.5"/><circle cx="30" cy="42" r="20" fill="#fffaf0" stroke="#c99a1f" stroke-width="2"/>${[0, 1, 2, 3].map(i => `<circle cx="${30 + Math.cos(i * Math.PI / 2) * 15}" cy="${42 + Math.sin(i * Math.PI / 2) * 15}" r="1.8" fill="#2a2550"/>`).join("")}<path d="M30,42 V30 M30,42 L39,46" stroke="#2a2550" stroke-width="2.5" stroke-linecap="round"/><circle cx="30" cy="42" r="2.5" fill="#e04858"/></svg>`;
// The hypno helmet, on the person's own board: a silver dome over the top of the head, on a cable from the
// ceiling, with blinking lights and a spiral on the front. It drops down when they're hypnotised with it.
const helmetArt = () => `<g class="hhelmet"><path d="M300,46 V-900" stroke="#3a3550" stroke-width="10"/><path d="M300,46 V-900" stroke="#8a8fa8" stroke-width="4" stroke-dasharray="10 8"/>
  <path d="M176,182 Q176,48 300,48 Q424,48 424,182Z" fill="#c9d3e6" stroke="#2a2550" stroke-width="6" stroke-linejoin="round"/>
  <path d="M206,140 Q214,78 270,66" stroke="#fff" stroke-width="10" fill="none" stroke-linecap="round" opacity=".7"/>
  <rect x="166" y="160" width="268" height="28" rx="12" fill="#4a4f68" stroke="#2a2550" stroke-width="5"/>
  ${[0, 1, 2, 3, 4, 5, 6].map(i => `<circle class="hblink" cx="${192 + i * 36}" cy="174" r="7" fill="${["#ff4d4d", "#ffd54a", "#5cff8a", "#4dc3ff"][i % 4]}" style="animation-delay:${(i * .15).toFixed(2)}s"/>`).join("")}
  <circle cx="168" cy="176" r="18" fill="#8a8fa8" stroke="#2a2550" stroke-width="5"/><circle cx="432" cy="176" r="18" fill="#8a8fa8" stroke="#2a2550" stroke-width="5"/>
  <rect x="284" y="32" width="32" height="20" rx="6" fill="#4a4f68" stroke="#2a2550" stroke-width="4"/>
  ${swirlEye(300, 110, 30, "classic", "hspinme")}</g>`;
const helmetIcon = size => `<svg viewBox="160 20 280 180" width="${size}" height="${(size * 180 / 280).toFixed(0)}">${helmetArt().replace('class="hhelmet"', "")}</svg>`;
const RAINBOW_BANDS = ["#e53935", "#fb8c00", "#fdd835", "#43a047", "#1e88e5", "#8e24aa"];
function swirlEye(cx, cy, r, id = save.hypno.swirl, cls = "hswirl") {
  const S = SWIRLS[id] || SWIRLS.classic, pts = spiralPoints(cx, cy, r * .9, 3), w = (r * .2).toFixed(1), band = Math.ceil((pts.length - 1) / 6);
  let spiral = S.rainbow ? RAINBOW_BANDS.map((c, i) => `<path d="${spiralD(pts.slice(i * band, i * band + band + 1))}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`).join("")
    : `<path d="${spiralD(pts)}" stroke="${S.b}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
  if (S.double) spiral += `<path d="${spiralD(spiralPoints(cx, cy, r * .9, 3, Math.PI))}" stroke="${S.b}" stroke-width="${w}" fill="none" stroke-linecap="round" opacity=".55"/>`;
  if (S.heart) spiral += `<path d="M${cx},${cy + r * .32} C${cx - r * .5},${cy} ${cx - r * .3},${cy - r * .38} ${cx},${cy - r * .14} C${cx + r * .3},${cy - r * .38} ${cx + r * .5},${cy} ${cx},${cy + r * .32}Z" fill="#e0344b"/>`;
  return `<g class="${cls}" style="transform-origin:${cx}px ${cy}px"><circle cx="${cx}" cy="${cy}" r="${r}" fill="${S.a}" stroke="#2b2b30" stroke-width="${(r / 10).toFixed(1)}"/>${spiral}</g>`;
}
// A swirly eye on its own, as a little picture (buttons, and the ones that float about).
const swirlPic = (id, size, cls = "") => `<svg class="${cls}" viewBox="0 0 60 60" width="${size}" height="${size}">${swirlEye(30, 30, 27, id, "hspinme")}</svg>`;

// The ways to hypnotise. say = what the hypnotist says, reply = what the hypnotised person says;
// tool() is drawn on the stage from the start, fx() after they go under. Their CSS is at the end of style.css.
const rise = (n, glyph, cls, left = 30, spread = 40) => bits(n, i => `<i class="${cls}" style="left:${(left + rnd(i) * spread).toFixed(1)}%;animation-delay:${(2 + rnd(i + 7) * 2.5).toFixed(2)}s">${glyph}</i>`);
const HYPNO = [
  { id: "watch", icon: watchArt(30), name: "Pocket watch", does: "Sleepy", say: "Watch the watch… you are getting very sleepy…", reply: "Zzzz…",
    tool: () => `<div class="hpend hwatch"><i class="chain"></i><b>${watchArt(56)}</b></div>`, fx: () => rise(6, "Z", "hz", 58, 16) },
  { id: "wheel", icon: "🌀", name: "Spiral wheel", does: "Chicken", say: "Look into the spiral… you are a chicken!", reply: "BAWK! BAWK!",
    tool: () => `<div class="hwheel">${swirlPic("classic", 150, "hspinme")}<i class="stick"></i></div>`, fx: () => rise(10, "🪶", "hfall", 10, 80) },
  { id: "crystal", icon: "🔮", name: "Crystal ball", does: "Floating", say: "Gaze into the crystal ball… you are as light as a feather…", reply: "I'm floating!",
    tool: () => `<div class="hball"><i class="glow"></i><b>🔮</b></div>`, fx: () => rise(12, "✨", "hup", 20, 60) },
  { id: "snap", icon: "🫰", name: "Finger snap", does: "Dancing", say: "When I snap my fingers… you will dance!", reply: "Let's boogie!",
    tool: () => `<div class="hsnap">🫰</div><b class="hpop" style="left:66%;top:34%">SNAP!</b><b class="hpop" style="left:70%;top:46%;animation-delay:1s">SNAP!</b>`, fx: () => rise(10, "🎵", "hup", 10, 80) },
  { id: "music", icon: "🎶", name: "Magic music", does: "Jelly", say: "Listen to the music… you are made of jelly!", reply: "Wibble wobble!",
    tool: () => bits(10, i => `<i class="hnote" style="top:${(20 + rnd(i) * 50).toFixed(1)}%;animation-delay:${(rnd(i + 3) * 2).toFixed(2)}s">${i % 2 ? "♪" : "♫"}</i>`), fx: () => "" },
  { id: "goggles", icon: "🥽", name: "Hypno goggles", does: "Statue", say: "Look into my goggles… you are a statue!", reply: "I… am… stone.",
    tool: () => `<div class="hgog">🥽</div>` + bits(5, i => `<i class="hring" style="animation-delay:${(i * .15).toFixed(2)}s"></i>`), fx: () => "" },
  { id: "pendulum", icon: "💎", name: "Swinging crystal", does: "Monkey", say: "Follow the crystal… you are a monkey!", reply: "Ooh ooh aah aah!",
    tool: () => `<div class="hpend hgem"><i class="chain"></i><b>💎</b></div>`, fx: () => rise(8, "🍌", "hfall", 10, 80) },
  { id: "stare", icon: "👁️", name: "Hypno stare", does: "Robot", say: "Look into my eyes… you are a robot!", reply: "BEEP BOOP!",
    tool: () => `<div class="hstare">${swirlPic("galaxy", 74, "hspinme")}${swirlPic("galaxy", 74, "hspinme")}</div>`, fx: () => rise(5, "⚙️", "hup", 15, 70) },
  { id: "helmet", icon: helmetIcon(44), name: "Hypno helmet", does: "Obeys", say: "The hypno helmet is coming down… you will obey!", reply: "Yes, Master.",
    tool: () => "", fx: () => bits(6, i => `<i class="hbeam" style="animation-delay:${(1.1 + i * .25).toFixed(2)}s"></i>`) },
  { id: "feather", icon: "🪶", name: "Tickle feather", does: "Giggles", say: "Everything… is… SO funny!", reply: "Hee hee hee!",
    tool: () => `<div class="hfeather">🪶</div>`, fx: () => rise(7, "😂", "hup", 20, 60) },
];

// The academy inside: a velvet stage with curtains, a huge faint spiral on the wall and posters of swirly eyes.
BACKDROP_ART.Hypno = `<defs><linearGradient id="bdh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a1a78"/><stop offset="1" stop-color="#6a2ca8"/></linearGradient></defs>
  <rect width="560" height="480" fill="url(#bdh)"/>
  <path d="${spiralD(spiralPoints(280, 200, 300, 5))}" stroke="#ffffff" stroke-width="22" fill="none" opacity=".07"/>
  ${[[128, 104], [432, 104]].map(([x, y]) => `<rect x="${x - 44}" y="${y - 54}" width="88" height="108" rx="6" fill="#20104a" stroke="#ffc83d" stroke-width="4"/>
    ${swirlEye(x - 20, y - 8, 16, "classic", "p")}${swirlEye(x + 20, y - 8, 16, "classic", "p")}<path d="M${x - 16},${y + 28} Q${x},${y + 38} ${x + 16},${y + 28}" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>`).join("")}
  <path d="M0,0 H70 Q50,180 76,400 H0Z" fill="#b3263e"/><path d="M560,0 H490 Q510,180 484,400 H560Z" fill="#b3263e"/>
  <path d="M24,0 Q14,200 30,400 M530,0 Q546,200 532,400" stroke="#8a1b2f" stroke-width="6" fill="none"/>
  <path d="M0,0 H560 V26 Q420,46 280,30 Q140,46 0,26Z" fill="#c9304a"/>
  <rect y="400" width="560" height="80" fill="#2a1450"/><rect y="400" width="560" height="8" fill="#ffc83d" opacity=".7"/>
  ${Array.from({ length: 8 }, (_, i) => `<path d="M${i * 80},408 v72" stroke="#3a2068" stroke-width="2"/>`).join("")}
  <ellipse cx="280" cy="452" rx="190" ry="22" fill="#ffc83d" opacity=".12"/>`;
BACKDROPS.Hypno = `url('data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 480" width="560" height="480" preserveAspectRatio="xMidYMax slice">${BACKDROP_ART.Hypno}</svg>`)}') center bottom / cover no-repeat`;

// The person on the stage, with swirly eyes over their own while hypnotised.
let hypnoOn = null, hypnoTimers = [];
const EYE_SPOTS = [[258, 222], [342, 222]];
function hypnoPerson() {
  const art = personArt(hypnoOn === "helmet" ? { ...worn(save.pick), topper: "none", hairfit: "hypno" } : save.pick);
  return hypnoOn ? art.replace(/<\/svg>\s*$/, EYE_SPOTS.map(([x, y]) => swirlEye(x, y, 27)).join("") + (hypnoOn === "helmet" ? helmetArt() : "") + "</svg>") : art;
}
function drawHypno() {
  const K = kind();
  $("stage").style.background = BACKDROPS.Hypno;
  $("stage").classList.remove("duo");
  $("nametag").textContent = save[K.ed] >= 0 ? K.list[save[K.ed]].name : "New person";
  $("rig").innerHTML = hypnoPerson();
  $("mrig").innerHTML = "";
}
const hypnoStageClasses = () => $("stage").className.replace(/\bhyp-\S+/g, "").replace(/\bhypno-on\b/, "").trim();
function stopHypno() {
  hypnoTimers.forEach(clearTimeout); hypnoTimers = [];
  if (!hypnoOn) { $("fx").querySelector(".hwake")?.remove(); return; }
  hypnoOn = null;
  $("stage").className = hypnoStageClasses();
  $("fx").innerHTML = "";
}
function hypnotise(id) {
  const h = HYPNO.find(h => h.id === id);
  stopHypno(); draw();
  const stage = $("stage");
  void stage.offsetWidth;   // so the animations start again even for the same way twice
  hypnoOn = id;
  stage.classList.add("hypno-on", "hyp-" + id);
  $("rig").innerHTML = hypnoPerson();
  const swirls = bits(8, i => `<i class="hdrift" style="left:${(4 + rnd(i) * 90).toFixed(1)}%;animation-delay:${(1.8 + rnd(i + 2) * 3).toFixed(2)}s">${swirlPic(save.hypno.swirl, 26 + Math.round(rnd(i + 5) * 22), "hspinme")}</i>`);
  $("fx").innerHTML = `<div class="hsay hcmd">${h.say}</div>` + h.tool() + h.fx() + swirls + `<div class="hsay hreply">${h.reply}</div>`;
  spellSound(HYPNO.indexOf(h));
  hypnoTimers.push(setTimeout(hypnoSound, 1500));   // they stay hypnotised until Wake up (or leaving, or another way)
}
// Snapping out of it: back to normal, a little confused.
function wakeUp() {
  if (!hypnoOn) return;
  stopHypno(); draw();
  $("fx").innerHTML = `<div class="hsay hwake">Huh? What happened?</div>`;
  hypnoTimers.push(setTimeout(() => { if (!hypnoOn) $("fx").innerHTML = ""; }, 2000));
}
// A wobbly falling whistle as the eyes start to swirl.
function hypnoSound() {
  try {
    const ac = spellSound.ac = spellSound.ac || new AudioContext(), t = ac.currentTime;
    const o = ac.createOscillator(), g = ac.createGain(), lfo = ac.createOscillator(), lg = ac.createGain();
    o.type = "sine"; o.frequency.setValueAtTime(700, t); o.frequency.exponentialRampToValueAtTime(260, t + 1.2);
    lfo.frequency.value = 9; lg.gain.value = 30; lfo.connect(lg); lg.connect(o.frequency);
    o.connect(g); g.connect(ac.destination);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.08, t + .05); g.gain.exponentialRampToValueAtTime(.001, t + 1.3);
    o.start(t); lfo.start(t); o.stop(t + 1.35); lfo.stop(t + 1.35);
  } catch (e) {}
}

// The two tabs.
const hypnoPanel = () => `<h3>Pick someone from My people below, then tap a way to hypnotise them. They stay hypnotised until you tap Wake up!</h3><div class="spells">` +
  HYPNO.map(h => `<button class="spell" data-hyp="${h.id}"><span>${h.icon}</span>${h.name}<small>${h.does}</small></button>`).join("") +
  `<button class="spell wake" data-hyp="wake"><span>👏</span>Wake up!</button></div>`;
const swirlPanel = () => `<h3>The swirly eyes they get</h3><div class="spells">` +
  Object.entries(SWIRLS).map(([id, S]) => `<button class="spell${save.hypno.swirl === id ? " on" : ""}" data-swirl="${id}"><span>${swirlPic(id, 44, "hspinme")}</span>${S.name}</button>`).join("") + `</div>`;
function hypnoClick(e) {
  const h = e.target.closest("[data-hyp]"), s = e.target.closest("[data-swirl]");
  if (h) { if (h.dataset.hyp === "wake") wakeUp(); else hypnotise(h.dataset.hyp); return true; }
  if (s) {
    save.hypno.swirl = s.dataset.swirl; store();
    $("options").innerHTML = swirlPanel();
    if (hypnoOn) { $("stage").classList.add("hyp-live"); $("rig").innerHTML = hypnoPerson(); }   // change them while hypnotised
    return true;
  }
  return false;
}
// Surprise: random swirly eyes and a random way.
function hypnoSurprise() {
  const ids = Object.keys(SWIRLS);
  save.hypno.swirl = ids[Math.floor(Math.random() * ids.length)]; store();
  if (tab === "Swirly eyes") $("options").innerHTML = swirlPanel();
  hypnotise(HYPNO[Math.floor(Math.random() * HYPNO.length)].id);
}
