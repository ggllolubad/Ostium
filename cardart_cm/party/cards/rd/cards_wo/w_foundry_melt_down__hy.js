'use strict';
// Melt Down (WA, 2026-12-23). Before the mouth of the great furnace. The Bulwark's door has stood in the fire: its lower end runs white-hot off the iron -> he swings it up and drives the dripping end into a foe's breast -> the cloth takes fire round it, metal falls in heavy drops to the plates.
// Anchor: the live edge in the breast. Layers: furnace -> foe -> burn -> him -> door -> his fingers -> sparks.
const K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), A = require('../parts_al'), A2 = require('../parts_al2'), A5 = require('../parts_al5'), V = require('../parts_pv5'), BM = require('../parts_bm'), { overEdge } = require('../parts_grip'), G = require('../parts_wo1'), { hy } = K;
module.exports = () => { const C = hy.card('w_foundry_melt_down', { land: [680, 340], course: 'fire' }), L = [660, 330], lit = '#ffc070';
  G.furnace(C, { m: [850, 318], R: 150, gy: 452, ch: [1010, 640] });
  const q = [[352, 276], [440, 140], [694, 300], [606, 436]], th = [-14, -18];
  PV.halo(C, [670, 350], 220, 0.8, '#ffa040');
  V.armed(C, [776, 276], [876, 262], [922, 166], 0.86, -66, { kind: 'axe', L: 108, side: -1, rim: lit });
  const M = A5.foeTall(C, [724, 602], 486, { k: 0.86, face: -1, bend: [30, 14, -18, -2, 28], head: -20, L, lit, glow: 0.26, eyes: 'wide', seed: 5, armN: [[716, 214], [664, 150], { hand: 'open' }] }); G.sign(C, M, 'slag', { sd: 1 });
  const R = W.him(C, { torso: 24, head: -8 }, { at: [220, 362], scale: 0.86, feet: { n: [92, 566], f: [340, 566] }, lit: { dx: 6, dy: 4, rim: lit } }, { n: { to: [430, 330], len: 1.4, bend: 1, grip: -60 }, f: { to: [392, 214], len: 1.4, bend: 1, grip: -60 } });
  R.shadow(598); R.draw(); const S = G.meltDoor(C, q, th, { v0: 0.42, o: { L: [700, 300], lite: '#ffd090' } });
  overEdge(C, [396, 208], 32, 1.05, { lit }); overEdge(C, [432, 326], -57, 1.05, { lit });
  // the cloth alight round what has gone in
  A2.tornFire(C, [A.ribD([[684, 262], [700, 306], [698, 360], [676, 420]], [5, 17, 20, 6], 30, 0.3, 4), A2.tongue([688, 280], -82, 74, 15, 14, 2), A2.tongue([704, 304], -70, 84, 17, 16, 3), A2.tongue([708, 334], -62, 80, 16, 20, 4), A2.tongue([706, 364], -58, 70, 14, 20, 5), A2.tongue([694, 398], -60, 62, 12, 20, 6)], [], { seed: 8, warp: 20, r: [4, 10, 17], eat: 0.1, glow: 0.7 });
  G.bronzePool(C, [596, 586], 74); void S; void A; void A2; void BM;
  return C.svg(); };
