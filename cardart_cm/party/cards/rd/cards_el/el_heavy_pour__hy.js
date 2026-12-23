'use strict';
// Deluge (EB, 2026-12-22). A minster's front under a black evening sky, seen from the square. The valley between its two lead roofs is full of the course; standing on the parapet he has kicked the last board of the dam out of its grooves ->
// all of it goes over the lip in one solid sheet -> it comes down on the foe in the square. Anchor: the gap. Layers: front -> pool -> parapet, beasts -> him, board -> sheet behind the foe -> foe -> what breaks over it.
const P = require('../parts_el8'), { K, A, PV, M, E, E4, E5, E6, hy, f, smooth, lerp } = P;
module.exports = (course = 'fire') => {
  const C = hy.card('el_heavy_pour', { land: [614, 330], course }), cl = M.CC[course][3], R = P.minsterRoof(C, { walk: 268 }), { walk, gap, mid } = R;
  R.pool(course); R.gables(); R.parapet(); R.spout(232, -1, 0.95); R.spout(940, 1, 0.95);
  const p = [440, walk - 6], k = 0.4, m = P.him8(C, null, [], { torso: -14, head: 8 }, { p, k, course, hipY: 276, dx: 6, legs: { n: -34, f: 236, fy: 62 } }, (at, s) => ({ n: { to: [at[0] - 176 * s, at[1] - 130 * s], open: true, spread: 0.5, bend: 1 }, f: { to: [at[0] + 168 * s, at[1] - 246 * s], open: true, spread: 0.5, bend: 1, len: 1.05 } }));
  const g = [mid + 8, 550], top = 356;
  P.pour8(C, course, [[gap[0] + 8, walk + 2], [gap[0] - 8, walk + 60], [gap[0] - 26, 440], [gap[0] - 46, 556]], [[gap[1] - 8, walk + 2], [gap[1] + 12, walk + 60], [gap[1] + 32, 440], [gap[1] + 54, 560]], { k: 1, seed: 6, tear: 0.6, soft: 0.02 });
  P.land8(C, course, [g[0], g[1] + (course === 'fire' ? -14 : 6)], ['fire', 'water'].includes(course) ? 92 : 118, { seed: 5, e: 0.2 });
  const F = P.foe8(C, null, [], { p: [g[0] + 6, g[1] + 18], k: 0.56, lit: cl, L: [mid, 200], glow: 0.4, bend: [0, -2, 0, 8, 14], dy: [0, 4, 10, 20, 26], face: -1, head: -4, eyes: 'wide', seed: 6, rimW: 3.4, near: { sh: [50, -236], el: [150, -248], wr: [172, -350], hand: 'open' }, far: { sh: [-34, -232], el: [-116, -262], wr: [-116, -366], hand: 'open' } });
  P.solidly(C, F, () => { E6.take6(C, course, F, { c: [F.p[0] + 4, F.p[1] - 76], r: 46 }, { seed: course === 'frost' ? 9 : 6 });
  const cr = F.H(-22, -166); 
  E6.hit6(C, course, [cr[0] + 8, cr[1] + 6], 34, { dir: [0, 1], seed: 5, avoid: F.eyesAt.map(q => [...q, 30]) }); }); E.eyes(C, F, F.k);
  // him, over the edge of the sheet; the board he has kicked out
  m.shadow(p[0], p[1], 90); m.draw(); m.eye();
  P.plank(C, [gap[0] + 40, walk - 34], [gap[0] + 158, walk + 24], 26, { seed: 4 });
  return C.svg();
};
module.exports.courses = true;
