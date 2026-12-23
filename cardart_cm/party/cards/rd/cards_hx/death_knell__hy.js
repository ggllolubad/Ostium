'use strict';
// Death Toll (hx-N 2026-12-22). The gatehouse of a priory, a cold bright morning. In its gateway the great bell swings out on its wheel, one last stroke, and the rooks go up -> under it a foe lies dead on the wet flags, its breast laid open, its axe beside it -> the stroke has caught the other three in mid-step: they stand stock still, and the dead one's wound opens on each of them.
// Anchor: bell above, dead foe below. Layers: court, gatehouse -> beam, wheel -> bell -> far foe -> flags -> foes left and right -> dead foe, axe -> sound, rooks.
const K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), U = require('../parts_du2'), X = require('../parts_x1'), Y = require('../parts_x2'), H = require('../parts_hx3'), J = require('../parts_hx4'), Z = require('../parts_hx6'), Z7 = require('../parts_hx7'), D9 = require('../parts_du9'), N = require('../parts_hx8'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('death_knell', { land: [560, 300] }), lit = '#fff4d8'; const G = N.gatehouse(C);
  Z.clip(C, G.way(22), () => Y.beam(C, [250, 66], [880, 66], 44, { pal: { base: '#54402e', dark: '#140c07', lite: '#8c6c4c', edge: '#ffe8bc' }, seed: 5 }));
  const h = [566, 70], a = 30; H.bellWheel(C, h, 92, a);
  const B0 = Z7.swungBell(C, h, 236, 128, a, -1, { e: 0.36, col: '#8c6c38', seed: 3 }), B = { Q: () => B0.c }; Z7.headstock(C, h, a, 62);
  const wound = (p, k, seed) => U.rent(C, [[p[0] - 34 * k, p[1] - 10 * k], [p[0], p[1]], [p[0] + 32 * k, p[1] + 14 * k]], 13 * k, [[0.3, 60 * k, 4.4 * k], [0.55, 96 * k, 5.2 * k], [0.8, 44 * k, 3.6 * k]], { seed, lit: '#f0c8a0' });
  const foe = (x, y, k, face, seed, head, lean, fn) => { const s = -face, q = (u, v) => [x + u * k * s, y - v * k], M = Y.foe(C, [[x, y], [x + 1, y - 122 * k], [x - (lean * 0.4) * s, y - 240 * k], [x - (8 + lean) * s, y - 340 * k], [x - (28 + lean) * s, y - 408 * k]], k, face, { L: [566, 330], lit, eyes: 'wide', rimW: 3.6, alw: 3.3, seed, head }); fn(M, q); };
  foe(752, 456, 0.5, -1, 7, 4, 4, (M, q) => { M.arm(q(52, 316), q(118, 232), q(120, 130), 'open'); wound(q(-2, 262), 0.5, 4); M.sword(q(-50, 316), q(-124, 230), q(-196, 190), 166, 84, 7); });
  foe(142, 556, 0.72, 1, 5, 6, 10, (M, q) => { M.arm(q(50, 312), q(112, 220), q(96, 116), 'open', true); wound(q(-4, 256), 0.72, 6); require('../parts_hxr').cleaverArm(C, M, 0.72, q(-54, 316), q(-130, 230), q(-214, 262), -58, 1, 1.05); });
  foe(964, 574, 0.76, -1, 9, -4, -6, (M, q) => { require('../parts_hxr').thickAxe(C, M, q(50, 312), q(114, 238), q(118, 146), 90, 72, 44, -1, 78, 11); wound(q(0, 258), 0.76, 8); J.up(C, M, q(-52, 314), q(-140, 262), q(-150, 372), true); });
  C.raw(`<path d="${smooth([[404, 534], [470, 528], [560, 530], [604, 540], [628, 556], [590, 560], [566, 572], [520, 566], [486, 578], [440, 566], [408, 570], [382, 554]], true, 0.8)}" fill="#6c100a" stroke="#240503" stroke-width="3"/>`); Z.line(C, [[424, 558], [476, 566], [530, 556]], 3, '#ffb0a0', 0.6); Z.line(C, [[570, 556], [600, 550]], 2.6, '#ffb0a0', 0.5);
  C.g('translate(372,474) scale(0.86)', C2 => { const F = D9.fallenFoe9(C2, 0, 0, { L: [180, -200], lit }); if (F.M && F.M.eyesAt) N.eyesOut(C2, F.M.eyesAt); const e = F.heart; U.rent(C2, [[e[0] - 6, e[1] - 6], [e[0] + 40, e[1] + 6], [e[0] + 86, e[1] - 4]], 15, [[0.3, 62, 5], [0.55, 86, 6], [0.8, 60, 4.4]], { seed: 5, lit: '#f0c8a0' }); });
  // the hood grows out of a mantle that lies over the shoulders: collar, its torn hem across the breast
  { const hem = [[396, 437], [406, 452], [404, 472], [412, 492], [406, 512], [410, 524], [400, 534]]; C.raw(`<path d="${smooth([[352, 446], [374, 438], ...hem, [372, 537], [348, 531], [338, 506], [336, 470]], true, 0.5)}" fill="#0c0807"/><path d="${smooth([[362, 441], [380, 437], ...hem, [384, 536], [360, 534]], false, 0.95)}" fill="none" stroke="#c8a478" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" opacity="0.9"/>`); for (const l of [[[356, 470], [378, 466], [394, 470]], [[354, 492], [380, 492], [396, 498]], [[358, 514], [380, 516], [394, 522]]]) Z.line(C, l, 1.8, '#c8a478', 0.4); }
  Z.shade(C, 730, 578, 96, 7, 0.5); W.battleAxe(C, [642, 578], [812, 562], { sd: -1, W: 48 });
  H.clang(C, B.Q(0, 236), 100, 60, [96, 134, 172], { col: '#5c4a2c', w: 6 });
  N.rookUp(C, [262, 78], 0.9, -1, true); N.rookUp(C, [872, 70], 0.86, 1, true, -26); N.rookUp(C, [742, 112], 0.5, 1, false, -12); N.rookUp(C, [1040, 52], 0.7, 1, true, -8);
  return C.svg();
};
