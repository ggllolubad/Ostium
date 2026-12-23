'use strict';
// Rope and Hook (SB, 2026-12-23). A harbour mole, a sea breaking over its edge. The Billman has thrown his grapnel: it has gone over the top rim of a foe's shield and bitten into the boards inside -> he lies back on the rope with his whole weight -> the shield's head is hauled over toward him, the foe behind it stumbles out of the line, a gap where it stood.
// Wide, he at the right. Anchor: the shield's top rim. Layers: sky, sea, tower -> wave -> mole -> the rank -> foe -> shield (its inner side to us), its arm in the straps -> hook over the rim -> rope, tail, coil -> him -> rope in the fists.
const K = require('../r2kit'), BM = require('../parts_bm'), E8 = require('../parts_el8'), PV = require('../parts_pv'), S = require('../surf'), G = require('../parts_wo1'), H = require('../parts_sh2'), { hy } = K;
module.exports = () => { const C = hy.card('rope_and_hook', { land: [500, 240] }), c = H.harbourMole(C, { v: [700, 186] }), lit = '#fff0d0', z = 2.75, gy = c.P(0, 0, z)[1];
  // the light tower's footing: a mound of rough rock, wider than the tower, and a dressed ring of stone on it, the sea white round its foot
  { const t = c.P(2.9, 0, 34), k = c.s(34), q = [[-3.5, -2.1], [-3.2, -1.1], [-2.5, -0.5], [-2.1, -0.1], [2.1, -0.1], [2.6, -0.6], [3.3, -1.0], [3.7, -2.1]].map(([x, y]) => [t[0] + x * k, t[1] - y * k]), I = require('../parts_al6'); I.poly(C, q, '#6a665a', 3); for (const [a, b] of [[[-2.4, -0.6], [-1.8, -1.9]], [[-1.1, -0.2], [-0.7, -2.0]], [[0.5, -0.2], [0.3, -2.0]], [[1.7, -0.3], [2.2, -1.9]], [[-3.1, -1.2], [3.2, -1.1]]]) I.line(C, [a, b].map(([x, y]) => [t[0] + x * k, t[1] - y * k]), 2, '#24221e', 0.75); I.line(C, [q[1], q[2], q[3]], 2.4, '#e8dcb4', 0.7); I.poly(C, [[-2.2, -0.35], [2.2, -0.35], [2.0, 0.25], [-2.0, 0.25]].map(([x, y]) => [t[0] + x * k, t[1] - y * k]), '#a8a088', 2.6); I.line(C, [[-3.9, -2.05], [-2.4, -2.3], [-0.6, -2.05], [1.0, -2.25], [1.7, -2.1]].map(([x, y]) => [t[0] + x * k, t[1] - y * k]), 5, '#f0f6ea', 0.9); }
  { const wy = c.P(0, 0.1, c.zf)[1]; G.seaBurst(C, 470, 790, wy, 214, { seed: 6, lean: -30 }); c.floor(); G.foamOver(C, 440, 830, wy, { seed: 4 }); }
  for (const [x, zz, sd] of [[-4.16, 3.9, 1], [-3.2, 3.8, 2]]) { const p = c.P(x, 0, zz), k = c.s(zz); E8.foe8(C, c, [x, zz], { face: 1, lit, seed: sd, L: [700, 100], shadow: true, ...(sd === 2 ? { before: (q, z) => { require('../parts_al').tube(C, [q(-94, 2), q(-88, -420), q(-80, -840)], 13 * z, 12 * z, { col: '#7a5836', dark: '#1c1008', lite: '#e8bc84', w: 3.4 }); }, back: { arm: [[-4, -250], [-66, -196], [-90, -262]], hand: 'fist' } } : {}) }); H.heater(C, [p[0] + 0.24 * k, p[1] - 0.86 * k], 0.62 * k, 0.98 * k, 0, { sq: 0.6, seed: sd, side: -1, c0: sd % 2 ? '#3c4a58' : '#7c2c22' }); }
  const s0 = [506, 336], M = E8.foe8(C, c, [-1.56, z], { face: 1, bend: [-30, -20, 0, 34, 52], dy: [0, 0, 0, 4, 8], head: 12, lit, eyes: 'wide', seed: 4, L: [700, 100], shadow: true, back: { arm: [[0, -250], [-78, -276], [-90, -356]], sword: [-104, 150, 11] } }), k = M.k;
  const SH = H.shieldIn(C, s0, 176, 244, 27, { sq: 0.6, seed: 4 }), t = SH.Q(-34, -122);
  // the line: from the rim to his fists, straight as a rod
  const fF = [838, 276], fN = [912, 290], u0 = [fF[0] - t[0], fF[1] - t[1]], l = Math.hypot(...u0), u = u0.map(v => v / l), at = d => [t[0] + u[0] * d, t[1] + u[1] * d], ang = Math.atan2(u[1], u[0]) / H.D2;
  const eye = at(104), bend = at(18); const HP = H.hook3(C, eye, bend, 21, -1, 'back'), pt = HP(-21, 44); H.bitten(C, pt, 27, 0.62);
  M.arm([20, -252], [88, -188], [184, -236], 'fist'); SH.strap(-6);
  // his weight on it
  const s = c.s(z) * 1.8 / 600, at0 = [896, gy - 236 * s];
  S.rope(C, [[930, 296], [985, 350], [1016, 440], [1018, 510], [1000, 560]], 9);
  H.coil(C, [1000, 566], 52, 9);
  BM.shade(C, 850, gy + 2, 130, 0.6);
  const b = { a: ang, haft: () => null }, P = BM.man(C, { at: at0, scale: s, mirror: true, pose: { torso: -22, head: 20 }, rot: 13, n: fN, f: fF, bill: b, noBill: true, feet: { n: [900, gy - 27 * s], f: [786, gy - 27 * s] }, lit, dx: 5 });
  P.put(); S.rope(C, [at(103), at(l * 0.5), at(l), at(l + 72), [fN[0] + 22, fN[1] + 6]], 9.5); H.S.knot(C, at(124), 9, 15); P.over(['fist_f', 'arm_n', 'spaulder', 'fist_n']);
  return C.svg(); };
