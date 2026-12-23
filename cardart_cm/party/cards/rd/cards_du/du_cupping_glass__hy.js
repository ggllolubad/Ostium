'use strict';
// Cupping Glass (repair 2026-12-21). A barber-surgeon's shop by day. The foe is held face-down along the bench, three round glass cups stuck to its back, cloth and
// flesh drawn up in them and filling dark red -> behind the bench the duelist warms the fourth over a taper, about to set it. Anchor: the foe's back line.
// Layers: wall, window, shelf, basins -> him -> bench -> foe -> cups -> its arm over the bench's edge -> taper and fourth cup -> his fists.
const K = require('../r2kit'), F7 = require('../parts_fix7'), F8 = require('../parts_fix8'), F9 = require('../parts_fix9'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), U = require('../parts_du2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('du_cupping_glass', { land: [640, 250] }), L = [150, 150], lit = '#f0e2b8';
  U.plaster(C, { L, col: [150, 156, 132], seed: 6 }); U.lattice(C, 56, 40, 236, 262, { gr: 380 });
  const wd = { pal: { base: '#4a3828', dark: '#130c08', lite: '#7a6044', edge: '#e0d0a0' }, t: 8, grain: 8 }; PV.fbar(C, [[-20, 8], [1140, 4]], 30, Object.assign({ seed: 4 }, wd)); PV.fbar(C, [[316, -10], [318, 460]], 34, Object.assign({ seed: 9 }, wd));
  A.shelf(C, 900, 1130, 150, { seed: 6, k: 0.95 }); A.shelf(C, 910, 1130, 292, { seed: 11, k: 0.9 }); for (const [x, y, R] of [[412, 96, 44], [512, 82, 34]]) U.basin(C, [x, y], R, 0);
  // him, behind the bench, bent over his work
  const cup = [716, 318], tp = [796, 376], o = { at: [992, 446], scale: 1.22, mirror: true, hide: ['rapier', 'dagger'] };
  const R = U.fit(C, 'duelist', { torso: 20, head: 12, cape: -8 }, o, { n: [cup[0] + 1, cup[1] - 108], f: [tp[0], tp[1] + 6], feet: {} }); K.lit(C, () => R.draw(), { dx: 7, dy: 3, rim: '#ffd9a0' });
  W.plankBench(C, 452, 538, { L: [400, 440], lit: '#f0dcae', seed: 5, th: 34 });
  // the foe, face down along the bench: head to the left, robe to the thigh, legs and boots to the right
  C.raw('<ellipse cx="620" cy="530" rx="430" ry="16" fill="#000" opacity="0.7" filter="url(#soft)"/>');
  const FL = { L: [430, 60], lit, glow: 0.35, rimW: 3.2 }, M = F8.lyingFoe(C, { ...FL, back: [[806, 484], [700, 474], [590, 468], [480, 472], [404, 488]], k: 0.72, w: [66, 78, 84, 80, 42], head: -34, eyes: 'wide', seed: 6, hem: true, ground: 40, legs: [[[790, 470], [884, 480], [972, 484], 74], [[792, 498], [890, 506], [990, 506], 66]] });
  const back = x => { let b = null; for (const q of M.outline) if (q[1] < 470 && (!b || Math.abs(q[0] - x) < Math.abs(b[0] - x))) b = q; return b; };
  { const y = x => back(x)[1]; F9.skirtFall(C, M, [[734, y(734) + 2], [756, y(756)], [784, y(746) + 3], [814, 440]], [[830, 454], [816, 468], [828, 486], [810, 498], [820, 516], [800, 529], [744, 530]], [[[700, 446], [748, 448], [796, 462]], [[690, 470], [744, 474], [806, 490]], [[694, 496], [748, 500], [800, 510]]], { soft: 60 }); }
  F8.bareBack(C, Array.from({ length: 11 }, (_, i) => back(436 + i * 25)), 17, 17, { seed: 4 });   // the cloak cut open along the back and turned down
  for (const [x, R0, dr, lv, s] of [[474, 36, 0.4, 0.62, 3], [560, 38, 0.44, 0.27, 5], [646, 36, 0.38, 0.13, 8]]) { const p = [x, back(x)[1] + 4]; F8.redCup(C, p, -90 + (x - 600) * 0.03, R0, { h: dr, lv, seed: s }); U.runs(C, [[x - R0 * 0.5, p[1] + 8, 28 + s * 4, 4], [x + R0 * 0.55, p[1] + 8, 18 + s * 3, 3.2]]); }
  { const m = { rim: '#c8b890' }; F8.taperArm(C, m, [470, 500], [394, 546], [318, 540], [27, 24, 14], { lw: 2.8 }); F8.openPaw(C, [318, 540], [-0.998, -0.06], 0.72, '#c8b890'); }
  // the taper in his far hand, its flame in the mouth of the fourth cup
  const fl = [cup[0] - 2, cup[1] + 46], hf = R.bbox('hand_f'), te = [(hf[0] + hf[2]) / 2, (hf[1] + hf[3]) / 2 - 6]; F9.seatedTaper(C, [te[0] + 22, te[1] + 12], [fl[0] + 12, fl[1] + 20], 15, { flame: 52 });
  U.cupGlass(C, [cup[0], cup[1] - 14], -88, 44, { draw: 0, lv: 0, glow: '#ffb050' }); R.top(['forearm_f', 'hand_f']); R.top(['forearm_n', 'hand_n']);
  return C.svg();
};
