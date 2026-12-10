'use strict';
// The Abbess's Confessional (Drowned Kingdom): a carved confessional booth, its curtain drawn on one side; behind the
// pierced grille of the other, a pale glow and the shape of a veiled head turned to listen. A coin dish on the sill.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props');
module.exports = () => {
  const C = plate('abbess_ghost', { room: 'nave', crop: { cx: 0.7, zoom: 1.5, cy: 0.42, dim: 0.45 }, light: '#d8e8e4' });
  C.floor(900, '#141a1a');
  // the booth: a tall dark wooden cabinet with a carved crest, two bays
  const X0 = 220, X1 = 1000, Y0 = 120, Y1 = 920;
  C.cel(poly([[X0, Y0 + 60], [600, Y0 - 20], [X1, Y0 + 60], [X1, Y1], [X0, Y1]]), '#2a1e16', { w: 7, shadow: T.shR([700, Y0]), rim: [-4, -4] });
  C.raw(`<path d="M${X0 + 30},${Y0 + 70}L600,${Y0 + 6}L${X1 - 30},${Y0 + 70}" stroke="#4a3624" stroke-width="10" fill="none"/>`);
  // the left bay: a curtain drawn, heavy and still
  C.cel(poly([[X0 + 40, Y0 + 110], [560, Y0 + 110], [560, Y1 - 40], [X0 + 40, Y1 - 40]]), '#3a1e1c', { w: 5, hatch: 0.3 });
  for (let i = 0; i < 6; i++) C.line(`M${X0 + 70 + i * 50},${Y0 + 120}q-8,350 4,${Y1 - Y0 - 170}`, { w: 3, col: '#140a0a', op: 0.8 });
  // the right bay: the grille, pierced in a lattice, a pale light behind it and the dim shape of a veiled head
  const G = [640, 320, 940, 620];
  C.cel(poly([[G[0] - 20, G[1] - 20], [G[2] + 20, G[1] - 20], [G[2] + 20, G[3] + 20], [G[0] - 20, G[3] + 20]]), '#3a2a1c', { w: 6 });
  C.raw(`<rect x="${G[0]}" y="${G[1]}" width="${G[2] - G[0]}" height="${G[3] - G[1]}" fill="#0a0c0c"/>`);
  C.glow((G[0] + G[2]) / 2, (G[1] + G[3]) / 2, 170, '#d8ece8', 0.55);
  const hd = [(G[0] + G[2]) / 2 + 30, (G[1] + G[3]) / 2 + 20];
  C.raw(`<path d="M${hd[0] - 70},${G[3]}C${hd[0] - 80},${hd[1] - 40} ${hd[0] - 60},${hd[1] - 120} ${hd[0]},${hd[1] - 130}C${hd[0] + 60},${hd[1] - 120} ${hd[0] + 80},${hd[1] - 40} ${hd[0] + 70},${G[3]}Z" fill="#a8c0bc" opacity="0.55"/>`);
  let lat = ''; for (let k = G[0]; k <= G[2]; k += 30) lat += `M${k},${G[1]}L${k},${G[3]}`; for (let k = G[1]; k <= G[3]; k += 30) lat += `M${G[0]},${k}L${G[2]},${k}`;
  C.raw(`<path d="${lat}" stroke="${INK}" stroke-width="9"/><path d="${lat}" stroke="#4a3624" stroke-width="5"/>`);
  for (let k = G[0] + 15; k < G[2]; k += 30) for (let j = G[1] + 15; j < G[3]; j += 30) C.raw(`<path d="M${k - 6},${j}l6,-6l6,6l-6,6Z" fill="#4a3624" stroke="${INK}" stroke-width="1.5"/>`);
  // the sill below the grille, a little dish for the price of absolution
  C.cel(poly([[G[0] - 30, G[3] + 30], [G[2] + 30, G[3] + 30], [G[2] + 40, G[3] + 56], [G[0] - 40, G[3] + 56]]), '#4a3424', { w: 5 });
  T.bowl(C, [G[0] + 90, G[3] + 26], 50, 16, { col: '#6a6e72', inner: '#2a2a2a' });
  T.coins(C, [[G[0] + 80, G[3] + 24], [G[0] + 100, G[3] + 20]], 0, 2, { size: 10 });
  // the kneeler before the right bay
  C.cel(poly([[620, 860], [960, 860], [980, 910], [600, 910]]), '#3a2a1c', { w: 5, rim: [-2, -3] });
  C.safe('grille', 790, 470);
  return C.svg();
};
