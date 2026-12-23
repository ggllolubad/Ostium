'use strict';
// Scald the Line (repair 2026-12-21). Foes wading a ford in file under a cold moon -> a red-hot bolt has come in from the left and gone into
// the first at the breast, below the wet cloth -> the water in it has burst to steam, and the steam has gone out through its back and ripped down the
// whole file, each foe thrown aside by it in turn.
// 3D: the file runs away from us to the right, each smaller and higher in the picture; the line of the shot runs through every breast.
// Layers: sky, far bank, water -> foes from the back, steam between them -> first foe -> bolt, glow, the burst.
const K = require('../r2kit'), T9 = require('../parts_pvt'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../parts_pvs'), G = S.G, { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_scald_the_line', { land: [380, 340] }), lit = '#cfe0ec', r = A.rng11(5), y = x => 352 + (x - 250) * 0.03, L = [900, 80];
  T9.openWater().marsh(C, { seed: 21, sky: ['#101c2c', '#4a7ea8'], water: ['#4a86ac', '#0c2238'], tree: '#1c2c38', gy: 356 });
  C.raw('<rect x="-10" y="-10" width="1140" height="640" fill="#0c1c30" opacity="0.34"/>'); A.halo(C, [900, 90], 260, 0.6, '#c8dcec'); C.raw(`<circle cx="900" cy="90" r="38" fill="#e8ecdc"/><circle cx="890" cy="84" r="8" fill="#b8bcac" opacity="0.6"/>`);
  for (let i = 0; i < 26; i++) { const yy = 384 + r() * 210; C.raw(`<path d="M${f(900 - 90 + r() * 180)},${f(yy)}h${f(20 + r() * 70)}" stroke="#dce8f0" stroke-width="${f(1.4 + (yy - 380) / 80)}" opacity="${f(0.25 + r() * 0.35)}" stroke-linecap="round"/>`); }
  const wade = (x, yy, w) => { for (const k of [1, 1.5]) C.raw(`<ellipse cx="${x}" cy="${yy}" rx="${w * k}" ry="${w * k * 0.16}" fill="none" stroke="#dcecf6" stroke-width="${2 / k}" opacity="${0.4 / k}"/>`); };
  const F = [
    { spine: [[1012, 470], [1014, 436], [1014, 398], [1012, 366], [1008, 348]], k: 0.3, seed: 6, head: 4, near: { el: [998, 380], wr: [988, 358], hand: 'open' } },
    { spine: [[868, 492], [874, 446], [882, 398], [892, 356], [896, 334]], k: 0.4, seed: 9, head: -4, near: { el: [856, 366], wr: [842, 330], hand: 'open' } },
    { spine: [[708, 522], [718, 466], [718, 402], [702, 346], [682, 318]], k: 0.52, seed: 12, head: 14, near: { el: [660, 432], wr: [620, 396], hand: 'open' } },
    { spine: [[494, 562], [488, 494], [492, 418], [510, 346], [522, 306]], k: 0.67, seed: 15, head: 0, near: { el: [440, 402], wr: [424, 318], hand: 'open' }, far: { el: [560, 424], wr: [584, 486], hand: 'open', sh: [540, 366] } }];
  // each stands in the river: cloak drawn on below the surface and cut by it, a broken line of light where the water meets the cloth
  const inWater = (o, fn) => { const [x, y] = o.spine[0], w = 118 * o.k, q = []; for (let i = 0; i <= 14; i++) q.push([x - w + w * 2 * i / 14, y - 6 * o.k + Math.sin(i / 14 * Math.PI) * 13 * o.k + (i % 2 ? 4 : -3) * o.k]); o.spine[0] = [x, y + 90 * o.k]; G.clip(C, G.PLc([[x - 400, -20], [x - 400, y - 4], ...q, [x + 400, y - 4], [x + 400, -20]]), fn); C.raw(`<path d="${K.smooth(q, false)}" stroke="#0a1826" stroke-width="${f(8 * o.k + 2)}" fill="none" opacity="0.7"/><path d="${K.smooth(q.map(p => [p[0], p[1] + 2]), false)}" stroke="#e4f2fa" stroke-width="${f(3 * o.k + 1)}" fill="none" opacity="0.85" stroke-dasharray="${f(46 * o.k)} ${f(12 * o.k)}" stroke-linecap="round"/>`); o.spine[0] = [x, y]; };
  // the jet: one body from the wound to the frame's edge, seen whole behind the file, and again, thinner, across their breasts
  const jp = [[230, y(230)], [420, y(420) - 3], [640, y(640) + 3], [860, y(860) - 2], [1160, y(1160)]];
  A.steamJet(C, jp, 60, 24, { seed: 4, op: 0.95, licks: [[0.12, 170, 110], [0.24, 120, 84], [0.39, 128, 90], [0.53, 84, 62], [0.67, 70, 54], [0.8, 48, 40], [0.92, 40, 30]] });
  F.forEach((o, i) => { inWater(o, () => A.cloak(C, Object.assign({ face: -1, L, lit, eyes: 'wide', glow: 0.14, rimW: 2 + i * 0.4, shadow: false, hem: false, wind: 0.25 }, o))); wade(o.spine[0][0], o.spine[0][1], 102 * o.k); });
  // the first: hit, folding back over it
  const F1 = { spine: [[236, 606], [222, 512], [224, 420], [246, 326], [268, 276]], k: 0.86, face: -1, head: 0, L, lit, eyes: 'wide', seed: 19, glow: 0.14, shadow: false, far: { el: [170, 290], wr: [150, 196], hand: 'open', sh: [226, 344] }, near: { el: [320, 452], wr: [350, 530], hand: 'open', sh: [276, 366] } }, M = A.cloakAt(C, F1), en = A.crossings(M.outline, [0, y(0)], [1, 0.03])[0]; inWater(F1, () => A.cloak(C, Object.assign({ hem: false }, F1))); wade(236, 606, 92);
  const h = [en + 40, y(en + 40)]; A.halo(C, h, 130, 0.9, '#ff8a30'); A.pierce(C, h, [1, 0.03], 0.5, { runs: [], lit: '#ffb060', seed: 3 }); A.streak(C, [-80, y(-80)], [en - 124, y(en - 124)], 18, { lines: 4, col: '#ffe0b0', op: 0.8 }); C.raw('<g filter="url(#fig)">'); A.bolt(C, [h[0] + 46, h[1] + 1], [1, 0.03], 232, { w: 17, head: 'heavy', keep: [46, 246], vane: ['#ffe8c0', '#d8a878'] }); C.raw('</g>');
  A.steamJet(C, [[h[0] + 4, h[1]], [420, y(420) - 3], [640, y(640) + 3], [860, y(860) - 2], [1160, y(1160)]], 40, 13, { seed: 8, op: 0.8 });
  // the burst at the wound, thrown back a little round the shaft
  A.steamJet(C, [[h[0], h[1] - 4], [h[0] - 34, h[1] - 40], [h[0] - 64, h[1] - 76]], 16, 30, { seed: 6, op: 0.4 }); A.steamJet(C, [[h[0], h[1] + 4], [h[0] - 30, h[1] + 30], [h[0] - 56, h[1] + 56]], 15, 26, { seed: 7, op: 0.36 }); A.halo(C, h, 60, 0.7, '#ffb050');
  return C.svg();
};
