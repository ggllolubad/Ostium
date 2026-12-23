'use strict';
// Slow Match (B+ pass 2026-12-22). The floor of a quarry at dusk under a wide sky, green marsh gas lying in it. He goes down on one knee and puts the glowing end of the match on his short linstock to the edge of the gas
// -> it takes: fire runs away along the ground in a low torn line -> it is already round the feet of three foes. Layers: quarry -> gas -> foes -> fire, gas by depth -> him -> linstock -> fist.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), E3 = require('../parts_el3'), A2 = require('../parts_al2'), A3 = require('../parts_al3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_slow_match', { land: [620, 480] }); A3.quarryDusk(C); const lit = '#ffb878', L = [640, 560], rb = (q, w, sd = 4) => A.ribD(q, w, 40, 0.34, sd), r = PV.rng11(5), GG = { body: '#7f9a3c', shade: '#34461a', lite: '#e0f09c' };
  const T = (x, y, a, l, w, b, s) => A2.tongue([x, y], a, l, w, b, s), row = (x0, x1, y, h, n, sd) => { const q = PV.rng11(sd); return [rb([[x0, y], [(x0 + x1) / 2, y - 5], [x1, y]], [6, 13, 5], sd), ...Array.from({ length: n }, (_, i) => T(x0 + (x1 - x0) * (i + q() * 0.8) / n, y - 3, -90 + (q() - 0.4) * 46, h * (0.3 + Math.pow(q(), 1.3) * 0.9), h * (0.13 + q() * 0.08), (q() - 0.5) * 60, i + sd))]; }, FC = { cols: ['#8a3a10', '#d86c1c', '#f4a03a', '#ffe08c'], r: [3, 8, 14], eat: 0.5, warp: 20, glow: 0.4 };
  A3.gasMass(C, [rb([[560, 424], [760, 412], [960, 418], [1160, 404]], [14, 30, 34, 30])], { ...GG, seed: 7, op: 0.7, tear: 26, thin: 0.5, deep: 14 });
  E3.stand(C, [900, 446], 0.52, { bend: [0, 0, 4, 10, 14], face: -1, head: 4, L, lit, eyes: 'wide', seed: 8, glow: 0.3, near: { el: [-104, -190], wr: [-140, -290], hand: 'open' }, far: { el: [110, -180], wr: [150, -270], hand: 'open' } });
  A2.tornFire(C, row(690, 1010, 446, 78, 13, 3), [], { ...FC, seed: 4 });
  A3.gasMass(C, [rb([[760, 480], [900, 486], [1040, 480], [1160, 484]], [12, 26, 30, 28])], { ...GG, seed: 11, op: 0.85, tear: 28, thin: 0.52, deep: 14 });
  E3.stand(C, [1030, 520], 0.72, { bend: [0, 2, 10, 20, 26], dy: [0, 0, 2, 8, 12], face: -1, head: 8, L, lit, eyes: 'wide', seed: 6, glow: 0.3, nearTop: true, near: { el: [-106, -160], wr: [-150, -80], hand: 'open', sh: [-40, -236] }, far: { el: [110, -210], wr: [70, -330], hand: 'open' } });
  E3.stand(C, [742, 552], 0.84, { bend: [20, 4, -6, 6, 20], dy: [0, 2, 8, 16, 20], face: -1, head: -4, L, lit, eyes: 'wide', seed: 5, glow: 0.34, nearTop: true, near: { el: [-112, -200], wr: [-140, -310], hand: 'open', sh: [-40, -236] }, far: { el: [126, -170], wr: [170, -90], hand: 'open', sh: [66, -238] } });
  const o = { at: [196, 424], scale: 1.0, hide: ['flask', 'apron'] }, a = [338, 296], b = [424, 456], R = A.fig(C, { torso: 20, head: 0, thigh_n: 8, shin_n: 84, thigh_f: -84, shin_f: 86 }, o, { f: a, n: [262, 330] }); PV.log('al_slow', `df ${R.df} dn ${R.dn} head ${R.bbox('head').map(Math.round)} ft ${R.J('foot_f').map(Math.round)}`); A2.shadow(C, 200, 594, 220, 15); K.lit(C, () => R.draw(), { dx: 8, dy: 3, rim: lit });
  const S = A3.linstock(C, a, b); R.top(['hand_f']); const t = S.tip;
  PV.halo(C, [660, 560], 420, 0.45, '#ff9038'); A3.gasMass(C, [rb([[540, 604], [760, 598], [960, 590], [1160, 592]], [10, 30, 34, 36])], { ...GG, seed: 5, op: 0.9, tear: 30, thin: 0.52, deep: 14 });
  A3.gasMass(C, [rb([[600, 560], [580, 500], [612, 450]], [30, 20, 5], 3), rb([[840, 566], [870, 510], [850, 470]], [26, 18, 5], 6)], { ...GG, seed: 15, op: 0.75, tear: 26, thin: 0.5, deep: 12 });
  A2.tornFire(C, [rb([[t[0] + 4, t[1] + 6], [t[0] + 50, t[1] + 26], [600, 572], [760, 584], [930, 576], [1080, 560]], [8, 14, 15, 13, 15, 5], 4), ...row(t[0] + 30, 1060, 574, 128, 19, 9), T(t[0] + 10, t[1] + 4, -60, 70, 13, 30, 4), T(t[0] + 40, t[1] + 20, -78, 96, 16, -24, 6)], [], { ...FC, r: [4, 12, 22], seed: 8, warp: 32, eat: 0.9 });
  for (let i = 0; i < 40; i++) { const x = t[0] + r() * 640, y = 540 - r() * r() * 320; PV.fleck(C, [x, y], 1.4 + r() * 2.4, [0.3, -1], 3 + r() * 3); }
  return C.svg();
};
