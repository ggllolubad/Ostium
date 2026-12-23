'use strict';
// Hasty Reckoning (OS, 2026-12-23). The counting-house, seen from its street door. She swings a great hour-glass down by its two posts -> its foot comes down on the foe's hood and drives it to a crouch -> the lower bulb cracks open and the whole hour runs out over the foe as fine dusty sand, over its arm and off its hand.
// Anchor: the hour-glass. Layers: room -> foe -> her -> glass -> far fist, near fist -> shards, sand.
const { K, A, PV, Y, Q, N, hy, f, S, PL, clip, rng, sandFall, armOver, LOG, P2 } = require('../parts_ors'), O = require('../parts_or2');
module.exports = () => {
  const C = hy.card('or_hasty_reckoning', { land: [380, 250] }), L = [640, 60], lit = '#ffdc98'; N.countRoom(C); PV.cageLantern(C, [606, -24], 0.7, 0, { glow: 300 });
  const M0 = { col: '#0c0807' }; Q.T.backArm(C, M0, [236, 512], [122, 480], [104, 356], 1.12, 'open', lit);
  Y.foe(C, [[236, 760], [244, 650], [262, 560], [298, 490], [340, 432]], 1.12, 1, { L, lit, eyes: 'wide', seed: 5, head: -30, rimW: 4, glow: 0.14, near: { sh: [352, 504], el: [440, 566], wr: [540, 508], hand: 'open', drop: 0 } }); const M = { col: '#0c0807' };
  const lt = { dx: -6, dy: 6, rim: '#ffe4b0' }, foot = [446, 326], aa = 60, G0 = N.fr(foot, aa), H = 316, W1 = 86, g1 = G0(W1 * 0.86, -H * 0.6), g2 = G0(-W1 * 0.86, -H * 0.62);
  const R = Q.seer(C, { at: [918, 530], scale: 1.36, mirror: true, torso: 4, head: 2, lit: lt }, { n: { to: g1, hand: 'fist', abs: -128, dir: [0, 1] }, f: { to: g2, hand: 'fist', abs: -140, e: [742, 250] } });
  R.draw({ near: false }); const G = N.sandGlass(C, foot, H, W1, { a: aa, up: 0.34, lo: 0.5, broken: 0.5, thread: false }), hl = G.hole;
  lt.dx = -2; lt.dy = 2; armOver(C, R, 'f', PL([G0(-60, -120), G0(-60, -280), G0(-200, -280), G0(-200, -120)])); armOver(C, R, 'n', 'M0,0H925V640H0Z'); LOG(`hasty g ${P2(g1)} ${P2(g2)} hole ${P2(hl)} S ${P2(R.n.S)} fE ${P2(R.f.E)} head ${P2(R.J('head'))}`);
  for (const [x, y, a, l, v] of [[-40, 60, 30, 20, 0], [46, 44, -50, 24, 1], [70, 110, 20, 15, 2], [-74, 120, 70, 14, 1], [28, -30, 10, 16, 0], [92, 30, 80, 12, 2]]) A.glassShard(C, [hl[0] + x, hl[1] + y], a, l, { tint: '#cfe4e4', dark: '#4a6468', v, op: 0.75 });
  // the sand: down on to its arm, heaped there, then off both sides of it; the arm itself stays whole and black
  sandFall(C, [hl, [hl[0] - 6, hl[1] + 60], [hl[0] - 16, hl[1] + 140], [hl[0] - 24, 540]], 12, 40, { seed: 4, n: 2400, core: 0.7, puff: 0 });
  clip(C, 'M400,440H760V640H400Z', () => Q.T.backArm(C, M, [352, 504], [440, 566], [540, 508], 1.12, 'open', lit));
  { const r = rng(7), top = [[440, 536], [462, 520], [488, 508], [512, 501], [534, 500], [556, 497], [566, 501], [548, 509], [520, 522], [490, 540], [462, 552]], d = S(top, 0.7); C.raw(`<path d="${d}" fill="#c89440"/>`); clip(C, d, () => { let g = ''; for (let i = 0; i < 700; i++) g += `<circle cx="${f(436 + r() * 134)}" cy="${f(494 + r() * 62)}" r="${f(0.8 + r() * 1.3)}" fill="${['#fff2c4', '#f0cc7c', '#d8a44c', '#8c5c24'][Math.floor(r() * 4)]}"/>`; C.raw(g); }); }
  sandFall(C, [[478, 548], [472, 580], [468, 640]], 7, 20, { seed: 9, n: 420, core: 0.3, puff: 0 }); sandFall(C, [[564, 502], [570, 550], [572, 640]], 3, 12, { seed: 11, n: 260, core: 0.25, puff: 0 });
  O.knockLines(C, [404, 262], 20, 4);
  return C.svg();
};
