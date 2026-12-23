'use strict';
// Lean In (bm-g, 2026-12-22). A wine cellar, casks down one side. The Duelist has gone into his lunge -> the billman has stepped in next to him, shoulder to shoulder, one hand flat on his shoulder blade, and gives the lunge his weight -> the rapier has gone in to the cup and out at the back; the foe's sword hand is thrown up.
// Anchor: the blade through the foe; second: the hand on the shoulder. Light: the candle in the vault, middle. Layers: cellar -> him (far side), bill upright -> foe -> duelist -> his arm and hand over the shoulder -> rapier.
const K = require('../r2kit'), BM = require('../parts_bm'), B2 = require('../parts_bm2'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), W = require('../parts_bw'), E3 = require('../parts_el3'), { hy } = K;
module.exports = () => { const C = hy.card('bm_lean_in', { land: [800, 250] }), lit = '#ffd090', L = [690, 200]; E3.wineCellar(C, {}); PV.halo(C, [660, 250], 380, 0.5, '#ffb860');
  const g0 = [738, 416], a = 2;
  const b = BM.bill(C, [112, 700], [142, 8], { side: 1, k: 1.04, hk: 1.36 }), hold = [512, 380], P = BM.man(C, { at: [262, 510], scale: 1.12, pose: { torso: 18, head: -6 }, bill: b, n: 0.62, f: hold, open: { f: 24 }, lit, dx: 5, noBill: true, el: { n: 1, f: 1 }, len: { f: 0.9 } }); P.put(); b.put(); P.over(['arm_n', 'spaulder', 'fist_n']);
  { const h = B2.backArm(C, [970, 330], [1056, 260], [1030, 140], 1.24, '#d8a468', -138); W.sword(C, [1030, 140], [900, 22], { w: 15 }); h.fist(); }
  const M = Y.foe(C, [[972, 880], [972, 700], [964, 540], [936, 376], [896, 272]], 1.24, -1, { L, lit, glow: 0.12, rimW: 5, eyes: 'wide', seed: 5, head: -8, shadow: false });
  const D = BM.duel(C, { torso: 12, head: -4, cape: -16 }, { at: [556, 590], scale: 1.12 }, { n: g0, f: [600, 470], feet: { n: [330, 760], f: [700, 780] } }, { dx: 5, lit }); D.put();
  U.rapier(C, g0, a, 150, { k: 1.2 }); BM.wound(C, [738 + 150 * Math.cos(a / 57.3), 416 + 170 * Math.sin(a / 57.3)], [1, 0.1], 1.3, { runs: [[-4, 90, 10], [10, 54, 8]] }); D.top(['hand_n']); void M; P.over(['arm_f', 'fist_f']); return C.svg(); };
