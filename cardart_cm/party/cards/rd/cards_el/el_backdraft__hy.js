'use strict';
// Backdraft (EA, 2026-12-22). A glass-furnace hall. With both fists on its long pull bar he has swung the furnace's iron door open and keeps himself behind it -> the course pent up in the furnace bursts out of the mouth past
// the door's edge -> it throws three foes back. Anchor: mouth, door's edge, bar. Layers: hall -> foes 2, 3 -> matter in the mouth -> door -> him -> blast -> foe 1 -> hits.
const { K, A, PV, M, E, E4, E5, E6, hy, f, smooth, foe7, him7, fadeIn, furnaceHall, ironDoor } = require('../parts_el7');
module.exports = (course = 'fire') => {
  const C = hy.card('el_backdraft', { land: [640, 320], course }), cl = M.CC[course][3], c = furnaceHall(C, { v: [470, 236], F: 535 }), mb = c.mbox, m0 = [(mb[0] + mb[2]) / 2, (mb[1] + mb[3]) / 2 + 14];
  E5.matter(C, course, A_(c.mouth), mb, { seed: 5 }); M.light(C, course, m0, 330, 0.8);
  const L = [560, 320], base = { lit: cl, L, glow: 0.3 };
  const F2 = foe7(C, c, [2.2, 3.1], { ...base, bend: [0, 6, 16, 30, 36], dy: [0, 2, 6, 10, 14], face: -1, head: -12, eyes: 'wide', seed: 8, near: { sh: [24, -240], el: [-44, -176], wr: [-6, -104], hand: 'fist' }, far: { sh: [70, -250], el: [116, -190], wr: [120, -110], hand: 'fist' } });
  const F3 = foe7(C, c, [2.62, 2.42], { ...base, bend: [4, 6, 14, 30, 40], dy: [0, 0, 4, 8, 14], face: -1, head: 4, eyes: 'slit', seed: 11, far: { sh: [64, -250], el: [120, -160], wr: [104, -70], hand: 'fist' } }); F3.axe([10, -250], [-64, -206], [-60, -300], -86, 100, 50, -1, 76);
  const D = ironDoor(C, c, [-0.46, 3.18], [-1.0, 2.36], [0.42, 1.98], course, { ext: 0.5, by: 1.24 });
  const m = him7(C, c, [-1.5, 2.46], { torso: 4, head: 0 }, { course, legs: { n: -84, f: 62 }, hipY: 276, dx: -20 }, { n: { to: D.bar(0.4), grip: 174, bend: 1, len: 1 }, f: { to: D.bar(0.13), grip: 174, bend: 1, len: 1.15 } });
  m.shadow(m.p[0], m.p[1] + 2, 170); m.draw({ near: false }); D.pull(); m.top('f', ['hand']); m.top('n'); m.eye(); m.veins('n');
  const mx = c.mouth[0][0], root = fn => fadeIn(C, [mx + 4, 0], [mx + 92, 0], fn), h2 = F2.at(18, 0.9), h3 = F3.at(16, 0.9);
  for (const [F, h, r, s] of [[F2, h2, 40, 4], [F3, h3, 46, 7]]) E6.take6(C, course, F, { c: [h[0] + r * 0.4, h[1] + r * 1.5], r }, { seed: s });
  root(() => { M.cast(C, course, [m0[0] - 200, m0[1] - 50], [h2[0], h2[1] - 4], { w: 84, sag: -26, seed: 5, avoid: F2.eyesAt.map(e => [...e, 50]) }); M.cast(C, course, [m0[0] + 30, m0[1] + 60], h3, { w: 66, sag: 10, seed: 3 }); });
  for (const [F, h, r, s] of [[F2, h2, 44, 6], [F3, h3, 48, 9]]) { E6.hit6(C, course, h, r, { dir: [1, -0.1], seed: s, avoid: F.eyesAt.map(e => [...e, 40]) }); E.eyes(C, F, F.k); }
  const F1 = foe7(C, c, [0.74, 2.3], { ...base, bend: [-20, 6, 34, 66, 84], dy: [0, 4, 12, 24, 32], face: -1, head: -16, eyes: 'wide', seed: 5, near: { sh: [70, -230], el: [16, -312], wr: [60, -398], hand: 'open' }, far: { sh: [90, -230], el: [160, -176], wr: [190, -96], hand: 'open' } }), h1 = F1.at(16, 0.9);
  E6.take6(C, course, F1, { c: [h1[0] + 24, h1[1] + 90], r: 60 }, { seed: 5 }); root(() => M.cast(C, course, [m0[0] - 230, m0[1] + 4], [h1[0] - 6, h1[1] + 6], { w: 140, sag: 10, seed: 8, avoid: F1.eyesAt.map(e => [...e, 60]) })); E6.hit6(C, course, h1, 64, { dir: [1, -0.1], seed: 4, avoid: F1.eyesAt.map(e => [...e, 40]) }); E.eyes(C, F1, F1.k);
  return C.svg();
};
const A_ = q => 'M' + q.map(p => p.map(v => v.toFixed(1)).join(',')).join('L') + 'Z';
module.exports.courses = true;
