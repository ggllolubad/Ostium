'use strict';
// Pour Out (EE, 2026-12-23). A stable yard at evening. On the walled bank a stone trough stood full: he has his shoulder and both hands under its end and heaves -> it tips over the bank's edge -> what was in it goes over
// the lip in one broad fall -> on the foe that was climbing the mounting steps. Drawn with him at the left, turned over at the end. Layers: yard -> steps -> foe -> trough's inside -> him -> trough's face -> hands -> fall -> hits.
const N = require('../parts_el28'); // VC, 23 Dec: thin over the lip, ropes of unlike width, one on hood and shoulder
const X = require('../parts_el11'), { E9, A, PV, M, E5, E6, V3, hy, G, foe7, him7, solid } = X;
const N30 = require('../parts_el30'); // VF, 23 Dec: no blunt ice blocks
const N31 = require('../parts_el31');
module.exports = (course = 'fire') => N30.frost30(() => {
  const C = hy.card('el_pour_out', { land: [650, 380], course }), cl = M.CC[course][3], c = X.stableYard(C, { v: [676, 135], F: 630 }), z = 3.73;
  X.mountSteps(C, c); const fp = c.P(-0.02, 0.25, z); X.contact(C, fp, 0.55);
  const T = X.stoneTrough(C, c, course, [c.xe - 0.04, c.yb], 27);
  M.light(C, course, [650, 330], 260, 0.6);
  const F = foe7(C, c, [], { p: fp, k: c.s(z) * 1.8 / 490, L: [600, 260], lit: cl, glow: 0.34, bend: [0, 6, 22, 48, 62], dy: [0, 0, 4, 12, 18], face: -1, head: -14, eyes: 'wide', seed: 5, });
  F.axe([66, -272], [150, -262], [178, -346], -78, 96, 60, -1, 66);
  T.back(); T.matter(); const h = F.at(16, 0.6);
  const a = T.lip(T.th), b = T.lip(T.d - T.th), fl = { void: 50 }[course], wet = course === 'water' || course === 'toxin', cr = F.H(-6, -150), sh = F.q(-30, -270);
  solid(C, F, () => { if (fl) { const o = [T.Q(0.62, T.h, 0.34), T.Q(0.2, T.h + 0.08, 0.32), [(a[0] + b[0]) / 2 + 22, (a[1] + b[1]) / 2 - 6], [h[0] - 14, h[1] - 84], [h[0] - 12, h[1] + 30]]; E9.flux(C, course, o, fl, { seed: 6, w0: 0.45, end: 0.86, drops: 26, down: 0.5 }); }
    else if (course === 'frost') { const o = [T.Q(0.4, T.h, 0.34), T.Q(0.16, T.h + 0.08, 0.32), [(a[0] + b[0]) / 2 + 22, (a[1] + b[1]) / 2 - 6], [h[0] - 14, h[1] - 84], [h[0] - 6, h[1] + 6]]; N.shards28(C, o, 15, 38, { seed: 6, z: 46 }); }
    else if (course === 'fire') for (const [dx, w, sd, e] of [[-34, 26, 9, 44], [-8, 34, 6, 20]]) E9.flame9(C, [T.Q(0.5, T.h, 0.34), T.Q(0.14, T.h + 0.08, 0.32), [(a[0] + b[0]) / 2 + 26 + dx * 0.4, (a[1] + b[1]) / 2 - 4], [h[0] - 14 + dx, h[1] - 86], [h[0] - 12 + dx, h[1] + e]], w, { seed: sd, w0: 0.5, end: 0.7, licks: 13 });
    else if (course === 'never') X.pour8(C, course, [b, [b[0] + 44, b[1] + 4], [h[0] + 36, h[1] - 50], [h[0] + 50, h[1] + 6]], [a, [a[0] + 10, a[1] + 30], [h[0] - 60, h[1] + 4], [h[0] - 48, h[1] + 66]], { k: 0.62, seed: 6, soft: 0.02 }); });
  // thin over the lip; one rope goes high and comes down on the crest of his hood, the broader one between hood and raised arm on to shoulder and breast
  // WA, 23 Dec: ONE fall, no second branch over his head (it was a handle, an arch of tubes): out of the trough, thin over the lip, swelling and tearing on its way, stream and splash one body on shoulder and breast
  if (wet) { const li = [(a[0] + b[0]) / 2 + 14, (a[1] + b[1]) / 2 - 8], tx = course === 'toxin';
    // fifth look: ONE curve from the lip down on to his breast, between hand and hood; it never swings back
    const e = [674, 438], pt = [T.Q(0.5, T.h, 0.3), T.Q(0.2, T.h + 0.05, 0.3), T.Q(0.0, T.h + 0.06, 0.3), [634, 252], [651, 292], [660, 340], [666, 392], e], keep = p => Math.hypot(p[0] - F.H(0, -84)[0], p[1] - F.H(0, -84)[1]) < 46;
    if (tx) N31.sheet31(C, course, [[528, 201], [580, 203], [622, 215], [648, 246], [662, 296], [672, 350], [682, 400], [690, 436]], [[528, 226], [578, 244], [605, 253], [614, 282], [630, 318], [645, 356], [650, 400], [650, 436]], [[0.2, 0.3, 0.42, 1, 0.24], [0.74, 0.72, 0.44, 1, 0.12], [0.04, -0.5, 0.3, 0.74, 0.08]],
      N31.splat31([e[0] - 4, e[1] + 6], 43, [[-0.74, 0.3, 0.06], [-0.34, 1.9, 0.1], [0.06, 0.45, 0.065], [0.42, 1.05, 0.085], [0.84, 0.26, 0.05]], { seed: 6, flat: 0.42, tilt: 6 }), { seed: 6, join: 0.5, keep, drips: [[602, 250, 44, 3], [612, 268, 15, 2.2]] });
    else N31.throwWet31(C, course, pt, 15, { seed: 6, fade: 0.2, wound: 0, prof: tx ? [0.9, 1.0, 0.95, 0.9, 0.86, 1.0, 0.62, 0.4, 0.72, 0.34, 0.42, 0.7, 1.3] : [0.7, 0.8, 0.6, 0.38, 0.5, 0.9, 0.46, 0.36, 0.66, 0.3, 0.46, 0.8, 1.4], ropes: tx ? [[0.34, 0.99, -0.55, -1.4, 0.2], [0.42, 0.78, 0.6, 2.2, 0.14]] : [[0.3, 0.99, -0.3, -1.4, 0.19], [0.32, 0.74, 0.5, 2.3, 0.14]], side: [], drips: tx ? [[0.31, 26, 3], [0.37, 58, 3.2]] : [[0.3, 16, 2]], drops: 26, dz: 0.8, far: 0.8, keep, R: 44, a: 9, up: 0.46, fan: tx ? [[-150, 0.9, 0.06], [-28, 0.7, 0.07]] : [[-164, 1.1, 0.06], [-128, 0.8, 0.06], [-20, 0.9, 0.06]], runs: [[-0.62, 0.45, 0.06], [-0.24, 2.1, 0.1], [0.14, 0.3, 0.055], [0.46, 1.1, 0.08], [0.76, 0.24, 0.05]] }); }
  if (course === 'frost') N.pointed28(C, () => X.tops8(C, course, [[T.Q(0.5, T.h, 0.34), 34], [T.Q(0.3, T.h, 0.4), 40], [T.Q(0.08, T.h, 0.36), 30], [T.Q(0.36, T.h, 0.16), 26]].map(([p, z]) => [...p, z]), { seed: 5 }));
  else if (course === 'fire') X.tops8(C, course, [[T.Q(0.5, T.h, 0.34), 40], [T.Q(0.3, T.h, 0.4), 46], [T.Q(0.08, T.h, 0.36), 44], [T.Q(0.36, T.h, 0.16), 34], [T.Q(0.12, T.h, 0.12), 40]].map(([p, z]) => [...p, z]), { seed: 5 }); T.front();
  if (course === 'lightning') for (const [i, w] of [[0, 17], [1, 11]]) N.bolt24(C, [T.Q(0.56 - i * 0.16, T.h, 0.3), T.Q(0.05, T.h + 0.06, 0.3), [h[0] - 40 - i * 26, h[1] - 90], [h[0] - i * 8, h[1] + i * 8]], w * 0.5, { seed: 5 + i * 4, w0: 0.1, step: 15, forks: [[0.26, 1, 0.14], [0.5, -1, 0.17], [0.72, 1, 0.12]] });
  const m = him7(C, c, [], { torso: 52, head: -18 }, { course, p: c.P(-2.72, c.yb, z), k: c.s(z) * 1.8 / 606, legs: { n: -96, f: 88 }, hipY: 252 }, { n: { to: T.Q(T.L - 0.03, -0.01, 0.0), grip: -28, bend: 1, len: 1 }, f: { to: T.Q(T.L + 0.045, 0.27, 0.1), open: true, spread: 0.3, curl: 0.05, wrist: -40, bend: 1, len: 1.1 } });
  m.shadow(m.p[0], m.p[1] + 2, 120); m.draw(); m.eye(); m.veins('n');
  F.arm([22, -278], [-50, -300], [-60, -392], 'open'); if (wet) ; else if (course !== 'void' && course !== 'fire') solid(C, F, () => N.land28(C, course, F, [h[0] - 2, h[1] + 8], 44, { seed: 7, g: -110, a: -10 })); else solid(C, F, () => E6.hit6(C, course, h, 46, { dir: [0.4, 1], seed: 4, avoid: F.keep(44) })); F.eyes();
  PV.flipCard(C); return C.svg();
});
// ice: broken blocks and splinters going over together, close at the lip, opening as they fall
const P7f = (C, l, m, h) => { X.iceRush(C, [l[0] - 26, l[1] - 2], m, 30, 46, 40, { z: 1.15, seed: 8, haze: 0.5 }); X.iceRush(C, [m[0] + 2, m[1] - 34], [h[0] - 6, h[1] + 20], 40, 54, 40, { z: 1.25, seed: 5, haze: 0.4 }); };
module.exports.courses = true;
