'use strict';
// Pour Out (EE, 2026-12-23). A stable yard at evening. On the walled bank a stone trough stood full: he has his shoulder and both hands under its end and heaves -> it tips over the bank's edge -> what was in it goes over
// the lip in one broad fall -> on the foe that was climbing the mounting steps. Drawn with him at the left, turned over at the end. Layers: yard -> steps -> foe -> trough's inside -> him -> trough's face -> hands -> fall -> hits.
const N = require('../parts_el28'); // VC, 23 Dec: thin over the lip, ropes of unlike width, one on hood and shoulder
const X = require('../parts_el11'), { E9, A, PV, M, E5, E6, V3, hy, G, foe7, him7, solid } = X;
const N30 = require('../parts_el30'); // VF, 23 Dec: no blunt ice blocks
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
  if (wet) { const li = [(a[0] + b[0]) / 2 + 14, (a[1] + b[1]) / 2 - 8], tp = T.Q(0.42, T.h, 0.3), top = F.H(-6, -162);
    N.tornFall28(C, course, [tp, T.Q(0.1, T.h + 0.07, 0.3), [li[0] + 26, li[1] + 26], [h[0] - 44, h[1] - 96], [h[0] - 14, h[1] + 4]], 34, { seed: 6, top: 0.34, body: 0.6, strands: [[-0.3, 0.1, 0.3, 0.42, 1], [0.24, -0.72, 0.14, 0.46, 0.98]], drops: 14 });
    N.tornFall28(C, course, [T.Q(0.24, T.h + 0.03, 0.42), T.Q(0.05, T.h + 0.1, 0.42), [(li[0] + top[0]) / 2 + 14, li[1] - 6], [top[0] - 6, top[1] - 34], [top[0] + 2, top[1] + 8]], 17, { seed: 9, top: 0.4, body: 0.5, strands: [[-0.2, 0.05, 0.34, 0.32, 1], [0.3, 0.9, 0.16, 0.3, 0.86]], drops: 8 }); if (course === 'toxin') N.slimeHit25(C, course, [top[0] + 3, top[1] + 9], 25, { seed: 7, a: 12, up: 0.36, flecks: 7, runs: [[-0.5, 0.6, 0.09], [0.12, 1.5, 0.13], [0.62, 0.5, 0.08]] }); else N.spray25(C, course, top, [0, -1], 30, { seed: 5, n: 14, fan: 3 }); }
  if (course === 'frost') N.pointed28(C, () => X.tops8(C, course, [[T.Q(0.5, T.h, 0.34), 34], [T.Q(0.3, T.h, 0.4), 40], [T.Q(0.08, T.h, 0.36), 30], [T.Q(0.36, T.h, 0.16), 26]].map(([p, z]) => [...p, z]), { seed: 5 }));
  else if (course === 'fire') X.tops8(C, course, [[T.Q(0.5, T.h, 0.34), 40], [T.Q(0.3, T.h, 0.4), 46], [T.Q(0.08, T.h, 0.36), 44], [T.Q(0.36, T.h, 0.16), 34], [T.Q(0.12, T.h, 0.12), 40]].map(([p, z]) => [...p, z]), { seed: 5 }); T.front();
  if (course === 'lightning') for (const [i, w] of [[0, 17], [1, 11]]) N.bolt24(C, [T.Q(0.56 - i * 0.16, T.h, 0.3), T.Q(0.05, T.h + 0.06, 0.3), [h[0] - 40 - i * 26, h[1] - 90], [h[0] - i * 8, h[1] + i * 8]], w * 0.5, { seed: 5 + i * 4, w0: 0.1, step: 15, forks: [[0.26, 1, 0.14], [0.5, -1, 0.17], [0.72, 1, 0.12]] });
  const m = him7(C, c, [], { torso: 52, head: -18 }, { course, p: c.P(-2.72, c.yb, z), k: c.s(z) * 1.8 / 606, legs: { n: -96, f: 88 }, hipY: 252 }, { n: { to: T.Q(T.L - 0.03, -0.01, 0.0), grip: -28, bend: 1, len: 1 }, f: { to: T.Q(T.L + 0.045, 0.27, 0.1), open: true, spread: 0.3, curl: 0.05, wrist: -40, bend: 1, len: 1.1 } });
  m.shadow(m.p[0], m.p[1] + 2, 120); m.draw(); m.eye(); m.veins('n');
  F.arm([22, -278], [-50, -300], [-60, -392], 'open'); if (course !== 'void' && course !== 'fire') solid(C, F, () => N.land28(C, course, F, [h[0] - 2, h[1] + 8], 44, { seed: 7, g: -110, a: -10 })); else solid(C, F, () => E6.hit6(C, course, h, 46, { dir: [0.4, 1], seed: 4, avoid: F.keep(44) })); F.eyes();
  PV.flipCard(C); return C.svg();
});
// ice: broken blocks and splinters going over together, close at the lip, opening as they fall
const P7f = (C, l, m, h) => { X.iceRush(C, [l[0] - 26, l[1] - 2], m, 30, 46, 40, { z: 1.15, seed: 8, haze: 0.5 }); X.iceRush(C, [m[0] + 2, m[1] - 34], [h[0] - 6, h[1] + 20], 40, 54, 40, { z: 1.25, seed: 5, haze: 0.4 }); };
module.exports.courses = true;
