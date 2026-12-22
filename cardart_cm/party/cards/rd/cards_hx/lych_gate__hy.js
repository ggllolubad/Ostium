'use strict';
// Lych Gate (urgent2 2026-12-22). A churchyard path by night, looking out through the roofed gate at a low moon. She swings the gate leaf open -> the foe, cleaver in hand, walks in under the roof by itself, the moon at its back -> and the shadow it throws down the path toward us
// is not its own: it is a coffin. Nobody touches it. Anchor: the coffin shadow. Layers: sky, moon, lane -> path, shadow -> foe -> gate -> leaf, her -> stones, grass.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), Y = require('../parts_x2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('lych_gate', { land: [640, 260] }), mo = [650, 232], lit = '#dfe8f8'; PV.nightSky(C, { moon: mo, mr: 92, top: '#0e1626', low: '#5a6c84', hor: 380, glow: '#d8e4f4', clouds: 8, stars: 36, seed: 6 });
  C.raw(`<path d="${smooth([[-20, 366], [160, 340], [380, 372], [640, 376], [900, 352], [1140, 372], [1140, 440], [-20, 440]], true, 0.6)}" fill="#2e3c50"/>`); PV.turf(C, { gy: 392, L: [650, 380], lit: '#a8bcd0', mid: '#34424c', dark: '#0c1016', tufts: 150 });
  Y.trodden(C, [[652, 384], [650, 420], [640, 480], [622, 560], [610, 680]], [60, 86, 140, 220, 300]); PV.halo(C, [650, 420], 200, 0.5, '#e8f0ff');
  for (const [x, y, w, h, l, s] of [[96, 440, 44, 74, -5, 2], [1010, 452, 54, 92, 6, 3], [1094, 426, 36, 60, -4, 5]]) PV.headstone(C, [x, y], w, h, { lean: l, seed: s, col: [92, 100, 114], lit });
  Y.lychGate(C, [650, 430], 320, 300, 190, { part: 'back' });
  Y.coffinShade(C, [646, 432], [600, 606], 118);
  { const M = Y.foe(C, [[648, 432], [646, 370], [642, 308], [634, 252], [624, 222]], 0.5, -1, { L: [660, 100], lit: '#f0f6ff', seed: 4, rimW: 4, alw: 3.4, shadow: false }); M.arm([612, 268], [578, 312], [560, 356], 'open'); M.cleaver([668, 270], [706, 312], [712, 350], 64, -1, 1.2); }
  Y.lychGate(C, [650, 430], 320, 300, 190, { part: 'front', lit });
  // the leaf, swung in toward us on the left post, and her behind it, drawing it back
  const n = [330, 398], o = { at: [196, 424], scale: 1.12, hide: ['pin', 'poppet'] }, R = U.fit(C, 'hexweaver', { torso: 4, head: -2 }, o, { n, f: [372, 330] }); U.feetShadow(C, [170, 260], 626);
  const T = Y.wicket(C, [472, 300, 426], [330, 344, 566]); K.lit(C, () => R.draw(), { dx: 8, dy: 2, rim: lit }); R.top(['hand_n']); R.top(['hand_f']);
  Y.grass(C, [[-10, 330, 616, 610, 80, 34], [860, 1130, 612, 604, 70, 38]], { lit: '#b8c8d8', dark: '#070a0e', mid: '#2c3a44' });
  return C.svg();
};
