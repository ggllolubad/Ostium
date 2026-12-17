'use strict';
// Caltrop: a foe has come on over the strewn caltrops and paid for it: it rears back with its hem caught on the points,
// dark drops falling where they bit. The caltrops lie large across the front of the card.
const K = require('../r2kit'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('bw_spiteful_guard', { land: [780, 470] });
  const F = hy.foe(C, 'recoil', { at: [820, 560], h: 520 });
  C.raw(`<ellipse cx="600" cy="600" rx="720" ry="110" fill="#000" opacity="0.45" filter="url(#soft2)"/>`);
  for (const [x, y, h, r] of [[760, 520, 150, 20], [880, 530, 130, -30], [640, 545, 140, 60], [990, 520, 110, 10]]) K.obj(C, 'bw_spiteful_guard', { at: [x, y], h, rot: r });
  for (const [x, y, h, r] of [[240, 470, 300, -12], [470, 520, 220, 40]]) K.obj(C, 'bw_spiteful_guard', { at: [x, y], h, rot: r });
  hy.hit(C, [770, 500], 100, [0.3, -1], { on: F });
  C.drops([[740, 470, 0.8], [800, 480, 0.6], [770, 440, 0.5]], '#6a0e08', { r: 9, dir: [0, 1] });
  return C.svg();
};
