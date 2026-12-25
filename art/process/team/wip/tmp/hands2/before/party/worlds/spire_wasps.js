// World X, the Spire Wasps, redrawn 2026-12-23. "A cloud of stings." Six wasps, each a real one: head hung upright on a thread of a neck,
// humped chest of locked plates, a waist you could cut with a hair, then the striped rings lapped one over the next down to the sting.
// Two dive with the tail curled under; one is carrying home meat it has cut (a finger, the ring still on it), one
// trails a strip of a pilgrim's cloak; one banks and shows its back. No two at the same angle. The strike has singed two of them.
// Bones as before: swarm > wasp_1..6 > wing_1..6. Drawn facing right.
'use strict';
const H = require('./kit_hiveA');
const { E, INK, T, F3, fr, rnd, kk, clipDraw } = H;
const { add, sub, mul, lerp, rot, mix, ell, norm } = E;

// a wasp, side on. fr: x toward its head, y toward its belly, 100 long. Exported: the Hive Queen is built from the same plan
function thorax(K, F, t, g, o = {}) {
  const f = K.f, M = [F.m([[-14, -1], [-4, -3], [8, -3], [13, 0]], [11, 15.5, 14, 10])], P = (q, m, tt, x) => K.shell(F(q), m, tt, x);
  P([[17, -3], [15, -11], [7, -17], [-3, -18.6], [-11, -17], [-16, -12], [-20.5, -5], [-21.5, 2], [-17, 8], [-8, 12.5], [2, 14.6], [10, 13], [16, 6]], M, o.base || T.chitF, { ih: 3.6 });
  // back slope to the waist, the side plate, the collar, the shield, the little shield: each its own plate, its own light
  P([[-11, -15.6], [-16, -11.4], [-20.4, -5], [-21.3, 2], [-17, 7], [-12.4, 4], [-10.6, -5]], [F.e(-15, -4, 7, 11.5, 0.3)], t);
  P([[5.4, -2], [1, -7.4], [-5, -9.4], [-9.6, -5.4], [-11.6, 3], [-8, 10.8], [1.6, 13.4], [8.6, 11.6], [8.6, 5]], [F.e(-1.4, 2.4, 11, 11.6, 0.2)], t, { after: () => { f.flat(F([[-1, -4], [4, -2], [5, 3], [0, 4], [-4, 0]]), g[2], { op: 0.95 }); f.stroke(F([[-0.4, -3], [3, -1.6]]), 1.2 * F.s, g[0], { op: 0.8 }); f.stroke(F([[-9.4, 3], [-4, 6.4], [1, 12]]), 1.3 * F.s, t[4]); f.stroke(F([[-6, 9], [0, 10.6], [6, 9]]), 1.1 * F.s, '#8d86ac', { op: 0.5 }); } });
  P([[-4.6, -18.6], [-10.6, -17.2], [-13, -13], [-10.6, -10.4], [-5.6, -11.2], [-3.8, -14.6]], [F.e(-8, -14, 5.4, 4.4, 0.3, o.sc ? 3 : 5)], o.sc || g);
  P([[8, -16.8], [2, -18.8], [-5, -18.8], [-6, -13.4], [-3.6, -9], [2.4, -8], [6.6, -12]], [F.e(1, -11, 9, 9, 0)], t, { after: () => { f.stroke(F([[4, -17.6], [0, -14], [-4.6, -12.4]]), 0.9 * F.s, t[4]); f.stroke(F([[5, -15.6], [0, -17], [-4, -16.8]]), 1.5 * F.s, '#f6f3ff', { op: 0.7 }); } });
  P([[16.6, -3.4], [14.6, -11], [8, -16.6], [5.6, -12.2], [1.4, -8.2], [5.6, -2], [9, 5.4], [13.4, 7.6], [16, 4]], [F.m([[9, -14], [10, -6], [12.4, 4]], [5.4, 7.6, 5])], t, { after: () => { const q = [[8, -17.4], [5.2, -12.4], [1, -8.2], [5.4, -2], [8, -4.6], [5.4, -8], [8.4, -11.6], [10.6, -15.4]]; K.tones(F(q), [F.m([[9, -14], [10, -6], [12.4, 4]], [5.4, 7.6, 5])], g); f.line(F(q.slice(3)), 0.5 * F.s, INK, { op: 0.8 }); } });
  if (o.hair !== 0) { K.fringe(F([[15, -10], [7, -17], [-3, -18.8], [-11, -17], [-17, -10]]), { len: (o.hair || 3.2) * F.s, abs: 1, side: -(o.hs || 1), gap: 4.4 }); K.fringe(F([[-10, 11.6], [0, 14.6], [10, 13]]), { len: (o.hair || 3.2) * 0.8 * F.s, abs: 1, side: (o.hs || 1), gap: 5 }); }
}
function head(K, F, t, g, o = {}) {
  const f = K.f, P = (q, m, tt, x) => K.shell(F(q), m, tt, x), s = F.s;
  if (o.farFeeler !== false) { f.bone(o.bf || o.bone); H.feeler(K, F((o.ant || [[6, -6], [14, -15], [23, -18], [33, -13], [40, -4]]).map(p => [p[0] - 1, p[1] - 3])), 3.4 * s, { t: T.chitF, n: o.an || 9 }); f.bone(o.bone); }
  // jaws: a bent toothed blade each side, the far one behind
  const jaw = (dx, tt, op) => P([[1 + dx, 9.4], [5 + dx, 9.6], [8.4 + dx + op, 13], [8.8 + dx + op, 17.4], [6.6 + dx + op, 20.4, 1], [6.2 + dx + op, 17.8], [4.6 + dx + op, 18.4, 1], [4.4 + dx + op, 16], [2.6 + dx, 14.6]], [F.m([[3 + dx, 9], [6 + dx + op, 14], [6.4 + dx + op, 20]], [2.6, 2.4, 1.2])], tt, { iw: 1.3, ih: 2.4, o: { hatch: 0 } });
  if (o.bjf) f.bone(o.bjf); jaw(2.6, T.horn.map(c => mix(c, '#14121a', 0.35)), o.open || 0); f.bone(o.bone);
  P([[-5.4, -9], [-1, -13.4], [4.4, -13], [8.4, -7.6], [9.8, -0.6], [9.6, 6.6], [6.8, 12.4], [2, 14], [-3, 11.6], [-6, 6], [-7, -1.6]], [F.e(1.4, 0, 8.4, 14, 0, 9)], t, { ih: 3.6 });
  H.eye(K, F([[-1.6, -9.6], [2.2, -10.6], [5.4, -7.6], [5.6, -3.8], [3.6, -1.4], [5.2, 2.2], [5, 6.4], [2.4, 8.4], [-1, 6.6], [-2.8, 1], [-3, -5]]), [F.e(1.2, -1.4, 5.2, 10.6, 0.05, 6)], F, { ha: 0.3 });
  // the face: a green plate from the feelers to the jaws, seen edge on, and the mark between the eyes
  P([[6.6, 2.6], [9.6, 1.6], [10.2, 6], [8.6, 11], [5.4, 12.6], [4.6, 9.8], [6, 6.4]], [F.e(8, 7, 3.4, 6, 0.1, 3.4)], g, { iw: 1.3, ih: 2.2, o: { hatch: 0 } });
  f.flat(F([[6, -9.6], [8, -6.6], [9.2, -2], [7.2, -2.4], [6.6, -5.6]]), g[1], { stroke: INK, sw: 0.32 * s }); f.stroke(F([[-4.4, 7.4], [-1.4, 10.8], [2.4, 12.4]]), 1.3 * s, g[1], { op: 0.9 }); f.stroke(F([[-3.6, -10], [0, -12.4], [4, -12]]), 1.1 * s, '#f6f3ff', { op: 0.7 });
  if (o.bjn) f.bone(o.bjn); jaw(0, T.horn, o.open || 0); f.bone(o.bone);
  if (o.ban) f.bone(o.ban); H.feeler(K, F(o.ant || [[6, -6], [14, -15], [23, -18], [33, -13], [40, -4]]), 3.9 * s, { t, n: o.an || 9 }); f.bone(o.bone);
}
const LEG = [[[9, 9], [13, 14.6], [25, 19], [20, 31], [25, 43]], [[0, 11], [1, 17], [13, 27], [4, 42], [9, 57]], [[-9, 9], [-12.6, 15], [-3, 29], [-20, 44], [-30, 59]]];

function sideWasp(K, c, a, s, bn, wn, o = {}) {
  const f = K.f, F = fr(c, a, s), far = o.far, t = far ? T.chitF : T.chit, g = far ? T.venF : T.ven, wr = F.one([-1, -11]), wa = a + (o.wa ?? -2.2), Ln = o.legs || LEG;
  f.bone(wn); H.wing(K, F.one([1, -12]), wa + 0.42, 58 * s, -1, { hind: true, far: true }); H.wing(K, F.one([2, -13]), wa + 0.2, 76 * s, -1, { far: true, k: 2, tears: o.tf });
  f.bone(bn);
  Ln.forEach((J, i) => H.leg(K, F(J.map((p, j) => [p[0] + (j ? 4.5 : 2) + (j > 2 ? i * 1.4 : 0), p[1] - 2 - (j > 2 ? 3.4 : 0)])), 4.8 * s, { t: T.chitF, tt: T.venF, hair: 2.6, joints: 4, spurs: 0 }));
  const cur = o.sting ? [[-19, 1], [-26, 2], [-38, 6], [-48, 16], [-51, 30], [-45, 43]] : [[-19, 1], [-26, 2.6], [-38, 6 + (o.sag || 0) * 0.3], [-51, 10 + (o.sag || 0) * 0.6], [-63, 15 + (o.sag || 0)], [-72, 20 + (o.sag || 0) * 1.3]], sw = o.swell || 1;
  const R = F3.rib(F(cur), [2.6, 7.6 * (sw * 0.4 + 0.6), 14.4 * sw, 15 * sw, 9.6 * (sw * 0.5 + 0.5), 2.4].map(v => v * s), 10);
  const tip = R.at(1), e = tip.d; f.flat([add(tip.p, mul(tip.n, 1.7 * s)), add(tip.p, add(mul(e, 7 * s), mul(tip.n, 0.8 * s))), [...add(tip.p, add(mul(e, 16 * s), mul(tip.n, 1.4 * s))), 1], add(tip.p, add(mul(e, 7 * s), mul(tip.n, -1 * s))), add(tip.p, mul(tip.n, -1.7 * s))], '#1a141c', { stroke: INK, sw: 1.2 * K.lw }); f.stroke([tip.p, add(tip.p, mul(e, 11 * s))], 0.9 * s, '#b9a8a0', { op: 0.8 });
  if (o.sting) H.venom(K, add(tip.p, add(mul(e, 16 * s), mul(tip.n, 1.4 * s))), 2.6 * s, 3 * s);
  H.lapped(K, R, [0, 0.27, 0.48, 0.66, 0.81, 0.92, 1], { dv: -1, t, st: far ? T.chitF : T.chitF, band: () => g, hair: 3.4, bellySpot: g, pits: 14 });
  if (o.burn) { const k = R.on(0.36, -0.3); clipDraw(f, R.band(0, 1, 0.96, -0.98, 24), () => K.burn(k, Math.atan2(R.at(0.5).d[1], R.at(0.5).d[0]) + 0.2, 34 * s, 1.25 * s, 2)); }
  thorax(K, F, t, g); Ln.forEach((J, i) => { if (o.lost === i) { const q = F(J); H.len_(K, q[0], q[1], [2.6, 3, 2.7, 2.2, 1.8].map(v => v * s), t); H.len_(K, q[1], lerp(q[1], q[2], 0.55), [1.7, 2.4, 2.5, 2.2, 1.9].map(v => v * s), t); f.flat(ell(lerp(q[1], q[2], 0.57), 1.7 * s, 1.4 * s, 0, 7), '#4a5a2a', { stroke: INK, sw: K.lw }); return; } H.leg(K, F(J), 5.8 * s, { t, kt: g, tt: g, ft: t, hair: 2.8, joints: 5 }); });
  if (o.load) o.load(F);
  H.len_(K, F.one([15, 0]), F.one([19.4, 0.6]), [3, 2.7, 2.6, 2.8, 3].map(v => v * s), T.chitF);   // the neck
  head(K, fr(F.one([24.4, 0.6]), a + (o.ha || 0), s), t, g, { ant: o.ant, open: o.open, bone: bn });
  f.bone(wn); H.wing(K, wr, wa - 0.24, 56 * s, -1, { hind: true, k: 1, tears: o.th, op: 0.72 }); H.wing(K, F.one([0, -12]), wa, 80 * s, -1, { tears: o.tn, singe: o.singe, k: o.k, op: 0.72 });
  f.bone(bn); K.shell(F(ell([-0.6, -11.6], 3.2, 2.2, 0.3, 10)), [F.e(-0.6, -11.6, 3.3, 2.4)], g, { iw: 1.2, ih: 2, o: { hatch: 0 } });   // the cap over the wing's root
}
// a wasp banking: its back to us, the four wings spread
function backWasp(K, c, a, s, bn, wn) {
  const f = K.f, F = fr(c, a, s), t = T.chit, g = T.ven, P = (q, m, tt, x) => K.shell(F(q), m, tt, x);
  for (const m of [-1, 1]) { const G = fr(c, a, s, 1, m); f.bone(bn); for (const J of [[[9, 6], [12, 9], [22, 15], [30, 11], [38, 14]], [[2, 8], [2, 12], [6, 25], [-4, 33], [-9, 41]], [[-8, 7], [-11, 11], [-18, 22], [-33, 25], [-43, 32]]]) H.leg(K, G(J), 4.8 * s, { t: T.chitF, tt: T.venF, hair: 2.6, joints: 4, spurs: 0 });
    f.bone(wn); H.wing(K, G.one([-5, 7]), a + m * 1.98, 56 * s, m, { hind: true, k: 1, far: m > 0 }); H.wing(K, G.one([1, 8]), a + m * 1.42, 78 * s, m, { k: m > 0 ? 3 : 0, far: m > 0, tears: m < 0 ? [[0.55, 0.12], [0.8, 0.07]] : [] }); }
  f.bone(bn); const R = F3.rib(F([[-18, 0], [-25, 1], [-37, 3], [-50, 7], [-61, 12], [-69, 17]]), [2.4, 8, 14, 14.4, 9, 2.4].map(v => v * s), 10), tp = R.at(1); f.flat([add(tp.p, mul(tp.n, 1.6 * s)), [...add(tp.p, mul(tp.d, 14 * s)), 1], add(tp.p, mul(tp.n, -1.6 * s))], '#1a141c', { stroke: INK, sw: K.lw });
  H.lapped(K, R, [0, 0.27, 0.48, 0.66, 0.81, 0.92, 1], { dv: -1, wrap: -1.15, bow: 0.5, t, band: () => g, hair: 3, pits: 12, deco: (i, D, w) => { if (i < 4) f.stroke([D(0.27 * i + 0.06, 0), D(0.27 * i + 0.1, 0)], 0.1, t[4], { op: 0.01 }); } });
  P([[15, -5], [16, 0], [15, 5], [10, 11], [2, 13], [-7, 12], [-14, 8], [-18, 3], [-18, -3], [-14, -8], [-7, -12], [2, -13], [10, -11]], [F.m([[-13, 0], [-3, 0], [9, 0]], [7, 13, 11])], t, { ih: 3.4, after: () => { for (const y of [-1, 1]) { f.stroke(F([[7, y * 3.4], [0, y * 4], [-6, y * 3]]), 0.9 * s, t[4]); } f.stroke(F([[-6, -10], [-7.4, 0], [-6, 10]]), 1.2 * s, t[4]); K.tones(F([[-7.6, -6], [-6.8, 0], [-7.6, 6], [-11.6, 4.6], [-12.4, 0], [-11.6, -4.6]]), [F.e(-9.6, 0, 4, 7)], g); f.line(F([[-7.6, -6], [-11.6, -4.6], [-12.4, 0], [-11.6, 4.6], [-7.6, 6]]), 0.4 * s, INK); K.tones(F([[16, -5], [11, -11], [8.6, -9.6], [11.4, -4], [12, 0], [11.4, 4], [8.6, 9.6], [11, 11], [16, 5]]), [F.e(9, 0, 8, 12)], g); f.line(F([[8.6, -9.6], [11.4, -4], [12, 0], [11.4, 4], [8.6, 9.6]]), 0.5 * s, INK); f.stroke(F([[4, -8], [-2, -9]]), 1.6 * s, '#fff', { op: 0.6 }); } });
  K.fringe(F([[13, -9], [2, -13.2], [-8, -12], [-16, -6]]), { len: 3 * s, abs: 1, gap: 4 }); K.fringe(F([[13, 9], [2, 13.2], [-8, 12], [-16, 6]]), { len: 3 * s, abs: 1, side: -1, gap: 4 });
  for (const m of [-1, 1]) { const G = fr(c, a, s, 1, m); H.feeler(K, G([[23, 2], [30, 6], [37, 12], [42, 21], [42, 30]]), 3.6 * s, { t }); }
  P([[17, -8], [20, -11.4], [24.4, -8], [26.4, -2.6], [26.4, 2.6], [24.4, 8], [20, 11.4], [17, 8], [16, 0]], [F.e(20, 0, 7, 12, 0, 6)], t, { after: () => { f.stroke(F([[24, -3], [25.4, 0], [24, 3]]), 1.8 * s, g[1]); } });
  for (const m of [-1, 1]) { const G = fr(c, a, s, 1, m); H.eye(K, G([[18, 7.4], [20.6, 11.6], [24, 8.6], [25, 4.6], [22, 5]]), [G.e(21.6, 8, 3.6, 4.4)], G); }
}

function spireWasps() {
  const K = H.kit(1003, 820, [300, 790], 1, 0.62), { f } = K, GY = 790;
  const W = [[[226, 392], -0.42, 1.0], [[402, 356], 0.2, 1.02], [[186, 508], 0.1, 1.12], [[330, 466], -0.18, 1.32], [[438, 566], 0.5, 1.4], [[262, 624], 0.36, 1.34]];
  f.joint('swarm', [300, 470], null); W.forEach(([c], i) => f.joint('wasp_' + (i + 1), c, 'swarm')); W.forEach(([c, a, s], i) => f.joint('wing_' + (i + 1), i === 1 ? c : add(c, rot([-1 * s, -11.6 * s], a)), 'wasp_' + (i + 1)));
  H.shadow(K, 300, GY + 1, 178, 8);
  // two of last year's dead on the road: a husk on its back, legs folded; a torn-off wing
  f.bone('root'); { const F = fr([176, GY - 7], 3.3, 0.62); H.leg(K, F([[8, 10], [6, 15], [0, 22], [7, 26], [2, 29]]), 5, { hair: 2, joints: 3, spurs: 0, t: T.chitF }); H.leg(K, F([[-2, 11], [-2, 16], [-7, 23], [0, 27], [-4, 30]]), 5, { hair: 2, joints: 3, spurs: 0, t: T.chitF }); H.lapped(K, F3.rib(F([[-17, 1], [-30, 3], [-44, 1], [-56, -5]]), [3, 8.4, 8, 2], 8), [0, 0.35, 0.6, 0.82, 1], { dv: -1, t: T.chitF, band: () => T.venF, hair: 0, pits: 4 }); K.shell(F([[15, -6], [6, -14], [-8, -15], [-18, -4], [-14, 8], [2, 12], [14, 6]]), [F.e(-1, -1, 16, 13)], T.chitF); K.shell(F([[14, -8], [22, -10], [26, 0], [22, 10], [15, 7]]), [F.e(19, 0, 6, 10)], T.chitF); H.wing(K, [398, GY - 3], -0.12, 52, -1, { w: 0.5, far: true, tears: [[0.6, 0.1]] }); }
  // far to near
  const b = i => ['wasp_' + i, 'wing_' + i];
  sideWasp(K, ...W[0], ...b(1), { far: true, wa: -2.4, ha: 0.2, sag: 8, tn: [[0.7, 0.1]] });
  backWasp(K, ...W[1], ...b(2));
  sideWasp(K, ...W[2], ...b(3), { wa: -1.9, burn: true, singe: true, lost: 2, ha: -0.1, tn: [[0.5, 0.12]], k: 3, ant: [[6, -6], [12, -17], [20, -23], [31, -24], [41, -19]] });
  // the wasp with the ear: held against the breast by the front legs
  sideWasp(K, ...W[3], ...b(4), { wa: -2.32, swell: 1.12, sag: 4, open: -1.4, ha: 0.42, k: 2, legs: [[[9, 9], [14, 14], [26, 15], [31, 22], [29, 30]], [[0, 11], [2, 17], [12, 20], [13, 28], [9, 35]], LEG[2]], load: F => finger(K, F) });
  sideWasp(K, ...W[4], ...b(5), { wa: -1.75, sting: true, open: 1.6, singe: true, burn: true, ha: -0.12, legs: [[[9, 9], [14, 13], [25, 12], [30, 21], [38, 26]], [[0, 11], [2, 17], [14, 22], [14, 35], [22, 43]], [[-9, 9], [-11, 15], [2, 25], [-6, 39], [-4, 51]]], ant: [[6, -6], [16, -13], [26, -13], [36, -7], [43, 3]] });
  sideWasp(K, ...W[5], ...b(6), { wa: -2.05, sting: true, open: 1.2, tn: [[0.6, 0.13], [0.82, 0.07]], k: 1, load: F => rag(K, F) });
  return f;
}
// what they carry
function finger(K, F) {
  const f = K.f, G = fr(F.one([24, 26]), 0.16, F.s * 1.12), t = ['#f0dcc6', '#cfae97', '#a37f72', '#6b4c4e', '#36252b'];
  f.flat(G([[-19, -5, 1], [-23, -3.4, 1], [-20.6, -1, 1], [-24.6, 1.4, 1], [-20, 5, 1], [-15, 4], [-15, -4]]), '#5c1512', { stroke: INK, sw: K.lw }); f.flat(G(ell([-20.4, 0.6], 2.2, 2, 0, 7)), '#d9cba8', { stroke: INK, sw: 0.8 * K.lw });
  K.solid(G([[-19, -5.2], [-10, -5.8], [-4, -5], [4, -5.6], [10, -4.8], [17, -4], [20.4, -0.6], [18.6, 3.4], [11, 4.8], [4, 5.2], [-2, 5], [-10, 5.8], [-18, 5.6]]), [G.m([[-19, 0], [-9, 0], [-3, 0], [4, 0], [10, 0], [17, 0]], [5.6, 6, 5.2, 5.7, 5, 4.2])], t, { iw: 1.4, ih: 2.6, o: { hatch: 0 }, after: () => { for (const x of [-3.4, -1.8, 9.2, 10.4]) f.stroke(G([[x, -5.4], [x + 0.6, -2], [x, 0.6]]), 0.8 * G.s, t[3]); f.flat(G([[13.6, -4.4], [18, -4], [20.6, -1.4], [19.4, 0.4], [15, -0.4], [13.4, -2]]), '#c9bfa4', { stroke: t[4], sw: 0.9 * K.lw }); f.stroke(G([[20.6, -2], [20.4, 0], [18.6, 1]]), 0.9 * G.s, '#3a2c20'); f.flat(G([[-19, -7], [-13, -6], [-15, 0], [-12.4, 6], [-19, 7]]), '#6d2a22', { op: 0.55 }); } });
  { const r = G([[-10.4, -6.6], [-6.8, -6.2], [-6.2, 0], [-7, 5.8], [-10.6, 6.4], [-9.8, 0]]); f.flat(r, '#8a6f3a', { stroke: INK, sw: 1.1 * K.lw }); f.stroke(G([[-9.4, -5.6], [-8.2, -2], [-8.4, 1]]), 1.3 * G.s, '#ecd9a0'); }
  for (const y of [2, 5]) f.stroke([G.one([-20, y]), add(G.one([-20, y]), [0, 5 * G.s]), add(G.one([-20, y]), [0, (6 + y) * G.s])], 1.2 * G.s, '#5c1512');
  H.leg(K, F([[9, 9], [15, 14], [29, 16], [33, 24], [29, 31]]), 5.6 * F.s, { kt: T.ven, tt: T.ven, hair: 2.6, joints: 5 }); H.leg(K, F([[0, 11], [2, 17], [12, 20], [13, 28], [9, 35]]), 5.8 * F.s, { kt: T.ven, tt: T.ven, hair: 2.6, joints: 5 }); }
function rag(K, F) {
  const f = K.f, a = F.one([10, 45]), t = T.cloak, q = [add(a, [-6, -5]), add(a, [7, -6]), add(a, [10, 8]), add(a, [6, 26]), add(a, [11, 44]), [...add(a, [7, 62]), 1], add(a, [2, 52]), [...add(a, [-3, 68]), 1], add(a, [-6, 48]), add(a, [-9, 28]), add(a, [-4, 10])];
  K.solid(q, [{ p: [add(a, [0, -8]), add(a, [2, 14]), add(a, [-2, 30]), add(a, [3, 60])], r: [9, 10, 10, 9], h: 0.7 }], t, { weave: 0.4, iw: 1.3, ih: 2.6, after: () => { for (const [x0, x1] of [[-2, -6], [4, 1], [6, 8]]) f.stroke([add(a, [x0, -4]), add(a, [x0 + 1, 20]), add(a, [x1, 56])], 2.6, t[4], { op: 0.8 }); } }); f.line([add(a, [7, 60]), add(a, [9, 72])], 1, t[1]); f.line([add(a, [-3, 66]), add(a, [-5, 77])], 1, t[1]);
  H.leg(K, F(LEG[1]), 5.8 * F.s, { kt: T.ven, tt: T.ven, hair: 2.6 }); }
module.exports = { thorax, head, sideWasp, LEG, spireWasps, heroes: [{ key: 'spire_wasps', name: 'Spire Wasps', tier: 'small', w: 600, h: 820, flip: true, build: spireWasps }] };
