'use strict';
// Deathless (repair 2026-12-22). A burial vault: they nailed the bulwark into his coffin and stood its lid -> he has burst it off from inside; it leans against the wall at the right, its nails bent, a cross still nailed to it
// -> he sits up out of the open box, one gauntlet clamped over the near rim, the other on the far one, to haul himself out: he will not stay dead. Anchor: the near gauntlet on the rim.
// Layers: vault -> lid -> far wall, dark inside -> far arm -> him from the hips up -> near walls, which hide his legs -> near arm over the rim, fingers.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), PV = require('../parts_pv'), W = require('../parts_bw'), G2 = require('../parts_grip'), Q4 = require('../parts_fix4'), F7 = require('../parts_fix7'), { hy, f, poly } = K;
module.exports = () => {
  const C = hy.card('bw_deathless', { land: [470, 300] }); P.inkDefs(C); PV.stoneRoom(C, { floorY: 452, L: [420, 250], R: 760, warm: '#7c8672', cold: '#0b1010', floorWarm: '#6c7462', floorCold: '#0a0e0e', bw: 112, bh: 54, seed: 9, joint: '#070a09' });
  PV.halo(C, [420, 250], 300, 0.5, '#e8f4d4');
  // the coffin, drawn as a box in the same projection throughout: u along its length, v across it (far = up and right)
  const x0 = 84, y0 = 494, L = 720, WW = 210, kx = 0.36, ky = 0.5, hw = 100;
  const Q = (u, v, d = 0) => [x0 + u * L + v * WW * kx, y0 - v * WW * ky + d];
  const A = Q(0, 0.27), B = Q(0.24, 0), Cn = Q(1, 0.3), Dn = Q(1, 0.7), E = Q(0.24, 1), Fh = Q(0, 0.73), dn = p => [p[0], p[1] + hw];
  const D = S.D, WOOD = '#8f6947', WOOD_D = '#6a4c30';
  F7.coffinLid(C, [972, 500], 610, 206, 5);
  C.raw(`<path d="${D([dn(A), dn(B), dn(Cn), [Dn[0] + 50, Dn[1] + hw], [E[0], E[1] + hw]], true)}" fill="#000" opacity="0.75" filter="url(#soft)" transform="translate(8,8)"/>`);
  // the far wall's inner face and the dark inside
  C.cel(D([A, B, Cn, Dn, E, Fh], true), '#22150d', { w: 5, tone: 0, hatch: 0 });
  C.raw(`<path d="${D([E, Dn, [Dn[0], Dn[1] + 30], [E[0], E[1] + 62]], true)}" fill="#3a2616"/><path d="${D([Fh, E, [E[0], E[1] + 62], [Fh[0], Fh[1] + 40]], true)}" fill="#2c1c10"/>`);
  for (const t of [0.3, 0.55, 0.8]) C.raw(`<path d="M${f(E[0] + (Dn[0] - E[0]) * t)},${f(E[1] + (Dn[1] - E[1]) * t)}l0,${f(62 - 32 * t)}" stroke="#1a0f08" stroke-width="2" opacity="0.6"/>`);
  { const t = [6, -9], up = p => [p[0] + t[0], p[1] + t[1]]; C.cel(D([Fh, E, Dn, up(Dn), up(E), up(Fh)], true), '#b08a60', { w: 3.5, tone: 0.05, hatch: 0 }); C.cel(D([Cn, Dn, up(Dn), [Cn[0] + 9, Cn[1] - 2]], true), '#a98660', { w: 3.5, tone: 0.05, hatch: 0 }); }
  // him, sitting up: hips on the coffin's floor
  const rim = t => [B[0] + (Cn[0] - B[0]) * t, B[1] + (Cn[1] - B[1]) * t], far = t => [E[0] + (Dn[0] - E[0]) * t, E[1] + (Dn[1] - E[1]) * t], gN = rim(0.64), gF = far(0.76);
  const R = W.him(C, { torso: 14, head: -8 }, { at: [372, 540], scale: 1.02, rot: -4, hide: ['bedroll', 'thigh_n', 'shin_n', 'foot_n', 'thigh_f', 'shin_f', 'foot_f'] }, { n: { to: [gN[0] - 6, gN[1] - 20], len: 1.45, bend: 1 }, f: { to: [gF[0] + 4, gF[1] + 6], len: 1.5, bend: 1 } });
  const cp = 'dl' + C.id_(); C.def(`<clipPath id="${cp}"><rect x="0" y="0" width="1120" height="${f(B[1] + hw - 8)}"/></clipPath>`); C.raw(`<g clip-path="url(#${cp})">`); R.draw({ near: false }); C.raw('</g>'); Q4.unlit(() => R.top('f', ['hand']));
  // the near walls: head-end plank, the slanted shoulder plank, the long side
  const wall = (a, b, col, sh) => { C.cel(D([a, b, dn(b), dn(a)], true), col, { w: 5, shadow: D([[a[0], a[1] + hw * 0.84], [b[0], b[1] + hw * 0.84], dn(b), dn(a)], true), sh: `rgba(20,10,4,${sh})`, hatch: 0.22, tone: 0.16, light: D([a, b, [b[0], b[1] + 9], [a[0], a[1] + 9]], true), li: 'rgba(255,236,200,0.22)' });
    C.raw(`<path d="M${f(a[0])},${f(a[1] + hw * 0.5)}L${f(b[0])},${f(b[1] + hw * 0.5)}" stroke="#1a0f08" stroke-width="2.4" opacity="0.75"/>`);
    for (let k = 0; k < 5; k++) { const t0 = 0.08 + C.r() * 0.6, t1 = t0 + 0.12 + C.r() * 0.2, yy = hw * (0.12 + C.r() * 0.76); C.raw(`<path d="M${f(a[0] + (b[0] - a[0]) * t0)},${f(a[1] + (b[1] - a[1]) * t0 + yy)}L${f(a[0] + (b[0] - a[0]) * t1)},${f(a[1] + (b[1] - a[1]) * t1 + yy + 2)}" stroke="#2c1b0e" stroke-width="1.4" opacity="0.55"/>`); } };
  wall(Fh, A, WOOD_D, 0.5); wall(A, B, WOOD, 0.42); wall(B, Cn, WOOD, 0.42);
  // the rim's top face, with the holes and splinters where the lid's nails tore out
  const th = [WW * kx * 0.1, -WW * ky * 0.1], in_ = p => [p[0] + th[0], p[1] + th[1]];
  C.cel(D([A, B, Cn, in_(Cn), in_(B), in_(A)], true), '#b8946a', { w: 3.5, tone: 0.05, hatch: 0 });
  for (const t of [0.08, 0.26, 0.84, 0.95]) { const p = [B[0] + (Cn[0] - B[0]) * t + 3, B[1] + (Cn[1] - B[1]) * t - 3]; C.raw(`<ellipse cx="${f(p[0])}" cy="${f(p[1])}" rx="3.4" ry="2.4" fill="#140a06"/><path d="M${f(p[0] - 5)},${f(p[1] - 1)}l-4,-9l5,6zM${f(p[0] + 4)},${f(p[1] - 2)}l6,-8l-1,8z" fill="#c9a77c" stroke="#140a06" stroke-width="1.2"/>`); }
  // his near arm in one piece, shoulder to rim, the fingers over it
  Q4.unlit(() => R.top('n', ['upper', 'fore'])); G2.overEdge(C, [gN[0], gN[1] - 8], 90, 1.2);
  // pulled nails on the floor
  for (const [x, y, an] of [[846, 560, 24], [930, 540, -150], [1040, 566, 200]]) P.at(C, [x, y], an, 1, C2 => { C2.cel(poly([[0, -2.5], [30, -1.2], [30, 1.2], [0, 2.5]]), '#8a8e94', { w: 2.5, tone: 0, rough: false }); C2.raw('<circle cx="0" cy="0" r="5" fill="#9a9ea4" stroke="#140a06" stroke-width="2"/>'); });
  return C.svg();
};
