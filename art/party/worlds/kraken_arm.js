// World I, the Grasping Deep (rig key kraken_arm), redrawn (2026-12-22, to art/process/GRADING.md). "Only one arm reaches up
// through the floor. Pray it is only one." An arm as big as a ship's mast, a drowned man's arm in everything but size, up
// through the cathedral pavement. People have tried to stop it: an anchor cable is warped round the wrist and the forearm, a
// length of chain, a whaler's harpoon still in the muscle with its line hanging, a boat hook snapped off short. All of
// that is our size, so the arm is measured by it.
//   Seen from the back of the hand, turned a little: a right hand, thumb toward the foe, the fingers flexing forward over them.
//   Forearm: thick muscle below, bone and cord toward the wrist, the knob of the ulna on the back edge. Hand: long bones as
//   ridges, valleys between them, loose wrinkled skin over the knuckles. The end of the ring finger has been unmade.
//   Same bones and pivots as before.
'use strict';
const K = require('../kit');
const Q = require('./kit_foe2');
const { E, INK, foeBase } = K;
const { add, sub, mul, lerp, rot, mix, ell, frame, Fig, norm } = E;
const { clip, tube, shadeForm, tone, reef, scatter, scab, musselClump, weed, stain, chain, rope, split, side, unmade, crease } = Q;

function graspingDeep() {
  const f = new Fig(foeBase(104, { shadowTint: '#2a2a38', mud: '#1e2a24', groundY: 1370, grimeY: 1200 }));
  const SK = tone('#a3a698', { d: '#5d6070', l: '#d6d7c5', dd: '#2c2d42' }), SF = tone('#93978d', { d: '#525568', l: '#c6c8b8', dd: '#26283c' }), LV = '#5c4a6a', GR = '#5f7258';
  const look = (c, o = {}) => Object.assign({ fill: c.c, shadow: c.d, light: c.l, shade: 0.1, maxShade: 22, hatch: false, inkW: 0, inkHeavy: 0, tex: 'mottle104', texOp: 0.16, grime: false }, o);
  const BC = [420, 1346], A0 = [410, 1372], M = [446, 1080], Wr = [500, 836], aH = -1.12, hs = 1.08, hF = frame(Wr, aH, hs);
  const FING = [
    { k: 'little', b: [314, -106], d: -0.4, L: [170, 124, 98], w: [76, 66, 56, 44], c: [0.34, 0.4] },
    { k: 'ring', b: [336, -40], d: -0.14, L: [214, 160, 96], w: [86, 76, 66, 58], c: [0.26, 0.3], cut: true },
    { k: 'middle', b: [346, 28], d: 0.08, L: [236, 174, 138], w: [94, 82, 70, 54], c: [0.22, 0.3] },
    { k: 'index', b: [330, 92], d: 0.3, L: [194, 144, 106], w: [90, 78, 66, 52], c: [0.18, 0.26] } ];
  for (const g of FING) { let p = hF([g.b])[0], a = aH + g.d; g.J = [p]; g.A = []; for (let i = 0; i < 3; i++) { if (i) a += g.c[i - 1]; g.A.push(a); p = add(p, rot([g.L[i] * hs, 0], a)); g.J.push(p); } }
  const thB = hF([[120, 130]])[0], thA = aH + 1.0, th1 = add(thB, rot([160 * hs, 0], thA)), th2 = add(th1, rot([128 * hs, 0], thA + 0.3));
  f.joint('floor', BC).joint('arm_1', A0, 'floor').joint('arm_2', M, 'arm_1').joint('hand', Wr, 'arm_2');
  for (const g of FING) for (let i = 0; i < 3; i++) f.joint(`${g.k}_${i + 1}`, g.J[i], i ? `${g.k}_${i}` : 'hand');
  f.joint('thumb_1', thB, 'hand').joint('thumb_2', th1, 'thumb_1').joint('chain', add(lerp(A0, M, 0.66), [150, 18]), 'arm_1').joint('kelp', Wr, 'hand');
  const ink = (p, w = 4.2) => { f.stroke(p, w * 1.25, INK); f.line(p, w * 0.6, INK); };
  const vein = (p, w = 8) => { f.stroke(p.map(q => add(q, [-2.4, 3])), w * 1.2, SK.dd, { op: 0.4 }); f.stroke(p, w, '#63698e', { op: 0.6 }); f.stroke(p.map(q => add(q, [1.6, -2])), w * 0.35, '#b9bccb', { op: 0.6 }); };

  // ---- the pavement: great flags of the nave, split and heaved up round the breach, sea water standing in it
  f.bone('floor');
  const flag = (t, h, c = '#59605c') => { // t: near-left, far-left, far-right, near-right of the top face
    const nl = t[0], nr = t[3], lo = [add(nr, [-4, h * 0.94]), add(lerp(nr, nl, 0.3), [2, h * 1.06]), add(lerp(nr, nl, 0.66), [-3, h * 0.92]), add(nl, [4, h])];
    const fc = f.part([nl, lerp(nl, nr, 0.5), nr, ...lo].map(q => [q[0], q[1], 1]), { fill: mix(c, '#15181c', 0.5), shadow: '#0e1114', light: '#737a74', shade: 0.22, maxShade: 12, inkW: 2, inkHeavy: 4, hatch: false }); clip(f, fc, () => { for (let i = 0; i < 9; i++) { const q = add(lerp(nl, nr, f.r()), [0, h * (0.15 + f.r() * 0.7)]); f.line([q, add(q, [8 + f.r() * 16, -3 + f.r() * 6])], 1.8, i % 2 ? INK : '#8c948c', { op: 0.45 }); } });
    const tp = f.part(t.map(q => [q[0], q[1], 1]), { fill: c, shadow: '#262c30', light: '#8b948d', shade: 0.16, maxShade: 9, inkW: 2, inkHeavy: 3.4, hatch: false, cast: false }); clip(f, tp, () => {
      f.flat([lerp(t[0], t[1], 0.1), lerp(t[1], t[0], 0.1), lerp(t[1], t[2], 0.55), lerp(t[0], t[3], 0.42)], '#a3ada4', { op: 0.22 }); const b = E.bbox(t);
      for (let i = 0; i < 16; i++) { const q = [b[0] + f.r() * (b[2] - b[0]), b[1] + f.r() * (b[3] - b[1])], r = 3 + f.r() * 9; f.flat([add(q, [-r, 1]), add(q, [-r * 0.3, -r * 0.35]), add(q, [r, -r * 0.1]), add(q, [r * 0.4, r * 0.3])], ['#30373a', '#95a098', '#46604e'][i % 3], { op: 0.45 }); }
      const c0 = lerp(t[1], t[2], 0.3 + f.r() * 0.4), c2 = lerp(t[0], t[3], 0.3 + f.r() * 0.4), c1 = add(lerp(c0, c2, 0.5), [14, 2]); f.line([c0, c1, c2], 3, INK, { op: 0.8 }); f.line([add(c0, [3, 0]), add(c1, [3, 1]), add(c2, [3, 0])], 1.4, '#aab3aa', { op: 0.5 }); });
    f.line([lerp(t[0], t[3], 0.05), lerp(t[0], t[3], 0.5), lerp(t[0], t[3], 0.94)], 2.4, '#aeb8ae', { op: 0.45 });
  };
  // paving that still lies flat, seen low; its outer edge is broken away stone by stone
  for (const t of [[[96, 1336], [142, 1308], [214, 1304], [196, 1332]], [[700, 1330], [706, 1300], [800, 1302], [826, 1330]], [[838, 1340], [812, 1306], [884, 1312], [938, 1338]]]) flag(t, 12, '#4e5552');
  f.flat([[126, 1352], [170, 1318], [250, 1304], [360, 1300], [480, 1298], [600, 1302], [690, 1318], [740, 1346], [706, 1376], [600, 1390], [430, 1396], [250, 1390], [150, 1374]], '#07090d');
  f.flat([[146, 1354], [220, 1326], [340, 1314], [480, 1312], [600, 1318], [700, 1340], [690, 1368], [560, 1386], [400, 1390], [240, 1384], [160, 1370]], '#152029');
  f.flat([[240, 1346], [340, 1326], [480, 1322], [600, 1332], [560, 1342], [400, 1340]], '#2d4350', { op: 0.8 });
  flag([[238, 1318], [186, 1224], [282, 1206], [332, 1290]], 42); flag([[372, 1306], [352, 1254], [436, 1240], [470, 1292]], 26, '#525955'); flag([[566, 1306], [590, 1206], [700, 1224], [672, 1312]], 46, '#5e6560');
  { const c = [[596, 1214], [640, 1206], [694, 1224], [682, 1254], [640, 1246], [604, 1250]]; scab(f, c, '#7f796c', { amp: 8 }); reef(f, scatter(f, c, 16, 17), 14, -1.6); } musselClump(f, [246, 1296], 6, 22, 9, 1.6);

  // ---- the forearm: one outline from the water to the wrist
  // its + side in this file is the back edge (screen-left as built, away from the light), - the lit front edge
  const TT = tube([[404, 1400], A0, M, Wr, hF([[40, 0]])[0]], [440, 420, 330, 226, 236], { curve: true, bq: [[1, 0.35, 0.06, 0.5], [2, 0.96, 0.02, 0.1]], bp: [[1, 0.7, 0.1, 0.5], [2, 0.7, 0.05, 0.2]], steps: 12 });
  const T0 = { S: TT.S, poly: TT.poly, at: (t, v) => TT.at(t, -v), band: (a, b, u, v, m) => { const q = w => t => -(typeof w === 'function' ? w(t) : w); return TT.band(a, b, q(u), q(v), m); } };
  const drawArm = () => { const d = f.part(T0.poly, look(SK, { cast: false })); clip(f, d, () => {
    const c = SK, g = (p, w, op = 0.75) => { const q = p.map(v => T0.at(...v)); f.stroke(q, w, c.d, { op }); f.stroke(q.map(v => add(v, [w * 0.12, 0])), w * 0.35, c.dd, { op: op * 0.6 }); f.stroke(p.map(v => T0.at(v[0], v[1] - 0.08)), w * 0.6, c.l, { op: op * 0.6 }); };
    f.flat(T0.band(0, 4, t => 0.34 + 0.06 * Math.sin(t * 6), 1.3, 30), c.d, { op: 0.78 }); f.flat(T0.band(0, 4, t => 0.68 + 0.05 * Math.sin(t * 9), 1.3, 30), c.dd, { op: 0.55 }); f.flat(T0.band(0, 4, 0.86, 0.95, 30), '#7f8ba6', { op: 0.35 });
    // the long muscles: a belly low on the lit side, another across the middle, both gone to cord before the wrist
    f.flat([T0.at(1.05, -0.3), T0.at(1.3, -0.82), T0.at(1.8, -0.86), T0.at(2.3, -0.66), T0.at(2.56, -0.4), T0.at(2.1, -0.3), T0.at(1.5, -0.2)], c.l, { op: 0.42 });
    f.flat([T0.at(1.2, 0.02), T0.at(1.55, -0.12), T0.at(2.05, -0.06), T0.at(2.4, 0.06), T0.at(2.1, 0.2), T0.at(1.5, 0.24)], c.l, { op: 0.32 });
    g([[1.0, -0.14], [1.6, -0.22], [2.2, -0.2], [2.7, -0.12]], 22); g([[1.1, 0.32], [1.7, 0.3], [2.3, 0.26], [2.8, 0.26]], 20, 0.65); g([[1.9, -0.62], [2.3, -0.5], [2.8, -0.42]], 14, 0.6);
    for (const v of [-0.42, -0.12, 0.14, 0.42]) { f.stroke([T0.at(2.5, v * 0.8), T0.at(2.8, v), T0.at(3.2, v * 1.05)], 11, c.l, { op: 0.45 }); f.stroke([T0.at(2.5, v * 0.8 + 0.1), T0.at(2.8, v + 0.11), T0.at(3.2, v * 1.05 + 0.11)], 9, c.d, { op: 0.6 }); }
    // the ulna's knob on the back edge
    f.flat(ell(T0.at(2.86, 0.74), 34, 44, 0.4, 14), c.d, { op: 0.6 }); f.flat(ell(add(T0.at(2.87, 0.7), [5, -8]), 24, 31, 0.4, 14), mix(c.c, c.l, 0.35), { op: 0.7 }); f.stroke([T0.at(2.72, 0.62), T0.at(2.76, 0.86), T0.at(2.86, 0.98)], 6, INK, { op: 0.45 });
    // dead blood pooled; the green tide mark where it stands in the water
    f.flat(T0.band(0, 1.32, -1.2, 1.2), GR, { op: 0.2 }); f.flat(T0.band(0, 1.16, -1.2, 1.2), GR, { op: 0.28 }); for (let i = 0; i < 16; i++) { const q = T0.at(1.3, -0.9 + i * 0.12); f.stroke([q, add(q, [2, 20 + f.r() * 30]), add(q, [0, 60 + f.r() * 40])], 6, GR, { op: 0.35 }); }
    for (const [t, v, a, b] of [[1.4, 0.42, 90, 50], [2.2, 0.5, 60, 80], [1.8, -0.5, 46, 70], [2.6, -0.3, 40, 34]]) { const q = T0.at(t, v), p = []; for (let k = 0; k < 11; k++) { const n = k / 11 * 6.283, r = 0.7 + f.r() * 0.5; p.push(add(q, [Math.cos(n) * a * r, Math.sin(n) * b * r])); } f.flat(p, LV, { op: 0.24 }); f.flat(p.map(v2 => lerp(q, v2, 0.6)), LV, { op: 0.2 }); }
    vein([T0.at(1.0, -0.4), T0.at(1.35, -0.5), T0.at(1.7, -0.36), T0.at(2.1, -0.44), T0.at(2.5, -0.2), T0.at(3.0, -0.24)], 10); vein([T0.at(1.7, -0.36), T0.at(1.9, -0.1), T0.at(2.2, 0.0), T0.at(2.5, -0.2)], 8); vein([T0.at(1.3, 0.12), T0.at(1.65, 0.05), T0.at(1.9, -0.1)], 7); vein([T0.at(1.35, -0.5), T0.at(1.5, -0.74), T0.at(1.8, -0.7)], 7);
    // skin gone soft: slack folds low down, splits, a sheet of it slipping
    for (const [t, a, b] of [[1.16, -0.8, -0.1], [1.24, 0.1, 0.8], [1.42, -0.9, -0.4], [1.62, 0.3, 0.86]]) { const p = [T0.at(t, a), T0.at(t - 0.05, (a + b) / 2), T0.at(t + 0.01, b)]; f.stroke(p, 10, c.d, { op: 0.75 }); f.stroke(p, 4, INK, { op: 0.6 }); f.stroke(p.map(q => add(q, [0, -9])), 8, c.l, { op: 0.4 }); }
    for (const [t, v] of [[2.3, -0.5], [1.44, 0.1]]) { const q = T0.at(t, v); f.flat([add(q, [-26, 7]), add(q, [-4, -4]), add(q, [30, -17]), add(q, [8, 4])], '#4a2632', { stroke: INK, sw: 2.4 }); f.line([add(q, [-18, 10]), add(q, [8, 9]), add(q, [27, -14])], 3, '#dcd6c4', { op: 0.8 }); }
    // fine creases across it, in groups, following the round
    for (let i = 0; i < 60; i++) { const t = 1.0 + f.r() * 1.9, v = -0.9 + f.r() * 1.6; f.stroke([T0.at(t, v), T0.at(t - 0.012, v + 0.07), T0.at(t, v + 0.15)], 2.2, INK, { op: 0.32 }); }
    // hair on the back of the arm, drowned flat
    for (let i = 0; i < 46; i++) { const t = 1.5 + f.r() * 1.2, v = 0.0 + f.r() * 0.7, q = T0.at(t, v); f.stroke([q, add(q, [5, 14]), add(q, [4, 28 + f.r() * 12])], 2.4, '#33323c', { op: 0.5 }); }
  });
  ink(T0.S.map((_, i) => T0.poly[i]).filter((_, i) => i % 3 === 0 && i < 38), 4.2); ink(T0.poly.slice(T0.S.length).filter((_, i) => i % 3 === 1 && i > 6), 6.4); };
  const cM = norm(sub(Wr, A0)); split(f, drawArm, [['arm_1', side(M, mul(cM, -1), 170)], ['arm_2', [side(M, cM, 170), side(Wr, [-0.2, 0.98], 118)]]]);
  f.bone('arm_1'); { const c = [T0.at(1.2, 1.05), T0.at(1.25, 0.62), T0.at(1.5, 0.5), T0.at(1.75, 0.66), T0.at(1.96, 0.8), T0.at(2.0, 1.06), T0.at(1.6, 1.08)]; scab(f, c, '#7f796c', { amp: 12, step: 18 }); reef(f, scatter(f, c, 34, 21), 19, p => Math.atan2(p[1] - 1180, p[0] - 520)); musselClump(f, T0.at(1.2, 0.72), 7, 30, 14, 1.9); }
  unmade(f, T0.at(1.24, -0.42), 36, 21, -0.55);
  // cable-laid rope, five turns round the forearm at the joint of the two bones, made fast with a hitch
  const band = (t, w, sag, v0 = 1.05, tilt = 0) => [v0, 0.72, 0.3, -0.15, -0.6, -v0].map((v, i) => add(T0.at(t + tilt * i * 0.02, v), [0, sag * (1 - (v / v0) ** 2)]));
  f.bone('arm_2'); for (let i = 0; i < 4; i++) rope(f, band(1.9 + i * 0.066, 24, 26, 1.04, 0.5), 21, '#75684c');
  { const e = T0.at(2.0, -0.5); rope(f, [add(e, [-14, 16]), add(e, [6, 44]), add(e, [-6, 86]), add(e, [4, 126])], 18, '#75684c', { fray: true, cast: false }); rope(f, [add(e, [-20, -26]), add(e, [4, -6]), add(e, [8, 24]), add(e, [-12, 36])], 19, '#7d7052', { cast: false }); }
  // the harpoon in the back of the arm; its line, parted, trails over the muscle
  { const h0 = T0.at(2.38, 0.44), a = -2.62, H = frame(h0, a, 1); f.flat([add(h0, [-26, 8]), add(h0, [-8, -14]), add(h0, [18, -12]), add(h0, [20, 6]), add(h0, [-4, 16])], '#4a2632', { stroke: INK, sw: 2.6 }); stain(f, add(h0, [-6, 12]), 70, '#4a2430', 9, -4);
    f.line(H([[-4, 0], [84, 0]]), 13, INK); f.line(H([[-4, 0], [84, 0]]), 8.4, '#5a504a'); f.line(H([[0, 2.4], [82, 2.4]]), 2, '#b5a898', { op: 0.7 });
    const st = f.part(H([[74, -11], [200, -9], [232, -7], [240, -12, 1], [246, -2, 1], [238, 2, 1], [248, 9, 1], [228, 8], [200, 9], [74, 11]]), { fill: '#66503a', shadow: '#20160f', light: '#a08058', shade: 0.34, maxShade: 8, inkW: 2, inkHeavy: 3.6, hatch: false, tex: 'wood104', texOp: 0.4 }); f.line(H([[74, -13], [74, 13]]), 9, INK); f.line(H([[74, -12], [74, 12]]), 5.4, '#6a5f56');
    for (const x of [92, 99, 106]) f.line(H([[x, -10], [x + 2, 10]]), 4, '#9a8a62'); rope(f, [H([[100, 6]])[0], add(H([[96, 0]])[0], [8, 60]), add(H([[60, 0]])[0], [-16, 120]), add(H([[70, 0]])[0], [-22, 214])], 8, '#8a7c5a', { fray: true, cast: false }); }
  // a boat hook, broken off in it
  { const h0 = T0.at(2.5, -0.62), H = frame(h0, -0.5, 1); f.flat([add(h0, [-12, 8]), add(h0, [-2, -10]), add(h0, [14, -6]), add(h0, [8, 10])], '#4a2632', { stroke: INK, sw: 2.2 }); f.line(H([[0, 0], [66, 0]]), 13, INK); f.line(H([[0, 0], [66, 0]]), 8.6, '#6d563c'); f.line(H([[2, -2], [62, -2]]), 2, '#b09468', { op: 0.8 }); f.line(H([[66, -5], [76, -9], [70, 0], [80, 2], [66, 6]]), 3.4, INK); }

  // ---- the chain round the thick of the arm, one end hanging into the breach
  f.bone('chain'); { const c0 = [1.06, 0.8, 0.4, 0, -0.4, -0.8, -1.06].map(v => add(T0.at(1.58 + v * -0.03, v), [0, 44 * (1 - (v / 1.06) ** 2)])); chain(f, c0, 31, '#4d4541'); const e = c0[6]; chain(f, [add(e, [-6, -4]), add(e, [16, 60]), add(e, [18, 130]), add(e, [8, 196])], 31, '#4d4541'); weed(f, add(e, [12, 60]), 120, 28, 8); }

  // ---- the hand. Fingers first, little to index; each one limb through its three joints, shared out to its bones
  const finger = g => {
    const J = g.J, w = g.w.map(v => v * hs), root = add(J[0], rot([-46 * hs, 0], g.A[0])), P = [root, J[0], J[1], J[2], g.cut ? lerp(J[2], J[3], 0.62) : add(J[3], rot([-w[3] * 0.34, 0], g.A[2]))];
    const T = tube(P, [w[0] * 1.02, w[0] * 0.95, w[1] * 0.98, w[2] * 0.98, w[3]], { bp: [[1, 0.42, -0.07, 0.2], [2, 0.0, 0.05, 0.12], [2, 0.5, -0.06, 0.2], [1, 0.45, 0.05, 0.2]], bq: [[2, 0.0, 0.17, 0.1], [3, 0.0, 0.14, 0.1], [1, 0.5, -0.06, 0.2], [2, 0.5, -0.07, 0.18]], steps: 10 });
    const n = T.S.length, dir = g.A[2], tip = P[4], nn = T.N[n - 1], h = w[3] / 2, cap = []; if (!g.cut) for (let i = 1; i < 8; i++) { const a = Math.PI * i / 8; cap.push(add(tip, add(mul(nn, Math.cos(a) * h), rot([Math.sin(a) * h * 0.92, 0], dir)))); } else for (const [v, x] of [[0.7, 16], [0.5, 2], [0.2, 14], [-0.1, -6], [-0.45, 10], [-0.75, -2]]) cap.push([...add(add(tip, mul(nn, v * h)), rot([x, 0], dir)), 1]);
    const poly = [...T.poly.slice(0, n), ...cap, ...T.poly.slice(n)], L = ((v) => v[0] * f.L[0] + v[1] * f.L[1] > 0 ? 1 : -1)(T.normal(2)); // the + side is the palm's side
    split(f, () => { const d = f.part(poly, look(SF, { shade: 0.08 })); clip(f, d, () => {
      const c = SF; f.flat(T.band(0, 4, t => -L * (0.34 + 0.08 * Math.sin(t * 6.28)), -L * 1.3, 26), c.d, { op: 0.75 }); f.flat(T.band(0, 4, t => -L * (0.68 + 0.05 * Math.sin(t * 6.28)), -L * 1.3, 26), c.dd, { op: 0.5 });
      for (const [a, b] of [[1.12, 1.84], [2.14, 2.84], [3.14, 3.5]]) f.flat(T.band(a, b, t => L * (0.2 + 0.2 * Math.sin((t - a) / (b - a) * 3.14)), t => L * (0.72 - 0.1 * Math.abs(2 * (t - a) / (b - a) - 1))), c.l, { op: 0.42 });
      f.flat(T.band(2.6, 4.2, -1.3, 1.3), LV, { op: 0.2 }); f.flat(T.band(3.2, 4.2, -1.3, 1.3), LV, { op: 0.26 });
      // the back of each joint (the - side): slack skin in tight arcs over a lit knuckle
      for (const t of [2, 3]) { const k = t === 2 ? 1 : 0.8; f.flat([T.at(t - 0.16, -0.2), T.at(t - 0.08, -0.84), T.at(t + 0.1, -0.86), T.at(t + 0.17, -0.24), T.at(t, 0.0)], c.l, { op: 0.26 }); for (let i = -2; i <= 2; i++) { const u = t + i * 0.052; const e = f.r(); f.stroke([T.at(u - 0.02, -0.98 + e * 0.2), T.at(u + 0.012 * i, -0.5), T.at(u - 0.02, 0.1 - e * 0.4)], (i ? 3 + e : 5) * k, INK, { op: 0.6 }); } f.stroke([T.at(t - 0.02, 0.98), T.at(t + 0.04, 0.6), T.at(t + 0.02, 0.3)], 5.4 * k, INK, { op: 0.75 }); f.stroke([T.at(t + 0.07, 0.96), T.at(t + 0.1, 0.66)], 3.6 * k, INK, { op: 0.55 }); }
      vein([T.at(0.6, -0.1), T.at(1.2, -0.3), T.at(1.6, 0.0), T.at(1.9, -0.2)], 6);
      for (let i = 0; i < 18; i++) { const t = 1 + f.r() * 2.7, v = -0.7 + f.r() * 1.2; f.stroke([T.at(t, v), T.at(t + 0.012, v + 0.12), T.at(t, v + 0.25)], 2, INK, { op: 0.34 }); }
      if (!g.cut) { for (let i = 0; i < 6; i++) f.stroke([T.at(3.42 + i * 0.08, 0.3), T.at(3.6 + i * 0.07, 0.62), T.at(3.7 + i * 0.05, 0.96)], 3, INK, { op: 0.45 }); }   // the pad, ridged like a washerwoman's
      else { f.flat(T.band(3.7, 4, -1.3, 1.3), '#2a2032', { op: 0.7 }); f.flat([T.at(3.8, -1.2), T.at(3.92, -0.6), T.at(3.84, -0.1), T.at(3.95, 0.4), T.at(3.86, 1.2), add(T.at(4, 1.3), rot([40, 0], dir)), add(T.at(4, -1.3), rot([40, 0], dir))], '#08060b'); for (const v of [-0.7, -0.2, 0.3, 0.72]) { f.line([T.at(3.9, v), T.at(3.66, v * 0.94 + 0.05), T.at(3.4, v * 0.86)], 2.6, '#120b16', { op: 0.85 }); } f.line([T.at(3.88, 0.5), T.at(3.7, 0.44)], 1.8, '#8a5cc0', { op: 0.8 }); f.line([T.at(3.9, -0.4), T.at(3.76, -0.36)], 1.8, '#8a5cc0', { op: 0.8 }); }
    });
    ink(T.poly.slice(4, n).filter((_, i) => i % 2 === 0).concat(g.cut ? [] : [cap[1], cap[3]]), 4.4); ink([...(g.cut ? [] : [cap[2], cap[4], cap[6]]), ...T.poly.slice(n, 2 * n - 4).filter((_, i) => i % 2 === 0)], 4.8); if (g.cut) f.line([T.poly[n - 1], ...cap, T.poly[n]], 3.6, INK, { straight: true });
    if (!g.cut) { // the nail, horn gone grey and split, on the back of the tip
      const nl = [T.at(3.36, -0.88), T.at(3.4, -0.36), T.at(3.44, -0.16), T.at(3.7, -0.12), T.at(3.96, -0.16), add(T.at(4, -0.42), rot([h * 0.75, 0], dir)), add(T.at(4, -0.78), rot([h * 0.4, 0], dir)), T.at(3.72, -0.98)], nd = f.part(nl, { fill: '#686b6a', shadow: '#282c36', light: '#b8b9ab', shade: 0.3, maxShade: 9, inkW: 2, inkHeavy: 3.2, cast: false, hatch: false, grime: false }); clip(f, nd, () => { for (const v of [-0.74, -0.56, -0.38, -0.24]) f.line([T.at(3.36, v), T.at(4.2, v)], 2, INK, { op: 0.35 }); f.flat([T.at(3.44, -0.4), T.at(3.42, -0.7), T.at(3.8, -0.72), T.at(3.8, -0.44)], '#d6d6c6', { op: 0.35 }); f.line([T.at(4.2, -0.5), T.at(3.86, -0.44), T.at(3.74, -0.56), T.at(3.56, -0.5)], 3, INK, { op: 0.85 }); }); f.stroke([T.at(3.33, -0.92), T.at(3.35, -0.4), T.at(3.42, -0.08)], 6, c0l, { op: 0.8 }); f.stroke([T.at(3.31, -0.9), T.at(3.33, -0.4), T.at(3.4, -0.06)], 2.6, INK, { op: 0.7 }); }
    else for (const [x, v, r] of [[22, 0.3, 5], [34, -0.5, 4], [46, 0.1, 3], [30, 0.8, 2.6]]) { const q = add(T.at(4, v), rot([x, 0], dir)); f.flat([add(q, [-r, 0]), add(q, [0, -r]), add(q, [r, r * 0.2]), add(q, [0, r])], '#1a1320', { op: 0.85 }); } // what is left of it, still going
    }, [[`${g.k}_1`, side(J[1], rot([-1, 0], (g.A[0] + g.A[1]) / 2), w[1] * 0.56)], [`${g.k}_2`, [side(J[1], rot([1, 0], (g.A[0] + g.A[1]) / 2), w[1] * 0.56), side(J[2], rot([-1, 0], (g.A[1] + g.A[2]) / 2), w[2] * 0.56)]], [`${g.k}_3`, side(J[2], rot([1, 0], (g.A[1] + g.A[2]) / 2), w[2] * 0.56)]]);
    return T;
  };
  const c0l = '#d3d3c2'; const FT = {}; for (const g of FING) FT[g.k] = finger(g);

  // the thumb: its ball swells out of the front of the hand; two joints, the nail toward us
  { const c = SF, T = tube([hF([[40, 60]])[0], thB, th1, add(th2, rot([-24, 0], thA + 0.3))], [150, 128, 88, 66], { bp: [[2, 0.0, 0.12, 0.12], [2, 0.6, 0.08, 0.2]], bq: [[2, 0.0, 0.14, 0.12], [1, 0.4, -0.05, 0.2]], steps: 10 }), n = T.S.length, a = thA + 0.3, tip = T.S[n - 1].c, nn = T.N[n - 1], cap = []; for (let i = 1; i < 8; i++) { const k = Math.PI * i / 8; cap.push(add(tip, add(mul(nn, Math.cos(k) * 33), rot([Math.sin(k) * 32, 0], a)))); } const poly = [...T.poly.slice(0, n), ...cap, ...T.poly.slice(n)];
    split(f, () => { const d = f.part(poly, look(c, { shade: 0.08 })); clip(f, d, () => {
      f.flat(T.band(0, 3, t => 0.22 + 0.1 * Math.sin(t * 5), 1.3, 26), c.d, { op: 0.75 }); f.flat(T.band(0, 3, t => 0.6 + 0.06 * Math.sin(t * 5), 1.3, 26), c.dd, { op: 0.5 }); f.flat(T.band(0.7, 1.8, -0.2, -0.74), c.l, { op: 0.45 }); f.flat(T.band(2.12, 2.6, -0.2, -0.7), c.l, { op: 0.4 }); f.flat(T.band(2.3, 3.4, -1.3, 1.3), LV, { op: 0.3 });
      f.flat([T.at(1.84, -0.1), T.at(1.92, -0.84), T.at(2.08, -0.86), T.at(2.16, -0.14)], c.l, { op: 0.5 }); for (let i = -2; i <= 2; i++) f.stroke([T.at(2 + i * 0.05, -1), T.at(2.02 + i * 0.055, -0.46), T.at(2 + i * 0.05, 0.1)], i ? 3.4 : 5, INK, { op: 0.6 }); f.stroke([T.at(1.98, 1), T.at(2.05, 0.5)], 5, INK, { op: 0.7 });
      f.stroke([T.at(0.9, 0.0), T.at(1.4, 0.06), T.at(1.8, 0.0)], 12, c.d, { op: 0.5 }); vein([T.at(0.7, -0.4), T.at(1.2, -0.28), T.at(1.6, -0.42)], 6); for (let i = 0; i < 14; i++) { const t = 1 + f.r() * 1.7, v = -0.6 + f.r(); f.stroke([T.at(t, v), T.at(t + 0.014, v + 0.12), T.at(t, v + 0.24)], 2, INK, { op: 0.34 }); } });
      ink([...T.poly.slice(12, n).filter((_, i) => i % 2 === 0), cap[1], cap[3]], 5.4); ink([cap[2], cap[4], cap[6], ...T.poly.slice(n, 2 * n - 12).filter((_, i) => i % 2 === 0)], 4.2);
      const nl = [T.at(2.36, -0.76), T.at(2.4, -0.3), T.at(2.44, -0.04), T.at(2.8, 0.02), T.at(3, 0.0), add(T.at(3, -0.36), rot([26, 0], a)), add(T.at(3, -0.72), rot([12, 0], a)), T.at(2.7, -0.9)], nd = f.part(nl, { fill: '#686b6a', shadow: '#282c36', light: '#b8b9ab', shade: 0.3, maxShade: 9, inkW: 2, inkHeavy: 3.2, cast: false, hatch: false, grime: false }); clip(f, nd, () => { for (const v of [-0.66, -0.44, -0.2]) f.line([T.at(2.3, v), T.at(3.3, v)], 2, INK, { op: 0.35 }); f.line([add(T.at(3, -0.3), rot([30, 0], a)), T.at(2.84, -0.36), T.at(2.7, -0.2), T.at(2.56, -0.24)], 3, INK, { op: 0.85 }); }); f.stroke([T.at(2.33, -0.8), T.at(2.35, -0.3), T.at(2.41, 0.04)], 5.4, c0l, { op: 0.8 }); f.stroke([T.at(2.31, -0.8), T.at(2.33, -0.3), T.at(2.39, 0.06)], 2.4, INK, { op: 0.7 });
    }, [['thumb_1', side(th1, rot([-1, 0], thA + 0.15), 52)], ['thumb_2', side(th1, rot([1, 0], thA + 0.15), 52)]]); }

  // the back of the hand, laid over the roots of the fingers and run on into the wrist with no line between
  f.bone('hand');
  { const c = SK, H = p => hF(p), palm = H([[-66, -106], [0, -112], [70, -126], [160, -146], [250, -156], [322, -154], [350, -130], [346, -88], [364, -66], [378, -30], [370, 0], [388, 26], [384, 60], [372, 82], [370, 112], [340, 140], [280, 142], [214, 146], [160, 160], [100, 150], [40, 124], [-20, 112], [-66, 106]]);
    const d = f.part(palm, look(c, { shade: 0.06 })); clip(f, d, () => {
      f.flat(H([[-80, -130], [-80, -52], [40, -60], [140, -84], [240, -112], [330, -124], [360, -180], [0, -180]]), c.d, { op: 0.7 }); f.flat(H([[-80, -130], [-80, -86], [60, -96], [180, -122], [300, -142], [330, -180], [0, -180]]), c.dd, { op: 0.5 });
      f.flat(H([[60, 40], [160, 56], [260, 74], [300, 108], [210, 130], [120, 140], [40, 104]]), c.l, { op: 0.36 });
      // long bones as ridges with valleys between, fanning from the wrist
      const B = [[-40, -52, 306, -106], [-40, -18, 330, -40], [-40, 16, 344, 28], [-40, 48, 330, 92]];
      B.forEach(([x0, y0, x1, y1], i) => { const at = t => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t]; f.flat(H([at(0.1), [at(0.5)[0], at(0.5)[1] - 11], [at(0.86)[0], at(0.86)[1] - 16], at(0.96), [at(0.86)[0], at(0.86)[1] + 14], [at(0.5)[0], at(0.5)[1] + 9]]), c.l, { op: i ? 0.5 : 0.3 }); f.stroke(H([at(0.02), [at(0.5)[0], at(0.5)[1] - 3], at(0.92)]), 6, '#f0efdc', { op: 0.4 });
        if (i < 3) { const b = B[i + 1], m = t => lerp(at(t), [b[0] + (b[2] - b[0]) * t, b[1] + (b[3] - b[1]) * t], 0.44); f.flat(H([m(0.2), add(m(0.5), [0, -7]), add(m(0.84), [0, -15]), add(m(1.05), [0, -8]), add(m(1.05), [0, 8]), add(m(0.84), [0, 13]), add(m(0.5), [0, 6])]), c.d, { op: 0.75 }); f.stroke(H([m(0.5), m(0.8), m(1.06)]), 9, c.dd, { op: 0.6 }); } });
      // knuckles: a knob of bone under slack skin
      for (const g of FING) { const [x, y] = [g.b[0] + 4, g.b[1]]; f.flat(H(ell([x - 4, y - 10], 36, 30, 0, 14)), c.d, { op: 0.5 }); f.flat(H([[x - 30, y + 4], [x - 18, y - 18], [x + 8, y - 22], [x + 26, y - 6], [x + 22, y + 16], [x, y + 24], [x - 22, y + 20]]), c.l, { op: 0.36 }); for (let i = -2, e = 0; i <= 2; i++) { e = f.r(); f.stroke(H([[x - 4 + i * 12, y - 30 + e * 14], [x + 4 + i * 12, y], [x - 4 + i * 12, y + 30 - f.r() * 18]]), i ? 2.6 + e : 4.4, INK, { op: 0.55 }); } }
      for (const p of [[[20, 90], [100, 98], [180, 120], [240, 124]], [[10, -84], [90, -100], [170, -124]]]) f.stroke(H(p), 14, c.d, { op: 0.4 });
      { const q = H([[190, -30]])[0], p = []; for (let k = 0; k < 13; k++) { const n = k / 13 * 6.283, r = 0.7 + f.r() * 0.5; p.push(add(q, [Math.cos(n) * 74 * r, Math.sin(n) * 60 * r])); } f.flat(p, LV, { op: 0.22 }); f.flat(p.map(v => lerp(q, v, 0.6)), LV, { op: 0.2 }); }
      vein(H([[-50, 30], [30, 10], [90, 34], [170, 4], [240, 12], [300, -8]]), 9); vein(H([[90, 34], [150, 64], [220, 60], [290, 66]]), 8); vein(H([[30, 10], [80, -30], [160, -66], [250, -74]]), 8); vein(H([[170, 4], [210, -34], [270, -40]]), 6);
      for (let i = 0; i < 40; i++) { const x = -20 + f.r() * 320, y = -120 + f.r() * 240; f.stroke(H([[x, y - 12], [x + 5, y], [x, y + 12]]), 2.2, INK, { op: 0.3 }); }
 });
    ink(H([[-60, -106], [0, -112], [70, -126], [160, -146], [250, -156], [322, -154], [348, -134]]), 6); ink(H([[344, 138], [280, 142], [232, 146]]), 4.4);
    for (const p of [[[352, -84], [330, -76], [306, -72]], [[368, -4], [346, -4], [318, -4]], [[370, 78], [346, 66], [320, 60]]]) ink(H(p), 5.4);                                  // the webs between the fingers
    ink(H([[214, 150], [190, 138], [150, 128]]), 4.4);
    { const c2 = H([[90, -138], [160, -154], [250, -166], [300, -160], [286, -128], [220, -112], [150, -108], [96, -112]]); scab(f, c2, '#7f796c', { amp: 9 }); reef(f, scatter(f, c2, 22, 18), 16, p => Math.atan2(p[1] - 700, p[0] - 680)); }
    // the cable made fast round the wrist, bitten into it
    const wb = (x, t) => [[x, 126], [x + 5, 86], [x + 10, 30], [x + 8, -30], [x + 2, -86], [x - 5, -122]].map(q => [q[0] + t * (q[1] + 126) * 0.05, q[1]]); for (const x of [-56, -34, -12]) rope(f, H(wb(x, 0.6)), 21, '#75684c'); rope(f, H([[-40, 40], [-14, 26], [6, 44], [-16, 66], [-44, 56]]), 17, '#7d7052', { cast: false }); { const e = H([[-34, 60]])[0]; rope(f, [e, add(e, [10, 48]), add(e, [-2, 100])], 16, '#75684c', { fray: true, cast: false }); }
    musselClump(f, H([[-6, -110]])[0], 5, 14, 20, 1.7); }
  f.bone('kelp'); for (const [x, y, l, w, s] of [[-30, -110, 250, 40, -12], [10, 118, 190, 32, 10], [-50, 10, 150, 24, 6]]) weed(f, hF([[x, y]])[0], l, w, s);
  for (const [g, h, l, w] of [['little', 'ring', 110, 20], ['ring', 'middle', 240, 38]]) { const q = add(lerp(FING.find(v => v.k === g).J[0], FING.find(v => v.k === h).J[0], 0.5), rot([28, 0], aH)); weed(f, q, l, w, f.r() * 14 - 7); }
  for (const g of FING) if (!g.cut) { f.bone(`${g.k}_3`); f.flat(ell(add(g.J[3], [-2, 26]), 3.4, 6.4, 0, 9), '#a9c8d6', { op: 0.85 }); f.stroke([add(g.J[3], [-2, 2]), add(g.J[3], [-2, 22])], 3, '#a9c8d6', { op: 0.6 }); }
  f.bone('index_2'); { const q = FT.index.at(2.4, 0.2); weed(f, q, 150, 24, 8); } f.bone('little_1'); { const c = FT.little.band(1.2, 1.8, -0.4, -1); reef(f, scatter(f, c, 7, 15), 13, p => aH - 1.9); }

  // ---- the near rim: water sliding off the arm, flags tipped into the breach, what the water has left on them
  f.bone('floor');
  f.flat([[170, 1362], [230, 1352], [330, 1362], [420, 1366], [520, 1362], [620, 1350], [694, 1356], [690, 1380], [560, 1394], [400, 1398], [240, 1392]], '#111b22', { op: 0.97 });
  f.stroke([[210, 1364], [300, 1373], [420, 1376], [540, 1371], [626, 1360]], 6, '#6d8a97', { op: 0.5 }); for (const x of [214, 262, 340, 420, 508, 574, 612]) f.stroke([[x, 1300 + f.r() * 20], [x + 2, 1336], [x, 1366]], 5, '#a9c8d6', { op: 0.4 });
  flag([[72, 1378], [112, 1322], [226, 1332], [206, 1392]], 20, '#565d59'); flag([[238, 1396], [270, 1352], [388, 1362], [372, 1398]], 14, '#4f5652'); flag([[560, 1392], [580, 1336], [716, 1322], [722, 1382]], 26, '#5e6560'); flag([[742, 1378], [738, 1340], [828, 1336], [856, 1372]], 18, '#4f5652');
  // a grave slab among them: half a cross and the first letters of a name
  for (const [p, w] of [[[[610, 1380], [628, 1342]], 6], [[[602, 1358], [642, 1355]], 6], [[[656, 1374], [662, 1348], [670, 1373]], 4], [[[658, 1364], [668, 1363]], 3], [[[682, 1346], [684, 1371], [698, 1369]], 4]]) { f.line(p.map(q => add(q, [1.4, 1.8])), w * 0.6, '#aab3aa', { op: 0.6, straight: true }); f.line(p, w * 0.8, INK, { op: 0.85, straight: true }); }
  { const c = [[96, 1344], [128, 1326], [176, 1330], [166, 1350], [120, 1358]]; scab(f, c, '#7f796c', { amp: 7 }); reef(f, scatter(f, c, 12, 15), 13, -1.6); } musselClump(f, [716, 1352], 6, 20, 8, 1.5); weed(f, [250, 1366], 34, 40, -20); weed(f, [566, 1346], 50, 30, -14);
  return f;
}
module.exports = { graspingDeep, heroes: [{ key: 'grasping_deep', name: 'The Grasping Deep', tier: 'elite', w: 1100, h: 1400, flip: true, build: graspingDeep }] };
