'use strict';
// Athanor (B+ pass 2026-12-22). A house of furnaces. The great brick athanor stands in the middle; he hauls its iron door open with a long hook,
// lying back on it -> the banked fire leaps out of the mouth, low and hard, across the floor -> the foe before it throws an arm across its face,
// its robe alight along the hem.
// Layers: house -> athanor -> foe -> fire -> door -> him -> hook -> fists.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), E3 = require('../parts_el3'), A2 = require('../parts_al2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_athanor', { land: [560, 420] }), c = A2.furnaceHouse(C), T = A2.athanor(C, c, { x: 0.16 }), M = T.m, r = PV.rng11(4), L = [M[0], M[1] - 60];
  PV.halo(C, [M[0], M[1] - 40], 420, 0.6, '#ff9a3c');
  const foot = c.P(1.55, 0, 1.75), k = c.s(1.75) * 1.8 / 490; PV.halo(C, [foot[0] - 40, foot[1] - 280], 260, 0.4, '#ff9a48'); A2.shadow(C, foot[0] + 30, foot[1], 150, 16);
  E3.stand(C, foot, k, { bend: [-10, 0, 14, 40, 60], dy: [30, 0, 0, 6, 12], face: -1, head: 16, L, lit: '#ffb060', eyes: 'wide', seed: 5, glow: 0.34, nearTop: true, far: { el: [128, -190], wr: [150, -110], hand: 'open', sh: [72, -250] } });
  PV.sleeve(C, [974, 352], [858, 336], [972, 250], 1.12, { hand: 'fist', rim: '#ffb060', op: 0.9, lw: 3.6 });
  // the fire: out of the mouth, down over the sill, along the floor and up the hem
  const G = [foot[0] - 70, foot[1] - 8], mouth = T.arch(-2), body = A.ribD([[M[0] + 20, M[1] - 40], [M[0] + 90, M[1] - 14], [M[0] + 170, M[1] + 40], [M[0] + 250, M[1] + 92], [G[0] + 50, G[1] - 14]], [58, 56, 44, 38, 30], 40, 0.12, 5), lk = [[60, -44, -34, 210, 34, 26, 2], [120, -6, -30, 230, 36, 30, 5], [40, -70, -22, 150, 26, -22, 9], [190, 46, -36, 190, 34, 30, 4], [250, 78, -44, 170, 32, 34, 7], [300, 110, -52, 210, 34, 28, 6], [352, 122, -62, 190, 30, 26, 8], [140, 60, 14, 120, 16, -20, 3], [392, 126, -50, 110, 22, 24, 1], [90, -20, -48, 130, 24, 30, 6]];
  A2.fireBody(C, [mouth, body, ...lk.map(q => A2.tongue([M[0] + q[0], M[1] + q[1]], q[2], q[3], q[4], q[5], q[6]))], { seed: 8, r: [9, 26, 44], warp: 20, glow: 0.4, cols: ['#a4460f', '#dd7420', '#f9a840', '#ffd98a'] });
  for (const [q, w] of [[[[-30, -10], [60, -26], [140, 0], [220, 20]], 13], [[[70, 20], [150, 56], [240, 96], [320, 112]], 15], [[[120, -40], [180, -50], [240, -96]], 9], [[[250, 70], [310, 60], [350, -10]], 10], [[[330, 116], [380, 96], [420, 40]], 9]]) C.raw(`<path d="${A.ribD(q.map(e => [M[0] + e[0], M[1] + e[1]]), [0.5, w * 0.7, w, w * 0.6, 0.5], 30, 0.1, w)}" fill="#fff6cc" opacity="0.7" filter="url(#soft)"/>`);
  for (const [x, y, d, l, w] of [[250, -72, -40, 46, 9], [330, -30, -58, 38, 8], [180, -110, -34, 34, 7]]) A2.fireBody(C, [A2.tongue([M[0] + x, M[1] + y], d, l, w, 30, x)], { seed: x, r: [2, 5, 9], warp: 5, glow: 0.3 });
  for (let i = 0; i < 40; i++) { const t = r(), p = [M[0] + t * 380, M[1] - 30 + t * 90 - r() * 190 * (0.4 + t)]; PV.fleck(C, p, 1.6 + r() * 3, [1, -0.4 - r() * 0.6], 3 + r() * 4); }
  // the door, swung out toward us on its left hinge: a slab of iron with its own thickness, hot on the inside
  const hx = M[0] - T.mw - 8, y0 = M[1] + 8, y1 = M[1] - T.mh - 6, D = [[hx, y1 + 16], [hx - 84, y1 - 6], [hx - 84, y0 + 44], [hx, y0]]; C.raw(`<path d="${A2.PL(D.map(p => [p[0] - 9, p[1] + 5]))}" fill="#120a07" stroke="${INK}" stroke-width="5"/><path d="${A2.PL(D)}" fill="#6a4030" stroke="${INK}" stroke-width="5"/><path d="${A2.PL(D.map((p, i) => [p[0] + (i === 0 || i === 3 ? -12 : 12), p[1] + (i < 2 ? 16 : -16)]))}" fill="#c06a34" stroke="#2a1008" stroke-width="3"/>`); PV.halo(C, [hx - 30, (y0 + y1) / 2], 70, 0.6, '#ffb050'); for (const t of [0.2, 0.8]) PV.rivet(C, A2.lerp(D[1], D[2], t).map((v, i) => v + (i ? 0 : 6)), 5, '#a88a70');
  const eye = [hx - 90, (y0 + y1) / 2 + 24]; C.raw(`<path d="M${f(eye[0] + 4)},${f(eye[1] - 22)}q-34,20 0,44" stroke="${INK}" stroke-width="15" fill="none"/><path d="M${f(eye[0] + 4)},${f(eye[1] - 22)}q-34,20 0,44" stroke="#8a7464" stroke-width="8" fill="none"/>`);
  // him, lying back on the hook
  const s = 0.9, o = { at: [176, 340], scale: s, hide: ['flask'] }, hk = [eye[0] - 14, eye[1]], dir = [-0.93, -0.36], P = t => [hk[0] + dir[0] * t, hk[1] + dir[1] * t], R = A.fig(C, { torso: -24, head: 16, thigh_n: 10, shin_n: 22, thigh_f: -46, shin_f: 8, apron: 6 }, o, { n: P(104), f: P(30) }); PV.log('al_athanor', `dn ${R.dn} df ${R.df} head ${R.bbox('head').map(Math.round)} M ${M.map(Math.round)} hk ${hk.map(Math.round)}`); A2.shadow(C, 170, 596, 160, 14); K.lit(C, () => R.draw(), { dx: 8, dy: 3, rim: '#ffb060' });
  const IR = { col: '#5a504a', dark: '#17110e', lite: '#b88a68', w: 3, lx: 1 }; A.tube(C, [P(210), P(100), P(-6), [hk[0] + 12, hk[1] - 2], [hk[0] + 18, hk[1] + 14], [hk[0] + 6, hk[1] + 24]], 13, 9, IR); R.top(['hand_f', 'hand_n']);
  return C.svg();
};
