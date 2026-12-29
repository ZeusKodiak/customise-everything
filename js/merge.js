// Combining two versions of one player's save, when two devices both have new progress (sync.js).
// `mine` is this device's save, `theirs` the online one, `base` the last save both had (undefined if it isn't known).
// Whatever only one side changed is kept from that side. Where both changed the same thing: lists of made things keep
// everything either side made, counts and records keep the best, and for the rest this device wins (the online one if
// there's no base to tell which is newer).
const MERGE_FEWEST = /^((smash|maze|kingfight|serpent|perils|trolley)\.best\.|castle\.(goblinBest|rampBest)$)/;   // records where the smallest is the best (0 is no record yet)
const MERGE_MOST = /^(castle|ninja\.best|bakery\.n|fortress\.beaten|battle\.wins|workshop\.best|library\.done|lessons\.(stars|best)|skyhigh\.best|farmwork\.(times|best|grown)|gameplay\.(played|won))\.|^(workshop\.best|beast\.wins|rocket\.trips|cinema\.shows|moon\.(landings|rocks)|blackhole\.trips|powersWon|skyhigh\.stars)$/;
const MERGE_ALL = /(^|\.)(found|seen|done)$/;   // plain lists of what's been found
const MERGE_WHOLE = /(^|\.)(pick|look|cast|draft)$/;  // a look is one thing: never half of each
const isObj = o => !!o && typeof o === "object" && !Array.isArray(o);
const sameData = (a, b) => {
  if (a === b) return true;
  if (!a || !b || typeof a !== "object" || typeof b !== "object" || Array.isArray(a) !== Array.isArray(b)) return false;
  const ka = Object.keys(a), kb = Object.keys(b);
  return ka.length === kb.length && ka.every(k => k in b && sameData(a[k], b[k]));
};
const EDITING = { editing: "people", editingPet: "pets", editingMonster: "monsters", editingCritter: "critters", editingAlien: "aliens", editingDroid: "droids",
  editingFlag: "flags", editingFood: "foods", editingProduct: "products", editingPlayground: "playgrounds", editingSquare: "squares", editingFarm: "farms", editingBoardgame: "boardgames", editingShip: "ships", editingBeast: "beasts", editingGribbly: "gribblies", editingOldie: "oldies", editingIce: "icecreams", editingRelic: "relics", editingWall: "walls", editingFort: "forts", editingToy: "toys", editingRecord: "records", editingKing: "kings", editingSchool: "schools", editingBoat: "boats", editingFish: "fishes", editingCity: "cities", editingTeam: "teams", editingBase: "seahqs" };

function mergeSaves(mine, theirs, base) {
  const known = base !== undefined && base !== null;
  const go = (a, b, o, path) => {
    if (sameData(a, b)) return a;
    if (known && sameData(a, o)) return b;
    if (known && sameData(b, o)) return a;
    if (a === undefined || b === undefined) return a === undefined ? b : a;
    if (typeof a === "number" && typeof b === "number") {
      if (MERGE_FEWEST.test(path)) return a && b ? Math.min(a, b) : a || b;
      if (MERGE_MOST.test(path)) return Math.max(a, b);
    }
    if (Array.isArray(a) && Array.isArray(b)) {
      if (MERGE_ALL.test(path)) return [...new Set([...b, ...a])];
      if ([...a, ...b].every(x => isObj(x) && x.id != null)) {
        const was = id => Array.isArray(o) ? o.find(x => x.id === id) : undefined, out = [];
        for (const id of new Set([...b, ...a].map(x => x.id))) {
          const x = go(a.find(x => x.id === id), b.find(x => x.id === id), was(id), path + ".*");
          if (x !== undefined) out.push(x);   // removed on one side and left alone on the other: gone
        }
        return out;
      }
    }
    if (isObj(a) && isObj(b) && !MERGE_WHOLE.test(path)) {
      const out = {};
      for (const k of new Set([...Object.keys(b), ...Object.keys(a)])) {
        const v = go(a[k], b[k], isObj(o) ? o[k] : undefined, path ? path + "." + k : k);
        if (v !== undefined) out[k] = v;
      }
      return out;
    }
    return known ? a : b;
  };
  const out = JSON.parse(JSON.stringify(go(mine, theirs, known ? base : undefined, "")));
  // Which one is open on the stage is a place in a list, and the lists may have changed.
  for (const ed in EDITING) if (mine[ed] !== undefined) {
    const id = mine[ed] >= 0 ? mine[EDITING[ed]]?.[mine[ed]]?.id : null;
    out[ed] = id == null ? -1 : (out[EDITING[ed]] || []).findIndex(x => x.id === id);
  }
  return out;
}
// An update can add new parts to a save as the game opens. They aren't anything the player did, so they go in the base too.
function addNewParts(base, before, now) {
  if (isObj(base) && isObj(before) && isObj(now)) for (const k in now) {
    if (!(k in before)) { if (!(k in base)) base[k] = JSON.parse(JSON.stringify(now[k])); }
    else addNewParts(base[k], before[k], now[k]);
  }
  return base;
}
