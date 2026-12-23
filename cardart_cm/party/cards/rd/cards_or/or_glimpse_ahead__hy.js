'use strict';
// Premonition (or_glimpse_ahead; OR, 2026-12-23). A well-house, one lamp. She bends over a wide black basin, both hands on its rim -> in the water, right way up, she sees herself bending there with a foe behind her, its axe already up -> behind her in the room there is nobody, only the open door. Anchor: the water.
// Layers: well-house -> her far arm, her -> basin -> the scene in the water -> ripples -> both hands again, fingers over the rim.
const { K, PV, Q, O, hy, foe, clip } = require('../parts_orr');
const HL = require('../parts_sh1').halo;
module.exports = () => {
  const C = hy.card('or_glimpse_ahead', { land: [700, 380] }), c = [716, 424], rx = 340, ry = 138; O.wellHouse(C, { L: [930, 110] });
  const lt = { dx: -4, dy: 5, rim: '#ffe0a8' }, R = Q.seer(C, { at: [322, 470], scale: 1.36, torso: 30, head: 12, lit: lt }, { n: { to: [404, 484], hand: 'flat', abs: 40, dir: [-0.6, 1] }, f: { to: [694, 296], hand: 'flat', abs: 40, e: [556, 216] } }); R.draw();
  const B = O.waterBasin(C, c, rx, ry); PV.halo(C, [c[0], c[1] - 20], 330, 0.28, '#8ad0d8');
  B.inside(() => { PV.halo(C, [c[0] + 60, c[1] - 60], 260, 0.6, '#a8e4e0'); const F = foe(C, [606, 640], 0.6, 1, { L: [900, 260], lit: '#c8f4f0', head: 10, glow: 0.4, shadow: false, near: { el: [92, -262], wr: [104, -170], hand: 'open' } }); F.axe([-128, -340], [-124, -424], -84, 96, 1, 72, 70);
    Q.seer(C, { at: [850, 530], scale: 0.62, torso: 28, head: 12, lit: { dx: -4, dy: 3, rim: '#c8f4f0' } }, { n: { to: [925, 520], hand: 'flat' }, f: { to: [960, 500], hand: 'flat' } }).draw(); });
  B.ripples([[60, 20, 0.86], [60, 20, 0.56]]); lt.dx = -1.6; lt.dy = 1.8; HL(C, 0, () => { clip(C, 'M606,120H900V420H606Z', () => R.wrap(() => R.arm('f'))); clip(C, 'M180,372L300,350L380,372L480,440V560H180Z', () => R.wrap(() => R.arm('n'))); });
  return C.svg();
};
