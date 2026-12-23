'use strict';
// Two-Hander (batch du-H, 2026-12-22). A trestle bridge over a castle's dry ditch. He has swung the great sword from behind his back, both fists on its long grip, the whole of him bent into it -> it comes down through the upper half of the shield the foe has thrown up -> and bites the iron helm behind.
// Anchor: the blade in the shield's slot. Layers: castle, ditch, bridge -> foe, helm -> blade -> shield halves over it -> him.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), H = require('../parts_du8'), { hy } = K;
module.exports = () => { const C = hy.card('du_heading_stroke', { land: [740, 260] }), L = [420, 80], lit = '#ffe2b0'; H.ditchBridge(C); H.bridgeSill(C, 540, 440);
  const g = [440, 208], a = 16, k = 1.05, L1 = 538, M = Y.foe(C, [[948, 640], [950, 604], [946, 566], [938, 532], [930, 506]], 0.92, -1, { L, lit, eyes: 'wide', glow: 0.18, rimW: 4.4, head: 2, seed: 6 });
  M.axe([978, 546], [1048, 566], [1074, 484], -84, 84, 62, -1, 74); H.splitCrown(C, M, 0.92, { g, a, L: L1, bk: k, w0: 22 }); M.arm([920, 552], [846, 552], [740, 430], null);
  H.splitShield(C, [690, 372], { rx: 84, ry: 172, tilt: -8, cut: [[590, 251], [790, 308]], half: 27, off: [3, -14, 5] }); H.chips(C, [690, 266], -86, 170, 7, { spread: 34, k: 1.1 });
  const o = { at: [226, 306], scale: 0.92, rot: 2, hide: ['rapier', 'dagger'] }; U.feetShadow(C, [104, 374], 548);
  const R = U.fit(C, 'duelist', { torso: 32, head: -6, cape: 60, sash: 36 }, o, { f: g, n: H.rearOf(g, a, k), feet: { n: [366, 504], f: [104, 476] }, heel: { f: 34 } });
  H.twoHand(C, R, { dx: 6, dy: 4, rim: '#ffe6b8' }, () => H.heading(C, g, a, L1, { k, part: 'hilt' })); return C.svg(); };
