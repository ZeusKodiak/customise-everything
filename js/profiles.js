// Save profiles: each player has their own save on this computer, and so does each test profile.
// The list lives under PROFILES_KEY: { list: [{ id, name, test }], current: id }.
// The first profile ("main") keeps the save key the game always used, so nothing older is lost.
// Test profiles are for trying things out: they get a Reset button, and can be deleted.
const PROFILES_KEY = "customise-everything-profiles";
const profiles = (() => {
  let p = null;
  try { p = JSON.parse(localStorage.getItem(PROFILES_KEY)); } catch (e) {}
  if (!p || !Array.isArray(p.list) || !p.list.length) p = { list: [{ id: "main", name: "Player 1", test: false }], current: "main" };
  if (!p.list.some(x => x.id === p.current)) p.current = p.list[0].id;
  return p;
})();
const storeProfiles = () => { try { localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles)); } catch (e) {} };
const saveKeyOf = id => id === "main" ? "customise-everything-v3" : "customise-everything-v3-" + id;
const backupKeyOf = id => id === "main" ? "customise-everything-backup" : "customise-everything-backup-" + id;
const profile = profiles.list.find(x => x.id === profiles.current);
// What a profile has saved: anything at all (sync.js asks before replacing it), and the faces of its newest people for its card on the title
// screen (or its pets', if it has no people).
const savedIn = id => { try { return JSON.parse(localStorage.getItem(saveKeyOf(id))) || {}; } catch (e) { return {}; } };
const madeAny = id => { const s = savedIn(id), L = [...Object.values(s), s.toyshop?.toys]; return L.some(v => Array.isArray(v) && v.some(x => x && typeof x === "object" && ("pick" in x || "name" in x))); };
function facesOf(id, most = 5) {
  const s = savedIn(id), face = f => { try { return `<i class="pface">${f()}</i>`; } catch (e) { return ""; } };
  const P = (Array.isArray(s.people) ? s.people : []).filter(p => p?.pick).slice(-most).reverse().map(p => face(() => fitPic({ ...DEFAULT, ...p.pick }, "110 10 380 380")));
  return (P.length ? P : (Array.isArray(s.pets) ? s.pets : []).filter(p => p?.pick).slice(-most).reverse().map(p => face(() => animalArt(p.pick.pet, p.pick.pcolour)))).join("");
}
function addProfile(name, test) {
  const id = "p" + Date.now().toString(36);
  profiles.list.push({ id, name, test: !!test });
  storeProfiles();
  return id;
}
function deleteProfile(id) {
  const x = profiles.list.find(x => x.id === id);
  if (!x || !x.test) return;   // only test profiles can be deleted, so a player's progress can't vanish by accident
  profiles.list = profiles.list.filter(y => y !== x);
  if (profiles.current === id) profiles.current = profiles.list[0].id;
  try { localStorage.removeItem(saveKeyOf(id)); localStorage.removeItem(backupKeyOf(id)); } catch (e) {}
  storeProfiles();
}
// Switching profile reloads the page, so every file starts again from that profile's save. ?play skips the opening screens.
function playAs(id) {
  if (id === profiles.current) return false;
  profiles.current = id;
  storeProfiles();
  location.replace(location.pathname + "?play");
  return true;
}
