// World I, the Abbess of Salt, redrawn (2026-12-22, to art/process/GRADING.md).
// "Her mouth is sewn shut. She preaches anyway." Once an Ostiarius: the order sent her through the first door to seal it
// from the far side; she came back, and they sewed her mouth with their own waxed cord, sealed the ends in lead and sent her
// through again. The sea dried on her. The salt has set her habit like plaster, so her clothes do not hang, they stand:
// the veil blown back and frozen there, the mantle's train stiff on the ground, folds with edges like cut stone. Where the
// crust has broken away the grey-brown wool of the abbey shows, with the black scapular, the rope belt and the key ring.
//   Sides: she faces screen-right, breast turned toward us; near arm = her right. Bolt upright, chin up, weight on the near
//   leg, the far knee just easing the skirt. Both hands clasp the crosier in front of her: the far one above, its fingers
//   coming round toward us; the near one below, its back to us, its great sleeve standing out from the arm.
//   The crook is gilt bronze; it holds the abbey's door, shut. No hole in it (the old one read as an eye): the void has taken a slit out of the
//   mantle instead (worlds/unmade.js).
// Same bones and nearly the same pivots as before (world_I_b.js), so the pole-arm motions play unchanged.
'use strict';
const D = require('./kit_drowned2');
const { K, E, INK, split, side, clip, curve, barrel, band, cel, blush, fold, crease, drop, barnacles, mussel, FLESH, flesh, vein, gripBack, gripOver, wetGround } = D;
const { add, sub, mul, lerp, rot, mix, ell, frame, norm, lp, Fig } = E;

// salt: halite grows in cubes. A cluster of them, each a lit top, a mid face and a shaded face, half sunk in the crust
function cubes(f, c, r, n, spread = 2.2, o = {}) {
  r *= 0.78; n = Math.round(n * 1.9); const a = []; for (let i = 0; i < n; i++) { const t = f.r() * 6.28, q = Math.sqrt(f.r()) * spread * r; a.push([c[0] + Math.cos(t) * q * (o.wx ?? 1), c[1] + Math.sin(t) * q * 0.62 * (o.wy ?? 1), r * (0.35 + Math.pow(f.r(), 1.6) * 1.05), (f.r() - 0.5) * 0.9]); }
  a.sort((p, q) => p[1] - q[1]);
  for (const [x, y, s, t] of a) { const P = (u, v) => add([x, y], rot([u * s, v * s], t)), top = [P(-1, -0.5), P(0, -1), P(1, -0.5), P(0, 0)], L = [P(-1, -0.5), P(0, 0), P(0, 0.95), P(-1, 0.45)], R = [P(1, -0.5), P(0, 0), P(0, 0.95), P(1, 0.45)];
    f.flat(P3([P(-1, 0.4), P(0, 1.1), P(1, 0.5), P(0.2, 1.5), P(-1.1, 0.9)]), '#0e1018', { op: 0.3 });
    const g = f.r() * 0.35, m = c => mix(c, '#8d94a2', g); f.flat(P3(L), m('#7d869a'), { stroke: '#2a2d3a', sw: 0.9 }); f.flat(P3(R), m('#c3c7c8'), { stroke: '#2a2d3a', sw: 0.9 }); f.flat(P3(top), m('#ecebe2'), { stroke: '#2a2d3a', sw: 0.9 }); }
}
// a sheet of crust lying on cloth: a jagged broken edge, a shade thrown under it, its own lumps and pits
function crust(f, pts, off, n) {
  const jag = []; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length], L = E.len(sub(q, p)), k = Math.max(1, Math.round(L / 11)); for (let j = 0; j < k; j++) jag.push(add(lerp(p, q, j / k), j ? [(f.r() - 0.5) * 8, (f.r() - 0.5) * 8] : [0, 0])); });
  f.flat(P3(jag.map(p => add(p, off))), '#05060a', { op: 0.6 }); f.flat(P3(jag), '#a4a9b0', { stroke: INK, sw: 1.8 });
  const b = E.bbox(jag); clip(f, jag.map(p => [...p, 1]), () => { for (let i = 0; i < n * 2; i++) { const x = b[0] + f.r() * (b[2] - b[0]), y = b[1] + f.r() * (b[3] - b[1]), r = 4 + f.r() * 11, e = []; for (let k = 0; k < 6; k++) e.push([x + Math.cos(k * 1.05) * r * (0.7 + f.r() * 0.6), y + Math.sin(k * 1.05) * r * 0.55 * (0.7 + f.r() * 0.6)]); f.flat(P3(e.map(p => add(p, [-2, 3]))), '#4d566c', { op: 0.6 }); f.flat(P3(e), i % 3 ? '#c9ccca' : '#e6e6de', { op: 0.9 }); } });
}
const P3 = pts => 'M' + pts.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join('L') + 'Z';
// a place where the crust has come off: what is under it, the thickness of the salt casting its shade in, cracks running out
function flake(f, pts, under, inside, o = {}) {
  const sh = pts.map(p => [p[0], p[1], 1]), c = E.bbox(pts), m = [(c[0] + c[2]) / 2, (c[1] + c[3]) / 2];
  for (let i = 0; i < pts.length; i += o.every ?? 2) { const d = norm(sub(pts[i], m)), l = (o.crack ?? 22) * (0.6 + f.r() * 0.8), a = add(pts[i], mul(rot(d, (f.r() - 0.5) * 0.9), l * 0.5)), b = add(a, mul(rot(d, (f.r() - 0.5) * 1.2), l * 0.6)); f.line([pts[i], a, b], 1.7, '#34384a', { straight: true, op: 0.75 }); f.line([pts[i], a, b].map(q => add(q, [-1.4, 1.2])), 1, '#fbfaf2', { straight: true, op: 0.6 }); }
  const d = f.part(sh, Object.assign({ shade: 0.2, maxShade: 6, inkW: 1.4, inkHeavy: 2.2, cast: false, k: 0.4 }, under));
  clip(f, d, () => { if (inside) inside(); const e = pts.map(p => add(p, [-(o.deep ?? 5), (o.deep ?? 5) * 1.25])); f.raw(`<path d="${P3(pts)} ${P3(e)}" fill="#0c0b10" fill-rule="evenodd" opacity="0.6"/>`); });
  f.line([...sh, sh[0]].filter((p, i, a) => i === 0 || (p[1] >= m[1] - 4 || p[0] < m[0])).map(q => add([q[0], q[1]], [-1.8, 1.8])), 1.8, '#f7f5ea', { straight: true, op: 0.6 });
}

function abbess() {
  const GY = 1370, f = new Fig(K.foeBase(111, { shadowTint: '#1a2034', mud: '#1d2a2e', grimeY: 1230, groundY: GY, inkW: 2, inkHeavy: 5, wobble: 1.8 }));
  const SALT = '#c6c5bd', SL = '#efeee4', SD = '#5c667c', WOOL = '#72654f', BLK = '#242a38', BL = '#6b7890', GOLD = '#94793c';
  const HB = (o = {}) => Object.assign({ fill: SALT, shadow: SD, light: SL, shade: 0.2, maxShade: 26, tex: 'weave111', texOp: 0.22, inkHeavy: 5 }, o);
  const WL = (o = {}) => Object.assign({ fill: WOOL, shadow: '#2c251d', light: '#a7977a', shade: 0.3, maxShade: 16, tex: 'weave111', texOp: 0.55 }, o);
  const CP = (o = {}) => Object.assign({ fill: BLK, shadow: '#090b13', light: BL, shade: 0.24, maxShade: 24, tex: 'weave111', texOp: 0.4, inkHeavy: 5.4 }, o);
  const GD = (o = {}) => Object.assign({ fill: GOLD, shadow: '#33270f', light: '#d9bf78', shade: 0.4, maxShade: 7, inkW: 1.7, inkHeavy: 3.4, hatch: false }, o);
  const SK = (o = {}) => flesh(f, Object.assign({ fill: '#bdbdb0', light: '#e9e8da', inkW: 1.8, inkHeavy: 3.6 }, o));
  const H = (p, w, o) => fold(f, p, w, SALT, Object.assign({ l: '#fbfaf2', d: '#5a647c', dd: '#333a50' }, o)), C = (p, w, o) => fold(f, p, w, BLK, Object.assign({ l: BL, d: '#0a0c14', lit: 1.2 }, o)), Wf = (p, w, o) => fold(f, p, w, WOOL, o);
  const P = [540, 740], T = [540, 705], N = [551, 356], SN = [468, 414], EN = [452, 616], WN = [646, 662], SF = [618, 420], EF = [612, 566], WF = [662, 566];
  const CX = 694, gN = [CX - 2, 658], gF = [CX, 562];
  f.joint('pelvis', P).joint('torso', T, 'pelvis').joint('head', N, 'torso');
  const HC = [574, 262], hA = -0.03, HH = 170, hF = frame(HC, hA, HH), h = p => hF([p])[0];
  f.joint('veil', h([-0.35, -0.34]), 'head');
  f.joint('upperarm_n', SN, 'torso').joint('forearm_n', EN, 'upperarm_n').joint('hand_n', gN, 'forearm_n').joint('crosier', gN, 'hand_n');
  f.joint('upperarm_f', SF, 'torso').joint('forearm_f', EF, 'upperarm_f').joint('hand_f', gF, 'forearm_f').joint('cope', [521, 392], 'torso');
  f.joint('thigh_n', [506, 754], 'pelvis').joint('shin_n', [502, 1047], 'thigh_n').joint('foot_n', [510, 1320], 'shin_n');
  f.joint('thigh_f', [582, 754], 'pelvis').joint('shin_f', [612, 1047], 'thigh_f').joint('foot_f', [640, 1320], 'shin_f');

  f.bone('root'); wetGround(f, [500, 1368], 330, 20, 0.5);
  // ---- the far side of the mantle, seen past her: its lining dark behind the staff
  f.bone('cope');
  { const d = f.part([[600, 384], [646, 404], [676, 470], [690, 580], [696, 740], [706, 900], [716, 1060], [734, 1220], [768, 1340], [784, 1364, 1], [740, 1356], [700, 1366], [640, 1360], [600, 1000]], CP({ fill: '#1c2130' })); clip(f, d, () => { C([[660, 440], [676, 640], [690, 900], [730, 1330]], 24, { open: 1, lit: 0.7 }); C([[640, 420], [656, 700], [676, 1000], [700, 1350]], 20, { open: 1, lit: 0.5 }); f.flat([[640, 1290], [800, 1280], [800, 1380], [640, 1380]], '#aab2ba', { op: 0.18 }); }); cubes(f, [752, 1346], 6, 8, 4); }
  // ---- feet: the toe of one black shoe breaks the hem
  for (const [s, x, c] of [['f', 640, '#23232a'], ['n', 512, '#1c1c22']]) { f.bone('shin_' + s); f.part([[x - 26, 1120], [x + 20, 1120], [x + 16, 1330], [x - 20, 1330]], { fill: '#2a2c36', shadow: '#0d0e14' }); f.bone('foot_' + s); f.part([[x - 26, 1316], [x + 20, 1312], [x + 52, 1336], [x + 86, 1350], [x + 94, 1362], [x + 86, 1370, 1], [x - 34, 1370, 1], [x - 38, 1346]], { fill: c, shadow: '#08080c', light: '#7c7c86', shade: 0.36, inkHeavy: 4 }); f.stroke([[x + 24, 1330], [x + 54, 1346], [x + 82, 1354]], 4, '#8f93a0', { op: 0.6 }); }

  // ---- far arm: the upper sleeve past the breast
  f.bone('upperarm_f'); { const d = f.part([[596, 392], [636, 402], [662, 440], [672, 500], [676, 560], [660, 604], [620, 606], [600, 540]], HB({ fill: '#a9acae' })); clip(f, d, () => { cel(f, [[590, 440], [640, 470], [652, 610], [590, 610]], SD, 0.5, 0.5); H([[656, 440], [640, 500], [650, 580]], 14); }); }

  // ---- the habit: one garment, shoulders to floor, over a straight back, a breast, a belted waist, a hip and one eased knee
  const GW = [[522, 366], [474, 384], [444, 416], [440, 480], [452, 570], [470, 648], [476, 694], [456, 730], [440, 800], [430, 900], [422, 1020], [410, 1140], [392, 1250], [372, 1330], [364, 1362, 1], [398, 1368], [430, 1352], [462, 1366], [494, 1370], [520, 1350, 1], [548, 1364], [584, 1368], [612, 1346, 1], [640, 1358], [672, 1366], [700, 1348], [722, 1360, 1],
    [708, 1290], [694, 1200], [684, 1110], [682, 1040], [676, 980], [660, 900], [646, 820], [636, 756], [622, 694], [630, 640], [650, 580], [664, 510], [660, 450], [640, 406], [600, 378]];
  split(f, () => {
    const d = f.part(GW, HB({ maxShade: 34, inkHeavy: 6 }));
    clip(f, d, () => {
      cel(f, [[430, 380], [486, 400], [482, 560], [498, 690], [478, 760], [470, 900], [466, 1100], [440, 1250], [420, 1390], [340, 1390], [400, 1100]], SD, 0.5, 0.5);                       // the side turned from the light
      cel(f, [[560, 420], [620, 420], [648, 470], [648, 530], [622, 584], [592, 560], [566, 500]], '#fbfaf2', 0.5, 0); cel(f, [[588, 440], [626, 450], [636, 500], [610, 540]], '#ffffff', 0.4, 0);   // breast
      cel(f, [[566, 760], [610, 790], [640, 880], [662, 980], [672, 1040], [650, 1070], [618, 1020], [590, 920]], '#fbfaf2', 0.5, 0); cel(f, [[618, 940], [650, 980], [664, 1036], [640, 1050]], '#ffffff', 0.45, 0); // the far thigh and its knee
      cel(f, [[470, 752], [500, 770], [520, 860], [522, 980], [500, 1010], [484, 900]], '#fbfaf2', 0.3, 0);                                                                                     // near hip
      cel(f, [[470, 700], [540, 716], [626, 704], [640, 740], [600, 752], [520, 752], [464, 736]], '#3b435a', 0.4, 0.5);                                                                      // under the belt's blousing
      H([[490, 400], [508, 470], [560, 520]], 20, { op: 0.8 }); H([[640, 430], [616, 490], [574, 530]], 18, { op: 0.8 }); H([[472, 470], [492, 560], [500, 680]], 18); H([[656, 520], [628, 590], [610, 680]], 17); H([[520, 560], [528, 620], [532, 690]], 13, { op: 0.9 }); H([[580, 580], [574, 630], [568, 690]], 13, { op: 0.8 });
      // the skirt: gathers at the belt; long stiff pipes from hip and knee, their edges set hard
      for (const [x, x1, y1, w] of [[492, 476, 800, 14], [514, 506, 830, 15], [540, 540, 810, 13], [566, 576, 830, 15], [590, 612, 810, 13], [610, 634, 790, 11]]) H([[x, 716], [(x + x1) / 2, (716 + y1) / 2], [x1, y1]], w, { op: 0.8 });
      H([[474, 780], [456, 960], [440, 1140], [404, 1360]], 34, { open: 1 }); H([[512, 820], [500, 1000], [486, 1180], [462, 1364]], 34, { open: 1 }); H([[566, 980], [544, 1100], [530, 1230], [520, 1352]], 32, { open: 1 });
      H([[540, 860], [580, 960], [650, 1016]], 22, { op: 0.7 }); H([[556, 940], [596, 1040], [660, 1070]], 22, { op: 0.8 });
      H([[622, 1070], [606, 1180], [604, 1260], [612, 1350]], 28, { open: 1 }); H([[660, 1076], [660, 1180], [672, 1270], [690, 1352]], 26, { open: 1 }); H([[590, 1060], [570, 1170], [566, 1270], [568, 1362]], 20, { open: 1, op: 0.8 });
      // cracks in the crust where the knee has moved it
      for (const l of [[[600, 1000], [628, 1012], [640, 1002], [672, 1016]], [[628, 1012], [634, 1040], [622, 1064], [630, 1092]], [[466, 860], [492, 876], [506, 868], [530, 884]], [[492, 876], [488, 906], [500, 930]], [[560, 640], [584, 630], [604, 642], [626, 632]]]) { f.line(l, 2.2, '#2b3044', { straight: true, op: 0.85 }); f.line(l.map(p => add(p, [-1.6, 1.8])), 1.2, '#ffffff', { straight: true, op: 0.7 }); }
      // the wet at the foot: the salt gone grey, a tide of it higher up
      f.flat([[330, 1310], [420, 1290], [480, 1312], [540, 1292], [610, 1310], [680, 1290], [760, 1312], [760, 1390], [330, 1390]], '#3b4a50', { op: 0.34 });
    });
    // the abbey's wool, where the crust is gone: at the hem, over the knee's crack, under the breast
    clip(f, d, () => {
    const ribs = (x0, y0, x1, y1) => () => { for (let i = 0; i < 5; i++) { const x = x0 + (x1 - x0) * (i + 0.5) / 5; Wf([[x + 4, y0], [x, (y0 + y1) / 2], [x - 4, y1]], 11, {}); } };
    flake(f, [[402, 1286], [430, 1272], [446, 1290], [478, 1280], [492, 1300], [524, 1288], [540, 1306], [560, 1300], [556, 1352], [520, 1352], [494, 1372], [462, 1368], [430, 1354], [398, 1370], [380, 1352], [384, 1318]], WL(), ribs(384, 1270, 556, 1376), { deep: 7, every: 2 });
    flake(f, [[628, 1310], [652, 1296], [668, 1312], [690, 1300], [708, 1330], [700, 1350], [672, 1366], [640, 1358], [622, 1342]], WL(), ribs(620, 1290, 710, 1376), { deep: 7 });
    flake(f, [[596, 878], [622, 868], [634, 890], [628, 926], [640, 952], [616, 960], [602, 936], [588, 908]], WL(), () => Wf([[600, 880], [612, 920], [630, 950]], 11), { every: 1, crack: 26 });
    flake(f, [[486, 1080], [508, 1070], [520, 1096], [512, 1140], [494, 1150], [482, 1120]], WL(), () => Wf([[504, 1072], [498, 1110], [496, 1150]], 11), { every: 1, crack: 26 });
    });
    for (const [x, y, r, n, s] of [[456, 1268, 7, 10, 3], [590, 1286, 6, 8, 3], [668, 1284, 6, 7, 2.4], [646, 1046, 5, 6, 2], [480, 790, 6, 8, 2.4], [640, 560, 6, 8, 2], [420, 1200, 7, 9, 2.6]]) cubes(f, [x, y], r, n, s);
  }, [['pelvis', side([540, 690], [0, 1])], ['torso', side([540, 740], [0, -1])]]);

  // ---- the scapular of an Ostiarius: a strip of black down the front, the crust cracked off it in plates
  f.bone('pelvis');
  { const S0 = [[560, 720], [616, 712], [634, 790], [652, 870], [668, 960], [674, 1040], [670, 1120], [664, 1190, 1], [650, 1180], [636, 1202, 1], [620, 1186], [604, 1206, 1], [596, 1190], [600, 1110], [600, 1030], [588, 940], [574, 850], [564, 780]];
    f.flat(S0.map(p => add(p, [-9, 8])), '#20263a', { op: 0.4 }); const d = f.part(S0, CP({ fill: '#25262c', maxShade: 14, inkHeavy: 4.4 }));
    clip(f, d, () => { C([[580, 740], [592, 830], [620, 930]], 14); C([[604, 730], [622, 830], [650, 950]], 13); C([[606, 1000], [640, 1040], [676, 1030]], 14, { op: 0.8 }); C([[632, 1050], [626, 1120], [632, 1200]], 18, { open: 1 }); C([[658, 1050], [658, 1120], [658, 1190]], 15, { open: 1 });
      // the door she was sent to seal, worked in tarnished thread, half under the crust
      const c = [634, 1108], A = k => [[-21, 28], [-21, -8], [-14, -24], [0, -32], [14, -24], [21, -8], [21, 28]].map(p => add(c, mul(p, k))); f.line(A(1), 6.4, '#0d0d12'); f.line(A(1), 3.4, '#a58a4a', { dash: '7 1.4' }); for (const x of [-8, 6]) f.line([[c[0] + x, c[1] - 22], [c[0] + x, c[1] + 26]], 1.8, '#8a7442', { dash: '5 2', op: 0.8 }); f.line([[c[0] - 25, c[1] + 29], [c[0] + 25, c[1] + 29]], 3.4, '#a58a4a', { dash: '7 1.4' }); f.line([[c[0] + 13, c[1] + 2], [c[0] + 13, c[1] + 10]], 3, '#a58a4a'); });
    // plates of salt still on it
    for (const p of [[[566, 760], [600, 752], [622, 764], [630, 800], [604, 816], [586, 800], [570, 812]], [[600, 884], [636, 872], [654, 896], [660, 940], [632, 950], [622, 926], [604, 928]], [[606, 1150], [628, 1140], [648, 1152], [668, 1146], [664, 1190], [650, 1180], [636, 1202], [620, 1186], [604, 1206], [598, 1186]]]) { f.flat(P3(p.map(q => add(q, [-5, 6]))), '#05060a', { op: 0.5 }); const e = f.part(p.map(q => [...q, 1]), HB({ inkHeavy: 3, inkW: 1.6, maxShade: 9, cast: false, k: 0.4 })); clip(f, e, () => { H([lerp(p[0], p[1], 0.6), lerp(p[2], p[5], 0.5), p[4]], 9, { op: 0.7 }); }); }
    cubes(f, [604, 806], 5, 7, 2.6); cubes(f, [640, 944], 5, 6, 2.4); }
  // ---- the rope belt: twice round, knotted at the near front, three knots in its tail; the ring of iron keys hangs from it
  f.bone('torso');
  const rope = (pts, w) => { const c = curve(pts, 7); f.line(c, w + 4.6, INK); f.line(c, w, '#8d7f5f'); let acc = 0; for (let i = 0; i < c.length - 1; i++) { const L = E.len(sub(c[i + 1], c[i])), d = norm(sub(c[i + 1], c[i])), n = [-d[1], d[0]]; for (let s = acc; s < L; s += 7) { const p = add(c[i], mul(d, s)); f.line([add(add(p, mul(n, -w * 0.46)), mul(d, -2.6)), add(add(p, mul(n, w * 0.46)), mul(d, 2.6))], 1.8, '#352c1e', { op: 0.85 }); f.line([add(add(p, mul(n, -w * 0.36)), mul(d, 1)), add(add(p, mul(n, w * 0.1)), mul(d, 3))], 1.7, '#cbbb8e', { op: 0.7 }); } acc = (acc - L) % 7; if (acc < 0) acc += 7; } };
  clip(f, GW, () => { rope([[466, 694], [500, 708], [546, 716], [590, 712], [630, 698]], 9); rope([[464, 706], [500, 721], [546, 729], [592, 725], [632, 711]], 9); });
  { f.bone('pelvis'); rope([[542, 730], [546, 830], [556, 930], [554, 1020]], 8.4); for (const [x, y] of [[547, 856], [555, 926], [555, 998]]) { f.part([[x - 11, y - 7], [x, y - 12], [x + 11, y - 6], [x + 12, y + 5], [x + 2, y + 12], [x - 10, y + 8]], { fill: '#8d7f5f', shadow: '#2f2719', light: '#cbbb8e', shade: 0.42, maxShade: 6, inkW: 1.6, inkHeavy: 2.8, hatch: false }); crease(f, [[x - 9, y + 4], [x, y - 4], [x + 10, y - 2]], 2.4); crease(f, [[x - 3, y - 10], [x + 3, y], [x + 1, y + 10]], 2); }
    for (const g of [-5, -1.6, 1.6, 5]) f.stroke([[554 + g * 0.5, 1018], [554 + g, 1032], [554 + g * 1.7, 1044 + (g > 0 ? 5 : 0)]], 3, '#9b8d6c');
    f.bone('torso'); f.part([[522, 706], [540, 700], [554, 712], [556, 728], [542, 740], [524, 734], [516, 720]], { fill: '#8d7f5f', shadow: '#2f2719', light: '#cbbb8e', shade: 0.4, maxShade: 9, inkW: 1.8, inkHeavy: 3.4, hatch: false }); crease(f, [[519, 726], [536, 716], [554, 722]], 3); crease(f, [[530, 704], [540, 718], [538, 738]], 2.6); }
  f.bone('pelvis');
  { const r = [492, 858], IR = (o = {}) => Object.assign({ fill: '#5b5a5c', shadow: '#17171d', light: '#a9a8a4', shade: 0.42, maxShade: 5, inkW: 1.6, inkHeavy: 2.8, hatch: false }, o);
    { const st = curve([[482, 712], [478, 750], [486, 800], [490, 830]], 5); f.line(st, 8.4, INK); f.line(st, 4.8, '#4a3424'); f.line(st.map(p => add(p, [1.2, 0])), 1.2, '#8f6c4a', { op: 0.7 }); }
    const key = (a, l, k) => { const F = frame(add(r, [Math.sin(-a) * 26, 22]), a, 1); // each key: a bow like a bent bar, a stem, two wards, all hung from the ring by the bow
      f.part(F([[-5, -4], [5, -4], [5, l], [-5, l]]), IR({ k: 0.3, maxShade: 3 })); const bw = l - 4; f.part(F(k ? [[4, bw - 26], [19, bw - 26], [19, bw - 16], [11, bw - 16], [11, bw - 10], [21, bw - 10], [21, bw + 2], [4, bw + 2]] : [[4, bw - 22], [22, bw - 22], [22, bw - 14], [14, bw - 12], [22, bw - 8], [20, bw + 2], [4, bw + 2]]), IR({ k: 0.2, maxShade: 3 }));
      f.line(F([[-14, -6], [-13, 10], [0, 16], [13, 10], [14, -6]]), 8, INK); f.line(F([[-14, -6], [-13, 10], [0, 16], [13, 10], [14, -6]]), 4, '#6d6c6c'); f.flat(F([[-4, l * 0.4], [4, l * 0.36], [4, l * 0.6], [-4, l * 0.62]]), '#8a4c2a', { op: 0.6 }); };
    key(0.34, 104, 0); key(0.12, 122, 1); key(-0.1, 110, 0); key(-0.32, 94, 1);
    const ro = ell(r, 30, 31, 0, 22); f.line(ro.concat([ro[0]]), 9.6, INK); f.line(ro.concat([ro[0]]), 5.4, '#66656a'); f.line(ro.slice(15, 22), 1.8, '#bdbcb6', { op: 0.8 }); cubes(f, [484, 886], 4.6, 6, 2.6); cubes(f, [518, 932], 4, 4, 2); }

  // ---- near upper arm (nearly all of it is under the mantle)
  f.bone('upperarm_n'); { const d = f.part([[486, 390], [448, 398], [424, 440], [418, 520], [420, 600], [440, 648], [480, 648], [500, 590], [506, 480]], HB()); clip(f, d, () => { cel(f, [[410, 400], [450, 420], [450, 660], [410, 660]], SD, 0.55, 0.5); H([[494, 540], [460, 580], [426, 580]], 16); H([[488, 440], [462, 500], [452, 590]], 15); }); }

  // ---- the mantle: from the clasp over the near shoulder and arm, down her back to a train that stands where it dried
  f.bone('cope');
  { const M = [[604, 392, 1], [566, 380], [520, 366], [470, 372], [424, 398], [398, 446], [388, 530], [384, 640], [372, 780], [350, 920], [318, 1070], [276, 1210], [226, 1310], [176, 1362, 1], [232, 1358], [276, 1372], [330, 1356], [372, 1370], [410, 1356], [446, 1362, 1], [448, 1240], [456, 1100], [466, 960], [470, 840], [462, 740], [456, 660], [470, 590], [504, 520], [552, 456], [600, 416]];
    const d = f.part(M, CP({ maxShade: 34, inkHeavy: 6.4 }));
    clip(f, d, () => {
      cel(f, [[380, 420], [420, 440], [412, 640], [404, 820], [380, 960], [340, 1140], [280, 1290], [230, 1390], [140, 1390], [300, 1080], [360, 800]], '#05060c', 0.6, 0.4);
      cel(f, [[470, 384], [520, 384], [560, 404], [528, 440], [480, 470], [446, 520], [436, 470], [444, 414]], BL, 0.42, 0); cel(f, [[484, 392], [524, 396], [500, 420], [466, 440]], '#a9b6c8', 0.4, 0);   // light on the round of the shoulder
      cel(f, [[426, 560], [448, 600], [446, 640], [430, 660], [420, 610]], BL, 0.45, 0);
      C([[540, 392], [478, 452], [434, 560], [424, 640]], 24, { op: 0.9 }); C([[566, 410], [516, 476], [470, 560], [446, 650]], 20, { op: 0.9 }); C([[500, 380], [440, 430], [408, 540]], 18, { op: 0.8 });
      C([[448, 636], [424, 660], [402, 656]], 15, { lit: 0.35, op: 0.9 }); C([[454, 664], [430, 688], [408, 688]], 13, { op: 0.7, lit: 0.3 });           // bent at her elbow
      C([[440, 690], [430, 900], [404, 1120], [372, 1366]], 40, { open: 1 }); C([[416, 700], [396, 880], [350, 1090], [276, 1360]], 40, { open: 1 }); C([[394, 740], [366, 920], [310, 1110], [226, 1350]], 32, { open: 1 }); C([[456, 760], [450, 960], [436, 1160], [418, 1360]], 26, { open: 1 });
      f.flat([[120, 1290], [230, 1268], [300, 1296], [360, 1272], [420, 1292], [480, 1276], [480, 1400], [120, 1400]], '#c2c6c6', { op: 0.2 });
      // salt creeping up out of the hem in a crust with a broken edge
      const cr = [[150, 1380], [190, 1344], [214, 1330], [232, 1338], [252, 1310], [276, 1326], [292, 1300], [318, 1322], [340, 1312], [356, 1330], [384, 1304], [402, 1322], [424, 1310], [440, 1324], [460, 1316], [460, 1390]]; crust(f, cr, [-3, -5], 34);
    });
    // the orphrey: a band of old gold needlework down the mantle's edge, from the clasp to the ground; doors under arches, worn
    const e1 = curve([[596, 404], [548, 444], [498, 510], [460, 586], [447, 660], [452, 740], [460, 840], [456, 960], [446, 1100], [438, 1240], [434, 1352]], 8), n = e1.length, ed = e1.map((p, i) => { const a = e1[Math.max(0, i - 1)], b = e1[Math.min(n - 1, i + 1)], d2 = norm(sub(b, a)); return [p, d2, [-d2[1], d2[0]]]; });
    const od = f.part(band(e1, e1.map(() => 25)), { fill: '#5c4a26', shadow: '#1c150a', light: '#a98e50', shade: 0.3, maxShade: 6, inkW: 1.8, inkHeavy: 3.4, tex: 'weave111', texOp: 0.5, cast: false });
    clip(f, od, () => { for (const s of [-9, 9]) f.line(ed.map(([p, , m]) => add(p, mul(m, s))), 2.2, '#b0954f', { op: 0.85, dash: '6 1.6' });
      let acc = 14; for (let i = 0; i < n - 1; i++) { const L = E.len(sub(e1[i + 1], e1[i])); while (acc < L) { const [p0, d2, m] = ed[i], p = add(p0, mul(d2, acc)), Q = (u, v) => add(add(p, mul(m, u)), mul(d2, v)), worn = f.r(); if (worn > 0.24) { f.line([Q(-5, 12), Q(-5, -4), Q(0, -11), Q(5, -4), Q(5, 12)], 2.2, '#c6aa60', { op: worn > 0.5 ? 0.9 : 0.5 }); f.line([Q(0, -4), Q(0, 11)], 1.4, '#c6aa60', { op: 0.6 }); } f.line([Q(-8, 17), Q(8, 17)], 1.8, '#b0954f', { op: 0.7 }); acc += 34; } acc -= L; } });
    for (const [x, y, r, k, s] of [[430, 410, 6.5, 10, 3], [402, 480, 6, 7, 2.2], [452, 780, 5.6, 6, 1.8], [450, 1060, 6, 7, 2], [300, 1306, 8, 14, 5], [400, 1310, 8, 12, 4], [214, 1338, 7, 10, 3.6]]) cubes(f, [x, y], r, k, s);
    D.unmade(f, [350, 1130], 11, 38, 0.34); mussel(f, [330, 1336], 0.3, 1.7); mussel(f, [350, 1344], -0.4, 1.4); barnacles(f, [[396, 520, 9], [390, 540, 8], [404, 540, 7], [394, 560, 6.5]]);
  }

  // ---- the head: throat and wimple pleated and set like plaster; the face in it
  f.bone('head');
  { const g = [[498, 330], [486, 366], [492, 404], [516, 434], [552, 452], [588, 448], [622, 424], [634, 392], [626, 360], h([0.36, 0.52]), h([0.1, 0.5]), h([-0.24, 0.24])], d = f.part(g, HB({ inkHeavy: 4.4, maxShade: 16 }));
    clip(f, d, () => { cel(f, [[480, 330], [516, 344], [522, 400], [548, 460], [480, 460]], SD, 0.55, 0.5); cel(f, [h([0.36, 0.5]), h([0.06, 0.48]), h([-0.2, 0.3]), h([-0.1, 0.62]), h([0.14, 0.72]), h([0.36, 0.66])], '#3b435a', 0.55, 0.5);
      for (const [a, b, c, w] of [[h([-0.2, 0.36]), [510, 384], [512, 430], 13], [h([-0.08, 0.5]), [536, 396], [540, 450], 13], [h([0.06, 0.58]), [562, 400], [566, 454], 13], [h([0.2, 0.62]), [588, 398], [592, 450], 12], [h([0.32, 0.6]), [612, 390], [616, 432], 11]]) H([a, b, c], w, { open: 1 });
      f.line([[498, 392], [520, 414], [552, 430], [588, 426], [624, 402]], 1.6, '#3b435a', { op: 0.6, dash: '6 4' }); }); cubes(f, [508, 424], 6, 8, 2.6); cubes(f, [608, 430], 5.4, 6, 2.2); }
  const wm = f.part(hF([[0.42, -0.26], [0.4, -0.4], [0.22, -0.52], [-0.04, -0.54], [-0.28, -0.44], [-0.42, -0.2], [-0.44, 0.06], [-0.38, 0.3], [-0.24, 0.48], [-0.04, 0.6], [0.18, 0.67], [0.34, 0.65], [0.385, 0.58], [0.3, 0.5], [0.2, 0.2], [0.2, -0.1]]), HB({ inkHeavy: 4.6, maxShade: 14 }));
  clip(f, wm, () => { cel(f, hF([[-0.5, -0.3], [-0.26, -0.26], [-0.22, 0.08], [-0.12, 0.34], [0.06, 0.54], [0.4, 0.62], [0.4, 0.8], [-0.5, 0.8]]), SD, 0.5, 0.5); H(hF([[0.06, -0.5], [-0.14, -0.3], [-0.2, 0.0]]), 14); H(hF([[-0.3, -0.36], [-0.32, 0.0], [-0.16, 0.36]]), 14); H(hF([[-0.38, 0.0], [-0.28, 0.3], [-0.06, 0.54]]), 13); H(hF([[-0.02, 0.36], [0.1, 0.52], [0.34, 0.59]]), 12);
    for (const l of [[[-0.3, 0.12], [-0.2, 0.16], [-0.16, 0.26], [-0.06, 0.3]], [[-0.2, 0.16], [-0.12, 0.08]]]) { f.line(hF(l), 2, '#2b3044', { straight: true, op: 0.8 }); f.line(hF(l).map(p => add(p, [-1.4, 1.6])), 1.1, '#fff', { straight: true, op: 0.7 }); } });
  const face = [[0.36, -0.26], [0.378, -0.17], [0.342, -0.08], [0.356, -0.01], [0.404, 0.07], [0.445, 0.13], [0.43, 0.165], [0.366, 0.182], [0.37, 0.22], [0.398, 0.25], [0.386, 0.283], [0.398, 0.314], [0.372, 0.345], [0.374, 0.39], [0.386, 0.44], [0.35, 0.5], [0.27, 0.53], [0.15, 0.49], [0.02, 0.37], [-0.08, 0.2], [-0.12, -0.02], [-0.08, -0.2], [0.06, -0.3], [0.22, -0.32]];
  const df = f.part(hF(face), SK({ shade: 0.18, maxShade: 12, cast: false }));
  clip(f, df, () => {
    cel(f, hF([[-0.16, -0.32], [0.02, -0.28], [-0.03, -0.04], [0.02, 0.14], [0.1, 0.3], [0.18, 0.42], [0.34, 0.47], [0.3, 0.6], [-0.2, 0.55]]), '#4c5068', 0.5, 0.5);
    cel(f, hF([[0.12, 0.13], [0.22, 0.17], [0.262, 0.26], [0.25, 0.38], [0.16, 0.41], [0.08, 0.3], [0.06, 0.2]]), '#42465e', 0.6, 0.5);                                     // the cheek sucked in behind the stitches
    cel(f, hF([[0.06, -0.15], [0.18, -0.19], [0.33, -0.16], [0.345, -0.05], [0.28, 0.02], [0.14, 0.03], [0.05, -0.03]]), '#54506c', 0.62, 0.4);                          // sunk socket
    cel(f, hF([[0.04, 0.05], [0.16, 0.055], [0.27, 0.085], [0.22, 0.135], [0.1, 0.12]]), '#f6f5ea', 0.6, 0); cel(f, hF([[0.12, -0.3], [0.32, -0.28], [0.36, -0.2], [0.2, -0.22], [0.08, -0.22]]), '#f6f5ea', 0.45, 0); cel(f, hF([[0.27, 0.43], [0.36, 0.42], [0.35, 0.48], [0.29, 0.49]]), '#f6f5ea', 0.4, 0);
    f.stroke(hF([[0.3, 0.17], [0.245, 0.21], [0.22, 0.27]]), 5, '#2b2a3e', { op: 0.7 }); crease(f, hF([[0.27, 0.4], [0.32, 0.39], [0.37, 0.395]]), 3, 0.55);
    for (const q of [[[-0.02, -0.1], [-0.05, -0.02], [-0.03, 0.06]], [[0.02, -0.04], [-0.01, 0.02]]]) crease(f, hF(q), 2.2, 0.55); crease(f, hF([[0.1, -0.25], [0.2, -0.262], [0.31, -0.24]]), 2.4, 0.5); crease(f, hF([[0.14, -0.22], [0.24, -0.225], [0.32, -0.21]]), 2, 0.4);
    // salt dried on the skin, cracked where the face moves
    for (const p of [[[-0.03, 0.1], [0.02, 0.075], [0.05, 0.095], [0.1, 0.09], [0.115, 0.14], [0.08, 0.165], [0.09, 0.2], [0.03, 0.195], [0.0, 0.23], [-0.04, 0.18], [-0.02, 0.14]], [[0.26, -0.29], [0.34, -0.27], [0.35, -0.2], [0.29, -0.19]], [[0.19, 0.42], [0.25, 0.41], [0.27, 0.47], [0.21, 0.49]]]) { f.flat(P3(hF(p).map(q => add(q, [-2.5, 3]))), '#2b2f44', { op: 0.55 }); f.flat(P3(hF(p)), '#cfd1cb', { stroke: '#4a4f64', sw: 1.3 }); f.flat(P3(hF(p).map((q, i, z) => lerp(q, z[(i + 3) % z.length], 0.3))), '#efeee6', { op: 0.8 }); const b = hF(p), c = [(b[0][0] + b[2][0]) / 2, (b[0][1] + b[2][1]) / 2]; for (const q of [b[0], b[2], b[3]]) f.line([c, q], 1.2, '#5a6076', { op: 0.8 }); }
  });
  // nose: a fine high bridge
  f.stroke(hF([[0.345, -0.09], [0.345, 0.0], [0.325, 0.07], [0.315, 0.12]]), 3.4, '#3b3b52', { op: 0.6 }); f.stroke(hF([[0.31, 0.105], [0.288, 0.142], [0.318, 0.175], [0.365, 0.182]]), 3.8, INK, { op: 0.85 }); f.flat(hF([[0.35, 0.166], [0.38, 0.152], [0.408, 0.162], [0.385, 0.178]]), '#15131b'); f.stroke(hF([[0.385, 0.045], [0.42, 0.1], [0.425, 0.135]]), 5, '#fbfaf0', { op: 0.8 });
  // the eye: open and burning in its hollow; the iris pale, set high under the lid, looking over everyone's head
  f.flat(hF([[0.1, -0.06], [0.16, -0.104], [0.235, -0.108], [0.312, -0.062], [0.245, -0.034], [0.165, -0.032]]), '#dfe0d2', { stroke: INK, sw: 1.6 }); clip(f, hF([[0.1, -0.06], [0.16, -0.104], [0.235, -0.108], [0.312, -0.062], [0.245, -0.034], [0.165, -0.032]]), () => { f.flat(hF(ell([0.232, -0.08], 0.034, 0.036, 0, 14)), '#5f8d96'); f.flat(hF(ell([0.232, -0.08], 0.034, 0.036, 0, 14).slice(7, 14)), '#2f4c58', { op: 0.6 }); f.flat(hF(ell([0.236, -0.08], 0.012, 0.014, 0, 9)), '#0b0d12'); f.flat(hF(ell([0.246, -0.092], 0.009, 0.008, 0, 7)), '#ffffff'); f.stroke(hF([[0.1, -0.05], [0.16, -0.042], [0.2, -0.036]]), 2.6, '#a86a5e', { op: 0.6 }); });
  f.stroke(hF([[0.085, -0.055], [0.15, -0.108], [0.235, -0.116], [0.32, -0.06]]), 5.4, INK); f.stroke(hF([[0.1, -0.05], [0.165, -0.026], [0.25, -0.028], [0.31, -0.054]]), 2.8, INK, { op: 0.85 }); crease(f, hF([[0.09, -0.11], [0.16, -0.142], [0.25, -0.142], [0.32, -0.105]]), 2.6, 0.7); crease(f, hF([[0.09, -0.01], [0.17, 0.022], [0.27, 0.012]]), 2.6, 0.6); crease(f, hF([[0.12, 0.03], [0.19, 0.05], [0.26, 0.04]]), 2, 0.4);
  f.stroke(hF([[0.04, -0.17], [0.14, -0.215], [0.25, -0.195], [0.36, -0.145]]), 6, '#8f8f8a'); f.stroke(hF([[0.06, -0.165], [0.15, -0.2], [0.26, -0.182], [0.35, -0.14]]), 2.4, '#3a3b44', { op: 0.8 });
  // the mouth: two lips drawn in and dead white, seven stitches of the abbey's waxed cord through them, the ends sealed in lead
  f.flat(hF([[0.2, 0.262], [0.29, 0.25], [0.398, 0.25], [0.388, 0.282], [0.3, 0.284]]), '#8b8597', { op: 0.9 }); f.flat(hF([[0.2, 0.29], [0.3, 0.288], [0.39, 0.286], [0.398, 0.314], [0.32, 0.328], [0.24, 0.316]]), '#a19cab', { op: 0.9 }); f.stroke(hF([[0.165, 0.285], [0.24, 0.284], [0.31, 0.29], [0.392, 0.283]]), 4.4, INK);
  { const st = [0.19, 0.222, 0.255, 0.288, 0.321, 0.353, 0.384]; st.forEach((x, i) => { const a = h([x - 0.004, 0.236 + (i % 2) * 0.008]), b = h([x + (i < 5 ? 0.018 : 0.008), 0.33 - (i % 3) * 0.008]); f.flat(ell(a, 3.4, 2.8, 0, 8), '#3a1a18'); f.flat(ell(b, 3.4, 2.8, 0, 8), '#3a1a18'); f.line([a, add(lerp(a, b, 0.5), [1.6, 0]), b], 5, INK); f.line([a, add(lerp(a, b, 0.5), [1.6, 0]), b], 2.8, '#c9b684'); f.line([add(a, [0.6, 1]), add(lerp(a, b, 0.5), [2.2, 0])], 1, '#f3e6bd', { op: 0.8 }); f.stroke([add(b, [0, 2]), add(b, [-0.6, 8 + (i % 3) * 5])], 2.2, '#5c2420', { op: 0.7 }); });
    const a = h([0.176, 0.3]), c = curve([a, add(a, [-4, 22]), add(a, [2, 48]), add(a, [-2, 74])], 6); f.line(c, 5, INK); f.line(c, 2.6, '#c9b684'); const s = add(a, [-2, 86]); f.part([[-13, -12], [0, -15], [13, -11], [15, 2], [10, 14], [-3, 16], [-14, 9]].map(p => add(s, p)), { fill: '#75777c', shadow: '#24262e', light: '#c4c5c4', shade: 0.4, maxShade: 5, inkW: 1.7, inkHeavy: 3, hatch: false }); f.line([[-6, 9], [-6, -3], [0, -9], [6, -3], [6, 9]].map(p => add(s, p)), 2.2, '#2c2e36', { op: 0.85 }); f.line([[0, -4], [0, 8]].map(p => add(s, p)), 1.6, '#2c2e36', { op: 0.7 }); }
  { const b = f.part(hF([[0.43, -0.3], [0.41, -0.2], [0.26, -0.235], [0.08, -0.225], [-0.06, -0.12], [-0.14, 0.06], [-0.2, 0.0], [-0.13, -0.22], [0.04, -0.37], [0.24, -0.42], [0.4, -0.39]]), HB({ fill: '#d3d2c9', maxShade: 8, inkHeavy: 3.8, cast: false })); clip(f, b, () => { H(hF([[0.22, -0.42], [0.16, -0.32], [0.18, -0.23]]), 8, { op: 0.8 }); H(hF([[0.0, -0.34], [0.0, -0.24], [0.04, -0.18]]), 8, { op: 0.8 }); H(hF([[-0.12, -0.18], [-0.1, -0.06], [-0.12, 0.04]]), 7, { op: 0.8 }); }); }

  // ---- the veil: thrown back by a sea that is gone, and set there. Its folds end in broken edges, salt along every one
  f.bone('veil');
  { const V = [h([0.47, -0.27]), h([0.5, -0.42]), h([0.34, -0.6]), h([0.08, -0.7]), h([-0.2, -0.68]), h([-0.44, -0.54]), h([-0.66, -0.3]), h([-0.9, -0.06]), h([-1.2, 0.1]), h([-1.52, 0.18]), h([-1.44, 0.28]), h([-1.62, 0.42]), h([-1.36, 0.46]), h([-1.3, 0.62]), h([-1.44, 0.78]), h([-1.16, 0.76]), h([-1.04, 0.92]), h([-0.94, 0.8]), h([-0.78, 0.86]), h([-0.7, 0.68]), h([-0.54, 0.6]), h([-0.42, 0.44]), h([-0.4, 0.2]), h([-0.38, -0.02]), h([-0.28, -0.28]), h([-0.06, -0.45]), h([0.2, -0.48]), h([0.38, -0.42])];
    for (const i of [0, 9, 10, 11, 12, 14, 16, 18]) V[i] = [V[i][0], V[i][1], 1]; const d = f.part(V, CP({ fill: '#2a303f', maxShade: 26, inkHeavy: 6 }));
    clip(f, d, () => {
      cel(f, hF([[0.4, -0.5], [0.12, -0.62], [-0.16, -0.6], [-0.36, -0.46], [-0.5, -0.24], [-0.36, -0.24], [-0.2, -0.42], [0.02, -0.54], [0.24, -0.54]]), BL, 0.55, 0); cel(f, hF([[0.3, -0.56], [0.08, -0.65], [-0.12, -0.63], [0.08, -0.58]]), '#b9c6d6', 0.55, 0);
      cel(f, hF([[-0.5, -0.2], [-0.8, 0.06], [-1.2, 0.2], [-1.5, 0.22], [-1.2, 0.3], [-0.8, 0.22], [-0.56, 0.06]]), BL, 0.45, 0); cel(f, hF([[-0.44, 0.2], [-0.7, 0.36], [-1.1, 0.52], [-1.5, 0.8], [-1.0, 1.0], [-0.4, 0.7]]), '#05060c', 0.5, 0.4);
      C(hF([[-0.1, -0.6], [-0.4, -0.36], [-0.8, 0.02], [-1.42, 0.26]]), 26, { open: 1 }); C(hF([[-0.2, -0.5], [-0.44, -0.18], [-0.8, 0.22], [-1.36, 0.46]]), 28, { open: 1 }); C(hF([[-0.3, -0.34], [-0.46, 0.06], [-0.78, 0.4], [-1.18, 0.76]]), 28, { open: 1 }); C(hF([[-0.38, -0.06], [-0.48, 0.26], [-0.72, 0.56], [-0.94, 0.8]]), 22, { open: 1 }); C(hF([[0.2, -0.62], [-0.04, -0.52], [-0.24, -0.34]]), 14, { op: 0.8 });
      // the crust along the broken edge
      const cr = [[-1.7, 0.1], [-1.4, 0.1], [-1.36, 0.2], [-1.44, 0.28], [-1.4, 0.38], [-1.26, 0.42], [-1.24, 0.56], [-1.3, 0.66], [-1.14, 0.68], [-1.02, 0.8], [-0.94, 0.72], [-0.8, 0.77], [-0.72, 0.66], [-0.66, 0.8], [-0.8, 1.1], [-1.7, 1.0]]; crust(f, hF(cr), [6, -3], 26); });
    f.line(curve(hF([[0.475, -0.33], [0.36, -0.455], [0.18, -0.52], [-0.08, -0.49], [-0.31, -0.31], [-0.415, -0.03], [-0.435, 0.2], [-0.45, 0.42]]), 5), 1.7, '#9aa5b8', { op: 0.6, dash: '6 4' });
    for (const [x, y, r, k, s] of [[-1.3, 0.24, 6.5, 10, 2.6], [-1.24, 0.6, 6.5, 9, 2.4], [-0.9, 0.78, 6, 8, 2.4], [-0.62, -0.2, 6, 8, 2.6], [0.0, -0.62, 5.6, 8, 3], [-0.36, -0.46, 5, 5, 2], [0.36, -0.52, 4.6, 4, 1.6]]) cubes(f, h([x, y]), r, k, s); }

  // the far sleeve: it stands out past the breast, open at the wrist, its point behind the staff
  f.bone('forearm_f');
  { const d = f.part([[622, 540], [640, 512], [664, 520], [684, 536], [692, 560], [694, 620], [698, 700], [704, 772, 1], [684, 744], [668, 752, 1], [648, 690], [628, 620]], HB({ fill: '#b4b6b5', maxShade: 12, inkHeavy: 4.6 })); clip(f, d, () => { cel(f, [[616, 540], [640, 560], [656, 650], [676, 760], [640, 760], [612, 620]], SD, 0.55, 0.5); H([[644, 520], [656, 620], [672, 744]], 16, { open: 1 }); H([[668, 526], [678, 630], [692, 760]], 14, { open: 1 }); });
    const m = f.part([[668, 528], [686, 534], [700, 548], [704, 590], [698, 604], [684, 600], [674, 570]], WL({ inkHeavy: 3.6 })); clip(f, m, () => { cel(f, [[664, 570], [690, 580], [704, 610], [670, 610]], '#17120d', 0.6, 0.4); Wf([[676, 530], [684, 560], [682, 600]], 8); }); cubes(f, [690, 752], 5.4, 6, 2.2); }

  // the morse: a gilt plate hung by a short chain across the mantle's opening
  f.bone('torso');
  { const l = curve([[578, 446], [596, 462], [622, 466], [656, 448]], 5); l.forEach((p, i) => { if (i % 2) return; const d = norm(sub(l[Math.min(l.length - 1, i + 1)], l[Math.max(0, i - 1)])), a = Math.atan2(d[1], d[0]); f.line(ell(p, 6.4, i % 4 ? 2.4 : 4.2, a, 10).concat([ell(p, 6.4, i % 4 ? 2.4 : 4.2, a, 10)[0]]), 4.4, INK); f.line(ell(p, 6.4, i % 4 ? 2.4 : 4.2, a, 10).concat([ell(p, 6.4, i % 4 ? 2.4 : 4.2, a, 10)[0]]), 2.2, '#b0954f'); });
    const c = [616, 474], q = p => add(c, p), mo = f.part([[-19, -17], [19, -15], [21, 0], [18, 21], [0, 30], [-19, 20], [-22, 2]].map(q).map(p => [...p, 1]), GD({ k: 0.6, inkHeavy: 3.6 })); clip(f, mo, () => { f.line([[-14, -11], [14, -10], [15, 16], [0, 23], [-14, 15], [-14, -11]].map(q), 1.8, '#4a3a1a', { op: 0.8 }); f.part([[-9, 14], [-9, -1], [0, -8], [9, 0], [9, 14]].map(q), GD({ inkW: 1.4, inkHeavy: 2.4, maxShade: 3, cast: false, k: 0.6 })); f.line([[0, -4], [0, 13]].map(q), 1.6, '#4a3a1a'); f.flat([[-22, 6], [-10, 10], [-8, 24], [-24, 22]].map(q), '#4f7a68', { op: 0.6 }); });
    for (const [x, y] of [[577, 445], [657, 447]]) f.rivet([x, y], 5, '#a58a4a'); }

  // ---- the crosier: a shaft of black oak, an architectural knop, a gilt crook that keeps the abbey's door
  f.bone('crosier');
  { const X = (y, u) => [CX + (y - 660) * -0.006 + u, y], n = 20, a = [], b = []; for (let i = 0; i <= n; i++) { const y = 352 + i / n * 1012; a.push(X(y, 11 + 0.8 * Math.sin(i * 1.7))); b.push(X(y, -11 + 0.8 * Math.sin(i * 2.3))); }
    const d = f.part([...a, ...b.reverse()], { fill: '#4d3f31', shadow: '#17110d', light: '#94805f', shade: 0.42, maxShade: 9, inkHeavy: 4.4 }); clip(f, d, () => { for (let i = 0; i < 34; i++) { const y = 360 + f.r() * 980, u = (f.r() - 0.5) * 18, l = 30 + f.r() * 80; f.line([X(y, u), X(y + l / 2, u + 1.4), X(y + l, u)], 1.3, i % 3 ? '#1f1812' : '#a28d6a', { op: 0.6 }); } f.stroke([X(360, 5), X(700, 6), X(1340, 5)], 3, '#b39f7c', { op: 0.4 }); });
    f.part([X(1310, -13), X(1310, 13), X(1340, 12), X(1370, 3), X(1370, -3), X(1340, -12)], { fill: '#55565c', shadow: '#17181e', light: '#a9aaaa', shade: 0.4, maxShade: 6, inkW: 1.8, inkHeavy: 3.4, hatch: false });
    for (const y of [470, 800, 1010]) { f.part([X(y, -13.5), X(y + 1, 13.5), X(y + 15, 13.5), X(y + 14, -13.5)].map(p => [...p, 1]), GD({ inkHeavy: 2.8, maxShade: 5 })); f.line([X(y + 5, -12), X(y + 6, 12)], 1.4, '#4a3a1a'); f.line([X(y + 10, -12), X(y + 11, 12)], 1.4, '#4a3a1a'); }
    // salt climbed up the shaft
    for (const [y0, y1, s] of [[1180, 1300, -1], [840, 930, 1], [700, 770, -1]]) { const p = []; for (let i = 0; i <= 6; i++) p.push(X(y0 + (y1 - y0) * i / 6, s * (12.5 + (i % 2 ? 4 : 0) * Math.sin(i / 6 * Math.PI)))); for (let i = 6; i >= 0; i--) p.push(X(y0 + (y1 - y0) * i / 6 + 6, s * (i % 2 ? -2 : 5))); f.flat(P3(p), '#d3d4cf', { stroke: INK, sw: 1.7 }); cubes(f, X((y0 + y1) / 2, s * 10), 5, 7, 3, { wx: 0.6, wy: 3.4 }); }
    // the crook
    const ck = curve([X(330, 0), [690, 250], [694, 178], [718, 116], [766, 82], [822, 88], [860, 128], [866, 184], [842, 230], [800, 246], [768, 236]], 8), m = ck.length - 1, ws = ck.map((_, i) => 24 - 11 * (i / m) + (i > m - 6 ? (i - m + 6) * 1.4 : 0));
    const nrm = i => { const p = norm(sub(ck[Math.min(m, i + 1)], ck[Math.max(0, i - 1)])); return [p[1], -p[0]]; };
    for (let i = 12; i < m - 12; i += 9) { const nn = mul(nrm(i), -1), p = add(ck[i], mul(nn, ws[i] * 0.42)), t = rot(nn, -0.5), L = (q, s) => add(add(p, mul(t, q)), mul([-t[1], t[0]], s)); f.part([L(-4, -8), L(8, -10), L(19, -7), L(25, 3), L(19, 6), L(13, 3), L(9, 10), L(-4, 8)], GD({ maxShade: 5, inkW: 1.6, inkHeavy: 3 })); f.line([L(0, 0), L(10, -3), L(20, 0)], 1.8, '#ecd593', { op: 0.7 }); } // crockets: leaves curling off its back
    const cd = f.part(band(ck, ws), GD({ maxShade: 9, inkW: 2, inkHeavy: 4.6 })); clip(f, cd, () => { f.stroke(ck.map((p, i) => add(p, mul(nrm(i), ws[i] * 0.22))), 5, '#4a3817', { op: 0.6 }); for (let i = 2; i < m; i += 3) f.line([add(ck[i], mul(nrm(i), ws[i] * 0.5)), add(ck[i], mul(nrm(i), -ws[i] * 0.5))], 1.5, '#4a3817', { op: 0.5 }); f.stroke(ck.map((p, i) => add(p, mul(nrm(i), -ws[i] * 0.22))), 4, '#f0dc9c', { op: 0.7 }); for (const [i, r] of [[10, 9], [24, 10], [44, 9], [60, 8]]) f.flat(ell(ck[i], r * 1.3, r * 0.8, 0.6, 8), '#4f7a68', { op: 0.55 }); });
    // the door, standing in the crook on its last leaf: arch, planks, two hinges, a slot for a key
    { const c = [792, 172], q = p => add(c, p), dr = [[-34, 62], [-34, -10], [-24, -38], [0, -54], [24, -38], [34, -10], [34, 62]]; f.part([[-44, 58], [44, 58], [40, 74], [-40, 74]].map(q).map(p => [...p, 1]), GD({ inkHeavy: 3.4 })); const e = f.part(dr.map(q), GD({ fill: '#7e6530', k: 0.8, inkHeavy: 3.8 })); const inn = dr.map(p => q([p[0] * 0.74, p[1] * 0.8 + 6])); f.line(inn, 2.4, '#3a2c12', { op: 0.9 });
      clip(f, e, () => { for (const x of [-12, 2, 14]) f.line([q([x, -40]), q([x, 60])], 2, '#3a2c12', { op: 0.75 }); for (const y of [-6, 34]) { f.stroke([q([-28, y]), q([-4, y + 1]), q([16, y - 3])], 5.4, '#e0c67e', { op: 0.9 }); f.stroke([q([-28, y + 3.4]), q([-4, y + 4.4]), q([16, y])], 1.8, '#2c210e', { op: 0.8 }); } f.stroke([q([-31, 56]), q([-31, -8]), q([-21, -34]), q([0, -49])], 3, '#f0dc9c', { op: 0.5 }); f.flat([q([-34, 40]), q([-10, 46]), q([-14, 62]), q([-34, 62])], '#4f7a68', { op: 0.6 }); }); f.flat([q([18, 12]), q([23, 12]), q([22, 24]), q([19, 24])], '#120d07'); }
    // the knop: a little tower with lancets, between two mouldings
    f.part([X(300, -20), X(300, 20), X(312, 26), X(322, 20), X(322, -20), X(312, -26)], GD({ inkHeavy: 3.6 })); const kn = f.part([X(320, -21), X(320, 21), X(332, 31), X(362, 31), X(374, 21), X(374, -21), X(362, -31), X(332, -31)].map(p => [...p, 1]), GD({ k: 0.4, inkHeavy: 4.2 })); clip(f, kn, () => { for (const [u, w] of [[-22, 5], [-8, 7], [9, 7], [23, 5]]) { f.flat([X(366, u - w), X(340, u - w), X(328, u), X(340, u + w), X(366, u + w)], '#1c1509'); f.flat([X(366, u - w * 0.2), X(342, u - w * 0.2), X(334, u + w * 0.3), X(342, u + w), X(366, u + w)], '#2f5a4c', { op: 0.8 }); } }); f.part([X(372, -20), X(372, 20), X(384, 27), X(396, 18), X(396, -18), X(384, -27)], GD({ inkHeavy: 3.6 })); cubes(f, X(392, -14), 5, 6, 2.2); cubes(f, X(318, 16), 4.6, 5, 2);
    // salt hanging off the crook
    for (const [x, y, l] of [[846, 232, 34], [822, 246, 24], [858, 214, 18], [742, 98, 16], [798, 100, 22], [784, 246, 16]]) { f.part([[x - 5, y - 3], [x + 5, y - 3], [x + 2.6, y + l * 0.5], [x + 0.4, y + l, 1], [x - 2.6, y + l * 0.55]], HB({ inkW: 1.5, inkHeavy: 2.2, maxShade: 3, cast: false, hatch: false })); } cubes(f, [848, 116], 5.4, 7, 2.4); cubes(f, [708, 142], 5, 6, 2); }

  // ---- far hand: the sleeve's end, the hand under it round the staff, its fingers coming back toward us
  f.bone('hand_f'); { const Tf = frame(gF, -Math.PI / 2, 1), L = SK({ fill: '#a8a9a4' }); gripOver(f, Tf, 38, [666, 566], L); }

  // ---- near arm: the great sleeve, set like a shell round the forearm; wool at the wrist
  f.bone('forearm_n');
  { const lin = f.part([[628, 622], [656, 636], [668, 668], [664, 740], [652, 820], [630, 906, 1], [606, 850], [604, 700]], WL({ fill: '#4c4335', inkHeavy: 4.4 })); clip(f, lin, () => { cel(f, [[600, 640], [640, 650], [646, 760], [624, 900], [600, 900]], '#0c0a08', 0.7, 0.4); Wf([[656, 660], [650, 760], [634, 880]], 13); });
    const wr = f.part([[596, 636], [640, 638], [672, 644], [676, 676], [640, 690], [596, 692]], WL({ inkHeavy: 4 })); clip(f, wr, () => { cel(f, [[590, 672], [680, 666], [680, 700], [590, 700]], '#1c1712', 0.6, 0.5); for (const x of [612, 632, 652]) Wf([[x + 4, 636], [x, 662], [x + 4, 690]], 8); f.line([[668, 646], [671, 674]], 1.6, '#c9b98e', { op: 0.8, dash: '4 3' }); });
    const S = [[448, 580], [500, 588], [560, 600], [612, 612], [636, 620], [646, 646], [648, 700], [642, 780], [634, 850], [624, 912, 1], [602, 894], [586, 908, 1], [560, 872], [530, 846, 1], [512, 850], [484, 790], [456, 720], [436, 660], [432, 606]], d = f.part(S, HB({ maxShade: 24, inkHeavy: 6 }));
    clip(f, d, () => { cel(f, [[420, 620], [470, 650], [520, 730], [570, 820], [610, 920], [500, 900], [420, 740]], SD, 0.55, 0.55); cel(f, [[470, 592], [560, 606], [628, 624], [634, 656], [580, 650], [500, 628]], '#ffffff', 0.5, 0);
      H([[470, 600], [520, 690], [570, 780], [596, 892]], 30, { open: 1 }); H([[520, 606], [568, 700], [604, 790], [620, 900]], 28, { open: 1 }); H([[580, 620], [616, 700], [630, 800], [632, 880]], 22, { open: 1 }); H([[446, 630], [480, 710], [530, 800], [560, 870]], 24, { open: 1 }); H([[440, 600], [470, 632], [520, 640]], 16, { op: 0.8 });
      for (const l of [[[540, 660], [566, 670], [580, 660], [606, 676]], [[566, 670], [572, 696], [562, 716]], [[596, 800], [612, 790], [630, 800]]]) { f.line(l, 2.2, '#2b3044', { straight: true, op: 0.85 }); f.line(l.map(p => add(p, [-1.6, 1.8])), 1.2, '#fff', { straight: true, op: 0.7 }); } });
    f.line(curve([[634, 628], [640, 660], [640, 740], [632, 830], [618, 898]], 5), 1.7, '#3b435a', { op: 0.6, dash: '6 4' });
    flake(f, [[556, 730], [580, 720], [596, 740], [590, 776], [602, 800], [578, 806], [562, 780], [548, 756]], WL(), () => Wf([[566, 724], [574, 760], [588, 800]], 11), { every: 1, crack: 24 });
    for (const [x, y, r, k, s] of [[612, 896, 6.5, 10, 2.8], [548, 846, 6.5, 9, 2.6], [462, 612, 6, 8, 2.4], [634, 690, 5.4, 6, 1.6]]) cubes(f, [x, y], r, k, s); }
  f.bone('hand_n'); { const Tn = frame(gN, -Math.PI / 2, 1); gripBack(f, Tn, 40, [656, 664], SK()); for (const [x, y] of [[690, 640], [676, 684]]) { f.flat(P3([[x - 9, y - 5], [x + 2, y - 8], [x + 10, y - 1], [x + 5, y + 7], [x - 6, y + 6]]), '#e9e8df', { stroke: '#4a4f64', sw: 1.4 }); f.line([[x - 3, y - 6], [x + 1, y], [x - 2, y + 6]], 1.2, '#5a6076'); } cubes(f, [668, 640], 4.4, 5, 2); }
  return f;
}
module.exports = { abbess, cubes, crust, flake, P3, heroes: [{ key: 'abbess_of_salt', w: 1100, h: 1400, flip: true, build: abbess }] };
