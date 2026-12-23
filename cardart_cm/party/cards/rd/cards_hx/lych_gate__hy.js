'use strict';
// Lych Gate (urgent2 2026-12-22). A churchyard path by night, looking out through the roofed gate at a low moon. She swings the gate leaf open -> the foe, cleaver in hand, walks in under the roof by itself, the moon at its back -> and the shadow it throws down the path toward us
// is not its own: it is a coffin. Nobody touches it. Anchor: the coffin shadow. Layers: sky, moon, lane -> path, shadow -> foe -> gate -> leaf, her -> stones, grass.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), Y = require('../parts_x2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('lych_gate', { land: [640, 260] }), mo = [596, 216], lit = '#dfe8f8'; PV.nightSky(C, { moon: mo, mr: 84, top: '#0e1626', low: '#5a6c84', hor: 380, glow: '#d8e4f4', clouds: 8, stars: 36, seed: 6 });
  C.raw(`<path d="${smooth([[-20, 366], [160, 340], [380, 372], [640, 376], [900, 352], [1140, 372], [1140, 440], [-20, 440]], true, 0.6)}" fill="#2e3c50"/>`); PV.turf(C, { gy: 392, L: [650, 380], lit: '#a8bcd0', mid: '#34424c', dark: '#0c1016', tufts: 150 });
  Y.trodden(C, [[652, 384], [656, 420], [676, 480], [710, 560], [740, 680]], [60, 92, 150, 220, 300]); PV.halo(C, [650, 420], 200, 0.5, '#e8f0ff');
  for (const [x, y, w, h, l, s] of [[96, 440, 44, 74, -5, 2], [1010, 452, 54, 92, 6, 3], [1094, 426, 36, 60, -4, 5]]) PV.headstone(C, [x, y], w, h, { lean: l, seed: s, col: [92, 100, 114], lit });
  Y.lychGate(C, [650, 430], 320, 300, 190, { part: 'back' });
  Y.coffinShade(C, [684, 424], [800, 606], 92);
  { const M = Y.foe(C, [[688, 426], [690, 370], [684, 318], [668, 270], [654, 244]], 0.45, -1, { L: [560, 160], lit: '#f0f6ff', seed: 4, rimW: 4, alw: 3.4, shadow: false, head: 2 }); M.arm([650, 286], [614, 322], [596, 288], 'open', true); require('../parts_hxr').cleaverArm(C, M, 0.45, [706, 288], [744, 326], [764, 290], -58, 1, 1.2); }
  Y.lychGate(C, [650, 430], 320, 300, 190, { part: 'front', lit });
  // the leaf, swung in toward us on the left post, and her behind it, drawing it back
  const n = [340, 350], fr = [398, 330], o = { at: [174, 430], scale: 1.12, hide: ['pin', 'poppet', 'hand_f', 'forearm_f', 'upperarm_f'] }, R = U.fit(C, 'hexweaver', { torso: 8, head: 0 }, o, { n, f: fr }); K.lit(C, () => R.draw(), { dx: 8, dy: 2, rim: lit, solid: 1 });
  Y.wicket(C, [470, 292, 424], [326, 352, 588], { n: 4 }); R.top(['hand_n']);
  Y.grass(C, [[-10, 420, 616, 612, 90, 34], [860, 1130, 612, 604, 70, 38]], { lit: '#b8c8d8', dark: '#070a0e', mid: '#2c3a44' });
  return C.svg();
};
