'use strict';
// Vent (EE, 2026-12-23). An iron footbridge over a mill race in winter. Bent forward, a fist on each knee, he lets out all he had stored: it leaves his mouth, and the slits in the shoulders of his coat, and runs together into one long
// plume -> over the foe that was crossing to him. Drawn with him at the left, turned over at the end. Layers: mill, race, bridge -> plume -> foe -> its front -> him, slits -> mouth.
const X = require('../parts_el11'), { E9, K, A, PV, M, E5, E6, V3, hy, G, foe7, him7, solid } = X;
module.exports = (course = 'fire') => {
  const C = hy.card('el_spend_the_breath', { land: [640, 270], course }), cl = M.CC[course][3], c = X.ironBridge(C), z = 2.62, k = c.s(z) * 1.8 / 606, pm = c.P(-1.5, 0, z), pf = c.P(1.62, 0, z);
  X.contact(C, pm, 0.85); X.contact(C, pf, 0.85);
  const O = { course, legs: { n: 104, f: -84 }, hipY: 254, lit: { dx: -5, dy: 3, rim: cl } }, pose = { torso: 46, head: -34 }, m0 = him7(new (require('../kit').Card || Object)('x', { back: false }), c, [-1.5, z], pose, O, {}), kn = m0.knee('n'), kf = m0.knee('f');
  const m = him7(C, c, [-1.5, z], pose, O, { n: { to: [kn[0] - 8 * k, kn[1] - 34 * k], grip: 30, bend: -1, len: 1 }, f: { to: [kf[0] + 60 * k, kf[1] - 40 * k], grip: 90, bend: -1, len: 1 } });
  const mo = m.H([366, 258]), h0 = [pf[0] - 44, pf[1] - 262], mid = [600, mo[1] + 10], sh = m.sh_n, V0 = [sh[0] - 6 * k, sh[1] - 34 * k], V1 = [sh[0] - 74 * k, sh[1] - 26 * k];
  M.light(C, course, [560, mo[1]], 300, 0.6);
  // what leaves the shoulders goes up and over his head and joins the breath
  const go = (q, w, sd, w0) => { if (course === 'fire') E9.flame9(C, q, w * 0.95, { seed: sd, w0, end: 0.8, licks: 9 }); else if (course === 'frost') { for (let i = 0; i < q.length - 1; i++) { const t0 = i / (q.length - 1), t1 = (i + 1) / (q.length - 1), W = t => w * (w0 + (1 - w0) * t); X.iceRush(C, q[i], q[i + 1], W(t0), W(t1), Math.round(14 + w * 0.36), { z: 0.7 + w / 90, seed: sd + i, haze: 0.5 }); } } else if (course === 'lightning') { E9.bolt9(C, q, w * 0.45, { seed: sd, n: q.length + 1 }); M.arc(C, q[0], q[q.length - 1], { w: Math.min(9, w * 0.16), w1: 5, s: 0.16, seed: sd + 5, br: 4 }); if (w > 40) M.cast(C, course, q[0], q[q.length - 1], { w: w * 2, sag: -16, seed: sd }); } else E9.flux(C, course, q, w, { seed: sd, w0, end: 0.86, drops: 18, down: 0.6 }); };
  go([V1, [V1[0] + 6, V1[1] - 58], [mo[0] - 6, mo[1] - 128], [mo[0] + 130, mo[1] - 104], [mo[0] + 270, mo[1] - 26]], 30, 3, 0.35); go([V0, [V0[0] + 40, V0[1] - 44], [mo[0] + 70, mo[1] - 70], [mo[0] + 170, mo[1] - 48], [mo[0] + 260, mo[1] - 8]], 26, 7, 0.35);
  go([mo, [mo[0] + 90, mo[1] + 2], mid, [h0[0] - 60, h0[1] - 14], [h0[0] + 30, h0[1]]], 74, 6, 0.1);
  const F = foe7(C, c, [1.62, z], { L: [600, 270], lit: cl, glow: 0.4, bend: [-16, 2, 24, 58, 76], dy: [0, 0, 6, 18, 28], face: -1, head: -16, eyes: 'wide', seed: 5 }); F.sword([84, -258], [150, -212], [168, -128], 64, 150, 10);
  const h = F.at(16.5, 0.6); solid(C, F, () => X.take11(C, course, F, { c: [h[0] + 20, h[1] + 100], r: 70 }, { seed: 5 }, h, 70)); F.arm([44, -262], [-34, -306], [-30, -392], 'open'); solid(C, F, () => X.hit11(C, course, h, 78, { dir: [1, 0.1], seed: 5, avoid: F.keep(52) })); F.eyes();
  m.draw(); m.eye(); m.veins('n'); for (const [dx, dy, a, l] of [[2, -20, 66, 44], [-72, -16, 76, 38]]) X.ventSlits(C, course, [sh[0] + dx * k, sh[1] + dy * k], a, l * k); M.light(C, course, [mo[0] + 8, mo[1]], 40, 1); c.snow();
  PV.flipCard(C); return C.svg();
};
module.exports.courses = true;
