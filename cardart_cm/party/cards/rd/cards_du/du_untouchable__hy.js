'use strict';
// Sidestep (batch du-b2, 2026-12-22; restaged by helper E, same day). A narrow bridge high over a valley at dusk. Three armed foes strike at once at where he stood -> he has crossed one foot over the other and leans out of the line, blade across his chest, sash and cape trailing the way he came -> the near foe's cut goes down in one great arc through the empty place beside him, the others are spent too.
// Anchor: his crossed feet, clear sky round each blade. Layers: valley, bridge -> far foe -> left and right foes -> him -> blade.
const K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), B2 = require('../parts_bm2'), T5 = require('../parts_du5'), U = require('../parts_du2'), Y = require('../parts_x2'), T = require('../parts_du4'), { hy } = K;
module.exports = () => {
  const C = hy.card('du_untouchable', { land: [560, 280] }), L = [560, 200], lit = '#ffdcb0'; T.highBridge(C, { y: 536 });
  const F = (s, k, fc, o) => Y.foe(C, s, k, fc, Object.assign({ L, lit, eyes: 'wide', glow: 0.12, rimW: 4 }, o));
  // the middle foe, axe already swung through and down on the far side of him; the left one's high cut gone past over the empty place; the right one's sword low and spent
  T5.bridgeDeck(C, 496);
  const M3 = F([[846, 528], [846, 450], [842, 372], [832, 298], [820, 254]], 0.62, -1, { seed: 7, head: 2, far: { el: [896, 234], wr: [876, 148], hand: 'none' } }); W.battleAxe(C, [856, 190], [922, 58], { sd: 1, W: 62 }); M3.grip([876, 148], -64);
  const M1 = F([[40, 592], [58, 492], [92, 396], [142, 312], [180, 262]], 0.84, 1, { seed: 3, head: 8 });
  const M2 = F([[1112, 592], [1100, 492], [1074, 396], [1030, 318], [994, 274]], 0.84, -1, { seed: 5, head: 8 });
  const o = { at: [612, 346], scale: 0.86, hide: ['rapier', 'dagger'] }, g = [698, 254], fa = [512, 268]; U.feetShadow(C, [590, 686], 576, 0.8);
  const R = U.fit(C, 'duelist', { torso: 13, head: -8, cape: 40, sash: 52 }, o, { n: g, f: fa, feet: { n: [582, 554], f: [672, 534] }, heel: { f: 16 } });
  K.lit(C, () => R.draw(), { dx: 4, dy: 6, rim: '#ffdcb0' }); U.rapier(C, g, 207, 236, { k: 1.5, up: 1 }); R.top(['hand_n']);
  B2.swish(C, [150, 336], 372, 366, -74, 25, 78, { op: 0.8, col: '#fff0d0' });
  M1.sword([152, 340], [226, 420], [308, 412], 24, 196, 13); M2.sword([1034, 356], [1026, 456], [968, 446], 122, 168, 12);
  return C.svg();
};
