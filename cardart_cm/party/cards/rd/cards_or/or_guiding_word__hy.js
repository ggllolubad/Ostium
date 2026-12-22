'use strict';
// Guiding Word (or-b1 redraw, 2026-12-22). A cloister walk early in the day. The Oracle stands at the elementalist's shoulder, a speaking horn in her hand from her lips to his ear -> she says the word -> the small flame he shelters in his cupped hands leaps up tall. Anchor: the horn.
// Layers: walk -> him -> flame -> his hands -> her -> horn -> her fingers round it.
const K = require('../r2kit'), PV = require('../parts_pv'), O = require('../parts_or2'), X = require('../parts_x1'), U = require('../parts_du2'), N = require('../parts_or3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('or_guiding_word', { land: [300, 330] }); N.cloisterWalk(C);
  const E6 = require('../parts_el6'), o1 = { at: [486, 610], scale: 1.42, mirror: true, hide: ['book', 'sign', 'hand_n', 'hand_f'] }, hn = [316, 452], E = U.fit(C, 'elementalist', { torso: -6, head: 4 }, o1, { n: hn, f: [286, 440] }), fl = [240, 410]; K.lit(C, () => E.draw(), { dx: 5, dy: 5, rim: '#ffd8a0' }); const en = E.J('hand_n'), ef = E.J('hand_f'); N.LOG('gw head ' + E.bbox('head').map(Math.round) + ' hn ' + en.map(Math.round) + ' hf ' + ef.map(Math.round));
  const fg = { thumb: { d: -30, b: [16, 10] }, index: { d: -2, b: [20, 18] }, middle: { d: 3, b: [22, 20] }, ring: { d: 8, b: [24, 22] }, little: { d: 15, b: [24, 22] } };
  E6.hand6(C, [en[0] - 40, en[1] - 16], 190, 0.52, { course: 'fire', side: 1, light: 0, fg }).draw(); PV.halo(C, [fl[0], fl[1] - 60], 280, 0.6, '#ffb050'); PV.flames(C, [[0, 236, 60, 16, 0], [-22, 150, 42, -14, 1.5], [24, 168, 44, 18, 3], [-38, 92, 30, -10, 2], [40, 96, 28, 10, 4]].map(([x, L, w, s, ph]) => ({ b: [fl[0] + x, fl[1] + 24], a: -90 + x * 0.12, L, w, s, ph })), { glow: 0.7 }); E6.hand6(C, en, 176, 0.57, { course: 'fire', side: -1, light: 0, fg }).draw();
  const o = { at: [862, 604], scale: 1.42, mirror: true }, R = O.orac(C, 'oracle', { torso: 6, head: 2 }, o, { n: [664, 322], f: [760, 520] }); K.lit(C, () => R.draw({ near: false }), { dx: 5, dy: 5, rim: '#fff0c8' }); N.LOG('gw or head ' + R.bbox('head').map(Math.round) + ' fist ' + R.J('hand_n').map(Math.round));
  N.robeFall(C, o.at, o.scale, { m: -1, dy: 4, dx: -30 }); const H = N.speakHorn(C, [752, 334], [488, 284], 56, { bend: 14 }); K.lit(C, () => R.topN(), { dx: 5, dy: 5, rim: '#fff0c8' });
  return C.svg();
};
