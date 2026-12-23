'use strict';
// Grand Conjunction (EB, repaired by ED 2026-12-23). Night on an open down, a sky that fills the card. Two unlike worlds, a great banded one of the course and a small cratered one of the next, have come together -> where the small one goes in behind the
// great one's edge the sky breaks open -> both courses come down out of that place in one torrent among three foes. He, very small on the ridge, stands with one arm thrown up, the other half raised toward them. Anchor: the place where they touch.
const P = require('../parts_el16'), { K, A, PV, M, E, E4, E5, E6, hy, f, smooth, lerp } = P;
module.exports = (course = 'fire') => {
  const C = hy.card('el_grand_conjunction', { land: [760, 230], course }), next = M.NEXT[course], cl = M.CC[course][3], c = P.openDown(C, {});
  const A0 = [520, 168], RA = 150, u = Math.atan2(-0.36, 1), RB = 84, B0 = [A0[0] + Math.cos(u) * (RA + RB * 0.5), A0[1] + Math.sin(u) * (RA + RB * 0.5)], t = [A0[0] + Math.cos(u + 0.42) * RA, A0[1] + Math.sin(u + 0.42) * RA];
  P.planet(C, B0, RB, next, { kind: 'rock', seed: 7 }); P.planet(C, A0, RA, course, { seed: 5 });
  // where they touch
  PV.halo(C, t, 130, 0.9, M.CC[course][3]); PV.halo(C, t, 60, 1, '#fffaf0');
  const foot = (x, dy = 0) => [x, c.top(x) + 34 + dy], g = [806, foot(806, 10)[1] - 4];
  const mk = (x, dy, o) => P.foe10(C, null, [], { before: (q, k) => { const e = q(0, 4); C.raw(`<ellipse cx="${f(e[0] - 8)}" cy="${f(e[1] + 3)}" rx="${f(170 * k)}" ry="${f(22 * k)}" fill="#000" opacity="0.6" filter="url(#soft)"/>`); }, p: foot(x, dy), k: 0.36, lit: cl, L: [t[0], 300], glow: 0.35, alw: 2, rimW: 2.4, ...o });
  const rg = P.rng(9), tuft = F => { const w = 118 * F.k; for (let i = 0; i < 46; i++) { const x = F.p[0] + (rg() * 2 - 1) * w * 1.15, y = F.p[1] + 3 + rg() * 9, l = 9 + rg() * 15; C.raw(`<path d="M${f(x)},${f(y)}q${f(l * 0.16)},${f(-l * 0.6)} ${f(l * 0.62)},${f(-l)}" stroke="${['#6c7658', '#2a3222', '#8a9272', '#465038'][i % 4]}" stroke-width="${f(1.6 + rg() * 1.2)}" fill="none" stroke-linecap="round"/>`); } };
  // the great world's course comes down whole on the middle foe, the small one's on the foe at the right; from the middle one's feet it runs on through the grass to the foe at the left
  const f3 = foot(1000, 16), ed = (q, w) => [-1, 1].map(d => q.map((v, i) => [v[0] + d * w[i], v[1]]));
  { const [a, b] = ed([[t[0] + 14, t[1] + 2], [744, 212], [832, 262], [910, 326], [f3[0] - 34, f3[1] - 168], [f3[0] - 14, f3[1] - 122]], [5, 10, 14, 17, 19, 20]), q = a.map((v, i) => lerp(v, b[i], 0.5)); if (next === 'fire') P.fire10(C, q.map((v, i) => [v[0], v[1] - [5, 10, 14, 17, 19, 18][i]]), q.map((v, i) => [v[0], v[1] + [5, 10, 14, 17, 19, 18][i]]), { seed: 7, lick: 22, n: 8, from: 0.3, soft: 0.1, both: true, k: 0.8 }); else if (next === 'frost') P.shards16(C, q, 22, { seed: 7, n: 13 }); else if (next === 'void') P.N9.night9(C, q, 25, { seed: 7, licks: 6 }); else if (next === 'toxin') P.ropes16(C, q, 19, { seed: 7 }); else P.stream10(C, next, q, 20, { seed: 7, w0: 0.25, end: 0.94, down: 0.5, n: 3 }); }
  P.strike10(C, course, [g[0], g[1]], 66, { seed: 5 });
  { const [a, b] = ed([[t[0] - 2, t[1] - 8], [690, 236], [738, 306], [792, 372], [804, 450], [g[0], g[1] + 4]], [7, 18, 30, 42, 48, 56]); P.fall16(C, course, a, b, { seed: 6, k: 0.9, soft: 0.05, z: 26, tongues: 10 }); }
  { const q = [-0.3, -0.1, 0.1, 0.3, 0.5].map(d => [A0[0] + Math.cos(u + d) * RA, A0[1] + Math.sin(u + d) * RA]); C.raw(`<path d="${A.ribD(q, [0.4, 9, 13, 16, 3], 40, 0.2, 3)}" fill="#fffbf0" filter="url(#soft)"/><path d="${A.ribD(q, [0.4, 5, 7, 9, 1], 40, 0.2, 3)}" fill="#ffffff"/>`); PV.halo(C, [t[0] + 2, t[1] + 10], 60, 1, '#ffffff'); PV.halo(C, [t[0] + 4, t[1] + 22], 40, 1, '#ffffff'); }
  const F1 = mk(806, 10, { k: 0.37, bend: [0, 2, 6, 14, 20], dy: [0, 2, 8, 16, 22], face: -1, head: -8, eyes: 'wide', seed: 4, near: { sh: [46, -236], el: [128, -256], wr: [150, -346], hand: 'open' }, far: { sh: [-30, -232], el: [-112, -258], wr: [-126, -350], hand: 'open' } }); tuft(F1); P.hands16(F1);
  F1.solid(() => P.front16(C, course, F1, { top: [F1.H(0, -150)[0] - 30, F1.H(0, -150)[1] - 60], w: 22, s: 29, seed: 6 }));
  const F2 = mk(612, 20, { bend: [0, -6, -20, -44, -58], dy: [0, 2, 8, 18, 28], face: 1, head: -18, eyes: 'wide', seed: 6, near: { sh: [-22, -232], el: [44, -262], wr: [88, -330], hand: 'open' }, back: { arm: [[-88, -222], [-164, -236], [-206, -320]], axe: [-112, 88, 74, 1, 50] } });
  F2.solid(() => { P.run16(C, course, [g[0] - 44, g[1] + 8], [F2.p[0] - 30, F2.p[1] + 4], 34, { seed: 8, bend: 4 }); const h = F2.q(26, -36); if (course === 'fire') for (const [x, y, z] of [[34, -14, 26], [8, -6, 30], [-26, -4, 22], [30, -62, 19], [44, -96, 15]]) M.lick(C, 'fire', F2.q(x, y), z, { seed: 3 + x }); else if (course === 'frost') for (const [x, y, z] of [[40, 4, 26], [12, 6, 32], [-22, 6, 22], [36, -40, 18]]) M.chunk(C, F2.q(x, y), -90 + x * 0.8, z, z * 0.5, { seed: 40 + x }); else P.take16(C, course, F2, h, 26, { seed: 6 }); }); tuft(F2);
  P.run16(C, course, [g[0] + 46, g[1] + 8], [g[0] + 128, g[1] + 14], 26, { seed: 12, bend: 3 });
  const F3 = mk(1000, 16, { bend: [0, 8, 22, 42, 52], dy: [0, 2, 8, 18, 26], face: -1, head: -16, eyes: 'wide', seed: 9, back: { arm: [[90, -226], [150, -240], [176, -330]], axe: [-66, 88, 74, -1, 50] }, near: { sh: [24, -232], el: [-40, -262], wr: [-92, -320], hand: 'open' } }); tuft(F3);
  F3.solid(() => { const h = F3.at(17, -0.3); if (next === 'water' || next === 'void') P.take16(C, next, F3, [h[0], h[1] + 34], 24, { seed: 4 }); next === 'toxin' ? P.splash16(C, [h[0] + 4, h[1] - 10], 34, { seed: 5, F: F3 }) : P.hit16(C, next, h, next === 'fire' ? 22 : 30, { dir: [1, 0.5], seed: 5, avoid: F3.keep(22) }); });
  for (const F of [F1, F2, F3]) F.eyes();
  const p = [196, c.top(196) + 26], m = P.him8(C, null, [], { torso: -10, head: -14 }, { p, k: 0.36, course, hipY: 294 }, (at, s) => ({ n: { to: [at[0] - 122 * s, at[1] - 424 * s], open: true, spread: 0.85, curl: 0.1, hand: 31, bend: 1, len: 1.12 }, f: { to: [at[0] + 214 * s, at[1] - 232 * s], open: true, spread: 0.8, curl: 0.12, hand: 31, wrist: -16, bend: 1, len: 1.1 } }));
  m.shadow(p[0], p[1], 170); m.draw(); m.eye();
  return C.svg();
};
module.exports.courses = true;
