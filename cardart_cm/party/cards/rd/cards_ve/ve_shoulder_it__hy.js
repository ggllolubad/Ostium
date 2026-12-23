'use strict';
// Burden. Through a river in flood between rock walls he wades to the thighs, bent to a staff, with the Bulwark in all his plate sitting on his shoulders.
// Anchor: the plate on his shoulders. Layers: gorge, flood -> Bulwark's far leg -> him -> Bulwark, near leg, his hand round the shin -> staff, far fist -> the nearer water over his legs.
const K = require('../r2kit'), PV = require('../parts_pv'), A = require('../parts_al'), W = require('../parts_bw'), M = require('../parts_ve4'), V = require('../parts_ve4a'), C6 = require('../parts_ve6'), F9 = require('../parts_ve9'), { hy } = K;
module.exports = () => { const C = hy.card('ve_shoulder_it', { land: [560, 200] }), lit = '#fff0c4'; F9.gorgeSpate(C, {});
  F9.crag(C, [[206, 470], [222, 424], [262, 402], [306, 412], [332, 446], [346, 478]], { seed: 5, cuts: 5 }); F9.surge(C, [272, 470], 60, 26, 1, { seed: 5 });
  const at = [596, 420], sc = 0.72, lt = { dx: 5, rim: '#f0dcb0' }, feet = { n: { a: [672, 604] }, f: { a: [540, 600] } }, pose = { torso: 12, head: -8 };
  const R0 = M.monk(C, pose, { at, scale: sc, mirror: true, legs: null }, {}), nk = R0.B([290, 262]);
  // the Bulwark astride his shoulders
  const bs = 0.64, bh = [nk[0] + 16, nk[1] - 14], Bw = W.him(C, { torso: 3, head: -4 }, { at: bh, scale: bs, mirror: true, feet: { n: [bh[0] - 74, bh[1] + 152], f: [bh[0] - 88, bh[1] + 146] }, lit: { dx: 5, rim: lit } }, { n: { to: [bh[0] - 66, bh[1] - 10], len: 1.3, bend: 1 }, f: { to: [bh[0] - 60, bh[1] - 170], mace: true, grip: -70, len: 1.4, bend: 1 } });
  const R = M.monk(C, pose, { at, scale: sc, mirror: true, lit: lt, legs: feet }, { n: { to: [bh[0] - 66, bh[1] + 128], grip: 0, bend: 1, drop: 34 }, f: { to: [430, 330], grip: -84, bend: 1, drop: 36 } });
  C6.inked(C, () => { R.draw({ near: false }); }, { k: 1.14 }); C6.inked(C, () => Bw.draw(), { k: 1.1 });
  A.tube(C, [[438, 176], [430, 330], [416, 560]], 12, 11, { col: '#8a6438', dark: '#2a180a', lite: '#ffd898', w: 5 });
  C6.inked(C, () => { R.top('f', ['hand']); R.top('n'); }, { k: 1.14 });
  return C.svg(); };
