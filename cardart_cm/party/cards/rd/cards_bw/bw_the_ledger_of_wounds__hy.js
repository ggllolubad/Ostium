'use strict';
// Reckoning (helper C, 2026-12-22). A black field in rain. His door stands planted behind him, crowded with every scar it ever took -> each one has opened on red light -> with that light at his back he brings the mace down, through a foe's lifted sword and onto its hood.
// Anchor: the mace head breaking the sword, [262, 200]. Layers: rain field -> door, scars, their light -> foe -> him, mace -> sword pieces, rain.
const K = require('../r2kit'), W = require('../parts_bw'), Y = require('../parts_x2'), BM = require('../parts_bm'), B2 = require('../parts_bm2'), B3 = require('../parts_bw3'), PV = require('../parts_pv'), Z = require('../parts_bw7'), { hy } = K;
module.exports = () => {
  const C = hy.card('bw_the_ledger_of_wounds', { land: [262, 200] }), L = [860, 300], lit = '#ff8a6a', r = Z.rng(11); { const raw = C.raw; C.raw = function (t) { if (!/M109\d,45/.test(t)) return raw.call(C, t); }; Z.blackRain(C, { glow: [860, 520] }); C.raw = raw; }
  const P = Z.door(C, [[706, 22], [1052, 52], [1040, 588], [700, 612]], [-34, 4], { L: [500, 100], seed: 14, planks: 5, bands: [0.1, 0.52, 0.93], rivets: 5, bw: 0.03, col: '#4a3122', lite: '#d8a080' });
  const sc = []; for (const [x, y, a, l, w] of [[0.09, 0.22, 84, 104, 5], [0.24, 0.3, 58, 150, 7], [0.4, 0.17, 100, 60, 4], [0.52, 0.3, 74, 118, 5.5], [0.7, 0.22, 48, 124, 6], [0.9, 0.24, 92, 110, 5], [0.1, 0.42, 62, 74, 4], [0.34, 0.42, 96, 66, 4], [0.68, 0.41, 80, 82, 5], [0.88, 0.44, 66, 60, 4], [0.09, 0.66, 96, 128, 5.5], [0.25, 0.63, 72, 84, 5], [0.42, 0.7, 52, 172, 8], [0.62, 0.61, 86, 74, 4.5], [0.72, 0.76, 64, 138, 6.5], [0.92, 0.68, 88, 132, 5.5], [0.24, 0.83, 80, 72, 4], [0.52, 0.86, 94, 60, 4], [0.8, 0.86, 76, 56, 4]]) { const p = P(x, y), u = [Math.cos(a * Z.D2) * l / 2, Math.sin(a * Z.D2) * l / 2]; sc.push([[p[0] - u[0], p[1] - u[1]], [p[0] + u[0], p[1] + u[1]], w]); }
  for (const g of [0, 1]) { const p = P(0.5 + g * 0.3, 0.45 + g * 0.13); for (let i = 0; i < 4; i++) sc.push([[p[0] + i * 11, p[1] - 17 + r() * 5], [p[0] + i * 11 - 3, p[1] + 17 + r() * 5], 2.6]); }
  sc.forEach(([a, b, w], i) => Z.openScar(C, a, b, w, { seed: i + 2 }));
  C.raw(`<ellipse cx="190" cy="420" rx="250" ry="190" fill="#7c2c24" opacity="0.85" ${Z.BLUR(38)}/>`);   // rain and smoke lit red behind the foe, so that it stands black
  { const k = 0.84, M0 = { rim: '#ffb898' }; BM.foeLeg(C, M0, [226, 500], [292, 544], [350, 520], 336, k * 0.92); BM.foeLeg(C, M0, [196, 508], [232, 576], [292, 592], 350, k * 0.92);
    const M = Y.foe(C, [[240, 540], [206, 470], [172, 404], [160, 340], [170, 314]], k, 1, { L: [280, 190], lit: '#ffc0a0', col0: '#030202', glow: 0.05, rimW: 4.2, seed: 8, head: -30, eyes: 'wide', shadow: false }); M.arm([196, 382], [276, 396], [338, 360], 'open'); M.sword([132, 384], [78, 446], [48, 420], 262, 150, 10); }
  C.raw(`<ellipse cx="236" cy="604" rx="110" ry="9" fill="#000" opacity="0.6" ${Z.SOFT}/>`);
  const R = W.him(C, { torso: 14, head: -4 }, { at: [600, 384], scale: 0.9, mirror: true, feet: { n: [712, 560], f: [484, 572] }, lit: { dx: -7, dy: 2, rim: '#ff4a2c' } }, { n: { to: [468, 84], len: 1.45, bend: -1, mace: true, grip: 155, maxBend: 104 }, f: { to: [402, 115], len: 1.6, bend: 1, grip: 155, maxBend: 104 } }); R.shadow(606); R.draw();
  R.only(['head'], true); R.top('n', ['upper', 'fore']); R.top('n', ['mace', 'hand']); R.top('f', ['hand']);
  // the red of the scars lies low on his back; it has gathered in the mace, and dies away down the haft before his fists
  const m = R.maceHead_n, wf = R.wr_f; Z.line(C, [m, Z.L2(m, wf, 0.5)], 15, '#ff3418', 0.75, Z.BLUR(5)); Z.line(C, [Z.L2(m, wf, 0.4), Z.L2(m, wf, 0.95)], 11, '#c8281a', 0.45, Z.BLUR(6)); PV.halo(C, m, 170, 0.85, '#ff3418'); PV.halo(C, m, 80, 0.95, '#ffb070'); Z.maceOn(C, R, 1.36, { lit: '#fff0d0' }); PV.halo(C, m, 58, 0.8, '#ff5a30'); PV.halo(C, m, 26, 0.9, '#ffe0a8');
  { const e = Z.rng(9); for (let i = 0; i < 22; i++) { const x = 590 + e() * 170 - (i % 4) * 30, y = 70 + e() * 420; PV.fleck(C, [x, y], 1.6 + e() * 2.4, [-0.8, -0.5], 5, 0.85); } }
    { const h = [m[0] - 62, m[1] + 6]; for (const [q, w] of [[[[h[0] - 44, h[1] + 4], [h[0] - 14, h[1] + 24], [h[0] + 20, h[1] + 20]], 7], [[[h[0] - 58, h[1] + 14], [h[0] - 32, h[1] + 36], [h[0] - 6, h[1] + 40]], 6]]) { Z.line(C, q, w, '#000', 0.9); Z.line(C, q.map(p => [p[0] + 1, p[1] - 3]), 2.6, '#ff9a70', 0.9); } Z.spit(C, h, 200, 70, { col: '#ffb890', n: 8 }); }
  B3.rain(C, 120, -16);
  return C.svg();
};
