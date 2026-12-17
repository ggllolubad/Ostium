'use strict';
// Bottomless Inkwell (hybrid, legendary): the accumulator's inkwell brims and runs over; the ink creeps across the
// floor in fine rivulets toward the foes' feet. The ink flows downhill and along the floor's cracks. Attuned: drawn in
// the hero's course (water by default; render_all draws the course variants through this file).
const hy = require('../hy');
const S = require('../scene2');
const E = require('../elem');
const { smooth, f } = require('../kit');
module.exports = course => {
  const C = hy.card('el_bottomless_inkwell', { land: [560, 460], course }), el = C.course, c = E.col(el);
  const rig = el === 'fire' ? 'elementalist_accumulator' : 'elementalist_accumulator_' + el;
  const R = hy.heroProbe(C, rig, { torso: 6, head: 14, upperarm_n: -20, forearm_n: 40, thigh_n: -10, shin_n: 6, thigh_f: 12 }, { at: [210, 400], scale: 0.82, hide: ['sign', 'book'] });
  // the floor: flagstones with their cracks running toward the foes
  const FL = 520;
  C.fill(`M0,${FL}L1120,${FL - 10}L1120,612L0,612Z`, '#2a2420', 0.55);
  const cracks = [[[470, 560], [600, 548], [700, 566], [820, 556], [930, 580]], [[480, 572], [560, 600], [690, 598], [760, 612]], [[470, 544], [580, 530], [680, 536], [800, 526], [880, 540]]];
  for (const cr of cracks) C.line('M' + cr.map(p => f(p[0]) + ',' + f(p[1])).join('L'), { w: 2.5, col: '#120e0c', op: 0.8 });
  const F = S.foes(C, [{ pose: 'stand', x: 760, h: 380, feet: 566 }, { pose: 'stand', x: 900, h: 410, feet: 580 }, { pose: 'cower', x: 1040, h: 380, feet: 560 }]);
  R.draw();
  // the inkwell: a squat round well of glazed stone with a wide lip, brimming, the ink over the lip and down its sides
  const W = [420, 520], ww = 74;
  C.raw('<g filter="url(#fig)">');
  C.cel(smooth([[W[0] - ww, W[1]], [W[0] - ww - 8, W[1] - 50], [W[0] - ww + 10, W[1] - 86], [W[0] + ww - 10, W[1] - 86], [W[0] + ww + 8, W[1] - 50], [W[0] + ww, W[1]]], true, 0.5), '#3a3a40', { w: 5, rough: false });
  C.cel(`M${W[0] - ww + 6},${W[1] - 88}a${ww - 6},16 0 1,0 ${2 * ww - 12},0a${ww - 6},16 0 1,0 ${-2 * ww + 12},0Z`, c.outer, { w: 4, rough: false });
  C.raw(`<ellipse cx="${W[0] - 18}" cy="${W[1] - 92}" rx="22" ry="5" fill="${c.core}" opacity="0.8"/>`);
  // the overflow: a sheet of ink over the lip, hanging down the sides in fat lobes to the floor
  const sheet = [[W[0] - ww - 4, W[1] - 90]]; for (let i = 0; i <= 8; i++) { const x = W[0] - ww + 4 + i * (2 * ww - 8) / 8, l = [30, 70, 44, 86, 56, 90, 40, 76, 34][i]; sheet.push([x, W[1] - 86 + l]); sheet.push([x + (2 * ww - 8) / 16, W[1] - 86 + l * 0.55]); }
  sheet.push([W[0] + ww + 4, W[1] - 90]);
  C.fill(smooth(sheet, true, 0.7), c.outer, 1, `stroke="${c.ink}" stroke-width="3" stroke-linejoin="round"`);
  C.raw(`<path d="M${W[0] - ww + 14},${W[1] - 80}Q${W[0]},${W[1] - 70} ${W[0] + ww - 14},${W[1] - 80}" stroke="${c.mid}" stroke-width="3" fill="none" opacity="0.8"/>`);
  C.raw('</g>');
  // the pool at its foot and the rivulets along the cracks to the feet of the foes
  C.fill(`M${W[0] - ww - 30},${W[1] + 6}C${W[0] - 40},${W[1] - 10} ${W[0] + 60},${W[1] - 6} ${W[0] + ww + 60},${W[1] + 20}C${W[0] + 40},${W[1] + 40} ${W[0] - 60},${W[1] + 36} ${W[0] - ww - 30},${W[1] + 6}Z`, c.outer, 1, `stroke="${c.ink}" stroke-width="3"`);
  for (const cr of cracks) { const d = 'M' + [[W[0] + 60, W[1] + 18]].concat(cr).map(p => f(p[0]) + ',' + f(p[1])).join('L'); C.raw(`<path d="${d}" stroke="${c.ink}" stroke-width="9" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" stroke="${c.outer}" stroke-width="5.5" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" stroke="${c.mid}" stroke-width="1.8" fill="none" opacity="0.8"/>`); }
  for (const q of F) C.raw(`<ellipse cx="${f(q.o.x - 10)}" cy="${f((q.o.feet || 610) - 2)}" rx="44" ry="7" fill="${c.outer}" stroke="${c.ink}" stroke-width="2.5"/>`);
  return C.svg();
};
module.exports.courses = true;
