'use strict';
// Sweep the Front (live repair, round 2, 2026-12-22). A threshing floor by moonlight, chaff in the air. He has swept the bill in low from the side, both fists at his ribs -> the first foe is already flat on its back at the right; the hook has caught the second behind both ankles
// and pulled its feet out toward him: it goes over backward, legs together, sword still in one fist, the other arm thrown out behind. Anchor: the hook on the ankles. Light: the open barn door behind.
const K = require('../r2kit'), BM = require('../parts_bm'), B6 = require('../parts_bm6'), PV = require('../parts_pv'), X = require('../parts_x1'), Y = require('../parts_x2'), W = require('../parts_bw'), D4 = require('../parts_du4'), D5 = require('../parts_du5'), { hy, f, smooth } = K;
module.exports = () => { const C = hy.card('bm_sweep_the_front', { land: [620, 220] }), lit = '#ffe0a8', L = [620, 120]; X.threshBarn(C, {}); PV.halo(C, [640, 330], 520, 0.45, '#ffd898');
  BM.shade(C, 180, 596, 180); BM.shade(C, 760, 580, 170, 0.5); BM.shade(C, 960, 600, 180, 0.6);
  const F = { L, lit, glow: 0.12, rimW: 4, shadow: false }, M0 = PV.cloak(C, { spine: [[-300, 0], [-300, 10], [-300, 20], [-300, 30], [-300, 40]], k: 0.1, ...F });
  PV.halo(C, [890, 430], 300, 0.4, '#ffd898');
  // the first, down: flat on its back, head to the right, one knee up
  { D4.dustPuffs(C, [[770, 596, 24], [1106, 592, 26]], 5); BM.foeLeg(C, M0, [848, 566], [806, 522], [780, 578], -174, 0.56); BM.foeLeg(C, M0, [846, 576], [794, 562], [740, 592], -108, 0.56);
    const M = Y.foe(C, [[838, 570], [884, 565], [928, 565], [966, 566], [992, 568]], 0.55, -1, { ...F, eyes: 'wide', seed: 9, head: 4, w: [70, 84, 86, 80, 42] }); D5.limb5(C, M, [962, 552], [1020, 520], [1078, 526], 0.55, { hand: 'open' }); D5.limb5(C, M, [970, 578], [912, 590], [946, 554], 0.55, { hand: 'fist', fade: 135 }); }
  const b = B6.billAt(C, [16, 170], [604, 500], { side: -1, k: 0.9, hk: 1.3 }), h = b.heel;
  PV.arcStreak(C, PV.curve([[980, 606], [860, 612], [740, 596], [664, 552]], 14), 2, 16, { col: '#fff0c8', op: 0.4 });
  // the second, going over: legs together in the hook, body level in the air, the skirts falling from its thighs
  b.put();
  BM.foeLeg(C, M0, [770, 404], [692, 412], [h[0] + 4, h[1] - 30], -128, 0.74); BM.foeLeg(C, M0, [770, 420], [688, 436], [h[0] - 6, h[1] - 10], -124, 0.74); b.over([[92, 40], [108, 26], [205, 12], [210, 95], [92, 95]]);
  { const M = Y.foe(C, [[738, 418], [796, 404], [852, 396], [900, 394], [930, 398]], 0.72, -1, { ...F, eyes: 'wide', seed: 5, head: -4, folds: 3, w: [54, 78, 86, 80, 42], far: { sh: [890, 372], el: [968, 352], wr: [1034, 330], hand: 'open' } }), rim = '#e8c890';
    const sk = [[792, 346], [744, 356], [704, 378], [676, 410], [668, 440], [682, 470], [702, 494], [720, 474], [744, 498], [768, 474], [796, 500], [824, 466], [856, 452], [860, 400]]; C.raw(`<path d="${smooth(sk, true, 0.55)}" fill="#0c0807"/><path d="${smooth(sk.slice(0, 13), false, 0.55)}" fill="none" stroke="${rim}" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round"/>`);
    for (const q of [[[744, 372], [722, 410], [722, 464]], [[790, 372], [768, 420], [770, 468]]]) { X.line(C, q, 7, '#000', 0.8, 'filter="url(#soft)"'); X.line(C, q.map(p => [p[0] + 3, p[1]]), 1.7, rim, 0.4); }
    { const w = [838, 232], u = [Math.cos(-1.2), Math.sin(-1.2)]; D5.limb5(C, M, [872, 378], [806, 312], w, 0.72); W.sword(C, w, [w[0] + u[0] * 160, w[1] + u[1] * 160], { w: 10 }); M.grip(w, -68.8); } }
  const P = BM.man(C, { at: [184, 384], scale: 0.86, pose: { torso: 10, head: 0 }, feet: { n: [44, 566], f: [326, 566] }, bill: b, n: 0.17, f: 0.52, lit, noBill: true, farOver: true, el: { n: 1 } }); P.put(); C.def('<clipPath id="sw"><path d="M-20,-20H420V640H-20Z"/></clipPath>'); C.raw('<g clip-path="url(#sw)">'); b.put(); C.raw('</g>'); P.over(['fist_f', 'arm_n', 'spaulder', 'fist_n']);
  for (let i = 0, r = PV.rng11(8); i < 60; i++) { const x = 330 + r() * 780, y = 380 + r() * 210, s = 4 + r() * 8, a = r() * 3.1; if (x > 650 && y > 340) continue; X.line(C, [[x, y], [x + Math.cos(a) * s, y + Math.sin(a) * s]], 2.2, i % 3 ? '#f4d898' : '#8a6a3c', 0.85); } return C.svg(); };
