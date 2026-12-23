'use strict';
// Reckoning (helper C, 2026-12-22). A black field in rain. His door stands planted behind him, crowded with every scar it ever took -> each one has opened on red light -> with that light at his back he brings the mace down, onto a foe's hood; its sword is still in its hand.
// Anchor: the mace head in the hood, [262, 200]. Layers: rain field -> door, scars, their light -> foe -> him, mace -> rain.
const K = require('../r2kit'), W = require('../parts_bw'), Y = require('../parts_x2'), BM = require('../parts_bm'), B2 = require('../parts_bm2'), B3 = require('../parts_bw3'), PV = require('../parts_pv'), Z = require('../parts_bw7'), F2 = require('../parts_fix2'), { hy } = K;
module.exports = () => {
  const C = hy.card('bw_the_ledger_of_wounds', { land: [262, 200] }), L = [860, 300], lit = '#ff8a6a', r = Z.rng(11); { const raw = C.raw; C.raw = function (t) { if (!/M109\d,45/.test(t)) return raw.call(C, t); }; Z.blackRain(C, { glow: [860, 520] }); C.raw = raw; }
  const P = Z.door(C, [[756, 96], [954, 114], [948, 588], [752, 606]], [-24, 3], { L: [500, 100], seed: 14, planks: 5, bands: [0.1, 0.52, 0.93], rivets: 4, bw: 0.03, col: '#4a3122', lite: '#d8a080' });
  const sc = []; for (let [x, y, a, l, w] of [[0.09, 0.22, 84, 104, 5], [0.24, 0.3, 58, 150, 7], [0.4, 0.17, 100, 60, 4], [0.52, 0.3, 74, 118, 5.5], [0.7, 0.22, 48, 124, 6], [0.9, 0.24, 92, 110, 5], [0.1, 0.42, 62, 74, 4], [0.34, 0.42, 96, 66, 4], [0.68, 0.41, 80, 82, 5], [0.88, 0.44, 66, 60, 4], [0.09, 0.66, 96, 128, 5.5], [0.25, 0.63, 72, 84, 5], [0.42, 0.7, 52, 172, 8], [0.62, 0.61, 86, 74, 4.5], [0.72, 0.76, 64, 138, 6.5], [0.92, 0.68, 88, 132, 5.5], [0.24, 0.83, 80, 72, 4], [0.52, 0.86, 94, 60, 4], [0.8, 0.86, 76, 56, 4]]) { l *= 0.8; w *= 0.72; const p = P(x, y), u = [Math.cos(a * Z.D2) * l / 2, Math.sin(a * Z.D2) * l / 2]; sc.push([[p[0] - u[0], p[1] - u[1]], [p[0] + u[0], p[1] + u[1]], w]); }
  for (const g of [0, 1]) { const p = P(0.5 + g * 0.3, 0.45 + g * 0.13); for (let i = 0; i < 4; i++) sc.push([[p[0] + i * 8, p[1] - 14 + r() * 5], [p[0] + i * 8 - 3, p[1] + 14 + r() * 5], 2.2]); }
  sc.forEach(([a, b, w], i) => Z.openScar(C, a, b, w, { seed: i + 2 }));
  C.raw(`<ellipse cx="190" cy="420" rx="250" ry="190" fill="#7c2c24" opacity="0.85" ${Z.BLUR(38)}/>`);   // rain and smoke lit red behind the foe, so that it stands black
  { const k = 0.84, M0 = { rim: '#ffb898' }; BM.foeLeg(C, M0, [226, 500], [292, 544], [350, 520], 336, k * 0.92); BM.foeLeg(C, M0, [196, 508], [232, 576], [292, 592], 350, k * 0.92);
    const M = Y.foe(C, [[240, 540], [206, 470], [172, 404], [160, 340], [170, 314]], k, 1, { L: [280, 190], lit: '#ffc0a0', col0: '#030202', glow: 0.05, rimW: 4.2, seed: 8, head: -30, eyes: 'wide', shadow: false }); M.arm([196, 382], [276, 396], [338, 360], 'open'); M.sword([132, 384], [78, 446], [48, 420], 262, 150, 10); }
  C.raw(`<ellipse cx="236" cy="604" rx="110" ry="9" fill="#000" opacity="0.6" ${Z.SOFT}/>`);
  const pose = { torso: 14, head: -4 }, o = { at: [600, 384], scale: 0.9, mirror: true, feet: { n: [712, 560], f: [484, 572] }, lit: { dx: -7, dy: 2, rim: '#ff4a2c' } }, G = 172, hn = [420, 92], hf = [346, 102];
  const R = W.him(C, pose, o, { f: { to: hf, len: 1.6, bend: 1, grip: G, maxBend: 104 } }), N = W.him(C, pose, Object.assign({}, o, { at: [622, 408], lit: { dx: 0, dy: 0 } }), { n: { to: hn, len: 1.95, bend: -1, mace: true, grip: G, maxBend: 120 } });
  R.shadow(606); R.draw(); { const m = N.maceHead_n, u = Z.L2(hn, m, -0.09); F2.darkHaft(C, u, m, 11); } W.him(C, pose, Object.assign({}, o, { lit: { dx: 0, dy: 0 } }), { f: { to: hf, len: 1.6, bend: 1, grip: G, maxBend: 104 } }).top('f', ['hand']); N.top('n', ['upper', 'fore', 'hand']);
  // the lower flange stands in the hood: the cloth is driven in under it and creased all round
  const hit = [221, 212]; C.raw('<path d="M188,184L206,186L223,212L216,224L196,208Z" fill="#050303"/>'); for (const [q, w] of [[[[190, 188], [206, 198], [216, 216]], 3.6], [[[226, 216], [231, 228], [233, 246]], 3.6], [[[217, 218], [210, 230], [211, 242]], 2.4], [[[211, 210], [196, 216], [186, 228]], 2.4]]) Z.line(C, q, w, '#e89878', 0.85); Z.spit(C, hit, -30, 60, { col: '#ffb890', n: 7 });
  // the red of the scars has gathered in the mace
  const m = N.maceHead_n; PV.halo(C, m, 104, 0.7, '#ff3418'); Z.maceOn(C, N, 1.36, { lit: '#fff0d0' }); PV.halo(C, m, 58, 0.7, '#ff5a30'); PV.halo(C, m, 26, 0.8, '#ffe0a8');
  { const e = Z.rng(9); for (let i = 0; i < 22; i++) { const x = 590 + e() * 170 - (i % 4) * 30, y = 70 + e() * 420; PV.fleck(C, [x, y], 1.6 + e() * 2.4, [-0.8, -0.5], 5, 0.85); } }
  B3.rain(C, 120, -16);
  return C.svg();
};
