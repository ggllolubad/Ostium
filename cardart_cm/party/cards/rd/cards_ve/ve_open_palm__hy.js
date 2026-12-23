'use strict';
// Benediction. On a bridge, before its little chapel, he lifts two fingers, elbow bent, and blesses; the light of it goes out and breaks on an armed foe like a fist, bends it over backward and throws its hood back.
// Anchor: the two raised fingers. Layers: river, bridge, chapel -> light thrown past the foe -> foe -> the shaft and its front -> him, his blessing hand.
const K = require('../r2kit'), PV = require('../parts_pv'), M = require('../parts_ve4'), V = require('../parts_ve4a'), B = require('../parts_ve5'), C6 = require('../parts_ve6'), H = require('../parts_ve8'), { hy } = K;
module.exports = () => { const C = hy.card('ve_open_palm', { land: [820, 280] }), lit = '#fff0c4'; H.riverBridge(C, {}); const q = [812, 306], fg = [506, 164];
  H.blessedBlow(C, fg, q, 78, 'back');
  const F = B.foe(C, [900, 604], 520, -1, { bend: [30, 0, -8, 20, 74], dy: [0, 0, 0, 0, 10], head: -34, L: [640, 280], lit, eyes: 'wide', seed: 6, far: null });
  { const sh = F.sh(-1), el = [1040, 236], wr = [1064, 128]; C6.foeSword(C, F, sh, el, wr, -52, 170, 12); } V.foeArm(C, F, F.sh(1), [840, 200], [776, 132], { open: true }, 0.78);
  B.noWash(C, () => H.blessedBlow(C, fg, q, 78, 'front'));
  const lt = { dx: 7, rim: lit }, R = M.monk(C, { torso: 4, head: 2 }, { at: [330, 446], scale: 1.14, lit: lt }, { f: { to: [486, 212], open: true, view: 'palm', point: -72, fold: [2, 3], bend: 1, spread: 0.02, drop: 40, len: 1.05, hand: 92 }, n: { to: [398, 420], open: true, view: 'back', point: 60, bend: 1, drop: 40, curls: [0.2, 0.24, 0.3, 0.36] } });
  C6.inked(C, () => R.draw(), { k: 1.14, tint: [1.04, 1, 0.93], w: 4 });
  return C.svg(); };
