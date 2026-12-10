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
  C.raw(`<path d="M430,540L790,540L1120,1090L80,1090Z" fill="#0c1614" stroke="${INK}" stroke-width="4"/>`);
  // the eels: dark sinuous bodies over and under one another, pale bellies turning up
  const eel = (pts, w) => { const P = require('../plate'); const L = [], R = [];
    for (let i = 0; i < pts.length; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(d[0], d[1]) || 1, n = [-d[1] / l, d[0] / l], ww = w / 2 * (i === 0 ? 0.25 : 1 - 0.15 * (i / pts.length));
      L.push([pts[i][0] + n[0] * ww, pts[i][1] + n[1] * ww]); R.push([pts[i][0] - n[0] * ww, pts[i][1] - n[1] * ww]); }
    C.cel(smooth([...L, ...R.slice().reverse()], true, 0.7), '#1c2620', { w: 5, hatch: 0, tone: 0.25, rim: [-2, -4], rimCol: '#9ab8a8', rimW: 5, shadow: smooth([...pts, ...R.slice().reverse()], true, 0.7) });
    C.raw(`<path d="${smooth(pts.slice(1), false, 0.7)}" stroke="#7a8a60" stroke-width="${f(w * 0.12)}" fill="none" opacity="0.5" transform="translate(0 ${f(w * 0.28)})"/>`); };
  // few but big: long thick bodies in S-curves, crossing over and under, heads lifted, tails trailing into the dark
  const bodies = [[[260, 1060], [420, 960], [380, 860], [520, 780], [640, 820], [700, 760]], [[980, 1060], [820, 980], [880, 880], [760, 820], [660, 700], [580, 640]],
    [[460, 1080], [560, 990], [700, 1000], [800, 920], [900, 960]], [[300, 900], [420, 860], [520, 900], [600, 860], [560, 760], [480, 700]], [[880, 800], [780, 740], [720, 660], [640, 600]]];
  bodies.forEach((pts, i) => { const w = 48 - i * 4; eel(pts, w); const e = pts[pts.length - 1], q = pts[pts.length - 2], a = Math.atan2(e[1] - q[1], e[0] - q[0]) * 180 / Math.PI;
    C.raw(`<g transform="translate(${e[0]},${e[1]}) rotate(${f(a)})"><path d="M-10,${-w * 0.45}C${w * 0.5},${-w * 0.55} ${w * 0.9},${-w * 0.2} ${w},0C${w * 0.85},${w * 0.25} ${w * 0.4},${w * 0.45} -10,${w * 0.45}Z" fill="#1c2620" stroke="${INK}" stroke-width="5"/><path d="M${w * 0.3},${w * 0.1}l${w * 0.6},-2" stroke="${INK}" stroke-width="3"/></g>`); });
  for (let i = 0; i < 20; i++) C.raw(`<path d="M${f(380 + C.r() * 440)},${f(580 + C.r() * 480)}q15,-6 30,0" stroke="#a8c8c0" stroke-width="2" fill="none" opacity="0.4"/>`);
  C.safe('gold', 640, 470);
  return C.svg();
};
