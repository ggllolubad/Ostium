'use strict';
// Tincture: the crock unstoppered; what rises from it is calm, its vapour climbing and folding back over the crock as a
// soft hood, a few drops beading on the lip. The stopper lies on its side.
const K = require('../r2kit'), P = require('../r2parts'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('al_tincture', { land: [560, 200] }), at = [480, 390], h = 380, M = K.meta('al_tincture'), top = [at[0] + (M.top[0] - M.w / 2) * h / M.h, at[1] - h / 2 + 10];
  const VC = C.pal[3];
  P.puffs(C, [top[0] + 6, top[1] + 6], 260, { w: 64, drift: 0.45, n: 8, col: '#e6ecd8', shade: '#7a8a6a', op: 0.95 });
  C.raw(`<ellipse cx="${at[0]}" cy="${at[1] + h * 0.5}" rx="${h * 0.55}" ry="26" fill="#000" opacity="0.4" filter="url(#soft2)"/>`);
  K.obj(C, 'al_tincture', { at, h, rot: 0 });
  // the stopper on its side by the foot
  return C.svg();
};
