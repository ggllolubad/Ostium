'use strict';
// Contagion (urgent batch 2026-12-22). The day-room of an almshouse, grey light. She has only just let go of the first foe's wrist -> dark crusts run up its arm, over its breast and out along
// the arm it has laid on its neighbour -> they are on the second, and through its hand they are starting on the third, which is prising that hand off.
// Anchor: the line of arms. Layers: room -> third, second, first foe -> their arms over each other -> sores -> her -> her open hand.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), O = require('../parts_or2'), X = require('../parts_x1'), HS = require('../parts_hxs'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('contagion', { land: [560, 330] }), L = [780, 150], lit = '#e4ecc8', G = '#9ad040'; X.almshouse(C); { const w = q => ({ pal: { base: '#5c4630', dark: '#1a120b', lite: '#8c7454', edge: '#f0ecc8' }, t: 8, grain: 9, seed: q }); PV.fbar(C, [[1006, 92], [1006, 356]], 22, w(4)); PV.fbar(C, [[460, 92], [460, 356]], 22, w(5)); PV.fbar(C, [[1090, 46], [1090, 520]], 30, w(6)); PV.fbar(C, [[324, 46], [324, 520]], 30, w(7)); }
  const S = (M, sh, el, wr, k, ex) => PV.sleeve(C, sh, el, wr, k, Object.assign({ col: M.col, rim: M.rim, op: 0.9, lw: 3 }, ex)), base = { L, lit, glow: 0.14 };
  const M3 = PV.cloak(C, { ...base, spine: [[916, 720], [928, 610], [950, 500], [988, 400], [1020, 340]], k: 1.0, face: -1, head: -10, eyes: 'wide', seed: 8 });
  const M2 = PV.cloak(C, { ...base, spine: [[668, 720], [668, 600], [670, 480], [676, 376], [672, 312]], k: 1.08, face: -1, head: 24, eyes: 'open', seed: 5 });
  S(M2, [724, 366], [786, 460], [884, 440], 1.02, { hand: 'open', flip: true, drop: 14 }); S(M3, [1040, 392], [1082, 510], [1066, 640], 0.95, { hand: null, drop: 0 });
  const M1 = PV.cloak(C, { ...base, spine: [[392, 720], [396, 610], [402, 500], [416, 398], [410, 338]], k: 1.05, face: -1, head: 12, eyes: 'wide', seed: 11 });
  S(M1, [470, 394], [540, 494], [614, 440], 1.0, { hand: 'open', flip: true, drop: 14 }); S(M1, [380, 406], [316, 520], [404, 562], 1.0, { hand: 'open', drop: 0, op: 1 });
  C.raw('<ellipse cx="430" cy="428" rx="22" ry="9" fill="#17120f"/>');
  // where they touch
  for (const [p, r] of [[[320, 440], 90], [[628, 420], 130], [[908, 440], 110]]) PV.halo(C, p, r, 0.26, G);
  HS.sorePath(C, [[336, 456], [330, 512], [384, 550]], 9, 9, 13, 30, 3); HS.sorePath(C, [[400, 420], [420, 520], [380, 590]], 8, 14, 10, 74, 5); HS.sorePath(C, [[470, 410], [534, 486], [604, 448]], 8, 12, 9, 26, 7); HS.sorePath(C, [[646, 414], [672, 452], [674, 500], [656, 556]], 9, 11, 7, 80, 9); HS.sorePath(C, [[736, 384], [786, 452], [870, 440]], 7, 8, 6, 24, 11); HS.sorePath(C, [[926, 446], [948, 480], [936, 520]], 5, 8, 4, 40, 13);
  const o = { at: [40, 544], scale: 1.46, hide: ['pin', 'poppet', 'hand_n'] }, R = U.fit(C, 'hexweaver', { torso: 4, head: 8 }, o, { n: [206, 430], f: [110, 560] }); K.lit(C, () => R.draw(), { dx: 6, dy: 3, rim: '#e4ecc8', solid: 1 }); R.top(['forearm_n']); { const h = R.J('hand_n'), a = U.ang(R.J('forearm_n'), h); require('../parts_hxu').palm6(C, h, a * 0.5 + 4, 1.46); require('../parts_hxr').wraps(C, h, a, 24); }
  return C.svg();
};
