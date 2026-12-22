'use strict';
// Thicket (batch bw-b1, 2026-12-22). Down in a field ditch at dusk, looking out through a thicket whose canes are as thick as wrists. They fill the picture, near ones over far ones, but for one gap with the low sun in it -> a hooded thing is hacking its way in through the gap: its cleaver has stuck in a cane it did not cut through,
// and the thorns have it by the cloak at the shoulder and the sleeve. Anchor: the cleaver in the cane. Layers: dusk, bank -> dark deep canes -> middle canes round the gap -> foe -> cloth on thorns -> great near canes across it -> cleaver's cane, blade, fist.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), HX = require('../parts_hx'), Y = require('../parts_x2'), B = require('../parts_bw3'), { hy, f, smooth, INK } = K;
const W2 = Math.PI / 180;
module.exports = () => {
  const C = hy.card('bw_bramble_wall', { land: [600, 280] }), L = [610, 300], lit = '#ffd094', r = PV.rng11(12); B.ditchDusk(C);
  const V = (q, a, b, o) => B.bigCane(C, q, a, b, Object.assign({ L }, o));
  // deep in it: dark, close
  for (let i = 0; i < 46; i++) { const x = -60 + r() * 1240, y = r() * 640, d = Math.hypot((x - 640) / 1.35, y - 300); if (d < 175) continue; const s = r() < 0.5 ? 1 : -1, l = 170 + r() * 190, h = 60 + r() * 130; V([[x - s * l, y + h], [x - s * l * 0.4, y - h * 0.4], [x + s * l * 0.35, y - h * 0.5], [x + s * l, y + h * 0.7]], 7 + r() * 5, 4 + r() * 3, { seed: i + 3, dep: 0.74 - r() * 0.2, every: 44, haze: '#0d0b0a' }); }
  const mid = [[[-40, 520], [120, 380], [250, 420], [330, 560], [420, 640]], [[-40, 180], [110, 90], [280, 140], [380, 60], [470, -40]], [[300, 660], [260, 470], [340, 300], [300, 140], [180, 40], [60, -30]], [[1160, 500], [1010, 420], [900, 500], [820, 640]], [[1160, 130], [1020, 60], [900, 120], [780, 40], [700, -40]], [[900, 660], [960, 480], [880, 330], [940, 170], [1060, 60], [1100, -40]], [[-40, 330], [90, 290], [200, 340], [330, 300], [400, 200], [380, 80], [440, -30]], [[1160, 330], [1050, 290], [960, 340], [880, 300], [850, 180], [900, 60]], [[420, 660], [520, 560], [660, 590], [800, 560], [900, 640]], [[560, -40], [620, 40], [740, 60], [860, 30], [960, -40]]];
  mid.forEach((q, i) => V(q, 15, 10, { seed: 40 + i, dep: 0.34, leaves: 2, every: 54 }));
  // the thing in the gap
  const F = Y.foe(C, [[822, 650], [818, 550], [798, 454], [766, 384], [740, 342]], 0.98, -1, { L: [560, 230], lit, eyes: 'open', seed: 6, head: 12, rimW: 4, glow: 0.22 });
  // cloth drawn out to the thorns that hold it
  const tug = (a, b, p, sag = 14) => { const m = [(b[0] + p[0]) / 2, (b[1] + p[1]) / 2 + sag], n = [(a[0] + p[0]) / 2, (a[1] + p[1]) / 2 + sag * 0.5]; C.raw(`<path d="M${a.map(f)}Q${n.map(f)} ${p.map(f)}Q${m.map(f)} ${b.map(f)}" fill="#0c0807" stroke="${lit}" stroke-width="3.6" stroke-linejoin="round"/><path d="M${[(a[0] * 2 + b[0]) / 3, (a[1] * 2 + b[1]) / 3].map(f)}Q${[(n[0] + m[0]) / 2, (n[1] + m[1]) / 2 - 3].map(f)} ${p.map(f)}M${[(a[0] + b[0] * 2) / 3, (a[1] + b[1] * 2) / 3].map(f)}Q${[(n[0] + m[0]) / 2, (n[1] + m[1]) / 2 + 5].map(f)} ${p.map(f)}" stroke="${lit}" stroke-width="1.8" fill="none" opacity="0.5"/>`); };
  tug([812, 366], [846, 452], [896, 388], 14); tug([872, 500], [884, 590], [930, 530], 8);
  V([[1160, 250], [1060, 326], [960, 346], [894, 410], [904, 520], [984, 580], [1080, 548], [1170, 580]], 20, 15, { seed: 71, leaves: 2, every: 70 });
  F.arm([770, 450], [690, 520], [600, 492], 'open');
  // the cane it has struck, and the cleaver in it
  const cut = () => V([[180, 660], [330, 500], [440, 330], [500, 180], [620, 70], [800, 70], [960, 20], [1040, -60]], 27, 19, { seed: 64, leaves: 2, every: 84 }); cut();
  { const g = [592, 138], a = 163, u = [Math.cos(a * W2), Math.sin(a * W2)], n = [-u[1], u[0]], Q = (x, y) => [g[0] + u[0] * x - n[0] * y, g[1] + u[1] * x - n[1] * y]; F.cleaver([826, 404], [842, 236], g, a, 1, 1.12);
    // its edge has gone into the wood: the cane lies over the last of the blade, pale lips along the cut
    B.clip(C, B.poly([Q(20, 34), Q(170, 34), Q(190, 170), Q(0, 170)]), cut); const x0 = 86, x1 = 134; C.raw(`<path d="${B.poly([Q(x0 - 8, 36), Q(x0 + 14, 30), Q(x0 + 36, 34), Q(x1, 29), Q(x1 + 8, 38), Q(x1 - 8, 50), Q(x0 + 30, 45), Q(x0 + 4, 50)])}" fill="#f4d4a0" stroke="#2a160a" stroke-width="3.2" stroke-linejoin="round"/>`); W.chips(C, Q(112, 40), 100, 12, { spread: 170, R: 110, seed: 7, cols: ['#f4d4a0', '#c8925c', '#7a5030'] }); }
  // the nearest, right across the front
  V([[-60, 440], [90, 470], [230, 580], [400, 600], [560, 560], [700, 590], [860, 660]], 31, 24, { seed: 81, leaves: 2, every: 90 });
  V([[-50, 60], [60, 130], [120, 270], [70, 420], [100, 560], [60, 660]], 29, 24, { seed: 86, leaves: 1, every: 88 });
  V([[1170, 420], [1090, 340], [1060, 200], [1120, 80], [1160, -30]], 28, 22, { seed: 90, leaves: 1, every: 84 });
  return C.svg();
};
