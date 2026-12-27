// The home: rooms you step between (ROOMS in furniture.js). Each room is an angled view of a floor and two back walls,
// with a doorway in each wall leading to the next room. Furniture, saved people, pets and monsters are dragged around it.
// Spots on the floor are (u, v) in tiles, 0 to RN: u runs down to the right, v down to the left. The back corner is (0, 0);
// the left wall is the line u = 0 and the right wall v = 0. A piece's spot is the point where it meets the floor nearest
// the viewer; furniture covers footOf() tiles back from there. Pieces nearer the front are drawn on top.
const RN = 4, RS = .62;                        // floor tiles along each side; size the furniture art is drawn at
const RCX = 280, RY0 = 108;                    // back corner of the floor on the 560 x 480 stage
const TW = 104 * RS, TH = 72 * RS, WALLH = 150 * RS;   // one tile is 208 x 144 in the art's pixels
const PERSON_SCALE = .205 * RS;                // a person stands about as tall as a door in the furniture art
const PET_SCALE = PERSON_SCALE * .68 / .73;    // pets keep the size they have next to the person on the stage (#mrig vs #rig)
const SNAP = .3;                               // this close to a wall (in tiles), furniture slides flat against it
const toScreen = (u, v) => [RCX + (u - v) * TW, RY0 + (u + v) * TH];
function toFloor(x, y) { const a = (x - RCX) / TW, b = (y - RY0) / TH; return [(a + b) / 2, (b - a) / 2]; }
// Which way a piece faces, in floor steps, for each angle in DIRS (SE, SW, NW, NE). FRONTV pieces are a quarter-turn on.
// The pictures are not in order round the circle: SE faces down-right (+u), SW down-left (+v), NW up-right (-v), NE up-left (-u).
const FACING = [[1, 0], [0, 1], [0, -1], [-1, 0]];
const cw = ([a, b]) => [-b, a];   // a quarter-turn clockwise on screen: down-right, down-left, up-left, up-right
const facingOf = it => FRONTV.includes(it.f) ? cw(FACING[it.d || 0]) : FACING[it.d || 0];

let roomSel = null, roomDrag = null;   // the piece picked (shows the turn and remove buttons), and the one being dragged
let dropDoor = null;   // the room whose doorway a visitor is being dragged over (it glows; letting go there sends them through)
const here = () => homeNow()[save.homeRoom];
const petById = id => save.pets.find(pp => pp.id === id), monById = id => save.monsters.find(pp => pp.id === id);
const real = it => it.f ? FSIZE[it.f] : it.petid ? petById(it.petid) : it.monid ? monById(it.monid) : it.alienid || it.droidid || it.oldid ? folkOf(it) : save.people.some(pp => pp.id === it.pid);
const roomItems = (room = here()) => room.items.filter(real);
// Can this piece be turned? Furniture and animals can; people and the monster are drawn facing the front.
const turns = it => (it.f && !MOUNT.includes(it.f)) || !!it.petid;

// The floor a piece of furniture covers, and whether a spot is on it.
function footprint(f) { const [du, dv] = footOf(f.f, f.d || 0); return { u0: f.u - du, u1: f.u, v0: f.v - dv, v1: f.v }; }
const onTop = (spot, f, m = .02) => { const F = footprint(f); return spot.u > F.u0 - m && spot.u < F.u1 + m && spot.v > F.v0 - m && spot.v < F.v1 + m; };
// The surface a small thing stands on, if any (the highest, if it is over more than one).
function surfaceUnder(it, items) {
  if (!SMALL.includes(it.f)) return null;
  return items.filter(s => s !== it && SURFACE.includes(s.f) && onTop(it, s)).sort((a, b) => topOf(b.f, b.d) - topOf(a.f, a.d))[0] || null;
}
const liftOf = (it, items) => { if (MOUNT.includes(it.f)) return HANG * RS; const s = surfaceUnder(it, items); return s ? topOf(s.f, s.d) * RS : 0; };

// Where a piece is drawn: its box on the stage, its spot on the floor (X, floorY) and where its foot is drawn (X, Y).
function itemBox(it, items = roomItems()) {
  const [X, floorY] = toScreen(it.u, it.v), Y = floorY - (it.f ? liftOf(it, items) : 0);
  if (it.pid) return { X, Y, floorY, x: X - 300 * PERSON_SCALE, y: Y - 690 * PERSON_SCALE, w: 600 * PERSON_SCALE, h: 720 * PERSON_SCALE };
  if (it.alienid || it.droidid || it.oldid) { const s = PERSON_SCALE * 1.3; return { X, Y, floorY, x: X - 200 * s, y: Y - FOLK_FEET * s, w: 400 * s, h: 480 * s, z: s }; }   // droid.js
  if (it.monid) { const s = PSIZES[monById(it.monid).pick.msize] * PET_SCALE; return { X, Y, floorY, x: X - 200 * s, y: Y - 690 * s, w: 400 * s, h: 720 * s, z: s }; }
  if (it.petid) {
    const [w, h, fx, fy] = PETBOX, z = 2 * PSIZES[petById(it.petid).pick.psize] * PET_SCALE;   // bigger than on the stage, so a small pet can still be seen and grabbed
    return { X, Y, floorY, x: X - fx * z, y: Y - fy * z, w: w * z, h: h * z };
  }
  const [w, h, fx] = FSIZE[it.f][it.d];
  return { X, Y, floorY, x: X - fx * RS, y: Y - h * RS, w: w * RS, h: h * RS };
}
// Drawing order: rugs first, then by how near the front; a small thing standing on a surface goes just above that surface.
function roomOrder(items) {
  const key = new Map(items.map(it => [it, toScreen(it.u, it.v)[1] - (FLAT.includes(it.f) ? 1000 : 0)]));
  for (const it of items) { const s = surfaceUnder(it, items); if (s) key.set(it, key.get(s) + .5); }
  return [...items].sort((a, b) => key.get(a) - key.get(b));
}

// The floor in front of each doorway, where its door swings open: furniture is kept out of it.
// The left wall's doorway runs v = 2.4 to 3.3, the right wall's u = 2.4 to 3.3 (see roomBackdrop).
const DOORWAYS = [{ u0: 0, u1: .9, v0: 2.3, v1: 3.4 }, { u0: 2.3, u1: 3.4, v0: 0, v1: .9 }];
// Move a piece of furniture the shortest way out of any doorway it covers, staying inside the walls.
function clearDoors(u, v, du, dv) {
  for (let pass = 0; pass < 2; pass++) for (const Z of DOORWAYS) {
    if (u - du >= Z.u1 || u <= Z.u0 || v - dv >= Z.v1 || v <= Z.v0) continue;
    const moves = [[Z.u0, v], [Z.u1 + du, v], [u, Z.v0], [u, Z.v1 + dv]]
      .filter(([a, b]) => a - du >= -1e-9 && a <= RN && b - dv >= -1e-9 && b <= RN)
      .sort((a, b) => Math.hypot(a[0] - u, a[1] - v) - Math.hypot(b[0] - u, b[1] - v));
    if (moves[0]) [u, v] = moves[0];
  }
  return [u, v];
}
// Putting a piece at a spot. Furniture stays inside the walls, slides flat against a wall when it is close,
// and keeps out of the doorways.
function place(it, u, v) {
  if (MOUNT.includes(it.f)) {   // hung on whichever wall is nearer, facing out of it, and not over a doorway
    const left = u < v;
    it.d = MOUNT_D[it.f][left ? 0 : 1];
    const [du, dv] = footOf(it.f, it.d), lo = left ? dv : du, Z = DOORWAYS[left ? 0 : 1];
    let a = Math.max(lo + .1, Math.min(RN - .1, left ? v : u));
    const z0 = left ? Z.v0 : Z.u0, z1 = left ? Z.v1 : Z.u1;
    if (a > z0 && a - lo < z1) a = a - z0 < z1 + lo - a ? z0 : z1 + lo;
    it.u = left ? du : a; it.v = left ? a : dv;
    return;
  }
  if (it.f) {
    const [du, dv] = footOf(it.f, it.d || 0);
    u = Math.max(du, Math.min(RN, u)); v = Math.max(dv, Math.min(RN, v));
    if (u - du < SNAP) u = du;
    if (v - dv < SNAP) v = dv;
    [u, v] = clearDoors(u, v, du, dv);
  } else { u = Math.max(.35, Math.min(RN, u)); v = Math.max(.35, Math.min(RN, v)); }
  it.u = u; it.v = v;
}
// Things already in a doorway from before doorways were kept clear move out of it.
for (const r in save.home) for (const it of save.home[r].items) if (it.f && FSIZE[it.f]) place(it, it.u, it.v);
// Which wall a piece is flat against: "u" (the left wall), "v" (the right wall) or null.
function wallOf(it) {
  if (!it.f) return null;
  const [du, dv] = footOf(it.f, it.d || 0);
  return it.u - du < .02 ? "u" : it.v - dv < .02 ? "v" : null;
}
// Turning: a quarter-turn clockwise on screen, as the ↻ button shows (not simply the next picture in DIRS), then back inside the walls.
const CW_NEXT = [1, 3, 0, 2];   // the angle a quarter-turn clockwise from each angle in DIRS
function turn(it) { it.d = CW_NEXT[it.d || 0]; place(it, it.u, it.v); }

// Walls, floor and doorways, as one drawing.
function roomBackdrop(r) {
  const room = homeNow()[r], [wc, wp, wkind] = WALLS[room.wall], [fc, fl, fkind] = FLOORS[room.floor];
  const B = toScreen(0, 0), L = toScreen(0, RN), R = toScreen(RN, 0), F = toScreen(RN, RN);
  const pt = a => a.map(n => n.toFixed(1)).join(","), up = ([x, y], h = WALLH) => [x, y - h];
  const leftWall = [L, B, up(B), up(L)].map(pt).join(" "), rightWall = [B, R, up(R), up(B)].map(pt).join(" ");
  let wallArt = "", floorArt = "";
  if (wkind === "stripes") for (let x = L[0]; x < R[0]; x += 14) wallArt += `<rect x="${x}" y="0" width="6" height="480" fill="${wp}"/>`;
  if (wkind === "stars") for (let i = 0; i < 70; i++) { const x = L[0] + (i * 73 % 347) / 347 * (R[0] - L[0]), y = 10 + (i * 37 % 211) / 211 * (L[1] - 10);
    wallArt += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${i % 5 ? 1.2 : 2.2}" fill="${wp}"/>`; }
  const line = (a, b) => `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${fl}" stroke-width="1.2"/>`;
  if (fkind === "planks") for (let v = .25; v < RN; v += .25) floorArt += line(toScreen(0, v), toScreen(RN, v));
  if (fkind === "grid") for (let n = .5; n < RN; n += .5) floorArt += line(toScreen(0, n), toScreen(RN, n)) + line(toScreen(n, 0), toScreen(n, RN));
  if (fkind === "checks") for (let u = 0; u < RN; u += .5) for (let v = 0; v < RN; v += .5) if ((u + v) * 2 % 2 === 1)
    floorArt += `<polygon points="${[toScreen(u, v), toScreen(u + .5, v), toScreen(u + .5, v + .5), toScreen(u, v + .5)].map(pt).join(" ")}" fill="${fl}"/>`;
  if (fkind === "grass") for (let i = 0; i < 160; i++) { const [x, y] = toScreen((i * 37 % 101) / 101 * RN, (i * 61 % 97) / 97 * RN);
    floorArt += `<path d="M${x.toFixed(1)} ${y.toFixed(1)}l-2 -5M${x.toFixed(1)} ${y.toFixed(1)}l2 -6" stroke="${fl}" stroke-width="1.3"/>`; }
  // A doorway in each wall, showing a glimpse of the next room's walls. Tapping it goes there.
  const DOORH = 112 * RS;
  const doors = ROOMS[r].doors.map((to, i) => {
    const a = i ? toScreen(2.4, 0) : toScreen(0, 3.3), b = i ? toScreen(3.3, 0) : toScreen(0, 2.4);
    const hole = [a, b, up(b, DOORH), up(a, DOORH)].map(pt).join(" "), mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - DOORH - 12];
    // The door itself stands open into this room, turned on its hinge.
    const hinge = i ? b : a, tip = i ? toScreen(3.3, .8) : toScreen(.8, 3.3), leaf = [hinge, tip, up(tip, DOORH), up(hinge, DOORH)].map(pt).join(" ");
    const knob = [hinge[0] + (tip[0] - hinge[0]) * .85, hinge[1] + (tip[1] - hinge[1]) * .85 - DOORH * .45];
    return `<g data-go="${to}" style="cursor:pointer"><title>Go to the ${ROOMS[to].name.toLowerCase()}</title>
      <polygon points="${hole}" fill="${WALLS[homeNow()[to].wall][0]}"/>
      <polygon points="${hole}" fill="#1a1d26" opacity="${i ? .5 : .4}"/>
      <polygon points="${[a, b, up(b, 10), up(a, 10)].map(pt).join(" ")}" fill="${FLOORS[homeNow()[to].floor][0]}"/>
      <polygon points="${hole}" fill="none" stroke="#f4efe6" stroke-width="5" stroke-linejoin="round"/>
      ${dropDoor === to ? `<polygon points="${hole}" fill="#2ee6c5" opacity=".55" stroke="#2ee6c5" stroke-width="7" stroke-linejoin="round"/>` : ""}
      <polygon points="${leaf}" fill="#c08a58" stroke="#8a5a34" stroke-width="2" stroke-linejoin="round"/>
      <circle cx="${knob[0].toFixed(1)}" cy="${knob[1].toFixed(1)}" r="2.2" fill="#f2c94c"/>
      <text x="${mid[0].toFixed(1)}" y="${mid[1].toFixed(1)}" text-anchor="middle" font-size="14" font-weight="700" fill="#fff" stroke="#000a" stroke-width="4" paint-order="stroke">${ROOMS[to].icon} ${ROOMS[to].name}</text></g>`;
  }).join("");
  const edge = [L, F, R, [R[0], R[1] + 7], [F[0], F[1] + 7], [L[0], L[1] + 7]].map(pt).join(" ");
  return `<svg viewBox="0 0 560 480" width="560" height="480" style="position:absolute;inset:0">
    <defs><clipPath id="walls"><polygon points="${leftWall}"/><polygon points="${rightWall}"/></clipPath>
      <clipPath id="floorclip"><polygon points="${[B, R, F, L].map(pt).join(" ")}"/></clipPath></defs>
    <polygon points="${leftWall}" fill="${wc}"/><polygon points="${rightWall}" fill="${wc}"/>
    <g clip-path="url(#walls)">${wallArt}</g>
    <polygon points="${rightWall}" fill="#000" opacity=".12"/>
    <polyline points="${[up(L), up(B), up(R)].map(pt).join(" ")}" fill="none" stroke="#0003" stroke-width="3"/>
    <polygon points="${[B, R, F, L].map(pt).join(" ")}" fill="${fc}"/>
    <g clip-path="url(#floorclip)">${floorArt}</g>
    <polygon points="${edge}" fill="#00000055"/>
    <polyline points="${[L, B, R].map(pt).join(" ")}" fill="none" stroke="#0002" stroke-width="4"/>
    ${doors}
  </svg>`;
}
function roomHTML(r) {
  const room = homeNow()[r], items = roomItems(room), sel = items.includes(roomSel) ? roomSel : null;
  let html = `<div id="roomback" style="position:absolute;inset:0">${roomBackdrop(r)}</div>`;
  for (const it of roomOrder(items)) {
    const b = itemBox(it, items), i = room.items.indexOf(it), on = it === sel ? " on" : "";
    const pos = `left:${b.x.toFixed(1)}px;top:${b.y.toFixed(1)}px;width:${b.w.toFixed(1)}px;height:${b.h.toFixed(1)}px`;
    if (it.pid) {
      const pp = save.people.find(q => q.id === it.pid);
      html += `<div class="it${on}" data-i="${i}" style="${pos}"><div style="position:absolute;left:0;top:0;width:600px;height:720px;transform:scale(${PERSON_SCALE});transform-origin:0 0">${personArt(pp.pick)}</div></div>`;
    } else if (it.petid) {
      const p = petById(it.petid).pick;
      html += `<div class="it${on} ${petClass(p)}" data-i="${i}" style="${pos}">${animalFit(p, petFlip(it.d || 0))}</div>`;
    } else if (it.monid) {
      html += `<div class="it${on}" data-i="${i}" style="${pos}"><div style="position:absolute;left:0;top:0;width:400px;height:720px;transform:scale(${b.z});transform-origin:0 0">${monsterArt(monById(it.monid).pick)}</div></div>`;
    } else if (it.alienid || it.droidid || it.oldid) {
      html += `<div class="it${on}" data-i="${i}" style="${pos}">${folkInner(it, b.z)}</div>`;
    } else html += `<img class="it${on}" data-i="${i}" src="${FA}${it.f}_${DIRS[it.d]}.png" style="${pos}" alt="" draggable="false">`;
  }
  if (sel) {
    const b = itemBox(sel, items);
    html += `<div id="roomtools" style="left:${Math.max(4, Math.min(440, b.x + b.w / 2 - 60)).toFixed(0)}px;top:${Math.max(4, b.y - 44).toFixed(0)}px">` +
      (turns(sel) ? `<button data-act="turn" title="Turn it">↻</button>` : "") + `<button data-act="remove" title="Take it out">🗑</button></div>`;
  }
  return html;
}
const drawRoom = () => { $("room").innerHTML = roomHTML(save.homeRoom); };
// The room whose doorway is under a point on the stage (the same doorway shapes roomBackdrop draws), or null.
function doorAt(px, py) {
  const DOORH = 112 * RS;
  return ROOMS[save.homeRoom].doors.find((to, i) => {
    const a = i ? toScreen(2.4, 0) : toScreen(0, 3.3), b = i ? toScreen(3.3, 0) : toScreen(0, 2.4);
    const q = [a, b, [b[0], b[1] - DOORH], [a[0], a[1] - DOORH]];
    // Inside the four-sided doorway: on the same side of every edge.
    const s = q.map((p, k) => { const n = q[(k + 1) % 4]; return Math.sign((n[0] - p[0]) * (py - p[1]) - (n[1] - p[1]) * (px - p[0])); });
    return s.every(x => x >= 0) || s.every(x => x <= 0);
  }) || null;
}
// A visitor dropped on a doorway goes through to that room, onto clear floor there; you stay where you are.
function sendThrough(it, to) {
  here().items.splice(here().items.indexOf(it), 1);
  freeSpot(it, homeNow()[to].items);
  homeNow()[to].items.push(it);
  const who = it.pid ? save.people.find(p => p.id === it.pid) : it.petid ? petById(it.petid) : it.monid ? monById(it.monid) : folkOf(it);
  roomSel = null;
  toast(`${who ? esc(whoName(who)) : "They"} went into the ${ROOMS[to].name.toLowerCase()}!`);
}
// Stepping through a doorway (or picking a room's tab).
function goRoom(r) {
  save.homeRoom = r; roomSel = null;
  if (ROOM_OF_TAB[tab]) tab = ROOMS[r].name;
  store(); render();
}

function addFurniture(f) {
  const room = here();
  if (room.items.length >= 40) return toast("This room is full! Take something out first.", 3000);
  const it = { f, d: 0 };
  freeSpot(it, room.items);
  room.items.push(it);
  roomSel = it;
}
// Do two pieces' floor areas overlap by more than m tiles each way? (A negative m means "come within -m of each other".)
const overlap = (a, b, m = .05) => { const A = footprint(a), B = footprint(b);
  return Math.min(A.u1, B.u1) - Math.max(A.u0, B.u0) > m && Math.min(A.v1, B.v1) - Math.max(A.v0, B.v0) > m; };
// A new piece, person, pet or monster goes on clear floor near the middle, a little apart from everything already
// there, rugs included. If the room is too crowded for that it may go on a rug, and failing that in the middle anyway.
// People, pets and monsters also keep out of the doorways.
// How much floor a visitor needs around their feet: a person a little, a pet or troll by its size (a big unicorn a lot).
const roomFor = it => it.petid ? .55 * PSIZES[petById(it.petid)?.pick.psize || "normal"] : it.monid ? .6 * PSIZES[monById(it.monid)?.pick.msize || "normal"] : .45;
function freeSpot(it, items) {
  const furn = items.filter(o => o.f && FSIZE[o.f] && !MOUNT.includes(o.f)), people = items.filter(o => !o.f && real(o) && o !== it);
  const spots = [];
  for (let u = 0; u <= RN; u += .25) for (let v = 0; v <= RN; v += .25) spots.push([u, v]);
  spots.sort((a, b) => Math.hypot(a[0] - 2.4, a[1] - 2.4) - Math.hypot(b[0] - 2.4, b[1] - 2.4));
  const clear = (rugsToo, k = 1) => {
    const r = roomFor(it) * k;
    if (MOUNT.includes(it.f)) return !items.some(o => MOUNT.includes(o.f) && floorGap(o, it) < .6);
    if (!it.f) return !furn.some(o => (rugsToo || !FLAT.includes(o.f)) && onTop(it, o, r)) && !people.some(o => floorGap(o, it) < r + roomFor(o) * k)
      && !DOORWAYS.some(Z => it.u > Z.u0 && it.u - r < Z.u1 && it.v > Z.v0 && it.v - r < Z.v1);
    return !furn.some(o => (rugsToo || !FLAT.includes(o.f)) && overlap(o, it, -.1)) && !people.some(o => onTop(o, it, .2));
  };
  // Clear of rugs too if possible, then on a rug, then (in a full room) with a little less space around them.
  for (const [rugsToo, k] of [[true, 1], [false, 1], [false, .6]]) for (const [u, v] of spots) { place(it, u, v); if (clear(rugsToo, k)) return; }
  place(it, 2.4, 2.4);
}
// A person, pet or monster is in one room at a time: inviting them here takes them out of wherever they were.
// They turn up on clear floor (freeSpot), like new furniture.
function invite(key, id, msg, extra = {}) {
  if (here().items.some(it => it[key] === id)) return toast(msg);
  for (const R of everyRoom()) R.items = R.items.filter(it => it[key] !== id);   // out of any other house too
  const it = { [key]: id, ...extra };
  freeSpot(it, here().items);
  here().items.push(it);
  roomSel = it;
  store(); render();
}
const addPerson = pid => invite("pid", pid, "They're already in this room!");
const addPet = petid => invite("petid", petid, "That pet is already in this room!", { d: 0 });
const addMonster = monid => invite("monid", monid, "That troll is already in this room!");
const addFolk = (key, id) => invite(key, id, key === "alienid" ? "That alien is already in this room!" : key === "oldid" ? "They're already in this room, having a nice sit down!" : "That droid is already in this room!");
// The Visitors tab: saved people, pets and monsters, to bring into this room.
function peoplePanel() {
  const room = ROOMS[save.homeRoom].name.toLowerCase(), inRoom = (k, id) => here().items.some(it => it[k] === id) ? " on" : "";
  const people = save.people.map(pp => `<button class="card${inRoom("pid", pp.id)}" data-pid="${pp.id}">${cardPic("person", pp.pick)}<div class="nm">${esc(whoName(pp))}</div></button>`).join("");
  const cards = (list, key, word) => list.map(pp => `<button class="card${inRoom(key, pp.id)}" data-${key}="${pp.id}">${cardPic(word, pp.pick)}<div class="nm">${esc(whoName(pp))}</div></button>`).join("");
  const pets = cards(save.pets, "petid", "pet"), monsters = cards(save.monsters, "monid", "troll");
  return `<h3>Invite your people into the ${room}</h3>` + (people ? `<div id="invite" class="gallery">${people}</div>` : `<div class="empty">Make somebody in the Make a person tabs and save them, then invite them in here.</div>`) +
    `<h3>Bring your pets into the ${room}</h3>` + (pets ? `<div class="gallery">${pets}</div>` : `<div class="empty">Save a pet in the Pet Shop, then bring it in here.</div>`) +
    `<h3>Bring your trolls into the ${room}</h3>` + (monsters ? `<div class="gallery">${monsters}</div>` : `<div class="empty">Save a troll in the Troll Hole, then bring it in here.</div>`) +
    // Aliens and droids only once some have been made in space (droid.js).
    [["alienid", save.aliens, "alien", "aliens"], ["droidid", save.droids, "droid", "droids"], ["oldid", save.oldies, "resident", "old people"]].map(([key, list, word, many]) => (list || []).length ? `<h3>Bring your ${many} into the ${room}</h3><div class="gallery">` +
      list.map(pp => `<button class="card${inRoom(key, pp.id)}" data-folk="${key}:${pp.id}">${cardPic(word, pp.pick)}<div class="nm">${esc(whoName(pp))}</div></button>`).join("") + `</div>` : "").join("");
}

// Dragging. Pointer positions are turned into stage pixels (the page may be zoomed to fill a big screen).
function roomPoint(e) { const r = $("stage").getBoundingClientRect(), k = 560 / r.width; return [(e.clientX - r.left) * k, (e.clientY - r.top) * k]; }
$("stage").addEventListener("pointerdown", e => {
  if (area !== "Home" || hoOutside()) return;
  const door = e.target.closest("[data-go]");
  if (door) return goRoom(door.dataset.go);
  const act = e.target.closest("[data-act]");
  if (act) {
    const it = roomSel;
    if (act.dataset.act === "turn") turn(it);
    else { here().items.splice(here().items.indexOf(it), 1); roomSel = null; }
    store(); render();
    return;
  }
  const el = e.target.closest(".it");
  if (!el) { roomSel = null; drawRoom(); return; }
  const it = here().items[+el.dataset.i], [px, py] = roomPoint(e), b = itemBox(it);
  roomSel = it;
  // Things standing on a surface go with it when it moves.
  const items = roomItems(), riders = SURFACE.includes(it.f) ? items.filter(s => surfaceUnder(s, items) === it).map(s => [s, s.u - it.u, s.v - it.v]) : [];
  roomDrag = { it, dx: px - b.X, dy: py - b.Y, moved: false, riders };
  try { $("stage").setPointerCapture(e.pointerId); } catch (err) {}   // pad.js's pretend pointer has none
  drawRoom();
  e.preventDefault();
});
$("stage").addEventListener("pointermove", e => {
  if (!roomDrag) return;
  const { it, dx, dy } = roomDrag, [px, py] = roomPoint(e);
  roomDrag.moved = true;
  // A small thing over a surface goes up onto it: try each surface's height, highest first, and see if the spot lands on it.
  if (SMALL.includes(it.f)) {
    const tops = roomItems().filter(s => s !== it && SURFACE.includes(s.f)).sort((a, b) => topOf(b.f, b.d) - topOf(a.f, a.d));
    for (const s of tops) {
      const [u, v] = toFloor(px - dx, py - dy + topOf(s.f, s.d) * RS);
      if (onTop({ u, v }, s, -.04)) { it.u = u; it.v = v; drawRoom(); return; }
    }
  }
  const [u, v] = toFloor(px - dx, py - dy + (MOUNT.includes(it.f) ? HANG * RS : 0));
  place(it, u, v);
  if (!it.f) dropDoor = doorAt(px, py);   // a visitor (not furniture) can be taken through a doorway
  for (const [s, du, dv] of roomDrag.riders) { s.u = it.u + du; s.v = it.v + dv; }
  drawRoom();
});
$("stage").addEventListener("pointerup", () => {
  if (!roomDrag) return;
  const { moved, it } = roomDrag, to = dropDoor;
  roomDrag = null; dropDoor = null;
  if (!moved) return;
  if (to && !it.f) sendThrough(it, to);
  store(); render();
});
$("stage").addEventListener("dblclick", e => {
  const el = area === "Home" && !hoOutside() && e.target.closest("img.it");
  if (el) { turn(here().items[+el.dataset.i]); store(); render(); }
});

// Room tests. They take a room's list of items. (Mostly for the parked challenges; floorGap is used above.)
const anyRoom = (s, test) => Object.values(s.home).some(R => test(R.items));
const roomHas = (items, names) => items.filter(it => names.includes(it.f));
const floorGap = (a, b) => Math.hypot(a.u - b.u, a.v - b.v);
// Something from "things" whose spot is on something from "under" (a laptop on a desk, a sofa on a rug).
const standsOn = (items, things, under) => roomHas(items, things).some(t => roomHas(items, under).some(x => x !== t && onTop(t, x)));
function faces(it, target) {   // is "it" turned towards "target"?
  const [fu, fv] = facingOf(it), du = target.u - it.u, dv = target.v - it.v, len = Math.hypot(du, dv);
  return len > .3 && (fu * du + fv * dv) / len > .7;
}
// Option buttons for the paint.
function roomSwatch(k, v) {
  const [c, c2, kind] = (k === "wall" ? WALLS : FLOORS)[v];
  const bg = kind === "stripes" ? `repeating-linear-gradient(90deg, ${c} 0 7px, ${c2} 7px 11px)`
    : kind === "stars" ? `radial-gradient(${c2} 1px, transparent 1.6px) 0 0/9px 9px, ${c}`
    : kind === "checks" ? `conic-gradient(${c} 25%, ${c2} 0 50%, ${c} 0 75%, ${c2} 0) 0 0/16px 16px`
    : kind === "planks" ? `repeating-linear-gradient(0deg, ${c} 0 8px, ${c2} 8px 9px)`
    : kind === "grid" ? `linear-gradient(${c2} 1px, transparent 1px) 0 0/11px 11px, linear-gradient(90deg, ${c2} 1px, ${c} 1px) 0 0/11px 11px`
    : kind === "grass" ? `radial-gradient(${c2} 1px, transparent 1.5px) 0 0/6px 5px, ${c}` : c;
  return `<span class="swatch" style="background:${bg};border-radius:${k === "wall" ? "8px" : "50%"}"></span>`;
}
