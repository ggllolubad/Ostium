'use strict';
// Armillary Sphere (file id or_reverse_the_glass; OS, 2026-12-23). The flat roof of a tower by night, the Milky Way over the town. The Oracle has both fists on the outer ring of a great brass armillary and hauls it round backward -> the sky it stands for goes back -> and the two foes coming at her over the roof are hauled back with it: their cleavers, already falling, go up again the way they came.
// Anchor: her two fists on the ring. Layers: roof, sky -> foes, the way of their blades -> her far arm, her -> sphere -> her fists -> the ring's turning.
const { K, PV, Q, foe, hy, f, line, S, D2, roofTerrace, armillary, armFrom, under, LOG, P2, path } = require('../parts_ors');
module.exports = () => {
  const C = hy.card('or_reverse_the_glass', { land: [500, 330] }), lit = '#ece4ff'; roofTerrace(C); const c = [540, 344], RR = 146, on = d => [c[0] + Math.cos(d * D2) * RR, c[1] + Math.sin(d * D2) * RR];
  for (const [x, y, k, w, a] of [[1022, 558, 0.74, [-14, 0], -96], [806, 594, 0.9, [6, 6], -84]]) { under(C, x + 6, y + 1, 110 * k, 9, 0.6); const el = [122, -300], wr = [128 + w[0], -420], F = foe(C, [x, y], k, -1, { L: [500, 250], lit, seed: Math.round(x), head: -8, bend: [-8, 2, 2, 10, 20], near: { sh: [38, -290], el, wr, hand: 'fist' } }); F.back([-108, -218], [-92, -126], 'open');
    // the way its blade came down and goes up again: thin clean lines that fade away from the blade
    const p = F.z(...el), r0 = 176 * k; for (const [m, o] of [[1.2, 0.85], [1.05, 0.65], [0.9, 0.45]]) { for (let i = 0; i < 9; i++) { const a0 = 260 - i * 4.4, q = [0, 1, 2].map(j => { const t = (a0 - j * 2.2) * D2; return [p[0] + Math.cos(t) * r0 * m, p[1] + Math.sin(t) * r0 * m]; }); line(C, q, 3.6 * (1 - i / 10), '#e0d8ff', o * (1 - i / 9)); } }
    F.fcleaver(a, 1); }
  const lt = { dx: -5, dy: 5, rim: lit }, dn = 136, df = 179, R = Q.seer(C, { at: [176, 490], scale: 1.3, torso: 10, head: 6, lit: lt }, { n: { to: on(dn), hand: 'fist', abs: dn - 176, dir: [0, 1] }, f: { to: on(df), hand: 'fist', abs: df - 186, dir: [0, 1] } }); LOG(`arm nS ${P2(R.n.S)} nE ${P2(R.n.E)} fS ${P2(R.f.S)} fE ${P2(R.f.E)} g ${P2(on(dn))} ${P2(on(df))}`); under(C, 220, 606, 170, 13, 0.6); R.draw(); PV.halo(C, c, 230, 0.4, '#c8c0ff'); under(C, c[0], 600, 130, 13, 0.6);
  armillary(C, c, RR, [c[0], 598], { turn: -12 }); lt.dx = 2; lt.dy = 2; armFrom(C, R, 'f', { at: 'hand' }); armFrom(C, R, 'n');
  for (const [m, a, b, w] of [[1.14, -118, -40, 4], [1.2, -108, -56, 3], [1.14, 40, 104, 4], [1.2, 54, 92, 3]]) line(C, Array.from({ length: 12 }, (_, i) => { const t = (a + (b - a) * i / 11) * D2; return [c[0] + Math.cos(t) * RR * m, c[1] + Math.sin(t) * RR * m]; }), w, '#fff0c0', 0.8);
  void K; void S; void f; void path; return C.svg();
};
