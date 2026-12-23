'use strict';
// En Garde (helper E, 2026-12-22). A fencing cellar, brick gone wine-dark, sand underfoot. One high window drops a hard shaft of day on him alone -> he stands in a faultless guard, whole figure, weight on the back leg, rapier level, dagger forward by it -> at the frame's edge the points of three weapons come in, and stop short.
// Anchor: his two points. Layers: cellar -> far shaft -> shadows -> him, blades -> foes' points -> near light.
const K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), U = require('../parts_du2'), T = require('../parts_du5'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_en_garde', { land: [700, 330] }); const F = T.fenceCellar(C); F.shaft(0.8);
  U.feetShadow(C, [620, 884], 584, 0.9);
  const gn = [656, 296], gf = [688, 222], o = { at: [810, 392], scale: 0.94, mirror: true, hide: ['rapier', 'dagger'] };
  const R = U.fit(C, 'duelist', { torso: -4, head: 2, cape: 16, sash: 10 }, o, { n: gn, f: gf, feet: { n: [640, 562], f: [894, 562] } });
  T.dag(C, [711, 225], 203, 1.05, { L: 206, q: 48 }); K.lit(C, () => R.draw(), { dx: 5, dy: 7, rim: '#fff0cc' });
  U.rapier(C, [668, 295], 186, 330, { k: 1.5, up: 1 }); R.top(['hand_n']);
  T.spearTip(C, [-60, 84], [214, 146], 17); W.sword(C, [-120, 352], [214, 330], { w: 12 }); PV.sleeve(C, [-90, 640], [-30, 588], [58, 540], 1.05, { col: '#0f0a09', rim: '#e0b890', op: 0.9, hand: null }); W.battleAxe(C, [30, 574], [128, 456], { sd: 1, W: 74 }); PV.gripFist(C, [62, 536], [0.64, -0.77], 1.05, { col: '#0f0a09', rim: '#e0b890', op: 0.9 });
  F.shaft(0.22);
  return C.svg();
};
