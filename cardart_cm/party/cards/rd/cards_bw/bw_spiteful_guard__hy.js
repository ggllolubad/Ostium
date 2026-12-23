'use strict';
// Caltrop (batch bw-B, 2026-12-22). An alley after rain, from a hand's height over the stones. In front, as big as the picture allows, one forged caltrop on three of its points, the fourth straight up and red -> the foe who trod on it limps off to the right, heel up, the sole run through and dripping -> at the left the foot of his door, shut across the way.
// Anchor: the bloody point. Built in metres (cam). Layers: alley, cobbles -> foe's hem and boots -> door foot, his boot -> drops on the stones -> caltrop.
const K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), X = require('../parts_x1'), B4 = require('../parts_bw4'), B = require('../parts_bw6'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_spiteful_guard', { land: [600, 330] }), c = B.nightAlley(C);
  const P = c.P, sh = (x, y, w, h = 14, o = 0.6) => C.raw(`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="#000" opacity="${o}" filter="url(#soft)"/>`);
  // the foe going off: hem, legs, boots
  sh(1010, 330, 130); sh(850, 352, 90, 12, 0.5); const b2 = B.limpBoot(C, [1096, 318], 0, 0.82, { leg: 300, seed: 8, lean: -14 }), b1 = B.limpBoot(C, [884, 346], 36, 0.86, { leg: 260, pierced: true, seed: 4, lean: 22 });
  B.body(C, B.S([[742, -30], [748, 60], [738, 128], [764, 116], [792, 138], [820, 112], [856, 130], [886, 104], [930, 122], [962, 98], [1004, 118], [1040, 92], [1078, 110], [1140, 84], [1150, -30]], 0.55), { col: '#0f0b0c', dark: '#040303', lite: '#e0a868', w: 6, r: 10, sh: [8, -6], inside: () => { for (const [a, b] of [[790, 770], [840, 836], [900, 892], [960, 964], [1030, 1044], [1090, 1112]]) B.line(C, [[a, -20], [(a + b) / 2 + 5, 60], [b, 120]], 5, '#3c2c26', 0.7); } }); B.line(C, [[744, -20], [749, 60], [740, 122]], 3.6, '#ffcf90', 0.8);
  // blood: from the sole, and the road it has come
  for (const [dx, y, z] of [[-2, 18, 7], [4, 44, 5.6], [-1, 66, 4]]) { const q = [b1.sole[0] + dx, b1.sole[1] + y]; C.raw(`<path d="M${f(q[0])},${f(q[1] - z * 2.2)}Q${f(q[0] + z)},${f(q[1])} ${f(q[0])},${f(q[1] + z)}Q${f(q[0] - z)},${f(q[1])} ${f(q[0])},${f(q[1] - z * 2.2)}Z" fill="#b01c14" stroke="#2c0405" stroke-width="2"/><circle cx="${f(q[0] - z * 0.3)}" cy="${f(q[1])}" r="${f(z * 0.25)}" fill="#ffd0c4"/>`); }
  for (const [x, z, k] of [[0.29, 0.92, 1.1], [0.38, 1.0, 0.7], [0.44, 1.07, 1], [0.53, 1.12, 0.6], [0.6, 1.24, 1.1], [0.66, 1.2, 0.5]]) { const p = P(x, 0.02, z), w = 0.03 * c.s(z) * k; C.raw(`<path d="${B.S(Array.from({ length: 9 }, (_, i) => { const a = i / 9 * 6.283, e = 1 + 0.16 * Math.sin(i * 1.4 + x * 30); return [p[0] + Math.cos(a) * w * e, p[1] + Math.sin(a) * w * 0.42 * e]; }), 0.9)}" fill="#8c1410" stroke="#2c0405" stroke-width="2.4"/>`); B.line(C, [[p[0] - w * 0.5, p[1] - w * 0.12], [p[0] + w * 0.2, p[1] - w * 0.18]], 2.4, '#ffb0a0', 0.8); }
  // his side: the boot, and the door's foot
  sh(330, 338, 120); B4.greatBoot(C, [268, 268], 0.52, 0); sh(120, 420, 260, 22, 0.75);
  const tl = P(-1.12, 1, 1.22), tr = P(-0.36, 1, 1.02), br = P(-0.36, 0.012, 1.02), bl = P(-1.12, 0.012, 1.22); B.body(C, B.PL([tr, [tr[0] + 34, tr[1] - 4], [br[0] + 34, br[1] - 9], br]), { col: '#a07c50', dark: '#20140c', lite: '#ffdca0', w: 6, r: 9 }); for (let i = 0; i < 5; i++) B.line(C, [[tr[0] + 5 + i * 6, tr[1]], [br[0] + 5 + i * 6, br[1] - 4]], 1.8, '#4a3020', 0.6); X.frontDoor(C, [tl, tr, br, bl], { th: 2, seed: 6, col: '#7a5638' });
  for (const [x, y, w, h] of [[480, 462, 100, 12], [640, 520, 90, 24], [640, 404, 50, 8], [572, 418, 60, 14]]) sh(x, y, w, h, 0.75);
  PV.halo(C, [566, 290], 150, 0.5, '#ffcf90'); B.caltrop3(C, c, [0.1, 0.84], 0.27, { turn: 0.98, wet: 0.46, W: 0.026 });
  return C.svg();
};
