'use strict';
// Pursuivant's Writ (pv-b, second picture, 2026-12-22). A town square, the steps of the hall. Three armed foes come storming up at him, sword, axe and cleaver high -> from the top step he holds the long writ out open against them by its head -> its writing burns gold, the light goes out over them, and the blue wards round all three burst to pieces.
// Anchor: the writ; since 2026-12-22 it is turned part-way toward them, so we see its face at a slant. Layers: houses, hall, steps -> light -> foes, wards -> him -> writ, fists -> flying pieces.
const K = require('../r2kit'), PV = require('../parts_pv'), X = require('../parts_x1'), Y = require('../parts_x2'), Z = require('../parts_pv3'), T = require('../parts_tu'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('pv_pursuivants_writ', { land: [600, 260] }), lit = '#fff4d8', L = [560, 60]; Z.townSquare(C);
  const g0 = [700, 330]; PV.halo(C, g0, 560, 1, '#ffd470');
  const F = { L: [700, 250], lit: '#ffe8b0', glow: 0.12, rimW: 4, wind: 0.5 }, sh = (x, y, w) => C.raw(`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${w * 0.13}" fill="#000" opacity="0.65" filter="url(#soft)"/>`);
  const ward = (c, rx, ry, op, sd) => PV.wardEgg(C, c, rx, ry, { open: op, seed: sd, cracks: 8 });
  sh(520, 508, 76); ward([530, 388], 96, 158, [-100, 90], 7); { const M = Y.foe(C, [[490, 506], [500, 450], [512, 396], [526, 348], [532, 318]], 0.5, 1, { ...F, eyes: 'wide', seed: 7, head: -14 }); M.axe([516, 352], [474, 322], [476, 256], -74, 62, 50, 1, 54); M.arm([528, 362], [566, 388], [590, 352], 'open'); }
  sh(344, 604, 118); ward([360, 420], 140, 218, [-88, 84], 5); { const M = Y.foe(C, [[300, 608], [314, 526], [334, 446], [352, 378], [358, 332]], 0.7, 1, { ...F, eyes: 'wide', seed: 5, head: -18 }); M.cleaver([330, 386], [262, 352], [256, 264], -66, 1); M.arm([350, 404], [412, 438], [462, 390], 'open'); }
  ward([110, 446], 160, 250, [-92, 60], 9); { const M = Y.foe(C, [[36, 720], [52, 616], [76, 510], [112, 420], [140, 368]], 0.86, 1, { ...F, eyes: 'slit', seed: 9, head: 8 }); M.sword([86, 430], [16, 392], [20, 290], -64, 178, 11); M.arm([122, 450], [204, 506], [268, 462], 'open'); }
  const s = 0.71, o = { at: [884, 282], scale: s, mirror: true }, g = [648, 128], w = 168, h = 392, R = Z.him(C, { torso: 4, head: 6 }, o, { f: [742, 236], n: [742, 172], feet: { n: [930, 474], f: [838, 474] } }, { lit, dx: -5 }); C.raw('<ellipse cx="880" cy="494" rx="110" ry="11" fill="#000" opacity="0.45" filter="url(#soft)"/>'); R.put();
  // the writ, turned part-way toward them: its written face looks left, its far edge is the one by them, its near edge stands toward us under his hands
  const q = [[676, 184], [780, 160], [672, 458], [788, 548]], ctr = [732, 320]; PV.halo(C, [640, 310], 240, 0.55, '#ffd880'); T.slantWrit(C, q, { rows: 13, seed: 7, w: 2.2, step: 0.034, glow: '#ffb840', ink: '#7a3a08', bow: 9, roller: [9, 12, 26] }); PV.halo(C, ctr, 150, 0.4, '#ffe49a');
  R.over(['forearm_n', 'hand_n']);
  PV.wardPlates(C, [[404, 214, 20], [440, 270, 15], [470, 470, 20], [424, 520, 24], [300, 210, 14], [610, 250, 20], [600, 316, 15], [598, 440, 18], [570, 236, 14], [580, 510, 20], [286, 330, 22], [240, 250, 16], [262, 540, 26], [300, 590, 17], [220, 220, 14], [500, 214, 13], [560, 566, 15]], { seed: 6 });
  return C.svg();
};
