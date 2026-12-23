'use strict';
// Spill the Well (EF, 2026-12-23). A village square high in dry hills at noon. He has set his boot against the old well and kicked: it leans, stones fall out of its foot -> the course stands up out of the shaft and goes over the low side of the kerb -> full over the foe beyond.
// Anchor: the leaning well. Layers: square -> foe -> well's far part -> course -> its wall -> what lands -> him -> stones, dust.
const X = require('../parts_el12'), { E9, K, A, PV, M, hy, G, lerp, foe10, him7 } = X;
module.exports = (course = 'fire') => {
  const C = hy.card('el_spill_the_well', { land: [760, 300], course }), cl = M.CC[course][3], c = X.hillSquare(C), z = 2.5, wx = -0.12, k = c.s(z) * 1.8 / 606;
  X.feet(C, c, -1.42, z); X.feet(C, c, 1.5, z + 0.05); { const p = c.P(wx + 0.1, 0, z); C.raw(`<ellipse cx="${G(p[0] + 20)}" cy="${G(p[1] + 8)}" rx="170" ry="30" fill="#2a1a0e" opacity="0.6" filter="url(#soft)"/>`); }
  const i0 = C.body.length;   // what comes over goes in behind the foe's front edge
  const F = foe10(C, c, [1.5, z + 0.05], { L: [640, 260], lit: cl, glow: 0.4, bend: [-10, 4, 22, 46, 62], dy: [0, 2, 6, 18, 26], face: -1, head: -14, eyes: 'wide', seed: 5, back: { arm: [[84, -230], [152, -258], [166, -350]], sword: [-66, 150, 11] } });
  const h = F.at(18.2, 0.5), B = X.well12(C, c, [wx, z], 17), k0 = C.body.length; B.back(C, course); M.light(C, course, B.mouth, 220, 0.7);
  { const m = B.mouth, s = B.s; if (course === 'frost') { const e = [h[0] - 6, h[1] + 8]; X.iceRush(C, [m[0] - 16, m[1] + 20], [m[0] + 70, m[1] - 104], 40, 44, 34, { z: 1.25, seed: 8, haze: 0.5 }); X.iceRush(C, [m[0] + 50, m[1] - 110], [m[0] + 210, m[1] - 96], 42, 44, 34, { z: 1.25, seed: 3, haze: 0.4 }); X.iceRush(C, [m[0] + 190, m[1] - 100], e, 40, 46, 34, { z: 1.2, seed: 5, haze: 0.4 }); } else X.stream10(C, course, [[m[0] - 4, m[1] + 54], [m[0] + 8, m[1] - 34], [m[0] + 84, m[1] - 98], [m[0] + 190, m[1] - 84], [h[0] - 24, h[1] - 22], [h[0] + 14, h[1] + 34]], course === 'void' ? 88 : 72, { seed: 6, w0: 0.9, end: 0.86, drops: 26, down: 0.6 }); }
  C.body.splice(i0, 0, ...C.body.splice(k0)); F.solid(() => X.take10(C, course, F, [h[0] + 22, h[1] + 104], 60, { seed: 6 }));
  B.front(C);
  F.front([14, -232], [-60, -286], [-52, -372], 'open'); F.solid(() => X.hit10(C, course, [h[0] + 2, h[1] + 14], 72, { dir: [1, 0.5], seed: 5, avoid: F.keep(56) })); F.eyes();
  const kick = B.q(-B.R * 1.05, 0.34), p = c.P(-1.42, 0, z);
  const m = him7(C, c, [-1.42, z], { torso: -13, head: 12 }, { course, rear: false, legs: { n: -16, f: (kick[0] - p[0]) / k - 58, fy: (p[1] - kick[1]) / k - 28 }, hipY: 282, dx: -6, lit: { rim: cl } }, (at, s) => ({ n: { to: [at[0] - 128 * s, at[1] - 74 * s], bend: 1, len: 1 }, f: { to: [at[0] + 176 * s, at[1] - 214 * s], open: true, spread: 0.55, bend: 1, len: 1.05 } }));
  // the wall gives: blocks out of its foot, some still in the air
  const f0 = B.q(-B.R * 0.9, 0.05); { const a = B.q(-B.R * 1.02, 0), b = B.q(B.R * 0.9, 0); C.raw(`<path d="M${a.map(G)}Q${G((a[0] + b[0]) / 2)},${G((a[1] + b[1]) / 2 + 40)} ${b.map(G)}L${G(b[0])},${G(b[1] + 8)}Q${G((a[0] + b[0]) / 2 - 30)},${G(b[1] + 22)} ${G(a[0] - 16)},${G(b[1] - 2)}Z" fill="#1a0f09" opacity="0.9"/>`); } for (const [dx, dy, r, a, s] of [[-14, 14, 20, 12, 3], [26, 24, 26, -16, 5], [64, 30, 17, 30, 8], [-44, 26, 13, 44, 9], [250, 26, 22, 20, 12], [292, 34, 15, -30, 14]]) X.stone12(C, [f0[0] + dx, f0[1] + dy], r, a, s); X.dust12(C, [f0[0] + 40, f0[1] + 34], 120, { op: 0.42 });
  m.draw(); X.boot12(C, [kick[0] - 38 * 0.72, kick[1] + 2], 8, 0.72); m.eye(); m.veins('n'); for (const [x, y, r, a, s] of [[-62, 6, 14, 70, 6], [-96, 34, 9, 20, 4]]) X.stone12(C, [f0[0] + x, f0[1] + y], r, a, s);
  return C.svg();
};
module.exports.courses = true;
