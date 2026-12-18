'use strict';
// Empty Quiver (object card: it floats). Chain: an empty, tattered quiver floats tilted -> its open mouth toward us shows
// the dark, empty inside -> its leather is scuffed and split: the stitching gone along a length of its seam so the seam
// gapes, its stiffened rim dented, a broken carrying strap hanging from one buckle -> beside it, upright, its last bolt:
// mended, re-fletched, a good silver head catching the light (each spent card adds to this one shot).
// Built as a leather tube (parts_al tube, shaded round) tilted 18 deg, its mouth an ellipse seen from above; the rim a
// hardened leather band; the seam a stitched line down its right side, open for a hand's length; the strap a flat
// leather band (fbar) with a torn end. Light from the upper right.
// Layers: shadow haze -> quiver mouth (inside) -> body -> seam and the split -> rim -> strap -> bolt.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), AL = require('../parts_al'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_empty_quiver', { land: [880, 120] });
  P.inkDefs(C);
  C.glow(560, 470, 380, '#000000', 0.3);
  const ang = 18 * Math.PI / 180, ax = [Math.sin(ang), Math.cos(ang)], nx = [ax[1], -ax[0]];
  const mouth = [430, 118], L = 400, bot = [mouth[0] + ax[0] * L, mouth[1] + ax[1] * L], R0 = 78;
  const at = (t, k = 0) => [mouth[0] + ax[0] * L * t + nx[0] * k, mouth[1] + ax[1] * L * t + nx[1] * k];
  const Dp = (pp, z = true) => 'M' + pp.map(p => f(p[0]) + ',' + f(p[1])).join('L') + (z ? 'Z' : '');
  const ell = (c, rx, ry, a, n = 40) => Array.from({ length: n }, (_, i) => { const t = i / n * Math.PI * 2, x = Math.cos(t) * rx, y = Math.sin(t) * ry; return [c[0] + x * Math.cos(a) - y * Math.sin(a), c[1] + x * Math.sin(a) + y * Math.cos(a)]; });
  // the mouth's far rim and the dark inside
  const m0 = ell(mouth, R0, R0 * 0.36, -ang);
  C.raw(`<path d="${Dp(m0)}" fill="#0e0806" stroke="${INK}" stroke-width="3"/>`);
  // the body: tapering a little to a rounded leather bottom, shaded round
  // leather, not card: the body tapers a little and sags (its sides bow out unevenly below the rim, a slight belly low
  // down), shaded across its round with one smooth gradient (lit right, dark left, a soft reflected light at the far left
  // edge), creases where the leather folds, lighter wear at its edges
  const rad = t => R0 * (1 - 0.14 * t) * (1 + 0.06 * Math.sin(Math.PI * t * 1.2)), side = sg => Array.from({ length: 21 }, (_, i) => { const t = i / 20; return at(t, sg * rad(t) + (sg > 0 ? 4 : -2) * Math.sin(t * 7)); });
  const bodyP = [...side(-1), ...side(1).reverse()];
  const lg = 'eq' + C.id_(), gL = at(0.5, -R0), gR = at(0.5, R0);
  C.def(`<linearGradient id="${lg}" gradientUnits="userSpaceOnUse" x1="${f(gL[0])}" y1="${f(gL[1])}" x2="${f(gR[0])}" y2="${f(gR[1])}"><stop offset="0" stop-color="#3a2416"/><stop offset="0.12" stop-color="#22140a"/><stop offset="0.45" stop-color="#3e2616"/><stop offset="0.78" stop-color="#6e4a2e"/><stop offset="0.92" stop-color="#8a6040"/><stop offset="1" stop-color="#5a3a24"/></linearGradient>`);
  C.raw(`<path d="${K.smooth(bodyP, true, 0.4)}" fill="url(#${lg})" stroke="${INK}" stroke-width="3.2"/>`);
  const bc = 'eqc' + C.id_(); C.def(`<clipPath id="${bc}"><path d="${K.smooth(bodyP, true, 0.4)}"/></clipPath>`);
  C.raw(`<g clip-path="url(#${bc})">`);
  // creases: soft diagonal folds where it sags, each a dark trough beside a lit ridge, curving round the body
  for (const [t, k0, k1, w] of [[0.3, -0.7, 0.5, 1], [0.38, -0.2, 0.9, 0.8], [0.62, -0.9, 0.3, 1.1], [0.7, -0.4, 0.8, 0.7], [0.86, -0.8, 0.6, 0.9]]) {
    const a = at(t, k0 * R0), b = at(t + 0.05, k1 * R0), m = at(t + 0.035, (k0 + k1) / 2 * R0);
    C.raw(`<path d="M${f(a[0])},${f(a[1])}Q${f(m[0])},${f(m[1] + 10)} ${f(b[0])},${f(b[1])}" stroke="#140a04" stroke-width="${f(8 * w)}" fill="none" opacity="0.45"/><path d="M${f(a[0])},${f(a[1] - 6)}Q${f(m[0])},${f(m[1] + 6)} ${f(b[0])},${f(b[1] - 4)}" stroke="#b08460" stroke-width="${f(2.4 * w)}" fill="none" opacity="0.4"/>`); }
  // wear: the leather rubbed paler along the lit edge and the bottom
  C.raw(`<path d="${K.smooth(side(1), false, 0.4)}" stroke="#c8a078" stroke-width="10" fill="none" opacity="0.35" filter="url(#soft)"/>`);
  C.raw('</g>');
  { const b = ell(bot, R0 * 0.85, R0 * 0.3, -ang); C.raw(`<path d="${Dp(b.slice(0, 21))}" fill="#2a1a0e" stroke="${INK}" stroke-width="2.6"/>`); }
  // scuffs: pale worn patches and scratches on the lit side
  let z = 3; const rnd = () => ((z = (z * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < 9; i++) { const p = at(0.12 + rnd() * 0.8, (rnd() * 1.2 - 0.2) * R0 * 0.8), r = 6 + rnd() * 12; C.raw(`<ellipse cx="${f(p[0])}" cy="${f(p[1])}" rx="${f(r)}" ry="${f(r * 0.4)}" transform="rotate(${f(ang * 180 / Math.PI + 90)} ${f(p[0])} ${f(p[1])})" fill="#b08a64" opacity="0.22"/>`); }
  // the seam down its right side: stitches, then a hand's length where they are gone and the leather gapes open
  const seam = t => at(t, rad(t) * 0.55);
  { const sl = Array.from({ length: 21 }, (_, i) => seam(0.04 + i * 0.045)); C.raw(`<path d="${K.smooth(sl, false, 0.4)}" stroke="#1a0e06" stroke-width="2.4" fill="none"/>`); }
  for (let i = 0; i < 30; i++) { const t = 0.06 + i * 0.031; if (t > 0.44 && t < 0.66) continue; const p = seam(t); C.raw(`<path d="M${f(p[0] - nx[0] * 6 - ax[0] * 3)},${f(p[1] - nx[1] * 6 - ax[1] * 3)}L${f(p[0] + nx[0] * 6 + ax[0] * 3)},${f(p[1] + nx[1] * 6 + ax[1] * 3)}" stroke="#d8b888" stroke-width="2" opacity="0.85"/>`); }
  { const a = seam(0.44), b = seam(0.66), m = seam(0.55), gape = [a, [m[0] + nx[0] * 14, m[1] + nx[1] * 14], b, [m[0] - nx[0] * 10, m[1] - nx[1] * 10]];
    C.raw(`<path d="${K.smooth(gape, true, 0.5)}" fill="#0e0806" stroke="${INK}" stroke-width="2.4"/>`);
    for (let i = 0; i < 4; i++) { const p = A.lerp2(a, b, 0.2 + i * 0.2); C.raw(`<path d="M${f(p[0] + nx[0] * 10)},${f(p[1] + nx[1] * 10)}q6,3 4,10" stroke="#d8b888" stroke-width="1.4" fill="none"/>`); } }
  // the rim: a hardened leather band round the mouth, dented on its near side, lit along its top
  { const r1 = ell(mouth, R0 * 1.02, R0 * 0.37, -ang), front = r1.slice(0, 21); front[10] = [front[10][0], front[10][1] - 8];
    C.raw(`<path d="${Dp(front, false)}" stroke="${INK}" stroke-width="20" fill="none" stroke-linecap="round"/><path d="${Dp(front, false)}" stroke="#6a4a30" stroke-width="14" fill="none" stroke-linecap="round"/><path d="${Dp(front.map(p => [p[0], p[1] - 4]), false)}" stroke="#c8a07a" stroke-width="2.4" fill="none" opacity="0.8"/>`);
    const back = r1.slice(20).concat([r1[0]]); C.raw(`<path d="${Dp(back, false)}" stroke="${INK}" stroke-width="12" fill="none"/><path d="${Dp(back, false)}" stroke="#4a3220" stroke-width="7" fill="none"/>`); }
  // the strap: a buckle on the left side, the strap broken, its torn end hanging down
  { const b0 = at(0.22, -R0 * 0.95); A.fbar(C, [b0, [b0[0] - 26, b0[1] + 60], [b0[0] - 30, b0[1] + 140], [b0[0] - 18, b0[1] + 196]], 22, { pal: { base: '#4a2e1a', dark: '#1a0e06', lite: '#8a6040', edge: '#b08860' }, t: 5 });
    const te = [b0[0] - 18, b0[1] + 196]; C.raw(`<path d="M${f(te[0] - 11)},${f(te[1])}L${f(te[0] - 6)},${f(te[1] + 12)}L${f(te[0] - 1)},${f(te[1] + 4)}L${f(te[0] + 4)},${f(te[1] + 14)}L${f(te[0] + 11)},${f(te[1] + 2)}" stroke="#8a6040" stroke-width="2.4" fill="none"/>`);
    C.raw(`<rect x="${f(b0[0] - 16)}" y="${f(b0[1] - 14)}" width="32" height="28" rx="4" fill="none" stroke="${INK}" stroke-width="8"/><rect x="${f(b0[0] - 16)}" y="${f(b0[1] - 14)}" width="32" height="28" rx="4" fill="none" stroke="#9a9488" stroke-width="4.6"/>`); }
  // the last bolt, upright beside it, re-fletched, silver head up, lit
  A.bolt(C, [740, 70], [0, -1], 470, { w: 22, head: 'silver', vane: ['#5a3a22', '#eadfc0'], halo: 4 }).tail;
  const HX = require('../parts_hx'); HX.glint(C, [740, 92], 40, -40);
  A.log('pv_empty_quiver', 'ok');
  return C.svg();
};
