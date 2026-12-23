'use strict';
// Ballast (EF, 2026-12-23). A working barge lying in reeds on a still morning. Knees bent, feet wide on the bottom boards, he stands with a great stone jar of the course in each hand -> the foe that has come aboard swings its axe at him, it strikes the near jar's shoulder and glances off in chips and sparks; the water along her side lies flat.
// Anchor: the two jars. Layers: river, far reeds -> barge's far side -> foe -> far jar -> him -> near jar -> hands -> axe -> glance -> near side, near reeds.
const X = require('../parts_el12'), { E9, K, A, PV, M, W, hy, G, lerp, foe10, him7 } = X;
module.exports = (course = 'fire') => {
  const C = hy.card('el_under_the_weight', { land: [640, 330], course }), cl = M.CC[course][3]; X.reedRiver(C); X.reeds12(C, -20, 1140, 400, 210, 210, { seed: 6, dim: 0.12 }); X.barge12(C, 'back');
  const yF = 506; X.contact(C, [300, yF], 0.8); X.contact(C, [860, yF - 4], 0.8);
  const F = foe10(C, null, [], { p: [868, yF], k: 0.86, L: [600, 300], lit: cl, glow: 0.4, bend: [0, 4, 6, -8, -22], dy: [0, 0, 4, 14, 22], face: -1, head: 4, eyes: 'wide', seed: 5, back: { arm: [[60, -236], [118, -196], [82, -130]], hand: 'open' } });
  F.eyes();
  const p = [300, yF], k = 0.735, jh = 176, J1 = X.stoneJar12(C, [478, 446], jh, 0, course, { seed: 4 }), J0 = X.stoneJar12(C, [196, 470], jh, 0, course, { seed: 7 });
  const m = him7(C, null, [], { torso: 4, head: 4 }, { p, k, course, bag: false, legs: { n: -96, f: 100 }, hipY: 246, lit: { rim: cl } }, { n: { to: J0.lug(1), grip: 90, bend: -1, len: 1 }, f: { to: J1.lug(-1), grip: 90, bend: 1, len: 1.05 } });
  J1.draw(); m.draw(); J0.draw(); m.top('f', ['hand']); m.top('n'); m.eye(); m.veins('n');
  // the blow: it comes down on the jar's shoulder and slides off
  const h = J1.q(0.34, 0.78), Fv = F.q(-150, -262); F.axe([-20, -286], [-86, -262], [-132, -330], 150, 100, 66, -1, 58);
  return C.svg();
};
module.exports.courses = true;
