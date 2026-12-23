'use strict';
// Heavy Sack (bear_the_burden; hx-L 2026-12-22). A stone stair out of a cellar, day coming down it from the door at its head. She climbs it bent double under a lumpy sack bigger than herself, both fists at its neck; it is stained green and violet from inside -> the last of the duelist's sickness is drawn off him down into it -> he stands above her straight and light, his cloak lifting, a hand held down to her.
// Anchor: the sack. Layers: wall, door, stair -> duelist -> the drawn-off stain -> her -> sack over her back -> fists.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Z = require('../parts_hx6'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bear_the_burden', { land: [660, 300] }), lit = '#fff0c4', T = Z.cellarStair(C, { y0: 588, ri: 32, door: [30, 262, -40] });
  const D = U.fit(C, 'duelist', { torso: 14, head: 4, cape: 34 }, { at: [372, 226], scale: 0.7, hide: ['rapier', 'dagger'] }, { n: [500, 236], f: [330, 236], feet: { n: [356, 404], f: [474, 434] } }); K.lit(C, () => D.draw(), { dx: 5, dy: 3, rim: lit });
  const o = { at: [735, 372], scale: 0.86, mirror: true, hide: ['pin', 'poppet'] }, gn = [640, 338], gf = [606, 322], R = U.fit(C, 'hexweaver', { torso: 30, head: -12, skirt: 29 }, o, { n: gn, f: gf, flip: 'nf', feet: { n: [670, 500], f: [792, 532] } }); K.lit(C, () => R.draw(), { dx: -7, dy: 4, rim: lit });
  Z.sackBig(C, [[620, 316], [650, 300], [676, 262], [706, 190], [760, 104], [860, 52], [972, 76], [1050, 168], [1062, 290], [1010, 390], [908, 430], [820, 408], [750, 356], [694, 336], [654, 350], [622, 348]], { lumps: [[812, 150, 48], [930, 140, 60], [990, 262, 52], [878, 262, 58], [930, 366, 44], [790, 276, 40]], stains: [[960, 330, 54, '#6c9a34'], [850, 100, 40, '#8a54c0'], [1010, 190, 34, '#6c9a34'], [800, 340, 34, '#8a54c0']], patch: [886, 200, 40, 14], seam: [[1036, 200], [1000, 300], [940, 390], [880, 424]], creases: [[[664, 322], [712, 290], [750, 220], [790, 180]], [[668, 334], [724, 318], [776, 300]], [[660, 312], [694, 262], [726, 196]]] });
  R.top(['upperarm_n', 'forearm_n', 'hand_n']); R.top(['hand_f']);
  return C.svg();
};
