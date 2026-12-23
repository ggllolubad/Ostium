'use strict';
// Riverman's Habit (bm-e, 2026-12-22). A river between alders with the sun just up. He has washed the bill -> stands on the stones at the edge, the bill held in the crook of his near arm -> wrings the cloth out in both fists at the height of his chin, far out in front -> the drops fall scattered, small and cold, out of the cloth into the river.
// Anchor: the twisted cloth and its lit drops. Light: the sun, low left. Layers: river, sun -> rings -> stones -> him -> bill -> near arm -> cloth -> fists -> drops.
const K = require('../r2kit'), BM = require('../parts_bm'), B2 = require('../parts_bm2'), B3 = require('../parts_bm3'), PV = require('../parts_pv'), { hy } = K;
module.exports = () => { const C = hy.card('bm_rivermans_habit', { land: [600, 250] }), lit = '#ffe0a8'; B3.dawnRiver(C, {});
  B2.rings(C, [[600, 540, 60], [650, 566, 40], [560, 572, 34]]);
  B3.riverStones(C, [[1094, 500, 78, 46, '#6c6a68'], [860, 572, 110, 28, '#7c766c'], [1010, 560, 84, 36, '#66625c'], [760, 602, 58, 18, '#5c5a54'], [1092, 604, 96, 52, '#807868'], [930, 616, 120, 30, '#6e685e']]);
  const b = BM.bill(C, [888, 598], [748, 24], { side: -1, k: 0.86, hk: 1.3, clean: true, shine: true }), p = [694, 214], q = [586, 202];
  const P = BM.man(C, { at: [930, 334], scale: 0.92, mirror: true, pose: { torso: 2, head: 8 }, feet: { n: [974, 560], f: [872, 560] }, bill: b, n: p, f: q, gripA: { n: 184, f: 184 }, lit, dx: -6, noBill: true, el: { n: -1, f: -1 } }); P.put(); b.put(); P.over(['arm_n', 'spaulder']);
  const m = B3.wrung(C, p, q, 52, { sag: 12, seed: 4, col: '#b4a684', dark: '#4a3c28', ends: [58, 66] }); P.over(['fist_f', 'fist_n']); const r = PV.rng11(6), D = []; for (let i = 0; i < 26; i++) { const t = Math.pow(i / 26, 0.8); D.push([m[0] + (r() - 0.5) * (56 + t * 90), m[1] + 12 + t * 270 + r() * 18, 2.6 + r() * 3.2]); } B3.litDrops(C, D, { col: '#c4e0f0', lite: '#ffffff' }); return C.svg(); };
