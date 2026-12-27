// Superhero HQ's Battle Arena (the Battle tab): two people face off on a wide stage, like the Party Zone's.
// The player's hero is on the left and uses the power buttons; the computer's is on the right and fires random powers.
// Hit powers take away health; dodge powers make the next hits miss for a moment. At no health a fighter falls over.
// Saved: who was picked to fight, in save.battle = { me, foe } (person ids; foe can be "random"), and each saved person's
// trophies in save.battle.wins ({ [person id]: count }): the winner of a fight gets one, shown on their card.
const ARENA_W = 860, ARENA_FEET = 440, FIGHTER_K = .5, FIGHTER_X = [270, 590];
save.battle = save.battle || { me: null, foe: "random" };
const winsOf = () => save.battle.wins || (save.battle.wins = {});   // made again if save.battle is replaced
// Once only (December 2026): before the computer's hero stopped winning trophies, Mik had won too many; it was cut to 6.
if (!save.battle.trimmed) { const mik = save.people.find(p => (p.name || "").trim().toLowerCase() === "mik"); if (mik && winsOf()[mik.id] > 6) winsOf()[mik.id] = 6; save.battle.trimmed = true; }
const trophies = p => (p && p.id != null && winsOf()[p.id]) || 0;
const inBattle = () => area === "Hero" && tab === "Battle";

// What each power does in a battle. dmg: health it takes off. dodge: ms the user can't be hit. cool: ms before the player can tap again.
const BATTLE_POWERS = {
  laser: { dmg: 14, cool: 900, hitAt: 450 },
  pow: { dmg: 12, cool: 800, hitAt: 350 },
  strength: { dmg: 20, cool: 1500, hitAt: 650 },
  speed: { dmg: 8, cool: 450, hitAt: 250 },
  fly: { dodge: 1600, cool: 1000 },
  invisible: { dodge: 1600, cool: 1000 },
  teleport: { dodge: 1300, cool: 900 },
  forcefield: { dodge: 2200, cool: 1400, block: true },
  // The powers won by winning battles (spells.js). heal: health it gives back to the one using it.
  fireball: { dmg: 16, cool: 1000, hitAt: 550 },
  iceblast: { dmg: 14, cool: 1000, hitAt: 450 },
  tornado: { dmg: 18, cool: 1300, hitAt: 800 },
  lightning: { dmg: 22, cool: 1700, hitAt: 550 },
  megastomp: { dmg: 25, cool: 1900, hitAt: 800 },
  heal: { heal: 25, cool: 2000, uses: 2 },   // only twice a fight for each hero, or nobody could ever lose
};
// How the one hit reacts, if not the usual flash and wobble.
const HIT_LOOK = { iceblast: "frozen", tornado: "spun", lightning: "shocked" };
// The fight going on, if any: the two looks and names, health, when each can next be hit, and the timers to stop.
let fight = null, battleTimers = [], surpriseFoe = null;   // surpriseFoe: the random hero shown until it's changed
const later = (ms, f) => battleTimers.push(setTimeout(f, ms));

// The arena behind them: a rooftop at night with the city around it and two spotlights.
const ARENA_ART = `<defs><linearGradient id="arsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1030"/><stop offset="1" stop-color="#2a2f78"/></linearGradient>
  <radialGradient id="arspot" cx=".5" cy="1" r=".9"><stop offset="0" stop-color="#fff6c8" stop-opacity=".35"/><stop offset="1" stop-color="#fff6c8" stop-opacity="0"/></radialGradient></defs>
  <rect width="${ARENA_W}" height="480" fill="url(#arsky)"/>
  ${bits(40, i => `<circle cx="${(rnd(i) * ARENA_W).toFixed(0)}" cy="${(rnd(i + 9) * 200).toFixed(0)}" r="${(1 + rnd(i + 3) * 1.6).toFixed(1)}" fill="#fff" opacity="${(.4 + rnd(i + 5) * .6).toFixed(2)}"/>`)}
  <circle cx="430" cy="62" r="30" fill="#f4ecc8"/><circle cx="420" cy="55" r="5" fill="#ddd2a8"/><circle cx="440" cy="72" r="4" fill="#ddd2a8"/>
  ${bits(16, i => { const w = 40 + rnd(i + 20) * 30, h = 120 + rnd(i + 30) * 150, x = i * 56 - 10;
    return `<rect x="${x.toFixed(0)}" y="${(360 - h).toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" fill="#161a46"/>` +
      bits(6, j => `<rect x="${(x + 8 + (j % 2) * (w / 2 - 4)).toFixed(0)}" y="${(370 - h + 14 + Math.floor(j / 2) * 26).toFixed(0)}" width="8" height="10" fill="${rnd(i * 7 + j) > .45 ? "#ffd27a" : "#262c66"}"/>`); })}
  <polygon points="140,0 190,0 330,400 40,400" fill="url(#arspot)"/><polygon points="670,0 720,0 820,400 530,400" fill="url(#arspot)"/>
  <rect y="360" width="${ARENA_W}" height="120" fill="#3a3f63"/><rect y="360" width="${ARENA_W}" height="8" fill="#555b8a"/>
  <ellipse cx="${ARENA_W / 2}" cy="440" rx="380" ry="38" fill="#2e3354" stroke="#ffd54a" stroke-width="5" stroke-dasharray="26 16"/>
  <circle cx="${ARENA_W / 2}" cy="440" r="22" fill="none" stroke="#e04858" stroke-width="5" transform="scale(1 .3) translate(0 ${440 / .3 - 440})"/>`;
const ARENA_BG = `url('data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ARENA_W} 480" width="${ARENA_W}" height="480">${ARENA_ART}</svg>`)}') center / cover no-repeat`;

// Who fights. "me" is a saved person (or, with nobody saved, the person on the stage); "foe" a saved person or a random hero.
const personById = id => save.people.find(p => p.id === id);
function randomHero() {
  const look = { ...DEFAULT };
  for (const k of PERSON) if (k !== "scene") { const vs = valuesIn("People", k); look[k] = vs[Math.floor(Math.random() * vs.length)]; }
  const H = valuesIn("Hero", "magicc");
  Object.assign(look, { shirt: "superhero", back: "cape", extra: "mask", hat: "none", held: "none", magicc: H[Math.floor(Math.random() * H.length)] });
  return { name: randomName("person"), pick: look };
}
function fighters() {
  const B = save.battle, me = personById(B.me) || save.people[0] || { name: "You", pick: save.pick };
  let foe = B.foe !== "random" && personById(B.foe);
  if (!foe) foe = surpriseFoe = surpriseFoe || randomHero();
  return [me, foe];
}

function fighterHTML(f, side) {
  const k = FIGHTER_K, x = FIGHTER_X[side];
  // fighter (placed, and turned over when beaten) > fbody (each power's animation) > fflip (the right one faces left) > the drawing.
  return `<div class="fighter f${side}" id="fighter${side}" style="left:${x - 300 * k}px;top:${ARENA_FEET - 690 * k}px;width:${600 * k}px;height:${720 * k}px">` +
    `<div class="fbody"><div class="fflip"><div style="width:600px;height:720px;transform:scale(${k});transform-origin:0 0">${personArt(f.pick)}</div></div></div></div>`;
}
const hpBar = (f, side, hp) => `<div class="hpbox h${side}"><b>${esc(whoName(f))}</b><div class="hp"><i id="hp${side}" style="width:${hp}%"></i></div></div>`;
function drawBattle() {
  $("stage").style.background = ARENA_BG;
  $("nametag").textContent = "⚔️ Battle Arena";
  const [me, foe] = fight ? fight.who : fighters();
  const hp = fight ? fight.hp : [100, 100];
  $("battle").innerHTML = fighterHTML(me, 0) + fighterHTML(foe, 1) + hpBar(me, 0, hp[0]) + hpBar(foe, 1, hp[1]) +
    `<div id="bfx"></div>` + (fight ? "" : `<div class="vs">VS</div><div class="partyhint">Pick the fighters, then press Fight!</div>`) +
    (fight && fight.over != null ? `<div class="winner">${fight.over ? `🏆 ${esc(whoName(fight.who[0]))} wins a trophy!` : `${esc(whoName(fight.who[1]))} wins!`}</div>` : "");
  if (fight && fight.over != null) { $("fighter" + fight.over).classList.add("down"); effect(dizzy(fight.over) + (fight.over ? prize(0) : ""), 1e9); }
}

// The options panel: choosing fighters, then the power buttons during the fight, then the result.
function battlePanel() {
  if (fight && fight.over == null) return `<h3>Tap a power to use it on ${esc(whoName(fight.who[1]))}!</h3><div class="spells">` +
    POWERS.map(p => powerOpen(p) ? `<button class="spell${BATTLE_POWERS[p.id].dodge ? " dodge" : ""}" data-bpow="${p.id}"><span>${p.icon}</span>${p.name}${healsLeft(p.id)}</button>` : lockedButton(p)).join("") +
    `</div><p class="ptip">👊 Most powers hit. 🛡️ Fly, Invisible, Teleport and Force field dodge the next hits.${powerOpen(POWERS.find(p => p.id === "heal")) ? " 💚 Healing gives back health, twice a fight." : " 🔒 Win battles to unlock new powers, one each time."}</p>` +
    `<button class="big" data-bstop>🏳️ Stop the fight</button>`;
  if (fight) { const w = fight.who[0], n = fight.over ? trophies(w) : 0;
    return `<h3>${fight.over ? "🏆 You win a trophy!" : "Oh no! Better luck next time."}</h3>` +
    (fight.newPower ? `<div class="newpower"><span>${fight.newPower.icon}</span><div><b>New power unlocked!</b>${fight.newPower.name}. Try it in your next fight, or in the Powers tab.</div></div>` : "") +
    (n ? `<p class="ptip">${esc(whoName(w))} has ${n} ${n === 1 ? "trophy" : "trophies"} now.</p><div class="trophyrow">${"🏆".repeat(Math.min(n, 10))}${n > 10 ? " +" + (n - 10) : ""}</div>` : "") +
    `<div class="brow"><button class="big go" data-bfight>⚔️ Fight again</button><button class="big" data-bstop>Change fighters</button></div>`; }
  const B = save.battle, [me] = fighters();
  const cards = (attr, on) => save.people.map(p => `<button class="card${on(p.id) ? " on" : ""}" ${attr}="${p.id}">${cardPic("person", p.pick)}<div class="nm">${esc(whoName(p))}</div>${trophies(p) ? `<i class="wins">🏆${trophies(p)}</i>` : ""}</button>`).join("");
  return `<div class="brow"><button class="big go" data-bfight>⚔️ Fight!</button></div>` +
    `<h3>Your hero</h3>` + (save.people.length ? `<div class="gallery">${cards("data-bme", id => id === me.id)}</div>`
      : `<div class="empty">Save some people first and pick one here. Until then you fight as the person you're making.</div>`) +
    `<h3>Who do they fight?</h3><div class="gallery"><button class="card${B.foe === "random" ? " on" : ""}" data-bfoe="random"><div class="pic dice">🎲</div><div class="nm">Surprise!</div></button>` +
    cards("data-bfoe", id => id === B.foe) + `</div>`;
}
function battleClick(e) {
  const t = e.target.closest("[data-bme],[data-bfoe],[data-bfight],[data-bstop],[data-bpow]");
  if (!t) return false;
  const d = t.dataset;
  if (d.bpow) { if (fight && fight.over == null) usePower(0, d.bpow); return true; }
  if ("bme" in d) save.battle.me = +d.bme;
  else if ("bfoe" in d) save.battle.foe = d.bfoe === "random" ? "random" : +d.bfoe;
  else if ("bfight" in d) return startBattle(), true;
  else if ("bstop" in d) stopBattle();
  if (d.bfoe === "random") surpriseFoe = null;   // tapping Surprise again brings a new random hero
  store(); render();
  return true;
}
function battleSurprise() {
  const ids = save.people.map(p => p.id);
  if (ids.length) save.battle.me = ids[Math.floor(Math.random() * ids.length)];
  save.battle.foe = "random"; surpriseFoe = null; stopBattle();
}

// The fight itself.
function startBattle() {
  stopBattle();
  const who = fighters();
  fight = { who, hp: [100, 100], safe: [0, 0], block: [false, false], ready: 0, over: null, heals: [BATTLE_POWERS.heal.uses, BATTLE_POWERS.heal.uses] };
  render();
  const vs = document.createElement("div"); vs.className = "fightword"; vs.textContent = "FIGHT!"; $("bfx").append(vs);
  later(900, foeTurn);
}
function stopBattle() { battleTimers.forEach(clearTimeout); battleTimers = []; fight = null; }
// The computer picks a random power every second or so, while nobody has won.
function foeTurn() {
  if (!fight || fight.over != null || !inBattle()) return;
  // The computer only heals when it's been hurt and has heals left.
  const ids = POWERS.filter(p => powerOpen(p) && (p.id !== "heal" || (fight.heals[1] > 0 && fight.hp[1] <= 60))).map(p => p.id);
  usePower(1, ids[Math.floor(Math.random() * ids.length)]);
  later(1000 + Math.random() * 900, foeTurn);
}
// Fighter "a" uses a power on the other one: their animation and effects now, the hit a moment later.
function usePower(a, id) {
  const F = fight, P = BATTLE_POWERS[id], now = Date.now(), d = 1 - a;
  if (!F || F.over != null) return;
  if (P.uses && F.heals[a] <= 0) return;
  if (a === 0) { if (now < F.ready) return; F.ready = now + P.cool; coolButtons(P.cool); }
  spellSound(POWERS.findIndex(p => p.id === id));
  animate(a, "use-" + id, P.dodge || P.heal ? P.dodge || 1400 : P.hitAt + 500);
  if (P.heal) { F.heals[a]--; F.hp[a] = Math.min(100, F.hp[a] + P.heal); showHp(a); effect(healFx(a), 1600); if (a === 0) showHeals(); return; }
  if (P.dodge) { F.safe[a] = now + P.dodge; F.block[a] = !!P.block; if (P.block) effect(fieldFx(a), P.dodge); return; }
  effect(attackFx(a, id), P.hitAt + 700);
  later(P.hitAt, () => battleImpact(a, id));
}
// The hit lands, unless the other fighter is dodging or behind a force field.
function battleImpact(a, id) {
  const F = fight, d = 1 - a;
  if (!F || F.over != null) return;
  if (Date.now() < F.safe[d]) return effect(comicAt(d, F.block[d] ? "BLOCK!" : "MISS!", "#7ec8f2"), 900);
  F.hp[d] = Math.max(0, F.hp[d] - BATTLE_POWERS[id].dmg);
  showHp(d);
  animate(d, HIT_LOOK[id] || "hit", HIT_LOOK[id] ? 1100 : 500);
  hitSound();
  if (F.hp[d] <= 0) knockOut(d);
}
// The Healing button says how many heals are left this fight, and goes dim when they're used up.
const healsLeft = id => id === "heal" && fight ? `<small id="healsleft">${fight.heals[0] ? `${fight.heals[0]} left` : "Used up"}</small>` : "";
function showHeals() {
  const b = $("options").querySelector('[data-bpow="heal"]'); if (!b) return;
  b.querySelector("small").textContent = fight.heals[0] ? `${fight.heals[0]} left` : "Used up";
  b.classList.toggle("usedup", !fight.heals[0]);
}
function showHp(s) { const bar = $("hp" + s); if (bar) { bar.style.width = fight.hp[s] + "%"; bar.classList.toggle("low", fight.hp[s] <= 30); } }
// Winning a battle as the player unlocks the next locked power, if there is one.
function unlockPower() {
  const next = POWERS.find(p => p.unlock === (save.powersWon || 0) + 1);
  if (!next) return null;
  save.powersWon = next.unlock; store();
  toast(`${next.icon} New power: ${next.name}!`, 2600);
  return next;
}
function knockOut(d) {
  const F = fight; F.over = d;
  battleTimers.forEach(clearTimeout); battleTimers = [];
  const f = $("fighter" + d); if (f) f.classList.add("down");
  // Only the player's hero wins trophies and new powers; the computer's just wins.
  const w = F.who[0]; if (d === 1 && w.id != null) { winsOf()[w.id] = trophies(w) + 1; store(); }
  if (d === 1) F.newPower = unlockPower();
  effect(dizzy(d) + (d === 1 ? prize(0) : ""), 1e9);
  if (d === 1) cheerSound();
  later(900, () => { if (fight === F) render(); });
}

// Stars going round the beaten fighter's head (it lies on the floor, towards the edge of the stage).
const dizzy = d => bits(5, i => `<i class="dizzy" style="left:${FIGHTER_X[d] + (d ? 175 : -205) + Math.cos(i * 1.26) * 44}px;top:${ARENA_FEET - 150 + Math.sin(i * 1.26) * 16}px;animation-delay:${i * .15}s">★</i>`);
// The winner's prize: a gold trophy floating beside their head, with confetti.
const prize = w => `<i class="btrophy" style="left:${FIGHTER_X[w] + (w ? -125 : 125)}px;top:${ARENA_FEET - 330}px">🏆</i>` +
  bits(18, i => `<i class="bconf" style="left:${FIGHTER_X[w] - 90 + rnd(i) * 180}px;top:${ARENA_FEET - 340}px;background:${["#ffd54a", "#2ee6c5", "#e04858", "#7ec8f2", "#a98bff"][i % 5]};animation-delay:${(rnd(i + 4) * .5).toFixed(2)}s"></i>`);
function cheerSound() { [0, 4].forEach((n, i) => setTimeout(() => spellSound(n), i * 250)); }
// Animations and effects, put on the page directly so a fight never redraws the whole stage.
function animate(side, cls, ms) {
  const b = $("fighter" + side)?.querySelector(".fbody"); if (!b) return;
  b.className = "fbody"; void b.offsetWidth; b.classList.add(cls);
  later(ms, () => b.classList.remove(cls));
}
function effect(html, ms) {
  const box = $("bfx"); if (!box) return;
  const el = document.createElement("div"); el.innerHTML = html; box.append(el);
  if (ms < 1e8) later(ms, () => el.remove());
}
const eyeY = () => ARENA_FEET - (690 - 222) * FIGHTER_K;
function comicAt(side, word, colour = "#ffd54a") {
  return `<b class="bcomic" style="left:${FIGHTER_X[side] - 70}px;top:${ARENA_FEET - 330 + Math.random() * 40}px;color:${colour}">${word}</b>`;
}
function attackFx(a, id) {
  const d = 1 - a, from = FIGHTER_X[a] + (a ? -24 : 24), to = FIGHTER_X[d];
  if (id === "laser") return [-21, 21].map(o => `<i class="bbeam${a ? " back" : ""}" style="left:${Math.min(from, to)}px;top:${eyeY() + (o > 0 ? 3 : -3)}px;width:${Math.abs(to - from)}px"></i>`).join("") + comicAt(d, "ZAP!");
  if (id === "pow") return comicAt(d, "POW!");
  if (id === "strength") return comicAt(d, "WHAM!") + `<i class="bshock" style="left:${to}px;top:${ARENA_FEET}px"></i>`;
  if (id === "fireball") return `<i class="bfire" style="left:${from}px;top:${ARENA_FEET - 210}px;--dx:${to - from}px"></i>` + comicAt(d, "FWOOSH!", "#ff9a3c");
  if (id === "iceblast") return `<i class="bice${a ? " back" : ""}" style="left:${Math.min(from, to)}px;top:${ARENA_FEET - 210}px;width:${Math.abs(to - from)}px"></i>` + comicAt(d, "BRRR!", "#bfe9ff");
  if (id === "tornado") return `<i class="btwister" style="left:${from}px;top:${ARENA_FEET - 190}px;--dx:${to - from}px">🌪️</i>` + comicAt(d, "WHIRRR!", "#d8f0ff");
  if (id === "lightning") return `<i class="bflash"></i><i class="bbolt" style="left:${to}px"></i>` + comicAt(d, "KABOOM!");
  if (id === "megastomp") return comicAt(d, "BOOM!") + `<i class="bshock big" style="left:${to}px;top:${ARENA_FEET}px"></i>`;
  return bits(6, i => `<i class="bdash${a ? " back" : ""}" style="left:${Math.min(from, to)}px;top:${ARENA_FEET - 60 - i * 34}px;width:${Math.abs(to - from)}px;animation-delay:${i * .03}s"></i>`) + comicAt(d, "WHOOSH!");
}
const healFx = a => bits(8, i => `<i class="bheal" style="left:${FIGHTER_X[a] - 70 + rnd(i) * 140}px;top:${ARENA_FEET - 120 - rnd(i + 3) * 160}px;animation-delay:${(rnd(i + 6) * .5).toFixed(2)}s">💚</i>`) +
  `<b class="bcomic" style="left:${FIGHTER_X[a] - 40}px;top:${ARENA_FEET - 330}px;color:#7ff0a0">+${BATTLE_POWERS.heal.heal}</b>`;
const fieldFx = a => `<i class="bfield" style="left:${FIGHTER_X[a]}px;top:${ARENA_FEET - 372}px"></i>`;
// The player's buttons rest for a moment after each power, so it's a fight rather than a race to click.
function coolButtons(ms) {
  const box = $("options").querySelector(".spells"); if (!box) return;
  box.classList.add("cooling"); box.style.setProperty("--cool", ms + "ms");
  later(ms, () => box.classList.remove("cooling"));
}
function hitSound() {
  try {
    const ac = spellSound.ac = spellSound.ac || new AudioContext(), t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
    o.type = "square"; o.frequency.setValueAtTime(220, t); o.frequency.exponentialRampToValueAtTime(60, t + .18);
    o.connect(g); g.connect(ac.destination); g.gain.setValueAtTime(.08, t); g.gain.exponentialRampToValueAtTime(.001, t + .2); o.start(t); o.stop(t + .22);
  } catch (e) {}
}
