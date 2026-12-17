'use strict';
// Evil Eye (hybrid, PROPOSAL MOCK-UP for Change 4): the hexweaver holds the eye charm out at arm's length on its cord,
// and the foe it is turned on feels it: hunched away, a hand up before its hood, the hex settling on it as a ring of
// marks round its head. The charm's look runs from the eye to the foe as a thin hard line.
const hy = require('../hy');
const { f } = require('../kit');
module.exports = () => {
  const C = hy.card('evil_eye', { land: [800, 250] });
  const pose = { torso: 4, head: 2, upperarm_n: -84, forearm_n: -2, hand_n: 0 };
  const R = hy.heroProbe(C, 'hexweaver', pose, { at: [300, 480], scale: 1.12, rot: 2, hide: ['pin'], hand: 'hand_n' }), hand = R.J('hand_n');
  const F = hy.foe(C, 'cower', { at: [900, 600], h: 500 });
  R.draw();
  // the charm on its cord below the fist
  const eyeAt = [hand[0] + 30, hand[1] + 70];
  C.line(`M${f(hand[0] + 10)},${f(hand[1] + 6)}L${f(eyeAt[0])},${f(eyeAt[1] - 40)}`, { w: 4, col: '#2a1a12' });
  hy.obj(C, 'evil_eye', { at: eyeAt, h: 120, rot: 6 });
  // its look: a thin hard line from the eye to the hood, and the hex settling round the head as a ring of marks
  const tgt = F.head;
  C.line(`M${f(eyeAt[0] + 40)},${f(eyeAt[1] - 6)}L${f(tgt[0] - 20)},${f(tgt[1])}`, { w: 3, col: C.pal[3], op: 0.75 });
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, p = [tgt[0] + Math.cos(a) * 92, tgt[1] - 20 + Math.sin(a) * 30];
    C.raw(`<path d="M${f(p[0] - 9)},${f(p[1] - 9)}L${f(p[0] + 9)},${f(p[1] + 9)}M${f(p[0] + 9)},${f(p[1] - 9)}L${f(p[0] - 9)},${f(p[1] + 9)}" stroke="${C.pal[3]}" stroke-width="4" opacity="0.85"/>`); }
  hy.hit(C, [tgt[0] - 10, tgt[1] + 10], 100, [1, 0], { on: F });
  return C.svg();
};
