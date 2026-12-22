'use strict';
// Hook (bm, 2026-12-22). No one here: the head of the bill, laid on a trestle by a lantern after the day's work. Forged, oiled, its edge nicked -> on the hook, a strip torn from a black cloak still hangs: what it takes hold of comes along.
// Anchor: the crook with the cloth over it. Light: the lantern, left. Layers: tent-dark wall -> board -> lantern -> bill and its shadow -> cloth through the crook -> whetstone, rag.
const K = require('../r2kit'), BM = require('../parts_bm'), Y = require('../parts_x2'), { hy } = K;
module.exports = () => { const C = hy.card('bm_hook', { land: [250, 200] }); BM.trestle(C, { lamp: [214, 236] });
  const M = Y.foe(C, [[1130, 900], [1150, 640], [1140, 470], [1100, 330], [1066, 240]], 1.55, -1, { L: [214, 236], lit: '#ffc478', glow: 0.14, rimW: 5, eyes: 'wide', seed: 5, head: 10, shadow: false }), o = { side: 1, k: 2.3, hk: 1.12, shine: true, clean: true, blade: 'nicked', lift: 1.15, ash: '#a87c4c', deco: BM.worn }, b = BM.bill(C, [-800, 560], [880, 326], o); void M;
  b.put(); BM.clothPeak(C, M, [1010, 384], [1004, 610], b.heel, { w: 24, hang: 84, lw: 4.4, inn: 60, rim: '#e8b070' }); b.over(BM.HORN); return C.svg(); };
