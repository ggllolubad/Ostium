'use strict';
// Painted Sky (EB, repaired by ED 2026-12-23). A great vaulted hall seen from just under its ceiling. Standing on a high scaffold, leaning back, he paints a storm of the course over the vault, brush at the plaster -> farther along, the storm has come loose and falls
// out of the painting -> on the foes on the floor far down. Anchor: the brush's tip on the ceiling; the place where the storm lets go. Layers: hall -> storm -> fall, foes -> scaffold -> him.
const P = require('../parts_el16'), { K, A, PV, M, E, E4, E5, E6, hy, f, smooth, lerp } = P;
module.exports = (course = 'fire') => {
  const C = hy.card('el_painted_sky', { land: [330, 300], course }), cl = M.CC[course][3], c = P.paintedVault(C, {});
  c.storm(course);
  const g = c.P(-1.5, 0, 7.25), t = c.V(0.4, 5.9);
  const mk = (x, z, o) => P.foe10(C, c, [x, z], { lit: cl, L: [t[0], 200], glow: 0.4, rimW: 3, alw: 2.6, eyes: 'wide', ...o });
  const F0 = mk(-3.25, 7.5, { bend: [0, -4, -14, -34, -46], dy: [0, 0, 4, 12, 20], face: 1, head: -20, seed: 4, near: { sh: [0, -236], el: [74, -262], wr: [88, -346], hand: 'open' }, far: { sh: [-64, -236], el: [-124, -180], wr: [-152, -104], hand: 'open' } });
  const F2 = mk(0.3, 7.4, { bend: [0, 8, 22, 44, 54], dy: [0, 2, 8, 18, 24], face: -1, head: -18, seed: 9, back: { arm: [[84, -230], [160, -244], [194, -332]], axe: [-66, 90, 68, -1, 56] }, far: { sh: [6, -236], el: [-66, -266], wr: [-94, -350], hand: 'open' } });
  // the storm lets go well inside the paint, thick from the first, and falls the whole height of the hall
  P.E7.solid(C, [F0, F2], () => { const La = [[186, 44], [200, 150], [246, 330], [g[0] - 66, 470], [g[0] - 78, g[1]]], Lb = [[318, 40], [330, 150], [368, 330], [g[0] + 66, 470], [g[0] + 80, g[1] + 4]];
    P.strike10(C, course, [g[0] - 2, g[1] + (course === 'fire' ? 0 : 4)], 84, { seed: 5 }); P.fall16(C, course, La, Lb, { seed: 6, soft: 0.17, k: 1, z: 34, tongues: 14 });
    for (const sd of [-1, 1]) P.run16(C, course, [g[0] + sd * 56, g[1] + 6], [g[0] + sd * 128, g[1] + 8], 26, { seed: 8 + sd, bend: 3 }); });
  const F1 = mk(-1.44, 7.1, { bend: [0, 2, 4, 14, 24], dy: [0, 4, 12, 26, 34], face: -1, head: -6, seed: 6, near: { sh: [46, -236], el: [138, -252], wr: [164, -344], hand: 'open' }, far: { sh: [-30, -232], el: [-112, -258], wr: [-122, -350], hand: 'open' } });
  P.hands16(F1); F1.solid(() => P.front16(C, course, F1, { top: [F1.H(0, -150)[0] - 16, F1.H(0, -150)[1] - 74], w: 30, s: 23, seed: 6 })); for (const F of [F0, F1, F2]) F.eyes();
  // him: on his feet on the boards, leaning back, his face to the vault, the long brush up over his head
  c.scaffold(); const tx = 1.42, ty = 3.3 + 3.05 * Math.sqrt(1 - Math.pow((tx + 0.45) / 4.15, 2)), tip = c.P(tx, ty - 0.02, 3.5);
  { const p = c.P(1.5, c.deck, 3.45); C.raw(`<path d="M${p[0] - 20},${p[1] - 32}q-4,19 5,32h30q9,-13 5,-32Z" fill="#a87850" stroke="#14100c" stroke-width="3.2"/><ellipse cx="${p[0]}" cy="${p[1] - 32}" rx="20" ry="6" fill="${course === 'void' ? '#3c1e72' : M.CC[course][0]}" stroke="#14100c" stroke-width="2.8"/>`); if (course !== 'water') M.lick(C, course, [p[0], p[1] - 32], 22); }
  let u, l; const m = P.him8(C, c, [2.3, 3.5], { torso: -14, head: -18 }, { y: c.deck, course, mirror: true, hipY: 292, dx: 0, legs: { n: 58, f: -62 } }, (at, s) => { const a = [at[0] - 172 * s, at[1] - 326 * s]; u = [tip[0] - a[0], tip[1] - a[1]]; l = Math.hypot(...u); u = [u[0] / l, u[1] / l]; const g0 = Math.atan2(u[1], u[0]) * 180 / Math.PI; return { n: { to: a, grip: g0, bend: 1, len: 1.12 }, f: { to: [a[0] + u[0] * 34, a[1] + u[1] * 34], grip: g0, bend: 1, len: 1.3 } }; });
  m.shadow(m.p[0], m.p[1], 150); m.draw({ near: false, far: false }); m.top('f', null, true);
  const w = m.wr_n, q = d => [w[0] + u[0] * d, w[1] + u[1] * d], L = Math.hypot(tip[0] - w[0], tip[1] - w[1]); A.tube(C, [q(-52), q(L * 0.4), q(L - 50)], 5.5, 6, { col: '#a07444', dark: '#2c1a0a', lite: '#ecc890', w: 2.8 }); A.tube(C, [q(L - 62), q(L - 47)], 7.5, 8.5, { col: '#9aa0a4', dark: '#24282c', lite: '#f0f6f8', w: 2.6 }); C.raw(`<path d="${A.ribD([q(L - 50), q(L - 38), q(L - 20), q(L - 6), q(L + 5)], [8, 12, 11, 6, 0.6], 24, 0.05, 3)}" fill="${course === 'void' ? '#5a2e9c' : M.CC[course][0]}" stroke="${course === 'void' ? '#c8a8f0' : '#14100c'}" stroke-width="2.8"/>`); C.raw(`<path d="${A.ribD([q(L - 49), q(L - 42), q(L - 33), q(L - 26)], [7, 10, 9, 2], 14, 0.2, 5)}" fill="#5c4226"/>`); for (const o of [-4, 0, 4]) C.raw(`<path d="M${q(L - 44).map((v, i) => f(v + o * (i ? u[0] : -u[1]))).join(',')}L${q(L - 10).map((v, i) => f(v + o * 0.7 * (i ? u[0] : -u[1]))).join(',')}" stroke="${o ? '#14100c' : '#fff4e0'}" stroke-width="1.6" opacity="0.6"/>`); PV.halo(C, tip, 60, 0.8, cl); if (course !== 'void' && course !== 'water') M.lick(C, course, q(L - 14), 20);
  m.top('f', ['hand']); m.top('n'); m.eye(); m.veins('n'); c.front();
  return C.svg();
};
module.exports.courses = true;
