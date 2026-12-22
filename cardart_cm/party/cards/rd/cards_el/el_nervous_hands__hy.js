'use strict';
// Guttering Candle (el-p1, 2026-12-22). A garret at night; the window has blown open. Close: a thick candle on his table, its flame the course, torn flat sideways by the
// draught -> his back to the wind, he cups one hand to the windward side of it; the other goes on turning the page.
// Layers: garret, curtain, pages -> him -> table, book -> far hand, leaf -> candle, flame -> near hand.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M = require('../parts_el2'), E = require('../parts_el3'), E4 = require('../parts_el4'), W = require('../parts_bw'), E5 = require('../parts_el5'), E6 = require('../parts_el6'), { hy, f, smooth } = K;
module.exports = (course = 'fire') => {
  const C = hy.card('el_nervous_hands', { land: [800, 330], course }), cl = M.CC[course][3]; E6.garretNight6(C, { v: [318, 250] }); const p = [770, 372], w = [p[0] + 10, p[1] - 16];
  M.light(C, course, [p[0] + 60, p[1] - 20], 420, 0.6);
  const hf = [w[0] - 118, w[1] + 60]; const m = M.mage(C, { torso: 20, head: -2 }, { at: [250, 650], scale: 1.5, course }, { f: { to: hf, open: true, spread: 0.35, curl: 0.3, wrist: -58, bend: 1, len: 1.34, hand: 50 }, n: { to: [566, 500], open: true, spread: 0.4, curl: 0.45, wrist: 10, bend: 1, len: 1.12, hand: 44 } }), dr = () => m.draw({ near: false, far: false }); PV.halo(C, [330, 330], 320, 0.4, '#0a0a10');
  m.top('f', ['mouth', 'fore', 'sleeve'], true); dr(); E4.onFig(C, dr, () => PV.halo(C, [p[0] + 40, p[1]], 620, 1, cl), { op: 0.95, edge: [-24, -8] }); 
  W.plankBench(C, 498, 640, { L: [700, 400], lit: '#f0d8b0' }); E4.openBook(C, [560, 572], 3, 178, {});
  // the leaf coming over, under his fingers
  { const q = [[562, 574], [560, 520], [580, 478], [624, 462], [672, 468], [700, 488], [664, 508], [610, 540]]; C.raw(`<path d="${smooth(q, true, 0.7)}" fill="#e4d8b8" stroke="#120c06" stroke-width="4.4"/>`); for (let i = 0; i < 5; i++) C.raw(`<path d="M${578 + i * 7},${536 - i * 13}q34,${-26 + i * 3} ${78 - i * 4},${-28 + i * 4}" stroke="#5a4a34" stroke-width="2.2" fill="none"/>`); }
  E6.stubCandle(C, p, 60, 158, course); if (course === 'water' || course === 'toxin') E6.windFlame(C, course, [[w[0] - 2, w[1]], [w[0] + 60, w[1] - 24], [w[0] + 140, w[1] - 30], [w[0] + 236, w[1] - 62]], 42); else E5.flow(C, course, [{ q: [w, [w[0] + 54, w[1] - 26], [w[0] + 130, w[1] - 30], [w[0] + 230, w[1] - 62]], W: [10, 27, 17, 3] }], { seed: 6, up: -14, k: 0.95, lively: 1.2 }); M.light(C, course, [w[0] + 60, w[1] - 20], 140, 0.6);
  if (course !== 'water' && course !== 'toxin') for (let i = 0; i < 5; i++) M.grain(C, course, [w[0] + 190 + i * 42, w[1] - 50 - i * 14 + (i % 2) * 26], 5 - i * 0.6, { dir: [1, -0.2], seed: i }); m.eye(); { const h = E.handCup(C, hf, -112, 0.9, { side: -1, course }); h.draw('far'); h.draw('near'); }
  { m.top('n', ['mouth', 'fore', 'sleeve']); const h = E6.hand6(C, m.wr_n, -14, 0.66, { course, fg: { thumb: { d: -28, b: [34, 10] }, index: { d: 0, b: [22, 20] }, middle: { d: 6, b: [24, 22] }, ring: { d: 12, b: [26, 24] }, little: { d: 20, b: [26, 24] } } }); h.draw(); m.veins('n'); }
  return C.svg();
};
module.exports.courses = true;
