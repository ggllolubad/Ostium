'use strict';
// Pour Out (EE, 2026-12-23). A stable yard at evening. On the walled bank a stone trough stood full: he has his shoulder and both hands under its end and heaves -> it tips over the bank's edge -> what was in it goes over
// the lip in one broad fall -> on the foe that was climbing the mounting steps. Drawn with him at the left, turned over at the end. Layers: yard -> steps -> foe -> trough's inside -> him -> trough's face -> hands -> fall -> hits.
const X = require('../parts_el11'), { E9, A, PV, M, E5, E6, V3, hy, G, foe7, him7, solid } = X;
module.exports = (course = 'fire') => {
  const C = hy.card('el_pour_out', { land: [650, 380], course }), cl = M.CC[course][3], c = X.stableYard(C, { v: [676, 135], F: 630 }), z = 3.73;
  X.mountSteps(C, c); const fp = c.P(-0.02, 0.25, z); X.contact(C, fp, 0.55);
  const T = X.stoneTrough(C, c, course, [c.xe - 0.04, c.yb], 27);
  M.light(C, course, [650, 330], 260, 0.6);
  const F = foe7(C, c, [], { p: fp, k: c.s(z) * 1.8 / 490, L: [600, 260], lit: cl, glow: 0.34, bend: [0, 6, 22, 48, 62], dy: [0, 0, 4, 12, 18], face: -1, head: -14, eyes: 'wide', seed: 5, });
  F.axe([66, -272], [150, -262], [178, -346], -78, 96, 60, -1, 66);
  T.back(); T.matter(); const h = F.at(16, 0.6);
  const a = T.lip(T.th), b = T.lip(T.d - T.th), fl = { water: 46, toxin: 50, void: 50 }[course];
  solid(C, F, () => { if (fl) { const o = [T.Q(0.62, T.h, 0.34), T.Q(0.2, T.h + 0.08, 0.32), [(a[0] + b[0]) / 2 + 22, (a[1] + b[1]) / 2 - 6], [h[0] - 14, h[1] - 84], [h[0] - 12, h[1] + 30]]; E9.flux(C, course, o, fl, { seed: 6, w0: 0.45, end: 0.86, drops: 26, down: 0.5 }); }
    else if (course === 'frost') { P7f(C, [a[0] + 14, (a[1] + b[1]) / 2], [h[0] + 2, h[1] - 84], h); }
    else if (course === 'fire') for (const [dx, w, sd, e] of [[-34, 26, 9, 44], [-8, 34, 6, 20]]) E9.flame9(C, [T.Q(0.5, T.h, 0.34), T.Q(0.14, T.h + 0.08, 0.32), [(a[0] + b[0]) / 2 + 26 + dx * 0.4, (a[1] + b[1]) / 2 - 4], [h[0] - 14 + dx, h[1] - 86], [h[0] - 12 + dx, h[1] + e]], w, { seed: sd, w0: 0.5, end: 0.7, licks: 13 });
    else X.pour8(C, course, [b, [b[0] + 44, b[1] + 4], [h[0] + 36, h[1] - 50], [h[0] + 50, h[1] + 6]], [a, [a[0] + 10, a[1] + 30], [h[0] - 60, h[1] + 4], [h[0] - 48, h[1] + 66]], { k: 0.62, seed: 6, soft: 0.02 }); });
  if (course !== 'void' && course !== 'toxin') X.tops8(C, course, [[T.Q(0.5, T.h, 0.34), 40], [T.Q(0.3, T.h, 0.4), 46], [T.Q(0.08, T.h, 0.36), 44], [T.Q(0.36, T.h, 0.16), 34], [T.Q(0.12, T.h, 0.12), 40]].map(([p, z]) => [...p, z]), { seed: 5 }); T.front();
  if (course === 'lightning') for (const [i, w] of [[0, 17], [1, 11]]) E9.bolt9(C, [T.Q(0.5 - i * 0.2, T.h, 0.3), T.Q(0.05, T.h + 0.06, 0.3), [h[0] + 14 - i * 40, h[1] - 90], [h[0] - i * 16, h[1]]], w, { seed: 5 + i, n: 3 });
  const m = him7(C, c, [], { torso: 52, head: -18 }, { course, p: c.P(-2.72, c.yb, z), k: c.s(z) * 1.8 / 606, legs: { n: -96, f: 88 }, hipY: 252 }, { n: { to: T.Q(T.L - 0.03, -0.01, 0.0), grip: -28, bend: 1, len: 1 }, f: { to: T.Q(T.L + 0.045, 0.27, 0.1), open: true, spread: 0.3, curl: 0.05, wrist: -40, bend: 1, len: 1.1 } });
  m.shadow(m.p[0], m.p[1] + 2, 120); m.draw(); m.eye(); m.veins('n');
  F.arm([22, -278], [-50, -300], [-60, -392], 'open'); solid(C, F, () => E6.hit6(C, course, h, 46, { dir: [0.4, 1], seed: 4, avoid: F.keep(44) })); F.eyes();
  PV.flipCard(C); return C.svg();
};
// ice: broken blocks and splinters going over together, close at the lip, opening as they fall
const P7f = (C, l, m, h) => { X.iceRush(C, [l[0] - 26, l[1] - 2], m, 30, 46, 40, { z: 1.15, seed: 8, haze: 0.5 }); X.iceRush(C, [m[0] + 2, m[1] - 34], [h[0] - 6, h[1] + 20], 40, 54, 40, { z: 1.25, seed: 5, haze: 0.4 }); };
module.exports.courses = true;
