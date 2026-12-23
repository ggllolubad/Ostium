'use strict';
// Leeches (repair 2026-12-22). A barber-surgeon's shop at dusk, white leech jars on the shelf. He holds a glass jar round its outside in both hands, tipped at the foe -> one last leech slides out over the lip and hangs
// there -> the rest are already on the foe, thin and flat to its robe, each by its two suckers: forearm, breast, shoulder; blood runs from under one.
// Anchors: the jar's mouth and lower lip are computed from its axis; the leeches on the foe lie on its drawn arm and breast. Layers: shop -> foe -> leeches -> him -> jar -> hands -> leech over the lip.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M4 = require('../parts_al4'), E3 = require('../parts_el3'), A2 = require('../parts_al2'), A5 = require('../parts_al5'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_leech_jar', { land: [800, 300] }), lit = '#e8d49a', L = [560, 200];
  M4.lay(C, () => A5.barberShop(C), { wash: ['#0b0a06', 0.3], pool: [620, 300, 460, '#e8d08a', 0.2], dim: 0.55, soften: 1.1 });
  A2.shadow(C, 890, 594, 170, 15, 0.7); PV.halo(C, [860, 300], 300, 0.35, '#e8d08a');
  const F = [886, 596], k = 1.04, P = (x, y) => [F[0] + x * k, F[1] + y * k], M = E3.stand(C, F, k, { bend: [4, 2, 6, 18, 26], dy: [0, 0, 2, 4, 8], face: -1, head: -10, L, lit, eyes: 'wide', seed: 6, glow: 0.3, shadow: false, far: { el: [150, -170], wr: [160, -70], hand: 'open', sh: [82, -244] } });
  const sh = P(-34, -246), el = P(-138, -214), wr = P(-158, -346); A5.foeArm(C, M, sh, el, wr, k, { flip: true });
  const rim = '#d8d090'; A5.leech(C, [P(-170, -300), P(-150, -272), P(-150, -240), P(-128, -214)], 16, { rim }); A5.leech(C, [P(-70, -262), P(-40, -240), P(-10, -246), P(16, -222)], 17, { rim }); A5.leech(C, [P(64, -276), P(58, -244), P(76, -216), P(70, -186)], 16, { rim }); A5.leech(C, [P(-24, -170), P(4, -186), P(32, -174), P(50, -150)], 16, { rim });
  A.runTo(C, [P(-22, -164), P(-21, -120), P(-24, -78)], 1.8, 3.4, { col: '#8a1210', rim: '#2a0404', lite: '#f08070', lw: 1.4, seed: 3 }); A.runTo(C, [P(-13, -166), P(-12, -140), P(-13, -112)], 1.6, 2.8, { col: '#8a1210', rim: '#2a0404', lite: '#f08070', lw: 1.4, seed: 5 });
  // him; the jar's axis: base toward him and up, mouth toward the foe and down
  const o = { at: [286, 626], scale: 1.26, lit: { dx: -6, dy: 5 } }, ja = 24, c = Math.cos(ja / 57.3), s = Math.sin(ja / 57.3), J0 = [470, 268], J = (x, y) => [J0[0] + x * c - y * s, J0[1] + x * s + y * c], H = 176, W = 58;
  const JAR = C2 => { const d = smooth([J(0, -W * 0.9), J(8, -W), J(H * 0.72, -W), J(H * 0.84, -W * 0.8), J(H, -W * 0.78), J(H, W * 0.78), J(H * 0.84, W * 0.8), J(H * 0.72, W), J(8, W), J(0, W * 0.9)], true, 0.4), id = 'lj' + C2.id_(), em = J(H, 0); C2.def(`<clipPath id="${id}"><path d="${d}"/></clipPath>`); C2.raw(`<path d="${d}" fill="#2c3a34" opacity="0.62"/><path d="${d}" fill="#cfe4d8" opacity="0.26"/><g clip-path="url(#${id})"><path d="${smooth([J(20, W * 0.4), J(80, W * 0.66), J(H, W * 0.5), J(H + 10, W * 1.2), J(0, W * 1.2)], true, 0.5)}" fill="#7a8a4c" opacity="0.75"/></g>`);
    A5.line(C2, [J(16, -W * 0.72), J(H * 0.7, -W * 0.72)], 6, '#ffffff', 0.75); A5.line(C2, [J(24, -W * 0.44), J(H * 0.4, -W * 0.44)], 2.6, '#ffffff', 0.5); C2.raw(`<path d="${d}" fill="none" stroke="${INK}" stroke-width="4.8" stroke-linejoin="round"/><ellipse cx="${f(em[0])}" cy="${f(em[1])}" rx="17" ry="${f(W * 0.82)}" transform="rotate(${ja} ${f(em[0])} ${f(em[1])})" fill="#121a14" stroke="${INK}" stroke-width="10"/><ellipse cx="${f(em[0])}" cy="${f(em[1])}" rx="17" ry="${f(W * 0.82)}" transform="rotate(${ja} ${f(em[0])} ${f(em[1])})" fill="#18221a" stroke="#c8dcc8" stroke-width="4.6"/>`); };
  const R = M4.man(C, { torso: 9, head: 8 }, o, { n: { to: J(52, W + 4), hand: 'clasp', span: 2.3, turn: -22, shift: [9, 0] }, f: { to: J(112, W + 12), hand: 'under', front: true, turn: 14 }, both: JAR }); R.put();
  // the last leech: its tail still in the mouth, over the lower lip, its head hanging free
  { const li = J(H + 4, W * 0.82); A5.leech(C, [J(H - 1, W * 0.1), J(H + 9, W * 0.5), [li[0] + 13, li[1] + 6], [li[0] + 13, li[1] + 40], [li[0] + 2, li[1] + 72], [li[0] + 16, li[1] + 104]], 18, { rim, ends: [0, 1] }); A.gobs(C, [[li[0] + 30, li[1] + 126, 4, 1.57, 1.5], [li[0] - 8, li[1] + 60, 3.4, 1.57, 1.5]], { body: '#8a9a58', lite: '#e8f0c0', deep: '#1e240e' }); }
  return C.svg();
};
