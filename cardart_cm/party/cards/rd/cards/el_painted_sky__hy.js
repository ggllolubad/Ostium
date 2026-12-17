'use strict';
// The Painted Sky (hybrid, legendary): the prismatic raises both hands and the sky over the field breaks into bands of
// colour that rain down on the foes, each foe stained a different hue. The bands fall straight down like rain; each foe
// is lit by its own colour. Attuned: the field takes the hero's course.
const hy = require('../hy');
const S = require('../scene2');
const E = require('../elem');
const { f } = require('../kit');
module.exports = course => {
  const C = hy.card('el_painted_sky', { land: [700, 120], course }), el = C.course;
  const rig = el === 'fire' ? 'elementalist_prismatic' : 'elementalist_prismatic_' + el;
  const RIG = rig, O = { at: [210, 430], scale: 0.84, hide: ['sign', 'book'] };
  let pose = { torso: -8, head: -24, thigh_n: -16, shin_n: 10, thigh_f: 18, shin_f: 2 };
  pose = S.ik(C, RIG, pose, O, 'n', [390, 150]);
  pose = S.ik(C, RIG, pose, O, 'f', [330, 200], { u: [-160, 160] });
  const R = hy.heroProbe(C, RIG, pose, O);
  const hues = ['fire', 'frost', 'toxin', 'void', 'lightning'].filter(e => e !== el).slice(0, 3);
  const xs = [560, 760, 960];
  // the bands of colour coming down out of the sky, straight down in rain-lines over each foe
  hues.forEach((h, i) => { const c = E.col(h), x = xs[i];
    C.raw(`<rect x="${x - 80}" y="0" width="160" height="420" fill="${c.outer}" opacity="0.28" filter="url(#soft)"/>`);
    for (let k = 0; k < 12; k++) { const xx = x - 70 + ((k * 37) % 140), y0 = (k * 53) % 120, y1 = y0 + 90 + (k % 3) * 40; C.raw(`<path d="M${xx},${y0}L${xx},${y1}" stroke="${c.ink}" stroke-width="7" stroke-linecap="round"/><path d="M${xx},${y0}L${xx},${y1}" stroke="${c.mid}" stroke-width="3.5" stroke-linecap="round"/>`); } });
  const F = S.foes(C, xs.map((x, i) => ({ pose: ['cower', 'stand', 'recoil'][i], x, h: 400 + (i % 2) * 20 })));
  F.forEach((q, i) => { hy.E.cling(C, hues[i], q); S.glow(C, [q.top[0], q.top[1] + 40], 110, E.col(hues[i]).mid, 0.4); });
  R.draw();
  return C.svg();
};
module.exports.courses = true;
