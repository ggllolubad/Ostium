'use strict';
// Millstone. From the head of the stair on a windmill's mound he has let a millstone go: it has come down step by step, broken them, and lies on the foe at the stair's foot.
// Anchor: the stone on the foe. Layers: polder, mill, mound, stair -> dust of its way -> him at the top, palms still out -> foe on its back -> stone -> its raised hand, chips, axe on the grass.
const K = require('../r2kit'), PV = require('../parts_pv'), M = require('../parts_ve4'), V = require('../parts_ve4a'), B = require('../parts_ve5'), C6 = require('../parts_ve6'), H = require('../parts_ve11'), X = require('../parts_fxb'), { hy } = K;
module.exports = () => { const C = hy.card('ve_weight_of_it', { land: [360, 420] }), lit = '#fff2cc', st = Array.from({ length: 6 }, (_, i) => [728 - i * 54, 782 - i * 54, 364 + i * 36]); st[0][1] = 1140; X.without(C, ['#a8ccd8', '#f4ffff'], () => H.millMound(C, st, [20, 44], {}));
  // where it struck on its way down
  for (const [i, R0] of [[1, 40], [3, 56]]) { const [x0, , y] = st[i], p = [x0 + 24, y - 18]; H.P(C, H.pl([[x0 - 3, y - 3], [x0 + 8, y + 9], [x0 + 17, y + 3], [x0 + 27, y + 11], [x0 + 36, y - 3], [x0 + 24, y - 11], [x0 + 12, y - 8]]), '#5c5240', H.ST(3)); H.L(C, [[x0 + 27, y + 11], [x0 + 24, y + 20], [x0 + 30, y + 30]], 2.6, '#2c261c'); H.stoneChips(C, p, -110, R0 * 1.5, { n: 9, seed: i + 3, spread: 130 }); }
  const R = M.monk(C, { torso: 20, head: 8 }, { at: [852, 208], scale: 0.55, mirror: true, lit: { dx: 4, rim: '#f0dcb0' }, legs: { n: { a: [894, 346] }, f: { a: [796, 346] } } }, { n: { to: [756, 212], open: true, view: 'back', point: 188, bend: 1, drop: 34, curls: [0.1, 0.12, 0.16, 0.2] }, f: { to: [728, 150], open: true, view: 'back', point: 200, bend: 1, drop: 30, curls: [0.1, 0.12, 0.16, 0.2] } });
  V.shade(C, 846, 362, 84, 9, 0.6); H.crisp(C, () => R.draw(), { k: 1.12 });
  H.stoneChips(C, [352, 560], -90, 210, { n: 20, seed: 9, spread: 176 });
  C6.laid(C, [318, 552], 0.86, 1, { lit, L: [300, 80], lift: 1, seed: 5, arm: 1 }); for (const e of [[112, 500], [131, 517]]) { PV.halo(C, e, 15, 0.5, '#ffe8a0'); C.raw(`<ellipse cx="${e[0]}" cy="${e[1]}" rx="5.6" ry="6.6" fill="#f0dca8"/>`); } V.flatAxe(C, [886, 594], [716, 574], 62, 0.36);
  V.shade(C, 380, 580, 130, 14, 0.6);
  H.millStone(C, [352, 398], 176, { sx: 0.7, t: 74, a: -9 });
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
