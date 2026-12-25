// World VI, the Storm Harpy, redrawn (2026-12-23, art/process/GRADING.md). "It rides the storm down onto the wrecks."
// The last instant of the stoop: wings thrown up and back to brake, body swung under them, both feet flung open in front of her. She is
// a cliff bird the size of a girl, starved light: a keel of a breastbone, ribs, a neck all cord. The strikes she flies through have
// burnt their fern into her throat and stood every feather on end; some have singed short, two primaries are gone from the near wing.
// Sides (facing right, breast turned to us): near wing nearest us, up and back; far wing up and forward beyond her head. Tail spread
// under her for a brake. Behind to front: far wing, far leg, tail, body, hair, head, near leg, near wing.
'use strict';
const H = require('./kit_harpy');
const { E, INK, C, sk5, dim, tint, cap, egg, folds, solid, clipDraw, fern, half, share, wing, plumage, talon, mane, feather } = H;
const { add, sub, mul, lerp, rot, mix, ell, norm, frame, Fig } = E;
function harpy() {
  const f = new Fig(H.base(606, 820, { inkW: 1.8, inkHeavy: 4.2, shadowTint: '#222833', mud: '#2a2c2a' }));
  const pl = C.plume, plF = dim(pl, 0.3), sk = C.harpy, leg = ['#b9b09c', '#8a8274', '#5c564f', '#38343a', '#1d1a20'];
  const NK = [402, 366], CH = [368, 426], HP = [318, 520], HC = [438, 324], SN = [352, 408], SF = [406, 404];
  const wn = { S: SN, E: [262, 338], W: [268, 218], T: [92, 40] }, wf = { S: SF, E: [448, 306], W: [418, 190], T: [512, 22] };
  const HN = [322, 520], KN = [398, 566], AN = [476, 598], HF = [342, 508], KF = [424, 524], AF = [506, 540];
  f.joint('body', [336, 478]).joint('head', NK, 'body').joint('hair', [416, 306], 'head').joint('tail', [304, 538], 'body');
  for (const [n, w] of [['n', wn], ['f', wf]]) f.joint(`wing_${n}_1`, w.S, 'body').joint(`wing_${n}_2`, w.E, `wing_${n}_1`).joint(`wing_${n}_3`, w.W, `wing_${n}_2`);
  for (const [n, a, b, c] of [['n', HN, KN, AN], ['f', HF, KF, AF]]) f.joint('thigh_' + n, a, 'body').joint('leg_' + n, b, 'thigh_' + n).joint('foot_' + n, c, 'leg_' + n);
  f.bone('root'); H.footing(f, [330, 788], 120, { ry: 7, chips: 0 });

  wing(f, wf, 92, 1, ['wing_f_1', 'wing_f_2', 'wing_f_3'], plF, { k: 0.92, skin: dim(sk, 0.3), lack: [3] });
  // a leg: thigh in its feather breeches, then the bare shank and the open foot
  const thigh = (n, Hh, Kk, t, r) => share(f, () => { const I = solid(f, [cap([Hh, lerp(Hh, Kk, 0.45), Kk], [r, r * 0.86, r * 0.42], 1), cap([Kk, lerp(Kk, n === 'n' ? AN : AF, 0.22)], [r * 0.42, r * 0.3], 1)], t, { step: 2.8, pen: 1.1, soft: 10, hatch: 0, open: p => E.len(sub(p, Hh)) < r }); plumage(f, I, t, p => add(norm(sub(Kk, Hh)), [-0.1, 0.55]), { g: 11.5, l: 26, w: 13.5, stray: 0.55 }); const d = norm(sub(Kk, Hh)); for (let i = 0; i < 7; i++) feather(f, add(lerp(Hh, Kk, 0.3 + i * 0.11), [-4, r * 0.42]), 1.1 + H.rnd(f, -0.3, 0.3), H.rnd(f, 22, 36), 9, t, 3, { pt: 0.8, sw: 1.3, barbs: false }); }, [['thigh_' + n, half(Kk, mul(norm(sub(Kk, Hh)), -1), 16)], ['leg_' + n, half(Kk, norm(sub(Kk, Hh)), 16)]]);
  talon(f, lerp(KF, AF, 0.1), AF, [[-0.75, 58, 0.9], [-0.25, 66, 0.8], [0.3, 60, 0.7], [2.3, 44, -0.9]], 1.05, dim(leg, 0.25), ['leg_f', 'foot_f']); thigh('f', HF, KF, plF, 34);
  // tail: spread and braking, its tips burnt
  f.bone('tail'); for (const i of [0, 8, 1, 7, 2, 6, 3, 5, 4]) feather(f, [306 + (i - 4) * 1.5, 534], 2.18 + (i - 4) * 0.135, 132 - Math.abs(i - 4) * 5 + (i % 3) * 4, 25, pl, i % 2 ? 3 : 2, { pt: 0.35, c: (i - 4) * 0.012, tip: true, split: i === 2 || i === 7, nick: i === 5, sw: 1.8 }); for (let i = 0; i < 9; i++) feather(f, [308 + (i - 4) * 3, 524], 2.1 + (i - 4) * 0.14 + H.rnd(f, -0.1, 0.1), H.rnd(f, 44, 62), 17, C.plumeP, 2 + i % 2, { pt: 0.4, sw: 1.5, barbs: false });
  // body: one form from the throat to the haunch
  f.bone('body'); const ax = norm(sub(HP, CH)), nx = [-ax[1], ax[0]], B = (t, s) => add(lerp(CH, HP, t), mul(nx, -s));   // s > 0: her front
  const M = [cap([add(NK, [6, -8]), lerp(NK, CH, 0.55)], [15, 21], 1), cap([[398, 400], CH, B(0.3, 0)], [27, 46, 41], 0.9), cap([B(0.3, 0), B(0.62, -2), B(1, 0)], [41, 30, 39], 0.9), egg(SN, 24, 22, 0, 22), H.ridge([NK, [386, 398], [396, 420]], [4, 5, 5], 0.9), H.ridge([[404, 408], [374, 398], [350, 402]], [5, 6, 6], 0.8), H.cut([[398, 414], [378, 410], [362, 412]], [7, 8, 7], 0.6), ...[0, 1, 2, 3].map(i => H.cut([B(0.3 + i * 0.1, 38 - i * 3), B(0.24 + i * 0.1, 12), B(0.3 + i * 0.1, -18)], [3.6, 4.4, 3.2], 0.9)), H.cut([B(0.56, 26), B(0.72, 14), B(0.82, 18)], [6, 9, 5], 0.5)];
  const I = solid(f, M, sk, { step: 2.6, pen: 1.15, soft: 16, hatch: 7.5, cast: true });
  clipDraw(f, I.d, () => { fern(f, [398, 380], 1.9, 92, 2.6, { depth: 2, lop: 0.4, col: '#5b2638' }); fern(f, B(0.5, 20), 2.6, 46, 2, { depth: 1, lop: 0.35, col: '#5b2638' }); });
  // her plumage: up the back and flank, over the breast in a ragged bib, thick on the hips; bare between
  const bib = p => { const d = sub(p, CH), u = d[0] * ax[0] + d[1] * ax[1], v = -(d[0] * nx[0] + d[1] * nx[1]); const L = 113; const t = u / L; if (t > 0.72 + 0.06 * Math.sin(v * 0.4)) return 1; if (v < -14 - 12 * Math.sin(t * 5)) return t > -0.3 ? 1 : 0; if (t > -0.02 + 0.05 * Math.sin(v * 0.3) && t < 0.3 + 0.06 * Math.sin(v * 0.5) && v > -30) return 1; return t > 0.3 && t < 0.72 && v < 0 ? 0.35 : 0; };
  plumage(f, I, pl, p => add(ax, mul(nx, 0.25)), { g: 11, l: 25, w: 13.5, keep: bib, stray: 0.6 });
  for (let i = 0; i < 9; i++) feather(f, B(0.84 + H.rnd(f, 0, 0.2), 30 - i * 8), 1.7 + H.rnd(f, -0.35, 0.5), H.rnd(f, 26, 40), 12, pl, 2 + i % 2, { pt: 0.7, sw: 1.4, barbs: false });
  // hair: the wind of her fall drags it straight up behind her
  f.bone('hair'); { const L = [], N = 34; for (let i = 0; i < N; i++) { const u = (i * 0.618) % 1, a0 = -2.35 + u * 1.15 - 0.55, r0 = [424 - 20 * (1 - u) + H.rnd(f, -5, 5), 296 + 36 * (1 - u) + H.rnd(f, -5, 5)], l = H.rnd(f, 80, 150) * (0.75 + 0.4 * u), w1 = H.rnd(f, -0.35, 0.35), w2 = H.rnd(f, -0.5, 0.5); const p1 = add(r0, rot([l * 0.35, 0], a0)), p2 = add(p1, rot([l * 0.35, 0], a0 + w1)), p3 = add(p2, rot([l * 0.34, 0], a0 + w1 + w2)); L.push([[r0, p1, p2, p3], i < 12 ? H.rnd(f, 11, 15) : i < 24 ? H.rnd(f, 6, 10) : H.rnd(f, 3.4, 5.4), i < 12 ? 3 : i % 3 === 0 ? 1 : 2]); } mane(f, L, C.hair, { sw: 1.4 }); }
  // head
  f.bone('head'); const hF = H.headFrame(HC, 0.16, 82), S = sk5(sk); S.lip = '#6b4450';
  H.head(f, hF, S, { open: 0.95, eye: 'open', white: '#d9d2ae', iris: '#d8a92e', gaunt: 1.1, wide: -0.7, brow: 1.1, browCol: null, nose: [0.085, 0.1], age: 0.8, ear: false, relief: { step: 2, hatch: 6.2 }, lk: 0.95, look: { inkW: 1.7, inkHeavy: 3.6 } });
  { const h = p => hF([p])[0]; f.flat(hF([[0.36, -0.03], [0.44, 0.07], [0.53, 0.19], [0.56, 0.24, 1], [0.5, 0.22], [0.44, 0.19], [0.4, 0.1]]), '#4b4852', { op: 0.55 }); f.stroke(hF([[0.38, -0.02], [0.46, 0.08], [0.53, 0.18]]), 2.4, '#e9e4d6', { op: 0.75 });   // the nose going to horn
    f.stroke(hF([[0.09, -0.09], [0.18, -0.16], [0.28, -0.155], [0.34, -0.1]]), 6, '#2e2838', { op: 0.45 });
    fern(f, h([-0.02, 0.36]), -0.6, 34, 1.9, { depth: 1, lop: 0.4, col: '#5b2638' });
    // the mouth: tongue, a few teeth gone to points, spit
    f.flat(hF([[0.13, 0.29], [0.2, 0.312], [0.28, 0.345], [0.33, 0.392], [0.27, 0.402], [0.2, 0.378], [0.14, 0.33]]), '#7c3d47'); f.stroke(hF([[0.17, 0.31], [0.24, 0.338], [0.29, 0.37]]), 3, '#b5747a', { op: 0.7 });
    for (const [x, l] of [[0.2, 0.05], [0.24, 0.035], [0.28, 0.06], [0.32, 0.04], [0.355, 0.055]]) f.flat(hF([[x - 0.018, 0.236, 1], [x + 0.018, 0.238, 1], [x + 0.004, 0.238 + l, 1]]), '#d9d0b0', { stroke: INK, sw: 1 }); for (const [x, y, l] of [[0.3, 0.41, 0.05], [0.25, 0.402, 0.035], [0.335, 0.402, 0.04]]) f.flat(hF([[x - 0.018, y, 1], [x + 0.016, y + 0.006, 1], [x + 0.008, y - l, 1]]), '#cfc6a6', { stroke: INK, sw: 1 }); f.line(hF([[0.32, 0.29], [0.318, 0.36]]), 1.1, '#cfdade', { op: 0.7 });
    for (const [u, v, a, l] of [[0.33, -0.165, -2.5, 15], [0.29, -0.19, -2.7, 18], [0.24, -0.2, -2.85, 20], [0.19, -0.195, -3.0, 20], [0.14, -0.18, 3.1, 19]]) feather(f, h([u, v]), a + 0.16, l, 6, C.hair, 3, { pt: 0.9, sw: 1.1, barbs: false });
    // small feathers grow in at the brow, temple and jaw; the hairline
    for (const [u, v, a, l] of [[0.3, -0.38, -2.4, 24], [0.2, -0.46, -2.3, 28], [0.08, -0.5, -2.3, 30], [-0.05, -0.5, -2.5, 30], [-0.16, -0.42, -2.6, 28], [-0.06, -0.32, -2.8, 26], [0.1, -0.38, -2.5, 24], [-0.14, -0.22, -2.9, 26], [-0.22, -0.3, -2.8, 28], [-0.08, -0.12, -3.0, 24], [-0.2, -0.06, 3.1, 26], [-0.12, 0.04, 2.95, 22], [-0.22, 0.1, 2.9, 26], [-0.14, 0.2, 2.8, 22], [-0.24, 0.22, 2.7, 24]]) feather(f, h([u, v]), a + 0.16 + H.rnd(f, -0.2, 0.2), l * H.rnd(f, 0.85, 1.2), 10, pl, 2 + (f.r() < 0.4 ? 1 : 0), { pt: 0.8, sw: 1.3, barbs: false }); }
  // near leg over the body
  talon(f, lerp(KN, AN, 0.1), AN, [[-0.55, 66, 0.95], [-0.02, 74, 0.8], [0.55, 66, 0.65], [2.55, 50, -0.95]], 1.22, leg, ['leg_n', 'foot_n']); thigh('n', HN, KN, pl, 40);
  wing(f, wn, 118, -1, ['wing_n_1', 'wing_n_2', 'wing_n_3'], pl, { k: 1.12, lack: [4], under: false });
  f.bone('body'); for (let i = 0; i < 12; i++) feather(f, add(SN, [H.rnd(f, -16, 14), H.rnd(f, -14, 16)]), 1.9 + H.rnd(f, -0.6, 0.6), H.rnd(f, 20, 32), 12, pl, 1 + i % 3, { pt: 0.4, sw: 1.3, barbs: false });
  return H.tidy(f);
}
module.exports = { build: harpy, heroes: [{ key: 'storm_harpy', name: 'Storm Harpy', tier: 'human', w: 640, h: 820, flip: true, build: harpy }] };
