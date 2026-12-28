// Backing up a profile's save to a file, and restoring it. Saves live in the browser (localStorage), which clearing
// browsing data, a reset or a new computer wipes, so the title screen has 💾 Back up and 📂 Restore for the profile playing.
// In Edge and Chrome on a computer (showSaveFilePicker), Back up picks a file once and the game then rewrites it after
// every save (`backupSoon`, called by state.js's store): the file's handle is kept in IndexedDB per profile, and if the
// browser forgets the permission the title screen says the backup is paused, with a button to turn it back on.
// Elsewhere (Safari, Firefox, tablets) Back up downloads a copy each time it's pressed.
// The file: { game: "customise-everything", kind: "backup", made, name, save } as JSON.
const BACKUP_GAME = "customise-everything";
const canAutoBackup = typeof showSaveFilePicker === "function";
const backupText = () => JSON.stringify({ game: BACKUP_GAME, kind: "backup", made: new Date().toISOString(), name: profile.name, save }, null, 1);
const backupName = () => `Customise Everything - ${profile.name.replace(/[\\/:*?"<>|]/g, "")}.json`;
// Reads a backup file's text: { save, name, made } if it is one, or null.
function readBackup(text) {
  try { const b = JSON.parse(text); if (b && b.game === BACKUP_GAME && b.save && typeof b.save === "object" && Array.isArray(b.save.people)) return b; } catch (e) {}
  return null;
}

// The file handle, kept between visits in IndexedDB (localStorage can't hold one).
const bkDB = () => new Promise((ok, no) => { const r = indexedDB.open("customise-everything-backup", 1); r.onupgradeneeded = () => r.result.createObjectStore("files"); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
async function bkGet() { try { const db = await bkDB(); return await new Promise(ok => { const r = db.transaction("files").objectStore("files").get(profile.id); r.onsuccess = () => ok(r.result || null); r.onerror = () => ok(null); }); } catch (e) { return null; } }
async function bkSet(h) { try { const db = await bkDB(); const t = db.transaction("files", "readwrite"); h ? t.objectStore("files").put(h, profile.id) : t.objectStore("files").delete(profile.id); } catch (e) {} }

let backupFile = null, backupState = "off";   // off, on (writing after every save), paused (the browser needs asking again)
let backupTimer = null, backupWrites = 0;
async function writeBackup(h = backupFile) {
  const w = await h.createWritable(); await w.write(backupText()); await w.close(); backupWrites++;
}
// After a save: write the file a moment later, so a burst of saves (dragging furniture) is one write.
function backupSoon() {
  if (backupState !== "on" || !backupFile) return;
  clearTimeout(backupTimer);
  backupTimer = setTimeout(() => writeBackup().catch(() => { backupState = "paused"; showBackup(); }), 1200);
}
// At start: find this profile's file, and whether the browser still lets the game write to it.
async function startBackup() {
  try { navigator.storage?.persist?.(); } catch (e) {}   // ask the browser not to clear the saves by itself
  if (!canAutoBackup) return showBackup();
  backupFile = await bkGet();
  if (backupFile) backupState = (await backupFile.queryPermission?.({ mode: "readwrite" })) === "granted" ? "on" : "paused";
  if (backupState === "on") backupSoon();
  showBackup();
}
// 💾 Back up: in Edge and Chrome, choose the file once (or turn a paused one back on); elsewhere, download a copy.
function saveFile(blob, name) {
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name;
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
function downloadBackup() {
  saveFile(new Blob([backupText()], { type: "application/json" }), backupName());
  toast("💾 Backed up! Keep the file somewhere safe.", 3000);
}
async function backUp() {
  if (!canAutoBackup) return downloadBackup();
  try {
    if (backupFile && backupState === "paused" && (await backupFile.requestPermission({ mode: "readwrite" })) === "granted") backupState = "on";
    else {
      backupFile = await showSaveFilePicker({ suggestedName: backupName(), types: [{ description: "Customise Everything backup", accept: { "application/json": [".json"] } }] });
      await bkSet(backupFile); backupState = "on";
    }
    await writeBackup();
    toast("💾 Backing up! The game will keep this file up to date as you play.", 3200);
  } catch (e) {
    if (e.name === "AbortError") return;   // the picker was closed
    if (e.name === "SecurityError" || e.name === "NotAllowedError" && !backupFile) { downloadBackup(); return; }   // the browser won't let this page keep a file: a download instead
    toast("The backup didn't work. Try a different folder.", 3000);
  }
  showBackup();
}
// 📂 Restore: pick a backup file; after asking, it replaces this profile's save (the old one goes under BACKUP first).
function restorePick() {
  const inp = document.createElement("input"); inp.type = "file"; inp.accept = ".json,application/json";
  inp.onchange = async () => {
    const f = inp.files[0]; if (!f) return;
    const b = readBackup(await f.text());
    if (!b) return toast("That isn't a Customise Everything backup.", 3000);
    const when = new Date(b.made).toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
    if (!(await ask(`Put back ${b.name}'s backup from ${when}? It replaces everything ${profile.name} has now.`, "Restore"))) return;
    restoreBackup(b);
    location.replace(location.pathname + "?play");
  };
  inp.click();
}
// A player (not a test profile) takes the backup's name too, so moving to a new computer brings back their name, not "Player 1".
function restoreBackup(b) {
  try { localStorage.setItem(BACKUP, localStorage.getItem(KEY) || ""); localStorage.setItem(KEY, JSON.stringify(b.save)); } catch (e) {}
  if (!profile.test && typeof b.name === "string" && b.name.trim()) { profile.name = b.name.trim().slice(0, PLAYER_MAX); storeProfiles(); }
}
// The backup row on the title screen (#backup, drawn by intro.js), and the 💾 mark on the header's player button.
function showBackup() {
  const el = $("backup");
  if (el && backupState === "paused") el.hidden = false;
  if (el) el.innerHTML = `<button data-bk="up">💾 ${backupState === "paused" ? "Turn backup back on" : "Back up"}</button><button data-bk="restore">📂 Restore</button>
    <span class="bkstate ${backupState}">${backupState === "on" ? `Backing up as you play: ${esc(backupFile.name)}` : backupState === "paused" ? "Backup paused: tap to turn it back on" : canAutoBackup ? "Not backed up yet" : ""}</span>`;
}
document.addEventListener("click", e => { const b = e.target.closest("[data-bk]"); if (!b) return; b.dataset.bk === "up" ? backUp() : restorePick(); });
if (!location.search.includes("check")) startBackup();
