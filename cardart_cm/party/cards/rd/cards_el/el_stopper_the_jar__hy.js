'use strict';
// Covered Jar (repair 2026-12-22). A cooper's shed at evening: he hugs a tall glass jar against his side, the course raging in it, and slams the brass lid on with his palm -> it is not quite down: one jet gets out from under
// it -> it takes the foe in the breast and throws it back over the casks.
// Anchor: the jar's mouth. Layers: shed -> casks -> foe -> his far arm, body -> what is in the jar, glass -> far hand round it -> jet -> lid -> near arm and palm.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M = require('../parts_el2'), E = require('../parts_el3'), E4 = require('../parts_el4'), { hy, f, smooth } = K;
module.exports = (course = 'fire') => {
  const C = hy.card('el_stopper_the_jar', { land: [260, 350], course }), cl = M.CC[course][3]; E4.cooperage(C, {});
  E4.cask(C, [70, 566], 200, 84); E4.cask(C, [968, 420], 150, 66, { splay: true, lx: -1 });
  const m = [672, 584], a = -103, R = 78, H = 292, J = E4.glassJar(C, m, a, R, H, course), gap = J.P(-0.9, 1.05);
  // the foe goes over backward on the casks
  const F = PV.cloak(C, { spine: [[344, 640], [318, 530], [284, 432], [238, 350], [196, 304]], k: 1.04, face: 1, head: -22, L: gap, lit: cl, eyes: 'wide', seed: 4, glow: 0.3, far: { el: [350, 300], wr: [402, 226], hand: 'open' }, near: { el: [128, 440], wr: [84, 372], hand: 'open' } }), hit = [292, 372];
  M.take(C, course, F, { c: [306, 470], r: 52 }, { k: 0.8 });
  const Rr = M.mage(C, { torso: -4, head: 8 }, { at: [866, 656], scale: 1.42, mirror: true, course, legs: null }, { n: { to: J.P(-0.5, 0.5), open: true, spread: 0.36, curl: 0.12, wrist: 14, bend: 1, len: 1.15 }, f: { to: J.P(0.02, 1.27), grip: a, bend: -1, len: 1.25 } });
  Rr.draw({ near: false }); M.light(C, course, J.c, 300, 0.55); J.matter(); J.glass();
  M.cast(C, course, [gap[0] + 6, gap[1] + 2], hit, { w: 62, sag: -22 }); M.hit(C, course, hit, 58, { dir: [-1, 0.4], avoid: F.eyesAt });
  E4.jarLid(C, J.P(0.05, 1.05), a + 8, R * 0.86); Rr.top('f', ['hand']); Rr.eye(); Rr.top('n'); Rr.veins('n');
  return C.svg();
};
module.exports.courses = true;
