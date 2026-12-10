'use strict';
// The Listening Stone (White Silence): a lone standing stone on the snow with a great ear carved into its face; nothing
// else, no tracks, the silence complete.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props');
module.exports = () => {
  const C = plate('listening_stone', { room: 'silence_tundra', crop: { cx: 0.1, zoom: 1.3, cy: 0.45, dim: 0.8 }, light: '#f0f0ee' });
  T.snowGround(C, 700, { col: '#d0d2d6' });
  const S = [560, 920];
  C.shadowAt(S[0] + 80, S[1] + 6, 240, 28, 0.5);
  // the stone: tall, rough, leaning a little, lichen at its foot
  const stone = smooth([[S[0] - 170, S[1]], [S[0] - 190, S[1] - 300], [S[0] - 150, S[1] - 640], [S[0] - 40, S[1] - 760], [S[0] + 90, S[1] - 740], [S[0] + 170, S[1] - 560], [S[0] + 190, S[1] - 200], [S[0] + 170, S[1]]], true, 0.5);
  C.cel(stone, '#6a6a66', { w: 7, shadow: T.shR([S[0] + 40, S[1] - 760]), rim: [-5, -4], rimCol: '#ffffff', rimW: 9, hatch: 0.2 });
  for (let i = 0; i < 14; i++) C.raw(`<ellipse cx="${f(S[0] - 150 + C.r() * 320)}" cy="${f(S[1] - 20 - C.r() * 200)}" rx="${f(8 + C.r() * 18)}" ry="${f(5 + C.r() * 10)}" fill="#5a6a4a" opacity="0.6"/>`);
  // the carved ear: the outer rim, the inner fold, the dark of the canal, cut deep into the face
  const E = [S[0], S[1] - 440];
  const outer = smooth([[E[0] - 40, E[1] - 190], [E[0] + 60, E[1] - 200], [E[0] + 110, E[1] - 110], [E[0] + 100, E[1] + 10], [E[0] + 50, E[1] + 110], [E[0] + 10, E[1] + 200], [E[0] - 50, E[1] + 190], [E[0] - 60, E[1] + 120], [E[0] - 10, E[1] + 80], [E[0] + 30, E[1] - 20], [E[0] + 10, E[1] - 110], [E[0] - 60, E[1] - 120], [E[0] - 90, E[1] - 140]], true, 0.6);
  C.cel(outer, '#7a7a74', { w: 6, shadow: smooth([[E[0] + 20, E[1] - 200], [E[0] + 120, E[1] - 100], [E[0] + 60, E[1] + 200], [E[0] + 10, E[1] + 100]], true, 0.6), rim: [-3, -3], rimCol: '#ffffff' });
  C.raw(`<path d="M${E[0] - 30},${E[1] - 90}C${E[0] + 40},${E[1] - 110} ${E[0] + 70},${E[1] - 40} ${E[0] + 40},${E[1] + 30}" stroke="${INK}" stroke-width="8" fill="none"/><path d="M${E[0] - 40},${E[1] - 20}q30,-10 40,20q-10,30 -40,26Z" fill="#141412" stroke="${INK}" stroke-width="4"/>`);
  C.raw(`<path d="M${E[0] - 26},${E[1] - 84}C${E[0] + 40},${E[1] - 100} ${E[0] + 62},${E[1] - 40} ${E[0] + 36},${E[1] + 26}" stroke="#a8a8a2" stroke-width="3" fill="none" transform="translate(-4 -4)"/>`);
  // snow along the stone's top and shoulders
  C.raw(`<path d="M${S[0] - 140},${S[1] - 650}Q${S[0] - 40},${S[1] - 780} ${S[0] + 90},${S[1] - 744}" stroke="#f4f4f2" stroke-width="16" fill="none" stroke-linecap="round"/>`);
  C.safe('ear', E[0], E[1]);
  return C.svg();
};
