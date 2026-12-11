'use strict';
// A Drowned Chapel (Drowned Kingdom): a side chapel under the water, its candles still burning; on the altar a saint's
// reliquary (holy, so gilt is allowed) chained shut, and something knocking from inside it, the lid jolted, silt puffing.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props');
module.exports = () => {
  const C = plate('drowned_chapel', { room: 'nave', crop: { cx: 0.32, zoom: 1.5, cy: 0.45, dim: 0.55 }, light: '#a8e0d8' });
  // the chapel's back: an arched niche of stone
  T.blockWall(C, 200, 120, 1000, 900, { col: '#2e3a3a', course: 84 });
  C.raw(`<path d="M200,900L200,360Q200,120 600,110Q1000,120 1000,360L1000,900" fill="none" stroke="${INK}" stroke-width="10"/><path d="M230,900L230,370Q230,150 600,140Q970,150 970,370L970,900" fill="none" stroke="#4a5a58" stroke-width="12"/>`);
  C.floor(880, '#141c1c');
  // the altar
  T.boxAt(C, [[360, 660], [840, 660], [840, 900], [360, 900]], [40, -24], { col: '#4a5452', top: '#6a7472', side: '#2e3634', grain: false });
  C.raw(`<path d="M380,700l440,0M380,860l440,0" stroke="#2a3232" stroke-width="4"/>`);
  // the candles still burning on the altar's ends, flames standing straight up in the water
  for (const [x, h] of [[400, 120], [460, 90], [760, 100], [810, 130]]) T.candle(C, [x, 652], h, { lit: true });
  // the reliquary: a gilt house-shrine, chained shut, its lid jolted up at one corner with silt puffing out
  const R = [600, 650];
  T.boxAt(C, [[R[0] - 120, R[1] - 150], [R[0] + 110, R[1] - 150], [R[0] + 110, R[1]], [R[0] - 120, R[1]]], [36, -22], { col: '#b8903a', top: '#d4b060', side: '#7a5a20', grain: false });
  C.cel(poly([[R[0] - 132, R[1] - 150], [R[0] - 4, R[1] - 230], [R[0] + 124, R[1] - 160], [R[0] + 150, R[1] - 176], [R[0] + 30, R[1] - 254], [R[0] - 110, R[1] - 172]]), '#c8a048', { w: 6, rim: [-3, -3] });
  C.raw(`<path d="M${R[0] - 104},${R[1] - 120}l190,0l0,100l-190,0Z" fill="none" stroke="#7a5a20" stroke-width="5"/>`);
  T.chain(C, [R[0] - 150, R[1] - 40], [R[0] + 150, R[1] - 120], { sag: -10, step: 20, w: 6, col: '#3a3a38' });
  T.chain(C, [R[0] - 140, R[1] - 150], [R[0] + 140, R[1] - 10], { sag: 10, step: 20, w: 6, col: '#3a3a38' });
  C.cel(T.box([R[0], R[1] - 80], 22, 20), '#2a2a28', { w: 4 });
  // the knock: silt and bubbles puffing out from under the jolted lid
  C.haze(R[0] + 120, R[1] - 190, 200, 90, '#8a9a90', 0.5);
  for (let i = 0; i < 26; i++) { const x = 560 + C.r() * 220, y = 80 + C.r() * 400, r = 3 + C.r() * 10; C.raw(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="none" stroke="#c8f0e8" stroke-width="2" opacity="0.7"/>`); }
  // the water over everything: a blue-green cast, light from the surface in moving shafts
  C.raw(`<rect width="1200" height="1080" fill="#1a5a5a" opacity="0.28" style="mix-blend-mode:multiply"/>`);
  for (let i = 0; i < 6; i++) { const x = 150 + i * 190; C.raw(`<path d="M${x},-10L${x + 60},-10L${x + 180},1090L${x + 80},1090Z" fill="#c8f0e8" opacity="0.06"/>`); }
  C.raw(`<path d="M0,40Q150,20 300,40T600,40T900,40T1200,40" stroke="#c8f0e8" stroke-width="3" fill="none" opacity="0.4"/>`);
  C.safe('reliquary', R[0], R[1] - 120);
  return C.svg();
};
