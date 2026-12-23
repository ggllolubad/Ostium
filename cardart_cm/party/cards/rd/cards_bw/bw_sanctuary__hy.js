'use strict';
// Sanctuary (batch bw-B, 2026-12-22). A small church on a night of snow, its doorway the only light. The company are inside, in the nave, by the candles -> he has set his door and his mace down outside against the wall, and stands in the doorway himself, a hand on each jamb, from side to side of it, looking out
// -> two of the foes have come as far as the edge of the light, and stop. Anchor: his two hands on the jambs. Layers: church -> company in the nave -> him -> jamb hands -> his shadow on the snow -> door, mace -> foes in front, from behind -> snow.
const K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), U = require('../parts_du2'), O2 = require('../parts_or2'), X = require('../parts_x1'), Y = require('../parts_x2'), BM = require('../parts_bm'), G2 = require('../parts_grip'), B5 = require('../parts_bw5'), B = require('../parts_bw6'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_sanctuary', { land: [565, 330] }), G = B.snowChurch(C), lit = '#ffe0a0';
  B.clip(C, G.door, () => {
    const o = O2.orac(C, 'oracle', { torso: -8, head: -4 }, { at: [430, 398], scale: 0.43, hide: [] }, { n: [452, 352], f: [458, 340] }); K.lit(C, () => o.draw(), { dx: 3, dy: 2, rim: lit });
    const e = BM.duel(C, { torso: 0, head: 0 }, { at: [716, 402], scale: 0.375, mirror: true }, { n: [708, 402], f: [696, 382], feet: { n: [722, 500], f: [706, 501] } }, { lit, dx: 3, dy: 2 }); e.put();
  });
  const R = W.him(C, { torso: 0, head: -2 }, { at: [558, 302], scale: 0.74, feet: { n: [514, 498], f: [616, 499] }, lit: { dx: 5, dy: 3, rim: lit } }, { n: { to: [398, 224], open: true, len: 1.1, bend: -1 }, f: { to: [738, 222], open: true, len: 1.1, bend: 1 } });
  R.shadow(540); R.top('f', ['upper', 'fore'], true); R.draw({ far: false, near: false }); R.top('n', ['upper', 'fore'], true); B.jambHand(C, [G.x0 - 1, 226], -1, 1.0, R.wr_n); B.jambHand(C, [G.x1 + 1, 224], 1, 1.0, R.wr_f, { col: '#6c727a' });
  C.raw('<path d="M500,536L632,536L720,640L420,640Z" fill="#1c1420" opacity="0.6" filter="url(#soft)"/>');
  const P = X.frontDoor(C, [[826, 250], [914, 260], [938, 556], [842, 564]], { th: 14, seed: 6, col: '#6c4c36' }); G.snowLine([[816, 252], [864, 252], [917, 258]], 13);
  // the two who have come up to the light, from behind, in the dark in front
  for (const [x, y, k, fc, sd] of [[132, 668, 0.66, 1, 3], [1026, 676, 0.7, -1, 8]]) { const M = Y.foe(C, [[x, y], [x + 2 * fc, y - 98 * k], [x + 6 * fc, y - 196 * k], [x + 14 * fc, y - 280 * k], [x + 22 * fc, y - 324 * k]], k, fc, { L: [565, 380], lit: '#ffc070', rear: true, eyes: 'none', seed: sd, rimW: 4.2, glow: 0.1 }); const sh = [x - 34 * fc, y - 262 * k], wr = [x - 88 * k * fc, y - 300 * k]; if (fc > 0) M.axe(sh, [x - 96 * k, y - 196 * k], wr, -96, 74, 58, -1, 60); else M.sword(sh, [x + 100 * k, y - 196 * k], wr, -86, 132, 9); }
  B.snowfall(C, 150, { warm: [380, 760] });
  return C.svg();
};
