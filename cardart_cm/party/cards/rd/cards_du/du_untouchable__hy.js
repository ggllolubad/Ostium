'use strict';
// Sidestep (batch du-b2, 2026-12-22; restaged by helper E, same day). A narrow bridge high over a valley at dusk. Three armed foes strike at once at where he stood -> he has crossed one foot over the other and leans out of the line, blade across his chest, sash and cape trailing the way he came -> the near foe's cut goes down in one great arc through the empty place beside him, the others are spent too.
// Anchor: his crossed feet, clear sky round each blade. Layers: valley, bridge -> far foe -> left and right foes -> him -> blade.
const K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), B2 = require('../parts_bm2'), T5 = require('../parts_du5'), U = require('../parts_du2'), Y = require('../parts_x2'), T = require('../parts_du4'), { hy } = K;
module.exports = () => {
  const C = hy.card('du_untouchable', { land: [560, 280] }), L = [560, 200], lit = '#ffdcb0'; T.highBridge(C, { y: 536 });
  const F = (s, k, fc, o) => Y.foe(C, s, k, fc, Object.assign({ L, lit, eyes: 'wide', glow: 0.12, rimW: 4 }, o));
  // the middle foe, axe already swung through and down on the far side of him; the left one's high cut gone past over the empty place; the right one's sword low and spent
  T5.bridgeDeck(C, 496);
  const M3 = F([[868, 528], [868, 450], [864, 372], [854, 298], [842, 254]], 0.62, -1, { seed: 7, head: 2, far: { el: [916, 234], wr: [896, 148], hand: 'none' } }); W.battleAxe(C, [876, 190], [928, 86], { sd: -1, W: 58 }); M3.grip([896, 148], -64);
  const M1 = F([[40, 592], [58, 492], [92, 396], [142, 312], [180, 262]], 0.84, 1, { seed: 3, head: 8 });
  const M2 = F([[1112, 592], [1100, 492], [1074, 396], [1030, 318], [994, 274]], 0.84, -1, { seed: 5, head: 8 });
  const o = { at: [612, 346], scale: 0.86, hide: ['rapier', 'dagger'] }, g = [724, 262], fa = [528, 316]; U.feetShadow(C, [590, 686], 576, 0.8);
  const R = T5.fig5(C, { torso: 13, head: -8, cape: 26, sash: 52 }, o, { n: g, f: fa, feet: { n: [582, 554], f: [672, 534] }, heel: { f: 16 } }, { dx: 4, dy: 6, rim: '#ffdcb0' });
  U.rapier(C, g, -86, 226, { k: 1.45 }); T5.rimmed(C, () => R.top(['forearm_n', 'hand_n']), { from: R.J('forearm_n'), R: 62 });
  B2.swish(C, [130, 336], 318, 366, -78, 25.5, 70, { op: 0.8, col: '#fff0d0' });
  T5.limb5(C, M1, [128, 350], [196, 428], [272, 412], 0.84); W.sword(C, [266, 412], [418, 492], { w: 13 }); M1.grip([270, 414], 27.8); T5.limb5(C, M2, [1052, 366], [1034, 458], [960, 438], 0.84); W.sword(C, [962, 434], [874, 576], { w: 12 }); M2.grip([960, 438], 122);
  return C.svg();
};
