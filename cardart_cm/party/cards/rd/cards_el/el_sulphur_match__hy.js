'use strict';
// Sulphur Match (repair 2026-12-22; repaired by EI, 2026-12-23). The back stairs at night: the foe has come down them in a green stink of rot, slime still running down its robe, the gas hanging about it -> flat against the wall at the
// stair's foot he has waited, and has dragged a long sulphur match up the front of its own hood -> the match spits alight -> and the gas behind the hood goes up with it, fire running along the green.
// Anchor: the match's head at the end of its scratch on the hood. Layers: stair -> gas -> burning gas behind the foe -> foe, slime -> scratch, flames on the hood -> him -> match, fist. Turned over at the end.
const Z = require('../parts_el15'), { E9, PV, M, E, E4, hy, G, foe7, him7, solid, SOFT } = Z;
module.exports = (course = 'fire') => {
  const C = hy.card('el_sulphur_match', { land: [500, 240], course }), r = PV.rng11(5); Z.without15(C, /a88c5c|5a6066|stroke="#120c06" stroke-width="10"/, () => E4.backStair(C, {}));
  const p = [690, 600], k = 1.12, o = { p, k, bend: [14, 8, 0, 4, 10], dy: [0, 0, 0, 4, 8], face: -1, head: -8, L: [560, 60], lit: '#ffc878', eyes: 'wide', seed: 6, glow: 0.3 };
  const F0 = foe7(Z.blank15(C), null, [], o), t = F0.H(10, -178), ft = [270, 594], sc = 0.93;
  for (const [x, y, rx, ry, op] of [[800, 300, 130, 190, 0.5], [860, 470, 120, 130, 0.4], [560, 430, 70, 130, 0.42], [760, 110, 150, 80, 0.45]]) C.raw(`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#7a9a2c" opacity="${op}" ${SOFT}/>`);
  for (const [q, a, b, s] of [[[[770, 560], [850, 450], [880, 330], [930, 230]], 24, 60, 3], [[[580, 570], [540, 480], [560, 400], [530, 330]], 14, 34, 7]]) M.fume(C, q, a, b, { op: 0.45, seed: s });
  // the gas goes up: tongues of fire stand up out of the green all behind it
  for (const [q, w, sd] of [[[800, 130], 74, 12], [[884, 236], 92, 7], [[846, 372], 104, 5], [[900, 500], 100, 9], [[806, 560], 96, 6], [[552, 576], 58, 8]]) M.hit(C, 'fire', q, w, { dir: [0, 1], seed: sd });
  Z.contact(C, p, 1.05); const F = foe7(C, null, [], o); E9.soaked9(C, M, 'toxin', F, F.at(15, 0.3), 46, { seed: 5 });
  F.sword([52, -264], [118, -198], [138, -116], 62, 150, 10); F.arm([-22, -266], [-82, -196], [-124, -250], 'open');
  const s0 = F.H(64, -84), s1 = F.H(44, -140), u2 = PV.curve([s0, s1, t], 20); C.raw(`<path d="${M.taper(u2, 2, 9)}" fill="#ffd060"/><path d="${M.taper(u2, 1, 4)}" fill="#fffbe0"/>`); for (let i = 0; i < 22; i++) { const u = r(), q = [s0[0] + (t[0] - s0[0]) * u, s0[1] + (t[1] - s0[1]) * u]; PV.fleck(C, [q[0] - 10 - r() * 50, q[1] + (r() - 0.6) * 60], 1.6 + r() * 2.6, [-1, -0.3]); }
  M.hit(C, 'fire', [t[0] + 26, t[1] + 12], 44, { dir: [1, 0], avoid: F.keep(44), seed: 5 }); F.eyes();
  const wrd = [474, 172], ga = Math.atan2(t[1] - wrd[1], t[0] - wrd[0]) * 57.3, R = him7(C, null, [], { torso: -2, head: -6 }, { p: ft, k: sc, course, legs: { n: -66, f: 72 }, hipY: 288 }, { n: { to: [ft[0] + 74, ft[1] - 270 * sc], grip: 60, bend: 1 }, f: { to: wrd, grip: ga, bend: 1, len: 1.12 } });
  R.shadow(ft[0], ft[1] + 4, 150); R.draw(); R.eye(); E4.sulphurMatch(C, R.wr_f, Math.atan2(t[1] - R.wr_f[1], t[0] - R.wr_f[0]) * 57.3, Math.hypot(t[0] - R.wr_f[0], t[1] - R.wr_f[1])); M.lick(C, 'fire', t, 48, { seed: 3 }); R.top('f', ['hand']); R.veins('n');
  PV.flipCard(C); return C.svg();
};
