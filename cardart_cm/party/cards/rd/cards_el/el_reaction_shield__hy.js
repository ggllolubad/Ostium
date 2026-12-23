'use strict';
// Fireguard (EE, 2026-12-23). An inn kitchen by the great hearth. He has pulled the hearth's wrought-iron fireguard out before himself and the duelist and holds it by its top rail -> the foe before the hearth empties a pot of the
// course at them -> it beats on the mesh and breaks there, up and aside; behind the guard nothing. Layers: kitchen -> foe -> duelist -> him -> guard's far folds -> the blaze -> hands on the rail -> near fold.
const X = require('../parts_el11'), { E9, K, A, PV, M, E5, E6, V3, hy, G, foe7, him7, solid } = X, U = require('../parts_du2');
const N25 = require('../parts_el25'); // EV2, 23 Dec: the courses' effects in single versions
const N32 = require('../parts_el32');
const N30 = require('../parts_el30'); // VF, 23 Dec: the old frost stamp out, pointed crystals out of one bank of rime
module.exports = (course = 'fire') => N30.frost30(() => {
  const C = hy.card('el_reaction_shield', { land: [560, 340], course }), cl = M.CC[course][3], c = X.innKitchen(C, course), z = 2.72, s = c.s(z), pl = [[2.12, 3.5], [1.76, 3.3], [2.06, 2.16], [2.42, 2.34]], GD = X.fireGuard(C, c, course, pl, 1.12);
  const pf = c.P(-0.02, 0, z), pm = c.P(2.86, 0, z), pd = c.P(3.86, 0, z), kd = s * 1.8 / 633; for (const p of [pf, pm, pd]) X.contact(C, p, 0.8);
  const SV = X.hearthPan(C, course, [372, 292], 47, 46), mo = [376, 296], un = p => [(p[0] - pf[0]) / (s * 1.8 / 490), (p[1] - pf[1]) / (s * 1.8 / 490)], g1 = SV.rod(92), g2 = SV.rod(146);
  const F = foe7(C, c, [-0.02, z], { L: [500, 330], lit: cl, glow: 0.36, bend: [0, 4, 10, 14, 18], dy: [0, 0, 0, 0, 0], face: 1, head: 4, eyes: 'open', seed: 5, far: { sh: [36, -284], el: [100, -218], wr: un(g1), hand: 'fist' } });
  SV.back(); F.grip(g1, SV.deg); F.arm([-14, -284], [-34, -186], un(g2), null); F.grip(g2, SV.deg);
  const d = U.fit(C, 'duelist', { torso: -4, head: 4, cape: -4 }, { at: [pd[0], pd[1] - 312 * kd], scale: kd, mirror: true }, { n: [pd[0] - 78, pd[1] - 400 * kd], f: [pd[0] - 58, pd[1] - 372 * kd], feet: { n: [pd[0] + 44, pd[1] - 47 * kd], f: [pd[0] - 52, pd[1] - 47 * kd] }, aimN: -112 }); K.lit(C, () => d.draw(), { dx: 3, dy: 2, rim: X.mix(cl, '#6a5a48', 0.4), solid: 1 });
  const rail = (u, y = 1.17) => c.P(1.76 + 0.3 * u, y, 3.3 - 1.14 * u), m = him7(C, c, [2.86, z], { torso: 14, head: -2 }, { course, mirror: true, legs: { n: 82, f: -74 }, hipY: 278, lit: { dx: 7, dy: 5 } }, { n: { to: rail(0.82), grip: 190, bend: 1, len: 1.1 }, f: { to: rail(0.6), grip: 190, bend: 1, len: 1.3 } });
  m.draw(); m.eye(); m.veins('n');
  GD.panels(0, 0, 0.2); GD.panels(1, 1, 0.34); m.top('f', ['hand']); m.top('n', ['hand']);
  const h = GD.at(1, 0.44, 0.7), w = { water: 44, toxin: 44, void: 48 }[course], a = [mo[0] + 4, mo[1]];
  M.light(C, course, h, 230, 0.6); if (course === 'toxin') { // WB, 23 Dec: one torn sheet from the pan, spread thin on the mesh, the wires standing through it
    N32.gush32(C, course, [[a[0] - 6, a[1] - 4], [436, 312], [500, 344], [h[0] - 2, h[1] + 4]], [17, 22, 16, 24, 15, 24, 14], { seed: 6, wob: 0.22, drips: [[0.16, 26, 3.4], [0.34, 62, 4.6], [0.44, 18, 2.8], [0.66, 40, 3.6]], side: [[0.2, 0.6, 0, 26, 3.6]], streaks: 9, land: { p: [h[0] + 8, h[1] + 10], R: 88, up: 0.5, dn: 0.3, a: 16, seed: 4, runs: [[-0.72, 0.5, 0.036], [-0.5, 0.18, 0.03], [-0.3, 1.0, 0.05], [-0.06, 0.3, 0.034], [0.14, 0.66, 0.04], [0.36, 1.24, 0.052], [0.56, 0.24, 0.034], [0.8, 0.62, 0.036]], tongues: [[-62, 0.22, 0.08], [-24, 0.34, 0.07], [6, 0.22, 0.06]] } });
    V3.clip(C, N32.splat32([h[0] + 8, h[1] + 10], 84, { seed: 4, up: 0.46, dn: 0.4, a: 16, runs: [[-0.3, 0.5, 0.03], [0.36, 0.6, 0.03]], tongues: [], drops: 0 })[0], () => { C.raw('<g opacity="0.42">'); GD.panels(1, 1, 0); C.raw('</g>'); }); }
  else if (w) E9.flux(C, course, [a, [430, 318], [500, 336], [h[0] - 6, h[1]]], w, { seed: 6, w0: 0.4, end: 0.9, drops: 20 }); else if (course === 'frost') N30.rush30(C, a, [h[0] - 14, h[1]], 20, 48, 46, { z: 1.2, seed: 6 }); else M.cast(C, course, a, [h[0] - 6, h[1]], { w: 92, sag: -14, seed: 6 });
  if (course === 'toxin') {} else if (course === 'void') N25.burst25(C, h, 70, { seed: 6, sq: 0.9 }); else E6.hit6(C, course, [h[0], h[1]], 62, { dir: [1, 0], seed: 5 }); SV.front(); GD.panels(2, 2, 0.12);
  F.eyes();
  return C.svg();
});
module.exports.courses = true;
