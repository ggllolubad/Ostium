'use strict';
// Hot Rivet (repair 2026-12-22). Close: he has a foe backed against a riveted iron gate and drives a big white-hot rivet through its shoulder: tongs in
// his far fist hold it, the short sledge in the other comes down on its head -> the foe jerks up on its toes, hood thrown back, clawing at the iron.
// Anchor: the rivet (tip in the shoulder, head under the sledge). Layers: gate -> shadow -> foe -> far arm, tongs -> rivet -> him -> sledge -> near fist -> sparks.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_hot_rivet', { land: [620, 330] }), r = PV.rng11(5), tip = [792, 446], hd = [702, 401], L = [620, 330], lit = '#ffb868';
  W.ironGate(C, { L: [650, 370] });
  // the foe, shoved up against the plates
  const F = { spine: [[900, 660], [912, 560], [900, 460], [868, 380], [858, 336]], k: 1.32, face: -1, head: 24, L, lit, eyes: 'wide', seed: 7, glow: 0.24, far: { el: [1040, 420], wr: [1050, 290], hand: 'open', sh: [930, 430] }, near: { el: [742, 604], wr: [640, 548], hand: 'open', sh: [820, 470] } };
  C.raw(`<g transform="translate(40,16)" opacity="0.6" filter="url(#soft)"><path d="${smooth(PV.cloakAt(C, F).outline, true, 0.7)}" fill="#000"/><circle cx="900" cy="250" r="100" fill="#000"/></g>`); PV.cloak(C, F);
  const o = { at: [236, 640], scale: 1.42 }, ax = [tip[0] - hd[0], tip[1] - hd[1]], al = Math.hypot(...ax), u = [ax[0] / al, ax[1] / al], up = [u[1], -u[0]];
  const jaw = [hd[0] + u[0] * 22, hd[1] + u[1] * 22], gF = [500, 496], strike = [hd[0] - u[0] * 46, hd[1] - u[1] * 46], hv = [up[0] * 0.8 - u[0] * 0.6, up[1] * 0.8 - u[1] * 0.6], SL = { len: 184, W: 48, H: 74 };
  const hh = t => [strike[0] - u[0] * SL.W + hv[0] * t, strike[1] - u[1] * SL.W + hv[1] * t], gN = hh(150);
  const R = W.him(C, { torso: 7, head: 8 }, o, { n: { to: gN, grip: Math.atan2(hv[1], hv[0]) * 180 / Math.PI, len: 1.35, bend: -1 }, f: { to: gF, grip: -34, len: 1.4, bend: 1 } });
  R.draw(); R.only(['head']);
  // the tongs: far fist to the shank, just under the head
  const IR = { col: '#4e4a48', dark: '#121010', lite: '#e8b078', lx: 1, bounce: '#ff9a40', w: 3 }, pv = [626, 460];
  A.tube(C, [[428, 552], [gF[0], gF[1] - 6], [566, 480], pv, [664, 470], [jaw[0] + 2, jaw[1] + 34]], 10, 8, IR); 
  // the rivet: scorched cloth where it goes in, a wisp of smoke
  PV.halo(C, tip, 90, 0.7, '#ff6a20'); C.raw(`<path d="${smooth(Array.from({ length: 13 }, (_, i) => { const a = i / 13 * 6.283, m = 30 + r() * 12; return [tip[0] - 6 + Math.cos(a) * m * 0.8, tip[1] + Math.sin(a) * m]; }), true, 0.7)}" fill="#030202"/>`);
  for (const [a, l] of [[1.2, 26], [2.4, 20], [4.6, 24], [5.6, 18]]) C.raw(`<path d="M${f(tip[0] + Math.cos(a) * 24)},${f(tip[1] + Math.sin(a) * 28)}l${f(Math.cos(a) * l * 0.7)},${f(Math.sin(a) * l * 0.7)}" stroke="#ff8a30" stroke-width="2.6" opacity="0.8" stroke-linecap="round"/>`);
  const RV = W.rivet(C, tip, hd, 25, { head: 1.95 });
  A.tube(C, [[436, 564], [gF[0] + 6, gF[1] + 8], [570, 494], pv, [642, 424], [jaw[0] + 2, jaw[1] - 30]], 10, 8, IR); C.raw(`<circle cx="${pv[0]}" cy="${pv[1]}" r="10" fill="#6a625a" stroke="${INK}" stroke-width="3"/><circle cx="${pv[0] - 3}" cy="${pv[1] - 3}" r="3" fill="#ffe0b0"/>`);
  R.top('f', ['hand']);
  PV.steamJet(C, [[tip[0] - 8, tip[1] - 22], [tip[0] - 62, tip[1] - 90], [tip[0] - 96, tip[1] - 190], [tip[0] - 90, tip[1] - 340]], 7, 30, { seed: 5, op: 0.4, col: '#a89888', cool: '#4a4440', hot: '#ffc890' });
  W.sledge(C, strike, u, hv, SL); R.top('n', ['fore', 'hand']); R.only(['head'], true);
  // sparks, low and few
  const c0 = [hd[0] - 8, hd[1] + 20]; for (const [a, k, z] of [[100, 60, 5], [128, 90, 4], [74, 96, 4], [150, 130, 4], [112, 150, 3], [60, 60, 3], [138, 190, 3], [88, 190, 3]]) { const d = [Math.cos(a * Math.PI / 180), Math.sin(a * Math.PI / 180)]; PV.fleck(C, [c0[0] + d[0] * k, c0[1] + d[1] * k], z, d, 6); }
  return C.svg();
};
