// Shared art settings: the monster colours, range(), and the scenes behind the person.
// (The person is drawn in shapes by person.js, so it needs no pictures.)
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => String(a + i));
const MCOL = ["yellow", "red", "blue", "green", "white", "dark"];

// The scenes, drawn as pictures the size of the stage (560 x 480). The person stands at the bottom middle,
// so each scene has ground (or cloud) there. SCENE_NAME is what the buttons and challenge hints call them.
const SCENE_NAME = { sky: "Sky", meadow: "Meadow", sea: "Seaside", sunset: "Sunset", city: "City", space: "Space",
  snow: "Snow", forest: "Forest", desert: "Desert", underwater: "Underwater", volcano: "Volcano", castle: "Castle" };
const SCENE_ART = (() => {
  // A made-up but repeatable scatter, so the stars and windows are the same every time.
  const rnd = (i, n) => ((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1 + 1) % 1;
  const cloud = (x, y, s, o = 1) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#fff" opacity="${o}"><circle cx="0" cy="0" r="26"/><circle cx="30" cy="-12" r="32"/><circle cx="64" cy="0" r="24"/><rect x="0" y="0" width="64" height="24"/><circle cx="0" cy="12" r="12"/><circle cx="64" cy="12" r="12"/></g>`;
  const bird = (x, y, s = 1, c = "#2b3a55") => `<path d="M${x},${y} q${6 * s},${-7 * s} ${12 * s},0 q${6 * s},${-7 * s} ${12 * s},0" fill="none" stroke="${c}" stroke-width="2.5" stroke-linecap="round"/>`;
  const sun = (x, y, r, c = "#ffd54a") => `<circle cx="${x}" cy="${y}" r="${r * 1.7}" fill="${c}" opacity=".25"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const tree = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-6" y="-30" width="12" height="34" fill="#7a5233"/><circle cx="0" cy="-52" r="30" fill="#3f9a4a"/><circle cx="-16" cy="-38" r="20" fill="#4aab55"/><circle cx="16" cy="-40" r="22" fill="#358a40"/></g>`;
  // A fir tree.
  const pine = (x, y, s, c = "#2f6b4a") => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-5" y="-10" width="10" height="14" fill="#6b4426"/><polygon points="-30,-8 0,-48 30,-8" fill="${c}"/><polygon points="-24,-30 0,-70 24,-30" fill="${c}"/><polygon points="-17,-52 0,-88 17,-52" fill="${c}"/></g>`;
  const flower = (x, y, c) => `<g transform="translate(${x} ${y})"><path d="M0,0 L0,-14" stroke="#2f7a38" stroke-width="2"/>${[0, 72, 144, 216, 288].map(a => `<circle cx="${(Math.cos(a * Math.PI / 180) * 5).toFixed(1)}" cy="${(-16 + Math.sin(a * Math.PI / 180) * 5).toFixed(1)}" r="4" fill="${c}"/>`).join("")}<circle cx="0" cy="-16" r="3" fill="#ffd54a"/></g>`;
  const stars = (n, h, seed) => Array.from({ length: n }, (_, i) => `<circle cx="${(rnd(i, seed) * 560).toFixed(0)}" cy="${(rnd(i, seed + 1) * h).toFixed(0)}" r="${(.6 + rnd(i, seed + 2) * 1.6).toFixed(1)}" fill="#fff" opacity="${(.4 + rnd(i, seed + 3) * .6).toFixed(2)}"/>`).join("");
  const sky = (id, a, b) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="560" height="480" fill="url(#${id})"/>`;
  // Buildings for the city: a row of blocks with lit windows.
  const town = (x0, base, seed, body, lit, wmin) => {
    let s = "", x = x0;
    for (let i = 0; x < 600; i++) {
      const w = 46 + Math.floor(rnd(i, seed) * 40), h = wmin + Math.floor(rnd(i, seed + 1) * 140);
      s += `<rect x="${x}" y="${base - h}" width="${w}" height="${h + 2}" fill="${body}"/>`;
      for (let wy = base - h + 12; wy < base - 16; wy += 20) for (let wx = x + 8; wx < x + w - 10; wx += 14)
        if (rnd(wx * 7 + wy, seed + 2) > .45) s += `<rect x="${wx}" y="${wy}" width="7" height="10" fill="${lit}" opacity="${(.55 + rnd(wx + wy, seed) * .45).toFixed(2)}"/>`;
      x += w + 4;
    }
    return s;
  };
  return {
    sky: sky("gs", "#4fa8e8", "#bfe6ff") + sun(470, 80, 34) + cloud(60, 90, 1) + cloud(300, 60, .7, .9) + cloud(380, 200, 1.2) + cloud(40, 250, .8, .9)
      + bird(200, 130) + bird(230, 118, .8) + bird(150, 170, .7)
      // A bank of cloud to stand on.
      + `<g fill="#fff">${[0, 70, 140, 210, 280, 350, 420, 490, 560].map((x, i) => `<circle cx="${x}" cy="${440 + (i % 2) * 10}" r="${48 + (i % 3) * 8}"/>`).join("")}<rect y="440" width="560" height="40"/></g>`
      + `<g fill="#e6f3fc">${[35, 175, 315, 455].map(x => `<circle cx="${x}" cy="470" r="30"/>`).join("")}</g>`,
    meadow: sky("gm", "#7cc7f2", "#d6f1ff") + sun(90, 80, 30) + cloud(330, 70, .8) + cloud(150, 150, .6, .85)
      + `<path d="M0,300 Q120,230 260,290 T560,270 L560,480 L0,480Z" fill="#8fd17a"/><path d="M0,340 Q160,290 320,330 T560,320 L560,480 L0,480Z" fill="#6cbf5a"/>`
      + tree(70, 330, 1.1) + tree(490, 322, 1.3) + tree(420, 300, .7) + `<rect y="380" width="560" height="100" fill="#5aae4c"/>`
      + [[40, 420, "#fff"], [110, 450, "#ff6b8a"], [180, 410, "#ffd54a"], [400, 440, "#fff"], [470, 415, "#b78cff"], [520, 455, "#ff6b8a"], [250, 465, "#ffd54a"], [330, 400, "#fff"]].map(f => flower(...f)).join(""),
    sea: sky("gb", "#5bb8ee", "#c9ecff") + sun(460, 70, 30) + cloud(70, 80, .8) + cloud(260, 120, .55, .9) + bird(150, 60) + bird(180, 75, .7)
      + `<rect y="250" width="560" height="140" fill="#1f86c7"/><rect y="250" width="560" height="12" fill="#5fb6e6"/>`
      + [270, 300, 330, 360].map((y, i) => `<path d="M${-20 + i * 25},${y} ${Array.from({ length: 10 }, () => "q15,-8 30,0 q15,8 30,0").join(" ")}" fill="none" stroke="#7fd0f5" stroke-width="3" opacity=".6"/>`).join("")
      // A little sailing boat.
      + `<g transform="translate(110 236)"><path d="M0,0 L60,0 L50,16 L10,16Z" fill="#c0504d"/><path d="M30,0 L30,-56 L58,-6Z" fill="#fff"/><path d="M28,-4 L28,-44 L6,-6Z" fill="#ffd54a"/></g>`
      + `<path d="M0,378 Q140,360 280,374 T560,368 L560,480 L0,480Z" fill="#f2d79b"/><path d="M0,378 Q140,360 280,374 T560,368" fill="none" stroke="#fff" stroke-width="6" opacity=".8"/>`
      + `<g fill="#e7c37c">${[[60, 430], [170, 455], [420, 420], [500, 460], [330, 465]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="9" ry="4"/>`).join("")}</g>`
      + `<g transform="translate(470 430)"><path d="M-12,0 Q0,-18 12,0Z" fill="#ff9a8a"/><path d="M-6,0 L-3,-10 M0,0 L0,-12 M6,0 L3,-10" stroke="#e87766" stroke-width="2"/></g>`
      + `<g transform="translate(70 446)"><path d="M0,0 l6,-14 l6,14 l14,2 l-10,10 l3,14 l-13,-7 l-13,7 l3,-14 l-10,-10Z" fill="#ff9a3c" transform="scale(.8)"/></g>`,
    sunset: sky("gss", "#2b2d6e", "#ffb36b")
      + `<defs><linearGradient id="gss2" x1="0" y1="0" x2="0" y2="1"><stop offset=".25" stop-color="#2b2d6e" stop-opacity="0"/><stop offset=".6" stop-color="#e2577a" stop-opacity=".7"/><stop offset="1" stop-color="#ffb36b" stop-opacity="0"/></linearGradient></defs><rect width="560" height="480" fill="url(#gss2)"/>`
      + stars(30, 140, 7) + sun(280, 330, 90, "#ffcf6b")
      + `<g fill="#ff9e6b" opacity=".5"><rect x="60" y="200" width="160" height="8" rx="4"/><rect x="330" y="170" width="200" height="8" rx="4"/><rect x="380" y="230" width="120" height="6" rx="3"/></g>`
      + `<path d="M0,330 Q100,270 200,320 T400,300 T560,310 L560,480 L0,480Z" fill="#5a2f63"/><path d="M0,380 Q140,330 300,370 T560,360 L560,480 L0,480Z" fill="#3a1f4a"/>`
      + `<g fill="#3a1f4a"><path d="M60,380 L60,300 M60,320 L40,300 M60,330 L82,306" stroke="#3a1f4a" stroke-width="6" stroke-linecap="round"/><circle cx="60" cy="296" r="26"/><circle cx="44" cy="312" r="18"/><circle cx="80" cy="310" r="20"/></g>`
      + bird(150, 150, 1.2, "#2b1a3a") + bird(185, 135, .9, "#2b1a3a") + bird(400, 120, 1, "#2b1a3a"),
    city: sky("gc", "#0e1330", "#2b3a7a") + stars(40, 220, 3)
      + `<circle cx="450" cy="80" r="34" fill="#f6f1d8"/><circle cx="436" cy="72" r="6" fill="#e2dcbf"/><circle cx="458" cy="94" r="8" fill="#e2dcbf"/>`
      + town(-10, 380, 11, "#27305e", "#8aa0ff", 120) + town(-30, 410, 23, "#161b3d", "#ffd36b", 60)
      + `<rect y="404" width="560" height="76" fill="#3a3f55"/><rect y="404" width="560" height="6" fill="#6a7090"/>`
      + Array.from({ length: 8 }, (_, i) => `<rect x="${i * 74 + 10}" y="446" width="40" height="6" rx="3" fill="#d8d8d0" opacity=".7"/>`).join("")
      + [70, 300, 500].map(x => `<rect x="${x}" y="330" width="5" height="76" fill="#555b78"/><circle cx="${x + 2.5}" cy="328" r="9" fill="#ffe08a"/><circle cx="${x + 2.5}" cy="328" r="22" fill="#ffe08a" opacity=".2"/>`).join(""),
    space: `<defs><radialGradient id="gsp" cx=".3" cy=".3" r="1"><stop offset="0" stop-color="#3b2a6b"/><stop offset="1" stop-color="#0b0b1e"/></radialGradient>
        <radialGradient id="gpl" cx=".35" cy=".35" r=".8"><stop offset="0" stop-color="#ffb36b"/><stop offset="1" stop-color="#c2410c"/></radialGradient></defs>
        <rect width="560" height="480" fill="url(#gsp)"/>` + stars(140, 480, 1)
      + `<ellipse cx="430" cy="110" rx="80" ry="18" fill="none" stroke="#f4d7a1" stroke-width="6" opacity=".8" transform="rotate(-18 430 110)"/><circle cx="430" cy="110" r="46" fill="url(#gpl)"/>`
      + `<circle cx="100" cy="120" r="22" fill="#3f7be0"/><path d="M88,110 q8,-6 14,2 q4,8 -6,10Z M104,124 q8,-2 10,6 q-6,6 -12,0Z" fill="#3fae5a"/>`
      + `<g transform="translate(210 70) rotate(30)"><path d="M0,-18 Q8,0 0,18 Q-8,0 0,-18Z" fill="#e8e8f0"/><path d="M-8,10 L0,18 L8,10Z" fill="#e04848"/><circle cy="-4" r="3" fill="#7ec8f2"/><path d="M-3,18 L0,30 L3,18Z" fill="#ffb84a"/></g>`
      + `<path d="M0,390 Q140,360 280,380 T560,372 L560,480 L0,480Z" fill="#9a9cb0"/><path d="M0,410 Q160,392 300,404 T560,400 L560,480 L0,480Z" fill="#8a8ca2"/>`
      + [[70, 430, 26, 8], [200, 460, 18, 6], [440, 425, 30, 9], [520, 462, 14, 5], [340, 445, 12, 4]].map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#76788e"/><ellipse cx="${x}" cy="${y - 2}" rx="${rx * .8}" ry="${ry * .6}" fill="#6a6c82"/>`).join(""),
    // Added December 2026.
    snow: sky("gsn", "#8fb8e2", "#e3f0fb") + sun(460, 78, 24, "#fff6c8")
      + `<path d="M0,300 L80,200 L150,262 L250,140 L350,270 L440,190 L560,286 L560,480 L0,480Z" fill="#a9c1df"/>`
      + `<path d="M250,140 L226,170 L240,166 L250,178 L262,164 L276,170Z M80,200 L64,220 L78,216 L88,226 L98,214Z M440,190 L420,214 L434,210 L446,220 L458,206Z" fill="#fff"/>`
      + `<path d="M0,330 Q120,300 260,326 T560,316 L560,480 L0,480Z" fill="#dce9f6"/>`
      + [[60, 352, 1.1], [120, 340, .8], [470, 344, 1.2], [520, 352, .9], [410, 336, .7]].map(a => pine(...a)).join("")
      + `<path d="M0,382 Q140,362 280,376 T560,370 L560,480 L0,480Z" fill="#fff"/>`
      // A snowman, off to the side.
      + `<g transform="translate(478 430)"><circle cy="0" r="30" fill="#fff" stroke="#c9d8e8" stroke-width="3"/><circle cy="-44" r="21" fill="#fff" stroke="#c9d8e8" stroke-width="3"/>
         <circle cx="-7" cy="-48" r="2.5" fill="#2b2b30"/><circle cx="7" cy="-48" r="2.5" fill="#2b2b30"/><path d="M0,-42 l14,4 l-14,2Z" fill="#ff9a3c"/>
         <rect x="-22" y="-30" width="44" height="7" rx="3" fill="#e04848"/><rect x="-16" y="-80" width="32" height="14" fill="#2b2b30"/><rect x="-22" y="-68" width="44" height="4" fill="#2b2b30"/></g>`
      + Array.from({ length: 70 }, (_, i) => `<circle cx="${(rnd(i, 41) * 560).toFixed(0)}" cy="${(rnd(i, 42) * 400).toFixed(0)}" r="${(1 + rnd(i, 43) * 2.4).toFixed(1)}" fill="#fff" opacity="${(.5 + rnd(i, 44) * .5).toFixed(2)}"/>`).join(""),
    forest: sky("gf", "#7cc2c9", "#d9f2df")
      + `<g fill="#fff6c8" opacity=".25">${[[160, 0, 230, 0, 120, 480, 40, 480], [300, 0, 350, 0, 300, 480, 220, 480]].map(p => `<polygon points="${p.join(",")}"/>`).join("")}</g>`
      + [[20, 300, 1.6, "#4d8a5a"], [130, 290, 1.3, "#4d8a5a"], [260, 300, 1.7, "#4d8a5a"], [390, 286, 1.4, "#4d8a5a"], [520, 300, 1.6, "#4d8a5a"]].map(a => pine(...a)).join("")
      + `<path d="M0,330 Q140,310 280,326 T560,320 L560,480 L0,480Z" fill="#4f9a50"/>`
      + tree(40, 380, 1.5) + tree(520, 384, 1.6) + [[100, 370, 1.5], [450, 368, 1.4]].map(a => pine(...a)).join("")
      + `<path d="M0,392 Q140,376 280,388 T560,384 L560,480 L0,480Z" fill="#5aae4c"/>`
      + `<path d="M230,480 Q260,430 280,392 L300,392 Q320,430 360,480Z" fill="#c9a26a"/>`
      // Toadstools.
      + [[150, 440, 1], [410, 456, .8], [190, 466, .6]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-6" y="-18" width="12" height="20" rx="4" fill="#f4efe6"/><path d="M-22,-16 Q0,-46 22,-16Z" fill="#e04848"/><circle cx="-8" cy="-26" r="3" fill="#fff"/><circle cx="6" cy="-30" r="3" fill="#fff"/><circle cx="12" cy="-20" r="2.5" fill="#fff"/></g>`).join("")
      + [[70, 450, "#fff"], [500, 440, "#ffd54a"], [330, 470, "#b78cff"]].map(f => flower(...f)).join(""),
    desert: sky("gd", "#f5a65b", "#fde3a7") + sun(400, 110, 46, "#fff2b0")
      + `<path d="M330,330 L430,190 L530,330Z" fill="#d9a35c"/><path d="M430,190 L530,330 L470,330Z" fill="#b9823f"/>`
      + `<path d="M0,320 Q120,270 260,310 T560,300 L560,480 L0,480Z" fill="#e8b46a"/><path d="M0,370 Q160,320 320,360 T560,350 L560,480 L0,480Z" fill="#f0c47c"/>`
      + [[90, 380, 1.2], [480, 400, 1], [250, 340, .6]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#4f9a50" stroke="#3b7a3e" stroke-width="3"><rect x="-12" y="-90" width="24" height="94" rx="12"/><path d="M-12,-40 h-16 a8,8 0 0,1 -8,-8 v-24 a8,8 0 0,1 16,0 v16 h8" /><path d="M12,-52 h14 a8,8 0 0,0 8,-8 v-18 a8,8 0 0,0 -16,0 v10 h-6"/></g>`).join("")
      + `<path d="M0,420 Q140,400 280,414 T560,408 L560,480 L0,480Z" fill="#f6d08e"/>`
      + [[60, 450, 10], [200, 466, 6], [420, 452, 8], [520, 470, 5]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r * 1.6}" ry="${r}" fill="#c99556"/>`).join("")
      + bird(140, 120, 1, "#7a4a2a") + bird(170, 106, .8, "#7a4a2a"),
    underwater: `<defs><linearGradient id="guw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2fa3d6"/><stop offset="1" stop-color="#0b3f74"/></linearGradient></defs><rect width="560" height="480" fill="url(#guw)"/>`
      + `<g fill="#bff0ff" opacity=".12">${[[60, 140, 30, 420], [200, 260, 170, 420], [380, 430, 360, 470], [470, 520, 520, 560]].map(([a, b, c, d]) => `<polygon points="${a},0 ${b},0 ${d},480 ${c},480"/>`).join("")}</g>`
      + [[90, 180, "#ff9a3c", 1], [400, 140, "#ffd54a", .8], [300, 230, "#ff6b8a", .7], [470, 260, "#7ec8f2", 1.1]].map(([x, y, c, s]) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-18,0 L-30,-10 L-30,10Z" fill="${c}"/><ellipse rx="20" ry="12" fill="${c}"/><circle cx="10" cy="-3" r="3" fill="#1d1b26"/></g>`).join("")
      + `<path d="M0,400 Q140,380 280,396 T560,390 L560,480 L0,480Z" fill="#e8d29a"/>`
      + [[40, 400, 120], [74, 404, 90], [500, 396, 130], [530, 402, 80]].map(([x, y, h]) => `<path d="M${x},${y} q-14,${-h / 4} 0,${-h / 2} q14,${-h / 4} 0,${-h / 2}" fill="none" stroke="#3fae5a" stroke-width="8" stroke-linecap="round"/>`).join("")
      + `<g transform="translate(150 420)" fill="#ff7a8a"><rect x="-4" y="-40" width="8" height="42" rx="4"/><rect x="-22" y="-30" width="8" height="30" rx="4"/><rect x="14" y="-34" width="8" height="34" rx="4"/><rect x="-20" y="-6" width="40" height="8" rx="4"/></g>`
      + `<g transform="translate(420 440)"><path d="M-20,0 L0,-20 L20,0 L0,6Z" fill="#ff9a3c"/><circle r="5" cy="-6" fill="#ffd54a"/></g>`
      + Array.from({ length: 22 }, (_, i) => `<circle cx="${(rnd(i, 51) * 560).toFixed(0)}" cy="${(rnd(i, 52) * 380).toFixed(0)}" r="${(2 + rnd(i, 53) * 6).toFixed(1)}" fill="none" stroke="#dff7ff" stroke-width="2" opacity=".6"/>`).join(""),
    volcano: sky("gv", "#2a1030", "#c2410c") + stars(25, 120, 9)
      + `<path d="M120,330 L240,140 L320,140 L440,330Z" fill="#3a2028"/><path d="M240,140 Q280,160 320,140 L300,170 Q280,180 260,170Z" fill="#ff7a1a"/>`
      + `<path d="M262,150 Q270,200 252,240 Q266,250 278,210 Q284,180 292,150Z" fill="#ff9a3c"/><path d="M300,150 Q306,190 326,226 Q334,214 318,180Z" fill="#ff7a1a"/>`
      + `<g fill="#6a5a66" opacity=".7">${[[270, 110, 26], [300, 84, 32], [262, 60, 24], [320, 50, 20]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join("")}</g>`
      + [[250, 120, 4], [330, 100, 3], [220, 90, 3], [350, 130, 4]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffcf3a"/>`).join("")
      + `<path d="M0,350 Q140,320 280,346 T560,336 L560,480 L0,480Z" fill="#2a1a22"/>`
      + `<path d="M0,400 Q140,380 280,394 T560,388 L560,480 L0,480Z" fill="#3a2a30"/>`
      + `<path d="M60,480 Q120,430 200,440 T340,420" fill="none" stroke="#ff7a1a" stroke-width="7" stroke-linecap="round" opacity=".85"/>`
      + [[80, 440, 22, 12], [460, 430, 28, 14], [520, 466, 16, 8]].map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#4a3a42"/>`).join(""),
    castle: sky("gca", "#6aa8e8", "#d6ecff") + cloud(60, 90, .8) + cloud(420, 70, .6, .9)
      + `<path d="M0,330 Q140,250 280,270 T560,320 L560,480 L0,480Z" fill="#7cc06a"/>`
      // The castle on the hill: towers with pointed roofs and flags, a gate and windows.
      + `<g transform="translate(280 270)">
         <rect x="-90" y="-80" width="180" height="84" fill="#b8bcc8"/>${[-90, -60, -30, 0, 30, 60].map(x => `<rect x="${x}" y="-92" width="18" height="14" fill="#b8bcc8"/>`).join("")}
         ${[-110, 80].map(x => `<rect x="${x}" y="-130" width="30" height="134" fill="#a6aab8"/><path d="M${x - 6},-130 L${x + 15},-176 L${x + 36},-130Z" fill="#5b4bb0"/><path d="M${x + 15},-176 v-18" stroke="#555" stroke-width="2"/><path d="M${x + 15},-194 l16,5 l-16,5Z" fill="#e04848"/><rect x="${x + 10}" y="-104" width="10" height="16" rx="5" fill="#3a3550"/>`).join("")}
         <rect x="-14" y="-130" width="28" height="60" fill="#a6aab8"/><path d="M-20,-130 L0,-168 L20,-130Z" fill="#5b4bb0"/>
         <path d="M-20,4 v-34 a20,20 0 0,1 40,0 v34Z" fill="#5a3a24"/>${[-60, 46].map(x => `<rect x="${x}" y="-56" width="12" height="18" rx="6" fill="#3a3550"/>`).join("")}</g>`
      + `<path d="M0,380 Q140,350 280,370 T560,360 L560,480 L0,480Z" fill="#6ab05a"/>`
      + tree(50, 390, 1.1) + tree(510, 386, 1.2)
      + `<path d="M0,420 Q140,404 280,414 T560,410 L560,480 L0,480Z" fill="#5aa04c"/>`
      + [[120, 450, "#fff"], [430, 460, "#ffd54a"], [360, 440, "#ff6b8a"]].map(f => flower(...f)).join(""),
  };
})();
// The scenes as page backgrounds, for the stage and the cards of saved people.
const SCENES = Object.fromEntries(Object.entries(SCENE_ART).map(([k, s]) =>
  [k, `url('data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 480" width="560" height="480" preserveAspectRatio="xMidYMax slice">${s}</svg>`)}') center bottom / cover no-repeat`]));

// The backgrounds inside the buildings, the same size as the scenes. Where people are made is plain on purpose, so the
// person stands out; the Wizard's Tower is a room at the top of the tower.
const BACKDROP_ART = {
  People: `<defs><linearGradient id="bdp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9e4f7"/><stop offset="1" stop-color="#cfe9ef"/></linearGradient></defs>
    <rect width="560" height="480" fill="url(#bdp)"/>
    <g opacity=".5">${[90, 280, 470].map(x => `<circle cx="${x}" cy="40" r="10" fill="#fff"/><path d="M${x - 40},0 v28 M${x + 40},0 v28" stroke="#b9b2d6" stroke-width="2"/>`).join("")}</g>
    <rect y="400" width="560" height="80" fill="#c9b08a"/><rect y="400" width="560" height="8" fill="#a98d68"/>
    ${Array.from({ length: 8 }, (_, i) => `<path d="M${i * 80},408 v72" stroke="#b39a74" stroke-width="2"/>`).join("")}
    <ellipse cx="280" cy="452" rx="200" ry="22" fill="#b39a74" opacity=".45"/>`,
  Wizard: `<defs><radialGradient id="bdw" cx=".5" cy=".35" r=".8"><stop offset="0" stop-color="#4b3a8f"/><stop offset="1" stop-color="#1c1440"/></radialGradient>
      <radialGradient id="bdc" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffd36b" stop-opacity=".6"/><stop offset="1" stop-color="#ffd36b" stop-opacity="0"/></radialGradient></defs>
    <rect width="560" height="480" fill="url(#bdw)"/>
    ${Array.from({ length: 9 }, (_, r) => Array.from({ length: 8 }, (_, c) => `<rect x="${c * 80 - (r % 2) * 40}" y="${r * 44}" width="78" height="42" rx="4" fill="#3a2d72" opacity="${.35 + ((r * 7 + c * 3) % 5) / 14}"/>`).join("")).join("")}
    <path d="M220,250 v-110 a60,60 0 0,1 120,0 v110Z" fill="#0d1030" stroke="#8a7fd0" stroke-width="8"/>
    ${[[248, 150, 1.6], [300, 120, 1], [318, 200, 1.4], [262, 214, 1], [290, 176, .8]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/>`).join("")}
    <circle cx="300" cy="160" r="20" fill="#f6f1d8"/><circle cx="292" cy="154" r="20" fill="#0d1030"/>
    <path d="M280,140 v110 M220,196 h120" stroke="#8a7fd0" stroke-width="5"/>
    <rect x="30" y="150" width="130" height="10" rx="3" fill="#6b4426"/><rect x="400" y="190" width="130" height="10" rx="3" fill="#6b4426"/>
    ${[[45, "#3fe0a0", 30], [75, "#ff6b8a", 40], [108, "#7ec8f2", 26], [135, "#ffd54a", 34]].map(([x, c, h]) => `<rect x="${x - 9}" y="${150 - h}" width="18" height="${h}" rx="7" fill="${c}" opacity=".85"/><rect x="${x - 4}" y="${144 - h}" width="8" height="8" fill="#6b4426"/>`).join("")}
    ${[[420, "#5b3fc4"], [446, "#2ee6c5"], [470, "#e04848"], [496, "#ff9a3c"]].map(([x, c], i) => `<rect x="${x - 10}" y="${190 - 40 - i * 4}" width="20" height="${40 + i * 4}" rx="2" fill="${c}"/>`).join("")}
    ${[[60, 330], [500, 320]].map(([x, y]) => `<circle cx="${x}" cy="${y - 50}" r="40" fill="url(#bdc)"/><rect x="${x - 7}" y="${y - 40}" width="14" height="40" rx="3" fill="#f4efe6"/><path d="M${x},${y - 56} q6,8 0,14 q-6,-6 0,-14Z" fill="#ffb84a"/><rect x="${x - 16}" y="${y}" width="32" height="6" rx="3" fill="#8a7fd0"/>`).join("")}
    <rect y="400" width="560" height="80" fill="#2a1f55"/><rect y="400" width="560" height="6" fill="#4b3a8f"/>
    <ellipse cx="280" cy="448" rx="210" ry="26" fill="#3a2d72"/><ellipse cx="280" cy="448" rx="190" ry="20" fill="none" stroke="#ffd54a" stroke-width="2" stroke-dasharray="6 8"/>
    ${[0, 72, 144, 216, 288].map(a => `<circle cx="${(280 + Math.cos(a * Math.PI / 180) * 150).toFixed(0)}" cy="${(448 + Math.sin(a * Math.PI / 180) * 16).toFixed(0)}" r="3" fill="#ffd54a"/>`).join("")}`,
  // Superhero HQ: a control room, with screens, consoles and a launch pad to stand on.
  Hero: `<defs><linearGradient id="bdh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d1838"/><stop offset="1" stop-color="#1d3170"/></linearGradient>
      <radialGradient id="bdg" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#2ee6c5" stop-opacity=".55"/><stop offset="1" stop-color="#2ee6c5" stop-opacity="0"/></radialGradient></defs>
    <rect width="560" height="480" fill="url(#bdh)"/>
    ${Array.from({ length: 8 }, (_, i) => `<rect x="${i * 70 + 3}" y="0" width="64" height="400" fill="#22366f" opacity=".45"/>${[30, 200, 370].map(y => `<circle cx="${i * 70 + 10}" cy="${y}" r="2.5" fill="#5d78c0"/><circle cx="${i * 70 + 60}" cy="${y}" r="2.5" fill="#5d78c0"/>`).join("")}`).join("")}
    <rect x="18" y="50" width="160" height="110" rx="10" fill="#08102a" stroke="#5d78c0" stroke-width="5"/>
    <circle cx="98" cy="105" r="40" fill="none" stroke="#2ee6c5" stroke-width="2" opacity=".7"/><circle cx="98" cy="105" r="22" fill="none" stroke="#2ee6c5" stroke-width="2" opacity=".5"/>
    <path d="M98,105 L130,80" stroke="#2ee6c5" stroke-width="3"/><circle cx="118" cy="122" r="4" fill="#ff6b8a"/><circle cx="76" cy="88" r="3" fill="#ffd54a"/>
    <rect x="382" y="50" width="160" height="110" rx="10" fill="#08102a" stroke="#5d78c0" stroke-width="5"/>
    ${[[392, 40], [412, 64], [434, 30], [458, 52], [480, 70], [500, 44], [520, 58]].map(([x, h]) => `<rect x="${x}" y="${152 - h}" width="18" height="${h}" fill="#2ee6c5" opacity=".55"/>`).join("")}
    <path d="M392,92 Q440,60 470,84 T530,70" stroke="#ffd54a" stroke-width="3" fill="none"/>
    ${Array.from({ length: 14 }, (_, i) => `<circle cx="${20 + i * 40}" cy="232" r="6" fill="${["#ffd54a", "#2ee6c5", "#ff6b8a"][i % 3]}" opacity=".85"/>`).join("")}
    <rect y="226" width="560" height="2" fill="#5d78c0" opacity=".5"/>
    ${[[10, "#2a3f80"], [430, "#2a3f80"]].map(([x, c]) => `<path d="M${x},400 L${x + 10},318 L${x + 110},318 L${x + 120},400Z" fill="${c}" stroke="#5d78c0" stroke-width="4"/>
      ${[0, 1, 2, 3].map(j => `<circle cx="${x + 28 + j * 22}" cy="342" r="7" fill="${["#ff6b8a", "#ffd54a", "#2ee6c5", "#a78bfa"][j]}"/>`).join("")}
      <rect x="${x + 24}" y="362" width="72" height="12" rx="6" fill="#08102a"/><rect x="${x + 24}" y="362" width="40" height="12" rx="6" fill="#2ee6c5" opacity=".8"/>`).join("")}
    <rect y="400" width="560" height="80" fill="#26324f"/><rect y="400" width="560" height="6" fill="#5d78c0"/>
    ${Array.from({ length: 9 }, (_, i) => `<path d="M${i * 70},406 L${i * 70 - 40},480" stroke="#334066" stroke-width="2"/>`).join("")}
    <ellipse cx="280" cy="448" rx="230" ry="40" fill="url(#bdg)"/>
    <ellipse cx="280" cy="448" rx="200" ry="26" fill="#1a2440" stroke="#ffd54a" stroke-width="5" stroke-dasharray="22 14"/>
    <ellipse cx="280" cy="448" rx="170" ry="18" fill="none" stroke="#2ee6c5" stroke-width="3"/>`,
};
const BACKDROPS = Object.fromEntries(Object.entries(BACKDROP_ART).map(([k, s]) =>
  [k, `url('data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 480" width="560" height="480" preserveAspectRatio="xMidYMax slice">${s}</svg>`)}') center bottom / cover no-repeat`]));
