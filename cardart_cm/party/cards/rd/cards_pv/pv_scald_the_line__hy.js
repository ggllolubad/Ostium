'use strict';
// Scald the Line (repair 2026-12-21). Foes wading a ford in file under a cold moon -> a red-hot bolt has come in from the left and gone into
// the first at the breast, below the wet cloth -> the water in it has burst to steam, and the steam has gone out through its back and ripped down the
// whole file, each foe thrown aside by it in turn.
// 3D: the file runs away from us to the right, each smaller and higher in the picture; the line of the shot runs through every breast.
// Layers: sky, far bank, water -> foes from the back, steam between them -> first foe -> bolt, glow, the burst.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_scald_the_line', { land: [380, 340] }), lit = '#cfe0ec', r = A.rng11(5), y = x => 352 + (x - 250) * 0.02, L = [900, 80];
  A.marsh(C, { seed: 21, sky: ['#101c2c', '#4a7ea8'], water: ['#4a86ac', '#0c2238'], tree: '#1c2c38', gy: 356 });
  C.raw('<rect x="-10" y="-10" width="1140" height="640" fill="#0c1c30" opacity="0.34"/>'); A.halo(C, [900, 90], 260, 0.6, '#c8dcec'); C.raw(`<circle cx="900" cy="90" r="38" fill="#e8ecdc"/><circle cx="890" cy="84" r="8" fill="#b8bcac" opacity="0.6"/>`);
  for (let i = 0; i < 26; i++) { const yy = 384 + r() * 210; C.raw(`<path d="M${f(900 - 90 + r() * 180)},${f(yy)}h${f(20 + r() * 70)}" stroke="#dce8f0" stroke-width="${f(1.4 + (yy - 380) / 80)}" opacity="${f(0.25 + r() * 0.35)}" stroke-linecap="round"/>`); }
  const wade = (x, yy, w) => { for (const k of [1, 1.5]) C.raw(`<ellipse cx="${x}" cy="${yy}" rx="${w * k}" ry="${w * k * 0.16}" fill="none" stroke="#dcecf6" stroke-width="${2 / k}" opacity="${0.4 / k}"/>`); };
  const F = [
    { spine: [[1012, 470], [1014, 436], [1014, 398], [1012, 366], [1008, 348]], k: 0.3, seed: 6, head: 4, near: { el: [998, 380], wr: [988, 358], hand: 'open' } },
    { spine: [[868, 492], [874, 446], [882, 398], [892, 356], [896, 334]], k: 0.4, seed: 9, head: -4, near: { el: [856, 366], wr: [842, 330], hand: 'open' } },
    { spine: [[708, 522], [718, 466], [718, 402], [702, 346], [682, 318]], k: 0.52, seed: 12, head: 14, near: { el: [676, 424], wr: [640, 462], hand: 'open' } },
    { spine: [[494, 562], [488, 494], [492, 418], [510, 346], [522, 306]], k: 0.67, seed: 15, head: 0, near: { el: [450, 440], wr: [414, 484], hand: 'open' }, far: { el: [582, 330], wr: [612, 262], hand: 'open', sh: [540, 356] } }];
  const st = [[[1010, y(1010)], [1070, y(1060) - 6], [1150, y(1100) - 18]], [[890, y(890)], [950, y(950)], [1010, y(1010)]], [[720, y(720)], [800, y(800) + 2], [886, y(886)]], [[520, y(520)], [610, y(610) - 4], [712, y(712)]]], w = [[26, 40], [30, 32], [40, 38], [50, 46]];
  F.forEach((o, i) => { A.steamCloud(C, st[i], w[i][0], w[i][1], { seed: 4 + i, op: 0.85, n: 52 }); A.cloak(C, Object.assign({ face: -1, L, lit, eyes: 'wide', glow: 0.24, rimW: 2 + i * 0.4, shadow: false, wind: 0.25 }, o)); wade(o.spine[0][0], o.spine[0][1], 102 * o.k); });
  // the first: hit, folding back over it
  A.steamCloud(C, [[270, y(270)], [380, y(380) - 6], [506, y(506)]], 40, 52, { seed: 11, op: 0.9, n: 64 }); A.steamCloud(C, [[300, y(300) - 10], [380, 270], [470, 190], [500, 80]], 26, 90, { seed: 13, op: 0.42, n: 34 });
  const F1 = { spine: [[236, 606], [222, 512], [224, 420], [246, 326], [268, 276]], k: 0.86, face: -1, head: 0, L, lit, eyes: 'wide', seed: 19, glow: 0.24, shadow: false, far: { el: [170, 290], wr: [150, 196], hand: 'open', sh: [226, 344] }, near: { el: [320, 452], wr: [350, 530], hand: 'open', sh: [276, 366] } }, M = A.cloakAt(C, F1), en = A.crossings(M.outline, [0, y(0)], [1, 0.02])[0]; A.cloak(C, F1); wade(236, 606, 92);
  const h = [en + 40, y(en + 40)]; A.halo(C, h, 130, 0.9, '#ff8a30'); A.pierce(C, h, [1, 0.02], 0.5, { runs: [], lit: '#ffb060', seed: 3 }); A.streak(C, [-80, y(-80)], [en - 124, y(en - 124)], 18, { lines: 4, col: '#ffe0b0', op: 0.8 }); C.raw('<g filter="url(#fig)">'); A.bolt(C, [h[0] + 46, h[1] + 1], [1, 0.02], 232, { w: 17, head: 'heavy', keep: [46, 246], vane: ['#ffe8c0', '#d8a878'] }); C.raw('</g>');
  C.raw(`<path d="M${h[0] - 26},${h[1]}L${h[0] + 2},${h[1]}" stroke="#ffb050" stroke-width="13" opacity="0.8" filter="url(#soft)"/>`); for (const [a, l, sd] of [[-150, 100, 3], [-112, 128, 6], [150, 84, 8], [112, 90, 10]]) { const t = a * Math.PI / 180; A.steamCloud(C, [[h[0] - 6, h[1]], [h[0] + Math.cos(t) * l * 0.5, h[1] + Math.sin(t) * l * 0.5], [h[0] + Math.cos(t) * l, h[1] + Math.sin(t) * l - 12]], 10, 26, { seed: sd, op: 0.7, n: 16 }); }
  return C.svg();
};
