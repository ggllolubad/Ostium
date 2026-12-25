// World II, the Lantern Gnats, redrawn (2026-12-23). "They come to the hags' lamps after dark. So, in the end, do you." A path marker on the fen: a bent
// alder pole, a mould-furred rag, a horn lantern on a loop of twine with a tallow stub guttering in it. Round the light the gnats go in a ball, fat as
// wasps with what they were bred in, the near ones big enough to count their legs; from under it a rope of them twists down to the water they hatch from.
// The dead do not rot here: they lie on the lantern's roof and sill like snow and have shut half its panes. Built facing right.
// Layers: ground and the fallen pole, far half of the ball, the trail, pole, lantern, near half of the ball, near trail, four large gnats.
'use strict';
const B = require('./kit_mireB');
const { M, G, W3, E, INK, F2, F3, pal, clip, split, side, rnd, form, fo } = B;
const { add, sub, mul, lerp, rot, mix, lp, ell, frame, norm } = E;
const GY = 790;
const AM = { deep: '#5e3414', d: '#8f561d', c: '#c98630', l: '#eeb553', hot: '#fbe2a0' };

function lanternGnats() {
  const f = B.fig(2525, { groundY: GY }), FL = (p, c, op) => f.flat(p, c, { op });
  const LC = [404, 440], loop = [412, 338];
  const bigs = [[[292, 352], 30, 0.25, 1], [[538, 470], 34, -0.2, -1], [[500, 330], 26, 0.35, -1], [[330, 552], 31, -0.3, 1]];
  f.joint('ground', [300, GY]).joint('pole', [180, GY - 6], 'ground').joint('lantern', loop, 'pole').joint('swarm', [404, 440], 'ground').joint('tail_1', [390, 566], 'swarm').joint('tail_2', [330, 676], 'tail_1');
  bigs.forEach(([p], i) => f.joint('gnat_' + (i + 1), p, 'swarm'));

  // ---- a gnat, side on, heading +x (m -1: the other way), a its tilt, s its length. lit 0..1: how near the lamp; ls: which side the lamp is on
  const gnat = (c, s, a, m, o = {}) => {
    const F = q => q.map(z => { const r = rot([z[0] * s * m, z[1] * s], a * m); return [c[0] + r[0], c[1] + r[1], z[2] || 0]; }), lit = o.lit ?? 0.3, k = s / 20, bile = mix(mix('#7d8346', '#3a3d24', o.far ? 0.5 : 0.12), AM.c, lit * 0.4), dk = mix('#2c2d1c', AM.deep, lit * 0.3), body = o.far ? '#17140f' : '#241f18';
    if (s < 7) { FL(F([[-0.02, -0.16], [-0.3, -0.62], [-0.62, -0.7], [-0.46, -0.24]]), mix('#a9a486', AM.l, lit * 0.6), o.far ? 0.3 : 0.55); FL(F([[0.12, -0.12], [-0.2, -0.2], [-0.56, -0.02], [-0.6, 0.2], [-0.3, 0.26], [0.06, 0.08]]), bile); FL(F([[0.44, 0.02], [0.3, -0.2], [0.06, -0.22], [0.0, 0.06], [0.2, 0.14]]), body); if (s > 4) { f.line(F([[0.16, 0.1], [0.02, 0.4], [0.1, 0.66]]), 0.9, body, { op: 0.85 }); f.line(F([[0.04, 0.1], [-0.2, 0.42], [-0.16, 0.62]]), 0.9, body, { op: 0.85 }); } return; }
    // legs, long and jointed, trailing
    for (const [x, kx, ky, ex, ey] of [[0.24, 0.42, 0.3, 0.34, 0.74], [0.16, 0.2, 0.42, 0.04, 0.86], [0.08, -0.14, 0.42, -0.3, 0.8]]) { f.line(F([[x, 0.08], [kx, ky], [ex, ey], [ex - 0.1, ey + 0.12]]), Math.max(1, 1.5 * k), body); }
    // the far wing, then the body
    const wing = (w, op) => { FL(F(w), mix('#c9c4a4', AM.hot, lit * 0.5), op); f.line(F([...w, w[0]]), Math.max(0.8, 1.1 * k), INK, { op: 0.75 }); if (s > 14) for (const i of [2, 3, 4]) f.line(F([w[0], lerp(w[0], w[i], 0.55), lerp(w[0], w[i], 0.94)]), 0.8 * Math.max(1, k), '#4a4432', { op: 0.65 }); };
    wing([[0.14, -0.16], [0.02, -0.5], [-0.14, -0.86], [-0.34, -0.98], [-0.42, -0.84], [-0.28, -0.46]], 0.38);
    const ab = [[0.12, -0.12], [-0.06, -0.27], [-0.34, -0.29], [-0.62, -0.14], [-0.8, 0.1], [-0.82, 0.24], [-0.66, 0.29], [-0.36, 0.29], [-0.04, 0.17], [0.12, 0.06]]; form(f, F(ab), { fill: bile, shadow: dk, light: mix('#c5c48a', AM.l, lit * 0.5), shade: 0.1, maxShade: 3, inkW: Math.max(1.1, 1.3 * k), inkHeavy: Math.max(1.6, 2.4 * k), cast: false, hatch: false }, () => {
      FL(F([[-0.9, 0.12], [-0.4, 0.13], [0.2, 0.0], [0.2, 0.3], [-0.9, 0.4]]), dk, 0.8); for (const x of [-0.08, -0.26, -0.44, -0.62]) { f.stroke(F([[x + 0.05, -0.3], [x - 0.05, 0.0], [x + 0.0, 0.32]]), 2.0 * k, dk, { op: 0.6 }); f.stroke(F([[x - 0.02, -0.26], [x - 0.1, -0.04], [x - 0.07, 0.12]]), 1.6 * k, mix('#d5d49c', AM.hot, lit * 0.5), { op: 0.26 }); } FL(F([[-0.16, -0.24], [-0.42, -0.22], [-0.5, -0.12], [-0.24, -0.14]]), '#f3f0d0', 0.6);
      if (o.split) { FL(F([[-0.3, -0.12, 1], [-0.52, 0.0], [-0.76, 0.12, 1], [-0.54, 0.12], [-0.34, 0.06]]), '#1a1310', 1); FL(F([[-0.4, -0.02], [-0.54, 0.04], [-0.6, 0.08], [-0.46, 0.07]]), '#d9d3a4', 1); } });
    if (o.split) for (const [x, y] of [[-0.6, 0.4], [-0.55, 0.62]]) FL(F(ell([x, y], 0.05, 0.075, 0, 7)), '#b9ba7c', 1);
    form(f, F([[0.42, 0.0], [0.34, -0.2], [0.18, -0.32], [0.02, -0.24], [0.0, -0.02], [0.1, 0.12], [0.3, 0.12]]), { fill: body, shadow: '#0c0a08', light: mix('#5f5440', AM.d, lit), shade: 0.3, maxShade: 3, inkW: Math.max(1, 1.2 * k), inkHeavy: Math.max(1.4, 2 * k), cast: false, hatch: false }, () => FL(F([[0.12, -0.28], [0.3, -0.2], [0.34, -0.08], [0.18, -0.16]]), mix('#7b6d52', AM.c, lit), 0.75));
    f.flat(F([[0.38, -0.06], [0.52, -0.08], [0.6, 0.02], [0.54, 0.12], [0.4, 0.1]]), body, { stroke: INK, sw: Math.max(1, k) }); FL(F(ell([0.53, 0.0], 0.045, 0.05, 0, 7)), '#8a5a2a', 1); f.line(F([[0.58, 0.07], [0.68, 0.22], [0.72, 0.36]]), Math.max(1.1, 1.6 * k), body); for (const y of [-0.22, -0.12]) { const l = F([[0.56, -0.06], [0.7, y], [0.86, y - 0.02]]); f.line(l, Math.max(0.9, 1.1 * k), body); if (s > 18) for (const t of [0.35, 0.6, 0.85]) { const p = lerp(l[0], l[2], t); f.line([add(p, [0, -2.4 * k]), add(p, [0, 2.4 * k])], 0.8, body); } }
    wing([[0.16, -0.18], [-0.06, -0.42], [-0.42, -0.68], [-0.74, -0.7], [-0.82, -0.54], [-0.56, -0.32], [-0.1, -0.16]], 0.55);
  };
  const near = p => Math.max(0, 1 - E.len(sub(p, LC)) / 190);
  // a place in the ball: arms that wind round the lamp, thin over the panes, thick just outside them, ragged at the rim
  const ball = (r0, r1, tight) => { const u = f.r(), r = r0 + (r1 - r0) * Math.pow(u, tight), arm = Math.floor(f.r() * 3) * 2.094, a = arm + r * 0.021 + (f.r() + f.r() - 1) * 1.25; return [LC[0] + Math.cos(a) * r * 1.04, LC[1] + 4 + Math.sin(a) * r * 0.98]; };
  const path = W3.rib([[398, 560], [424, 604], [386, 648], [324, 676], [296, 716], [322, 752], [346, 778]], [44, 32, 27, 25, 19, 14, 8], 9);

  // =========== the ground: mud, the pool they rise from, the pole that fell, the drift of dead under the lamp
  f.bone('ground'); B.mud(f, [300, GY - 3], 252, 13, { n: 20, weed: 30 });
  { const c = [348, GY - 5]; f.flat(ell(c, 78, 9, 0, 22), '#0e100c', { op: 0.95 }); for (const [r, op] of [[66, 0.55], [44, 0.75], [22, 0.9]]) f.line(ell(add(c, [0, -0.5]), r, r * 0.105, 0, 24).slice(1, 22), 1.6, '#8b9068', { op }); FL([[330, GY - 9], [350, GY - 11], [372, GY - 8], [352, GY - 6]], AM.d, 0.6); }
  { const R = W3.rib([[28, GY - 16], [130, GY - 23], [250, GY - 31], [300, GY - 42]], [7.6, 8, 7, 5], 9), b = R.band(0, 1, 1, -1, 26); form(f, b, { fill: '#4b3f2f', shadow: '#231d17', light: '#7c6c50', shade: 0.4, maxShade: 5, inkW: 1.8, inkHeavy: 3.6, hatch: false }, () => { for (let i = 0; i < 40; i++) { const u = f.r(), v = rnd(f, -0.8, 0.8); f.stroke([R.on(u, v), R.on(u + 0.03, v), R.on(u + 0.07, v)], 1.7, i % 3 ? '#1b1611' : '#93825f', { op: 0.7 }); } }); B.moss(f, [R.on(0.2, 1), R.on(0.32, 1.1), R.on(0.46, 1)], 8, { hang: 0.3 }); B.caps(f, [[...R.on(0.56, 0.8), -0.1, 0.4, '#a58a58'], [...R.on(0.61, 0.8), 0.25, 0.28, '#93794a']]); B.bracket(f, R.on(0.72, 0.6), -0.2, 16); f.flat([R.on(1, 1), add(R.on(1, 0), [10, -7]), R.on(1, -1)].map(q => [...q, 1]), '#a08c62', { stroke: INK, sw: 1.5 }); }
  for (let i = 0; i < 34; i++) { const p = [404 + (f.r() + f.r() - 1) * 84, GY - 6 + rnd(f, -5, 6)]; FL(ell(p, rnd(f, 2, 4.6), rnd(f, 1.3, 2.4), rnd(f, -0.6, 0.6), 7), i % 3 ? '#2a2519' : '#6d6f40', 0.95); if (i % 3 === 0) f.line([p, add(p, [rnd(f, -5, 5), -4])], 0.9, '#a9a486', { op: 0.8 }); }

  // =========== the far half of the ball: small, dark, seen against the light behind the lamp
  f.bone('lantern'); W3.glow(f, LC, 150, 142, AM.c, 0.4); W3.glow(f, LC, 84, 88, AM.l, 0.45); f.bone('swarm');
  for (let i = 0; i < 330; i++) { const p = ball(44, 158, 0.8), l = near(p); gnat(p, rnd(f, 4.4, 8), rnd(f, -0.7, 0.7), f.r() < 0.6 ? 1 : -1, { far: f.r() < 0.6, lit: l * 0.8 }); }
  for (let i = 0; i < 28; i++) { const p = ball(80, 150, 1); gnat(p, rnd(f, 10, 13), rnd(f, -0.6, 0.6), f.r() < 0.5 ? 1 : -1, { far: true, lit: near(p) * 0.6 }); }
  const trail = (u0, u1, n, s0, s1, far) => { for (let i = 0; i < n; i++) { const u = u0 + (u1 - u0) * Math.pow(f.r(), 0.85), p = path.on(u, (f.r() + f.r() - 1) * 1.25); gnat(p, rnd(f, s0, s1), rnd(f, -0.8, 0.8), f.r() < 0.5 ? 1 : -1, { far, lit: near(p) * 0.6 }); } };
  f.bone('tail_1'); trail(0, 0.5, 96, 4.4, 8, true); f.bone('tail_2'); trail(0.46, 1, 78, 4, 7.4, true);

  // =========== the pole: an alder sapling cut green, bent by twenty years of the same weight
  f.bone('pole');
  { const R = W3.rib([[176, GY + 2], [194, 690], [232, 560], [286, 440], [346, 350], [390, 322], [428, 322]], [13, 12.4, 11.4, 10.4, 9, 7.6, 5.4], 9), b = R.band(0, 1, 1, -1, 50);
    form(f, b, { fill: '#6a5842', shadow: '#352b20', light: '#a18a64', shade: 0.4, maxShade: 6, inkW: 2, inkHeavy: 4, hatch: false }, () => { FL(R.band(0, 1, 0.1, 1.2), '#1f1913', 0.28); for (let i = 0; i < 90; i++) { const u = f.r(), v = rnd(f, -0.9, 0.9); f.stroke([R.on(u, v), R.on(u + 0.016, v + 0.1), R.on(u + 0.04, v)], 1.9, i % 3 ? '#271f17' : '#b9a176', { op: 0.65 }); } for (let i = 0; i < 26; i++) { const u = f.r(), v = rnd(f, -0.6, 0.4); f.stroke([R.on(u, v - 0.3), R.on(u + 0.003, v), R.on(u, v + 0.3)], 2, '#b9a176', { op: 0.7 }); } FL(R.band(0.62, 0.98, -0.2, -1.2), AM.d, 0.4); FL(R.band(0, 0.13, 1.2, -1.2), '#1d1712', 0.7); });
    f.line(ell(R.on(1, 0), 5, 4, 0.3, 8).concat([R.on(1, 0)]), 1.2, '#cdb682', { op: 0.8 }); for (const [u, s, l] of [[0.34, 1, 17], [0.52, -1, 13], [0.74, 1, 14]]) { const q = R.at(u), p = R.on(u, s * 0.8), e = add(p, add(mul(q.n, s * l), mul(q.d, l * 0.5))); f.line([p, e], 9, INK); f.line([p, e], 5.4, '#6a5842'); f.flat(ell(e, 3.4, 2.8, 0, 7), '#cdb682', { stroke: INK, sw: 1.2 }); }
    B.moss(f, [R.on(0.03, 1), R.on(0.12, 1.1), R.on(0.22, 1.05), R.on(0.3, 1)], 9, { hang: 0.35 }); B.moss(f, [R.on(0.02, -1), R.on(0.08, -1.1), R.on(0.14, -1)], 8, { hang: 0.3 }); for (const [u, v, a, z] of [[0.18, -0.9, -0.1, 26], [0.215, -0.9, 0.15, 19], [0.4, 0.9, 3.3, 18]]) B.bracket(f, R.on(u, v), a, z, { up: v < 0 ? 1 : -1 }); B.caked(f, R.on(0.12, 0), R.on(0, 0), 13, 0, { n: 26, max: GY - 1 });
    // the rag that marks the path
    const p = R.on(0.44, 0), rg = pal('#8b7f60', { d: '#544b38', dd: '#28231b', l: '#c4b88e' }); for (const v of [[[-10, 4], [10, 2], [20, 34], [16, 74], [26, 96, 1], [12, 88], [6, 104, 1], [-2, 84], [-6, 44]], [[-14, 2], [2, 4], [-4, 40], [-16, 66], [-12, 88, 1], [-24, 76], [-30, 86, 1], [-30, 56], [-20, 28]]]) form(f, v.map(z => [p[0] + z[0], p[1] + z[1], z[2] || 0]), B.CL(f, rg, { inkHeavy: 3.4, maxShade: 6 }), () => { fo(f, [[v[0][0] + 6, 8], [v[4][0] * 0.4, 46], [v[4][0] * 0.7, 88]].map(z => add(p, z)), 8, rg); FL([[-40, 60], [40, 56], [40, 120], [-40, 120]].map(z => add(p, z)), '#1c1a14', 0.45); }); B.mould(f, add(p, [10, 60]), 5, 11, { k: 0.75 }); B.mould(f, add(p, [-14, 56]), 5, 8, { k: 0.7 }); { const l = [R.on(0.425, 1.2), R.on(0.432, 0), R.on(0.44, -1.2)]; for (const d of [-5, 3]) { const z = l.map(q => add(q, [0, d])); f.line(z, 10, INK); f.line(z, 7, rg.c); f.line(z.map(q => add(q, [0, 2])), 2, rg.d); } } }

  // =========== the lantern: iron, four horn panes, a pierced cap
  f.bone('lantern');
  { const x = 404, I = M.iron, irn = (q, o = {}) => form(f, q, { fill: I.c, shadow: I.d, light: I.l, shade: 0.34, maxShade: 5, inkW: 1.8, inkHeavy: 3.2, hatch: false, cast: false, k: 0.8 }, o.in);
    // twine from the pole to the ring, the charm of frog bones on it
    B.cord(f, [[400, 316], [398, 334], [404, 352]], 3.2, '#a08b5e'); B.cord(f, [[420, 316], [418, 334], [406, 352]], 3.2, '#a08b5e'); B.F2.rope(f, [[402, 313], [410, 330], [420, 312]], 5, '#a08b5e'); { const r = ell([x, 358], 9.4, 10.4, 0, 14); f.line([...r, r[0]], 6.4, INK); f.line([...r, r[0]], 3.4, I.l); }
    { B.cord(f, [[418, 334], [440, 344], [446, 362]], 2.4, '#a08b5e'); for (const [a, dx] of [[0.35, 6], [-0.3, -7], [0.05, 0]]) F2.longBone(f, [446 + dx * 0.3, 366], add([446 + dx, 366], rot([0, 27], -a * 0.8)), 5); F2.skull(f, [447, 366], 0.1, 19, { view: 'front', jaw: false }); }
    // inside: the back panes, the stub, the flame
    f.flat([[364, 402, 1], [446, 402, 1], [450, 506, 1], [360, 506, 1]], AM.deep, { stroke: INK, sw: 2 });
    FL([[366, 404], [444, 404], [448, 504], [362, 504]], AM.d, 1); FL([[374, 424], [404, 408], [436, 426], [442, 470], [428, 502], [380, 502], [366, 468]], AM.c, 1); FL([[384, 440], [404, 418], [426, 440], [430, 472], [418, 494], [390, 494], [378, 470]], AM.l, 0.85);
    form(f, [[388, 480], [394, 474], [404, 478], [416, 473], [420, 484], [421, 506], [387, 506]], { fill: '#d9c48a', shadow: '#8f6a36', light: '#f7e8b8', shade: 0.3, maxShade: 5, inkW: 1.5, inkHeavy: 2.4, cast: false, hatch: false }, () => { f.stroke([[394, 478], [392, 492], [394, 504]], 4, '#f7e8b8'); f.stroke([[414, 478], [416, 490], [414, 500]], 3, '#8f6a36', { op: 0.6 }); }); f.line([[404, 477], [405, 468]], 2.2, INK); f.flat([[404, 474], [396, 464], [397, 452], [403, 440], [408, 428, 1], [410, 444], [414, 456], [412, 468]], '#f6c764'); f.flat([[404, 472], [400, 463], [402, 453], [407, 442], [409, 456], [408, 467]], '#fff6d6');
    // the panes: horn, streaked, thick at the edges; left (near) wide, right one turned away; the crack
    const PL = [[362, 402], [416, 402], [418, 506], [359, 506]].map(q => [...q, 1]), PR = [[420, 402], [447, 404], [451, 503], [422, 506]].map(q => [...q, 1]);
    for (const [P, op] of [[PL, 0.26], [PR, 0.5]]) { f.flat(P, AM.d, { op }); clip(f, P, () => { const b = E.bbox(P); for (let i = 0; i < 16; i++) { const px = rnd(f, b[0], b[2]), py = rnd(f, b[1], b[3]), l = rnd(f, 14, 40); f.stroke([[px, py], [px + rnd(f, -3, 3), py + l * 0.5], [px + rnd(f, -4, 4), py + l]], rnd(f, 1.6, 4), i % 2 ? AM.deep : AM.hot, { op: 0.35 }); } FL([[b[0], b[1]], [b[2], b[1]], [b[2], b[1] + 12], [b[0], b[1] + 16]], AM.deep, 0.6); FL([[b[0], b[1]], [b[0] + 7, b[1]], [b[0] + 6, b[3]], [b[0], b[3]]], AM.deep, 0.5); }); }
    f.line([[372, 404], [380, 420], [376, 432], [390, 446], [386, 458]], 2.4, INK); f.line([[374, 404], [382, 420], [378, 432], [392, 446]], 1.2, AM.hot, { op: 0.9 }); f.line([[380, 420], [394, 424]], 1.8, INK);
    // the dead, stuck where they struck: a crust from the sill up, thinning
    clip(f, [[361, 402, 1], [448, 402, 1], [451, 508, 1], [359, 508, 1]], () => { FL([[350, 516], [354, 470], [368, 478], [384, 488], [400, 490], [420, 486], [436, 470], [452, 452], [458, 516]], '#1f1a12', 0.9); for (let i = 0; i < 190; i++) { const px = rnd(f, 358, 452), e = Math.pow(Math.abs(px - 404) / 48, 1.6), y = 506 - Math.pow(f.r(), 1.5) * (22 + 74 * e), r = rnd(f, 2, 4), a = rnd(f, 0, 3); FL(ell([px, y], r * 1.4, r * 0.8, a, 7), ['#2a241a', '#4d4e2e', '#6d6f40', '#1a1610'][i % 4], 1); if (i % 3 === 0) FL(ell(add([px, y], rot([r, -r * 0.6], a)), r * 1.3, r * 0.5, a + 0.5, 7), '#b9b08a', 0.6); if (i % 5 === 0) f.line([[px, y], [px + rnd(f, -5, 5), y + rnd(f, 3, 6)]], 0.8, '#0e0b08'); } });
    // posts, rails, cap, tray
    for (const [q, w] of [[[[361, 400], [358, 508]], 7], [[[418, 400], [420, 508]], 7.6], [[[448, 402], [452, 505]], 6]]) { f.line(q, w + 3, INK); f.line(q, w, I.c); f.line(q.map(z => add(z, [w * 0.2, 0])), w * 0.26, I.h, { op: 0.6 }); f.line(q.map(z => add(z, [-w * 0.24, 0])), w * 0.3, AM.d, { op: 0.5 }); } for (const y of [454]) { const l = [[360, y], [419, y + 1], [450, y - 1]]; f.line(l, 5.6, INK); f.line(l, 2.8, I.c); f.line(l.map(q => add(q, [0, -0.8])), 1, I.h, { op: 0.6 }); }
    irn([[348, 506, 1], [420, 510], [460, 504, 1], [462, 516], [454, 528, 1], [418, 533], [356, 530, 1], [346, 518]], { in: () => { FL([[340, 520], [420, 524], [470, 516], [470, 540], [340, 540]], I.dd, 0.6); FL([[350, 508], [418, 511], [456, 507], [456, 511], [350, 513]], I.h, 0.45); for (const px of [356, 388, 430]) FL(ell([px, 520], 7, 4, 0.2, 7), '#74452a', 0.7); } });
    irn([[344, 404, 1], [350, 392], [372, 378], [388, 372, 1], [420, 372, 1], [440, 380], [458, 394], [464, 404, 1], [420, 409]], { in: () => { FL([[340, 410], [350, 384], [390, 368], [384, 410]], I.dd, 0.55); FL([[414, 374], [440, 384], [456, 398], [430, 400], [416, 388]], I.l, 0.55); FL([[340, 402], [420, 405], [470, 402], [470, 414], [340, 414]], AM.d, 0.4); } });
    for (const [px, py] of [[372, 390], [394, 386], [418, 386], [438, 392]]) f.flat([[px - 4, py + 5, 1], [px, py - 5, 1], [px + 4, py + 5, 1]], AM.l, { stroke: INK, sw: 1.7 }); irn([[386, 374, 1], [390, 364], [418, 364], [422, 374, 1]]);
    for (let i = 0; i < 60; i++) { const px = rnd(f, 350, 458), y = 378 + Math.abs(px - 404) * 0.42 + rnd(f, -8, 3), r = rnd(f, 2, 3.8), a = rnd(f, 0, 3); if (Math.abs(px - 404) < 18) continue; FL(ell([px, y], r * 1.4, r * 0.85, a, 7), ['#2a241a', '#4d4e2e', '#6d6f40', '#1a1610'][i % 4], 1); if (i % 2) FL(ell(add([px, y], [r, -r * 0.7]), r * 1.2, r * 0.5, a, 7), '#c9c09a', 0.7); }
    { const l = [[424, 531], [425, 544], [424, 556]]; f.stroke(l, 5, '#d9c48a', { op: 1 }); f.line(l, 1, INK, { op: 0.4 }); } }

  // =========== the near half: bigger, lit on the side toward the lamp, few across the panes
  f.bone('swarm');
  for (let i = 0; i < 150; i++) { const p = ball(70, 170, 0.85); gnat(p, rnd(f, 5, 9), rnd(f, -0.7, 0.7), f.r() < 0.6 ? 1 : -1, { lit: near(p) }); }
  { const placed = bigs.map(b => b[0]); for (let i = 0; i < 400 && placed.length < 34; i++) { const p = ball(76, 172, 0.7), s = rnd(f, 13, 21); if (placed.some(q => E.len(sub(p, q)) < 34)) continue; placed.push(p); gnat(p, s, rnd(f, -0.6, 0.6), p[0] < LC[0] ? (f.r() < 0.75 ? 1 : -1) : (f.r() < 0.75 ? -1 : 1), { lit: near(p) * 0.9, split: i % 6 === 0 }); } gnat([386, 478], 13, 0.4, 1, { lit: 0.2, far: true }); gnat([434, 432], 11, -0.5, -1, { lit: 0.2, far: true }); }
  f.bone('tail_1'); trail(0, 0.5, 34, 6, 10, false); for (const [u, v, s, m] of [[0.06, -0.5, 18, 1], [0.16, 0.6, 16, -1], [0.27, -0.6, 17, 1], [0.38, 0.5, 15, -1]]) gnat(path.on(u, v), s, rnd(f, -0.5, 0.5), m, { lit: 0.25 });
  f.bone('tail_2'); trail(0.46, 0.98, 26, 5, 9, false); for (const [u, v, s, m] of [[0.54, -0.6, 16, 1], [0.68, 0.7, 15, -1], [0.8, -0.8, 13, 1]]) gnat(path.on(u, v), s, rnd(f, -0.5, 0.5), m, { lit: 0.1 });
  bigs.forEach(([p, s, a, m], i) => { f.bone('gnat_' + (i + 1)); gnat(p, s, a, m, { lit: near(p) * 0.8 + 0.1, split: i === 3 }); });
  return W3.tidy(f);
}
module.exports = { build: lanternGnats, heroes: [{ key: 'lantern_gnats', name: 'Lantern Gnats', tier: 'small', w: 600, h: 820, flip: true, build: lanternGnats }] };
