'use strict';
// Muddy Boot (batch bw-b1, 2026-12-22). A town wall broken open, in rain, seen from the ground just inside it. The gap is full of white daylight and of armed things climbing in over the stones -> his boot, as big as the picture, comes down on the fallen wall between them and us: sole caked, mud running off the plates ->
// the wet mud bursts out from under it on both sides. Anchor: the sole on the stone. Layers: gap, wall, slope -> foes -> far leg -> stones -> mud sheet behind -> near leg and boot -> mud on the boot -> mud sheets in front, gobs, rain.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), Y = require('../parts_x2'), B = require('../parts_bw3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_into_the_breach', { land: [520, 470] }), L = [720, 120], lit = '#fff4d4'; B.rainBreach(C);
  const F = (s, k, o, fn) => { const M = Y.foe(C, s, k, -1, Object.assign({ L, lit, eyes: 'open', rimW: 3 }, o)); fn(M); };
  const sp = (x, y, k, b = 0) => [[x, y], [x - 2 + b * 0.2, y - 98 * k], [x - 6 + b * 0.6, y - 198 * k], [x - 16 + b, y - 284 * k], [x - 30 + b * 1.1, y - 326 * k]];
  F(sp(706, 420, 0.42), 0.42, { seed: 4 }, M => { M.arm([686, 306], [664, 336], [640, 322], 'open'); M.sword([716, 306], [752, 284], [750, 240], -98, 104, 6.5); });
  F(sp(1050, 446, 0.6), 0.6, { seed: 9 }, M => { M.arm([1024, 288], [984, 330], [948, 300], 'open'); M.axe([1062, 286], [1108, 250], [1080, 184], -104, 70, 50, 1, 54); });
  F(sp(894, 478, 0.68, -12), 0.68, { seed: 6, head: 8 }, M => { M.cleaver([896, 290], [946, 240], [926, 160], -110, -1, 1.1); M.arm([854, 304], [822, 366], [786, 344], 'open'); });
  const s = 3.1, an = [420, 386], fa = [66, 470], R = W.him(C, { torso: 10 }, { at: [250, -440], scale: s, feet: { n: an, f: fa }, lit: { dx: -9, dy: 4, rim: '#fff0cc' } }, {}), sole = an[1] + 50 * s, heel = an[0] - 25 * s, toe = an[0] + 75 * s, X = B.stone;
  X(C, [700, 520], 120, 60, -14, { seed: 4 }); X(C, [820, 560], 150, 70, 9, { seed: 7 }); X(C, [980, 536], 120, 56, -6, { seed: 9 }); X(C, [1090, 580], 140, 70, 14, { seed: 11 }); X(C, [250, 560], 130, 60, 12, { seed: 15 });
  const MW = { tint: [0.96, 0.92, 0.84], k: 0.98 }, sheet = (x, y, dir, list) => { for (const [a, L, w, sd] of list) { const t = a * Math.PI / 180, q = [0, 0.25, 0.5, 0.75, 1].map(e => [x + dir * Math.cos(t) * L * e, y - Math.sin(t) * L * e * (1 - 0.42 * e * e)]); PV.waterSheet(C, q, w, { seed: sd, tear: 0.5, ropes: 6, fan: 1.1, op: 0.75, spray: 26, blobs: 1 }); } };
  B.muddied(C, () => { sheet(heel + 40, sole + 6, -1, [[70, 300, 84, 3], [44, 330, 80, 6]]); sheet(toe - 70, sole + 6, 1, [[72, 320, 90, 4], [46, 390, 92, 9]]); }, MW);
  C.raw(`<ellipse cx="${(heel + toe) / 2}" cy="${sole + 32}" rx="350" ry="46" fill="#4a4a44" stroke="#14100b" stroke-width="5"/><ellipse cx="${(heel + toe) / 2 + 60}" cy="${sole + 26}" rx="250" ry="26" fill="#e0dcc8" opacity="0.6" filter="url(#soft)"/>`); X(C, [700, 604], 130, 60, -8, { seed: 23 });
  R.draw();
  // caked: along the sole, up the heel, in the ankle's fold, over the toe; flecks to the knee
  const leg = (a, k) => { const so = a[1] + 50 * s, he = a[0] - 25 * s, to = a[0] + 75 * s; B.mudOn(C, [[he - 4, so - 74], [he - 4, so - 40], [he + 2, so - 12]], 15, { seed: 3 + k, runs: 2, run: 24 }); B.mudOn(C, [[to - 96, so - 66], [to - 50, so - 44], [to - 10, so - 22]], 17, { seed: 6 + k, runs: 3, run: 26 }); B.caked(C, [he - 4, so - 2], [to + 4, so - 2], 24, { seed: 9 + k }); B.mudOn(C, [[a[0] - 40, a[1] + 24], [a[0], a[1] + 36], [a[0] + 34, a[1] + 26]], 11, { seed: 12 + k, runs: 3, run: 40 }); const r = PV.rng11(k + 3), N = []; for (let i = 0; i < 44; i++) { const t = Math.pow(r(), 1.6); N.push([a[0] - 62 + r() * 130 + t * 24, a[1] + 10 - t * 330, 2 + Math.pow(r(), 3) * 12 * (1 - t * 0.6), r() * 3, 1 + r() * 0.4]); } A.gobs(C, N, B.MUD); };
  leg(fa, 20); leg(an, 0);
    B.muddied(C, () => { sheet(heel + 30, sole + 26, -1, [[20, 270, 56, 12]]); sheet(toe - 30, sole + 26, 1, [[22, 320, 60, 15]]); }, MW);
  { const r = PV.rng11(31), N = []; for (const [x, d] of [[heel, -1], [toe, 1]]) for (let i = 0; i < 26; i++) { const a = (8 + r() * 72) * Math.PI / 180, l = 60 + r() * 220; N.push([x + d * Math.cos(a) * l, sole + 10 - Math.sin(a) * l * 0.95, 2.5 + Math.pow(r(), 2.4) * 13, r() * 3, 1 + r() * 0.4]); } A.gobs(C, N, B.MUD); }
  B.rain(C, 90, -22);
  return C.svg();
};
