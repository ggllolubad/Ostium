'use strict';
// Deadhead (WE, 2026-12-23). A rose walk in the blighted garden, eyes open in the hedge. A swollen bloom has grown out of a foe's shoulder -> the Hexweaver has just closed a gardener's long shears on its stalk -> the cut stalk weeps -> the bloom drops, and is grey before it lands; its petals come off.
// Close. Anchor: the closed blades on the stalk. Layers: walk -> foe with its blooms -> stalk -> shears -> her fists -> falling bloom.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), A5 = require('../parts_al5'), N = require('../parts_hxu'), G = require('../parts_wo1'), H = require('../parts_wo2'), J = require('../parts_wo5'), { hy } = K;
module.exports = () => { const C = hy.card('w_garden_deadhead', { land: [640, 300], course: 'toxin' }), lit = '#e4eca0';
  J.roseWalk(C, { v: [520, 262], F: 660, eyes: [[-1, 1.7, 2.9, 0.12, 0.6], [-1, 1.1, 3.7, 0.12, 0.6], [-1, 1.9, 4.8, 0.12, 0.5], [1, 1.8, 3.6, 0.12, -0.6], [1, 2.1, 2.7, 0.12, -0.6], [1, 1.2, 5, 0.12, -0.5]] });
  return C.svg(); void PV; void U; void A5; void N; void G; void H; void lit; };
