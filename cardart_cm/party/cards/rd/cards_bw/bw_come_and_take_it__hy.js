'use strict';
// Bristle (repair 2026-12-22). A narrow gate passage: he fills it, chest out, arms thrown wide, daring them; long iron spikes stand off his breast,
// his shoulder and his helm -> the foe that rushed him has run its palm onto one and arches back, held by it. Anchor: the breast spike.
// Layers: passage -> foe -> him -> spikes (far, front, near) -> the foe's arm and hand over the spike, its point through.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_come_and_take_it', { land: [600, 320] }), L = [560, 200], lit = '#e8e0c4';
  W.gatePassage(C, { vp: [560, 330], far: [470, 650, 226, 420] });
  const R = W.him(C, { torso: -9, head: 6 }, { at: [806, 350], scale: 0.93, mirror: true, feet: { n: [928, 556], f: [716, 560] } }, { n: { to: [1000, 338], mace: true, grip: 84, len: 1.5, bend: -1 }, f: { to: [590, 122], open: true, spread: 0.7, curl: 0.1, len: 1.55, bend: 1, wrist: 0 } });
  R.shadow(602);
  const J0 = R.h.J, T = (x, y) => R.P('torso', [J0.pelvis.pivot[0] + x, J0.pelvis.pivot[1] + y]), HD = (x, y) => R.P('head', [J0.pelvis.pivot[0] + x, J0.pelvis.pivot[1] + y]);
  // spikes behind the plate's edge first
  R.farArm();
  const S = (b, a, l, w, o) => W.ironSpike(C, b, a, l, w, Object.assign({ lx: -1 }, o));
  C.raw('<g filter="url(#fig)">'); S(HD(20, -334), -92, 62, 9); S(HD(74, -330), -112, 58, 9); S(HD(-24, -322), -66, 54, 9); C.raw('</g>');
  R.draw({ far: false });
  C.raw('<g>'); S(T(98, -150), 196, 84, 11); const mid = S(T(104, -104), 180, 104, 13, { wet: 0 }); S(T(98, -54), 166, 84, 11);
  S(T(70, -128), 186, 76, 11, { toward: 0.45 }); S(T(72, -76), 172, 76, 11, { toward: 0.45 }); S(T(36, -100), 170, 70, 11, { toward: 0.75 }); S(T(32, -48), 150, 70, 11, { toward: 0.75 });
  const sh = R.sh_n; S([sh[0] + 34, sh[1] - 26], -46, 74, 11); S([sh[0] - 4, sh[1] - 40], -84, 74, 11, { toward: 0.2 }); S([sh[0] + 2, sh[1] + 2], -100, 60, 11, { toward: 0.8 }); S([sh[0] + 50, sh[1] + 14], -8, 70, 11, { toward: 0.2 }); C.raw('</g>');
  // the foe, its palm run onto the long spike
  const tip = mid.tip, hand = [tip[0] + 34, tip[1]], FO = { spine: [[318, 620], [340, 530], [330, 446], [292, 372], [256, 330]], k: 1.0, face: 1, head: -2, L, lit, eyes: 'wide', seed: 6, glow: 0.2, far: { el: [196, 476], wr: [108, 412], hand: 'open', sh: [268, 410] }, near: { el: [452, 352], wr: [hand[0] - 40, hand[1] + 6], hand: 'open', sh: [322, 420] } };
  PV.cloak(C, FO);
  C.raw(`<circle cx="${f(hand[0] - 12)}" cy="${f(hand[1])}" r="9" fill="#7a1216" stroke="#2a0406" stroke-width="2.5"/>`); S([hand[0] - 12, hand[1]], 180, 46, 7, { wet: 0.9 }); PV.bleed(C, [hand[0] - 12, hand[1] + 6], 78, 6, 3); PV.bleed(C, [hand[0] - 26, hand[1] + 12], 46, 5, 8);
  return C.svg();
};
