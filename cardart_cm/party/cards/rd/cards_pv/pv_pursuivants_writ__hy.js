'use strict';
// Pursuivant's Writ (pv-b, second picture, 2026-12-22). A town square, the steps of the hall. Three armed foes come storming up at him, sword, axe and cleaver high -> from the top step he holds the long writ out open against them by its head -> its writing burns gold, the light goes out over them, and the blue wards round all three burst to pieces.
// Anchor: the writ. Layers: houses, hall, steps -> light -> foes, wards -> him -> writ, fists -> flying pieces.
const K = require('../r2kit'), PV = require('../parts_pv'), X = require('../parts_x1'), Y = require('../parts_x2'), Z = require('../parts_pv3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('pv_pursuivants_writ', { land: [600, 260] }), lit = '#fff4d8', L = [560, 60]; Z.townSquare(C);
  const g0 = [700, 330]; PV.halo(C, g0, 560, 1, '#ffd470');
  const F = { L: [700, 250], lit: '#ffe8b0', glow: 0.12, rimW: 4, wind: 0.5 }, sh = (x, y, w) => C.raw(`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${w * 0.13}" fill="#000" opacity="0.65" filter="url(#soft)"/>`);
  const ward = (c, rx, ry, op, sd) => PV.wardEgg(C, c, rx, ry, { open: op, seed: sd, cracks: 8 });
  sh(520, 508, 76); ward([530, 388], 96, 158, [-100, 90], 7); { const M = Y.foe(C, [[490, 506], [500, 450], [512, 396], [526, 348], [532, 318]], 0.5, 1, { ...F, eyes: 'wide', seed: 7, head: -14 }); M.axe([516, 352], [474, 322], [476, 256], -74, 62, 50, 1, 54); M.arm([528, 362], [566, 388], [590, 352], 'open'); }
  sh(344, 604, 118); ward([360, 420], 140, 218, [-88, 84], 5); { const M = Y.foe(C, [[300, 608], [314, 526], [334, 446], [352, 378], [358, 332]], 0.7, 1, { ...F, eyes: 'wide', seed: 5, head: -18 }); M.cleaver([330, 386], [262, 352], [256, 264], -66, 1); M.arm([350, 404], [412, 438], [462, 390], 'open'); }
  ward([110, 446], 160, 250, [-92, 60], 9); { const M = Y.foe(C, [[36, 720], [52, 616], [76, 510], [112, 420], [140, 368]], 0.86, 1, { ...F, eyes: 'slit', seed: 9, head: 8 }); M.sword([86, 430], [16, 392], [20, 290], -64, 178, 11); M.arm([122, 450], [204, 506], [268, 462], 'open'); }
  const s = 0.71, o = { at: [884, 282], scale: s, mirror: true }, g = [648, 128], w = 168, h = 392, R = Z.him(C, { torso: 4, head: 6 }, o, { f: g, n: [786, 140], feet: { n: [930, 474], f: [838, 474] } }, { lit, dx: -5 }); C.raw('<ellipse cx="880" cy="494" rx="110" ry="11" fill="#000" opacity="0.45" filter="url(#soft)"/>'); R.put();
  { const n = C.body.length; g[1] = 144; PV.writ(C, g, w, h, { lean: 4, at: 0.1, seed: 9, rows: 0, bow: 16 }); const q = C.body.splice(n).filter(e => !/stroke="#2e1808"/.test(e)); C.body.push(...q); }
  // the writing: a heading, then close lines in a running hand
  const a = 4 / 57.2958, M = (u, v) => { const x = (u - 0.1) * w, y = v * h - 8, b = 16 * Math.sin(Math.PI * v) * (1 - 0.4 * u); return [g[0] + (x + b) * Math.cos(a) - y * Math.sin(a), g[1] + (x + b) * Math.sin(a) + y * Math.cos(a)]; };
  Z.nameRow(C, M, 0.14, 0.15, { h: 0.024, n: 9, w: 4, seed: 12, step: 0.062, col: '#7a3a08' }); PV.halo(C, M(0.4, 0.5), 170, 0.5, '#ffe49a'); Z.script(C, M, { glow: '#ffb840', rows: 12, u0: 0.12, u1: 0.9, v0: 0.19, v1: 0.88, h: 0.0125, w: 2.3, step: 0.017, seed: 7, col: '#7a3a08' });
  R.over(['hand_f']); R.over(['hand_n']);
  PV.wardPlates(C, [[404, 214, 20], [440, 270, 15], [470, 470, 20], [424, 520, 24], [300, 210, 14], [610, 250, 20], [600, 316, 15], [598, 440, 18], [570, 236, 14], [580, 510, 20], [286, 330, 22], [240, 250, 16], [262, 540, 26], [300, 590, 17], [220, 220, 14], [500, 214, 13], [560, 566, 15]], { seed: 6 });
  return C.svg();
};
