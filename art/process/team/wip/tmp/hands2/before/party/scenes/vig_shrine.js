// A Shrine (`shrine`, 600 x 540): the picture on the shrine's story page (2026-12-04). "A font of black water before
// a saint with no face": a pointed niche cut in dark ashlar, the saint standing in it, robed, hands folded, the face a
// smooth blank oval under the veil; before it a stone font on a column, brimming with black water that holds the
// candle's reflection; votive candles on the step, some long out. Engraving style, double-ruled border like the
// crypt offer's. Usage: node scenes/vig_shrine.js <out.svg>
'use strict';
const fs = require('fs');
const W = 600, H = 540;
const S = require('./lik')({ W, H, HZ: -40, E: 2.2, FL: 300, CX: 300, seed: 4407, wob: { f: 0.15, s: 0.6 }, gritF: 2.0, minInk: 0.6, minHeavy: 1.0, gaps: [1.8, 2.2, 2.6, 3.2, 4], minHatchW: 0.5, minBand: 0.9, shadowTint: '#1c1610' });
const { f1, INK, raw, layer, cel, mix, glow } = S;
const BK = require('./battle_li')(S), G = require('./battle_kit_g1')(S, BK);
const C = require('./crypt_kit')(S, G);
const { MURK, LIME, LIMED, AMBER } = C;
const rng = require('../engine').rng;
const R = rng(4407);

// the light: the candles on the step before the font, low and a little left of centre
const LX = 250, LY = 420;
const warm = (x, y, r = 330) => Math.max(0, 1 - Math.hypot(x - LX, (y - LY) * 0.85) / r);
const lit = (col, x, y, k = 1.1, r) => C.lit(col, Math.pow(warm(x, y, r), 1.1) * k, 0);
const arc = (cx, cy, rx, ry, a0, a1, n = 24) => { const o = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; o.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]); } return o; };

layer('far');
raw(`<rect width="${W}" height="${H}" fill="${MURK}"/>`);
// ---- the wall: dark ashlar in uneven courses, warmer toward the light, joints in ink
{
  let y = 0, row = 0;
  while (y < 380) {
    const h = 44 + Math.floor(R() * 10);
    let x = -Math.floor(R() * 60);
    while (x < W) {
      const w = 70 + Math.floor(R() * 60), cx = x + w / 2, cy = y + h / 2;
      const base = mix('#3a332a', '#2a241d', R() * 0.6);
      raw(cel([[x + 2, y + 2], [x + w - 2, y + 2], [x + w - 2, y + h - 2], [x + 2, y + h - 2]], { Z: 6, fill: lit(base, cx, cy, 0.9), band: 1.6, tex: 'url(#mottle)', texOp: 0.45 }));
      if (R() < 0.3) raw(C.pl([[x + 10 + R() * (w - 30), y + 8 + R() * (h - 20)], [x + 18 + R() * (w - 30), y + 12 + R() * (h - 20)]], 0.8, INK, 0.5));
      x += w;
    }
    y += h; row++;
  }
}
// ---- the niche: a pointed recess, its back in deep shadow, the reveal (its stone lip) lit on the right
const NX0 = 168, NX1 = 432, NY0 = 46, NY1 = 352, NS = 190;   // niche: sides, apex, sill, springing
const niche = (inset) => {
  const x0 = NX0 + inset, x1 = NX1 - inset, cx = (x0 + x1) / 2, w = (x1 - x0) / 2, h = NS - NY0 - inset * 0.6;
  const Rr = (w * w + h * h) / (2 * w), cl = x0 + Rr, cr = x1 - Rr, at = Math.atan2(h, cx - cl);
  // the jambs as points every 12 px, so the ink's wobble cannot bow them into hanging cords (art critic 2026-12-04)
  const pts = [];
  for (let y = NY1; y > NS; y -= 12) pts.push([x0, y]);
  const arcAt = pts.length;
  for (let i = 0; i <= 20; i++) { const a = Math.PI + (at - Math.PI) * i / 20; pts.push([cl + Rr * Math.cos(a), NS - Rr * Math.sin(a)]); }
  for (let i = 0; i <= 20; i++) { const a = (Math.PI - at) * (1 - i / 20); pts.push([cr + Rr * Math.cos(a), NS - Rr * Math.sin(a)]); }
  for (let y = NS + 12; y <= NY1; y += 12) pts.push([x1, y]);
  pts.arc = pts.slice(arcAt, arcAt + 42);
  return pts;
};
const outerN = niche(0), innerN = niche(22);
raw(cel(outerN, { Z: 3, fill: lit('#6e6452', 300, 200, 0.9), band: 2, tex: 'url(#mottle)', texOp: 0.4 }));
raw(`<path d="${S.p2(outerN)}" fill="${S.hatchA(3)}" opacity="0.35"/>`);
raw(`<path d="${S.p2(innerN)}" fill="#120e0a"/>`);
// the niche's back: a soft warm falloff from below, so the saint stands out of the dark
raw(glow(300, 330, 150, 220, AMBER, 0.12));
// voussoir joints on the reveal
for (let i = 1; i < 12; i++) { const A = outerN.arc, B = innerN.arc, a = A[Math.round(i / 12 * (A.length - 1))], b = B[Math.round(i / 12 * (B.length - 1))]; raw(C.pl([a, b], 1.1, INK, 0.7)); }
raw(C.inkS(outerN, 2.2) + C.inkS(innerN, 1.6));
// ---- the saint: robed, a veil over the head, hands folded at the breast, the face a smooth blank oval
{
  const cx = 300, top = 96, hem = NY1 - 4;
  // the whole figure as one soft outline: veil over the head, sloping shoulders, the robe falling and flaring to the hem
  const body = `M${cx},${top - 16} C${cx + 30},${top - 16} ${cx + 42},${top + 26} ${cx + 38},${top + 68} ` +
    `C${cx + 54},${top + 84} ${cx + 64},${top + 108} ${cx + 62},${top + 150} C${cx + 66},${top + 200} ${cx + 72},${top + 246} ${cx + 80},${hem} ` +
    `Q${cx + 40},${hem + 6} ${cx},${hem - 4} Q${cx - 40},${hem + 6} ${cx - 80},${hem} ` +
    `C${cx - 72},${top + 246} ${cx - 66},${top + 200} ${cx - 62},${top + 150} C${cx - 64},${top + 108} ${cx - 54},${top + 84} ${cx - 38},${top + 68} ` +
    `C${cx - 42},${top + 26} ${cx - 30},${top - 16} ${cx},${top - 16} Z`;
  const gid = S.id('saint');
  raw(`<defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${lit('#5a5244', cx - 60, 260, 0.9)}"/>` +
    `<stop offset="0.55" stop-color="${lit(LIMED, cx + 10, 260, 1.05, 380)}"/><stop offset="1" stop-color="${lit('#6e6452', cx + 70, 260, 0.9)}"/></linearGradient></defs>`);
  raw(`<path d="${body}" fill="url(#${gid})"/><path d="${body}" fill="url(#mottle)" opacity="0.4"/>`);
  // the shaded left flank, hatched
  const flank = `M${cx - 38},${top + 68} C${cx - 54},${top + 84} ${cx - 64},${top + 108} ${cx - 62},${top + 150} C${cx - 66},${top + 200} ${cx - 72},${top + 246} ${cx - 80},${hem} ` +
    `Q${cx - 60},${hem + 3} ${cx - 44},${hem} C${cx - 46},${top + 230} ${cx - 44},${top + 160} ${cx - 30},${top + 76} Z`;
  raw(`<path d="${flank}" fill="#1c1610" opacity="0.35"/><path d="${flank}" fill="${S.hatchA(2)}" opacity="0.7"/>`);
  // folds: long troughs from under the hands to the hem, curving out with the robe; dark on the light's far side
  for (const [x0, x1, w, d] of [[-28, -40, 7, 0.55], [-10, -14, 6, 0.45], [8, 12, 5, 0.32], [26, 40, 6, 0.28], [44, 62, 5, 0.22]]) {
    const y0 = top + 150, y1 = hem - 2;
    const f = `M${cx + x0},${y0} Q${cx + (x0 + x1) / 2 - 4},${(y0 + y1) / 2} ${cx + x1 - w},${y1} L${cx + x1 + w},${y1} Q${cx + (x0 + x1) / 2 + 4},${(y0 + y1) / 2} ${cx + x0 + 2},${y0} Z`;
    raw(`<path d="${f}" fill="#1c1610" opacity="${d}"/>`);
    raw(`<path d="M${cx + x0 + 4},${y0 + 10} Q${cx + (x0 + x1) / 2 + 6},${(y0 + y1) / 2} ${cx + x1 + w + 3},${y1}" stroke="#f0e2c0" stroke-width="1.2" fill="none" opacity="0.35"/>`);
  }
  // the veil's edge round the face, and the face: an oval with nothing on it, catching the light
  raw(`<ellipse cx="${cx + 2}" cy="${top + 36}" rx="16" ry="24" fill="${lit(LIME, cx, top + 60, 1.2, 380)}" stroke="${INK}" stroke-width="1.2"/>`);
  raw(`<path d="M${cx - 22},${top + 44} Q${cx - 22},${top + 2} ${cx + 1},${top} Q${cx + 24},${top + 2} ${cx + 24},${top + 44} Q${cx + 12},${top + 16} ${cx + 1},${top + 14} Q${cx - 10},${top + 16} ${cx - 22},${top + 44} Z" fill="#1c1610" opacity="0.55"/>`);   // the hood's shadow over the brow
  for (let gx = cx - 10; gx <= cx + 12; gx += 4) raw(`<path d="M${gx},${top + 16} L${gx + 0.5},${top + 62}" stroke="#1c1610" stroke-width="0.8" opacity="0.3"/>`);   // the veil, thin as gauze, over the face
  // the veil's fall over the shoulders: two curved hems
  raw(`<path d="M${cx - 38},${top + 68} Q${cx},${top + 94} ${cx + 38},${top + 68}" stroke="${INK}" stroke-width="1.6" fill="none"/>`);
  raw(`<path d="M${cx - 50},${top + 92} Q${cx},${top + 124} ${cx + 50},${top + 92}" stroke="${INK}" stroke-width="1.2" fill="none" opacity="0.7"/>`);
  // the sleeves meeting at the breast, the hands folded palm to palm above them
  const sl = `M${cx - 44},${top + 150} Q${cx - 24},${top + 128} ${cx - 2},${top + 136} L${cx - 2},${top + 152} Q${cx - 24},${top + 150} ${cx - 44},${top + 166} Z`;
  const sr = `M${cx + 44},${top + 150} Q${cx + 24},${top + 128} ${cx + 2},${top + 136} L${cx + 2},${top + 152} Q${cx + 24},${top + 150} ${cx + 44},${top + 166} Z`;
  raw(`<path d="${sl}" fill="${lit('#5e5646', cx - 20, top + 150, 0.9)}" stroke="${INK}" stroke-width="1.4"/><path d="${sr}" fill="${lit(LIMED, cx + 20, top + 150, 1.0, 380)}" stroke="${INK}" stroke-width="1.4"/>`);
  raw(`<path d="M${cx - 11},${top + 140} Q${cx - 12},${top + 118} ${cx - 3},${top + 104} Q${cx},${top + 100} ${cx + 3},${top + 104} Q${cx + 12},${top + 118} ${cx + 11},${top + 140} Z" fill="${lit(LIME, cx, top + 120, 1.15, 380)}" stroke="${INK}" stroke-width="1.3"/>`);
  raw(`<path d="M${cx},${top + 104} L${cx},${top + 139} M${cx - 5},${top + 112} L${cx - 6},${top + 136} M${cx + 5},${top + 112} L${cx + 6},${top + 136}" stroke="${INK}" stroke-width="0.8" opacity="0.6"/>`);   // palm to palm, the fingers
  raw(`<path d="${body}" fill="none" stroke="${INK}" stroke-width="2"/>`);
  // the plinth under the feet, its front lit
  raw(cel([[cx - 88, hem], [cx + 88, hem], [cx + 94, hem + 18], [cx - 94, hem + 18]], { Z: 2, fill: lit(LIMED, cx, hem, 1.0), band: 2 }));
}
// ---- the floor: big flags in perspective, warm round the font
{
  raw(`<rect x="0" y="372" width="${W}" height="${H - 372}" fill="#221c16"/>`);
  for (let i = 0; i < 7; i++) { const y = 372 + Math.pow(i / 6, 1.6) * 170; raw(C.pl([[0, y], [W, y]], 1 + i * 0.25, INK, 0.55)); }
  for (let k = -6; k <= 6; k++) raw(C.pl([[300 + k * 40, 372], [300 + k * 120, H]], 1.2, INK, 0.45));
  raw(glow(LX, LY + 30, 260, 110, AMBER, 0.18));
}
// ---- the step under the niche, candles on it, some out, wax spilled over its edge
{
  raw(cel([[110, 352], [490, 352], [500, 380], [100, 380]], { Z: 2, fill: lit('#5e5444', 300, 370, 1.0), band: 2.4, tex: 'url(#mottle)', texOp: 0.4 }));
  const spots = [[132, 0], [150, 1], [176, 0], [204, 2], [226, 1], [380, 1], [402, 0], [428, 2], [452, 0], [470, 1]];
  for (const [x, kind] of spots) {
    const hgt = 14 + R() * 26, out = kind === 0 && R() < 0.7;
    raw(C.candle(x, 356, hgt, 5 + R() * 2, { Z: 2, out, gop: 0.22 }));
  }
  for (const x of [140, 214, 392, 446]) raw(C.pl([[x, 364], [x + 0.5, 372 + R() * 6]], 2.2, '#d8c8a0', 0.8));   // wax runs down the step's face
  raw(`<rect x="100" y="380" width="400" height="10" fill="#0a0806" opacity="0.5"/>`);   // the step's shadow on the floor
}
// ---- the font: a stone bowl on a short column, brimming with black water that holds the light
{
  const cx = 300, ty = 418, rx = 150, ry = 32;
  // column and foot
  raw(cel([[cx - 34, ty + 30], [cx + 34, ty + 30], [cx + 40, 500], [cx - 40, 500]], { Z: 1.5, fill: lit('#6a604e', cx, 470, 1.1), band: 3, tex: 'url(#mottle)', texOp: 0.4 }));
  raw(cel([[cx - 70, 500], [cx + 70, 500], [cx + 80, 524], [cx - 80, 524]], { Z: 1.5, fill: lit('#5e5444', cx, 512, 1.0), band: 3 }));
  // the bowl: its outer face under the rim
  const bowl = arc(cx, ty, rx, ry, 0, Math.PI).concat(arc(cx, ty + 4, rx * 0.62, 56, Math.PI, 0).map(p => [p[0], p[1]]));
  const bowlFace = arc(cx, ty, rx, 60, Math.PI, 0).concat(arc(cx, ty, rx, ry, 0, Math.PI));
  raw(cel(bowlFace, { Z: 1.5, fill: lit('#7a6e58', cx + 40, ty + 30, 1.2), band: 4, tex: 'url(#mottle)', texOp: 0.4 }));
  raw(`<path d="${S.p2(bowlFace)}" fill="${S.hatchA(1.5)}" opacity="0.3"/>`);
  raw(C.inkS(bowlFace, 2));   // inked before the rim, so its line cannot cut into the basin
  // the rim, then the water inside it: black, a little blue at the edge, the candle's reflection a broken amber streak
  const rim = arc(cx, ty, rx, ry, 0, Math.PI * 2, 48);
  raw(`<path d="${S.p2(rim)}" fill="${lit('#8a7e66', cx, ty, 1.2)}" stroke="${INK}" stroke-width="2"/>`);
  const water = arc(cx, ty + 2, rx - 12, ry - 7, 0, Math.PI * 2, 48);
  raw(`<path d="${S.p2(water)}" fill="#07090c"/>`);
  raw(`<ellipse cx="${cx}" cy="${ty + 2}" rx="${rx - 14}" ry="${ry - 9}" fill="none" stroke="#2a3a48" stroke-width="2" opacity="0.6"/>`);
  // the step candles mirrored in the black water: thin upright streaks, each broken once
  for (const x of [204, 226, 380, 402]) raw(`<ellipse cx="${x}" cy="${ty - 6}" rx="1.3" ry="4" fill="#f0b860" opacity="0.55"/><ellipse cx="${x}" cy="${ty + 3}" rx="1.1" ry="2.4" fill="#f0b860" opacity="0.3"/>`);

}
// ---- a low candle on the floor at the left, the main light, its glow and a long shadow of the font to the right
raw(C.candle(96, 500, 30, 8, { Z: 1, gop: 0.5 }));
raw(`<path d="M340,500 L600,540 L600,520 L360,488 Z" fill="#0a0806" opacity="0.4"/>`);
// ---- darken the edges so the eye stays on the saint and the font
{
  const lg = S.id('vg');
  raw(`<defs><radialGradient id="${lg}" cx="300" cy="300" r="380" gradientUnits="userSpaceOnUse"><stop offset="0.45" stop-color="${MURK}" stop-opacity="0"/><stop offset="0.8" stop-color="${MURK}" stop-opacity="0.55"/><stop offset="1" stop-color="${MURK}" stop-opacity="0.9"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#${lg})"/>`);
}
// ---- the border: a thin double inked rule, a rubric dot at the corners
raw(`<rect x="7" y="7" width="${W - 14}" height="${H - 14}" fill="none" stroke="${INK}" stroke-width="2.4"/><rect x="12" y="12" width="${W - 24}" height="${H - 24}" fill="none" stroke="${INK}" stroke-width="0.9"/>`);
for (const [x, y] of [[7, 7], [W - 7, 7], [7, H - 7], [W - 7, H - 7]]) raw(`<circle cx="${x}" cy="${y}" r="3.4" fill="#83321f" stroke="${INK}" stroke-width="0.8"/>`);
fs.writeFileSync(process.argv[2] || 'shrine.svg', S.svgLayer('far'));
console.log('shrine written');
