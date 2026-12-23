'use strict';
// Two-Hander (batch du-H, 2026-12-22). A trestle bridge over a castle's dry ditch. He has swung the great sword from behind his back, both fists on its long grip, the whole of him bent into it -> it comes down through the upper half of the shield the foe has thrown up -> and bites the iron helm behind.
// Anchor: the blade in the shield's slot. Layers: castle, ditch, bridge -> foe, helm -> blade -> shield halves over it -> him.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), H = require('../parts_du8'), { hy } = K;
module.exports = () => { const C = hy.card('du_heading_stroke', { land: [740, 260] }), L = [420, 80], lit = '#ffe2b0'; H.ditchBridge(C);
  const M = Y.foe(C, [[966, 640], [962, 580], [946, 524], [918, 480], [886, 452]], 0.92, -1, { L, lit, eyes: 'wide', glow: 0.18, rimW: 4.4, head: 4, seed: 6 });
  H.kettleHelm(C, M, 0.92, 0); M.axe([944, 500], [1028, 522], [1050, 440], -80, 90, 64, -1, 80);
  const g = [430, 116], a = 27.2, k = 1.05, rr = [g[0] - Math.cos(a * U.D2) * 42, g[1] - Math.sin(a * U.D2) * 42]; H.heading(C, g, a, 456, { k, w: 22, part: 'blade' }); H.biteLip(C, [822, 318], a);
  M.arm([876, 512], [800, 500], [724, 420], null);
  H.splitShield(C, [688, 356], { rx: 84, ry: 166, tilt: -9, cut: [[590, 210], [790, 308]], gap: 22, off: [2, -30, 8] }); H.chips(C, [690, 256], -80, 190, 13, { spread: 46 });
  const o = { at: [196, 392], scale: 1.06, hide: ['rapier', 'dagger'] }; U.feetShadow(C, [92, 392], 606);
  const R = U.fit(C, 'duelist', { torso: 34, head: -17, cape: 60, sash: 36 }, o, { n: g, f: rr, feet: { n: [382, 570], f: [76, 574] }, heel: { f: 34 } });
  H.heading(C, g, a, 456, { k, part: 'hilt' }); K.lit(C, () => R.draw(), { dx: 6, dy: 4, rim: '#ffe6b8' }); H.heading(C, g, a, 456, { k, part: 'hilt' }); R.top(['hand_f', 'hand_n']); return C.svg(); };
