'use strict';
// Brass Gauge (el-p1, 2026-12-22). A boiler cellar. A great riveted boiler stands there with a round brass gauge as wide as his chest bolted to it. He leans in
// and raps the bezel with his knuckles -> the needle has swung right over to its end, and the course is alive behind the glass.
// Layers: cellar -> boiler -> gauge -> him -> near fist.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M = require('../parts_el2'), E4 = require('../parts_el4'), E5 = require('../parts_el5'), { hy, f, smooth } = K;
module.exports = (course = 'fire') => {
  const C = hy.card('el_brass_gauge', { land: [740, 270], course }), cl = M.CC[course][3], B = E5.boilerCellar(C, { bx: 800, by: 570 }), c = [742, 258], R = 134;
  A.tube(C, [[c[0] + 20, c[1] + 150], [c[0] + 24, 480], [c[0] + 70, 520], [c[0] + 150, 522]], 30, 28, { col: '#a4782c', dark: '#2c1c06', lite: '#f4dc98', w: 4 }); E5.bigGauge(C, c, R, course); M.light(C, course, c, 460, 0.4);
  const s = 1.2, hit = [c[0] - R * 1.22, c[1] + 58], m = M.mage(C, { torso: 20, head: -4 }, { at: [310, 456], scale: s, course }, { n: { to: [hit[0] - 14, hit[1]], grip: 96, bend: 1, len: 1.24 }, f: { to: [430, 420], grip: 60, bend: 1, len: 1 } });
  const dr = () => m.draw({ near: false }); dr(); E4.onFig(C, dr, () => PV.halo(C, c, 520, 1, cl), { op: 0.95, edge: [-20, -4] }); m.top('f', ['hand']); m.eye(); m.top('n'); m.veins('n');
  // the rap
  for (const [a, l, w] of [[-150, 44, 6], [-116, 34, 5], [150, 40, 5], [116, 30, 4]]) { const t = a / 57.3, p = [hit[0] + 4 + Math.cos(t) * 40, hit[1] + Math.sin(t) * 40]; C.raw(`<path d="M${p.map(f)}L${f(p[0] + Math.cos(t) * l)},${f(p[1] + Math.sin(t) * l)}" stroke="#fff4d8" stroke-width="${w}" stroke-linecap="round" opacity="0.75"/>`); }
  return C.svg();
};
module.exports.courses = true;
