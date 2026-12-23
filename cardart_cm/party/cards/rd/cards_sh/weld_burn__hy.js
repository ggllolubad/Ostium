'use strict';
// Weld Burn (SA, 2026-12-22). The dark corner of a smithy. The Bulwark holds his gauntlet before him: a torn bar of somebody else's plate has fused across its back in the fight -> the seam is still orange, metal has run from it over the lames -> the heat is in the steel (straw and blue round the weld), a thread of smoke goes up, and the fingers have stuck half shut.
// Close. Anchor: plateGlove's Q. Layers: smithy -> gauntlet -> heat in the steel -> far seam -> bar -> near seam, runs -> smoke.
const K = require('../r2kit'), G = require('../parts_sh1'), { hy, smooth } = K;
module.exports = () => { const C = hy.card('weld_burn', { land: [560, 300] }), r = G.rng(4); G.smithyCorner(C);
  const Q = G.plateGlove(C, [452, 418], -40, 1.4, { flip: 1, lite: '#ffc890', shut: 1 }), M = q => q.map(e => Q(...e));
  // the bar: its own frame, u along it (0 at the thumb's side), v across
  const A = [122, -168], B = [34, 178], L = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / L, uy = (B[1] - A[1]) / L, T = (u, v) => Q(A[0] + ux * u - uy * v, A[1] + uy * u + ux * v), TT = q => q.map(e => T(...e)), hand = smooth(M([[-20, -70], [30, -78], [140, -90], [170, 0], [146, 86], [30, 80], [-20, 72]]), true, 0.3);
  // the heat gone into the steel: blue, purple, straw, away from the weld
  G.clip(C, hand, () => { G.group(C, 'style="mix-blend-mode:screen"', () => { for (const [w, c, o] of [[150, '#2c3c78', 0.55], [116, '#6a3458', 0.6], [88, '#a8742c', 0.7], [60, '#ff7a20', 0.7]]) G.line(C, TT([[60, 0], [180, 0], [300, 0]]), w * 1.5, c, o, 0.8, G.blur(C, 14)); }); });
  G.fusedLip(C, T, 92, 262, -42, [[104, 30, 22], [150, 22, 20], [196, 34, 24], [246, 24, 20]], { seed: 8, s: -1, base: 14 });
  const bar = [[-4, -18], [10, -36], [26, -28], [44, -37], [120, -35], [200, -38], [300, -35], [330, -38], [344, -24], [362, -30], [358, -8], [370, 2], [352, 12], [356, 30], [334, 26], [318, 37], [220, 35], [110, 38], [40, 34], [24, 38], [16, 20], [-10, 24], [2, 4]];
  G.path(C, G.PL(TT(bar)), '#000', `opacity="0.55" transform="translate(-8,16)" ${G.blur(C, 6)}`);
  G.body(C, G.PL(TT(bar.map(([u, v]) => [u - 3, v - 9]))), { col: '#2a2c30', dark: '#08090b', lite: '#c8a070', w: 5.4, r: 6 });
  G.body(C, G.PL(TT(bar)), { col: '#5c5a5e', dark: '#0c0c10', lite: '#ffd0a0', w: 5.4, r: 15, sh: [-6, 9], inside: () => { G.line(C, TT([[20, -22], [180, -24], [345, -22]]), 3, '#ffd8a8', 0.5); G.line(C, TT([[10, 20], [180, 21], [345, 18]]), 6, '#0c0c10', 0.6); for (let i = 0; i < 26; i++) { const u = r() * 350, v = -28 + r() * 56; G.line(C, TT([[u, v], [u + 10 + r() * 26, v + (r() - 0.5) * 10]]), 1.8, i % 2 ? '#e8c8a0' : '#0e0e12', 0.5); } G.line(C, TT([[90, 0], [180, 2], [270, 0]]), 60, '#ff6a1c', 0.34, 0.8, G.blur(C, 16)); } });
  for (const u of [52, 300]) { const e = T(u, -2); C.raw(`<circle cx="${e[0]}" cy="${e[1]}" r="11" fill="#7c7672" stroke="#0c0a0a" stroke-width="4.4"/><circle cx="${e[0] + 3}" cy="${e[1] - 4}" r="3.6" fill="#ffe4c0" opacity="0.8"/>`); }
  { const e = T(176, 0); C.raw(`<circle cx="${e[0]}" cy="${e[1]}" r="12" fill="#0c0a0c" stroke="#2c282a" stroke-width="4"/>`); }
  // the bar's lower edge has gone soft and slumped out over the wrist plates
  G.fusedLip(C, T, 84, 262, 36, [[104, 58, 22], [134, 40, 20], [168, 104, 28], [206, 50, 22], [238, 86, 22]], { seed: 5 });
  G.smokeThread(C, [T(150, 30), [500, 250], [452, 176], [486, 100], [446, 30], [476, -40]], 5, 26, { op: 0.75, col: '#d8c8b4' });
  G.smokeThread(C, [T(120, -36), [600, 170], [622, 110], [606, 50]], 3, 10, { op: 0.5, seed: 7, col: '#d8c8b4' });
  return C.svg(); };
