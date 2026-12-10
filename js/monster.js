// The monster, drawn in SVG shapes on a 400 x 720 board with its feet on the ground line (y = 690).
// monsterArt(p) gives the <svg>. Arms, legs, eyebrows and things on top are drawn for the right side and mirrored.
const M_GROUND = 690, M_MID = 200;
const MC = { yellow: "#f6c443", red: "#e5534b", blue: "#4a8fe0", green: "#5cc46a", white: "#eef0f4", dark: "#4f4868" };
// body: [width, height, shoulder height, hip spread] (the last two as fractions of the body)
const M_BODY = { A: [170, 165, .42, .27], B: [200, 195, .45, .28], C: [146, 200, .4, .25], D: [180, 185, .55, .3], E: [136, 250, .38, .25], F: [176, 236, .42, .26] };
const M_LEGH = { A: 150, B: 140, C: 96, D: 112, E: 74 };   // how tall each kind of leg is
let monsterId = 0;

function monsterArt(p) {
  const id = "m" + (++monsterId);
  const body = MC[p.mbodyc] || MC.yellow, limb = MC[p.mlimbc] || MC.yellow, topc = MC[p.mtopc] || MC.yellow;
  const out = (c, w = 4) => `stroke="${shade(c, .62)}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const mirror = s => `<g transform="translate(400 0) scale(-1 1)">${s}</g>`, both = s => s + mirror(s);
  const tube = (d, w, c) => `<path d="${d}" stroke="${shade(c, .62)}" stroke-width="${w + 8}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const [bw, bh, shy, hipx] = M_BODY[p.mbody] || M_BODY.A, legH = M_LEGH[p.mlegs] || 120;
  const bottom = M_GROUND - legH + 22, top = bottom - bh, L = M_MID - bw / 2, R = M_MID + bw / 2;
  let s = "";

  // On top of the head: a pair of horns, ears, antennae or eyes on stalks.
  const ty = top + (p.mbody === "D" ? bh * .08 : bh * .04), tx = M_MID + bw * (p.mtop === "eye" ? .2 : .28);
  s += both({
    horn_small: `<path d="M${tx - 14},${ty + 14} Q${tx + 4},${ty - 30} ${tx + 18},${ty - 34} Q${tx + 12},${ty - 8} ${tx + 16},${ty + 12}Z" fill="${topc}" ${out(topc)}/>`,
    horn_large: `<path d="M${tx - 18},${ty + 18} C${tx - 10},${ty - 50} ${tx + 30},${ty - 70} ${tx + 44},${ty - 64} C${tx + 20},${ty - 46} ${tx + 16},${ty - 10} ${tx + 20},${ty + 14}Z" fill="${topc}" ${out(topc)}/>`,
    ear_round: `<circle cx="${tx + 6}" cy="${ty - 4}" r="30" fill="${topc}" ${out(topc)}/><circle cx="${tx + 8}" cy="${ty - 6}" r="15" fill="${shade(topc, .78)}"/>`,
    ear: `<path d="M${tx - 22},${ty + 20} L${tx + 26},${ty - 58} L${tx + 30},${ty + 18}Z" fill="${topc}" ${out(topc)}/><path d="M${tx - 6},${ty + 10} L${tx + 22},${ty - 34} L${tx + 22},${ty + 10}Z" fill="${shade(topc, .78)}"/>`,
    antenna_small: tube(`M${tx},${ty + 10} L${tx + 16},${ty - 36}`, 6, shade(topc, .85)) + `<circle cx="${tx + 18}" cy="${ty - 42}" r="13" fill="${topc}" ${out(topc)}/>`,
    antenna_large: tube(`M${tx},${ty + 10} Q${tx + 4},${ty - 50} ${tx + 34},${ty - 76}`, 6, shade(topc, .85)) + `<circle cx="${tx + 36}" cy="${ty - 82}" r="16" fill="${topc}" ${out(topc)}/>`,
    eye: tube(`M${tx},${ty + 14} Q${tx + 2},${ty - 30} ${tx + 14},${ty - 56}`, 12, topc) +
      `<circle cx="${tx + 16}" cy="${ty - 70}" r="20" fill="#fff" ${out("#cfd3dc", 3)}/><circle cx="${tx + 20}" cy="${ty - 68}" r="9" fill="#1d1b26"/><circle cx="${tx + 17}" cy="${ty - 72}" r="3" fill="#fff"/>`,
  }[p.mtop] || "");

  // Legs, from the hips down to the ground.
  const hx = bw * hipx, hy = bottom - 26, lg = shade(limb, .85);
  s += both({
    A: tube(`M${M_MID + hx},${hy} L${M_MID + hx + 6},${M_GROUND - 18}`, 34, limb) + `<ellipse cx="${M_MID + hx + 16}" cy="${M_GROUND - 12}" rx="30" ry="14" fill="${limb}" ${out(limb)}/>`,
    B: tube(`M${M_MID + hx},${hy} Q${M_MID + hx + 22},${hy + legH * .5} ${M_MID + hx + 8},${M_GROUND - 20}`, 16, limb) + `<circle cx="${M_MID + hx + 12}" cy="${M_GROUND - 16}" r="18" fill="${limb}" ${out(limb)}/>`,
    C: `<rect x="${M_MID + hx - 26}" y="${hy}" width="52" height="${M_GROUND - hy - 4}" rx="22" fill="${limb}" ${out(limb)}/><rect x="${M_MID + hx - 32}" y="${M_GROUND - 22}" width="64" height="22" rx="11" fill="${lg}" ${out(limb)}/>`,
    D: tube(`M${M_MID + hx},${hy} L${M_MID + hx + 4},${M_GROUND - 22}`, 30, limb) +
      [-14, 2, 18].map(dx => `<path d="M${M_MID + hx + dx - 7},${M_GROUND - 18} L${M_MID + hx + dx + 1},${M_GROUND + 2} L${M_MID + hx + dx + 9},${M_GROUND - 18}Z" fill="#f4f1ea" ${out("#f4f1ea", 2.5)}/>`).join("") +
      `<ellipse cx="${M_MID + hx + 4}" cy="${M_GROUND - 22}" rx="26" ry="12" fill="${limb}" ${out(limb)}/>`,
    E: `<rect x="${M_MID + hx - 18}" y="${hy}" width="36" height="${M_GROUND - hy - 16}" rx="16" fill="${limb}" ${out(limb)}/><ellipse cx="${M_MID + hx + 18}" cy="${M_GROUND - 14}" rx="40" ry="16" fill="${lg}" ${out(limb)}/>`,
  }[p.mlegs] || "");

  // The body, with a lighter tummy.
  const bodyShape = {
    A: `<ellipse cx="${M_MID}" cy="${top + bh / 2}" rx="${bw / 2}" ry="${bh / 2}"/>`,
    B: `<rect x="${L}" y="${top}" width="${bw}" height="${bh}" rx="${bw * .42}"/>`,
    C: `<ellipse cx="${M_MID}" cy="${top + bh / 2}" rx="${bw / 2}" ry="${bh / 2}"/>`,
    D: `<path d="M${M_MID - bw * .32},${top + bh * .16} Q${M_MID},${top - bh * .14} ${M_MID + bw * .32},${top + bh * .16} L${R},${top + bh * .84} Q${R},${bottom} ${M_MID + bw * .36},${bottom} L${M_MID - bw * .36},${bottom} Q${L},${bottom} ${L},${top + bh * .84}Z"/>`,
    E: `<rect x="${L}" y="${top}" width="${bw}" height="${bh}" rx="${bw / 2}"/>`,
    F: `<path d="M${L},${top + bw / 2} A${bw / 2},${bw / 2} 0 0,1 ${R},${top + bw / 2} L${R},${bottom - 10} ` +
       [0, 1, 2, 3].map(i => `Q${R - bw * (i + .5) / 4},${bottom + 14} ${R - bw * (i + 1) / 4},${bottom - 10}`).join(" ") + `Z"/>`,
  }[p.mbody] || "";
  s += `<clipPath id="${id}b">${bodyShape}</clipPath><g fill="${body}" ${out(body)}>${bodyShape}</g>` +
    `<ellipse cx="${M_MID}" cy="${bottom - bh * .18}" rx="${bw * .34}" ry="${bh * .22}" fill="${shade(body, 1.18)}" clip-path="url(#${id}b)"/>`;

  // Arms, from the shoulders.
  const sy = top + bh * shy, sx = M_MID + bw * .44;
  s += both({
    A: tube(`M${sx},${sy} Q${sx + 40},${sy + 30} ${sx + 46},${sy + 110}`, 26, limb) + `<circle cx="${sx + 46}" cy="${sy + 120}" r="20" fill="${limb}" ${out(limb)}/>`,
    B: tube(`M${sx},${sy} Q${sx + 50},${sy + 10} ${sx + 54},${sy + 80}`, 12, limb) +
       [-12, 0, 12].map(dx => tube(`M${sx + 54},${sy + 84} l${dx},18`, 6, limb)).join(""),
    C: tube(`M${sx},${sy} Q${sx + 34},${sy + 6} ${sx + 40},${sy + 70}`, 40, limb) + `<circle cx="${sx + 42}" cy="${sy + 96}" r="26" fill="${limb}" ${out(limb)}/>` +
       `<path d="M${sx + 30},${sy + 90} h18 M${sx + 30},${sy + 100} h18" stroke="${shade(limb, .62)}" stroke-width="3" stroke-linecap="round"/>`,
    D: tube(`M${sx},${sy} Q${sx + 46},${sy + 40} ${sx + 40},${sy + 130}`, 24, limb) +
       [-10, 2, 14].map(dx => `<path d="M${sx + 40 + dx - 6},${sy + 136} L${sx + 40 + dx},${sy + 158} L${sx + 40 + dx + 6},${sy + 136}Z" fill="#f4f1ea" ${out("#f4f1ea", 2.5)}/>`).join(""),
    E: tube(`M${sx},${sy} Q${sx + 40},${sy - 10} ${sx + 46},${sy - 56}`, 24, limb) + `<circle cx="${sx + 47}" cy="${sy - 66}" r="18" fill="${limb}" ${out(limb)}/>`,
  }[p.marms] || "");

  // The face: eyes, eyebrows, nose and mouth.
  const tall = p.mbody === "E" || p.mbody === "F", fy = top + bh * (tall ? .3 : .36), n = +p.meyen || 2;
  const es = n === 1 ? 1.35 : n === 2 ? 1 : .78;
  const spots = n === 1 ? [[0, 0]] : n === 2 ? [[-.21, 0], [.21, 0]] : [[-.27, .05], [0, -.09], [.27, .05]];
  const eye = (x, y, r) => {
    const iris = { human: "#7a4a26", human_green: "#3fae5a", human_blue: "#3b7be0", human_red: "#d43b3b", blue: "#3b7be0", angry_blue: "#3b7be0", angry_green: "#3fae5a", angry_red: "#d43b3b" }[p.meyes];
    const white = (fill = "#fff") => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 1.12}" fill="${fill}" stroke="#2b2b30" stroke-width="3"/>`;
    const shine = (k = 1) => `<circle cx="${x - r * .3}" cy="${y - r * .38}" r="${r * .2 * k}" fill="#fff"/>`;
    if (p.meyes === "closed_happy") return `<path d="M${x - r},${y + 4} Q${x},${y - r} ${x + r},${y + 4}" stroke="#2b2b30" stroke-width="6" fill="none" stroke-linecap="round"/>`;
    if (p.meyes === "closed_feminine") return `<path d="M${x - r},${y - 4} Q${x},${y + r * .8} ${x + r},${y - 4}" stroke="#2b2b30" stroke-width="6" fill="none" stroke-linecap="round"/>` +
      [-.7, 0, .7].map(k => `<path d="M${x + k * r},${y + r * .32} l${k * 6},${10}" stroke="#2b2b30" stroke-width="4" stroke-linecap="round"/>`).join("");
    if (p.meyes === "dead") return `<path d="M${x - r * .7},${y - r * .7} L${x + r * .7},${y + r * .7} M${x + r * .7},${y - r * .7} L${x - r * .7},${y + r * .7}" stroke="#2b2b30" stroke-width="7" stroke-linecap="round"/>`;
    if (p.meyes === "cute_dark") return `<ellipse cx="${x}" cy="${y}" rx="${r * .8}" ry="${r}" fill="#1d1b26"/>` + shine(1.6) + `<circle cx="${x + r * .3}" cy="${y + r * .35}" r="${r * .12}" fill="#fff"/>`;
    if (p.meyes === "cute_light") return white() + `<ellipse cx="${x}" cy="${y + r * .1}" rx="${r * .7}" ry="${r * .85}" fill="#8b5cf6"/><ellipse cx="${x}" cy="${y + r * .1}" rx="${r * .38}" ry="${r * .48}" fill="#1d1b26"/>` + shine(1.5);
    if (p.meyes === "yellow") return white("#f6d84a") + `<ellipse cx="${x}" cy="${y}" rx="${r * .18}" ry="${r * .8}" fill="#1d1b26"/>`;
    if (p.meyes === "red") return white("#ef5a5a") + `<circle cx="${x}" cy="${y}" r="${r * .4}" fill="#1d1b26"/>` + shine();
    if (p.meyes.startsWith("psycho")) { const k = p.meyes === "psycho_dark" ? "#1d1b26" : "#8a8f99";
      return white() + `<path d="M${x - r * .9},${y + r * .2} l${r * .3},-${r * .1} M${x + r * .9},${y - r * .1} l-${r * .3},${r * .2} M${x - r * .4},${y + r} l${r * .1},-${r * .3}" stroke="#e05a5a" stroke-width="2"/>` +
        `<circle cx="${x}" cy="${y}" r="${r * .2}" fill="${k}"/>`; }
    let e = white() + `<circle cx="${x + r * .08}" cy="${y + r * .1}" r="${r * .55}" fill="${iris}"/><circle cx="${x + r * .08}" cy="${y + r * .1}" r="${r * .26}" fill="#1d1b26"/>` + shine();
    if (p.meyes.startsWith("angry")) e += `<path d="M${x - r * 1.2},${y - r * 1.3} L${x + r * 1.2},${y - r * 1.3} L${x + r * 1.2},${y - r * .1} Z" fill="${body}" transform="${x < M_MID ? "" : `translate(${2 * x} 0) scale(-1 1)`}"/>` +
      `<path d="M${x - r * 1.1},${y - r * 1.05} L${x + r * 1.1},${y - r * .05}" stroke="#2b2b30" stroke-width="5" stroke-linecap="round" transform="${x < M_MID ? "" : `translate(${2 * x} 0) scale(-1 1)`}"/>`;
    return e;
  };
  const er = 26 * es;
  for (const [ex, ey] of spots) s += eye(M_MID + ex * bw, fy + ey * bh, er);
  const brow = { A: `<path d="M-22,0 L22,0" stroke="#2b2b30" stroke-width="10" stroke-linecap="round"/>`,
                 B: `<path d="M-22,6 Q0,-10 22,4" stroke="#2b2b30" stroke-width="6" fill="none" stroke-linecap="round"/>`,
                 C: `<path d="M-22,-8 L22,6" stroke="#2b2b30" stroke-width="9" stroke-linecap="round"/>` }[p.mbrows];
  if (brow) { const by = fy - er * 1.12 - 14, bs = n === 1 ? 1.4 : n === 3 ? .8 : 1;
    for (const [ex, ey] of n === 1 ? [[0, 0]] : n === 2 ? spots : [spots[0], spots[2]])
      s += `<g transform="translate(${M_MID + ex * bw} ${by + ey * bh}) scale(${ex > 0 ? -bs : bs} ${bs})">${brow}</g>`; }
  const eyeBottom = fy + (n === 3 ? .05 * bh : 0) + er * 1.12;
  const nose = { red: "#e5534b", brown: "#8a5a36", yellow: "#f2c84b", green: "#5cc46a", snotty: "#e5534b" }[p.mnose];
  const my = Math.max(top + bh * (tall ? .56 : .64), eyeBottom + (nose ? 34 : 18));
  if (nose) s += `<ellipse cx="${M_MID}" cy="${eyeBottom + 10}" rx="17" ry="14" fill="${nose}" ${out(nose, 3)}/><circle cx="${M_MID - 5}" cy="${eyeBottom + 5}" r="4.5" fill="#fff" opacity=".6"/>`;
  if (p.mnose === "snotty") s += `<path d="M${M_MID + 6},${eyeBottom + 22} q-2,14 4,22 a6,6 0 1,0 6,-6 q-4,-8 -4,-16Z" fill="#9be05a" stroke="#5aa02a" stroke-width="2.5"/>`;
  const mw = Math.min(bw * .5, 90), x0 = M_MID - mw / 2, x1 = M_MID + mw / 2, dk = "#4a1e22";
  const open = (depth, inside = "") => `<clipPath id="${id}m"><path d="M${x0},${my} Q${M_MID},${my + depth * 2} ${x1},${my}Z"/></clipPath>` +
    `<path d="M${x0},${my} Q${M_MID},${my + depth * 2} ${x1},${my}Z" fill="${dk}" stroke="#2b2b30" stroke-width="3" stroke-linejoin="round"/><g clip-path="url(#${id}m)">${inside}</g>`;
  const line = d => `<path d="${d}" stroke="#2b2b30" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const tongue = `<ellipse cx="${M_MID}" cy="${my + 34}" rx="${mw * .3}" ry="16" fill="#e86a7a"/>`;
  s += {
    A: open(26, tongue),
    closed_happy: line(`M${x0 + 6},${my} Q${M_MID},${my + 30} ${x1 - 6},${my}`),
    B: open(28, `<rect x="${x0}" y="${my - 2}" width="${mw}" height="14" fill="#fff"/>` + [1, 2, 3].map(i => `<path d="M${x0 + mw * i / 4},${my} v12" stroke="#d9d4cc" stroke-width="2"/>`).join("")),
    C: `<ellipse cx="${M_MID}" cy="${my + 8}" rx="14" ry="16" fill="${dk}" stroke="#2b2b30" stroke-width="3"/>`,
    D: `<ellipse cx="${M_MID}" cy="${my + 18}" rx="${mw * .36}" ry="28" fill="${dk}" stroke="#2b2b30" stroke-width="3"/><ellipse cx="${M_MID}" cy="${my + 34}" rx="${mw * .22}" ry="10" fill="#e86a7a"/>`,
    E: line(`M${x0},${my + 8} q${mw / 8},-10 ${mw / 4},0 t${mw / 4},0 t${mw / 4},0 t${mw / 4},0`),
    F: open(24, `<rect x="${M_MID - 8}" y="${my - 2}" width="16" height="16" rx="3" fill="#fff"/>` + tongue),
    G: open(26, `<rect x="${M_MID - 15}" y="${my - 2}" width="14" height="20" rx="3" fill="#fff"/><rect x="${M_MID + 1}" y="${my - 2}" width="14" height="20" rx="3" fill="#fff"/>`),
    H: line(`M${x0 + 4},${my} Q${M_MID},${my + 24} ${x1 - 4},${my}`) + `<path d="M${M_MID + 6},${my + 10} q4,22 16,20 q10,-2 6,-24Z" fill="#e86a7a" stroke="#2b2b30" stroke-width="3"/>`,
    I: open(26, `<path d="M${x0},${my - 2} ` + Array.from({ length: 6 }, (_, i) => `L${x0 + mw * (i + .5) / 6},${my + 14} L${x0 + mw * (i + 1) / 6},${my - 2}`).join(" ") + `Z" fill="#fff"/>`),
    J: open(30, `<path d="M${x0},${my - 2} ` + Array.from({ length: 8 }, (_, i) => `L${x0 + mw * (i + .5) / 8},${my + 12} L${x0 + mw * (i + 1) / 8},${my - 2}`).join(" ") + `Z" fill="#fff"/>` +
      `<path d="M${x0},${my + 64} ` + Array.from({ length: 6 }, (_, i) => `L${x0 + mw * (i + .5) / 6},${my + 38} L${x0 + mw * (i + 1) / 6},${my + 64}`).join(" ") + `Z" fill="#fff"/>`),
    closed_teeth: `<rect x="${x0 + 6}" y="${my - 2}" width="${mw - 12}" height="22" rx="8" fill="#fff" stroke="#2b2b30" stroke-width="3.5"/>` +
      `<path d="M${x0 + 6},${my + 9} h${mw - 12}` + [1, 2, 3].map(i => ` M${x0 + 6 + (mw - 12) * i / 4},${my - 2} v22`).join("") + `" stroke="#2b2b30" stroke-width="2.5"/>`,
    closed_fangs: line(`M${x0 + 4},${my} Q${M_MID},${my + 20} ${x1 - 4},${my}`) +
      [-1, 1].map(k => `<path d="M${M_MID + k * mw * .22 - 7},${my + 9} L${M_MID + k * mw * .22},${my + 28} L${M_MID + k * mw * .22 + 7},${my + 8}Z" fill="#fff" stroke="#2b2b30" stroke-width="2.5" stroke-linejoin="round"/>`).join(""),
    closed_sad: line(`M${x0 + 8},${my + 18} Q${M_MID},${my - 6} ${x1 - 8},${my + 18}`),
  }[p.mmouth] || "";
  return `<svg viewBox="0 0 400 720" width="400" height="720" overflow="visible" style="position:absolute;left:0;top:0;overflow:visible">${s}</svg>`;
}
// An option button for a monster slot: the monster drawn with that choice, cropped to the part it changes.
function monsterThumb(k, v) {
  const p = { ...save.pick, [k]: v }, [bw, bh] = M_BODY[p.mbody] || M_BODY.A, top = M_GROUND - (M_LEGH[p.mlegs] || 120) + 22 - bh;
  const face = ["meyes", "meyen", "mbrows", "mmouth", "mnose"].includes(k), head = k === "mtop" || k === "mtopc";
  const box = face ? [M_MID - 110, top + bh * .1, 220] : head ? [M_MID - 130, top - 110, 260] : [M_MID - 230, top - 100, 460 + Math.max(0, M_GROUND + 10 - (top - 100) - 460)];
  return `<span class="pthumb">${monsterArt(p).replace('viewBox="0 0 400 720" width="400" height="720" overflow="visible" style="position:absolute;left:0;top:0;overflow:visible"',
    `viewBox="${box[0]} ${box[1]} ${box[2]} ${box[2]}" width="100%" height="100%"`)}</span>`;
}
