'use strict';
// Athanor (B+ pass 2026-12-22). A house of furnaces. The great brick athanor stands in the middle; he hauls its iron door open with a long hook,
// lying back on it -> the banked fire leaps out of the mouth, low and hard, across the floor -> the foe before it throws an arm across its face,
// its robe alight along the hem.
// Layers: house -> athanor -> foe -> fire -> door -> him -> hook -> fists.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), E3 = require('../parts_el3'), A2 = require('../parts_al2'), M4 = require('../parts_al4'), A5 = require('../parts_al5'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_athanor', { land: [560, 420] }), c = A2.furnaceHouse(C), T = A2.athanor(C, c, { x: 0.16 }), M = T.m, r = PV.rng11(4), L = [M[0], M[1] - 60];
  PV.halo(C, [M[0], M[1] - 40], 420, 0.6, '#ff9a3c');
  const foot = [954, 640], k = 0.98; PV.halo(C, [foot[0] - 10, 300], 300, 0.62, '#ff9a48');
  PV.halo(C, [M[0] + 170, M[1] + 60], 330, 0.75, '#ff8a2c');   // all glow behind the foe: he stays solid black, only his edges are lit
  { const F = { k, bend: [0, 6, 16, 36, 52], face: -1, head: 14, L, lit: '#ffc070', eyes: 'wide', seed: 5, glow: 0.42 }, M1 = A5.foeTall(C, foot, 610, { ...F, armF: [[874, 330], [838, 214], { hand: 'open', r: [40, 33, 22] }] }); A5.foeArm(C, M1, M1.at(24, 0.02), [924, 420], [838, 372], k, { hand: 'open', r: [44, 36, 23] }); }
  // the fire: out of the mouth, down over the sill, along the floor and up the hem
  C.raw(`<path d="${smooth([[M[0] - 60, M[1] + 30], [M[0] + 120, M[1] + 60], [foot[0] - 40, foot[1] - 30], [foot[0] + 60, foot[1] + 16], [foot[0] - 140, foot[1] + 20], [M[0], M[1] + 96]], true, 0.8)}" fill="#0a0402" opacity="0.6" filter="url(#soft)"/>`);
  // one blaze: it fills the mouth, tears out of it forward and low, and runs along the flags to the foe
  const sx = 0.8, tg = (x, y, d, l, w, b, sd) => A2.tongue([M[0] + x * sx, M[1] + y], d, l, w, b, sd), rb = (q, W, sd) => A.ribD(q.map(e => [M[0] + e[0] * sx, M[1] + e[1]]), W, 30, 0.2, sd);
  const body = [T.arch(-4), rb([[0, -44], [80, -26], [160, 22], [240, 74], [330, 112], [430, 128]], [58, 56, 40, 30, 27, 16], 4), tg(20, -64, -30, 210, 30, 34, 2), tg(70, -40, -18, 270, 30, -26, 5), tg(120, 0, -34, 190, 26, 30, 9), tg(30, -16, 12, 250, 28, 24, 7), tg(170, 40, -52, 150, 24, 30, 3), tg(210, 70, -30, 240, 28, 34, 6), tg(270, 96, -66, 190, 26, 26, 8), tg(320, 116, -44, 150, 24, -30, 4), tg(370, 128, -74, 230, 28, 28, 1), tg(420, 134, -58, 130, 20, 30, 12), tg(140, 60, 20, 130, 17, -26, 10), tg(230, 96, 14, 150, 15, 22, 11)];
  C.def('<clipPath id="atc"><path clip-rule="evenodd" d="M-60,-60H1240V700H-60ZM904,330H1000V446H904Z"/></clipPath>'); C.raw('<g clip-path="url(#atc)">');
  // its body deep orange, the tongues in it brighter, each apart from the next: no blank slab
  A2.tornFire(C, body, [], { seed: 8, eat: 1, r: [9, 24, 44], cols: ['#963a10', '#c65c1c', '#e4842c', '#f4a646'], glow: 0 }); A2.tornFire(C, [tg(-10, -84, 4, 200, 21, 26, 30), tg(-24, -50, 12, 250, 24, -22, 31), tg(-14, -16, 8, 190, 19, 20, 32), tg(60, -62, -24, 150, 18, 30, 33), tg(110, -10, -30, 170, 19, 28, 34), tg(150, 22, 26, 210, 24, -24, 35), tg(120, 34, 30, 150, 16, 18, 36), tg(200, 58, -46, 140, 18, 30, 37), tg(230, 84, 18, 200, 21, 22, 38), tg(270, 92, -58, 170, 21, -26, 39), tg(330, 120, -40, 130, 19, 30, 40), tg(370, 128, -72, 210, 23, 28, 41), tg(410, 136, -50, 110, 16, -24, 42), tg(300, 122, 4, 140, 16, 16, 43)], [], { seed: 11, eat: 0.7, warp: 26, r: [4, 10, 17], cols: ['#d4691e', '#f09a38', '#ffcf72', '#fff4d0'], glow: 0 });
  C.raw('</g>');
  for (const [x, y, d, l, w] of [[262, -74, -40, 54, 9], [330, -34, -62, 46, 8], [190, -118, -30, 40, 7], [400, -60, -70, 40, 7], [300, 18, -48, 34, 6]]) A2.tornFire(C, [tg(x, y, d, l, w, 40, x)], [], { seed: x, r: [2, 4.4, 8], warp: 12, glow: 0.3, eat: 0 });
  for (let i = 0; i < 40; i++) { const t = r(), p = [M[0] + t * 300, M[1] - 30 + t * 90 - r() * 190 * (0.4 + t)]; PV.fleck(C, p, 1.6 + r() * 3, [1, -0.4 - r() * 0.6], 3 + r() * 4); }
  // the door, swung out toward us on its left hinge: a slab of iron with its own thickness, hot on the inside
  const hx = M[0] - T.mw - 8, y0 = M[1] + 8, y1 = M[1] - T.mh - 6, D = [[hx, y1 + 16], [hx - 84, y1 - 6], [hx - 84, y0 + 44], [hx, y0]]; C.raw(`<path d="${A2.PL(D.map(p => [p[0] - 9, p[1] + 5]))}" fill="#120a07" stroke="${INK}" stroke-width="5"/><path d="${A2.PL(D)}" fill="#6a4030" stroke="${INK}" stroke-width="5"/><path d="${A2.PL(D.map((p, i) => [p[0] + (i === 0 || i === 3 ? -12 : 12), p[1] + (i < 2 ? 16 : -16)]))}" fill="#c06a34" stroke="#2a1008" stroke-width="3"/>`); PV.halo(C, [hx - 30, (y0 + y1) / 2], 70, 0.6, '#ffb050'); for (const t of [0.2, 0.8]) PV.rivet(C, A2.lerp(D[1], D[2], t).map((v, i) => v + (i ? 0 : 6)), 5, '#a88a70');
  const eye = [hx - 90, (y0 + y1) / 2 + 24]; C.raw(`<path d="M${f(eye[0] + 4)},${f(eye[1] - 22)}q-34,20 0,44" stroke="${INK}" stroke-width="15" fill="none"/><path d="M${f(eye[0] + 4)},${f(eye[1] - 22)}q-34,20 0,44" stroke="#8a7464" stroke-width="8" fill="none"/>`);
  // him, lying back on the hook
  const hk = [eye[0] - 14, eye[1]], dir = [-0.93, -0.36], P = t => [hk[0] + dir[0] * t, hk[1] + dir[1] * t], gp = Math.atan2(-dir[1], -dir[0]) * 57.3; A2.shadow(C, 170, 596, 160, 14);
  const IR = { col: '#5a504a', dark: '#17110e', lite: '#b88a68', w: 3, lx: 1 }, hook = X => A.tube(X, [P(212), P(100), P(-6), [hk[0] + 12, hk[1] - 2], [hk[0] + 18, hk[1] + 14], [hk[0] + 6, hk[1] + 24]], 14, 10, IR);
  M4.man(C, { torso: -24, head: 16, thigh_n: 10, shin_n: 22, thigh_f: -46, shin_f: 8, apron: 6 }, { at: [176, 340], scale: 0.9, hide: ['flask'], fore: [1, 1.3], lit: { dx: 8, dy: 3, rim: '#ffb060' } }, { n: { to: P(158), grip: gp }, f: { to: P(78), grip: gp, front: true }, both: hook }).put();
  return C.svg();
};
