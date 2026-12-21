// The Space Battle: the Space Beast's "Space Battle" tab (panel sbattle). Your ship from the Galactic Shipyard flies
// against your Space Beast: dodge what it throws (its Attack, in its glow colour) and fire your ship's weapon back.
// Controls: hold a finger or the mouse on the stage (the ship flies there and fires); arrow keys or WASD and Space;
// or a controller (stick or D-pad and A, which pad.js hands over while a battle is on; B stops it).
// Everything is in stage pixels (560 × 480). save.beast.wins counts the battles won.
const SB_SHIP = { w: 150, h: 82 };                       // the ship's box (shipArt's 440 × 240 at .34)
const SB_BEAST = { x: 205, w: 370, h: 286 };             // the beast's box (BEAST_VIEW's 620 × 480)
const SB_K = SB_BEAST.w / 620;                           // beast board pixels → stage pixels
// Each weapon: damage per volley (shared between the guns) and the time between volleys.
const SB_WEAP = { laser: [6, 280], blaster: [3.5, 170], missiles: [13, 620], plasma: [9, 430], torpedo: [10, 500], bubbles: [5, 240] };
const SB_HP = 120, SB_SHIELDS = 3, SB_SAFE = 1.3;        // the beast's health, the ship's shields, seconds safe after a hit
let sb = null;   // the battle: {t, ship: {x, y, hit}, hp, shields, shots, foes, next, cool, over, hurt, raf, last}
const sbIn = { keys: {}, ptr: null, pad: null, fire: false };
const sbOn = () => area === "Beast" && tab === "Space Battle";
const SB_WAIT = 1500;   // ms before Battle again / Try again can be pressed
const sbLive = () => !!(sb && !sb.over);

// What each weapon's shot looks like, flying right.
function sbShotArt(w, g) {
  const s = (vb, body) => `<svg viewBox="${vb}" width="${vb.split(" ")[2]}" height="${vb.split(" ")[3]}" overflow="visible">${body}</svg>`;
  return { laser: s("-20 -5 40 10", `<rect x="-20" y="-4" width="40" height="8" rx="4" fill="${g}"/><rect x="-16" y="-1.5" width="32" height="3" rx="1.5" fill="#fff"/>`),
    blaster: s("-8 -8 16 16", `<circle r="7" fill="${g}"/><circle r="3" fill="#fff"/>`),
    missiles: s("-18 -7 36 14", `<path d="M-18,0 L-26,-6 L-26,6 Z" fill="#ffad42"/><rect x="-14" y="-5" width="24" height="10" rx="3" fill="#c3cad6" stroke="#1b1640" stroke-width="2"/><path d="M10,-5 L18,0 L10,5 Z" fill="#e04848" stroke="#1b1640" stroke-width="2"/>`),
    plasma: s("-12 -12 24 24", `<circle r="12" fill="${g}" opacity=".5"/><circle r="8" fill="${g}"/><circle r="4" fill="#fff"/>`),
    torpedo: s("-12 -12 24 24", `<path d="M0,-12 L3,-3 L12,0 L3,3 L0,12 L-3,3 L-12,0 L-3,-3 Z" fill="${g}"/><circle r="3" fill="#fff"/>`),
    bubbles: s("-10 -10 20 20", `<circle r="9" fill="${g}" opacity=".35" stroke="#fff" stroke-width="2"/><circle cx="-3" cy="-3" r="2.5" fill="#fff"/>`) }[w] || "";
}

// Where things are. The beast bobs up and down; its body is what shots hit, and attacks come from its mouth.
const sbTopAt = t => 240 + Math.sin(t * .9) * 120 - SB_BEAST.h / 2, sbBeastTop = () => sbTopAt(sb?.t || 0);
function sbBeastBox() {
  const B = BEASTS[save.beast.body] || BEASTS.dragon, top = sbBeastTop();
  return { x1: SB_BEAST.x + (70 + 110) * SB_K, x2: SB_BEAST.x + (330 + 110) * SB_K, y1: top + (B.top + 40) * SB_K, y2: top + 470 * SB_K,
    mx: SB_BEAST.x + (200 + 110) * SB_K, my: top + (B.mouth + 40) * SB_K };
}

// The stage: the beast on the right, your ship on the left, a shields and health bar, and a message card.
function sbLayout(msg) {
  $("stage").style.background = BEAST_BG;
  $("nametag").textContent = "⚔️ Space Battle";
  $("beastpad").classList.remove("bhatch");
  $("beastpad").innerHTML = `<div id="sbbeast">${beastArt()}</div><div id="sbship">${shipArt(sbShipLook())}</div><div id="sbfx"></div>
    <div id="sbhud"><span id="sbshields"></span><span class="sbhp">🐲<span class="sbbar"><i id="sbhp"></i></span></span></div><div id="sbmsg">${msg || ""}</div>`;
}
const sbCard = (title, line, go) => `<div class="sbcard"><b>${title}</b>${line ? `<span>${line}</span>` : ""}<button class="big go" data-sbgo>${go}</button></div>`;
// The tab before a battle: everything standing ready.
function drawSpaceBattle() {
  sbStop();
  sbLayout(sbCard("Ready for battle?", "Dodge what your beast throws, and fire back!", "🚀 Start!"));
  sb = null; sbPlace({ t: 0, ship: { x: 110, y: 260, hit: -9 }, hp: SB_HP, shields: SB_SHIELDS, shots: [], foes: [] });
}
function sbStart() {
  sbStop();
  sbLayout();
  sb = { t: 0, ship: { x: 110, y: 260, hit: -9 }, hp: SB_HP, shields: SB_SHIELDS, shots: [], foes: [], next: 1.4, cool: 0, over: null, hurt: -9, last: performance.now() };
  sbIn.keys = {}; sbIn.ptr = null;
  sbPlace(sb);
  if (!location.search.includes("check")) sb.raf = requestAnimationFrame(sbLoop);
}
// Stopped by game.js's draw (any redraw, or leaving), B on a controller, or Esc.
function sbStop() { if (sb?.raf) cancelAnimationFrame(sb.raf); if (sb) sb.raf = 0; sb = null; sbIn.ptr = null; }
function sbLoop(now) {
  if (!sb) return;
  const dt = Math.min(.05, (now - sb.last) / 1000); sb.last = now;
  sbStep(dt);
  if (sb && !sb.over) sb.raf = requestAnimationFrame(sbLoop);
}

// One moment of the battle, dt seconds long.
function sbStep(dt) {
  const s = sb.ship, P = sbIn.pad, K = sbIn.keys;
  sb.t += dt;
  // Fly: towards the finger or mouse, or by keys, stick or D-pad.
  if (sbIn.ptr) {
    const dx = sbIn.ptr.x - s.x, dy = sbIn.ptr.y - s.y, d = Math.hypot(dx, dy), m = Math.min(d, 480 * dt);
    if (d > 1) { s.x += dx / d * m; s.y += dy / d * m; }
  } else {
    const vx = (K.ArrowRight || K.d ? 1 : 0) - (K.ArrowLeft || K.a ? 1 : 0) || P?.vx || 0, vy = (K.ArrowDown || K.s ? 1 : 0) - (K.ArrowUp || K.w ? 1 : 0) || P?.vy || 0;
    s.x += vx * 300 * dt; s.y += vy * 300 * dt;
  }
  s.x = Math.min(215, Math.max(70, s.x)); s.y = Math.min(445, Math.max(55, s.y));
  // Fire: whenever fire is held and the weapon is ready, a shot from every gun.
  sb.cool -= dt * 1000;
  const L = sbShipLook(), [dmg, every] = SB_WEAP[L.weapon] || SB_WEAP.laser, guns = (SHIPS[L.model] || SHIPS.fighter).guns, g = SHGLOW[L.glow]?.[0] || "#5cd0ff";
  if ((sbIn.ptr || sbIn.fire || K[" "] || P?.fire) && sb.cool <= 0) {
    sb.cool = every;
    for (const [gx, gy] of guns) sbAdd(sb.shots, "sbshot", sbShotArt(L.weapon, g), s.x - SB_SHIP.w / 2 + gx * .34, s.y - SB_SHIP.h / 2 + gy * .34, { dmg: dmg / guns.length });
    if (sb.t - (sb.zapped || -1) > .15) { sb.zapped = sb.t; zap(L.weapon); }
  }
  const box = sbBeastBox();
  for (const o of sb.shots) {
    o.x += 520 * dt;
    if (o.x > box.x1 && o.x < box.x2 && o.y > box.y1 && o.y < box.y2) { o.gone = true; sb.hp -= o.dmg; sb.hurt = sb.t; sbPow(o.x, o.y, g); }
    else if (o.x > 600) o.gone = true;
  }
  // The beast throws its attack at the ship: more often, and faster, the more it's hurt.
  const anger = 1 - Math.max(0, sb.hp) / SB_HP;
  sb.next -= dt;
  if (sb.next <= 0) {
    sb.next = 1.5 - anger * .75 + Math.random() * .3;
    const dx = s.x - box.mx, dy = s.y - box.my, d = Math.hypot(dx, dy) || 1, v = 190 + anger * 100;
    sbAdd(sb.foes, "sbfoe", attackArt(save.beast, 46), box.mx, box.my, { vx: dx / d * v, vy: dy / d * v });
    $("sbbeast")?.classList.remove("broar"); void $("sbbeast")?.offsetWidth; $("sbbeast")?.classList.add("broar");
  }
  for (const o of sb.foes) {
    o.x += o.vx * dt; o.y += o.vy * dt;
    if (Math.abs(o.x - s.x) < 52 && Math.abs(o.y - s.y) < 26 && sb.t - s.hit > SB_SAFE) { o.gone = true; s.hit = sb.t; sb.shields--; sbOuch(); }
    else if (o.x < -60 || o.y < -60 || o.y > 540) o.gone = true;
  }
  for (const list of [sb.shots, sb.foes]) for (let i = list.length - 1; i >= 0; i--) if (list[i].gone) { list[i].el.remove(); list.splice(i, 1); }
  if (sb.hp <= 0) sbEnd(true); else if (sb.shields <= 0) sbEnd(false);
  if (sb) sbPlace(sb);
}
// A shot or an attack on the stage.
function sbAdd(list, cls, html, x, y, more) {
  const el = document.createElement("div"); el.className = cls; el.innerHTML = html;
  $("sbfx").append(el); list.push({ el, x, y, ...more });
}
// Draw everything where it is now.
function sbPlace(S) {
  const ship = $("sbship"), beast = $("sbbeast"); if (!ship || !beast) return;
  ship.style.transform = `translate(${(S.ship.x - SB_SHIP.w / 2).toFixed(1)}px, ${(S.ship.y - SB_SHIP.h / 2).toFixed(1)}px)`;
  ship.classList.toggle("sbsafe", S.t - S.ship.hit < SB_SAFE);
  beast.style.top = `${sbTopAt(S.t).toFixed(1)}px`;
  beast.classList.toggle("sbhurt", S.t - (S.hurt ?? -9) < .4);   // held, not blinked: steady firing keeps it lit instead of strobing
  for (const o of [...S.shots, ...S.foes]) o.el.style.transform = `translate(${o.x.toFixed(1)}px, ${o.y.toFixed(1)}px) translate(-50%, -50%)`;
  $("sbshields").innerHTML = Array.from({ length: SB_SHIELDS }, (_, i) => `<span${i < S.shields ? "" : ' class="off"'}>🛡️</span>`).join("");
  $("sbhp").style.width = `${Math.max(0, S.hp / SB_HP * 100).toFixed(1)}%`;
}
function sbPow(x, y, g) {
  const p = document.createElement("div"); p.className = "sbpow"; p.style.cssText = `left:${x}px;top:${y}px;--g:${g}`;
  $("sbfx").append(p); setTimeout(() => p.remove(), 400);
}
function sbOuch() {
  const s = $("sbship"); s.classList.remove("sbhit"); void s.offsetWidth; s.classList.add("sbhit");
  if (!location.search.includes("check")) tune([[220, 1], [160, 2]], .09, "square", .08);
}
// The end: the beast gets dizzy and flops, or the ship's shields are gone.
function sbEnd(win) {
  sb.over = win ? "win" : "lose"; sb.overAt = performance.now(); sb.padLock = true;   // pad.js: the controller waits
  for (const o of [...sb.shots, ...sb.foes]) o.el.remove();
  sb.shots = []; sb.foes = []; sbIn.ptr = null;
  if (win) {
    save.beast.wins = (save.beast.wins || 0) + 1; store();
    $("sbbeast").classList.add("sbdown");
    if ($("sbwins")) $("sbwins").textContent = save.beast.wins;
    if (!location.search.includes("check")) tune([[523, 1], [659, 1], [784, 1], [1047, 3]], .14, "square", .07);
    $("sbmsg").innerHTML = sbCard("🏆 You beat your Space Beast!", `Battles won: ${save.beast.wins}`, "⚔️ Battle again");
  } else {
    $("sbship").classList.add("sbboom");
    if (!location.search.includes("check")) tune([[300, 1], [220, 1], [150, 3]], .16, "sawtooth", .07);
    $("sbmsg").innerHTML = sbCard("💥 Shields down!", "Your Space Beast wins this time.", "🔁 Try again");
  }
  // The button waits a moment first, so a tap or A press meant as firing doesn't start the next battle straight away.
  const go = $("sbmsg").querySelector("[data-sbgo]"); go.disabled = true; setTimeout(() => { go.disabled = false; }, SB_WAIT);
}

// Which ship flies: the saved one whose id is save.sbShip, else the first saved ship; with none saved, the one in the
// Shipyard now.
const sbShipSaved = () => save.ships.find(s => s.id === save.sbShip) || save.ships[0];
const sbShipLook = () => { const s = sbShipSaved(); return s ? { ...SHIP_START, ...s.pick } : save.shipyard; };
// The tab's panel: Start, which ship, how to play, and how many battles have been won. The beast is the one on the
// stage, picked from My beasts under it.
const sbPanel = () => `<div class="brow"><button class="big go" data-sbgo>🚀 Start battle!</button></div>
  <h3>Your ship</h3>${save.ships.length ? `<div class="cards sbships">${save.ships.map(s =>
    `<button class="card${s === sbShipSaved() ? " on" : ""}" data-sbship="${s.id}">${cardPic("ship", s.pick)}<div class="nm">${esc(s.name)}</div></button>`).join("")}</div>`
    : `<p class="ptip">💾 Save a ship in the Galactic Shipyard to pick it here. Until then, the one in the Shipyard flies.</p>`}
  ${save.beasts.length ? `<p class="ptip">🐲 To fight a different beast, tap it in My beasts under the stage.</p>` : ""}
  <p class="ptip">Your ship from the Galactic Shipyard against your Space Beast. Dodge what it throws, and fire back until it's beaten!</p>
  <ul class="sbhow"><li>👆 Hold your finger or the mouse on space: your ship flies there and fires.</li><li>⌨️ Arrow keys to fly, Space to fire.</li><li>🎮 Stick to fly, A to fire.</li></ul>
  <p class="ptip">🛡️ Your ship has ${SB_SHIELDS} shields. Battles won: <b id="sbwins">${save.beast.wins || 0}</b></p>`;

// Finger and mouse: hold on the stage to fly there and fire.
function sbPoint(e) { const r = $("stage").getBoundingClientRect(), k = 560 / r.width; return { x: (e.clientX - r.left) * k - 40, y: (e.clientY - r.top) * k }; }
$("stage").addEventListener("pointerdown", e => {
  if (!sbOn()) return;
  if (!sbLive()) return;
  sbIn.ptr = sbPoint(e);
  try { $("stage").setPointerCapture(e.pointerId); } catch (err) {}
  e.preventDefault();
});
// Start and Battle again on the stage's card are ordinary clicks (a tap, the mouse, a controller's A or Enter on it).
$("beastpad").addEventListener("click", e => { if (sbOn() && !sbLive() && e.target.closest("[data-sbgo]:not([disabled])")) sbStart(); });
$("stage").addEventListener("pointermove", e => { if (sbIn.ptr && sbLive()) sbIn.ptr = sbPoint(e); });
for (const t of ["pointerup", "pointercancel"]) $("stage").addEventListener(t, () => { sbIn.ptr = null; });
// Keys: arrows or WASD fly, Space fires, Enter starts, Esc stops.
const SB_KEYS = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " ", "w", "a", "s", "d"];
addEventListener("keydown", e => {
  if (!sbOn() || e.target.closest?.("input, textarea")) return;
  if (sbLive() && e.key === "Escape") { drawSpaceBattle(); return; }
  if (!sbLive() && e.key === "Enter" && !document.querySelector("dialog[open]") && !$("sbmsg")?.querySelector("[data-sbgo][disabled]")) { e.preventDefault(); sbStart(); return; }
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (sbLive() && SB_KEYS.includes(k)) { sbIn.keys[k] = true; e.preventDefault(); }
});
addEventListener("keyup", e => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; delete sbIn.keys[k]; });
