'use strict';
// Open Hand (repair 2026-12-23). A cloister's green after sunset. He lunges the whole length of himself and sets his open hand flat on the foe's breast -> the fire he has been holding runs down his arm and through the palm -> it leaves by the foe's back in one burst that tears the cloth open; the foe folds round the blow, its sword arm flung back.
// Anchor: the palm on the breast. Layers: garth -> burst behind the back -> foe, sword -> him glow at the palm -> him.
const K = require('../r2kit'), PV = require('../parts_pv'), M = require('../parts_ve4'), V3 = require('../parts_ve3'), V = require('../parts_ve4a'), B = require('../parts_ve5'), C6 = require('../parts_ve6'), H = require('../parts_ve11'), Z = require('../parts_ve12'), { hy } = K;
module.exports = () => { const C = hy.card('ve_open_hand', { land: [420, 330] }); V3.cloisterGarth(C, {}); const lit = '#ffb468', pm = [440, 304];
  V.shade(C, 380, 600, 150, 14, 0.55);
  V3.burstOut(C, [322, 330], 184, 300, { h: 58, rim: lit });
  const F = B.foe(C, [392, 700], 616, 1, { bend: [20, 4, -46, -34, 14], head: 12, L: [620, 320], lit, eyes: 'wide', seed: 5, far: null });
  { const G = Z.armed(C, F, 0.86); C6.foeSword(C, G, F.sh(-1), [236, 262], [168, 172], -62, 190, 12); } V.foeArm(C, F, F.sh(1), [446, 430], [474, 512], { open: 70, flip: true }, 0.86);
  const lt = { dx: 5, rim: '#ffc890' }, R = M.monk(C, { torso: 24, head: 0 }, { at: [708, 376], scale: 0.98, mirror: true, lit: lt, legs: { n: { a: [868, 568] }, f: { a: [604, 568] } } }, { n: { to: pm, open: true, view: 'back', point: -134, spread: 0.2, curls: [0.04, 0.04, 0.06, 0.1], hand: 86, bend: 1, len: 1.14, drop: 50 }, f: { to: [850, 344], open: true, view: 'back', point: 40, bend: -1, drop: 40 } });
  R.shadow(866, 598, 90); R.shadow(608, 598, 90); PV.halo(C, pm, 120, 0.9, '#ffb050'); PV.halo(C, pm, 66, 1, '#fff0c0'); H.crisp(C, () => R.draw(), { k: 1.12, tint: [1.05, 1, 0.94] });
  R.veins('n', 'fire', 1); R.heart('fire', 40, 0.6);
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
