'use strict';
// Found Wanting (hybrid, legendary): the hooded executioner holds up a small brass scale toward a badly wounded foe,
// the blade already drawn in the other hand; in one pan a single drop of the foe's blood outweighs the other. The heavy
// pan is down; the scale hangs from his fingers.
const hy = require('../hy');
const S = require('../scene2');
module.exports = () => {
  const C = hy.card('du_found_wanting', { land: [640, 260] });
  const RIG = 'duelist_executioner', O = { at: [300, 410], scale: 0.9 };
  let pose = { torso: 4, head: 8, thigh_n: -20, shin_n: 16, thigh_f: 24, shin_f: 4, upperarm_n: -20, forearm_n: 30, hand_n: 30, hand_f: -40, cape: -20 };
  pose = S.ik(C, RIG, pose, O, 'f', [560, 190]);
  const R = hy.heroProbe(C, RIG, pose, Object.assign({ hide: ['dagger'] }, O));
  const F = hy.foe(C, 'kneel', { at: [860, 610], h: 470 });
  // its wounds: gashes across the hood and body, blood run down
  for (const [p, l, a] of [[F.chest, 60, -34], [[F.chest[0] + 34, F.chest[1] + 70], 44, -28], [[F.head[0] + 22, F.head[1] + 40], 30, -40]]) {
    C.raw(`<g transform="rotate(${a} ${p[0]} ${p[1]})"><path d="M${p[0] - 28},${p[1]}q28,-6 56,0" stroke="#140604" stroke-width="8" stroke-linecap="round" fill="none"/><path d="M${p[0] - 28},${p[1]}q28,-6 56,0" stroke="#a8160e" stroke-width="4" stroke-linecap="round" fill="none"/></g><path d="M${p[0] + 18},${p[1] - 8}c-2,${l * 0.4} 3,${l * 0.6} 0,${l}" stroke="#a8160e" stroke-width="3" fill="none"/><circle cx="${p[0] + 18}" cy="${p[1] - 8 + l + 2}" r="3.5" fill="#a8160e"/>`); }
  R.draw();
  // the scale from his fingers: the near pan down under one drop of blood, the other up and empty
  const ring = R.most('hand_f', [0.3, -1]), B = S.balance(C, [ring[0] + 4, ring[1] + 10], 1.15, 18);
  C.drops([[B.R[0], B.R[1] - 10, 1.1]], '#a8160e', { r: 10, dir: [0, 1] });
  return C.svg();
};
