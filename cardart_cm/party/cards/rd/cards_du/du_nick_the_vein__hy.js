'use strict';
// Nick (helper G, 2026-12-22). A rose garden in high summer. The foe reaches over a low trellis -> his blade has come across its rail, no farther than it needs -> the tip has just opened the back of the hand -> one drop has landed on a white rose.
// Anchor: the tip on the hand; the drop on the rose. Layers: garden -> foe, axe -> him -> rapier -> trellis -> the blade's near part -> hand, nick -> roses, drop.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), T3 = require('../parts_du3'), T = require('../parts_du7'), T5 = require('../parts_du5'), X = require('../parts_x1'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_nick_the_vein', { land: [720, 350] }), L = [560, 40], lit = '#fffbd0'; T.roseGarden(C);
  const M = Y.foe(C, [[1020, 900], [1014, 720], [998, 540], [976, 400], [952, 288]], 1.2, -1, { L, lit, eyes: 'wide', seed: 4, head: 12, rimW: 5, glow: 0.14 });
  M.axe([1040, 420], [1104, 330], [1086, 214], -86, 90, 74, -1, 130);
  const g = [410, 500], p = [742, 388], a = U.ang(g, p), len = Math.hypot(p[0] - g[0], p[1] - g[1]);
  const o = { at: [206, 660], scale: 1.45, hide: ['rapier', 'dagger'] }, R = U.fit(C, 'duelist', { torso: 8, head: 4, cape: 12, sash: 6 }, o, { n: g, f: [40, 620] }); K.lit(C, () => R.draw(), { dx: 6, dy: 6, rim: '#fffbd0' }); T.nearRim(C, R);
  U.rapier(C, g, a, len, { k: 1.8 }); R.top(['hand_n']);
  T.trellis(C, -20, 664, 536, 760, { s: 118, w: 17 });
  // the hand, large, its back to us
  { const wr = [800, 410], u = [-0.97, -0.22]; PV.foeHand(C, wr, u, 1.75, { type: 'open', col: '#0d0b09', rim: '#fff4c8', op: 0.95, lw: 2.6, flip: true }); M.arm([972, 398], [950, 452], [wr[0] + 20, wr[1] + 5], null); T.cuffBand(C, [wr[0] + 14, wr[1] + 3], u, 36, 30); }
  T.inside(C, T.PL([[560, 200], [900, 200], [900, 612], [560, 612]]), () => U.rapier(C, g, a, len, { k: 1.8, part: 'blade' }));
  T5.slashOn(C, [p[0] - 8, p[1] - 15], [p[0] + 11, p[1] + 14], 6, [], { bow: 0 }); T.run(C, [[p[0] + 4, p[1] + 8], [p[0] + 1, p[1] + 24], [p[0] + 5, p[1] + 42]], 4.6);
  // roses: the white one with the drop on it, others about it
  const lf = l => { for (const [x, y, d, z, c] of l) T.roseLeaf(C, [x, y], d, z, { col: c || '#4c6a34' }); };
  for (const q of [[[640, 640], [672, 590], [736, 548]], [[-10, 600], [90, 556], [190, 534], [300, 552]], [[330, 640], [400, 580], [500, 540], [590, 556]]]) { X.line(C, q, 12, '#141c0c'); X.line(C, q, 6.5, '#5c7a3c'); }
  lf([[690, 570, 160, 84], [770, 580, 20, 92, '#5c7c3c'], [700, 590, 100, 60], [792, 546, -18, 64], [520, 540, 200, 60], [540, 530, -30, 58, '#5c7c3c'], [440, 566, 220, 58], [120, 548, 190, 66], [150, 536, -24, 60, '#5c7c3c'], [250, 545, 30, 62], [60, 590, 150, 60, '#5c7c3c'], [330, 590, -10, 54], [600, 590, 40, 54]]);
  T.rose(C, [506, 540], 36, { seed: 5, a: 0.5 }); T.rose(C, [402, 586], 34, { seed: 8, a: 1.1, col: '#e4a094', dark: '#7c342c', lite: '#ffe4d8' }); T.rose(C, [128, 550], 42, { seed: 8, a: 0.3, col: '#e4a094', dark: '#7c342c', lite: '#ffe4d8' }); T.rose(C, [262, 578], 34, { seed: 6, a: 0.9 }); T.rose(C, [736, 540], 68, { seed: 4, a: 0.2, w: 4.5, col: '#fffaf0', dark: '#a89c80' });
  // the drop: one falling, one landed on the petal nearest us
  T.bead(C, [744, 462], 7, { long: 1.5 }); T.bead(C, [716, 512], 12); for (const [x, y, r] of [[694, 500, 3.4], [738, 498, 3], [702, 530, 2.8], [734, 528, 3.4]]) C.raw(`<circle cx="${x}" cy="${y}" r="${r}" fill="#b4140e" stroke="#2c0303" stroke-width="1.5"/>`);
  return C.svg();
};
