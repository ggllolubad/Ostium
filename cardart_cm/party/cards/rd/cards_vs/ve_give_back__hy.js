'use strict';
// Ewer (repair 2026-12-22). A baptistery: he pours a big silver ewer, one hand in its handle, the other under its foot -> what comes is what he has held:
// water at the lip, freezing to ice on its way down, lightning running through it -> over a foe on its knees.
// Anchor: the ewer. Layers: room, font -> foe -> pour -> him -> ewer -> fists.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), M = require('../parts_vs2'), { hy, f, smooth, INK } = K, { D } = W;
module.exports = () => {
  const C = hy.card('ve_give_back', { land: [760, 330] }), L = [600, 130], lit = '#cfe8f4', r = PV.rng11(6);
  M.baptistery(C, { L: [330, 40], font: [968, 410, 140] });
  const F = { spine: [[838, 690], [846, 630], [842, 578], [826, 534], [812, 508]], k: 0.94, face: -1, head: 24, L, lit, eyes: 'wide', seed: 5, glow: 0.24, near: { el: [736, 596], wr: [696, 516], hand: 'open' }, far: { el: [930, 580], wr: [956, 506], hand: 'open' } }; PV.cloak(C, F);
  const p = [420, 262], k = 1.16, a = 62, c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180), P = (x, y) => [p[0] + (x * c - y * s) * k, p[1] + (x * s + y * c) * k], lip = P(56, -132), hit = [806, 378];
  // the pour: water, then ice, then both with lightning in them
  const Q = [lip, [lip[0] + 44, lip[1] + 14], [694, 296], [764, 344], hit], cv = PV.curve(Q, 60); PV.halo(C, [720, 270], 200, 0.5, '#a8d8f4');
  A.seaSheet(C, cv.slice(0, 40).filter((_, i) => i % 6 === 0).concat([cv[39]]), 15, 44, { seed: 4, body: '#5aa8d0', deep: '#1c5478', op: 0.85 });
  for (let i = 0; i < 26; i++) { const t = 24 + Math.floor(r() * 32), q = cv[t], z = cv[Math.min(60, t + 2)], an = Math.atan2(z[1] - q[1], z[0] - q[0]) * 57.3 - 90, o = (r() - 0.5) * (10 + (t - 20) * 1.7); W.icicle(C, [q[0] - (z[1] - q[1]) * 0.1 * o * 0.4, q[1] + o], 26 + r() * 50, 4 + r() * 6, { seed: i, a: an + (r() - 0.5) * 26, off: 1 }); }
  W.iceBurst(C, hit, 96, { seed: 6, n: 18, dir: -80 });
  M.bolt(C, cv[22], hit, 40, 5, { seed: 4 }); M.bolt(C, hit, [912, 560], 44, 4.6, { seed: 7 }); M.bolt(C, [836, 540], [816, 620], 44, 4, { seed: 12, branch: 1 });
  const hn = P(-88, -46), hf = P(-6, 112), R = M.monk(C, { torso: 14, head: 8 }, { at: [218, 356], scale: 0.9, legs: { n: { a: [140, 560] }, f: { a: [280, 566] } } }, { n: { to: hn, grip: a + 88, bend: 1, len: 1.1 }, f: { to: hf, open: true, curl: 0.35, bend: 1, len: 1.05, wrist: -20 } });
  R.shadow(214, 594, 130); R.draw(); M.ewer(C, p, a, k, { lx: 1 }); R.top('f', ['hand']); R.top('n', ['mouth', 'fore', 'hand', 'sleeve']); R.veins('n', 'water'); R.veins('f', 'lightning', 0.8, 0.86);
  return C.svg();
};
