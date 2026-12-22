'use strict';
// Coal Pan (repair 2026-12-21). A bedchamber at night, a great curtained bed: he swings a long-handled brass bed-warming pan two-handed over his head -> its lid flies open on the hinge and the live
// coals come out in a spray, alight with the course -> they burst on the foe at the bed's foot; it folds over sideways, one arm across its face, the other dragging down the bed curtain.
// Anchor: the pan. Layers: room, bed -> foe -> bed post, curtain -> coals and matter -> lid -> pan, handle -> him, fists over the handle.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M = require('../parts_el2'), E = require('../parts_el3'), { hy, f, smooth } = K;
module.exports = (course = 'fire') => {
  const C = hy.card('el_spark_shower', { land: [420, 330], course }), [c0, c1, c2, cl] = M.CC[course], c = E.bedChamber(C, {}), r = PV.rng11(6); E.bedAt(C, c, {}); E.bedAt(C, c, { part: 'front' });
  const grip = [786, 306], tip = [664, 186], P = E.warmingPan(C, grip, tip, 80, -1), mouth = [P.c[0] + P.n[0] * 16, P.c[1] + P.n[1] * 16];
  E.curtain(C, [34, 34], [168, 34], 560, 4, { tie: [1, 0.56], bright: 0.85, seed: 3 }); const p = [330, 588], k = 1.0, F = E.stand(C, p, k, { bend: [0, -4, -26, -44, -50], dy: [0, 0, 8, 22, 34], face: 1, head: -12, L: mouth, lit: cl, eyes: 'wide', seed: 6, glow: 0.3, far: { el: [40, -214], wr: [64, -300], hand: 'open', sh: [-8, -262] }, near: { el: [-126, -190], wr: [-158, -272], hand: 'fist', sh: [-70, -262] } });
  const q = F.at(18, 0.55); M.take(C, course, F, { c: F.at(10.5, 0.1), r: 84 }, {}); M.cast(C, course, mouth, [q[0] + 40, q[1] - 26], { w: 92, avoid: F.eyesAt }); M.hit(C, course, q, 78, { dir: [-0.7, 0.7], avoid: F.eyesAt.map(e => [...e, 40]) });
  const d = [q[0] - mouth[0], q[1] - mouth[1]], l = Math.hypot(...d), nn = [-d[1] / l, d[0] / l]; for (const [t, o, z] of [[0.04, -16, 17], [0.1, 22, 15], [0.2, -30, 19], [0.3, 14, 22], [0.4, -54, 15], [0.46, 48, 17], [0.56, -14, 21], [0.64, 74, 14], [0.7, -80, 16], [0.78, 34, 18], [0.34, 78, 11], [0.52, -96, 11]]) E.coal(C, [mouth[0] + d[0] * t + nn[0] * o, mouth[1] + d[1] * t + nn[1] * o], z, course, r);
  const R = M.mage(C, { torso: 6, head: -10 }, { at: [900, 414], scale: 0.98, mirror: true, course, legs: { n: { a: [806, 574] }, f: { a: [1010, 578] } } }, { n: { to: grip, grip: 224, bend: 1, len: 1.05 }, f: { to: [grip[0] + 52, grip[1] + 51], grip: 224, bend: 1, len: 1.05 } }); R.shadow(910, 604, 160);
  R.farArm(); P.lid(); P.pan(); P.handle(); M.light(C, course, mouth, 120, 0.8); R.draw({ far: false }); R.top('f', ['hand']); R.top('n'); R.eye(); R.veins('n');
  return C.svg();
};
module.exports.courses = true;
