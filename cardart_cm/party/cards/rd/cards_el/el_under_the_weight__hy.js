'use strict';
// Ballast (EF, 2026-12-23). A working barge lying in reeds on a still morning. Knees bent, feet wide on the bottom boards, he stands with a great stone jar of the course in each hand -> the foe that has come aboard swings its axe at him, it strikes the near jar's shoulder and glances off in chips and sparks; the water along her side lies flat.
// Anchor: the two jars. Layers: river, far reeds -> barge's far side -> foe -> far jar -> him -> near jar -> hands -> axe -> glance -> near side, near reeds.
const X = require('../parts_el12'), { E9, K, A, PV, M, W, hy, G, lerp, foe10, him7 } = X;
module.exports = (course = 'fire') => {
  const C = hy.card('el_under_the_weight', { land: [640, 330], course }), cl = M.CC[course][3]; X.reedRiver(C); X.reeds12(C, -20, 1140, 400, 210, 210, { seed: 6, dim: 0.12 }); X.barge12(C, 'back');
  const yF = 506; X.contact(C, [300, yF], 0.8); X.contact(C, [764, yF - 4], 0.8);
  const F = foe10(C, null, [], { p: [764, yF], k: 0.86, L: [600, 300], lit: cl, glow: 0.4, bend: [0, 4, 6, -8, -22], dy: [0, 0, 4, 14, 22], face: -1, head: 4, eyes: 'wide', seed: 5, back: { arm: [[62, -236], [138, -252], [186, -186]], hand: 'open' } });
  F.eyes();
  const p = [300, yF], k = 0.735, jh = 176, J1 = X.stoneJar12(C, [478, 446], jh, 0, course, { seed: 4 }), J0 = X.stoneJar12(C, [196, 470], jh, 0, course, { seed: 7 });
  const m = him7(C, null, [], { torso: 4, head: 4 }, { p, k, course, bag: false, legs: { n: -96, f: 100 }, hipY: 246, lit: { rim: cl } }, { n: { to: J0.lug(1), grip: 90, bend: -1, len: 1 }, f: { to: [J1.lug(-1)[0] + 5, J1.lug(-1)[1] - 2], grip: 90, bend: 1, len: 1.05 } });
  J1.draw(); m.draw(); J0.draw(); m.top('f', ['hand']); m.top('n'); m.eye(); m.veins('n');
  // the blow: it comes down on the jar's shoulder and slides off along the stone
  const h = J1.q(0.37, 0.76); F.axe([-18, -286], [-92, -254], [-168, -328], 160, 110, 64, -1, 58); F.eyes();
  M.light(C, 'fire', h, 40, 0.8); for (const [a, l] of [[-20, 46], [-44, 62], [-68, 44], [-92, 34], [8, 34], [30, 26]]) { const v = [Math.cos(a * X.D2), Math.sin(a * X.D2)]; X.ln(C, [[h[0] + v[0] * 16, h[1] + v[1] * 16], [h[0] + v[0] * (16 + l), h[1] + v[1] * (16 + l)]], 2.6, '#ffe9b0', 0.95); } for (const [x, y, z, a] of [[34, -52, 8, 20], [62, -18, 6, 50], [16, -74, 5, 0], [54, 26, 7, 80]]) X.stone12(C, [h[0] + x, h[1] + y], z, a, z, '#c0b6a2');
  X.barge12(C, 'front'); X.reeds12(C, -20, 130, 624, 190, 26, { seed: 8, lean: 0.16 }); X.reeds12(C, 990, 1140, 624, 210, 26, { seed: 9, lean: -0.1 });
  return C.svg();
};
module.exports.courses = true;
