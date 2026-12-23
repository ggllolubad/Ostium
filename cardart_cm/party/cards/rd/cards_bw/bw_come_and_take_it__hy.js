'use strict';
// Bristle (repair 2026-12-22). A narrow gate passage: he fills it, chest out, arms thrown wide, daring them; long iron spikes stand off his breast,
// his shoulder and his helm -> the foe that rushed him has run its palm onto one and arches back, held by it. Anchor: the breast spike.
// Layers: passage -> foe -> him -> spikes (far, front, near) -> the foe's arm and hand over the spike, its point through.
const K = require('../r2kit'), F8 = require('../parts_fix8'), F5 = require('../parts_fix5'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), F6 = require('../parts_fix6'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_come_and_take_it', { land: [600, 320] }), L = [560, 200], lit = '#e8e0c4';
  W.gatePassage(C, { vp: [560, 330], far: [470, 650, 226, 420] });
  const R = W.him(C, { torso: -9, head: 6 }, { at: [806, 370], scale: 0.87, mirror: true, feet: { n: [928, 556], f: [716, 560] } }, { n: { to: [1000, 338], mace: true, grip: 84, len: 1.5, bend: -1 }, f: { to: [604, 116], len: 1.55, bend: 1 } });
  R.shadow(602);
  const J0 = R.h.J, T = (x, y) => R.P('torso', [J0.pelvis.pivot[0] + x, J0.pelvis.pivot[1] + y]), HD = (x, y) => R.P('head', [J0.pelvis.pivot[0] + x, J0.pelvis.pivot[1] + y]);
  R.farArm(); const Z7 = require('../parts_bw7');
  const S = (b, a, l, w, o) => W.ironSpike(C, b, a, l, w, Object.assign({ lx: -1 }, o));
  R.draw({ far: false }); Z7.maceOn(C, R, 0.9, { lit: '#fff0d0' });
  C.raw('<g>'); S(T(98, -150), 196, 84, 11); const mid = S(T(104, -104), 180, 104, 13, { wet: 0 }); S(T(98, -54), 166, 84, 11);
  S(T(70, -128), 186, 76, 11, { toward: 0.45 }); S(T(72, -76), 172, 76, 11, { toward: 0.45 }); S(T(36, -100), 170, 70, 11, { toward: 0.75 }); S(T(32, -48), 150, 70, 11, { toward: 0.75 });
  // on the crown of the helm and on the shoulder plate: every root on steel, its collar showing
  S(HD(98, -324), -104, 56, 9); S(HD(66, -326), -90, 64, 9); S(HD(34, -322), -74, 56, 9);
  const sh = R.sh_n; S([sh[0] + 2, sh[1] - 20], -96, 62, 10); S([sh[0] + 29, sh[1] - 8], -44, 64, 10); S([sh[0] + 37, sh[1] + 18], -4, 60, 10); S([sh[0] + 2, sh[1] + 10], -110, 60, 10, { toward: 0.8 }); C.raw('</g>');
  // the foe, its palm run onto the long spike
  const tip = mid.tip, hand = [tip[0] + 34, tip[1]], FO = { spine: [[318, 620], [340, 530], [330, 446], [292, 372], [256, 330]], k: 1.0, face: 1, head: -2, L, lit, eyes: 'wide', seed: 6, glow: 0.2, far: { el: [196, 476], wr: [108, 412], hand: 'open', sh: [268, 410] }, pre: M => { const el = [428, 420], wr = [hand[0] - 46, hand[1] + 22]; F8.taperArm(C, M, [318, 424], el, wr, [40, 33, 20], { lw: 3 }); F8.openPaw(C, wr, F8.uni(el, wr), 0.98, M.rim); } };
  PV.cloak(C, FO);
  // its palm run on to the long spike: the point stands out of the back of the hand, blood round it and down from it
  { const q = [hand[0] - 18, hand[1] + 6]; for (const [x, l, w] of [[-8, 66, 5.4], [6, 118, 7], [15, 40, 4.4]]) F6.fall(C, [q[0] + x, q[1] + 6], l, w, l); C.raw(`<path d="${smooth([[q[0] - 15, q[1] - 4], [q[0] - 4, q[1] - 13], [q[0] + 11, q[1] - 11], [q[0] + 17, q[1] + 2], [q[0] + 9, q[1] + 14], [q[0] - 9, q[1] + 13]], true, 0.8)}" fill="#a81c12" stroke="#2c0403" stroke-width="3"/>`); W.ironSpike(C, [q[0] + 2, q[1]], 196, 48, 8, { lx: -1, wet: 0.45 }); }
  return C.svg();
};
