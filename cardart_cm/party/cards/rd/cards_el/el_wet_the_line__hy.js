'use strict';
// Kettle (EF, 2026-12-23). WATER only. The kitchen of an almshouse, morning. Over the open hearth hangs a copper kettle as big as a pony; hauling on the chain at its spout he has tipped it -> scalding water pours from the spout and runs across the tiles over the feet of three foes, steaming.
// Drawn with him and the hearth at the left, turned over at the end. Anchor: the kettle. Layers: kitchen, fire -> hood -> foes -> flood -> kettle -> water -> him -> chain, hands -> steam.
const X = require('../parts_el12'), { E9, K, A, PV, M, E6, hy, G, lerp, smooth, foe10, him7 } = X;
module.exports = () => {
  const course = 'water', C = hy.card('el_wet_the_line', { land: [640, 520], course }), cl = '#cfeaf4', c = X.almsKitchen(C); c.fire(); c.hood();
  const hk = c.P(-1.75, 2.0, 3.3), KT = X.kettle12(C, [hk[0] + 6, hk[1] + 236], 92, 24, hk);
  const sp = KT.spout, land = c.P(-0.35, 0, 2.9);
  const put = [[0.75, 3.3, 5, 'sword'], [1.65, 3.0, 7, 'axe'], [2.55, 3.35, 9, 'cleaver']], Fs = [];
  for (const [x, z, sd, w] of put) { X.feet(C, c, x, z); const up = { arm: [[74, -234], [140, -262], [152, -350]] }; Fs.push(foe10(C, c, [x, z], { L: [500, 480], lit: '#d8ecf4', glow: 0.3, bend: [0, 2, 12, 28, 36], dy: [0, 0, 4, 10, 14], face: -1, head: -8, eyes: 'wide', seed: sd, back: w === 'sword' ? { ...up, sword: [-70, 140, 11] } : { ...up, axe: [-70, 88, 62, -1, 60] }, far: { sh: [0, -236], el: [-76, sd === 7 ? -262 : -176], wr: [-104, sd === 7 ? -340 : -100], hand: 'open' } })); }
  Fs.forEach(F => F.eyes());
  KT.draw();
  return C.svg();
};
