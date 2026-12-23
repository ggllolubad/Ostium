'use strict';
// Grounding (EB, repaired by ED 2026-12-23), WATER ONLY. A brickmaker's yard flooded by a storm. The foe stands with lightning crawling over it; from the right he flings a pail of water across it -> the whole charge runs down the wet robe, through the
// flood at its feet and into an iron stake driven there. Anchor: the stake. Layers: yard -> foe -> its charge -> water on it -> stake -> him, pail -> sheet of water -> the charge's way down -> rain.
const P = require('../parts_el16'), { K, A, PV, M, E, E4, E5, E6, hy, f, smooth, lerp, mix } = P;
module.exports = () => {
  const C = hy.card('el_ground_the_arc', { land: [420, 330], course: 'water' }), c = P.kilnYard(C, {}), cl = '#c8ccff';
  const F = P.foe10(C, c, [-1.32, 2.72], { lit: cl, L: [560, 330], glow: 0.34, bend: [0, -4, -14, -28, -34], dy: [0, 0, 3, 8, 12], face: 1, head: -14, eyes: 'wide', seed: 6, back: { arm: [[-66, -236], [-150, -262], [-166, -356]], axe: [-116, 90, 64, 1, 56] }, far: { sh: [24, -236], el: [98, -286], wr: [104, -372], hand: 'open' } });
  c.refl(F.p, 90, 60, '#0a0a10'); c.ripple([F.p[0], F.p[1] - 2], 96);
  const S = [c.P(-0.34, 0, 2.66), c.P(-0.26, 0.64, 2.66)];
  const pm = [668, 300], T = P.pail8(C, pm, 190, 58, 112);
  const m = P.him8(C, c, [1.42, 2.42], { torso: 10, head: -6 }, { course: 'water', mirror: true, hipY: 282, legs: { n: -96, f: 104 } }, { n: { to: lerp(T.grip, T.P(200, 0), 0.12), grip: 10, bend: 1, len: 1.05 }, f: { to: T.P(84, -62), hand: 15, open: true, spread: 0.05, curl: 0.3, bend: 1, len: 1 } });
  c.refl([m.p[0], m.p[1] - 8], 80, 50, '#16120e'); m.draw({ near: false }); c.ripple([m.p[0], m.p[1] - 8], 90);
  T.body(); T.mouth(); T.handles(); P.palm16(C, T.P, m.wr_f, -52, [33, 45, 57, 68], 31); m.top('n'); m.eye(); m.veins('n');
  const h = F.at(18, 0.7);
  F.solid(() => {
  P.take10(C, 'water', F, [h[0] - 4, h[1] + 70], 62, { seed: 6 });
  P.flux(C, 'water', [[pm[0] + 4, pm[1] - 2], [590, 268], [490, 276], [h[0] + 60, h[1] - 26], h], 56, { seed: 5, w0: 0.72, end: 0.7, drops: 26 });
  P.hit10(C, 'water', h, 62, { dir: [-1, 0.1], seed: 5, avoid: F.keep(60) });
  });
  // the stake and what goes into it
  const st = S[0]; c.ripple(st, 44, 4, '#d8dcff'); PV.halo(C, st, 150, 0.8, '#8a80ff'); A.tube(C, [st, S[1]], 12, 10, { col: '#6a6c74', dark: '#16161a', lite: '#e8ecff', w: 3.4 }); C.raw(`<ellipse cx="${f(S[1][0])}" cy="${f(S[1][1])}" rx="19" ry="8" fill="#9a9ca6" stroke="#0c0a0a" stroke-width="3"/>`); C.raw(`<ellipse cx="${f(st[0])}" cy="${f(st[1] + 1)}" rx="16" ry="5" fill="#2a3036"/>`);
  
  // the charge: thin where it comes off the axe and the hood, thicker the lower it runs, all of it one way: down the wet robe, through the flood, into the stake
  const run = (q, w0, w1, sd, br = 1) => { for (let i = 0; i < q.length - 1; i++) { const n = q.length - 1; M.arc(C, q[i], q[i + 1], { w: w0 + (w1 - w0) * i / n, w1: w0 + (w1 - w0) * (i + 1) / n, s: 0.13, seed: sd + i * 3, br, deep: 0 }); } }, low = lerp(S[0], S[1], 0.8);
  run([F.q(-176, -452), F.q(-168, -330), F.q(-104, -278), F.q(-52, -236), [h[0] - 30, h[1] + 40]], 0.8, 4.4, 5); run([F.q(104, -360), F.q(92, -300), F.q(40, -262), [h[0] - 6, h[1] - 14]], 0.8, 4, 31); run([[h[0] - 16, h[1] - 20], [h[0] - 34, h[1] + 70], [h[0] - 12, h[1] + 160], [F.p[0] + 34, F.p[1] - 6]], 3.4, 7.4, 8, 2); run([F.q(-58, -210), F.q(-34, -120), F.q(-52, -50), [F.p[0] + 10, F.p[1] - 2]], 0.8, 4.4, 17); run([[F.p[0] + 10, F.p[1] - 2], [(F.p[0] + st[0]) / 2 + 10, F.p[1] + 13], [st[0] - 2, st[1] - 4]], 7.4, 9, 41, 1); run([[F.p[0] - 6, F.p[1] + 2], [(F.p[0] + st[0]) / 2 - 10, F.p[1] + 24], [st[0] - 6, st[1] + 6]], 1, 4, 55, 1);
  M.arc(C, [st[0] - 5, st[1]], low, { w: 8, w1: 3, s: 0.16, seed: 33, br: 1 }); PV.halo(C, [st[0], st[1] - 4], 46, 1, '#ffffff'); for (const [x, y] of [[-46, 10], [40, 12], [58, -8]]) M.arc(C, st, [st[0] + x, st[1] + y], { w: 4, w1: 1, s: 0.18, seed: 40 + x, br: 1 });
  F.eyes(); c.rain();
  return C.svg();
};
