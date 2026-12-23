'use strict';
// Late Blow (or-b2 redraw, 2026-12-22). A clock-maker's yard on a cold clear morning. The foe has swung first, but its cleaver has gone into the teeth of a great iron wheel standing between them and stopped there -> now, late, her own blow arrives: a clock-tower's long striking hammer comes over in both her fists and lands on its hood.
// Anchor: the hammer's hit. Layers: yard -> foe -> wheel -> cleaver, fist -> her -> hammer -> hit -> fists.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), HX = require('../parts_hx'), O = require('../parts_or2'), X = require('../parts_x1'), Y = require('../parts_x2'), U = require('../parts_du2'), N = require('../parts_or3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('or_late_blow', { land: [724, 190] }), L = [520, 120], lit = '#f4f0e4'; N.clockYard(C, { dial: [950, 262, 130] });
  const M = Y.foe(C, [[806, 720], [810, 600], [808, 490], [800, 390], [800, 316]], 1.14, -1, { L, lit, eyes: 'wide', seed: 5, head: -20, rimW: 4, glow: 0.12 }); M.arm([870, 400], [980, 440], [1010, 340], 'open');
  // the smear of the hammer's fall
  for (const [q, w0, o] of [[[[470, -40], [600, 0], [676, 40], [730, 96]], 26, 0.55], [[[500, -40], [600, 20], [664, 60], [706, 116]], 14, 0.45], [[[540, -40], [650, 0], [730, 36], [776, 76]], 12, 0.4]]) C.raw(`<path d="${A.ribD(q, [1, w0 * 0.4, w0 * 0.8, w0], 40, 0, 3)}" fill="#ffffff" opacity="${o}"/>`);
  M.cleaver([752, 410], [728, 500], [690, 376], 187, 1, 1.42);
  const w = [562, 548]; C.raw('<ellipse cx="562" cy="608" rx="150" ry="12" fill="#000" opacity="0.6" filter="url(#soft)"/>');
  O.gear(C, w, 130, 14, { col: '#7c8694', a0: -0.02 });
  // where the edge has gone in between two teeth
  PV.sparks(C, [532, 432], [-0.8, -0.7], 46, { n: 9, sp: 60, seed: 4 }); for (const q of [[[556, 440], [548, 462], [554, 480]], [[606, 440], [616, 458], [612, 470]]]) { X.line(C, q, 6, '#14161c'); X.line(C, q.map(e => [e[0] + 3, e[1]]), 2, '#ffffff', 0.6); }
  const o = { at: [176, 510], scale: 1.36 }, g1 = [396, 300], g2 = [330, 334], hd = [742, 116], R = O.orac(C, 'oracle', { torso: 16, head: 0 }, o, { n: g2, f: g1 }); K.lit(C, () => R.draw(), { dx: 7, dy: 5, rim: lit }); N.robeFall(C, o.at, o.scale, { dy: 4 });
  N.longHammer(C, [270, 362], hd, 66); K.lit(C, () => R.topN(), { dx: 6, dy: 5, rim: lit });
  { const p = [788, 180], q = []; for (let i = 0; i < 18; i++) { const t = i / 18 * 6.2832 + 0.2, k = i % 2 ? 17 : 38 + (i * 37 % 18); q.push([p[0] + Math.cos(t) * k, p[1] + Math.sin(t) * k * 0.86]); } PV.halo(C, p, 90, 0.7, '#fff0c8'); C.raw(`<path d="${N.S(q, 0.05)}" fill="#fff6dc" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`); } N.longHammer(C, U.L2([270, 362], hd, 0.9), hd, 66);
  return C.svg();
};
