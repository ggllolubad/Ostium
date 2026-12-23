'use strict';
// Black Work, "Death's Head" (repair 2026-12-21). An ossuary: walls of stacked bones and skulls, a candle. He thrusts a real skull out before
// him on his open grip, jaw dropped -> out of the jaw rolls a torn black-violet breath that spreads as it goes -> it breaks over the foe, and
// where it touches, the front of the robe frays away into nothing. The foe reels back, arms flung wide. (Water becomes Void.)
// Layers: bone wall -> foe with its front unravelling -> breath behind -> him -> skull -> breath from the jaw -> his fist.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M4 = require('../parts_al4'), A5 = require('../parts_al5'), AR = require('../parts_alr'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_black_work', { land: [560, 220] }), L = [420, 160], lit = '#d8c4e0', r = PV.rng11(6);
  A.ossuary(C, { L: [330, 230] });
  const F = { spine: [[884, 640], [886, 530], [884, 422], [908, 330], [944, 288]], k: 1.0, face: -1, head: 0, L, lit, eyes: 'wide', seed: 13, glow: 0.26 }, M = PV.cloakAt(C, F);
  // one ragged hole eaten through its breast; the black breath pours into it
  PV.halo(C, [880, 400], 260, 0.55, '#8a5ab8'); const M0 = PV.cloak(C, F); A5.foeArm(C, M0, [946, 370], [1034, 402], [1076, 312], 1.0, { hand: 'open' }); const M1 = PV.cloak(C, F); A5.foeArm(C, M1, [900, 356], [836, 270], [820, 166], 1.0, { hand: 'open', flip: true });
  const hole = [894, 446]; AR.voidHole(C, M.outline, hole, 62, 74, { seed: 5 });
  // him: a long lunge, the skull at the end of his arm
  const sp = [520, 306], R = M4.man(C, { torso: 24, head: -14, thigh_n: 16, thigh_f: -40, shin_f: 20 }, { at: [196, 470], scale: 1.3, hide: ['flask', 'apron'], fore: [1, 1.3], lit: { dx: 6, dy: 4, rim: lit } }, { n: { to: [sp[0] - 34, sp[1] + 108], hand: 'under' }, f: { to: [sp[0] - 74, sp[1] - 66], hand: 'open', front: true, turn: 16 } });
  const VS = { body: '#7a48ac', shade: '#1c0a2c', lite: '#dcb8ff', ink: '#0a0310', core: '#0a0412' }; A.softGas(C, [[sp[0] + 40, sp[1] + 92], [620, 400], [710, 404], [800, 426], [888, 446]], 14, 58, Object.assign({ seed: 6, n: 9, inkN: 7, curls: 6, tear: 22, blur: 1.8, wisps: 7, op: 1 }, VS));
  R.put();
  PV.halo(C, sp, 160, 0.55, '#b088d0'); A.skull(C, sp, 1.42, { a: -8, gape: 27 });
  A.softGas(C, [[sp[0] + 40, sp[1] + 92], [600, 400], [650, 400]], 9, 24, Object.assign({ seed: 9, n: 5, inkN: 2, curls: 1, tear: 8, blur: 1.8, wisps: 1 }, VS));
  R.put({ arms: true });
  return C.svg();
};
