'use strict';
// Clamour. Action map: the bulwark raises the handbell high in his fist and swings it -> it rings (dry-brush arcs going
// out from its mouth) -> in the dark round him every foe's eyes turn to him (Taunt). The bell is the card's own painted
// object, its handle in his fist; hero and bell share the scene light.
const K = require('../r2kit'), P = require('../r2parts'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('bw_draw_their_eyes', { land: [520, 280] });
  K.eyes(C, [[110, 150, 0.8, 0.7], [180, 430, 1.3, 1], [960, 140, 0.8, 0.7], [1020, 330, 1.2, 0.9], [940, 480, 1.5, 1], [800, 520, 1, 0.8], [320, 90, 0.6, 0.5], [760, 100, 0.55, 0.5]]);
  const pose = { upperarm_n: -100, forearm_n: 50, hand_n: 0, torso: -4, head: 8, upperarm_f: 0, forearm_f: 0 };
  const R = hy.heroProbe(C, 'bulwark', pose, { at: [430, 430], scale: 0.78, hide: ['mace'], hand: 'hand_n' });
  const fist = R.most('hand_n', [0.5, -1]), grip = [652, 178], a = -69, s = 0.2;
  const mouth = P.pinAt(grip, fist, a, s, [150, 950]);
  // the peal: broken dry-brush arcs out from the bell's mouth
  for (const [r, op, w] of [[110, 0.85, 11], [170, 0.6, 8], [235, 0.42, 6], [300, 0.28, 5]]) for (let k = 0; k < 4; k++) { const a0 = -0.4 + k * 0.9 + C.r() * 0.3, a1 = a0 + 0.55 + C.r() * 0.25, pts = [];
    for (let i = 0; i <= 8; i++) { const t = a0 + (a1 - a0) * i / 8; pts.push([mouth[0] + Math.cos(t) * r, mouth[1] + Math.sin(t) * r * 0.85]); }
    P.dry(C, pts, w, C.pal[3], { dry: 0.9, op, bristles: 4, body: false }); }
  K.lit(C, () => { R.draw(); P.pin(C, 'bw_draw_their_eyes', grip, fist, a, s); });
  return C.svg();
};
