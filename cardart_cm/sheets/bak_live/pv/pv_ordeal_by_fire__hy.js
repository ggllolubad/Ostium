'use strict';
// Ordeal by Fire (pv-b1, 2026-12-22). The trodden court before a church at the last of the light. A bar of iron lies white hot across a brazier -> the foe has closed its own hand on it, and holds; fire and black smoke come out between its fingers, and it is burning up the sleeve -> he stands on the far side of the fire with his book open and watches what the hand does.
// Nobody holds or binds it. Anchor: the fist on the bar. Layers: sky, church, ground -> him, book -> foe -> brazier -> bar -> arm, fist -> fire, smoke.
const K = require('../r2kit'), PV = require('../parts_pv'), X = require('../parts_x1'), Y = require('../parts_x2'), Z = require('../parts_pv3'), T = require('../parts_du3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('pv_ordeal_by_fire', { land: [470, 390] }), lit = '#ffb060'; Z.ordealGround(C); PV.halo(C, [446, 440], 460, 0.85, '#ff8a30');
  const s = 0.8, bk = [274, 250], R = Z.him(C, { torso: 6, head: 12 }, { at: [142, 330], scale: s }, { n: [238, 274], f: [292, 282], feet: { n: [102, 540], f: [190, 536] } }, { lit }); C.raw('<ellipse cx="152" cy="560" rx="110" ry="13" fill="#000" opacity="0.5" filter="url(#soft)"/>'); R.put(); Y.ledger(C, bk, -4, 58); R.over(['hand_n']); R.over(['hand_f']);
  const M = Y.foe(C, [[930, 760], [928, 630], [908, 500], [858, 390], [806, 322]], 1.18, -1, { L: [500, 430], lit, eyes: 'wide', seed: 5, head: -6, rimW: 4.4, alw: 4, glow: 0.14 });
  M.arm([914, 420], [1040, 420], [1056, 310], null, true); M.grip([1056, 296], -80, 1.05);
  T.brazier(C, [470, 512], 226, 104, 660, { glow: false });
  const a = [300, 452], b = [668, 404], g = [508, 425]; Z.hotBar(C, a, b, 23, { hot: [0.12, 0.92] });
  // smoke off the hand, then the fire behind it, the arm, the fist, and the licks between its fingers
  PV.smokeMass(C, [[500, 350, 26, 0.6], [482, 316, 32, 0.5], [506, 276, 38, 0.4], [476, 236, 42, 0.3], [508, 190, 46, 0.2], [484, 142, 50, 0.1]], { fire: [508, 420], reach: 200, op: 0.62, cold: '#5c5458', mid: '#3a3438', dark: '#171316' });
  Z.burning(C, [[508, 418, 128, 52, -4], [612, 452, 70, 26, 8]], 8);
  M.arm([842, 420], [700, 512], [538, 434], null); M.grip(g, -7.5, 1.2);
  PV.halo(C, [508, 440], 60, 0.5, '#ffb040'); PV.flames(C, [[-31, -2, -112, 54], [-13, -14, -98, 66], [5, -16, -86, 60], [24, -14, -74, 48], [40, -4, -60, 40]].map(([x, y, an, L], i) => ({ b: [g[0] + x, g[1] + y], a: an, L, w: 15, s: 3, ph: i * 1.7 })), { glow: 0 });
  Z.burning(C, [[590, 430, 62, 20, 6], [646, 456, 46, 18, 10]], 3); T.cinders(C, [[430, 372, 5], [560, 340, 4, 3, 12], [540, 250, 4], [420, 300, 4, -3, 12]]);
  return C.svg();
};
