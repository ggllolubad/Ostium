'use strict';
// Break the Bench (batch bw-b1, 2026-12-22). A tap-room by lamplight. He has brought his mace down two-handed through the middle of a long bench -> it has burst: both halves kick up off the floor, torn ends pale, splinters as long as a hand in the air ->
// the armed thing that stood behind it goes over backward with it, its cleaver out of its hand. Anchor: the mace's head in the break. Layers: room -> foe -> bench halves -> him, mace -> splinters.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), HX = require('../parts_hx'), X = require('../parts_x1'), Y = require('../parts_x2'), B = require('../parts_bw3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_break_the_bench', { land: [620, 420] }), L = [600, 60], lit = '#ffd49a', r = PV.rng11(8); B.tavern(C);
  const F = Y.foe(C, [[806, 588], [852, 510], [908, 426], [950, 350], [972, 304]], 0.92, -1, { L, lit, eyes: 'wide', seed: 6, head: -22, rimW: 3.8, glow: 0.2 });
  F.arm([930, 392], [838, 340], [796, 250], 'open'); F.arm([980, 400], [1050, 450], [1092, 380], 'open', true); HX.steelCleaver(C, [872, 96], [Math.cos(-0.5), Math.sin(-0.5)], 1, 0.95, {});
  C.raw('<ellipse cx="640" cy="566" rx="330" ry="20" fill="#000" opacity="0.5" filter="url(#soft)"/>');
  const hit = [622, 500]; B.halfBench(C, [664, 486], [930, 404], 40, [34, -34], [[0.78, 34, 118]], { seed: 5 }); B.halfBench(C, [590, 500], [360, 428], 40, [34, -34], [[0.76, 30, 104]], { seed: 9 });
  const R = W.him(C, { torso: 36, head: -10 }, { at: [306, 340], scale: 0.88, feet: { n: [214, 556], f: [424, 552] } }, { n: { to: [506, 322], mace: true, grip: 54, len: 1.4, bend: 1, maxBend: 96 }, f: { to: [540, 368], grip: 54, len: 1.55, bend: 1, maxBend: 96 } });
  R.shadow(606); R.draw();
  // what flies
  const m = R.maceHead_n; for (const [x, y, a, l, w] of [[560, 380, -70, 110, 20], [660, 352, -52, 128, 22], [716, 420, -24, 96, 17], [600, 290, -86, 84, 15], [540, 452, -140, 74, 14], [760, 330, -40, 66, 12], [668, 244, -64, 58, 11], [500, 270, -118, 52, 10]]) B.splinter(C, [x, y], a, l, w, x);
  W.chips(C, [m[0], m[1] - 30], -88, 34, { spread: 150, R: 230, seed: 6, big: 1.1, cols: ['#f4d09c', '#c08a54', '#7a4e2a'] });
  PV.flipCard(C); return C.svg();
};
