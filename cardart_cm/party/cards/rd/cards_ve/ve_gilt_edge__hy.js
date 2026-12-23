'use strict';
// Gilt Edge. Before the shelves of a church treasury he holds a thick shut book out on his palm and lets its gilded edge run off his thumb: light races along the gold, and the Elementalist's eyes catch it.
// Anchor: the book. Layers: shelves -> the Elementalist -> him, far palm -> book -> near hand, thumb on the edge.
const K = require('../r2kit'), PV = require('../parts_pv'), E2 = require('../parts_el2'), M = require('../parts_ve4'), V = require('../parts_ve4a'), C6 = require('../parts_ve6'), { hy, f, INK } = K;
module.exports = () => { const C = hy.card('ve_gilt_edge', { land: [520, 400] }); C6.plateVault(C, {}); const lit = '#ffdc90';
  const G = E2.mage(C, { torso: 4, head: 6 }, { at: [150, 596], scale: 1.3, course: 'fire', lit: { dx: -7, rim: lit, solid: 1 } }, { n: { to: [292, 470], open: true, hand: 31, spread: 0.24, wrist: -34, bend: 1 } });
  V.bright(C, 1.15, () => G.draw(), [1.06, 1, 0.9]); if (G.eye) G.eye();
  const R = M.monk(C, { torso: 4, head: 8 }, { at: [962, 604], scale: 1.3, mirror: true, lit: { dx: 7, rim: lit } }, { n: { to: [778, 318], open: true, view: 'back', point: 196, flip: true, thumb: [-1.0, 0.3], curls: [0.12, 0.14, 0.18, 0.24], spread: 0.06, bend: 1, drop: 40 }, f: { to: [606, 482], flat: true, point: 182, cup: 0.1, bend: 1, len: 1.2 } });
  V.bright(C, 1.12, () => R.draw(), [1.05, 1, 0.92]);
  const B = C6.giltBook(C, [586, 412], 440, 96, -3, {}); void B;
  V.bright(C, 1.12, () => R.top('n'), [1.05, 1, 0.92]);
  return C.svg(); };
