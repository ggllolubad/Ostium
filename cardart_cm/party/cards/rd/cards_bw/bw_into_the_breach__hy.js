'use strict';
// Muddy Boot (batch bw-b1, 2026-12-22, second go). A town wall broken open, in rain, from the ground just inside it. The gap is full of daylight and of armed things climbing in -> his boot, side on and as big as the picture, stamps down between them and us -> dark mud bursts out from under it both ways in torn sheets and clods.
// Anchor: the heel. Layers: gap, wall, slope -> foes -> stones, mud pool -> the other boot, half out of frame -> mud behind -> boot -> mud on it -> mud in front, rain.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), Y = require('../parts_x2'), B = require('../parts_bw3'), B4 = require('../parts_bw4'), F6 = require('../parts_fix6'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_into_the_breach', { land: [520, 470] }), L = [720, 120], lit = '#fff4d4'; B.rainBreach(C);
  const F = (s, k, o, fn) => { const M = Y.foe(C, s, k, -1, Object.assign({ L, lit, eyes: 'open', rimW: 3 }, o)); fn(M); };
  const sp = (x, y, k, b = 0) => [[x, y], [x - 2 + b * 0.2, y - 98 * k], [x - 6 + b * 0.6, y - 198 * k], [x - 16 + b, y - 284 * k], [x - 30 + b * 1.1, y - 326 * k]];
  F(sp(706, 420, 0.42), 0.42, { seed: 4 }, M => { M.arm([686, 306], [664, 336], [640, 322], 'open'); M.sword([716, 306], [752, 284], [750, 240], -98, 104, 6.5); });
  F(sp(1062, 446, 0.6), 0.6, { seed: 9 }, M => { M.arm([1036, 288], [1000, 330], [966, 300], 'open'); M.axe([1070, 286], [1108, 250], [1084, 184], -104, 70, 50, -1, 54); });
  F(sp(894, 478, 0.68, -12), 0.68, { seed: 6, head: 8 }, M => { F6.noGlow(C, () => M.cleaver([896, 290], [946, 240], [926, 160], -110, 1, 1.1)); M.arm([854, 304], [822, 366], [786, 344], 'open'); });
  const an = [330, 398], X = B.stone;
  X(C, [740, 540], 120, 58, -12, { seed: 4 }); X(C, [860, 572], 150, 66, 9, { seed: 7 }); X(C, [990, 540], 120, 54, -6, { seed: 9 }); X(C, [1090, 584], 140, 66, 14, { seed: 11 });
  C.raw('<ellipse cx="400" cy="566" rx="420" ry="46" fill="#2a180c" stroke="#120a05" stroke-width="5"/><ellipse cx="480" cy="556" rx="300" ry="22" fill="#a88058" opacity="0.4" filter="url(#soft)"/>');
  B4.greatBoot(C, [-116, 392], 0.98, 4, { dim: 0.8 });
  B4.mudBurst(C, [250, 560], -1, 200, 230, { seed: 5, clods: 14 }); B4.mudBurst(C, [530, 556], 1, 260, 230, { seed: 31, clods: 18 });
  B4.greatBoot(C, an, 1.06, -7);
  // mud on it: over the sole and heel, up the strap, clots to the knee
  B.MUD.body = B4.DMUD.body; B.MUD.deep = B4.DMUD.deep; B.MUD.lite = B4.DMUD.lite;
  B.mudOn(C, [[236, 520], [226, 480], [236, 450]], 15, { seed: 3, runs: 2, run: 26 }); B.caked(C, [246, 556], [596, 508], 17, { seed: 6 }); B.mudOn(C, [[430, 440], [480, 448], [526, 456]], 11, { seed: 12, runs: 2, run: 26 }); { const r = PV.rng11(4), N = []; for (let i = 0; i < 34; i++) { const t = Math.pow(r(), 1.5); N.push([264 + r() * 128 + t * 6, 430 - t * 380, 2.4 + Math.pow(r(), 3) * 13 * (1 - t * 0.5), r() * 3, 1 + r() * 0.4]); } A.gobs(C, N, B4.DMUD); }
  B4.mudBurst(C, [226, 580], -1, 170, 88, { seed: 14, clods: 9 }); B4.mudBurst(C, [560, 580], 1, 230, 104, { seed: 17, clods: 12 });
  B.rain(C, 90, -22);
  return C.svg();
};
