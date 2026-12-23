'use strict';
// Ink Bolt (EB, 2026-12-22). A cloister walk on a bright morning, looking along its row of arches. He has snapped his whole arm out from the shoulder -> a bolt of black ink has flown off his fingers, drops strung along its way ->
// its head, already turned to the course, stands in the breast of the foe down the walk and the course breaks out there. Anchor: the bolt. Layers: walk -> foe -> course on it -> bolt -> hit -> him.
const P = require('../parts_el8'), { K, A, PV, M, E, E4, E5, E6, hy, f, smooth, lerp } = P;
module.exports = (course = 'fire') => {
  const C = hy.card('el_ink_bolt', { land: [780, 320], course }), cl = M.CC[course][3], c = P.cloister8(C, {});
  const F = P.foe8(C, c, [1.56, 2.5], { lit: '#ffe8c0', L: [1000, 260], glow: 0.3, bend: [0, 4, 16, 34, 42], dy: [0, 0, 4, 10, 16], face: -1, head: -14, eyes: 'wide', seed: 6, back: { arm: [[78, -246], [150, -290], [160, -390]], sword: [-58, 150, 13] }, far: { sh: [-10, -240], el: [-70, -190], wr: [-104, -106], hand: 'open' } });
  const h = F.at(18.6, 0.62); P.solidly(C, F, () => { E6.take6(C, course, F, { c: [h[0] + 14, h[1] + 86], r: 54 }, { seed: 6 }); });
  const sh = [250, 236];
  const m = P.him8(C, c, [-0.98, 1.8], { torso: 14, head: -4 }, { course, legs: { n: -110, f: 100 }, hipY: 276 }, (at, s) => ({ n: { to: [at[0] + 420 * s, at[1] - 128 * s], open: true, spread: 0.62, curl: 0.3, bend: 1, len: 1.1 }, f: { to: [at[0] - 96 * s, at[1] - 40 * s], bend: -1, open: true, spread: 0.4, len: 1 } }));
  const w = m.wr_n, hd = [w[0] + 40, w[1] + 2]; P.solidly(C, F, () => { E6.hit6(C, course, [h[0] + 14, h[1] + 4], 50, { dir: [1, 0], seed: 5, avoid: F.eyesAt.map(q => [...q, 80]) });
  P.inkBolt(C, [h[0] - 222, h[1] - 16], [h[0] + 10, h[1] + 2], 82, course, { from: hd, seed: 5 });
  E6.hit6(C, course, [h[0] + 12, h[1] + 4], course === 'frost' ? 48 : 30, { dir: [1, 0], seed: 8, avoid: F.eyesAt.map(q => [...q, 90]) }); if (course === 'void') P.voidRim(C, [h[0] + 14, h[1] + 4], 30, { seed: 5 }); }); E.eyes(C, F, F.k);
  m.draw(); m.eye(); m.veins('n');
  for (const [x, y, r] of [[34, 10, 5], [44, 20, 4], [52, 4, 3.4], [26, 22, 3]]) C.raw(`<circle cx="${f(w[0] + x)}" cy="${f(w[1] + y)}" r="${r}" fill="#0b0a12" stroke="#5a6480" stroke-width="1.2"/>`);
  return C.svg();
};
module.exports.courses = true;
