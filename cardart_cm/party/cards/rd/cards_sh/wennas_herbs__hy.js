'use strict';
// Wenna's Herbs (SB, 2026-12-23). A porch over a herb garden, bees about, bunches drying on the beam. The Billman's sleeve is torn open at the shoulder, the skin under it green with poison -> the Alchemist presses a fistful of crushed fresh leaves on it -> the green runs together in his veins toward the leaves and into them: those next to the skin have already gone black.
// Close, two half figures. Anchor: the middle of the Billman's near upper arm. Layers: garden -> porch -> Billman -> bare green skin -> leaves -> Alchemist, his fist over their stalks -> beam, bunches -> bees.
const K = require('../r2kit'), BM = require('../parts_bm'), B7 = require('../parts_bm7'), Z = require('../parts_al6'), G = require('../parts_wo1'), H = require('../parts_sh2'), { hy } = K;
module.exports = () => { const C = hy.card('wennas_herbs', { land: [430, 330] }), c = H.herbPorch(C), lit = '#fff0c0';
  const P = BM.man(C, { at: [332, 560], scale: 1.42, noBill: true, pose: { torso: -2, head: 12 }, n: [404, 524], f: [446, 506], lit, dx: 5 }); H.halo(C, 0.3, () => P.put());
  const S = P.S.n, E = P.El.n, w = H.lerp(S, E, 0.56), a = Math.atan2(E[1] - S[1], E[0] - S[0]) / H.D2, wad = [w[0] + 38, w[1] + 4];
  // the bare arm seen through the torn sleeve: skin, with the green standing in its veins and running toward the leaves
  { const t = a * H.D2, q = (x, y) => [w[0] + 2 + x * Math.cos(t) - y * Math.sin(t), w[1] + x * Math.sin(t) + y * Math.cos(t)], d = K.smooth([q(-62, -22), q(-40, -38), q(0, -36), q(36, -38), q(60, -20), q(66, 6), q(44, 34), q(6, 38), q(-34, 38), q(-62, 18)], true, 0.8), v = (g, z) => { H.line(C, g, z * 2.6, '#7c9c30', 0.4); H.line(C, g, z, '#2c4a10', 0.95); };
    H.body(C, d, { col: '#c08a68', dark: '#4a2416', lite: '#ffe4c4', w: 5, r: 12, sh: [4, 6], inside: () => { C.raw(`<ellipse cx="${wad[0] - 6}" cy="${wad[1]}" rx="44" ry="52" fill="#4c6418" opacity="0.6" ${G.blur(C, 11)}/>`); for (const [g, z] of [[[q(-58, 4), q(-34, 10), q(-12, 2), wad], 4], [[q(-44, 30), q(-22, 22), q(-6, 10), wad], 3], [[q(-40, -30), q(-24, -14), q(-8, -8), wad], 3.4], [[q(52, 20), q(30, 14), wad], 3.6], [[q(30, 34), q(22, 18), wad], 2.6], [[q(-48, -8), q(-32, 2)], 2.2], [[q(54, -8), q(34, 0), wad], 2.8]]) v(g, z); } }); }
  const R = Z.al(C, { torso: 9, head: 8 }, { at: [688, 556], scale: 1.36, mirror: true, ground: false, lit: { dx: 5, dy: 4, rim: lit } }, { n: { to: [wad[0] + 58, wad[1] - 6], hand: 'none' }, f: { to: [578, 480], hand: 'under', front: true, held: Q => H.woodBowl(Q, [572, 442], 50) } });
  H.leafWad(C, wad, 46, 56, { seed: 6, da: 180 });
  H.glow(C, 0.05, () => R.put());
  // his open glove, flat on the leaves
  require('../parts_fix8').layGlove(C, [wad[0] + 74, wad[1] - 8], 176, 1.36, { cuff: false, col: '#4c3a2c', lit: '#d8b890', fan: 0.9 });
  c.beam(); [[150, 128, 'leaf', '#7c8c4c'], [262, 150, 'leaf', '#8c7c9c'], [916, 150, 'leaf', '#a08c50'], [998, 122, 'leaf', '#6c7c5c']].forEach(([x, l, kd, col], i) => B7.herbBunch(C, [x, 74], l, kd, { seed: i + 3, col }));
  for (const [x, y, a2, k] of [[566, 352, 160, 0.8], [900, 330, -160, 1.1], [980, 250, -30, 0.8], [140, 330, 20, 1]]) H.bee(C, [x, y], a2, k);
  return C.svg(); };
