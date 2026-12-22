'use strict';
// Open Hand (redraw 2026-12-22). A cloister's green after sunset. He lunges the whole length of himself and sets his open hand flat on the foe's breast -> the fire he has been holding runs down his arm and through the palm -> it leaves by the foe's back in one burst that tears the cloth open; the foe folds round the blow, its arms thrown forward.
// Anchor: the palm on the breast. Layers: garth -> burst behind the back -> foe -> him -> arm, hand -> glow at the palm.
const K = require('../r2kit'), PV = require('../parts_pv'), M = require('../parts_vs2'), Y = require('../parts_x2'), V = require('../parts_ve3'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('ve_open_hand', { land: [420, 330] }); V.cloisterGarth(C, {}); const lit = '#ffb468', pm = [432, 312];
  C.raw('<ellipse cx="420" cy="598" rx="150" ry="14" fill="#000" opacity="0.5" filter="url(#soft)"/>'); PV.sleeve(C, [330, 300], [232, 226], [176, 128], 0.94, { col: '#0c0807', rim: lit, op: 0.9, drop: 0, hand: 'open' });
  V.burstOut(C, [322, 330], 184, 300, { h: 58, rim: lit });
  const F = Y.foe(C, [[446, 606], [428, 506], [388, 412], [352, 326], [366, 252]], 0.94, 1, { L: [250, 330], lit, eyes: 'wide', seed: 5, head: 8, rimW: 4, glow: 0.2, shadow: false });
  F.arm([398, 368], [448, 446], [436, 520], 'open');
  const R = M.monk(C, { torso: 26, head: 2 }, { at: [722, 384], scale: 1.0, mirror: true, lit: { dx: 7, rim: '#ffc890' }, legs: { n: { a: [894, 566] }, f: { a: [616, 566] } } }, { n: { to: [454, 330], open: true, bend: 1, len: 1.42, wrist: -74, spread: 0.3, curl: 0, roll: 0.3, hand: 30 }, f: { to: [872, 330], bend: -1, len: 1 } });
  R.shadow(750, 598, 220); R.draw(); PV.halo(C, pm, 90, 0.9, '#ffb050'); R.top('n'); R.veins('n', 'fire', 1); R.heart('fire', 46, 0.7);
  return C.svg();
};
