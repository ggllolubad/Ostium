'use strict';
// Dye Vat (EF, 2026-12-23). A dyer's shed open on the river, evening. With a long wash-pole's fork he has pushed the foe's long sleeve down into the steaming vat, arm and all -> it is soaked with the course up to the shoulder; its axe is still up in the other hand.
// Anchor: the arm going into the liquor. Layers: shed -> foe, vat's inside -> arm -> soaked cloth -> fork -> vat's near side -> him -> hands -> steam.
const X = require('../parts_el12'), { E9, K, A, PV, M, hy, G, lerp, len, foe10, him7 } = X;
module.exports = (course = 'fire') => {
  const C = hy.card('el_steep', { land: [690, 380], course }), cl = M.CC[course][3], c = X.riverShed(C), z = 2.95, zf = 3.35;
  const V = X.vat12(C, c, course, { x0: -0.5, x1: 1.05, z0: 2.6, z1: 3.7, h: 0.74 });
  c.box(-1.9, -0.62, 0, 0.3, 2.7, 3.3, '#7c5c3c', { w: 3 }); for (const x of [-1.5, -1.06]) X.ln(C, [c.P(x, 0.01, 2.69), c.P(x, 0.29, 2.69)], 2, '#1c1009', 0.8); X.feet(C, c, -1.24, z, 0.3); X.feet(C, c, 1.5, zf);
  const F = foe10(C, c, [1.5, zf], { L: [600, 420], lit: cl, glow: 0.45, bend: [0, -4, -14, -34, -50], dy: [0, 2, 10, 26, 38], face: -1, head: 6, eyes: 'wide', seed: 5, back: { arm: [[40, -218], [124, -262], [148, -356]], axe: [-76, 92, 64, -1, 60] } });
  F.solid(() => X.take10(C, course, F, F.q(8, -160), 46, { seed: 6 })); F.eyes(); V.back();
  for (const [u2, w, s] of [[0.12, 0.35, 26], [0.8, 0.8, 18], [0.3, 0.8, 20], [0.56, 0.9, 17]]) if (course !== 'water' && course !== 'toxin') M.lick(C, course, V.surf(u2, w), s, { seed: Math.round(u2 * 50) });
  const sh = F.q(-34, -238), wr = V.surf(0.44, 0.36), el = [lerp(sh, wr, 0.52)[0] + 6, lerp(sh, wr, 0.52)[1] - 22], kk = F.k; F.limbs.push([sh, el, wr]);
  C.raw(`<ellipse cx="${G(wr[0] - 4)}" cy="${G(wr[1] + 4)}" rx="46" ry="13" fill="#0c0705" opacity="0.75"/>`);
  X.clip(C, `M-60,-60H1240V${G(wr[1] + 6)}H-60Z`, () => PV.sleeve(C, sh, el, [wr[0] - 10, wr[1] + 34], kk * 1.12, { col: '#100b09', rim: F.rim, op: 1, drop: 0, lw: 3.4, hand: null }));
  // soaked: the course runs up the upper side of the sleeve to the shoulder
  const T = E9.track([wr, el, sh]), W0 = 58 * kk, o = [...Array.from({ length: 12 }, (_, i) => T.at(i / 11, -W0 * 0.42)), ...Array.from({ length: 12 }, (_, i) => T.at(1 - i / 11, W0 * 0.42))], up = T.at(0.5, 8)[1] < T.at(0.5, -8)[1] ? 1 : -1;
  F.solid(() => { if (course === 'fire' || course === 'frost') for (const [t, s] of [[0.12, 30], [0.3, 24], [0.5, 34], [0.68, 22], [0.86, 32]]) M.lick(C, course, T.at(t, up * W0 * 0.2), s, { seed: Math.round(t * 60) }); });
  if (course !== 'fire' && course !== 'frost') X.fadeIn(C, T.at(1.0), T.at(0.72), () => X.coat10(C, course, [0.02, 0.26, 0.5, 0.74, 0.96].map(t => T.at(t, up * W0 * 0.12)), W0 * 0.42, o, { seed: 5, life: 20 }));
  if (course === 'water') X.E9.splash(C, wr, 34, -90, 4); else if (course === 'toxin') for (const k of [1.12]) C.raw(`<ellipse cx="${G(wr[0] - 4)}" cy="${G(wr[1] + 5)}" rx="${44 * k}" ry="${12 * k}" fill="none" stroke="#d8f48a" stroke-width="${3 / k}" opacity="0.4" stroke-dasharray="${60 * k} 14"/>`); else for (const [dx, dy, s] of [[-40, 2, 26], [34, 6, 24], [-8, 12, 18]]) M.lick(C, course, [wr[0] + dx, wr[1] + dy], s, { seed: 40 + dx });
  const fk = T.at(0.33), h1 = c.P(-0.45, 1.3, z), dir = [fk[0] - h1[0], fk[1] - h1[1]], dl = len([0, 0], dir), u = [dir[0] / dl, dir[1] / dl], dg = Math.atan2(u[1], u[0]) / X.D2, at = d => [h1[0] + u[0] * d, h1[1] + u[1] * d], tip = at(dl - 36);
  X.fork12(C, at(-232), tip, 6.5, 26); V.front();
  const m = him7(C, c, [-1.24, z], { torso: 24, head: 2 }, { course, y: 0.3, bag: false, legs: { n: -84, f: 76 }, hipY: 276, lit: { rim: cl } }, { n: { to: at(-68), grip: dg, bend: 1, len: 1 }, f: { to: at(-8), grip: dg, bend: 1, len: 1.1 } });
  m.draw(); X.fork12(C, at(-232), at(60), 6.5, 0, 'none'); m.top('f', ['hand']); m.top('n'); m.eye(); m.veins('n');
  for (const [x, dx, w] of [[0.1, -20, 20], [0.6, 16, 26], [0.86, 30, 22]]) { const p = V.surf(x, 0.6); C.raw(`<path d="${X.smooth([[p[0], p[1] - 6], [p[0] + dx, p[1] - 90], [p[0] + dx * 0.2, p[1] - 170], [p[0] + dx * 1.6, p[1] - 270]], false)}" stroke="#ece6d8" stroke-width="${w}" fill="none" stroke-linecap="round" opacity="0.24" filter="url(#soft)"/>`); }
  return C.svg();
};
module.exports.courses = true;
