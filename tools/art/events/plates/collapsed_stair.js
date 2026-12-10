'use strict';
// A Collapsed Stair (anywhere): the way down choked with fallen masonry and broken steps; low at one side a narrow black
// gap where someone thin might squeeze through.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props');
module.exports = () => {
  const C = plate('collapsed_stair', { room: 'ossuary', crop: { cx: 0.5, zoom: 1.3, cy: 0.5, dim: 0.5 }, light: '#c8c0b0' });
  // the stairwell walls, closing in, the stair running down away from us
  C.cel(poly([[-10, -10], [300, 200], [300, 1090], [-10, 1090]]), '#2a2622', { w: 6, hatch: 0.3 });
  C.cel(poly([[1210, -10], [900, 200], [900, 1090], [1210, 1090]]), '#24201c', { w: 6, hatch: 0.35 });
  C.raw(`<rect x="300" y="200" width="600" height="300" fill="#060504"/>`);
  for (let i = 0; i < 6; i++) { const y = 1080 - i * 70, x0 = 300 - (5 - i) * 50, x1 = 900 + (5 - i) * 50; C.cel(poly([[x0, y - 70], [x1, y - 70], [x1, y], [x0, y]]), i % 2 ? '#4a443c' : '#423c34', { w: 5, rim: [-2, -3] }); }
  // the rubble: a heap of fallen blocks, broken steps and grit, piled up to the roof
  const blk = (x, y, w, h, a, col) => C.g(`translate(${x},${y}) rotate(${a})`, C2 => C2.cel(poly([[-w / 2, -h / 2], [w / 2, -h / 2 + 6], [w / 2 - 6, h / 2], [-w / 2 + 4, h / 2 - 4]]), col, { w: 5, shadow: T.shR([10, -h]), rim: [-3, -3] }));
  const heap = [[420, 680, 220, 110, -8], [700, 660, 260, 120, 12], [560, 560, 240, 100, 4], [380, 520, 180, 90, -16], [780, 500, 200, 100, -10], [600, 420, 280, 110, 6], [460, 330, 200, 90, 18], [740, 330, 220, 90, -6], [600, 250, 300, 80, -2]];
  // the body of the fall: a dark mass of broken stone and grit banked up from the steps to the roof, the big blocks
  // lodged in it
  C.cel(smooth([[260, 760], [300, 560], [330, 330], [400, 200], [800, 200], [870, 330], [900, 560], [940, 760], [600, 790]], true, 0.4), '#2e2a24', { w: 6, hatch: 0.4 });
  for (let i = 0; i < 60; i++) { const x = 300 + C.r() * 600, y = 220 + C.r() * 540, s = 8 + C.r() * 22; C.raw(`<path d="M${f(x)},${f(y)}l${f(s)},${f(-s * 0.3)}l${f(s * 0.2)},${f(s * 0.8)}l${f(-s)},${f(s * 0.2)}Z" fill="${C.r() < 0.5 ? '#4a443a' : '#3a352e'}" stroke="${INK}" stroke-width="2"/>`); }
  heap.forEach(([x, y, w, h, a], i) => blk(x, y, w * 1.1, h * 1.1, a, ['#5a544a', '#4e483e', '#625a4e'][i % 3]));
  for (let i = 0; i < 40; i++) C.raw(`<path d="M${f(320 + C.r() * 560)},${f(620 + C.r() * 140)}l${f(8 + C.r() * 14)},${f(-4)}l${f(-2)},${f(10)}Z" fill="#6a6256" stroke="${INK}" stroke-width="1.5"/>`);
  // the gap: a narrow black slot low on the right between the heap and the wall
  C.raw(`<path d="M870,720L900,560L900,760Z" fill="#000" stroke="${INK}" stroke-width="4"/>`);
  C.haze(600, 760, 700, 140, '#a8a094', 0.3);
  C.safe('gap', 880, 680);
  return C.svg();
};
