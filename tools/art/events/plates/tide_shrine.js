'use strict';
// Tide Shrine (Drowned Kingdom): a wayside shrine to a sea-saint, a worn little figure in a shell-headed niche (holy, so
// a touch of gilt is allowed on its halo); before it the offering bowl, brimming with black water; shells and candle
// stubs left round it.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props');
module.exports = () => {
  const C = plate('tide_shrine', { room: 'stair', crop: { cx: 0.5, zoom: 1.4, cy: 0.5, dim: 0.5 }, light: '#c8e0dc' });
  // the shrine's stone: a pillar with a niche, its head carved as a scallop shell
  C.cel(poly([[330, 1090], [340, 260], [860, 260], [870, 1090]]), '#4a5654', { w: 7, shadow: T.shR([700, 260]), rim: [-4, -4] });
  C.cel(`M360,300Q600,40 840,300Z`, '#5a6664', { w: 6, rim: [-4, -4] });
  for (let i = 0; i < 9; i++) { const a = Math.PI + (i + 0.5) / 9 * Math.PI; C.raw(`<path d="M600,300L${f(600 + Math.cos(a) * 220)},${f(300 + Math.sin(a) * 230)}" stroke="#2a3432" stroke-width="5"/>`); }
  C.raw(`<path d="M440,330L440,640Q440,700 600,700Q760,700 760,640L760,330Z" fill="#141c1c" stroke="${INK}" stroke-width="6"/>`);
  // the saint: a small worn figure in the niche, the face weathered smooth, a thin gilt ring behind its head
  C.raw(`<ellipse cx="600" cy="420" rx="56" ry="52" fill="none" stroke="${INK}" stroke-width="8"/><ellipse cx="600" cy="420" rx="56" ry="52" fill="none" stroke="#c8a050" stroke-width="4"/>`);
  C.cel(smooth([[540, 690], [548, 560], [570, 470], [630, 470], [652, 560], [660, 690]], true, 0.5), '#8a9290', { w: 5, shadow: T.shR([610, 470]) });
  C.cel(`M568,436a32,36 0 1,0 64,0a32,36 0 1,0 -64,0Z`, '#9aa2a0', { w: 5, shadow: T.shR([606, 400]) });
  C.raw(`<path d="M584,430q8,-4 14,0M604,430q8,-4 14,0" stroke="#4a5250" stroke-width="2.5" fill="none"/>`);
  for (let i = 0; i < 6; i++) C.raw(`<ellipse cx="${f(560 + C.r() * 80)}" cy="${f(500 + C.r() * 180)}" rx="${f(5 + C.r() * 8)}" ry="${f(3 + C.r() * 5)}" fill="#3a5a4a" opacity="0.6"/>`);
  // the ledge and the bowl brimming with black water
  C.cel(poly([[280, 740], [920, 740], [940, 790], [260, 790]]), '#5a6664', { w: 6, rim: [-3, -3] });
  const B = T.bowl(C, [600, 730], 150, 60, { col: '#6a5e52', inner: '#020404', ry: 40 });
  C.raw(`<ellipse cx="560" cy="726" rx="60" ry="10" fill="#4a6a68" opacity="0.5"/><path d="M450,736q-4,30 6,60" stroke="#020404" stroke-width="10" fill="none" stroke-linecap="round"/>`);
  // shells and candle stubs on the ledge
  for (const [x, s] of [[330, 1], [380, 0.8], [840, 0.9], [880, 1.1]]) C.raw(`<path d="M${x - 16 * s},${732}a${16 * s},${14 * s} 0 0,1 ${32 * s},0l-${16 * s},${12 * s}Z" fill="#d8ccb4" stroke="${INK}" stroke-width="3"/>`);
  T.candle(C, [790, 740], 40, { lit: false }); T.candle(C, [420, 740], 30, { lit: false });
  C.safe('bowl', 600, 730);
  return C.svg();
};
