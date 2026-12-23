'use strict';
// Lance the Boil (B+ pass 2026-12-22). Outside the gate of a lazar-house. From the foe's side he drives a long lance down from over his head into the crusted sore on its shoulder -> it bursts in ragged drops and
// strings, up and away -> they rain over the foe next to it, and where they land the same crust has begun. Layers: gate -> second foe -> first foe -> sore, spray -> lance -> him -> fists.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), E3 = require('../parts_el3'), A2 = require('../parts_al2'), A3 = require('../parts_al3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_lance_the_boil', { land: [600, 270] }), c = A3.lazarGate(C), lit = '#e8ecc8', L = [330, 80];
  A2.shadow(C, 930, 566, 130, 13); const M2 = E3.stand(C, [936, 566], 0.9, { bend: [-10, 0, 10, 24, 34], dy: [0, 0, 2, 6, 8], face: -1, head: 2, L, lit, eyes: 'wide', seed: 8, glow: 0.3, nearTop: true, near: { el: [-108, -190], wr: [-150, -300], hand: 'open', sh: [-36, -238] }, far: { el: [124, -180], wr: [170, -280], hand: 'open', sh: [70, -240] } });
  A2.shadow(C, 640, 594, 170, 15); const M = E3.stand(C, [640, 594], 1.0, { bend: [0, 2, 8, 22, 26], dy: [0, 2, 8, 20, 26], face: -1, head: 10, L, lit, eyes: 'wide', seed: 5, glow: 0.3, nearTop: true, near: { el: [84, -146], wr: [110, -52], hand: 'open', sh: [36, -226] }, far: { el: [-112, -150], wr: [-168, -90], hand: 'open', sh: [-44, -236] } });
  const S = M.at(21.4, -0.74), o = { at: [196, 326], scale: 0.94, hide: ['flask', 'apron'] }, bt = [40, 160], TP = [S[0] + 6, S[1] - 4], u = A3.lerp(bt, TP, 1).map((v, i) => v - bt[i]), l = Math.hypot(...u), P = t => [bt[0] + u[0] * t / l, bt[1] + u[1] * t / l], R = A.fig(C, { torso: 16, head: 0, thigh_n: 6, shin_n: 2, thigh_f: -16, shin_f: 6 }, o, { n: P(232), f: P(330) }); PV.log('al_lance', `dn ${R.dn} df ${R.df} head ${R.bbox('head').map(Math.round)} S ${S.map(Math.round)}`); A2.shadow(C, 206, 588, 190, 14); K.lit(C, () => R.draw(), { dx: 6, dy: 4, rim: lit });
  const YG = { body: '#9aa83a', lite: '#f2f8b0', deep: '#2e3610' };
  const cm = A3.crustMound(C, [S[0] - 4, S[1] + 34], 70, 24, {}), T0 = cm.tip;
  const spr = () => { A2.spray(C, [T0[0] + 4, T0[1] - 4], -40, 250, { seed: 5, n: 110, spread: 46 }); A2.spray(C, [T0[0] + 2, T0[1]], -66, 110, { seed: 8, n: 40, spread: 60 }); };
  { const spot = (p, w, h, a) => { const Q = A3.fr(p, a, 1), n = 9, o = Array.from({ length: n }, (_, i) => { const t = i / n * 6.283, k = 0.78 + ((i * 5 + w) % 6) * 0.08; return Q(Math.cos(t) * w * k, Math.sin(t) * h * k); }); C.raw(`<path d="${smooth(o, true, 0.5)}" fill="#4a3c28" stroke="#0c0906" stroke-width="3.4"/>`); A3.clip(C, smooth(o, true, 0.5), () => { C.raw(`<path d="M${Q(-w * 0.8, -h * 0.1).map(f)}L${Q(-w * 0.2, h * 0.2).map(f)}L${Q(w * 0.3, -h * 0.3).map(f)}L${Q(w * 0.9, h * 0.1).map(f)}" stroke="#120c07" stroke-width="5" fill="none"/><path d="M${Q(-w * 0.8, -h * 0.1).map(f)}L${Q(-w * 0.2, h * 0.2).map(f)}L${Q(w * 0.3, -h * 0.3).map(f)}" stroke="#93b438" stroke-width="2" fill="none"/>`); }); }; spot(M2.at(22, 0.5), 26, 13, -24); spot(M2.at(13, 0.1), 21, 12, 14); spot(M2.H(-20, -128), 22, 11, -40);
    A.gobs(C, [[M2.H(-6, -158), 5], [M2.H(34, -138), 7], [M2.at(24, 0.75), 6], [M2.at(20, 0.2), 7], [M2.at(17, 0.6), 5]].map(([p, z]) => [p[0], p[1], z, 1.57, 1.9]), YG); }
  A.tube(C, [P(-46), P(l * 0.5), P(l - 104)], 17, 14, { col: '#7a5836', dark: '#1e1208', lite: '#e8cc98', w: 3.8, lx: -1 }); A.tube(C, [P(l - 132), P(l - 96)], 21, 17, { col: '#6a6c6a', dark: '#16181a', lite: '#f0f4f0', w: 3.6, lx: -1 }); PV.broadBlade(C, P(l - 100), P(l + 8), 17, { sw: 15, blood: 0 });
  spr();
  R.top(['hand_n', 'hand_f']);
  return C.svg();
};
