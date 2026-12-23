// World XV, the Storm Shade, redrawn (2026-12-23). "Lightning that forgot to stop."
// A strike takes the shortest way down, and once the shortest way was through somebody. The somebody is gone. The strike still stands where it
// ran, in the order of the body it ran through: skull, cord of the back, the great nerves of arm and leg, as in an anatomist's plate of the
// nerves. The air it stands in
// glows in a man's shape, brightest in the middle of each limb; over that, in patches, the crust of soot that is all it left of him, flaking off.
// It came in at the hand flung up behind, and it goes out through the fingers in front and the soles; the floor there has run to glass.
// Facing right, striding: near side toward us. Behind to front: far arm, far leg, trunk, head, near leg, near arm. Bones as before.
'use strict';
const S = require('./kit_skyA');
const { E, INK, TN, VIO, cap, egg, solid, clipDraw, rnd, ridge, cut, bump, limb, bolt, drawBolts, rimlit, jag } = S;
const { add, sub, mul, lerp, rot, mix, ell, norm, frame, Fig } = E;
const GY = 790, SO = ['#dcc6ff', '#9f73e2', '#6338a8', '#371d66', '#170b2e'], SOF = S.dim(SO, 0.42, '#150b28'), TH = [0.985, 0.93, 0.76, 0.46], CR = ['#8d83a8', '#4a4162', '#251e36', '#120d1c', '#07050c'];
function shade() {
  const f = new Fig(S.base(1505, 820, { inkW: 1.5, inkHeavy: 3 }));
  const J = { P: [330, 446], TT: [334, 420], N: [384, 244], SN: [338, 272], EN: [436, 338], WN: [536, 372], SF: [392, 262], EF: [300, 190], WF: [262, 92], HN: [326, 456], KN: [424, 566], AN: [428, 730], HF: [352, 452], KF: [256, 582], AF: [166, 716] };
  f.joint('pelvis', J.P).joint('torso', J.TT, 'pelvis').joint('head', J.N, 'torso'); for (const s of ['n', 'f']) { const c = s.toUpperCase(); f.joint('upperarm_' + s, J['S' + c], 'torso').joint('forearm_' + s, J['E' + c], 'upperarm_' + s).joint('hand_' + s, J['W' + c], 'forearm_' + s).joint('thigh_' + s, J['H' + c], 'pelvis').joint('shin_' + s, J['K' + c], 'thigh_' + s).joint('foot_' + s, J['A' + c], 'shin_' + s); }
  // soot coming off a form: scraps of it lifted from the edge, drawn on the bone in hand
  const flakes = (list, a = -1.9) => { for (const [x, y, r] of list) { f.flat(jag(f, [x, y], r, 6, 0.5, a, 0.6), '#0d0915', { stroke: '#4d3f78', sw: 1 }); } };
  // the crust of soot: plates on it, gone along the middle of a limb where the strike runs. far: thicker
  const crust = (I, far, cell = 15) => S.crust(f, I, { cell, t: far ? S.dim(CR, 0.4, '#07050c') : CR, gone: (p, m) => m > 0.93 ? 0.92 : m > 0.82 ? 0.62 : m > 0.62 ? 0.22 : 0.08 });
  // ---- the floor: soot shadow; fused sand round each sole, and the last of it running away along the ground
  f.bone('root'); S.footing(f, [310, GY + 3], 210, { ry: 8, chips: 0 });
  for (const [x, s] of [[196, -1], [470, 1]]) { for (let i = 0; i < 5; i++) { const a = s > 0 ? -0.1 + i * 0.1 : Math.PI + 0.1 - i * 0.1, P = [[x, GY - 3]]; let b = a; for (let j = 0; j < 5; j++) { b = a + (f.r() - 0.5) * 0.7; const q = add(P[j], [Math.cos(b) * rnd(f, 12, 26), Math.sin(b) * 7]); P.push([q[0], Math.min(GY + 13, Math.max(GY - 5, q[1])), 1]); } drawBolts(f, [[P, 2.2 - i * 0.2, 1]], { glow: false, hot: 0.6 }); }
    for (let i = 0; i < 9; i++) { const p = [x + rnd(f, -44, 44), GY + rnd(f, -3, 6)], r = rnd(f, 3, 8); f.flat([add(p, [-r, r * 0.5]), add(p, [-r * 0.4, -r * 0.8]), add(p, [r * 0.3, -r * (0.7 + f.r())]), add(p, [r, r * 0.4])].map(q => [...q, 1]), '#3b3350', { stroke: INK, sw: 1.2 }); f.line([add(p, [r * 0.3, -r * 0.7]), add(p, [r * 0.8, r * 0.2])], 1.4, '#d6c8f4', { op: 0.9 }); } }

  const LM = { step: 2.6, pen: 1, th: TH, hatch: 0, soft: 12, grit: 0.12, ro: { L3: [0.12, -0.16, 1], noise: 0.05 } };
  // ---- a leg
  const leg = s => { const c = s.toUpperCase(), Hh = J['H' + c], Kk = J['K' + c], A = J['A' + c], far = s === 'f', T = far ? SOF : SO, k = far ? 0.3 : 0, fa = far ? 0.72 : 0.02, F = frame(A, fa, 1), sole = far ? null : GY;
    limb(f, [Hh, Kk, A], [47, 41, 28, 31, 15], T, ['thigh_' + s, 'shin_' + s], Object.assign({ root: 1.05, lap: 22, f: ({ a, b }) => [bump(a(0.4, -0.2), 24, 56, Math.atan2(Kk[1] - Hh[1], Kk[0] - Hh[0]) - 1.57, 10), cut([a(0.3, 0.2), a(0.66, 0.26), a(0.92, 0.1)], [6, 8, 5], 0.7), bump(Kk, 18, 20, 0, 9), bump(b(0.3, 0.35), 15, 34, 0.1, 9)], after: I => crust(I, far) }, LM));
    f.bone('foot_' + s); const I = solid(f, [cap([add(A, [0, -10]), A, F([[-4, 26]])[0]], [15, 16, 15], 1), cap(F([[-6, 28], [24, 32], [56, 41], [74, 47]]), [16, 15, 10, 6], 1), egg(F([[-12, 36]])[0], 14, 12)], T, Object.assign({}, LM, { step: 2.2, soft: 8, within: far ? [] : [(x, y) => GY - y], open: p => p[1] < A[1] - 4 }));
    crust(I, far, 11);
    // the way it ran: out of the pelvis, wound round the thigh bone, through the knee, down both sides of the shin, out at the sole
    const nrm = (P, Q) => { const d = norm(sub(Q, P)); return [-d[1], d[0]]; }, n1 = nrm(Hh, Kk), n2 = nrm(Kk, A), q = (P, Q, n) => (u, v) => add(lerp(P, Q, u), mul(n, v)), a = q(Hh, Kk, n1), b = q(Kk, A, n2), B1 = [], B2 = [];
    f.bone('thigh_' + s); bolt(f, [a(-0.05, 4), a(0.25, -12), a(0.55, 9), a(0.82, -5), Kk], 5.4, { forks: 5, fl: 34, dim: k, depth: 1 }); bolt(f, [a(0.02, -10), a(0.3, 16), a(0.6, -13), a(0.9, 9), Kk], 2.6, { forks: 4, fl: 26, dim: k + 0.15, depth: 1 });
    f.bone('shin_' + s); bolt(f, [Kk, b(0.25, 9), b(0.55, -7), b(0.8, 3), add(A, [0, 0])], 4.8, { forks: 5, fl: 30, dim: k, depth: 1 }); bolt(f, [Kk, b(0.2, -13), b(0.5, 9), b(0.86, -5), A], 2.4, { forks: 3, fl: 24, dim: k + 0.15, depth: 1 });
    { const r = 9; for (let i = 0; i < 5; i++) { const t = i * 1.3 + 0.4; drawBolts(f, [[[Kk, [...add(Kk, rot([r, 2], t)), 1], [...add(Kk, rot([r * 2.1, -1], t + 0.3)), 1]], 2, 1]], { dim: k }); } }
    f.bone('foot_' + s); for (const [x, y, w] of [[74, 46, 3.4], [66, 40, 2.4], [52, 46, 2.2], [-18, 44, 3]]) bolt(f, [A, F([[x * 0.45, y * 0.72]])[0], F([[x, y]])[0]], w, { forks: x > 60 ? 2 : 1, fl: 18, dim: k, depth: 1, seg: 9 });
    if (far) for (let i = 0; i < 3; i++) bolt(f, [F([[70 - i * 12, 44]])[0], [F([[70 - i * 12, 44]])[0][0] - 4 + i * 7, GY - 2]], 2.2, { seg: 8, dim: 0.2 }); };
  // ---- an arm; the fingers are its forks
  const arm = (s, hand) => { const c = s.toUpperCase(), A = J['S' + c], B = J['E' + c], C = J['W' + c], far = s === 'f', T = far ? SOF : SO, k = far ? 0.22 : 0; const d = norm(sub(C, B)), a = Math.atan2(d[1], d[0]), F = frame(C, a, 1);
    f.bone('hand_' + s); const HN = hand.map(([y, l, b, w]) => { const p0 = F([[22, y * 0.7]])[0], p1 = add(p0, rot([l * 0.42, 0], a + b * 0.5)), p2 = add(p1, rot([l * 0.34, 0], a + b)), p3 = add(p2, rot([l * 0.24, 0], a + b * 1.5)); return [p0, p1, p2, p3, w, b]; });
    const I = solid(f, [cap([C, F([[26, 0]])[0]], [13, 18], 1), ...HN.map(h => cap(h.slice(0, 4), [7, 6.4, 5.4, 3.6], 1))], T, Object.assign({}, LM, { step: 1.9, soft: 5, open: p => E.len(sub(p, C)) < 13 })); crust(I, far, 8);
    limb(f, [A, B, C], [29, 25, 19, 21, 13], T, ['upperarm_' + s, 'forearm_' + s], Object.assign({ root: 0.9, lap: 16, f: ({ a, b }) => [bump(a(0.42, 0.2), 15, 28, 0.4, 8), bump(b(0.3, -0.1), 14, 28, 0.6, 7), bump(B, 12, 12, 0, 6)], after: I => crust(I, far, 12) }, LM, { step: 2.3, soft: 9 }));
    const P = (U, V) => { const e = norm(sub(V, U)), n = [-e[1], e[0]]; return (u, v) => add(lerp(U, V, u), mul(n, v)); }, u = P(A, B), v = P(B, C);
    f.bone('upperarm_' + s); bolt(f, [A, u(0.3, -8), u(0.65, 7), B], 5, { forks: 4, fl: 28, dim: k, depth: 1 }); bolt(f, [u(0.05, 8), u(0.4, 9), u(0.7, -8), B], 2.4, { forks: 2, fl: 22, dim: k + 0.15 });
    f.bone('forearm_' + s); bolt(f, [B, v(0.3, 7), v(0.65, -6), C], 4.8, { forks: 4, fl: 26, dim: k, depth: 1 }); bolt(f, [B, v(0.25, -9), v(0.6, 8), C], 2.4, { forks: 2, fl: 20, dim: k + 0.15 });
    f.bone('hand_' + s); for (const [p0, p1, p2, p3, w, b] of HN) { const e = add(p3, rot([w * 11, 0], a + b * 1.4 + (f.r() - 0.5) * 0.3)); bolt(f, [C, p0, p1, p2, p3, e], w, { forks: 3, fl: 30, dim: k, seg: 11, depth: 2, taper: true }); } };

  arm('f', [[-13, 58, -0.5, 2.6], [-5, 66, -0.16, 3], [4, 64, 0.14, 3.2], [12, 54, 0.46, 2.4], [-16, 40, -1.15, 2]]);
  // the strike itself, coming down into the raised hand from out of the picture's own dark
  f.bone('hand_f'); bolt(f, [[214, -46], [232, -8], [226, 26], [252, 54], J.WF], 7, { forks: 6, fl: 62, depth: 2, taper: true, j: 0.5, seg: 17 });
  f.bone('upperarm_f'); flakes([[318, 172, 5], [292, 178, 4], [340, 196, 3.4]]);
  leg('f'); f.bone('shin_f'); flakes([[190, 640, 5], [174, 662, 3.6], [212, 622, 3]]);
  // ---- the trunk
  { let B; S.share(f, () => { B = solid(f, [cap([[372, 296], [356, 350], [336, 410], [332, 450]], [62, 60, 46, 50], 1), cap([J.SN, [366, 262], J.SF], [30, 42, 28], 1), bump([356, 312], 34, 30, 0.2, 11), bump([398, 306], 24, 28, 0.1, 9), cut([[384, 280], [376, 330], [352, 396]], [7, 9, 6], 0.8), ...[0, 1, 2, 3].map(i => cut([[320 + i * 4, 334 + i * 18], [346 + i * 2, 346 + i * 18], [386 - i * 4, 340 + i * 18]], [3.4, 4, 3], 0.9))], SO, Object.assign({}, LM, { step: 2.7, soft: 20, cast: true, open: p => p[1] > 470 })); crust(B, false, 17);
      // the ribs, each a curve of it leaving the cord
      const sp = [[376, 250], [352, 292], [334, 346], [322, 400], [330, 452]]; for (let i = 0; i < 6; i++) { const y = 288 + i * 22, x0 = 352 - i * 5; bolt(f, [[x0, y], [x0 + 26 - i, y - 9 + i], [x0 + 50 - i * 3, y + 4], [x0 + 60 - i * 5, y + 20]], 2.5 - i * 0.12, { forks: 2, fl: 15, seg: 10, dim: 0.06 + i * 0.03, taper: true, depth: 1 }); bolt(f, [[x0, y], [x0 - 14, y - 2], [x0 - 25 + i, y + 12]], 1.9, { forks: 1, fl: 12, seg: 9, dim: 0.25, taper: true }); }
      bolt(f, sp, 7.6, { forks: 7, fl: 24, depth: 1, j: 0.3, seg: 15 }); bolt(f, [[352, 290], [340, 276], J.SN], 4, { forks: 2, fl: 18 }); bolt(f, [[356, 284], [376, 270], J.SF], 3.6, { forks: 2, fl: 18, dim: 0.1 }); bolt(f, [[330, 446], [318, 456], J.HN], 4); bolt(f, [[332, 448], [346, 456], J.HF], 3.4, { dim: 0.15 });
      // where the heart was it has gone round and round
      for (let i = 0; i < 4; i++) { const a = i * 1.5, r = 8 + i * 3; bolt(f, Array.from({ length: 6 }, (_, j) => add([384, 328], rot([r + j * 0.8, 0], a + j * 0.8))), 1.9, { seg: 7, dim: i * 0.08 }); } f.flat(ell([384, 328], 4.6, 5.4, 0, 9), '#ffffff'); return B; }, [['torso', S.half([332, 428], [0.1, -1], 16)], ['pelvis', S.half([332, 428], [-0.1, 1], 16)]]); f.bone('torso'); flakes([[306, 268, 6], [298, 290, 4], [312, 246, 3.6], [296, 318, 3]]); }
  // ---- the head: a face of light, thin as a mask, with dark where the eyes were and dark in the dropped jaw; soot on the skull like a cap
  f.bone('head'); { const HC = [410, 182], hF = S.headFrame(HC, 0.1, 96), h = p => hF([p])[0];
    const nk = solid(f, [cap([[374, 262], [396, 214]], [23, 20], 1)], SO, Object.assign({}, LM, { step: 2.2, soft: 5, open: p => p[1] > 252 || p[1] < 216 })); crust(nk, false, 11); bolt(f, [[372, 262], [384, 240], [394, 214], h([-0.12, 0.1])], 6, { forks: 3, fl: 16 });
    // hair first, standing: every lock a leader looking for a cloud
    for (let i = 0; i < 17; i++) { const u = i / 16, a = -0.35 - u * 2.75, p = h([-0.05 + Math.cos(a) * 0.4, -0.1 + Math.sin(a) * 0.42]), l = rnd(f, 34, 86) * (0.7 + 0.5 * Math.sin(u * 3.1)), b = a + 0.1 + (f.r() - 0.5) * 0.5; bolt(f, [p, add(p, rot([l * 0.5, 0], a + 0.1)), add(p, rot([l, 0], b))], rnd(f, 1.7, 3.2), { forks: 2, fl: l * 0.4, taper: true, seg: 11, dim: i % 3 ? 0.05 : 0.3, depth: 2 }); }
    const C = { h: '#ffffff', l: '#d5bbfb', b: '#9c6fe0', s: '#5a3596', d: '#241344', lip: '#3a2068' }; S.head(f, hF, C, { relief: { step: 2, hatch: 6, th: [0.95, 0.76, 0.44, 0.16] }, open: 0.95, eye: 'shut', teeth: false, mouth: '#08040f', gaunt: 1.1, brow: 0.9, browCol: null, age: 0.4, look: { inkW: 1.6, inkHeavy: 3 } });
    // dark in the mouth, one thread of it still jumping from tooth to tooth; the socket empty, the strike looking out through it
    const m = hF([[0.16, 0.25], [0.26, 0.236], [0.38, 0.258], [0.36, 0.378], [0.25, 0.405], [0.165, 0.335]]); f.flat(m, '#08040f', { stroke: INK, sw: 1.8 }); for (const [x, y0, y1] of [[0.2, 0.245, 0.34], [0.27, 0.24, 0.39], [0.335, 0.25, 0.375]]) bolt(f, [h([x, y0]), h([x + 0.012, (y0 + y1) / 2]), h([x - 0.006, y1])], 1.5, { seg: 6, forks: 1, fl: 8, taper: false });
    f.flat(hF([[0.09, -0.07], [0.17, -0.145], [0.28, -0.135], [0.332, -0.07], [0.26, -0.015], [0.15, -0.02]]), '#0a0612', { stroke: INK, sw: 1.8 }); bolt(f, [h([0.16, -0.07]), h([0.24, -0.085]), h([0.36, -0.12]), h([0.5, -0.19])], 2.2, { seg: 8, forks: 3, fl: 18, taper: true });
{ const m = [cap([h([-0.3, 0.2]), h([-0.38, -0.1]), h([-0.22, -0.38]), h([0.06, -0.46])], [14, 20, 20, 10], 1)], I = { H: S.surface(m, 8), bb: E.bbox(hF([[-0.5, -0.56], [0.3, 0.4]])), d: E.smooth(hF([[-0.44, 0.1], [-0.45, -0.14], [-0.4, -0.34], [-0.22, -0.49], [0.02, -0.52], [0.2, -0.47], [0.12, -0.36], [-0.1, -0.34], [-0.24, -0.16], [-0.22, 0.1], [-0.28, 0.3]])) }; S.crust(f, I, { cell: 11, t: CR, gone: () => 0.16 }); }
    // the convolutions of the brain, lit through the skull
    clipDraw(f, E.smooth(hF([[-0.42, 0.06], [-0.44, -0.16], [-0.36, -0.38], [-0.16, -0.5], [0.08, -0.5], [0.26, -0.4], [0.3, -0.26], [0.1, -0.2], [-0.06, -0.12], [-0.16, 0.06], [-0.3, 0.14]])), () => { for (let r = 0; r < 5; r++) { const q = Array.from({ length: 9 }, (_, i) => { const u = i / 8, a = 0.15 - u * 2.9; return h([-0.08 + Math.cos(a) * (0.36 - r * 0.075) + 0.018 * Math.sin(i * 2.7 + r), -0.14 + Math.sin(a) * (0.34 - r * 0.07) + 0.022 * Math.cos(i * 3.1 + r * 2)]); }); bolt(f, q, 2.1, { seg: 7, j: 0.62, dim: r % 2 ? 0.3 : 0.08, forks: 3, fl: 10, depth: 1 }); } });
    bolt(f, [h([-0.12, 0.1]), h([-0.02, -0.1]), h([0.18, -0.08])], 2.4, { forks: 3, fl: 14, seg: 8 }); bolt(f, [h([-0.1, 0.12]), h([0.05, 0.22]), h([0.22, 0.33])], 2.2, { forks: 3, fl: 12, seg: 8 }); }
  leg('n'); arm('n', [[-13, 60, -0.34, 2.6], [-5, 72, -0.1, 3.2], [4, 68, 0.12, 3.2], [12, 56, 0.4, 2.4], [-15, 42, -0.95, 2.2]]);
  f.bone('forearm_n'); flakes([[470, 320, 4.6], [488, 330, 3], [452, 312, 3.4]]);
  return S.tidy(f);
}
module.exports = { build: shade, heroes: [{ key: 'storm_shade', name: 'Storm Shade', tier: 'human', w: 700, h: 820, flip: true, build: shade }] };
