'use strict';
// Lance the Boil (B+ pass 2026-12-22). Outside the gate of a lazar-house. From the foe's side he drives a long lance down from over his head into the crusted sore on its shoulder -> it bursts in ragged drops and
// strings, up and away -> they rain over the foe next to it, and where they land the same crust has begun. Layers: gate -> second foe -> first foe -> sore, spray -> lance -> him -> fists.
const K = require('../r2kit'), A = require('../parts_al'), M4 = require('../parts_al4'), A5 = require('../parts_al5'), PV = require('../parts_pv'), E3 = require('../parts_el3'), A2 = require('../parts_al2'), A3 = require('../parts_al3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_lance_the_boil', { land: [600, 270] }), c = A5.lazarGate2(C), lit = '#e8ecc8', L = [330, 80];
  A2.shadow(C, 930, 566, 130, 13); const M2 = E3.stand(C, [936, 566], 0.9, { bend: [-10, 0, 10, 24, 34], dy: [0, 0, 2, 6, 8], face: -1, head: 2, L, lit, eyes: 'wide', seed: 8, glow: 0.3, }); { const q = ([x, y]) => [936 + x * 0.9, 566 + y * 0.9]; A5.foeArm(C, M2, q([72, -236]), q([128, -160]), q([150, -70]), 0.9, {}); E3.stand(C, [936, 566], 0.9, { bend: [-10, 0, 10, 24, 34], dy: [0, 0, 2, 6, 8], face: -1, head: 2, L, lit, eyes: 'wide', seed: 8, glow: 0.3, shadow: false }); A5.foeArm(C, M2, q([-22, -232]), q([-104, -196]), q([-140, -296]), 0.9, { flip: true }); }
  A2.shadow(C, 640, 594, 170, 15); const M = E3.stand(C, [640, 594], 1.0, { bend: [0, 2, 8, 22, 26], dy: [0, 2, 8, 20, 26], face: -1, head: 10, L, lit, eyes: 'wide', seed: 5, glow: 0.3, }); { const q = ([x, y]) => [640 + x, 594 + y]; A5.foeArm(C, M, q([-30, -222]), q([-108, -158]), q([-160, -98]), 1.0, { flip: true }); A5.foeArm(C, M, q([58, -218]), q([98, -140]), q([112, -52]), 1.0, {}); }
  const S = M.at(20.6, -0.3), o = { at: [196, 326], scale: 0.94, hide: ['apron'], lit: { dx: 6, dy: 4, rim: lit } }, bt = [40, 160], TP = [S[0] + 6, S[1] - 4], u = A3.lerp(bt, TP, 1).map((v, i) => v - bt[i]), l = Math.hypot(...u), P = t => [bt[0] + u[0] * t / l, bt[1] + u[1] * t / l], la = Math.atan2(u[1], u[0]) * 57.296, R = M4.man(C, { torso: 16, head: 0, thigh_n: 6, shin_n: 2, thigh_f: -16, shin_f: 6 }, o, { n: { to: P(222), grip: la, maxBend: 75 }, f: { to: P(330), grip: la, front: true, maxBend: 75 } }); A2.shadow(C, 206, 588, 190, 14); R.put();
  const YG = { body: '#9aa83a', lite: '#f2f8b0', deep: '#2e3610' };
  const T0 = A5.boilLump(C, [S[0] + 18, S[1] + 24], 44);
  const spr = () => { A2.spray(C, [T0[0] + 4, T0[1] - 4], -40, 250, { seed: 5, n: 110, spread: 46 }); A2.spray(C, [T0[0] + 2, T0[1]], -66, 110, { seed: 8, n: 40, spread: 60 }); };
  { const sore = (p, z) => { const o = smooth(Array.from({ length: 9 }, (_, i) => { const a = i / 9 * 6.283, k = 0.86 + ((i * 5 + Math.round(z)) % 4) * 0.09; return [p[0] + Math.cos(a) * z * k, p[1] + Math.sin(a) * z * 0.86 * k]; }), true, 0.85); C.raw(`<path d="${o}" fill="#d0ac68" stroke="#6a3c26" stroke-width="3"/><circle cx="${f(p[0] - z * 0.2)}" cy="${f(p[1] - z * 0.22)}" r="${f(z * 0.34)}" fill="#f2e69a"/>`); }; for (const [i, o, z] of [[23, 0.5, 9], [21.4, 0.2, 6.5], [20.6, 0.66, 7], [15, 0.0, 8], [13.4, 0.3, 6]]) sore(M2.at(i, o), z);
    A.gobs(C, [[M2.H(-6, -158), 5], [M2.H(34, -138), 7], [M2.at(24, 0.75), 6], [M2.at(20, 0.2), 7], [M2.at(17, 0.6), 5]].map(([p, z]) => [p[0], p[1], z, 1.57, 1.9]), YG); }
  A.tube(C, [P(-46), P(l * 0.5), P(l - 104)], 17, 14, { col: '#7a5836', dark: '#1e1208', lite: '#e8cc98', w: 3.8, lx: -1 }); A.tube(C, [P(l - 132), P(l - 96)], 21, 17, { col: '#6a6c6a', dark: '#16181a', lite: '#f0f4f0', w: 3.6, lx: -1 }); PV.broadBlade(C, P(l - 100), P(l + 8), 17, { sw: 15, blood: 0 });
  spr();
  R.put({ arms: true });
  return C.svg();
};
