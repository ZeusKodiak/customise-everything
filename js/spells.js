// Spells, cast in the Wizard's Tower, and Superhero HQ's powers. Each one is a short show on the stage: the person moves or changes (a CSS
// animation on their drawing, #rig > svg, named spell-<id> in style.css) and/or things fly about in #fx over the stage.
// Nothing is saved: once the spell wears off the person is back as they were.
const SPELLS = [
  { id: "sparkle", icon: "✨", name: "Sparkle", ms: 1800, fx: () => bits(30, i => `<i class="star" style="${spot(i, 50, 45, 42)}">✦</i>`) },
  { id: "shrink", icon: "🐭", name: "Shrink", ms: 2600, fx: () => puff() },
  { id: "giant", icon: "🏔️", name: "Giant", ms: 2600, fx: () => puff() },
  { id: "spin", icon: "🌀", name: "Spin", ms: 1600 },
  { id: "float", icon: "🎈", name: "Float", ms: 3000, fx: () => bits(10, i => `<i class="rise" style="left:${30 + rnd(i) * 40}%;animation-delay:${(i * .2).toFixed(1)}s">☁️</i>`) },
  { id: "rainbow", icon: "🌈", name: "Rainbow", ms: 3000 },
  { id: "vanish", icon: "👻", name: "Vanish", ms: 2600, fx: () => puff() },
  { id: "zap", icon: "⚡", name: "Zap", ms: 1400, fx: () => `<div class="flash"></div>` + bits(6, i => `<i class="bolt" style="left:${15 + i * 14}%;animation-delay:${(i % 3) * .12}s">⚡</i>`) },
  { id: "freeze", icon: "❄️", name: "Freeze", ms: 3000, fx: () => bits(36, i => `<i class="fall" style="left:${rnd(i) * 100}%;animation-delay:${(rnd(i + 50) * 1.6).toFixed(2)}s">❄</i>`) },
  { id: "frog", icon: "🐸", name: "Frog", ms: 3000, fx: () => puff(), swap: () => frogStage() },
  { id: "bubbles", icon: "🫧", name: "Bubbles", ms: 3000, fx: () => bits(26, i => `<i class="bubble" style="left:${10 + rnd(i) * 80}%;width:${14 + rnd(i + 9) * 26}px;height:${14 + rnd(i + 9) * 26}px;animation-delay:${(rnd(i + 30) * 1.8).toFixed(2)}s"></i>`) },
  { id: "fireworks", icon: "🎆", name: "Fireworks", ms: 2800, fx: () => [0, 1, 2, 3].map(b => `<div class="burst" style="left:${20 + b * 20}%;top:${18 + (b % 2) * 16}%;animation-delay:${b * .45}s">` +
      bits(14, i => `<i style="--a:${i * 360 / 14}deg;background:${["#ffd54a", "#ff6b8a", "#2ee6c5", "#a78bfa"][b]}"></i>`) + `</div>`).join("") },
];
// A repeatable scatter, and a spot on a ring around the person (cx, cy, r in % of the stage).
const rnd = i => ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1;
const spot = (i, cx, cy, r) => { const a = i * 2.4, d = r * (.4 + rnd(i) * .6);
  return `left:${(cx + Math.cos(a) * d * .8).toFixed(1)}%;top:${(cy + Math.sin(a) * d).toFixed(1)}%;animation-delay:${(rnd(i + 7) * .8).toFixed(2)}s`; };
const bits = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
// A puff of smoke where the person stands.
const puff = () => bits(14, i => `<i class="puff" style="left:${(50 + Math.cos(i * 2.4) * (8 + rnd(i) * 14)).toFixed(1)}%;top:${(60 + Math.sin(i * 2.4) * (10 + rnd(i) * 16)).toFixed(1)}%;animation-delay:${(rnd(i + 3) * .25).toFixed(2)}s"></i>`);
// The frog that the Frog spell turns the person into, standing where they stand.
const frogStage = () => `<div style="position:absolute;left:150px;top:390px;width:300px;height:300px">${animalArt("frog").replace('width="200" height="200"', 'width="100%" height="100%"')}</div>`;

// Superhero HQ's powers work the same way as spells.
// (Where the eyes are on the stage: the person's board is 600 wide, scaled .645 about its top middle.)
const onStage = (x, y) => [280 + (x - 300) * .645, 6 + y * .645];
const POWERS = [
  { id: "fly", icon: "🦸", name: "Fly", ms: 3000, fx: () => bits(16, i => `<i class="streak" style="left:${(rnd(i) * 100).toFixed(1)}%;animation-delay:${(rnd(i + 4) * 1.8).toFixed(2)}s"></i>`) },
  { id: "laser", icon: "👀", name: "Laser eyes", ms: 2000, fx: () => [258, 342].map(x => { const [l, t] = onStage(x, 222);
      return `<i class="beam" style="left:${l.toFixed(0)}px;top:${t.toFixed(0) - 4}px;width:${(600 - l).toFixed(0)}px"></i>`; }).join("") +
      bits(8, i => `<i class="spark" style="left:${(88 + rnd(i) * 10).toFixed(1)}%;top:${(24 + rnd(i + 2) * 22).toFixed(1)}%;animation-delay:${(.3 + rnd(i + 5) * 1.2).toFixed(2)}s"></i>`) },
  { id: "speed", icon: "💨", name: "Super speed", ms: 1800, fx: () => bits(14, i => `<i class="dash" style="top:${(20 + rnd(i) * 70).toFixed(1)}%;animation-delay:${(rnd(i + 8) * 1.2).toFixed(2)}s"></i>`) },
  { id: "strength", icon: "💪", name: "Super strength", ms: 2400, fx: () => `<i class="crack"></i>` + bits(10, i => `<i class="puff dust" style="left:${(50 + Math.cos(i * 2.4) * (12 + rnd(i) * 22)).toFixed(1)}%;top:${(90 + rnd(i + 1) * 6).toFixed(1)}%;animation-delay:${(.55 + rnd(i + 3) * .2).toFixed(2)}s"></i>`) +
      `<b class="comic" style="left:66%;top:20%;animation-delay:.55s">STOMP!</b>` },
  { id: "forcefield", icon: "🛡️", name: "Force field", ms: 3000, fx: () => `<i class="field"></i>` },
  { id: "invisible", icon: "🫥", name: "Invisible", ms: 3000, fx: () => bits(12, i => `<i class="star" style="${spot(i, 50, 52, 36)};animation-delay:${(.4 + rnd(i + 7) * 1.6).toFixed(2)}s;color:#bfe9ff">✦</i>`) },
  { id: "teleport", icon: "🌀", name: "Teleport", ms: 2600 },
  { id: "pow", icon: "👊", name: "Pow!", ms: 2600, fx: () => [["POW!", 68, 18, 0], ["BAM!", 8, 30, .45], ["WHAM!", 60, 58, .9]].map(([w, l, t, d]) =>
      `<b class="comic" style="left:${l}%;top:${t}%;animation-delay:${d}s">${w}</b>`).join("") },
];
// Powers won in the Battle Arena: they start locked, and each battle the player wins unlocks the next one
// (save.powersWon counts how many). Locked ones show a padlock on their button, in the Powers tab and in the arena.
POWERS.push(
  { unlock: 1, id: "fireball", icon: "🔥", name: "Fireball", ms: 2200, fx: () => { const [l, t] = onStage(400, 470);
      return `<i class="fireball" style="left:${l.toFixed(0)}px;top:${t.toFixed(0)}px"></i>` +
        bits(10, i => `<i class="ember" style="left:${(70 + rnd(i) * 28).toFixed(1)}%;top:${(48 + rnd(i + 3) * 30).toFixed(1)}%;animation-delay:${(.7 + rnd(i + 6) * .6).toFixed(2)}s"></i>`) +
        `<b class="comic" style="left:58%;top:18%;animation-delay:.6s">FWOOSH!</b>`; } },
  { unlock: 2, id: "iceblast", icon: "🧊", name: "Ice blast", ms: 2400, fx: () => { const [l, t] = onStage(400, 470);
      return `<i class="icebeam" style="left:${l.toFixed(0)}px;top:${t.toFixed(0)}px;width:${(600 - l).toFixed(0)}px"></i>` +
        bits(18, i => `<i class="fall" style="left:${(55 + rnd(i) * 45).toFixed(1)}%;animation-delay:${(.3 + rnd(i + 50) * 1.2).toFixed(2)}s">❄</i>`); } },
  { unlock: 3, id: "tornado", icon: "🌪️", name: "Tornado", ms: 2400, fx: () => `<i class="twister">🌪️</i>` +
      bits(12, i => `<i class="leaf" style="left:${(10 + rnd(i) * 80).toFixed(1)}%;top:${(40 + rnd(i + 2) * 50).toFixed(1)}%;animation-delay:${(rnd(i + 4) * 1.4).toFixed(2)}s">🍃</i>`) },
  { unlock: 4, id: "lightning", icon: "🌩️", name: "Lightning", ms: 2000, fx: () => `<div class="flash"></div><i class="skybolt" style="left:78%"></i><i class="skybolt" style="left:22%;animation-delay:.35s"></i>` +
      `<b class="comic" style="left:56%;top:22%;animation-delay:.2s">KABOOM!</b>` },
  { unlock: 5, id: "megastomp", icon: "🦖", name: "Mega stomp", ms: 2600, fx: () => `<i class="crack"></i>` +
      bits(12, i => `<i class="puff dust" style="left:${(50 + Math.cos(i * 2.4) * (14 + rnd(i) * 26)).toFixed(1)}%;top:${(90 + rnd(i + 1) * 6).toFixed(1)}%;animation-delay:${(.9 + rnd(i + 3) * .2).toFixed(2)}s"></i>`) +
      `<b class="comic" style="left:62%;top:14%;animation-delay:.9s">BOOM!</b>` },
  { unlock: 6, id: "heal", icon: "💚", name: "Healing", ms: 2400, fx: () => bits(12, i => `<i class="rise" style="left:${(32 + rnd(i) * 36).toFixed(1)}%;font-size:${(22 + rnd(i + 2) * 18).toFixed(0)}px;animation-delay:${(rnd(i + 5) * 1.2).toFixed(2)}s">💚</i>`) +
      bits(14, i => `<i class="star" style="${spot(i, 50, 52, 38)};color:#8ff5b0">✦</i>`) },
);
const powerOpen = p => !p.unlock || p.unlock <= (save.powersWon || 0);
// A locked power's button: its picture faded behind a padlock, and how many more wins it needs.
function lockedButton(p) {
  const n = p.unlock - (save.powersWon || 0);
  return `<button class="spell locked" disabled><span>${p.icon}<i>🔒</i></span>${p.name}<small>${n === 1 ? "Win a battle to unlock" : `Win ${n} battles to unlock`}</small></button>`;
}
function spellsPanel(list, title) {
  return `<h3>${title}</h3><div class="spells">` +
    list.map(s => powerOpen(s) ? `<button class="spell" data-spell="${s.id}"><span>${s.icon}</span>${s.name}</button>` : lockedButton(s)).join("") + `</div>`;
}
let spellTimers = [];
function castSpell(id) {
  const all = [...SPELLS, ...POWERS], s = all.find(s => s.id === id);
  spellTimers.forEach(clearTimeout); spellTimers = [];
  draw();   // back to normal first, if another spell was still going
  const stage = $("stage"), rig = $("rig");
  stage.className = stage.className.replace(/\bspell-\S+/g, "").trim();
  void stage.offsetWidth;   // restart the animation even if the same spell is cast twice in a row
  stage.classList.add("spell-" + id);
  $("fx").innerHTML = s.fx ? s.fx() : "";
  if (s.swap) spellTimers.push(setTimeout(() => { rig.innerHTML = s.swap(); }, 250), setTimeout(() => { $("fx").innerHTML = puff(); draw(); }, s.ms - 600));
  spellTimers.push(setTimeout(() => { stage.classList.remove("spell-" + id); $("fx").innerHTML = ""; if (s.swap) draw(); }, s.ms));
  spellSound(all.indexOf(s));
}
// A little magic sound, made by the browser: a quick run of notes, different for each spell.
function spellSound(n) {
  try {
    const ac = spellSound.ac = spellSound.ac || new AudioContext(), t0 = ac.currentTime;
    const scale = [523, 587, 659, 784, 880, 1047, 1175, 1319], up = n % 2 === 0;
    for (let i = 0; i < 6; i++) {
      const o = ac.createOscillator(), g = ac.createGain(), t = t0 + i * .06;
      o.type = n % 3 ? "triangle" : "sine"; o.frequency.value = scale[(up ? i : 7 - i) + (n % 3) - (up ? 0 : 2)] || 660;
      o.connect(g); g.connect(ac.destination);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.09, t + .015); g.gain.exponentialRampToValueAtTime(.001, t + .35);
      o.start(t); o.stop(t + .4);
    }
  } catch (e) {}
}
