'use strict';
// Sanctuary (batch bw-B, 2026-12-22). A small church on a night of snow, its doorway the only light. The company are inside, in the nave, by the candles -> he has set his door and his mace down outside against the wall, and stands in the doorway himself, a hand on each jamb, from side to side of it, looking out
// -> two of the foes have come as far as the edge of the light, and stop. Anchor: his two hands on the jambs. Layers: church -> company in the nave -> him -> jamb hands -> his shadow on the snow -> door, mace -> foes in front, from behind -> snow.
const K = require('../r2kit'), V = require('../parts_lvb'), PV = require('../parts_pv'), W = require('../parts_bw'), U = require('../parts_du2'), O2 = require('../parts_or2'), X = require('../parts_x1'), Y = require('../parts_x2'), BM = require('../parts_bm'), G2 = require('../parts_grip'), B5 = require('../parts_bw5'), B = require('../parts_bw6'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_sanctuary', { land: [565, 330] }), G = B.snowChurch(C), lit = '#ffe0a0';
  let o, d; const hold = fn => B.clip(C, G.door, fn);
  hold(() => {
    o = O2.orac(C, 'oracle', { torso: -6, head: -4 }, { at: [446, 326], scale: 0.6, hide: [] }, { n: [518, 178], f: [478, 262] }); K.lit(C, () => o.draw(), { dx: 4, dy: 3, rim: lit });
    d = BM.duel(C, { torso: -2, head: -4 }, { at: [680, 336], scale: 0.6 }, { n: [724, 250], f: [708, 300], feet: { n: [664, 496], f: [704, 496] } }, { lit, dx: 4, dy: 3 }); d.put(); const g = d.fist('n'); U.rapier(C, g, -98, 150, { k: 0.8 }); d.top(['hand_n']);
  });
  const R = W.him(C, { torso: 7, head: -9 }, { at: [552, 304], scale: 0.75, feet: { n: [508, 500], f: [618, 501] }, lit: { dx: 5, dy: 3, rim: lit } }, { n: { to: [392, 272], open: true, len: 1.12, bend: -1 }, f: { to: [746, 238], open: true, len: 1.12, bend: 1 } });
  R.shadow(540); V.still(C, () => R.top('f', ['upper', 'fore'], true)); V.calm(C, () => R.draw({ far: false, near: false })); V.still(C, () => R.top('n', ['upper', 'fore'], true)); hold(() => o.hand('n'));
  G2.overEdge(C, [G.x0 + 1, 272], 180, 1.02); G2.overEdge(C, [G.x1 - 1, 238], 0, 1.02);
  C.raw('<path d="M500,536L632,536L720,640L420,640Z" fill="#1c1420" opacity="0.6" filter="url(#soft)"/>');
  const P = X.frontDoor(C, [[826, 250], [914, 260], [938, 556], [842, 564]], { th: 14, seed: 6, col: '#6c4c36' }); G.snowLine([[816, 252], [864, 252], [917, 258]], 13);
  // the two who have come up to the light, from behind, in the dark in front
  for (const [x, y, k, fc, sd] of [[132, 668, 0.66, 1, 3], [1026, 676, 0.7, -1, 8]]) { const M = Y.foe(C, [[x, y], [x + 2 * fc, y - 98 * k], [x + 6 * fc, y - 196 * k], [x + 14 * fc, y - 280 * k], [x + 22 * fc, y - 324 * k]], k, fc, { L: [565, 380], lit: '#ffc070', rear: true, eyes: 'none', seed: sd, rimW: 4.2, glow: 0.1 }); const sh = [x - 34 * fc, y - 262 * k], wr = [x - 88 * k * fc, y - 300 * k]; if (fc > 0) M.axe(sh, [x - 96 * k, y - 196 * k], wr, -96, 74, 58, -1, 60); else M.sword(sh, [x + 100 * k, y - 196 * k], wr, -86, 132, 9); }
  B.snowfall(C, 150, { warm: [380, 760] });
  return C.svg();
};
