// The map signs: a notice board in the middle of every map. A tap on one opens the whole map in one picture, with every
// building named and a "You are here" pin at the sign; a tap on a name goes and looks at that place.
const MAP_SIGNS = {   // each map: its size, where its sign stands, its name and its buildings (functions, as they change).
  // The town's sign stands beside the square, clear of whatever is chosen for the middle of it; on the whole map names keep off
  // that too (`keep`: middle x, y, width, height), so "You are here" goes to the `left` of its pin.
  town: { size: () => [TOWN_W, TOWN_H], at: [2700, 2420], left: true, keep: [3000, 2010, 370, 420], name: () => "The town", all: () => [...BUILDINGS, ...questBuildings()] },
  space: { size: () => [SPACE_W, SPACE_H], at: [3200, 2230], name: () => "Space", all: () => SPACE_BUILDINGS },
  monster: { size: () => [MW_W, MW_H], at: [2790, 1950], name: () => mwName(), all: () => MONSTER_BUILDINGS },
  pole: { size: () => [POLE_W, POLE_H], at: [2000, 1590], name: () => "The North Pole", all: () => POLE_BUILDINGS },
  ocean: { size: () => [OCEAN_W, OCEAN_H], at: [1190, 735], left: true, name: () => "The Ocean", all: () => [...OCEAN_BUILDINGS, ...OC_ZONES.map(z => ({ ...z, y: z.y + 500 }))] },   // its zones are places to go and look at
};
const mapPin = (s = 1) => `<g transform="scale(${s})"><path d="M0,0 C-6,-18 -20,-26 -20,-42 a20,20 0 1 1 40,0 C20,-26 6,-18 0,0Z" fill="#ff4058" stroke="#7a0f22" stroke-width="4" stroke-linejoin="round"/><circle cy="-42" r="8" fill="#fff"/></g>`;
// The sign itself, its foot at (0, 0): the same board on every map, dressed for the place.
const MAP_SIGN_LOOK = {
  town: { post: "#8a5a36", frame: "#a8703f", land: "#8fd47a", line: "#e9d8a6", under: `<ellipse cy="2" rx="84" ry="15" fill="#0002"/>`, top: `<path d="M-90,-172 L0,-214 L90,-172Z" fill="#e04848" stroke="#2a2550" stroke-width="5" stroke-linejoin="round"/>` },
  space: { post: "#8f9ab0", frame: "#c3cad6", land: "#1d1650", line: "#7ff6ff", under: `<path d="M-104,2 Q-70,-20 0,-16 Q74,-20 104,0 Q86,40 30,54 Q-10,74 -44,48 Q-92,40 -104,2Z" fill="#8a7f99" stroke="#2a2550" stroke-width="5" stroke-linejoin="round"/><ellipse cx="-48" cy="16" rx="16" ry="8" fill="#6c627c"/><ellipse cx="34" cy="26" rx="20" ry="9" fill="#6c627c"/>`, top: `<path d="M0,-176 V-204" stroke="#2a2550" stroke-width="6"/><circle cy="-210" r="10" fill="#ffd54a" stroke="#2a2550" stroke-width="4"/>` },
  monster: { post: "#3a3450", frame: "#5a4f7c", land: "#241b38", line: "#a78bff", tilt: -4, under: `<ellipse cy="2" rx="84" ry="15" fill="#0006"/>`, top: `<path d="M-72,-168 Q-104,-190 -92,-224 Q-72,-196 -44,-172Z M72,-168 Q104,-190 92,-224 Q72,-196 44,-172Z" fill="#e8dcc0" stroke="#2a2550" stroke-width="5" stroke-linejoin="round"/>` },
  ocean: { post: "#a8703f", frame: "#2a8ac8", land: "#8fe0f0", line: "#fff4d0", under: "", top: `<path d="M-60,-176 Q-30,-214 0,-190 Q30,-214 60,-176Z" fill="#ff7a9a" stroke="#2a2550" stroke-width="5" stroke-linejoin="round"/>` },
  pole: { post: "#e04848", frame: "#b5362f", land: "#eaf3ff", line: "#8fb8e8", under: `<ellipse cy="2" rx="88" ry="17" fill="#a8c4ec"/>`, top: `<path d="M-90,-164 Q-94,-190 -66,-186 Q-48,-204 -22,-192 Q4,-208 28,-192 Q56,-202 68,-186 Q94,-188 90,-164 Q70,-154 52,-164 Q30,-152 6,-164 Q-20,-152 -44,-164 Q-68,-154 -90,-164Z" fill="#fff" stroke="#2a2550" stroke-width="5" stroke-linejoin="round"/>` },
};
function mapSignArt(w) {
  const L = MAP_SIGN_LOOK[w], o = `stroke="#2a2550" stroke-width="5" stroke-linejoin="round"`;
  return `${L.under}<g transform="rotate(${L.tilt || 0})">${[-56, 56].map(x => `<rect x="${x - 7}" y="-150" width="14" height="152" fill="${L.post}" ${o}/>${w === "pole" ? [-20, -44].map(y => `<path d="M${x - 5},${y + 8} L${x + 5},${y}" stroke="#fff" stroke-width="7"/>`).join("") : ""}`).join("")}
    ${L.top}<rect x="-82" y="-176" width="164" height="118" rx="9" fill="${L.frame}" ${o}/><rect x="-70" y="-164" width="140" height="80" rx="4" fill="${L.land}" stroke="#2a2550" stroke-width="3"/>
    <path d="M-68,-112 Q-34,-140 -6,-122 T66,-138 M-22,-128 Q-26,-104 -44,-86 M22,-122 Q30,-100 60,-90" stroke="${L.line}" stroke-width="7" fill="none"/>
    ${[[-48, -146, "#ffd54a"], [40, -106, "#4fc3ff"], [-24, -100, "#ff9a3c"]].map(([x, y, c]) => `<rect x="${x - 7}" y="${y - 6}" width="14" height="12" fill="${c}" stroke="#2a2550" stroke-width="2.500"/>`).join("")}<g transform="translate(6 -112)">${mapPin(.75)}</g>
    <text y="-64" text-anchor="middle" font-size="20" font-weight="900" fill="#fff" stroke="#2a2550" stroke-width="4" paint-order="stroke">MAP</text></g>`;
}
// A sign as it stands on map w: [how far down it is, its drawing], like everything else standing there.
const mapSign = w => { const [x, y] = MAP_SIGNS[w].at; return [y, `<g transform="translate(${x} ${y})"><g class="sdecor" data-sp="mapsign">${mapSignArt(w)}<rect x="-100" y="-220" width="200" height="236" fill="transparent"/></g></g>`]; };
const nearMapSign = (w, x, y) => { const [a, b] = MAP_SIGNS[w].at; return Math.abs(x - a) < 230 && y > b - 90 && y < b + 260; };   // trees keep clear of it

// The whole map. The picture is the map already on the page (#worldart), drawn a second time small.
function openMap() {
  let d = $("mapbox");
  if (!d) {
    d = document.createElement("dialog"); d.id = "mapbox"; document.body.append(d);
    d.addEventListener("click", e => {
      const go = e.target.closest("[data-mapgo]");
      if (go) { d.close(); mapGo(go.dataset.mapgo); }
      else if (e.target === d || e.target.closest("[data-padclose]")) d.close();
    });
    d.addEventListener("close", () => { if (d.open) return; $("townmap").classList.remove("still"); d.innerHTML = ""; });
    addEventListener("resize", () => d.open && mapFit());
  }
  const M = MAP_SIGNS[world], [W, H] = M.size();
  $("townmap").classList.add("still");   // nothing on the map behind moves meanwhile, so the picture is quick to draw
  d.innerHTML = `<div class="mbtop"><h2>🗺️ ${esc(M.name())}</h2><span>Tap a place to go and look at it</span><button class="big" data-padclose>✕ Close</button></div>
    <div class="mbbody"><div class="mbmap"><svg class="mbart" viewBox="0 0 ${W} ${H}"><use href="#worldart"/></svg><svg class="mblines"></svg>
      ${M.all().map(b => `<button class="mbname" data-mapgo="${b.id}">${b.icon} ${b.name}</button>`).join("")}
      <div class="mbhere${M.left ? " left" : ""}"><b>You are here</b><svg viewBox="-24 -66 48 70">${mapPin()}</svg></div></div>
      <div class="mbkey">${M.all().map((b, i) => `<button data-mapgo="${b.id}"><i>${i + 1}</i>${b.icon} ${b.name}</button>`).join("")}</div></div>`;
  if (!d.open) d.showModal();
  mapFit();
}
// Fits the map to the dialog, then puts the names by their buildings, nudged apart so none covers another or the pin.
// Where the names wouldn't fit (a phone), each building has a number instead, and the names are in a list (.mbkey) under the
// map, or beside it on a phone held sideways. Sizes are in the zoomed page's units, so /z is a size on the real screen.
function mapFit() {
  const box = $("mapbox").querySelector(".mbmap"), M = MAP_SIGNS[world], [W, H] = M.size(), z = +document.documentElement.style.zoom || 1;
  const d = $("mapbox"), small = Math.min(innerWidth, innerHeight * W / H) < 760, side = small && innerWidth > innerHeight;
  d.classList.toggle("small", small); d.classList.toggle("slim", W < H / 3); d.classList.toggle("side", side); d.style.setProperty("--mbf", (small ? 13 : 15) / z + "px");
  const maxW = innerWidth / z * (side ? .56 : .97) - 34, maxH = innerHeight / z * .97 - d.querySelector(".mbtop").offsetHeight - 44, k = Math.min(maxW / W, maxH / H), w = W * k, h = H * k;
  box.style.width = w + "px"; box.style.height = h + "px"; d.querySelector(".mbkey").style.maxHeight = (small ? side ? maxH : maxH - h - 10 : 0) + "px";
  const here = box.querySelector(".mbhere"), [hx, hy] = M.at; here.style.left = hx * k + "px"; here.style.top = hy * k + "px";
  const L = box.querySelector(".mblines"); L.setAttribute("viewBox", `0 0 ${w} ${h}`);
  if (small) return L.innerHTML = M.all().map((b, i) => `<g transform="translate(${b.x * k} ${b.y * k}) scale(${1 / z})"><circle r="9"/><text y="4" text-anchor="middle">${i + 1}</text></g>`).join("");
  const P = [...box.querySelectorAll(".mbname")].map(el => { const b = M.all().find(b => b.id === el.dataset.mapgo), nw = el.offsetWidth, nh = el.offsetHeight;
    return { el, w: nw, h: nh, bx: b.x * k, by: b.y * k, x: b.x * k, y: b.y * k + nh / 2 + 3 }; });
  const at = box.getBoundingClientRect(), f = at.width / box.offsetWidth, still = [...here.children].map(e => e.getBoundingClientRect()).map(r => ({ x: (r.left + r.width / 2 - at.left) / f, y: (r.top + r.height / 2 - at.top) / f, w: r.width / f, h: r.height / f, still: 1 }));
  if (M.keep) still.push({ x: M.keep[0] * k, y: M.keep[1] * k, w: M.keep[2] * k, h: M.keep[3] * k, still: 1 });
  const all = [...P, ...still], gap = 3;
  const inside = p => { p.x = Math.max(p.w / 2 + 2, Math.min(w - p.w / 2 - 2, p.x)); p.y = Math.max(p.h / 2 + 2, Math.min(h - p.h / 2 - 2, p.y)); };
  P.forEach(inside);
  for (let n = 0; n < 400; n++) {
    let moved = false;
    for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
      const a = all[i], b = all[j], ox = (a.w + b.w) / 2 + gap - Math.abs(a.x - b.x), oy = (a.h + b.h) / 2 + gap - Math.abs(a.y - b.y);
      if (a.still) continue;
      if (ox <= .01 || oy <= .01) continue;
      moved = true;
      const way = ox < oy ? "x" : "y", s = (a[way] - b[way] || i - j) < 0 ? -1 : 1, by = Math.min(ox, oy);
      if (b.still) a[way] += s * by; else { a[way] += s * by / 2; b[way] -= s * by / 2; }
      inside(a); if (!b.still) inside(b);
    }
    if (!moved) break;
  }
  for (const p of P) { p.el.style.left = p.x + "px"; p.el.style.top = p.y + "px"; }
  // A dot at each building's door, with a line to a name that had to move away.
  L.innerHTML = P.map(p => `<path d="M${p.bx.toFixed(1)},${p.by.toFixed(1)} L${p.x.toFixed(1)},${p.y.toFixed(1)}"/><circle cx="${p.bx.toFixed(1)}" cy="${p.by.toFixed(1)}" r="4"/>`).join("");
}
// Closes the map and glides to a building, which gives a little bounce.
function mapGo(id) {
  const b = MAP_SIGNS[world].all().find(b => b.id === id), el = $("townmap"); if (!b) return;
  el.scrollTo({ left: b.x - el.clientWidth / 2, top: b.y - 150 - el.clientHeight / 2, behavior: "smooth" });
  const g = el.querySelector(`[data-b="${id}"]`); if (g) { g.classList.add("mapfound"); setTimeout(() => g.classList.remove("mapfound"), 2600); }
}
