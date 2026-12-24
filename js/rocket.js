// The Rocket Ship, area "Rocket" (tabs Rocket → rshape, Paint → rpaint, Crew → crew, Spacesuits → suits):
// customise the rocket, pick up to CREW_MAX saved characters (people, pets or trolls) to fly it, dress them in
// spacesuits, then blast off: a countdown, lift-off, a short flight through space, and an alien with a sign
// saying the rest is coming soon. body.atrocket hides Save, New and the gallery.
// save.rocket = { look: {nose, fins, win, body, trim, deco, flame}, crew: ["pid:…", …], suit: {"pid:…": {colour, helmet, pack}}, trips }
save.rocket = save.rocket || {};
save.rocket.look = { nose: "cone", fins: "classic", win: "round", body: "white", trim: "red", deco: "stripes", flame: "orange", ...save.rocket.look };
save.rocket.crew = save.rocket.crew || [];
save.rocket.suit = save.rocket.suit || {};
const CREW_MAX = 3;   // one for each window
const crew = () => save.rocket.crew.map(partnerOf).filter(Boolean);   // partnerOf and WED_KINDS: wedding.js

// --- The rocket. Drawn standing up in a 240 × 480 box, its middle at x = 120, the nozzle's bottom at y = 446. ----
const RCOL = { white: "#f4f4f6", silver: "#b8c0cc", red: "#e04848", orange: "#ff9a3c", yellow: "#ffd23f", green: "#3fae5a",
  teal: "#2ec4b6", blue: "#3f7be0", purple: "#8a4fd6", pink: "#ff8fb8", black: "#2c2c38" };
const RCOL_NAME = Object.fromEntries(Object.keys(RCOL).map(k => [k, k[0].toUpperCase() + k.slice(1)]));
const ROCKET = {
  nose: { cone: "Cone", round: "Dome", needle: "Needle", star: "Star tip" },
  fins: { classic: "Classic", swept: "Swept", round: "Round", big: "Giant" },
  win: { round: "Round", square: "Square", star: "Star", heart: "Heart" },
  body: RCOL_NAME, trim: RCOL_NAME,
  deco: { none: "Plain", stripes: "Stripes", checks: "Checks", stars: "Stars", spots: "Spots", flames: "Flames", bolt: "Lightning" },
  flame: { orange: "Fire", blue: "Blue", green: "Green", pink: "Pink", rainbow: "Rainbow" },
};
const RTAB = { nose: "Nose", fins: "Fins", win: "Windows", body: "Colour", trim: "Second colour", deco: "Pattern", flame: "Flames" };
const RLINE = `stroke="#2a2550" stroke-width="3" stroke-linejoin="round"`;
const RBODY = "M72,410 V170 Q72,124 120,108 Q168,124 168,170 V410 Q120,422 72,410Z";
const RNOSE = { cone: "M72,174 Q78,96 120,28 Q162,96 168,174 Q120,160 72,174Z", round: "M72,174 Q72,84 120,76 Q168,84 168,174 Q120,160 72,174Z" };
const RFIN = { classic: "M74,312 Q34,340 30,430 L74,404Z", swept: "M74,280 L22,446 L74,410Z", round: "M74,330 Q14,350 26,436 Q48,418 74,412Z", big: "M74,250 Q4,320 2,456 L74,408Z" };
const WIN_Y = [206, 272, 338], WIN_R = 24;
const FLAME_COL = { orange: ["#ff7a1a", "#ffd23f"], blue: ["#3f8cff", "#bfe6ff"], green: ["#2ecc5a", "#d4ff8a"], pink: ["#ff4f9a", "#ffd1e3"] };
function winPath(kind, cx, cy, r) {
  if (kind === "square") return `M${cx - r},${cy - r + 8} q0,-8 8,-8 h${2 * r - 16} q8,0 8,8 v${2 * r - 16} q0,8 -8,8 h${-(2 * r - 16)} q-8,0 -8,-8Z`;
  if (kind === "star") return "M" + Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 5 * i - Math.PI / 2, d = i % 2 ? r * .55 : r * 1.12;
    return `${(cx + Math.cos(a) * d).toFixed(1)},${(cy + Math.sin(a) * d + 2).toFixed(1)}`; }).join(" L") + "Z";
  if (kind === "heart") return `M${cx},${cy + r} C${cx - r * 1.6},${cy - r * .1} ${cx - r * .9},${cy - r * 1.3} ${cx},${cy - r * .45} C${cx + r * .9},${cy - r * 1.3} ${cx + r * 1.6},${cy - r * .1} ${cx},${cy + r}Z`;
  return `M${cx - r},${cy} a${r},${r} 0 1,0 ${2 * r},0 a${r},${r} 0 1,0 ${-2 * r},0Z`;
}
let rocketId = 0;
// opts.faces: the crew's faces to show in the windows (each an <svg> filling 0,0 to 1,1 of its window); opts.fire: flames on.
function rocketArt(L, opts = {}, viewBox = "0 0 240 480") {
  const id = "rk" + (++rocketId), c = RCOL[L.body] || RCOL.white, t = RCOL[L.trim] || RCOL.red;
  const side = s => s + `<g transform="translate(240 0) scale(-1 1)">${s}</g>`;
  const deco = {
    stripes: `<rect x="60" y="170" width="120" height="12" fill="${t}"/><rect x="60" y="370" width="120" height="16" fill="${t}"/><rect x="60" y="394" width="120" height="7" fill="${t}"/>`,
    checks: Array.from({ length: 24 }, (_, i) => (i % 12 + Math.floor(i / 12)) % 2 ? "" : `<rect x="${60 + (i % 12) * 10}" y="${372 + Math.floor(i / 12) * 12}" width="10" height="12" fill="${t}"/>`).join(""),
    stars: side([[84, 196], [86, 250], [82, 310], [88, 372], [100, 396]].map(([x, y], i) => star(x, y, i % 2 ? 6 : 8, t)).join("")),
    spots: side([[82, 190, 7], [90, 236, 5], [80, 290, 9], [88, 346, 6], [96, 392, 10]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${t}"/>`).join("")),
    flames: side(`<path d="M68,416 Q70,360 84,330 Q86,362 96,370 Q98,330 112,300 Q112,350 124,380 L124,416Z" fill="${t}"/><path d="M70,416 Q76,380 86,362 Q90,388 100,394 Q104,370 112,354 Q114,390 120,416Z" fill="#ffd23f"/>`),
    bolt: `<path d="M98,150 L80,268 L96,268 L78,402 L114,250 L98,250 L114,150Z" fill="${t}" stroke="#2a2550" stroke-width="2.5" stroke-linejoin="round"/>`,
  }[L.deco] || "";
  const nose = L.nose === "round" ? RNOSE.round : RNOSE.cone;
  const tip = L.nose === "needle" ? `<path d="M114,48 L120,-2 L126,48Z" fill="#dfe4ea" ${RLINE}/><circle cx="120" cy="-4" r="5" fill="${t}" ${RLINE}/>`
    : L.nose === "star" ? star(120, 22, 20, "#ffd23f", 'stroke="#c99a1f" stroke-width="3" stroke-linejoin="round"') : "";
  const fin = RFIN[L.fins] || RFIN.classic;
  const fl = L.flame === "rainbow" ? [`url(#${id}rb)`, "#fff3a0"] : FLAME_COL[L.flame] || FLAME_COL.orange;
  const faces = opts.faces || [];
  const windows = WIN_Y.map((y, i) => {
    const P = winPath(L.win, 120, y, WIN_R), F = winPath(L.win, 120, y, WIN_R + 6);
    const face = faces[i] ? `<g class="rfaces" clip-path="url(#${id}w${i})"><svg x="${120 - WIN_R - 4}" y="${y - WIN_R - 4}" width="${2 * WIN_R + 8}" height="${2 * WIN_R + 8}" viewBox="0 0 1 1" preserveAspectRatio="none">${faces[i]}</svg></g>` : "";
    return `<clipPath id="${id}w${i}"><path d="${P}"/></clipPath><path d="${F}" fill="#dfe4ea" ${RLINE}/><path d="${P}" fill="url(#${id}gl)"/>${face}
      <path d="${P}" fill="none" ${RLINE}/><path d="M${120 - WIN_R * .55},${y - WIN_R * .2} q4,-12 14,-15" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".8"/>`;
  }).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="100%" height="100%" overflow="visible">
    <defs><clipPath id="${id}b"><path d="${RBODY}"/></clipPath>
      <linearGradient id="${id}gl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#cfeeff"/><stop offset="1" stop-color="#5aa8dc"/></linearGradient>
      <linearGradient id="${id}rb" x1="0" y1="0" x2="0" y2="1">${RAINBOW.map((r, i) => `<stop offset="${i / 5}" stop-color="${r}"/>`).join("")}</linearGradient></defs>
    <g class="rfire"${opts.fire ? ' style="opacity:1"' : ""}><path d="M84,446 Q120,600 156,446Z" fill="${fl[0]}"/><path d="M96,446 Q120,540 144,446Z" fill="${fl[1]}"/><path d="M108,446 Q120,490 132,446Z" fill="#fff"/></g>
    ${side(`<path d="${fin}" fill="${t}" ${RLINE}/>`)}
    <path d="M90,412 L82,446 L158,446 L150,412Z" fill="#8d96a6" ${RLINE}/><path d="M86,430 h68" stroke="#6b7384" stroke-width="3"/>
    <path d="${RBODY}" fill="${c}"/><g clip-path="url(#${id}b)">${deco}
      <rect x="80" y="100" width="12" height="320" fill="#fff" opacity=".35"/><rect x="146" y="100" width="24" height="320" fill="#000" opacity=".12"/></g>
    <path d="${RBODY}" fill="none" ${RLINE}/>
    <path d="${nose}" fill="${t}" ${RLINE}/><path d="M90,150 Q96,110 112,80" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity=".45"/>${tip}
    ${windows}
    <path d="M114,370 h12 v80 q-6,7 -12,0Z" fill="${t}" ${RLINE}/>
  </svg>`;
}

// --- Spacesuits. People get a suit, helmet and backpack laid into personArt's drawing (as wedArt does, wedding.js):
// the backpack after <defs>, the suit before the arms, sleeves before the hands, gloves after them, and the
// collar and helmet at the very end. Pets and trolls get a glass bubble round them.
const SUIT = {
  colour: { none: "Own clothes", white: "White", orange: "Orange", blue: "Blue", silver: "Silver", pink: "Pink", gold: "Gold", green: "Green", black: "Black" },
  helmet: { none: "No helmet", bubble: "Bubble", visor: "Gold visor", retro: "Retro" },
  pack: { none: "Nothing", tanks: "Air tanks", jets: "Jet pack" },
};
const SUIT_TAB = { colour: "Suit", helmet: "Helmet", pack: "Backpack" };
const SUIT_COL = { white: "#eef0f4", orange: "#ff8a3c", blue: "#4a86e8", silver: "#b8c0cc", pink: "#ff8fb8", gold: "#f2c84b", green: "#4fbf6a", black: "#3a3a48" };
const PET_SUIT = { helmet: { none: "No helmet", bubble: "Space bubble" } };
const suitOf = key => ({ colour: "white", helmet: "bubble", pack: "tanks", ...save.rocket.suit[key] });
function suitArt(pick, fit = {}, viewBox) {
  const q = { ...pick }, on = fit.colour && fit.colour !== "none";
  if (fit.helmet && fit.helmet !== "none") q.hat = "none";
  if (fit.pack && fit.pack !== "none") q.back = "none";
  if (fit.helmet && fit.helmet !== "none") q.hairfit = "space";
  if (fit.helmet === "visor") q.ears = false;   // a closed helmet covers them
  if (on) q.legs = "long";   // a skirt would stick out of it
  if (on) q.chest = q.greaves = q.weapon = q.cshield = "none";   // a spacesuit goes on instead of armour
  if (on || q.hat === "none" && fit.helmet && fit.helmet !== "none") q.helm = "none";
  let s = personArt(q, viewBox);
  const put = (at, add, before = true) => { const i = s.indexOf(at); if (i >= 0 && add) s = s.slice(0, before ? i : i + at.length) + add + s.slice(before ? i : i + at.length); };
  const c = SUIT_COL[fit.colour] || SUIT_COL.white, d = shade(c, .72), sl = `stroke="${d}" stroke-width="3" stroke-linejoin="round"`, metal = `fill="#dfe3ea" stroke="#7d8694" stroke-width="3"`;
  const pack = {
    tanks: both(`<rect x="150" y="300" width="60" height="190" rx="28" fill="#c9ced8" stroke="#7d8694" stroke-width="3"/><rect x="162" y="286" width="36" height="22" rx="6" fill="#ff8a3c" stroke="#7d8694" stroke-width="3"/><path d="M180,300 Q200,300 210,330" stroke="#7d8694" stroke-width="6" fill="none"/><rect x="158" y="360" width="44" height="10" fill="#ff8a3c"/>`),
    jets: both(`<path d="M120,470 Q144,570 168,470Z" fill="#ff9a3c"/><path d="M132,470 Q144,530 156,470Z" fill="#fde28a"/><path d="M160,350 L210,370" stroke="#7d8694" stroke-width="12"/><rect x="112" y="320" width="64" height="150" rx="22" fill="#b8c0cc" stroke="#7d8694" stroke-width="3"/><path d="M112,346 Q144,300 176,346Z" fill="#e04848" stroke="#7d8694" stroke-width="3"/><rect x="112" y="420" width="64" height="12" fill="#e04848"/>`),
  }[fit.pack] || "";
  const suit = on ? both(`<rect x="226" y="488" width="72" height="168" rx="30" fill="${c}" ${sl}/><rect x="236" y="566" width="52" height="20" rx="8" fill="${shade(c, .86)}"/>`) +
    both(`<path d="M220,690 L224,628 Q262,618 302,628 L306,690Z" ${metal}/><rect x="218" y="680" width="90" height="10" rx="4" fill="#7d8694"/>`) +
    `<rect x="222" y="484" width="156" height="60" rx="24" fill="${c}" ${sl}/>
     <path d="M196,380 Q196,338 238,332 L362,332 Q404,338 404,380 L398,514 L202,514Z" fill="${c}" ${sl}/>
     <rect x="204" y="490" width="192" height="18" rx="6" fill="${shade(c, .8)}" ${sl}/>
     <rect x="258" y="388" width="84" height="62" rx="10" fill="#2c3550" stroke="#1b2138" stroke-width="3"/><rect x="268" y="398" width="38" height="24" rx="4" fill="#4ee6c5"/>
     <path d="M272,412 l6,-6 6,8 6,-10 6,6" stroke="#1b6b5c" stroke-width="2.5" fill="none"/>
     <circle cx="324" cy="404" r="6" fill="#ff5c5c"/><circle cx="324" cy="424" r="6" fill="#ffd23f"/><circle cx="278" cy="436" r="5" fill="#4fbf6a"/><circle cx="296" cy="436" r="5" fill="#7ab8ff"/>
     <circle cx="236" cy="384" r="16" fill="#3f7be0" stroke="#fff" stroke-width="3"/>${star(236, 385, 9, "#fff")}` : "";
  const sleeves = on ? both(`<path d="M224,364 L198,480" stroke="${d}" stroke-width="62" stroke-linecap="round"/><path d="M224,364 L198,480" stroke="${c}" stroke-width="56" stroke-linecap="round"/><path d="M184,470 L214,476" stroke="${shade(c, .8)}" stroke-width="10" stroke-linecap="round"/>`) : "";
  const gloves = on ? both(`<circle cx="197" cy="502" r="27" ${metal}/><path d="M184,494 q12,-8 26,0" stroke="#fff" stroke-width="4" fill="none" opacity=".7"/>`) : "";
  const glass = `<circle cx="300" cy="200" r="158" fill="#bfe6ff" fill-opacity=".16" stroke="#e8f6ff" stroke-width="7"/><circle cx="300" cy="200" r="161" fill="none" stroke="#7d8694" stroke-width="2.5" opacity=".7"/>
    <path d="M186,124 A132,132 0 0 1 296,64" stroke="#fff" stroke-width="13" stroke-linecap="round" fill="none" opacity=".75"/><circle cx="184" cy="164" r="8" fill="#fff" opacity=".8"/>`;
  const collar = `<ellipse cx="300" cy="350" rx="104" ry="22" fill="#c9ced8" stroke="#7d8694" stroke-width="4"/><path d="M214,346 q86,20 172,0" stroke="#fff" stroke-width="4" fill="none" opacity=".6"/>`;
  const helmet = {
    bubble: glass + collar,
    retro: `<path d="M300,44 V8" stroke="#7d8694" stroke-width="6"/><circle cx="300" cy="4" r="12" fill="#ff5c5c" stroke="#2a2550" stroke-width="3"/>` + glass + collar +
      [140, 460].map(x => `<circle cx="${x}" cy="206" r="14" fill="#ffd23f" stroke="#2a2550" stroke-width="3"/>`).join(""),
    visor: `<path d="M142,200 a158,158 0 1,0 316,0 a158,158 0 1,0 -316,0Z M184,222 a116,104 0 1,1 232,0 a116,104 0 1,1 -232,0Z" fill-rule="evenodd" fill="#eef0f4" stroke="#7d8694" stroke-width="4"/>
      <ellipse cx="300" cy="222" rx="116" ry="104" fill="#ffcf4a" fill-opacity=".3" stroke="#c99a1f" stroke-width="6"/>
      <path d="M212,186 A96,86 0 0 1 280,128" stroke="#fff" stroke-width="10" stroke-linecap="round" fill="none" opacity=".7"/>
      <rect x="270" y="48" width="60" height="16" rx="8" fill="#3f7be0"/>` + collar,
  }[fit.helmet] || "";
  put("</defs>", pack, false);
  put('<path d="M224,364 L198,492"', suit);
  put('<circle cx="197" cy="500" r="25"', sleeves);
  put('<rect x="280" y="296" width="40" height="56"', gloves);
  put('<g class="pfront">', helmet);
  return s;
}
// A pet's or troll's picture (any html holding its one <svg>) inside a space bubble.
function bubbleUp(k, pick, fit, html) {
  if (fit.helmet !== "bubble") return html;
  let g;
  if (k === "petid") g = `<circle cx="100" cy="104" r="96" fill="#bfe6ff" fill-opacity=".18" stroke="#e8f6ff" stroke-width="4"/><circle cx="100" cy="104" r="98" fill="none" stroke="#7d8694" stroke-width="1.5" opacity=".7"/>
    <path d="M30,74 A74,74 0 0 1 86,24" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity=".75"/><ellipse cx="100" cy="194" rx="64" ry="9" fill="#c9ced8" stroke="#7d8694" stroke-width="3"/>`;
  else {
    const [bw, bh] = M_BODY[pick.mbody] || M_BODY.A, top = M_GROUND - (M_LEGH[pick.mlegs] || 120) + 22 - bh - 70;
    const ry = (M_GROUND - top) / 2 + 12, cy = (M_GROUND + top) / 2, rx = Math.max(bw / 2 + 80, 160);
    g = `<ellipse cx="${M_MID}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#bfe6ff" fill-opacity=".16" stroke="#e8f6ff" stroke-width="8"/>
      <path d="M${M_MID - rx * .8},${cy - ry * .4} A${rx * .9},${ry * .9} 0 0 1 ${M_MID - rx * .2},${cy - ry * .88}" stroke="#fff" stroke-width="14" stroke-linecap="round" fill="none" opacity=".7"/>
      <ellipse cx="${M_MID}" cy="${M_GROUND + 6}" rx="${rx * .75}" ry="18" fill="#c9ced8" stroke="#7d8694" stroke-width="4"/>`;
  }
  const i = html.lastIndexOf("</svg>");
  return html.slice(0, i) + g + html.slice(i);
}
// A crew member's face for a window: an <svg> showing their head (in its helmet) or the whole pet or troll.
function faceOf({ k, one }) {
  const fit = k === "pid" ? suitOf(`pid:${one.id}`) : { helmet: "bubble", ...save.rocket.suit[`${k}:${one.id}`] };
  if (k === "pid") return suitArt(one.pick, fit, "130 30 340 340").replace(/<svg([^>]*)>/, (m, a) => `<svg${a.replace(/\s(width|height|style)="[^"]*"/g, "")} width="1" height="1">`);
  if (k === "petid") return bubbleUp(k, one.pick, fit, animalArt(one.pick.pet, one.pick.pcolour)).replace(/<svg([^>]*)>/, (m, a) => `<svg${a.replace(/\s(width|height|style)="[^"]*"/g, "")} width="1" height="1">`);
  const [, bh] = M_BODY[one.pick.mbody] || M_BODY.A, top = M_GROUND - (M_LEGH[one.pick.mlegs] || 120) + 22 - bh;
  return monsterArt(one.pick).replace(/<svg([^>]*)>/, (m, a) => `<svg${a.replace(/\s(width|height|style|viewBox)="[^"]*"/g, "")} viewBox="${M_MID - bh * .75} ${top - 40} ${bh * 1.5} ${bh * 1.5}" width="1" height="1">`);
}

// --- The launch pad (the stage, 560 × 480): an evening sky, a red launch tower, the rocket in the middle and the
// crew standing on the pad in front, at CREW_X, feet at CREW_FEET. ------------------------------------------------
const ROCKET_ART = (() => {
  const twinkle = bits(30, i => `<circle cx="${(rnd(i) * 560).toFixed(0)}" cy="${(rnd(i + 7) * 200).toFixed(0)}" r="${(1 + rnd(i + 3) * 1.6).toFixed(1)}" fill="#fff" opacity="${(.4 + rnd(i + 5) * .6).toFixed(2)}"/>`);
  const lattice = bits(9, i => `<path d="M436,${96 + i * 38} L472,${134 + i * 38} M472,${96 + i * 38} L436,${134 + i * 38}" stroke="#a82e2e" stroke-width="4"/>`);
  return `<defs><linearGradient id="padsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#16124a"/><stop offset=".6" stop-color="#5a3a9a"/><stop offset="1" stop-color="#ff9a6a"/></linearGradient></defs>
    <rect width="560" height="480" fill="url(#padsky)"/>${twinkle}<circle cx="110" cy="70" r="26" fill="#fff6d6"/>
    <path d="M0,380 Q90,330 180,366 Q260,330 340,362 Q450,322 560,370 V480 H0Z" fill="#3a2a6a"/>
    <path d="M0,404 Q120,380 240,398 Q380,376 560,400 V480 H0Z" fill="#2a1f52"/>
    <rect x="436" y="90" width="36" height="348" fill="none" stroke="#e04848" stroke-width="6"/>${lattice}
    <path d="M436,170 H396 M436,300 H396" stroke="#e04848" stroke-width="6"/><circle cx="454" cy="84" r="7" fill="#ff5c5c"/><circle cx="454" cy="84" r="14" fill="#ff5c5c" opacity=".3"/>
    <rect x="0" y="436" width="560" height="44" fill="#6b7384"/><rect x="0" y="436" width="560" height="8" fill="#8d96a6"/>
    ${bits(12, i => `<path d="M${i * 50 - 10},480 l26,-26 h20 l-26,26Z" fill="#ffd23f"/>`)}<rect x="198" y="430" width="220" height="12" rx="4" fill="#4a5162" stroke="#2a2550" stroke-width="3"/>`;
})();
const ROCKET_BG = `url('data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 480" width="560" height="480">${ROCKET_ART}</svg>`)}') center / cover no-repeat`;
const SHIP = [214, 84, .78];   // where the rocket stands on the pad: left, top, scale
const CREW_X = [66, 488, 168], CREW_FEET = 456;
function crewHTML({ k, one }, i) {
  const x = CREW_X[i], key = `${k}:${one.id}`;
  if (k === "pid") return `<div class="crew" style="left:${x - 108}px;top:${CREW_FEET - 248}px;width:216px;height:259px;--dx:${308 - x}px">` +
    `<div style="width:600px;height:720px;transform:scale(.36);transform-origin:0 0">${suitArt(one.pick, suitOf(key))}</div></div>`;
  const z = k === "petid" ? .38 : .34, fit = { helmet: "bubble", ...save.rocket.suit[key] }, inner = bubbleUp(k, one.pick, fit, k === "petid" ? petStage(one.pick) : monsterStage(one.pick));
  const flip = k === "petid" && x > 308 ? "transform:scaleX(-1);transform-origin:200px 0;" : "";
  return `<div class="crew" style="left:${x - 200 * z}px;top:${CREW_FEET - 690 * z}px;width:${400 * z}px;height:${720 * z}px;--dx:${308 - x}px">` +
    `<div style="position:absolute;width:400px;height:720px;transform:scale(${z});transform-origin:0 0"><div style="position:absolute;inset:0;${flip}">${inner}</div></div></div>`;
}
function drawRocket() {
  const C = crew();
  $("stage").style.background = ROCKET_BG;
  $("nametag").textContent = C.length ? "🚀 " + C.map(c => c.one.name).join(", ") : "🚀 Rocket Ship";
  const [x, y, z] = SHIP;
  $("rocketpad").className = "";
  $("rocketpad").innerHTML = `<div id="rship" style="left:${x}px;top:${y}px;width:${240 * z}px;height:${480 * z}px">${rocketArt(save.rocket.look, { faces: C.map(faceOf) })}</div>` +
    C.map(crewHTML).join("") + `<div id="rfx"></div>`;
}

// --- Blast off! A countdown while the crew climb aboard, lift-off with smoke, then the flight through space and
// the alien with its sign. Everything runs on CSS delays from the moment .launch goes on; rocketTimers switch scenes.
let rocketTimers = [];
function stopRocket() { rocketTimers.forEach(clearTimeout); rocketTimers = []; const pad = $("rocketpad"); if (pad) { pad.classList.remove("launch"); $("rspace")?.remove(); } }
function blastOff() {
  const C = crew(); if (!C.length) return toast("Pick who's flying in the Crew tab first");
  stopRocket(); draw();
  const pad = $("rocketpad"); void pad.offsetWidth; pad.classList.add("launch");
  const smoke = bits(16, i => `<i class="rsmoke" style="left:${(190 + rnd(i) * 180).toFixed(0)}px;--sx:${((rnd(i + 2) - .5) * 260).toFixed(0)}px;animation-delay:${(2.1 + rnd(i + 5) * 1.4).toFixed(2)}s"></i>`);
  $("rfx").innerHTML = [3, 2, 1].map((n, i) => `<div class="rcount" style="animation-delay:${i * .8}s">${n}</div>`).join("") + `<div class="rcount go" style="animation-delay:2.4s">Blast off!</div>` + smoke;
  save.rocket.trips = (save.rocket.trips || 0) + 1; store();
  [0, 800, 1600].forEach(ms => rocketTimers.push(setTimeout(() => tune([[880, 1]], .18, "square", .05), ms)));
  rocketTimers.push(setTimeout(roar, 2300), setTimeout(() => toSpace(C), 4700));
}
const ALIEN_ART = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 340" width="100%" height="100%" overflow="visible">
  <path d="M96,246 Q58,180 64,104" stroke="#5cc95c" stroke-width="16" stroke-linecap="round" fill="none"/><path d="M164,246 Q202,180 196,104" stroke="#5cc95c" stroke-width="16" stroke-linecap="round" fill="none"/>
  <g class="rsign"><rect x="14" y="8" width="232" height="100" rx="12" fill="#f4d9a8" stroke="#8a5a36" stroke-width="6"/><path d="M24,30 h212 M24,62 h212" stroke="#e8c690" stroke-width="3"/>
    <text x="130" y="50" text-anchor="middle" font-size="34" font-weight="900" fill="#e04848" font-family="Segoe UI, sans-serif" letter-spacing="2">WELCOME</text>
    <text x="130" y="94" text-anchor="middle" font-size="31" font-weight="900" fill="#3f7be0" font-family="Segoe UI, sans-serif" letter-spacing="1">TO SPACE!</text></g>
  <circle cx="64" cy="106" r="14" fill="#7be07b" stroke="#2a2550" stroke-width="4"/><circle cx="196" cy="106" r="14" fill="#7be07b" stroke="#2a2550" stroke-width="4"/>
  <ellipse cx="130" cy="292" rx="120" ry="30" fill="#b8c0cc" stroke="#2a2550" stroke-width="4"/>${[40, 85, 130, 175, 220].map((x, i) => `<circle cx="${x}" cy="${296 + (i % 2) * 4}" r="7" fill="${["#ffd23f", "#ff5c8a", "#4ee6c5"][i % 3]}" class="rblink" style="animation-delay:${i * .2}s"/>`).join("")}
  <ellipse cx="130" cy="262" rx="46" ry="34" fill="#7be07b" stroke="#2a2550" stroke-width="4"/>
  <path d="M106,150 L84,116" stroke="#2a2550" stroke-width="5"/><circle cx="82" cy="112" r="9" fill="#ff8fb8" stroke="#2a2550" stroke-width="3"/>
  <path d="M154,150 L176,116" stroke="#2a2550" stroke-width="5"/><circle cx="178" cy="112" r="9" fill="#ff8fb8" stroke="#2a2550" stroke-width="3"/>
  <ellipse cx="130" cy="196" rx="74" ry="58" fill="#7be07b" stroke="#2a2550" stroke-width="4"/><ellipse cx="96" cy="166" rx="16" ry="10" fill="#fff" opacity=".4"/>
  ${[[100, 192, 15], [130, 176, 18], [160, 192, 15]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="#2a2550" stroke-width="3"/><circle cx="${x + 3}" cy="${y + 2}" r="${r * .5}" fill="#1d1b26"/><circle cx="${x + 6}" cy="${y - 2}" r="${r * .18}" fill="#fff"/>`).join("")}
  <path d="M108,222 Q130,240 152,222" stroke="#2a2550" stroke-width="5" stroke-linecap="round" fill="none"/>
</svg>`;
const PLANET_ART = {
  ringed: `<svg viewBox="0 0 200 140" width="100%" height="100%"><ellipse cx="100" cy="70" rx="96" ry="22" fill="none" stroke="#ffd9a0" stroke-width="10"/><circle cx="100" cy="70" r="48" fill="#a78bfa" stroke="#2a2550" stroke-width="4"/>
    <path d="M58,58 q42,-14 84,0 M56,80 q44,14 88,0" stroke="#8a6ae0" stroke-width="8" fill="none"/><path d="M4,70 A96,22 0 0 0 196,70" fill="none" stroke="#ffd9a0" stroke-width="10"/></svg>`,
  red: `<svg viewBox="0 0 120 120" width="100%" height="100%"><circle cx="60" cy="60" r="54" fill="#e2603a" stroke="#2a2550" stroke-width="4"/><circle cx="40" cy="46" r="10" fill="#b8462a"/><circle cx="76" cy="74" r="14" fill="#b8462a"/><circle cx="72" cy="34" r="6" fill="#b8462a"/></svg>`,
  moon: `<svg viewBox="0 0 120 120" width="100%" height="100%"><circle cx="60" cy="60" r="54" fill="#d8dce6" stroke="#2a2550" stroke-width="4"/><circle cx="42" cy="50" r="12" fill="#b8c0cc"/><circle cx="78" cy="70" r="9" fill="#b8c0cc"/><circle cx="56" cy="88" r="6" fill="#b8c0cc"/></svg>`,
};
function toSpace(C) {
  const space = document.createElement("div");
  space.id = "rspace";
  space.innerHTML = `<div class="rstars s1"></div><div class="rstars s2"></div><div class="rstars s3"></div>
    <div class="rplanet p1">${PLANET_ART.ringed}</div><div class="rplanet p2">${PLANET_ART.red}</div><div class="rplanet p3">${PLANET_ART.moon}</div>
    ${bits(8, i => `<i class="rline" style="top:${(10 + rnd(i) * 80).toFixed(1)}%;animation-delay:${(rnd(i + 3) * 1.2).toFixed(2)}s"></i>`)}
    <div class="rfly"><div class="rflyin">${rocketArt(save.rocket.look, { faces: C.map(faceOf), fire: true })}</div></div>
    <div class="ralien">${ALIEN_ART}</div><div class="rsay">Hello, Earthlings! Come and visit!</div>
    <button class="big go rhome" data-rland>🪐 Explore space</button><button class="big rhome rhome2" data-rhome>🌍 Fly home</button>`;
  $("rocketpad").append(space);
  rocketTimers.push(setTimeout(() => tune([[523, 1], [784, 1], [659, 1], [1047, 2]], .2, "sine", .07), 5300));
}
$("rocketpad").addEventListener("click", e => { if (e.target.closest("[data-rhome]")) { stopRocket(); draw(); } else if (e.target.closest("[data-rland]")) land(); });
// The engines: a rumble of noise that swells and fades.
function roar() {
  if (location.search.includes("check")) return;
  try {
    const ac = spellSound.ac = spellSound.ac || new AudioContext(), n = ac.sampleRate * 3, buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime;
    src.buffer = buf; f.type = "lowpass"; f.frequency.value = 500; src.connect(f); f.connect(g); g.connect(ac.destination);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.25, t + .4); g.gain.linearRampToValueAtTime(0, t + 3); src.start(t);
  } catch (e) {}
}

// --- The panels. Every tab has the Blast off! button on top. ------------------------------------------------------
const blastButton = () => { const C = crew();
  return `<div class="brow"><button class="big go${C.length ? "" : " off"}" data-blast>🚀 Blast off!</button></div>` +
    (C.length ? "" : `<p class="ptip">Pick who's flying in the Crew tab, then blast off!</p>`); };
const RVIEW = { nose: "30 -14 180 200", fins: "-6 236 252 240", win: "60 160 120 220", body: "-10 -10 260 480", trim: "-10 -10 260 480", deco: "50 140 140 290", flame: "40 380 160 200" };
const rocketRows = parts => parts.map(part => `<h3>${RTAB[part]}</h3><div class="opts">` + Object.entries(ROCKET[part]).map(([v, name]) =>
  `<button class="opt${save.rocket.look[part] === v ? " on" : ""}" data-rk="${part}|${v}" title="${name}"><span class="pthumb rthumb">${rocketArt({ ...save.rocket.look, [part]: v }, { fire: part === "flame" }, RVIEW[part])}</span></button>`).join("") + `</div>`).join("");
const rshapePanel = () => blastButton() + rocketRows(["nose", "fins", "win"]);
const rpaintPanel = () => blastButton() + rocketRows(["body", "trim", "deco", "flame"]);
function crewPanel() {
  const chosen = save.rocket.crew;
  const cards = (list, k, word) => list.map(s => { const key = `${k}:${s.id}`, n = chosen.indexOf(key);
    return `<button class="card${n >= 0 ? " on" : ""}" data-crew="${key}">${cardPic(word, s.pick)}<div class="nm">${esc(s.name)}</div>${n >= 0 ? `<span class="wnum">${n + 1}</span>` : ""}</button>`; }).join("");
  const part = (title, k) => { const [word, list] = WED_KINDS[k]; return list().length ? `<h3>${title}</h3><div class="gallery">${cards(list(), k, word)}</div>` : ""; };
  if (!(save.people.length + save.pets.length + save.monsters.length)) return `<div class="empty">Save some people, pets or trolls first, then come back and fly them to space!</div>`;
  const trips = save.rocket.trips || 0;
  return blastButton() + `<p class="ptip">Who's going to space? Tap up to ${CREW_MAX}, one for each window.${trips ? ` Trips to space so far: ${trips}.` : ""}</p>` +
    part("People", "pid") + part("Pets", "petid") + part("Trolls", "monid");
}
const SUIT_VIEW = { colour: "110 300 380 400", helmet: "120 -10 360 380", pack: "70 250 460 360" };
function suitsPanel() {
  const C = crew();
  if (!C.length) return `<div class="empty">Pick who's flying in the Crew tab first.</div>`;
  return blastButton() + `<p class="ptip">Get suited up for space!</p>` + C.map(({ k, one }) => {
    const key = `${k}:${one.id}`;
    if (k !== "pid") { const fit = { helmet: "bubble", ...save.rocket.suit[key] };
      return `<h3>${esc(one.name)}</h3><div class="wfitrow"><span>Helmet</span><div class="wopts">` + Object.entries(PET_SUIT.helmet).map(([v, name]) =>
        `<button class="opt${fit.helmet === v ? " on" : ""}" data-suit="${key}|helmet|${v}" title="${name}"><span class="pthumb wpet">${bubbleUp(k, one.pick, { helmet: v }, k === "petid" ? petMini(one.pick) : monsterMini(one.pick))}</span></button>`).join("") + `</div></div>`; }
    const fit = suitOf(key);
    return `<h3>${esc(one.name)}</h3>` + Object.keys(SUIT).map(part => `<div class="wfitrow"><span>${SUIT_TAB[part]}</span><div class="wopts">` +
      Object.entries(SUIT[part]).map(([v, name]) => `<button class="opt${fit[part] === v ? " on" : ""}" data-suit="${key}|${part}|${v}" title="${name}"><span class="pthumb">${suitArt(one.pick, { ...fit, [part]: v }, SUIT_VIEW[part]).replace('width="600" height="720" style="position:absolute;left:0;top:0;overflow:visible"', 'width="100%" height="100%"')}</span></button>`).join("") + `</div></div>`).join("");
  }).join("");
}
function rocketClick(e) {
  const r = e.target.closest("[data-rk]"), c = e.target.closest("[data-crew]"), s = e.target.closest("[data-suit]"), b = e.target.closest("[data-blast]");
  if (r) { const [part, v] = r.dataset.rk.split("|"); save.rocket.look[part] = v; }
  else if (c) { const P = save.rocket.crew, key = c.dataset.crew, i = P.indexOf(key);
    if (i >= 0) P.splice(i, 1); else { P.push(key); if (P.length > CREW_MAX) P.shift(); } }   // tap again to leave; a fourth replaces the first
  else if (s) { const [key, part, v] = s.dataset.suit.split("|"); save.rocket.suit[key] = { ...save.rocket.suit[key], [part]: v }; }
  else if (b) { blastOff(); return true; }
  else return true;
  store(); render(); return true;
}
// Surprise: a random rocket, a random crew if there isn't one, and random spacesuits.
function rocketSurprise() {
  const any = o => { const v = Object.keys(o); return v[Math.floor(Math.random() * v.length)]; };
  for (const part in ROCKET) save.rocket.look[part] = any(ROCKET[part]);
  while (save.rocket.look.trim === save.rocket.look.body) save.rocket.look.trim = any(RCOL);
  if (!crew().length) { const all = SUIT_KINDS.flatMap(k => WED_KINDS[k][1]().map(s => `${k}:${s.id}`)).sort(() => Math.random() - .5);
    save.rocket.crew = all.slice(0, CREW_MAX); }
  for (const key of save.rocket.crew) save.rocket.suit[key] = key.startsWith("pid:") ? { colour: any(SUIT.colour), helmet: any(SUIT.helmet), pack: any(SUIT.pack) } : { helmet: "bubble" };
  for (const key of save.rocket.crew) if (save.rocket.suit[key].colour === "none") save.rocket.suit[key].colour = "white";
  store(); render();
}
