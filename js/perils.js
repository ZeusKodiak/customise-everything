// The Underwater HQ's game: five missions (called perils in the code), underwater perils for the heroes on duty to foil (seahq.js). You swim as one hero; the others on duty come too
// and help by themselves. Every peril is a thing to do so many times before its trouble bar fills up: plug the leaks, tickle the squid, cork the
// volcano, zap the robot sharks, bring back the baby whales. Nobody gets hurt, and if it goes wrong it sorts itself out in a silly way.
// save.perils = { level, at (which peril), done: [the ones foiled], best: { "leak-tricky": fewest seconds } }. The names here start with pe or PE.
save.perils = { level: "tricky", at: "leak", ...save.perils }; save.perils.best = { ...save.perils.best }; if (!Array.isArray(save.perils.done)) save.perils.done = [];
const PE_LEVEL = { easy: ["Paddling", "🐠", .62], tricky: ["Proper trouble", "🦑", 1], heroic: ["Only for heroes", "🌋", 1.4] };
let pe = null; const peIn = { keys: {}, pad: null, x: null, y: null, down: false }, PE_FAST = 330;
const peLive = () => !!pe && !pe.over, peGoText = () => peLive() ? "🏳️ Stop" : "🚨 Sound the alarm!", peAny = (a, b) => a + Math.random() * (b - a), peNear = (a, b, r) => Math.hypot(a.x - b.x, a.y - b.y) < r;
const pePick = L => L.length ? lbAny(L) : null;
function pePop(x, y, text, cls = "") { if (pe?.blind) return; const p = document.createElement("b"); p.className = "fopop " + cls; if (cls) $("pefx").querySelectorAll(".fopop." + cls).forEach(o => o.remove()); p.style.cssText = `left:${cls ? 430 : Math.max(90, Math.min(770, x))}px;top:${cls === "tip" ? 452 : Math.max(90, y)}px`; p.textContent = text; $("pefx").append(p); setTimeout(() => p.remove(), cls === "tip" ? 3600 : 1300); }
// One done: the count goes up, with a word about it.
function peDid(G, x, y, words) { if (G.over) return; G.n++; pePop(x, y - 40, lbAny(words)); tune([[523, 1], [659, 1], [880, 2]], .06, "triangle", .06); if (G.n >= G.need) peEnd(true); }
const peUhOh = (G, n, x, y, word) => { G.bad = Math.min(100, G.bad + n * (.5 + G.T / 2)); if (word) pePop(x, y - 40, word); tune([[220, 1], [165, 2]], .08, "triangle", .06); };
// A bump sends you backwards for a moment.
function peBump(G, o, n, word) { if (G.t < G.safe) return false; const d = Math.hypot(G.x - o.x, G.y - o.y) || 1; G.safe = G.t + 1.1; G.kick = { x: (G.x - o.x) / d * 420, y: (G.y - o.y) / d * 420 }; peUhOh(G, n, G.x, G.y, word); return true; }
// The other heroes: each goes to the nearest job nobody else is doing, spends `secs` on it, then has a rest.
function peHelp(G, dt, jobs, secs, act) {
  for (const m of G.mates) {
    if (m.job && !jobs.includes(m.job)) m.job = null; if (!m.job && G.t > m.rest) { m.job = jobs.filter(j => !G.mates.some(o => o.job === j)).sort((a, b) => Math.hypot(a.x - m.x, a.y - m.y) - Math.hypot(b.x - m.x, b.y - m.y))[0] || null; m.t = 0; }
    if (m.job && peNear(m, m.job, 34)) { m.t += dt; if (m.t > secs) { const j = m.job; m.job = null; m.rest = G.t + 3 + G.mates.length * 3.6; act(j, m); if (G.over) return; } }
  }
}
const peO = btO;

// --- The perils. need: how many times. rate(G): trouble a second. back: the scenery, drawn once. step and art: every moment. ------------------------------------
const PE_LEAKS = [[90, 150], [250, 150], [345, 150], [520, 150], [620, 150], [770, 150], [170, 225], [170, 330], [430, 215], [430, 300], [690, 225], [690, 330]];
const PE_VENTS = [[150, 372], [292, 316], [430, 286], [568, 316], [710, 372]], PE_ROCKS = [[52, 436], [808, 436]];
const peRock = (x, y, s = 1) => `<path transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(${s})" d="M-24,8 Q-28,-14 -8,-20 Q14,-26 24,-8 Q30,12 12,20 Q-14,24 -24,8Z" fill="#8a84a8" ${peO(4)}/>`;
const PERILS = {
  leak: { name: "The big leak", icon: "💦", need: 14, bar: "Water", say: "The pipes that keep the sea out have sprung a leak. Lots of leaks!", how: "Swim to a leak and stay there to plug it.",
    win: ["It was only a hole in the paddling pool.", "All that water, and it was the sea trying to get into the sea."], lose: "The control room is full of water. Luckily everybody has a wetsuit, and now there's a swimming pool.",
    begin: G => Object.assign(G, { leaks: [], next: .4 }), rate: G => G.leaks.length * 1.45,
    back: () => `<g fill="none" stroke-linecap="round"><path d="M-20,150 H880 M170,150 V470 M430,150 V470 M690,150 V470" ${btO(42)}/><path d="M-20,150 H880 M170,150 V470 M430,150 V470 M690,150 V470" stroke="#9aa8bc" stroke-width="32"/><path d="M-20,142 H880 M162,160 V470 M422,160 V470 M682,160 V470" stroke="#d4deec" stroke-width="6"/></g>${[[170, 150], [430, 150], [690, 150], [170, 280], [430, 370], [690, 280]].map(([x, y]) => `<rect x="${x - 29}" y="${y - 29}" width="58" height="58" rx="9" fill="#c0503a" ${btO(5)}/>`).join("")}`,
    step(G, dt) {
      const most = G.T < .8 ? 3 : G.T > 1.2 ? 5 : 4; if ((G.next -= dt) < 0 && G.leaks.length < most && G.n + G.leaks.length < G.need + 2) { const at = pePick(PE_LEAKS.filter(([x, y]) => !G.leaks.some(l => l.x === x && l.y === y) && !(G.fixed || []).some(f => f.x === x && f.y === y))); if (at) G.leaks.push({ x: at[0], y: at[1], t: 0, k: 0 }); G.next = peAny(.9, 1.7) / G.T; }
      const plug = l => { G.leaks = G.leaks.filter(x => x !== l); (G.fixed ||= []).push(l); if (G.fixed.length > 4) G.fixed.shift(); peDid(G, l.x, l.y, ["Plugged!", "Got it!", "Squeak!", "No more drips!"]); };
      for (const l of [...G.leaks]) { l.t += dt; if (peNear(G, l, 62)) { l.k += dt / .55; if (l.k >= 1) { plug(l); if (G.over) return; } } else l.k = Math.max(0, l.k - dt); }
      peHelp(G, dt, G.leaks, 1.3, plug);
    },
    art: G => (G.fixed || []).map(f => `<g transform="translate(${f.x} ${f.y}) rotate(${f.x % 40 - 20})"><rect x="-24" y="-9" width="48" height="18" rx="8" fill="#ffd9a8" ${peO(3)}/><rect x="-9" y="-24" width="18" height="48" rx="8" fill="#ffd9a8" ${peO(3)}/></g>`).join("") + G.leaks.map(l => `<g transform="translate(${l.x} ${l.y})">${bits(5, i => { const q = (G.t * 1.3 + i / 5) % 1, a = i * 1.26 + l.x; return `<circle cx="${(Math.cos(a) * q * 60).toFixed(0)}" cy="${(Math.sin(a) * q * 50 - q * 20).toFixed(0)}" r="${(5 + q * 9).toFixed(0)}" fill="#dff6ff" opacity="${(1 - q).toFixed(2)}"/>`; })}<path d="M-16,-6 L-4,-14 L4,-4 L16,-10 L10,6 L-2,14 L-12,6Z" fill="#1a3a6a" ${peO(3)}/>${peRing(l.k, 38)}</g>`).join("") },
  squid: { name: "The very big hug", icon: "🦑", need: 16, bar: "Squeeze", say: "A giant squid is hugging a submarine and it won't let go.", how: "Tickle the glowing arms. Keep away from a red one: it's about to flap!",
    win: ["It thought the submarine was its mum.", "It only wanted a cuddle. It's got one now, from a whale."], lose: "The squid has taken the submarine home for tea. They're getting on very well.",
    begin: G => Object.assign(G, { arms: Array.from({ length: 8 }, (_, i) => ({ i, lit: 0, red: 0, curl: 0, k: 0 })), next: .5, flap: 5 }), rate: G => 1.55, back: () => "",
    tip(G, a) { const s = a.i < 4 ? -1 : 1, n = a.i % 4, w = Math.sin(G.t * 1.2 + a.i * 1.9), up = a.curl > G.t ? .55 : 1; return { x: 430 + s * (110 + n * 82) * up + w * 14, y: (430 - n * 72) * (up < 1 ? .72 : 1) + Math.cos(G.t * .9 + a.i) * 12 }; },
    step(G, dt) {
      for (const a of G.arms) Object.assign(a, this.tip(G, a)); const free = G.arms.filter(a => !a.lit && !a.red && a.curl < G.t), lit = G.arms.filter(a => a.lit);
      if ((G.next -= dt) < 0 && lit.length < 3) { const a = pePick(free); if (a) { a.lit = 1; a.k = 0; } G.next = peAny(.7, 1.4) / G.T; } if ((G.flap -= dt) < 0) { const a = pePick(free); if (a) a.red = G.t + 2.6; G.flap = peAny(2.6, 4.4) / G.T; }
      const tickle = a => { a.lit = 0; a.curl = G.t + 2.4; peDid(G, a.x, a.y, ["Hee hee!", "That tickles!", "Wibble!", "Stop it!"]); };
      for (const a of G.arms) { if (a.lit && peNear(G, a, 60)) { a.k += dt / .4; if (a.k >= 1) { tickle(a); if (G.over) return; } } if (a.red) { if (G.t > a.red) a.red = 0; else if (a.red - G.t < 1.5 && peNear(G, a, 62)) peBump(G, a, 7, "Flap!"); } }
      peHelp(G, dt, G.arms.filter(a => a.lit), 1.1, tickle);
    },
    art(G) {
      const happy = G.over === "won", arm = a => { const p = this.tip(G, a), s = a.i < 4 ? -1 : 1, n = a.i % 4, x0 = 430 + s * (20 + n * 18), hot = a.red && a.red - G.t < 1.5, d = `M${x0},190 C${x0 + s * 40},${300 - n * 26} ${(p.x - s * 80).toFixed(0)},${(p.y + 30).toFixed(0)} ${p.x.toFixed(0)},${p.y.toFixed(0)}`, c = a.red ? "#ff5a5a" : a.lit ? "#ffe04a" : "#e87aa8";
        return `<path d="${d}" fill="none" ${btO(35)}/><path d="${d}" fill="none" stroke="#e87aa8" stroke-width="25" stroke-linecap="round"/><circle cx="${p.x.toFixed(0)}" cy="${p.y.toFixed(0)}" r="${a.red ? hot ? 40 : 28 : 24}" fill="${c}" ${peO(5)}/>${a.lit ? `<circle cx="${p.x.toFixed(0)}" cy="${p.y.toFixed(0)}" r="${(34 + Math.sin(G.t * 4) * 3).toFixed(0)}" fill="none" stroke="#fff6a8" stroke-width="5"/><g transform="translate(${p.x.toFixed(0)} ${p.y.toFixed(0)})">${peRing(a.k, 44)}</g>` : a.red ? `<text x="${p.x.toFixed(0)}" y="${(p.y + 13).toFixed(0)}" text-anchor="middle" font-size="36" font-weight="900" fill="#fff">!</text>` : `<circle cx="${p.x.toFixed(0)}" cy="${p.y.toFixed(0)}" r="9" fill="#ffd0e4"/>`}`; };
      return `${G.arms.map(arm).join("")}<g transform="translate(430 258)">${uhSub("#ffcf3a")}<path d="M-22,-4 q22,26 44,0" fill="none" ${btO(4)}/></g><path d="M330,190 Q316,60 430,44 Q544,60 530,190 Q500,226 430,222 Q360,226 330,190Z" fill="#e87aa8" ${peO(6)}/><path d="M352,96 L302,54 Q300,120 338,140Z M508,96 L558,54 Q560,120 522,140Z" fill="#c85a8a" ${peO(5)}/>${[-38, 38].map(x => happy ? `<path d="M${430 + x - 18},150 q18,-24 36,0" fill="none" ${peO(7)}/>` : `<circle cx="${430 + x}" cy="150" r="23" fill="#fff" ${peO(5)}/><circle cx="${(430 + x + Math.max(-9, Math.min(9, (G.x - 430) / 30))).toFixed(0)}" cy="${(150 + Math.max(-8, Math.min(9, (G.y - 150) / 25))).toFixed(0)}" r="11" fill="#2a2550"/>`).join("")}<path d="M410,192 q20,16 40,0" fill="none" ${peO(6)}/>`;
    } },
  volcano: { name: "The grumbling volcano", icon: "🌋", need: 12, bar: "Rumble", say: "An underwater volcano has got a very upset tummy, and it's about to go off!", how: "Pick up a rock from either side, and drop it in a smoking hole. Dodge the hot bubbles.",
    win: ["BURP! It feels much better now.", "It had eaten a whole island, too quickly."], lose: "WHOOSH! It went off after all, and made a lovely new desert island. The gulls have moved in already.",
    begin: G => Object.assign(G, { vents: PE_VENTS.map(([x, y], i) => ({ i, x, y: y - 14, open: true })), hot: [], next: 1.5, carry: false }), rate: G => G.vents.filter(v => v.open).length * .62,
    back: () => `<path d="M-20,480 L60,440 L190,372 L300,322 L390,290 H470 L560,322 L670,372 L800,440 L880,480Z" fill="#5a3a4a" ${btO(6)}/><path d="M190,372 q40,30 10,70 M560,322 q-20,50 30,90 M390,290 q20,60 -20,110" fill="none" stroke="#3f2636" stroke-width="7"/>${PE_ROCKS.map(([x, y]) => peRock(x - 22, y + 8) + peRock(x + 22, y + 10) + peRock(x, y - 14)).join("")}`,
    step(G, dt) {
      const cork = (v, m) => { v.open = false; if (G.vents.filter(o => o.open).length < 2) { const o = pePick(G.vents.filter(o => !o.open && o !== v)); if (o) { o.open = true; pePop(o.x, o.y, "Pop!"); } } peDid(G, v.x, v.y, ["Corked!", "Plop!", "In you go!", "Clonk!"]); };
      if (!G.carry && PE_ROCKS.some(([x, y]) => peNear(G, { x, y }, 74))) { G.carry = true; pePop(G.x, G.y, "Heave!"); tune([[196, 1], [262, 1]], .07, "triangle", .06); } if (G.carry) { const v = G.vents.find(v => v.open && peNear(G, v, 54)); if (v) { G.carry = false; cork(v); if (G.over) return; } }
      if ((G.next -= dt) < 0) { const v = pePick(G.vents.filter(v => v.open)); if (v) G.hot.push({ x: v.x, y: v.y - 20, w: peAny(0, 6), r: peAny(17, 25) }); G.next = peAny(.8, 1.5) / G.T; }
      for (const h of [...G.hot]) { h.y -= 78 * (.6 + G.T * .4) * dt; h.x += Math.sin(G.t * 2 + h.w) * 34 * dt; if (h.y < 40) G.hot.splice(G.hot.indexOf(h), 1); else if (peNear(G, h, h.r + 24) && peBump(G, h, 4, "Ooh, hot!")) { G.hot.splice(G.hot.indexOf(h), 1); G.carry = false; } }
      peHelp(G, dt, G.vents.filter(v => v.open), 2.8, cork);
    },
    art: G => G.vents.map(v => v.open ? `<ellipse cx="${v.x}" cy="${v.y + 14}" rx="38" ry="13" fill="#ff8a3c" ${peO(5)}/>${bits(3, i => { const q = (G.t * .5 + i / 3) % 1; return `<circle cx="${(v.x + Math.sin(q * 5 + i) * 14).toFixed(0)}" cy="${(v.y - q * 78).toFixed(0)}" r="${(9 + q * 15).toFixed(0)}" fill="#4a4060" opacity="${((1 - q) * .7).toFixed(2)}"/>`; })}` : `<ellipse cx="${v.x}" cy="${v.y + 14}" rx="38" ry="13" fill="#3f2636" ${peO(5)}/>${peRock(v.x, v.y + 6, 1.15)}`).join("") + G.hot.map(h => `<circle cx="${h.x.toFixed(0)}" cy="${h.y.toFixed(0)}" r="${h.r.toFixed(0)}" fill="#ff8a3c" ${peO(4)}/><circle cx="${(h.x - h.r * .3).toFixed(0)}" cy="${(h.y - h.r * .3).toFixed(0)}" r="${(h.r * .28).toFixed(0)}" fill="#ffe08a"/>`).join("") + (G.carry ? "" : PE_ROCKS.map(([x, y]) => `<circle cx="${x}" cy="${y - 4}" r="${(54 + Math.sin(G.t * 3) * 4).toFixed(0)}" fill="none" stroke="#fff6a8" stroke-width="5" stroke-dasharray="14 10"/>`).join("")), top: G => (G.carry ? peRock(G.x, G.y + 56) : "") + G.mates.filter(m => m.job).map(m => peRock(m.x, m.y + 46, .8)).join("") },
  sharks: { name: "The robot sharks", icon: "🦈", need: 14, bar: "Bites", fire: true, say: "Somebody has left a box of robot sharks switched on. They're coming to eat the base!", get how() { return `${padHere() ? `Hold ${padName("a")}` : matchMedia("(pointer: coarse)").matches ? "Keep your finger down" : "Hold the mouse button"} to zap the nearest one. Keep them away from the base!`; },
    win: ["They were set to Bite. Now they're set to Tidy Up.", "They only wanted their batteries changing."], lose: "They ate the front door. It gave them such a tummy ache that they've gone home, and there's a spare door.",
    begin: G => Object.assign(G, { sharks: [], zaps: [], next: .8, sent: 0, reload: 0 }), rate: () => 0, back: () => `<g transform="translate(850 456) scale(.8)">${uhArt({ ...save.seahq, by: "none" })}</g>`,
    step(G, dt) {
      if ((G.next -= dt) < 0) { G.sharks.push({ x: -60, y: peAny(110, 400), hp: 3, hit: -9, w: peAny(0, 6), v: peAny(52, 80) * G.T }); G.next = peAny(1.1, 2) / G.T; }
      const zap = (x, y, reach) => { const s = G.sharks.filter(s => Math.hypot(s.x - x, s.y - y) < reach && s.x > -30).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0]; if (!s) return false; G.zaps.push({ x, y, s, t: G.t }); return true; };
      if (G.fire && G.t > G.reload) { G.reload = G.t + .3; if (!zap(G.x, G.y, 330) && !G.blind) pePop(G.x, G.y, "Too far!"); else tune([[880, 1], [660, 1]], .04, "square", .03); }
      for (const m of G.mates) if (G.t > m.rest && zap(m.x, m.y, 420)) m.rest = G.t + 1.1 + G.mates.length * .9;
      for (const z of [...G.zaps]) { const d = Math.hypot(z.s.x - z.x, z.s.y - z.y) || 1, v = 620 * dt; if (!G.sharks.includes(z.s)) { G.zaps.splice(G.zaps.indexOf(z), 1); continue; } if (d < v + 26) { G.zaps.splice(G.zaps.indexOf(z), 1); z.s.hit = G.t; if (--z.s.hp <= 0) { G.sharks = G.sharks.filter(s => s !== z.s); (G.gone ||= []).push({ x: z.s.x, y: z.s.y, t: G.t }); peDid(G, z.s.x, z.s.y, ["Switched off!", "Bzzt!", "Clunk!", "Night night!"]); if (G.over) return; } } else { z.x += (z.s.x - z.x) / d * v; z.y += (z.s.y - z.y) / d * v; } }
      for (const s of [...G.sharks]) { s.x += s.v * dt * (G.t - s.hit < .3 ? .2 : 1); s.y += Math.sin(G.t * 1.4 + s.w) * 22 * dt; if (s.x > 668) { G.sharks = G.sharks.filter(x => x !== s); peUhOh(G, 17, s.x, s.y, lbAny(["CHOMP!", "Clang!", "Munch!"])); } }
      if (G.gone) G.gone = G.gone.filter(g => G.t - g.t < 2.4);
    },
    art: G => G.sharks.map(s => `<g transform="translate(${s.x.toFixed(0)} ${s.y.toFixed(0)}) rotate(${(Math.sin(G.t * 3 + s.w) * 4).toFixed(1)})">${peShark(G.t - s.hit < .18 ? "#ffe9a0" : "#9aa8bc", Math.sin(G.t * 6 + s.w) > 0, "#ff4058")}${bits(3, i => `<circle cx="${-16 + i * 16}" cy="-48" r="5" fill="${i < s.hp ? "#7dff9a" : "#0006"}" ${peO(2)}/>`)}</g>`).join("") + (G.gone || []).map(g => `<g transform="translate(${g.x.toFixed(0)} ${(g.y + (G.t - g.t) * 70).toFixed(0)}) rotate(180)" opacity="${(1 - (G.t - g.t) / 2.4).toFixed(2)}">${peShark("#7484a4", false, "#2a2550")}</g>`).join("") + G.zaps.map(z => `<circle cx="${z.x.toFixed(0)}" cy="${z.y.toFixed(0)}" r="16" fill="#7affea" opacity=".35"/><circle cx="${z.x.toFixed(0)}" cy="${z.y.toFixed(0)}" r="9" fill="#e8fffb" stroke="#1ab8a0" stroke-width="4"/>`).join("") },
  whales: { name: "The lost babies", icon: "🐳", need: 7, bar: "Bedtime", say: "It's nearly bedtime, and the baby whales have wandered off.", how: "Touch a baby and it follows you. Take them to their mum, and don't touch the jellyfish!",
    win: ["Their mum says thank you. It was a very big, wet kiss.", "They'd gone to look for the moon. They saw it, too."], lose: "They all fell asleep where they were. Their mum has tucked them in, and says it was lovely and quiet for once.",
    begin: G => Object.assign(G, { babies: [], jelly: Array.from({ length: Math.round(4 * G.T) + 1 }, (_, i) => peJelly(i)), next: .2 }), rate: () => .95, mum: { x: 744, y: 150 }, back: () => "",
    step(G, dt) {
      const home = G.babies.filter(b => b.line === undefined).length; if ((G.next -= dt) < 0 && home < 3 && G.n + G.babies.length < G.need) { G.babies.push({ x: peAny(60, 480), y: peAny(130, 420), w: peAny(0, 6) }); G.next = peAny(.8, 1.6); }
      for (const b of G.babies) if (b.line === undefined) { b.x += Math.cos(G.t * .7 + b.w) * 22 * dt; b.y += Math.sin(G.t * .9 + b.w) * 18 * dt; if (peNear(G, b, 54) && G.t > (b.shy || 0)) { b.line = 1; pePop(b.x, b.y, lbAny(["Wheee!", "Hello!", "Follow!"])); tune([[659, 1], [988, 1]], .07, "sine", .06); } }
      let at = { x: G.x, y: G.y }; for (const b of G.babies.filter(b => b.line)) { const d = Math.hypot(at.x - b.x, at.y - b.y); if (d > 52) { const v = Math.min(d - 52, PE_FAST * 1.15 * dt); b.x += (at.x - b.x) / d * v; b.y += (at.y - b.y) / d * v; } at = b; }
      for (const b of [...G.babies]) if (b.line && peNear(b, this.mum, 118)) { G.babies = G.babies.filter(x => x !== b); peDid(G, b.x, b.y, ["Mum!", "Home!", "Mwah!", "Night night!"]); if (G.over) return; }
      for (const j of G.jelly) { if (j.gone > G.t) continue; if (j.gone) { Object.assign(j, peJelly(j.i), { y: 500, gone: 0 }); } j.y -= j.v * G.T * dt; j.x += Math.sin(G.t + j.i) * 16 * dt; if (j.y < 40) { j.y = 500; j.x = peAny(130, 640); }
        if (peNear(G, j, 50) && peBump(G, j, 5, "Bzz! That tickles!")) for (const b of G.babies) if (b.line) { delete b.line; b.shy = G.t + .8; b.x = Math.max(50, Math.min(620, b.x + peAny(-110, 60))); b.y = Math.max(110, Math.min(430, b.y + peAny(-90, 90))); } }
      peHelp(G, dt, G.jelly.filter(j => !(j.gone > G.t) && j.y < 440), .8, j => { j.gone = G.t + 6; pePop(j.x, j.y, "Shoo!"); });
    },
    art(G) {
      const { x, y } = this.mum, all = G.over === "won"; return `<g transform="translate(${x} ${(y + Math.sin(G.t) * 7).toFixed(0)}) scale(-1.9 1.9)">${UH_PAL.whale[1]()}</g><circle cx="${x}" cy="${y}" r="118" fill="none" stroke="#fff6a8" stroke-width="4" stroke-dasharray="6 16" opacity="${G.babies.some(b => b.line) ? .9 : .25}"/>
        ${G.jelly.filter(j => !(j.gone > G.t)).map(j => `<g transform="translate(${j.x.toFixed(0)} ${j.y.toFixed(0)})"><path d="M-12,8 q-7,18 4,36 M12,8 q7,18 -4,36 M0,8 V42" fill="none" stroke="#ff9ad8" stroke-width="5" opacity=".85"/><path d="M-30,8 Q-28,-32 0,-32 Q28,-32 30,8 Q15,17 0,8 Q-15,17 -30,8Z" fill="#ff7ac0" ${peO(4)}/><path d="M-14,-8 l10,4 M14,-8 l-10,4" ${peO(4)}/></g>`).join("")}
        ${G.babies.map(b => `<g transform="translate(${b.x.toFixed(0)} ${b.y.toFixed(0)}) scale(${(b.line ? G.face : Math.sin(G.t * .7 + b.w) > 0 ? -1 : 1) * .5} .5)">${UH_PAL.whale[1]()}</g>${b.line ? "" : `<text x="${b.x.toFixed(0)}" y="${(b.y - 28).toFixed(0)}" text-anchor="middle" font-size="24" font-weight="900" fill="#fff" stroke="#1a2050" stroke-width="5" paint-order="stroke">?</text>`}`).join("")}${all ? bits(5, i => `<g transform="translate(${600 + i * 50} ${250 + i % 2 * 34}) scale(-.5 .5)">${UH_PAL.whale[1]()}</g>`) : ""}`;
    } },
};
function peJelly(i) { return { i, x: 150 + (i * 97 + 40) % 470, y: 120 + (i * 131) % 340, v: 26 + i * 7 % 20 }; }
function peShark(c, open, eye) { return `<path d="M-52,0 Q-16,-30 30,-18 L62,${open ? -14 : -4} L34,2 L58,${open ? 18 : 6} Q26,24 -14,18Z" fill="${c}" ${peO(5)}/><path d="M-6,-24 L2,-50 L22,-20Z M-46,0 L-72,-24 L-64,0 L-74,22Z" fill="${shade(c, .78)}" ${peO(5)}/><path d="M-20,-22 V18 M-34,-13 V10" ${peO(3)}/><circle cx="28" cy="-6" r="7" fill="${eye}" ${peO(3)}/>`; }
// How far on it is, as a ring round it: 0 to 1.
const peRing = (k, r) => k > .02 ? `<circle r="${r}" fill="none" stroke="#0a1a4a" stroke-width="11" opacity=".5"/><circle r="${r}" fill="none" stroke="#7dff9a" stroke-width="8" stroke-dasharray="${(Math.min(1, k) * r * 6.283).toFixed(0)} 999" transform="rotate(-90)"/>` : "";
if (!PERILS[save.perils.at]) save.perils.at = "leak"; if (!PE_LEVEL[save.perils.level]) save.perils.level = "tricky"; save.perils.done = save.perils.done.filter(k => PERILS[k]);

// --- Starting, and each moment ------------------------------------------------------------------------------------------------------------------------------
function peStop() { if (!pe) return; cancelAnimationFrame(pe.raf); pe = null; Object.assign(peIn, { keys: {}, pad: null, x: null, y: null, down: false }); $("uhpad").classList.remove("pelive", "peover"); for (const id of ["peart", "pecrew", "pefx", "pehud", "pecard"]) $(id).innerHTML = ""; }
const peRest = () => { if (pe && (area !== "SeaHQ" || AREAS.SeaHQ.tabs[tab] !== "uhperil" || pe.k !== save.perils.at || pe.lev !== save.perils.level)) peStop(); };   // game.js's draw
const peBack = () => { $("uhart").innerHTML = `<svg viewBox="0 0 860 480" width="860" height="480">${uhSea(save.seahq)}${bits(5, i => `<path d="M${90 + i * 170},0 h50 l-90,480 h-80Z" fill="#fff" opacity=".05"/>`)}${PERILS[pe.k].back()}</svg>`; };
const peCrew = () => { const D = uhDuty(); return D.length ? D : [randomHero()]; };
function peStart(blind) {
  peStop(); document.activeElement?.blur?.(); const S = save.perils, P = PERILS[S.at], crew = peCrew(), T = PE_LEVEL[S.level][2], lead = crew.find(p => p.id === save.perilHero) || crew[0], mates = crew.filter(p => p !== lead);
  pe = { k: S.at, lev: S.level, T, t: 0, last: 0, raf: 0, x: 430, y: 270, vx: 0, face: 1, n: 0, need: S.level === "easy" ? Math.ceil(P.need * .7) : P.need, bad: 0, safe: 0, kick: { x: 0, y: 0 }, lead, blind, hud: "", ready: blind || recSilent ? 0 : 2.6, mates: mates.map((p, i) => ({ p, x: 300 + i * 60, y: 330, rest: 1.5 + i * 2.2, t: 0, job: null, face: 1 })) };
  P.begin(pe); if (!blind) { $("uhpad").classList.add("pelive"); peBack(); $("pecrew").innerHTML = [lead, ...mates].map((p, i) => `<div class="pediver${i ? " mate" : " you"}">${i ? "" : `<b class="peyou">YOU</b>`}<div class="peflip"><svg viewBox="-100 -120 200 240" width="${i ? 88 : 140}"><g class="ocdiver" transform="rotate(52)">${nest(personArt(p.pick), -100, -120, 200, 240)}</g></svg></div></div>`).join(""); peButtons(); pePop(430, 236, P.name + "!", "big"); pePop(430, 236, P.how, "tip"); tune([[660, 2], [440, 2], [660, 2], [440, 2]], .14, "square", .04); }
  peStep(0); if (!recSilent && !blind) pe.raf = requestAnimationFrame(peLoop);
}
const peButtons = () => document.querySelectorAll("#options [data-pego]").forEach(b => { b.textContent = peGoText(); b.classList.toggle("fofire", peLive()); });
const peLoop = now => { const G = pe; if (!G) return; peStep(Math.min(.05, G.last ? (now - G.last) / 1000 : 0)); G.last = now; if (pe === G) G.raf = requestAnimationFrame(peLoop); };
function peStep(dt) {
  const G = pe; if (!G) return; const P = PERILS[G.k]; G.t += dt; if (G.over) return peDraw();
  const K = peIn.keys, on = (...k) => k.some(x => K[x]) ? 1 : 0; let vx = peIn.pad ? peIn.pad.vx : on("ArrowRight", "d") - on("ArrowLeft", "a"), vy = peIn.pad ? peIn.pad.vy : on("ArrowDown", "s") - on("ArrowUp", "w");
  if (vx || vy) { peIn.x = null; const d = Math.max(1, Math.hypot(vx, vy)); vx /= d; vy /= d; } else if (peIn.x !== null) { const dx = peIn.x - G.x, dy = peIn.y - G.y, d = Math.hypot(dx, dy); if (d > 6) { const q = Math.min(1, d / 50); vx = dx / d * q; vy = dy / d * q; } }
  G.fire = !!(peIn.down || K[" "] || peIn.pad?.fire); G.kick.x *= Math.max(0, 1 - dt * 5); G.kick.y *= Math.max(0, 1 - dt * 5); G.vx = vx; if (Math.abs(vx) > .15) G.face = vx < 0 ? -1 : 1;
  G.x = Math.max(36, Math.min(824, G.x + (vx * PE_FAST + G.kick.x) * dt)); G.y = Math.max(84, Math.min(440, G.y + (vy * PE_FAST + G.kick.y) * dt));
  G.mates.forEach((m, i) => { const to = m.job || { x: Math.max(50, Math.min(810, G.x - G.face * (104 + (i / 2 | 0) * 78))), y: Math.max(100, Math.min(430, G.y + (i % 2 ? 76 : -66) + Math.sin(G.t * 1.5 + i) * 10)) }, dx = to.x - m.x, dy = to.y - m.y, d = Math.hypot(dx, dy), v = Math.min(d, 205 * dt); if (d > 4) { m.x += dx / d * v; m.y += dy / d * v; if (Math.abs(dx) > 14) m.face = dx < 0 ? -1 : 1; } });
  if (G.ready > 0) { G.ready -= dt; G.t0 = G.t; return peDraw(); }   // a moment to read what to do and get into place
  P.step(G, dt); if (pe !== G || G.over) return; G.bad += P.rate(G) * G.T * dt; if (G.bad >= 100) return peEnd(false); peDraw();
}
function peDraw() {
  const G = pe; if (G.blind) return; const P = PERILS[G.k]; $("peart").innerHTML = `<svg viewBox="0 0 860 480" width="860" height="480">${P.art(G)}${P.top ? P.top(G) : ""}</svg>`;
  const D = $("pecrew").children, put = (el, o, w, c) => { if (!el) return; el.style.transform = `translate(${(o.x - w / 2).toFixed(1)}px, ${(o.y - w * .6 + Math.sin(G.t * 2 + o.x / 99) * 3).toFixed(1)}px)`; el.firstElementChild.style.transform = `scaleX(${o.face})`; el.classList.toggle("dizzy", !!c); }; put(D[0], G, 140, G.t < G.safe); D[0]?.classList.toggle("low", G.y < 190); G.mates.forEach((m, i) => put(D[i + 1], m, 88));
  const hud = [G.n, Math.round(G.bad), G.over].join(); if (hud === G.hud) return; G.hud = hud; const b = Math.min(100, G.bad);
  $("pehud").innerHTML = `<span class="spdome"><b>${P.icon} ${G.n} of ${G.need}</b><em><u style="width:${G.n / G.need * 100}%;background:#5ad88a"></u></em></span><span class="peme">You are <b>${esc(whoName(G.lead) || "a mystery hero")}</b></span><span class="spdome"><b>${P.bar}</b><em><u style="width:${b}%;background:${b < 50 ? "#7ec8f2" : b < 78 ? "#ffcf3a" : "#ff7a6a"}"></u></em></span>`;
}
function peEnd(won) {
  const G = pe, S = save.perils, P = PERILS[G?.k]; if (!G || G.over) return; G.over = won ? "won" : "lost"; if (G.blind) return; G.padLock = true; Object.assign(peIn, { keys: {}, down: false, pad: null }); $("uhpad").classList.remove("pelive"); $("uhpad").classList.add("peover"); peButtons(); $("pefx").innerHTML = "";
  if (won) { const key = G.k + "-" + G.lev; G.secs = Math.max(1, Math.round(G.t - (G.t0 || 0))); G.was = S.best[key]; G.record = !G.was || G.secs < G.was; if (G.record) S.best[key] = G.secs; G.first = !S.done.includes(G.k); if (G.first) S.done.push(G.k); store(); pePop(430, 236, "Foiled!", "big"); $("pefx").insertAdjacentHTML("beforeend", bits(12, i => `<i class="heart" style="left:${90 + i * 62}px;top:${220 + i % 3 * 40}px;animation-delay:${(i * .12).toFixed(2)}s">⭐</i>`)); tune([[392, 1], [523, 1], [659, 1], [784, 1], [1047, 4]], .13, "square", .05); }
  else { pePop(430, 236, "Oh dear!", "big"); tune([[523, 1], [392, 1], [330, 1], [262, 3]], .14, "triangle", .07); }
  peDraw(); if (recSilent) peCard(); else setTimeout(() => { if (pe === G) peCard(); }, 1700);
}
const PE_KEYS = Object.keys(PERILS), peLeft = () => PE_KEYS.filter(k => !save.perils.done.includes(k)), peWho = () => { const T = uhTeam(); return T ? esc(T.name) : pe.mates.length ? "Your heroes" : esc(whoName(pe.lead) || "The hero on duty"); };
function peCard() {
  const G = pe, P = PERILS[G.k], stars = G.bad < 35 ? 3 : G.bad < 70 ? 2 : 1, left = peLeft(), next = left[0] || PE_KEYS[(PE_KEYS.indexOf(G.k) + 1) % PE_KEYS.length]; $("pefx").innerHTML = "";
  $("pecard").innerHTML = `<div class="focard">${G.over === "won" ? `<b>${P.icon} ${peWho()} foiled it!</b><strong>${"⭐".repeat(stars)}<s>${"⭐".repeat(3 - stars)}</s></strong><span>${lbAny(P.win)}</span><span>It took ${G.secs} seconds.${G.record ? G.was ? ` 🏆 A new record! It was ${G.was}.` : " 🏆 That's the record to beat!" : ` 🏆 Your record is ${G.was}.`}</span>${G.first ? `<span>${left.length ? `🏅 A new medal for the control room! ${left.length} more to win.` : "🏆 That's every medal! The whole ocean is safe."}</span>` : ""}<div class="brow"><button class="big go" data-penext="${next}">${PERILS[next].icon} Next mission</button><button class="big" data-pego>🔁 Again</button></div>`
    : `<b>🫧 Never mind!</b><span>${P.lose}</span><span>${P.how}</span><button class="big go" data-pego>🔁 Try again</button>`}</div>`;
  whenQuiet($("pecard"), G);
}
// Won medals, hung up under the left screen.
const peMedals = () => save.perils.done.map((k, i, L) => `<g transform="translate(${118 + (i - (L.length - 1) / 2) * 37} 190) scale(.72)"><path d="M-10,-6 L0,20 L10,-6Z" fill="#e04848" ${peO(3)}/><circle cy="30" r="21" fill="#ffcf3a" ${peO(4)}/><text y="39" text-anchor="middle" font-size="24">${PERILS[k].icon}</text></g>`).join("");

// --- Mouse, finger and keys (a controller is in pad.js), and the tab ---------------------------------------------------------------------------------------------
const pePoint = e => { const r = $("uhpad").getBoundingClientRect(); peIn.x = (e.clientX - r.left) / r.width * 860; peIn.y = (e.clientY - r.top) / r.height * 480; };
$("uhpad").addEventListener("pointermove", e => { if (peLive()) pePoint(e); });
$("uhpad").addEventListener("pointerdown", e => { if (!peLive() || e.button > 0 || e.target.closest("button")) return; e.preventDefault(); pePoint(e); peIn.down = true; });
for (const t of ["pointerup", "pointercancel", "blur"]) addEventListener(t, () => { peIn.down = false; if (t === "blur") peIn.keys = {}; });
addEventListener("keydown", e => { if (!peLive() || e.target.closest?.("input, dialog")) return; const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; if (SB_KEYS.includes(k)) { e.preventDefault(); peIn.keys[k] = true; } });
addEventListener("keyup", e => { delete peIn.keys[e.key.length === 1 ? e.key.toLowerCase() : e.key]; });
function pePanel() {
  const S = save.perils, P = PERILS[S.at], D = uhDuty(), lead = D.find(p => p.id === save.perilHero) || D[0], best = k => S.best[`${k}-${S.level}`];
  return uhGo() + `<h3>Which mission?</h3><div class="opts sopts">${PE_KEYS.map(k => `<button class="opt sopt${S.at === k ? " on" : ""}" data-peril="${k}"><span class="pthumb sthumb gbthumb"><span class="fotough">${PERILS[k].icon}</span></span><span class="scenename">${PERILS[k].name}${S.done.includes(k) ? " 🏅" : ""}${best(k) ? ` ${best(k)}s` : ""}</span></button>`).join("")}</div><p class="ptip">${P.say} <b>${P.how}</b></p>
    <h3>How bad is it?</h3><div class="opts sopts">${Object.entries(PE_LEVEL).map(([v, T]) => `<button class="opt sopt${S.level === v ? " on" : ""}" data-pelevel="${v}"><span class="pthumb sthumb gbthumb"><span class="fotough">${T[1]}</span></span><span class="scenename">${T[0]}</span></button>`).join("")}</div>
    ${D.length ? `<h3>Who will you be?</h3><div class="gallery">${D.map(p => `<button class="card${p === lead ? " on" : ""}" data-pehero="${p.id}">${cardPic("person", p.pick)}<div class="nm">${esc(whoName(p))}</div></button>`).join("")}</div>${D.length > 1 ? `<p class="ptip">The others come too, and help.</p>` : ""}` : `<p class="ptip">Nobody's on duty, so a mystery hero will help out. Make your own at ${esc(hqName())}!</p>`}
    <h3>How to play</h3><ul class="sbhow"><li>🖱️ You're the big one with the golden glow and the YOU sign. Your hero swims to the mouse. 👆 On a tablet, they swim to your finger. ⌨️ Or use the arrow keys. 🎮 Or the stick.</li><li>To zap robot sharks: hold the mouse button, keep your finger down, hold space, or hold ${padName("a")} on a controller.</li></ul>`;
}
// Taps on the stage and in the panel; true if it was for the game.
function peClick(d) {
  const S = save.perils; if ("pego" in d) { if (peLive()) { peStop(); render(); } else { if (tab !== "Missions") { tab = "Missions"; render(); } peStart(); } return true; }
  if (d.penext) { S.at = d.penext; store(); render(); peStart(); } else if (d.peril) S.at = d.peril; else if (d.pelevel) S.level = d.pelevel; else if (d.pehero) { peStop(); save.perilHero = uhDuty().find(p => String(p.id) === d.pehero)?.id; } else return false;
  if (!d.penext) { store(); render(); } return true;
}
