// Playing with a game controller (the browser's Gamepad API). A glowing highlight (.padfocus) moves between the
// things you can press: the left stick or the D-pad moves it to the nearest one in that direction (padMove), A presses
// it, B goes back (closes a question or the setup, or leaves a building for the map), X saves, Y is Surprise me!,
// LB and RB change tab, Start is full screen, and the right stick scrolls (the map, or the page).
// Settings are for this computer, not the save: localStorage PAD_KEY = { on, swap } (swap: A and B change places,
// as on Nintendo controllers). The 🎮 Controller button on the title screen opens padSetup.
// A tap or click hides the highlight until the controller is used again. Dragging on the stage (rooms, the party)
// still needs a mouse or a finger.
const PAD_KEY = "customise-everything-pad";
const padSet = { on: true, swap: false, ...JSON.parse(localStorage.getItem(PAD_KEY) || "{}") };
const padStore = () => localStorage.setItem(PAD_KEY, JSON.stringify(padSet));
const PAD_B = { a: 0, b: 1, x: 2, y: 3, lb: 4, rb: 5, back: 8, start: 9, up: 12, down: 13, left: 14, right: 15 };
let padEl = null, padShown = false, padWas = {}, padRepeat = {}, padLoop = 0;

// Where the highlight can go: inside an open question or the setup box only; on the opening screens only them;
// on the map the buildings and the map's buttons; elsewhere the header and the panels.
function padScope() {
  return [...document.querySelectorAll("dialog[open]")].pop() || (document.documentElement.classList.contains("intro") && $("intro")) || document.body;
}
const PAD_ITEMS = "button:not([disabled]), a[href], input:not([type=hidden]), select, .card, [data-b], [data-d], [data-sp]";
function padItems() {
  const sc = padScope(), town = document.body.classList.contains("intown");
  return [...sc.querySelectorAll(PAD_ITEMS)].filter(el => {
    if (sc === document.body && (el.closest("dialog") || el.closest("#intro"))) return false;
    if (town ? el.closest("main") : el.closest("#town")) return false;
    const r = el.getBoundingClientRect();
    return r.width > 2 && r.height > 2 && getComputedStyle(el).visibility !== "hidden";
  });
}
// The middle of a thing; on the map, things far off the visible part don't count.
const padMid = el => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, r }; };
function padShow(el) {
  document.querySelectorAll(".padfocus").forEach(e => e.classList.remove("padfocus"));
  padEl = el; padShown = !!el;
  if (!el) return;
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
  if (document.body.classList.contains("intown")) {
    const m = $("townmap").getBoundingClientRect(), cx = m.left + m.width / 2, cy = m.top + m.height / 2, B = items.filter(el => el.matches("[data-b]"));
    return B.sort((p, q) => { const a = padMid(p), b = padMid(q); return Math.hypot(a.x - cx, a.y - cy) - Math.hypot(b.x - cx, b.y - cy); })[0] || items[0];
  }
  return items.find(el => el.matches("#options .on")) || items.find(el => el.matches("#options button")) || items[0];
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
// Press the highlighted thing: a click, or on the map the same as a tap (town.js).
function padPress() {
  if (!padShown || !padEl || !padEl.isConnected) {
    const items = padItems();
    if (!items.length && document.documentElement.classList.contains("intro")) return $("intro").click();   // the logo: on to the title
    return padShow(padStart(items));
  }
  const el = padEl;
  if (el.closest("#townmap")) {
    if (townEdit) return pickBuilding(el.dataset.b || null);
    if (el.dataset.b) return enterBuilding(el.dataset.b);
    if (el.dataset.sp) return spaceTap(el.dataset.sp);
    if (el.dataset.d) return tapDecor(el.dataset.d);
  }
  if (el.matches("input:not([type=checkbox])")) return el.focus();
  el.click();
  // What was pressed may have been redrawn: the highlight moves to its new copy (same id and data-…), if there is one.
  const key = padKey(el);
  setTimeout(() => { if (!el.isConnected && padShown) padShow(padItems().find(x => padKey(x) === key) || null); }, 60);
}
const padKey = el => el.tagName + el.id + JSON.stringify({ ...el.dataset }) + (el.dataset && Object.keys(el.dataset).length ? "" : el.textContent.trim());
// B: close a question (its Cancel), the setup box, or leave a building for the map.
function padBack() {
  const d = [...document.querySelectorAll("dialog[open]")].pop();
  if (d) { const no = d.querySelector('button[value="no"], button[value="cancel"], [data-padclose]'); return no ? no.click() : d.close(); }
  if (document.documentElement.classList.contains("intro")) return;
  if (townEdit) return $("townEditBtn").click();
  const home = document.querySelector("[data-town]"); if (home && !document.body.classList.contains("intown")) { home.click(); padShow(null); }
}
function padTab(step) {
  const T = [...document.querySelectorAll("#tabs .tab")]; if (!T.length || document.body.classList.contains("intown")) return;
  const i = T.findIndex(t => t.classList.contains("on")), next = T[(i + step + T.length) % T.length];
  next.click(); padShow(null);
}
const padVisible = id => { const el = $(id); return el && el.offsetParent !== null && !el.closest("dialog:not([open])") ? el : null; };
const PAD_DO = {
  a: () => padPress(), b: () => padBack(), lb: () => padTab(-1), rb: () => padTab(1),
  x: () => padVisible("saveBtn")?.click(), y: () => padVisible("surprise")?.click(), start: () => $("fullBtn")?.click(),
  up: () => padMove(0, -1), down: () => padMove(0, 1), left: () => padMove(-1, 0), right: () => padMove(1, 0),
};
// One look at the controller: buttons pressed since last time (directions repeat while held), right stick scrolls.
function padTick(gp) {
  const held = {};
  for (const [name, i] of Object.entries(PAD_B)) held[name] = !!gp.buttons[i]?.pressed;
  if (padSet.swap) [held.a, held.b] = [held.b, held.a];
  const [lx = 0, ly = 0, rx = 0, ry = 0] = gp.axes;
  if (lx < -.5) held.left = true; if (lx > .5) held.right = true; if (ly < -.5) held.up = true; if (ly > .5) held.down = true;
  const now = performance.now();
  for (const k in held) {
    if (held[k] && !padWas[k]) { padRepeat[k] = now + 380; padSetupLit(k, true); if (padSet.on) PAD_DO[k]?.(); }
    else if (held[k] && ["up", "down", "left", "right"].includes(k) && now > padRepeat[k]) { padRepeat[k] = now + 130; if (padSet.on) PAD_DO[k](); }
    else if (!held[k] && padWas[k]) padSetupLit(k, false);
  }
  padWas = held;
  if (padSet.on && (Math.abs(rx) > .2 || Math.abs(ry) > .2)) {
    const box = document.body.classList.contains("intown") ? $("townmap") : document.scrollingElement;
    box.scrollBy(rx * 18, ry * 18);
  }
}
function padRun() {
  padLoop = 0;
  const gp = [...(navigator.getGamepads?.() || [])].find(g => g && g.connected);
  if (!gp) return;
  padTick(gp);
  padLoop = requestAnimationFrame(padRun);
}
addEventListener("gamepadconnected", e => {
  if (!padLoop) padLoop = requestAnimationFrame(padRun);
  padSetupDraw();
  if (padSet.on) toast("🎮 Controller ready! Move with the stick, A to press, B to go back.", 3200);
});
addEventListener("gamepaddisconnected", () => { padSetupDraw(); padShow(null); });
// A tap or click puts the controller's highlight away.
addEventListener("pointerdown", e => { if (e.isTrusted && padShown) padShow(null); }, true);

// --- The setup box: is a controller found, which buttons are being pressed, on/off, swap A and B, what each does.
const PAD_HELP = [["Stick / D-pad", "move the highlight"], ["A", "press"], ["B", "go back"], ["X", "Save"], ["Y", "Surprise me!"],
  ["LB / RB", "change tab"], ["Right stick", "look around the map"], ["Start", "full screen"]];
function padSetup() {
  let d = $("padBox");
  if (!d) { d = document.createElement("dialog"); d.id = "padBox"; document.body.append(d); }
  d.innerHTML = `<h2>🎮 Game controller</h2><p id="padState"></p>
    <div class="padpic">${["lb", "rb", "up", "down", "left", "right", "x", "y", "a", "b", "back", "start"].map(k => `<span data-k="${k}">${{ up: "▲", down: "▼", left: "◀", right: "▶", back: "Select", start: "Start" }[k] || k.toUpperCase()}</span>`).join("")}</div>
    <div class="row padopts"><button class="big" data-padon></button><button class="big" data-padswap></button></div>
    <table class="padhelp">${PAD_HELP.map(([k, v]) => `<tr><th>${k}</th><td>${v}</td></tr>`).join("")}</table>
    <p class="padnote">Moving things about on the stage (in rooms and at a party) still needs a mouse or a finger.</p>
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
