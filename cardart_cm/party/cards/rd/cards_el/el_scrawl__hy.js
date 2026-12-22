'use strict';
// Scrawl (redraw 2026-12-22). An alley at night, close. He has the big foe up against a brick wall and writes on it: one bare finger out, three lines across the breast of its own robe -> every stroke has gone through the cloth in a thin line of the course, its edges charred, and is still going -> the foe stares down at it, hands flat on the wall.
// Anchor: the finger's end. Layers: alley, wall -> foe -> writing, what it does -> his body, sleeve -> pointing hand.
const K = require('../r2kit'), PV = require('../parts_pv'), M = require('../parts_el2'), E4 = require('../parts_el4'), E6 = require('../parts_el6'), Y = require('../parts_x2'), V = require('../parts_ve3'), { hy, f, smooth } = K;
module.exports = (course = 'fire') => {
  const C = hy.card('el_scrawl', { land: [330, 460], course }), cl = M.CC[course][3], L = [420, 470]; V.alleyWall(C, {});
  const F = Y.foe(C, [[316, 900], [312, 740], [306, 580], [290, 440], [284, 350]], 1.72, 1, { L, lit: cl, eyes: 'wide', seed: 5, head: 14, rimW: 5, glow: 0.3, folds: 3 });
  F.arm([190, 470], [90, 540], [66, 400], 'open'); const d = smooth(F.outline, true, 0.7);
  const k = 0.92, a = 172, W = E4.handPoint(C, [0, 0], a, k, { course, side: -1 }), tip = [444, 560], wr = [tip[0] - W.tip[0], tip[1] - W.tip[1]], H = E4.handPoint(C, wr, a, k, { course, side: -1 });
  const Q = V.writing(C, M, course, d, [[196, 442, 6, 2.75, 2], [184, 506, 7, 2.75, 4], [196, 570, 5, 2.75, 3]], { a: -2, end: [[380, 562], [392, 544], [398, 568], [412, 548], [420, 566], tip] }); V.writingAlive(C, M, E4, E6, course, d, Q);
  const R = M.mage(C, { torso: 14, head: 10 }, { at: [956, 690], scale: 1.6, mirror: true, course, legs: null, bag: false }, { n: { to: wr, open: true, bend: 1, len: 1.3, roll: 0.3 } }); R.draw({ near: false }); R.eye(); R.top('n', ['mouth', 'fore', 'sleeve'], true);
  const S6 = E6.sleeve6(C, R.el_n, wr, a, 30 * k, {}); S6.back(); H.draw(); S6.front(); R.top('n', ['sleeve']); PV.halo(C, tip, 46, 0.9, M.CC[course][1]);
  return C.svg();
};
module.exports.courses = true;
