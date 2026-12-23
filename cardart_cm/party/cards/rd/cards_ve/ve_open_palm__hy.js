'use strict';
// Benediction. On a bridge, before its little chapel, he lifts two fingers, elbow bent, and blesses; the light of it goes out and breaks on an armed foe like a fist, bends it over backward and throws its hood back.
// Anchor: the two raised fingers. Layers: river, bridge, chapel -> light thrown past the foe -> foe -> the shaft and its front -> him, his blessing hand.
const FX1 = require('../parts_fxa'), K = require('../r2kit'), PV = require('../parts_pv'), M = require('../parts_ve4'), V = require('../parts_ve4a'), B = require('../parts_ve5'), C6 = require('../parts_ve6'), H = require('../parts_ve8'), { hy } = K;
module.exports = () => { const C = hy.card('ve_open_palm', { land: [820, 280] }), lit = '#fff0c4'; H.riverBridge(C, {}); const q = [820, 270], fg = [506, 164], ch = [836, 312];
  H.blessedBlow(C, fg, q, 86, 'back');
  const F = B.foe(C, [872, 604], 520, -1, { bend: [34, 6, -8, 8, 40], dy: [0, 0, 0, 0, 6], head: -13, L: [640, 280], lit, eyes: 'wide', seed: 6, far: null });
  { const sh = F.sh(-1), el = [976, 356], wr = [1044, 300]; C6.foeSword(C, F, sh, el, wr, -72, 190, 12); } 
  B.noWash(C, () => { FX1.shaft(C, fg, ch, 86); FX1.burst(C, fg, ch, 60); });
  FX1.openArm(C, F, F.sh(1), [768, 176], [724, 104], 0.78, { turn: 12, flip: true });
  const lt = { dx: 7, rim: lit }, R = M.monk(C, { torso: 4, head: 2 }, { at: [330, 446], scale: 1.14, lit: lt }, { f: { to: [486, 212], open: true, view: 'palm', point: -72, fold: [2, 3], bend: 1, spread: 0.02, drop: 40, len: 1.05, hand: 92 }, n: { to: [446, 412], open: true, view: 'palm', point: 14, bend: 1, drop: 44, curls: [0.14, 0.18, 0.24, 0.3], spread: 0.14 } });
  FX1.crisp(C, () => R.draw(), { k: 1.14, tint: [1.04, 1, 0.93], w: 4 });
  return C.svg(); };

module.exports = require('../parts_mx').livingSkin(module.exports);
