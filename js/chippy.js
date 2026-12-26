// The Fish Shop's chips (fishshop.js): build a portion on the Chips tab, then give it to somebody on the Eat them tab.
// No fish are fried here: they work behind the counter. save.chips is the portion. The names here start with ch or CH.
const CH_START = { size: "tray", cut: "chunky", sauce: "ketchup", extras: ["salt", "vinegar"], fork: "wood", drink: "none" };
const chStick = (d, c = "#ffcf5a", w = 16) => `<path d="${d}" fill="none" ${btO(w + 8, "#8a5a1c")}/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
// Each chip lies along from (0, -45) to (0, 45).
const CH_CUT = {
  chunky: ["Chunky", i => `<rect x="-11" y="-45" width="22" height="90" rx="4" fill="${["#ffcf5a", "#ffd97a", "#f8bf48"][i % 3]}" ${btO(4, "#8a5a1c")}/><path d="M-3,-34 V20" stroke="#fff4c0" stroke-width="4" stroke-linecap="round"/>`],
  skinny: ["Skinny", i => chStick(`M0,-52 q${i % 2 * 12 - 6},50 0,104`, i % 2 ? "#ffd97a" : "#ffcf5a", 7)],
  crinkle: ["Crinkle cut", i => chStick(`M0,-46 ${bits(5, () => "l9,9 l-9,9")}`, i % 2 ? "#ffd97a" : "#ffc850", 14)],
  curly: ["Curly", i => chStick("M-4,-44 q26,-2 20,18 q-10,20 -24,6 q-4,-18 16,-12 q22,14 8,34 q-14,14 -24,0 q0,-16 16,-8 q16,16 0,34", i % 2 ? "#f0a040" : "#e8923a", 8)],
  wedge: ["Wedges", i => `<path d="M-14,-44 Q26,0 -14,44 Q-24,0 -14,-44Z" transform="scale(1.300 1)" fill="${i % 2 ? "#ffd97a" : "#ffcf5a"}" ${btO(5, "#8a4a1c")}/>`],
  smiley: ["Smiley faces", () => `<circle r="29" fill="#ffd05a" ${btO(4, "#8a5a1c")}/><circle cx="-10" cy="-8" r="4.500" fill="#8a5a1c"/><circle cx="10" cy="-8" r="4.500" fill="#8a5a1c"/><path d="M-14,7 Q0,22 14,7" fill="none" ${btO(5, "#8a5a1c")}/>`],
  stars: ["Stars", () => star(0, 0, 36, "#ffd05a", btO(4, "#8a5a1c"))],
};
// size: [name, half its width at the top, height of the box, rows of chips, bites, the box itself (its bottom is at y = 0)]
const CH_SIZE = {
  cone: ["Paper cone", 66, 120, 3, 3, () => `<path d="M-72,-118 H72 L6,6 H-6Z" fill="#fff" ${btO()}/><path d="M-50,-78 H50 M-34,-48 H34" stroke="#c8d0e0" stroke-width="6"/>`],
  tray: ["Tray", 128, 74, 4, 4, () => `<path d="M-140,-76 H140 L108,0 H-108Z" fill="#fff" ${btO()}/><path d="M-128,-48 H128" stroke="#4a9ae0" stroke-width="13"/>`],
  bucket: ["Bucket", 118, 170, 4, 5, () => `<path d="M-128,-172 H128 L98,0 H-98Z" fill="#e0444a" ${btO()}/>${[-78, -26, 26, 78].map(x => `<path d="M${x - 13},-170 H${x + 13} L${(x + 9) * .8},-2 H${(x - 9) * .8}Z" fill="#fff"/>`).join("")}<path d="M-128,-172 H128 L98,0 H-98Z" fill="none" ${btO()}/>`],
  shell: ["Giant clam", 150, 70, 4, 4, () => `<path d="M-166,-74 Q-150,10 0,10 Q150,10 166,-74 Q140,-52 112,-74 Q84,-50 56,-74 Q28,-50 0,-74 Q-28,-50 -56,-74 Q-84,-50 -112,-74 Q-140,-52 -166,-74Z" fill="#ffb8d0" ${btO()}/><path d="M-100,-52 Q-70,-10 -20,4 M-50,-52 Q-36,-16 -10,4 M50,-52 Q36,-16 10,4 M100,-52 Q70,-10 20,4" fill="none" stroke="#e88ab0" stroke-width="5"/>`],
  bath: ["Bathful", 168, 118, 5, 7, () => `<path d="M-150,-8 l-14,20 M150,-8 l14,20" ${btO(15)}/><path d="M-196,-120 H196 Q190,0 120,0 H-120 Q-190,0 -196,-120Z" fill="#fff" ${btO()}/><path d="M-208,-120 H208" ${btO(19)}/><path d="M-208,-120 H208" ${btO(10, "#e8eef6")}/>`],
};
const chDrip = (c, w, more = "") => `<path d="M${-w},8 Q${-w * .8},-34 0,-40 Q${w * .8},-34 ${w},8 q-4,34 -16,30 q-12,-4 -12,-26 q-14,-4 -18,12 q-2,44 -17,42 q-13,-4 -11,-44 q-12,-8 -20,4 q-2,26 -15,24 q-13,-4 -10,-30 q-14,-6 -20,8 q-6,18 -16,8Z" fill="${c}" ${btO(5, shade(c, .5))}/><path d="M${-w * .5},-18 Q${-w * .2},-28 ${w * .1},-26" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".6"/>${more}`;
const CH_SAUCE = {
  none: ["Nothing", () => "", "NOM!"], ketchup: ["Ketchup", w => chDrip("#e0342c", w), "SAUCY!"], mayo: ["Mayonnaise", w => chDrip("#fff6d8", w), "CREAMY!"], curry: ["Curry sauce", w => chDrip("#c8922a", w, bits(4, i => `<circle cx="${-w * .5 + i * w * .33}" cy="${-8 - i % 2 * 12}" r="5" fill="#5aa83a"/>`)), "SPICY!"],
  gravy: ["Gravy", w => chDrip("#6a3a1c", w), "GRAVY-TASTIC!"], peas: ["Mushy peas", w => chDrip("#7ac83a", w, bits(9, i => `<circle cx="${-w * .7 + i * w * .17}" cy="${-14 + i % 3 * 11}" r="9" fill="#a0dc5a" ${btO(3, "#4a8a1c")}/>`)), "MUSHY!"], cheese: ["Melted cheese", w => chDrip("#ffb52a", w), "STRETCHY!"],
  choc: ["Chocolate", w => chDrip("#5a2f1a", w, bits(7, i => `<rect x="${-w * .6 + i * w * .19}" y="${-20 + i % 3 * 8}" width="13" height="5" rx="2" fill="${RAINBOW[i % 6]}" transform="rotate(${i * 40} ${-w * .6 + i * w * .19} -14)"/>`)), "WAIT, WHAT?"], ink: ["Octopus ink", w => chDrip("#3a2a6a", w), "INKY!"], rainbow: ["Rainbow", w => RAINBOW.map((c, i) => `<path d="M${-w + i * 5},${8 - i * 3} Q${-w * .7},${-40 + i * 5} 0,${-44 + i * 8} Q${w * .7},${-40 + i * 5} ${w - i * 5},${8 - i * 3}" fill="none" stroke="${c}" stroke-width="10" stroke-linecap="round"/>`).join(""), "MAGIC!"],
};
// Extras: drawn at (0, 0), each in a place of its own on the pile (across, down from the top of it, as parts of its width).
const CH_EXTRA = {
  salt: ["Salt", () => bits(24, i => `<rect x="${-104 + srnd(i + 5) * 208}" y="${-20 + srnd(i + 55) * 84}" width="6" height="6" fill="#fff" stroke="#8a94a8" stroke-width="1.500"/>`), [0, 0], "🧂"], vinegar: ["Vinegar", () => bits(10, i => `<path transform="translate(${-90 + srnd(i + 15) * 180} ${srnd(i + 75) * 70})" d="M0,-10 Q9,4 0,8 Q-9,4 0,-10Z" fill="#b8763a" ${btO(2)}/>`), [0, 0], "🏺"],
  scraps: ["Crispy bits", () => bits(9, i => `<path transform="translate(${-88 + i * 22} ${i % 3 * 13}) rotate(${i * 50})" d="M-11,-5 L0,-11 L11,-3 L7,9 L-7,8Z" fill="#e0a03a" ${btO(3, "#8a5a1c")}/>`), [0, .2], "✨"],
  egg: ["Pickled egg", () => `<ellipse rx="27" ry="35" fill="#fff8e8" ${btO()}/><path d="M-12,-14 q4,-10 12,-11" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/><circle cx="-8" cy="0" r="3.500" fill="#2a2550"/><circle cx="9" cy="0" r="3.500" fill="#2a2550"/><path d="M-7,11 q8,8 15,0" fill="none" ${btO(3)}/>`, [-.62, -.1]],
  gherkin: ["Gherkin", () => `<g transform="rotate(24)"><rect x="-17" y="-50" width="34" height="100" rx="17" fill="#6aa83a" ${btO()}/>${bits(6, i => `<circle cx="${i % 2 * 14 - 7}" cy="${-34 + i * 13}" r="4" fill="#4a7a22"/>`)}</g>`, [.7, -.25]],
  beans: ["Beans", () => bits(11, i => `<ellipse transform="translate(${-50 + i * 10} ${i % 3 * 12 - 6}) rotate(${i * 37})" rx="12" ry="8" fill="#f0803a" ${btO(3, "#a83a1c")}/>`), [.18, .32]],
  sausage: ["Battered sausage", () => `<path d="M0,26 V74" ${btO(11, "#8a5a2a")}/><path d="M-23,-34 Q-24,-68 0,-68 Q24,-68 23,-34 Q30,-4 20,26 Q0,42 -21,26 Q-30,0 -23,-34Z" fill="#e8a040" ${btO()}/><path d="M-8,-48 q-7,24 0,46" fill="none" stroke="#ffd48a" stroke-width="7" stroke-linecap="round"/>`, [.36, -.42]],
  lemon: ["Lemon", () => `<path d="M-34,0 A34,34 0 0 1 34,0Z" fill="#ffe04a" ${btO()}/><path d="M-24,-4 A24,24 0 0 1 24,-4Z" fill="#fff6a8"/><path d="M0,-4 V-27 M0,-4 L-17,-19 M0,-4 L17,-19" stroke="#ffe04a" stroke-width="4"/>`, [-.34, .12]],
  weed: ["Seaweed", () => `<path d="M-16,20 q-18,-24 0,-44 t0,-42 M4,20 q18,-28 0,-52 t4,-46 M20,20 q20,-18 8,-36" fill="none" ${btO(17)}/><path d="M-16,20 q-18,-24 0,-44 t0,-42 M4,20 q18,-28 0,-52 t4,-46 M20,20 q20,-18 8,-36" fill="none" stroke="#3aa86a" stroke-width="9" stroke-linecap="round"/>`, [-.1, -.35]],
  flag: ["A little flag", () => `<path d="M0,30 V-74" ${btO(8, "#8a5a2a")}/><path d="M2,-74 L52,-58 L2,-40Z" fill="#e0444a" ${btO(4)}/><circle cx="18" cy="-57" r="6" fill="#fff"/>`, [.06, -.6]],
};
const CH_FORK = { wood: ["Wooden fork", () => `<path d="M0,64 V-8 M-13,-46 V-20 Q-13,-6 0,-6 Q13,-6 13,-20 V-46" fill="none" ${btO(18, "#8a5a2a")}/><path d="M0,64 V-8 M-13,-46 V-20 Q-13,-6 0,-6 Q13,-6 13,-20 V-46" fill="none" stroke="#e8bc7a" stroke-width="9" stroke-linecap="round"/>`], trident: ["Trident", () => `<path d="M0,84 V-60 M-26,-56 V-30 Q-26,-12 0,-12 Q26,-12 26,-30 V-56" fill="none" ${btO(17)}/><path d="M0,84 V-60 M-26,-56 V-30 Q-26,-12 0,-12 Q26,-12 26,-30 V-56" fill="none" stroke="#ffcf3a" stroke-width="8" stroke-linecap="round"/><path d="M0,-82 l-12,26 h24Z M-26,-76 l-10,24 h20Z M26,-76 l-10,24 h20Z" fill="#ffcf3a" ${btO(4)}/>`], spoon: ["Giant spoon", () => `<path d="M0,74 V-14" ${btO(18)}/><path d="M0,74 V-14" stroke="#c9d0dc" stroke-width="9" stroke-linecap="round"/><ellipse cy="-40" rx="28" ry="36" fill="#dde3ec" ${btO()}/><path d="M-10,-54 q4,-10 12,-10" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`], none: ["Fingers", () => ""] };
const chCup = (c, more = "") => `<path d="M-30,-86 H30 L23,0 H-23Z" fill="${c}" ${btO()}/>${more}`;
const CH_DRINK = { none: ["No drink", () => ""], lemonade: ["Lemonade", () => chCup("#ffe98a", `<path d="M6,-86 L18,-126 H38" fill="none" ${btO(12)}/><path d="M6,-86 L18,-126 H38" fill="none" stroke="#ff5a7a" stroke-width="6"/><circle cx="-8" cy="-50" r="5" fill="#fff"/><circle cx="9" cy="-30" r="4" fill="#fff"/><circle cx="-4" cy="-18" r="4" fill="#fff"/>`)], tea: ["Cup of tea", () => `<path d="M30,-46 q30,0 26,20 q-6,18 -32,14" fill="none" ${btO(9)}/><path d="M-36,-56 H36 Q36,0 0,0 Q-36,0 -36,-56Z" fill="#fff" ${btO()}/><ellipse cy="-55" rx="30" ry="8" fill="#b8763a"/><path class="fsstink" d="M-8,-70 q-10,-12 0,-24 M12,-70 q-10,-12 0,-24" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`], sea: ["Sea water", () => chCup("#6ac8f0", `<path transform="translate(-2 -40)" d="M-14,0 L-24,-9 V9Z M-16,0 Q0,-14 17,0 Q0,14 -16,0Z" fill="#ff9a3c" ${btO(3)}/>`)], shake: ["Milkshake", () => chCup("#ffb8d8", `<path d="M-34,-86 Q-34,-112 -10,-108 Q0,-130 14,-110 Q36,-110 34,-86Z" fill="#fff" ${btO()}/><circle cy="-126" r="9" fill="#e0342c" ${btO(3)}/>`)] };
const CH_ROWS = { size: ["How many chips?", CH_SIZE], cut: ["What sort?", CH_CUT], sauce: ["Sauce", CH_SAUCE], extras: ["Extras: have as many as you like", CH_EXTRA], fork: ["Eat them with", CH_FORK], drink: ["Something to drink?", CH_DRINK] }, CH_ODD = new Set("smiley bath shell choc ink rainbow trident sea".split(" "));
save.chips = { ...CH_START, ...save.chips }; for (const k in CH_ROWS) if (k !== "extras" && !CH_ROWS[k][1][save.chips[k]]) save.chips[k] = CH_START[k]; save.chips.extras = Array.isArray(save.chips.extras) ? save.chips.extras.filter(e => CH_EXTRA[e]) : [];

// A portion, standing on (0, 0). The chips are a group of their own, so they can be bitten away.
function chipsArt(C) {
  const [, w, h, rows, , box] = CH_SIZE[C.size], top = -h - rows * 24 + 4, wide = r => w * (1 - r / (rows + .6)) + 10;
  const pile = Array.from({ length: rows }, (_, r) => rows - 1 - r).map(r => { const n = Math.max(2, Math.round(wide(r) / 15)); return bits(n, i => `<g transform="translate(${(-wide(r) + wide(r) * 2 * (i + .5) / n).toFixed(0)} ${(-h - r * 24 + 14).toFixed(0)}) rotate(${(srnd(i * 5 + r * 31 + 2) * 110 - 55).toFixed(0)})">${CH_CUT[C.cut][1](i + r)}</g>`); }).join("");
  const id = "ch" + ++fsIds, rim = -h + (C.size === "shell" ? 24 : 6);
  return `<clipPath id="${id}"><rect x="-400" y="-900" width="800" height="${900 + rim}"/></clipPath><g class="chpile"><g clip-path="url(#${id})">${pile}</g><g transform="translate(0 ${top + 30})">${CH_SAUCE[C.sauce][1](Math.max(62, w * .62))}${C.extras.map(e => `<g transform="translate(${(CH_EXTRA[e][2][0] * w * .9).toFixed(0)} ${(CH_EXTRA[e][2][1] * 90 + 18).toFixed(0)})${e === "salt" || e === "vinegar" ? ` scale(${(w / 130).toFixed(2)} 1)` : ""}">${CH_EXTRA[e][1]()}</g>`).join("")}</g></g>${box()}`;
}
const chServer = () => { const f = save.fishes.at(-1)?.pick || save.fish; return `<g transform="translate(690 236) scale(${f.kind === "whale" || f.kind === "eel" ? .46 : .56})"><g class="fsswim">${fishArt({ ...FS_START, ...f, hat: "chef", extra: "none", size: "normal" })}</g></g>`; };
function chScene() {
  const C = save.chips, eat = chEats(), x = eat ? 440 : 330;
  return `<svg viewBox="0 0 860 480" width="100%" height="100%"><rect width="860" height="480" fill="#7ad4ea"/>${bits(60, i => `<rect x="${(i % 12) * 73}" y="${(i / 12 | 0) * 73}" width="69" height="69" rx="5" fill="${(i + (i / 12 | 0)) % 2 ? "#e8f8fc" : "#c8ecf6"}"/>`)}
    <rect x="505" y="22" width="330" height="112" rx="14" fill="#1f3a5a" ${btO(6, "#6a4a2a")}/><text x="670" y="58" text-anchor="middle" font-size="24" font-weight="900" fill="#ffd23f">CHIPS FRIED FRESH</text><text x="670" y="88" text-anchor="middle" font-size="19" font-weight="700" fill="#fff">No fish are ever cooked here.</text><text x="670" y="114" text-anchor="middle" font-size="19" font-weight="700" fill="#8adcf4">They're the staff.</text>
    ${chServer()}<rect y="386" width="860" height="94" fill="#2a8ac8"/><path d="M0,384 H860" ${btO(20)}/><path d="M0,384 H860" stroke="#f6ead0" stroke-width="12"/><path d="M0,440 q30,-22 60,0 ${bits(14, () => "t60,0")}" fill="none" stroke="#fff" stroke-width="8" opacity=".6"/>
    <g transform="translate(${x} 380)" id="chtray">${chipsArt(C)}</g><g transform="translate(${x + 232} 376)">${CH_DRINK[C.drink][1]()}</g><g transform="translate(${x + 300} 330) rotate(14)">${CH_FORK[C.fork][1]()}</g></svg>${eat ? eaterHTML(eaterOf()) : ""}<div id="chfx"></div>`;
}
const chTab = () => area === "Fish" ? AREAS.Fish.tabs[tab] : "", chOn = () => ["chips", "cheat"].includes(chTab()), chEats = () => chTab() === "cheat";
let chTimers = [], chBusy = false; const chSoon = (ms, f) => chTimers.push(setTimeout(f, ms));
function chStop() { chTimers.forEach(clearTimeout); chTimers = []; chBusy = false; }
function drawChippy() { chStop(); $("nametag").textContent = "Your chips"; $("fishpad").innerHTML = chScene(); }

// Eating: the pile goes down in bites, from the top, and then a happy word.
function chFx(html, ms) { const el = document.createElement("div"); el.innerHTML = html; $("chfx")?.append(el); chSoon(ms, () => el.remove()); }
function chEat() {
  if (chBusy || !chEats()) return; chBusy = true;
  const E = eaterOf(), C = save.chips, [, w, h, rows, n] = CH_SIZE[C.size], [mx, my] = mouthOf(E), pile = $("chtray").querySelector(".chpile"), top = -h - rows * 24 - 110, words = [CH_SAUCE[C.sauce][2], "CRUNCH!", C.extras.includes("vinegar") ? "TANGY!" : "MUNCH!", C.extras.includes("salt") ? "SALTY!" : "CHOMP!", "MORE!", "GULP!", "STILL GOING!"];
  const chew = c => { const el = $("fishpad").querySelector(".chewer"); if (el) { el.classList.remove("chew", "happy"); void el.offsetWidth; el.classList.add(c); } };
  for (let i = 0; i < n; i++) {
    chSoon(200 + i * 760, () => { const el = document.createElement("div"); el.className = "chfly"; el.innerHTML = `<svg viewBox="-40 -60 80 120" width="54" height="80">${CH_CUT[C.cut][1](i)}</svg>`; el.style.cssText = `left:${mx}px;top:${my - 30}px;--dx:${(440 - mx).toFixed(0)}px;--dy:${(380 - h - 60 - my).toFixed(0)}px`; $("chfx").append(el); chSoon(430, () => el.remove()); });
    chSoon(620 + i * 760, () => { pile.style.clipPath = `path("${biteShape(i + 1, n, -260, 260, top, -h + 30).map((p, j) => (j ? "L" : "M") + p.map(v => v.toFixed(0)).join(",")).join(" ")}Z")`; chompSound(i); chew("chew"); chFx(`<b class="nom" style="left:${mx + 30}px;top:${Math.max(60, my - 110 - i % 2 * 16)}px">${words[i]}</b>`, 700); });
  }
  const end = 620 + n * 760;
  chSoon(end, () => { pile.style.visibility = "hidden"; chew("happy"); tune([[523, .7], [659, .7], [784, 1.6]], .11, "sine", .08); chFx(`<b class="nom big" style="left:${Math.max(20, mx - 60)}px;top:${Math.max(70, my - 170)}px">${n > 5 ? "SO FULL!" : "ALL GONE!"}</b>`, 1700); toast(`🍟 ${E.one.name} ate ${C.size === "bath" ? "a whole bath of chips" : "every last chip"}!`, 2200); });
  chSoon(end + 1900, () => { if (chEats()) drawChippy(); });
}
const chThumb = (k, v) => { const sv = (vb, a) => `<svg viewBox="${vb}">${a}</svg>`; return v === "none" ? (k === "fork" ? "🖐️" : "🚫") : k === "size" ? sv("-230 -290 460 320", chipsArt({ ...CH_START, sauce: "none", extras: [], size: v })) : k === "cut" ? sv("-60 -60 120 120", CH_CUT[v][1](0)) : k === "sauce" ? sv("-90 -56 180 120", CH_SAUCE[v][1](76)) : k === "extras" ? CH_EXTRA[v][3] || sv("-70 -84 140 150", CH_EXTRA[v][1]()) : k === "fork" ? sv("-64 -96 128 190", CH_FORK[v][1]()) : sv("-64 -140 128 150", CH_DRINK[v][1]()); };
const chPanel = () => `<div class="brow"><button class="big go btset" data-chgo>😋 Eat them!</button></div>` + Object.entries(CH_ROWS).map(([k, [t, V]]) => `<h3>${t}</h3><div class="strow">${Object.keys(V).map(v => btBtn(`data-ch="${k}:${v}"`, k === "extras" ? save.chips.extras.includes(v) : save.chips[k] === v, chThumb(k, v), V[v][0], CH_ODD.has(v))).join("")}</div>`).join("");
function chEatPanel() { const E = eaterOf(); return `<div class="brow"><button class="big go" data-cheat>🍟 Give them to ${E.one.name === "You" ? "you" : esc(E.one.name)}!</button></div>` + (anyoneMade() ? `<h3>Who's hungry?</h3>` + eaterCards(E) : `<div class="empty">Save somebody first, and they can have them. Until then they're for the person you're making.</div>`); }
function chippyClick(e) {
  const t = e.target.closest("button"), C = save.chips; if (!t) return; const d = t.dataset;
  if ("cheat" in d) return chEat(); if ("chgo" in d) { tab = Object.keys(AREAS.Fish.tabs).find(k => AREAS.Fish.tabs[k] === "cheat"); return render(); } if (d.eat) { if (!chBusy) { save.feed = d.eat; store(); render(); } return; }
  if (d.ch) { const [k, v] = d.ch.split(":"); if (k === "extras") C.extras = C.extras.includes(v) ? C.extras.filter(e => e !== v) : [...C.extras, v]; else C[k] = v; store(); render(); foAgain($("chtray").querySelector(".chpile"), "chhop"); chompSound(1); }
}
function chSurprise() { if (chBusy) return; const C = save.chips; for (const k in CH_ROWS) if (k !== "extras") C[k] = lbAny(Object.keys(CH_ROWS[k][1])); C.extras = Object.keys(CH_EXTRA).filter(() => Math.random() < .4); store(); render(); }
