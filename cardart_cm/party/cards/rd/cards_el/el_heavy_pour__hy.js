'use strict';
// Deluge (EB, repaired by ED 2026-12-23). A minster's front under a black evening sky, seen from the square. The valley between its two lead roofs is full of the course; standing on the parapet he has kicked the last board of the dam out of its grooves ->
// all of it goes over the lip in one solid sheet -> it comes down on the foe in the square. Anchor: the gap. Layers: front -> pool -> parapet, beasts -> him, board -> sheet behind the foe -> foe -> what breaks over it.
const P = require('../parts_el10'), { K, A, PV, M, E, E4, E5, E6, hy, f, smooth, lerp } = P;
module.exports = (course = 'fire') => {
  const C = hy.card('el_heavy_pour', { land: [614, 330], course }), cl = M.CC[course][3], R = P.minsterRoof(C, { walk: 268 }), { walk, gap, mid } = R;
  R.pool(course); R.gables(); R.parapet(); R.spout(232, -1, 0.95); R.spout(940, 1, 0.95);
  const p = [463, walk - 6], k = 0.32, m = P.him8(C, null, [], { torso: -14, head: 8 }, { p, k, course, hipY: 276, dx: 6, legs: { n: -34, f: 236, fy: 62 } }, (at, s) => ({ n: { to: [at[0] - 176 * s, at[1] - 130 * s], open: true, spread: 0.5, bend: 1 }, f: { to: [at[0] + 168 * s, at[1] - 246 * s], open: true, spread: 0.5, bend: 1, len: 1.05 } }));
  const g = [mid + 8, 550], top = 356;
  const La = [[gap[0] + 6, walk - 4], [gap[0] - 6, walk + 60], [gap[0] - 22, 440], [gap[0] - 40, 552]], Lb = [[gap[1] - 6, walk - 4], [gap[1] + 8, walk + 60], [gap[1] + 26, 440], [gap[1] + 46, 556]], md = La.map((a, i) => lerp(a, Lb[i], 0.5));
  // what stands in the valley is alive: it breaks the level line of its own top
  if (course !== 'lightning') P.tops8(C, course, [[-84, 34], [-52, 44], [-18, 50], [26, 44], [58, 48], [90, 34]].map(([x, z]) => [mid + x, walk - 50 + (z % 5), z]), { seed: course === 'frost' ? 4 : 7 }); if (course === 'void') P.flux(C, 'void', [[mid - 100, walk - 34], [mid, walk - 40], [mid + 100, walk - 34]], 30, { seed: 3, w0: 1, prof: () => 1, end: 0.98, drops: 4 });
  if (course === 'fire') P.fire10(C, La, Lb, { seed: 6, lick: 44, n: 16, both: true, soft: 0.02, k: 1.2 }); else if (course === 'frost') P.pour8(C, course, La, Lb, { k: 1, seed: 6, tear: 0.6, soft: 0.02 }); else if (course === 'water' || course === 'toxin') P.fall10(C, course, La, Lb, { seed: 6, soft: 0.02 }); else if (course === 'lightning') { for (const [x, x1, s] of [[-66, -92, 3], [-26, -60, 5], [30, 62, 8], [64, 104, 11]]) P.N9.bolt9(C, [[mid + x, walk - 40], [mid + x * 1.05, walk + 60], [mid + (x + x1) / 2, 440], [mid + x1, 556]], Math.abs(x) < 40 ? 22 : 15, { seed: s, n: 4 }); } else P.stream10(C, course, md, 92, { seed: 6, w0: 0.8, end: 0.94, down: 0.5, drops: 30 });
  P.strike10(C, course, [g[0], g[1] + (course === 'fire' ? -4 : 10)], 118, { seed: 5 });
  const F = P.foe10(C, null, [], { p: [g[0] + 6, g[1] + 18], k: 0.56, lit: cl, L: [mid, 200], glow: 0.4, bend: [0, -2, 0, 8, 14], dy: [0, 4, 10, 20, 26], face: -1, head: -4, eyes: 'wide', seed: 6, rimW: 3.4, near: { sh: [46, -236], el: [138, -250], wr: [160, -344], hand: 'open' }, far: { sh: [-30, -232], el: [-112, -258], wr: [-124, -350], hand: 'open' } });
  // it breaks over hood and shoulders and runs down in front
  F.solid(() => { P.take10(C, course, F, [F.p[0] + 6, F.p[1] - 84], 44, { seed: course === 'frost' ? 9 : 6 }); const cr = F.H(-14, -166); if (course === 'frost') { P.iced10(C, F, 40); return; } const sh = course === 'lightning' ? [] : [F.q(-42, -286), F.q(60, -286)]; for (const [i, a] of sh.entries()) { const s = i ? 1 : -1, q = [[a[0] - s * 4, cr[1] - 22], [a[0] + s * 2, a[1] - 8], [a[0] + s * 8, a[1] + 40], [a[0] + s * 4, a[1] + 104]]; if (course === 'fire') P.fire10(C, q.map((v, j) => [v[0] - [9, 9, 8, 2][j], v[1]]), q.map((v, j) => [v[0] + [9, 9, 8, 2][j], v[1]]), { seed: 9 + i, lick: 20, n: 5, both: true, soft: 0.24 }); else if (course === 'frost') P.N9.ice9(C, q, 8, { seed: 9 + i }); else P.stream10(C, course, q, course === 'lightning' ? 12 : 11, { seed: 9 + i, w0: 0.6, end: 0.6, down: 0.6, drops: 8, n: 2 }); }
    P.hit10(C, course, [cr[0] + 4, cr[1] + 6], 30, { dir: [0, 1], seed: 5, avoid: F.keep(30) }); }); F.eyes();
  // him, over the edge of the sheet; the board he has kicked out
  m.shadow(p[0], p[1], 90); m.draw(); m.eye();
  P.plank(C, [gap[0] + 40, walk - 34], [gap[0] + 158, walk + 24], 26, { seed: 4 });
  return C.svg();
};
module.exports.courses = true;
