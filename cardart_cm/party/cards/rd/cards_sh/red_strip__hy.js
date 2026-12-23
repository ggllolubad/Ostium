'use strict';
// The Red Strip (SB, 2026-12-23). A ditch by the road, a cart gone over its edge. The Billman was laid against the bank -> the Duelist, down on one knee before him, has wound a red strip off his own sash round the Billman's upper arm and draws the knot home, one end in his teeth, the other in his fist -> the Billman's eyes have come open again and he looks at him.
// Medium. Anchor: the middle of the Billman's near upper arm. Layers: sky, cart, bank -> Billman, his open eyes -> strip round the arm -> Duelist -> the two taut ends, knot -> his fist.
const K = require('../r2kit'), BM = require('../parts_bm'), U = require('../parts_du2'), H = require('../parts_sh2'), { hy } = K;
module.exports = () => { const C = hy.card('red_strip', { land: [430, 300] }); const c = H.ditchCart(C), lit = '#ffe4b8';
  H.shade(C, 340, 566, 190, 14, 0.6);
  const P = BM.man(C, { at: [268, 466], scale: 1.06, noBill: true, pose: { torso: -19, head: 20 }, n: [412, 412], f: [398, 424], feet: { n: [464, 546], f: [512, 550] }, lit, dx: -5 }); H.glow(C, 0.2, () => P.put());
  const S = P.S.n, E = P.El.n, B = H.redBand(C, S, E, 0.42, 0.8, 33, { sd: -1 });
  H.shade(C, 660, 572, 170, 14, 0.6);
  const fist = [448, 366], D = U.fit(C, 'duelist', { torso: 32, head: 0, cape: 8, sash: 6 }, { at: [648, 422], scale: 1.0, mirror: true, hide: ['rapier', 'dagger'] }, { n: fist, f: [522, 398], feet: { n: [770, 548], f: [556, 540] } });
  H.glow(C, 0.1, () => K.lit(C, () => D.draw(), { dx: -5, dy: 4, rim: lit, solid: 1 }));
  const mouth = [486, 247], mid = H.lerp(B.k, mouth, 0.5); B.end([B.k, [mid[0], mid[1] + 4], mouth], 24, 15, { tail: [[mouth[0] - 6, mouth[1] + 2], [mouth[0] - 8, mouth[1] + 20], [mouth[0] - 2, mouth[1] + 46]], twist: 0.42 }); B.end([B.k, H.lerp(B.k, fist, 0.5), fist], 24, 17, { tail: [[fist[0] + 8, fist[1] + 6], [fist[0] + 16, fist[1] + 40], [fist[0] + 8, fist[1] + 74]], twist: 0.6 }); B.knot();
  K.lit(C, () => D.top(['hand_n']), { dx: -5, dy: 4, rim: lit, solid: 1 });
  c.near(); return C.svg(); };
