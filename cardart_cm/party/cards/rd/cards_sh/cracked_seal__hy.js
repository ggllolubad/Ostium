'use strict';
// Cracked Seal (SC; restaged by F3, 2026-12-23). A vaulted passage under the Abbey; close by, in its left wall, an oak door shut with a seal as big as a shield: a ring of cut stone, red wax poured in it, a flame stamped in the wax. A foe has swung a sledge at it -> the head stands on the seal's edge, chips fly -> the seal has split from there right through, stone and wax, and what it kept in comes out of the crack as cold white light, over the foe's sleeves.
// Close, along the passage. Anchor: the sledge's face on the seal. Layers: passage, door -> writs, seal, crack -> beams -> foe -> sledge, both arms -> chips, flash.
const K = require('../r2kit'), A5 = require('../parts_al5'), W = require('../parts_bw'), X = require('../parts_sh3'), N = require('../parts_fxc'), { H, G, PV } = X, { hy } = K;
module.exports = () => { const C = hy.card('cracked_seal', { land: [420, 230], course: 'frost' }), c = N.sealPassage(C), Z = N.greatSeal(C, c, { part: 'writs' }), Q = Z.Q, hw = Z.hw, q = L => L.map(p => Q(p[0], p[1], hw));
  const ht = Q(0.5, 0.52, hw), cr = q([[0.5, 0.52], [0.41, 0.45], [0.42, 0.31], [0.27, 0.25], [0.22, 0.07], [0.05, 0.05], [0.02, -0.13], [-0.16, -0.17], [-0.18, -0.37], [-0.34, -0.5], [-0.33, -0.67], [-0.49, -0.8], [-0.52, -0.91]]), half = (L, dx, dy) => X.clip(C, X.PL(L), () => G.group(C, `transform="translate(${dx},${dy})"`, () => N.greatSeal(C, c, { part: 'seal' })));
  // the seal in its two halves, the far one pushed down and off the door
  half([[ht[0] + 60, -20], ...cr, [cr[12][0] - 30, 640], [-20, 640], [-20, -20]], 0, 0); half([[ht[0] + 60, -20], ...cr, [cr[12][0] - 30, 640], [1140, 640], [1140, -20]], 9, 8);
  const c2 = cr.map(p => [p[0] + 4, p[1] + 3]);
  for (const L of [[[0.52, 0.5], [0.3, 0.62], [0.22, 0.6], [0.02, 0.74]], [[0.56, 0.46], [0.64, 0.3], [0.61, 0.2], [0.72, 0.02]], [[-0.2, -0.38], [-0.06, -0.44], [-0.02, -0.56]], [[0.2, 0.1], [0.04, 0.24], [-0.02, 0.22], [-0.16, 0.34]]]) { G.line(C, q(L), 4, '#160404', 0.95, 0); G.line(C, q(L).map(p => [p[0] + 2, p[1] + 2]), 1.8, '#ffb8a0', 0.6, 0); }
  N.lightCrack(C, c2, 9, { thru: 0.62, gl: 0.8, glow: '#48acff' });
  const lit = '#c4e8ff', F = H.foe(C, [948, 1080], 1000, { k: 1.46, face: -1, mark: 'none', bend: [0, 0, 0, -8, -34], head: 10, L: [420, 260], lit, eyes: 'wide', seed: 6, far: null, shadow: false });
  N.beams(C, [[c2[3], c2[5], [860, 330], [840, 470], 0.9], [c2[7], c2[9], [860, 560], [690, 720], 1]], { op: 0.95, col: '#6cc0ff' }); X.path(C, 'M804,384H856V458H818Z', F.col);
  const ax = [-0.86, 0.51], hd = [0.51, 0.86], sl = part => W.sledge(C, [ht[0] + 4, ht[1] + 2], ax, hd, { len: 370, W: 74, H: 92, part }), s0 = sl('none'), tube = (a, b) => X.A.tube(C, [s0.h(a), s0.h((a + b) / 2), s0.h(b)], 21, 23, { col: '#7a5434', dark: '#22150c', lite: '#e0b47c', lx: -1, w: 4 }), g1 = s0.h(196), g2 = s0.h(286);
  tube(-58, 300); const u = hd, sn = F.at(24.4, 0.1), sf = F.at(24.8, 0.6);
  A5.foeArm(C, F, sf, [796, 330], [g1[0] + 22, g1[1] - 4], 1.4, { hand: null, lw: 3.6 }); PV.gripFist(C, g1, u, 1.36, { col: F.col, rim: F.rim, op: 0.95, lw: 3 });
  A5.foeArm(C, F, sn, [832, 552], [g2[0] + 24, g2[1] + 10], 1.4, { hand: null, lw: 3.6 }); tube(262, 376); PV.gripFist(C, g2, u, 1.36, { col: F.col, rim: F.rim, op: 0.95, lw: 3 }); sl('head');
  PV.halo(C, ht, 70, 0.6, '#d0f0ff');
  N.bits(C, [[ht[0] - 34, ht[1] - 52, 13, 20, '#8c949e'], [ht[0] + 8, ht[1] - 76, 9, 60, '#9c2018'], [ht[0] - 74, ht[1] - 74, 9, 100, '#7c848e'], [ht[0] - 4, ht[1] + 62, 12, 10, '#a82c20'], [ht[0] + 40, ht[1] + 84, 8, 140, '#8c949e'], [ht[0] - 60, ht[1] - 118, 6, 30, '#a82c20'], [ht[0] + 46, ht[1] + 136, 11, 75, '#9c2018'], [ht[0] + 16, ht[1] + 190, 7, 15, '#8c949e'], [ht[0] - 100, ht[1] - 30, 6, 50, '#8c949e']]);
  return C.svg(); };
