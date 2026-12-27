// The Supermarket's game, the Trolley Dash: a shopping list, a trolley with a mind of its own, and a shop to drive it round. Whatever's on the list
// jumps in when you pass it; then it's off to the tills. The shelves have the products made in market.js on them. It can't be lost.
// save.trolley = { col, extra, who (a person's id), level, best: { [level]: fewest seconds } }. The names here start with td or TD.
save.trolley = { col: "red", extra: "flag", who: 0, level: "big", ...save.trolley }; save.trolley.best = { ...save.trolley.best };
const TD_LEVEL = { small: ["A few bits", "🧺", 4, 2, 0], big: ["The big shop", "🛒", 6, 4, 3], party: ["Party tomorrow!", "🎉", 9, 7, 6] };   // name, picture, things to buy, other shoppers, spills
const TD_EXTRA = { none: ["Nothing", () => ""], flag: ["Flag", c => `<path d="M-40,-66 V-128" ${mkO(4)}/><path d="M-40,-128 q20,-8 40,2 v24 q-20,-10 -40,-2Z" fill="${c}" ${mkO(3)}/>`], eyes: ["Googly eyes", () => `<circle cx="30" cy="-46" r="10" fill="#fff" ${mkO(3)}/><circle cx="33" cy="-44" r="4.500" fill="#1a1430"/><circle cx="50" cy="-48" r="8" fill="#fff" ${mkO(3)}/><circle cx="53" cy="-46" r="3.500" fill="#1a1430"/>`], flames: ["Flames", () => `<path d="M52,-60 q-26,-4 -44,8 q14,0 18,6 q-24,-2 -38,10 q20,-2 28,4 q-16,2 -22,10 H42Z" fill="#ff9a2a" ${mkO(3)}/>`], horn: ["Big horn", () => `<path d="M40,-70 L74,-88 V-52 L40,-62Z" fill="#ffcf3a" ${mkO(3)}/><circle cx="34" cy="-66" r="9" fill="#e0444a" ${mkO(3)}/>`],
  rocket: ["Rocket", () => `<path d="M-46,-34 q-26,2 -40,14 q14,12 40,8Z" fill="#ff9a2a" class="tdjet"/><rect x="-50" y="-38" width="44" height="22" rx="9" fill="#d8dee8" ${mkO(3)}/>`], unicorn: ["Unicorn", () => `<path d="M52,-66 L80,-104 L64,-60Z" fill="#ffd54a" ${mkO(3)}/><path d="M50,-70 q-22,-28 -50,-6 q16,0 20,10Z" fill="#ff8fd0" ${mkO(3)}/><circle cx="42" cy="-48" r="4.500" fill="#1a1430"/>`] };
if (!TD_LEVEL[save.trolley.level]) save.trolley.level = "big"; if (!TD_EXTRA[save.trolley.extra]) save.trolley.extra = "none"; if (!BT_COL[save.trolley.col]) save.trolley.col = "red";
const TD_W = 1700, TD_H = 1200, TD_FAST = 340, TD_TILLS = [420, 850, 1280], tdBox = i => ({ x: i % 2 ? 960 : 120, y: 130 + (i >> 1) * 235 }), tdSlot = (a, i) => ({ x: tdBox(a).x + 39 + i * 77.500, y: tdBox(a).y + 178 });   // aisle a's shelf, and where to be to reach thing i on it
let td = null; const tdIn = { keys: {}, pad: null, x: null, y: null };
const tdTab = () => AREAS.Market.tabs[tab], tdOn = () => area === "Market" && ["tdgame", "tdlook"].includes(tdTab()), tdLive = () => !!td && !td.over, tdLead = () => save.people.find(p => p.id === save.trolley.who) || save.people[0] || { name: "You", pick: save.pick };
const tdMoney = n => n < 100 ? n ? n + "p" : "Free!" : "£" + (n / 100).toLocaleString("en-GB", { minimumFractionDigits: n % 100 ? 2 : 0 });
function tdSomebody() { const pick = { ...DEFAULT }; for (const k of PERSON) if (k !== "scene") pick[k] = lbAny(valuesIn("People", k)); return { name: "", pick }; }
// The trolley from the side, its wheels on (0, 0), pushed from the left. load: the products in it.
function tdTrolley(T = save.trolley, load = []) {
  const c = BT_COL[T.col][1];
  return `<g>${load.map((o, i) => `<g transform="translate(${-20 + i % 5 * 15} ${-24 - (i / 5 | 0) * 16}) rotate(${i * 43 % 40 - 20}) scale(.17)">${mkArt({ ...o.p, extra: "none", offer: "none" }, "", 1)}</g>`).join("")}
    <path d="M-42,-64 L-30,-20 H42 L54,-64Z" fill="${c}" opacity=".38"/><path d="M-28,-62 L-18,-22 M-10,-63 L-5,-22 M8,-63 V-22 M26,-63 L22,-22 M42,-63 L34,-22 M-38,-50 H50 M-34,-36 H46" ${mkO(2.5, shade(c, .8))}/><path d="M-66,-76 H-46 L-30,-20 H42 L54,-64 H-42 M-30,-20 L-36,-10 H44" fill="none" ${mkO(8)}/><path d="M-66,-76 H-46 L-30,-20 H42 L54,-64 H-42 M-30,-20 L-36,-10 H44" fill="none" stroke="${c}" stroke-width="3.500" stroke-linejoin="round"/>
    ${[-26, 36].map(x => `<circle cx="${x}" cy="-6" r="7" fill="#fff" ${mkO(4)}/>`).join("")}${TD_EXTRA[T.extra][1](c)}</g>`;
}
const tdPusher = (pick, load, T) => `<svg viewBox="-110 -140 220 150" width="220" height="150">${nest(personArt(pick), -108, -120, 100, 125)}<g transform="translate(34 0)">${tdTrolley(T, load)}</g></svg>`;
// The whole shop floor, once. Movers go on top of it.
function tdWorld() {
  return `<svg viewBox="0 0 ${TD_W} ${TD_H}" width="${TD_W}" height="${TD_H}"><rect width="${TD_W}" height="${TD_H}" fill="#e6ebf2"/>${bits(17, i => bits(12, j => (i + j) % 2 ? "" : `<rect x="${i * 100}" y="${j * 100}" width="100" height="100" fill="#dce2ec"/>`))}
    <rect width="${TD_W}" height="96" fill="#3fb95a"/><path d="M0,96 H${TD_W}" ${mkO(6)}/>${bits(4, i => `<text x="${220 + i * 420}" y="62" text-anchor="middle" font-size="38" font-weight="900" fill="#fff">${["🛒 SUPERMARKET", "FRESH! ISH!", "MIND YOUR TOES", "🍌 SLIPPERY? US?"][i]}</text>`)}
    ${MK_AISLES.map((a, i) => { const { x, y } = tdBox(i), A = MK_AISLE[a]; return `<ellipse cx="${x + 310}" cy="${y + 122}" rx="330" ry="14" fill="#0002"/><rect x="${x}" y="${y}" width="620" height="118" rx="8" fill="#6a5a48" ${mkO(5)}/><rect x="${x}" y="${y}" width="620" height="32" rx="8" fill="${A[2]}" ${mkO(5)}/><circle cx="${x + 22}" cy="${y + 16}" r="21" fill="#fff" ${mkO(5)}/><text x="${x + 22}" y="${y + 26}" text-anchor="middle" font-size="28" font-weight="900" fill="${A[2]}">${i + 1}</text><text x="${x + 310}" y="${y + 24}" text-anchor="middle" font-size="22" font-weight="900" fill="#fff">${A[1]} ${A[0]}</text>
      ${mkShelf(a).map((o, j) => `<g transform="translate(${x + 39 + j * 77.500} ${y + 112}) scale(.27)">${mkArt({ ...o.p, extra: "none", offer: "none" }, "", 1)}</g>`).join("")}<path d="M${x},${y + 114} h620" ${mkO(5)}/>`; }).join("")}
    ${TD_TILLS.map((x, i) => `<g transform="translate(${x} 1150)"><rect x="-120" y="-50" width="240" height="100" rx="10" fill="#3a3f6a" ${mkO(5)}/><rect x="-112" y="-44" width="150" height="26" rx="6" fill="#1a1c34"/><path d="M-100,-31 H26" stroke="#5a608a" stroke-width="3" stroke-dasharray="10 8"/><rect x="52" y="-76" width="54" height="44" rx="6" fill="#d8dee8" ${mkO(4)}/><rect x="59" y="-69" width="40" height="20" fill="#7dff9a"/><path d="M-90,-50 V-128" ${mkO(6)}/><circle cx="-90" cy="-140" r="24" fill="#3fb95a" ${mkO(5)}/><text x="-90" y="-130" text-anchor="middle" font-size="28" font-weight="900" fill="#fff">${i + 1}</text><text x="-4" y="20" text-anchor="middle" font-size="26" font-weight="900" fill="#fff">TILL ${i + 1}</text></g>`).join("")}</svg>`;
}
const TD_SPILL = [`<ellipse rx="44" ry="17" fill="#8fd0f4" ${mkO(4, "#5aa8d8")}/><ellipse cx="-12" cy="-5" rx="14" ry="4" fill="#fff" opacity=".8"/><path d="M20,2 L30,-44 L40,2Z" fill="#ffd54a" ${mkO(4)}/>`, `<text y="14" font-size="46" text-anchor="middle">🍌</text>`, `<ellipse rx="46" ry="18" fill="#f2c02e" ${mkO(4, "#c98a1a")}/><text y="6" font-size="26" text-anchor="middle">🍮</text>`];
// --- Starting, and each moment ------------------------------------------------------------------------------------------------------------------------------
function tdStop() { if (!td) return; cancelAnimationFrame(td.raf); td = null; Object.assign(tdIn, { keys: {}, pad: null, x: null, y: null }); $("mkpad").classList.remove("tdlive", "tdover"); for (const id of ["tdmove", "tdfx", "tdhud", "tdcard"]) $(id).innerHTML = ""; }
const tdRest = () => { if (td && (area !== "Market" || tdTab() !== "tdgame" || td.lev !== save.trolley.level || td.lead.id !== tdLead().id)) tdStop(); };   // game.js's draw
function tdList(n) {   // yours first, but never the whole list, and from as many aisles as it can
  const all = MK_AISLES.flatMap((a, ai) => mkShelf(a).map((o, i) => ({ ...o, a: ai, i, got: false }))), L = [], add = pool => { for (const o of shuffle([...pool])) if (!L.includes(o) && L.length < n && (L.filter(q => q.a === o.a).length < Math.ceil(n / 6))) L.push(o); };
  add(all.filter(o => o.id)); L.length = Math.min(L.length, Math.ceil(n * .6)); add(all.filter(o => !o.id)); return shuffle(L);
}
function tdStart() {
  tdStop(); document.activeElement?.blur?.(); const S = save.trolley, [, , n, folk, spills] = TD_LEVEL[S.level], lead = tdLead(), others = shuffle(save.people.filter(p => p !== lead));
  td = { lev: S.level, lead, t: 0, last: 0, raf: 0, x: 850, y: 1015, vx: 0, vy: 0, face: 1, spin: 0, turn: 0, bumps: 0, slips: 0, quiet: 0, seen: 0, say: 9, list: tdList(n), clock: 0,
    folk: Array.from({ length: folk }, (_, i) => ({ p: others[i] || tdSomebody(), lane: (i * 3 + 1) % 4, x: 200 + i * 397 % 1300, dx: (i % 2 ? -1 : 1) * (48 + i * 13 % 40), stop: 0 })),
    spills: Array.from({ length: spills }, (_, i) => { const lane = (i * 5 + 2) % 4; return { x: (i % 2 ? 1010 : 180) + i * 173 % 480, y: 130 + lane * 235 + 180 + (i % 3 - 1) * 14, k: i % 3, used: -9 }; }) };
  for (const f of td.folk) f.y = 130 + f.lane * 235 + 172 + (f.x % 3 - 1) * 14;
  $("mkpad").classList.add("tdlive"); $("nametag").textContent = ""; $("mkart").innerHTML = ""; $("tdworld").innerHTML = tdWorld();
  $("tdmove").innerHTML = td.spills.map(s => `<svg class="tdspill" viewBox="-60 -50 120 80" width="120" height="80" style="left:${s.x - 60}px;top:${s.y - 50}px">${TD_SPILL[s.k]}</svg>`).join("") + td.list.map((o, i) => S.level === "party" ? "" : `<b class="tdwant" data-tdwant="${i}" style="left:${tdSlot(o.a, o.i).x}px;top:${tdBox(o.a).y + 26}px">▼</b>`).join("") +
    td.folk.map(f => `<div class="tdman"><div class="tdflip"><svg viewBox="-55 -125 110 135" width="110" height="135">${nest(personArt(f.p.pick), -50, -120, 100, 125)}<g transform="translate(26 -34)"><path d="M-14,0 q14,-34 28,0" fill="none" ${mkO(4)}/><path d="M-18,0 H18 L13,22 H-13Z" fill="#c98a4a" ${mkO(4)}/></g></svg></div></div>`).join("") + `<div class="tdman tdyou"><b class="peyou">YOU</b><div class="tdflip"></div></div>`;
  tdLoad(); tdButtons(); tdPop("Get everything on the list!", "tip"); tune([[523, 1], [659, 1], [784, 1], [1047, 2]], .1, "square", .04); tdStep(0); if (!recSilent) td.raf = requestAnimationFrame(tdLoop);
}
const tdLoad = () => { $("tdmove").querySelector(".tdyou .tdflip").innerHTML = tdPusher(td.lead.pick, td.list.filter(o => o.got)); };
const tdGoText = () => tdLive() ? "🏳️ Stop" : "🛒 Go shopping!", tdButtons = () => document.querySelectorAll("#options [data-tdgo]").forEach(b => { b.textContent = tdGoText(); b.classList.toggle("fofire", tdLive()); });
const tdLoop = now => { const G = td; if (!G) return; tdStep(Math.min(.05, G.last ? (now - G.last) / 1000 : 0)); G.last = now; if (td === G) G.raf = requestAnimationFrame(tdLoop); };
const tdCam = G => [Math.max(0, Math.min(TD_W - 860, G.x - 430)), Math.max(0, Math.min(TD_H - 480, G.y - 270))];
function tdPop(text, cls = "", x = 430, y = 200) { const p = document.createElement("b"); p.className = "fopop " + cls; if (cls) $("tdfx").querySelectorAll(".fopop." + cls).forEach(o => o.remove()); p.style.cssText = `left:${cls ? 430 : Math.max(110, Math.min(750, x))}px;top:${cls === "tip" ? 452 : Math.max(110, y)}px`; p.textContent = text; $("tdfx").append(p); setTimeout(() => p.remove(), cls === "tip" ? 3600 : 1300); }
const tdHere = (text, G = td) => { const [cx, cy] = tdCam(G); tdPop(text, "", G.x - cx, G.y - cy - 150); };
const TD_SORRY = ["Oops! Sorry!", "After you!", "Ooh, nice trolley!", "Beep beep!", "Coming through!", "Boing!", "Watch my eggs!"], TD_TANNOY = ["📢 Bing bong! Somebody has left a dragon in the car park.", "📢 Bing bong! Cleaner to aisle 4. Bring a very big mop.", "📢 Bing bong! Would the person riding the trolleys please stop. Unless it's fun.", "📢 Bing bong! Bananas are now half bent.", "📢 Bing bong! A small troll is lost at the front desk. It has eaten the front desk.", "📢 Bing bong! Today only: everything must stay."];
function tdStep(dt) {
  const G = td; if (!G || G.over) return; G.t += dt; const K = tdIn.keys, on = (...k) => k.some(x => K[x]) ? 1 : 0;
  let vx = tdIn.pad ? tdIn.pad.vx : on("ArrowRight", "d") - on("ArrowLeft", "a"), vy = tdIn.pad ? tdIn.pad.vy : on("ArrowDown", "s") - on("ArrowUp", "w"); const [cx, cy] = tdCam(G);
  if (vx || vy) { tdIn.x = null; const d = Math.max(1, Math.hypot(vx, vy)); vx /= d; vy /= d; } else if (tdIn.x !== null) { const dx = tdIn.x + cx - G.x, dy = tdIn.y + cy - (G.y - 40), d = Math.hypot(dx, dy); if (d > 26) { const q = Math.min(1, d / 120); vx = dx / d * q; vy = dy / d * q; } }
  if (vx || vy) G.moved = true; if (G.moved) G.clock += dt;
  // It takes a moment to get going and to stop, like any trolley; on a spill it goes where it likes.
  if (G.spin > 0) { G.spin -= dt; G.turn = Math.max(0, G.spin) / .9 * 360; if (G.spin <= 0) G.turn = 0; } else { const q = Math.min(1, dt * (vx || vy ? 4.2 : 2.6)); G.vx += (vx * TD_FAST - G.vx) * q; G.vy += (vy * TD_FAST * .85 - G.vy) * q; if (Math.abs(vx) > .15) G.face = vx < 0 ? -1 : 1; }
  const hit = (x, y) => x < 62 || x > TD_W - 62 || y < 262 || y > 1072 || MK_AISLES.some((_, i) => { const b = tdBox(i); return x > b.x - 44 && x < b.x + 664 && y > b.y - 6 && y < b.y + 132; });
  const crash = v => { if (Math.abs(v) > 190 && G.t > G.quiet) { G.quiet = G.t + .7; G.bumps++; tdHere(lbAny(["CLANG!", "BONK!", "CLATTER!", "DOINK!"])); tune([[150, .6], [98, 1]], .06, "square", .05); } };
  if (hit(G.x + G.vx * dt, G.y)) { crash(G.vx); G.vx *= -.35; } else G.x += G.vx * dt; if (hit(G.x, G.y + G.vy * dt)) { crash(G.vy); G.vy *= -.35; } else G.y += G.vy * dt;
  for (const f of G.folk) {
    if (f.stop > 0) f.stop -= dt; else { f.x += f.dx * dt; if (f.x < 130 || f.x > TD_W - 130) { f.dx *= -1; f.x += f.dx * dt * 2; } }
    if (Math.abs(f.x - G.x) < 62 && Math.abs(f.y - G.y) < 34 && !(f.wait > G.t)) { f.wait = G.t + 1.6; f.stop = .9; G.bumps++; const s = Math.sign(G.x - f.x) || 1; G.vx = s * 190; f.dx = -s * Math.abs(f.dx); tdHere(lbAny(TD_SORRY)); tune([[330, .5], [494, .8]], .07, "sine", .07); }
  }
  for (const s of G.spills) if (G.spin <= 0 && G.t - s.used > 2.5 && Math.abs(s.x - G.x) < 46 && Math.abs(s.y - G.y) < 26 && Math.hypot(G.vx, G.vy) > 90) { s.used = G.t; G.spin = .9; G.slips++; tdHere(lbAny(["WHOOOOPS!", "WHEEEE!", "SLIIIDE!"])); tune([[784, .5], [659, .5], [523, .5], [392, 1]], .09, "sine", .07); }
  for (const o of G.list) if (!o.got) { const s = tdSlot(o.a, o.i); if (Math.abs(s.x - G.x) < 50 && Math.abs(s.y - G.y) < 62) { o.got = true; G.seen = G.t; const left = G.list.filter(q => !q.got).length; $("tdmove").querySelector(`[data-tdwant="${G.list.indexOf(o)}"]`)?.remove(); tdLoad(); tdHere(o.name ? o.name + "!" : mkWhat(o.p)[1] + "!"); tune([[659, 1], [880, 2]], .07, "triangle", .08); if (!left) { tdPop("That's everything! Off to the tills!", "tip"); tune([[523, 1], [659, 1], [784, 1], [1047, 3]], .1, "triangle", .08); } } }
  const done = G.list.every(o => o.got), till = G.y > 1010 && TD_TILLS.some(x => Math.abs(x - G.x) < 130);
  if (done && till) return tdEnd(); if (till && !done && G.moved && G.list.some(o => o.got) && !(G.told > G.t)) { G.told = G.t + 6; const n = G.list.filter(o => !o.got).length; tdPop(`Not yet! There ${n === 1 ? "is 1 more thing" : `are ${n} more things`} on the list.`, "tip"); }
  if (G.t > G.say) { G.say = G.t + 19; tdPop(lbAny(TD_TANNOY), "tip"); tune([[784, 1], [659, 2]], .2, "sine", .06); }
  if (!G.blind) tdDraw();   // blind: check.js, trying out a whole shop
}
function tdDraw() {
  const G = td, [cx, cy] = tdCam(G), at = `translate(${-cx.toFixed(1)}px, ${-cy.toFixed(1)}px)`; $("tdworld").style.transform = at; $("tdmove").style.transform = at; const M = $("tdmove").querySelectorAll(".tdman");
  G.folk.forEach((f, i) => { const e = M[i], bob = f.stop > 0 ? 0 : Math.abs(Math.sin(G.t * 6 + i)) * -4; e.style.transform = `translate(${(f.x - 55).toFixed(1)}px, ${(f.y - 125 + bob).toFixed(1)}px)`; e.style.zIndex = f.y | 0; e.firstElementChild.style.transform = `scaleX(${f.dx < 0 ? -1 : 1})`; });
  const e = M[G.folk.length], v = Math.hypot(G.vx, G.vy); e.style.transform = `translate(${(G.x - 110).toFixed(1)}px, ${(G.y - 140 - (v > 40 ? Math.abs(Math.sin(G.t * 9)) * 4 : 0)).toFixed(1)}px)`; e.style.zIndex = (G.y | 0) + 1; e.lastElementChild.style.transform = `rotate(${G.turn.toFixed(0)}deg) scaleX(${G.face})`;
  // Where to go next: always to the tills, on the small shop to the nearest thing, and on the big one if you've been looking for a while.
  const left = G.list.filter(o => !o.got), near = left.map(o => ({ ...tdSlot(o.a, o.i) })).sort((a, b) => Math.hypot(a.x - G.x, a.y - G.y) - Math.hypot(b.x - G.x, b.y - G.y))[0], to = !left.length ? { x: TD_TILLS.reduce((b, x) => Math.abs(x - G.x) < Math.abs(b - G.x) ? x : b), y: 1120 } : G.lev === "small" || (G.lev === "big" && G.t - G.seen > 12) ? near : null;
  const hud = [left.length, !!to].join(); if (hud !== G.hud) { G.hud = hud; $("tdhud").innerHTML = `<div class="tdlist">${G.list.map(o => `<span class="${o.got ? "got" : ""}" style="--c:${MK_AISLE[MK_AISLES[o.a]][2]}">${mkSvg({ ...o.p, extra: "none", offer: "none" }, "", "-150 -280 300 290", 1)}<b>${o.got ? "✓" : o.a + 1}</b></span>`).join("")}</div><span class="tdclock"></span><i class="tdarrow">➤</i>`; }
  $("tdhud").querySelector(".tdclock").textContent = `⏱️ ${G.clock | 0}s`; const A = $("tdhud").querySelector(".tdarrow"); A.style.display = to && Math.hypot(to.x - G.x, to.y - G.y) > 170 ? "" : "none"; if (to) { const a = Math.atan2(to.y - G.y, to.x - G.x); A.style.transform = `translate(${(G.x - cx + Math.cos(a) * 130 - 24).toFixed(0)}px, ${(G.y - cy - 50 + Math.sin(a) * 105 - 28).toFixed(0)}px) rotate(${(a * 57.3).toFixed(0)}deg)`; }
}
const TD_PAID = ["three buttons and a conker", "a very long hug", "a bag of 1p coins. It took a while", "a drawing of some money", "chocolate coins", "a promise to do the washing up", "a song about cheese"];
function tdEnd() {
  const G = td, S = save.trolley; G.over = true; G.padLock = true; Object.assign(tdIn, { keys: {}, pad: null, x: null }); G.secs = Math.max(1, Math.round(G.clock)); G.was = S.best[G.lev]; G.record = !G.was || G.secs < G.was; if (G.record) S.best[G.lev] = G.secs; store();
  tdDraw(); $("mkpad").classList.remove("tdlive"); $("mkpad").classList.add("tdover"); tdButtons(); $("tdfx").innerHTML = ""; tdPop("BEEP! BEEP! BEEP!", "big"); tune(G.list.flatMap(() => [[988, .5], [0, .5]]), .13, "square", .04); if (recSilent) tdCard(); else setTimeout(() => { if (td === G) tdCard(); }, 1500);
}
function tdCard() {
  const G = td, cost = o => MK_PRICE[o.p.price][0]; $("tdfx").innerHTML = "";
  $("tdcard").innerHTML = `<div class="focard tdbill"><b>🧾 All paid for!</b><div class="tdrows">${G.list.map(o => `<span><i>${esc(o.name || mkWhat(o.p)[1])}</i><i>${tdMoney(cost(o))}</i></span>`).join("")}<span class="tot"><i>Total</i><i>${tdMoney(G.list.reduce((n, o) => n + cost(o), 0))}</i></span></div><span>${esc(whoName(G.lead) || "You")} paid with ${lbAny(TD_PAID)}.</span><span>${G.bumps + G.slips ? `${G.bumps} ${G.bumps === 1 ? "bump" : "bumps"}, ${G.slips} ${G.slips === 1 ? "slip" : "slips"}. ${G.bumps > 9 ? "What a driver!" : "Not bad!"}` : "Not one bump! Perfect driving! 🏅"}</span><span>⏱️ ${G.secs} ${G.secs === 1 ? "second" : "seconds"}.${G.record ? G.was ? ` 🏆 A new record! It was ${G.was}.` : " 🏆 That's the record to beat!" : ` 🏆 Your record is ${G.was}.`}</span><button class="big go" data-tdgo>🔁 Shop again</button></div>`;
  whenQuiet($("tdcard"), G);
}
// Not shopping: them and their trolley, by the tills.
function drawTrolley() {
  $("nametag").textContent = td ? "" : "🛒 " + (whoName(tdLead()) || "You"); if (td) return;
  $("mkart").innerHTML = ""; $("tdworld").innerHTML = tdWorld(); $("tdworld").style.transform = "translate(-420px, -560px)";
  $("tdmove").style.transform = ""; $("tdmove").innerHTML = `<div class="tdshow"><svg viewBox="-110 -140 220 150" width="616" height="420">${nest(personArt(tdLead().pick), -108, -120, 100, 125)}<g transform="translate(34 0)" class="tdwob">${tdTrolley(save.trolley, mkShelf(save.product.aisle).slice(0, 5))}</g></svg></div>`;
}
// --- Mouse, finger and keys (a controller is in pad.js), and the tabs --------------------------------------------------------------------------------------------
const tdPoint = e => { const r = $("mkpad").getBoundingClientRect(); tdIn.x = (e.clientX - r.left) / r.width * 860; tdIn.y = (e.clientY - r.top) / r.height * 480; };
$("mkpad").addEventListener("pointermove", e => { if (tdLive() && (e.pointerType === "mouse" || e.buttons)) tdPoint(e); });
$("mkpad").addEventListener("pointerdown", e => { if (!tdLive() || e.button > 0 || e.target.closest("button")) return; e.preventDefault(); tdPoint(e); });
$("mkpad").addEventListener("pointerleave", () => { tdIn.x = null; });
for (const t of ["pointerup", "pointercancel", "blur"]) addEventListener(t, e => { if (e.pointerType !== "mouse") tdIn.x = null; if (t === "blur") tdIn.keys = {}; });   // a lifted finger lets go
addEventListener("keydown", e => { if (!tdLive() || e.target.closest?.("input, dialog")) return; const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; if (SB_KEYS.includes(k)) { e.preventDefault(); tdIn.keys[k] = true; } });
addEventListener("keyup", e => { delete tdIn.keys[e.key.length === 1 ? e.key.toLowerCase() : e.key]; });
const tdBtn = (attr, on, pic, name) => `<button class="opt sopt${on ? " on" : ""}" ${attr} aria-label="${name}"><span class="pthumb sthumb gbthumb mkthumb">${pic}</span><span class="scenename">${name}</span></button>`, tdGo = () => `<div class="brow"><button class="big go${tdLive() ? " fofire" : ""}" data-tdgo>${tdGoText()}</button></div>`;
function tdPanel() {
  const S = save.trolley, lead = tdLead();
  return tdGo() + `<h3>How much shopping?</h3><div class="opts sopts">${Object.entries(TD_LEVEL).map(([v, T]) => tdBtn(`data-tdlevel="${v}"`, S.level === v, `<span class="fotough">${T[1]}</span>`, `${T[0]}: ${T[2]} things${S.best[v] ? ` 🏆 ${S.best[v]}s` : ""}`)).join("")}</div>${save.people.length ? `<h3>Who's shopping?</h3><div class="gallery">${save.people.map(p => `<button class="card${p === lead ? " on" : ""}" data-tdwho="${p.id}">${cardPic("person", p.pick)}<div class="nm">${esc(whoName(p))}</div></button>`).join("")}</div>` : ""}
    <h3>How to play</h3><p class="ptip">Drive with the mouse, your finger, the arrow keys or a controller. The list along the top has the number of the aisle for each thing. Drive past it and it jumps in the trolley. Then head for the tills at the bottom. Mind the puddles!</p>${save.products.length ? "" : `<p class="ptip">Make your own products on the Products tabs, and they'll be on the shelves and the lists.</p>`}`;
}
const tdLookPanel = () => tdGo() + `<h3>What colour?</h3><div class="opts sopts">${Object.entries(BT_COL).map(([v, [n, c]]) => tdBtn(`data-tdset="col:${v}"`, save.trolley.col === v, `<i style="display:block;width:100%;height:100%;border-radius:6px;background:${c}"></i>`, n)).join("")}</div><h3>What's on it?</h3><div class="opts sopts">${Object.entries(TD_EXTRA).map(([v, [n]]) => tdBtn(`data-tdset="extra:${v}"`, save.trolley.extra === v, `<svg viewBox="-96 -134 184 138">${tdTrolley({ ...save.trolley, extra: v })}</svg>`, n)).join("")}</div>`;
function tdClick(d) {
  const S = save.trolley; if ("tdgo" in d) { if (tdLive()) { tdStop(); render(); } else { if (tdTab() !== "tdgame") { tab = "Trolley Dash"; render(); } tdStart(); } return true; }
  if (d.tdlevel) S.level = d.tdlevel; else if (d.tdwho) S.who = save.people.find(p => String(p.id) === d.tdwho)?.id ?? 0; else if (d.tdset) { const [k, v] = d.tdset.split(":"); S[k] = v; } else return false;
  store(); render(); return true;
}
$("tdcard").addEventListener("click", e => { const t = e.target.closest("button"); if (t && !t.disabled) tdClick(t.dataset); });
function tdSurprise() { if (tdLive()) return; const S = save.trolley; S.col = lbAny(Object.keys(BT_COL)); S.extra = lbAny(Object.keys(TD_EXTRA)); store(); render(); }
