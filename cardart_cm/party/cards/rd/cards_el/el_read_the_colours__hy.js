'use strict';
// Reading Desk (repair 2026-12-22). A reading room at night, under shot: arrows thud one after another into the end of a massive oak desk, two more come over -> on the lee side he has gone down on one knee with his back to it and
// goes on reading -> out of the open book on his knee six colours light his face.
// Anchor: the desk's end (the arrows stop on it), his knee (the book lies on it). Layers: hall -> desk -> arrows -> him -> coloured light on him -> book -> his hands on it.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M = require('../parts_el2'), E = require('../parts_el3'), E4 = require('../parts_el4'), X = require('../parts_el14'), { hy, f, smooth } = K;
module.exports = (course = 'fire') => {
  const C = hy.card('el_read_the_colours', { land: [800, 320], course }), cl = M.CC[course][3], col = x => x === 'void' ? '#9a5cf0' : M.CC[x][0], cs = ['void', 'toxin', 'water', 'frost', 'lightning', 'fire'], c = E4.readingRoom(C, {}), D = E4.oakDesk(C, c, {});
  for (const [z, y, a, l] of [[2.7, 1.02, 5, 190], [2.3, 0.86, -4, 206], [2.5, 0.5, 9, 196], [2.12, 0.3, -7, 200], [2.16, 1.12, 12, 204]]) { const p = D.left(z, y); E4.arrow(C, p, a, l * 0.9, {}); }
  { const b = c.P(1.36, 1.37, 2.2); E4.openBook(C, [b[0], b[1] + 8], 0, 92, {}); E4.arrow(C, [b[0] - 34, b[1] - 30], 24, 178, {}); }
  for (const [p, a] of [[[404, 92], 6], [[250, 44], 9]]) { E4.arrow(C, p, a, 176, { stuck: false }); C.raw(`<path d="${M.taper([[p[0] - 420, p[1] - 420 * Math.tan(a / 57.3)], [p[0] - 186, p[1] - 186 * Math.tan(a / 57.3)]], 0.5, 5)}" fill="#e8e4d8" opacity="0.4"/>`); }
  const sc = 0.98, fy = 592, hip = [778, fy - 172 * sc], kn = [952, fy - 168 * sc], bk = [906, kn[1] - 34];
  const R = M.mage(C, { torso: 10, head: 16 }, { at: hip, scale: sc, course, bag: false, legs: { n: { a: [664, fy - 12], k: [770, fy - 34 * sc] }, f: { a: [946, fy - 28 * sc] } } }, { n: { to: [bk[0] - 26, bk[1] + 12], grip: 100, bend: 1 }, f: { to: [bk[0] + 104, bk[1] - 24], grip: 60, bend: 1, len: 1.15 } });
  const o = [bk[0] + 4, bk[1] - 40];
  PV.halo(C, o, 200, 0.6, '#fff0d0'); const wedge = (L = 420) => cs.forEach((x, i) => { const a0 = (-119 + i * 9.6) * Math.PI / 180, a1 = a0 + 9.6 * Math.PI / 180, k = x === course ? 1 : 0.8; C.raw(`<path d="M${f(o[0])},${f(o[1])}L${f(o[0] + Math.cos(a0) * L)},${f(o[1] + Math.sin(a0) * L)}L${f(o[0] + Math.cos(a1) * L)},${f(o[1] + Math.sin(a1) * L)}Z" fill="${col(x)}" opacity="${k}"/>`); });
  { const id = 'fa' + C.id_(); C.def(`<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${o[0]}" cy="${o[1]}" r="400"><stop offset="0.1" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient><mask id="${id}m" maskUnits="userSpaceOnUse" x="0" y="0" width="1120" height="612"><rect width="1120" height="612" fill="url(#${id})"/></mask>`); C.raw(`<g mask="url(#${id}m)" opacity="0.85">`); wedge(420); C.raw('</g>'); }
  R.shadow(800, fy, 180); X.stool14(C, [706, 466], 96, 122, { col: '#9a6c44' }); R.draw({ near: false }); X.within(C, 'M760,300H1010V470H760Z', () => E4.onFig(C, () => R.draw({ near: false }), () => wedge(), { op: 0.8, edge: [-16, -10] }), 14); R.only(['head']); R.eye();
  E4.openBook(C, bk, -8, 118, { cols: cs.map(col) }); R.top('f', ['hand']); R.top('n'); E4.onFig(C, () => R.top('n'), () => wedge(), { op: 0.35 }); R.veins('n');
  return C.svg();
};
module.exports.courses = true;
