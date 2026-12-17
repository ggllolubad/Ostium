'use strict';
// Spill the Well (hybrid): a heavy, swollen well of the attuned ink hangs over the foe; the elementalist's raised fist
// closes and the well bursts, spilling down over the doubled foe. The effect starts at the well, not at the hand.
// Water by default; render_all draws the course variants through this file too (el_spill_the_well@fire, ...).
const hy = require('../hy');
const { smooth } = require('../kit');
const E = require('../elem');
module.exports = course => {
  const C = hy.card('el_spill_the_well', { land: [820, 160], course }), el = C.course, c = E.col(el);
  const rig = el === 'fire' ? 'elementalist_accumulator' : 'elementalist_accumulator_' + el;
  const pose = { torso: 4, head: -18, upperarm_n: -40, forearm_n: 60, hand_n: 0, upperarm_f: -128, forearm_f: 50, hand_f: -10, thigh_n: -24, shin_n: 22, thigh_f: 20, shin_f: 2 };
  const R = hy.heroProbe(C, rig, pose, { at: [300, 440], scale: 1.0, hide: ['sign', 'book'], hand: 'hand_f' });
  const F = hy.foe(C, 'doubled', { at: [820, 610], h: 450 });
  R.draw();
  // the well: a heavy, swollen drop of ink hanging from a pinched neck, held up by nothing; its belly has split open
  const tp = [F.outline[11][0] * 0.6 + F.outline[10][0] * 0.4, F.outline[11][1] * 0.6 + F.outline[10][1] * 0.4], W0 = [tp[0] + 14, 104], rw = 108, rh = 76;
  const lip = [[W0[0] + rw * 0.62, W0[1] + rh * 0.58], [W0[0] + 38, W0[1] + rh * 0.62], [W0[0] + 26, W0[1] + rh * 0.86], [W0[0] + 8, W0[1] + rh * 0.7], [W0[0] - 8, W0[1] + rh * 0.9], [W0[0] - 26, W0[1] + rh * 0.66], [W0[0] - 40, W0[1] + rh * 0.82], [W0[0] - rw * 0.64, W0[1] + rh * 0.56]];
  const bag = smooth([[W0[0] - 10, W0[1] - rh - 22], [W0[0] + 12, W0[1] - rh - 22], [W0[0] + 16, W0[1] - rh + 2], [W0[0] + rw * 0.78, W0[1] - rh * 0.5], [W0[0] + rw * 1.04, W0[1] + 8], ...lip, [W0[0] - rw * 1.04, W0[1] + 6], [W0[0] - rw * 0.76, W0[1] - rh * 0.52], [W0[0] - 16, W0[1] - rh + 2]], true, 0.72);
  C.raw('<g filter="url(#fig)">');
  C.fill(bag, c.outer, 1, `stroke="${c.ink}" stroke-width="5" stroke-linejoin="round"`);
  C.fill(smooth([[W0[0] + rw * 0.1, W0[1] - rh * 0.4], [W0[0] + rw * 0.9, W0[1] - rh * 0.1], [W0[0] + rw * 0.8, W0[1] + rh * 0.5], [W0[0] + 10, W0[1] + rh * 0.62], [W0[0] + rw * 0.3, W0[1] + rh * 0.1]], true, 0.8), c.ink, 0.35);
  C.fill(smooth([[W0[0] - rw * 0.82, W0[1] - rh * 0.05], [W0[0] - rw * 0.55, W0[1] - rh * 0.62], [W0[0] - rw * 0.2, W0[1] - rh * 0.72], [W0[0] - rw * 0.5, W0[1] - rh * 0.3], [W0[0] - rw * 0.66, W0[1] + rh * 0.2]], true, 0.8), c.mid, 0.8);
  C.raw(`<ellipse cx="${W0[0] - rw * 0.46}" cy="${W0[1] - rh * 0.4}" rx="15" ry="9" fill="${c.hot}" opacity="0.9" transform="rotate(-38 ${W0[0] - rw * 0.46} ${W0[1] - rh * 0.4})"/>`);
  // the torn lip, dark inside, and the strain lines running up from the split
  C.raw(`<path d="M${lip.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join('L')}" fill="none" stroke="${c.ink}" stroke-width="7" stroke-linejoin="round"/>`);
  for (const [x0, x1] of [[-30, -46], [6, 4], [34, 54]]) C.line(`M${W0[0] + x0},${W0[1] + rh * 0.66}Q${W0[0] + (x0 + x1) / 2 + 8},${W0[1] + rh * 0.3} ${W0[0] + x1},${W0[1]}`, { w: 2.5, col: c.ink, op: 0.6 });
  C.raw('</g>');
  // the spill, out of the split belly and down onto the foe's bent back (its hood clear to the left), and where it lands
  const src = [W0[0], W0[1] + rh * 0.78], land = [tp[0] + 6, tp[1] + 8];
  hy.stream(C, el, [src, [src[0] + 2, src[1] + 50], [land[0] + 4, (src[1] + land[1]) / 2 + 30], land], 74, { source: src });
  C.drops([[src[0] - 46, src[1] + 40, 0.9], [src[0] + 50, src[1] + 24, 0.7], [src[0] - 30, src[1] + 96, 0.6], [src[0] + 40, src[1] + 84, 0.8], [src[0] - 58, src[1] + 6, 0.6]], c.mid, { r: 9, dir: [0, 1] });
  hy.hit(C, land, 110, [0, 1], { on: F });
  return C.svg();
};
module.exports.courses = true;
