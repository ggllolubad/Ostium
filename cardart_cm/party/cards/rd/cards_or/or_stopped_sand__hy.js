'use strict';
// Stilled Shadow (or_stopped_sand; OR, 2026-12-23). The foot of a town wall by night, one lantern standing on the stones at the left. The foe has its cleaver up, its shadow thrown huge on the wall beside it -> the Oracle, clear of the shadow at the right, stabs a long iron nail through the shadow's forearm into the stone -> the foe's own forearm is stopped in the air at the same point, and bleeds there.
// Anchor: the nail in the shadow. Layers: wall, floor -> shadow -> crack -> lantern -> foe, wound -> her far hand on the stones -> her -> nail -> near fist.
const { K, PV, Q, hy, f, foe, shadowOf, line, S, PL, body, path, SOFT, rng, L2 } = require('../parts_orr'), P = require('../r2parts'), O = require('../parts_or'), T3 = require('../parts_du3');
module.exports = () => {
  const C = hy.card('or_stopped_sand', { land: [60, 330] }), yb = 516, Lp = [-150, 350], k = 1.62, r = rng(5), lit = '#ffd8a0'; P.inkDefs(C);
  O.wall(C, yb, Lp, { lf: [0, 350], lr: 1150, dark: 0.92, warm: 0.3 }); O.flags(C, yb, { vp: [560, -300], lp: [260, 560], lr: 520, col: '#6a6054', lop: 0.4 });
  const fo = () => { const F = foe(C, [212, 622], 0.88, 1, { L: [40, 420], lit, head: -4, bend: [-6, 0, 2, 10, 18], near: { sh: [30, -290], el: [116, -262], wr: [190, -352], hand: 'fist' }, shadow: false }); F.fcleaver(-74, -1, 1.02); F.back([-104, -226], [-92, -132], 'open'); return F; };
  const map = shadowOf(C, fo, { L: Lp, k, op: 0.96, blur: 2.2, clip: `M-20,-20H1140V${yb}H-20Z` }), q = [map([140, 622]), map([284, 622])];
  C.raw(`<path d="${PL([[150, 618], [286, 618], [q[1][0] - 40, yb], [q[0][0] + 20, yb]])}" fill="#0c0608" opacity="0.6" ${SOFT}/><ellipse cx="212" cy="622" rx="110" ry="12" fill="#000" opacity="0.6" ${SOFT}/>`);
  // the lantern whose light it is, standing on the flags in front
  PV.halo(C, [46, 550], 260, 0.75, '#ffb860'); C.raw(`<ellipse cx="50" cy="597" rx="52" ry="8" fill="#000" opacity="0.65" ${SOFT}/>`); require('../parts_bw6').hornLantern(C, [50, 482], 1.2);
  const F = fo(), real = L2(F.z(116, -262), F.z(190, -352), 0.45), pin = map(real);
  P.crack(C, [pin[0] + 3, pin[1] + 2], [0.85, 0.5], 46, { w: 4 }); P.crack(C, [pin[0] - 3, pin[1] - 2], [-0.7, -0.6], 38, { w: 3.5 }); P.crack(C, [pin[0], pin[1] + 3], [-0.2, 0.9], 30, { w: 3 });
  // the wound: a small round hole, wet, one thin run and a drop
  C.raw(`<ellipse cx="${f(real[0])}" cy="${f(real[1])}" rx="7.5" ry="6.5" fill="#8c120c" stroke="#e8b080" stroke-width="2"/><ellipse cx="${f(real[0])}" cy="${f(real[1])}" rx="4" ry="3.4" fill="#1c0303"/>`); T3.thinRun(C, [[real[0] + 1, real[1] + 5], [real[0] + 3, real[1] + 30], [real[0] + 1, real[1] + 58]], 5, 2); C.raw(`<path d="M${f(real[0] + 1)},${f(real[1] + 70)}q5,10 0,15q-5,-5 0,-15" fill="#b02014" stroke="#2c0403" stroke-width="2.2"/>`);
  // the Oracle: the nail in her near fist, point down in the stone
  const u = [0.5, -0.866], g = [pin[0] + u[0] * 118, pin[1] + u[1] * 118], hd = [pin[0] + u[0] * 178, pin[1] + u[1] * 178];
  C.raw(`<ellipse cx="960" cy="606" rx="170" ry="12" fill="#000" opacity="0.6" ${SOFT}/>`);
  const R = Q.seer(C, { at: [956, 484], scale: 1.28, mirror: true, torso: 8, head: 4, lit: { dx: 5, dy: 5, rim: lit } }, { n: { to: g, hand: 'fist', abs: 206, dir: [0.2, 1] }, f: { to: [pin[0] + 66, pin[1] + 104], hand: 'flat', abs: 186, dir: [0, 1] } });
  R.draw({ mid: () => { const n = [-u[1], u[0]], Z = (s, o) => [pin[0] + u[0] * s + n[0] * o, pin[1] + u[1] * s + n[1] * o]; body(C, PL([Z(-2, 0), Z(22, -4.5), Z(172, -7.5), Z(172, 7.5), Z(22, 4.5)]), { col: '#8c8c98', dark: '#1c1c24', lite: '#ffe8c0', w: 5, r: 4 }); body(C, S([Z(168, -17), Z(178, -19), Z(184, 0), Z(178, 19), Z(168, 17), Z(165, 0)], 0.6), { col: '#6c6c78', dark: '#16161c', lite: '#ffe8c0', w: 5, r: 5 }); } });
  for (const [dx, dy, a, s] of [[-26, -14, 25, 0.32], [-14, 24, -40, 0.26], [-42, 10, 70, 0.22]]) P.chip(C, [pin[0] + dx, pin[1] + dy], a, s, '#9a8e7c');
  return C.svg();
};
