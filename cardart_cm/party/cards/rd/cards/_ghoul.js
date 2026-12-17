'use strict';
// a ghoul's head knocked back: long hollow skull of a face, heavy brow, the jaw hanging loose (a module, not a card)
const { smooth, poly } = require('../kit');
const P = require('../parts');
module.exports = (C, p, a, s, pal) => P.at(C, p[0], p[1], a, s, C2 => {
  const SK = C2.lin('#a8a690', '#4a4838', 120);
  C2.cel(smooth([[-60, 60], [-50, 160], [30, 170], [60, 100]]), '#2e2c26', { w: 5 });
  C2.cel(smooth([[-86, -40], [-40, -104], [40, -100], [96, -50], [100, 0], [70, 26], [40, 20], [10, 40], [-50, 40], [-90, 10]]), SK, { shadow: smooth([[-110, 0], [110, -10], [110, 80], [-110, 80]]), w: 6 });
  C2.fill(smooth([[-60, -10], [-20, -6], [-16, 24], [-56, 26]]), 'rgba(20,10,6,0.5)'); C2.fill(smooth([[40, -14], [76, -16], [74, 14], [42, 16]]), 'rgba(20,10,6,0.5)');
  C2.cel(smooth([[-50, 30], [30, 24], [70, 74], [50, 120], [-10, 128], [-46, 90]]), SK, { w: 6, shadow: poly([[-70, 80], [80, 80], [80, 140], [-70, 140]]) });
  C2.raw(`<path d="M-44,32L30,26L50,64L-34,76Z" fill="#1e0604" stroke="#140a06" stroke-width="4"/>`);
  for (let i = 0; i < 6; i++) C2.raw(`<path d="M${-38 + i * 13},${32 - i}l4,${12 + (i % 2) * 6}l6,${-12 - (i % 2) * 6}z" fill="#d8ceb0" stroke="#140a06" stroke-width="2"/>`);
  for (let i = 0; i < 5; i++) C2.raw(`<path d="M${-28 + i * 14},${70 - i * 1.5}l5,-12l5,12z" fill="#d8ceb0" stroke="#140a06" stroke-width="2"/>`);
  C2.cel(smooth([[-70, -40], [-24, -44], [0, -30], [-20, -18], [-64, -18]]), '#2a2820', { w: 4 });
  C2.raw(`<ellipse cx="-36" cy="-14" rx="18" ry="13" fill="#0a0604"/><ellipse cx="44" cy="-20" rx="15" ry="11" fill="#0a0604"/><circle cx="-34" cy="-14" r="5" fill="#d8ff9a"/><circle cx="46" cy="-20" r="4" fill="#d8ff9a"/>`);
  C2.line('M20,-80L30,-40L14,-20', { w: 3, op: 0.7 });
  C2.cel(smooth([[-96, -30], [-50, -112], [30, -124], [96, -76], [40, -90], [-16, -86], [-60, -60]]), '#1e1c18', { w: 4 });
});
