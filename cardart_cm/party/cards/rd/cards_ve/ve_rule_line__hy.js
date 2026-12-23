'use strict';
// Rule Line. Seen from above, in a chapter house: he kneels with a straight-edge as long as three men and has ruled one line across the whole tiled floor; it burns, and three armed foes have stopped dead with their toes at it.
// Anchor: the line. Layers: floor -> the line -> foes, toes at it -> flames -> straight-edge -> him, one hand on it, the graver in the other at the line's end.
const K = require('../r2kit'), PV = require('../parts_pv'), A = require('../parts_al'), M = require('../parts_ve4'), V = require('../parts_ve4a'), B = require('../parts_ve5'), C6 = require('../parts_ve6'), H = require('../parts_ve8'), { hy } = K, { lerp } = M;
module.exports = () => { const C = hy.card('ve_rule_line', { land: [560, 350] }), c = H.chapterHouse(C, {}), lit = '#ffc078'; const a = [-20, 372], b = [1140, 372];
  H.fireLine(C, a, b, 40, 'line');
  const foe = (x, h, face, seed, o) => { V.shade(C, x, 354, 80, 10, 0.6); return B.foe(C, [x, 352], h, face, Object.assign({ L: [560, 420], lit, eyes: 'wide', seed, far: null, glow: 0.4 }, o)); };
  const F1 = foe(214, 330, 1, 5, { bend: [6, 0, -14, -22, -26], head: 2 }); C6.foeSword(C, F1, F1.sh(-1), [120, 190], [84, 116], -100, 122, 9); V.foeArm(C, F1, F1.sh(1), [282, 190], [330, 136], { open: true }, 0.54);
  const F2 = foe(560, 330, -1, 8, { bend: [-6, 0, 14, 26, 36], head: -8 }); V.axe(C, F2, F2.sh(-1), [664, 182], [684, 96], -78, 62, 56, -1, 44, 11); V.foeArm(C, F2, F2.sh(1), [508, 196], [452, 160], { open: true }, 0.54);
  const F3 = foe(902, 330, -1, 11, { bend: [-6, 0, 12, 20, 24], head: 6 }); C6.foeSword(C, F3, F3.sh(-1), [992, 206], [1036, 140], -66, 118, 9); V.foeArm(C, F3, F3.sh(1), [840, 214], [796, 262], { open: true }, 0.54);
  B.noWash(C, () => H.fireLine(C, a, b, 46, 'flames'), 60, 0.4);
  H.straightEdge(C, [150, 392], [990, 392], 30);
  const lt = { dx: 5, rim: '#ffcf90' }, R = M.monk(C, { torso: 26, head: 8 }, { at: [420, 470], scale: 0.86, lit: lt, legs: { n: { a: [276, 604], k: [408, 600] }, f: { a: [506, 610] } } }, { n: { to: [560, 410], flat: true, flip: true, point: 6, cup: 0.1, bend: 1, drop: 34, len: 1.05 }, f: { to: [668, 344], grip: 118, bend: 1, drop: 30, len: 1.12 } });
  C6.inked(C, () => R.draw(), { k: 1.14, tint: [1.05, 1, 0.92], w: 4 });
  return C.svg(); };
