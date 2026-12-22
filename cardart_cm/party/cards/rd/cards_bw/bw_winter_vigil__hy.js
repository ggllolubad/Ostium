'use strict';
// Winter Vigil (batch bw-b2, 2026-12-22, second go). By a snowed road at blue dusk stands a small boarded shrine on a stone foot, a carved saint in its niche. Three candles burn on its step, warm on the stone and the snow -> he is down on one knee in full armour a few paces off, head bowed, hands on the raised knee, and has been there so long that snow has settled along his back and helm.
// Anchor: the saint in the niche. Drawn facing right, then flipped. Layers: dusk, hills, snow -> shrine -> him, snow on him -> candles on the step -> snow.
const K = require('../r2kit'), P2 = require('../r2parts'), PV = require('../parts_pv'), W = require('../parts_bw'), B = require('../parts_bw3'), B4 = require('../parts_bw4'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_winter_vigil', { land: [660, 420] }); P2.inkDefs(C); B4.wayside(C, { L: [820, 500] }); const S = B4.boxShrine(C, [852, 556]);
  const pose = { torso: 20, head: 22 }, o = { at: [300, 420], scale: 0.88, feet: { n: [140, 560], f: [398, 564] }, lit: { dx: -8, dy: 3, rim: '#ffc880' } }, R0 = W.him(C, pose, o, {}), kn = R0.J('shin_f');
  const R = W.him(C, pose, o, { n: { to: [kn[0] - 22, kn[1] - 36], len: 1.25, bend: 1, open: true, spread: 0.2, curl: 0.5 }, f: { to: [kn[0] + 2, kn[1] - 30], len: 1.3, bend: 1, open: true, spread: 0.2, curl: 0.5 } });
  C.raw('<ellipse cx="290" cy="600" rx="240" ry="16" fill="#0c1a30" opacity="0.55" filter="url(#soft)"/>'); R.draw();
  for (const [bn, d] of [['torso', 17], ['head', 14]]) W.settle(C, () => R.only([bn]), d, { seed: d }); W.settle(C, () => R.top('n', ['upper']), 12, { seed: 5 }); W.settle(C, () => R.only(['foot_n', 'shin_n']), 10, { seed: 7 });
  for (const [x, h, w, sd] of [[-150, 66, 17, 5], [0, 46, 18, 7], [148, 56, 17, 9]]) { const q = S.Q(x, -30); B4.thickCandle(C, q, h, w, sd); }
  B.footSnow(C, [[-20, 604], [120, 598], [300, 606], [470, 612]], 18, { seed: 5 }); P2.snow(C, 56); PV.flipCard(C); return C.svg();
};
