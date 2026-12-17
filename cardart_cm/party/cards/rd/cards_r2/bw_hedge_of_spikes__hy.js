'use strict';
// Palisade: the stakes driven in slantwise, and the foe that ran on them thrown back off the points, doubled over.
const K = require('../r2kit'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('bw_hedge_of_spikes', { land: [740, 260] });
  const P = require('../r2parts'), at = [470, 340], h = 500, rot = 5, base = P.objPt('bw_hedge_of_spikes', at, h, rot, [550, 1000]), dy = 596 - base[1], A = [at[0], at[1] + dy];
  C.raw(`<ellipse cx="${A[0]}" cy="598" rx="320" ry="24" fill="#000" opacity="0.45" filter="url(#soft2)"/>`);
  const edge = P.objPt('bw_hedge_of_spikes', A, h, rot, [1000, 420]);
  const F = hy.foe(C, 'doubled', { at: [edge[0] + 150, 610], h: 500 });
  K.obj(C, 'bw_hedge_of_spikes', { at: A, h, rot });
  hy.hit(C, [edge[0] + 6, edge[1] + 10], 110, [1, -0.3], { on: F });
  C.streaks({ from: [F.front[0] + 40, F.front[1] - 60], dir: [1, -0.2], n: 6, len: 200, spread: 80, col: C.pal[3], op: 0.5 });
  return C.svg();
};
