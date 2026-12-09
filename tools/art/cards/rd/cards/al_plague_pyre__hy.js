'use strict';
// The Plague Pyre (hybrid, legendary): a line of sick foes, green fumes rising off them; where the fumes are thickest
// they catch in small blue tongues of flame. The flame starts on the foes themselves, not from a thrown pot; its light
// falls on the fumes. The plaguewright, beak mask on, watches from the side.
const hy = require('../hy');
const S = require('../scene2');
module.exports = () => {
  const C = hy.card('al_plague_pyre', { land: [760, 230] });
  const pose = { torso: 2, head: 4, upperarm_n: 20, forearm_n: -30, upperarm_f: 10, forearm_f: -20, thigh_n: -8, shin_n: 6, thigh_f: 8, shin_f: 2 };
  const R = hy.heroProbe(C, 'alchemist_plaguewright', pose, { at: [190, 420], scale: 0.9 });
  R.draw();
  const F = S.foes(C, [{ pose: 'doubled', x: 500, h: 400 }, { pose: 'stand', x: 720, h: 470 }, { pose: 'cower', x: 940, h: 440 }]);
  // the fumes off each sick body, thickest over the middle; blue flame standing on them where they are thickest
  F.forEach((q, i) => { S.fume(C, [q.top[0] + 10, q.top[1] + 10], { h: 260, w: 76, col: '#b0cc58', op: 0.62, seed: i + 1, drift: 24 });
    for (let k = 0; k < 3; k++) { const x0 = q.top[0] - 30 + k * 30, y0 = q.top[1] - 10; C.raw(`<path d="M${x0},${y0}c-14,-30 18,-46 4,-80 c-10,-26 14,-40 10,-64" stroke="#c8dc70" stroke-width="3" fill="none" opacity="0.6" stroke-linecap="round"/>`); } });
  for (const [q, spots] of [[F[0], [[0.75, 64, 110]]], [F[1], [[0.05, 4, 140], [-0.55, 120, 90]]], [F[2], [[0.6, 40, 120]]]]) {
    for (const [dx, dy, h] of spots) { const p = [q.top[0] + dx * 100, q.top[1] + dy]; S.glow(C, [p[0], p[1] - h * 0.5], h, '#5aa0ff', 0.4); S.flame(C, p, h); } }
  return C.svg();
};
