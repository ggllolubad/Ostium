'use strict';
// Weld Burn (SA, 2026-12-22). The dark corner of a smithy. The Bulwark holds his gauntlet before him: a torn bar of somebody else's plate has fused across its back in the fight -> the seam is still orange, metal has run from it over the lames -> the heat is in the steel (straw and blue round the weld), a thread of smoke goes up, and the fingers have stuck half shut.
// Close. Anchor: plateGlove's Q. Layers: smithy -> gauntlet -> heat in the steel -> far seam -> bar -> near seam, runs -> smoke.
const K = require('../r2kit'), G = require('../parts_sh1'), { hy, smooth } = K;
module.exports = () => { const C = hy.card('weld_burn', { land: [560, 300] }), r = G.rng(4); G.smithyCorner(C);
  const Q = G.plateGlove(C, [452, 418], -40, 1.4, { flip: 1, lite: '#ffc890', shut: 1, thumbOut: true }), M = q => q.map(e => Q(...e));
  // the bar: its own frame, u along it (0 at the thumb's side), v across
  const A = [124, -132], B = [36, 214], L = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / L, uy = (B[1] - A[1]) / L, T = (u, v) => Q(A[0] + ux * u - uy * v, A[1] + uy * u + ux * v), TT = q => q.map(e => T(...e)), hand = smooth(M([[-20, -70], [30, -78], [140, -90], [170, 0], [146, 86], [30, 80], [-20, 72]]), true, 0.3);
  // the heat gone into the steel: blue, purple, straw, away from the weld
  G.clip(C, hand, () => { G.group(C, 'style="mix-blend-mode:screen"', () => { for (const [w, c, o] of [[150, '#2c3c78', 0.55], [116, '#6a3458', 0.6], [88, '#a8742c', 0.7], [60, '#ff7a20', 0.7]]) G.line(C, TT([[30, 0], [140, 0], [250, 0]]), w * 1.5, c, o, 0.8, G.blur(C, 14)); }); });
  G.weldBead(C, T, 40, 206, -44, 19, { seed: 8, s: -1 });
  const bar = [[0, -36], [358, -36], [366, -28], [366, 30], [358, 37], [6, 37], [-2, 29], [-2, -28]];   // cut square by a smith's chisel
  G.path(C, G.PL(TT(bar)), '#000', `opacity="0.55" transform="translate(-8,16)" ${G.blur(C, 6)}`);
  G.body(C, G.PL(TT(bar.map(([u, v]) => [u - 3, v - 9]))), { col: '#3a4048', dark: '#0c0e12', lite: '#c8d0d4', w: 5.4, r: 6 });
  G.body(C, G.PL(TT(bar)), { col: '#8a949e', dark: '#1a2028', lite: '#f0f4f4', w: 5.4, r: 12, sh: [-6, 9], inside: () => { G.group(C, 'style="mix-blend-mode:screen"', () => G.line(C, TT([[0, -8], [180, -10], [366, -8]]), 12, '#c8d8e4', 0.6, 0.8, G.blur(C, 5)));
    // heat colours only where the seams are: straw, then blue, then cold steel
    for (const v of [37, -36]) for (const [w, c, o] of [[58, '#3c5c9c', 0.55], [34, '#c89038', 0.7], [15, '#f07a24', 0.8]]) G.line(C, TT([[34, v], [130, v], [222, v]]), w, c, o, 0.8, G.blur(C, 6));
    G.line(C, TT([[4, -29], [180, -30], [362, -29]]), 3, '#f8fcfc', 0.75); for (const [u, v, l] of [[270, -10, 26], [316, 12, 18], [20, 8, 20]]) G.line(C, TT([[u, v], [u + l, v + 5]]), 2.4, '#2c343c', 0.7); } });
  for (const u of [52, 300]) { const e = T(u, -2); C.raw(`<circle cx="${e[0]}" cy="${e[1]}" r="11" fill="#7c7672" stroke="#0c0a0a" stroke-width="4.4"/><circle cx="${e[0] + 3}" cy="${e[1] - 4}" r="3.6" fill="#ffe4c0" opacity="0.8"/>`); }
  { const e = T(176, 0); C.raw(`<circle cx="${e[0]}" cy="${e[1]}" r="12" fill="#0c0a0c" stroke="#2c282a" stroke-width="4"/>`); }
  // the bar's lower edge has fused to the wrist plates
  G.weldBead(C, T, 36, 224, 37, 26, { seed: 5, spatter: [[72, 92, 9], [118, 108, 6], [160, 84, 7], [196, 118, 8], [142, 138, 5], [92, 134, 5]] });
  G.smokeThread(C, [T(150, 30), [500, 250], [452, 176], [486, 100], [446, 30], [476, -40]], 5, 26, { op: 0.75, col: '#d8c8b4' });
  G.smokeThread(C, [T(120, -36), [600, 170], [622, 110], [606, 50]], 3, 10, { op: 0.5, seed: 7, col: '#d8c8b4' });
  return C.svg(); };
