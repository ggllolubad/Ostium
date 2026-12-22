'use strict';
// Mend the Seals (redraw 2026-12-22). Close, at the window of a writing room, first light. He has laid his own forearm on the desk: it has split along its length and the light he holds stands in the split -> with a big needle and red thread he draws it shut, stitch by stitch from the wrist end -> where it is shut a seal of red wax is pressed over it.
// Anchor: the forearm (rig's own, from its measured elbow and wrist). Layers: room, window -> him, desk -> near arm -> split, stitches, seal -> needle, thread -> far hand.
const K = require('../r2kit'), PV = require('../parts_pv'), M = require('../parts_vs2'), V = require('../parts_ve3'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('ve_mend_the_seals', { land: [620, 440] }), s = 2.2; V.scriptWindow(C, {});
  const R = M.monk(C, { torso: 16, head: 16 }, { at: [170, 760], scale: s, legs: null, lit: { dx: 7, rim: '#fff0cc' } }, { n: { to: [772, 494], open: true, bend: 1, len: 1.5, wrist: -4, curl: 0.4, spread: 0.24, roll: 0.16 }, f: { to: [742, 344], grip: 118, bend: 1, len: 1.4, roll: 0.3 } });
  R.farArm(); R.draw({ far: false, near: false }); V.slantDesk(C, 520); V.sealingThings(C, [1040, 560], 1.1); C.raw('<ellipse cx="640" cy="560" rx="230" ry="16" fill="#1a0e06" opacity="0.6" filter="url(#soft)"/>'); R.top('n', null, true);
  const P = (t, y) => { const a = R.el_n, b = R.wr_n, l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; return [a[0] + (b[0] - a[0]) * t + n[0] * y * s, a[1] + (b[1] - a[1]) * t + n[1] * y * s]; };
  const sp = V.split(C, [P(0.86, -4), P(0.7, -5), P(0.5, 0), P(0.32, -4), P(0.2, -8)], 14, { t1: 0.5, n: 5, st: 15 }), g = sp.at(0.53), pt = [g[0] + 4, g[1] - 5], la = sp.last, th = [la, [la[0] - 34, la[1] - 46], [la[0] - 8, la[1] - 112], [la[0] + 66, la[1] - 128], [736, 336]];
  V.waxSeal(C, P(0.965, -1), 36, { a: -8 }); V.line(C, th, 7, '#3a0a06'); V.line(C, th, 4.4, '#e03824');
  V.needle(C, [752, 326], pt, { w: 6.5, bow: -12 }); R.top('f', ['hand']); PV.halo(C, pt, 40, 0.8, '#fff0b0'); PV.halo(C, [410, 330], 90, 0.35, '#ffc860');
  return C.svg();
};
