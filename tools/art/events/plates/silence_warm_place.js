'use strict';
// The Warm Place (White Silence): flat snow under a dark sky, and in it one bare oval of dark earth the size of a
// sleeping body, a faint vapour rising off it. No tracks lead to it or away.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props');
module.exports = () => {
  const C = plate('silence_warm_place', { room: 'silence_tundra', crop: { cx: 0.3, zoom: 1.2, cy: 0.5, dim: 0.75 }, light: '#e8e8e4' });
  T.darkSky(C, 560, { col: '#0a0c10', op: 0.85 });
  T.snowGround(C, 520, { col: '#c4c6ca' });
  // the snow falls off toward the horizon, smooth and unmarked
  const sg = 'sg' + C.id_(); C.def(`<linearGradient id="${sg}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a1c22" stop-opacity="0.55"/><stop offset="1" stop-color="#1a1c22" stop-opacity="0"/></linearGradient>`);
  C.raw(`<rect x="0" y="520" width="1200" height="260" fill="url(#${sg})"/>`);
  // the oval of bare earth, low and off centre, its edge of thawed snow
  const O = [700, 790];
  C.raw(`<ellipse cx="${O[0]}" cy="${O[1]}" rx="236" ry="74" fill="#9aa0a6" stroke="${INK}" stroke-width="4"/>`);
  C.cel(smooth([[O[0] - 210, O[1]], [O[0] - 150, O[1] - 48], [O[0] + 40, O[1] - 62], [O[0] + 200, O[1] - 30], [O[0] + 214, O[1] + 10], [O[0] + 120, O[1] + 52], [O[0] - 100, O[1] + 54]], true, 0.7), '#2a221c', { w: 5, hatch: 0.3 });
  for (let i = 0; i < 22; i++) C.raw(`<ellipse cx="${f(O[0] - 170 + C.r() * 340)}" cy="${f(O[1] - 40 + C.r() * 80)}" rx="${f(4 + C.r() * 10)}" ry="${f(2 + C.r() * 5)}" fill="${C.r() < 0.5 ? '#141010' : '#4a3e30'}" opacity="0.8"/>`);
  // a slight hollow in the earth, the shape of a body lying on its side
  C.raw(`<path d="M${O[0] - 150},${O[1] + 6}C${O[0] - 120},${O[1] - 30} ${O[0] - 60},${O[1] - 34} ${O[0] - 20},${O[1] - 16}C${O[0] + 40},${O[1] - 30} ${O[0] + 140},${O[1] - 20} ${O[0] + 160},${O[1] + 4}C${O[0] + 100},${O[1] + 30} ${O[0] - 100},${O[1] + 34} ${O[0] - 150},${O[1] + 6}Z" fill="#141010" opacity="0.5"/>`);
  // a faint warmth on the snow round it and the vapour rising
  C.lightPool(O[0], O[1], 300, '#c8a880', 0.18);
  for (let i = 0; i < 5; i++) T.smoke(C, [O[0] - 140 + i * 70, O[1] - 20], 260 + i * 20, { col: '#e8e4dc', op: 0.32, w: 4 });
  C.haze(O[0], O[1] - 120, 460, 220, '#e8e4dc', 0.25);
  C.safe('oval', O[0], O[1]);
  return C.svg();
};
