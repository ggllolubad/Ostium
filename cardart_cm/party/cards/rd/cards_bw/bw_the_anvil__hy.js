'use strict';
// Anvil (batch bw-B, third round 2026-12-22). A smith's yard after dark, the forge open behind him. The smith's great anvil stands in front in clear light; he has laid his door across it and got his shoulder in under the other end, one hand hooked over the far edge, the other forearm up under the near one: door, anvil and man are one thing now
// -> a foe brings a great hammer down on it over the anvil: the door does not stir, the iron head bursts in two against the dark, and the foe is left with the haft. Anchor: the struck band right over the anvil's face. Layers: yard -> foe -> anvil -> him -> door -> near forearm, fingers -> dint -> broken head, crumbs -> haft, fists.
const K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), Y = require('../parts_x2'), BM = require('../parts_bm'), B2 = require('../parts_bm2'), Z = require('../parts_bw7'), G2 = require('../parts_grip'), B = require('../parts_bw6'), Q4 = require('../parts_fix4'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_the_anvil', { land: [720, 300] }), lit = '#ffc888', L = [640, 300]; Q4.forgeYard(C, { dx: [70, 440], bars: false, hearth: 122 });
  C.raw(`<rect x="-10" y="-10" width="1140" height="640" fill="${B.rad(C, [[0, '#080a12', 0.78], [0.6, '#080a12', 0.62], [1, '#080a12', 0]], [860, 200], 460, 0.62)}"/>`); PV.halo(C, [690, 500], 260, 0.55, '#ffc890');
  const M = Y.foe(C, [[1002, 604], [1000, 508], [1006, 412], [1024, 332], [1030, 292]], 0.9, -1, { L, lit, eyes: 'wide', seed: 6, head: -8 });
  C.raw('<ellipse cx="690" cy="606" rx="170" ry="18" fill="#000" opacity="0.65" filter="url(#soft)"/>'); W.anvil(C, [694, 632], 1.72, -1, { lit: '#fff0d0', col: '#767e88' });
  const R = W.him(C, { torso: 27, head: -22 }, { at: [248, 424], scale: 0.98, feet: { n: [96, 553], f: [382, 556] }, lit: { dx: 6, dy: 4, rim: lit } }, { n: { to: [424, 330], len: 1.35, bend: 1, grip: 4 }, f: { to: [536, 280], len: 1.4, bend: 1, grip: 4 } });
  R.shadow(610); R.draw({ near: false }); R.top('n', ['upper'], true);
  const P = Z.door(C, [[300, 224], [262, 272], [872, 338], [848, 290]], [12, 26], { L: [600, -900], col: '#9a6e48', bands: [0.1, 0.42, 0.72] });
  // one edge, unbroken from end to end
  for (const [q, o] of [[[P(1, 0.006), P(1, 0.5), P(1, 0.994)], 0.95], [[P(0, 0.006), P(0, 0.5), P(0, 0.994)], 0.6]]) B.line(C, q, 3, '#ffe6b4', o);
  G2.overEdge(C, [534, 249], 96, 1.0); R.top('n', ['fore'], true); G2.overEdge(C, [424, 316], -84, 1.14);
  const h = P(0.5, 0.735); C.raw(`<ellipse cx="${h[0]}" cy="${h[1]}" rx="30" ry="10" fill="#fff6d8" stroke="#3a2a1c" stroke-width="4"/>`); B.clang(C, h, 170, 196, 346, { n: 3, seed: 6, r0: 0.5, w: 5, sq: 0.6 }); BM.knock(C, [h[0], h[1] - 4], 20, { seed: 5, dir: -90, spread: 170, n: 6 });
  B.brokenHammer(C, [h[0] + 6, h[1] - 104], -8, 1.02, { gap: 20, seed: 5 });
  const s0 = [1036, 317], s1 = [826, 222]; M.arm([1050, 372], [1080, 330], [1000, 300], null); B.lanceHalf(C, s0, s1, 23, 21, { seed: 8, stripe: false, col: '#c89a60' }); M.arm([988, 374], [936, 356], [930, 268], null); M.grip([1000, 301], B.ang(s0, s1), 1.1); M.grip([930, 269], B.ang(s0, s1), 1.1);
  B2.splinters(C, [796, 208], [[-120, 34, 46, 10], [-60, 40, 52, 11], [40, 40, 44, 10], [160, 14, 36, 8]], 7);
  return C.svg();
};
