'use strict';
// Leeches (repair 2026-12-22). A barber-surgeon's shop at dusk, white leech jars on the shelf. He holds a glass jar round its outside in both hands, tipped at the foe -> one last leech slides out over the lip and hangs
// there -> the rest are already on the foe, thin and flat to its robe, each by its two suckers: forearm, breast, shoulder; blood runs from under one.
// Anchors: the jar's mouth and lower lip are computed from its axis; the leeches on the foe lie on its drawn arm and breast. Layers: shop -> foe -> leeches -> him -> jar -> hands -> leech over the lip.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M4 = require('../parts_al4'), A2 = require('../parts_al2'), A5 = require('../parts_al5'), F9 = require('../parts_fix9'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_leech_jar', { land: [800, 300] }), lit = '#e8d49a', L = [560, 200];
  M4.lay(C, () => A5.barberShop(C), { wash: ['#0b0a06', 0.3], pool: [620, 300, 460, '#e8d08a', 0.2], dim: 0.55, soften: 1.1 });
  PV.halo(C, [880, 320], 320, 0.35, '#e8d08a');
  const F = { spine: [[906, 940], [898, 760], [888, 580], [890, 412], [904, 344]], k: 0.98, face: -1, head: -8, L, lit, eyes: 'wide', seed: 6, glow: 0.3, shadow: false }; let M = PV.cloak(C, F); A5.foeArm(C, M, [950, 408], [1026, 476], [1032, 560], 0.9, { r: [32, 27, 18] }); M = PV.cloak(C, F); A5.foeArm(C, M, [868, 410], [764, 462], [728, 334], 0.98, { flip: true });
  // each hangs on by its tail disc and has bitten with the other end; a little blood under every bite
  F9.leech2(C, [[770, 462], [752, 446], [741, 424], [738, 396]], 24, { run: 34, seed: 3 }); F9.leech2(C, [[838, 440], [864, 430], [892, 436], [914, 452]], 25, { run: 62, seed: 5 }); F9.leech2(C, [[934, 520], [908, 512], [882, 520], [862, 538]], 25, { run: 74, seed: 8 });
  // him; the jar's axis: base toward him and up, mouth toward the foe and down
  const o = { at: [286, 626], scale: 1.26, fore: [1, 1.3], lit: { dx: -6, dy: 5 } }, ja = 24, c = Math.cos(ja / 57.3), s = Math.sin(ja / 57.3), J0 = [470, 268], J = (x, y) => [J0[0] + x * c - y * s, J0[1] + x * s + y * c], H = 176, W = 46;
  const JAR = C2 => { const d = smooth([J(0, -W * 0.9), J(8, -W), J(H * 0.72, -W), J(H * 0.84, -W * 0.8), J(H, -W * 0.78), J(H, W * 0.78), J(H * 0.84, W * 0.8), J(H * 0.72, W), J(8, W), J(0, W * 0.9)], true, 0.4), id = 'lj' + C2.id_(), em = J(H, 0); C2.def(`<clipPath id="${id}"><path d="${d}"/></clipPath>`); C2.raw(`<path d="${d}" fill="#2c3a34" opacity="0.62"/><path d="${d}" fill="#cfe4d8" opacity="0.26"/><g clip-path="url(#${id})"><path d="${smooth([J(20, W * 0.4), J(80, W * 0.66), J(H, W * 0.5), J(H + 10, W * 1.2), J(0, W * 1.2)], true, 0.5)}" fill="#7a8a4c" opacity="0.75"/></g>`);
    A5.line(C2, [J(16, -W * 0.72), J(H * 0.7, -W * 0.72)], 6, '#ffffff', 0.75); A5.line(C2, [J(24, -W * 0.44), J(H * 0.4, -W * 0.44)], 2.6, '#ffffff', 0.5); C2.raw(`<path d="${d}" fill="none" stroke="${INK}" stroke-width="4.8" stroke-linejoin="round"/><ellipse cx="${f(em[0])}" cy="${f(em[1])}" rx="17" ry="${f(W * 0.82)}" transform="rotate(${ja} ${f(em[0])} ${f(em[1])})" fill="#121a14" stroke="${INK}" stroke-width="10"/><ellipse cx="${f(em[0])}" cy="${f(em[1])}" rx="17" ry="${f(W * 0.82)}" transform="rotate(${ja} ${f(em[0])} ${f(em[1])})" fill="#18221a" stroke="#c8dcc8" stroke-width="4.6"/>`); };
  const R = M4.man(C, { torso: 9, head: 8 }, o, { n: { to: J(30, W + 2), hand: 'wrap', s: 23, span: 3.3, turn: -14, shift: [9, 0] }, f: { to: J(116, W + 2), hand: 'wrap', s: 23, span: 3.3, front: true, turn: 14 }, both: JAR }); R.put();
  // the last leech: its tail still in the mouth, over the lower lip, its head hanging free
  { const li = J(H + 4, W * 0.82); F9.leech2(C, [J(H - 1, W * 0.36), J(H + 8, W * 0.66), [li[0] + 13, li[1] + 14], [li[0] + 10, li[1] + 44], [li[0] + 18, li[1] + 66]], 24, { bite: false, seed: 4 }); A.gobs(C, [[li[0] + 24, li[1] + 92, 4, 1.57, 1.5], [li[0] - 8, li[1] + 60, 3.4, 1.57, 1.5]], { body: '#8a9a58', lite: '#e8f0c0', deep: '#1e240e' }); }
  return C.svg();
};
