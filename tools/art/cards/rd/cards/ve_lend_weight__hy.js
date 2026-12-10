'use strict';
// Sinker (hybrid): a cord of round lead net sinkers dropping fast, the short trail of the fall behind them; several
// round weights, not the Elementalist's single pointed plumb bob.
const hy = require('../hy');
const T = require('../scene3');
module.exports = () => {
  const C = hy.card('ve_lend_weight', { land: [600, 470] }), pal = C.pal;
  const pts = [[520, 150], [546, 262], [588, 362], [606, 464], [662, 548]];
  // the fall: streaks trailing up behind the weights, a faint after-image of the cord a little higher
  C.streaks({ from: [560, 200], dir: [0.3, 1], n: 14, len: 280, spread: 180, col: pal[3], op: 0.5 });
  C.g('translate(-18,-60)', G => { G.raw('<g opacity="0.16">'); T.sinkers(G, [470, -60], pts, { r: 54, seed: 3 }); G.raw('</g>'); });
  T.sinkers(C, [480, -20], pts, { r: 54, seed: 3 });
  return C.svg();
};
