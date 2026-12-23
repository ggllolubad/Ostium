'use strict';
// Kindling Line (redrawn 2026-12-23). A mown field at dusk; a long train of straw has been laid across it. At the left, on one knee, he has just shot a burning bolt into the near end of the straw -> the fire has run along the whole line -> and four foes, who were crossing it with weapons up, stand in it: every hem is alight, the farthest just catching.
// 3D: the line runs from him at the left, middle distance, toward us at the right. Layers: field -> foes far to near, each with the fire behind and before its hem -> him -> bolt in the straw.
const K = require('../r2kit'), A = require('../parts_pv'), X1 = require('../parts_x1'), Y = require('../parts_x2'), Z = require('../parts_pv3'), S = require('../parts_pvs'), G = S.G, V = require('../parts_pv5'), Q6 = require('../parts_pv6'), PR = require('../parts_pvr'), U = require('../parts_du2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('pv_kindling_line', { land: [560, 420] }), lit = '#ffb060', r = A.rng11(5); A.stubble(C, { sky: ['#1c1a2a', '#b8683c'], field: ['#8a6030', '#1c120c'], seed: 6, gy: 340, stooks: [] });
  C.raw('<rect x="-10" y="592" width="1140" height="40" fill="#1c120c" filter="url(#soft)"/>');
  const LN = [[392, 482], [470, 472], [560, 470], [700, 486], [850, 520], [1000, 566], [1140, 620]], at = x => { for (let i = 1; i < LN.length; i++) if (x <= LN[i][0]) { const a = LN[i - 1], b = LN[i], t = (x - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * t; } return 620; }, kk = x => 0.4 + 0.5 * Math.max(0, (x - 300) / 800);
  A.halo(C, [720, 470], 470, 0.7, '#ff8a30');
  // the straw itself: a low ridge, dark where it has burnt
  C.raw(`<path d="${smooth(LN, false)}" stroke="#0c0704" stroke-width="30" fill="none" opacity="0.7" filter="url(#soft)"/>`); for (let i = 0; i < 260; i++) { const x = 392 + r() * 736, y = at(x) + (r() - 0.35) * 22 * kk(x), k = kk(x), a = (r() - 0.5) * 1.6; X1.line(C, [[x - Math.cos(a) * 15 * k, y - Math.sin(a) * 9 * k], [x + Math.cos(a) * 15 * k, y + Math.sin(a) * 9 * k]], 1.6 + k * 1.6, r() < 0.4 ? '#1a0e06' : r() < 0.6 ? '#c89048' : '#7a4c20', 0.9); }
  const seg = (x0, x1, H, sd, n) => S.blaze(C, [x0, at(x0) + 6], [x1, at(x1) + 6], H, { n, seed: sd, lean: 0.12, glow: 0.3 });
  // foe: x, scale, weapon. The fire stands behind its hem, then the foe, then lower fire over the hem
  const foe = (x, k, wp, sd, head, eyes = 'wide') => { const y = at(x) + 8, P = (a, b) => [x + a * k, y - b * k]; seg(x - 90 * k, x + 100 * k, 150 * k, sd, 4); const M = Y.foe(C, [P(6, -14), P(4, 104), P(-4, 214), P(-18, 304), P(-24, 352)], k, -1, { L: [x - 40, y + 60], lit, eyes, seed: sd, head, rimW: 2.4 + 2 * k, alw: 2 + 2.4 * k, glow: 0.12 }); if (wp === 'axe') { M.axe(P(20, 290), P(88, 330), P(96, 422), -80, 130 * k, 78 * k, -1, 70 * k); M.arm(P(-28, 280), P(-96, 236), P(-128, 306), 'open', true); } if (wp === 'sword') { M.sword(P(20, 290), P(92, 316), P(104, 410), -74, 200 * k, 11 * k + 1); M.arm(P(-28, 280), P(-90, 216), P(-140, 240), 'open'); } if (wp === 'cleaver') { M.cleaver(P(18, 290), P(90, 326), P(86, 418), -96, 1); M.arm(P(-28, 280), P(-100, 250), P(-116, 330), 'open', true); } if (wp === 'none') { M.arm(P(20, 290), P(86, 330), P(110, 416), 'open', true); M.arm(P(-28, 280), P(-86, 216), P(-40, 170), 'open'); }
    seg(x - 74 * k, x + 84 * k, 78 * k, sd + 5, 4); };
  foe(520, 0.42, 'none', 7, -10); seg(560, 620, 62, 21, 3); foe(666, 0.52, 'sword', 11, -6); seg(716, 778, 70, 23, 3); foe(828, 0.63, 'cleaver', 14, -14); seg(890, 950, 78, 26, 3); foe(1000, 0.74, 'axe', 5, -4); seg(1050, 1140, 84, 28, 3);
  seg(398, 460, 50, 30, 3);
  // him, down on one knee at the near end of the straw, the bow just let go
  { const s = 0.62, o = { at: [116, 432], scale: s, lit: { dx: 5, dy: 4, rim: lit } }; G.soft(C, 140, 556, 130, 10, 0.7); G.bowman(C, { torso: 10, head: 4, thigh_f: -63, shin_f: 44, thigh_n: -18, shin_n: 78 }, o, { deg: 16, cant: 42, span: 1.25 }).put(); }
  // the bolt, burning, in the first of the straw
  { const p = [408, 482], u = [0.9, 0.436]; A.streak(C, [262, 412], [366, 462], 9, { lines: 3, col: '#ffd9a0' }); A.bolt(C, [p[0] + u[0] * 30, p[1] + u[1] * 30], u, 92, { w: 9, head: 'iron', keep: [28, 100], vane: '#f0dcb0' }); S.blaze(C, [396, 492], [446, 488], 50, { n: 3, seed: 3, glow: 0.4 }); }
  for (let i = 0; i < 34; i++) A.fleck(C, [360 + r() * 740, 120 + r() * 300], 1.2 + r() * 2, [0.2, -1], 3 + r() * 3);
  return C.svg();
};
