'use strict';
// Rule Line. Seen from above, in a chapter house: he kneels with a straight-edge as long as three men and has ruled one line across the whole tiled floor; it burns, and three armed foes have stopped dead with their toes at it.
// Anchor: the line. Layers: floor -> the line -> foes, toes at it -> flames -> straight-edge -> him, one hand on it, the graver in the other at the line's end.
const FX1 = require('../parts_fxa'), K = require('../r2kit'), PV = require('../parts_pv'), A = require('../parts_al'), M = require('../parts_ve4'), V = require('../parts_ve4a'), B = require('../parts_ve5'), C6 = require('../parts_ve6'), H = require('../parts_ve8'), { hy } = K, { lerp } = M;
module.exports = () => { const C = hy.card('ve_rule_line', { land: [560, 350] }), c = H.chapterHouse(C, {}), lit = '#ffc078'; const a = [-20, 372], b = [1140, 372];
  H.fireLine(C, a, b, 40, 'line');
  const foe = (x, h, face, seed, o) => { V.shade(C, x, 354, 80, 10, 0.6); return B.foe(C, [x, 352], h, face, Object.assign({ L: [560, 420], lit, eyes: 'wide', seed, far: null, glow: 0.4 }, o)); };
  const F1 = foe(566, 330, -1, 5, { bend: [-6, 0, 12, 22, 28], head: -6 }); C6.foeSword(C, F1, F1.sh(-1), [660, 196], [676, 118], -84, 108, 9); FX1.openArm(C, F1, F1.sh(1), [510, 208], [458, 172], 0.54, { turn: 14, flip: true });
  const F2 = foe(770, 322, -1, 8, { bend: [-6, 0, 14, 26, 36], head: -8 }); V.axe(C, F2, F2.sh(-1), [880, 214], [896, 142], -68, 60, 52, -1, 44, 11); FX1.openArm(C, F2, F2.sh(1), [708, 214], [678, 272], 0.54, { turn: -6, flip: true });
  const F3 = foe(984, 334, -1, 11, { bend: [-6, 0, 6, 8, 4], head: 6 }); C6.foeSword(C, F3, F3.sh(-1), [1068, 218], [1086, 136], -84, 116, 9); FX1.openArm(C, F3, F3.sh(1), [922, 236], [914, 300], 0.54, { turn: 22 });
  B.noWash(C, () => H.fireLine(C, a, b, 62, 'flames'), 60, 0.4);
  H.straightEdge(C, [60, 394], [1010, 394], 32);
  const lt = { dx: 5, rim: '#ffcf90' }, gp = [398, 322], R = M.monk(C, { torso: 24, head: 6 }, { at: [214, 462], scale: 0.86, lit: lt, legs: { n: { a: [84, 604], k: [214, 596] }, f: { a: [346, 602] } } }, { f: { to: [470, 402], flat: true, flip: true, point: 6, cup: 0.1, bend: 1, drop: 30, len: 1.16 }, n: { to: gp, grip: 236, bend: 1, drop: 34 } });
  // the graver: a wooden handle through the far fist, a steel point standing in the line
  const e = [428, 371]; C6.L(C, [M.lerp(gp, e, -0.75), gp], 19, K.INK); C6.L(C, [M.lerp(gp, e, -0.75), gp], 13, '#8a5a30'); C6.L(C, [gp, e], 11, K.INK); C6.L(C, [gp, e], 5.6, '#dfe6ea'); PV.halo(C, e, 46, 1, '#fff0b0');
  FX1.crisp(C, () => R.draw(), { k: 1.14, tint: [1.05, 1, 0.92], w: 4 });
  C6.L(C, [M.lerp(gp, e, -0.75), M.lerp(gp, e, 0.2)], 13, '#8a5a30'); C6.L(C, [M.lerp(gp, e, 0.2), e], 11, K.INK); C6.L(C, [M.lerp(gp, e, 0.2), e], 5.6, '#dfe6ea'); lt.dx = 2; lt.dy = 2; lt.rim = '#d8a868'; V.bright(C, 1.12, () => R.top('n', ['hand']));
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
