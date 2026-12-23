'use strict';
// Refraction (EE, 2026-12-23). A corner of a palace arcade by night: the house's corner stands between him and the foe, which thinks itself safe behind it. He throws a bolt of his course not at the foe but up into the great glass drop
// under the chandelier -> it goes in as one course and comes out bent, as the next one -> straight down on the foe round the corner. Layers: arcade -> foe -> chandelier -> bent bolt -> hits -> him -> bolt in -> drop.
const X = require('../parts_el11'), { E9, K, A, PV, M, E5, E6, V3, hy, G, foe7, him7, solid } = X;
module.exports = (course = 'fire') => {
  const C = hy.card('el_spectrum_bolt', { land: [620, 190], course }), nx = M.NEXT[course], cl = M.CC[course][3], cn = M.CC[nx][3], c = X.arcadeCorner(C), zh = 2.55, zf = 2.75, top = [618, 92], W = 50, H = 172, inn = [top[0] - W * 0.86, top[1] + H * 0.4], out = [top[0] + W * 0.86, top[1] + H * 0.44];
  const pf = c.P(1.36, 0, zf), pm = c.P(-1.86, 0, zh); X.contact(C, pf, 0.8); X.contact(C, pm, 0.85); M.light(C, nx, [760, 300], 200, 0.5); M.light(C, course, [440, 240], 200, 0.45);
  X.chandelier(C, [top[0], 58], 150);
  const h0 = [pf[0] - 34, pf[1] - 262], go = (cs, a, b, w, sd) => { const m = X.lerp(a, b, 0.5), q = [a, [m[0], m[1] - 5], b]; if (cs === 'fire') E9.flame9(C, q, w * 1.15, { seed: sd, w0: 0.5, end: 0.8, licks: 7 }); else if (cs === 'frost') { E9.ice9(C, q, w, { seed: sd, w0: 0.6 }); X.iceRush(C, a, b, w * 0.5, w * 0.9, 26, { z: 0.9, seed: sd, haze: 0.5 }); } else if (cs === 'lightning') { E9.bolt9(C, q, w, { seed: sd, n: 3 }); M.arc(C, a, b, { w: 7, w1: 4, s: 0.14, seed: sd + 3, br: 3 }); } else E9.flux(C, cs, q, w * 1.25, { seed: sd, w0: 0.6, end: 0.9, drops: 14, down: 0.5 }); };
  go(nx, [out[0] - 8, out[1] - 2], h0, 28, 6);
  const F = foe7(C, c, [1.36, zf], { L: [760, 240], lit: cn, glow: 0.36, bend: [0, 4, 18, 40, 54], dy: [0, 0, 4, 12, 18], face: -1, head: -14, eyes: 'wide', seed: 5 }); F.axe([64, -272], [140, -256], [168, -338], -78, 94, 58, -1, 66);
  const h = F.at(16.5, 0.6); solid(C, F, () => X.take11(C, nx, F, { c: [h[0] + 18, h[1] + 96], r: 58 }, { seed: 5 }, h, 58)); F.arm([24, -272], [-56, -300], [-60, -384], 'open'); solid(C, F, () => X.hit11(C, nx, h, 58, { dir: [0.8, 0.6], seed: 5, avoid: F.keep(46) })); F.eyes();
  const m = him7(C, c, [-1.86, zh], { torso: 6, head: -10 }, { course, legs: { n: -86, f: 78 }, hipY: 280 }, (o, s) => ({ n: { to: [o[0] + 206 * s, o[1] - 236 * s], open: true, spread: 0.45, curl: 0.12, wrist: 0, bend: 1, len: 1.05 }, f: { to: [o[0] - 34 * s, o[1] - 60 * s], grip: 100, bend: 1 } })); m.draw(); m.eye(); m.veins('n');
  const a = m.wr_n, hd = [a[0] + 34 * m.sc, a[1] - 22 * m.sc]; go(course, hd, inn, 25, 4); M.light(C, course, hd, 40, 0.9); m.top('n', ['hand']);
  X.glassDrop(C, top, W, H, cl, cn);
  return C.svg();
};
module.exports.courses = true;
