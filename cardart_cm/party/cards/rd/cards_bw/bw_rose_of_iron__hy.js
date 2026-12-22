'use strict';
// Iron Rose (batch bw-b2, 2026-12-22), a still. A smith's shop at first light with the fire out. On the anvil lies what he made in the night: a rose of thin sheet iron, every petal with a cut edge, rust in the folds and dark between them -> its stem is a bar drawn out and barbed, and on one thorn hangs a drop of his blood.
// Anchor: the bloom. Layers: shop -> anvil -> stem, leaves, thorns -> bloom -> drop.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), X = require('../parts_x1'), P2 = require('../r2parts'), B4 = require('../parts_bw4'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_rose_of_iron', { land: [660, 280] }); B4.coldForge(C); B4.anvilTop(C, 240, 1010, 494);
  C.raw('<ellipse cx="700" cy="478" rx="230" ry="16" fill="#000" opacity="0.6" filter="url(#soft)"/>');
  const stem = [[610, 350], [520, 412], [420, 446], [300, 452], [190, 432]], c = PV.curve(stem, 60), at = t => c[Math.round(t * 60)], I = { col: '#4c5056', dark: '#0c0d10', lite: '#fff0cc', w: 5, lx: -1 };
  const th = (t, a, l) => W.ironSpike(C, at(t), a, l, 9, { lx: -1 }); th(0.26, 100, 40); th(0.5, 96, 36); th(0.78, 84, 38);
  A.tube(C, stem, 21, 15, I); th(0.2, -128, 54); th(0.42, -112, 58); th(0.62, -100, 54); th(0.84, -96, 48);
  // two leaves cut from the same sheet
  for (const [t, a, l] of [[0.34, 24, 128], [0.7, -150, 104]]) { const p = at(t), z = a * Math.PI / 180, Q = (x, y) => [p[0] + (x * Math.cos(z) - y * Math.sin(z)) * l, p[1] + (x * Math.sin(z) + y * Math.cos(z)) * l]; X.body(C, B4.poly([[0, 0], [0.2, -0.16], [0.3, -0.13], [0.46, -0.24], [0.56, -0.18], [0.74, -0.19], [1, 0.02], [0.72, 0.12], [0.58, 0.1], [0.44, 0.2], [0.3, 0.11], [0.18, 0.13]].map(e => Q(...e))), { col: '#5a5a58', dark: '#0e0c0c', lite: '#fff0cc', w: 5, r: 9, sh: [3, 8] }); X.line(C, [Q(0, 0), Q(0.5, -0.02), Q(0.96, 0.02)], 3.4, '#14100e'); X.line(C, [Q(0.04, -0.03), Q(0.5, -0.05), Q(0.9, 0)], 2, '#e8dcc0', 0.7); for (const e of [0.25, 0.45, 0.65]) for (const s of [-1, 1]) X.line(C, [Q(e, 0), Q(e + 0.12, s * 0.12)], 2.4, '#14100e', 0.8); for (const e of [[0.3, 0.05], [0.6, -0.08]]) C.raw(`<ellipse cx="${f(Q(...e)[0])}" cy="${f(Q(...e)[1])}" rx="13" ry="7" fill="#9a5228" opacity="0.6" filter="url(#soft)"/>`); }
  B4.ironRose(C, [700, 330], 226, [0.3, -0.5, 0.82], { seed: 4 });
  // the drop on the thorn
  const p = at(0.42), z = -112 / 57.3, Q = (l, o) => [p[0] + Math.cos(z) * l - Math.sin(z) * o, p[1] + Math.sin(z) * l + Math.cos(z) * o]; C.raw(`<path d="M${Q(60, 0).map(f)}L${Q(30, 6).map(f)}Q${Q(24, 0).map(f)} ${Q(32, -6).map(f)}Z" fill="#a01c12" stroke="#3a0605" stroke-width="2.6" stroke-linejoin="round"/><path d="M${Q(52, -1).map(f)}L${Q(36, -3).map(f)}" stroke="#ff9a80" stroke-width="2.4" stroke-linecap="round"/>`); P2.bloodDrop(C, [Q(24, -9)[0], Q(24, -9)[1] + 8], 8);
  return C.svg();
};
