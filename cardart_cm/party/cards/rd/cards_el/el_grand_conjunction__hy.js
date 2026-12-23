'use strict';
// Grand Conjunction (EB, 2026-12-22). Night on an open down, a sky that fills the card. Two unlike worlds, a great banded one of the course and a small cratered one of the next, have come together -> where the small one goes in behind the
// great one's edge the sky breaks open -> both courses come down out of that place in one torrent among three foes. He, very small on the ridge, stands with his arms spread. Anchor: the place where they touch.
const P = require('../parts_el8'), { K, A, PV, M, E, E4, E5, E6, hy, f, smooth, lerp } = P;
module.exports = (course = 'fire') => {
  const C = hy.card('el_grand_conjunction', { land: [760, 230], course }), next = M.NEXT[course], cl = M.CC[course][3], c = P.openDown(C, {});
  const A0 = [520, 168], RA = 150, u = Math.atan2(-0.36, 1), RB = 84, B0 = [A0[0] + Math.cos(u) * (RA + RB * 0.5), A0[1] + Math.sin(u) * (RA + RB * 0.5)], t = [A0[0] + Math.cos(u + 0.42) * RA, A0[1] + Math.sin(u + 0.42) * RA];
  P.planet(C, B0, RB, next, { kind: 'rock', seed: 7 }); P.planet(C, A0, RA, course, { seed: 5 });
  // where they touch
  PV.halo(C, t, 130, 0.9, M.CC[course][3]); PV.halo(C, t, 60, 1, '#fffaf0');
  const g = [812, 545], foot = (x, dy = 0) => [x, c.top(x) + 34 + dy], Lg = [t[0], t[1]];
  const mk = (x, dy, o) => P.foe8(C, null, [], { p: foot(x, dy), k: 0.36, lit: cl, L: [t[0], 300], glow: 0.35, alw: 2, rimW: 2.4, ...o });
  const F1 = mk(908, -20, { k: 0.33, bend: [0, 4, 14, 30, 38], dy: [0, 0, 4, 10, 16], face: -1, head: -20, eyes: 'wide', seed: 4, near: { sh: [30, -250], el: [84, -316], wr: [60, -404], hand: 'open' }, far: { sh: [-40, -240], el: [-90, -170], wr: [-120, -90], hand: 'open' } });
  P.pour8(C, next, [[t[0] - 6, t[1] - 16], [t[0] + 20, 330], [g[0] - 10, g[1] - 16]], [[t[0] + 16, t[1] - 12], [t[0] + 66, 320], [g[0] + 96, g[1] - 8]], { k: 0.6, seed: 7, glow: 0.5 });
  P.pour8(C, course, [[t[0] - 20, t[1] - 10], [t[0] - 14, 330], [g[0] - 84, g[1]]], [[t[0] + 8, t[1] - 6], [t[0] + 34, 330], [g[0] + 40, g[1] + 8]], { k: 0.7, seed: 4 });
  { const q = [-0.3, -0.1, 0.1, 0.3, 0.5].map(d => [A0[0] + Math.cos(u + d) * RA, A0[1] + Math.sin(u + d) * RA]); C.raw(`<path d="${A.ribD(q, [0.4, 9, 13, 16, 3], 40, 0.2, 3)}" fill="#fffbf0" filter="url(#soft)"/><path d="${A.ribD(q, [0.4, 5, 7, 9, 1], 40, 0.2, 3)}" fill="#ffffff"/>`); PV.halo(C, [t[0] + 4, t[1] + 6], 46, 1, '#ffffff'); PV.halo(C, [t[0] + 6, t[1] + 14], 30, 1, '#ffffff'); }
  P.land8(C, next, [g[0] + 60, g[1] - 6], 50, { seed: 8 }); P.land8(C, course, [g[0] - 24, g[1] + 6], 70, { seed: 5 });
  const F2 = mk(640, 22, { bend: [0, -6, -20, -44, -58], dy: [0, 2, 8, 18, 28], face: 1, head: -18, eyes: 'wide', seed: 6, near: { sh: [-10, -240], el: [40, -300], wr: [86, -350], hand: 'open' }, back: { arm: [[-70, -240], [-160, -262], [-196, -352]], axe: [-128, 88, 74, 1, 50] } });
  const F3 = mk(1030, 20, { bend: [0, 8, 22, 46, 58], dy: [0, 2, 8, 18, 26], face: -1, head: -18, eyes: 'wide', seed: 9, near: { sh: [20, -240], el: [-36, -300], wr: [-84, -352], hand: 'open' }, far: { sh: [70, -240], el: [130, -190], wr: [180, -120], hand: 'open' } });
  const p = [196, c.top(196) + 26], m = P.him8(C, null, [], { torso: -10, head: -14 }, { p, k: 0.36, course, hipY: 294 }, (at, s) => ({ n: { to: [at[0] - 236 * s, at[1] - 176 * s], open: true, spread: 0.5, bend: 1, len: 1.1 }, f: { to: [at[0] + 268 * s, at[1] - 214 * s], open: true, spread: 0.5, bend: 1, len: 1.15 } }));
  m.shadow(p[0], p[1], 170); m.draw(); m.eye();
  return C.svg();
};
module.exports.courses = true;
