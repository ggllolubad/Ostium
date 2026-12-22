'use strict';
// Whispered Name (hx-b3 2026-12-22). A vast empty hall by moonlight. Close at the left she holds up a big doll of pale sackcloth by its middle, a hand behind its head, her lips at its stitched-on ear -> all the way down the hall, small and alone in the bars of moonlight, the foe has stopped and turned its head over its shoulder, as if someone had said its name.
// Anchor: her lips at the ear. Layers: hall -> foe, its long shadow -> her -> doll -> breath -> hands.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), E6 = require('../parts_el6'), X = require('../parts_x1'), Y = require('../parts_x2'), H = require('../parts_hx3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('whispered_name', { land: [420, 260] }), lit = '#dcecff', c = H.longHall(C);
  { const p = c.P(0.15, 0, 5.4), k = c.s(5.4) * 1.74 / 330, q = (x, y) => [p[0] + x * k, p[1] + y * k]; H.shade(C, p[0] - 40, p[1] + 4, 110 * k, 8, 0.7); const M = Y.foe(C, [q(6, 0), q(6, -100), q(4, -190), q(4, -268), q(-4, -306)], k, -1, { L: [1000, 200], lit: '#e8f4ff', eyes: 'wide', seed: 5, head: 4, rimW: 3, alw: 3 }); M.arm(q(-50, -250), q(-86, -170), q(-72, -92), 'open', true); M.arm(q(46, -250), q(104, -220), q(66, -300), 'open'); }
  const o = { at: [130, 640], scale: 1.72, hide: ['pin', 'poppet', 'hand_f', 'hand_n'] }, gn = [366, 520], gf = [480, 430], R = U.fit(C, 'hexweaver', { torso: 6, head: 0 }, o, { n: gn, f: gf }); K.lit(C, () => R.draw(), { dx: 9, dy: 3, rim: lit });
  H.sackBaby(C, [440, 488], 7, 1.2);
  R.top(['forearm_n']); E6.hand6(C, gn, -14, 0.8, { sk: '#a88c74', light: 0, side: 1, fg: { thumb: { d: -52, b: [20] }, index: { d: -10, b: [10, 14] }, middle: { d: -1, b: [12, 16] }, ring: { d: 8, b: [14, 16] }, little: { d: 17, b: [14, 18] } } }).draw();
  for (const [q, w] of [[[[330, 372], [350, 366], [368, 372]], 5], [[[330, 384], [352, 384], [370, 390]], 4]]) X.line(C, q, w, '#f4faff', 0.55, 'filter="url(#soft)"');
  return C.svg();
};
