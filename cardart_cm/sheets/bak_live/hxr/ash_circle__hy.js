'use strict';
// Ash Circle (hx-b1 2026-12-22). A threshing barn by night. She stoops at the ring's edge, letting the last of the ash run out of her fist -> one thick soft ring of it lies on the swept boards, and her handful closes its only gap ->
// the foe inside has just looked down and seen it, and draws its hem back from the edge. Anchor: the ring. Layers: barn -> ring's far half -> foe -> ring's near half -> falling ash -> her.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('ash_circle', { land: [560, 420] }), L = [330, 170], lit = '#ffd09a', c = [450, 508], rx = 306, ry = 76, P = (a, k = 1) => [c[0] + Math.cos(a * U.D2) * rx * k, c[1] + Math.sin(a * U.D2) * ry * k], arc = (a, b, n = 16) => Array.from({ length: n + 1 }, (_, i) => P(a + (b - a) * i / n)); X.threshBarn(C);
  // the field past the door: a few real sheaves of different size instead of the little cones
  { C.raw(`<path d="M506,356Q610,334 712,362V436H506Z" fill="#5c7080"/>`); for (const [x, y, k] of [[640, 404, 0.2], [690, 410, 0.24], [660, 424, 0.36]]) X.sheaf(C, [x, y], k, x); }
  PV.halo(C, [450, 440], 340, 0.35, '#ffd8a8'); X.ashHeap(C, arc(170, 372, 22), 17, { seed: 4, n: 110, ends: false });
  const M = PV.cloak(C, { spine: [[426, 560], [421, 446], [412, 336], [424, 262], [452, 214]], k: 0.96, face: 1, head: 26, L, lit, eyes: 'wide', seed: 5, glow: 0.14 }); PV.sleeve(C, [398, 282], [330, 358], [330, 432], 0.92, { col: M.col, rim: M.rim, op: 0.9, hand: 'fist', drop: 6, lw: 3 }); PV.sleeve(C, [454, 280], [540, 330], [556, 250], 0.9, { col: M.col, rim: M.rim, op: 0.9, hand: 'open', drop: 0, lw: 3 });
  X.ashHeap(C, arc(172, 38, 26), 25, { seed: 7, n: 120, ends: false }); X.ashHeap(C, arc(6, 20, 6), 20, { seed: 9, n: 30 });
  const fN = [742, 396], o = { at: [876, 396], scale: 1.12, mirror: true, hide: ['pin', 'poppet'] }; U.feetShadow(C, [800, 960], 604); const R = U.fit(C, 'hexweaver', { torso: 20, head: 12 }, o, { n: fN, f: [862, 452], feet: { n: [812, 584], f: [944, 584] } }); K.lit(C, () => R.draw(), { dx: 7, dy: 3, rim: '#ffe0b0' });
  // the ash running out of her fist into the gap: fine, breaking up as it falls
  { const r = PV.rng11(8), g = P(29); for (let i = 0; i < 420; i++) { const t = Math.pow(r(), 0.8), w = 3 + t * 20, x = fN[0] - 6 + (g[0] - fN[0]) * t * t * 0.9 + (r() + r() - 1) * w, y = fN[1] + 14 + (g[1] - fN[1] - 10) * t; C.raw(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(0.8 + r() * 2)}" fill="${r() < 0.7 ? '#dcd8d2' : '#77757a'}" opacity="0.9"/>`); } X.ashHeap(C, [[g[0] - 26, g[1] + 2], [g[0], g[1] - 2], [g[0] + 24, g[1] - 4]], 16, { seed: 5, n: 24 }); } R.top(['forearm_n', 'hand_n']);
  return C.svg();
};
