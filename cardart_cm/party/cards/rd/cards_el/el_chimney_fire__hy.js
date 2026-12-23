'use strict';
// Chimney Fire (EG, 2026-12-23). A castle kitchen: beside the great chimney he drags the iron damper down by its rod, both fists on it -> the course that was pent up in the flue comes roaring down and out of the hearth into the room
// -> it rolls over three foes, each at its own distance: the near one is thrown back with its hands before it, one has its axe up, one turns to run.
// Anchor: the hearth's mouth; the three blasts leave it. Layers: kitchen -> what fills the hearth -> farthest foe, blast -> next foe, blast -> nearest foe, blast -> him, rod between his arms.
const X = require('../parts_el13'), { K, A, PV, M, E4, E9, hy, foe10, him7, lerp } = X;
module.exports = (course = 'fire') => {
  const C = hy.card('el_chimney_fire', { land: [620, 400], course }), cl = M.CC[course][3], c = X.castle13(C, {});
  const m = c.mouth(0.62, 0.72), lv = [352, 96], le = [232, 74]; M.light(C, course, lv, 80, 0.9); const D = X.pullRod(C, lv, le, 292); M.light(C, course, m, 330, course === 'frost' ? 0.3 : 0.7);
  // the hearth, full from side to side
  { const q = [c.mouth(0, 0), c.mouth(1, 0), c.mouth(1, 1.5), c.mouth(0, 1.5)], e = (u, y) => c.mouth(u, y); X.clip(C, 'M' + q.map(p => p.join(',')).join('L') + 'Z', () => {
    if (course === 'frost') { for (const [x, y, a, l, w] of [[0.1, 0, -82, 150, 50], [0.24, 0, -98, 210, 64], [0.42, 0, -76, 170, 58], [0.6, 0, -100, 130, 48], [0.16, 1.5, 86, 110, 40], [0.5, 1.5, 98, 130, 44], [0.76, 1.5, 80, 90, 36], [0.8, 0, -84, 96, 44]]) M.chunk(C, e(x, y), a, l, w, { seed: x * 90 }); M.rime(C, e(0.4, 0.03), 150, 20, { seed: 4, fr: 0 }); return; }
    const a = [e(0.04, 1.62), e(0.02, 1.0), e(0.04, 0.5), e(0.1, 0.02)], b = [e(0.86, 1.62), e(0.96, 1.0), e(0.98, 0.5), e(0.99, 0.02)]; if (course === 'fire') X.fire10(C, a, b, { seed: 7, lick: 90, n: 12, k: 1.5, both: true }); else if (course === 'lightning') for (const [u, v, w, s] of [[0.14, 0.2, 12, 3], [0.36, 0.3, 18, 5], [0.58, 0.72, 16, 8], [0.8, 0.86, 10, 11]]) E9.bolt9(C, [e(u, 1.6), e((u + v) / 2, 0.8), e(v, 0.04)], w, { seed: s, n: 4 }); else if (course === 'toxin') X.fall10(C, course, a, b, { seed: 7 }); else X.sheet13(C, course, a, b, { seed: 7 }); }); if (course !== 'frost' && course !== 'fire') X.strike10(C, course, [e(0.5, 0.02)[0], e(0.5, 0.02)[1] - 2], 120, { seed: 5 }); }
  const S = (o) => ({ L: m, lit: cl, eyes: 'wide', glow: 0.32, face: -1, ...o }), at = (x, z) => ({ p: c.P(x, 0, z), k: c.s(z) * 1.8 / 490 });
  const blast = (F, h, pts, w, sd) => { F.solid(() => X.take10(C, course, F, [h[0] + 4, h[1] + 96 * F.k], 56 * F.k + 8, { seed: sd })); F.solid(() => { if (course === 'fire') { const n = pts.length, d = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }), k = i => w * (0.75 + 0.5 * Math.sin(Math.PI * i / (n - 1))); X.dimmed(0.6, () => X.fire10(C, pts.map((p, i) => [p[0] - d[i][0] * k(i), p[1] - d[i][1] * k(i)]), pts.map((p, i) => [p[0] + d[i][0] * k(i), p[1] + d[i][1] * k(i)]), { seed: sd, lick: 54, n: 7, k: 1.1 })); } else if (course === 'frost') { for (let i = 1; i < pts.length; i++) X.iceRush(C, pts[i - 1], pts[i], w * 0.7, w * 0.9, 24, { z: 1.1, seed: sd + i, haze: 0.5 }); } else if (course === 'toxin' && w < 40) X.gobs11(C, pts.map((q, i) => i ? q : [q[0] - 40, q[1] + 20]), w * 0.72, { seed: sd }); else X.stream10(C, course, pts, w * (course === 'void' ? 1.15 : 1), { seed: sd, w0: 0.8, end: 0.9, drops: 14 }); X.hit10(C, course, h, 70 * F.k, { dir: [1, 0.1], seed: sd, avoid: F.keep(50 * F.k) }); }); };
  // farthest first
  const f1 = at(3.12, 3.8), F1 = foe10(C, null, [], S({ ...f1, face: 1, head: 8, seed: 4, bend: [-10, -4, 6, 20, 32], near: { sh: [16, -232], el: [96, -214], wr: [134, -290], hand: 'open' }, far: { sh: [-34, -232], el: [-98, -180], wr: [-112, -96], hand: 'open' } })), h1 = F1.at(18, -0.4);
  blast(F1, h1, [[m[0] - 40, m[1] - 60], [740, 220], [900, 178], [h1[0] - 40, h1[1] - 34], h1], 24, 4); F1.eyes();
  const f2 = at(1.72, 3.0), F2 = foe10(C, null, [], S({ ...f2, head: 16, seed: 7, bend: [-6, 0, 10, 26, 36], dy: [0, 0, 2, 8, 12], back: { arm: [[-44, -232], [-108, -254], [-116, -348]], axe: [-76, 88, 64, -1, 58] }, far: { sh: [44, -232], el: [98, -180], wr: [96, -96], hand: 'open' } })), h2 = F2.at(18, 0.2);
  blast(F2, h2, [[m[0] - 40, m[1] - 20], [740, 336], [850, 334], h2], 30, 8); F2.eyes();
  const f3 = at(0.32, 2.16), F3 = foe10(C, null, [], S({ ...f3, head: 18, seed: 9, bend: [-20, -10, 10, 40, 56], dy: [0, 0, 4, 14, 20], far: { sh: [70, -226], el: [128, -176], wr: [126, -92], hand: 'open' }, near: { sh: [16, -236], el: [-60, -262], wr: [-82, -346], hand: 'open' } })), h3 = F3.at(17.5, 0.55);
  blast(F3, h3, [[m[0] - 90, m[1] + 16], [m[0] - 20, m[1] + 6], [m[0] + 60, m[1] - 2], h3], 48, 6); F3.eyes();
  // him
  const p = [138, 584], k = 0.8, R = him7(C, null, [], { torso: -10, head: 4 }, { p, k, course, hipY: 276, dx: -4, legs: { n: -66, f: 66 }, lit: { rim: cl } }, { n: { to: [le[0] - 7, 244], grip: -90, bend: 1, len: 1.08 }, f: { to: [le[0] - 7, 180], grip: -90, bend: 1, len: 1.24 } });
  R.shadow(p[0], p[1], 150); R.farArm(); D.rod(); R.top('f', ['hand']); R.draw({ far: false, near: false }); D.part(200, 270); R.top('n'); R.eye(); R.veins('n');
  return C.svg();
};
module.exports.courses = true;
