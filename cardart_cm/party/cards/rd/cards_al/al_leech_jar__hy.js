'use strict';
// Leeches (repair 2026-12-22). A barber-surgeon's shop at dusk, white leech jars on the shelf. He holds a glass jar round its outside in both hands, tipped at the foe -> one last leech slides out over the lip and hangs
// there -> the rest are already on the foe, thin and flat to its robe, each by its two suckers: forearm, breast, shoulder; blood runs from under one.
// Anchors: the jar's mouth and lower lip are computed from its axis; the leeches on the foe lie on its drawn arm and breast. Layers: shop -> foe -> leeches -> him -> jar -> hands -> leech over the lip.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M4 = require('../parts_al4'), A2 = require('../parts_al2'), A5 = require('../parts_al5'), Z = require('../parts_al6'), F9 = require('../parts_fix9'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_leech_jar', { land: [800, 300] }), lit = '#e8d49a', L = [560, 200];
  M4.lay(C, () => A5.barberShop(C), { wash: ['#0b0a06', 0.3], pool: [620, 300, 460, '#e8d08a', 0.2], dim: 0.55, soften: 1.1 });
  PV.halo(C, [880, 320], 320, 0.35, '#e8d08a');
  const M = Z.foe(C, [912, 1010], 806, { k: 1.0, face: -1, bend: [0, 0, -4, -4, -4], head: -6, L, lit, eyes: 'wide', seed: 6, glow: 0.3, shadow: false, back: { s: -0.7, el: [1060, 392], wr: [1070, 246], a: -82, kind: 'axe', L: 122, side: -1, W: 60 }, armN: [[770, 470], [724, 336], { hand: 'open', flip: true }] });
  // each hangs on by its tail disc and has bitten with the other end; a little blood under every bite
  const g = (i, o, x = 0, y = 0) => { const q = M.at(i, o); return [q[0] + x, q[1] + y]; }, q1 = g(21.4, 0.3), q2 = [902, 520], q3 = [936, 330];
  F9.leech2(C, [[774, 462], [758, 448], [748, 428], [744, 404]], 20, { run: 30, seed: 3 });
  F9.leech2(C, [[q1[0] - 34, q1[1] + 6], [q1[0] - 12, q1[1] - 6], [q1[0] + 12, q1[1] - 2], [q1[0] + 32, q1[1] + 14]], 21, { run: 58, seed: 5 });
  F9.leech2(C, [[q2[0] + 34, q2[1] - 6], [q2[0] + 12, q2[1] - 14], [q2[0] - 12, q2[1] - 6], [q2[0] - 30, q2[1] + 12]], 20, { run: 66, seed: 8 });
  F9.leech2(C, [[q3[0] - 26, q3[1] + 16], [q3[0] - 8, q3[1] + 4], [q3[0] + 12, q3[1] + 6], [q3[0] + 28, q3[1] + 20]], 19, { run: 40, seed: 11 });
  // him; the jar's axis: base toward him and up, mouth toward the foe and down
  const o = { at: [286, 626], scale: 1.26, fore: [1, 1.3], lit: { dx: -6, dy: 5 } }, ja = 24, c = Math.cos(ja / 57.3), s = Math.sin(ja / 57.3), J0 = [470, 268], J = (x, y) => [J0[0] + x * c - y * s, J0[1] + x * s + y * c], H = 190, W = 37;
  const JAR = C2 => { const d = smooth([J(0, -W * 0.9), J(8, -W), J(H * 0.72, -W), J(H * 0.84, -W * 0.8), J(H, -W * 0.78), J(H, W * 0.78), J(H * 0.84, W * 0.8), J(H * 0.72, W), J(8, W), J(0, W * 0.9)], true, 0.4), id = 'lj' + C2.id_(), em = J(H, 0); C2.def(`<clipPath id="${id}"><path d="${d}"/></clipPath>`); C2.raw(`<path d="${d}" fill="#2c3a34" opacity="0.62"/><path d="${d}" fill="#cfe4d8" opacity="0.26"/><g clip-path="url(#${id})"><path d="${smooth([J(20, W * 0.4), J(80, W * 0.66), J(H, W * 0.5), J(H + 10, W * 1.2), J(0, W * 1.2)], true, 0.5)}" fill="#7a8a4c" opacity="0.75"/></g>`);
    A5.line(C2, [J(16, -W * 0.72), J(H * 0.7, -W * 0.72)], 6, '#ffffff', 0.75); A5.line(C2, [J(24, -W * 0.44), J(H * 0.4, -W * 0.44)], 2.6, '#ffffff', 0.5); C2.raw(`<path d="${d}" fill="none" stroke="${INK}" stroke-width="4.8" stroke-linejoin="round"/><ellipse cx="${f(em[0])}" cy="${f(em[1])}" rx="17" ry="${f(W * 0.82)}" transform="rotate(${ja} ${f(em[0])} ${f(em[1])})" fill="#121a14" stroke="${INK}" stroke-width="10"/><ellipse cx="${f(em[0])}" cy="${f(em[1])}" rx="17" ry="${f(W * 0.82)}" transform="rotate(${ja} ${f(em[0])} ${f(em[1])})" fill="#18221a" stroke="#c8dcc8" stroke-width="4.6"/>`); };
  const R = M4.man(C, { torso: 9, head: 8 }, o, { n: { to: J(26, W - 6), hand: 'clasp', span: 2.1, turn: -10, shift: [9, 0] }, f: { to: J(122, W - 6), hand: 'clasp', span: 2.1, front: true, turn: 12 }, both: JAR }); R.put();
  // the last leech: its tail still in the mouth, over the lower lip, its head hanging free
  { const li = J(H + 4, W * 0.82); F9.leech2(C, [J(H - 1, W * 0.36), J(H + 8, W * 0.66), [li[0] + 12, li[1] + 12], [li[0] + 10, li[1] + 36], [li[0] + 17, li[1] + 54]], 20, { bite: false, seed: 4 }); A.gobs(C, [[li[0] + 24, li[1] + 92, 4, 1.57, 1.5], [li[0] - 8, li[1] + 60, 3.4, 1.57, 1.5]], { body: '#8a9a58', lite: '#e8f0c0', deep: '#1e240e' }); }
  return C.svg();
};
