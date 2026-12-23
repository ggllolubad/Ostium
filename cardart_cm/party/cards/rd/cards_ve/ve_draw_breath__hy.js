'use strict';
// Draw Breath (repair 2026-12-23). A sick ward by lantern light: the Duelist lies fevered on a bed, head on a bolster, mouth open -> he bends close over them and breathes in -> the sickness leaves the open mouth as a thin torn stream of ember-lit vapour, into his own; his throat glows with it.
// Anchor: the Duelist's mouth. Layers: ward -> bed, Duelist, blanket -> him -> stream -> his far fist on the bed's post, near palm on his own breast.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), M = require('../parts_ve4'), V = require('../parts_ve4a'), C6 = require('../parts_ve6'), H8 = require('../parts_ve8'), H = require('../parts_ve11'), Z = require('../parts_ve12'), X = require('../parts_fxb'), { hy, f, INK } = K;
module.exports = () => { const C = hy.card('ve_draw_breath', { land: [560, 300] }); Z.infirmary(C, {});
  // the bed: headboard at the left, frame, mattress
  V.shade(C, 830, 604, 380, 14, 0.65); Z.bed(C, 578, 516);
  const nape = [742, 452]; V.P(C, Z.S([[614, 506], [606, 478], [628, 456], [716, 452], [760, 470], [766, 504]], true, 0.7), '#e0d4b4', Z.ST(4.6)); Z.L(C, [[622, 492], [666, 500], [716, 490]], 3, '#8a7c5c', 0.7);
  const R = M.monk(C, { torso: 16, head: 12 }, { at: [272, 520], scale: 1.32, rot: 12, lit: { dx: 5, rim: '#ffd8a0' } }, { n: { to: [404, 398], open: true, view: 'back', point: -24, bend: 1, drop: 44, spread: 0.12, curls: [0.1, 0.12, 0.16, 0.22] }, f: { to: [676, 498], flat: true, point: 2, cup: 0.5, bend: 1, drop: 34, len: 1.2 } }), b = R.H([343, 240]), T = { k: 1.12, tint: [1.05, 1, 0.94], w: 4 };
  // his far hand goes under the sick man's head: arm, head on the palm, the hand's near edge over the hair
  H.crisp(C, () => R.draw({ near: false }), T); let hd; H.crisp(C, () => { hd = X.lyingHead(C, [nape[0] - 6, nape[1] - 8], 1.32, -84); }, { k: 1.1, w: 3.4 }); const a = hd.mouth;
  C6.looseBlanket(C, [nape[0] + 6, nape[1]], 500, 1, { col: '#6a6450', trim: '#c8b080', h: 88, knee: 0.56, seed: 8, arm: 'glove', cloth: '#3a2a2a', k: 1.5 });
  H.crisp(C, () => { R.top('f', ['front']); R.top('n'); }, T);
  const th = R.throat(); PV.halo(C, th, 80, 0.7, '#ff8a2a'); PV.halo(C, th, 34, 0.8, '#fff0b0'); R.heart('fire', 40, 0.5);
  // the sickness: out of the one mouth, thin and torn, into the other
  const st = [a, [a[0] - 4, a[1] - 26], [a[0] - 34, a[1] - 64], [(a[0] + b[0]) / 2 - 2, b[1] + 6], [b[0] + 40, b[1] - 2], b]; for (const i of [0, 2, 3]) PV.halo(C, st[i], 80, 0.5, '#ff9a48');
  H8.torn(C, () => { U.breath(C, st, 6, 15, { col: '#ffd8a0', shade: '#a8562c', op: 0.95, seed: 4 }); U.breath(C, st, 3, 7, { col: '#ffb060', shade: '#8c3a14', op: 0.9, seed: 9 }); }, { k: 15, freq: 0.035, seed: 5 });
  for (const [o, w] of [[-16, 4], [15, 3.4], [-28, 3]]) C6.wisp(C, [[a[0] - 2, a[1] - 8], [st[2][0] + o * 0.7, st[2][1] + o * 0.5], [st[3][0] + o * 0.3, st[3][1] + o], [st[4][0], st[4][1] + o * 0.4]], w, { col: '#ffd0a0', op: 0.7, seed: 5 + w });
  const r = PV.rng11(5), cv = PV.curve(st, 40); for (let i = 0; i < 14; i++) { const q = cv[4 + Math.floor(r() * 26)], e = cv[Math.min(40, cv.indexOf(q) + 1)]; PV.fleck(C, [q[0] + (r() - 0.5) * 44, q[1] + (r() - 0.5) * 38], 1.5 + r() * 2.4, [e[0] - q[0], e[1] - q[1]], 3); }
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
