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
// How many people, pets and monsters a profile has saved, for its card on the title screen.
const madeBy = id => { let n = 0; try { const s = JSON.parse(localStorage.getItem(saveKeyOf(id))) || {}; n = (s.people?.length || 0) + (s.pets?.length || 0) + (s.monsters?.length || 0) + (s.foods?.length || 0) + (s.critters?.length || 0) + (s.aliens?.length || 0) + (s.droids?.length || 0) + (s.oldies?.length || 0) + (s.icecreams?.length || 0) + (s.flags?.length || 0) + (s.ships?.length || 0) + (s.beasts?.length || 0) + (s.gribblies?.length || 0) + (s.relics?.length || 0) + (s.forts?.length || 0) + (s.walls?.length || 0) + (s.records?.length || 0) + (s.kings?.length || 0) + (s.schools?.length || 0) + (s.boats?.length || 0) + (s.toys?.length || s.toyshop?.toys?.length || 0); } catch (e) {}
  return n ? `${n} made` : "Nothing made yet"; };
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
