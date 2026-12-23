'use strict';
// Sewn Shut (SE, 2026-12-23). A vestry of the sunken cathedral, the altar's step awash. The Duelist's glove lies there empty: somebody down here has sewn its fingers to one another with waxed cord -> small scissors have been at the first seam: two stitches are cut, their ends stand up frayed, and the forefinger springs free.
// Object, close, from above. Anchor: the first seam. Layers: altar front -> step, water -> glove -> stitches -> scissors.
const K = require('../r2kit'), X = require('../parts_sh4'), { hy } = K;
module.exports = () => { const C = hy.card('t_drowned_sewn_shut', { land: [640, 330] }); X.vestryStep(C);
  const g = X.sewnGlove(C, [336, 362], -3, 1.12), t = g.at(330, -66);
  const V = [t[0] + 196, t[1] - 22], a = 178, q = (x, y) => [V[0] + x, V[1] + y]; C.raw(`<g opacity="0.55" transform="translate(-6,17)" ${X.lb(C, 6)}>`); X.line(C, [q(-120, 4), q(0, 0), q(110, 0)], 16, '#000'); for (const y of [-34, 30]) X.el(C, q(150, y)[0], q(150, y)[1], 42, 28, 'none', 1, X.sk('#000', 15)); C.raw('</g>');
  X.snips(C, V, a, 8, 138, { k: 0.92 });
  return C.svg(); };
