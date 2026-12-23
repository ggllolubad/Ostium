'use strict';
// Sewn Shut (SE, 2026-12-23). A vestry of the sunken cathedral, the altar's step awash. The Duelist's glove lies there empty: somebody down here has sewn its fingers to one another with waxed cord -> small scissors have been at the first seam: two stitches are cut, their ends stand up frayed, and the forefinger springs free.
// Object, close, from above. Anchor: the first seam. Layers: altar front -> step, water -> glove -> stitches -> scissors.
const K = require('../r2kit'), X = require('../parts_sh4'), { hy } = K;
module.exports = () => { const C = hy.card('t_drowned_sewn_shut', { land: [640, 330] }); X.vestryStep(C);
  const g = X.sewnGlove(C, [340, 372], -4, 1.12), t = g.at(330, -66);
  X.path(C, X.S([[t[0] + 10, t[1] - 4], [t[0] + 160, t[1] - 60], [1010, 190], [1060, 260], [920, 320], [t[0] + 140, t[1] + 10]], true, 0.8), '#000', `opacity="0.4" transform="translate(-4,20)" ${X.lb(C, 10)}`);
  X.snips(C, [t[0] + 156, t[1] - 58], 160, 8, 168);
  return C.svg(); };
