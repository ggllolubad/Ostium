'use strict';
// Grave Goods (Hollow Barrow): a side tomb never opened, its low stone door sealed with old clay and a lead seal, frost
// in its cracks; through a chink at the top a glimpse of what the cold has kept: a pot, a sword hilt, a cup.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props');
module.exports = () => {
  const C = plate('grave_goods', { room: 'barrow_tomb', crop: { cx: 0.5, zoom: 1.4, cy: 0.5, dim: 0.5 }, light: '#c8d4d0' });
  T.blockWall(C, -10, -10, 1210, 920, { col: '#34322c', course: 88 });
  C.floor(900, '#14120e');
  // the side tomb: a low lintelled opening with its door slab sealed in place
  C.cel(poly([[300, 300], [900, 290], [906, 370], [296, 380]]), '#5a5850', { w: 7, rim: [-3, -4] });
  for (const [x0, x1] of [[300, 380], [820, 900]]) C.cel(poly([[x0, 370], [x1, 370], [x1, 910], [x0, 910]]), '#4e4c44', { w: 6, shadow: T.shR([x1 - 20, 370]) });
  C.cel(poly([[380, 400], [820, 396], [820, 900], [380, 900]]), '#5a584e', { w: 6, hatch: 0.25 });
  // a chink along the top of the slab, and through it the grave goods glimpsed in the dark
  C.raw(`<path d="M400,372L800,368L800,396L400,400Z" fill="#000" stroke="${INK}" stroke-width="3"/>`);
  C.raw(`<path d="M460,396q20,-26 40,0M560,396l6,-24l10,0l6,24M680,396q10,-20 30,-20q20,0 26,20" fill="#6a5a40" stroke="#2a2018" stroke-width="2.5"/>`);
  // the seal: old clay smeared along the joins, a lead seal pressed into it, frost in the cracks
  C.raw(`<path d="M380,400L820,396M380,400L380,900M820,396L820,900" stroke="#7a6a50" stroke-width="16" stroke-linecap="round"/>`);
  for (let i = 0; i < 30; i++) C.raw(`<path d="M${f(380 + C.r() * 440)},${f(400 + C.r() * 500)}l${f((C.r() - 0.5) * 30)},${f(10 + C.r() * 20)}" stroke="#e8f0f4" stroke-width="2" opacity="0.6"/>`);
  C.cel(`M560,600a46,46 0 1,0 92,0a46,46 0 1,0 -92,0Z`, '#6e7074', { w: 6, rim: [-3, -3] });
  C.raw(`<circle cx="606" cy="600" r="28" fill="none" stroke="#34363a" stroke-width="3.5"/><path d="M590,600q16,-20 32,0q-16,20 -32,0Z" fill="none" stroke="#34363a" stroke-width="3"/>`);
  T.chain(C, [400, 600], [560, 600], { sag: 30, step: 20, w: 5, col: '#5a5450' }); T.chain(C, [652, 600], [800, 600], { sag: 30, step: 20, w: 5, col: '#5a5450' });
  // a dish of old offerings left on the floor before it, long dry
  T.bowl(C, [300, 980], 70, 24, { col: '#6a5a48', inner: '#2a2018' });
  C.safe('seal', 606, 600);
  return C.svg();
};
