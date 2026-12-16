// Saving online with a player code (like TIGER-ROCKET-4821), so a player's progress follows them to any computer.
// The service is server/worker.js. Each profile on this computer may be linked to a code: SYNC_KEY holds
// { [profile id]: { code, pin, ver, dirty } }; ver is the online version this computer last had, dirty means a save
// hasn't reached the service yet (no internet), so it is sent before anything is loaded.
// At start (`startSync`) a linked profile loads the online save if it is newer and reloads the page with it; after
// every save (`syncSoon`, called by state.js's store) it is sent `syncWait` ms later, so a burst of saves is one send.
// If another computer saved in between, this one's progress wins, as the newest. ☁️ on the title screen (#sync).
const SYNC_URL = "https://customise-everything-saves.zeuskodiak.workers.dev";
const SYNC_KEY = "customise-everything-sync";
const SYNC_CHECK = location.search.includes("check");
const syncLinks = (() => { try { return JSON.parse(localStorage.getItem(SYNC_KEY)) || {}; } catch (e) { return {}; } })();
const storeLinks = () => { try { localStorage.setItem(SYNC_KEY, JSON.stringify(syncLinks)); } catch (e) {} };
let syncCheckLink = null;   // the self-check's pretend link; the check never touches a real one
const syncLink = () => SYNC_CHECK ? syncCheckLink : syncLinks[profile.id];
let syncState = "off", syncTimer = null, syncWait = 2500, syncSends = 0;   // off, on, offline, lost (the code stopped working)
// "tiger rocket 4821" → "TIGER-ROCKET-4821"
// A short fingerprint of a save, so a save that changed nothing (the game saves as it starts) isn't sent.
const syncSum = text => { let h = 0; for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) | 0; return text.length + ":" + h; };
const syncCode = t => String(t || "").trim().toUpperCase().replace(/[^A-Z0-9]+/g, "-").replace(/^-|-$/g, "");

async function syncPost(path, body, keepalive) {
  const r = await fetch(SYNC_URL + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), keepalive });
  let j = {}; try { j = await r.json(); } catch (e) {}
  return { ...j, status: r.status };
}
async function sendSave(retry = true, keepalive = false) {
  const L = syncLink(); if (!L) return;
  clearTimeout(syncTimer); syncTimer = null;
  try {
    const r = await syncPost("/save", { code: L.code, pin: L.pin, save, base: L.ver }, keepalive);
    if (r.status === 200) { L.ver = r.ver; L.sum = syncSum(JSON.stringify(save)); delete L.dirty; syncSends++; syncState = "on"; }
    else if (r.status === 409 && retry) { L.ver = r.ver; if (!SYNC_CHECK) storeLinks(); return sendSave(false); }
    else syncState = r.status === 403 || r.status === 404 ? "lost" : "offline";
  } catch (e) { syncState = "offline"; }
  if (!SYNC_CHECK) storeLinks();
  showSync();
}
function syncSoon() {
  const L = syncLink(); if (!L) return;
  if (!L.dirty && L.sum === syncSum(JSON.stringify(save))) return;
  if (!L.dirty) { L.dirty = true; if (!SYNC_CHECK) storeLinks(); }
  clearTimeout(syncTimer);
  syncTimer = setTimeout(() => sendSave(), syncWait);
}
// Leaving the page (or hiding it) sends a waiting save straight away.
addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden" && syncTimer) sendSave(true, JSON.stringify(save).length < 60000); });

// Puts an online save into this profile (the old one is kept under BACKUP, as Restore does) and gives it the player's name.
function takeOnline(L, r) {
  try { localStorage.setItem(BACKUP, localStorage.getItem(KEY) || ""); localStorage.setItem(KEY, JSON.stringify(r.save)); } catch (e) {}
  L.ver = r.ver; L.sum = syncSum(JSON.stringify(r.save)); delete L.dirty; storeLinks();
  if (!profile.test && r.name) { profile.name = String(r.name).slice(0, NAME_MAX); storeProfiles(); }
}
async function startSync() {
  const L = syncLink(); if (!L) return showSync();
  if (L.dirty) return sendSave();   // this computer has progress the service hasn't: send it first
  try {
    const r = await syncPost("/load", { code: L.code, pin: L.pin });
    if (r.status !== 200) syncState = r.status === 403 || r.status === 404 ? "lost" : "offline";
    else if (r.ver > L.ver && r.save && !L.dirty) { takeOnline(L, r); location.reload(); return; }   // played somewhere else since
    else { syncState = "on"; if (r.name && !profile.test && r.name !== profile.name) { profile.name = String(r.name).slice(0, NAME_MAX); storeProfiles(); if (typeof showPlayers === "function") showPlayers(); } }   // renamed on another computer
  } catch (e) { syncState = "offline"; }
  showSync();
}
// ✎ on the title screen: a profile with a code is renamed online too, so the new name shows on every computer.
async function syncRename(id, name) {
  const L = SYNC_CHECK ? syncCheckLink : syncLinks[id]; if (!L) return;
  try { await syncPost("/rename", { code: L.code, pin: L.pin, name }); } catch (e) {}
}

// ☁️ Load my progress: type a code (and the PIN, if it has one); this profile becomes that player.
async function joinSync() {
  const code = syncCode(await ask("Type your player code", "Load", "Cancel", "", 24));
  if (!code) return;
  let pin = "", r;
  try {
    r = await syncPost("/load", { code });
    if (r.status === 403) { pin = (await ask("Type your PIN", "OK", "Cancel", "", 8)) || ""; if (!pin) return; r = await syncPost("/load", { code, pin }); }
  } catch (e) { return toast("No internet, so the code can't be checked. Try again in a moment.", 3200); }
  if (r.status === 404) return toast("That code didn't work. Check it and try again.", 3200);
  if (r.status === 403) return toast("That PIN didn't work.", 3000);
  if (r.status !== 200) return toast("The online saving isn't answering. Try again in a moment.", 3200);
  if (r.save && madeBy(profile.id) !== "Nothing made yet" &&
      !(await ask(`Load ${r.name}'s progress into ${profile.name}? It replaces what ${profile.name} has on this computer.`, "Load"))) return;
  for (const id in syncLinks) if (syncLinks[id].code === code) delete syncLinks[id];   // one profile per code on a computer
  const L = syncLinks[profile.id] = { code, pin, ver: r.ver };
  if (r.save) { takeOnline(L, r); location.replace(location.pathname + "?play"); return; }
  storeLinks(); await sendSave();   // a new code with nothing saved yet: this profile's progress goes up
  toast(`☁️ ${profile.name} now saves online.`, 3000);
}
// Sign out of this computer: the progress stays online; this computer forgets it and the profile starts empty.
async function signOutSync() {
  const L = syncLink(); if (!L) return;
  if (!(await ask(`Sign ${profile.name} out of this computer? Their progress stays safe online, and this computer forgets it.`, "Sign out"))) return;
  if (L.dirty) await sendSave();
  if (L.dirty && !(await ask(`The newest changes haven't been saved online yet (no internet). Sign out anyway and lose them?`, "Sign out"))) return;
  delete syncLinks[profile.id]; storeLinks();
  try { localStorage.removeItem(KEY); localStorage.removeItem(BACKUP); } catch (e) {}
  if (typeof bkSet === "function") await bkSet(null);   // and forget backup.js's file for this profile
  if (!profile.test) { profile.name = "Player"; storeProfiles(); }
  location.replace(location.pathname + "?intro=title");
}
// The online row on the title screen (#sync, drawn by intro.js).
function showSync() {
  const el = $("sync"); if (!el) return;
  const L = syncLink();
  el.innerHTML = !L ? `<button data-sy="join">☁️ Load my progress</button><span class="bkstate">Type a player code to play on any computer</span>`
    : `<span class="bkstate ${{ on: "on", offline: "paused", lost: "paused" }[syncState] || ""}">${{ on: "Saved online", offline: "Offline: saves online when the internet is back", lost: "The player code stopped working" }[syncState] || "Saving online"} · ${esc(L.code)}</span>
       <button data-sy="out">Sign out of this computer</button>`;
}
document.addEventListener("click", e => { const b = e.target.closest("[data-sy]"); if (!b) return; b.dataset.sy === "join" ? joinSync() : signOutSync(); });
if (!SYNC_CHECK) startSync();
