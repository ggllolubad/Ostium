'use strict';
// Scourge (batch bw-b2, 2026-12-22). A small bare chapel by day, nobody in it but him. He stands bowed before the altar in the one shaft of light -> with his own hand he has swung a five-tailed scourge back over his own shoulder -> its iron knots have bitten his back plate, and blood flies from the joints behind it. His other hand rests flat on the altar's edge.
// Anchor: his raised fist. Layers: chapel -> far arm -> him -> tails over his back -> handle -> fist -> blood, sparks.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), P2 = require('../r2parts'), B4 = require('../parts_bw4'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_k_scourge', { land: [560, 240] }); B4.penitentChapel(C);
  const g = [530, 104], R = W.him(C, { torso: 24, head: 18 }, { at: [432, 378], scale: 0.86, feet: { n: [362, 562], f: [530, 558] }, lit: { dx: -7, dy: 6, rim: '#fff0c8' } }, { n: { to: g, len: 1.35, bend: -1, grip: 222 }, f: { to: [796, 354], open: true, len: 1.95, bend: 1, spread: 0.3, curl: 0.1 } });
  R.shadow(606); R.draw(); const bk = (x, y) => R.P('torso', [R.h.J.pelvis.pivot[0] + x, R.h.J.pelvis.pivot[1] + y]);
  const T = [[[400, 6], [330, 40], [330, 120], bk(-84, -196)], [[380, 0], [290, 50], [286, 150], bk(-92, -160)], [[366, -4], [252, 60], [246, 180], bk(-96, -122)], [[350, -6], [212, 70], [208, 214], bk(-96, -84)], [[340, -8], [176, 60], [140, 150], [168, 226]]];
  B4.scourge(C, g, 222, T, { len: 84 }); R.top('n', ['hand'], true);
  for (const [x, y, l, w] of [[-84, -196, 60, 6], [-90, -160, 84, 7], [-94, -122, 56, 6], [-92, -84, 66, 6]]) PV.bleed(C, [bk(x, y)[0] + 6, bk(x, y)[1] + 8], l, w, l);
  const z = bk(-100, -130); for (let i = 0; i < 12; i++) { const a = (150 + i * 13) * Math.PI / 180, l = 40 + (i * 37) % 90; P2.bloodDrop(C, [z[0] + Math.cos(a) * l, z[1] + Math.sin(a) * l * 0.9], 4 + (i % 4) * 1.6); }
  return C.svg();
};
