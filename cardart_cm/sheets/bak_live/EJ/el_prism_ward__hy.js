'use strict';
// Prism Ward (repair 2026-12-22). An observatory at night, the dome's slit open: he holds a heavy glass prism up into the one white beam that falls in -> out of its other side go six thin rays, one of each colour -> where they come
// down stand six tall panes, edge to edge in a curve round the duelist; a foe's axe has stopped dead on one of them.
// Anchor: the panes' plan (an arc of 1 m round the duelist, projected); the prism in his fist. Layers: dome, telescope -> far panes -> duelist -> near panes -> foe, axe -> him, prism, beam, rays.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M = require('../parts_el2'), E = require('../parts_el3'), E4 = require('../parts_el4'), U = require('../parts_du2'), W = require('../parts_bw'), X = require('../parts_el14'), { hy, f, smooth } = K;
module.exports = (course = 'fire') => {
  const C = hy.card('el_prism_ward', { land: [700, 330], course }), cl = M.CC[course][3], c = E4.observatory(C, { scope: [[872, 222], [690, 96]] });
  const z = 2.4, D0 = [-0.56, z], sm = c.s(z) * 1.98 / 606, fm = c.P(-1.82, 0, z), fd = c.P(D0[0], 0, z), sd = c.s(z) * 1.98 / 633;
  // the arc: six panes round the duelist's front, from the far side to the near
  const arc = PV.curve([[-0.26, 3.75], [0.22, 3.2], [0.56, 2.5], [0.74, 1.84]].map(q => [q[0] * 100, q[1] * 100]), 60).map(q => [q[0] / 100, q[1] / 100]), sx = arc.map(q => c.P(q[0], 0, q[1])[0]), at = i => { const x = sx[0] + (sx[60] - sx[0]) * Math.pow(i / 6, 1.12); let b = 0; sx.forEach((v, j) => { if (Math.abs(v - x) < Math.abs(sx[b] - x)) b = j; }); return arc[b]; }, cs = ['void', 'toxin', 'water', 'lightning', 'frost', 'fire'], tops = [];
  const pn = i => { tops[i] = E4.pane(C, c, cs[i], at(i), at(i + 1), 1.9, { op: cs[i] === course ? 0.62 : 0.4 }); };
  const foe = c.P(1.78, 0, 2.35), k = c.s(2.35) * 2.0 / 490; PV.halo(C, [foe[0], foe[1] - 260 * k], 240, 0.45, '#a8b4c0');
  // him, the prism up in the beam
  const pr = [fm[0] + 100, fm[1] - 520 * sm], R = M.mage(C, { torso: -6, head: -12 }, { at: [fm[0], fm[1] - 290 * sm], scale: sm, course, legs: { n: { a: [fm[0] - 58, fm[1] - 28 * sm] }, f: { a: [fm[0] + 62, fm[1] - 28 * sm] } } }, { n: { to: [fm[0] + 6, fm[1] - 262 * sm], grip: 80, bend: 1, roll: 0.5 }, f: { to: pr, grip: -84, bend: 1, len: 1.15 } });
  for (let i = 0; i < 6; i++) pn(i);
  R.shadow(fm[0], fm[1], 130); R.farArm(); const Z = E4.prism(C, pr, -84, 50), a = [150, -20], b = Z.inn; C.raw(`<path d="M${a[0] - 22},${a[1]}L${a[0] + 22},${a[1]}L${b[0] + 14},${b[1] - 8}L${b[0] - 14},${b[1] + 8}Z" fill="#ffffff" opacity="0.3" filter="url(#soft)"/><path d="M${a[0] - 8},${a[1]}L${a[0] + 10},${a[1]}L${b[0] + 6},${b[1] - 5}L${b[0] - 5},${b[1] + 5}Z" fill="#ffffff" opacity="0.88"/>`);
  cs.forEach((x, i) => E4.beam(C, Z.out(i / 5), tops[i].top, 2.4, 9, x, { op: x === course ? 0.95 : 0.7 })); R.top('f', ['hand']); R.draw({ far: false }); R.eye(); R.veins('n');
  U.feetShadow(C, [fd[0] - 40, fd[0] + 60], fd[1] + 4); const d = U.fit(C, 'duelist', { torso: -6, head: 6, cape: -6 }, { at: [fd[0], fd[1] - 312 * sd], scale: sd }, { n: [fd[0] + 88, fd[1] - 380 * sd], f: [fd[0] - 64, fd[1] - 300 * sd], feet: { n: [fd[0] - 40, fd[1] - 47 * sd], f: [fd[0] + 62, fd[1] - 47 * sd] }, aimN: -50 }); K.lit(C, () => d.draw(), { dx: 5, dy: 3, rim: '#e8f0f4' });
  // the foe has swung its axe, upright in its front fist, square into the last pane: the bit stands in the light
  const hit = tops[5].at(0.98, 0.6), F = X.foe10(C, c, [1.93, 2.35], { tall: 1.98, bend: [10, 4, -4, -12, -20], face: -1, head: 6, L: [600, 200], lit: '#c8d4e0', eyes: 'wide', seed: 5, glow: 0.26, far: { el: [86, -170], wr: [82, -88], hand: 'open' } }), I = v => [(v[0] - F.p[0]) / F.k, (v[1] - F.p[1]) / F.k + 45], g = I([hit[0] + 86, hit[1] + 62]);
  F.armed({ arm: [[-24, -240], [(g[0] - 24) / 2 - 6, -150], g], axe: [-128, 74 / F.k, 62, -1, 50] }); F.eyes();
  const cc = cs[3]; PV.halo(C, hit, 70, 0.8, '#ffffff'); for (let i = 0; i < 9; i++) { const a = (-150 + i * 34) * Math.PI / 180, l = 14 + (i * 37 % 20); C.raw(`<path d="${M.taper([[hit[0] + Math.cos(a) * 8, hit[1] + Math.sin(a) * 8], [hit[0] + Math.cos(a) * l, hit[1] + Math.sin(a) * l]], 3.4, 0.6)}" fill="#ffffff"/>`); }
  return C.svg();
};
module.exports.courses = true;
