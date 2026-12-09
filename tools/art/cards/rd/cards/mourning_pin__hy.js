'use strict';
// Mourning Pin (hybrid): the hexweaver draws a long black mourning pin from her hood, pricks her thumb on it and drives
// it into a foe's cloak. A pin, and her own blood on it: a drop of blood on the pin's point.
const hy = require('../hy');
const S = require('../scene2');
const { capsule, f } = require('../kit');
module.exports = () => {
  const C = hy.card('mourning_pin', { land: [620, 300] });
  const RIG = 'hexweaver', O = { at: [300, 430], scale: 0.9, hide: ['handbell', 'staff', 'pin', 'poppet'] };
  const F = hy.foe(C, 'stand', { at: [760, 610], h: 480 });
  const target = [F.chest[0] - 30, F.chest[1] - 10];
  let pose = { torso: 14, head: 6, thigh_n: -40, shin_n: 40, thigh_f: 30, shin_f: 4 };
  pose = S.ik(C, RIG, pose, O, 'n', [target[0] - 120, target[1] + 20]);
  const R = hy.heroProbe(C, RIG, pose, O);
  R.draw();
  // the pin: a long black shaft with a jet bead, from her fist into the cloak; her blood beaded at the point
  const h = R.J('hand_n'), u = S.unit(h, target), tip = [target[0] + u[0] * 10, target[1] + u[1] * 10];
  C.raw('<g filter="url(#fig)">');
  C.cel(capsule([h[0] - u[0] * 30, h[1] - u[1] * 30], tip, 4, 2), '#16121a', { w: 3, rough: false });
  C.raw(`<circle cx="${f(h[0] - u[0] * 36)}" cy="${f(h[1] - u[1] * 36)}" r="11" fill="#1a1620" stroke="#06040a" stroke-width="3"/><circle cx="${f(h[0] - u[0] * 39)}" cy="${f(h[1] - u[1] * 39)}" r="4" fill="#8a7aa8"/>`);
  C.raw('</g>');
  // the cloak pinched where the pin goes in, and her blood run along the shaft to the point
  C.raw(`<path d="M${f(tip[0] - 14)},${f(tip[1] - 16)}q10,14 0,30 M${f(tip[0] + 10)},${f(tip[1] - 18)}q-8,16 2,32" stroke="${C.pal[3]}" stroke-width="2.5" fill="none" opacity="0.7"/>`);
  const p0 = S.lerp(h, tip, 0.3), p1 = S.lerp(h, tip, 0.85);
  C.line(`M${f(p0[0])},${f(p0[1])}L${f(p1[0])},${f(p1[1])}`, { w: 3, col: '#a8160e' });
  C.drops([[p1[0] + 2, p1[1] + 10, 1]], '#a8160e', { r: 9, dir: [0, 1] });
  C.raw(`<circle cx="${f(h[0] + 4)}" cy="${f(h[1] - 10)}" r="5" fill="#a8160e" stroke="#140604" stroke-width="2"/>`);
  return C.svg();
};
