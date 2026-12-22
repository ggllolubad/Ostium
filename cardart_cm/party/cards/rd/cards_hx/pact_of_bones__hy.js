'use strict';
// Crow Skull (pact_of_bones; hx-b2 2026-12-22). High in a rookery at nightfall, close. She holds a crow's skull as big as her own head out by its back, beak clear -> over it her other hand, open, cut across the palm -> her blood falls on the brow, runs down into the eye pit and along the beak. A rook on the bough looks round.
// Anchor: the skull. Layers: sky, tree -> her -> hand behind the skull -> skull -> fingers -> cut palm -> blood.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), T3 = require('../parts_du3'), A3 = require('../parts_al3'), E6 = require('../parts_el6'), H = require('../parts_hx3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('pact_of_bones', { land: [620, 360] }), lit = '#ffc4b0', sk = '#a88c74'; H.rookTree(C);
  const wn = [452, 470], wf = [540, 178], o = { at: [196, 574], scale: 1.46, hide: ['pin', 'poppet', 'hand_n', 'hand_f'] }, R = U.fit(C, 'hexweaver', { torso: 6, head: 2 }, o, { n: wn, f: wf }); K.lit(C, () => R.draw(), { dx: 8, dy: 4, rim: lit });
  const Q = H.crowSkull(C, [596, 398], 102, 8);
  // blood on the bone, from where it falls: down the brow into the pit, over the case, along the beak
  C.raw(`<path d="${smooth([[-0.2, -0.99], [0.1, -1.04], [0.42, -0.98], [0.66, -0.8], [0.5, -0.74], [0.34, -0.8], [0.12, -0.84], [-0.06, -0.86]].map(p => Q(...p)), true, 0.9)}" fill="#a01c12" stroke="#2c0403" stroke-width="3.5"/>`); C.raw(`<path d="${smooth([[0.0, -0.96], [0.3, -0.96], [0.5, -0.86]].map(p => Q(...p)), false)}" stroke="#ff9a80" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.8"/>`);
  for (const [q, w, k] of [[[[0.26, -0.86], [0.3, -0.6], [0.26, -0.34], [0.32, 0.0]], 9, 1], [[[-0.02, -0.9], [-0.2, -0.56], [-0.28, -0.1], [-0.24, 0.3]], 7, 2], [[[0.6, -0.78], [0.96, -0.5], [1.4, -0.3], [1.52, 0.1], [1.5, 0.5], [1.52, 0.72]], 7, 3], [[[0.46, -0.8], [0.6, -0.5]], 6, 4]]) H.bloodRun(C, q.map(p => Q(...p)), w, k);
  const HN = E6.hand6(C, wn, -22, 0.74, { sk, light: 0, side: -1, fg: { thumb: { d: -34, b: [-22], w: 34 }, index: { d: -2, b: [16, 20] }, middle: { d: 8, b: [16, 20] }, ring: { d: 17, b: [14, 20] }, little: { d: 26, b: [12, 18] } } }); HN.draw();
  const HF = E6.hand6(C, wf, 14, 0.74, { sk, light: 0, side: 1, palm: true, fg: { thumb: { d: -50, b: [10] }, index: { d: -8, b: [4, 6] }, middle: { d: 0, b: [4, 6] }, ring: { d: 8, b: [4, 6] }, little: { d: 16, b: [6, 8] } } }); HF.draw();
  T3.slit(C, [HF.P(26, 6), HF.P(60, 14), HF.P(96, 8), HF.P(126, -14)], 9); for (const [q, w, k] of [[[[48, 14], [52, 40], [42, 62], [40, 88]], 7, 5], [[[86, 11], [80, 36], [70, 60]], 6, 6], [[[112, -4], [108, 16], [102, 30]], 4.5, 7]]) H.bloodRun(C, q.map(p => HF.P(...p)), w, k);
  for (const [x, y, r] of [[572, 268, 5], [566, 290, 8], [598, 254, 6], [592, 282, 5]]) H.bloodDrop(C, [x, y], r);
  return C.svg();
};
