'use strict';
// Tempo (helper E, 2026-12-22). The works gallery of a town clock at sunset. On the ledge above, two bronze strikers have their hammers up over the great bell and neither has struck -> in that beat he has cut, one rising stroke -> the foe reels off along the walk, its sword leaving its hand.
// Anchor: the cut. Layers: sky, bell, strikers, wheels -> foe -> its sword -> him, blade.
const K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), U = require('../parts_du2'), Y = require('../parts_x2'), B2 = require('../parts_bm2'), T = require('../parts_du5'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_cut_between_beats', { land: [430, 420] }), L = [560, 200], lit = '#ffe0ac'; T.clockGallery(C);
  const M = Y.foe(C, [[384, 596], [372, 520], [346, 446], [304, 386], [264, 346]], 0.74, 1, { L, lit, eyes: 'wide', seed: 5, head: -14, rimW: 4, glow: 0.18 });
  M.arm([334, 408], [424, 446], [482, 424], 'open'); M.arm([292, 404], [214, 456], [160, 414], 'open'); C.g('translate(66,262) rotate(-112)', C2 => W.sword(C2, [-60, 0], [90, 0], { w: 11 }));
  T.slashOn(C, [318, 470], [404, 416], 9, [[0.3, 34, 5], [0.62, 46, 5]]);
  const o = { at: [716, 426], scale: 0.69, mirror: true, hide: ['rapier', 'dagger'] }, g = [598, 356]; U.feetShadow(C, [590, 830], 588, 0.8);
  B2.swish(C, [704, 334], 286, 286, 152, 197, 40, { op: 0.6, col: '#fff2d4' });
  const R = U.fit(C, 'duelist', { torso: 22, head: -12, cape: 46, sash: 42 }, o, { n: g, f: [800, 318], flip: 'f', feet: { n: [612, 570], f: [838, 570] }, heel: { f: 20 } }); K.lit(C, () => R.draw(), { dx: 3, dy: 7, rim: '#ffe0ac' });
  U.rapier(C, g, 214, 200, { k: 1.35, up: 1 }); T.smear(C, g, 214, 200, 1.35, 0.5); R.top(['hand_n']);
  return C.svg();
};
