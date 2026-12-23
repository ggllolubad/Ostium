'use strict';
// Two-Hander (batch du-H, 2026-12-22). A trestle bridge over a castle's dry ditch. He has swung the great sword from behind his back, both fists on its long grip, the whole of him bent into it -> it comes down through the upper half of the shield the foe has thrown up -> and bites the iron helm behind.
// Anchor: the blade in the shield's slot. Layers: castle, ditch, bridge -> foe, helm -> blade -> shield halves over it -> him.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), H = require('../parts_du8'), { hy } = K;
module.exports = () => { const C = hy.card('du_heading_stroke', { land: [740, 260] }), L = [420, 80], lit = '#ffe2b0'; H.ditchBridge(C); H.bridgeSill(C, 540, 440);
  const M = Y.foe(C, [[1000, 640], [994, 590], [976, 546], [948, 514], [918, 494]], 0.92, -1, { L, lit, eyes: 'wide', glow: 0.18, rimW: 4.4, head: 4, seed: 6 });
  M.axe([976, 530], [1052, 542], [1064, 456], -84, 84, 62, -1, 80);
  const g = [456, 214], a = 20, k = 1.05, L1 = 452; H.heading(C, g, a, L1, { k, w: 22, part: 'blade' }); H.ironCap(C, M, 0.92, { g, a, L: L1, k, w: 23, w0: 22 });
  M.arm([908, 548], [830, 540], [730, 440], null);
  H.splitShield(C, [688, 386], { rx: 84, ry: 172, tilt: -8, cut: [[590, 262], [790, 335]], half: 27, off: [3, -14, 5] }); H.chips(C, [690, 280], -86, 170, 7, { spread: 34, k: 1.1 });
  const o = { at: [226, 306], scale: 0.92, hide: ['rapier', 'dagger'] }; U.feetShadow(C, [104, 374], 548);
  const R = U.fit(C, 'duelist', { torso: 34, head: -6, cape: 60, sash: 36 }, o, { n: g, f: H.rearOf(g, a, k), feet: { n: [366, 504], f: [92, 506] }, heel: { f: 34 } });
  K.lit(C, () => R.draw(), { dx: 6, dy: 4, rim: '#ffe6b8' }); H.heading(C, g, a, L1, { k, part: 'hilt' }); H.foreLight(C, R, 'f', 0.92); H.foreLight(C, R, 'n', 0.92); return C.svg(); };
