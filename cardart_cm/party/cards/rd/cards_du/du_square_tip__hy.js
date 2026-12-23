'use strict';
// Square Tip (batch du-H, 2026-12-22; second staging). The steps of a courthouse after rain. The great sword has no point: he drives it, both fists on the hilt, straight at the foe's round shield -> the broad end goes clean through and leaves a hole as square as itself -> the square of wood it knocked out flies on ahead of it -> the foe is thrown back off its balance.
// Anchor: the square end past the shield. Layers: front, steps -> foe -> blade's far part, plug -> shield -> blade's near part -> him.
const K = require('../r2kit'), U = require('../parts_du2'), Y = require('../parts_x2'), H = require('../parts_du8'), D9 = require('../parts_du9'), { hy } = K;
module.exports = () => { const C = hy.card('du_square_tip', { land: [760, 280] }), L = [420, 80], lit = '#e8f0f4'; D9.courtFront9(C, { door: -290 });
  const M = Y.foe(C, [[930, 640], [944, 560], [966, 470], [982, 386], [992, 334]], 0.9, -1, { L, lit, eyes: 'wide', glow: 0.3, rimW: 4.6, head: -16, seed: 6, wind: 0.2 }); M.cleaver([1012, 404], [1078, 376], [1088, 288], -84, 1, 1.1); M.arm([962, 412], [870, 466], [718, 400], 'fist');
  const g = [406, 282], a = 1, k = 1.12, L1 = 432, w = 29; D9.heading9(C, g, a, L1, { k, w, part: 'blade' }); D9.plug9(C, [890, 248], 31, 24);
  const c = [650, 296]; D9.punchedShield9(C, c, 92, 154, { h: [0, -9], hw: 30, hh: 47, t: 18 }); H.clipLeft(C, c[0] + 27, () => D9.heading9(C, g, a, L1, { k, w, part: 'blade' })); H.chips(C, [770, 340], 40, 110, 5, { spread: 34, k: 0.9 });
  const o = { at: [210, 400], scale: 0.98, rot: 2, hide: ['rapier', 'dagger'] }; U.feetShadow(C, [78, 380], 606);
  const R = U.fit(C, 'duelist', { torso: 24, head: -8, cape: 52, sash: 40 }, o, { f: g, n: H.rearOf(g, a, k), feet: { n: [374, 572], f: [60, 574] }, heel: { f: 28 } });
  H.twoHand(C, R, { dx: 6, dy: 4, rim: '#eef4f8' }, () => D9.heading9(C, g, a, L1, { k, part: 'hilt' })); return C.svg(); };
