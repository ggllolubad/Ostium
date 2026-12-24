// World II, the Stilt-Fowler, redrawn (2026-12-23). "He walked the deep fen on stilts to net the wildfowl. He has not come down since." A starved man of
// thin wool and long bones, perched twice his height above the mud: two black stilts and the net pole make a tripod, and he leans his weight on the
// third leg. From the knee down flesh and pole are one thing: straps gone under the skin, a burl of fungus at every strap, his feet grown over the
// rests. The clap-net is furled at the pole's head; two ducks he took years ago hang at his shoulder as fresh as the morning they died. Built facing
// right, seen on his right side: near = his right, the leading stilt; far = his left, stepping back. Weight between the stilts and the pole.
// Layers: far leg, far arm, tunic, hood, ducks, near leg, belt gear, head, pole and net, hands, near arm.
'use strict';
const H5 = require('./kit_hand5');
const B = require('./kit_mireB');
const { M, G, W3, E, INK, F2, F3, pal, clip, split, side, rnd, form, fo } = B;
const { add, sub, mul, lerp, rot, mix, lp, ell, frame, norm } = E;
const GY = 1070;

function stiltFowler() {
  const f = B.fig(2225, { groundY: GY }), FL = (p, c, op) => f.flat(p, c, { op });
  const sk = pal('#97805f', { d: '#5b4838', dd: '#29201c', l: '#cbb488' }), skF = M.skinF, wl = pal('#5f5442', { d: '#393228', dd: '#1b1815', l: '#93856a' }), wlF = pal('#463e32', { d: '#2a2520', dd: '#141210', l: '#6e634f' });
  const PV = [446, 382], TO = [452, 352], N = [560, 232], SN = [530, 244], EN = [604, 356], WN = [700, 334], SF = [580, 262], EF = [652, 300], WF = [698, 238];
  const P0 = [838, GY - 2], P1 = [700, 30], pa = Math.atan2(P1[1] - P0[1], P1[0] - P0[0]), pole = y => [P0[0] + (P1[0] - P0[0]) * (P0[1] - y) / (P0[1] - P1[1]), y], CN = pole(332), CF = pole(228);
  const HN = [462, 396], KN = [486, 552], AN = [500, 700], GN = [532, GY - 2], HF = [430, 390], KF = [402, 550], AF = [380, 696], GF = [324, GY - 6];
  f.joint('pelvis', PV).joint('torso', TO, 'pelvis').joint('head', N, 'torso').joint('upperarm_n', SN, 'torso').joint('forearm_n', EN, 'upperarm_n').joint('hand_n', WN, 'forearm_n').joint('upperarm_f', SF, 'torso').joint('forearm_f', EF, 'upperarm_f').joint('hand_f', WF, 'forearm_f');
  f.joint('thigh_n', HN, 'pelvis').joint('shin_n', KN, 'thigh_n').joint('foot_n', GN, 'shin_n').joint('thigh_f', HF, 'pelvis').joint('shin_f', KF, 'thigh_f').joint('foot_f', GF, 'shin_f');
  f.joint('netpole', CN, 'hand_n').joint('ducks', [500, 236], 'torso').joint('decoy', [496, 392], 'pelvis').joint('pouch', [410, 372], 'pelvis').joint('hood', [540, 236], 'torso');

  f.bone('root'); for (const [x, r] of [[GF[0], 60], [GN[0], 66], [P0[0], 50]]) B.mud(f, [x, GY - 4], r, 8, { n: 6, weed: 10 });

  // =========== a leg and its stilt
  const leg = (s, H, K, A, G1, near) => {
    const p = near ? sk : skF, ok = near ? M.oak : pal('#29231f', { d: '#181513', dd: '#0c0b0b', l: '#4a4037' });
    f.bone('shin_' + s);   // shin, foot, rest and pole are strapped into one: the leg below the knee is as long as the stilt, and what stands on the mud (the bone 'foot') is its iron tip
    // the pole: a stripped alder trunk, black with water, from the outside of the knee down; knots, checks, an iron-shod foot
    const top = lerp(K, A, 0.12), T = W3.rib([add(top, [near ? -8 : -10, 0]), lerp(add(top, [-8, 0]), G1, 0.3), lerp(top, G1, 0.72), G1], [10, 12, 11, 8.4], 9), b = T.band(0, 1, 1, -1, 34); { const q = b.map(z => [...z]); q[0][2] = 1; q[34][2] = 1; q[35][2] = 1; q[69][2] = 1;
      form(f, q, { fill: ok.c, shadow: ok.d, light: ok.l, shade: 0.34, maxShade: 6, inkW: 1.9, inkHeavy: 3.8, hatch: false }, () => { FL(T.band(0, 1, 0.1, 1.2), ok.dd, 0.55); for (let i = 0; i < 70; i++) { const u = f.r(), v = rnd(f, -0.9, 0.9), l = rnd(f, 0.02, 0.07); f.stroke([T.on(u, v), T.on(u + l / 2, v + rnd(f, -0.14, 0.14)), T.on(u + l, v)], 2, i % 3 ? ok.dd : ok.l, { op: i % 3 ? 0.8 : 0.6 }); } f.stroke(T.edge(0.45, 0.62, -0.5, 6), 3, '#a7a088', { op: 0.5 }); f.stroke(T.edge(0.7, 0.86, -0.5, 6), 2.6, '#a7a088', { op: 0.45 });
        for (const u of [0.55, 0.74]) { f.stroke([T.on(u - 0.02, 0.1), T.on(u, 0.45), T.on(u + 0.02, 0.1)], 3, ok.dd); f.stroke([T.on(u - 0.02, 0.1), T.on(u, -0.26), T.on(u + 0.02, 0.1)], 3, ok.dd); } FL(T.band(0.9, 1, 1.2, -1.2), '#3b2f25', 0.6); }); }
    f.bone('foot_' + s); { const c = T.at(0.955), F = frame(c.p, Math.atan2(c.d[1], c.d[0]) - Math.PI / 2, 1); f.part(F([[-10.5, -9], [10.5, -9], [9.4, 9], [-9.4, 9]].map(z => [...z, 1])), { fill: M.iron.c, shadow: M.iron.d, light: M.iron.l, shade: 0.4, maxShade: 4, inkW: 1.6, inkHeavy: 2.8, hatch: false }); f.line(F([[-9, -6], [9, -6]]), 1.4, M.iron.h, { op: 0.6 }); }
    f.bone('shin_' + s); B.caked(f, T.on(0.8, 0), T.on(1, 0), 11, 0, { n: 30, max: GY - 2 }); B.moss(f, [T.on(0.62, -1), T.on(0.66, -1.05), T.on(0.7, -1)], 6, { hang: 0.5 });
    // knee to ankle: the shin laid along it, swollen between the straps, its far edge gone to bark
    const o = near ? 6 : 5, S = W3.rib([lerp(K, A, -0.14), lerp(K, A, 0.1), lerp(K, A, 0.32), lerp(K, A, 0.62), lerp(K, A, 1.04)].map((q, i) => add(q, [i ? o : 0, 0])), near ? [22, 22, 25, 19, 14] : [20, 20, 23, 17, 13], 8);
    const Q = W3.rib([lerp(H, K, -0.12), lerp(H, K, 0.3), lerp(H, K, 0.74), lerp(H, K, 0.98), lerp(K, A, 0.12), lerp(K, A, 0.32), lerp(K, A, 0.62), lerp(K, A, 1.04)].map((q, i) => add(q, [i > 3 ? o : 0, 0])), near ? [29, 27, 20, 22.5, 20, 25, 19, 14] : [26, 24, 18, 20.5, 18, 23, 17, 13], 9), uk = Q.near(K), qk = Q.at(uk);
    split(f, () => B.flesh(f, Q, p, () => {
      f.stroke([Q.on(uk * 0.3, -0.1), Q.on(uk * 0.6, 0.1), Q.on(uk * 0.84, -0.1)], 4, p.dd, { op: 0.6 }); f.stroke([Q.on(uk * 0.4, -0.6), Q.on(uk * 0.64, -0.4), Q.on(uk * 0.8, -0.5)], 3, p.dd, { op: 0.45 });
      const k = add(K, [6, -2]); f.flat([add(k, [-9, -9]), add(k, [2, -14]), add(k, [12, -8]), add(k, [13, 5]), add(k, [4, 13]), add(k, [-7, 7])], p.l, { op: 0.5 }); f.stroke([add(k, [-13, -8]), add(k, [0, -18]), add(k, [14, -10])], 3, p.dd, { op: 0.7 }); f.stroke([add(k, [-12, 8]), add(k, [3, 17]), add(k, [15, 6])], 3.4, p.dd, { op: 0.75 }); f.stroke([add(k, [-16, 0]), add(k, [-22, 12]), add(k, [-18, 24])], 3, p.dd, { op: 0.6 });
      for (let i = 0; i < 12; i++) { const z = Q.on(uk * rnd(f, 0.2, 0.9), rnd(f, -0.7, 0.7)); f.line([z, add(z, [rnd(f, -3, 3), 7])], 1, '#3b2a1f', { op: 0.55 }); }
      FL(S.band(0.24, 1, 0.52, 1.3), ok.c, 0.85); FL(S.band(0.34, 1, 0.24, 0.62), ok.c, 0.45); for (let i = 0; i < 24; i++) { const u = 0.24 + i * 0.033, v = rnd(f, 0.02, 0.4); f.stroke([S.on(u, v), S.on(u + 0.03, v + 0.22), S.on(u + 0.05, 1.05)], 2.6, i % 2 ? ok.dd : ok.c, { op: 0.8 }); } f.stroke([S.on(0.26, -0.32), S.on(0.5, -0.3), S.on(0.94, -0.3)], 3.4, p.l, { op: 0.6 }); F3.marbling(f, S.on(0.34, -0.1), 1.6, 26, '#4f5a30', 2.2);
      for (const u of [0.24, 0.5, 0.78]) { const l = [S.on(u - 0.012, -1.1), S.on(u + 0.014, -0.4), S.on(u + 0.014, 0.4), S.on(u - 0.01, 1.1)]; f.stroke(l.map(q => add(q, [0, -9])), 8, p.l, { op: 0.4 }); f.stroke(l.map(q => add(q, [0, 9])), 6, p.dd, { op: 0.75 }); }
    }), [['thigh_' + s, side(qk.p, mul(qk.d, -1), qk.w * 1.0)], ['shin_' + s, side(qk.p, qk.d, qk.w * 1.0)]]);
    f.bone('shin_' + s);
    // straps sunk in: the flesh stands up on both sides of each
    for (const [u, w] of [[0.24, 11], [0.5, 10], [0.78, 10]]) B.band(f, [S.on(u - 0.012, -1.06), S.on(u + 0.014, -0.4), S.on(u + 0.014, 0.4), S.on(u - 0.01, 1.12)], w, M.leather, { stitch: false, cast: false });
    { const q = S.on(0.25, -0.5); B.knot(f, q, 5, '#8a7650'); }
    // burls and shelves at the straps
    for (const [u, v, a, z] of near ? [[0.36, 1.1, 2.9, 25], [0.42, 1.15, 3.3, 17], [0.64, 1.1, 3.0, 28], [0.7, 1.15, 3.35, 17]] : [[0.36, 1.1, 3.1, 17], [0.56, 1.05, 2.9, 16], [0.6, 1.1, 3.2, 24], [0.68, 1.1, 3.4, 15], [0.88, 1.1, 3.2, 14]]) B.bracket(f, S.on(u, v), a, z, { up: -1, moss: u < 0.3 });
    for (const [u, v, r] of near ? [[0.35, 0.2, 7], [0.56, -0.5, 5.4], [0.62, 0.1, 8], [0.88, -0.2, 5]] : [[0.36, -0.4, 5], [0.42, 0.1, 7.4], [0.6, -0.3, 4.4], [0.9, 0.1, 6]]) B.blister(f, S.on(u, v), r, p); B.mould(f, S.on(0.4, 0.7), 10, 9, { k: 0.8 });
    // the rest pegged through the pole, the foot on it, toes hooked over the edge, a burl over the heel
    f.bone('shin_' + s); { const x = A[0], y = A[1], F = q => q.map(z => [x + z[0], y + z[1], z[2]]); form(f, F([[-24, 12], [58, 8], [60, 24], [-22, 30]].map(z => [...z, 1])), { fill: M.wood.c, shadow: M.wood.d, light: M.wood.l, shade: 0.4, maxShade: 5, inkW: 1.8, inkHeavy: 3.2, hatch: false }, () => B.grain(f, F([[-24, 20]])[0], F([[60, 16]])[0], 16, M.wood, 9, 1.7)); f.part(F(ell([14, 20], 4.4, 4.2, 0, 8)), { fill: M.oak.c, shadow: M.oak.dd, light: M.oak.l, inkW: 1.4, cast: false, hatch: false });
      const ft = F([[-12, -26], [14, -26], [30, -10], [48, -3], [60, 4], [64, 12], [58, 15], [44, 13], [10, 13], [-14, 12], [-20, 0]]); form(f, ft, B.SK(f, p, { inkHeavy: 3.4 }), () => { FL(F([[-24, -30], [-2, -30], [4, -2], [30, 8], [64, 13], [60, 20], [-24, 20]]), p.d, 0.75); FL(F([[8, -24], [16, -22], [30, -8], [48, -1], [30, -3], [12, -10]]), p.l, 0.5); for (const v of [[[14, -16], [28, -4], [42, 2]], [[8, -12], [22, 1], [36, 6]]]) f.stroke(F(v), 2.2, p.dd, { op: 0.6 }); });
      for (const [a, c] of [[50, 9], [40, 11], [31, 12]]) { f.part(F(ell([a + 4, c + 1], 8, 5.6, 0.5, 9)), B.SK(f, p, { cast: false, inkW: 1.3, inkHeavy: 2.2 })); f.flat(F(ell([a + 9, c + 3], 3, 2.4, 0.5, 6)), '#3b2b20'); }
      const bl = F([[-26, 14], [-30, -6], [-20, -22], [-6, -26], [2, -14], [-2, 0], [6, 12], [-6, 20]]); form(f, bl, { fill: '#6a5c3e', shadow: '#352c20', light: '#a4925f', shade: 0.3, maxShade: 9, inkW: 1.7, inkHeavy: 3, hatch: false }, () => { for (let i = 0; i < 9; i++) f.stroke(F([[-30 + i * 3, 16 - i * 3], [-20 + i * 3, -6 - i], [-4 + i * 1.6, -22 + i * 3]]), 2, i % 2 ? '#2c2419' : '#a4925f', { op: 0.6 }); }); if (near) { B.bracket(f, F([[-24, 4]])[0], 3.05, 30, { up: -1 }); B.bracket(f, F([[-22, 20]])[0], 3.3, 19, { up: -1 }); } else { B.bracket(f, F([[-26, -6]])[0], 2.9, 16, { up: -1 }); B.bracket(f, F([[-24, 24]])[0], 3.2, 25, { up: -1 }); B.bracket(f, F([[-20, 34]])[0], 3.5, 14, { up: -1 }); } B.moss(f, F([[-16, 30], [10, 29], [34, 27]]), 6, { hang: 0.7 }); }
  };
  leg('f', HF, KF, AF, GF, false);

  // =========== the far arm, reaching up the pole
  { f.bone('forearm_f'); const R = W3.rib([lerp(EF, WF, -0.06), lerp(EF, WF, 0.34), lerp(EF, WF, 0.7), lerp(EF, WF, 1.2)], [15, 17, 12, 10], 7); B.flesh(f, R, skF, () => { for (const v of [-0.3, 0.25]) f.stroke([R.on(0.3, v), R.on(0.6, v), R.on(1, v * 0.8)], 2.4, skF.dd, { op: 0.6 }); });
    F3.sleeve(f, SF, EF, lerp(EF, WF, 0.16), [54, 48, 42, 40, 40], wlF, ['upperarm_f', 'forearm_f'], { full: 0.5 }); }

  // =========== the tunic: thin wool on a rack of bones, belted with cord, its skirt short and gone to holes
  const hm = B.hem(f, [[536, 440], [490, 466], [440, 462], [396, 444]], 26, [-0.05, 1]);
  const g = [[590, 250], [566, 234], [530, 222], [494, 232], [462, 258], [434, 296], [414, 336], [404, 368], [396, 404], ...hm.slice().reverse(), [530, 404], [518, 376], [520, 352], [548, 324], [584, 290]];
  split(f, () => form(f, g, B.CL(f, wl, { inkHeavy: 4.2, maxShade: 12 }), () => {
    FL([[380, 480], [398, 380], [424, 310], [470, 246], [500, 230], [494, 262], [462, 306], [446, 360], [440, 420], [440, 480]], wl.d, 0.75); FL([[380, 480], [398, 392], [420, 330], [446, 288], [444, 330], [424, 380], [416, 480]], wl.dd, 0.5);
    FL([[540, 250], [578, 258], [576, 284], [544, 310], [522, 306], [524, 276]], wl.l, 0.35); FL([[476, 402], [520, 396], [528, 430], [500, 452], [480, 440]], wl.l, 0.3);
    // his ribs, showing through: hollows between, each a trough that bends round the barrel
    for (let i = 0; i < 5; i++) { const t = i / 4, a = [540 - t * 40, 262 + t * 58], b = [574 - t * 44, 272 + t * 54]; f.stroke([add(a, [-26, 2]), add(lerp(a, b, 0.4), [-3, 9]), b], 5.4, wl.dd, { op: 0.55 }); f.stroke([add(a, [-24, -4]), add(lerp(a, b, 0.4), [-2, 2]), add(b, [0, -6])], 3, wl.l, { op: 0.4 }); }
    for (const [l, w] of [[[[486, 254], [462, 300], [448, 352]], 10], [[[512, 270], [486, 318], [470, 360]], 9], [[[520, 344], [496, 356], [462, 364]], 8]]) fo(f, l, w, wl); for (const [l, w] of [[[[448, 384], [438, 420], [432, 456]], 10], [[[484, 388], [482, 424], [478, 462]], 11], [[[512, 384], [520, 416], [524, 446]], 9], [[[418, 380], [410, 414], [404, 440]], 8]]) fo(f, l, w, wl, { open: 1 });
    B.rot_(f, 390, 540, 424, 478, { op: 0.6, spots: 26 }); }), [['torso', side([460, 366], [0.3, -1], 110)], ['pelvis', side([460, 366], [-0.3, 1], 110)]]);
  f.bone('torso'); B.patch(f, [470, 300], -0.5, 13, 15, M.linen); B.hole(f, 446, 334, 6); B.mould(f, [430, 322], 11, 9, { k: 0.7 }); B.hole(f, 540, 318, 5);

  leg('n', HN, KN, AN, GN, true);
  // his skirt's front edge lies over the near thigh
  f.bone('pelvis'); { const l = B.hem(f, [[534, 438], [500, 458], [466, 460], [434, 456]], 20, [0, 1]), q = [[526, 398], ...l, [420, 396], [470, 384]]; f.part(q, B.CL(f, wl, { inkW: 0, inkHeavy: 0, cast: true, castOp: 0.6 })); clip(f, q, () => { FL([[424, 390], [452, 396], [446, 480], [424, 480]], wl.d, 0.75); for (const [l2, w] of [[[[484, 388], [482, 424], [478, 466]], 11], [[[512, 384], [520, 416], [524, 450]], 9], [[[452, 394], [450, 430], [448, 462]], 9]]) fo(f, l2, w, wl, { open: 1 }); B.rot_(f, 424, 540, 424, 474, { op: 0.6, spots: 20 }); }); f.line([[526, 398], ...l], 3, INK); B.hole(f, 494, 436, 5.5); }

  f.bone('pelvis'); B.hole(f, 460, 440, 6); { const l = [[404, 366], [436, 382], [482, 384], [520, 370]]; f.stroke(l.map(q => add(q, [-1, 8])), 10, '#0d0a0a', { op: 0.45 }); B.F2.rope(f, l, 9, '#8a7850'); B.F2.rope(f, l.map(q => add(q, [0, 9])), 8, '#7c6b47'); B.knot(f, [506, 384], 6, '#8a7850'); }

  // =========== the hood thrown back, stuffed with moss against the cold
  f.bone('hood'); form(f, [[486, 246], [482, 222], [500, 200], [530, 196], [556, 206], [584, 236], [590, 256], [572, 264], [544, 250], [514, 254]], B.CL(f, pal('#6b5640', { d: '#40332a', dd: '#1e1918', l: '#a08762' }), { inkHeavy: 4 }), () => { const c = pal('#6b5640'); FL([[480, 260], [484, 214], [504, 206], [512, 256]], '#1e1918', 0.5); fo(f, [[498, 212], [526, 236], [576, 254]], 11, pal('#6b5640', { d: '#40332a', dd: '#1e1918', l: '#a08762' })); fo(f, [[490, 232], [514, 246], [540, 248]], 8, pal('#6b5640', { d: '#40332a', dd: '#1e1918', l: '#a08762' })); });
  B.moss(f, [[498, 204], [518, 196], [540, 198], [556, 208]], 9, { hang: 0.25 });

  // =========== the brace of ducks: necks through one loop at the shoulder, bodies down his back
  f.bone('ducks');
  const duck = (T, a, s, P, m) => { const F = q => frame(T, a, s)(q.map(z => [z[0] * m, z[1], z[2]]));   // y runs down the hanging bird
    const wing = '#5a5444';
    for (const x of [-9, 5]) { const l = F([[x + 4, 112], [x + 7, 130], [x + 3, 146]]); f.line(l, 5.4, INK); f.line(l, 2.8, '#a87838'); f.part(F([[x + 1, 144], [x + 9, 143], [x + 14, 160, 1], [x + 6, 156], [x, 164, 1], [x - 5, 155]]), { fill: '#a87838', shadow: '#54391d', shade: 0.4, inkW: 1.4, cast: false, hatch: false }); }
    const nk = W3.rib(F([[2, -2], [-6, 20], [-2, 44], [0, 62]]), [7.4 * s, 7.6 * s, 11 * s, 19 * s], 6);
    form(f, nk.band(0, 1, 1, -1, 10), { fill: P.head, shadow: '#141412', light: '#5f6a50', shade: 0.4, maxShade: 4, inkW: 1.6, inkHeavy: 3, hatch: false }, () => { f.stroke(nk.edge(0.05, 0.8, 0.4, 6), 3, '#7d8a62', { op: 0.6 }); });
    const bd = F([[-10, 46], [10, 46], [27, 62], [34, 88], [30, 116], [18, 138], [6, 150], [-8, 148], [-22, 134], [-32, 108], [-32, 80], [-24, 60]]);
    form(f, bd, { fill: P.body, shadow: P.sh, light: P.lt, shade: 0.3, maxShade: 12, inkW: 1.9, inkHeavy: 3.8, hatch: false }, () => { FL(F([[-14, 44], [8, 44], [16, 60], [-2, 70], [-20, 62]]), P.breast, 0.9); FL(F([[-40, 60], [-20, 60], [-20, 110], [-6, 150], [-40, 150]]), P.sh, 0.6);
      for (let r = 0; r < 8; r++) for (let c = 0; c < 6; c++) { const x = -28 + c * 11 + (r % 2) * 5.5 + rnd(f, -1.5, 1.5), y = 60 + r * 10 + rnd(f, -1.5, 1.5); f.stroke(F([[x - 5, y - 2], [x, y + 3.4], [x + 5, y - 2]]), 1.9 * s, r + c & 1 ? P.sh : P.lt, { op: 0.75 }); } });
    f.line(F([[-12, 50], [0, 55], [12, 50]]), 4.6 * s, INK); f.line(F([[-11, 50], [0, 54.6], [11, 50]]), 2.6 * s, '#d5cfb6');
    // the folded wing: coverts, a dull blue bar edged in white, long primaries to the tail
    f.part(F([[-6, 146], [8, 146], [10, 166, 1], [3, 160], [0, 170, 1], [-4, 160], [-9, 165, 1]]), { fill: '#3e382e', shadow: '#1b1815', light: '#8d8267', shade: 0.3, inkW: 1.5, inkHeavy: 2.6, cast: false, hatch: false });
    for (let i = 4; i >= 0; i--) { const z = i * 3.6; f.part(F([[10 + z * 0.5, 98 - z], [22 - z * 0.2, 100 - z], [23 - i * 3, 130 - i], [15 - i * 2.2, 158 - i * 5, 1], [11 - i, 134]]), { fill: i % 2 ? wing : '#4a4538', shadow: '#211e19', light: '#8d8267', shade: 0.35, inkW: 1.3, inkHeavy: 2.2, cast: false, hatch: false }); }
    form(f, F([[8, 58], [24, 62], [34, 82], [32, 104], [20, 112], [8, 100], [4, 78]]), { fill: wing, shadow: '#2a261f', light: '#9a8f72', shade: 0.3, maxShade: 6, inkW: 1.7, inkHeavy: 3, hatch: false }, () => { for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) f.stroke(F([[5 + c * 8 + (r % 2) * 4 - 4, 66 + r * 9], [9 + c * 8 + (r % 2) * 4 - 4, 71 + r * 9], [13 + c * 8 + (r % 2) * 4 - 4, 66 + r * 9]]), 1.7 * s, r % 2 ? '#211e19' : '#a89c7c', { op: 0.8 }); }); f.stroke(F([[9, 101], [20, 107], [31, 100]]), 7 * s, '#35454c'); f.stroke(F([[8, 97], [20, 102], [32, 95]]), 2 * s, '#d5cfb6'); f.stroke(F([[10, 106], [20, 112], [30, 105]]), 2 * s, '#d5cfb6');
    // the head lolling over the loop
    const F0 = F, Fh = q => F0(q.map(z => { const r = rot([z[0], z[1]], P.bend); return [r[0] + 4, r[1] + 2, z[2] || 0]; })); { const F = Fh; const hd = [[-4, -10], [4, -13], [14, -9], [18, -1], [14, 7], [5, 9], [-4, 5]]; form(f, F(hd), { fill: P.head, shadow: '#141412', light: '#6d7a55', shade: 0.35, maxShade: 5, inkW: 1.6, inkHeavy: 3, hatch: false }, () => FL(F([[2, -10], [12, -6], [12, 0], [4, -2]]), '#7d8a62', 0.6)); f.part(F([[15, -5], [27, -1], [38, 6], [40, 11], [34, 12], [22, 7], [14, 5]]), { fill: '#85744a', shadow: '#463a26', light: '#b8a672', shade: 0.4, inkW: 1.5, inkHeavy: 2.4, cast: false, hatch: false }); f.line(F([[17, 3], [28, 5], [38, 11]]), 1.2, INK, { op: 0.8 }); f.line(F([[7, -4], [11, -2]]), 2.2 * s, INK); } };
  duck([462, 262], 0.36, 0.94, { bend: 1.25, head: '#4a4030', body: '#7d6a4a', sh: '#3b3023', lt: '#b59f74', breast: '#6b5338' }, -1);
  duck([496, 244], 0.12, 1.02, { bend: 0.9, head: '#2c3829', body: '#8b8570', sh: '#474337', lt: '#c4bda2', breast: '#5a3a2a' }, -1);
  { const l = [[456, 262], [476, 250], [506, 234], [536, 226], [560, 238]]; B.cord(f, l, 4, '#8a7850'); B.cord(f, [[460, 266], [484, 254], [512, 238]], 4, '#8a7850'); B.knot(f, [506, 238], 5.5, '#8a7850'); }

  // =========== the belt's burden: a carved duck with half its paint; a bag of slingstones
  f.bone('pouch'); { const c = [412, 402]; B.cord(f, [[414, 374], [414, 388]], 3.4); form(f, [[396, 390], [414, 384], [430, 390], [436, 412], [426, 432], [406, 434], [392, 416]], B.LE(f, M.leather, { inkHeavy: 3.8 }), () => { FL([[388, 386], [404, 386], [402, 440], [388, 440]], M.leather.dd, 0.55); for (const v of [[[414, 388], [408, 404], [410, 428]], [[420, 390], [424, 406], [420, 426]]]) fo(f, v, 6, M.leather); }); for (const [x, y, r] of [[402, 388, 6.5], [413, 384, 7], [424, 388, 6]]) f.part(B.wob(f, ell([x, y], r, r * 0.8, 0.2, 8), 1.6), { fill: '#85806f', shadow: '#45433c', light: '#c2bca6', shade: 0.4, inkW: 1.4, inkHeavy: 2.4, cast: false, hatch: false }); f.stroke([[426, 392], [446, 414], [440, 446], [448, 470]], 4.4, '#5c412c'); f.line([[426, 392], [446, 414], [440, 446], [448, 470]], 1, INK, { op: 0.6 }); }
  f.bone('decoy'); { const c = [520, 450], F = frame(c, 0.14, 1.08); B.cord(f, [[508, 388], [514, 414], F([[-4, -15]])[0]], 3); form(f, F([[-40, -6], [-46, -16, 1], [-32, -14], [-10, -18], [14, -16], [28, -6], [32, 6], [22, 16], [-8, 20], [-30, 12]]), { fill: '#85704c', shadow: '#43351f', light: '#bba573', shade: 0.36, maxShade: 9, inkW: 1.8, inkHeavy: 3.6, hatch: false }, () => { FL(F([[14, -20], [36, -10], [36, 20], [16, 18], [10, 0]]), '#4d2f22', 0.8); FL(F([[-44, -18], [-12, -20], [-4, -4], [-20, 2], [-40, -2]]), '#3f4230', 0.75); FL(F([[-8, -2], [10, -4], [8, 12], [-14, 12], [-24, 4]]), '#a9a184', 0.55); for (let i = 0; i < 16; i++) { const p = [rnd(f, -40, 28), rnd(f, -14, 16)]; f.stroke(F([p, add(p, [7, 1]), add(p, [15, 0])]), 1.5, i % 2 ? '#2f2416' : '#c9b584', { op: 0.65 }); } f.line(F([[-20, 14], [-6, 2], [2, 4], [12, -8]]), 2, INK, { op: 0.85 }); });
    form(f, F([[14, -12], [14, -30], [22, -42], [34, -42], [42, -34], [40, -24], [32, -16], [30, -6], [20, -4]]), { fill: '#3e4a37', shadow: '#1c2119', light: '#7c8a64', shade: 0.35, maxShade: 6, inkW: 1.7, inkHeavy: 3.2, hatch: false }, () => { FL(F([[12, -14], [34, -14], [34, -8], [12, -8]]), '#b5ab8c', 0.9); FL(F([[24, -40], [30, -41], [28, -30], [20, -26]]), '#85704c', 0.9); }); f.part(F([[40, -36], [52, -33], [60, -28], [56, -24], [40, -25]]), { fill: '#a08a4c', shadow: '#54452a', light: '#d0bb7c', shade: 0.4, inkW: 1.5, inkHeavy: 2.4, cast: false, hatch: false }); f.flat(F(ell([33, -34], 2.4, 2.4, 0, 7)), '#12100d'); }

  // =========== the head: narrow, all nose and beard, his hair and the reeds in it one mat; the whistle has not left his lips in years
  f.bone('head');
  B.flesh(f, W3.rib([[548, 246], [566, 226], [592, 198]], [19, 17, 18], 7), sk, () => { for (const l of [[[566, 206], [576, 224], [566, 244]], [[580, 204], [588, 220], [580, 236]]]) f.stroke(l, 4, sk.dd, { op: 0.65 }); });
  const HC = [616, 158], HA = 0.2, H = 112, hF = frame(HC, HA, H), hr = { c: '#4d4030', d: '#2c251d', dd: '#161310', l: '#8c7a58' };
  { // the mat behind
    for (const [a, l, dx, w] of [[[-0.36, -0.1], 74, -26, 17], [[-0.3, 0.12], 70, -14, 16], [[-0.42, -0.26], 62, -30, 14], [[-0.2, 0.22], 58, -6, 13]]) { const p = hF([a])[0]; F3.lock(f, [p, add(p, [dx * 0.7, l * 0.3]), add(p, [dx, l * 0.68]), add(p, [dx * 0.8, l])], w, hr, { inkW: 1.5, ph: l }); } }
  F2.head(f, hF, sk, { gaunt: 1, old: 0.9, lid: 0.55, eye: '#c5c0a4', pupil: '#17130f', mouth: 'shut', ear: true, browCol: '#3b3024', browW: 5, lip: '#6d4c3e', out: { bridge: [0.46, 0.02], tip: [0.585, 0.15], under: [0.5, 0.19], sept: [0.4, 0.2], jaw: [0.18, 0.48], fore: [0.28, -0.42] } });
  { // beard: two dozen short locks from the ear round the jaw, longer at the chin, stained
    for (const [a, b, l, w] of [[-0.03, 0.2, 26, 10], [0.0, 0.3, 30, 11], [0.05, 0.38, 36, 12], [0.12, 0.43, 44, 13], [0.2, 0.46, 52, 14], [0.27, 0.46, 58, 14], [0.33, 0.43, 52, 13], [0.38, 0.4, 40, 11], [0.1, 0.32, 30, 10], [0.18, 0.37, 34, 11], [0.27, 0.38, 36, 11], [0.35, 0.36, 26, 9]]) { const p = hF([[a, b]])[0]; F3.lock(f, [p, add(p, [2 + l * 0.05, l * 0.45]), add(p, [-4 + rnd(f, -4, 8), l])], w, hr, { inkW: 1.3, ph: a * 20 }); }
    for (const [a, b, c] of [[[0.4, 0.2], [0.34, 0.23], [0.26, 0.33]], [[0.42, 0.22], [0.38, 0.25], [0.33, 0.34]]]) F3.lock(f, hF([a, b, c]), 9, hr, { inkW: 1.2 }); }
  { // the crown of hair, moss and reed-ends in it
    const c = [[0.36, -0.26], [0.3, -0.44], [0.12, -0.6], [-0.14, -0.62], [-0.38, -0.5], [-0.54, -0.24], [-0.54, 0.06], [-0.42, 0.2], [-0.24, 0.16], [-0.2, -0.04], [-0.06, -0.2], [0.14, -0.32]]; form(f, hF(c), { fill: hr.c, shadow: hr.d, light: hr.l, shade: 0.3, maxShade: 9, inkW: 1.8, inkHeavy: 3.8, hatch: false }, () => { FL(hF([[-0.6, -0.5], [-0.34, -0.5], [-0.3, 0.2], [-0.6, 0.2]]), hr.dd, 0.5); for (let i = 0; i < 26; i++) { const t = i / 25, a = [0.3 - t * 0.5, -0.36 - Math.sin(t * 3) * 0.2], b = [-0.1 - t * 0.4, -0.3 + t * 0.44]; f.stroke(hF([a, add(lerp(a, b, 0.5), [-0.04, -0.06]), b]), 3, i % 3 ? hr.dd : hr.l, { op: i % 3 ? 0.7 : 0.6 }); } for (let i = 0; i < 30; i++) { const t = f.r(), r = rnd(f, 0.36, 0.6), a0 = 2.6 + t * 2.2, P2 = d => [Math.cos(a0 + d) * r * 0.95 - 0.1, Math.sin(a0 + d) * r - 0.04]; f.stroke(hF([P2(0), P2(-0.25), P2(-0.5)]), 3.2, i % 3 ? hr.dd : hr.l, { op: 0.6 }); } });
    for (const [a, l, w] of [[[0.3, -0.38], 34, 10], [[0.2, -0.42], 40, 11], [[-0.02, -0.26], 44, 12], [[-0.12, -0.14], 48, 12]]) { const p = hF([a])[0]; F3.lock(f, [p, add(p, [3, l * 0.4]), add(p, [-5, l])], w, hr, { inkW: 1.3 }); }
    for (const [x, y, a, l] of [[-0.3, -0.48, 3.5, 58], [-0.44, -0.28, 2.95, 66], [-0.1, -0.56, 3.95, 44], [-0.46, -0.06, 2.6, 52]]) { const p = hF([[x, y]])[0], q = add(p, rot([l, 0], a)), m = add(lerp(p, q, 0.5), [0, -4]); f.line([p, m, q], 5.4, INK); f.line([p, m, q], 3, '#a69a62'); f.line([p, m, q].map(z => add(z, [0, 1])), 1, '#5c5432'); if (l > 50) { const e = add(q, [-l * 0.16, l * 0.42]), n = lerp(p, q, 0.62), g = add(n, [-l * 0.34, l * 0.3]); f.line([q, add(q, [-5, 6]), e], 4.6, INK); f.line([q, add(q, [-5, 6]), e], 2.4, '#8d8250'); f.flat([n, add(n, [-l * 0.2, -3]), [...g, 1], add(n, [-l * 0.16, 5])], '#8d8a50', { stroke: INK, sw: 1.3 }); } }
    B.moss(f, hF([[-0.34, -0.54], [-0.16, -0.64], [0.02, -0.6]]), 7); }
  { // the whistle, on its thong
    const a = hF([[0.36, 0.268]])[0], b = hF([[0.76, 0.35]])[0], F = frame(a, Math.atan2(b[1] - a[1], b[0] - a[0]), 1), L = E.len(sub(b, a)); B.cord(f, [[556, 238], [606, 262], [636, 232], F([[L * 0.7, 3]])[0]], 2.2, '#8a7850'); form(f, F([[-2, -4.6], [L - 6, -5.6], [L, -4, 1], [L, 5, 1], [L - 6, 5.6], [-2, 4.6]]), { fill: '#b3a56c', shadow: '#6a5f3a', light: '#e2d7a2', shade: 0.4, maxShade: 3, inkW: 1.6, inkHeavy: 2.8, hatch: false }, () => { for (const x of [L * 0.44, L * 0.86]) f.line(F([[x, -6], [x + 1.4, 0], [x, 6]]), 2.6, '#6a5f3a'); }); f.flat(F([[L * 0.56, -5.4, 1], [L * 0.7, -5.4, 1], [L * 0.66, -0.6], [L * 0.58, -0.6]]), '#15110d'); f.stroke(hF([[0.33, 0.295], [0.38, 0.29], [0.42, 0.3]]), 3.4, '#6d4c3e'); }

  // =========== the net pole and the clap-net furled on it
  f.bone('netpole');
  { const R = W3.rib([P0, pole(700), pole(330), P1], [9, 9, 8.4, 7], 10), b = R.band(0, 1, 1, -1, 40); form(f, b, { fill: '#79674a', shadow: '#3f3325', light: '#b29b6c', shade: 0.4, maxShade: 5, inkW: 1.9, inkHeavy: 3.6, hatch: false }, () => { for (let i = 0; i < 60; i++) { const u = f.r(), v = rnd(f, -0.85, 0.85); f.stroke([R.on(u, v), R.on(u + 0.02, v + 0.1), R.on(u + 0.05, v)], 1.7, i % 3 ? '#33291d' : '#cdb682', { op: 0.65 }); } FL(R.band(0, 0.12, 1.2, -1.2), '#231b15', 0.75); FL(R.band(0.12, 0.18, 1.2, -0.2), '#231b15', 0.5); for (const u of [0.66, 0.76]) f.stroke(R.edge(u, u + 0.07, 0.4, 4), 3.6, '#cdb682', { op: 0.6 }); }); B.caked(f, R.on(0.16, 0), P0, 9, 0, { n: 22, max: GY - 2 }); B.moss(f, [R.on(0.2, 1), R.on(0.24, 1.05), R.on(0.29, 1)], 6, { hang: 0.5 }); B.F2.rope(f, [R.on(0.44, 1.1), R.on(0.445, 0), R.on(0.44, -1.1)], 6, '#8a7850'); B.F2.rope(f, [R.on(0.452, 1.1), R.on(0.457, 0), R.on(0.452, -1.1)], 6, '#7c6b47');
    // the net: a long fall of mesh gathered between two hazel bows, slack at the foot, tied in three places
    const F = frame(pole(212), pa + Math.PI / 2, 1);   // y: down the pole, x: ahead of him
    const nt = [[-2, -168], [14, -176], [34, -150], [44, -112], [60, -74], [74, -34], [80, 8], [72, 44], [56, 66], [38, 52], [24, 14], [12, -12], [2, -8], [-12, -30], [-20, -78], [-16, -130]];
    form(f, F(nt), { fill: '#574f3a', shadow: '#2b271d', light: '#8b8160', shade: 0.24, maxShade: 14, inkW: 1.7, inkHeavy: 3.2, hatch: false, texOp: 0 }, () => { const n2 = pal('#6c634a', { d: '#383224', dd: '#1a1712', l: '#a99e78' }); FL(F([[-30, -170], [-4, -160], [-4, -80], [6, -10], [-30, 0]]), n2.dd, 0.5);
      for (const [l, w] of [[[[6, -160], [10, -100], [22, -20]], 14], [[[18, -160], [30, -96], [44, 0]], 15], [[[-4, -140], [-8, -80], [0, -20]], 11]]) fo(f, F(l), w, n2);
      for (let i = -3; i < 27; i++) for (const s of [1, -1]) { const y = -180 + i * 10.4, l = Array.from({ length: 6 }, (_, k) => { const x = -26 + k * 18; return [x + 3 * Math.sin(y * 0.09 + k), y + s * k * 9 + (s < 0 ? 46 : 0) + 3.4 * Math.sin(k * 1.9 + i)]; }); f.line(F(l), 1.5, i % 2 ? '#a99e78' : '#15120e', { op: 0.62 }); } });
    for (const [x0, bow, d] of [[-13, -9, true], [15, 26, false]]) { const l = F([[x0 * 0.4, -190], [x0 + bow * 0.5, -140], [x0 + bow, -80], [x0 + bow * 0.8, -24], [x0 * 0.5, 20]]); f.line(l, 10.4, INK); f.line(l, 7, d ? '#5f5036' : '#8a744c'); f.line(l.map(q => add(q, [1.6, -1.2])), 2, '#c7b07c', { op: 0.8 }); for (const t of [1, 2, 3]) { const p = l[t]; f.line([add(p, [-5, 1]), add(p, [5, -1])], 2, '#33291d', { op: 0.8 }); } }
    for (const [x, y, a] of [[62, -70, 0.5], [73, -28, 0.1], [40, -108, 0.3], [78, 14, -0.1], [68, 50, -0.6]]) { const q = F([[x, y]])[0]; form(f, B.wob(f, ell(q, 10, 7, a + 1.4, 10), 1.5), { fill: '#a4875a', shadow: '#5b4428', light: '#d4ba86', shade: 0.4, maxShade: 4, inkW: 1.6, inkHeavy: 2.8, hatch: false }, () => { for (let i = 0; i < 4; i++) f.flat(ell(add(q, [rnd(f, -6, 6), rnd(f, -5, 5)]), 1.5, 1, 0, 5), '#4b3822'); }); }
    for (const [y, x0, x1] of [[-150, -18, 34], [-84, -26, 48], [-6, -12, 44]]) { B.F2.rope(f, F([[x0, y - 4], [(x0 + x1) / 2, y + 6], [x1, y - 2]]), 6.6, '#9a865a'); } B.knot(f, F([[20, -78]])[0], 5.5, '#9a865a');
    B.F2.rope(f, F([[44, 20], [54, 44], [44, 74], [50, 104]]), 4, '#8a7850', { fray: true }); { const q = F([[14, -170]])[0]; f.stroke([q, add(q, [16, 8]), add(q, [30, 4])], 5, '#c7bfa2'); f.line([q, add(q, [16, 8]), add(q, [30, 4])], 1, INK, { op: 0.7 }); } }

  // =========== the hands on it, then the near arm over all
  f.bone('hand_f'); H5.re(f, () => B.grasp(f, CF, pa, WF, 40, skF, { ts: 1 }), () => H5.around(f, CF, pa, WF, 38, skF, { E: EF, bar: 8 }));
  { f.bone('forearm_n'); const R = W3.rib([lerp(EN, WN, -0.08), lerp(EN, WN, 0.3), lerp(EN, WN, 0.68), lerp(EN, WN, 1.16)], [18, 20, 14, 11.5], 8); B.flesh(f, R, sk, () => { for (const v of [-0.42, 0.0, 0.36]) f.stroke([R.on(0.34, v), R.on(0.66, v), R.on(1, v * 0.8)], 2.4, sk.dd, { op: 0.6 }); for (const u of [0.72, 0.8]) f.line([R.on(u, -0.7), R.on(u + 0.02, 0), R.on(u, 0.6)], 1.5, sk.dd, { op: 0.6 }); F3.marbling(f, R.on(0.4, 0.2), -0.2, 22, '#4f5a30', 1.8); }); B.blister(f, R.on(0.46, -0.6), 5.4, sk); B.blister(f, R.on(0.56, -0.2), 3.8, sk);
    F3.sleeve(f, SN, EN, lerp(EN, WN, 0.2), [70, 62, 54, 50, 50], wl, ['upperarm_n', 'forearm_n'], { full: 0.6 });
    f.bone('forearm_n'); const a = lerp(EN, WN, 0.2), fr = lp(EN, WN, 0.2, 24), to = lp(EN, WN, 0.2, -24); B.threads(f, [[a[0] + 2, a[1] + 18, 16], [a[0] - 6, a[1] + 22, 12]], wl.l); void fr; void to; }
  f.bone('hand_n'); B.grasp(f, CN, pa, WN, 43, sk, { ts: 1 });
  f.bone('upperarm_n'); B.patch(f, lp(SN, EN, 0.9, 6), 0.95, 12, 13, M.linen);
  return W3.tidy(f);
}
module.exports = { build: stiltFowler, heroes: [{ key: 'stilt_fowler', name: 'Stilt-Fowler', tier: 'large', w: 900, h: 1100, flip: true, build: stiltFowler }] };
