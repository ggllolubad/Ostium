'use strict';
// Fireguard (EE, 2026-12-23). An inn kitchen by the great hearth. He has pulled the hearth's wrought-iron fireguard out before himself and the duelist and holds it by its top rail -> the foe before the hearth empties a pot of the
// course at them -> it beats on the mesh and breaks there, up and aside; behind the guard nothing. Layers: kitchen -> foe -> duelist -> him -> guard's far folds -> the blaze -> hands on the rail -> near fold.
const X = require('../parts_el11'), { E9, K, A, PV, M, E5, E6, V3, hy, G, foe7, him7, solid } = X, U = require('../parts_du2');
module.exports = (course = 'fire') => {
  const C = hy.card('el_reaction_shield', { land: [560, 340], course }), cl = M.CC[course][3], c = X.innKitchen(C, course), z = 2.72, s = c.s(z), pl = [[2.12, 3.5], [1.76, 3.3], [2.06, 2.16], [2.42, 2.34]], GD = X.fireGuard(C, c, course, pl, 1.12);
  const pf = c.P(-0.02, 0, z), pm = c.P(2.86, 0, z), pd = c.P(3.86, 0, z), kd = s * 1.8 / 633; for (const p of [pf, pm, pd]) X.contact(C, p, 0.8);
  const F = foe7(C, c, [-0.02, z], { L: [500, 330], lit: cl, glow: 0.36, bend: [0, 4, 10, 14, 18], dy: [0, 0, 0, 0, 0], face: 1, head: 4, eyes: 'open', seed: 5, far: { sh: [-34, -280], el: [-92, -212], wr: [-88, -124], hand: 'fist' } });
  const mo = [366, 330], pk = 0.6, pot = part => X.firePot(C, mo, 6, pk, part, course), T = pot('back'), hp = T.handle(76), un = p => [(p[0] - F.p[0]) / F.k, (p[1] - F.p[1]) / F.k]; F.arm([26, -286], [92, -222], un(hp), null); F.grip(hp, 6);
  const d = U.fit(C, 'duelist', { torso: -4, head: 4, cape: -4 }, { at: [pd[0], pd[1] - 312 * kd], scale: kd, mirror: true }, { n: [pd[0] - 78, pd[1] - 400 * kd], f: [pd[0] - 58, pd[1] - 372 * kd], feet: { n: [pd[0] + 44, pd[1] - 47 * kd], f: [pd[0] - 52, pd[1] - 47 * kd] }, aimN: -112 }); K.lit(C, () => d.draw(), { dx: 3, dy: 2, rim: X.mix(cl, '#6a5a48', 0.4), solid: 1 });
  const rail = (u, y = 1.17) => c.P(1.76 + 0.3 * u, y, 3.3 - 1.14 * u), m = him7(C, c, [2.86, z], { torso: 14, head: -2 }, { course, mirror: true, legs: { n: 82, f: -74 }, hipY: 278, lit: { dx: 7, dy: 5 } }, { n: { to: rail(0.82), grip: 190, bend: 1, len: 1.1 }, f: { to: rail(0.6), grip: 190, bend: 1, len: 1.3 } });
  m.draw(); m.eye(); m.veins('n');
  GD.panels(0, 0, 0.2); GD.panels(1, 1, 0.34); m.top('f', ['hand']); m.top('n', ['hand']);
  const h = GD.at(1, 0.44, 0.7), w = { water: 44, toxin: 44, void: 48 }[course], a = [mo[0] + 4, mo[1]];
  M.light(C, course, h, 230, 0.6); if (w) E9.flux(C, course, [a, [430, 318], [500, 336], [h[0] - 6, h[1]]], w, { seed: 6, w0: 0.4, end: 0.9, drops: 20 }); else if (course === 'frost') X.iceRush(C, a, [h[0] - 14, h[1]], 20, 48, 46, { z: 1.2, seed: 6 }); else M.cast(C, course, a, [h[0] - 6, h[1]], { w: 92, sag: -14, seed: 6 });
  if (course === 'void') for (const [x, y, w] of [[34, -92, 30], [70, 30, 26], [-10, 96, 28], [-52, -60, 22]]) E9.flux(C, 'void', [[h[0] - 14, h[1]], [h[0] + x * 0.5 + 8, h[1] + y * 0.45], [h[0] + x, h[1] + y]], w, { seed: 4 + w, w0: 0.9, end: 0.4, drops: 6 }); else E6.hit6(C, course, [h[0], h[1]], 62, { dir: [1, 0], seed: 5 }); pot('front'); GD.panels(2, 2, 0.12);
  F.eyes();
  return C.svg();
};
module.exports.courses = true;
