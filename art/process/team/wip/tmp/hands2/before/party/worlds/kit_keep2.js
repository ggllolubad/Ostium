// The abbey keepers' second drawing (2026-12-22, to art/process/GRADING.md): what Hild, Fenn, Godric, Wenna and Ide share.
//   face()      a head built in planes (brow, socket, cheekbone, hollow, jaw), as worlds/hex_head.js is, but every feature
//               a parameter, so five people get five faces: age, weight, nose, lids, mouth
//   fistBack()  a fist round a haft seen from the back of the hand; fistPalm() the same seen from the finger side
//   flatHand()  a hand lying on a table or a pane, built in three dimensions (length, breadth, height) and projected
//   cloth       kit_vessel2.js folds (trough, dark core, broad lit plane); sleeves and bare arms from kit_touch2.js
// Light: from the front and above (the door, forge or lamp each of them faces); the game relights them from their maps.
'use strict';
const KK = require('./kit_keepers');
const V2 = require('./kit_vessel2');
const T2 = require('./kit_touch2');
const { K, E, B, INK, split, side } = KK;
const { add, sub, mul, lerp, rot, mix, limb, lp, ell, frame, norm, smooth } = E;
const { clipTo, inkedFinger } = T2;

const T = (f, n) => n + f.o.seed;
// folds of a run of cloth: [points, width, options] each
const folds = (f, col, list) => { for (const [p, w, o] of list) V2.fold(f, p, w, col, o); };
// draw a part, then things on it, held inside its outline
function on(f, pts, look, draw) { const d = f.part(pts, look); clipTo(f, d, draw); return d; }
// a soft shade or light with no edge (used only for what really has none: blood under skin, a room's dark on a body)
const soft = (f, c, rx, ry, col, op) => KK.glow(f, c, rx, ry, col, op);
const plane = (f, pts, col, op) => f.flat(pts, col, { op });

// ------------------------------------------------------------------------------------------------ the head
// All points in head units, origin at the head's centre, facing right. L: {skin, shade, warm, cool, light, lip, iris, brow,
// browGrey, bare: false when a cap or veil covers the skull, chin:[x,y], jaw, jowl, cheek, browOut, nose, lid, look:[x,y], sock,
// bags, mouth, age, ear}
const NOSES = {
  straight: [[0.262, -0.09], [0.298, -0.09], [0.322, -0.03], [0.345, 0.025], [0.37, 0.075], [0.386, 0.108], [0.38, 0.137], [0.35, 0.15], [0.315, 0.152], [0.285, 0.163], [0.252, 0.155], [0.236, 0.128], [0.246, 0.094], [0.266, 0.05], [0.268, -0.02]],
  // broken once and set by nobody: a step in the bridge, a thick tip
  broken: [[0.262, -0.09], [0.302, -0.085], [0.338, -0.03], [0.35, 0.012], [0.364, 0.076], [0.384, 0.112], [0.378, 0.146], [0.348, 0.16], [0.315, 0.158], [0.282, 0.17], [0.244, 0.16], [0.226, 0.13], [0.238, 0.092], [0.262, 0.05], [0.264, -0.02]],
  // round and fleshy
  bulb: [[0.262, -0.08], [0.298, -0.08], [0.33, 0.0], [0.362, 0.056], [0.392, 0.082], [0.402, 0.116], [0.388, 0.15], [0.35, 0.164], [0.315, 0.16], [0.28, 0.174], [0.238, 0.164], [0.216, 0.13], [0.23, 0.088], [0.262, 0.05], [0.264, -0.01]],
  // short, a little turned up
  short: [[0.262, -0.085], [0.296, -0.085], [0.314, -0.03], [0.332, 0.02], [0.354, 0.06], [0.37, 0.086], [0.37, 0.116], [0.346, 0.134], [0.314, 0.14], [0.284, 0.15], [0.254, 0.142], [0.24, 0.116], [0.25, 0.086], [0.268, 0.045], [0.268, -0.02]],
};
function face(f, HC, H, hA, L) {
  const hf = frame(HC, hA, H), S = f.o.seed, sk = L.skin, sh = L.shade, lt = L.light, sc = H / 94;
  const FL = (p, c, op = 1) => f.flat(hf(p), c, { op }), LN = (p, w, c = INK, op = 1) => f.line(hf(p), w * sc, c, { op }), ST = (p, w, c = INK, op) => f.stroke(hf(p), w * sc, c, { op });
  const SF = (p, c, op) => f.raw(`<path d="${smooth(hf(p), true, 1)}" fill="${c}" opacity="${op}" filter="url(#soft${S})"/>`);
  const [cx, cy] = L.chin || [0, 0], jw = L.jaw || 0, jl = L.jowl || 0, bo = L.browOut || 0, r0 = f.r; f.r = E.rng(11);
  // the profile, forehead to throat, then up the jaw to its hinge
  const lipO = L.lipOut || 0;
  const O = [[-0.28, -0.38], [-0.08, -0.5], [0.13, -0.49], [0.255, -0.385], [0.31, -0.235], [0.318 + bo, -0.17], [0.298 + bo * 0.4, -0.095], [0.292, -0.01], [0.318, 0.06], [0.314, 0.14], [0.302, 0.2], [0.31 + lipO, 0.238], [0.322 + lipO, 0.262], [0.308 + lipO * 0.5, 0.279], [0.317 + lipO, 0.3], [0.298 + cx * 0.3, 0.332], [0.31 + cx, 0.378 + cy * 0.6], [0.304 + cx, 0.43 + cy], [0.26 + cx * 0.8, 0.47 + cy], [0.18 + cx * 0.4, 0.48 + cy + jl * 0.5], [0.075, 0.428 + jw * 0.35 + jl], [-0.06 - jw * 0.25, 0.32 + jw * 0.6 + jl * 0.8], [-0.155 - jw * 0.5, 0.19 + jw * 0.3], [-0.22 - jw * 0.2, 0.03], [-0.33, -0.13]];
  const base = { fill: sk, shadow: sh, light: lt, shade: 0.3, maxShade: 9 * sc, hi: 0, inkW: 0, inkHeavy: 0, hatch: false, tex: T(f, 'mottle'), texOp: L.tex ?? 0.36, cast: false };
  if (L.bare !== false) f.part(hf(L.skull || [[0.255, -0.385], [0.13, -0.49], [-0.06, -0.535], [-0.26, -0.5], [-0.42, -0.36], [-0.48, -0.16], [-0.46, 0.04], [-0.38, 0.2], [-0.26, 0.28], [-0.12, 0.2], [0.05, -0.2]]), Object.assign({}, base, { inkW: 1.6, inkHeavy: 3.4 }));
  f.part(hf(O), base);
  const hol = L.hollow || 0;
  clipTo(f, hf(O), () => {
    SF([[-0.04, -0.01], [0.08, 0.0], [0.19, 0.03], [0.16, 0.12], [0.05, 0.17], [-0.06, 0.11]], L.warm, L.blush ?? 0.4);
    SF([[-0.22, -0.3], [-0.05, -0.34], [0.03, -0.2], [-0.02, -0.08], [-0.12, -0.02], [-0.22, -0.1]], L.cool, 0.24);
    SF([[-0.14, 0.12], [-0.02, 0.2], [0.1, 0.3], [0.2, 0.36], [0.16, 0.46], [-0.04, 0.4], [-0.18, 0.24]], L.cool, L.beard ? 0.34 : 0.18);   // the cool of the jaw
    // lit planes: brow, cheekbone, upper lip, chin
    SF([[0.06, -0.36], [0.2, -0.36], [0.29, -0.24], [0.25, -0.19], [0.12, -0.22]], lt, 0.62); SF([[0.0, 0.035], [0.1, 0.03], [0.19, 0.05], [0.2, 0.09], [0.1, 0.1], [0.0, 0.085]], lt, 0.7); SF([[0.21 + cx, 0.37 + cy], [0.28 + cx, 0.36 + cy], [0.3 + cx, 0.41 + cy], [0.25 + cx, 0.45 + cy], [0.2 + cx, 0.42 + cy]], lt, 0.55);
    // the one shadow with an edge: under the cheekbone, down the hollow and along the turn of the jaw
    const E1 = [[-0.2, -0.02], [-0.12, 0.06], [-0.03, 0.115], [0.055 + hol * 0.3, 0.14, 1], [0.09 + hol * 0.6, 0.2], [0.085 + hol * 0.5, 0.27 + jw * 0.1], [0.11, 0.35 + jl * 0.4, 1], [0.16, 0.41 + cy * 0.5 + jl * 0.4], [0.24 + cx * 0.6, 0.445 + cy], [0.24 + cx, 0.6 + cy], [-0.1, 0.62], [-0.42, 0.3]];
    FL(E1, sh, L.shadeOp ?? 0.72);
    clipTo(f, hf(E1), () => { for (let i = 0; i < 12; i++) LN([[-0.32 + i * 0.045, 0.02 + i * 0.012], [-0.26 + i * 0.048, 0.18 + i * 0.012], [-0.14 + i * 0.05, 0.36 + i * 0.01], [0.0 + i * 0.05, 0.5]], 1.2, INK, 0.42); });
    if (L.fat) { FL([[0.02, 0.14], [0.14, 0.13], [0.2, 0.2], [0.17, 0.29], [0.07, 0.32], [0.0, 0.25]], sk, 0.75); LN([[0.2, 0.2], [0.185, 0.28], [0.13, 0.345]], 1.3, INK, 0.5); }   // a full cheek hangs over the hollow
  });
  // ---- eye: a socket under the brow, a ball set back in it, a lid with weight
  const lid = L.lid ?? 0.02, [gx, gy] = L.look || [0, 0], bag = L.bags ?? 0.5, ey = L.eyeY || 0;
  const tl = L.tilt || 0, yy = q => q[1] + ey + (q[0] < 0.24 ? tl * (0.13 - q[0]) : 0);   // tilt: the lid's outer corner hangs (sorrow, worry)
  const Y = p => p.map(q => q.length > 2 ? [q[0], yy(q), 1] : [q[0], yy(q)]);
  FL(Y([[0.015, -0.062], [0.055, -0.112], [0.14, -0.13], [0.23, -0.112], [0.245, -0.045], [0.2, 0.004], [0.11, 0.014], [0.04, -0.012]]), mix(sh, L.cool, 0.2), (L.sock ?? 0.35) + 0.12);
  FL(Y([[0.245, -0.1], [0.285, -0.12], [0.312, -0.1], [0.306, -0.05], [0.272, -0.02], [0.25, -0.04]]), mix(sh, L.cool, 0.25), (L.sock ?? 0.35) + 0.2);
  if (!L.blind) {
    const ball = Y([[0.056, -0.04], [0.09, -0.078 + lid], [0.142, -0.088 + lid], [0.192, -0.068 + lid * 0.5], [0.208, -0.042], [0.15, -0.024], [0.094, -0.025]]);
    FL(ball, L.white || '#cdbfa4');
    clipTo(f, hf(ball), () => { const c = [0.156 + gx, -0.05 + gy + ey]; f.flat(hf(ell(c, 0.027, 0.031, 0, 12)), mix(L.iris, '#000', 0.68)); f.flat(hf(ell(add(c, [0, 0.003]), 0.02, 0.023, 0, 12)), L.iris); f.flat(hf(ell(c, 0.011, 0.014, 0, 10)), '#0c0806'); FL(Y([[0.03, -0.11], [0.22, -0.12], [0.21, -0.056 + lid], [0.14, -0.072 + lid], [0.085, -0.064 + lid], [0.04, -0.04]]), '#3a2620', 0.5); });
    f.flat(hf(ell([0.147 + gx, -0.06 + gy + lid * 0.4 + ey], 0.0066, 0.0066, 0, 8)), '#fffaf0');
    FL(Y([[0.02, -0.05], [0.04, -0.09], [0.09, -0.12], [0.15, -0.122], [0.207, -0.094], [0.202, -0.068 + lid * 0.5], [0.142, -0.09 + lid], [0.09, -0.08 + lid], [0.052, -0.046], [0.034, -0.03]]), mix(sk, L.warm, 0.18), 0.94);   // the upper lid
    LN(Y([[0.014, -0.034], [0.036, -0.064], [0.084, -0.102 + lid * 0.7], [0.145, -0.112 + lid * 0.7], [0.202, -0.09 + lid * 0.4]]), 1.2, INK, 0.75);
    ST(Y([[0.038, -0.026], [0.06, -0.048], [0.092, -0.079 + lid], [0.142, -0.089 + lid], [0.194, -0.068 + lid * 0.5], [0.214, -0.036]]), 2.7);
    LN(Y([[0.068, -0.031], [0.1, -0.021], [0.152, -0.02], [0.2, -0.034]]), 0.9, INK, 0.7);
    if (L.lash) { ST(Y([[0.19, -0.07 + lid * 0.5], [0.214, -0.062], [0.236, -0.078]]), 2.2); ST(Y([[0.17, -0.082 + lid * 0.7], [0.196, -0.086], [0.214, -0.102]]), 1.6); ST(Y([[0.05, -0.044], [0.03, -0.05], [0.012, -0.066]]), 1.8); }
    // the far eye: a sliver of white and lid past the bridge
    FL(Y([[0.262, -0.05], [0.28, -0.072 + lid], [0.303, -0.07 + lid], [0.306, -0.048], [0.285, -0.036]]), L.white || '#cdbfa4', 0.95); f.flat(hf(ell([0.294 + gx * 0.4, -0.052 + gy + ey], 0.012, 0.02, 0, 9)), mix(L.iris, '#000', 0.6)); ST(Y([[0.252, -0.05], [0.276, -0.082 + lid], [0.312, -0.078 + lid]]), 2.2);
  }
  if (bag) { LN(Y([[0.05, -0.002], [0.095, 0.02], [0.15, 0.02], [0.192, 0.002]]), 1 + bag * 0.7, mix(sh, INK, 0.5), 0.85); if (bag > 0.45) { FL(Y([[0.06, 0.0], [0.1, 0.018], [0.15, 0.018], [0.186, 0.002], [0.16, 0.036], [0.1, 0.04]]), mix(sh, L.cool, 0.4), 0.35); LN(Y([[0.075, 0.036], [0.12, 0.047], [0.168, 0.034]]), 1, mix(sh, INK, 0.4), 0.65); } }
  // ---- brows. browUp: the inner ends lifted (worry), browLow: drawn down over the eye
  const bu = L.browUp || 0, bl = L.browLow || 0, bw = L.browW ?? 1, bc = L.brow;
  const top = [[-0.03, -0.11], [0.03, -0.153], [0.105, -0.17], [0.185, -0.152 - bu * 0.5], [0.242, -0.12 - bu + bl]], bot = [[0.238, -0.095 - bu + bl], [0.185, -0.118 - bu * 0.5 + bl * 0.6], [0.11, -0.132], [0.04, -0.127]];
  FL([...top.map((p, i) => [p[0], p[1] - (bw - 1) * 0.022 * Math.sin(i / 4 * Math.PI)]), ...bot], bc);
  for (const [a, b] of [[[-0.01, -0.118], [0.02, -0.15]], [[0.03, -0.128], [0.062, -0.158]], [[0.07, -0.134], [0.105, -0.17]], [[0.115, -0.136], [0.15, -0.168]], [[0.16, -0.13 - bu * 0.4], [0.195, -0.154 - bu * 0.6]], [[0.205, -0.118 - bu * 0.7 + bl], [0.235, -0.13 - bu + bl]]]) LN([a, [b[0], b[1] - (bw - 1) * 0.02]], 0.9, L.browGrey || mix(bc, '#d8c8a8', 0.4), 0.8);
  ST([[0.262, -0.112 - bu + bl], [0.29, -0.142 - bu * 0.6], [0.322 + bo, -0.155]], 2.8 * bw, bc);
  LN([[0.246, -0.17 - bu * 0.5], [0.254, -0.115 - bu * 0.5]], 1.2, INK, 0.6); if (L.frown) { LN([[0.224, -0.182], [0.228, -0.145]], 1.1, INK, 0.6); LN([[0.27, -0.176], [0.268, -0.13]], 1, INK, 0.5); }
  // ---- nose
  const nose = NOSES[L.nose || 'straight'], nk = nose[5][0] - 0.386;
  f.part(hf(nose), { fill: mix(sk, L.warm, L.noseRed ?? 0.16), shade: 0.34, maxShade: 6 * sc, shadow: mix(sh, L.warm, 0.12), light: lt, inkW: 0, inkHeavy: 0, cast: false, hatch: false, hi: 0, tex: T(f, 'mottle'), texOp: 0.25 });
  clipTo(f, hf(nose), () => { FL([[0.29, -0.08], [0.312, -0.03], [0.337, 0.03], [0.362, 0.078], [0.345, 0.09], [0.315, 0.04], [0.29, -0.02]], lt, 0.55); FL([[0.33 + nk, 0.08], [0.375 + nk, 0.085], [0.38 + nk, 0.12], [0.34 + nk, 0.125]], L.warm, 0.35 + (L.noseRed || 0) * 0.5); FL([[0.21, 0.142], [0.3, 0.142], [0.42, 0.13], [0.42, 0.19], [0.21, 0.19]], sh, 0.8); FL([[0.25, -0.06], [0.272, -0.04], [0.276, 0.05], [0.25, 0.09], [0.24, 0.02]], sh, 0.5); });
  LN([[0.296, -0.1], ...nose.slice(1, 9).map((p, i) => i ? p : [0.302, -0.075])], 2.8);
  LN([[0.262, -0.07], [0.271, -0.015], [0.266, 0.05]], 1.2, INK, 0.5);
  LN([nose[13], [nose[12][0] + 0.004, nose[12][1] - 0.012], nose[12], nose[11], nose[10], nose[9]].slice(1), 1.8, INK, 0.92);
  FL([[0.288, nose[8][1] - 0.002], [0.305, nose[8][1] - 0.014], [0.332, nose[8][1] - 0.012], [0.336, nose[8][1]], [0.31, nose[8][1] + 0.004]], '#1c0f0c');
  if (L.nose === 'broken') LN([[0.3, -0.012], [0.322, 0.004], [0.346, 0.0]], 1.2, INK, 0.55);
  // ---- mouth: m = how far its corner lifts (+) or falls (-); lips: how full
  const m = L.mouth ?? -0.01, lp_ = L.lips ?? 1, lo = lipO, mx = L.mouthW || 0;
  FL([[0.176 - mx, 0.28 - m], [0.22, 0.262], [0.265, 0.252 - 0.004 * lp_], [0.292 + lo, 0.256], [0.31 + lo, 0.249], [0.322 + lo, 0.264], [0.31 + lo, 0.276], [0.25, 0.274 - m * 0.4]], mix(L.lip, sh, 0.35), 0.95);
  FL([[0.19 - mx, 0.282 - m * 0.8], [0.25, 0.276], [0.31 + lo, 0.278], [0.316 + lo, 0.296], [0.292 + lo, 0.302 + 0.01 * lp_], [0.24, 0.3 + 0.009 * lp_]], mix(L.lip, sk, 0.4), 0.95);
  FL([[0.235, 0.288], [0.27, 0.285], [0.302 + lo, 0.288], [0.288 + lo, 0.297], [0.248, 0.297]], lt, 0.35);
  ST([[0.162 - mx, 0.288 - m * 1.2], [0.184 - mx, 0.28 - m], [0.218, 0.273 - m * 0.3], [0.262, 0.274], [0.316 + lo, 0.277]], 2.4);
  LN([[0.21, 0.324], [0.255, 0.333], [0.292, 0.326]], 1.5, mix(sh, INK, 0.55), 0.8); LN([[0.305, 0.17], [0.303, 0.2], [0.306, 0.232]], 1.1, sh, 0.7);
  // ---- the years. age 0..3
  const a = L.age ?? 1;
  LN([[0.226, 0.158], [0.196, 0.192], [0.168 - m * 0.4, 0.24]], 1 + a * 0.2, INK, 0.4 + a * 0.1);
  if (m > 0.012) LN([[0.15 - mx, 0.22], [0.135 - mx, 0.255], [0.142 - mx, 0.292]], 1.1, INK, 0.5);
  if (a >= 1) { LN([[0.004, -0.028 + ey], [-0.055, 0.0 + ey]], 1.1, INK, 0.6); LN([[-0.002, -0.05 + ey], [-0.066, -0.05 + ey]], 1.1, INK, 0.5); LN([[0.02, -0.25], [0.11, -0.272], [0.25, -0.235]], 1.1, INK, 0.5); }
  if (a >= 2) { LN([[0.14, 0.32 + cy * 0.3], [0.128, 0.35 + cy * 0.4], [0.134, 0.385 + cy * 0.5]], 1.2, INK, 0.55); LN([[0.03, -0.305], [0.12, -0.325], [0.245, -0.296]], 1.1, INK, 0.45); LN([[-0.004, -0.074 + ey], [-0.055, -0.098 + ey]], 1, INK, 0.45); LN([[0.04, 0.12], [0.075, 0.17], [0.09, 0.23]], 1, INK, 0.35); }
  if (a >= 3) { LN([[0.08, -0.365], [0.15, -0.375], [0.22, -0.355]], 1, INK, 0.4); LN([[0.0, 0.18], [0.05, 0.25], [0.06, 0.33]], 1.1, INK, 0.4); LN([[0.095, 0.2], [0.11, 0.26], [0.105, 0.31]], 1, INK, 0.35); }
  // ---- the outline: thin on the brow, heavy under the jaw
  LN([[0.13, -0.49], [0.255, -0.385], [0.31, -0.235], [0.318 + bo, -0.17], [0.3, -0.1]], 2.2);
  LN(O.slice(9, 21).map((p, i) => i ? p : [0.314, 0.158]), 2.7); LN([O[19], O[20], O[21], O[22], [-0.19 - jw * 0.3, 0.08]], L.fat ? 1.6 : 2.4);
  // ---- ear
  if (L.ear !== false) {
    const ear = [[-0.142, -0.075], [-0.175, -0.108], [-0.225, -0.095], [-0.252, -0.03], [-0.236, 0.048], [-0.202, 0.105], [-0.182, 0.155], [-0.15, 0.166], [-0.13, 0.13], [-0.135, 0.06], [-0.128, 0.0]];
    f.part(hf(ear), { fill: mix(sk, L.warm, 0.24), shade: 0.3, maxShade: 4, shadow: sh, inkW: 1.5, inkHeavy: 2.4, hatch: false, cast: false });
    FL([[-0.155, -0.06], [-0.185, -0.072], [-0.212, -0.04], [-0.205, 0.02], [-0.18, 0.065], [-0.158, 0.06], [-0.165, 0.01]], mix(sh, L.warm, 0.2), 0.95);
    LN([[-0.148, -0.062], [-0.185, -0.08], [-0.22, -0.045], [-0.212, 0.02], [-0.182, 0.075]], 1.2, INK, 0.75); LN([[-0.185, -0.035], [-0.188, 0.01], [-0.168, 0.04]], 1.1, lt, 0.7);
  }
  f.r = r0; hf.O = O; hf.FL = FL; hf.LN = LN; hf.ST = ST; hf.SF = SF; hf.sc = sc;
  return hf;
}
// a neck between the collar and the jaw, turned from the light under the chin
function neck(f, a, b, w0, w1, L) {
  const p = limb(a, b, w0, w1, { steps: 6 });
  f.part(p, { fill: L.skin, shadow: L.shade, tex: T(f, 'mottle'), texOp: 0.36, maxShade: 8, hatch: false, cast: false });
  clipTo(f, p, () => { f.flat([lp(b, a, -0.6, 60), lp(b, a, 0.35, w0 * 0.6), lp(b, a, 0.62, w0 * 0.2), lp(b, a, 0.6, -w0 * 0.05), lp(b, a, 0.8, -w0 * 0.2), lp(b, a, 1.1, -w0 * 0.6), lp(b, a, -0.6, -60)], L.shade, { op: 0.75 }); for (let i = 0; i < 9; i++) f.line([lp(b, a, -0.1, -w1 * 0.6 + i * w1 * 0.16), lp(b, a, 0.35, -w1 * 0.5 + i * w1 * 0.16), lp(b, a, 0.75, -w1 * 0.55 + i * w1 * 0.16)], 1.2, INK, { op: 0.4 }); f.line([lp(b, a, 0.1, -w1 * 0.05), lp(b, a, 0.6, -w1 * 0.16), lp(b, a, 1, -w1 * 0.2)], 1.4, INK, { op: 0.5 }); });
}

// ------------------------------------------------------------------------------------------------ hands
// Local space of a fist: the middle of the grip at 0,0; +x away from the forearm (the knuckles); -y the thumb's side, along
// the haft. s: about half the width across the knuckles. M(): local to canvas. The forearm meets it at about x -0.95.
function fistFrame(c, elbow, thumbAng, s, o = {}) { const g = B.gripAngle(c, elbow, thumbAng, Object.assign({ quiet: true }, o)), k = g.flip ? -1 : 1, F = frame(c, g.ang, s); const M = p => { const q = F([[p[0], p[1] * k]])[0]; return p.length > 2 ? [q[0], q[1], 1] : q; }; M.ang = g.ang; M.k = k; M.s = s; return M; }
const skinLook = (f, skin, shade, x) => Object.assign({ fill: skin, shadow: shade, shade: 0.36, maxShade: 6, inkW: 1.3, inkHeavy: 2.2, cast: false, tex: 'mottle' + f.o.seed, texOp: 0.32, hatch: false }, x);
// seen from the back of the hand: wrist, back, a row of four knuckles, the first joints going down over the haft
function fistBack(f, M, skin, shade, o = {}) {
  const s = M.s, dk = mix(skin, '#2a1210', 0.55), lt = mix(skin, '#fff3dc', 0.5), G = o.grime;
  // the thumb comes round from under the index: its end lies along the haft
  if (o.thumb !== false) inkedFinger(f, [[-0.32, -0.6], [0.06, -0.98], [0.42, -1.02], [0.68, -0.86]].map(M), s * 0.52, s * 0.36, skin, null, { nail: true });
  const y0 = [-0.66, -0.23, 0.2, 0.6], x1 = [0.86, 0.95, 0.9, 0.76];
  for (let i = 3; i >= 0; i--) inkedFinger(f, [[0.12, y0[i]], [0.52, y0[i] - 0.03], [x1[i], y0[i] + 0.03], [x1[i] - 0.06, y0[i] + 0.1]].map(M), s * 0.5, s * 0.4, i % 3 === 1 ? skin : mix(skin, shade, 0.12), null);
  const bk = [[-1.2, -0.46], [-0.75, -0.6], [-0.2, -0.82], [0.24, -0.88], [0.5, -0.72], [0.47, -0.45], [0.55, -0.24], [0.5, -0.02], [0.55, 0.2], [0.46, 0.42], [0.46, 0.62], [0.24, 0.82], [-0.2, 0.78], [-0.75, 0.56], [-1.2, 0.46]].map(M);
  const d = f.part(bk, skinLook(f, skin, shade, { inkW: 0, inkHeavy: 0, maxShade: 9 }));
  clipTo(f, d, () => {
    plane(f, [[-1.1, -0.36], [-0.5, -0.5], [0.1, -0.74], [0.3, -0.6], [0.1, -0.2], [-0.6, -0.08]].map(M), lt, 0.32);
    for (const [y, op] of [[-0.64, 0.5], [-0.24, 0.6], [0.2, 0.6], [0.6, 0.45]]) { f.stroke([[-0.62, y * 0.5], [-0.2, y * 0.75], [0.22, y]].map(M), s * 0.1, dk, { op }); f.flat([[0.26, y - 0.12], [0.44, y - 0.1], [0.5, y + 0.02], [0.4, y + 0.12], [0.24, y + 0.1]].map(M), lt, { op: 0.5 }); f.line([[0.5, y - 0.12], [0.57, y], [0.5, y + 0.13]].map(M), 1.1, INK, { op: 0.6 }); }   // tendons run to the knuckles
    for (const y of [-0.45, -0.02, 0.41]) f.stroke([[0.2, y], [0.42, y], [0.6, y]].map(M), s * 0.13, dk, { op: 0.75 });
    f.line([[-0.9, 0.2], [-0.5, 0.1], [-0.3, 0.26], [0.0, 0.12]].map(M), 1.3, '#5c5a78', { op: 0.4 });
  });
  f.line(bk.slice(0, 5), 1.6, INK); f.line(bk.slice(10), 2.9, INK); if (o.wrist !== false) f.stroke([[-1.0, -0.4], [-0.94, 0], [-1.0, 0.42]].map(M), 1.6, INK, { op: 0.45 });
}
// seen from the finger side: the heel of the palm behind, four fingers lying across the haft with their tips to us, the
// thumb closed down over the first two
function fistPalm(f, M, skin, shade, o = {}) {
  const s = M.s, dk = mix(skin, '#2a1210', 0.55), lt = mix(skin, '#fff3dc', 0.5);
  const pm = [[-1.2, -0.46], [-0.7, -0.62], [-0.3, -0.86], [0.1, -0.88], [0.4, -0.8], [0.5, 0], [0.4, 0.8], [0.0, 0.86], [-0.5, 0.74], [-0.9, 0.54], [-1.2, 0.46]].map(M);
  const d = f.part(pm, skinLook(f, skin, shade, { inkW: 0, inkHeavy: 0, maxShade: 9 }));
  clipTo(f, d, () => { plane(f, [[-1.1, -0.3], [-0.5, -0.5], [-0.3, -0.1], [-0.5, 0.4], [-1.1, 0.3]].map(M), lt, 0.28); f.stroke([[-0.7, 0.5], [-0.35, 0.3], [-0.25, -0.1]].map(M), s * 0.14, dk, { op: 0.6 }); });
  f.line(pm.slice(0, 5), 1.6, INK); f.line(pm.slice(6), 2.8, INK);
  const y0 = [-0.62, -0.2, 0.22, 0.6], xk = [0.72, 0.82, 0.78, 0.64], xt = [-0.3, -0.36, -0.32, -0.22];
  for (let i = 3; i >= 0; i--) { if (o.missing && o.missing.includes(i)) continue; inkedFinger(f, [[xk[i] - 0.1, y0[i] - 0.05], [xk[i], y0[i]], [0.24, y0[i] + 0.05], [xt[i], y0[i] + 0.06]].map(M), s * 0.44, s * 0.36, i % 2 ? skin : mix(skin, shade, 0.1), null, { nail: o.nails !== false }); f.line([[xk[i] - 0.26, y0[i] - 0.12], [xk[i] - 0.22, y0[i] + 0.14]].map(M), 1, dk, { op: 0.8 }); }
  if (o.thumb !== false) inkedFinger(f, [[-0.72, -0.4], [-0.42, -0.72], [0.02, -0.66], [0.34, -0.42]].map(M), s * 0.6, s * 0.4, skin, null, { nail: true });
}
// a hand lying on a level thing. P(u, v, h): u along the fingers, v across toward us (+), h up, in units of L (wrist to middle
// fingertip), projected: across shows as `dep` of a unit downward and `skew` along. thumb: 'near' or 'far' side.
// o.tips: fingertip colour; o.arch: how far the knuckles stand up; o.press: fingers spread by weight
function flatHand(f, W, ang, L, skin, shade, o = {}) {
  const dep = o.dep ?? 0.42, skew = o.skew ?? -0.12, sg = o.thumb === 'near' ? -1 : 1, ar = o.arch ?? 1, sp = o.spread ?? 1, P = (u, v, h, c) => { const q = add(W, rot([(u + v * skew) * L, (v * dep) * L], ang)); q[1] -= h * L * 0.9; if (c) q.push(1); return q; };
  const dk = mix(skin, '#2a1210', 0.55), lt = mix(skin, '#fff3dc', 0.5), w = L * 0.145 * (o.fw || 1), tc = o.tips;
  // v: finger rows, index first (away from the thumb's side). sg: which side the thumb is
  const row = [-0.21, -0.07, 0.07, 0.2].map(v => v * sg), fan = [-0.13, -0.03, 0.05, 0.16].map(v => v * sg * sp), len = [0.44, 0.5, 0.46, 0.35], bu = [0.5, 0.52, 0.49, 0.44];
  f.flat([P(-0.08, -0.2, 0), P(0.3, -0.3, 0), P(0.9, -0.26, 0), P(1.06, 0.0, 0), P(0.92, 0.3, 0), P(0.4, 0.36, 0), P(-0.08, 0.22, 0)].map(q => add(q, [2, 3])), '#0c0806', { op: 0.5 });
  const fingers = [0, 1, 2, 3].map(i => { const at = (t, h) => P(bu[i] + len[i] * t, row[i] + fan[i] * t, h); return { i, v: row[i], J: [at(0, 0.17 * ar), at(0.42, 0.2 * ar), at(0.74, 0.12 * ar), at(1, 0.045)] }; });
  const thumb = () => { const v = -0.3 * sg, J = [P(0.1, v * 0.6, 0.1), P(0.3, v * 1.35, 0.1), P(0.47, v * 1.55, 0.07), P(0.6, v * 1.4, 0.045)]; inkedFinger(f, J, w * 1.2, w * 0.86, skin, tc && o.thumbTip !== false ? tc : null, { nail: true }); };
  if (sg > 0) thumb();
  fingers.sort((a, b) => a.v - b.v);
  for (const q of fingers) { if (o.missing && o.missing.includes(q.i)) continue; inkedFinger(f, q.J, w * (q.i === 3 ? 0.88 : 1), w * (q.i === 3 ? 0.62 : 0.72), skin, tc, { nail: true }); }
  // the back of the hand: from the wrist up to the knuckle row, one form with the arm
  const kn = [0, 1, 2, 3].map(i => P(bu[i] + 0.02, row[i], 0.2 * ar)), far = sg > 0 ? kn : kn.slice().reverse();
  const bk = [P(-0.05, -0.12, 0.2), P(0.14, -0.21, 0.2), P(0.36, -0.25, 0.22 * ar), add(far[0], [1, -w * 0.42]), add(far[0], [w * 0.4, 0]), add(far[1], [w * 0.4, 0]), add(far[2], [w * 0.4, 1]), add(far[3], [w * 0.36, w * 0.2]), P(0.4, 0.29, 0.06), P(0.16, 0.25, 0.01), P(0.02, 0.17, 0.0), P(-0.07, 0.04, 0.05)];
  const d = f.part(bk, skinLook(f, skin, shade, { inkW: 0, inkHeavy: 0, maxShade: 7 }));
  clipTo(f, d, () => {
    plane(f, [P(-0.1, -0.12, 0.17), P(0.2, -0.18, 0.2), P(0.46, -0.2, 0.2), P(0.42, 0.02, 0.2), P(0.1, 0.0, 0.17)], lt, 0.36); plane(f, [P(-0.14, 0.12, 0.05), P(0.3, 0.2, 0.08), P(0.5, 0.24, 0.08), P(0.46, 0.4, 0), P(-0.14, 0.3, 0)], shade, 0.55);
    kn.forEach((k, i) => { f.stroke([P(0.04, row[i] * 0.5, 0.18), P(0.26, row[i] * 0.8, 0.2), k], w * 0.2, dk, { op: 0.5 }); f.flat(ell(add(k, [-1, -1]), w * 0.34, w * 0.26, ang, 8), lt, { op: 0.55 }); });
    if (o.veins !== false) f.line([P(0.0, 0.03, 0.17), P(0.14, -0.03, 0.19), P(0.24, 0.05, 0.2), P(0.36, 0.0, 0.2)], 1.3, '#5c5a78', { op: 0.45 });
  });
  f.line(bk.slice(1, 4), 1.6, INK); f.line(bk.slice(7, 10), 2.7, INK); f.line(bk.slice(3, 8), 1, INK, { op: 0.45 });
  if (sg < 0) thumb();
  return P;
}

// ------------------------------------------------------------------------------------------------ small things
// a laid cord round a body: dense points, its lay turning with it
function rope(f, pts, w, col = '#8a7a56') {
  const c = V2.dye(col), P = []; for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < 4; k++) P.push(lerp(pts[i], pts[i + 1], k / 4)); P.push(pts[pts.length - 1]);
  f.line(pts, w + 3.4, INK); f.line(pts, w, col);
  for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], L = E.len(sub(b, a)), d = norm(sub(b, a)), n = [-d[1], d[0]]; for (let s = 1.5; s < L; s += 5) { const p = add(a, mul(d, s)); f.line([add(add(p, mul(n, -w * 0.46)), mul(d, -1.8)), add(add(p, mul(n, w * 0.46)), mul(d, 2))], 1.2, c.dd, { op: 0.8 }); f.line([add(add(p, mul(n, -w * 0.4)), mul(d, 0.8)), add(add(p, mul(n, w * 0.05)), mul(d, 2.2))], 1, c.l, { op: 0.75 }); } }
}
// a rope as a BELT: it goes on round behind the body, so both ends are cut by the body's own outline (x0 at the back, x1 at the
// front) with the dark of the turn just inside them
function belt(f, pts, w, x0, x1, col) {
  const a = pts[0], b = pts[1], y = pts[pts.length - 1], z = pts[pts.length - 2], P = [add(a, mul(norm(sub(a, b)), 16)), ...pts, add(y, mul(norm(sub(y, z)), 16))];
  clipTo(f, [[x0, a[1] - 60, 1], [x1, y[1] - 60, 1], [x1, y[1] + 60, 1], [x0, a[1] + 60, 1]], () => { rope(f, P, w, col); const e = (p, q, k) => [p, add(p, mul(norm(sub(q, p)), k))]; f.line(e([x0, lerp(a, b, (x0 - a[0]) / (b[0] - a[0]))[1]], b, 6), w + 2, '#120c08', { op: 0.45, straight: true }); f.line(e([x1, lerp(y, z, (x1 - y[0]) / (z[0] - y[0]))[1]], z, 8), w + 2, '#120c08', { op: 0.45, straight: true }); });
}
function ropeEnd(f, p, sw, L, w, col) { rope(f, [p, add(p, [sw * 0.6, L * 0.33]), add(p, [sw * 1.1, L * 0.7]), add(p, [sw, L])], w, col); const t = add(p, [sw, L]); f.part([[-w * 0.75, -4], [w * 0.75, -4], [w * 0.8, 4], [-w * 0.8, 4]].map(q => add(t, q)), { fill: mix(col || '#8a7a56', '#5a3a20', 0.4), shade: 0.4, inkW: 1.1, inkHeavy: 1.5, cast: false, hatch: false }); for (let j = -2; j <= 2; j++) f.line([add(t, [j * w * 0.3, 4]), add(t, [j * w * 0.5, 11 + (j % 2) * 2])], 1.2, mix(col || '#8a7a56', '#2a1c10', 0.35)); }
function ropeKnot(f, k, w, col = '#8a7a56') { const c = V2.dye(col); f.part([[-1.3, -0.5], [-0.3, -1.15], [1.0, -0.75], [1.4, 0.3], [0.5, 1.1], [-0.9, 0.95]].map(q => add(k, mul(q, w))), { fill: col, shadow: c.dd, light: c.l, shade: 0.4, inkW: 1.3, inkHeavy: 2.2, hatch: false }); f.stroke([[-1.1, 0.3], [0, -0.4], [1.2, -0.1]].map(q => add(k, mul(q, w))), 1.8, INK, { op: 0.8 }); f.stroke([[-0.4, 0.9], [0.25, 0.1], [0.4, -0.9]].map(q => add(k, mul(q, w))), 1.5, INK, { op: 0.8 }); }
// a leather or cloth part with its own look
const hide = (f, col, x) => Object.assign({ fill: col, shadow: mix(col, '#120a08', 0.62), light: mix(col, '#f0d0a0', 0.32), tex: T(f, 'mottle'), texOp: 0.5, shade: 0.32, maxShade: 14 }, x);
const wool = (f, col, x) => V2.wool(f, col, x);
// a slow cloud of breath in the cold
function breath(f, p, dir = [1, -0.1]) { for (const [k, rx, ry, op] of [[0.4, 6, 4, 0.42], [1.2, 10, 6, 0.3], [2.3, 14, 8.5, 0.18], [3.6, 18, 10, 0.09]]) KK.glow(f, add(p, mul(dir, k * 9)), rx, ry * 1.25, '#e6eef4', op * 0.62); }
// a stain: ragged, darker in its middle, no ring round it
function stain(f, c, r, col, op = 0.55) { const p = [], a0 = f.r() * 6, k1 = 0.12 + f.r() * 0.16, k2 = 0.08 + f.r() * 0.12; for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, m = r * (0.88 + k1 * Math.sin(2 * a + a0) + k2 * 0.6 * Math.sin(3 * a + a0 * 2) + (f.r() - 0.5) * 0.05); p.push(add(c, [Math.cos(a) * m * 1.05, Math.sin(a) * m * 0.8])); } f.flat(p, col, { op }); f.flat(p.map(q => add(lerp(q, c, 0.42), [r * 0.1, r * 0.12])), mix(col, '#0c0604', 0.4), { op: op * 0.6 }); for (let i = 0; i < 3; i++) f.flat(ell(add(c, rot([r * (1.15 + f.r() * 0.5), 0], f.r() * 6.3)), 0.8 + f.r() * 1.2, 0.8 + f.r() * 1.2, 0, 7), col, { op }); }

// a turned-back cuff or collar of FUR: a roll across a limb from a to b (its two ends), h deep along dir. Long guard hairs in
// clumps that lie with the arm, dark at their roots; no even teeth
function furRoll(f, a, b, h, dir, col, o = {}) {
  const c = V2.dye(col, { l: mix(col, '#f0e4cc', 0.5) }), n = norm(sub(b, a)), W = E.len(sub(b, a)), P = (u, v) => add(add(a, mul(n, u * W)), mul(dir, v * h)), r = E.rng(o.seed || 7), A = [], Z = [], N = Math.max(7, Math.round(W / 4.5)), bow = o.bow ?? 0.16;
  const bv = u => bow * (1 - (2 * u - 1) ** 2);
  for (let i = 0; i <= N; i++) { const u = i / N; A.push([...P(u, bv(u) - 0.02 + (i % 2 ? -0.1 : 0.05) * r()), i % 2]); Z.push([...P(u + (r() - 0.5) * 0.03, bv(u) + 1 + (i % 2 ? 0.34 * r() + 0.08 : -0.08)), i % 2]); }
  const poly = [P(-0.05, 0.5), ...A, P(1.05, 0.5), ...Z.reverse()];
  on(f, poly, { fill: c.c, shadow: c.d, light: c.l, shade: 0.34, maxShade: 8, inkW: 1.4, inkHeavy: 2.8, hatch: false, tex: T(f, 'mottle'), texOp: 0.4 }, () => {
    for (let row = 0; row < 4; row++) for (let i = 0; i < N * 2.4; i++) { const u = (i + r()) / (N * 2.4), v0 = bv(u) + row * 0.24 - 0.1, l = 0.4 + r() * 0.3, w = 1.1 + r() * 1.1, lean = (r() - 0.5) * 0.16, k = (r() - 0.5) * 0.05, p0 = P(u, v0), p1 = P(u + lean * 0.4 + k, v0 + l * 0.5), p2 = P(u + lean, v0 + l); f.flat([p0, add(p1, mul(n, -w)), [...p2, 1], add(p1, mul(n, w))], [c.c, mix(c.c, c.l, 0.35), mix(c.c, c.l, 0.7), mix(c.c, c.d, 0.5), c.c][(i * 3 + row + (r() * 2 | 0)) % 5], { op: 0.85 }); if (i % 3 === 0) f.line([p1, p2], 0.8, c.dd, { op: 0.5 }); }
    f.flat([P(o.dark === 'a' ? -0.1 : 0.66, -0.4), P(o.dark === 'a' ? 0.3 : 1.1, -0.4), P(o.dark === 'a' ? 0.26 : 1.1, 1.6), P(o.dark === 'a' ? -0.1 : 0.62, 1.6)], c.dd, { op: 0.35 });
  });
}
// LOCKS of hair from a line down over the head: each a tapering curl. at(t) gives the root, tip(t) the end, both in head units
function locks(f, hf, at, tip, n, cols, w, seed = 3, curl = 0.02) {
  const r = E.rng(seed);
  for (let i = 0; i < n; i++) { const t = Math.min(1, Math.max(0, (i + (r() - 0.5) * 0.7) / (n - 1))), a = at(t), z = tip(t), z2 = [z[0] + (r() - 0.5) * 0.03, z[1] + (r() - 0.5) * 0.05], d = norm(sub(z2, a)), nn = [-d[1], d[0]], k = (r() < 0.24 ? -0.7 : 1) * curl * (0.5 + r()), W = w * (0.8 + r() * 0.5), m1 = add(lerp(a, z2, 0.35), mul(nn, k)), m2 = add(lerp(a, z2, 0.72), mul(nn, -k * 0.6)), c = cols[(i * 5 + (r() * 2 | 0)) % cols.length];
    f.part(hf([add(a, mul(nn, W * 0.4)), add(m1, mul(nn, W * 0.55)), add(m2, mul(nn, W * 0.42)), [...z2, 1], add(m2, mul(nn, -W * 0.42)), add(m1, mul(nn, -W * 0.55)), add(a, mul(nn, -W * 0.4))]), { fill: c, shadow: mix(c, '#120c0a', 0.55), light: mix(c, '#fff0d8', 0.3), shade: 0.35, maxShade: 3, inkW: 1, inkHeavy: 1.7, cast: false, hatch: false }); f.line(hf([add(a, mul(nn, W * 0.1)), add(m1, mul(nn, W * 0.12)), add(m2, mul(nn, W * 0.05))]), 0.9, mix(c, '#fff0d8', 0.4), { op: 0.6 }); }
}
// a low SHOE or ankle boot. s: length unit. o: top (how far the shaft climbs), toe, col2 (sole), lace | strap
function shoe(f, A, sfx, s, col, o = {}) {
  const gy = f.o.groundY, h = gy - A[1], X = (u, v, c) => { const q = [A[0] + u * s, gy - v * h]; if (c) q.push(1); return q; }, top = o.top ?? 1.5, toe = o.toe ?? 1.2, c = V2.dye(col, { d: mix(col, '#0e0806', 0.6), l: mix(col, '#e8c89a', 0.42) });
  split(f, () => {
    f.part([X(-0.42, 0, 1), X(-0.45, 0.2), X(0, 0.22), X(0.5, 0.18), X(toe, 0.26), X(toe + 0.05, 0.12), X(toe - 0.06, 0, 1), X(0.36, 0, 1), X(0.28, 0.1), X(0.08, 0.1), X(0.04, 0, 1)], { fill: mix(col, '#0e0806', 0.55), shade: 0.3, maxShade: 3, inkW: 1.3, inkHeavy: 2.4, hatch: false });
    const up = [X(-0.33, top), X(-0.35, 1.0), X(-0.4, 0.62), X(-0.42, 0.18), X(0, 0.2), X(0.5, 0.16), X(toe, 0.24), X(toe - 0.02, 0.44), X(toe * 0.78, 0.62), X(0.56, 0.8), X(0.38, 1.06), X(0.33, top)];
    on(f, up, hide(f, col, { shadow: c.d, light: c.l, maxShade: 8, inkHeavy: 3 }), () => {
      folds(f, c, [[[X(0.4, 1.05), X(0.22, 0.86), X(0.3, 0.62)], s * 0.11, { grow: 0 }], [[X(0.6, 0.8), X(0.48, 0.62), X(0.56, 0.4)], s * 0.11, { grow: 0 }], [[X(-0.3, 0.98), X(-0.08, 0.84), X(-0.22, 0.6)], s * 0.12, { grow: 0 }], ...(top > 1.7 ? [[[X(0.32, 1.5), X(0, 1.36), X(-0.33, 1.44)], s * 0.12, { grow: 0 }]] : [])]);
      f.flat([X(0.6, 0.72), X(toe * 0.78, 0.58), X(toe - 0.04, 0.42), X(toe - 0.1, 0.34), X(0.7, 0.5)], c.l, { op: 0.5 }); for (let i = 0; i < 10; i++) f.flat(ell(X(-0.38 + f.r() * 1.5, 0.18 + f.r() * 0.22), 1.6 + f.r() * 2.4, 1 + f.r() * 1.2, 0, 6), o.mud || '#7a6448', { op: 0.5 });
      f.stitches([X(-0.4, 0.3), X(0, 0.32), X(0.5, 0.28), X(toe - 0.03, 0.34)], c.l, 0.9);
    });
    if (o.lace) for (let i = 0; i < 3; i++) { const v = 0.96 + i * 0.2; f.line([X(0.14, v), X(0.36 - i * 0.01, v + 0.05)], 2.6, INK); f.line([X(0.14, v), X(0.36 - i * 0.01, v + 0.05)], 1.3, '#a08a60'); }
    if (o.strap) T2.hideBand(f, [X(-0.38, 0.98), X(0, 0.92), X(0.4, 1.02)], s * 0.12, { buckle: 0.7, col: mix(col, '#000', 0.25) });
  }, [['shin' + sfx, side(A, [-0.45, -0.89], 22)], ['foot' + sfx, side(A, [0.45, 0.89], 22)]]);
}
// a hosed leg, whole though a skirt hides it: it shows when a hem swings
function hoseLeg(f, sfx, H, Kn, A, col, w = 46) { f.bone('thigh' + sfx); f.part(limb(H, Kn, w * 1.1, w * 0.85, { steps: 8 }), wool(f, V2.dye(col), { maxShade: 10 })); f.bone('shin' + sfx); f.part(limb(Kn, lerp(Kn, A, 0.96), w * 0.88, w * 0.62, { steps: 8, p: [[0.25, 0.1, 0.18]] }), wool(f, V2.dye(col), { maxShade: 9 })); }
// a flight feather cut for a pen: shaft from nib N to end Z, its vane stripped off near the nib, split and worn
function quill(f, N, Z, w, o = {}) {
  const d = norm(sub(Z, N)), n = [-d[1], d[0]], L = E.len(sub(Z, N)), P = (t, x) => add(lerp(N, Z, t), mul(n, x * w)), v0 = o.vane ?? 0.36, bend = o.bend ?? 0.12, C = t => add(P(t, 0), mul(n, bend * w * 4 * t * (1 - t))), Q = (t, x) => add(C(t), mul(n, x * w));
  f.line([C(0), C(0.25), C(0.5), C(0.75), C(1)], 3.4, INK);
  for (const [sg, k, col] of [[1, 1, '#e6dfce'], [-1, 0.62, '#c2b9a4']]) { const e = [Q(v0, 0), Q(v0 + 0.04, 0.5 * k * sg), Q(v0 + 0.2, 0.9 * k * sg), Q(v0 + 0.34, 1.0 * k * sg), [...Q(v0 + 0.36, 0.45 * k * sg), 1], Q(v0 + 0.39, 0.98 * k * sg), Q(0.9, 0.8 * k * sg), Q(1.0, 0.1 * sg)]; on(f, [...e, C(0.9), C(0.6)], { fill: col, shadow: '#7c7462', shade: 0.25, maxShade: 3, inkW: 1.1, inkHeavy: 1.7, cast: false, hatch: false }, () => { for (let i = 0; i < 12; i++) { const t = v0 + (1 - v0) * i / 12; f.line([C(t), Q(t + 0.07, 1.05 * k * sg)], 0.8, '#8a8270', { op: 0.6 }); } }); }
  f.line([C(0), C(0.25), C(0.5), C(0.75), C(1)], 1.7, '#cfc3a4'); f.line([C(0), C(0.05)], 2.2, '#17120e');
}

// KNITTING along a band: path (points), ws (widths), rows of stitches lying in chevrons across it, coarse and hand-made.
function densePath(p, k = 6) { const P = i => p[Math.max(0, Math.min(p.length - 1, i))], r = []; for (let i = 0; i < p.length - 1; i++) for (let j = 0; j < k; j++) { const t = j / k, a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2); r.push([0, 1].map(n => 0.5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t * t * t))); } r.push(p[p.length - 1].slice(0, 2)); return r; }
function knitBand(f, path, ws, col, o = {}) {
  const c = V2.dye(col, o.dye || {}), D = densePath(path, 8), n = D.length, wd = i => { const k = i / (n - 1) * (ws.length - 1), j = Math.min(ws.length - 2, k | 0); return ws[j] + (ws[j + 1] - ws[j]) * (k - j); }, nn = i => { const d = norm(sub(D[Math.min(n - 1, i + 1)], D[Math.max(0, i - 1)])); return [-d[1], d[0]]; }, Q = (i, x) => { i = Math.max(0, Math.min(n - 1, i)); const a = i | 0, b = Math.min(n - 1, a + 1), p = lerp(D[a], D[b], i - a); return add(p, mul(nn(a), x * wd(i) / 2)); };
  const L = [], R = []; for (let i = 0; i < n; i += 2) { L.push(Q(i, 1 + (i % 4 ? 0.05 : -0.03))); R.push(Q(i, -1 - (i % 4 ? 0.05 : -0.03))); }
  if (o.under !== false) f.flat(V2.band(path.map(q => add(q, [2, 7])), ws), '#0c0808', { op: 0.42 });
  return on(f, [...L, ...R.reverse()], { fill: c.c, shadow: c.d, light: c.l, shade: 0.34, maxShade: o.maxShade ?? 12, inkW: 1.7, inkHeavy: 3.4, hatch: false, tex: T(f, 'mottle'), texOp: 0.3 }, () => {
    let len = 0; const S = [0]; for (let i = 1; i < n; i++) S.push(len += E.len(sub(D[i], D[i - 1]))); const at = s => { let i = 1; while (i < n - 1 && S[i] < s) i++; return i - 1 + (s - S[i - 1]) / (S[i] - S[i - 1] || 1); };
    const st = o.stitch || 6; for (let s = st / 2; s < len; s += st) { const i = at(s), i2 = at(Math.min(len, s + st * 0.75)), m = Math.max(2, Math.round(wd(i) / (st * 1.15))); for (let k = 0; k < m; k++) { const x0 = -1 + 2 * k / m, x1 = -1 + 2 * (k + 1) / m, xm = (x0 + x1) / 2; f.line([Q(i, x0 + 0.04), Q(i2, xm)], 1.5, c.dd, { op: 0.62 }); f.line([Q(i, x1 - 0.04), Q(i2, xm)], 1.5, c.dd, { op: 0.62 }); f.line([Q(i - 0.0, x0 + 0.3 / m), Q(i2, xm - 0.25 / m)], 1.3, c.l, { op: 0.5 }); } }
    if (o.folds) o.folds(Q, n, c);
  });
}
// a man's WINDING of thong or tape up a leg from the shoe: crossed once front and back, biting into the cloth
function garters(f, Kn, A, w0, w1, col, n = 4) { const q = (t, u) => lp(Kn, A, t, u * (w0 + (w1 - w0) * t) / 2); for (let i = 0; i < n; i++) { const t = 0.14 + i * 0.8 / n, dt = 0.8 / n * 0.95; for (const [a, b] of [[1, -1], [-1, 1]]) { const l = [q(t, a * 1.04), q(t + dt * 0.5, 0), q(t + dt, b * 1.04)]; f.line(l.map(p => add(p, [0.6, 2.4])), 4.4, '#0c0808', { op: 0.4 }); f.line(l, 4.8, INK); f.line(l, 2.7, col); f.line(l.map(p => add(p, [0, -0.8])), 0.9, mix(col, '#f0d8b0', 0.5), { op: 0.7 }); } } }
// tallow CANDLES: one dip, from foot a to wick end b
function tallow(f, a, b, w, col = '#dccfa8', seed = 0) { const d = norm(sub(b, a)), n = [-d[1], d[0]], L = E.len(sub(b, a)), P = (t, x) => add(lerp(a, b, t), mul(n, x * w / 2)); f.line([b, add(b, add(mul(d, 5), [((seed * 7) % 3 - 1) * 1.5, 0])), add(b, add(mul(d, 9), [((seed * 5) % 3 - 1) * 2.5, 1]))], 2.4, INK); f.line([b, add(b, mul(d, 7))], 1.1, '#b8a888'); f.part([P(0, 1.02), P(0.3, 1.04), P(0.7, 0.94), P(0.97, 0.7), add(b, mul(d, 1.5)), P(0.97, -0.7), P(0.7, -0.94), P(0.3, -1.04), P(0, -1.02), add(a, mul(d, -2))], { fill: col, shadow: '#8a7750', light: '#fbf3d8', shade: 0.36, maxShade: 3, inkW: 1.3, inkHeavy: 2, cast: false, hatch: false, tex: T(f, 'mottle'), texOp: 0.25 }); f.line([P(0.1, 0.35), P(0.5, 0.4), P(0.9, 0.3)], 1.1, '#fffbea', { op: 0.7 }); }

module.exports = { belt, densePath, knitBand, garters, tallow, furRoll, locks, shoe, hoseLeg, quill, KK, V2, T2, K, E, B, INK, split, side, T, folds, on, soft, plane, face, neck, fistFrame, fistBack, fistPalm, flatHand, skinLook, rope, ropeEnd, ropeKnot, hide, wool, breath, stain, NOSES };
