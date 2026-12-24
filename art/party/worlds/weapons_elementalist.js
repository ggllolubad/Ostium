// The three staffs an Elementalist can be given (data/run.json), for his far hand. The base and the Accumulator hold a book there: the hand closes on
// the staff instead, and the book hangs at his belt by its own leather, as a girdle book does (the Catalyst's old habit). The Prismatic puts his own staff away.
'use strict';
const K = require('./kit_held'), B = require('../body');
const { E, INK, at, wire, clip, stain, GREEN, S, small, curve, tube, turned, collar } = K, { add, sub, mul, lerp, rot, mix, ell, frame, norm, limb } = E;
const skin = '#c4a184';
// where the hand is, which way the staff leans, where the book hangs. w: the Accumulator's flame stands farther out, so he leans the staff more
const MAN = { b: { H: [396, 416], EL: [350, 425], lean: -62, belt: [292, 448] }, a: { H: [410, 454.7], EL: [363.6, 450.6], lean: -51, belt: [268, 455] } };
const deg = a => a * Math.PI / 180;

function man(seed, k, lean = 0) {
  const m = MAN[k], A = deg(m.lean + lean), f = K.figure(seed, ['staff', 'fist'], m.H); f.joint('held_hang', m.H, 'staff').joint('held_belt', m.belt);
  return { f, m, A, Q: at(add(m.H, rot([4.5, 0], deg(m.lean + 90))), A) };   // the haft runs a little before the wrist's own point, through the palm
}
function close(f, m, A) {
  f.bone('fist'); const F = B.grip(f, m.H, m.EL, A, 20, skin, { tex: 'mottle' + f.o.seed, texOp: 0.35, name: 'given staff' }).F;
  // the courses have stained his fingers, on this hand as on the other: strongest at the last joint, creeping up
  [['#4b2a5c', -0.6, 0.31, 0.78], ['#7d9a3a', -0.3, 0.3, 0.8], ['#2f4f8f', 0, 0.29, 0.76], ['#c9a43a', 0.28, 0.27, 0.66]].forEach(([c, y, h, x]) => {
    const k = mix(c, skin, 0.14); f.flat(F([[x - 0.36, y + 0.05], [x - 0.02, y + 0.05], [x + 0.02, y + h * 0.6], [x - 0.07, y + h - 0.05], [x - 0.3, y + h - 0.05]]), k, { op: 0.42 });
    f.flat(F([[x - 0.2, y + 0.05], [x - 0.02, y + 0.06], [x + 0.02, y + h * 0.58], [x - 0.07, y + h - 0.05], [x - 0.24, y + h - 0.06]]), k, { op: 0.74 }); f.flat(F(ell([x - 0.11, y + 0.09], 0.07, 0.035, 0, 7)), mix(c, '#fff', 0.55), { op: 0.7 }); });
  f.flat(F([[0.3, -0.82], [0.46, -0.81], [0.58, -0.7], [0.48, -0.58], [0.28, -0.6]]), '#8fb2c9', { op: 0.62 });
  book(f, m.belt);
}
// the grimoire put away: its wrapper runs on past the boards into a tail pulled up under the belt and knotted; it hangs head down, shut, light still in its pages
function book(f, k) {
  f.bone('held_belt');
  const P = frame(add(k, [2, 66]), -0.09, 1), T = f.o.seed;
  const t = tube([add(k, [0, -3]), add(k, [1, 12]), P([[0, -29]])[0]], q => 9 + 8 * q * q, 16);
  f.part(P([[-24, -31], [-9, -37], [10, -37], [25, -31], [24, 33], [-22, 35]]), { fill: '#432616', tex: 'mottle' + T, shade: 0.42, k: 0.6 });   // the wrapper's skirt round the boards
  f.part(t.pg, { fill: '#4c2c1a', shade: 0.42, tex: 'mottle' + T, k: 0.7, ...small }); for (const s of [-0.25, 0.2]) f.line(t.C.slice(3).map((c, i) => add(c, mul(K.nrm(t.C, i + 3), s * t.W((i + 3) / 16)))), 1, INK, { op: 0.6 });
  f.part(S(P([[15, -29], [23, -27], [24, 28], [17, 30]])), { fill: '#dccaa0', shade: 0.25, inkW: 1.2, cast: false }); for (const x of [18, 20.5]) f.line(P([[x, -27], [x + 1.5, 28]]), 0.8, '#7a6a48', { op: 0.75, straight: true });
  f.part(S(P([[-19, -30], [16, -31], [18, 30], [-17, 31]])), { fill: '#5a2a1c', tex: 'mottle' + T, shade: 0.4 });   // the near board, the one he had against his palm
  f.line(P([[-14, -25], [11, -26], [13, 25], [-12, 26], [-14, -25]]), 1.1, '#2a120a', { straight: true, op: 0.8 });
  f.part(S(P([[0, -12], [8, 0], [0.5, 12], [-7.5, 0]])), { fill: '#5a5a54', shade: 0.35, inkW: 1.1, cast: false });   // the same iron lozenge
  for (const [x, y, sx, sy] of [[-19, -30, 1, 1], [16, -31, -1, 1], [18, 30, -1, -1], [-17, 31, 1, -1]]) f.part(S(P([[x, y], [x + 9 * sx, y], [x + 9 * sx, y + 3 * sy], [x + 3.5 * sx, y + 9 * sy], [x, y + 9 * sy]])), { fill: '#6e6a62', inkW: 1, cast: false, hatch: false });
  f.part(P([[10, -6], [25, -7], [27, 2], [11, 4]]), { fill: '#3a2014', shade: 0.35, ...small }); f.rivet(P([[21, -2]])[0], 2);   // the clasp that keeps it shut
  f.line(P([[-6, 31], [-9, 42], [-5, 50]]), 2.2, '#b8341f');   // its ribbon
  f.part([add(k, [-9, -6]), add(k, [0, -9]), add(k, [10, -5]), add(k, [9, 5]), add(k, [0, 8]), add(k, [-9, 4])], { fill: '#4c2c1a', shade: 0.42, k: 0.8, ...small }); f.line([add(k, [-5, -2]), add(k, [5, 1])], 1.1, INK, { op: 0.6 });   // the knot over the belt
}

// ------------------------------------------------------------------ ASH STAFF: a hedge-cut ash pole whose fork closed on a coal, and the coal is still alight
function ashStaff(k) {
  const { f, m, A, Q } = man(7501, k, -4), w = '#b39d76', T = 7501;
  f.bone('staff');
  const bend = u => 3.2 * Math.sin(u / 41) + 1.6 * Math.sin(u / 17), P = [-176, -130, -84, -40, 0, 40, 84, 126, 160].map(u => Q(u, bend(u)));
  const top = Q(160, bend(160)), prong = s => [Q(150, bend(155) + s * 2), Q(172, s * 13), Q(194, s * 20), Q(216, s * 16), Q(231, s * 7)];
  // the coal, held between the prongs
  const c = Q(196, 0), co = ell(c, 15.5, 17.5, A, 11).map((p, i) => add(p, [(f.r() - 0.5) * 4, (f.r() - 0.5) * 4]));
  K.glow(f, c, 34, '#ff9a3a', 0.26);
  K.shaft(f, prong(-1), t => 12.5 - 7 * t, mix(w, '#000', 0.25), T, { grain: 5 });   // the far prong
  const fl = (x, h, wd, col) => { const p = add(c, [x, -8]); f.flat([add(p, [-wd, 6]), add(p, [-wd * 0.95, -h * 0.25]), add(p, [-wd * 0.3, -h * 0.6]), [...add(p, [wd * 0.35, -h]), 1], add(p, [wd * 0.55, -h * 0.5]), add(p, [wd, -h * 0.12]), add(p, [wd * 0.8, 7])], col, { k: 0.9 }); };
  fl(1, 50, 13, '#2a120a'); fl(1, 47, 11.4, '#e0601e'); fl(-6, 26, 5, '#e0601e'); fl(1.5, 33, 7.6, '#f79a2c'); fl(1, 20, 4.6, '#ffe08a');
  f.part(co, { fill: '#33231c', shade: 0.35, k: 0.5, inkW: 1.4, inkHeavy: 2.4, cast: false, hatch: false });
  clip(f, co, () => { for (const l of [[[-14, -2], [-5, 3], [2, -4], [13, 1]], [[-3, -16], [-5, 3], [-9, 15]], [[2, -4], [6, 9], [3, 17]]]) { const q = l.map(z => add(c, z)); K.glowLine(f, q, 7, '#ff7a26', 0.6); f.line(q, 2.4, '#ff8c2e'); f.line(q, 1, '#ffe49a'); } }, 0.5);
  K.shaft(f, P, t => 12.8 + 1.6 * Math.sin(t * 9) + (t > 0.9 ? (t - 0.9) * 40 : 0), w, T, { grain: 26, N: 50 });
  K.shaft(f, prong(1), t => 13 - 8 * t, w, T, { grain: 6 });
  // where branches were cut, one left as a stub; the charring under the coal
  { const s = [Q(66, bend(66) + 4), Q(76, 15), Q(88, 21)]; K.shaft(f, s, t => 9 - 3 * t, w, T, { grain: 2, N: 10 }); f.part(ell(Q(89, 21.5), 3.4, 2.6, A + 0.5, 8), { fill: '#c8b48c', shade: 0.2, ...small }); }
  for (const [u, v] of [[-60, -3], [118, 2]]) { f.part(ell(Q(u, bend(u) + v), 4.8, 3.2, A, 9), { fill: mix(w, '#000', 0.35), shade: 0.3, ...small }); f.line([Q(u - 2, bend(u) + v - 1), Q(u + 2, bend(u) + v)], 0.9, INK, { op: 0.7 }); }
  clip(f, prong(1).length ? tube(prong(1), t => 13 - 8 * t, 20).pg : [], () => f.flat(ell(Q(204, 14), 26, 9, A, 10), '#1a100c', { op: 0.5 }), 0.7);
  f.part([Q(-181, -5.5), Q(-168, -7), Q(-166, 0), Q(-168, 7), Q(-181, 5.5)], { fill: '#5a5148', shade: 0.4, ...small });   // iron shoe
  // red thong over the grip, its ends loose
  K.wound(f, (u, v) => Q(u, v + bend(u)), 24, 54, 15, 4, '#7c1f18');
  for (const [dx, l] of [[4, 26], [9, 19]]) { const p = Q(28, bend(28) + 6), t = tube([p, add(p, [dx, l * 0.4]), add(p, [dx * 0.6, l])], [4.4, 3], 12); f.part(t.pg, { fill: '#7c1f18', shade: 0.4, ...small }); }
  close(f, m, A); return f;
}

// ------------------------------------------------------------------ DROWNED SCEPTRE: a king's sceptre a long time under the sea: a globe of green glass in a bronze cage, crowned
function drownedSceptre(k) {
  const { f, m, A, Q } = man(7502, k), v = '#7c7242', gl = '#1f7a70', T = 7502;
  f.joint('held_hang', Q(118, 6), 'staff');
  f.bone('staff');
  turned(f, Q, [[-72, 3], [-69, 8], [-61, 10.5], [-53, 8], [-48, 5.5], [-44, 8.5], [-38, 8.5], [-34, 6]], v, { rings: [4, 6] });
  const sh = turned(f, Q, [[-34, 6.5], [30, 6.8], [42, 7]], v);   // the grip, a rope of bronze
  clip(f, sh, () => { for (let u = -40; u < 50; u += 9) { f.line([Q(u, 9), Q(u + 11, -9)], 2, INK, { op: 0.7, straight: true }); f.line([Q(u + 3, 9), Q(u + 14, -9)], 1.1, '#c8bc80', { op: 0.6, straight: true }); } });
  turned(f, Q, [[40, 7], [44, 11], [52, 11], [57, 6.5], [84, 6], [106, 7.5], [118, 11], [127, 16], [133, 13]], v, { rings: [2, 7] });
  // coral that took hold on it
  for (const [p, w] of [[[Q(96, 5), Q(100, 18), Q(110, 26), Q(113, 35)], 8.5], [[Q(102, 19), Q(95, 28), Q(97, 36)], 6.5], [[Q(108, 25), Q(119, 28), Q(125, 34)], 5.5]]) { const t = tube(p, q => w * (1 - 0.45 * q), 14); f.part(t.pg, { fill: '#a8352a', shade: 0.42, ...small }); f.line(t.L.slice(2, 11).map((q, i) => lerp(q, t.C[i + 2], 0.45)), 1.2, '#e08a70', { op: 0.75 }); f.flat(ell(t.C[14], w * 0.24, w * 0.24, 0, 6), '#f0b8a0', { op: 0.8 }); }
  // the globe: deep water in glass, a light low in it
  const c = Q(158, 0), R = 27, g = ell(c, R, R, 0, 26);
  f.part(g, { fill: gl, shade: 0.4, hatch: true, inkW: 1.6, inkHeavy: 3, light: '#49b8a4', shadow: '#0c3a3e' });
  clip(f, g, () => { f.flat(ell(add(c, [5, 9]), 19, 12, -0.4, 14), '#0f4c4e', { op: 0.55 }); f.line([add(c, [-20, 7]), add(c, [-7, 13]), add(c, [6, 7]), add(c, [21, 12])], 1.6, '#7fe0c8', { op: 0.5 }); f.line([add(c, [-15, 15]), add(c, [-3, 19]), add(c, [10, 15])], 1.3, '#7fe0c8', { op: 0.4 });
    f.stroke([add(c, [-19, -4]), add(c, [-15, -14]), add(c, [-5, -20])], 6, '#d8fff0', { op: 0.85 }); f.flat(ell(add(c, [-19, 3]), 1.8, 2.6, 0, 7), '#d8fff0', { op: 0.7 }); for (const [x, y] of [[8, -6], [12, -13], [5, -14]]) f.flat(ell(add(c, [x, y]), 1.6, 1.6, 0, 6), '#a8f0dc', { op: 0.6 }); });
  // its cage: four ribs from collar to crown and a belt
  for (const s of [-1, -0.42, 0.34, 0.96]) wire(f, [Q(130, 6 * s), Q(140, 24 * s), Q(158, 30 * s), Q(176, 24 * s), Q(187, 7 * s)], 3.6, v);
  wire(f, [Q(159, -30), Q(153, -15), Q(151, 0), Q(153, 15), Q(159, 30)], 3.8, v);
  // the crown over it, gold where the sea left it
  { const br = '#b08a3c', cr = [[184, -13], [186, 13], [197, 15], [208, 18], [199, 9], [213, 7], [201, 0], [213, -7], [199, -9], [208, -18], [197, -15]]; f.part(S(cr.map(p => Q(...p))), { fill: br, shade: 0.4, inkW: 1.4, inkHeavy: 2.4, cast: false }); f.line([Q(188, -11), Q(186, 0), Q(189, 11)], 1.3, '#f0d898', { op: 0.8 }); for (const vv of [-18, -7, 7, 18]) f.flat(ell(Q(vv % 2 ? 214 : 209, vv), 2.6, 2.6, 0, 8), '#e0c070', { stroke: INK, sw: 1 }); }
  // the sea's own work: green, barnacles
  for (const [u, vv] of [[-60, 2], [6, -2], [64, 1], [80, -2], [112, 3], [124, -8], [140, 25], [172, -25], [-40, 4]]) f.flat(ell(Q(u, vv), 3 + f.r() * 2.4, 2 + f.r(), A + f.r(), 7), GREEN[Math.floor(f.r() * 4)], { op: 0.85 });
  for (const [u, vv, r] of [[74, 5, 5], [82, 3, 3.8], [68, -3, 4], [178, 22, 4]]) { const p = Q(u, vv); f.part(ell(p, r, r * 0.86, A, 9), { fill: '#b8ae94', shade: 0.4, ...small }); f.line([add(p, [-r * 0.4, 0]), add(p, [r * 0.35, r * 0.1])], 1.2, INK, { op: 0.8 }); f.line([add(p, [-r * 0.6, -r * 0.5]), add(p, [0, -r * 0.7])], 0.9, '#eee6d0', { op: 0.7 }); }
  // weed that never dried
  f.bone('held_hang');
  for (const [dx, l, w, c0] of [[-4, 74, 8, '#33491f'], [6, 52, 7, '#47602a']]) { const p = Q(118, 6), t = tube([p, add(p, [dx - 5, l * 0.3]), add(p, [dx + 5, l * 0.62]), add(p, [dx - 2, l])], q => w * (0.6 + 0.6 * Math.sin(q * 3)) * (1 - 0.5 * q), 24); f.part(t.pg, { fill: c0, shade: 0.4, k: 0.7, ...small }); f.line(t.C.slice(1, 23), 1, '#9ab05a', { op: 0.7 }); }
  close(f, m, A); return f;
}

// ------------------------------------------------------------------ PRISM ROD: a clear six-sided crystal in bronze claws; what light goes in comes out in its colours
function prismRod(k) {
  const { f, m, A, Q } = man(7503, k), v = '#7a7144', br = '#b08a3c', T = 7503;
  f.bone('staff');
  turned(f, Q, [[-74, 4], [-71, 9], [-63, 11.5], [-55, 9], [-49, 5.5]], br, { rings: [3] });
  K.wound(f, Q, -48, 42, 13.4, 10, '#3f2f5c');
  turned(f, Q, [[41, 7], [45, 11], [52, 11], [57, 6.5], [90, 6], [112, 7], [120, 11], [128, 17], [134, 15]], v, { rings: [2, 7] });
  // the crystal: dark and clear. Its six sides: three to us, and through them the edges of the three behind; what light goes in comes out in
  // thin broken colours along the edges, nowhere as a field
  const X = [128, 141, 204, 222], W = 23, sc = [14 / W, 1, 1, 12 / W], q = (i, v) => Q(X[i], v * sc[i]), nb = [-W, -W * 0.34, W * 0.52, W], bb = [-W, -W * 0.52, W * 0.34, W];
  K.glow(f, Q(172, 0), 38, '#b8c8e8', 0.1);
  const hull = S([q(0, -W), q(1, -W), q(2, -W), q(3, -W), q(3, W), q(2, W), q(1, W), q(0, W)]);
  f.part(hull, { fill: '#39445c', shade: 0.3, light: '#6c7e9c', shadow: '#141a2a', maxShade: 10, hatch: false, inkW: 1.7, inkHeavy: 3, cast: true });
  clip(f, hull, () => {
    // looking in: the far sides, darker and lighter by turns, the bronze foot seen through the lower end
    f.flat(S([q(1, bb[1]), q(2, bb[1]), q(2, bb[2]), q(1, bb[2])]), '#1c2436', { op: 0.75 }); f.flat(S([q(1, bb[2]), q(2, bb[2]), q(2, W), q(1, W)]), '#55678a', { op: 0.45 });
    f.flat(S([q(0, -W), q(1, bb[1]), q(1, bb[2]), q(0, W)]), '#4c4a34', { op: 0.55 });
    for (const b of [bb[1], bb[2]]) f.line([q(0, b), q(1, b), q(2, b), q(3, b)], 1.1, '#8fa4c4', { op: 0.6, straight: true });
    f.line([q(1, bb[0]), q(1, bb[1] + 3), q(1, bb[2] - 2), q(1, bb[3])].map((p, i) => add(p, rot([-3 * (i === 1 || i === 2), 0], A))), 1, '#8fa4c4', { op: 0.45, straight: true }); f.line([q(2, bb[0]), q(2, bb[3])].map(p => add(p, rot([4, 0], A))), 1, '#8fa4c4', { op: 0.45, straight: true });
    // the near sides: each a thin veil of its own light over that
    f.flat(S([q(1, nb[0]), q(2, nb[0]), q(2, nb[1]), q(1, nb[1])]), '#c8d8ee', { op: 0.34 }); f.flat(S([q(2, nb[0]), q(3, nb[0]), q(3, nb[1]), q(2, nb[1])]), '#eef4ff', { op: 0.6 }); f.flat(S([q(2, nb[1]), q(3, nb[1]), q(3, nb[2]), q(2, nb[2])]), '#a8bcd8', { op: 0.42 });
    f.flat(S([q(0, nb[0]), q(1, nb[0]), q(1, nb[1]), q(0, nb[1])]), '#a8bcd8', { op: 0.3 }); f.flat(S([q(1, nb[2]), q(2, nb[2]), q(2, nb[3]), q(1, nb[3])]), '#0c1220', { op: 0.42 });
    { const g = (u0, u1, o) => f.flat(S([Q(u0, nb[0]), Q(u1, nb[0]), Q(u1, nb[1]), Q(u0, nb[1])]), '#1c2436', { op: o }); g(128, 154, 0.3); g(140, 170, 0.22); f.line([Q(141, -W * 0.6), Q(204, -W * 0.46)], 1.2, '#22304a', { op: 0.75, straight: true }); f.line([Q(150, -W * 0.36), Q(170, -W)], 1, '#22304a', { op: 0.55, straight: true }); }   // through the pale side too: a far edge, and the dark of the foot
    f.flat(S([Q(150, nb[1]), Q(166, nb[1]), Q(192, nb[2]), Q(176, nb[2])]), '#dbe7fa', { op: 0.2 }); f.flat(S([Q(172, nb[1]), Q(176, nb[1]), Q(202, nb[2]), Q(198, nb[2])]), '#dbe7fa', { op: 0.3 });   // one light going slantwise through
    // flaws, an old crack
    f.line([Q(146, 1), Q(156, 6), Q(153, 11), Q(163, 14)], 1, '#dfe9fa', { op: 0.55, straight: true }); f.line([Q(156, 6), Q(161, 2)], 0.9, '#dfe9fa', { op: 0.45, straight: true });
    for (let i = 0; i < 5; i++) f.line([lerp(q(1, nb[2]), q(2, nb[2]), 0.12 + i * 0.17), lerp(q(1, W), q(2, W), 0.2 + i * 0.17)], 0.9, INK, { op: 0.4 });
    // the colours, where light leaves
    const sp = (u0, u1, v, c, w = 1.9) => { K.glowLine(f, [Q(u0, v), Q(u1, v)], 4, c, 0.4); f.line([Q(u0, v), Q(u1, v)], w, c, { op: 0.95, straight: true }); };
    sp(177, 197, nb[2] - 1.8, '#e8503a'); sp(181, 200, nb[2] - 4.2, '#f0b43c', 1.6); sp(186, 201, nb[2] - 6.4, '#5cc08a', 1.4); sp(147, 156, nb[1] + 2, '#5a96e0', 1.7); sp(152, 158, nb[1] + 4.1, '#8a62d0', 1.4); sp(208, 217, nb[1] * 0.72 + 1.6, '#f0b43c', 1.5);
  }, 0.01);
  // its edges: ink, and the light that sits on them
  for (const b of [nb[1], nb[2]]) { f.line([q(0, b), q(1, b), q(2, b), q(3, b)], 2.2, INK, { op: 0.8, straight: true }); K.edge(f, add(q(1, b), [-0.8, -0.8]), add(q(2, b), [-0.8, -0.8]), '#eef4ff', 1.4, 0.85); }
  for (const i of [1, 2]) { const e = nb.map(v => q(i, v)); f.line(e, 1.9, INK, { op: 0.8, straight: true }); f.line(e.slice(0, 3).map(p => add(p, rot([1.6, 0], A))), 1.1, '#eef4ff', { op: 0.7, straight: true }); }
  f.line([Q(148, -W * 0.72), Q(196, -W * 0.72)], 2.6, '#ffffff', { op: 0.9, straight: true }); f.line([Q(152, -W * 0.54), Q(168, -W * 0.54)], 1.1, '#ffffff', { op: 0.7, straight: true }); f.flat(ell(Q(207, -W * 0.5), 2, 1.6, 0, 7), '#ffffff');
  // claws
  for (const s of [-1, 1]) { const p = [Q(126, 11 * s), Q(138, 25 * s), Q(158, 26.5 * s), Q(172, 22.5 * s)], t = tube(p, z => 7 - 4.4 * z, 16); f.part(t.pg, { fill: v, shade: 0.4, ...small }); f.line(t.L.slice(2, 13).map((z, i) => lerp(z, t.C[i + 2], 0.5)), 1.1, '#d0c48c', { op: 0.75 }); }
  collar(f, Q, 121, 133, 15.5, 17, v);
  for (const [u, vv] of [[62, 1], [84, -2], [104, 3], [126, -9], [150, 26], [46, 4]]) f.flat(ell(Q(u, vv), 3 + f.r() * 2, 2 + f.r(), A, 7), GREEN[Math.floor(f.r() * 4)], { op: 0.8 });
  close(f, m, A); return f;
}

const MK = { w_ash_staff: [ashStaff, 'Ash Staff', 196, -4], w_drowned_sceptre: [drownedSceptre, 'Drowned Sceptre', 158, 0], w_prism_rod: [prismRod, 'Prism Rod', 172, 0] };
const heroes = [], held = {};
for (const [w, [fn, name, u, lean]] of Object.entries(MK)) {
  heroes.push({ key: w, name, build: () => fn('b') }, { key: w + '__acc', name, build: () => fn('a') });
  const c = at(MAN.b.H, deg(MAN.b.lean + lean))(u, 4.5), hang = w === 'w_drowned_sceptre' ? { held_hang: { bone: 'hand_f', dz: 0.2, hang: 'hang' } } : {};
  const z = n => (hang.held_hang ? { held_hang: { ...hang.held_hang, z: n } } : {});
  held[w] = {
    elementalist: { staff: { as: '16_book' }, fist: { as: '17_hand_f' }, held_belt: { bone: 'pelvis', z: 13.4, hang: 'strap' }, ...z(16.3) },
    elementalist__accumulator: { draw: w + '__acc', staff: { as: '15_book' }, fist: { as: '16_hand_f' }, held_belt: { bone: 'pelvis', z: 12.4, hang: 'strap' }, ...z(15.3) },
    // his own staff's globe carried the attuned course: that light goes into the coal, the glass or the crystal
    elementalist__prismatic: { staff: { as: '10_hand_f' }, fist: { as: '11_hand_f' }, ...z(10.3), top: { '17_hand_n': 288 }, move: { sign: [c[0] - 455.4, c[1] - 108.7] } },
  };
}
module.exports = { heroes, held };
