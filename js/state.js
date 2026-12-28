// What is saved on this computer, and whether a thing or an area is unlocked.
// Saved on this computer. people: saved, named characters; editing: which saved person is on the stage (-1 for a new
// one); pets and editingPet, monsters and editingMonster: the same for pets and monsters;
// home: each room's paint and what is in it (see room.js); homeRoom: the room on the stage.
// Each profile has its own save (profiles.js). BACKUP: the save as it was before Reset.
const KEY = saveKeyOf(profile.id), BACKUP = backupKeyOf(profile.id);
// done and seen are from when there were challenges (parked/): they are kept as they were, unused, for if they come back.
let save = { done: [], seen: [], pick: {}, people: [], editing: -1, pets: [], editingPet: -1, monsters: [], editingMonster: -1, home: null, homeRoom: "living" };
let savedText = null;   // the save exactly as it was kept, before this version adds anything (sync.js)
try { savedText = localStorage.getItem(KEY); Object.assign(save, JSON.parse(savedText) || {}); } catch (e) {}
// Every saved person has an id, so the room can refer to them even if others are removed.
save.people.forEach((pp, i) => pp.id = pp.id || Date.now() + i);
// Coming from the first version (stars for every click): keep the look, start the challenges fresh.
try { if (profile.id === "main" && !localStorage.getItem(KEY)) save.pick = (JSON.parse(localStorage.getItem("customise-everything-v2")) || {}).pick || {}; } catch (e) {}
// The home. A save from before there were rooms had one room: each thing goes to the room its furniture belongs in,
// and visitors to the living room.
const emptyHome = () => Object.fromEntries(Object.entries(ROOMS).map(([r, R]) => [r, { wall: R.wall, floor: R.floor, items: [] }]));
if (!save.home) {
  save.home = emptyHome();
  for (const it of save.room?.items || []) save.home[it.f ? ROOM_OF_SLOT[FURN_SLOT[it.f]] || "living" : "living"].items.push(it);
  if (save.pick.wall) for (const r in save.home) { save.home[r].wall = save.pick.wall; save.home[r].floor = save.pick.floor || save.home[r].floor; }
}
delete save.room;
for (const r in ROOMS) save.home[r] = save.home[r] || emptyHome()[r];
if (!ROOMS[save.homeRoom]) save.homeRoom = "living";
// Monsters used to be one kind of pet. Now they have their own area: saved monster pets become saved monsters, keeping
// their ids so they stay where they were in the rooms ({monid} instead of {petid}), and their size comes from the pet size.
if (save.pick.pet === "monster") save.pick.msize = save.pick.psize;
const oldMonsters = save.pets.filter(pp => pp.pick.pet === "monster");
if (oldMonsters.length) {
  save.pets = save.pets.filter(pp => !oldMonsters.includes(pp));
  for (const pp of oldMonsters) { pp.pick.msize = pp.pick.psize; save.monsters.push(pp); }
  for (const r in save.home) for (const it of save.home[r].items)
    if (oldMonsters.some(pp => pp.id === it.petid)) { it.monid = it.petid; delete it.petid; delete it.d; }
  save.editingPet = -1;
}
// The person used to be pictures with numbered names; they are drawn now, and the choices have names.
const RENAMED = {
  hair: { man1: "crop", man2: "side", man3: "spiky", man4: "buzz", man5: "quiff", man6: "afro", man7: "mohawk", man8: "swept",
          woman1: "long", woman2: "bob", woman3: "ponytail", woman4: "bun", woman5: "bunches", woman6: "curly" },
  shirt: { 1: "tee", 2: "stripes", 3: "collar", 5: "hoodie", 6: "jacket", 7: "star" },
  belt: { 1: "none", 2: "brown", 3: "black", 4: "gold" },
  shoes: { 1: "trainers", 2: "boots", 3: "smart", 4: "wellies", 5: "rocket" },
};
for (const p of [save.pick, ...save.people.map(pp => pp.pick)])
  for (const k in RENAMED) if (p && RENAMED[k][p[k]]) p[k] = RENAMED[k][p[k]];
// The People Shop's sword and viking helmet are now the Castle's sword and horned helmet: anyone with one keeps it, as
// Castle armour (unless they already have something there). The wedding album's pages are copies of people, so they are
// changed too.
const MOVED_TO_CASTLE = [["held", "sword", "weapon", "sword"], ["hat", "viking", "helm", "horned"]];   // [old slot, old value, Castle slot, its value]
const movedToCastle = p => { for (const [k, v, slot, val] of MOVED_TO_CASTLE) if (p?.[k] === v) { p[k] = "none"; if (!p[slot] || p[slot] === "none") p[slot] = val; } return p; };
[save.pick, ...save.people.map(pp => pp.pick), ...(save.wedding?.album || []).flatMap(w => [w.a?.pick, w.b?.pick])].forEach(movedToCastle);
const DEFAULT =Object.fromEntries(Object.keys(SLOTS).map(k => [k, SLOTS[k][0][0]]));
for (const k in SLOTS) if (!SLOTS[k][0].includes(save.pick[k])) save.pick[k] = DEFAULT[k];
// Saved people, pets and monsters from older versions can lack a choice that exists now, or have one that no longer does.
for (const [list, slots] of [[save.people, PERSON], [save.pets, PETSLOTS], [save.monsters, MONSTER]])
  for (const pp of list) { pp.id = pp.id || Date.now() + Math.random(); for (const k of slots) if (!SLOTS[k][0].includes(pp.pick[k])) pp.pick[k] = DEFAULT[k]; }
let area = new URLSearchParams(location.search).get("area") || "Town", tab = "";   // the game opens on the town map; ?area=Home opens on that area (handy for checking)
if (!AREAS[area]) area = "Town";
const store = () => { if (typeof keepStage === "function") keepStage(); try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} if (typeof backupSoon === "function") backupSoon(); if (typeof syncSoon === "function") syncSoon(); };   // backup.js keeps the backup file up to date, sync.js the online save
// Small helpers for the page, used by every file after this one.
const $ = id => document.getElementById(id);
const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
// Questions asked inside the page: the browser's own pop-ups take the game out of full screen.
// ask(question, yes, no) gives a Promise of true or false; with a starting value it asks for a name and
// gives the typed text, or null for Cancel. dice, a function that makes up a name from the one in the box, adds a 🎲.
// The longest name anything can have (people, pets, ships…), and a player: server/worker.js keeps those to the same.
const NAME_MAX = 40, PLAYER_MAX = 24;
function ask(question, yes = "Yes", no = "Cancel", value, max = NAME_MAX, dice) {
  let d = $("askBox");
  if (!d) { d = document.createElement("dialog"); d.id = "askBox"; document.body.append(d); }
  d.innerHTML = `<form method="dialog"><h2></h2>${value === undefined ? "" : `<div class="row"><input id="askIn" maxlength="${max}" autocomplete="off">${dice ? `<button type="button" class="big" id="askDice" title="Make up a name">🎲</button>` : ""}</div>`}
    <div class="row"><button class="big go" value="ok">${esc(yes)}</button><button class="big" value="no" formnovalidate>${esc(no)}</button></div></form>`;
  d.querySelector("h2").textContent = question;
  const input = d.querySelector("#askIn");
  if (input) input.value = value;
  if (input && dice) d.querySelector("#askDice").onclick = () => { input.value = dice(input.value); input.focus(); };
  return new Promise(done => {
    d.onclose = () => { const ok = d.returnValue === "ok"; done(input ? (ok ? input.value : null) : ok); };
    d.returnValue = ""; d.showModal();
    if (input) { input.focus(); input.select(); } else d.querySelector(".go").focus();
  });
}
