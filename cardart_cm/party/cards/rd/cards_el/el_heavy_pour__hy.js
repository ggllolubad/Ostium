'use strict';
// Deluge (EB, repaired by ED 2026-12-23; EV1: the slime in ropes, thin bolts). A minster's front under a black evening sky, seen from the square. The valley between its two lead roofs is full of the course; standing on the parapet he has kicked the last board of the dam out of its grooves ->
// all of it goes over the lip in one solid sheet -> it comes down on the foe in the square. Anchor: the gap. Layers: front -> pool -> parapet, beasts -> him, board -> sheet behind the foe -> foe -> what breaks over it.
const N = require('../parts_el24'), X = require('../parts_el22'), P = require('../parts_el20'), { K, A, PV, M, E, E4, E5, E6, hy, f, smooth, lerp } = P;
module.exports = (course = 'fire') => {
  const C = hy.card('el_heavy_pour', { land: [614, 330], course }), cl = M.CC[course][3], R = P.minsterRoof(C, { walk: 268 }), { walk, gap, mid } = R;
  R.pool(course); R.gables(); R.parapet(); X.spout22(C, R, 232, -1, 0.84); X.spout22(C, R, 972, 1, 0.84);
  const p = [463, walk - 6], k = 0.32, m = P.him8(C, null, [], { torso: -14, head: 8 }, { p, k, course, hipY: 276, dx: 6, legs: { n: -34, f: 236, fy: 62 } }, (at, s) => ({ n: { to: [at[0] - 176 * s, at[1] - 130 * s], open: true, spread: 0.5, bend: 1 }, f: { to: [at[0] + 168 * s, at[1] - 246 * s], open: true, spread: 0.5, bend: 1, len: 1.05 } }));
  const g = [mid + 8, 550], top = 356;
  // it leaves the whole width of the gap, strikes his hood, parts there and comes down over both his shoulders
  const La = [[gap[0] + 5, walk - 6], [gap[0] + 4, walk + 34], [gap[0] + 8, 372], [gap[0] - 2, 470], [gap[0] - 18, 560]], Lb = [[gap[1] - 5, walk - 6], [gap[1] - 3, walk + 34], [gap[1] - 6, 372], [gap[1] + 6, 470], [gap[1] + 24, 562]];
  if (course !== 'lightning' && course !== 'fire' && course !== 'void') P.tops8(C, course, [[-84, 34], [-52, 44], [-18, 50], [26, 44], [58, 48], [90, 34]].map(([x, z]) => [mid + x, walk - 50 + (z % 5), z]), { seed: course === 'frost' ? 4 : 7 });
  if (course === 'lightning') N.groundBolts24(C, [g[0], g[1] + 12], 170, 5); else P.strike10(C, course, [g[0], g[1] + (course === 'fire' ? 2 : 10)], 104, { seed: 5 });
  if (course === 'toxin') N.fall24(C, course, La, Lb, [[0.08, 0.1, 0.085], [0.24, 0.22, 0.03, 0, 0.8], [0.36, 0.37, 0.1, 0, 0.62], [0.55, 0.5, 0.05, 0, 0.5], [0.68, 0.66, 0.09, 0, 0.66], [0.8, 0.86, 0.028, 0, 0.9], [0.93, 0.92, 0.065], [0.16, 0.0, 0.026, 0.1, 1], [0.9, 1.0, 0.03, 0.2, 1]], { seed: 14, join: 0.15, strings: 6 }); else if (course === 'lightning') N.fallBolts24(C, La, Lb, { seed: 6 }); else P.fall16(C, course, La, Lb, { seed: 6, z: 30, tongues: 10, k: 1.1 }); P.lip16(C, course, [gap[0] + 4, walk - 8], [gap[1] - 4, walk - 8]);
  if (course === 'void') P.back16(C, { k: 0.56, q: (x, y) => [g[0] + 6 + x * 0.56, g[1] + 18 + y * 0.56] });
  const F = P.foe10(C, null, [], { p: [g[0] + 6, g[1] + 18], k: 0.56, lit: cl, L: [mid, 200], glow: 0.4, bend: [0, -2, 0, 8, 14], dy: [0, 4, 10, 20, 26], face: -1, head: -4, eyes: 'wide', seed: 6, rimW: 3.4, near: { sh: [46, -236], el: [138, -250], wr: [160, -344], hand: 'open' }, far: { sh: [-30, -232], el: [-112, -258], wr: [-124, -350], hand: 'open' } });
  if (course !== 'fire') P.hands16(F);
  // it breaks over hood and shoulders and runs down in front
  if (course === 'lightning') N.overFoe24(C, [mid + 40, walk + 6], F.q, 8, 6); else { const fr = () => F.solid(() => { course === 'toxin' ? N.frontSlime24(C, F, { s: 40, seed: 6 }) : P.front16(C, course, F, { top: walk + 40, w: 40, s: 40, seed: 6 }); }); if (['fire', 'water', 'toxin', 'frost'].includes(course)) P.keepOff20(C, F, fr); else fr(); if (course === 'fire') { P.hands20(C, F); P.flames20(C, F, 27); } if (course === 'water') P.crown20(C, F, 30); } F.eyes();
  if (course === 'toxin' || course === 'water') { X.drenched22(C, course, F.q, 0.56, { seed: 5 }); F.eyes(); }
  if (course === 'frost') { for (const [x, y, w, h] of [[36, -424, 40, 17], [-84, -292, 38, 15], [90, -294, 40, 16], [-34, -206, 34, 13], [44, -120, 40, 14], [-50, -60, 30, 12]]) M.rime(C, F.q(x, y), w * 0.56, h * 0.56, { seed: Math.round(w + y), fr: 0 }); for (const [x, y, a, l] of [[-92, -298, -104, 52], [-66, -292, -72, 34], [84, -300, -64, 56], [112, -296, -40, 32], [-44, -208, -124, 58], [-26, -206, -88, 34], [56, -122, -52, 64], [34, -122, -96, 40], [-54, -60, -108, 44]]) M.chunk(C, F.q(x, y), a, l * 0.6, l * 0.26, { seed: Math.round(l + x) }); }
  if (course !== 'lightning') for (const sd of [-1, 1]) P.run16(C, course, [g[0] + sd * 66, g[1] + 16], [g[0] + sd * 190, g[1] + 26], 42, { seed: 8 + sd });
  // him, over the edge of the sheet; the board he has kicked out
  m.shadow(p[0], p[1], 90); m.draw(); m.eye();
  P.plank(C, [gap[1] - 12, walk - 92], [gap[1] + 100, walk - 38], 26, { seed: 4 });
  return C.svg();
};
module.exports.courses = true;
