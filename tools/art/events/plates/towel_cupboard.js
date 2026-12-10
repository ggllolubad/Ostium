'use strict';
// The Linen Store (Boiling Baths): a tall cupboard standing open, its shelves stacked with clean linen, folded and dry
// where the steam never reached; the doors swung wide, the steam of the baths curling at its threshold and stopping
// there; something dark at the very back of the lowest shelf.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props');
module.exports = () => {
  const C = plate('towel_cupboard', { room: 'baths_cistern', crop: { cx: 0.5, zoom: 1.4, cy: 0.5, dim: 0.5 }, light: '#f0e8d8' });
  C.floor(900, '#2a2420');
  const X0 = 330, X1 = 870, Y0 = 120, Y1 = 900;
  // the cupboard carcass and its dark inside
  C.cel(poly([[X0 - 30, Y0 - 40], [X1 + 30, Y0 - 40], [X1 + 30, Y1], [X0 - 30, Y1]]), '#4a3020', { w: 7, rim: [-4, -4] });
  C.raw(`<rect x="${X0}" y="${Y0}" width="${X1 - X0}" height="${Y1 - Y0 - 20}" fill="#120a06"/>`);
  C.lightPool(600, 500, 400, '#f0e4cc', 0.35);
  // the shelves and the linen stacked on them
  const shelves = [330, 530, 730];
  for (const y of shelves) C.cel(poly([[X0, y], [X1, y], [X1, y + 20], [X0, y + 20]]), '#5a3e2a', { w: 4.5 });
  const stack = (x, y, w, n, col) => { for (let i = 0; i < n; i++) { const yy = y - i * 28; C.cel(smooth([[x - w / 2, yy], [x - w / 2 + 6, yy - 24], [x + w / 2 - 6, yy - 26], [x + w / 2, yy - 2]], true, 0.3), col, { w: 3.5, hatch: 0, shadow: T.shR([x + w * 0.25, yy - 30]) });
      C.raw(`<path d="M${f(x - w / 2 + 10)},${f(yy - 12)}l${f(w - 20)},-2" stroke="#a8a090" stroke-width="2" opacity="0.7"/>`); } };
  stack(450, 330, 160, 6, '#e8e2d4'); stack(640, 330, 150, 5, '#ddd6c6'); stack(790, 330, 110, 6, '#e4ded0');
  stack(430, 530, 140, 5, '#e0dacc'); stack(600, 530, 170, 6, '#e8e2d4'); stack(780, 530, 130, 4, '#d8d2c2');
  stack(440, 730, 160, 4, '#e8e2d4'); stack(610, 730, 120, 3, '#ddd6c6');
  // something dark at the back of the lowest shelf
  C.raw(`<ellipse cx="770" cy="${shelves[2] - 40}" rx="70" ry="44" fill="#000"/><path d="M730,${shelves[2] - 20}q40,-16 80,0" stroke="#2a2018" stroke-width="4" fill="none"/>`);
  // the doors swung wide
  C.cel(poly([[X0 - 30, Y0 - 30], [X0 - 250, Y0 + 30], [X0 - 250, Y1 - 20], [X0 - 30, Y1 - 10]]), '#5a3a26', { w: 6, rim: [-3, -3], shadow: T.shR([X0 - 140, Y0]) });
  C.cel(poly([[X1 + 30, Y0 - 30], [X1 + 250, Y0 + 30], [X1 + 250, Y1 - 20], [X1 + 30, Y1 - 10]]), '#4a3020', { w: 6 });
  for (const [a, b] of [[[X0 - 220, Y0 + 80], [X0 - 60, Y0 + 40]], [[X1 + 60, Y0 + 40], [X1 + 220, Y0 + 80]]]) C.raw(`<path d="M${a[0]},${a[1]}L${b[0]},${b[1]}L${b[0]},${b[1] + 660}L${a[0]},${a[1] + 640}Z" fill="none" stroke="#2a1a10" stroke-width="5"/>`);
  // steam curling along the floor and stopping at the threshold
  C.haze(200, 950, 500, 140, '#f0ece4', 0.55); C.haze(1000, 960, 500, 140, '#f0ece4', 0.55); C.haze(600, 1000, 900, 120, '#f0ece4', 0.4);
  C.safe('linen', 600, 500);
  return C.svg();
};
