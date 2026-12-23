'use strict';
// Stroke of Twelve (or-b3 redraw, 2026-12-22). A ledge high on the town's clock tower, the lit dial at midnight. A foe has come round the ledge, in front of the great bell -> the Chronomancer throws the lever -> the jack-o'-the-clock, an iron man in a red coat, swings its hammer for twelve and drives the foe into the bell, which rings.
// Anchor: the hammer. Layers: tower, dial, town -> bell in its frame, sound -> foe -> jack -> hammer -> her, lever.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), HX = require('../parts_hx'), O = require('../parts_or2'), X = require('../parts_x1'), Y = require('../parts_x2'), U = require('../parts_du2'), N = require('../parts_or3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('or_stroke_of_twelve', { land: [780, 240] }), L = [420, 180], lit = '#ffe0a0'; N.clockLedge(C, { c: [400, 176], R: 188, xw: 690 });
  // the bell, swinging from the blow
  const B = X.greatBell(C, [968, 58], 330, 156, -11, { lx: -1, e: 0.16 }); X.oakBeam(C, [690, 34], [1140, 34], 44); X.oakBeam(C, [1112, 10], [1112, 540], 40); B.clap([1000, 404], 30, 0.05);
  HX.toll(C, [980, 230], [1, -0.1], { n: 3, r0: 170, dr: 34, spread: 0.55, w: 9, col: '#ffe8b0', op: 0.7 });
  const M = Y.foe(C, [[864, 560], [884, 480], [894, 390], [884, 310], [868, 266]], 0.94, -1, { L, lit, eyes: 'wide', seed: 5, head: -10, rimW: 4, glow: 0.16 }); M.arm([904, 330], [980, 376], [1016, 296], 'open'); M.arm([840, 340], [770, 420], [712, 440], 'open', true);
  const hd = [712, 196], a = [560, 420], g = t => U.L2(a, hd, t); PV.halo(C, [776, 226], 90, 0.7, '#fff0c8');
  const J = N.jack(C, [470, 532], 372, { n: [[478, 288], [548, 350], g(0.26)], f: [[508, 284], [600, 296], g(0.5)] }); { const p = [776, 222], q = []; for (let i = 0; i < 16; i++) { const t = i / 16 * 6.2832 + 0.3, z = i % 2 ? 13 : 27 + (i * 37 % 13); q.push([p[0] + Math.cos(t) * z, p[1] + Math.sin(t) * z * 0.9]); } C.raw(`<path d="${N.S(q, 0.05)}" fill="#fff6dc" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`); } N.longHammer(C, a, hd, 58); J.arm();
  C.raw('<ellipse cx="120" cy="604" rx="170" ry="14" fill="#000" opacity="0.6" filter="url(#soft)"/>'); const p0 = [380, 540], p1 = [236, 392], k = t => U.L2(p0, p1, t); X.block(C, 344, 516, 412, 552, { col: '#5a5c68', dark: '#101218', lite: lit, seed: 4 }); O.lever(C, p0, p1);
  const o = { at: [116, 530], scale: 1.24, hide: ['staff'] }, R = O.orac(C, 'oracle_chronomancer', { torso: 4, head: 2 }, o, { n: k(0.56), f: k(0.84) }); K.lit(C, () => R.draw(), { dx: 7, dy: 4, rim: lit });
  return C.svg();
};
