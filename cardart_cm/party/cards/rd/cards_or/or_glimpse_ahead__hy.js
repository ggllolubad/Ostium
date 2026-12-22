'use strict';
// Glimpse Ahead, "Premonition" (repair 2026-12-21). A well-house, one lamp. She bends over a wide black basin, both hands on its rim -> in the water, right way up, she
// sees herself bending there with a foe behind her, its axe already up -> behind her in the room there is nobody, only the open door. Anchor: the water.
// Layers: well-house -> her -> basin -> the scene in the water -> ripples -> her fists on the rim.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), U = require('../parts_du2'), O = require('../parts_or2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('or_glimpse_ahead', { land: [700, 380] }), c = [716, 424], rx = 340, ry = 138; O.wellHouse(C, { L: [930, 110] });
  const o = { at: [330, 452], scale: 1.34 }, R = O.orac(C, 'oracle', { torso: 30, head: 14 }, o, { n: [378, 474], f: [520, 356] }); R.draw();
  const B = O.waterBasin(C, c, rx, ry); PV.halo(C, [c[0], c[1] - 20], 330, 0.28, '#8ad0d8');
  B.inside(() => { PV.halo(C, [c[0] + 60, c[1] - 60], 260, 0.6, '#a8e4e0'); const F = { spine: [[600, 660], [602, 580], [608, 520], [620, 478], [636, 446]], k: 0.62, face: 1, head: 10, L: [900, 260], lit: '#c8f4f0', eyes: 'wide', seed: 5, glow: 0.4, shadow: false }; const Mk = PV.cloak(C, F); W.battleAxe(C, [698, 424], [764, 332], { sd: 1, W: 52, lit: '#f8ffff' }); PV.sleeve(C, [640, 486], [700, 484], [716, 408], 0.62, { col: Mk.col, rim: Mk.rim, op: 0.95, hand: 'fist', lw: 3 });
    const o2 = { at: [826, 540], scale: 0.6 }, R2 = O.orac(C, 'oracle', { torso: 30, head: 14 }, o2, { n: [904, 536], f: [922, 506] }); R2.draw(); });
  B.ripples([[60, 20, 0.86], [60, 20, 0.56]]); K.lit(C, () => R.topN());
  return C.svg();
};
