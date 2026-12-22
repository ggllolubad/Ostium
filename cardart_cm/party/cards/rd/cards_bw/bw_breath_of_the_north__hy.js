'use strict';
// North Wind (batch bw-b1, 2026-12-22). A ledge high on a mountain, moonlit. From the crag at the left he leans back and blows a horn as long as he is tall -> what comes out of its bell is the north wind: great curling gusts thick with snow -> they go over three armed things on the ledge below and bend them back like reeds,
// cloaks streaming, rime on every side of them that faces it. Anchor: the bell. Layers: sky, ranges, ledge -> far gust -> foes, rime -> near gusts between them -> him -> horn -> hands on it -> snow.
const K = require('../r2kit'), P = require('../r2parts'), PV = require('../parts_pv'), W = require('../parts_bw'), Y = require('../parts_x2'), B = require('../parts_bw3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_breath_of_the_north', { land: [760, 330], course: 'frost' }), L = [600, 150], lit = '#dcf0fc'; P.inkDefs(C); B.mountainLedge(C);
  const F = (s, k, o, fn) => { const M = Y.foe(C, s, k, -1, Object.assign({ L, lit, eyes: 'slit', glow: 0.14, rimW: 3.6, wind: 0.9 }, o)); fn(M); return M; }, sway = (x, y, k, b) => [[x, y], [x + 4 * b, y - 82 * k], [x + 24 * b, y - 176 * k], [x + 62 * b, y - 252 * k], [x + 92 * b, y - 284 * k]];
  const PT = hh => [[hh[0], hh[1]], [hh[0] + 76, hh[1] + 50], [hh[0] + 160, hh[1] + 86], [hh[0] + 246, hh[1] + 116], [hh[0] + 312, hh[1] + 122]];
  const o = { at: [176, 268], scale: 0.68, feet: { n: [110, 434], f: [244, 434] } }, R = W.him(C, { torso: -10, head: -14 }, o, { n: { to: [302, 132], len: 1.4, bend: 1, grip: 112 }, f: { to: [352, 158], len: 1.5, bend: 1, grip: 112 } }), h = R.P('head', [R.h.J.head.pivot[0] + 60, R.h.J.head.pivot[1] - 34]), pts = PT(h), bell = pts[4];
  B.gust(C, [[bell[0], bell[1] - 26], [610, 168], [690, 118], [780, 118], [850, 104]], 14, 28, { R: 38, s: -1, seed: 5, op: 0.9 });
  F(sway(966, 574, 0.5, 0.8), 0.5, { seed: 6, head: -8 }, M => { M.arm([1000, 446], [952, 424], [930, 372], 'open', true); M.axe([1024, 446], [1064, 470], [1096, 424], -58, 66, 44, 1, 50); W.crust(C, [[928, 560], [938, 506], [956, 458]], 8, { seed: 4 }); });
  B.gust(C, [[bell[0], bell[1] + 6], [600, 262], [730, 228], [880, 250], [990, 220]], 18, 42, { R: 52, s: 1, seed: 8, op: 0.94 });
  F(sway(802, 572, 0.57, 0.9), 0.57, { seed: 9, head: -6 }, M => { M.arm([838, 424], [784, 398], [796, 340], 'open', true); M.cleaver([850, 440], [884, 490], [926, 462], -20, 1, 1.1); W.crust(C, [[756, 556], [768, 490], [790, 436]], 9, { seed: 7 }); });
  B.gust(C, [[bell[0] + 4, bell[1] + 38], [620, 296], [700, 370], [790, 470], [900, 512]], 12, 28, { R: 36, s: -1, seed: 12 });
  F(sway(622, 574, 0.64, 1), 0.64, { seed: 12, head: 2, eyes: 'wide' }, M => { M.sword([662, 402], [594, 436], [566, 496], 84, 88, 10); M.arm([680, 396], [622, 352], [656, 296], 'open', true); });
  R.shadow(476); R.draw({ near: false }); B.greatHorn(C, pts, 8, 35, 72); R.top('f', ['hand'], true); R.top('n', ['upper', 'fore', 'hand'], true); P.snow(C, 36);
  return C.svg();
};
