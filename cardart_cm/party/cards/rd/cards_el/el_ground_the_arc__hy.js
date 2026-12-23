'use strict';
// Grounding (EB, 2026-12-22), WATER ONLY. A brickmaker's yard flooded by a storm. The foe stands with lightning crawling over it; from the right he flings a pail of water across it -> the whole charge runs down the wet robe, through the
// flood at its feet and into an iron stake driven there. Anchor: the stake. Layers: yard -> foe -> its charge -> water on it -> stake -> him, pail -> sheet of water -> the charge's way down -> rain.
const P = require('../parts_el8'), { K, A, PV, M, E, E4, E5, E6, hy, f, smooth, lerp, mix } = P;
module.exports = () => {
  const C = hy.card('el_ground_the_arc', { land: [420, 330], course: 'water' }), c = P.kilnYard(C, {}), cl = '#c8ccff';
  const F = P.foe8(C, c, [-1.32, 2.72], { lit: cl, L: [560, 330], glow: 0.34, bend: [0, -4, -14, -28, -34], dy: [0, 0, 3, 8, 12], face: 1, head: -14, eyes: 'wide', seed: 6, back: { arm: [[-66, -246], [-140, -290], [-150, -392]], axe: [-132, 84, 64, 1, 50] }, far: { sh: [14, -240], el: [100, -296], wr: [112, -396], hand: 'open' } });
  c.refl(F.p, 90, 60, '#0a0a10'); c.ripple([F.p[0], F.p[1] - 2], 96);
  const S = [c.P(-0.34, 0, 2.66), c.P(-0.26, 0.64, 2.66)];
  const pm = [668, 300], T = P.pail8(C, pm, 190, 58, 112);
  const m = P.him8(C, c, [1.42, 2.42], { torso: 10, head: -6 }, { course: 'water', mirror: true, hipY: 282, legs: { n: -96, f: 104 } }, { n: { to: lerp(T.grip, T.P(200, 0), 0.12), grip: 10, bend: 1, len: 1.05 }, f: { to: T.P(56, -49), grip: 10, bend: 1, len: 1 } });
  c.refl([m.p[0], m.p[1] - 8], 80, 50, '#16120e'); m.draw({ near: false }); c.ripple([m.p[0], m.p[1] - 8], 90);
  T.body(); T.mouth(); T.handles(); m.top('f', ['hand']); m.top('n'); m.eye(); m.veins('n');
  const h = F.at(18, 0.7);
  E6.take6(C, 'water', F, { c: [h[0] - 4, h[1] + 80], r: 70 }, { seed: 6 });
  P.pour8(C, 'water', [[pm[0] - 4, pm[1] - 50], [580, 224], [470, 240], [h[0] - 6, h[1] - 44]], [[pm[0] - 14, pm[1] + 50], [580, 334], [480, 350], [h[0] - 6, h[1] + 66]], { k: 0.9, seed: 5, soft: 0.05, tear: 0.8 });
  M.hit(C, 'water', h, 74, { dir: [-1, 0.1], seed: 5, avoid: F.eyesAt.map(q => [...q, 46]) });
  // the stake and what goes into it
  const st = S[0]; c.ripple(st, 44, 4, '#d8dcff'); PV.halo(C, st, 150, 0.8, '#8a80ff'); A.tube(C, [st, S[1]], 12, 10, { col: '#6a6c74', dark: '#16161a', lite: '#e8ecff', w: 3.4 }); C.raw(`<ellipse cx="${f(S[1][0])}" cy="${f(S[1][1])}" rx="19" ry="8" fill="#9a9ca6" stroke="#0c0a0a" stroke-width="3"/>`); C.raw(`<ellipse cx="${f(st[0])}" cy="${f(st[1] + 1)}" rx="16" ry="5" fill="#2a3036"/>`);
  const Z = [[h[0] - 16, h[1] - 26], [h[0] - 34, h[1] + 70], [h[0] - 10, h[1] + 160], [F.p[0] + 34, F.p[1] - 6], [(F.p[0] + st[0]) / 2 + 20, F.p[1] + 14], [st[0] - 2, st[1] - 6]];
  const low = lerp(S[0], S[1], 0.8); for (let i = 0; i < Z.length - 1; i++) M.arc(C, Z[i], Z[i + 1], { w: 9 + i, w1: 9.6 + i, s: 0.13, seed: 5 + i * 3, br: i < 3 ? 2 : 1 });
  for (const [a, b, s] of [[F.q(-206, -448), F.q(-128, -318), 2], [F.q(-128, -318), F.q(-78, -216), 3], [F.q(-78, -216), [h[0] - 20, h[1] + 24], 4], [[F.p[0] - 40, F.p[1] - 170], [F.p[0] + 26, F.p[1] - 20], 8], [[F.p[0] - 74, F.p[1] - 80], [F.p[0] + 20, F.p[1] - 4], 12], [[F.p[0] + 10, F.p[1] - 4], [st[0] - 10, st[1] + 8], 14]]) M.arc(C, a, b, { w: 5, w1: 5, s: 0.16, seed: s, br: 2 });
  M.arc(C, [st[0] - 5, st[1]], low, { w: 8, w1: 3, s: 0.16, seed: 33, br: 1 }); PV.halo(C, [st[0], st[1] - 4], 46, 1, '#ffffff'); for (const [x, y] of [[-46, 10], [40, 12], [58, -8]]) M.arc(C, st, [st[0] + x, st[1] + y], { w: 4, w1: 1, s: 0.18, seed: 40 + x, br: 1 });
  E.eyes(C, F, F.k); c.rain();
  return C.svg();
};
