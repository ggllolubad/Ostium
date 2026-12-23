'use strict';
// North Wind (batch bw-b1, 2026-12-22). A ledge high on a mountain, moonlit. From the crag at the left he leans back and blows a horn as long as he is tall -> what comes out of its bell is the north wind: a fan of thin hard streaks with the snow driven along them -> they go over three armed things on the ledge below and bend them back like reeds,
// cloaks streaming, rime on every side of them that faces it. Anchor: the bell. Layers: sky, ranges, ledge -> far gust -> foes, rime -> near gusts between them -> him -> horn -> hands on it -> snow.
const K = require('../r2kit'), V = require('../parts_lvb'), F2 = require('../parts_fix2'), OE = require('../parts_grip'), P = require('../r2parts'), PV = require('../parts_pv'), W = require('../parts_bw'), Y = require('../parts_x2'), B = require('../parts_bw3'), B4 = require('../parts_bw4'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_breath_of_the_north', { land: [760, 330], course: 'frost' }), L = [600, 150], lit = '#dcf0fc'; P.inkDefs(C); B.mountainLedge(C); { const i = C.body.findIndex(s => typeof s === 'string' && /^<path d="M480(\.0)?,350/.test(s)); if (i < 0) throw Error('no peak'); C.body.splice(i, 5); }   // one near peak had a hard outline: a sail
 
  const F = (s, k, o, fn) => { const M = Y.foe(C, s, k, -1, Object.assign({ L, lit, eyes: 'slit', glow: 0.14, rimW: 3.6, wind: 0.9 }, o)); fn(M); return M; }, sway = (x, y, k, b) => [[x, y], [x + 4 * b, y - 82 * k], [x + 24 * b, y - 176 * k], [x + 62 * b, y - 252 * k], [x + 92 * b, y - 284 * k]];
  const PT = hh => [[hh[0], hh[1]], [hh[0] + 90, hh[1] + 34], [hh[0] + 166, hh[1] + 62], [hh[0] + 252, hh[1] + 86], [hh[0] + 334, hh[1] + 98]];
  const gn = [292, 150], gf = [366, 172]; const o = { at: [176, 268], scale: 0.68, feet: { n: [110, 434], f: [244, 434] } }, R = W.him(C, { torso: -10, head: -14 }, o, { n: { to: gn, len: 1.4, bend: 1 }, f: { to: gf, len: 1.32, bend: 1 } }), h = R.P('head', [R.h.J.head.pivot[0] + 30, R.h.J.head.pivot[1] + 10]), pts = PT(h), bell = pts[4];
  B4.blast(C, bell, 24, 30, 760, { n: 460, seed: 5, op: 1 });
  F(sway(966, 574, 0.5, 0.8), 0.5, { seed: 6, head: -8 }, M => { M.arm([1000, 448], [994, 400], [1018, 350], 'open', true); M.sword([1024, 446], [1062, 462], [1078, 504], 76, 64, 7.5); W.crust(C, [[928, 560], [938, 506], [956, 458]], 8, { seed: 4 }); });
  F(sway(802, 572, 0.57, 0.9), 0.57, { seed: 9, head: -6 }, M => { M.arm([842, 426], [836, 368], [882, 324], 'open', true); M.cleaver([850, 440], [900, 476], [868, 510], 98, -1, 1.1); W.crust(C, [[756, 556], [768, 490], [790, 436]], 9, { seed: 7 }); });
  F(sway(622, 574, 0.64, 1), 0.64, { seed: 12, head: 2, eyes: 'wide' }, M => { M.sword([662, 402], [594, 436], [566, 496], 84, 88, 10); M.arm([680, 396], [622, 352], [656, 296], 'open', true); });
  B4.blast(C, bell, 26, 27, 720, { n: 60, seed: 11, op: 0.8, haze: 0 });
  R.shadow(476); V.whole(C, { rim: lit }, () => F2.noFists(C, R, () => R.draw())); B.greatHorn(C, pts, 8, 35, 72); V.still(C, () => F2.noFists(C, R, () => R.top('n', null, true))); OE.overEdge(C, [gn[0] + 5, gn[1] - 22], -72, 0.76); OE.overEdge(C, [gf[0] + 5, gf[1] - 22], -74, 0.76); P.snow(C, 36);
  return C.svg();
};
