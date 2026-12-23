'use strict';
// Magpie (or_ill_omen; OR, 2026-12-23). A crossroads at grey dawn. The foe came on with its sword and a gold ring in its other hand -> a big magpie has snatched the ring out of its fingers and flies off with it toward the Oracle -> the foe grasps after it with an empty hand, its guard open; she lifts a hand to the bird and counts it off.
// Anchor: the ring in the beak. Layers: crossroads, finger-post -> foe, its sword -> her -> magpie, ring.
const OF = require('../parts_orf'), { PV, O, Q, hy, f, foe, INK, body, PL } = require('../parts_orr');
module.exports = () => {
  const C = hy.card('or_ill_omen', { land: [560, 220] }), lit = '#f0dcb4'; O.crossroads(C, { post: [-600, 520] });
  // the finger-post at the fork, some way off
  { const x = 506, y = 446, wd = { col: '#8c7452', dark: '#2a2014', lite: lit, w: 3, r: 4 }; C.raw(`<ellipse cx="${x}" cy="${y}" rx="22" ry="4" fill="#12100c" opacity="0.6"/>`); body(C, `M${x - 4},${y}V${y - 104}H${x + 5}V${y}Z`, wd); for (const [a, s] of [[-92, 1], [-68, -1], [-46, 1]]) body(C, PL([[x - s * 10, y + a - 8], [x + s * 40, y + a - 10], [x + s * 52, y + a], [x + s * 40, y + a + 9], [x - s * 10, y + a + 9]]), wd); }
  const F = foe(C, [1000, 634], 1.04, -1, { L: [560, 330], lit, head: 6, bend: [-16, -6, 4, 26, 52], seed: 6, glow: 0.26, near: { sh: [54, -290], el: [136, -222], wr: [208, -256], hand: 'open' } });
  F.M.arm(F.z(-26, -290), F.z(-88, -232), F.z(-56, -170), null); OF.heldSword(C, F.M, F.z(-54, -166), 100, 200, { k: 0.98, w: 12, sd: 1, rim: '#d8b88c' });
  C.raw('<ellipse cx="236" cy="606" rx="150" ry="11" fill="#12100c" opacity="0.6" filter="url(#soft)"/>');
  const R = Q.seer(C, { at: [212, 462], scale: 1.22, torso: -2, head: -8, lit: { dx: 5, dy: 4, rim: lit } }, { n: { to: [392, 304], hand: 'open', abs: -44, dir: [0.2, 1] }, f: { to: [330, 420], hand: 'fist', dir: [0, 1] } }); R.draw();
  const b = p => { PV.halo(C, p, 50, 0.85, '#ffe080'); C.raw(`<circle cx="${f(p[0])}" cy="${f(p[1] + 15)}" r="15" fill="none" stroke="${INK}" stroke-width="11"/><circle cx="${f(p[0])}" cy="${f(p[1] + 15)}" r="15" fill="none" stroke="#f0b838" stroke-width="6"/><path d="M${f(p[0] - 12)},${f(p[1] + 7)}q4,-7 11,-7" stroke="#fffbe0" stroke-width="3" fill="none" stroke-linecap="round"/>`); };
  O.bird(C, [572, 262], 184, 156, 'magpie', { up: -1, head: 8, gape: 14, tail: { a: 186, L: 0.86, sp: 18 }, inBeak: b, far: { E: [0.2, -0.42], Z: [0.38, -0.74], a0: -66, a1: -150, Lp: 0.62, Ls: 0.5 }, near: { E: [-0.1, -0.42], Z: [-0.1, -0.76], a0: -106, a1: -190, Lp: 0.7, Ls: 0.58 } });
  return C.svg();
};
