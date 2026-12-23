'use strict';
// Death Toll (hx-N 2026-12-22). The gatehouse of a priory, a cold bright morning. In its gateway the great bell swings out on its wheel, one last stroke, and the rooks go up -> under it a foe lies dead on the wet flags, its breast laid open, its axe beside it -> the stroke has caught the other three in mid-step: they stand stock still, and the dead one's wound opens on each of them.
// Anchor: bell above, dead foe below. Layers: court, gatehouse -> beam, wheel -> bell -> far foe -> flags -> foes left and right -> dead foe, axe -> sound, rooks.
const K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), U = require('../parts_du2'), X = require('../parts_x1'), Y = require('../parts_x2'), H = require('../parts_hx3'), J = require('../parts_hx4'), Z = require('../parts_hx6'), Z7 = require('../parts_hx7'), D9 = require('../parts_du9'), N = require('../parts_hx8'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('death_knell', { land: [560, 300] }), lit = '#fff4d8'; N.gatehouse(C);
  Y.beam(C, [250, 66], [880, 66], 44, { pal: { base: '#54402e', dark: '#140c07', lite: '#8c6c4c', edge: '#ffe8bc' }, seed: 5 });
  const h = [566, 70], a = 30; H.bellWheel(C, h, 92, a);
  const B = X.greatBell(C, h, 236, 128, a, { e: 0.3, col: '#8c6c38', lite: '#ffe8a8' }), cl = B.Q(-74, 226); B.clap(cl); if (B.rim) B.rim(); Z7.headstock(C, h, a, 62);
  const wound = (p, k, seed) => U.rent(C, [[p[0] - 34 * k, p[1] - 10 * k], [p[0], p[1]], [p[0] + 32 * k, p[1] + 14 * k]], 13 * k, [[0.3, 60 * k, 4.4 * k], [0.55, 96 * k, 5.2 * k], [0.8, 44 * k, 3.6 * k]], { seed, lit: '#f0c8a0' });
  const foe = (x, y, k, face, seed, head, lean, fn) => { const s = -face, q = (u, v) => [x + u * k * s, y - v * k], M = Y.foe(C, [[x, y], [x + 1, y - 122 * k], [x - (lean * 0.4) * s, y - 240 * k], [x - (8 + lean) * s, y - 340 * k], [x - (28 + lean) * s, y - 408 * k]], k, face, { L: [566, 330], lit, eyes: 'wide', rimW: 3.6, alw: 3.3, seed, head }); fn(M, q); };
  foe(716, 462, 0.5, -1, 7, 4, 4, (M, q) => { M.arm(q(52, 316), q(118, 232), q(120, 130), 'open'); wound(q(-2, 262), 0.5, 4); M.sword(q(-50, 316), q(-132, 250), q(-190, 320), 236, 80, 7); });
  foe(142, 556, 0.72, 1, 5, 6, 10, (M, q) => { M.arm(q(50, 312), q(112, 220), q(96, 116), 'open', true); wound(q(-4, 256), 0.72, 6); M.cleaver(q(-54, 316), q(-128, 262), q(-150, 372), -78, 1, 1.05); });
  foe(964, 574, 0.76, -1, 9, -4, -6, (M, q) => { M.axe(q(50, 312), q(128, 236), q(130, 128), 96, 74, 58, 1, 90); wound(q(0, 258), 0.76, 8); J.up(C, M, q(-52, 314), q(-140, 262), q(-150, 372), true); });
  C.g('translate(372,474) scale(0.86)', C2 => { const F = D9.fallenFoe9(C2, 0, 0, { L: [180, -200], lit }); if (F.M && F.M.eyesAt) N.eyesOut(C2, F.M.eyesAt); const e = F.heart; U.rent(C2, [[e[0] - 6, e[1] - 6], [e[0] + 40, e[1] + 6], [e[0] + 86, e[1] - 4]], 15, [[0.3, 62, 5], [0.55, 86, 6], [0.8, 60, 4.4]], { seed: 5, lit: '#f0c8a0' }); });
  C.raw(`<path d="${smooth([[420, 548], [500, 556], [580, 552], [610, 562], [560, 576], [470, 582], [400, 572], [380, 558]], true, 0.8)}" fill="#7c120c" stroke="#2c0604" stroke-width="3"/>`); Z.line(C, [[430, 560], [480, 564], [540, 560]], 3.4, '#ffb0a0', 0.7);
  W.battleAxe(C, [660, 594], [820, 576], { sd: 1, W: 58 });
  H.clang(C, B.Q(0, 236), 100, 60, [96, 134, 172], { col: '#fff8e0', w: 7 });
  for (const [x, y, k, g] of [[250, 120, 0.8, -20], [330, 40, 0.6, -34], [860, 150, 0.7, 14], [930, 60, 0.9, -12], [760, 190, 0.5, 6]]) H.farRook(C, [x, y], k, g);
  return C.svg();
};
