'use strict';
// Portcullis: the gate has come crashing down between the party and the foe, its spikes bitten into the floor in a
// burst of dust and chips; the foe, stopped dead behind it, glares through the bars (Taunt), one hand on a bar that
// has spiked it (Thorns).
const K = require('../r2kit'), P = require('../r2parts'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('bw_punishing_wall', { land: [560, 200] });
  const at = [480, 300], h = 560, M = K.meta('bw_punishing_wall'), s = h / M.h, toC = q => [at[0] + (q[0] - M.w / 2) * s, at[1] + (q[1] - M.h / 2) * s];
  const floor = toC([0, 1030])[1];
  const spike = toC([690, 1030]);
  // the foe, close behind the gate, seen through its bars
  C.glow(520, 300, 330, C.pal[3], 0.6); C.glow(520, 260, 180, '#fff4d8', 0.35);   // light from the far side, the foe against it
  const F = hy.foe(C, 'reach', { at: [574, 610], h: 520 });
  C.streaks({ from: [at[0], 0], dir: [0, 1], n: 7, len: 140, spread: 300, col: C.pal[3], op: 0.4 });
  C.glow(at[0], at[1], 300, C.pal[3], 0.25);
  hy.obj(C, 'bw_punishing_wall', { at, h, rot: 0, halo: false });
  // the spikes biting the floor: cracks, chips and dust
  for (const x of [130, 260, 395, 530, 660]) { const p = toC([x, 1030]); P.crack(C, [p[0], floor + 4], [C.r() < 0.5 ? -1 : 1, 0.15], 60, { w: 5 }); P.chip(C, [p[0] + (C.r() - 0.5) * 40, floor - 10 - C.r() * 20], C.r() * 90, 0.6); }
  P.puffs(C, [at[0] - 200, floor - 10], 60, { w: 50, n: 3, drift: -1, col: '#a89c88', shade: '#4a4034', op: 0.6 });
  P.puffs(C, [at[0] + 200, floor - 10], 60, { w: 50, n: 3, drift: 1, col: '#a89c88', shade: '#4a4034', op: 0.6 });
  C.drops([[F.hand[0] + 6, F.hand[1] + 30, 0.7], [F.hand[0] - 4, F.hand[1] + 70, 0.5]], '#9a120a', { r: 9, dir: [0, 1] });
  return C.svg();
};
