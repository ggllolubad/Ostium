'use strict';
// Lantern (EE, 2026-12-23). Inside a covered bridge by night. The oracle holds her lantern up on its bent pole, its front pane let down; he puts one burning finger to the candle's wick -> it takes the course -> what leaps out through
// the panes bites the foe that stood in the dark end of the bridge. Layers: bridge -> oracle, pole -> lantern -> the leap -> foe -> hits -> him, his finger at the wick.
const X = require('../parts_el11'), { E9, K, A, PV, M, E4, E5, E6, V3, hy, G, P, foe7, him7, solid, PL, SOFT } = X, Or = require('../parts_or4');
const { take18: T18 } = require('../parts_el18'); // EJ, 23 Dec: below a hit one crooked bolt or none (was a stick man), no loose frost, long burns
module.exports = (course = 'fire') => {
  const C = hy.card('el_second_spark', { land: [640, 240], course }), cl = M.CC[course][3], c = X.coveredBridge(C, { warm: X.mix(cl, '#ffc890', 0.5) }), z = 2.5, zo = 2.8, so = c.s(zo) * 1.8 / 600, k = c.s(z) * 1.8 / 606;
  const po = c.P(-1.78, 0, zo), pm = c.P(-0.78, 0, z), pf = c.P(1.52, 0, z), top = [578, 96];
  X.contact(C, po, 0.7); const g1 = [po[0] + 48, po[1] - 246], g2 = [po[0] + 74, po[1] - 318], pole = [[po[0] + 14, po[1] + 4], g1, g2, [po[0] + 122, po[1] - 422], [420, 58], [512, 46], [566, 66], top];
  const O = Or.seer(C, { at: [po[0], po[1] - 300 * so], scale: so, torso: 3, head: -4, lit: { dx: -5, dy: 3, rim: cl } }, { n: { to: g1, hand: 'fist', abs: 20 }, f: { to: g2, hand: 'fist', abs: 20 } }); O.draw({ mid: () => { X.crookPole(C, pole); O.over('f', ['index', 'middle', 'ring', 'little']); } }); O.over('n', ['index', 'middle', 'ring', 'little']);
  const L = X.bigLantern(C, course, [top[0] + 2, top[1] + 4], 1.02); L.back(); if (course === 'water' || course === 'toxin') X.wetFlame(C, course, [L.wick[0], L.wick[1] + 2], 58); else M.lick(C, course, [L.wick[0], L.wick[1] + 2], 58, { seed: 4 });
  const base = { L: [640, 230], lit: cl, glow: 0.36, face: -1, eyes: 'wide' }, from = L.Q(34, 118);
  const beam = (a, b, w, op) => C.raw(`<path d="${PL([[from[0], from[1] - 24], [a[0], a[1]], [b[0], b[1]], [from[0], from[1] + 24]])}" fill="${X.grad(C, [[0, X.mix(cl, '#ffffff', 0.4), op], [1, cl, 0]], 'x1="0" y1="0" x2="1" y2="0"')}" ${SOFT}/>`); beam([1130, 60], [1130, 520], 0, 0.6); beam([1130, 200], [1130, 420], 0, 0.4);
  const h0 = [pf[0] - 38, pf[1] - 250], w = { water: 46, toxin: 46, void: 52 }[course], q = [from, [690, 192], [764, 240], [h0[0] + 6, h0[1]]];
  if (w) E9.flux(C, course, q, w, { seed: 6, w0: 0.42, end: 0.92, drops: 20 }); else if (course === 'frost') { X.iceRush(C, from, [744, 240], 22, 46, 40, { z: 1.2, seed: 6 }); X.iceRush(C, [728, 232], h0, 44, 50, 36, { z: 1.3, seed: 3 }); } else if (course === 'fire') E9.flame9(C, q, 48, { seed: 7, w0: 0.45, end: 0.75, licks: 10 }); else { M.cast(C, course, from, h0, { w: 120, sag: -20, seed: 6 }); E9.bolt9(C, q, 20, { seed: 4, n: 4 }); }
  L.front(); L.flap(); X.contact(C, pf, 0.82);
  const F = foe7(C, c, [1.52, z], { ...base, bend: [-4, 6, 22, 46, 60], dy: [0, 0, 4, 12, 18], head: -14, seed: 5 }); F.axe([66, -272], [146, -260], [176, -344], -78, 96, 60, -1, 66);
  const h = F.at(16, 0.68); solid(C, F, () => { T18(C, course, F, h, 60, () => X.take11(C, course, F, { c: [h[0] + 22, h[1] + 96], r: 60 }, { seed: 5 }, h, 60), { drift: 0.26, seed: 5 }); }); F.arm([26, -268], [-52, -290], [-66, -376], 'open'); solid(C, F, () => X.hit11(C, course, h, 60, { dir: [1, 0.3], seed: 5, avoid: F.keep(46) })); F.eyes();
  const a = -4, kh = 0.29, H0 = E4.handPoint(C, [0, 0], a, kh, { course }), wr = [L.wick[0] - 7 - H0.tip[0], L.wick[1] - H0.tip[1]];
  X.contact(C, pm, 0.8); const m = him7(C, c, [-0.78, z], { torso: 6, head: -4 }, { course, legs: { n: -66, f: 70 }, hipY: 288, lit: { dx: -6, dy: 3, rim: cl } }, (o, s) => ({ n: { to: wr, open: true, bend: 1, len: 1.12 }, f: { to: [o[0] + 74 * s, o[1] - 34 * s], grip: 40, bend: 1 } }));
  m.draw({ near: false }); m.eye(); m.top('n', ['mouth', 'fore']); E9.graded(C, () => E4.handPoint(C, wr, a, kh, { course }).draw()); m.top('n', ['sleeve']); m.veins('n'); PV.halo(C, L.wick, 26, 0.9, X.mix(cl, '#ffffff', 0.5)); if (course !== 'water' && course !== 'toxin') M.lick(C, course, [L.wick[0] + 1, L.wick[1] + 3], 34, { seed: 9 });
  return C.svg();
};
module.exports.courses = true;
