'use strict';
// The Red Strip (SB, 2026-12-23). A ditch by the road, a cart gone over its edge. The Billman was laid against the bank -> the Duelist, down on one knee before him, has wound a red strip off his own sash round the Billman's upper arm and draws the knot home, one end in his teeth, the other in his fist -> the Billman's eyes have come open again and he looks at him.
// Medium. Anchor: the middle of the Billman's near upper arm. Layers: sky, cart, bank -> Billman, his open eyes -> strip round the arm -> Duelist -> the two taut ends, knot -> his fist.
const K = require('../r2kit'), BM = require('../parts_bm'), U = require('../parts_du2'), H = require('../parts_sh2'), { hy } = K;
module.exports = () => { const C = hy.card('red_strip', { land: [430, 300] }); const c = H.ditchCart(C), lit = '#ffe4b8';
  H.shade(C, 340, 566, 190, 14, 0.6);
  const P = BM.man(C, { at: [268, 466], scale: 1.06, noBill: true, pose: { torso: -19, head: 20 }, n: [412, 412], f: [398, 424], feet: { n: [464, 546], f: [512, 550] }, lit, dx: -5 }); H.glow(C, 0.2, () => P.put()); H.wideEye(C, [272, 177], 0.86, 1);
  const S = P.S.n, E = P.El.n, B = H.redBand(C, S, E, 0.42, 0.8, 33, { sd: -1 });
  H.shade(C, 660, 572, 170, 14, 0.6);
  const fist = [434, 376], D = U.fit(C, 'duelist', { torso: 32, head: 0, cape: 8, sash: 6 }, { at: [624, 422], scale: 1.0, mirror: true, hide: ['rapier', 'dagger'] }, { n: fist, f: [418, 268], feet: { n: [746, 548], f: [536, 542] } });
  H.glow(C, 0.1, () => K.lit(C, () => D.draw(), { dx: -5, dy: 4, rim: lit, solid: 1 }));
  const mouth = [462, 247], mid = H.lerp(B.k, mouth, 0.5); B.end([B.k, [mid[0], mid[1] + 4], mouth], 24, 15, { tail: [[mouth[0] - 6, mouth[1] + 2], [mouth[0] - 8, mouth[1] + 20], [mouth[0] - 2, mouth[1] + 46]], twist: 0.42 }); B.end([B.k, H.lerp(B.k, fist, 0.5), fist], 24, 17, { tail: [[fist[0] + 8, fist[1] + 6], [fist[0] + 16, fist[1] + 40], [fist[0] + 8, fist[1] + 74]], twist: 0.6 }); B.knot();
  K.lit(C, () => D.top(['hand_f', 'hand_n']), { dx: 0, dy: 0, rim: '#4a3a30', solid: 1 });
  // his teeth shut on the cloth
  H.group(C, 'transform="translate(-24,0)"', () => { H.path(C, 'M481,241L494,236L500,241L498,250L486,254L480,249Z', '#2a100c', H.sk('#1a0a08', 2)); H.path(C, 'M483,243L495,238.5L497,243L485,247.5Z', '#dccdb0'); H.path(C, 'M484,249L497,244.5L496,248.5L487,252Z', '#c4b498'); for (const x of [487, 491]) H.line(C, [[x, 246], [x + 1.4, 241]], 1, '#6a5040', 0.8, 0); });
  c.near(); return C.svg(); };
