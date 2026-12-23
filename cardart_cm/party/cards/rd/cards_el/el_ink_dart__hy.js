'use strict';
// Ink Dart (EB, 2026-12-22). An inn at night, a dartboard on the wall. He throws brass-nibbed pens as if they were darts -> two already stand in the foe, one in its shoulder and one in the sleeve of its forward arm, each nib bleeding
// the course into the cloth -> the third has just left his fingers. Anchor: the pens. Layers: inn -> foe -> its two pens -> him -> the pen in the air.
const P = require('../parts_el8'), { K, A, PV, M, E, E4, E5, E6, hy, f, smooth, lerp } = P;
module.exports = (course = 'fire') => {
  const C = hy.card('el_ink_dart', { land: [330, 320], course }), cl = M.CC[course][3], c = P.dartInn(C, {});
  P.dartPen(C, [c.P(-0.46, 1.96, 3.9)[0] - 22, c.P(-0.46, 1.96, 3.9)[1] + 12], -162, 60, course, { wet: false }); P.dartPen(C, [c.P(-0.46, 1.96, 3.9)[0] + 12, c.P(-0.46, 1.96, 3.9)[1] - 22], -170, 60, course, { wet: false });
  const F = P.foe8(C, c, [-1.26, 2.3], { lit: '#ffc888', L: [640, 160], glow: 0.32, bend: [0, -2, -8, -14, -12], dy: [0, 0, 3, 8, 12], face: 1, head: -8, eyes: 'wide', seed: 6, back: { arm: [[-70, -246], [-134, -292], [-134, -396]], axe: [-128, 84, 64, 1, 50] } });
  const h1 = F.at(20.6, 0.3), el = [96, -206], wr = [196, -188]; F.arm([14, -240], el, wr, 'open', false); const h2 = F.q(140, -204);
  const wetNib = (p, z) => { if (course === 'void') return; if (course !== 'water') return M.lick(C, course, p, z); A.gobs(C, [[-4, z * 0.34, 5], [9, z * 0.62, 3.6], [-1, z * 1.0, 4.4], [14, z * 1.24, 2.6]].map(([x, y, s]) => [p[0] + x, p[1] + y, s, 1.57, 1.6]), { body: '#6cb8dc', lite: '#f4feff', deep: '#1c5474' }); }, hurt = (h, R, s) => { if (s === 1) E6.take6(C, course, F, { c: [h[0] - 6, h[1] + 62], r: 40 }, { seed: 6 }); E6.hit6(C, course, h, R, { dir: [-1, 0], seed: 5 + s, avoid: F.eyesAt.map(q => [...q, 44]) }); };
  P.solidly(C, F, () => { hurt(h1, 46, 1); hurt(h2, 34, 2); }); if (course === 'void') { P.voidRim(C, h1, 34, { seed: 4 }); P.voidRim(C, h2, 26, { seed: 7 }); P.voidRim(C, [h1[0] + 6, h1[1] + 74], 16, { seed: 9 }); }
  P.dartPen(C, [h1[0] - 4, h1[1] + 2], 176, 128, course, { sunk: 16 }); P.dartPen(C, h2, 122, 128, course, { sunk: 16 }); wetNib([h1[0] + 4, h1[1] + 6], 34); wetNib([h2[0] + 4, h2[1] + 6], 28); E.eyes(C, F, F.k);
  const m = P.him8(C, c, [1.42, 2.2], { torso: 6, head: -4 }, { course, mirror: true, legs: { n: -84, f: 106 }, hipY: 282 }, (at, s) => ({ n: { to: [at[0] - 206 * s, at[1] - 246 * s], open: true, spread: 0.3, curl: 0.35, bend: 1, len: 1.05 }, f: { to: [at[0] - 104 * s, at[1] - 34 * s], grip: 100, bend: 1, len: 1 } }));
  m.shadow(m.p[0], m.p[1] - 4, 150); m.draw(); m.eye(); m.veins('n');
  const w = m.wr_n, t = [w[0] - 190, w[1] + 26]; for (let i = 0; i < 3; i++) C.raw(`<path d="M${f(t[0] + 146)},${f(t[1] - 20 + i * 11)}h${28 - i * 6}" stroke="#ffe8c0" stroke-width="2" opacity="0.5"/>`); const D = P.dartPen(C, t, 170, 128, course, {}); wetNib(D.P(14, 4), 26);
  return C.svg();
};
module.exports.courses = true;
