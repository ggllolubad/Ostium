'use strict';
// Borrowed Malice (hx-b1 2026-12-22). A hut on the bog, peat-light. Her black palm lies flat on the foe's breast, fingers spread -> dark veins run in to it through the robe from every side, under the fingers, up her blackened arm and on toward her shoulder ->
// the foe leans back from it, emptied, one arm fallen. Anchor: the palm. Layers: hut -> foe -> her -> veins -> black arm -> hand.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), U = require('../parts_du2'), E2 = require('../parts_el2'), X = require('../parts_x1'), PR = require('../parts_pvr'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('borrowed_malice', { land: [470, 340] }), L = [560, 520], lit = '#ffb878'; PR.wattleHut().bogHut(C); PV.fbar(C, [[-20, 40], [560, 34], [1140, 42]], 17, { pal: { base: '#5c4230', dark: '#140b07', lite: '#94704c', edge: '#ffcf90' }, t: 6, grain: 7 });
  const M = PV.cloak(C, { spine: [[330, 720], [346, 610], [350, 490], [322, 384], [282, 306]], k: 1.12, face: 1, head: -12, L, lit, eyes: 'wide', seed: 5, glow: 0.16 }), S = (a, b, c, h) => PV.sleeve(C, a, b, c, 1.05, { col: M.col, rim: M.rim, op: 0.9, hand: h, drop: 0, lw: 3 }); S([262, 410], [168, 490], [112, 590], 'open');
  const h = [462, 420], o = { at: [806, 580], scale: 1.46, mirror: true, hide: ['pin', 'poppet', 'hand_n'] }, R = U.fit(C, 'hexweaver', { torso: 12, head: -2 }, o, { n: h, f: [640, 590] }); K.lit(C, () => R.draw(), { dx: -6, dy: -3, rim: '#ffc080' });
  const el = R.J('forearm_n'), sh = R.J('upperarm_n'), P = (t, o2 = 0) => { const p = U.L2(el, h, t), l = Math.hypot(h[0] - el[0], h[1] - el[1]); return [p[0] - (h[1] - el[1]) / l * o2, p[1] + (h[0] - el[0]) / l * o2]; }, an = U.ang(el, h), pc = [h[0] - 72, h[1] + 4];
  // the dark drawn in through the robe to her spread fingers
  C.def(`<clipPath id="fb"><path d="${smooth(M.outline, true, 0.7)}"/></clipPath>`); C.raw('<g clip-path="url(#fb)">'); for (const [a, r0, l, q, w] of [[150, 76, 130, 3, 9], [184, 80, 130, 5, 10], [214, 76, 120, 7, 9], [246, 60, 120, 15, 8], [118, 66, 170, 9, 10], [90, 56, 190, 11, 9], [64, 50, 150, 13, 7]]) A.veinTree(C, [pc[0] + Math.cos(a * U.D2) * r0, pc[1] + Math.sin(a * U.D2) * r0 * 0.8], a, l, w, { seed: q, cols: ['#5a34a0', '#b48cf0'], op: 0.85 }); C.raw('</g>'); PV.halo(C, pc, 120, 0.28, '#8a5cd0');
  E2.handBack(C, [h[0] + 8, h[1]], an, 0.92, { side: -1, sk: '#1e1628', course: 'void', light: 0.5, spread: 1.25, curl: [0.1, 0.05, 0.05, 0.1, 0.1] }).draw();
  X.blackArm(C, () => R.top(['forearm_n'])); X.line(C, [P(0.94, 28), P(0.7, 32), P(0.42, 34)], 3, '#b490ec', 0.75); X.line(C, [P(0.9, -24), P(0.7, -28), P(0.45, -31)], 2.4, '#e8a060', 0.5);
  // the seam where the borrowed arm is sewn on: a dark line round it, plain linen stitches across it, all of it clear of her braid
  { const q = Array.from({ length: 7 }, (_, i) => { const v = i / 6 * 2 - 1; return P(0.13 - 0.045 * (1 - v * v), v * 31); }); X.line(C, q, 5, '#0a0508', 0.9); q.forEach(([x, y], i) => { const a = (an + (i % 2 ? 12 : -9)) * U.D2, l = 11 + (i % 3) * 2, e = [[x - Math.cos(a) * l, y - Math.sin(a) * l], [x + Math.cos(a) * l, y + Math.sin(a) * l]]; X.line(C, e, 6, '#1a100c'); X.line(C, e, 3.2, '#e8dcb8'); }); }
  return C.svg();
};
