'use strict';
// Open Every Vein, "Fleam" (live repair, round 2, 2026-12-22). A butcher's shop by day: joints and sausages on an oak counter, a knife rack, a glazed window. Close: the near foe has reached for the duelist's throat -> he has laid the slim fleam along its forearm and driven the one small
// three-cornered blade in: a short deep nick, a strong run; its other hand presses the arm; the foe behind already clutches its opened neck, cleaver in hand. Anchor: the blade in the forearm.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), D5 = require('../parts_du5'), D3 = require('../parts_du3'), HX = require('../parts_hx'), F5 = require('../parts_fix5'), { hy } = K;
module.exports = () => {
  const C = hy.card('du_open_every_vein', { land: [560, 200] }), L = [596, 112], lit = '#cfe0da'; F5.butcherRoom(C, { L });
  F5.knifeRack(C, 372, 92, 132); F5.meatCounter(C, -20, 636, 318, 190); F5.ham(C, [52, 308], 112, -1); F5.ham(C, [392, 308], 104, 1); F5.sausages(C, [[456, 298], [508, 292], [562, 298]], 17); F5.sausages(C, [[466, 311], [520, 306], [576, 311]], 17);
  const F2 = { spine: [[1012, 640], [1008, 540], [1002, 440], [1004, 380], [1016, 322]], k: 0.84, face: -1, head: -10, L, lit, eyes: 'wide', seed: 8, glow: 0.3 }; PV.halo(C, [1000, 300], 230, 0.35, '#c8dcd4'); const M2 = Y.foe(C, F2.spine, F2.k, -1, F2);
  { const m = { col: M2.col, rim: '#a8bcb4' }, w = [1066, 508], u = [Math.cos(2.0), Math.sin(2.0)]; D5.limb5(C, m, [1046, 404], [1094, 450], w, 0.84); HX.steelCleaver(C, w, u, -1, 0.84, {}); M2.grip([w[0] - u[0] * 11, w[1] - u[1] * 11], 114.6); } D5.limb5(C, M2, [966, 404], [936, 486], [984, 388], 0.84); U.runs(C, [[976, 384, 60, 5], [992, 392, 112, 6.5], [1010, 388, 74, 5]]); PV.foeHand(C, [984, 386], [0.62, -0.78], 0.8, { type: 'fist', col: '#0c0908', rim: '#b8ccc4', op: 0.9 });
  const F1 = { spine: [[846, 720], [838, 580], [816, 460], [802, 390], [798, 318]], k: 1.12, face: -1, head: 4, L, lit, eyes: 'wide', seed: 4, glow: 0.3, shadow: false }; PV.halo(C, [790, 260], 280, 0.35, '#c8dcd4'); const M = PV.cloak(C, F1);
  // the reaching arm: elbow low, forearm level toward him, hand open
  D5.limb5(C, M, [786, 430], [728, 516], [574, 462], 1.12, { hand: 'open', r: [38, 33, 23] });
  // the nick, the fleam's blade in it, its strong run
  const g0 = [440, 372], a = 10, apex = [622, 456]; 
  const o = { at: [118, 772], scale: 2, hide: ['rapier', 'dagger'] }, R = U.fit(C, 'duelist', { torso: 12, head: 0, cape: 6 }, o, { n: g0, f: [-42, 560], aimN: a }); K.lit(C, () => R.draw(), { dx: 6, dy: 5, rim: '#dcece4' });
  const T = F5.fleam5(C, g0, a, { k: 1.1, x: 192, sd: 1, h: 52 }); void apex; const tp = T.tip;
  // the lower lip closes over the sunk point; blood wells round it and pours off the arm
  const LN = (rx, ry, dy, col, st) => C.raw(`<ellipse cx="${tp[0] + 3}" cy="${tp[1] - 5 + dy}" rx="${rx}" ry="${ry}" transform="rotate(17 ${tp[0]} ${tp[1]})" fill="${col}" ${st}/>`); C.raw('<g>'); LN(25, 8, 3, '#a8180e', 'stroke="#2c0403" stroke-width="2.6"'); LN(16, 3.6, 1.5, '#2a0303', ''); C.raw('</g>');
  U.runs(C, [[tp[0] + 2, tp[1] + 1, 146, 10], [tp[0] + 17, tp[1] + 6, 66, 5.4]]); { const q = T.at(192 / 1.1 - 11, 10), z = T.at(192 / 1.1 + 11, 10), t2 = [tp[0] + 1, tp[1] - 3]; C.raw(`<path d="M${q.join(',')}L${z.join(',')}L${t2.join(',')}Z" fill="#dfe6e8"/><path d="M${q.join(',')}L${t2.join(',')}L${z.join(',')}" fill="none" stroke="#0e0a08" stroke-width="4" stroke-linejoin="round"/>`); } R.top(['hand_n']);
  // its other hand comes across and presses the arm behind the cut
  D5.limb5(C, M, [868, 436], [858, 570], [760, 520], 1.12); PV.foeHand(C, [762, 521], [-0.94, -0.34], 1.02, { type: 'open', col: '#0c0908', rim: '#c4d6ce', op: 0.9, flip: true });
  return C.svg();
};
