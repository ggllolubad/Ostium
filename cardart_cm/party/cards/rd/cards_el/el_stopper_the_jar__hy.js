'use strict';
// Covered Jar (repair 2026-12-22; repaired by EI, 2026-12-23). A cooper's shed at evening: a great round glass jar stands on the boards, the course raging in it; bent over it he bears down on its brass lid, both fists on
// the lid's cross-bar -> it is not quite down: one jet gets out from under the lifted side -> it takes the foe in the breast and throws it back.
// Anchor: the jar's mouth. Layers: shed, cask -> foe -> jar's back, course, glass -> jet -> hit -> lid -> him, hands on the lid.
const Z = require('../parts_el15'), { E9, PV, M, E4, hy, G, foe7, him7, solid } = Z;
const { take18: T18 } = require('../parts_el18'); // EJ, 23 Dec: below a hit one crooked bolt or none (was a stick man), no loose frost, long burns
module.exports = (course = 'fire') => {
  const C = hy.card('el_stopper_the_jar', { land: [260, 350], course }), cl = M.CC[course][3]; E4.cooperage(C, {}); E4.cask(C, [1010, 470], 170, 74, { splay: true, lx: -1 });
  const jp = [590, 566], R = 116, H = 236, J = Z.jar15(C, jp, R, H, course), tilt = 9, m = [J.mouth[0] + 4, J.mouth[1] - 14], gap = [J.mouth[0] - J.lip * 0.98, J.mouth[1] - 12];
  const p = [270, 594]; Z.contact(C, p, 1.05); const F = foe7(C, null, [], { p, k: 1.06, bend: [16, 4, -12, -36, -52], dy: [0, 0, 4, 12, 18], face: 1, head: -16, L: gap, lit: cl, eyes: 'wide', seed: 4, glow: 0.3 });
  F.sword([-60, -262], [-126, -200], [-140, -116], 112, 146, 10);
  const h = F.at(18, 0.55); solid(C, F, () => T18(C, course, F, h, 56, () => Z.take11(C, course, F, { c: [h[0] - 8, h[1] + 92], r: 56 }, { seed: 5 }, h, 56), { bolt: false, drift: -0.2 })); F.arm([12, -262], [66, -186], [112, -136], 'open');
  // him, over and behind the jar; his hands go on the lid at the end
  const Ld = Z.lid15(Z.blank15(C), m, tilt, J.lip * 1.14), m2 = him7(C, null, [], { torso: 30, head: -8 }, { p: [806, 586], k: 0.98, mirror: true, course, legs: { n: -70, f: 96 }, hipY: 270 }, { n: { to: Ld.bar(0.44), grip: tilt, bend: 1, len: 1 }, f: { to: Ld.bar(-0.56), grip: tilt, bend: 1, len: 1.2 } });
  m2.shadow(806, 590, 180); m2.draw({ near: false }); m2.eye();
  J.back(); J.lipBack(); J.matter(); J.glass();
  solid(C, F, () => { Z.str15(C, course, [[gap[0] + 40, gap[1]], gap, [(gap[0] + h[0]) / 2 + 20, (gap[1] + h[1]) / 2 - 24], [h[0] + 6, h[1]]], 27, { seed: 7, w0: 0.5 }); Z.hit11(C, course, h, 56, { dir: [-1, 0.2], seed: 5, avoid: F.keep(42) }); }); F.eyes();
  J.lipFront(); M.light(C, course, gap, 60, 0.9); Z.lid15(C, m, tilt, J.lip * 1.14);
  m2.top('f', ['hand']); m2.top('n'); m2.veins('n');
  return C.svg();
};
module.exports.courses = true;
