'use strict';
// Spire Storm (WD, 2026-12-23). The tallest spire of the plain from foot to tip. From the stump of its fallen neighbour the Elementalist has called the storm on it -> the bolt takes its tip and forks down the whole height of it, light in every pit -> at its foot it runs out over the ground through every foe, each swollen with venom, green in the seams.
// Anchor: the lit spire. Layers: sky, far spires, plain -> spire, bolt down it -> roads over the ground -> far foes, near foes -> stump, him.
const K = require('../r2kit'), PV = require('../parts_pv'), M2 = require('../parts_el2'), H = require('../parts_wo2'), G = require('../parts_wo1'), D = require('../parts_wo4'), { hy } = K;
module.exports = () => { const C = hy.card('w_hive_spire_storm', { land: [470, 300], course: 'lightning' }), hz = 400, lit = '#e4d0ff', vio = ['#7c34f0', '#dcc4ff', '#ffffff'], sx = 470;
  D.hiveSky(C, hz, { seed: 23, cols: ['#0a0818', '#241c40', '#6c589c', '#d4c4f0'] }); PV.halo(C, [sx, 40], 420, 0.9, '#a070ff'); for (const [x, h, w, z, sd] of [[60, 190, 36, 0.66, 31], [210, 130, 26, 0.76, 33], [720, 170, 32, 0.7, 35], [650, 110, 20, 0.84, 37]]) D.spire(C, [x, hz + 6], h, w, { haze: z, seed: sd, pits: 6 });
  D.spirePlain(C, hz, { L: [sx, 560], seed: 12, v: sx, warm: '#e8d8ff' });
  const Z = (q, w, o) => H.zig(C, q, w, { cols: vio, ...o });
  PV.halo(C, [sx, 300], 330, 0.6, '#9458ff'); const S = D.spire(C, [sx, 520], 476, 104, { seed: 14, pits: 30, green: 22, glowCol: '#c890ff', side: 2, lit: '#f0dcff', col: '#7c688c' }); G.shade(C, sx, 522, 190, 16, 0.5, '#0c0612');
  // the bolt: into the tip, down the ribs in three forks
  const s = (t, u) => S.at(t, u), tip = s(0.985, 0); D.bolt(C, [[566, -26], [520, 4], [tip[0], tip[1]]], 20, 10, { seed: 4, br: 3, len: 60, cols: vio });
  const dot = (q, r) => C.raw(`<circle cx="${q[0]}" cy="${q[1]}" r="${r}" fill="#fff"/>`), b0 = [s(0.0, -0.75), s(0.0, -0.1), s(0.0, 0.8)];
  Z([tip, s(0.86, 0.2), s(0.72, -0.3), s(0.56, 0.3), s(0.4, -0.2), s(0.22, 0.2), b0[1]], 10, { seed: 6, br: 9, len: 36, amp: 0.1 }); Z([s(0.72, -0.3), s(0.54, -0.6), s(0.36, -0.7), s(0.18, -0.5), b0[0]], 6.5, { seed: 8, br: 5, len: 30 }); Z([s(0.56, 0.3), s(0.38, 0.6), s(0.2, 0.55), b0[2]], 6.5, { seed: 10, br: 5, len: 30 }); dot(tip, 8); dot(s(0.72, -0.3), 4.6); dot(s(0.56, 0.3), 4.6);
  const F = [[92, 522, 206, 1, 4], [776, 518, 200, -1, 6], [270, 594, 266, 1, 8], [606, 598, 272, -1, 5]], ft = [b0[0], b0[2], b0[1], b0[1]];
  F.forEach(([x, y], i) => Z([ft[i], [(ft[i][0] + x) / 2, (ft[i][1] + y) / 2 + (i % 2 ? 10 : -4)], [x, y - 6]], i > 1 ? 11 : 9, { seed: 20 + i, br: 4, amp: 0.08, len: 54, glow: 1.4 })); b0.forEach(q => dot(q, 3)); PV.halo(C, [sx, 520], 150, 0.8, '#d0a8ff');
  const foe = ([x, y, h, face, sd], bend, head, wp, ar) => { const k = h / 1.8, m = -face, z = q => [x - q[0] * k * m, y - q[1] * k], kk = h / 610; G.shade(C, x, y + 2, h * 0.3, h * 0.03, 0.7, '#0c0612'); const M = H.struck(C, () => { H.armed(C, { rim: lit }, z(wp[0]), z(wp[1]), z(wp[2]), kk, face > 0 ? 180 - wp[3] : wp[3], { L: h * 0.25, lw: 2.6, ...wp[4] }); return require('../parts_al5').foeTall(C, [x, y], h, { k: kk, w: [112, 116, 112, 92, 44], face, bend: bend.map(e => -e * k * m), head, L: [sx, 300], lit, rimW: 3.4, glow: 0.12, eyes: 'wide', seed: sd, shadow: false, armN: [z(ar[0]), z(ar[1]), { hand: 'open', flip: face < 0, lw: 2.8 }] }); }, { k: h / 760, seed: sd, col: '#7c34f0', lite: '#e4d0ff', threads: 3 }); D.swell(C, M, kk, { seed: sd, sd: 1 }); };
  foe(F[0], [0.04, 0.02, 0, -0.06, -0.12], -8, [[-0.2, 1.36], [-0.42, 1.2], [-0.5, 1.5], -76, { side: 1 }], [[0.24, 1.14], [0.42, 1.5]]);
  foe(F[1], [0, 0, 0, -0.04, -0.06], 4, [[-0.2, 1.36], [-0.44, 1.18], [-0.46, 1.5], -96, { side: 1 }], [[0.26, 1.16], [0.36, 1.5]]);
  foe(F[2], [0.06, 0.04, 0.02, -0.06, -0.14], -10, [[-0.2, 1.36], [-0.44, 1.06], [-0.54, 1.18], -84, { kind: 'spear', L: 104, back: 262 }], [[0.28, 1.2], [0.32, 1.6]]);
  foe(F[3], [-0.06, -0.02, 0.0, 0.06, 0.16], 14, [[-0.2, 1.36], [-0.4, 1.22], [-0.34, 1.58], -96, { side: 1 }], [[0.32, 1.0], [0.56, 1.02]]);
  // the stump he stands on
  const bx = 948, ty = 392; D.spireStump(C, [bx, 640], 640 - ty, 172, { seed: 5 });
  const k = 0.56, R = M2.mage(C, { torso: -8, head: -10 }, { at: [bx + 6, ty - 292 * k], scale: k, mirror: true, course: 'lightning', lit: { dx: -5, dy: 3, rim: '#ecdcff' } }, { f: { to: [856, 150], open: true, spread: 0.7, bend: 1, len: 1.2, tips: ['lightning', 'lightning', 'lightning', 'lightning', 'lightning'] }, n: { to: [866, 236], open: true, spread: 0.6, bend: 1, len: 1 } });
  G.shade(C, bx + 6, ty + 3, 84, 9, 0.7, '#0c0612'); require('../parts_ve4a').bright(C, 1.24, () => R.draw(), [1.02, 0.98, 1.06]); R.eye(); Z([[838, 138], [760, 96], [680, 112], [590, 66], [tip[0] + 14, tip[1] + 12]], 6, { seed: 5, br: 5, amp: 0.1, len: 50 });
  return C.svg(); };
