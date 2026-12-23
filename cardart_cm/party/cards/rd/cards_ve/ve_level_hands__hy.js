'use strict';
// Mason's Level. High on a cathedral still building he stands a mason's level, tall as his chest, on the raw top of the wall; its plumb line hangs dead over the notch, and beside it five drops of five courses lie in a row on the stone, all of one size.
// Anchor: the level and its lead. Layers: sky, town, cranes -> him (behind the wall) -> wall top -> level -> his hands on it -> drops, trowel.
const K = require('../r2kit'), PV = require('../parts_pv'), M = require('../parts_ve4'), V = require('../parts_ve4a'), B = require('../parts_ve5'), D = require('../parts_ve7'), { hy } = K;
module.exports = () => { const C = hy.card('ve_level_hands', { land: [560, 200] }), lit = '#fff2d0'; D.risingChurch(C, {});
  const p = [508, 112], yb = 496, w = 158, L1 = t => [p[0] - w * t, p[1] + (yb - p[1]) * t];
  const R = M.monk(C, { torso: 8, head: 10 }, { at: [246, 486], scale: 1.08, lit: { dx: 7, rim: lit } }, { f: { to: L1(0.13), grip: 112, bend: 1, drop: 36, len: 1.1 }, n: { to: L1(0.66), grip: 112, bend: 1, drop: 34 } });
  V.bright(C, 1.12, () => R.draw()); D.rawWall(C, 452, 528);
  D.masonLevel(C, p, yb, w, {}); D.masonLevel(C, p, yb, w, { part: 'line', k: 1.1 });
  V.bright(C, 1.12, () => { R.top('f', ['hand']); R.top('n', ['hand']); });
  ['fire', 'water', 'frost', 'lightning', 'toxin'].forEach((c, i) => D.courseDrop(C, [738 + i * 82, 494], 31, c, { seed: i + 3 }));
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
