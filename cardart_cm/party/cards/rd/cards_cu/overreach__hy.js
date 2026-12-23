'use strict';
// Overreach (redrawn 2026-12-23 with a place of its own). A riding school's sand floor. He has lunged at the foe and gone too far: his front foot has skidded on, the knee past the toe, the rear foot dragging, the point run into the sand where the foe stood a moment ago -> he hangs over his own sword, back and flank bare -> the foe has only stepped back, its axe already up over him.
// Anchor: the point in the sand. Layers: hall -> skid marks -> foe -> him -> rapier, fist -> sand thrown up.
const K = require('../r2kit'), U = require('../parts_du2'), Q = require('../parts_or4'), G = require('../parts_dub'), { hy } = K;
module.exports = () => {
  const C = hy.card('overreach', { land: [700, 330] }), lit = '#ffe6b0', L = [200, 80]; G.ridingHall(C);
  G.skid(C, [286, 590], [470, 594], 12); G.skid(C, [22, 566], [140, 584], 10, 7);
  const ft = [924, 560], M = G.foe(C, ft, 486, -1, { L, lit, eyes: 'wide', seed: 5, head: -10, lean: [0, 6, 2, -14, -30], w: [120, 100, 86, 80, 42] }), k = M.k, q = (a, b) => [ft[0] + a * k, ft[1] - b * k];
  Q.foeAxe(C, M, q(-20, 480), q(-164, 462), q(-196, 600), k, -128, 128, { W: 74, sd: -1, back: 56, rim: lit });
  M.arm(q(70, 440), q(150, 330), q(166, 196), 'fist');
  U.feetShadow(C, [500, 190], 590);
  const R = U.fit(C, 'duelist', { torso: 52, head: -20, cape: 6, sash: 10 }, { at: [398, 420], scale: 0.92, hide: ['rapier', 'dagger'] }, { n: [640, 392], f: [398, 180], feet: { n: [486, 556], f: [172, 548] }, heel: { f: 34 } });
  const g = R.J('hand_n'), tip = [806, 566], a = U.ang(g, tip), l = Math.hypot(tip[0] - g[0], tip[1] - g[1]) + 10; console.error('hand', g.map(Math.round), 'a', a, 'l', l);
  U.rapier(C, g, a, l, { k: 1.25, part: 'blade' }); G.crisp(C, () => R.draw()); U.rapier(C, g, a, l, { k: 1.3, part: 'hilt' }); R.top(['hand_n']); G.pointIn(C, [tip[0] + 6, tip[1] + 6], a);
  return C.svg();
};
