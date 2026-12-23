'use strict';
// Bottomless Inkwell (EA, 2026-12-22). A village schoolroom at night, seen from beside the master's desk. A brass inkwell no bigger than a fist has gone over on the desk -> the course runs out of it without end, over the desk's edge, down the
// two steps of the platform, over the floor -> round the hems of three foes that have come in. Everything on the floor plan in metres. Layers: room -> desk's things -> inkwell -> course -> foes, far to near -> course before them.
const { A, PV, M, E5, E6, hy, f, smooth, G, foe7, V3, goose, villageSchool, inkwellBrass, ribbon, solid, lerp, shadow } = require('../parts_el7');
module.exports = (course = 'fire') => {
  const C = hy.card('el_bottomless_inkwell', { land: [420, 380], course }), cl = M.CC[course][3], c = villageSchool(C), P = c.P, D = c.D;
  // on the desk: the candle, two books, a sheet of copying
  { const q = c.pt([[-2.5, 1, 2.12], [-2.12, 1, 2.12], [-2.18, 1, 2.42], [-2.5, 1, 2.42]]); C.raw(`<path d="M${q.map(p => p.map(G).join(',')).join('L')}Z" fill="#d8c8a0" stroke="#2a1c10" stroke-width="2.6"/>`); c.box(-3.3, -2.86, 1, 1.07, 2.14, 2.4, '#6a3a2a'); c.box(-3.26, -2.9, 1.07, 1.13, 2.16, 2.39, '#46503c'); const w = P(-2.62, 1.28, 2.54); PV.halo(C, [w[0], w[1] - 14], 170, 0.75, '#ffc878'); }
  const w0 = P(-2.62, 1.22, 2.54); E5.thickCandle(C, w0, 11, 46, 'fire', {}); PV.flames(C, [{ b: [w0[0], w0[1] + 2], a: -88, L: 40, w: 15, s: 4, ph: 1 }], { glow: 0.6 });
  const ip = P(-2.02, 1.0, 2.2), k = 1.24, _ = goose(C, [ip[0] + 66, ip[1] + 30], [ip[0] - 150, ip[1] + 6], 19, course, { sd: 1, bend: 7 }), IW = part => inkwellBrass(C, [ip[0], ip[1] - 58 * k * 0.92], k, course, part, { a: 5 }), I = IW('back'), mo = I.mouth;
  const Q = (x, y, z) => P(x, y, z), y1 = 0.3, y2 = 0.15;
  const farE = [[mo[0] - 2, mo[1] - 20 * k], Q(-1.55, 1, 2.34), Q(D.x, 1, 2.46), Q(D.x + 0.02, y1, 2.5), Q(-0.95, y1, 2.75), Q(-0.94, y2, 2.76), Q(-0.6, y2, 2.95), Q(-0.59, 0, 2.96), Q(-0.2, 0, 3.4), Q(0.5, 0, 3.95), Q(1.3, 0, 3.8)];
  const nearE = [[mo[0] - 4, mo[1] + 24 * k], Q(-1.55, 1, 2.1), Q(D.x, 1, 2.07), Q(D.x + 0.03, y1, 2.08), Q(-0.95, y1, 2.1), Q(-0.93, y2, 2.12), Q(-0.6, y2, 2.2), Q(-0.58, 0, 2.28), Q(-0.1, 0, 2.36), Q(0.6, 0, 2.4), Q(1.4, 0, 2.62)];
  const feet = [[0.5, 3.6], [-0.36, 2.86], [1.0, 2.68]].map(([x, z]) => ({ x, z, p: P(x, 0, z), k: c.s(z) * 1.8 / 490 }));
  M.light(C, course, P(-1.2, 0.6, 2.3), 280, 0.55); M.light(C, course, P(0.4, 0.1, 3), 300, 0.4);
  ribbon(C, course, farE, nearE, { seed: 6, tall: 0.8, drops: [2, 4, 6], dry: feet.map(q => [q.p[0], q.p[1], 92 * q.k]) }); IW('front');
  const base = { lit: cl, L: [560, 420], glow: 0.36, eyes: 'wide' };
  const F3 = foe7(C, c, [feet[0].x, feet[0].z], { ...base, bend: [0, 2, 6, 14, 18], face: -1, head: 14, seed: 9, near: { sh: [6, -290], el: [-56, -226], wr: [-70, -140], hand: 'open' }, far: { sh: [44, -286], el: [96, -220], wr: [122, -148], hand: 'open' } });
  const F1 = foe7(C, c, [feet[1].x, feet[1].z], { ...base, bend: [6, 6, 10, 20, 24], face: -1, head: 14, seed: 5, far: { sh: [44, -288], el: [104, -232], wr: [92, -146], hand: 'open' } }); F1.axe([2, -286], [-62, -236], [-80, -320], -100, 92, 58, -1, 74);
  const F2 = foe7(C, c, [feet[2].x, feet[2].z], { ...base, bend: [0, 0, 2, 6, 8], face: -1, head: 10, seed: 7, near: { sh: [-4, -288], el: [-62, -224], wr: [-72, -306], hand: 'open' }, far: { sh: [36, -288], el: [88, -220], wr: [82, -136], hand: 'fist' } });
  [[F3, 0], [F1, 1], [F2, 2]].forEach(([F, i]) => { if (course === 'toxin') V3.soaked(C, M, course, F, F.at(4, 0.1), 46 * F.k, { seed: 4 + i }); else solid(C, F, () => E6.take6(C, course, F, { c: F.at(3, 0.1), r: 58 * F.k }, { seed: 4 + i, k: 0.8 })); F.eyes();
    // the course's own wall before the hem, so it stands IN it
    for (const u of [-0.95, -0.55, -0.12, 0.3, 0.72, 1.05]) { const p = [F.p[0] + u * 78 * F.k, F.p[1] + (9 - Math.abs(u) * 7) * F.k]; if (course !== 'water' && course !== 'toxin') M.lick(C, course, p, (26 + 12 * Math.sin(u * 7 + i)) * F.k * 1.3, { seed: Math.round(u * 10) + 14 + i }); }
    if (course === 'water') A.foamEdge(C, PV.curve([[F.p[0] - 88 * F.k, F.p[1] - 6 * F.k], [F.p[0], F.p[1] + 8 * F.k], [F.p[0] + 88 * F.k, F.p[1] - 6 * F.k]], 40), [6 * F.k, 11 * F.k, 6 * F.k], { seed: 3 + i, n: 70, spread: 16 * F.k });
    if (course === 'toxin') C.raw(`<path d="${smooth([[-96, -2], [-60, -11], [-20, 0], [24, -9], [66, -3], [98, -8], [90, 13], [30, 21], [-40, 21], [-92, 12]].map(([x, y]) => [F.p[0] + x * F.k, F.p[1] + y * F.k]))}" fill="#7aa82c"/>`); });
  return C.svg();
};
module.exports.courses = true;
