'use strict';
// Cold Iron (batch bw-b1, 2026-12-22), a still. The face of an iron vault door, close, by moonlight. A padlock as thick as a loaf hangs on its hasp -> the cold in it has come out through the keyhole as frost, over its face, up the shackle and out over the plates -> a black hand came in from the right to wrench it off and has frozen to it:
// the fingers are welded down with ice and the frost is walking up the sleeve. Anchor: the lock. Layers: door -> hasp -> frost on plates -> lock -> frost on its face -> hand -> ice over the fingertips, frost up the hand -> icicles.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), X = require('../parts_x1'), B = require('../parts_bw3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_cold_iron', { land: [470, 330], course: 'frost' }), r = PV.rng11(6); P.inkDefs(C); const D = B.vaultDoor(C), ring = [434, 142], c = [412, 372];
  // the hasp: a hinged strap across from the jamb, slotted over the ring
  C.raw(`<path d="M130,126H520V206H130Z" fill="#000" opacity="0.6" filter="url(#soft)" transform="translate(6,14)"/>`); X.body(C, B.poly([[120, 108], [470, 108], [512, 122], [528, 150], [512, 180], [470, 196], [120, 196]]), { col: '#4c789e', dark: '#081220', lite: '#e4f2fc', w: 6, r: 12, sh: [3, 9] }); X.body(C, B.poly([[186, 94], [222, 94], [222, 210], [186, 210]]), { col: '#6c9cc4', dark: '#10151c', lite: '#f0f8ff', w: 6, r: 8, sh: [6, 2] }); for (const y of [132, 172]) C.raw(`<path d="M186,${y}H222" stroke="#0a0d12" stroke-width="4"/>`); for (const x of [144, 250, 300]) for (const y of [130, 174]) D.rv(x, y, 9); C.raw(`<rect x="410" y="102" width="46" height="92" rx="20" fill="#05070a" stroke="${INK}" stroke-width="4"/>`);
  // frost out over the door from behind the lock
  const fr = (a, l, w, bend, o = {}) => { const t = a * Math.PI / 180, p = o.p || c, R0 = o.r0 ?? 90, q = [0, 0.35, 0.7, 1].map(e => [p[0] + Math.cos(t + bend * e) * (R0 + l * e), p[1] + Math.sin(t + bend * e) * (R0 + l * e)]); B.frond(C, q, w, Object.assign({ seed: Math.round(a + l) + 400 }, o)); };
  PV.halo(C, c, 330, 0.4, '#a8dcff'); const creep = (p, a, L, w, sd) => W.frostCreep(C, p, [Math.cos(a * Math.PI / 180), Math.sin(a * Math.PI / 180)], L, w, { seed: sd });
  creep([290, 330], 184, 130, 96, 3); creep([300, 440], 168, 140, 84, 5); creep([330, 500], 128, 100, 90, 8); creep([440, 520], 92, 84, 110, 11); creep([550, 480], 44, 110, 80, 14); creep([590, 250], -28, 130, 80, 17); creep([540, 130], -8, 110, 60, 19); creep([350, 160], 186, 90, 50, 21);
  const K1 = B.bigLock(C, c, 1.3, [50, -32], ring);
  // over its face, from the keyhole
  B.clip(C, K1.d, () => { C.raw(`<path d="${K1.d}" fill="#bfe6ff" opacity="0.14"/>`); for (const [a, l, w, b] of [[196, 150, 46, 0.5], [236, 170, 50, -0.3], [150, 160, 50, -0.4], [112, 150, 44, 0.3], [290, 150, 44, 0.2]]) fr(a, l, w, b, { p: K1.kh, r0: 34, n: 22, under: false }); creep([K1.F0[6][0] - 6, K1.F0[6][1] - 40], 0, 46, 130, 31); creep([c[0], K1.F0[4][1] + 8], -90, 40, 130, 33); });
  { const F = K1.F0; W.crust(C, [[F[0][0] + 4, F[0][1] + 4], [c[0], F[0][1] + 2], [F[1][0], F[1][1] + 4]], 15, { seed: 4 }); W.crust(C, [[F[6][0] - 2, F[6][1]], [F[0][0] - 3, F[0][1] + 60], [F[0][0] - 2, F[0][1]]], 7, { seed: 9 }); const s = K1.shk; W.crust(C, [[s[1][0] - 26, s[1][1] + 10], [s[2][0] - 20, s[2][1] - 16], [s[3][0], s[3][1] - 26], [s[4][0] + 20, s[4][1] - 16], [s[5][0] + 26, s[5][1] + 10]], 13, { seed: 11 }); W.crust(C, [[122, 110], [220, 107], [340, 109]], 9, { seed: 13 }); }
  for (const [x, y, l, w] of [[300, 506, 50, 9], [334, 524, 78, 12], [372, 540, 48, 9], [414, 550, 60, 12], [452, 540, 44, 9], [494, 522, 60, 10]]) W.icicle(C, [x, y], l, w, { seed: x });
  // the hand: closed over the lock's edge, its sleeve going off to the right
  const H = B.gripHand(C, [700, 306], 1.02, [1190, 492], { a: 7 });
  H.out.forEach((d, i) => B.clip(C, d, () => { const p = H.tips[i]; creep([p[0] + 62, p[1] + 8], 7, 62 + (i % 2) * 30, 24, 41 + i); }));
  B.clip(C, H.slv, () => { creep(H.E(-16, -40), 21, 150, 46, 55); creep(H.E(-16, 40), 21, 210, 50, 57); creep(H.E(-6, 90), 21, 110, 30, 59); });
  // the ice that holds the fingers down
  const tp = H.tips; B.iceWeld(C, [[tp[0][0] - 22, tp[0][1] - 34], [tp[0][0] + 50, tp[0][1] - 40], [tp[0][0] + 74, tp[0][1] + 6], [tp[1][0] + 78, tp[1][1] + 4], [tp[2][0] + 60, tp[2][1] + 2], [tp[3][0] + 62, tp[3][1] + 4], [tp[3][0] + 34, tp[3][1] + 40], [tp[3][0] - 18, tp[3][1] + 34], [tp[2][0] - 26, tp[2][1] + 14], [tp[1][0] - 26, tp[1][1] - 6]], { seed: 6, op: 0.34, cracks: 3 });
  W.crust(C, [H.Q(-40, -34), H.Q(10, -36), H.Q(60, -34), H.Q(110, -20)], 11, { seed: 21 }); for (const [x, y, l] of [[-30, 130, 40], [6, 134, 62], [44, 176, 44], [96, 178, 56]]) { const p = H.Q(x, y); W.icicle(C, p, l, 8, { seed: l }); }
  return C.svg();
};
