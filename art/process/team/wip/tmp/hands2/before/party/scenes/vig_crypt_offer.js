// The Abbot's offer (`crypt_offer`, 640 x 400): the vignette in the panel where the Abbot offers the crypt at the
// first church visit (art brief 2026-12-03). The stair down, seen from the top: worn steps descending into darkness
// between close walls under a low vault, the Abbot's hand holding a candle in the foreground, a glimpse of an ossuary
// shelf at the bottom. Engraving style, framed as a manuscript illustration with a thin inked border (it sits on
// parchment). Usage: node scenes/vig_crypt_offer.js <out.svg>
'use strict';
const fs = require('fs');
const W = 640, H = 400;
const S = require('./lik')({ W, H, HZ: -40, E: 2.2, FL: 300, CX: 300, seed: 3301, wob: { f: 0.15, s: 0.6 }, gritF: 2.0, minInk: 0.6, minHeavy: 1.0, gaps: [1.8, 2.2, 2.6, 3.2, 4], minHatchW: 0.5, minBand: 0.9, shadowTint: '#1c1610' });
const { P, K, pp, p2, f1, INK, raw, layer, cel, hatch3, mix, R, glow, smooth, chip, tone, ashlar } = S;
const rng = require('../engine').rng;
const BK = require('./battle_li')(S), G = require('./battle_kit_g1')(S, BK);
const C = require('./crypt_kit')(S, G);
const { MURK, LIME, LIMED, BONE, WAX, AMBER } = C;

// the candle is the light: near the lower right, about at hip height of the step under us
const CAND = [0.55, 1.25, 1.2];
const warm = (X, Y, Z) => Math.max(0, 1 - Math.hypot(X - CAND[0], (Y - CAND[1]) * 0.7, Z - CAND[2]) / 7.5);
const shade = (col, X, Y, Z) => C.lit(col, Math.pow(warm(X, Y, Z), 1.2) * 1.15, 0);
const HW = 0.85;                                     // half the stair's width
const STEP = (i) => ({ z: 1.7 + i * 0.42, y: -0.2 - i * 0.28 });   // deep old steps: about nine show before the dark

layer('far');
raw(`<rect width="${W}" height="${H}" fill="${MURK}"/>`);
// ---- the bottom: the stair opening into the ossuary, a shelf of skulls and long bones just caught by the light
{
  const zb = STEP(11).z + 0.4, yb = STEP(11).y;
  const at = (s, t) => [-2 + s, yb + t, zb + 1.2];
  raw(`<path d="${pp([at(0, 0), at(4, 0), at(4, 2.4), at(0, 2.4)])}" fill="#14100c"/>`);
  raw(`<path d="${p2([P(-2, yb, zb - 0.4), P(2, yb, zb - 0.4), P(2, yb, zb + 1.2), P(-2, yb, zb + 1.2)])}" fill="#2a2218"/>`);
  { const c = P(0.9, yb + 0.35, zb + 1.1); raw(glow(c[0], c[1] - 6, 110, 80, AMBER, 0.55) + C.candle(c[0], c[1], 9, 1.8, { Z: zb })); }
  for (const t0 of [0.35, 1.05]) { raw(`<path d="${pp([at(0.6, t0 - 0.05), at(3.4, t0 - 0.05), at(3.4, t0 + 0.55), at(0.6, t0 + 0.55)])}" fill="#0a0806"/>`); raw(C.boneCourse((s, t) => [-1.4 + s, yb + t0 + t, zb + 1.2], 2.8, 0.55, { shade: (c, X, Y, Z) => mix(c, MURK, 0.3), skulls: [0.55] })); }
}
// the floor under the walls (the landing, then the stair as a ramp), the springing of the vault over it
const fy = (z) => -0.2 - Math.max(0, (z - 1.7) / 0.42) * 0.28, sy = (z) => fy(z) + 2.05, ZW0 = 0.55, ZW1 = STEP(12).z + 0.3;
const lw = (z) => Math.max(0.5, K(z) * 0.0035);
const warmS = (X, Y, Z) => Math.max(0, 1 - Math.hypot(X - CAND[0], (Y - CAND[1]) * 0.8, Z - CAND[2]) / 4.6);
const stoneT = (X, Y, Z, base) => C.lit(base, Math.pow(warmS(X, Y, Z), 1.15) * 1.25, 0);
// ---- the walls of the stairwell: close-jointed ashlar, courses level (they step past the sloping stair), lit near the
// candle, swallowed further down. Filled in thin slabs back to front, then the courses and joints drawn over.
for (const sd of [-1, 1]) {
  const X = sd * HW;
  for (let z = ZW1; z > ZW0; z -= 0.12) {
    const z0 = Math.max(ZW0, z - 0.14), ym = (fy(z) + sy(z)) / 2;
    raw(`<path d="${p2([P(X, fy(z0) - 0.3, z0), P(X, sy(z0), z0), P(X, sy(z), z), P(X, fy(z) - 0.3, z)])}" fill="${stoneT(X, ym, z, mix(LIME, LIMED, 0.3))}"/>`);
  }
  const sr = rng(77 + sd);
  for (let k = -18; k < 14; k++) {
    const Y0 = k * 0.27, Y1 = Y0 + 0.27;
    let za = null, zb = null;
    for (let z = ZW0; z <= ZW1; z += 0.02) { if (Y1 > fy(z) - 0.3 && Y0 < sy(z)) { if (za === null) za = z; zb = z; } }
    if (za === null) continue;
    const zl = Math.max(za, ZW0), zr = Math.min(zb, ZW1);
    // a few stones a shade lighter or darker, and the head joints, staggered course by course
    for (let z = zl + ((k & 1) ? 0.22 : 0); z < zr; z += 0.44) {
      const z1 = Math.min(zr, z + 0.44), Ya = Math.max(Y0, fy(z1) - 0.3), Yb = Math.min(Y1, sy(z));
      if (Yb <= Ya) continue;
      const v = sr();
      if (v < 0.35) raw(`<path d="${p2([P(X, Ya, z), P(X, Yb, z), P(X, Yb, z1), P(X, Ya, z1)])}" fill="${v < 0.18 ? '#000' : '#f0e0c0'}" opacity="${f1(0.06 + sr() * 0.08)}"/>`);
      if (z > zl + 0.01) raw(C.pl([P(X, Math.max(Y0, fy(z) - 0.3), z), P(X, Math.min(Y1, sy(z)), z)], lw(z), INK, 0.55));
    }
    // the bed joint, with a lit lip under it
    const pts = []; for (let z = zl; z <= zr + 0.001; z += 0.1) pts.push(P(X, Y0, Math.min(z, zr)));
    if (pts.length > 1) raw(C.pl(pts, lw((zl + zr) / 2), INK, 0.6) + C.pl(pts.map(q => [q[0], q[1] + 1.2]), lw((zl + zr) / 2) * 0.6, '#f4e6c8', 0.18 * warm(X, Y0, zl)));
  }
}
// ---- the low barrel vault over the stair, stepping down with it: slabs across its curve, voussoir courses along it,
// a stronger transverse arch every few feet
{
  const V = (a, z) => [-HW * Math.cos(a), sy(z) + 0.5 * Math.sin(a), z], NA = 14;
  for (let z = ZW1; z > ZW0; z -= 0.12) {
    const z0 = Math.max(ZW0, z - 0.14);
    for (let i = 0; i < NA; i++) { const a0 = Math.PI * i / NA, a1 = Math.PI * (i + 1) / NA, m = V((a0 + a1) / 2, z), col = stoneT(m[0], m[1], z, mix(LIME, LIMED, 0.6));
      raw(`<path d="${p2([P(...V(a0, z0)), P(...V(a1, z0)), P(...V(a1, z)), P(...V(a0, z))])}" fill="${col}" stroke="${col}" stroke-width="0.6"/>`); }
  }
  for (let k = 1; k < 7; k++) { const a = Math.PI * k / 7, pts = []; for (let z = ZW0; z <= ZW1; z += 0.1) pts.push(P(...V(a, z))); raw(C.pl(pts, 0.9, INK, 0.5)); }
  for (let z = ZW0 + 0.3, j = 0; z < ZW1; z += 0.36, j++) for (let k = 0; k < 7; k++) { if ((k + j) % 2) continue; const pts = []; for (let i = 0; i <= 4; i++) pts.push(P(...V(Math.PI * (k + i / 4) / 7, z))); raw(C.pl(pts, lw(z), INK, 0.5)); }
  for (const z of [1.15, 2.9, 4.7]) { const ring = []; for (let i = 0; i <= 20; i++) ring.push(P(...V(Math.PI * i / 20, z))); const ring2 = ring.map((q, i) => P(...V(Math.PI * i / 20, z + 0.22))); raw(`<path d="${p2(ring.concat(ring2.reverse()))}" fill="${stoneT(0, sy(z) + 0.4, z, LIMED)}" stroke="${INK}" stroke-width="${f1(lw(z) * 1.6)}"/>`); }
}
// ---- the steps: treads worn hollow in the middle, nosings rounded and polished, far ones swallowed by the dark
raw(cel([P(-HW, -0.2, 0.9), P(HW, -0.2, 0.9), P(HW, -0.2, 1.7), P(-HW, -0.2, 1.7)], { Z: 1.2, fill: shade(mix(LIMED, '#a89070', 0.35), 0, -0.2, 1.3), band: 0.6, tex: 'url(#mottle)', texOp: 0.25 }));   // the landing we stand on
for (let i = 11; i >= 0; i--) {
  const { z, y } = STEP(i), zn = STEP(i + 1).z;
  const tread = [P(-HW, y, z), P(HW, y, z), P(HW, y, zn), P(-HW, y, zn)];
  const lt = warm(0, y, z);
  // (a descending stair's risers face away from the top: only the treads and their nosings show)
  raw(cel(tread, { Z: z, fill: stoneT(0, y, z, mix(LIME, '#a89070', 0.3)), band: 0.6, tex: 'url(#mottle)', texOp: 0.25 }));
  // the drop to the next step: a hard dark line at the back of this tread; the nosing at its front catches the light
  raw(C.pl([P(-HW, y, zn), P(HW, y, zn)], Math.max(1.4, K(zn) * 0.03), '#060403', 0.95));
  // the nosing, worn down in a shallow dip in the middle where the feet go, its lip catching the light
  raw(C.pl([P(-HW * 0.95, y, z + 0.015), P(-HW * 0.4, y - 0.01, z + 0.012), P(0, y - 0.045, z + 0.03), P(HW * 0.4, y - 0.01, z + 0.012), P(HW * 0.95, y, z + 0.015)], Math.max(0.8, K(z) * 0.012), '#f4e4c4', 0.2 + lt * 0.55));
  raw(C.pl([P(-HW * 0.4, y - 0.012, z + 0.05), P(0, y - 0.05, z + 0.07), P(HW * 0.4, y - 0.012, z + 0.05)], Math.max(0.6, K(z) * 0.008), INK, 0.35));
  if (i % 3 === 1) raw(C.pl([P(-HW + 0.2 + (i % 5) * 0.1, y, z + 0.08), P(-HW + 0.32 + (i % 5) * 0.1, y, z + 0.17)], Math.max(0.5, K(z) * 0.005), INK, 0.5));   // a crack
  if (i === 2) { const c = P(-HW * 0.7, y, z + 0.15); raw(C.candle(c[0], c[1], K(z) * 0.06, K(z) * 0.015, { Z: z, out: true })); }   // a stub someone left, out
}
// ---- darkness down the stair: stepped veils, cut round the candle
{ // the light: one smooth falloff centred on the candle's flame, the corners near black; the foot of the stair darker still
  const lg = 'vl' + 3301, sg = 'vs' + 3301;
  raw(`<defs><radialGradient id="${lg}" cx="456" cy="200" r="560" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${MURK}" stop-opacity="0"/><stop offset="0.2" stop-color="${MURK}" stop-opacity="0.04"/><stop offset="0.42" stop-color="${MURK}" stop-opacity="0.4"/><stop offset="0.68" stop-color="${MURK}" stop-opacity="0.78"/><stop offset="1" stop-color="${MURK}" stop-opacity="0.95"/></radialGradient>` +
    `<radialGradient id="${sg}" cx="300" cy="178" r="120" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${MURK}" stop-opacity="0.72"/><stop offset="0.55" stop-color="${MURK}" stop-opacity="0.45"/><stop offset="1" stop-color="${MURK}" stop-opacity="0"/></radialGradient></defs>`);
  raw(`<rect width="${W}" height="${H}" fill="url(#${sg})"/><rect width="${W}" height="${H}" fill="url(#${lg})"/>`);
}
raw(glow(...P(...CAND), 160, 130, AMBER, 0.22));

// ---- the Abbot's hand in the foreground, lower right, holding the candle out over the stair
{
  const ox = 500, oy = 330;
  // the black habit's sleeve, wide, its cuff turned back, from the frame's edge
  const sl = [[W + 20, 250], [W + 20, H + 20], [560, H + 20], [520, 372], [506, 342], [522, 318], [560, 300], [600, 270]];
  raw(cel(sl, { Z: 1, fill: '#24201c', band: 6, tex: 'url(#mottle)', texOp: 0.5 }) + `<path d="${p2(sl)}" fill="${S.hatchA(1)}" opacity="0.5"/>`);
  raw(C.pl([[518, 330], [540, 360], [560, 396]], 2.4, '#4a4238', 0.8) + C.pl([[540, 310], [586, 290], [620, 268]], 1.8, '#5a5248', 0.7));
  // the candlestick: an iron drip pan and stem, the candle tall and burning, a run of wax
  raw(cel([[430, 284], [482, 284], [476, 292], [436, 292]], { Z: 1, fill: '#3a342c', band: 2 }) + C.pl([[456, 292], [457, 362]], 7, INK) + C.pl([[456, 292], [457, 362]], 4.4, '#4a443a'));
  raw(C.candle(456, 284, 74, 6.5, { Z: 1, gop: 0.5 }) + glow(456, 194, 170, 150, AMBER, 0.28));
  // the hand: an old man's right hand closed round the stem, seen from the back: the fingers wrap the stem in four
  // stacked bands, their knuckles a row of bumps at the right, the thumb over the top, the wrist into the cuff
  const skin = '#c8a888', skinD = '#7a5a44', skinL = '#f0dcc4';
  const fist = [[446, 306], [466, 296], [496, 296], [522, 306], [538, 328], [536, 352], [520, 368], [494, 374], [466, 372], [448, 362], [440, 340], [440, 320]];
  raw(C.fillS(fist, skin));
  raw(C.fillS([[440, 344], [470, 352], [504, 356], [534, 346], [530, 362], [500, 374], [466, 373], [446, 362]], skinD, 0.45));   // the underside in shade
  raw(C.fillS([[470, 302], [500, 300], [520, 310], [510, 318], [486, 314]], skinL, 0.5));                                       // the light on the back of the hand
  // the finger bands, top to bottom, each a little more in shadow; the crease between them, a nail edge at the left
  for (let k = 0; k < 4; k++) {
    const y0 = 312 + k * 15;
    raw(C.pl([[442, y0 + 2], [458, y0 - 1], [478, y0], [494, y0 + 2]], 1.3, mix(INK, skinD, 0.3), 0.8));
    raw(C.fillS([[497, y0 - 3], [504, y0 - 2], [505, y0 + 4], [498, y0 + 5], [493, y0 + 1]], mix(skin, '#e8c8a8', 0.25), 0.55));   // the knuckle
    raw(C.pl([[493, y0 - 3], [500, y0 - 6], [506, y0 - 3]], 1, skinL, 0.7) + C.pl([[452, y0 + 6], [470, y0 + 6]], 0.8, skinD, 0.35));
  }
  raw(C.pl([[506, 312], [520, 330], [524, 352]], 1.1, '#7a6a90', 0.35) + C.pl([[512, 322], [530, 338]], 0.9, skinD, 0.4));   // a vein, a tendon
  // the thumb over the top of the fist, its tip pressed on the stem
  const th = [[500, 300], [484, 290], [466, 286], [454, 290], [456, 298], [470, 300], [488, 306]];
  raw(C.fillS(th, mix(skin, '#e8c8a8', 0.2)) + C.inkS(th, 1.3) + C.pl([[458, 290], [466, 288]], 1.6, skinL, 0.8) + C.pl([[476, 296], [490, 302]], 0.9, skinD, 0.5));
  raw(C.inkS(fist, 1.6));
  // the cuff of the habit over the wrist
  const cuff = [[528, 300], [560, 290], [584, 330], [570, 382], [540, 390], [530, 360], [536, 330]];
  raw(cel(cuff, { Z: 1, fill: '#2e2924', band: 4, tex: 'url(#mottle)', texOp: 0.5 }) + C.pl([[532, 304], [538, 340], [534, 380]], 2.2, '#5a5248', 0.8));
}
// ---- the border: a thin double inked rule, a little uneven, a rubric dot at the corners
raw(`<rect x="7" y="7" width="${W - 14}" height="${H - 14}" fill="none" stroke="${INK}" stroke-width="2.4"/><rect x="12" y="12" width="${W - 24}" height="${H - 24}" fill="none" stroke="${INK}" stroke-width="0.9"/>`);
for (const [x, y] of [[7, 7], [W - 7, 7], [7, H - 7], [W - 7, H - 7]]) raw(`<circle cx="${x}" cy="${y}" r="3.4" fill="#83321f" stroke="${INK}" stroke-width="0.8"/>`);
// outside the rule: transparent (the parchment shows); inside: the picture. The render fills the whole canvas, so the
// export trims everything outside the rule and its corner dots to alpha 0 (assets/art/ui/vignettes/crypt_offer.png).
fs.writeFileSync(process.argv[2] || 'crypt_offer.svg', S.svgLayer('far'));
console.log('crypt_offer written');
