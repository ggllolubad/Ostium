'use strict';
// Guiding Word (OR, 2026-12-23). A cloister walk early in the day. The Oracle stands at the elementalist's shoulder, one hand on his back, a speaking horn in the other from her lips to his ear -> she says the word -> the small flame he shelters in his cupped hands leaps up tall.
// Anchor: the horn. Layers: walk -> flame -> him, his hands -> her far arm on his back -> her -> horn -> her fist round it.
const { K, PV, N, Q, hy } = require('../parts_orr'), M = require('../parts_el2');
const HL = require('../parts_sh1').halo;
module.exports = () => {
  const C = hy.card('or_guiding_word', { land: [300, 330] }); N.cloisterWalk(C);
  const fl = [292, 428], E6 = require('../parts_el6'), m = M.mage(C, { torso: 0, head: 2 }, { at: [500, 606], scale: 1.3, mirror: true, course: 'fire', bag: false, lit: { dx: 5, dy: 5, rim: '#ffd8a0', solid: 1 } }, { n: { to: [392, 462], open: true }, f: { to: [366, 436], open: true } });
  const fg = { thumb: { d: -30, b: [16, 10] }, index: { d: -2, b: [20, 18] }, middle: { d: 3, b: [22, 20] }, ring: { d: 8, b: [24, 22] }, little: { d: 15, b: [24, 22] } };
  E6.hand6(C, [m.wr_f[0] + 4, m.wr_f[1]], 184, 0.5, { course: 'fire', side: 1, light: 0, fg }).draw(); m.top('f', ['mouth', 'fore', 'sleeve']); m.draw({ far: false, near: false });
  PV.halo(C, [fl[0], fl[1] - 60], 280, 0.6, '#ffb050'); PV.flames(C, [[0, 236, 60, 16, 0], [-22, 150, 42, -14, 1.5], [24, 168, 44, 18, 3], [-38, 92, 30, -10, 2], [40, 96, 28, 10, 4]].map(([x, L, w, s, ph]) => ({ b: [fl[0] + x, fl[1] + 18], a: -90 + x * 0.12, L, w, s, ph })), { glow: 0.7 });
  E6.hand6(C, [m.wr_n[0] + 4, m.wr_n[1]], 176, 0.56, { course: 'fire', side: -1, light: 0, fg }).draw(); m.top('n', ['mouth', 'fore', 'sleeve']);
  const a = [752, 334], b = [500, 282], g = [650, 312], R = Q.seer(C, { at: [862, 604], scale: 1.42, mirror: true, torso: 6, head: 2, lit: { dx: 5, dy: 5, rim: '#fff0c8' } }, { n: { to: g, hand: 'fist', abs: -82 }, f: { to: [586, 420], hand: 'flat', dir: [0, 1] } });
  HL(C, 0, () => R.draw({ mid: () => N.speakHorn(C, a, b, 54, { bend: 14 }) }));
  return C.svg();
};
