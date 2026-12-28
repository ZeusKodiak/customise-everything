// The Party Zone: a big scene on a wide stage, with saved people, pets and trolls brought in and dragged about,
// and party effects switched on and off. Saved in save.party: { scene, guests: [{pid | petid | monid, x, y}], fx: [...] }.
// x, y is where a guest's feet are, in stage pixels (PARTY_W x 480). Further back (higher up) is smaller.
const PARTY_W = 860, PARTY_TOP = 330, PARTY_BOTTOM = 470;
save.party = save.party || { scene: "sky", guests: [], fx: ["disco", "dance"] };
if (!SCENES[save.party.scene]) save.party.scene = Object.keys(SCENES)[0];

// The party effects. Each is drawn into #partyfx while it is on; dance makes every guest bob instead.
const PARTY_FX = [
  { id: "disco", icon: "🪩", name: "Disco ball" },
  { id: "spot", icon: "🔦", name: "Spotlights" },
  { id: "lights", icon: "💡", name: "Party lights" },
  { id: "confetti", icon: "🎊", name: "Confetti" },
  { id: "balloons", icon: "🎈", name: "Balloons" },
  { id: "bubbles", icon: "🫧", name: "Bubbles" },
  { id: "music", icon: "🎵", name: "Music" },
  { id: "dance", icon: "💃", name: "Dance!" },
];
const PFX_ART = {
  disco: () => `<div class="dim"></div><div class="beams"></div><div class="beams b2"></div><div class="ball"></div><div class="flecks"></div>`,
  spot: () => `<div class="spot"></div><div class="spot s2"></div>`,
  lights: () => `<svg class="string" viewBox="0 0 ${PARTY_W} 70" preserveAspectRatio="none"><path d="M0,8 Q${PARTY_W / 4},60 ${PARTY_W / 2},14 T${PARTY_W},8" fill="none" stroke="#1b1840" stroke-width="3"/></svg>` +
    bits(22, i => { const x = (i + .5) / 22, y = 8 + Math.abs(Math.sin(x * Math.PI * 2)) * 36;
      return `<i class="bulb" style="left:${(x * 100).toFixed(1)}%;top:${y.toFixed(0)}px;--c:${["#ff6b8a", "#ffd54a", "#2ee6c5", "#a78bfa"][i % 4]};animation-delay:${(i % 4) * .25}s"></i>`; }),
  confetti: () => bits(46, i => `<i class="conf" style="left:${(rnd(i) * 100).toFixed(1)}%;background:${["#ff6b8a", "#ffd54a", "#2ee6c5", "#a78bfa", "#7ec8f2"][i % 5]};animation-delay:${(-rnd(i + 3) * 4).toFixed(2)}s;animation-duration:${(3 + rnd(i + 6) * 2.5).toFixed(2)}s"></i>`),
  balloons: () => bits(9, i => `<i class="pballoon" style="left:${(4 + rnd(i + 20) * 90).toFixed(1)}%;--c:${["#ff6b8a", "#ffd54a", "#2ee6c5", "#a78bfa", "#ff9a3c"][i % 5]};animation-delay:${(-rnd(i + 9) * 9).toFixed(2)}s;animation-duration:${(7 + rnd(i + 2) * 4).toFixed(1)}s"></i>`),
  bubbles: () => bits(22, i => `<i class="bubble pb" style="left:${(rnd(i + 40) * 100).toFixed(1)}%;width:${(14 + rnd(i + 9) * 26).toFixed(0)}px;height:${(14 + rnd(i + 9) * 26).toFixed(0)}px;animation-delay:${(-rnd(i + 30) * 5).toFixed(2)}s"></i>`),
  music: () => bits(12, i => `<i class="note" style="left:${(5 + rnd(i + 70) * 90).toFixed(1)}%;animation-delay:${(-rnd(i + 11) * 4).toFixed(2)}s">${"♪♫♬"[i % 3]}</i>`),
};
const partyOn = id => save.party.fx.includes(id);

// Who can come: the saved people, pets and trolls. A guest whose saved one has been removed just isn't drawn.
const GUEST_KINDS = [["pid", () => save.people], ["petid", () => save.pets], ["monid", () => save.monsters], ["alienid", () => save.aliens || []], ["droidid", () => save.droids || []], ["oldid", () => save.oldies || []]];
const guestKey = g => GUEST_KINDS.find(([k]) => g[k]);
const guestOf = g => { const K = guestKey(g); return K && K[1]().find(s => s.id === g[K[0]]); };
// How big a guest is drawn: a person's board scale at that depth (pets and trolls follow the stage's proportions).
const depth = y => .27 + .2 * Math.min(1, Math.max(0, (y - PARTY_TOP) / (PARTY_BOTTOM - PARTY_TOP)));
let partySel = null, partyDrag = null;

function guestHTML(g, i) {
  const s = guestOf(g); if (!s) return "";
  const k = depth(g.y), on = g === partySel ? " on" : "", z = Math.round(g.y);
  // The box is the drawing's board; only the "hit" part inside it can be grabbed, so empty board space doesn't get in the way.
  const box = (w, h, fx, fy, inner, hit) => `<div class="guest${on}" style="left:${(g.x - fx).toFixed(1)}px;top:${(g.y - fy).toFixed(1)}px;width:${w}px;height:${h}px;z-index:${z}">` +
    `<div class="bob" style="animation-delay:${-(i * .37 % 1).toFixed(2)}s">${inner}</div><div class="hit" data-g="${i}" style="${hit}"></div>` +
    (on ? `<button class="gx" data-gx="${i}" title="Send home" style="left:${w / 2 - 15}px;top:-34px">✕</button>` : "") + `</div>`;
  if (g.pid) return box(600 * k, 720 * k, 300 * k, 690 * k,
    `<div style="position:absolute;left:0;top:0;width:600px;height:720px;transform:scale(${k});transform-origin:0 0">${personArt(s.pick)}</div>`,
    `left:${180 * k}px;top:${40 * k}px;width:${240 * k}px;height:${660 * k}px`);
  if (g.alienid || g.droidid || g.oldid) { const m = k * 1.3;   // aliens and droids from space (droid.js's folkInner)
    return box(400 * m, 480 * m, 200 * m, FOLK_FEET * m, folkInner(g, m), `left:${100 * m}px;top:${110 * m}px;width:${200 * m}px;height:${340 * m}px`); }
  if (g.monid) { const m = k * 1.05 * PSIZES[s.pick.msize];
    return box(400 * m, 720 * m, 200 * m, 690 * m,
      `<div style="position:absolute;left:0;top:0;width:400px;height:720px;transform:scale(${m});transform-origin:0 0">${monsterArt(s.pick)}</div>`,
      `left:${70 * m}px;top:${300 * m}px;width:${260 * m}px;height:${400 * m}px`); }
  const [w, h, fx, fy] = PETBOX, a = k * 1.6 * PSIZES[s.pick.psize];
  return box(w * a, h * a, fx * a, fy * a, `<div class="${petClass(s.pick)}" style="position:absolute;inset:0">${animalFit(s.pick, g.x > PARTY_W / 2)}</div>`,
    `left:${30 * a}px;top:${40 * a}px;width:${140 * a}px;height:${155 * a}px`);
}
function drawParty() {
  const P = save.party;
  $("stage").style.background = SCENES[P.scene];
  $("nametag").textContent = "🎉 Party in the " + SCENE_NAME[P.scene];
  $("stage").classList.toggle("dancing", partyOn("dance"));
  $("party").innerHTML = P.guests.map(guestHTML).join("") +
    `<div id="partyfx">${P.fx.filter(id => PFX_ART[id]).map(id => `<div class="pfx-${id}">${PFX_ART[id]()}</div>`).join("")}</div>` +
    (P.guests.some(guestOf) ? "" : `<div class="partyhint">Invite your people, pets and trolls from the Guests tab!</div>`);
  partyMusic(partyOn("music"));
}

// The options panel: the scene, the guests, the effects.
function partyScenes() {
  return `<h3>Where is the party?</h3><div class="opts">` + Object.keys(SCENES).map(v =>
    `<button class="opt${save.party.scene === v ? " on" : ""}" data-pscene="${v}">${thumb("scene", v)}</button>`).join("") + `</div>`;
}
function partyGuests() {
  const here = (k, id) => save.party.guests.some(g => g[k] === id) ? " on" : "";
  const cards = (list, k, word) => list.map(s => `<button class="card${here(k, s.id)}" data-guest="${k}:${s.id}">${cardPic(word, s.pick)}<div class="nm">${esc(whoName(s))}</div></button>`).join("");
  const part = (title, list, k, word, none) => `<h3>${title}</h3>` + (list.length ? `<div class="gallery">${cards(list, k, word)}</div>` : `<div class="empty">${none}</div>`);
  return `<p class="ptip">Tap to invite someone, tap again to send them home. Drag them about on the party.</p>` +
    part("People", save.people, "pid", "person", "Make some people in one of the houses first.") +
    part("Pets", save.pets, "petid", "pet", "Save a pet in the Pet Shop first.") +
    part("Trolls", save.monsters, "monid", "troll", "Save a troll in the Troll Hole first.") +
    // Aliens and droids only once some have been made in space.
    ((save.aliens || []).length ? part("Aliens", save.aliens, "alienid", "alien") : "") + ((save.droids || []).length ? part("Droids", save.droids, "droidid", "droid") : "") + ((save.oldies || []).length ? part("Old people", save.oldies, "oldid", "resident") : "");
}
function partyEffects() {
  return `<h3>Tap to switch on and off</h3><div class="spells">` + PARTY_FX.map(f =>
    `<button class="spell${partyOn(f.id) ? " on" : ""}" data-pfx="${f.id}"><span>${f.icon}</span>${f.name}</button>`).join("") + `</div>` + recPartyRow();
}
// A new guest goes where there's most room, a little in front of or behind the others.
function partySpot() {
  const others = save.party.guests.filter(guestOf);
  let best = null, bestGap = -1;
  for (let x = 90; x <= PARTY_W - 90; x += 20) {
    const gap = others.length ? Math.min(...others.map(g => Math.abs(g.x - x))) : 500 - Math.abs(x - PARTY_W / 2);
    if (gap > bestGap) { bestGap = gap; best = x; }
  }
  return { x: best, y: PARTY_TOP + 40 + (others.length % 3) * 35 };
}
function partyClick(e) {
  const sc = e.target.closest("[data-pscene]"), gu = e.target.closest("[data-guest]"), fx = e.target.closest("[data-pfx]"), re = e.target.closest("[data-precord]");
  const P = save.party;
  if (sc) P.scene = sc.dataset.pscene;
  else if (re) { P.record = +re.dataset.precord; if (!partyOn("music")) P.fx = [...P.fx, "music"]; }
  else if (gu) {
    const [k, id] = gu.dataset.guest.split(":"), i = P.guests.findIndex(g => g[k] === +id);
    if (i >= 0) { if (P.guests[i] === partySel) partySel = null; P.guests.splice(i, 1); }
    else if (P.guests.length >= 24) return toast("That's a big party! Send someone home to make room.", 2800);
    else P.guests.push({ [k]: +id, ...partySpot() });
  } else if (fx) { const id = fx.dataset.pfx; P.fx = partyOn(id) ? P.fx.filter(f => f !== id) : [...P.fx, id]; }
  else return false;
  store(); render();
  return true;
}
function partySurprise() {
  const P = save.party, scenes = Object.keys(SCENES);
  P.scene = scenes[Math.floor(Math.random() * scenes.length)];
  P.fx = PARTY_FX.map(f => f.id).filter(id => id === "dance" || Math.random() < .45);
}

// Dragging guests about. Pointer positions are turned into stage pixels (the page may be zoomed).
function partyPoint(e) { const r = $("stage").getBoundingClientRect(), k = PARTY_W / r.width; return [(e.clientX - r.left) * k, (e.clientY - r.top) * k]; }
$("stage").addEventListener("pointerdown", e => {
  if (area !== "Party") return;
  const x = e.target.closest("[data-gx]");
  if (x) { save.party.guests.splice(+x.dataset.gx, 1); partySel = null; store(); render(); return; }
  const h = e.target.closest("[data-g]");
  if (!h) { if (partySel) { partySel = null; drawParty(); } return; }
  const g = save.party.guests[+h.dataset.g], [px, py] = partyPoint(e);
  partySel = g; partyDrag = { g, dx: px - g.x, dy: py - g.y };
  try { $("stage").setPointerCapture(e.pointerId); } catch (err) {}   // pad.js's pretend pointer has none
  drawParty();
  e.preventDefault();
});
$("stage").addEventListener("pointermove", e => {
  if (!partyDrag) return;
  const { g, dx, dy } = partyDrag, [px, py] = partyPoint(e);
  g.x = Math.min(PARTY_W - 30, Math.max(30, px - dx));
  g.y = Math.min(PARTY_BOTTOM, Math.max(PARTY_TOP, py - dy));
  drawParty();
});
$("stage").addEventListener("pointerup", () => { if (partyDrag) { partyDrag = null; store(); } });

// Party music: a bouncy little tune made by the browser, round and round while Music is on and you're at the party.
let musicTimer = null, musicAC = null;
// record: which saved record, instead of the party's (0: the usual tune).
function partyMusic(on, record = save.party.record) {
  const own = on && save.records.find(r => r.id === record);   // one of your own records (records.js)
  if (!own && rec?.party) recStop();
  if (!on || own) { clearInterval(musicTimer); musicTimer = null; if (own && rec?.party !== own.id) recPlay(() => own.pick, own.id); return; }
  if (musicTimer || location.search.includes("check")) return;
  try { musicAC = musicAC || new AudioContext(); } catch (e) { return; }
  musicAC.resume?.();   // some browsers start it paused
  const ac = musicAC, beat = .25, bass = [131, 131, 175, 196], tune = [523, 659, 784, 659, 698, 880, 784, 659, 587, 698, 880, 698, 784, 659, 523, 587];
  let n = 0, next = ac.currentTime + .05;
  const note = (f, t, len, type, vol) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f;
    o.connect(g); g.connect(ac.destination); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len); o.start(t); o.stop(t + len + .02); };
  musicTimer = setInterval(() => {
    if (ac.state === "suspended") ac.resume();
    while (next < ac.currentTime + .4) {
      if (n % 2 === 0) note(bass[Math.floor(n / 8) % 4], next, .22, "triangle", .12);
      if (n % 4 === 2) note(2400, next, .04, "square", .015);   // a little tick on the off-beat
      note(tune[n % 16], next, .18, "sine", .05);
      next += beat; n++;
    }
  }, 100);
}
