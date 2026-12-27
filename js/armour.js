// Armour and medieval weapons, worn by a person (person.js calls these as it draws). Same 600 x 720 board.
// The slots, in options.js: helm, chest, greaves (leg armour), weapon (the hand on the left of the picture), cshield
// (the hand on the right, instead of whatever `held` is), metalc (the metal) and trimc (cloth, plumes and shields).
// They belong to the Castle (castle.js), but a person keeps them everywhere, like their clothes.
const METAL = { steel: "#b9c2ce", gold: "#e8b931", bronze: "#c27a3a", black: "#454859", blue: "#5b8fe0", red: "#cf4a4a", green: "#4da864", purple: "#8f62d0", white: "#eef1f6" };
const TRIM = { red: "#d23b3b", blue: "#2f62cf", green: "#2f8f4c", yellow: "#f2c230", purple: "#7a3fc4", orange: "#ec7f2c", black: "#2c2b38", white: "#f4f2ea" };
// The colours of Dragon Scale armour: [scales, belly].
const SCALES = { red: ["#c63a2c", "#f0b64a"], orange: ["#e0742a", "#ffe0a0"], gold: ["#dba622", "#fff0c0"], green: ["#2f9a52", "#f0d060"], blue: ["#2f6fd0", "#bfe4ff"], purple: ["#7a42c0", "#f0b8ff"], black: ["#3a3a4a", "#d24a3a"], white: ["#dfe6f2", "#9ac8f0"] };
// Which armour hides a piece of clothing. Choosing clothes in another building takes that armour off, so you can see
// what you picked (game.js's pick and Surprise me!), and the option buttons leave it off too (personThumb).
const HEADS = ["helm", "topper"], BODY = ["chest", "suit"], LEGS = ["greaves", "suit"];   // and costumes (costumes.js) hide things too
const ARMOUR_COVERS = { shirt: BODY, shirtc: BODY, sleeves: BODY, belt: BODY, legs: LEGS, pantsc: LEGS, shoes: LEGS, shoesc: LEGS, chest: ["suit"], greaves: ["suit"], helm: ["topper"], metalc: ["topper"], trimc: ["topper"],
  skin: HEADS, hat: HEADS, hair: HEADS, hairc: HEADS, eyes: HEADS, brows: HEADS, nose: HEADS, mouth: HEADS, extra: HEADS, held: ["cshield"], topper: ["helm"], suit: ["chest", "greaves"] };
const TOPPER_HIDES = { hat: () => true, helm: () => true, metalc: () => true, trimc: () => true, hair: t => COS_TOP[t][2] || COS_TOP[t][3]?.bald, hairc: t => COS_TOP[t][3]?.bald, eyes: t => t === "cowl", brows: t => t === "cowl", extra: t => t === "cowl", skin: t => t === "cowl" };   // which of them a topper really hides
const SUIT_SHOWS = { legs: 1, pantsc: 1, shoes: 1, shoesc: 1, sleeves: 1 };   // what still shows round an apron, a coat or a life jacket
const suitHides = (s, k) => !(k in SUIT_SHOWS && (COS_SUIT[s][2]?.over && s !== "mermaid" || s.startsWith("apron"))) && !(["shoes", "shoesc"].includes(k) && ["tux", "whitesuit", "sparkle", "robe", "sailor", "chefcoat"].includes(s));
const EYES_HIDDEN = ["mask", "visor", "sunglasses", "goggles"];   // Extras that cover the eyes: they come off too, or every choice of eyes would look the same
const armourOff = (p, k) => {
  for (const s of ARMOUR_COVERS[k] || []) if (wears(p, s) && !(s === "topper" && !TOPPER_HIDES[k]?.(p.topper)) && !(s === "suit" && !suitHides(p.suit, k))) p[s] = "none";
  if (k === "eyes" && EYES_HIDDEN.includes(p.extra)) p.extra = "none";
  return p;
};
// Somebody bald who picks a colour of hair in the Wizard's Tower gets some hair, or nothing would change.
const hairFor = (p, k) => { if (k === "hairc" && area === "Wizard" && p.hair === "none") p.hair = "crop"; return p; };
const wears = (p, k) => p[k] && p[k] !== "none";

// What personArt puts on, and when: legs (over the shoes), body (over the shirt), arms, hand (a glove, drawn for the
// left of the picture), head (over the face and ears), then weapon and shield in front of everything.
function armourArt(p, id) {
  const M = METAL[p.metalc] || METAL.steel, D = shade(M, .68), L = shade(M, 1.45), T = TRIM[p.trimc] || TRIM.red, TD = shade(T, .7);
  const o = (c = D, w = 4) => `stroke="${shade(c, .7)}" stroke-width="${w}" stroke-linejoin="round"`;
  const LE = "#8a5a34", LED = "#5e3b20", [SC, BELLY] = SCALES[p.scalec] || SCALES.red, SCD = shade(SC, .62);
  const rings = `<pattern id="${id}ml" width="16" height="14" patternUnits="userSpaceOnUse"><rect width="16" height="14" fill="${shade(M, .78)}"/><path d="M0,4 a8,8 0 0 0 16,0 M-8,11 a8,8 0 0 0 16,0 a8,8 0 0 0 16,0" fill="none" stroke="${L}" stroke-width="2.6"/></pattern>`;
  const scales = `<pattern id="${id}sc" width="28" height="26" patternUnits="userSpaceOnUse"><rect width="28" height="26" fill="${SCD}"/><path d="M0,0 Q0,14 14,18 Q28,14 28,0Z M-14,13 Q-14,27 0,31 Q14,27 14,13Z M14,13 Q14,27 28,31 Q42,27 42,13Z" fill="${SC}" stroke="${SCD}" stroke-width="2.5"/><path d="M8,4 Q10,11 14,13 M22,17 Q24,24 28,26" stroke="${shade(SC, 1.5)}" stroke-width="2.5" fill="none"/></pattern>`;
  const mail = `url(#${id}ml)`, scale = `url(#${id}sc)`;
  const defs = p.chest === "mail" || p.greaves === "mail" || p.helm === "coif" || p.chest === "crusader" ? rings : "";
  const TORSO = "M202,374 Q202,342 236,338 L364,338 Q398,342 398,374 L392,512 L208,512Z";

  const legs = !wears(p, "greaves") ? "" : limb("pleg", {
    plate: `<path d="M230,512 H296 V572 Q263,584 230,572Z" fill="${M}" ${o()}/><path d="M232,598 H294 L292,664 H236Z" fill="${M}" ${o()}/><path d="M263,600 V662" stroke="${L}" stroke-width="5"/>
      <ellipse cx="263" cy="586" rx="35" ry="20" fill="${L}" ${o()}/><circle cx="263" cy="586" r="7" fill="${T}"/><path d="M300,690 L300,668 Q298,650 264,650 Q228,652 220,676 L220,690Z" fill="${M}" ${o()}/><path d="M236,668 Q262,656 290,666 M228,680 H298" stroke="${D}" stroke-width="3" fill="none"/>`,
    mail: `<path d="M230,506 H296 V652 H230Z" fill="${mail}" ${o()}/><path d="M300,690 L300,668 Q298,650 264,650 Q228,652 220,676 L220,690Z" fill="${M}" ${o()}/>`,
    leather: `<path d="M232,590 H294 L292,668 H236Z" fill="${LE}" ${o(LE)}/><path d="M234,606 H293 M235,630 H293 M236,652 H292" stroke="${LED}" stroke-width="6"/><ellipse cx="263" cy="584" rx="32" ry="17" fill="${LE}" ${o(LE)}/><circle cx="263" cy="584" r="5" fill="#e8b931"/>`,
  }[p.greaves] || "");

  // The skirt of plates, straps or cloth under the breastplate.
  const body = !wears(p, "chest") ? "" : {
    mail: `<path d="M202,374 Q202,342 236,338 L364,338 Q398,342 398,374 L396,560 Q300,580 204,560Z" fill="${mail}" ${o()}/><rect x="204" y="484" width="192" height="20" rx="5" fill="${LED}"/><rect x="284" y="480" width="32" height="28" rx="5" fill="none" stroke="#e8b931" stroke-width="5"/>`,
    plate: `<path d="M212,500 H388 L400,566 Q300,588 200,566Z" fill="${D}" ${o()}/>${[0, 1, 2, 3].map(i => `<path d="M${206 + i * 48},506 h44 l${2 - i},58 h-46Z" fill="${M}" ${o()}/>`).join("")}
      <path d="${TORSO}" fill="${M}" ${o()}/><path d="M300,350 V506" stroke="${D}" stroke-width="4"/><path d="M222,366 Q250,440 296,452 M378,366 Q350,440 304,452" stroke="${D}" stroke-width="4" fill="none"/>
      <path d="M232,360 Q248,352 270,352 L262,420 Q238,400 232,360Z" fill="${L}" opacity=".8"/><path d="M244,338 Q300,372 356,338 L356,350 Q300,386 244,350Z" fill="${T}" ${o(T, 3)}/><rect x="206" y="490" width="188" height="18" rx="6" fill="${T}" ${o(T, 3)}/><circle cx="300" cy="499" r="11" fill="#f2c84b" stroke="#a87a12" stroke-width="3"/>`,
    leather: `<path d="M206,500 H394 L398,548 Q300,566 202,548Z" fill="${LED}"/>${[0, 1, 2, 3, 4].map(i => `<path d="M${206 + i * 38},506 h34 v50 q-17,12 -34,0Z" fill="${LE}" ${o(LE)}/>`).join("")}
      <path d="${TORSO}" fill="${LE}" ${o(LE)}/><path d="M222,350 L380,500 M378,350 L220,500" stroke="${LED}" stroke-width="14"/><circle cx="300" cy="425" r="25" fill="${M}" ${o()}/><circle cx="300" cy="425" r="11" fill="${T}"/>${[[214, 400], [386, 400], [220, 450], [380, 450]].map(([x, y]) => `<circle cx="${x + (x < 300 ? 12 : -12)}" cy="${y}" r="6" fill="${M}"/>`).join("")}`,
    crusader: `<path d="M202,374 Q202,342 236,338 L364,338 Q398,342 398,374 L396,566 Q300,584 204,566Z" fill="${mail}" ${o()}/><path d="M232,340 H368 L380,598 Q300,620 220,598Z" fill="${T}" ${o(T)}/>
      <path d="M288,376 H312 V408 H344 V432 H312 V474 H288 V432 H256 V408 H288Z" fill="${p.trimc === "white" ? "#d23b3b" : "#fff8e8"}"/><rect x="218" y="490" width="164" height="18" rx="5" fill="${LED}"/><rect x="286" y="486" width="28" height="26" rx="5" fill="none" stroke="#e8b931" stroke-width="5"/>`,
    royal: `<path d="M206,498 H394 L412,588 Q300,612 188,588Z" fill="${T}" ${o(T)}/><path d="M192,574 Q300,600 408,574 L412,590 Q300,614 188,590Z" fill="#f2c84b"/><path d="${TORSO}" fill="${M}" ${o()}/>
      <path d="M232,344 H368 L300,470Z" fill="${T}" ${o(T, 3)}/><path d="M236,342 L300,462 L364,342" stroke="#f2c84b" stroke-width="8" fill="none"/><path d="M270,372 L274,396 H326 L330,372 L314,384 L300,364 L286,384Z" fill="#f2c84b" stroke="#a87a12" stroke-width="3"/><rect x="206" y="488" width="188" height="20" rx="6" fill="#f2c84b" stroke="#a87a12" stroke-width="3"/><circle cx="300" cy="498" r="9" fill="${T}"/>`,
    dragon: `<path d="M206,500 H394 L406,572 Q300,596 194,572Z" fill="${scale}" ${o(SC)}/><path d="${TORSO}" fill="${scale}" ${o(SC)}/><path d="M262,344 H338 L326,506 H274Z" fill="${BELLY}" stroke="${shade(BELLY, .65)}" stroke-width="3"/><path d="M266,378 H334 M269,410 H331 M271,442 H329 M273,474 H327" stroke="${shade(BELLY, .78)}" stroke-width="4"/><path d="M204,494 H396" stroke="${SCD}" stroke-width="12"/><path d="M286,486 L300,520 L314,486Z" fill="#fff6dc" stroke="#a8701c" stroke-width="3"/>`,
  }[p.chest] || "";

  const arm = (c, e = "198,480", line = D) => `<path d="M224,364 L${e}" stroke="${line}" stroke-width="60" stroke-linecap="round"/><path d="M224,364 L${e}" stroke="${c}" stroke-width="53" stroke-linecap="round"/>`;
  const pad = (c, edge) => `<path d="M178,384 Q170,330 222,326 Q262,326 262,362 Q232,400 178,384Z" fill="${c}" ${o(c)}/><path d="M180,376 Q226,388 258,356" stroke="${edge}" stroke-width="8" fill="none"/>`;
  const arms = !wears(p, "chest") ? "" : limb("parm", {
    mail: arm(mail, "206,444"), crusader: arm(mail), leather: pad(LE, LED) + `<path d="M207,446 L199,484" stroke="${LE}" stroke-width="56"/>`,
    plate: arm(M) + `<ellipse cx="211" cy="424" rx="31" ry="18" fill="${L}" ${o()} transform="rotate(12 211 424)"/>` + pad(M, T),
    royal: arm(M) + `<ellipse cx="211" cy="424" rx="31" ry="18" fill="#f2c84b" ${o("#f2c84b")} transform="rotate(12 211 424)"/>` + pad(T, "#f2c84b"),
    dragon: arm(scale, "198,480", SCD) + pad(SC, BELLY) + `<path d="M184,340 L164,298 L206,326Z M214,326 L216,282 L240,328Z" fill="#fff6dc" stroke="#a8701c" stroke-width="3" stroke-linejoin="round"/>`,
  }[p.chest] || "");
  const glove = { plate: M, royal: "#f2c84b", mail: LE, crusader: LE, leather: LE, dragon: SC }[p.chest];
  const hand = glove ? `<circle cx="197" cy="500" r="27" fill="${glove}" ${o(glove)}/><path d="M176,486 Q197,474 219,488" stroke="${shade(glove, .65)}" stroke-width="5" fill="none"/>` : "";

  // Weapons are drawn for the hand at 405, 500, then flipped to the other hand.
  const W = "#7a4d2a", grip = (y1, y2, w = 13) => `<path d="M405,${y1} V${y2}" stroke="#3f2614" stroke-width="${w + 5}" stroke-linecap="round"/><path d="M405,${y1} V${y2}" stroke="${W}" stroke-width="${w}" stroke-linecap="round"/>`;
  const blade = (top, w, c = M) => `<path d="M${405 - w},478 L${405 - w},${top + 34} L405,${top} L${405 + w},${top + 34} L${405 + w},478Z" fill="${c}" ${o(c, 3)}/><path d="M405,${top + 24} V470" stroke="${shade(c, 1.6)}" stroke-width="${w * .5}"/>`;
  const hilt = (w, c = "#e8b931") => `<rect x="${405 - w}" y="474" width="${w * 2}" height="15" rx="6" fill="${c}" ${o(c, 3)}/><rect x="397" y="488" width="16" height="40" rx="6" fill="#4a2d18"/><circle cx="405" cy="534" r="11" fill="${c}" ${o(c, 3)}/>`;
  const turn = (deg, s) => `<g transform="rotate(${deg} 405 500)">${s}</g>`;
  const weapon = !wears(p, "weapon") ? "" : mirror({
    sword: turn(24, blade(256, 14) + hilt(36)),
    greatsword: turn(22, blade(160, 22) + hilt(52) + `<circle cx="405" cy="481" r="8" fill="${T}"/>`),
    axe: turn(20, grip(246, 590) + `<path d="M410,262 Q460,236 484,268 Q500,310 480,348 Q452,372 410,342 Q424,302 410,262Z" fill="${M}" ${o()}/><path d="M478,270 Q492,310 474,346" stroke="${L}" stroke-width="7" fill="none"/><path d="M400,276 L366,300 L400,328Z" fill="${M}" ${o()}/>`),
    mace: turn(22, grip(300, 560) + [0, 60, 120].map(a => `<rect x="395" y="222" width="20" height="104" rx="7" fill="${D}" ${o()} transform="rotate(${a} 405 274)"/>`).join("") + `<circle cx="405" cy="274" r="34" fill="${M}" ${o()}/><circle cx="394" cy="262" r="9" fill="${L}"/>`),
    hammer: turn(20, grip(240, 590) + `<path d="M352,236 H458 V300 H352Z" fill="${M}" ${o()}/><rect x="340" y="228" width="20" height="80" rx="6" fill="${L}" ${o()}/><rect x="450" y="228" width="20" height="80" rx="6" fill="${L}" ${o()}/><rect x="394" y="228" width="22" height="80" fill="${T}"/>`),
    spear: turn(14, grip(180, 680, 11) + `<path d="M405,86 L430,150 L412,190 H398 L380,150Z" fill="${M}" ${o()}/><path d="M405,104 V184" stroke="${L}" stroke-width="5"/><path d="M398,192 H412 L440,236 L412,226 L405,246 L396,226 L372,238Z" fill="${T}" ${o(T, 3)}/>`),
    flail: turn(26, grip(340, 560) + `<path d="M405,340 Q440,290 452,330" stroke="${D}" stroke-width="8" stroke-dasharray="9 5" fill="none"/>${[0, 45, 90, 135].map(a => `<path d="M446,320 H466 L456,${396 + 30}Z" fill="${D}" transform="rotate(${a} 456 372)"/><path d="M446,424 H466 L456,318Z" fill="${D}" transform="rotate(${a} 456 372)"/>`).join("")}<circle cx="456" cy="372" r="32" fill="${M}" ${o()}/><circle cx="446" cy="361" r="8" fill="${L}"/>`),
    bow: `<path d="M398,300 Q500,380 490,500 Q500,620 398,690" stroke="#3f2614" stroke-width="18" fill="none" stroke-linecap="round" transform="translate(-72 0)"/><path d="M398,300 Q500,380 490,500 Q500,620 398,690" stroke="${W}" stroke-width="11" fill="none" stroke-linecap="round" transform="translate(-72 0)"/><path d="M328,304 V686" stroke="#f4f2ea" stroke-width="3"/><path d="M320,500 H500" stroke="#c9a06a" stroke-width="7"/><path d="M522,500 L494,486 V514Z" fill="${M}" ${o()}/><path d="M318,500 l-16,-12 h20 l14,12 l-14,12 h-20Z" fill="${T}"/>`,
    // Prizes from quests (QUEST_PRIZES in options.js).
    smasher: turn(20, grip(330, 590, 17) + `<path d="M372,340 Q344,250 368,200 Q405,166 444,200 Q468,252 438,340 Q405,358 372,340Z" fill="#8b6a3c" stroke="#46301a" stroke-width="5"/><path d="M366,300 Q405,318 446,300 M362,246 Q405,264 450,246" stroke="#5cc46a" stroke-width="13" fill="none"/>${[[352, 224, -62], [458, 224, 62], [350, 282, -80], [460, 282, 80], [386, 186, -22], [426, 186, 22]].map(([x, y, a]) => `<path d="M${x - 10},${y + 10} L${x},${y - 24} L${x + 10},${y + 10}Z" fill="#fff6dc" stroke="#46301a" stroke-width="3" transform="rotate(${a} ${x} ${y})"/>`).join("")}`),
    candy: turn(20, ["#2a2550:30", "#fff:22"].map(s => { const [c, w] = s.split(":"); return `<path d="M405,478 V272 a36,36 0 0 1 72,0 v26" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`; }).join("") + `<path d="M405,478 V272 a36,36 0 0 1 72,0 v26" stroke="#e04848" stroke-width="22" fill="none" stroke-dasharray="13 13"/><path d="M397,470 V290" stroke="#fff" stroke-width="5" opacity=".6"/>` + hilt(40, "#3fae5a") + `<circle cx="405" cy="481" r="8" fill="#e04848"/>`),
    // The Magic Slayer: a wide star-metal blade with a split tip and glowing runes, and a guard like two wings.
    slayer: turn(24, `<path d="M377,470 L370,250 L386,176 L402,206 L424,136 L440,250 L433,470Z" fill="#5ce1ff" opacity=".3" stroke="#5ce1ff" stroke-width="18" stroke-linejoin="round"/><path d="M382,470 L376,252 L388,192 L403,222 L422,156 L434,252 L428,470Z" fill="#e9f2ff" stroke="#24385e" stroke-width="5" stroke-linejoin="round"/><path d="M405,232 L422,166 L431,253 L425,468 H405Z" fill="#a9bfe0"/><path d="M405,240 V466" stroke="#24385e" stroke-width="3"/><path d="M405,262 l11,14 l-11,14 l-11,-14Z M394,310 h22 M405,300 v30 M394,346 l11,12 l11,-12 M394,362 l11,12 l11,-12 M405,392 a11,11 0 1 0 .1,0 M405,428 l10,16 h-20Z" stroke="#16b8e8" stroke-width="5" fill="none" stroke-linejoin="round" stroke-linecap="round"/>` + hilt(30, "#24385e") + `<path d="M405,462 Q440,462 474,432 Q472,460 456,468 Q462,474 452,482 Q428,494 405,490 Q382,494 358,482 Q348,474 354,468 Q338,460 336,432 Q370,462 405,462Z" fill="#f2c230" stroke="#7a5608" stroke-width="4" stroke-linejoin="round"/><path d="M405,460 l14,16 l-14,16 l-14,-16Z" fill="#5ce1ff" stroke="#24385e" stroke-width="4" stroke-linejoin="round"/><path d="M402,468 l-5,8" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`),
    shadow: turn(24, `<path d="M380,480 L374,300 L398,330 L386,236 L405,180 L424,236 L412,330 L436,300 L430,480Z" fill="#b06aff" opacity=".35" stroke="#b06aff" stroke-width="16" stroke-linejoin="round"/><path d="M388,480 L382,318 L400,342 L392,240 L405,196 L418,240 L410,342 L428,318 L422,480Z" fill="#241538" stroke="#b06aff" stroke-width="4" stroke-linejoin="round"/><path d="M405,250 V466" stroke="#e2c6ff" stroke-width="5"/>` + hilt(44, "#5a3a8a") + `<circle cx="405" cy="481" r="10" fill="#ff4fd8"/>`),
  }[p.weapon] || "");

  const emblem = (x, y, k) => `<path d="M${x - 26 * k},${y + 16 * k} L${x - 30 * k},${y - 20 * k} L${x - 13 * k},${y - 4 * k} L${x},${y - 28 * k} L${x + 13 * k},${y - 4 * k} L${x + 30 * k},${y - 20 * k} L${x + 26 * k},${y + 16 * k}Z" fill="#f2c84b" stroke="#a87a12" stroke-width="3" stroke-linejoin="round"/>`;
  const shield = !wears(p, "cshield") ? "" : {
    round: `<circle cx="430" cy="476" r="76" fill="${W}" stroke="#3f2614" stroke-width="5"/><path d="M430,400 A76,76 0 0 1 506,476 H430Z M430,552 A76,76 0 0 1 354,476 H430Z" fill="${T}"/><circle cx="430" cy="476" r="73" fill="none" stroke="${M}" stroke-width="11"/><circle cx="430" cy="476" r="22" fill="${M}" ${o()}/>${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<circle cx="${(430 + Math.cos(a * Math.PI / 180) * 73).toFixed(0)}" cy="${(476 + Math.sin(a * Math.PI / 180) * 73).toFixed(0)}" r="4" fill="${D}"/>`).join("")}`,
    heater: `<path d="M352,396 Q430,376 508,396 L504,480 Q492,554 430,592 Q368,554 356,480Z" fill="${M}" ${o()}/><path d="M366,408 Q430,392 494,408 L490,478 Q480,540 430,574 Q380,540 370,478Z" fill="${T}" ${o(T, 3)}/>${emblem(430, 478, 1.1)}`,
    kite: `<path d="M430,370 Q504,372 506,440 Q496,560 430,648 Q364,560 354,440 Q356,372 430,370Z" fill="${M}" ${o()}/><path d="M430,384 Q490,386 492,442 Q484,546 430,624 Q376,546 368,442 Q370,386 430,384Z" fill="#f4f2ea"/><path d="M416,385 H444 V600 L430,624 L416,600Z M369,452 H491 L488,480 H372Z" fill="${T}"/><circle cx="430" cy="466" r="17" fill="${M}" ${o()}/>`,
    tower: `<path d="M360,372 Q430,354 500,372 V612 Q430,630 360,612Z" fill="${M}" ${o()}/><path d="M374,386 Q430,372 486,386 V600 Q430,614 374,600Z" fill="${T}" ${o(T, 3)}/><path d="M374,500 L430,444 L486,500 V540 L430,484 L374,540Z" fill="${M}"/>${emblem(430, 420, .7)}`,
  }[p.cshield] || "";

  const plume = `<path d="M300,96 C284,20 350,-24 420,14 C396,10 384,22 388,34 C412,30 438,52 432,86 C412,60 352,56 318,104Z" fill="${T}" ${o(T)}/><path d="M308,90 C310,40 350,16 384,22" stroke="${TD}" stroke-width="4" fill="none"/>`;
  const dome = "M184,228 C176,118 236,78 300,78 C364,78 424,118 416,228";
  const head = !wears(p, "helm") ? "" : {
    // Open at the front, with the visor pushed up: the face shows.
    knight: plume + `<path d="${dome} L420,318 Q392,340 372,326 Q390,262 378,196 Q300,150 222,196 Q210,262 228,326 Q208,340 180,318Z" fill="${M}" ${o()}/><path d="M196,190 Q204,108 300,104 Q396,108 404,190 Q300,132 196,190Z" fill="${L}" ${o()}/><path d="M236,158 L262,144 M286,138 H314 M338,144 L364,158" stroke="${D}" stroke-width="6" stroke-linecap="round"/><circle cx="196" cy="206" r="13" fill="#f2c84b" ${o("#f2c84b", 3)}/><circle cx="404" cy="206" r="13" fill="#f2c84b" ${o("#f2c84b", 3)}/>`,
    // All closed: only the eyes' slit and the breathing holes.
    great: `<path d="M182,120 Q300,64 418,120 L412,322 Q300,366 188,322Z" fill="${M}" ${o(undefined, 5)}/><path d="M182,120 Q300,64 418,120 Q300,150 182,120Z" fill="${L}" ${o()}/><path d="M206,212 H394 V234 H206Z" fill="#14131c"/>${p.skin === "alien" ? "" : `<circle cx="256" cy="223" r="6" fill="#fff"/><circle cx="344" cy="223" r="6" fill="#fff"/>`}<path d="M290,140 H310 V346 H290Z" fill="#f2c84b" stroke="#a87a12" stroke-width="3"/><path d="M206,204 H394 M206,242 H394" stroke="#f2c84b" stroke-width="7"/>${[[232, 272], [256, 272], [232, 296], [256, 296], [344, 272], [368, 272], [344, 296], [368, 296]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#14131c"/>`).join("")}`,
    barbute: `<path d="${dome} L412,318 Q372,350 326,338 L326,262 Q372,262 384,222 Q342,186 314,214 V258 H286 V214 Q258,186 216,222 Q228,262 274,262 L274,338 Q228,350 188,318Z" fill="${M}" fill-rule="evenodd" ${o()}/><path d="M300,80 V206" stroke="${T}" stroke-width="16"/><path d="M220,130 Q240,104 268,96" stroke="${L}" stroke-width="10" fill="none" stroke-linecap="round"/>`,
    horned: both(`<path d="M202,148 C138,140 112,82 136,28 C152,72 184,96 222,102Z" fill="#fff6dc" stroke="#b09a6a" stroke-width="4" stroke-linejoin="round"/>`) + `<path d="${dome} L408,236 Q372,196 318,200 L312,270 H288 L282,200 Q228,196 192,236Z" fill="${M}" ${o()}/><path d="M186,190 Q300,140 414,190" stroke="${T}" stroke-width="18" fill="none"/>${[216, 258, 300, 342, 384].map(x => `<circle cx="${x}" cy="${(166 + Math.abs(x - 300) * .16).toFixed(0)}" r="5" fill="#f2c84b"/>`).join("")}`,
    kinghelm: `<path d="${dome} L418,316 Q392,338 374,324 Q390,262 378,206 Q300,164 222,206 Q210,262 226,324 Q208,338 182,316Z" fill="${M}" ${o()}/><path d="M190,178 L180,92 L222,128 L250,66 L282,114 L300,48 L318,114 L350,66 L378,128 L420,92 L410,178 Q300,138 190,178Z" fill="#f2c84b" stroke="#a87a12" stroke-width="4" stroke-linejoin="round"/><circle cx="300" cy="132" r="12" fill="${T}" stroke="#a87a12" stroke-width="3"/><circle cx="240" cy="142" r="8" fill="#3f7be0"/><circle cx="360" cy="142" r="8" fill="#3f7be0"/>`,
    coif: `<path d="M182,236 C174,118 236,82 300,82 C364,82 426,118 418,236 L428,362 Q300,404 172,362 L182,236Z M300,142 C238,142 218,190 220,236 C222,292 252,324 300,324 C348,324 378,292 380,236 C382,190 362,142 300,142Z" fill="${mail}" fill-rule="evenodd" ${o()}/><path d="M188,178 Q300,122 412,178" stroke="${T}" stroke-width="12" fill="none"/>`,
  }[p.helm] || "";
  return { defs: defs + (p.chest === "dragon" ? scales : ""), legs, body, arms, hand, weapon, shield, head };
}
