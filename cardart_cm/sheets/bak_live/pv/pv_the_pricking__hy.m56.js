'use strict';
// The Pricking (pv-b2, 2026-12-22). A plain examiner's room at night, a candle on the table. Across the table from him the foe has laid down its arm, sleeve pushed back: ashen flesh with a black mark in it -> he drives the long needle straight down into the mark -> it bleeds, the fist clenches, the foe rears back, and the blue ward round it cracks away.
// Nothing ties or holds the arm. Anchor: the needle in the mark. Layers: room -> foe, ward -> him -> table, candle -> sleeve, forearm, mark -> blood, needle -> fist.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), Y = require('../parts_x2'), Z = require('../parts_pv3'), T = require('../parts_du3'), { hy, f, smooth, INK } = K, G = require('../parts_pv4'), V = require('../parts_pv5');
module.exports = () => {
  const C = hy.card('pv_the_pricking', { land: [680, 440] }), lit = '#ffdca0', L = [420, 300]; Z.examRoom(C); PV.halo(C, [230, 390], 460, 0.75, '#ffb858');
  PV.wardEgg(C, [930, 330], 196, 300, { open: [88, 236], seed: 7, cracks: 8 }); const M = Y.foe(C, [[934, 740], [934, 600], [930, 460], [922, 344], [932, 286]], 1.06, -1, { L, lit, eyes: 'wide', seed: 6, head: -12, rimW: 4.4, alw: 4 }); M.arm([966, 356], [1064, 344], [1080, 232], 'open', true);
  const o = { at: [318, 536], scale: 1.14, lit: { dx: -5, dy: 4, rim: lit } }, pose = { torso: 16, head: 10 }, g = [634, 330], pin = [742, 508], ga = Math.atan2(g[1] - pin[1], g[0] - pin[0]) * 57.3, arms = () => ({ f: { to: g, hand: 'fist', grip: ga, front: true }, n: { to: [440, 486], hand: 'fist', grip: 200 } }), him = x => G.man(C, pose, { ...o, ...x }, arms()).put(); him({});
  X.tableTop(C, 448, 660, { seed: 8 });
  Z.taperLit(C, [196, 486], 70, 26, { glow: 90, op: 0.6 });
  // its own arm, all one black limb, elbow on the table, sleeve pushed back in folds
  const Q = Z.bareArm(C, [902, 364], [912, 490], [606, 512], 1.02, { fist: true, rim: '#f4cc94' }), mk = Q(0.55, -4);
  C.raw(`<ellipse cx="${f(mk[0])}" cy="${f(mk[1])}" rx="34" ry="17" fill="none" stroke="#b088c8" stroke-width="5" opacity="0.75" filter="url(#soft)"/><ellipse cx="${f(mk[0])}" cy="${f(mk[1])}" rx="24" ry="11" fill="#6a4484" opacity="0.7" filter="url(#soft)"/>`); PV.halo(C, mk, 50, 0.4, '#ff7a5a');
  PV.bleed(C, [mk[0] - 7, mk[1] + 4], 40, 7, 4); PV.bleed(C, [mk[0] + 10, mk[1] + 4], 62, 8, 7); C.raw(`<ellipse cx="${f(mk[0] + 14)}" cy="${f(mk[1] + 66)}" rx="34" ry="8" fill="#8a140c" stroke="#3a0604" stroke-width="3"/>`); X.line(C, [[mk[0] - 4, mk[1] + 63], [mk[0] + 14, mk[1] + 61]], 3, '#ffa090', 0.8);
  // the sleeve pushed up past the elbow: one soft bunch of cloth, its slack folds round the arm, running on up to the shoulder
  { const q = [[850, 380], [856, 420], [858, 446], Q(0.13, 52), Q(0.2, 45), Q(0.245, 22), Q(0.255, -6), Q(0.235, -32), Q(0.18, -48), Q(0.08, -56), [934, 548], [960, 522], [968, 470], [962, 390]], d = smooth(q, false, 0.8); C.raw(`<path d="${d}L940,350L870,350Z" fill="#0e0a09"/><path d="${d}" fill="none" stroke="#f4cc94" stroke-width="4" stroke-linecap="round"/>`);
    for (const w of [[Q(0.15, 48), Q(0.195, 10), Q(0.14, -44)], [Q(0.07, 44), Q(0.12, 8), Q(0.07, -34)], [[864, 432], [888, 452], [934, 446]], [[872, 410], [900, 424], [944, 412]]]) X.line(C, w, 2.8, '#f4cc94', 0.5); }
  C.raw('<path d="M944,330H966V380H944Z" fill="#0e0a09"/>');
  Z.pricker(C, g, mk); C.raw(`<ellipse cx="${f(mk[0])}" cy="${f(mk[1])}" rx="9" ry="4.5" fill="#a81c12" stroke="#3a0604" stroke-width="2.4"/>`);
  him({ only: 'upper', glow: 0 });
  PV.wardPlates(C, [[770, 210, 20], [742, 270, 14], [800, 150, 16], [760, 350, 13], [870, 90, 18]], { seed: 5 });
  return C.svg();
};
