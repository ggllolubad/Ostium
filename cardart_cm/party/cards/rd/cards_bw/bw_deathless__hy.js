'use strict';
// Deathless. Chain: they nailed the bulwark into his coffin -> he has burst the lid off from inside; it stands thrown
// back against the foot of the box, its rope snapped -> he sits up out of the open coffin, one gauntlet clamped on its
// rim to haul himself out, without door or mace: he will not stay dead (Block per Scar; Fortify at Death's Door).
// Depth, back to front: the lid -> the box's far wall and dark inside -> him, from the hips up -> the box's near wall,
// which hides his legs -> his near forearm and fist, over the rim.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), { hy, f, poly } = K, { rigFig } = require('../rig');
module.exports = () => {
  const C = hy.card('bw_deathless', { land: [520, 250] }); P.inkDefs(C);
  // the coffin, drawn as a box in the same projection throughout: u along its length, v across it (far = up and right)
  const x0 = 150, y0 = 500, L = 720, W = 210, kx = 0.36, ky = 0.5, hw = 104;
  const Q = (u, v, d = 0) => [x0 + u * L + v * W * kx, y0 - v * W * ky + d];
  const A = Q(0, 0.27), B = Q(0.24, 0), Cn = Q(1, 0.3), Dn = Q(1, 0.7), E = Q(0.24, 1), Fh = Q(0, 0.73), dn = p => [p[0], p[1] + hw];
  const D = S.D, WOOD = '#8f6947', WOOD_D = '#6a4c30';
  P.ground(C, 560, 400, 596, 0.5);
  // 1. the lid, thrown back and standing against the foot end
  K.obj(C, 'bw_deathless', { at: [968, 300], h: 236, rot: -70 });
  // 2. the far wall's inner face and the dark inside
  C.cel(D([A, B, Cn, Dn, E, Fh], true), '#22150d', { w: 5, tone: 0, hatch: 0 });
  C.raw(`<path d="${D([E, Dn, [Dn[0], Dn[1] + 30], [E[0], E[1] + 62]], true)}" fill="#2c1c10"/><path d="${D([Fh, E, [E[0], E[1] + 62], [Fh[0], Fh[1] + 40]], true)}" fill="#24160c"/>`);
  for (const t of [0.3, 0.55, 0.8]) C.raw(`<path d="M${f(E[0] + (Dn[0] - E[0]) * t)},${f(E[1] + (Dn[1] - E[1]) * t)}l0,${f(62 - 32 * t)}" stroke="#1a0f08" stroke-width="2" opacity="0.6"/>`);
  // 3. him, sitting up in it: hips down on the coffin's floor, so the near wall will cover his legs
  const pose = { torso: 12, head: -10, thigh_n: -84, shin_n: 4, thigh_f: -80, shin_f: 2, upperarm_n: -46, forearm_n: 28, hand_n: 10 };
  const o = { at: [470, 556], scale: 1.0, rot: -4, hide: ['door', 'mace', 'upperarm_f', 'forearm_f', 'hand_f', 'bedroll', 'thigh_n', 'shin_n', 'foot_n', 'thigh_f', 'shin_f', 'foot_f'] };
  const cp = 'dl' + C.id_(); C.def(`<clipPath id="${cp}"><rect x="0" y="0" width="1120" height="${f(B[1] + hw - 8)}"/></clipPath>`);
  let R; K.lit(C, () => { C.raw(`<g clip-path="url(#${cp})">`); R = rigFig(C, 'bulwark', pose, Object.assign({ filter: 'url(#fig)' }, o)); C.raw('</g>'); });
  // 4. the near walls: head-end plank, the slanted shoulder plank, the long side
  const wall = (a, b, col, sh) => { C.cel(D([a, b, dn(b), dn(a)], true), col, { w: 5, shadow: D([[a[0], a[1] + hw * 0.84], [b[0], b[1] + hw * 0.84], dn(b), dn(a)], true), sh: `rgba(20,10,4,${sh})`, hatch: 0.22, tone: 0.16, light: D([a, b, [b[0], b[1] + 9], [a[0], a[1] + 9]], true), li: 'rgba(255,236,200,0.22)' });
    C.raw(`<path d="M${f(a[0])},${f(a[1] + hw * 0.5)}L${f(b[0])},${f(b[1] + hw * 0.5)}" stroke="#1a0f08" stroke-width="2.4" opacity="0.75"/>`);
    for (let k = 0; k < 5; k++) { const t0 = 0.08 + C.r() * 0.6, t1 = t0 + 0.12 + C.r() * 0.2, yy = hw * (0.12 + C.r() * 0.76); C.raw(`<path d="M${f(a[0] + (b[0] - a[0]) * t0)},${f(a[1] + (b[1] - a[1]) * t0 + yy)}L${f(a[0] + (b[0] - a[0]) * t1)},${f(a[1] + (b[1] - a[1]) * t1 + yy + 2)}" stroke="#2c1b0e" stroke-width="1.4" opacity="0.55"/>`); } };
  wall(Fh, A, WOOD_D, 0.5); wall(A, B, WOOD, 0.42); wall(B, Cn, WOOD, 0.42);
  // the rim's top face: the thickness of the planks, lit, with the holes and splinters where the lid's nails tore out
  const th = [W * kx * 0.1, -W * ky * 0.1], in_ = p => [p[0] + th[0], p[1] + th[1]];
  C.cel(D([A, B, Cn, in_(Cn), in_(B), in_(A)], true), '#a98660', { w: 3.5, tone: 0.05, hatch: 0 });
  for (const t of [0.08, 0.3, 0.52, 0.74, 0.94]) { const p = [B[0] + (Cn[0] - B[0]) * t + 3, B[1] + (Cn[1] - B[1]) * t - 3]; C.raw(`<ellipse cx="${f(p[0])}" cy="${f(p[1])}" rx="3.4" ry="2.4" fill="#140a06"/><path d="M${f(p[0] - 5)},${f(p[1] - 1)}l-4,-9l5,6zM${f(p[0] + 4)},${f(p[1] - 2)}l6,-8l-1,8z" fill="#c9a77c" stroke="#140a06" stroke-width="1.2"/>`); }
  // 5. his near forearm and fist again, over the rim he is gripping
  K.lit(C, () => rigFig(C, 'bulwark', pose, Object.assign({ filter: 'url(#fig)', only: ['forearm_n', 'hand_n'] }, o)));
  // pulled nails on the floor
  for (const [x, y, an] of [[196, 598, 24], [330, 604, -150], [1010, 600, 200]]) P.at(C, [x, y], an, 1, C2 => { C2.cel(poly([[0, -2.5], [30, -1.2], [30, 1.2], [0, 2.5]]), '#8a8e94', { w: 2.5, tone: 0, rough: false }); C2.raw('<circle cx="0" cy="0" r="5" fill="#9a9ea4" stroke="#140a06" stroke-width="2"/>'); });
  C._R = R; return C.svg();
};
