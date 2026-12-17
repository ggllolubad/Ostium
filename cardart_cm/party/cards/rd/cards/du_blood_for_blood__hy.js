'use strict';
// Blood for Blood (hybrid, legendary): the bloodletter turns a foe's blow on the blade's edge, and the foe's own swing
// draws the steel across its wrist; a thin line of blood follows the blade. The foe's arm is still moving forward and
// down; the blood trails behind the cut.
const hy = require('../hy');
const S = require('../scene2');
module.exports = () => {
  const C = hy.card('du_blood_for_blood', { land: [600, 250] });
  const pose = { torso: 10, head: -16, upperarm_n: -74, forearm_n: -10, hand_n: -16, upperarm_f: 0, forearm_f: -10, thigh_n: -50, shin_n: 50, thigh_f: 36, shin_f: 4, cape: -40 };
  const R = hy.heroProbe(C, 'duelist_bloodletter', pose, { at: [280, 440], scale: 0.86, hide: ['dagger'], hand: 'hand_n', weapon: 'rapier' });
  const hand = R.J('hand_n'), tip = R.tip('rapier'), cut = S.lerp(hand, tip, 0.7);
  // the foe's chop coming down onto the angled blade: its wrist on the edge
  const F = hy.foeAt(C, 'chop', 'hand', [cut[0] + 6, cut[1] - 8], { h: 480, feet: 610 });
  R.draw();
  // the arm's travel (forward and down toward her) and the blood trailing back along it from the wrist
  const el = F.elbow, w = F.hand, back = S.unit(w, el);
  for (let i = 0; i < 6; i++) { const p = [w[0] + back[0] * (16 + i * 18) + i * 2, w[1] + back[1] * (16 + i * 18) - i * 3]; C.drops([[p[0], p[1], 1 - i * 0.12]], '#a8160e', { r: 8, dir: [-back[0], -back[1]] }); }
  C.raw(`<path d="M${w[0] - 10},${w[1] - 4}l22,10" stroke="#140604" stroke-width="7" stroke-linecap="round"/><path d="M${w[0] - 10},${w[1] - 4}l22,10" stroke="#c01c10" stroke-width="3.5" stroke-linecap="round"/>`);
  const bl = S.unit(hand, tip); C.line(`M${cut[0] - bl[0] * 8},${cut[1] - bl[1] * 8}L${cut[0] + bl[0] * 60},${cut[1] + bl[1] * 60}`, { w: 3, col: '#c01c10', op: 0.9 });
  return C.svg();
};
