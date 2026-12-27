// Drawing the person, in shapes rather than pictures, so anything can be added: crowns, wings, tails.
// Everything is drawn on a 600 x 720 board with the feet on the ground at y = 690 and the middle at x = 300,
// so the stage, the cards and the home all place a person the same way. personArt(p) gives an <svg>;
// with a viewBox it shows just part of the person (the option buttons use that).

// Colours for every choice that names one.
const PC = {
  skin: { 1: "#ffe0c2", 2: "#f6cfa5", 3: "#eab887", 4: "#d29a68", 5: "#b57a4c", 6: "#94603a", 7: "#744628", 8: "#55321c",
          alien: "#8fd36b", ice: "#a9dcf2", violet: "#b592e6", gold: "#f2c94c" },
  hair: { brown1: "#6b4226", black: "#26232a", blonde: "#f0cf6a", red: "#c8502e", brown2: "#8a5a33", tan: "#c49563", grey: "#9b9ea4",
          white: "#f1f1ee", blue: "#4a7fe0", purple: "#8a5cd6", green: "#3fae5a" },
  shirt: { red: "#e05252", blue: "#4a86e8", green: "#4caf63", yellow: "#f2c84b", navy: "#2f4170", pine: "#2e6e58", grey: "#8d939c",
           white: "#f4f4f0", purple: "#8a5cd6", orange: "#f08a3c", black: "#2c2e35" },
  pants: { blue1: "#4a78c2", navy: "#2c3e6b", tan: "#c9a77a", grey: "#7d838c", lightblue: "#8fb8e8", brown: "#7a5134", green: "#4f9a5a",
           red: "#c84848", pine: "#2f6b52", blue2: "#3a5fa8", white: "#f2f2ee", yellow: "#e8c547" },
  shoe: { black: "#2b2b30", brown1: "#7a4a2a", red: "#d64545", blue: "#3b6fd4", grey: "#8a8f99", tan: "#c9a06a", brown2: "#5a3a22" },
  magic: { red: "#e04848", blue: "#3f7be0", green: "#3fae5a", yellow: "#f2c84b", purple: "#8a4fd6", gold: "#e8b931", black: "#2a2a33", white: "#f4f4f0" },
  eye: { black: "#2b2b30", brown: "#7a4a24", blue: "#3b86d4", green: "#3fa34d", pine: "#1f6b4f" },
  belt: { brown: "#6b4426", black: "#24242a", gold: "#e2b33a", utility: "#e8b931" },
};
const RAINBOW = ["#e04848", "#f08a3c", "#f2c84b", "#4caf63", "#3f7be0", "#8a4fd6"];
// A darker (f < 1) or lighter (f > 1) version of a colour.
function shade(hex, f = .8) {
  const n = parseInt(hex.slice(1), 16);
  return "#" + [n >> 16, n >> 8 & 255, n & 255].map(x => Math.max(0, Math.min(255, Math.round(f < 1 ? x * f : x + (255 - x) * (f - 1))))).map(x => x.toString(16).padStart(2, "0")).join("");
}
const mirror = s => `<g transform="translate(600 0) scale(-1 1)">${s}</g>`;   // the same thing on the other side
const both = s => s + mirror(s);
const both400 = s => s + `<g transform="translate(400 0) scale(-1 1)">${s}</g>`;   // both sides on a 400-wide board (aliens, droids, the Space Beast)
// An arm or a leg on both sides, each a group of its own so it can turn at the shoulder or hip (oldninja.js; .r is the mirrored one).
const limb = (cls, s) => `<g class="${cls}">${s}</g>` + mirror(`<g class="${cls} r">${s}</g>`);
// Somebody drawn by personArt, with more put on them: add is {place: drawing}. personArt marks each place with <!--@place-->:
// behind (at the back of everything), clothes (over their own, under the arms), sleeves (over the arms, under the hands),
// gloves (over the hands), hat (on top, but behind a weapon or shield). Wedding clothes, spacesuits and the baker use it.
const DRESS_PLACES = ["behind", "clothes", "sleeves", "gloves", "hat"];
const dressUp = (art, add) => { for (const k in add) art = art.replace(`<!--@${k}-->`, () => add[k] || ""); return art; };
const star = (cx, cy, r, fill, extra = "") => `<polygon points="${Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 5 * i - Math.PI / 2, d = i % 2 ? r * .45 : r;
  return (cx + Math.cos(a) * d).toFixed(1) + "," + (cy + Math.sin(a) * d).toFixed(1); }).join(" ")}" fill="${fill}" ${extra}/>`;
const heart = (cx, cy, s, fill) => `<path d="M${cx},${cy + s * .9} C${cx - s * 1.4},${cy} ${cx - s},${cy - s} ${cx},${cy - s * .35} C${cx + s},${cy - s} ${cx + s * 1.4},${cy} ${cx},${cy + s * .9}Z" fill="${fill}"/>`;
let personId = 0;   // each drawing gets its own name for its rainbow, so many on one page don't mix up

// Hair: each style is drawn behind the head ("back", for long hair) and over it ("front").
const CAP = "M190,228 C186,140 236,96 300,96 C364,96 414,140 410,228 C404,196 392,172 370,164 C340,152 260,152 230,164 C208,172 196,196 190,228Z";
const HAIR = {
  crop: { front: CAP },
  side: { front: "M190,232 C184,140 236,94 302,94 C368,94 416,140 410,232 C404,190 390,166 360,158 C320,150 300,172 250,180 C222,186 200,202 190,232Z" },
  spiky: { front: "M190,226 L194,152 L172,134 L220,126 L212,90 L258,108 L272,66 L300,102 L330,66 L342,108 L388,90 L380,126 L428,134 L406,152 L410,226 C400,186 380,168 350,162 C320,158 280,158 250,162 C220,168 200,186 190,226Z" },
  long: { back: "M186,220 C184,120 240,86 300,86 C360,86 416,120 414,220 L424,430 Q392,452 362,424 L360,300 L240,300 L238,424 Q208,452 176,430Z",
          front: "M190,232 C184,140 236,94 302,94 C368,94 416,140 410,232 C404,190 390,166 360,158 C320,150 300,172 250,180 C222,186 200,202 190,232Z", ears: false },
  bob: { back: "M184,220 C182,118 240,88 300,88 C360,88 418,118 416,220 L418,322 Q402,344 380,334 L380,250 L220,250 L220,334 Q198,344 182,322Z",
         front: "M190,216 C188,134 238,96 300,96 C362,96 412,134 410,216 L410,176 C380,164 340,160 300,160 C260,160 220,164 190,176Z", ears: false },
  none: {},
  buzz: { front: "M194,212 C192,140 240,104 300,104 C360,104 408,140 406,212 C396,176 370,160 300,158 C230,160 204,176 194,212Z", fade: .8 },
  ponytail: { back: "M372,132 C452,118 478,196 458,292 C448,336 424,350 410,330 C434,268 426,206 382,192Z", front: CAP },
  quiff: { front: CAP + " M228,156 C214,92 282,48 354,68 C396,80 404,114 384,144 C362,122 322,120 300,142 C280,132 250,142 228,156Z" },
  bun: { back: "M300,46 a42,42 0 1,0 0.1,0Z", front: CAP },
  afro: { puffy: 1, back: "M300,40 a158,150 0 1,0 0.1,0Z", front: "M188,206 C184,130 236,92 300,92 C364,92 416,130 412,206 C380,172 340,162 300,162 C260,162 220,172 196,202Z", ears: false },
  bunches: { back: "M168,190 a46,46 0 1,0 0.1,0Z M432,190 a46,46 0 1,0 0.1,0Z", front: CAP, ties: true },
  mohawk: { front: "M274,162 L266,62 L288,80 L300,30 L312,80 L334,62 L326,162Z", shave: true },
  curly: { puffy: 1, curls: 1, back: [[196, 160], [404, 160], [186, 222], [414, 222], [196, 284], [404, 284], [216, 330], [384, 330]].map(([x, y]) => `M${x},${y - 44} a44,44 0 1,1 -0.1,0Z`).join(" ") + " M190,220 L410,220 L400,330 L200,330Z",
           front: [[214, 150], [250, 124], [300, 114], [350, 124], [386, 150]].map(([x, y]) => `M${x},${y - 36} a36,36 0 1,1 -0.1,0Z`).join(" ") + " " + CAP, ears: false },
  swept: { front: "M190,240 C184,140 236,94 302,94 C368,94 416,140 410,232 C404,200 392,176 372,166 C342,160 300,192 240,216 C220,224 200,236 190,240Z" },
};

// Where hair can still show under each hat, helmet or space helmet (the rest is squashed inside it). under(y, l, r) is
// everything below the rim, whose ends are l and r, with big hair bulging out again beneath it.
const under = (y, l = 196, r = 404) => `<path d="M${l},${y} H${r} Q${r + 56},${y} ${r + 60},${y + 80} V800 H${l - 60} V${y + 80} Q${l - 56},${y} ${l},${y}Z"/>`;
const below = y => `<rect x="184" y="${y}" width="232" height="500"/>`;   // only long hair, hanging out of a deep helmet
const DEEP = ["knight", "great", "barbute", "kinghelm", "coif"];
const HAIR_ROOM = { divehelm: `<path d="M204,222 a96,88 0 1 0 192,0 a96,88 0 1 0 -192,0Z"/>`, cap: under(168), beanie: under(184, 190, 410), wizard: under(150), tophat: under(134), hypno: under(172, 176, 424), chef: under(140), knight: below(312), great: below(318), barbute: below(312), kinghelm: below(310),
  horned: under(214, 192, 408), coif: "<path/>", space: `<circle cx="300" cy="200" r="154"/>` };
// The hair p shows: [its shapes, which HAIR_ROOM it is cut to].
function hairOf(p, helm) {
  const hat = helm ? p.helm : p.hairfit || p.hat, H = HAIR[p.hair] || {};
  if (DEEP.includes(hat) && p.hair !== "long") return [{ ears: H.ears }, ""];
  if ((hat === "party" || hat === "crown") && ["bun", "quiff", "mohawk", "spiky"].includes(p.hair)) return [p.hair === "mohawk" ? { shave: true } : { front: CAP }, ""];   // it sits where they stand up
  return [H, p.hair === "bunches" && !["space", "divehelm"].includes(hat) ? "" : HAIR_ROOM[hat] || ""];   // bunches hang beside a hat, clear of it
}

// Somebody, in whatever they wear in this part of the game (outfits.js's worn), with any costume over it (costumes.js).
function personArt(p, viewBox) {
  p = worn(p); const c = costumeOf(p);
  return c ? dressUp(personBody(c.q, viewBox), c.add) : personBody(p, viewBox);
}
function personBody(p, viewBox = "0 0 600 720") {
  const id = "p" + (++personId);
  const skin = PC.skin[p.skin] || PC.skin[1], skinD = shade(skin, .82), line = shade(skin, .58);
  const hair = p.hairc === "rainbow" ? `url(#${id}rb)` : PC.hair[p.hairc] || PC.hair.brown1;
  const hairD = p.hairc === "rainbow" ? "#5b3f8a" : shade(PC.hair[p.hairc] || PC.hair.brown1, .7);
  const shirt = PC.shirt[p.shirtc] || PC.shirt.red, shirtD = shade(shirt, .8);
  const pants = PC.pants[p.pantsc] || PC.pants.blue1, pantsD = shade(pants, .8);
  const shoe = PC.shoe[p.shoesc] || PC.shoe.black, magic = PC.magic[p.magicc] || PC.magic.red, magicD = shade(magic, .75);
  const out = (c, w = 5) => `stroke="${shade(c, .58)}" stroke-width="${w}" stroke-linejoin="round"`;
  const more = slot => MORE_CLOTHES[slot][p[slot]]?.({ m: magic, s: shoe, hair, skin }) || "";   // costumes.js
  const A = armourArt(p, id);   // armour and weapons (armour.js), each put on at its place below
  let s = `<defs>${A.defs}<linearGradient id="${id}rb" x1="0" y1="0" x2="1" y2="1">${RAINBOW.map((c, i) => `<stop offset="${i / 5}" stop-color="${c}"/>`).join("")}</linearGradient></defs><!--@behind-->`;

  // Behind everything: wings, cape, jetpack, backpack; then a tail.
  const back = {
    backpack: `<rect x="193" y="358" width="214" height="150" rx="26" fill="${magic}" ${out(magic)}/>`,
    cape: `<path d="M218,350 L382,350 L446,654 Q300,684 154,654Z" fill="${magic}" ${out(magic)}/><path d="M300,360 L300,660" stroke="${magicD}" stroke-width="3" opacity=".5"/>`,
    angel: both(`<path d="M222,380 C156,326 84,296 58,328 C88,338 66,370 92,382 C76,404 98,424 120,422 C108,444 140,460 160,452 C182,474 212,454 224,432Z" fill="#fbfbf8" stroke="#c9ccd4" stroke-width="3" stroke-linejoin="round"/>
      <path d="M210,392 C170,370 130,356 100,352 M212,410 C176,400 140,396 116,398 M214,426 C186,424 162,428 146,436" stroke="#d6d9e0" stroke-width="3" fill="none"/>`),
    bat: both(`<path d="M222,382 L56,300 C68,338 58,360 80,382 C100,372 112,392 120,414 C140,398 160,412 166,438 C186,422 206,432 222,432Z" fill="#3d3150" stroke="#251c33" stroke-width="3" stroke-linejoin="round"/>
      <path d="M220,388 L80,382 M220,396 L120,414 M220,410 L166,438" stroke="#251c33" stroke-width="2.5"/>`),
    butterfly: both(`<ellipse cx="146" cy="352" rx="92" ry="62" transform="rotate(-28 146 352)" fill="${magic}" ${out(magic)}/>
      <ellipse cx="170" cy="462" rx="62" ry="46" transform="rotate(22 170 462)" fill="${shade(magic, 1.25)}" ${out(magic)}/>
      <circle cx="128" cy="344" r="16" fill="#fff" opacity=".7"/><circle cx="168" cy="318" r="9" fill="#fff" opacity=".6"/><circle cx="160" cy="468" r="11" fill="#fff" opacity=".6"/>`),
    dragon: both(`<path d="M222,372 L122,250 L104,302 L62,292 L82,352 L50,384 L110,402 L122,444 L222,432Z" fill="${magic}" ${out(magic)}/>
      <path d="M222,376 L104,302 M220,392 L82,352 M220,410 L110,402" stroke="${magicD}" stroke-width="4" fill="none"/>`),
    scuba: both(`<rect x="164" y="336" width="46" height="150" rx="22" fill="#ffc93a" stroke="#a8780f" stroke-width="5"/><rect x="164" y="366" width="46" height="14" fill="#2b2f3a"/><rect x="164" y="440" width="46" height="14" fill="#2b2f3a"/><rect x="178" y="318" width="18" height="22" rx="4" fill="#aeb6c2" stroke="#5f6877" stroke-width="4"/>`),
    jetpack: both(`<rect x="166" y="356" width="44" height="120" rx="18" fill="#b8c0cc" stroke="#7d8694" stroke-width="3"/><rect x="166" y="380" width="44" height="12" fill="#e04848"/>
      <path d="M172,476 Q188,540 204,476Z" fill="#f2a43c"/><path d="M180,476 Q188,516 196,476Z" fill="#fde28a"/>`),
  }[p.back] || more("back");
  s += back;
  const tail = {
    cat: `<path d="M360,522 C456,542 474,470 440,418" stroke="${hairD}" stroke-width="26" fill="none" stroke-linecap="round"/><path d="M360,522 C456,542 474,470 440,418" stroke="${hair}" stroke-width="17" fill="none" stroke-linecap="round"/>`,
    fox: `<path d="M360,522 C444,566 506,500 484,420 C474,388 442,398 446,430 C456,482 412,502 364,494Z" fill="#e07a2e" stroke="#8f4414" stroke-width="5" stroke-linejoin="round"/><path d="M446,430 C442,398 474,388 484,420 Q488,436 486,450 L474,440 L462,452Z" fill="#fbfbf8" stroke="#8f4414" stroke-width="4" stroke-linejoin="round"/>`,
    dragon: `<path d="M360,500 C444,520 494,560 524,624 L546,604 C512,540 462,498 364,478Z" fill="${magic}" ${out(magic)}/>
      ${[[420, 500], [462, 520], [496, 552]].map(([x, y]) => `<path d="M${x - 12},${y + 4} L${x + 6},${y - 22} L${x + 12},${y + 8}Z" fill="${magicD}"/>`).join("")}`,
    devil: `<path d="M360,522 C432,566 474,502 452,440" stroke="#c0392b" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M452,412 L470,448 L434,446Z" fill="#c0392b"/>`,
    // A zig-zag bolt of lightning from the hip, with a glow round it and sparks at the tip.
    lightning: `<path d="M358,510 L432,486 L414,466 L488,436 L470,424 L546,380 L500,448 L518,456 L446,512 L462,522 L362,534Z" fill="#fff3a0" opacity=".45" stroke="#fff3a0" stroke-width="18" stroke-linejoin="round"/>
      <path d="M358,510 L432,486 L414,466 L488,436 L470,424 L546,380 L500,448 L518,456 L446,512 L462,522 L362,534Z" fill="#ffd23f" stroke="#c9900f" stroke-width="4" stroke-linejoin="round"/>
      <path d="M376,514 L430,496 M432,470 L478,450 M490,426 L528,398" stroke="#fffbe0" stroke-width="5" stroke-linecap="round"/>
      ${star(552, 370, 12, "#fff3a0")}${star(568, 398, 7, "#ffd23f")}${star(530, 356, 6, "#ffd23f")}`,
  }[p.tail] || "";
  s += (p.held && p.held !== "none") || wears(p, "cshield") ? mirror(tail) : tail;   // round the other side from a wand, balloon or shield

  // Legs and trousers (or a skirt), then shoes.
  s += limb("pleg", `<rect x="234" y="496" width="58" height="172" rx="24" fill="${skin}" ${out(skin)}/>`);
  const skirt = p.legs !== "skirt" ? "" : `<path d="M216,494 L384,494 L412,604 Q300,626 188,604Z" fill="${pants}" ${out(pants)}/><path d="M250,512 L234,606 M300,512 L300,616 M350,512 L366,606" stroke="${pantsD}" stroke-width="5" stroke-linecap="round"/><path d="M194,590 Q300,611 406,590" stroke="${shade(pants, 1.35)}" stroke-width="5" fill="none"/>`;   // over the shoes: boots come up inside it
  if (!skirt) {
    const h = { long: 172, short: 96, shorter: 52 }[p.legs] || 172;
    s += limb("pleg", `<path d="M230,506 H296 V${494 + h} H232Z" fill="${pants}" ${out(pants)}/><path d="M234,${483 + h} H294" stroke="${pantsD}" stroke-width="5"/>${h > 100 ? `<path d="M250,582 q12,8 26,4" stroke="${pantsD}" stroke-width="4" fill="none" stroke-linecap="round"/>` : ""}`) + `<path d="M233,494 H367 V528 H306 L300,544 L294,528 H233Z" fill="${pants}"/><path d="M300,516 V540" stroke="${pantsD}" stroke-width="4" stroke-linecap="round"/>`;
  }
  const foot = {
    trainers: `<path d="M226,690 L226,668 Q228,650 260,650 Q294,652 302,676 L302,690Z" fill="${shoe}" ${out(shoe)}/><rect x="226" y="680" width="76" height="10" rx="4" fill="#f4f4f0" stroke="${shade(shoe, .58)}" stroke-width="3"/><path d="M258,655 l12,12 M270,654 l12,11" stroke="#f4f4f0" stroke-width="5" stroke-linecap="round"/>`,
    boots: `<path d="M228,690 L230,612 L294,612 L294,664 Q304,670 304,690Z" fill="${shoe}" ${out(shoe)}/><rect x="226" y="682" width="80" height="8" rx="3" fill="${shade(shoe, .6)}"/><rect x="230" y="612" width="64" height="12" fill="${shade(shoe, .8)}"/>`,
    smart: `<path d="M226,690 L228,668 Q248,656 282,662 Q304,670 304,690Z" fill="${shoe}" ${out(shoe)}/><path d="M244,668 Q262,662 280,666" stroke="#fff" stroke-width="3" opacity=".5" fill="none"/>`,
    wellies: `<path d="M228,690 L230,588 Q262,580 294,588 L294,664 Q306,670 306,690Z" fill="${shoe}" ${out(shoe)}/><rect x="226" y="680" width="82" height="10" rx="4" fill="${shade(shoe, .6)}"/>`,
    flippers: `<path d="M232,652 Q234,630 262,630 Q288,630 292,652 L352,676 Q364,690 346,692 L232,692Z" fill="${shoe}" ${out(shoe)}/><path d="M286,664 L336,684 M270,668 L306,686" stroke="${shade(shoe, .6)}" stroke-width="5" stroke-linecap="round"/><path d="M234,648 H290" stroke="${shade(shoe, .6)}" stroke-width="8"/>`,
    rocket: `<path d="M240,690 Q262,742 286,690Z" fill="#f2a43c"/><path d="M252,690 Q262,720 274,690Z" fill="#fde28a"/>
      <path d="M228,690 L230,620 L294,620 L294,664 Q304,670 304,690Z" fill="#b8c0cc" stroke="#7d8694" stroke-width="3"/><rect x="230" y="636" width="64" height="12" fill="${shoe}"/>`,
  }[p.shoes] || more("shoes");
  const leftFoot = `<g transform="translate(526 0) scale(-1 1)">${foot}</g>`;   // each shoe is drawn toe-right: flip it so the toes point outwards
  s += limb("pleg", leftFoot) + skirt + A.legs;

  // Body: the top, its pattern, a belt, and things worn over it.
  const top = "M204,374 Q204,344 236,340 L364,340 Q396,344 396,374 L390,508 L210,508Z";
  if (p.shirt === "hoodie") s += `<path d="M228,352 Q300,300 372,352 Q300,382 228,352Z" fill="${shirtD}"/>`;
  s += `<path d="${top}" fill="${p.shirt === "armour" ? "#aeb6c2" : shirt}" ${out(p.shirt === "armour" ? "#aeb6c2" : shirt)}/>`;
  // A neckline, a hem and a soft fold under each arm, so a plain top isn't just a flat shape.
  if (p.shirt !== "armour") s += `<path d="M212,494 L388,494" stroke="${shirtD}" stroke-width="5" opacity=".8"/>` + both(`<path d="M236,404 Q232,450 240,486" stroke="${shirtD}" stroke-width="4" fill="none" stroke-linecap="round" opacity=".6"/>`) + (["collar", "jacket", "hoodie"].includes(p.shirt) ? "" : `<path d="M262,343 Q300,384 338,343" stroke="${shirtD}" stroke-width="11" fill="none"/>`);
  s += {
    wetsuit: both(`<path d="M206,374 Q206,346 236,342 L250,342 Q234,420 244,506 L212,506Z" fill="#23262f"/><path d="M250,344 Q236,420 246,504" stroke="#fff" stroke-width="4" fill="none" opacity=".7"/>`) + `<path d="M300,362 V500" stroke="#23262f" stroke-width="7"/><path d="M300,378 v18" stroke="#c9d0dc" stroke-width="9" stroke-linecap="round"/><path d="M262,343 Q300,376 338,343 L336,336 H264Z" fill="#23262f"/>`,
    stripes: [380, 420, 460].map(y => `<rect x="207" y="${y}" width="186" height="16" fill="${shade(shirt, 1.4)}"/>`).join(""),
    collar: `<path d="M266,340 L300,372 L334,340 L322,340 L300,360 L278,340Z" fill="${shade(shirt, 1.45)}"/><circle cx="300" cy="392" r="5" fill="${shirtD}"/><circle cx="300" cy="414" r="5" fill="${shirtD}"/>`,
    hoodie: `<path d="M244,440 L356,440 L346,494 L254,494Z" fill="${shirtD}"/><path d="M286,350 L282,400 M314,350 L318,400" stroke="#f4f4f0" stroke-width="4" stroke-linecap="round"/>`,
    star: star(300, 420, 46, shade(shirt, 1.5)),
    jacket: `<path d="M276,340 L324,340 L318,508 L282,508Z" fill="#f4f4f0"/><path d="M276,340 L300,400 L262,380Z M324,340 L300,400 L338,380Z" fill="${shirtD}"/><path d="M282,342 L282,508 M318,342 L318,508" stroke="${shirtD}" stroke-width="4"/>`,
    armour: `<path d="M210,420 L390,420 M212,468 L388,468" stroke="#7d8694" stroke-width="4"/>${[230, 370].map(x => [372, 444, 488].map(y => `<circle cx="${x}" cy="${y}" r="5" fill="#7d8694"/>`).join("")).join("")}<path d="M272,350 L328,350 L320,400 L300,412 L280,400Z" fill="${shirt}" stroke="#7d8694" stroke-width="3"/>`,
    superhero: `<circle cx="300" cy="420" r="44" fill="${shade(shirt, 1.5)}" ${out(shirt)}/><path d="M308,388 L282,426 L300,426 L290,456 L320,414 L302,414Z" fill="${shirtD}"/>`,
  }[p.shirt] || "";
  if (PC.belt[p.belt] && p.legs !== "skirt") s += `<rect x="210" y="490" width="180" height="18" rx="5" fill="${PC.belt[p.belt]}"/>` + (p.belt === "utility" ? [232, 340].map(x => `<rect x="${x}" y="484" width="28" height="30" rx="5" fill="#b8891f" stroke="#8a6414" stroke-width="2"/>`).join("") +
      `<circle cx="300" cy="499" r="17" fill="#fff3b0" stroke="#b8891f" stroke-width="3"/><path d="M304,486 L292,501 L301,501 L295,513 L309,496 L300,496Z" fill="#e04848"/>`
    : p.belt === "gold" ? `<rect x="286" y="486" width="28" height="26" rx="5" fill="#fff3b0" stroke="#b8891f" stroke-width="3"/>` : `<rect x="288" y="490" width="24" height="18" rx="3" fill="none" stroke="#c9b37a" stroke-width="4"/>`);
  if (p.back === "backpack") s += both(`<path d="M246,342 L240,486" stroke="${magicD}" stroke-width="16" stroke-linecap="round"/>`);
  if (p.back === "scuba") s += both(`<path d="M246,342 L240,486" stroke="#2b2f3a" stroke-width="16" stroke-linecap="round"/>`) + `<path d="M214,452 H386" stroke="#2b2f3a" stroke-width="13"/><rect x="286" y="442" width="28" height="20" rx="4" fill="#c9d0dc" stroke="#5f6877" stroke-width="3"/><path d="M356,350 Q376,402 344,424" stroke="#1c2028" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="342" cy="424" r="14" fill="#fff" stroke="#2b2f3a" stroke-width="5"/><path d="M342,424 l6,-7" stroke="#e0444a" stroke-width="4" stroke-linecap="round"/>`;
  if (p.back === "cape") s += both(`<path d="M222,346 Q248,362 270,352" stroke="${magic}" stroke-width="12" stroke-linecap="round" fill="none"/>`) + `<circle cx="300" cy="352" r="10" fill="#e8b931" stroke="#b8891f" stroke-width="3"/>`;

  s += A.body;
  // Arms, with sleeves; a thing held in one hand; then the hands on top.
  const sleeveEnd = { long: [198, 478], short: [214, 418] }[p.sleeves];
  s += "<!--@clothes-->" + limb("parm", `<path d="M224,364 L198,492" stroke="${line}" stroke-width="53" stroke-linecap="round"/><path d="M224,364 L198,492" stroke="${skin}" stroke-width="44" stroke-linecap="round"/>` +
    (sleeveEnd ? `<path d="M224,364 L${sleeveEnd.join(",")}" stroke="${shade(p.shirt === "armour" ? "#aeb6c2" : shirt, .58)}" stroke-width="60" stroke-linecap="round"/><path d="M224,364 L${sleeveEnd.join(",")}" stroke="${p.shirt === "armour" ? "#aeb6c2" : shirt}" stroke-width="50" stroke-linecap="round"/><path d="${p.sleeves === "long" ? "M177,472 L222,481" : "M193,414 L237,423"}" stroke="${p.shirt === "armour" ? "#7d8694" : shirtD}" stroke-width="7" stroke-linecap="round"/>` : ""));
  s += A.arms;
  if (!A.shield) s += {   // (Superhero HQ's shield is in `front`, below)
    balloon: `<path d="M402,500 Q440,420 452,306" stroke="#555" stroke-width="4" fill="none"/><ellipse cx="456" cy="256" rx="44" ry="52" fill="${magic}" ${out(magic)}/><path d="M450,306 L462,306 L456,296Z" fill="${magicD}"/><ellipse cx="440" cy="234" rx="10" ry="16" fill="#fff" opacity=".45"/>`,
    wand: `<path d="M394,520 L446,396" stroke="${magicD}" stroke-width="11" stroke-linecap="round"/><path d="M394,520 L446,396" stroke="${magic}" stroke-width="6" stroke-linecap="round"/><path d="M394,520 L404,496" stroke="#f4efe6" stroke-width="7" stroke-linecap="round"/>${star(450, 386, 26, "#f2c84b", 'stroke="#c99a1f" stroke-width="3"')}<circle cx="472" cy="364" r="4" fill="#fde28a"/><circle cx="428" cy="360" r="3" fill="#fde28a"/>`,
    fishnet: `<path d="M394,530 L440,400" stroke="#7a5230" stroke-width="13" stroke-linecap="round"/><path d="M394,530 L440,400" stroke="#c8935a" stroke-width="7" stroke-linecap="round"/><path d="M416,384 Q428,476 484,462 Q512,440 494,360Z" fill="#dff4ff" opacity=".55"/><path d="M416,384 Q428,476 484,462 Q512,440 494,360 M434,384 Q446,440 484,460 M458,378 Q470,420 502,424 M424,420 Q460,420 500,392 M438,446 Q470,446 505,416" fill="none" stroke="#6a8aa0" stroke-width="3.500"/><ellipse cx="455" cy="372" rx="42" ry="15" transform="rotate(-16 455 372)" fill="none" stroke="${magic}" stroke-width="9"/>`,
    icecream: `<path d="M378,436 H434 L408,548Z" fill="#e3b26e" stroke="#94652a" stroke-width="5" stroke-linejoin="round"/><path d="M390,446 L418,500 M422,446 L397,496" stroke="#b9853f" stroke-width="4"/><circle cx="406" cy="378" r="23" fill="#fbf3e4" ${out("#fbf3e4")}/><path d="M374,426 a32,32 0 1 1 64,0 q-6,16 -16,4 q-8,16 -17,2 q-8,14 -16,-2 q-10,10 -15,-4Z" fill="${magic}" ${out(magic)}/><path d="M388,412 q4,-10 14,-12" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".6"/><circle cx="406" cy="352" r="9" fill="#e04848" ${out("#e04848", 3)}/>`,
  }[p.held] || more("held");
  const hand = `<circle cx="197" cy="500" r="25" fill="${skin}" ${out(skin)}/>`;
  s += "<!--@sleeves-->" + limb("parm", hand + A.hand);
  // In front of everything, helmets and hats included: a weapon with its hand round it, and a shield with its hand behind.
  const front = `<!--@hat--><g class="pfront">${A.weapon ? A.weapon + hand + A.hand : ""}${A.shield || (p.held === "shield" ? `<g transform="translate(-14 16)"><path d="M372,410 Q430,394 488,410 L484,476 Q474,524 430,548 Q386,524 376,476Z" fill="${magic}" ${out(magic)}/>
      <path d="M388,422 Q430,410 472,422 L469,474 Q461,512 430,532 Q399,512 391,474Z" fill="none" stroke="#f2c84b" stroke-width="5"/>
      <path d="M440,430 L414,474 L432,474 L420,512 L452,462 L434,462Z" fill="#f2c84b" stroke="#b8891f" stroke-width="3" stroke-linejoin="round"/></g>` : "")}</g>`;

  // Head: hair behind it, neck, ears, face.
  const helm = A.head, [H, room] = hairOf(p, helm);   // a helmet covers the hat and the hair on top
  // Hair inside a hat is cut away.
  const cut = h => h && `<g class="phair"${room ? ` clip-path="url(#${id}hr)"` : ""}>${h}</g>`;
  if (room) s += `<clipPath id="${id}hr">${room}</clipPath>`;
  if (H.back) s += cut(`<path d="${H.back}" fill="${hair}" ${out(PC.hair[p.hairc] || "#8a5cd6", H.curls ? 10 : 5)}/>` + (H.curls ? `<path d="${H.back}" fill="${hair}"/>` : ""));
  if (H.ties) s += cut(`<circle cx="196" cy="214" r="10" fill="${magic}"/><circle cx="404" cy="214" r="10" fill="${magic}"/>`);
  s += `<!--@gloves--><rect x="280" y="296" width="40" height="56" rx="12" fill="${skinD}"/>`;
  if (H.ears !== false && !helm && p.ears !== false) s += both(`<circle cx="194" cy="226" r="22" fill="${skin}" ${out(skin)}/><circle cx="196" cy="226" r="10" fill="${skinD}"/>`);
  s += `<ellipse cx="300" cy="215" rx="108" ry="112" fill="${skin}" ${out(skin)}/>`;
  if (p.skin === "gold") s += `<ellipse cx="262" cy="160" rx="34" ry="20" fill="#fff" opacity=".35"/>`;

  // Eyes. "colour_large" are big cartoon eyes, "colour_small" are dots; the rest are special.
  const [ek, es] = p.eyes.split("_"), ec = PC.eye[ek];
  if (ec && es === "large") s += both(`<ellipse cx="258" cy="222" rx="24" ry="28" fill="#fff" stroke="${line}" stroke-width="2.5"/><circle cx="260" cy="226" r="16" fill="${ec}"/><circle cx="260" cy="226" r="8" fill="#141418"/><circle cx="254" cy="218" r="5" fill="#fff"/>`);
  else if (ec) s += both(`<ellipse cx="258" cy="224" rx="10" ry="13" fill="${ec === PC.eye.black ? ec : shade(ec, .75)}"/><circle cx="255" cy="219" r="3.5" fill="#fff"/>`);
  else s += {
    cat: both(`<ellipse cx="258" cy="222" rx="24" ry="22" fill="#c6e05a" stroke="${line}" stroke-width="2.5"/><ellipse cx="258" cy="222" rx="5" ry="18" fill="#141418"/>`),
    star: both(star(258, 222, 26, "#f2c84b", 'stroke="#c99a1f" stroke-width="2.5"')),
    heart: both(heart(258, 226, 20, "#e04858")),
    robot: `<rect x="222" y="200" width="156" height="40" rx="20" fill="#1c2430"/>` + both(`<rect x="238" y="212" width="40" height="16" rx="8" fill="#56e3f0"/>`),
    closed: both(`<path d="M236,226 Q258,206 280,226" stroke="#2b2b30" stroke-width="6" fill="none" stroke-linecap="round"/>`),
  }[p.eyes] || "";
  // Eyebrows, in the hair's colour.
  s += both({ 1: `<path d="M236,182 Q258,170 280,180" stroke="${hairD}" stroke-width="6" fill="none" stroke-linecap="round"/>`,
              2: `<path d="M234,184 Q258,166 282,178" stroke="${hairD}" stroke-width="12" fill="none" stroke-linecap="round"/>`,
              3: `<path d="M236,172 L282,186" stroke="${hairD}" stroke-width="9" fill="none" stroke-linecap="round"/>` }[p.brows] || "");
  // Nose and mouth.
  s += { 1: `<ellipse cx="300" cy="258" rx="11" ry="8" fill="${skinD}"/>`, 2: `<path d="M300,236 L288,266 Q300,272 312,266Z" fill="${skinD}"/>`,
         3: `<circle cx="300" cy="256" r="17" fill="${skinD}"/><circle cx="294" cy="250" r="5" fill="#fff" opacity=".4"/>` }[p.nose] || "";
  // Anything inside an open mouth (teeth, tongue) is clipped to the mouth's shape, so it never sticks out.
  const dark = "#4a1e22", OPEN = "M262,284 Q300,336 338,284Z", GLAD = "M264,284 Q300,334 336,284Z";
  const inMouth = (shape, inside) => `<path d="${shape}" fill="${dark}"/><clipPath id="${id}m"><path d="${shape}"/></clipPath><g clip-path="url(#${id}m)">${inside}</g>`;
  s += {
    happy: `<path d="M268,288 Q300,316 332,288" stroke="${dark}" stroke-width="6" fill="none" stroke-linecap="round"/>`,
    glad: inMouth(GLAD, `<ellipse cx="300" cy="318" rx="24" ry="12" fill="#e06a6a"/>`),
    oh: `<ellipse cx="300" cy="298" rx="14" ry="17" fill="${dark}"/>`,
    straight: `<path d="M276,296 L324,296" stroke="${dark}" stroke-width="6" stroke-linecap="round"/>`,
    teethupper: inMouth(OPEN, `<rect x="260" y="282" width="80" height="16" fill="#fff"/><path d="M286,284 L286,298 M300,284 L300,298 M314,284 L314,298" stroke="#d9d4cc" stroke-width="2"/>`),
    teethlower: inMouth(OPEN, `<rect x="260" y="298" width="80" height="20" fill="#fff"/><path d="M290,298 L290,312 M310,298 L310,312" stroke="#d9d4cc" stroke-width="2"/>`),
    sad: `<path d="M272,304 Q300,282 328,304" stroke="${dark}" stroke-width="6" fill="none" stroke-linecap="round"/>`,
    tongue: `<path d="M266,286 Q300,312 334,286" stroke="${dark}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M288,296 L312,296 L312,314 Q300,328 288,314Z" fill="#e06a6a" stroke="${dark}" stroke-width="3"/>`,
    fangs: `<path d="M266,286 Q300,312 334,286" stroke="${dark}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M278,292 L284,310 L290,296Z M310,296 L316,310 L322,292Z" fill="#fff" stroke="${dark}" stroke-width="2"/>`,
  }[p.mouth] || "";
  // Things on the face.
  s += {
    snorkel: `<path d="M206,214 Q200,214 196,206 M394,214 Q400,214 404,206" stroke="${magicD}" stroke-width="12"/><path d="M212,196 Q300,176 388,196 Q396,236 368,254 Q336,262 316,244 Q300,232 284,244 Q264,262 232,254 Q204,236 212,196Z" fill="#bfeaff" fill-opacity=".42" stroke="${magic}" stroke-width="12" stroke-linejoin="round"/><path d="M232,206 l22,-4 M340,204 l16,2" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M312,296 Q372,318 412,276 Q426,250 420,96" stroke="${magicD}" stroke-width="21" fill="none" stroke-linecap="round"/><path d="M312,296 Q372,318 412,276 Q426,250 420,96" stroke="${magic}" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M420,122 V92" stroke="#ffd23f" stroke-width="13" stroke-linecap="round"/><ellipse cx="306" cy="296" rx="20" ry="11" fill="#2b2f3a"/>`,
    divemask: `<path d="M206,214 Q200,214 196,206 M394,214 Q400,214 404,206" stroke="#1c2028" stroke-width="12"/><path d="M212,196 Q300,176 388,196 Q396,236 368,254 Q336,262 316,244 Q300,232 284,244 Q264,262 232,254 Q204,236 212,196Z" fill="#bfeaff" fill-opacity=".42" stroke="#23262f" stroke-width="13" stroke-linejoin="round"/><path d="M232,206 l22,-4 M340,204 l16,2" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M322,298 Q392,318 392,380" stroke="#1c2028" stroke-width="11" fill="none" stroke-linecap="round"/><rect x="270" y="276" width="60" height="40" rx="16" fill="#3a404e" stroke="#1c2028" stroke-width="5"/><circle cx="300" cy="296" r="11" fill="${magic}"/>`,
    glasses: both(`<circle cx="258" cy="222" r="31" fill="none" stroke="#2b2b30" stroke-width="6"/>`) + `<path d="M289,220 L311,220" stroke="#2b2b30" stroke-width="6"/>`,
    sunglasses: both(`<path d="M224,204 L292,204 L288,236 Q258,252 228,236Z" fill="#1c1c22"/><path d="M234,212 L250,212" stroke="#fff" stroke-width="4" opacity=".4"/>`) + `<path d="M290,210 L310,210" stroke="#1c1c22" stroke-width="7"/>`,
    freckles: both([[236, 256], [248, 266], [228, 268], [252, 252]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.5" fill="${shade(skin, .65)}"/>`).join("")),
    blush: both(`<ellipse cx="236" cy="264" rx="20" ry="12" fill="#e2556a" opacity=".35"/>`),
    moustache: `<path d="M300,270 C284,262 262,264 252,282 C266,276 282,282 300,278 C318,282 334,276 348,282 C338,264 316,262 300,270Z" fill="${hairD}"/>`,
    beard: `<path d="M194,236 C196,330 246,352 300,352 C354,352 404,330 406,236 C392,276 364,280 340,276 C330,322 270,322 260,276 C236,280 208,276 194,236Z" fill="${hairD}"/>`,
    eyepatch: `<path d="M196,170 L404,250" stroke="#1c1c22" stroke-width="5"/><ellipse cx="342" cy="222" rx="32" ry="30" fill="#1c1c22"/>`,
    visor: `<rect x="196" y="198" width="208" height="46" rx="22" fill="#1c2340"/><rect x="206" y="206" width="188" height="30" rx="15" fill="#2ee6c5" opacity=".9"/><path d="M222,214 L280,214" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/>`,
    mask: `<path d="M206,200 Q300,182 394,200 L390,246 Q340,256 300,236 Q260,256 210,246Z" fill="${magic}" ${out(magic)}/>` + both(`<ellipse cx="258" cy="222" rx="18" ry="13" fill="#fff"/><circle cx="260" cy="224" r="7" fill="#141418"/>`),
  }[p.extra] || more("extra");

  // Hair over the head, then a hat.
  if (helm) return `<svg viewBox="${viewBox}" width="600" height="720" style="position:absolute;left:0;top:0;overflow:visible" xmlns="http://www.w3.org/2000/svg">${s}${helm}${front}</svg>`;
  if (H.shave) s += `<path d="${HAIR.buzz.front}" fill="${hair}" opacity=".3"/>`;
  if (H.front) s += cut(`<path d="${H.front}" fill="${hair}" ${H.fade ? `opacity="${H.fade}"` : ""} ${out(PC.hair[p.hairc] || "#8a5cd6", H.curls ? 10 : 5)}/>` + (H.curls ? `<path d="${H.front}" fill="${hair}"/><path d="M226,142 q10,-18 28,-12 M286,122 q14,-14 30,-2 M346,130 q18,-4 26,14 M202,176 q-2,-14 10,-20 M398,176 q2,-14 -10,-20" stroke="${hairD}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/>` : "") + (H.shave || H.fade || H.puffy ? "" : `<path d="M222,150 Q240,122 276,112" stroke="#fff" stroke-width="10" fill="none" stroke-linecap="round" opacity=".28"/><path d="M356,114 Q380,128 390,152 M330,108 Q352,118 364,138" stroke="${hairD}" stroke-width="4" fill="none" stroke-linecap="round" opacity=".55"/>`));
  s += {
    cap: `<path d="M196,176 C196,100 246,76 300,76 C354,76 404,100 404,176Z" fill="${magic}" ${out(magic)}/><path d="M300,166 L472,170 Q484,184 462,190 L300,186Z" fill="${magicD}"/><circle cx="300" cy="78" r="9" fill="${magicD}"/>`,
    // An old brass diving helmet: the face shows through its window.
    divehelm: `<path d="M168,214 a132,140 0 0 1 264,0 V300 Q432,336 400,346 H200 Q168,336 168,300Z M204,222 a96,88 0 1 0 192,0 a96,88 0 1 0 -192,0Z" fill="#d79a3c" fill-rule="evenodd" stroke="#7a4d12" stroke-width="6" stroke-linejoin="round"/><circle cx="300" cy="222" r="0"/><ellipse cx="300" cy="222" rx="96" ry="88" fill="#bfeaff" opacity=".22"/><ellipse cx="300" cy="222" rx="96" ry="88" fill="none" stroke="#f2c670" stroke-width="13"/><ellipse cx="300" cy="222" rx="104" ry="96" fill="none" stroke="#7a4d12" stroke-width="4"/>${Array.from({ length: 8 }, (_, i) => `<circle cx="${(300 + Math.cos(i * .785 + .39) * 97).toFixed(1)}" cy="${(222 + Math.sin(i * .785 + .39) * 89).toFixed(1)}" r="6" fill="#7a4d12"/>`).join("")}<path d="M190,342 H410" stroke="#7a4d12" stroke-width="26" stroke-linecap="round"/><path d="M190,342 H410" stroke="#e8b050" stroke-width="15" stroke-linecap="round"/><rect x="278" y="58" width="44" height="24" rx="6" fill="#e8b050" stroke="#7a4d12" stroke-width="5"/><path d="M240,182 q14,-22 38,-28" stroke="#fff" stroke-width="8" stroke-linecap="round" fill="none" opacity=".8"/>`,
    beanie: `<path d="M192,190 C190,98 246,68 300,68 C354,68 410,98 408,190Z" fill="${magic}" ${out(magic)}/><rect x="186" y="166" width="228" height="38" rx="16" fill="${magicD}"/><circle cx="300" cy="64" r="24" fill="#f4f4f0" stroke="#c9ccd4" stroke-width="3"/>`,
    crown: `<path d="M206,152 L206,84 L244,116 L272,66 L300,108 L328,66 L356,116 L394,84 L394,152Z" fill="#f2c84b" stroke="#b8891f" stroke-width="4" stroke-linejoin="round"/><circle cx="300" cy="134" r="10" fill="#e04848"/><circle cx="248" cy="138" r="7" fill="#3f7be0"/><circle cx="352" cy="138" r="7" fill="#3fae5a"/>`,
    wizard: `<path d="M206,150 L300,2 L394,150Z" fill="${magic}" ${out(magic)}/><ellipse cx="300" cy="150" rx="142" ry="24" fill="${magicD}"/>${star(282, 96, 13, "#f2c84b")}${star(320, 56, 9, "#f2c84b")}${star(320, 124, 8, "#fde28a")}`,
    party: `<g transform="rotate(12 300 120)"><path d="M248,122 L300,6 L352,122Z" fill="${magic}" ${out(magic)}/><path d="M270,76 L330,76 M258,100 L342,100" stroke="#fff" stroke-width="8" opacity=".7"/><circle cx="300" cy="8" r="14" fill="#f2c84b"/></g>`,
    tophat: `<rect x="230" y="22" width="140" height="112" rx="8" fill="#22222a"/><rect x="230" y="104" width="140" height="18" fill="${magic}"/><ellipse cx="300" cy="134" rx="128" ry="20" fill="#22222a"/>`,
    horns: both(`<path d="M236,124 C212,92 208,60 224,36 C232,70 250,96 264,112Z" fill="#c0392b" stroke="#8e2a20" stroke-width="3" stroke-linejoin="round"/>`),
    halo: `<ellipse cx="300" cy="54" rx="82" ry="18" fill="none" stroke="#fde28a" stroke-width="16" opacity=".5"/><ellipse cx="300" cy="54" rx="82" ry="18" fill="none" stroke="#f2c84b" stroke-width="9"/>`,
    antennae: both(`<path d="M262,112 L228,38" stroke="#555" stroke-width="6" stroke-linecap="round"/><circle cx="226" cy="34" r="15" fill="${magic}" ${out(magic)}/>`),
    bunny: both(`<ellipse cx="252" cy="40" rx="28" ry="74" transform="rotate(-12 252 40)" fill="#f6f6f2" stroke="#c9ccd4" stroke-width="3"/><ellipse cx="252" cy="44" rx="13" ry="52" transform="rotate(-12 252 44)" fill="#f0b4c0"/>`),
    cat: both(`<path d="M204,150 L214,54 L272,108Z" fill="${hair}" ${out(PC.hair[p.hairc] || "#8a5cd6")}/><path d="M218,126 L222,82 L252,110Z" fill="${hairD}"/>`),
    flower: [[220, 140], [250, 116], [300, 106], [350, 116], [380, 140]].map(([x, y], i) => [0, 72, 144, 216, 288].map(a => `<circle cx="${(x + Math.cos(a * Math.PI / 180) * 11).toFixed(1)}" cy="${(y + Math.sin(a * Math.PI / 180) * 11).toFixed(1)}" r="9" fill="${[magic, "#fbfbf8", "#f2c84b"][i % 3]}"/>`).join("") + `<circle cx="${x}" cy="${y}" r="7" fill="#e08a2e"/>`).join(""),
  }[p.hat] || "";
  return `<svg viewBox="${viewBox}" width="600" height="720" style="position:absolute;left:0;top:0;overflow:visible" xmlns="http://www.w3.org/2000/svg">${s}${front}</svg>`;
}

// Which part of the person each option button shows.
const PART_VIEW = {
  skin: "150 80 300 300", nose: "220 180 160 120", eyes: "200 170 200 110", brows: "210 150 180 100", mouth: "240 250 120 90", extra: "180 150 240 220",
  hair: "130 20 340 340", hairc: "130 20 340 340", shirt: "170 320 260 210", shirtc: "170 320 260 210", sleeves: "150 320 300 220",
  legs: "180 470 240 230", pantsc: "180 470 240 230", belt: "200 460 200 80", shoes: "210 570 180 140", shoesc: "210 570 180 140",
  hat: "120 0 360 280", back: "30 220 540 460", tail: "260 360 320 300", held: "300 220 220 380", magicc: "120 0 360 280",
  helm: "110 -30 380 400", chest: "150 310 300 300", greaves: "200 480 200 220", weapon: "30 150 250 440", cshield: "320 340 220 320", metalc: "110 -30 380 400", trimc: "110 -30 380 400", scalec: "150 310 300 300",
  suit: "110 310 380 400", suitc: "110 310 380 400", topper: "110 -50 380 420", gloves: "130 420 130 150", emblem: "230 350 140 140",
};
// A small picture for an option button: the person with that choice, showing just the part it changes.
function personThumb(k, v, look = worn(save.pick)) {   // look: who's wearing it
  const p = fitTry(look, k, v), panel = FIT_ROWS[area];
  if (k === "tail") p.held = p.cshield = "none";   // so every tail is on the side the button shows
  if (k === "scalec") p.weapon = p.cshield = "none";
  if (k === "emblem" || k === "suitc") p.weapon = p.cshield = "none";
  if (k === "back" && v !== "none") p.held = p.cshield = p.weapon = "none";
  if (k === "metalc" || k === "trimc") {   // a colour of armour shows on what they've got on from this tab, or on a helmet
    const T = AREAS[area]?.tabs[tab], on = ["helm", "chest", "greaves", "cshield", "weapon"].find(s => (T?.[s] || (s === "helm" && T?.hat) || (s === "chest" && T?.shirt)) && wears(p, s)); if (on) return `<span class="pthumb">${fitPic(p, PART_VIEW[on])}</span>`; if (!wears(p, "helm")) p.helm = "knight"; }
  // The colour buttons show the colour on something from the tab they are in: a backpack in the shop's Dress-up, a
  // cape at Superhero HQ, a wand in the tower's Wands tab, otherwise a hat this building offers (a cap in the People
  // Shop, a wizard hat in the tower).
  const where = typeof tab !== "undefined" ? tab : "", dyed = k === "magicc" && !panel && (wears(p, "suit") || wears(p, "topper") || wears(p, "gloves")), wand = k === "magicc" && where === "Wands";
  const capes = k === "magicc" && (where === "Dress-up" || where === "Mask & cape");
  if (k === "magicc" && (panel || dyed)) return `<span class="pthumb">${fitPic(p, "60 -50 480 760")}</span>`;   // the whole costume, in that colour
  const own = k === "magicc" && ["hat", "held", "back", "tail"].find(s => AREAS[area]?.tabs[tab]?.[s] && wears(p, s)); if (own) { p.helm = p.cshield = "none"; return `<span class="pthumb">${fitPic(p, PART_VIEW[own])}</span>`; }   // on what they've really got
  if (k === "magicc") p.helm = p.cshield = "none";   // they would hide the hat, balloon or wand showing the colour
  if (capes && where === "Dress-up") p.held = "balloon";   // the backpack hardly shows from the front
  else if (capes) p.back = "cape";
  else if (wand) p.held = "wand";
  else if (k === "magicc") {
    const tower = typeof area !== "undefined" && area === "Wizard";
    if (!(tower ? ["wizard", "antennae"] : ["cap", "beanie", "party", "tophat"]).includes(p.hat)) p.hat = tower ? "wizard" : "cap";
  }
  return `<span class="pthumb">${personArt(p, capes && where === "Dress-up" ? PART_VIEW.held : capes ? PART_VIEW.back : wand ? "376 340 120 190" : PART_VIEW[k]).replace('width="600" height="720" style="position:absolute;left:0;top:0;overflow:visible"', 'width="100%" height="100%"')}</span>`;
}
