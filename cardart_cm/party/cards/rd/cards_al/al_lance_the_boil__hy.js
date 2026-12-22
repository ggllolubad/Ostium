'use strict';
// Lance the Boil (B+ pass 2026-12-22). Outside the gate of a lazar-house. From the foe's side he drives a long lance down from over his head into the crusted sore on its shoulder -> it bursts in ragged drops and
// strings, up and away -> they rain over the foe next to it, and where they land the same crust has begun. Layers: gate -> second foe -> first foe -> sore, spray -> lance -> him -> fists.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), E3 = require('../parts_el3'), A2 = require('../parts_al2'), A3 = require('../parts_al3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_lance_the_boil', { land: [600, 270] }), c = A3.lazarGate(C), lit = '#e8ecc8', L = [330, 80];
  A2.shadow(C, 930, 566, 130, 13); const M2 = E3.stand(C, [936, 566], 0.9, { bend: [-10, 0, 10, 24, 34], dy: [0, 0, 2, 6, 8], face: -1, head: 2, L, lit, eyes: 'wide', seed: 8, glow: 0.3, nearTop: true, near: { el: [-108, -190], wr: [-150, -300], hand: 'open', sh: [-36, -238] }, far: { el: [124, -180], wr: [170, -280], hand: 'open', sh: [70, -240] } });
  A2.shadow(C, 640, 594, 170, 15); const M = E3.stand(C, [640, 594], 1.0, { bend: [0, 2, 8, 22, 26], dy: [0, 2, 8, 20, 26], face: -1, head: 10, L, lit, eyes: 'wide', seed: 5, glow: 0.3, nearTop: true, near: { el: [84, -146], wr: [110, -52], hand: 'open', sh: [36, -226] }, far: { el: [-112, -150], wr: [-168, -90], hand: 'open', sh: [-44, -236] } });
  const S = M.at(21.4, -0.82), o = { at: [196, 326], scale: 0.94, hide: ['flask', 'apron'] }, bt = [40, 160], u = A3.lerp(bt, S, 1).map((v, i) => v - bt[i]), l = Math.hypot(...u), P = t => [bt[0] + u[0] * t / l, bt[1] + u[1] * t / l], R = A.fig(C, { torso: 16, head: 0, thigh_n: 6, shin_n: 2, thigh_f: -16, shin_f: 6 }, o, { n: P(232), f: P(330) }); PV.log('al_lance', `dn ${R.dn} df ${R.df} head ${R.bbox('head').map(Math.round)} S ${S.map(Math.round)}`); A2.shadow(C, 206, 588, 190, 14); K.lit(C, () => R.draw(), { dx: 6, dy: 4, rim: lit });
  const YG = { body: '#9aa83a', lite: '#f2f8b0', deep: '#2e3610' };
  for (const [x, y, z, w] of [[-4, 4, 42, 1], [-50, 20, 20, 0.6], [6, 50, 25, 0.8], [-34, 58, 14, 0.6], [-8, 92, 17, 0.5], [-64, 56, 10, 0.4]]) A2.crustSore(C, [S[0] + x, S[1] + y], z, { seed: z, wet: w, a: x });
  A2.spray(C, [S[0] + 14, S[1] - 6], -36, 230, { seed: 5, n: 60, spread: 58 }); A.gobArc(C, S, -52, 270, 15, { seed: 4, ...YG, n: 10 }); A.gobArc(C, S, -30, 250, 13, { seed: 9, ...YG, n: 9 }); A.gobArc(C, S, -78, 170, 10, { seed: 12, ...YG, n: 6 });
  { const q = [M2.H(-6, -150), M2.H(40, -132), M2.at(24, 0.7), M2.at(20, 0.2), M2.at(17, 0.6)]; q.forEach((p, i) => { A2.crustSore(C, p, [15, 11, 19, 13, 10][i], { seed: 3 + i, wet: 0.8 }); }); A.gobs(C, q.flatMap((p, i) => [[p[0] + 6, p[1] + 16, 5, 1.57, 1.9], [p[0] - 12, p[1] + 5, 3, 1, 1.3]]), YG); }
  A.tube(C, [P(-46), P(l * 0.5), P(l - 104)], 17, 14, { col: '#7a5836', dark: '#1e1208', lite: '#e8cc98', w: 3.8, lx: -1 }); A.tube(C, [P(l - 132), P(l - 96)], 21, 17, { col: '#6a6c6a', dark: '#16181a', lite: '#f0f4f0', w: 3.6, lx: -1 }); PV.broadBlade(C, P(l - 100), P(l + 8), 17, { sw: 15, blood: 0 });
  A.gobs(C, [[S[0] - 26, S[1] - 10, 7, 0.4, 1.6], [S[0] + 2, S[1] + 14, 9, 1.2, 1.5], [S[0] - 14, S[1] + 26, 6, 1.5, 2]], YG);
  R.top(['hand_n', 'hand_f']);
  return C.svg();
};
