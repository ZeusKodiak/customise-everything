// Playing with a game controller (the browser's Gamepad API). A glowing highlight (.padfocus) moves between the
// things you can press: the left stick or the D-pad moves it to the nearest one in that direction (padMove), A presses
// it, B goes back (closes a question or the setup, or leaves a building for the map), X saves, Y is Surprise me!,
// LB and RB change tab, Start is full screen, and the right stick scrolls the page.
// On the map (town or space) the sticks and D-pad scroll it instead, under a ring in the middle (#padaim): whatever is
// under the ring (or nearest it) glows, and A goes in or taps it; Y (or Select) opens 🎨 Customise town. While customising,
// the highlight jumps between things as elsewhere.
// In the Playground's Playtime a hand moves over the stage instead (padHand).
// On the stage, A picks up a thing in a room or a guest at a party (padGrab: a pretend pointer, so room.js and
// party.js drag it as they would a finger), the stick or D-pad moves it, and A or B puts it down.
// Settings are for this computer, not the save: localStorage PAD_KEY = { on, swap } (swap: A and B change places,
// as on Nintendo controllers). The 🎮 Controller button on the title screen opens padSetup.
// A tap or click hides the highlight until the controller is used again.
const PAD_KEY = "customise-everything-pad";
const padSet = { on: true, swap: false, ...JSON.parse(localStorage.getItem(PAD_KEY) || "{}") };
const padHere = () => padSet.on && [...(navigator.getGamepads?.() || [])].some(g => g?.connected);   // is there one, so its buttons are worth showing?
const padStore = () => localStorage.setItem(PAD_KEY, JSON.stringify(padSet));
const PAD_B = { a: 0, b: 1, x: 2, y: 3, lb: 4, rb: 5, lt: 6, rt: 7, back: 8, start: 9, up: 12, down: 13, left: 14, right: 15 };
// What a button is called on the player's controller: Nintendo ones (swap) have A and B, and X and Y, the other way round.
const padName = k => ({ up: "▲", down: "▼", left: "◀", right: "▶" })[k] || (padSet.swap && { x: "Y", y: "X" }[k]) || k.toUpperCase();
let padEl = null, padShown = false, padWas = {}, padRepeat = {}, padLoop = 0;

// Where the highlight can go: inside an open question or the setup box only; on the opening screens only them;
// on the map the buildings and the map's buttons; elsewhere the header and the panels.
function padScope() {
  return [...document.querySelectorAll("dialog[open]")].pop() || (document.documentElement.classList.contains("intro") && $("intro")) || document.body;
}
// In Playtime the whole stage is one thing to go to: a hand takes over there (padHand).
const PAD_ITEMS = "button:not([disabled]), a[href], input:not([type=hidden]), select, .card, [data-b], [data-d], [data-sp], #stage .it, [data-go], [data-act], [data-g], [data-gx], #tqpad [data-sq], #gmpad [data-gmsq], #pgpad, #pgpad [data-pgspot]";
function padItems() {
  const sc = padScope(), town = document.body.classList.contains("intown");
  return [...sc.querySelectorAll(PAD_ITEMS)].filter(el => {
    if (sc === document.body && (el.closest("dialog") || el.closest("#intro"))) return false;
    if (town ? el.closest("main") : el.closest("#town")) return false;
    if (townEdit && ["monster", "ocean"].includes(world) && el.closest("#townmap")) return false;   // only the town's buildings can be picked
    if (el.id === "pgpad" ? !pyLive() : el.closest("#pgpad") && (pyLive() || !el.dataset.pgspot)) return false;
    if (el.closest("#pyhud")) return false;   // B and Y do those
    const r = el.getBoundingClientRect();
    return r.width > 2 && r.height > 2 && getComputedStyle(el).visibility !== "hidden";
  });
}
// The middle of a thing; on the map, things far off the visible part don't count.
const padMid = el => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, r }; };
function padShow(el) {
  document.querySelectorAll(".padfocus").forEach(e => e.classList.remove("padfocus"));
  padHandOff(); padEl = el; padShown = !!el;
  if (!el) return; if (el.id === "pgpad") return padHandOn();
  el.classList.add("padfocus");
  if (el.closest("#townmap")) { const m = $("townmap"), a = padMid(el), b = m.getBoundingClientRect(), z = +document.documentElement.style.zoom || 1;
    m.scrollBy({ left: (a.x - (b.left + b.width / 2)) / z, top: (a.y - (b.top + b.height / 2)) / z, behavior: "smooth" }); }
  else el.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
  if (el.matches("button, input, select, a")) el.focus({ preventScroll: true });
}
// A good place to start: what's already chosen, or on the map the building nearest the middle.
function padStart(items) {
  const sc = padScope();
  if (sc !== document.body) return items.find(el => el.matches(".go, .pgo")) || items[0];
  if (townEdit) return items.find(el => el.matches("#townpanel button:not([data-tdone])")) || items[0];
  if (document.body.classList.contains("intown")) {
    const m = $("townmap").getBoundingClientRect(), cx = m.left + m.width / 2, cy = m.top + m.height / 2, B = items.filter(el => el.matches("[data-b]"));
    return B.sort((p, q) => { const a = padMid(p), b = padMid(q); return Math.hypot(a.x - cx, a.y - cy) - Math.hypot(b.x - cx, b.y - cy); })[0] || items[0];
  }
  return (fjTab() && items.find(el => el.matches("#fjcard .go"))) || (gmPlayTab() && items.find(el => el.matches("#bqcard .go"))) || items.find(el => el.matches("#options .on")) || items.find(el => el.matches("#options button")) || items[0];
}
// Move the highlight to the nearest thing in a direction: mostly along it, a little to the side.
function padMove(dx, dy) {
  const items = padItems();
  if (!items.length) return;
  if (!padShown || !padEl || !items.includes(padEl)) return padShow(padStart(items));
  const a = padMid(padEl);
  let best = null, bestScore = Infinity;
  for (const el of items) {
    if (el === padEl || padEl.contains(el) || el.contains(padEl)) continue;
    const b = padMid(el), along = (b.x - a.x) * dx + (b.y - a.y) * dy, side = Math.abs((b.x - a.x) * dy - (b.y - a.y) * dx);
    // Things that overlap in the other direction count as straight ahead (a row of buttons, a column).
    const inLine = dx ? b.r.bottom > a.r.top + 2 && b.r.top < a.r.bottom - 2 : b.r.right > a.r.left + 2 && b.r.left < a.r.right - 2;
    if (along <= 2) continue;
    const score = along + side * (inLine ? .3 : 2.5);
    if (score < bestScore) { bestScore = score; best = el; }
  }
  if (best) padShow(best);
}
// The map with a controller: scroll, and aim with the ring in the middle.
const padMapMode = () => padSet.on && document.body.classList.contains("intown") && !townEdit && !document.querySelector("dialog[open]") && !document.documentElement.classList.contains("intro");
// The ring sits in the middle of the map box; once the map can't scroll any further, moving on slides the ring
// itself towards that edge (`padOff`, in map pixels from the middle), so things near the edges can be reached too.
let padOff = { x: 0, y: 0 };
function padGlideMap(dx, dy) {
  const m = $("townmap");
  const axis = (d, k, sk, size, max) => {
    if (!d) return;
    const o = padOff[k];
    if (o && Math.sign(d) !== Math.sign(o)) { const n = o + d; if (Math.sign(n) === Math.sign(o)) { padOff[k] = n; return; } padOff[k] = 0; d = n; }
    const before = m[sk]; m[sk] = before + d;
    if (d < 0 ? m[sk] <= 0 : m[sk] >= max - 1) { const lim = size / 2 - 30; padOff[k] = Math.max(-lim, Math.min(lim, padOff[k] + d - (m[sk] - before))); }
  };
  axis(dx, "x", "scrollLeft", m.clientWidth, m.scrollWidth - m.clientWidth);
  axis(dy, "y", "scrollTop", m.clientHeight, m.scrollHeight - m.clientHeight);
}
function padAim() {
  const m = $("townmap"), r = m.getBoundingClientRect(), z = r.width / m.offsetWidth || 1;
  // An offset left over from before (the map was redrawn or scrolled by hand) only counts while it's still at that edge.
  if (padOff.x > 0 ? m.scrollLeft < m.scrollWidth - m.clientWidth - 1 : padOff.x < 0 && m.scrollLeft > 0) padOff.x = 0;
  if (padOff.y > 0 ? m.scrollTop < m.scrollHeight - m.clientHeight - 1 : padOff.y < 0 && m.scrollTop > 0) padOff.y = 0;
  const cx = r.left + (m.clientLeft + m.clientWidth / 2 + padOff.x) * z, cy = r.top + (m.clientTop + m.clientHeight / 2 + padOff.y) * z;
  let ring = $("padaim");
  if (!ring) { ring = document.createElement("div"); ring.id = "padaim"; $("town").append(ring); }
  ring.style.left = m.offsetLeft + m.clientLeft + m.clientWidth / 2 + padOff.x + "px"; ring.style.top = m.offsetTop + m.clientTop + m.clientHeight / 2 + padOff.y + "px";
  $("town").classList.add("aiming"); $("townEditBtn").dataset.key = padName("y");   // the button says which to press (on a Nintendo one that's X)
  // Right under the ring (secrets too, so they can be found), or else the nearest building or thing close by.
  let el = document.elementFromPoint(cx, cy)?.closest("#townmap [data-b], #townmap [data-d], #townmap [data-sp], #townmap [data-secret]");
  if (!el) {
    let best = 70;
    for (const c of m.querySelectorAll("[data-b], [data-d], [data-sp]")) {
      const b = c.getBoundingClientRect(), d = Math.hypot(Math.max(b.left - cx, 0, cx - b.right), Math.max(b.top - cy, 0, cy - b.bottom));
      if (d < best) { best = d; el = c; }
    }
  }
  if (el !== padEl || !padShown) { document.querySelectorAll(".padfocus").forEach(e => e.classList.remove("padfocus")); padEl = el || null; el?.classList.add("padfocus"); }
  padShown = true;
}
const padAimOff = () => { $("town")?.classList.remove("aiming"); padOff = { x: 0, y: 0 }; };
// The stage with a controller: pick a thing up, move it, put it down, through pretend pointer events.
let padHold = null;
const padPointer = (type, target, x, y) => target.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, pointerId: 77, isPrimary: true, pointerType: "mouse" }));
function padGrab(el) {
  const a = padMid(el);
  padHold = { x: a.x, y: a.y, key: padKey(el) };
  padPointer("pointerdown", el, a.x, a.y);
  document.body.classList.add("padholding");
  toast("🎮 Move it with the stick, then press A to put it down.", 2200);
}
function padDrop() {
  if (!padHold) return;
  padPointer("pointerup", $("stage"), padHold.x, padHold.y);
  const key = padHold.key; padHold = null; document.body.classList.remove("padholding");
  padShow(padItems().find(x => padKey(x) === key) || null);   // the highlight stays on what was put down
}
function padCarry(dx, dy) {
  const r = $("stage").getBoundingClientRect();
  padHold.x = Math.min(r.right - 4, Math.max(r.left + 4, padHold.x + dx)); padHold.y = Math.min(r.bottom - 4, Math.max(r.top + 4, padHold.y + dy));
  padPointer("pointermove", $("stage"), padHold.x, padHold.y);
}
// The hand in the Playground's Playtime (playtime.js), in stage pixels: the stick moves it, and A is a finger: a tap, or held down and moved, a drag.
// Somebody standing about stays picked up when A's let go, till it's pressed again, as in a room. It can't leave the stage by
// accident: only B does that (first stopping a game, if there's one on), so nobody gets lost in the buttons.
let padHand = null;
const padHandOn = () => { document.activeElement?.blur?.(); padHand = { x: 430, y: 330, down: false, stuck: false }; const h = document.createElement("div"); h.id = "pyhand"; h.innerHTML = "<i></i>"; $("pyhand")?.remove(); $("pgpad").append(h); padHandAim(); };
function padHandOff() { if (!padHand) return; const H = padHand; padHand = null; if (H.down || H.stuck) padPointer("pointerup", $("stage"), ...padHandAt(H)); $("pyhand")?.remove(); document.querySelectorAll(".padfocus").forEach(e => e.classList.remove("padfocus")); }
const padHandAt = H => { const r = $("stage").getBoundingClientRect(), z = r.width / PARTY_W; return [r.left + H.x * z, r.top + H.y * z]; };
// What the hand's on: somebody or something right under it or close by, or else a ride.
function padHandAim() {
  const H = padHand, [x, y] = padHandAt(H), under = document.elementFromPoint(x, y)?.closest("#pgpad [data-g], #pgpad [data-py], #pgpad [data-pgspot]"); let el = under;
  const near = (q, far) => { let best = far * $("stage").getBoundingClientRect().width / PARTY_W, got = null; for (const c of $("pgpad").querySelectorAll(q)) { if (pyKids.some(k => k.el === c && k.do.n === "hide")) continue; const m = padMid(c), d = Math.hypot(m.x - x, m.y - y); if (d < best) { best = d; got = c; } } return got; };
  if (!under?.dataset.py) el = near("[data-py]", 45) || (under?.dataset.g ? under : near("[data-g]", 62)) || under;   // a ball or a bubble before anybody standing in the way
  if (H.down || H.stuck) el = null; if (el !== H.el) { document.querySelectorAll(".padfocus").forEach(e => e.classList.remove("padfocus")); H.el = el; el?.classList.add("padfocus"); }
  const h = $("pyhand"); h.firstElementChild.style.cssText = `left:${H.x.toFixed(1)}px;top:${H.y.toFixed(1)}px`; h.className = H.down || H.stuck ? "grab" : ""; h.dataset.say = H.stuck ? "A: put down" : "A: tap or pick up";
}
const padHandOut = () => padShow(padItems().find(el => el.matches("#options [data-pgall]")) || padStart(padItems().filter(el => el.id !== "pgpad")));
function padHandTick(held, vx, vy) {
  const H = padHand, now = k => held[k] && !padWas[k];
  if (now("start")) PAD_DO.start(); if (now("x") && pyGame?.n === "dance") pyClick({ pynext: "" }); if (now("y") && pyGame?.n === "dance") { pyMusic(); $("options").innerHTML = pgPlayPanel(); pyHud(); }
  if (now("b")) { if (H.stuck || H.down) { padPointer("pointerup", $("stage"), ...padHandAt(H)); H.stuck = H.down = false; } else return pyClick({ pyquit: "" }); }
  const x = H.x + vx * 10, y = H.y + vy * 10; H.x = Math.max(12, Math.min(PARTY_W - 12, x)); H.y = Math.max(12, Math.min(468, y));
  if ((vx || vy) && (H.down || H.stuck)) padPointer("pointermove", $("stage"), ...padHandAt(H));
  const hud = !H.down && !H.stuck && document.elementFromPoint(...padHandAt(H))?.closest("#pyhud button"); if (now("a") && hud) return hud.click();
  if (now("a")) { if (H.stuck) { H.stuck = false; padPointer("pointerup", $("stage"), ...padHandAt(H)); } else if (H.el?.isConnected) { padPointer("pointerdown", H.el, ...padHandAt(H)); H.down = !!pyHold; } }
  else if (!held.a && H.down) { H.down = false; const k = pyHold?.k; if (k && !pyHold.moved && ["stand", "walk", "trick"].includes(k.do.n)) H.stuck = true; else padPointer("pointerup", $("stage"), ...padHandAt(H)); }
  if (H.stuck && !pyHold) H.stuck = false; padHandAim();
}
// Press the highlighted thing: a click, or on the map the same as a tap (town.js).
function padPress() {
  if (padHold) return padDrop();
  if (padMapMode()) { padAim(); if (!padEl) return toast("🎮 Move the ring over a building, then press A.", 2000); }
  if (!padShown || !padEl || !padEl.isConnected) {
    const items = padItems();
    if (!items.length && document.documentElement.classList.contains("intro")) return $("intro").click();   // the logo: on to the title
    return padShow(padStart(items));
  }
  const el = padEl;
  if (el.matches("#stage .it, [data-g]")) return padGrab(el);
  if (el.closest("#townmap")) {
    if (townEdit) return pickBuilding(el.dataset.b || null);
    if (el.dataset.secret) return findSecret(el.dataset.secret);
    if (el.dataset.b) return enterBuilding(el.dataset.b);
    if (el.dataset.sp) return spaceTap(el.dataset.sp);
    if (el.dataset.d) return tapDecor(el.dataset.d);
  }
  if (el.matches("#pgpad [data-pgspot]")) { const a = padMid(el), key = padKey(el); padPointer("pointerdown", el, a.x, a.y); return padShow(padItems().find(x => padKey(x) === key) || null); }   // a ride at the Playground
  if (el.matches("input:not([type=checkbox])")) return el.focus();
  if (el.click) el.click(); else el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));   // drawings have no click()
  if (el.matches("[data-pgall], [data-pygame]") && (pgAll || pyGame)) return padShow($("pgpad"));   // off to play
  // What was pressed may have been redrawn: the highlight moves to its new copy (same id and data-…), if there is one.
  const key = padKey(el);
  setTimeout(() => { if (!el.isConnected && padShown) padShow(padItems().find(x => padKey(x) === key) || null); }, 60);
}
const padKey = el => el.tagName + el.id + JSON.stringify({ ...el.dataset }) + (el.dataset && Object.keys(el.dataset).length ? "" : el.textContent.trim());
// B: close a question (its Cancel), the setup box, or leave a building for the map.
function padBack() {
  if (padHold) return padDrop();
  const d = [...document.querySelectorAll("dialog[open]")].pop();
  if (d) { const no = d.querySelector('button[value="no"], button[value="cancel"], [data-padclose]'); return no ? no.click() : d.close(); }
  if (document.documentElement.classList.contains("intro")) return;
  if (townEdit) return $("townpanel").querySelector("[data-tdone]")?.click();
  const home = document.querySelector("[data-town]"); if (home && !document.body.classList.contains("intown")) { home.click(); padShow(null); }
}
function padTab(step) {
  if (reading) return turnPage(step);   // LB and RB turn a book's pages (library.js)
  if (world === "ocean" && document.body.classList.contains("intown") && !document.querySelector("dialog[open]")) return ocLevel(step);
  if (document.body.classList.contains("intown") || !AREAS[area]) return;
  const GR = AREAS[area].groups, T = GR ? Object.values(GR).flat() : Object.keys(AREAS[area].tabs); if (!T.length) return;   // on through every group
  tab = T[(T.indexOf(tab) + step + T.length) % T.length]; render(); padShow(null);
}
const padVisible = id => { const el = $(id); return el && el.offsetParent !== null && !el.closest("dialog:not([open])") ? el : null; };
// 🎨 Customise, on the town's map and the Monster Dimension's (space has none): the highlight goes to its panel.
function padCustom() {
  if (!document.body.classList.contains("intown") || world === "space" || world === "pole" || townEdit) return; $("townEditBtn").click(); padAimOff(); padShow(padStart(padItems())); }
const PAD_DO = {
  a: () => padPress(), b: () => padBack(), lb: () => padTab(-1), rb: () => padTab(1),
  x: () => document.body.classList.contains("intown") && world === "ocean" && !townEdit && !document.querySelector("dialog[open]") ? ocBook() : padVisible("selfsave") ? toast("💾 Clothes save by themselves now!", 2000) : padVisible("saveBtn")?.click(), y: () => document.body.classList.contains("intown") ? padCustom() : padVisible("surprise")?.click(), start: () => $("fullBtn")?.click(),
  back: () => padCustom(),
  up: () => padMove(0, -1), down: () => padMove(0, 1), left: () => padMove(-1, 0), right: () => padMove(1, 0),
};
// One look at the controller: buttons pressed since last time (directions repeat while held), right stick scrolls.
function padTick(gp) {
  const held = {};
  for (const [name, i] of Object.entries(PAD_B)) held[name] = !!gp.buttons[i]?.pressed;
  if (padSet.swap) [held.a, held.b] = [held.b, held.a];
  const [lx = 0, ly = 0, rx = 0, ry = 0] = gp.axes;
  if (lx < -.5) held.left = true; if (lx > .5) held.right = true; if (ly < -.5) held.up = true; if (ly > .5) held.down = true;
  const now = performance.now(), dirs = ["up", "down", "left", "right"];
  // During a space battle (spacebattle.js) the stick and D-pad fly the ship and A fires. Nothing else works until it's
  // over, so B or a tab button can't end it by accident.
  if (padSet.on && sbOn() && sbLive()) {
    sbIn.pad = { vx: Math.abs(lx) > .2 ? lx : held.left ? -1 : held.right ? 1 : 0, vy: Math.abs(ly) > .2 ? ly : held.up ? -1 : held.down ? 1 : 0, fire: held.a };
    padWas = held; return;
  }
  sbIn.pad = null;
  // Just after a battle ends the controller does nothing until the card's button is ready and every button and the
  // stick have been let go, so a press meant as firing or flying can't leave the battle or start the next one. Then the
  // highlight goes on Battle again.
  if (padSet.on && sbOn() && sb?.padLock) {
    const busy = Object.values(held).some(Boolean) || Math.abs(lx) > .2 || Math.abs(ly) > .2;
    if (!busy && now - sb.overAt > SB_WAIT) { sb.padLock = false; const go = $("sbmsg")?.querySelector("[data-sbgo]"); if (go) padShow(go); }
    padWas = held; return;
  }
  // A quest's game (questgames.js): the stick or D-pad moves the hero, and A swings. Afterwards it waits, like a battle.
  if (padSet.on && qgOn() && qgLive()) {
    qgIn.pad = { vx: Math.abs(lx) > .2 ? lx : held.left ? -1 : held.right ? 1 : 0, vy: Math.abs(ly) > .2 ? ly : held.up ? -1 : held.down ? 1 : 0 };
    if (held.a && !padWas.a) qg.G.hit(null);
    padWas = held; return;
  }
  qgIn.pad = null;
  if (padSet.on && qgOn() && qg?.padLock) {
    const busy = Object.values(held).some(Boolean) || Math.abs(lx) > .2 || Math.abs(ly) > .2;
    if (!busy && now - qg.overAt > QG_WAIT) { qg.padLock = false; const go = $("qgmsg")?.querySelector("[data-qggo]"); if (go) padShow(go); }
    padWas = held; return;
  }
  // Wrapping presents in the Elves' Workshop (elfwork.js): A, B, X and Y are the four papers. Its card waits like the others.
  if (padSet.on && ewOn() && ewLive()) { EW_PAPER.forEach((p, i) => { if (held[p.pad] && !padWas[p.pad]) ewWrap(i); }); ew.padAt = now; padWas = held; return; }
  if (padSet.on && ewOn() && ew?.padLock) {
    const go = $("ewmsg")?.querySelector("[data-ewgo]"), busy = Object.values(held).some(Boolean) || Math.abs(lx) > .2 || Math.abs(ly) > .2; if (busy) ew.padAt = now;
    if (!busy && go && !go.disabled) { ew.padLock = false; padShow(go); }
    padWas = held; return;
  }
  // The ninja class (oldninja.js): each move has its own button. Its card waits like the others.
  if (padSet.on && odNinja() && NJ && NJ.phase !== "over") {
    const m = Object.keys(NJ_MOVES).slice(0, NJ_BELTS[NJ.belt].moves).find(m => held[NJ_MOVES[m].pad] && !padWas[NJ_MOVES[m].pad]); if (m) njPress(m);
    NJ.padAt = now; padWas = held; return;
  }
  if (padSet.on && odNinja() && NJ?.padLock) {
    const go = $("njcard")?.querySelector("[data-njgo]"), busy = Object.values(held).some(Boolean) || Math.abs(lx) > .2 || Math.abs(ly) > .2; if (busy) NJ.padAt = now;
    if (!busy && go && !go.closest(".wait")) { NJ.padLock = false; padShow(go); }
    padWas = held; return;
  }
  // Smashing the Wall of Horror (wallsmash.js): the stick or D-pad aims, A throws, LB and RB (or the triggers) choose what. Its
  // card waits like the fortress's.
  if (padSet.on && area === "Horror" && whLive()) {
    whIn.pad = { vx: Math.abs(lx) > .2 ? lx : held.left ? -1 : held.right ? 1 : 0, vy: Math.abs(ly) > .2 ? ly : held.up ? -1 : held.down ? 1 : 0 };
    const now1 = k => held[k] && !padWas[k];
    if (now1("a")) whThrow(); if (now1("lb") || now1("lt")) whNext(-1); if (now1("rb") || now1("rt")) whNext(1);
    padWas = held; return;
  }
  whIn.pad = null;
  if (padSet.on && area === "Horror" && wh?.padLock) {
    const go = $("whcard")?.querySelector("[data-whgo]"), busy = Object.values(held).some(Boolean) || Math.abs(lx) > .2 || Math.abs(ly) > .2; if (busy) wh.padAt = now;
    if (!busy && go && !go.disabled) { wh.padLock = false; padShow(go); }
    padWas = held; return;
  }
  // A lesson at the School (schoolquiz.js): A, B, X and Y are the answers, LB shows how, RB reads it out, Select leaves. A for the next one.
  if (padSet.on && sqLive()) {
    const now1 = k => held[k] && !padWas[k], i = ["a", "b", "x", "y"].findIndex(now1);
    if (now1("lb")) sqHint(); else if (now1("rb")) sqRead(); else if (now1("back")) { sqStop(); render(); }
    else if (sq.phase === "right" || sq.phase === "told") { if (now1("a") || now1("start")) sqNext(); } else if (i >= 0) sqPick(i);
    padWas = held; return;
  }
  if (padSet.on && area === "School" && sq?.padLock) {
    const go = $("sqbox")?.querySelector("[data-sqgo]"), busy = Object.values(held).some(Boolean) || Math.abs(lx) > .2 || Math.abs(ly) > .2; if (busy) sq.padAt = now;
    if (!busy && go && !go.disabled) { sq.padLock = false; padShow(go); }
    padWas = held; return;
  }
  // The sea serpent (serpent.js): the stick or D-pad slides the cannon, A (or X) held fires, LT or RT calls for help.
  if (padSet.on && area === "Atlantis" && spLive()) {
    spIn.pad = { vx: Math.abs(lx) > .2 ? lx : held.left ? -1 : held.right ? 1 : 0, fire: !!(held.a || held.x) }; if (["lt", "rt", "y"].some(k => held[k] && !padWas[k])) spHelp();
    padWas = held; return;
  }
  spIn.pad = null;
  if (padSet.on && area === "Atlantis" && sp?.padLock) {
    const go = $("spcard")?.querySelector(".go"), busy = Object.values(held).some(Boolean) || Math.abs(lx) > .2 || Math.abs(ly) > .2;
    if (!busy && go && !go.disabled) { sp.padLock = false; padShow(go); }
    padWas = held; return;
  }
  // The underwater perils (perils.js): the stick or D-pad swims, and any of A, X, LT and RT held zaps.
  if (padSet.on && area === "SeaHQ" && peLive()) {
    peIn.pad = { vx: Math.abs(lx) > .2 ? lx : held.left ? -1 : held.right ? 1 : 0, vy: Math.abs(ly) > .2 ? ly : held.up ? -1 : held.down ? 1 : 0, fire: ["a", "x", "lt", "rt"].some(k => held[k]) };
    padWas = held; return;
  }
  peIn.pad = null;
  if (padSet.on && area === "SeaHQ" && pe?.padLock) {
    const go = $("pecard")?.querySelector(".go"), busy = Object.values(held).some(Boolean) || Math.abs(lx) > .2 || Math.abs(ly) > .2; if (busy) pe.padAt = now;
    if (!busy && go && !go.disabled) { pe.padLock = false; padShow(go); }
    padWas = held; return;
  }
  // The Trolley Dash (trolley.js): the stick or D-pad drives.
  if (padSet.on && area === "Market" && tdLive()) {
    tdIn.pad = { vx: Math.abs(lx) > .2 ? lx : held.left ? -1 : held.right ? 1 : 0, vy: Math.abs(ly) > .2 ? ly : held.up ? -1 : held.down ? 1 : 0 };
    padWas = held; return;
  }
  tdIn.pad = null;
  if (padSet.on && area === "Market" && td?.padLock) {
    const go = $("tdcard")?.querySelector(".go"), busy = Object.values(held).some(Boolean) || Math.abs(lx) > .2 || Math.abs(ly) > .2;
    if (!busy && go && !go.disabled) { td.padLock = false; padShow(go); }
    padWas = held; return;
  }
  // The Board Games Shop's games (boardplay.js): A rolls, shouts or puts a mark, the stick or D-pad chooses a square, X is the bomb. Two people at snap: LB is the left one, A the right.
  if (padSet.on && area === "Games" && bqLive()) {
    const down = k => held[k] && !padWas[k], way = Math.max(Math.abs(lx), Math.abs(ly)) > .55 ? Math.abs(lx) > Math.abs(ly) ? lx > 0 ? "right" : "left" : ly > 0 ? "down" : "up" : "", two = bq.type === "snap" && bq.pl.every(P => !P.bot);
    if (down("a")) bqIn.press = two ? "p1" : "go"; else if (two && (down("lb") || down("left"))) bqIn.press = "p0"; else if (bq.type === "ox") { const d = ["left", "right", "up", "down"].find(down) || (way !== bqIn.way ? way : ""); if (d) bqIn.press = d; else if (down("x")) bqIn.press = "bomb"; }
    bqIn.way = way; if (down("b")) { bqStop(); render(); const go = $("bqcard").querySelector(".go"); if (go) padShow(go); }
    padWas = held; return;
  }
  if (padSet.on && area === "Games" && bq?.padLock) {
    const go = $("bqcard")?.querySelector(".go"), busy = Object.values(held).some(Boolean) || Math.abs(lx) > .2 || Math.abs(ly) > .2;
    if (!busy && go && !go.disabled) { bq.padLock = false; padShow(go); }
    padWas = held; return;
  }
  // The Farm's jobs (farmwork.js): the stick or D-pad moves, A does it, LB and RB milk each side, Y is "That'll do!".
  if (padSet.on && area === "Farm" && fjLive()) {
    fjIn.pad = { vx: Math.abs(lx) > .2 ? lx : held.left ? -1 : held.right ? 1 : 0, vy: Math.abs(ly) > .2 ? ly : held.up ? -1 : held.down ? 1 : 0 }; const down = k => held[k] && !padWas[k];
    if (fj.job === "milk") { if (down("lb") || down("left")) fjIn.press = "l"; else if (down("rb") || down("right")) fjIn.press = "r"; else if (down("a")) fjIn.press = "go"; } else if (down("a") && fj.job !== "shear") fjIn.press = "go"; else if (down("y") && fj.job === "shear") fjIn.press = "enough";
    if (down("b")) { fjStop(); render(); const go = $("fjcard").querySelector(".go"); if (go) padShow(go); }
    padWas = held; return;
  }
  fjIn.pad = null;
  if (padSet.on && area === "Farm" && fj?.padLock) {
    const go = $("fjcard")?.querySelector(".go"), busy = Object.values(held).some(Boolean) || Math.abs(lx) > .2 || Math.abs(ly) > .2;
    if (!busy && go && !go.disabled) { fj.padLock = false; padShow(go); }
    padWas = held; return;
  }
  // The King of the Monsters (kingfight.js): the stick or D-pad runs, each artefact fires with its own button held (KF_PAD), LT or RT is the power.
  if (padSet.on && area === "Throne" && kfLive()) {
    kfIn.pad = { vx: Math.abs(lx) > .2 ? lx : held.left ? -1 : held.right ? 1 : 0, fire: false };
    const now1 = k => held[k] && !padWas[k], B = KF_PAD.slice(0, kf.arms.length); let i = B.findIndex(now1); if (i < 0 && !held[B[kf.arm]]) i = B.findIndex(k => held[k]);   // the newest pressed, else one still held
    if (i >= 0 && i !== kf.arm) kfWield(i, true); kfIn.pad.fire = !!held[B[kf.arm]]; if (["lt", "rt"].some(now1)) kfPower();
    padWas = held; return;
  }
  kfIn.pad = null;
  if (padSet.on && area === "Throne" && kf?.padLock) {
    const go = $("kfcard")?.querySelector(".go, [data-kfmono]"), busy = Object.values(held).some(Boolean) || Math.abs(lx) > .2 || Math.abs(ly) > .2; if (busy) kf.padAt = now;
    if (!busy && go && !go.disabled) { kf.padLock = false; padShow(go); }
    padWas = held; return;
  }
  // An attack on the Doom Fortress (fortsiege.js): the stick or D-pad aims (and is helped: foAssist), A fires, LB and RB jump to
  // another attacker, and any other button is the doom power. Then it waits.
  if (padSet.on && area === "Fortress" && foLive()) {
    foIn.pad = { vx: Math.abs(lx) > .2 ? lx : held.left ? -1 : held.right ? 1 : 0, vy: Math.abs(ly) > .2 ? ly : held.up ? -1 : held.down ? 1 : 0 };
    const now1 = k => held[k] && !padWas[k]; foGame.help = foGame.padUsed = true;
    if (now1("lb")) foJump(-1); if (now1("rb")) foJump(1); if (now1("a")) foFire(); if (["y", "x", "b", "lt", "rt"].some(now1)) foDoom();
    padWas = held; return;
  }
  foIn.pad = null;
  if (padSet.on && area === "Fortress" && foGame?.padLock) {
    const go = $("focard")?.querySelector("[data-foat]"), busy = Object.values(held).some(Boolean) || Math.abs(lx) > .2 || Math.abs(ly) > .2; if (busy) foGame.padAt = now;
    if (!busy && go && !go.disabled) { foGame.padLock = false; padShow(go); }
    padWas = held; return;
  }
  // The Shadow Labyrinth (labyrinth.js): the stick or D-pad walks. Afterwards it waits, like a battle.
  if (padSet.on && lbOn() && lbLive()) {
    lbIn.pad = { vx: Math.abs(lx) > .3 ? lx : held.left ? -1 : held.right ? 1 : 0, vy: Math.abs(ly) > .3 ? ly : held.up ? -1 : held.down ? 1 : 0 };
    if (lbIn.pad.vx || lbIn.pad.vy) lbIn.ptr = null;
    padWas = held; return;
  }
  lbIn.pad = null;
  if (padSet.on && lbOn() && lb?.padLock) {
    const busy = Object.values(held).some(Boolean) || Math.abs(lx) > .2 || Math.abs(ly) > .2;
    if (!busy && now - lb.overAt > QG_WAIT) { lb.padLock = false; const go = $("lbmsg")?.querySelector("[data-lbgo]"); if (go) padShow(go); }
    padWas = held; return;
  }
  // The same while landing on the moon (moon.js): the stick or D-pad steers, up or A fires the engine.
  if (padSet.on && luOn() && luLive()) { luIn.pad = { x: Math.abs(lx) > .2 ? lx : held.left ? -1 : held.right ? 1 : 0, up: held.up || held.a || ly < -.4 }; padWas = held; return; }
  luIn.pad = null;
  // The hand at the Playground.
  if (padHand && !pyLive()) padHandOff();
  if (padSet.on && padHand && !document.querySelector("dialog[open]")) {
    padHandTick(held, Math.abs(lx) > .2 ? lx : held.left ? -1 : held.right ? 1 : 0, Math.abs(ly) > .2 ? ly : held.up ? -1 : held.down ? 1 : 0); padWas = held; return;
  }
  // Moving on the map scrolls it, and moving while holding something on the stage carries it: no jumping about.
  const glide = padSet.on && (padHold || padMapMode());
  if (glide) {
    const vx = Math.abs(lx) > .2 ? lx : held.left ? -1 : held.right ? 1 : 0, vy = Math.abs(ly) > .2 ? ly : held.up ? -1 : held.down ? 1 : 0;
    if (padHold) { if (vx || vy) padCarry(vx * 7, vy * 7); }
    else if (vx || vy || Object.values(held).some(Boolean)) { if (vx || vy) padGlideMap(vx * 16, vy * 16); padAim(); }
    for (const k of dirs) delete held[k];
  }
  for (const k in held) {
    if (held[k] && !padWas[k]) { padRepeat[k] = now + 380; padSetupLit(k, true); if (padSet.on) PAD_DO[k]?.(); }
    else if (held[k] && dirs.includes(k) && now > padRepeat[k]) { padRepeat[k] = now + 130; if (padSet.on) PAD_DO[k](); }
    else if (!held[k] && padWas[k]) padSetupLit(k, false);
  }
  padWas = held;
  if (padSet.on && (Math.abs(rx) > .2 || Math.abs(ry) > .2)) {
    const map = document.body.classList.contains("intown");
    (reading ? $("bktext") : map ? $("townmap") : document.scrollingElement).scrollBy(rx * 18, ry * 18);
    if (map && padMapMode()) padAim();
  }
}
// Something went wrong with a press: put everything down and carry on. What's still held doesn't count again until it's let go.
function padOops(gp, e) {
  console.error("controller:", e); padWas = Object.fromEntries(Object.entries(PAD_B).map(([k, i]) => [k, !!gp.buttons[i]?.pressed])); padHold = null; document.body.classList.remove("padholding");
  try { padShow(null); } catch (err) { padHand = padEl = null; padShown = false; }
}
function padRun() {
  padLoop = 0;
  const gp = [...(navigator.getGamepads?.() || [])].find(g => g && g.connected);
  if (!gp) return;
  padLoop = requestAnimationFrame(padRun);   // first, so nothing that goes wrong below can ever stop the controller
  try { padTick(gp); } catch (e) { padOops(gp, e); }
}
addEventListener("gamepadconnected", e => {
  if (!padLoop) padLoop = requestAnimationFrame(padRun);
  padSetupDraw();
  if (padSet.on) toast("🎮 Controller ready! Move with the stick, A to press, B to go back.", 3200);
});
addEventListener("gamepaddisconnected", () => { padSetupDraw(); padShow(null); });
// A tap or click puts the controller's highlight away.
addEventListener("pointerdown", e => { if (e.isTrusted && (padShown || padHold || padHand)) { padHold = null; document.body.classList.remove("padholding"); padShow(null); padAimOff(); } }, true);

// --- The setup box: is a controller found, which buttons are being pressed, on/off, swap A and B, what each does.
const PAD_HELP = [["Stick / D-pad", "move the highlight; on the map, look around"], ["A", "press, go in, pick up and put down"], ["B", "go back"], ["X", "Save (clothes save by themselves)"], ["Y", "Surprise me!; on the map, customise it"],
  ["LB / RB", "change tab"], ["Select", "customise the map you're on"], ["Start", "full screen"]];
function padSetup() {
  let d = $("padBox");
  if (!d) { d = document.createElement("dialog"); d.id = "padBox"; document.body.append(d); }
  d.innerHTML = `<h2>🎮 Game controller</h2><p id="padState"></p>
    <div class="padpic">${["lb", "rb", "up", "down", "left", "right", "x", "y", "a", "b", "back", "start"].map(k => `<span data-k="${k}">${{ up: "▲", down: "▼", left: "◀", right: "▶", back: "Select", start: "Start" }[k] || k.toUpperCase()}</span>`).join("")}</div>
    <div class="row padopts"><button class="big" data-padon></button><button class="big" data-padswap></button></div>
    <table class="padhelp">${PAD_HELP.map(([k, v]) => `<tr><th>${k}</th><td>${v}</td></tr>`).join("")}</table>
    <p class="padnote">On the map a ring sits in the middle: move the map until a building glows under it, then press A. In a room or at a party, press A on a thing to pick it up, move it, and press A again to put it down. In the Playground, move the hand with the stick and press A to tap; press B to get back to the buttons.</p>
    <div class="row"><button class="big go" data-padclose>Done</button></div>`;
  d.onclick = e => {
    if (e.target.closest("[data-padon]")) { padSet.on = !padSet.on; padStore(); padSetupDraw(); }
    if (e.target.closest("[data-padswap]")) { padSet.swap = !padSet.swap; padStore(); padSetupDraw(); }
    if (e.target.closest("[data-padclose]")) d.close();
  };
  d.showModal(); padSetupDraw();
  if (!padLoop) padLoop = requestAnimationFrame(padRun);
}
function padSetupDraw() {
  const d = $("padBox"); if (!d?.open) return;
  const gp = [...(navigator.getGamepads?.() || [])].find(g => g && g.connected);
  d.querySelector("#padState").innerHTML = gp ? `✅ Found: <b>${esc(gp.id.replace(/\(.*?\)/g, "").trim() || "a controller")}</b>. Press its buttons to try them.`
    : "No controller found yet. Plug one in or turn it on, then press any button on it.";
  d.querySelector("[data-padon]").textContent = padSet.on ? "Controller: On" : "Controller: Off";
  d.querySelector("[data-padon]").classList.toggle("on", padSet.on);
  d.querySelector("[data-padswap]").textContent = padSet.swap ? "A and B: swapped" : "A and B: normal";
}
function padSetupLit(k, on) { $("padBox")?.querySelector(`[data-k="${k}"]`)?.classList.toggle("lit", on); if (on) padSetupDraw(); }
