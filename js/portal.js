// The Dark Portal, area Portal (tabs Go through → ptgo, The portal → ptcol, The trip → pttrip; shares body.atwed): a feature
// building on both sides, Boggy Marsh in the town (castle.js's quest building, while the quest is on) and the Monster
// Dimension (monsterworld.js's mportal). Inside, the portal stands on the stage; you choose its colours and what going
// through looks like, sounds like and how long it takes (monstercustom.js's MW_PORTAL_LOOKS, saved in save.monsterWorld),
// try it, and 🌀 Travel through to the other side (monsterworld.js's throughPortal). Same building, same choices, either side.
const ptThere = () => world !== "monster";   // true on the town's side: going through takes you to the Monster Dimension
const ptWhere = () => ptThere() ? mwName(true) : "the town";
// The signpost by the portal, pointing left at it: its words wrapped onto as many lines as they need, the board as tall as they are.
function ptSign(words) {
  const lines = [];
  for (const w of words.split(" ")) { const l = lines.at(-1); if (l && (l + " " + w).length <= 13) lines[lines.length - 1] = l + " " + w; else lines.push(w); }
  const fs = Math.min(15, Math.floor(150 / Math.max(...lines.map(l => l.length), 7))), h = lines.length * fs * 1.15 + 14, top = -80 - h;
  return `<path d="M-4,0 V${top + 10}" stroke="#4a2a14" stroke-width="8"/><path d="M68,${top} h-120 l-22,${h / 2} l22,${h / 2} h120Z" fill="#6a4424" stroke="#2a180a" stroke-width="3"/>` +
    lines.map((l, i) => `<text x="8" y="${top + 7 + fs * (i * 1.15 + .9)}" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="${fs}" fill="#ffe8b0">${esc(l)}</text>`).join("");
}
function drawPortal() {
  const P = mwLook("portal").c, L = MW_LANDS[save.monsterWorld.land] || MW_LANDS.night, town = ptThere();
  const [sky0, sky1, ground] = town ? ["#1a2a2a", "#4a5a48", "#3a4a2a"] : [L.sky[0], L.sky[1], L.ground];
  $("stage").style.background = sky0;
  $("nametag").textContent = "🌀 The Dark Portal";
  const reeds = town ? [40, 70, 98, 470, 500, 528].map((x, i) => `<path d="M${x},430 q${i % 2 ? 6 : -6},-60 ${i % 2 ? -4 : 4},-${90 + (i * 13) % 30}" stroke="#2a3a1a" stroke-width="5" fill="none"/><ellipse cx="${x + (i % 2 ? -2 : 2)}" cy="${340 - (i * 13) % 30}" rx="5" ry="16" fill="#5a3a1a"/>`).join("")
    : [[60, 1], [500, -1]].map(([x, s]) => `<path d="M${x},440 q${s * 10},-80 ${s * -6},-150 q${s * 20},30 ${s * 14},60 q${s * 16},-40 ${s * 30},-20 q${s * -20},40 ${s * -18},110Z" fill="#0c0814" opacity=".8"/>`).join("");
  $("portalpad").innerHTML = `<svg viewBox="0 0 560 480" width="560" height="480"><defs><linearGradient id="ptsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky0}"/><stop offset="1" stop-color="${sky1}"/></linearGradient></defs>
    <rect width="560" height="480" fill="url(#ptsky)"/>${Array.from({ length: 18 }, (_, i) => `<circle cx="${(srnd(i + 700) * 560).toFixed(0)}" cy="${(srnd(i + 740) * 220).toFixed(0)}" r="${(1 + srnd(i + 780) * 1.5).toFixed(1)}" fill="#fff" opacity=".6"/>`).join("")}
    <path d="M0,400 Q140,380 280,392 Q420,404 560,386 V480 H0Z" fill="${ground}"/>${town ? `<ellipse cx="110" cy="452" rx="70" ry="12" fill="#2a3a3a" opacity=".8"/><ellipse cx="460" cy="460" rx="60" ry="10" fill="#2a3a3a" opacity=".8"/>` : ""}
    <ellipse cx="280" cy="432" rx="210" ry="30" fill="${P[0]}" opacity=".22"/>
    <g class="ptgate" data-ptgo transform="translate(280 430) scale(1.12)">${portalArt(P[0], P[1])}</g>
    ${reeds}<path d="M0,420 Q140,404 280,414 Q420,426 560,410" stroke="#cfd8ea" stroke-width="26" opacity=".12" fill="none"/>
    <g transform="translate(470 430)">${ptSign("To " + (town ? ptWhere() : "the town"))}</g></svg>`;
}
const ptButtons = () => `<p class="ptip"><button class="big go" data-ptgo>🌀 Travel through to ${esc(ptWhere())}</button></p>`;
const ptRow = k => { const [title, list] = MW_PORTAL_LOOKS[k], M = save.monsterWorld;
  return `<h3>${title}</h3><div class="strow">` + Object.entries(list).map(([v, o]) => `<button class="tbtn tbig${M[k] === v ? " on" : ""}" data-pt="${k}:${v}"><span class="tpic"${k === "portal" ? ` style="background:conic-gradient(${o.c[0]}, #1b0d33, ${o.c[1]}, #1b0d33, ${o.c[0]})"` : ""}>${o.icon || ""}</span>${o.name}</button>`).join("") + `</div>`; };
function portalPanel(part) {
  if (part === "go") return ptButtons() + `<p class="ptip">This is the Dark Portal. Step through, and you come out on the other side, ${ptThere() ? `in ${esc(mwName(true))}` : "back in the town"}. It's the same portal from both sides: what you choose here is what you get either way.</p><p class="ptip">Choose its colours on <b>The portal</b>, and what going through is like on <b>The trip</b>.</p>`;
  if (part === "col") return ptButtons() + ptRow("portal");
  return ptRow("trip") + ptRow("tripsound") + ptRow("tripspeed") + `<p class="ptip pttry"><button class="big go" data-pttry>▶ Try the trip</button> You'll see and hear it, but stay here.</p>`;
}
function portalClick(e) {
  const t = e.target.closest("[data-ptgo], [data-pttry], [data-pt]"); if (!t) return;
  const d = t.dataset;
  if ("ptgo" in d) return throughPortal(ptThere());
  if ("pttry" in d) return portalTrip();
  const [k, v] = d.pt.split(":"); save.monsterWorld[k] = v; store(); render();
  if (k === "trip") portalTrip(); else if (k === "tripsound") mwLook("tripsound").play(mwLook("tripspeed").s);
}
function portalSurprise() {
  const M = save.monsterWorld; for (const k in MW_PORTAL_LOOKS) { const vs = Object.keys(MW_PORTAL_LOOKS[k][1]); M[k] = vs[Math.random() * vs.length | 0]; }
  store(); render();
}
$("portalpad").addEventListener("click", portalClick);
