'use strict';
// Death Watch (hx-J 2026-12-22). Up in a sickroom's roof by night. She leans over the old tie-beam at the left with a horn ear-trumpet between her ear and the wood -> along the beam, big and near, the death-watch beetle knocks its brow on it -> and below, in the box bed, a hooded foe lies propped and dying, its hand hanging, its cleaver dropped on the boards.
// Anchor: the beetle on the beam. Layers: roof, room -> bed, foe, blanket -> her -> beam -> trumpet, fist -> beetle, tick.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), HX = require('../parts_hx'), Y = require('../parts_x2'), H = require('../parts_hx3'), J = require('../parts_hx4'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('death_watch', { land: [760, 270] }), lit = '#ffe0b0', B = J.beamRoom(C); J.stoolCandle(C, [470, B.fy + 14], 84);
  J.sickBed(C, 640, 1010, 528, B.fy + 22, 'back');
  let M; H.clip(C, 'M0,380H1120V556H0Z', () => { M = Y.foe(C, [[760, 556], [820, 540], [876, 520], [914, 494], [932, 470]], 0.48, -1, { L: [480, 440], lit, eyes: 'slit', seed: 5, rimW: 3, alw: 3, head: 6, shadow: false }); J.hollow4(C, M, 0.55); });
  J.sickBed(C, 640, 1010, 528, B.fy + 22, 'front', { xa: 664, xb: 866, yt: 488 }); M.arm([886, 516], [848, 516], [820, 540], null); PV.foeHand(C, [820, 538], [-0.3, 0.95], 0.54, { type: 'open', col: '#0c0807', rim: M.rim, op: 0.9, lw: 2.2 });
  H.shade(C, 590, 594, 44, 5); HX.steelCleaver(C, [604, 588], [-1, 0.06], -1, 0.62, {});
  const s = 1.5, o = { at: [6, 318], scale: s, hide: ['pin', 'poppet'] }, pose = { torso: 60, head: -42, skirt: 10 }, m = [424, 306]; let R = U.fit(C, 'hexweaver', pose, o, { n: [360, 220], f: [250, 292] }); const ear = J.headAt(R, 18, s, false, 33, -24), t = [ear[0] + (m[0] - ear[0]) * 0.57, ear[1] + (m[1] - ear[1]) * 0.57];
  R = U.fit(C, 'hexweaver', pose, o, { n: t, f: [470, 290], flip: 'f' }); H.clip(C, 'M-20,-20H1140V300H-20Z', () => K.lit(C, () => R.draw(), { dx: 7, dy: 4, rim: '#c8d8f0' }));
  B.beam(); J.earTrumpet(C, ear, m, 42); R.top(['hand_n']);
  const W = J.watchBeetle(C, [748, 296], 300, 1, { bow: 26 }); J.tick(C, [W.brow[0] + 14, 292], -22, 84);
  return C.svg();
};
