'use strict';
// Ink Dart (EB, repaired by ED 2026-12-23). An inn at night, a dartboard on the wall. He throws brass-nibbed pens as if they were darts -> two already stand in the foe, one in its shoulder and one in the sleeve of its forward arm, each nib bleeding
// the course into the cloth -> the third has just left his fingers. Anchor: the pens. Layers: inn -> foe -> its two pens -> him -> the pen in the air.
const P = require('../parts_el16'), { K, A, PV, M, E, E4, E5, E6, hy, f, smooth, lerp } = P;
const N30 = require('../parts_el30'); // VF, 23 Dec: the old frost stamp out, pointed crystals out of one bank of rime
module.exports = (course = 'fire') => N30.frost30(() => {
  const C = hy.card('el_ink_dart', { land: [330, 320], course }), cl = M.CC[course][3], c = P.dartInn(C, {});
  { const b = c.P(-0.46, 1.96, 3.9); /* one pen only in the board: two made a turning wheel of it at card size */ P.pen10(C, [b[0] + 10, b[1] - 20], -168, 78, course, { hid: 12, fore: 0.5 }); }
  const F = P.foe10(C, c, [-1.26, 2.3], { lit: '#ffc888', L: [640, 160], glow: 0.32, bend: [0, -2, -8, -14, -12], dy: [0, 0, 3, 8, 12], face: 1, head: -8, eyes: 'wide', seed: 6, back: { arm: [[-64, -236], [-142, -262], [-152, -354]], axe: [-114, 88, 64, 1, 56] } });
  const h1 = F.at(19.4, 0.3), el = [94, -196], wr = [188, -176]; F.front([14, -236], el, wr, 'open', false); const h2 = F.q(138, -236);
  const wetNib = (p, z) => { if (course === 'void') return; if (course !== 'water') return M.lick(C, course, p, z); A.gobs(C, [[-4, z * 0.34, 5], [9, z * 0.62, 3.6], [-1, z * 1.0, 4.4], [14, z * 1.24, 2.6]].map(([x, y, s]) => [p[0] + x, p[1] + y, s, 1.57, 1.6]), { body: '#6cb8dc', lite: '#f4feff', deep: '#1c5474' }); }, hurt = (h, R, s) => { if (s === 1 && course !== 'frost' && course !== 'fire' && course !== 'lightning') P.take16(C, course, F, [h[0] - 6, h[1] + 62], 38, { seed: 6 }); P.hit16(C, course, h, course === 'fire' ? R * 0.8 : R, { dir: [-1, 0], seed: 5 + s, avoid: F.keep(50) }); };
  F.solid(() => { hurt(h1, 46, 1); hurt(h2, 34, 2); });
  P.pen10(C, [h1[0] - 2, h1[1] + 2], 170, 132, course, { hid: 24 }); P.pen10(C, h2, 118, 132, course, { hid: 24 }); if (course !== 'frost') { wetNib([h1[0] + 4, h1[1] + 6], 34); wetNib([h2[0] + 4, h2[1] + 6], 28); } F.eyes();
  const m = P.him8(C, c, [1.42, 2.2], { torso: 6, head: -4 }, { course, mirror: true, legs: { n: -84, f: 106 }, hipY: 282 }, (at, s) => ({ n: { to: [at[0] - 206 * s, at[1] - 246 * s], open: true, spread: 0.3, curl: 0.35, bend: 1, len: 1.05 }, f: { to: [at[0] - 214 * s, at[1] - 86 * s], grip: 238, bend: 1, len: 1.12 } }));
  m.shadow(m.p[0], m.p[1] - 4, 150); m.draw({ near: false }); for (const [d, o] of [[228, 3], [250, -3]]) P.dartPen(C, [m.wr_f[0] + P.U(d)[0] * 58 + 2, m.wr_f[1] + P.U(d)[1] * 58 + o], d, 104, course, { wet: false }); m.top('f', ['hand']); m.top('n'); m.eye(); m.veins('n');
  const w = m.wr_n, t = [w[0] - 190, w[1] + 26]; for (let i = 0; i < 3; i++) C.raw(`<path d="M${f(t[0] + 146)},${f(t[1] - 20 + i * 11)}h${28 - i * 6}" stroke="#ffe8c0" stroke-width="2" opacity="0.5"/>`); const D = P.dartPen(C, t, 170, 128, course, {}); P.nib16(C, course, D);
  return C.svg();
});
module.exports.courses = true;
