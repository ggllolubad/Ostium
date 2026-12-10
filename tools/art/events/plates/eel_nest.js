'use strict';
// An Eel Nest (Drowned Kingdom): the passage narrows to a pool thick with eels, knotting and turning at the surface; on
// the ledge across the pool, a glint of gold.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props');
module.exports = () => {
  const C = plate('eel_nest', { room: 'belfry', crop: { cx: 0.5, zoom: 1.5, cy: 0.42, dim: 0.5 }, light: '#a8c8c0' });
  // the narrowing passage: two walls closing in toward the far ledge
  C.cel(poly([[-10, -10], [420, 120], [460, 560], [300, 760], [-10, 1090]]), '#2a3230', { w: 6, hatch: 0.3 });
  C.cel(poly([[1210, -10], [800, 120], [760, 560], [920, 760], [1210, 1090]]), '#263030', { w: 6, hatch: 0.35 });
  // the far ledge and the glint on it
  C.cel(poly([[420, 470], [800, 470], [790, 540], [430, 540]]), '#4a524e', { w: 5 });
  C.glow(640, 466, 70, '#e8c870', 0.9);
  T.coins(C, [[620, 470], [646, 462], [664, 474], [636, 480]], 0, 4, { col: '#a88a4a', hi: '#f0d890', size: 11 });
  // the pool, black-green, filling the floor of the passage
  C.raw(`<path d="M430,540L790,540L1000,1090L200,1090Z" fill="#0c1614" stroke="${INK}" stroke-width="4"/>`);
  // the eels: dark sinuous bodies over and under one another, pale bellies turning up
  const eel = (pts, w) => { const d = smooth(pts, false, 0.7);
    C.raw(`<path d="${d}" stroke="${INK}" stroke-width="${w + 7}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#2a3226" stroke-width="${w}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#7a8a70" stroke-width="${w * 0.25}" fill="none" stroke-linecap="round" transform="translate(0 ${w * 0.25})" opacity="0.8"/><path d="${d}" stroke="#a8c0b0" stroke-width="2" fill="none" transform="translate(-2 ${-w * 0.3})" opacity="0.5"/>`); };
  for (let i = 0; i < 16; i++) { const y = 600 + i * 30 + C.r() * 20, x0 = 300 + C.r() * 200 - (y - 600) * 0.3, len = 160 + C.r() * 220, w = 12 + (y - 560) / 30;
    const pts = []; for (let k = 0; k < 6; k++) pts.push([x0 + k * len / 5, y + Math.sin(k * 1.3 + i) * (18 + w)]);
    eel(pts, w); if (C.r() < 0.6) { const e = pts[pts.length - 1]; C.raw(`<ellipse cx="${f(e[0] + 4)}" cy="${f(e[1])}" rx="${f(w * 0.9)}" ry="${f(w * 0.6)}" fill="#2a3226" stroke="${INK}" stroke-width="3"/>`); } }
  for (let i = 0; i < 20; i++) C.raw(`<path d="M${f(380 + C.r() * 440)},${f(580 + C.r() * 480)}q15,-6 30,0" stroke="#a8c8c0" stroke-width="2" fill="none" opacity="0.4"/>`);
  C.safe('gold', 640, 470);
  return C.svg();
};
