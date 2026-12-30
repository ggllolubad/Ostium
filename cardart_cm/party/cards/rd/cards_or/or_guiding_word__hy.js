'use strict';
// Guiding Word (OR, 2026-12-23). A cloister walk early in the day. The Oracle stands at the elementalist's shoulder, one hand on his back, a speaking horn in the other from her lips to his ear -> she says the word -> the small flame he shelters in his cupped hands leaps up tall.
// Anchor: the horn. Layers: walk -> flame -> him, his hands -> her far arm on his back -> her -> horn -> her fist round it.
const OZ = require('../parts_orz'), D3 = require('../parts_du3'), VZ = require('../parts_vez'), { K, PV, N, Q, hy, clip, line, INK } = require('../parts_orr'), M = require('../parts_el2');
const HL = require('../parts_sh1').halo;
module.exports = () => {
  const C = hy.card('or_guiding_word', { land: [300, 330] }); const c = OZ.cloisterWalk2(C);
  // where the ribs come down on the right-hand wall: a half column, its base and capital, under every springing
  for (const z of [7.7, 6.0, 4.3, 2.6]) { c.box(2.1, 2.3, 0, 0.18, z - 0.15, z + 0.15, '#b0a88c', { w: 2.4 }); c.rod([2.21, 0.18, z], [2.21, 1.96, z], 0.17, '#c0b494', { w: 3 }); c.box(2.08, 2.3, 1.94, 2.02, z - 0.13, z + 0.13, '#c8bc9c', { w: 2.4 }); c.box(2.0, 2.3, 2.02, 2.22, z - 0.18, z + 0.18, '#c8bc9c', { w: 3 }); }
  const fl = [258, 474]; PV.halo(C, [fl[0], fl[1] - 60], 280, 0.6, '#ffb050'); const E6 = require('../parts_el6'), m = M.mage(C, { torso: 0, head: 2 }, { at: [500, 606], scale: 1.3, mirror: true, course: 'fire', bag: false, lit: { dx: 7, dy: 4, rim: '#ffb862', solid: 1 } }, { n: { to: [424, 436], open: true }, f: { to: [398, 408], open: true } });
  const fg = { thumb: { d: -30, b: [16, 10] }, index: { d: -2, b: [20, 18] }, middle: { d: 3, b: [22, 20] }, ring: { d: 8, b: [24, 22] }, little: { d: 15, b: [24, 22] } };
  E6.hand6(C, [m.wr_f[0] + 4, m.wr_f[1]], 184, 0.43, { course: 'fire', side: 1, light: 0, fg }).draw(); m.top('f', ['mouth', 'fore', 'sleeve']); m.draw({ far: false, near: false });
  D3.brazier(C, [fl[0], fl[1] + 30], 58, 48, 720);
  PV.flames(C, [[0, 236, 60, 16, 0], [-22, 150, 42, -14, 1.5], [24, 168, 44, 18, 3], [-38, 92, 30, -10, 2], [40, 96, 28, 10, 4]].map(([x, L, w, s, ph]) => ({ b: [fl[0] + x, fl[1] + 18], a: -90 + x * 0.12, L, w, s, ph })), { glow: 0 });
  const an = Math.atan2(m.wr_n[1] - m.el_n[1], m.wr_n[0] - m.el_n[0]), da = an * 57.2958; E6.hand6(C, [m.wr_n[0] - Math.cos(an) * 12, m.wr_n[1] - Math.sin(an) * 12], da > 0 ? da - (da - 176) * 0.25 : -184 - (-184 - da) * 0.75, 0.47, { course: 'fire', side: -1, light: 0, fg }).draw(); m.top('n', ['mouth', 'fore', 'sleeve']);
  const a = [752, 334], b = [500, 282], g = [668, 304], R = Q.seer(C, { at: [862, 604], scale: 1.42, mirror: true, torso: 6, head: 2, lit: { dx: 5, dy: 5, rim: '#fff0c8' } }, { n: { to: g, hand: 'fist', abs: -106 }, f: { to: [574, 338], hand: 'cup', abs: 200, dir: [0, 1] } });
  // his far hand carries the bell from below, thumb up over it; the near fist closes round the tube: fingers over the front, their ends gone over its top edge
  const top = [[560, 262], [620, 284], [650, 290], [672, 295], [694, 302], [740, 316]], cl = `M${top.map(p => p.map(v => v.toFixed(1)).join(',')).join('L')}L1200,316V700H400V262Z`;
  void cl; const kn = 'M400,330L640,330L650,317L668,313L684,316L700,324L712,336L1200,340V700H400Z';
  HL(C, 0, () => R.wrap(() => { R.arm('f'); R.body(); N.speakHorn(C, a, b, 54, { bend: 14 }); VZ.digit(C, [[613, 346], [609, 324], [601, 309]], 8.8, 6.6, { col: '#b4a48c', ink: 3 }); C.raw('<path d="M603,343C606,334 618,334 622,343L624,356L600,356Z" fill="#ab9b84"/>'); VZ.digit(C, [[656, 352], [637, 338], [629, 323]], 8.4, 6.6, { col: '#b4a48c', ink: 3 }); clip(C, kn, () => R.arm('n')); // the near hand from the knuckles down; then its fingers, across the front and over the tube's top edge, and the thumb against it from below
     for (const q of [[[696, 326], [697, 312], [692, 300]], [[682, 321], [682, 307], [677, 295]], [[667, 319], [667, 304], [662, 290]], [[653, 321], [652, 304], [647, 287]]]) VZ.digit(C, q, 8.2, 6.8, { col: '#b4a48c', ink: 3, nail: false }); }));
  return C.svg();
};
