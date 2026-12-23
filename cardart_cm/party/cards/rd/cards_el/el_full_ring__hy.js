'use strict';
// Every Colour (EB, 2026-12-22). A dye merchant's yard on a windy morning. With both fists he claps a tambour hoop set with six coloured panes before a foe -> out of each pane springs its own course ->
// each takes the foe in a different place. The version's course has the largest pane and lands hardest. Anchor: the hoop. Layers: yard -> foe -> takes -> him -> hoop -> fists -> six throws -> hits.
const P = require('../parts_el8'), { K, A, PV, M, E, E4, E5, E6, hy, f, smooth, lerp, clip } = P;
module.exports = (course = 'fire') => {
  const C = hy.card('el_full_ring', { land: [420, 330], course }), cl = M.CC[course][3], c = P.dyeYard(C, {});
  const F = P.foe8(C, c, [-1.3, 2.36], { lit: '#ffe0b0', L: [600, 300], glow: 0.3, bend: [0, -4, -14, -26, -30], dy: [0, 0, 3, 8, 12], face: 1, head: -12, eyes: 'wide', seed: 6, back: { arm: [[-70, -246], [-128, -300], [-126, -400]], axe: [-140, 84, 62, 1, 50] } });
  const R = P.ringOfPanes(C, [588, 300], 82, 128, 8, [32, 4], course), L1 = R.lug(-34), L2 = R.lug(36);
  const m = P.him8(C, c, [1.13, 2.12], { torso: 3, head: 0 }, { course, mirror: true, hipY: 288, legs: { n: -70, f: 84 } }, { n: { to: L2.p, grip: L2.a, bend: 1, len: 1.12 }, f: { to: L1.p, grip: L1.a, bend: -1, len: 1.12 } });
  m.draw({ near: false }); R.draw(); R.lugs([-34, 36]); m.top('f', ['hand']); m.top('n'); m.eye(); m.veins('n');
  const cs = R.order, T = [[F.at(23.4, 0.1), 32], [F.q(74, -178), 32], [F.at(6.4, 0.1), 36], [F.at(1.4, 0.3), 34], [F.at(12, -0.4), 36], [F.at(18.6, 0.4), 40]];
  const L = cs.map((co, i) => { const [h, r] = T[i]; return { co, i, h, r: co === course ? 56 : r }; }).sort((a, b) => (a.co === course) - (b.co === course));
  for (const { co, i, h, r } of L) M.cast(C, co, R.pane(i), h, { w: co === course ? 60 : 34, k: 0.72, seed: co === 'lightning' ? 21 + i : 4 + i, avoid: F.eyesAt.map(q => [...q, 40]) });
  F.arm([22, -240], [70, -170], [112, -92], 'open', true);
  for (const { co, i, h, r } of L) E6.hit6(C, co, h, r, { dir: [-1, 0], seed: 5 + i, avoid: F.eyesAt.map(q => [...q, 40]) });
  E.eyes(C, F, F.k);
  return C.svg();
};
module.exports.courses = true;
