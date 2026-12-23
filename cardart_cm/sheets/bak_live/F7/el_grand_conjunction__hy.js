'use strict';
// Grand Conjunction (EB, repaired by ED 2026-12-23). Night on an open down, a sky that fills the card. Two unlike worlds, a great banded one of the course and a small cratered one of the next, have come together -> where the small one goes in behind the
// great one's edge the sky breaks open -> both courses come down out of that place in one torrent among three foes. He, very small on the ridge, stands with one arm thrown up, the other half raised toward them. Anchor: the place where they touch.
const P = require('../parts_el10'), { K, A, PV, M, E, E4, E5, E6, hy, f, smooth, lerp } = P;
module.exports = (course = 'fire') => {
  const C = hy.card('el_grand_conjunction', { land: [760, 230], course }), next = M.NEXT[course], cl = M.CC[course][3], c = P.openDown(C, {});
  const A0 = [520, 168], RA = 150, u = Math.atan2(-0.36, 1), RB = 84, B0 = [A0[0] + Math.cos(u) * (RA + RB * 0.5), A0[1] + Math.sin(u) * (RA + RB * 0.5)], t = [A0[0] + Math.cos(u + 0.42) * RA, A0[1] + Math.sin(u + 0.42) * RA];
  P.planet(C, B0, RB, next, { kind: 'rock', seed: 7 }); P.planet(C, A0, RA, course, { seed: 5 });
  // where they touch
  PV.halo(C, t, 130, 0.9, M.CC[course][3]); PV.halo(C, t, 60, 1, '#fffaf0');
  const g = [812, 545], foot = (x, dy = 0) => [x, c.top(x) + 34 + dy], Lg = [t[0], t[1]];
  const mk = (x, dy, o) => P.foe10(C, null, [], { before: (q, k) => { const e = q(0, 4); C.raw(`<ellipse cx="${f(e[0] - 8)}" cy="${f(e[1] + 3)}" rx="${f(170 * k)}" ry="${f(22 * k)}" fill="#000" opacity="0.6" filter="url(#soft)"/>`); }, p: foot(x, dy), k: 0.36, lit: cl, L: [t[0], 300], glow: 0.35, alw: 2, rimW: 2.4, ...o });
  const rg = P.rng(9), tuft = F => { const w = 118 * F.k; for (let i = 0; i < 46; i++) { const x = F.p[0] + (rg() * 2 - 1) * w * 1.15, y = F.p[1] + 3 + rg() * 9, l = 9 + rg() * 15; C.raw(`<path d="M${f(x)},${f(y)}q${f(l * 0.16)},${f(-l * 0.6)} ${f(l * 0.62)},${f(-l)}" stroke="${['#6c7658', '#2a3222', '#8a9272', '#465038'][i % 4]}" stroke-width="${f(1.6 + rg() * 1.2)}" fill="none" stroke-linecap="round"/>`); } };
  const F1 = mk(884, -4, { k: 0.34, bend: [0, 4, 14, 30, 38], dy: [0, 0, 4, 10, 16], face: -1, head: -20, eyes: 'wide', seed: 4, back: { arm: [[60, -240], [138, -262], [170, -350]], axe: [-68, 88, 74, -1, 50] }, far: { sh: [-20, -240], el: [-78, -280], wr: [-86, -366], hand: 'open' } }); tuft(F1);
  F1.solid(() => {
    // both courses leave the white seam between the two worlds and fall side by side, each its own body
    const fall = (co, dx, w, sd, x1) => { const q = [[t[0] + dx * 0.3, t[1] - 14], [t[0] + dx * 0.6 + 4, 210], [t[0] + dx + 24, 330], [g[0] + x1 - 26, 450], [g[0] + x1, g[1] + 2]]; if (co === 'fire') P.fire10(C, q.map((v, i) => [v[0] - w * [0.16, 0.42, 0.62, 0.85, 1][i], v[1]]), q.map((v, i) => [v[0] + w * [0.16, 0.42, 0.62, 0.85, 1][i], v[1]]), { seed: sd, lick: 26, n: 10, from: 0.3, soft: 0.14, both: true, k: 0.9 }); else P.stream10(C, co, q, w * (co === 'frost' ? 0.8 : 1), { seed: sd, w0: 0.2, end: 0.9, down: 0.5, n: 3 }); };
    const one = () => fall(next, 24, 27, 7, 52), two = () => fall(course, -14, 42, 4, -26); if (course === 'lightning') { two(); one(); } else { one(); two(); }
    { const q = [-0.3, -0.1, 0.1, 0.3, 0.5].map(d => [A0[0] + Math.cos(u + d) * RA, A0[1] + Math.sin(u + d) * RA]); C.raw(`<path d="${A.ribD(q, [0.4, 9, 13, 16, 3], 40, 0.2, 3)}" fill="#fffbf0" filter="url(#soft)"/><path d="${A.ribD(q, [0.4, 5, 7, 9, 1], 40, 0.2, 3)}" fill="#ffffff"/>`); PV.halo(C, [t[0] + 2, t[1] + 10], 60, 1, '#ffffff'); PV.halo(C, [t[0] + 4, t[1] + 22], 40, 1, '#ffffff'); }
    P.strike10(C, next, [g[0] + 56, g[1] - 2], 48, { seed: 8 }); P.strike10(C, course, [g[0] - 28, g[1] + 8], 74, { seed: 5 }); tuft({ p: [g[0] - 28, g[1] + 20], k: 0.66 }); tuft({ p: [g[0] + 62, g[1] + 8], k: 0.36 });
  });
  const F2 = mk(620, 22, { bend: [0, -6, -20, -44, -58], dy: [0, 2, 8, 18, 28], face: 1, head: -18, eyes: 'wide', seed: 6, near: { sh: [-22, -232], el: [44, -262], wr: [88, -330], hand: 'open' }, back: { arm: [[-88, -222], [-164, -236], [-206, -320]], axe: [-112, 88, 74, 1, 50] } }); tuft(F2);
  const F3 = mk(1022, 22, { bend: [0, 8, 22, 46, 58], dy: [0, 2, 8, 18, 26], face: -1, head: -18, eyes: 'wide', seed: 9, near: { sh: [24, -232], el: [-40, -262], wr: [-86, -330], hand: 'open' }, far: { sh: [74, -236], el: [136, -186], wr: [180, -112], hand: 'open' } }); tuft(F3);
  for (const F of [F1, F2, F3]) F.eyes();
  const p = [196, c.top(196) + 26], m = P.him8(C, null, [], { torso: -10, head: -14 }, { p, k: 0.36, course, hipY: 294 }, (at, s) => ({ n: { to: [at[0] - 122 * s, at[1] - 424 * s], open: true, spread: 0.85, curl: 0.1, hand: 31, bend: 1, len: 1.12 }, f: { to: [at[0] + 214 * s, at[1] - 232 * s], open: true, spread: 0.8, curl: 0.12, hand: 31, wrist: -16, bend: 1, len: 1.1 } }));
  m.shadow(p[0], p[1], 170); m.draw(); m.eye();
  return C.svg();
};
module.exports.courses = true;
