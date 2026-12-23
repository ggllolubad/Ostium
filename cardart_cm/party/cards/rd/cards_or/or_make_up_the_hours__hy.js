'use strict';
// Make Up the Hours (OR, 2026-12-23). An old high library the desert has got into. She kneels in the drifts; three small spent glasses lie broken about her, their sand lost in the rest -> she has taken the lid off a great hour-glass, steadies it by its post, and lets the sand run back into it from her raised fist in one fine thread.
// Anchor: the glass. Layers: library -> far dune -> her -> near dune -> small glasses, lid -> glass -> sand -> near fist round the post, far fist.
const { K, A, PV, N, Q, hy, clip, sandFall } = require('../parts_orr');
module.exports = () => {
  const C = hy.card('or_make_up_the_hours', { land: [700, 260] }), lit = '#fff0c4'; N.sandLibrary(C);
  N.dune(C, [[-20, 452], [160, 470], [380, 446], [620, 462], [820, 424], [980, 400], [1140, 380]], 640, { seed: 6 });
  const foot = [702, 570], H = 348, W1 = 92, G0 = N.fr(foot, 2), mouth = G0(0, -H * 0.9), post = G0(-W1 * 0.86, -H * 0.42);
  const fist = [mouth[0] - 6, mouth[1] - 74], R = Q.seer(C, { at: [452, 540], scale: 1.42, torso: 6, head: -4, lit: { dx: 6, dy: 5, rim: lit } }, { n: { to: [post[0], post[1]], hand: 'fist', abs: 4, dir: [0, 1] }, f: { to: fist, hand: 'fist', abs: -4, e: [566, 244] } }); R.draw();
  const near = () => { N.dune(C, [[-20, 560], [140, 536], [330, 520], [500, 528], [640, 566], [840, 580], [1000, 560], [1140, 540]], 660, { seed: 4 });
    for (const [x, y, h, a, b] of [[44, 556, 132, 58, 0.5], [312, 586, 112, -64, -0.5], [1000, 580, 124, 66, 0.5]]) { N.sandGlass(C, [x, y], h, h * 0.29, { a, up: 0, lo: 0.16, broken: b, thread: false, lx: 1, seed: Math.round(x) }); N.dune(C, [[x - 130, 670], [x - 76, y + 30], [x - 10, y + 13], [x + 60, y + 19], [x + 130, 670]], 672, { seed: Math.round(x), rows: 3 }); }
    C.raw('<ellipse cx="896" cy="556" rx="100" ry="14" fill="#3a240e" opacity="0.5" filter="url(#soft)"/>'); A.lathe(C, [888, 552], [[0, 86], [9, 92], [14, 80], [22, 90], [30, 87]], { col: '#8a5630', dark: '#200f07', lite: '#f8cc98', w: 5, lx: 1, e: 0.24, top: 'flat' }); };
  near(); N.sandGlass(C, foot, H, W1, { a: 2, up: 0.3, lo: 0.5, top: false, lx: 1 });
  sandFall(C, [[fist[0] + 2, fist[1] + 20], [mouth[0] - 3, mouth[1] - 10], [mouth[0] - 5, mouth[1] + 84]], 3, 10); 
  require('../parts_sh1').halo(C, 0, () => clip(C, 'M556,350H720V500H556Z', () => R.wrap(() => R.arm('n')))); N.dune(C, [[540, 670], [610, 600], [710, 590], [800, 594], [880, 670]], 672, { seed: 9, rows: 3 });
  return C.svg();
};
