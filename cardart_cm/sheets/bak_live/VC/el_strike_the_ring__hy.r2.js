'use strict';
// Chime (EF, 2026-12-23). An instrument maker's loft by day. With a small brass hammer he has struck a stand of six hanging tubes; each rings with another course -> the rings of sound go out one behind another and through the foe, the first still at the tubes, the widest about it.
// EV1, 23 Dec: plain C shavings; lightning and shadow on the robe redrawn (parts_el24).
// Drawn with him at the left, turned over at the end. Anchor: hammer on the first tube. Layers: loft -> rings' far sides -> foe -> rings' near sides -> stand -> him -> hammer, hand.
const N = require('../parts_el24'), X = require('../parts_el17'), { E9, K, A, PV, M, hy, G, lerp, foe10, him7 } = X;
module.exports = (course = 'fire') => {
  const C = hy.card('el_strike_the_ring', { land: [760, 300], course }), cl = M.CC[course][3], c = N.shavings24(C, () => X.luthierLoft(C)), z = 2.42, k2 = M.NEXT[course], k3 = M.NEXT[k2], k4 = M.NEXT[k3];
  X.feet(C, c, -1.3, z); X.feet(C, c, 1.5, z);
  const S = X.chimes12(C, c, { x0: -0.62, x1: 0.34, z, h: 1.86, knock: 5 }); S.frame(); const T = S.tubes();
  const F0 = [1.5, z], fp = c.P(...[1.5, 0, z]), ax = (x, y) => [fp[0] + x, fp[1] + y];
  const R = [[course, ax(50, -286), 78, 176, 20, 6], [k2, ax(-138, -288), 44, 122, 16, 8], [k3, ax(-222, -286), 26, 80, 12, 11]];
  for (const [k, p, rx, ry, w, s] of R) N.ring24(C, k, p, rx, ry, w, 'back', { seed: s });
  const F = foe10(C, c, F0, { L: [560, 280], lit: cl, glow: 0.4, bend: [-8, 0, 14, 36, 50], dy: [0, 0, 4, 12, 18], face: -1, head: -12, eyes: 'wide', seed: 5, back: { arm: [[78, -232], [150, -258], [168, -350]], sword: [-66, 150, 11] }, far: { sh: [0, -236], el: [-58, -166], wr: [-70, -92], hand: 'fist' } });
  const h = F.at(17.4, 0.3); F.solid(() => { const s = [h[0] + 6, h[1] + 66]; if (course === 'lightning') A.clipTo(C, F.outline, () => N.bolt24(C, [[s[0] - 33, s[1] - 26], [s[0] - 12, s[1] + 50], [s[0] - 30, s[1] + 112], [s[0] + 6, s[1] + 194]], 6.4, { seed: 6, forks: [[0.2, -1, 0.26], [0.46, 1, 0.16]] })); else if (course === 'void') A.clipTo(C, F.outline, () => { N.hole24(C, [s[0] + 12, s[1] + 70], 24, 28, { seed: 3, a: 14 }); N.hole24(C, [s[0] - 26, s[1] + 126], 11, 13, { seed: 8 }); }); else if (course === 'toxin') N.slime24(C, [h[0] + 24, h[1] + 44], 50, { seed: 6, F }); else X.take17(C, course, F, s, 56, { seed: 6, c: [h[0] + 26, h[1] + 40], r: 70 }); }); F.eyes();
  F.solid(() => { for (const [k, p, rx, ry, w, s] of R) N.ring24(C, k, p, rx, ry, w, 'front', { seed: s }); });
  [course, k2, k3, k4, M.NEXT[k4], M.NEXT[M.NEXT[k4]]].forEach((k, i) => { M.light(C, k, T[i].at(0.6), 40, 0.5); });
  const hp = T[0].at(0.24), m = him7(C, c, [-1.3, z], { torso: 8, head: 2 }, { course, bag: true, lit: { rim: cl } }, (at, s) => ({ n: { to: [hp[0] - 92, hp[1] + 34], grip: -22, bend: 1, len: 1.05 }, f: { to: [at[0] + 40 * s, at[1] - 60 * s], bend: 1 } }));
  m.draw(); const w = m.wr_n, d = X.ang(w, [hp[0] - 26, hp[1] + 8]), u = [Math.cos(d), Math.sin(d)], n = [-u[1], u[0]], hd = [hp[0] - 26, hp[1] + 8];
  A.tube(C, [[w[0] - u[0] * 30, w[1] - u[1] * 30], w, hd], 9, 7, { col: '#a87c4a', dark: '#2a180c', lite: '#f0cc94', w: 3 });
  C.g(`translate(${G(hd[0])},${G(hd[1])}) rotate(${G(d / X.D2)})`, C2 => { C2.raw(`<path d="M-9,-20H9L11,-14V14L9,20H-9L-11,14V-14Z" fill="#c8963a" stroke="${X.INK}" stroke-width="3.6" stroke-linejoin="round"/><path d="M-6,-16H0V16H-6Z" fill="#ffeeb0" opacity="0.8"/><path d="M-11,-12H11M-11,12H11" stroke="#4a2c0c" stroke-width="2.4"/>`); });
  m.top('n'); m.eye(); m.veins('n'); M.light(C, course, [hp[0] - 6, hp[1]], 44, 1); for (const [a, l] of [[-150, 26], [-118, 34], [-84, 24], [150, 22]]) { const v = [Math.cos(a * X.D2), Math.sin(a * X.D2)]; X.ln(C, [[hp[0] - 4 + v[0] * 20, hp[1] + v[1] * 20], [hp[0] - 4 + v[0] * (20 + l), hp[1] + v[1] * (20 + l)]], 3, '#fff6dc', 0.9); }
  PV.flipCard(C); return C.svg();
};
module.exports.courses = true;
