'use strict';
// Hot Rivet (repair 2026-12-22, second). Close: he has a foe backed against a riveted iron gate and drives a big white-hot rivet through its shoulder: tongs in his far fist hold it from above,
// the short sledge in the other, swung from below across his chest, lands on its head -> the foe jerks up on its toes, hood thrown back, one hand up against the plates, the other clawing at its own cloak under the wound.
// Anchor: the rivet (tip in the shoulder, head under the sledge). Layers: gate -> shadow -> foe -> far arm -> him -> tongs' far rein -> rivet -> near rein, far fist -> sledge -> near arm -> sparks.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), Q4 = require('../parts_fix4'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_hot_rivet', { land: [620, 330] }), r = PV.rng11(5), tip = [806, 420], hd = [716, 375], L = [620, 330], lit = '#ffb868';
  W.ironGate(C, { L: [650, 370] });
  const F = { spine: [[910, 660], [922, 560], [910, 460], [878, 380], [868, 336]], k: 1.32, face: -1, head: 24, L, lit, eyes: 'wide', seed: 7, glow: 0.24, far: { el: [1040, 410], wr: [1040, 280], hand: 'open', sh: [940, 430] } };
  C.raw(`<g transform="translate(40,16)" opacity="0.6" filter="url(#soft)"><path d="${smooth(PV.cloakAt(C, F).outline, true, 0.7)}" fill="#000"/><circle cx="910" cy="250" r="100" fill="#000"/></g>`); const M = PV.cloak(C, F);
  PV.sleeve(C, [880, 480], [930, 590], [806, 546], 1.25, { col: '#0b0706', rim: M.rim, op: 0.95, drop: 0, hand: 'open', lw: 3.4 });
  const ax = [tip[0] - hd[0], tip[1] - hd[1]], al = Math.hypot(...ax), u = [ax[0] / al, ax[1] / al];
  const strike = [hd[0] - u[0] * 46, hd[1] - u[1] * 46], hv = [-0.62, 0.785], SL = { len: 206, W: 46, H: 76 }, hh = t => [strike[0] - u[0] * SL.W + hv[0] * t, strike[1] - u[1] * SL.W + hv[1] * t], gN = hh(166), jaw = [hd[0] + u[0] * 22, hd[1] + u[1] * 22], gF = [560, 176];
  const R = W.him(C, { torso: 9, head: 6 }, { at: [240, 640], scale: 1.42 }, { n: { to: gN, grip: Math.atan2(-hv[1], -hv[0]) * 180 / Math.PI, len: 1.35, bend: 1, maxBend: 100 }, f: { to: gF, grip: 48, len: 1.5, bend: 1, maxBend: 90 } });
  R.draw({ near: false });
  // the tongs come down from his far fist and close on the shank just under the head; both reins run on out behind the fist
  const IR = { col: '#4e4a48', dark: '#121010', lite: '#e8b078', lx: 1, bounce: '#ff9a40', w: 3 }, pv = [664, 288];
  A.tube(C, [[500, 104], [gF[0] - 4, gF[1] + 8], [612, 240], pv, [700, 312], [jaw[0] + 20, jaw[1] - 22]], 10, 8, IR);
  // the rivet: scorched cloth where it goes in
  PV.halo(C, tip, 90, 0.7, '#ff6a20'); C.raw(`<path d="${smooth(Array.from({ length: 13 }, (_, i) => { const a = i / 13 * 6.283, m = 30 + r() * 12; return [tip[0] - 6 + Math.cos(a) * m * 0.8, tip[1] + Math.sin(a) * m]; }), true, 0.7)}" fill="#030202"/>`);
  for (const [a, l] of [[1.2, 26], [2.4, 20], [4.6, 24], [5.6, 18]]) C.raw(`<path d="M${f(tip[0] + Math.cos(a) * 24)},${f(tip[1] + Math.sin(a) * 28)}l${f(Math.cos(a) * l * 0.7)},${f(Math.sin(a) * l * 0.7)}" stroke="#ff8a30" stroke-width="2.6" opacity="0.8" stroke-linecap="round"/>`);
  W.rivet(C, tip, hd, 25, { head: 1.95 });
  A.tube(C, [[518, 90], [gF[0] + 8, gF[1] - 6], [626, 230], pv, [668, 330], [jaw[0] - 6, jaw[1] + 34]], 10, 8, IR); C.raw(`<circle cx="${pv[0]}" cy="${pv[1]}" r="10" fill="#6a625a" stroke="${INK}" stroke-width="3"/><circle cx="${pv[0] - 3}" cy="${pv[1] - 3}" r="3" fill="#ffe0b0"/>`);
  Q4.unlit(() => R.top('f', ['hand']));
  W.sledge(C, strike, u, hv, SL); Q4.unlit(() => R.top('n'));
  // sparks, low and few
  const c0 = [hd[0] - 8, hd[1] + 20]; for (const [a, k, z] of [[100, 60, 5], [128, 90, 4], [74, 96, 4], [150, 130, 4], [112, 150, 3], [60, 60, 3], [138, 190, 3], [88, 190, 3]]) { const d = [Math.cos(a * Math.PI / 180), Math.sin(a * Math.PI / 180)]; PV.fleck(C, [c0[0] + d[0] * k, c0[1] + d[1] * k], z, d, 6); }
  return C.svg();
};
