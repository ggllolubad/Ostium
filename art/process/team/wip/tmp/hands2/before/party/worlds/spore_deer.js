// World XIV, the Spore Deer, redrawn (2026-12-23). "The fungus grows from its antlers. It is not the deer making the decisions now."
// One of the lady's tame deer: her ribbon and its bell are still tied on the neck. Coral fungus took the antlers first and has grown heavier than
// the head can carry, so the head hangs. From the two burrs white cords of it run back under the hide like reins: down the crest, along the spine,
// into each shoulder, knee, stifle and hock. That is what moves the legs; they are set down stiff and too far apart. The eye is milk, the jaw slack.
// Built facing right, seen from its right side: near legs = right. Bones as before.
// Layers: far antler, far legs, tail, barrel, neck, near hind, near fore, jaw, head, ears, near antler, loam.
'use strict';
const B = require('./kit_gardenB');
const { W3, E, INK, pal, clip, rnd } = B;
const { add, sub, mul, lerp, rot, mix, ell, frame } = E;
const W = 1100, H = 1100, GY = 1066;

function sporeDeer() {
  const f = B.fig(1404, { groundY: GY });
  const coat = pal('#7d6450', { d: '#4e3b33', dd: '#231a1a', l: '#b59a7b' }), far = pal('#55433a', { d: '#392c2a', dd: '#1b1416', l: '#7d6757' }), hoof = pal('#3b3336', { d: '#221c20', dd: '#110d10', l: '#7f7478' });
  const D = B.hart(f, { u: 5.5, x0: 96, gy: GY, pal: coat, far, hoof, pen: 1.05, tk: 0.86, gaunt: 0.55, ribs: 0.95, nap: 420, sh: { hn: -7, hf: 9, fn: 9, ff: -7 },
    crest: [[84, 97.6], [94, 99], [107, 100.4], [123, 97.4], [136, 89]], under: [[102, 62], [109, 68], [117, 73], [125, 76.4], [132, 75]], neckAt: [101, 86], neckFade: [[92, 90], [105, 86]], cr0: 8 });
  const { U, Q, LG, FL } = D, FC = B.FC;
  const HP = U(134, 90), hA = 1.0, HL = 232, HF = frame(HP, hA, HL), Pn = HF([[0.13, -0.19]])[0], Pf = HF([[0.24, -0.2]])[0];
  D.joints();
  f.joint('head', HP, 'neck').joint('antler_n', Pn, 'head').joint('antler_f', Pf, 'head').joint('ear', HF([[0.0, -0.08]])[0], 'head').joint('jaw', HF([[0.24, 0.16]])[0], 'head');

  // =========== an antler: a stub of the real one with its burr and beading, gone soft; coral from there on, thick and many-fingered
  const horn = pal('#94806a', { d: '#5b4a40', dd: '#2a2020', l: '#cdbb9d' });
  const antler = (bone, P0, s, K, dark, beams) => { f.bone(bone); const dk = c => dark ? mix(c, '#241a26', dark) : c, pl = c => pal(dk(c), { d: mix(dk(c), '#3a2438', 0.55), dd: mix(dk(c), '#1c1220', 0.8), l: mix(dk(c), '#fff0e4', 0.5) }), at = q => add(P0, mul(q, s)), L = [];
    for (const [pts, w, col, tips] of beams) { L.push({ pts: pts.map(at), w: w.map(v => v * s), c: pl(col), end: false }); for (const [t, a, l, w1, d] of tips) { const i = Math.min(pts.length - 2, Math.floor(t)), p = lerp(pts[i], pts[i + 1], t - i); B.coral(f, at(p), a, l * s, w1 * s, d, { sp: 0.42 }, L); } }
    for (const b of L) if (!b.c) b.c = pl(K[Math.floor(f.r() * K.length)]);
    B.growth(f, L.slice().reverse(), pl(K[0]), { ink: 1.9, tip: dk('#e6cfa6'), grain: 70, cast: true });
    // pores and warts on the thick of it
    for (const b of L.filter(z => z.w[0] > 11 * s)) { const R = W3.rib(b.pts, b.w, 6); for (let i = 0; i < R.L / 7; i++) { const p = R.on(rnd(f, 0.05, 0.9), rnd(f, -0.75, 0.75)); f.flat(ell(p, rnd(f, 1.4, 3.2), rnd(f, 1.1, 2.4), 0, 6), i % 3 ? mix(b.c.dd, b.c.c, 0.3) : b.c.l, { op: 0.75 }); } }
    // the stub and the burr
    const st = [[2, 10], [-3, -14], [-8, -40]].map(at), R = W3.rib(st, [16, 14, 13].map(v => v * s), 6), hp = dark ? pal(horn.d, { d: horn.dd, dd: '#171114', l: horn.c }) : horn; B.form(f, [...R.edge(0, 1, 1, 8), add(R.on(1, 0.4), [2, -8 * s]), add(R.on(1, -0.2), [0, 2]), add(R.on(1, -0.7), [0, -9 * s]), ...R.edge(0, 1, -1, 8).reverse()], { fill: hp.c, shadow: hp.d, light: hp.l, shade: 0.35, maxShade: 6, inkW: 1.7, inkHeavy: 3.2, hatch: false }, () => { for (let i = 0; i < 34; i++) { const p = R.on(f.r(), rnd(f, -0.95, 0.95)); f.stroke([p, add(p, [rnd(f, -2, 1), -7 * s]), add(p, [-3, -13 * s])], 2, i % 3 ? hp.dd : hp.l, { op: 0.75 }); } });
    B.burr(f, at([0, 2]), hp, 0.56 * s); };

  // ---- far antler, lilac, in shade
  antler('antler_f', Pf, 1, ['#8c7da1', '#7d6f94', '#9d8ea8'], 0.3, [
    [[[0, -20], [18, -72], [46, -128], [58, -190]], [15, 17, 15, 12], '#85768f', [[3, -1.3, 58, 12, 3], [2.2, -0.5, 58, 11, 3], [1.2, -0.3, 52, 11, 2], [1.6, -2.2, 54, 11, 3]]],
    [[[8, -60], [44, -84], [74, -120]], [12, 12, 10], '#85768f', [[2, -0.7, 46, 10, 2]]]]);

  D.hind('hf'); D.fore('ff');
  // white cords on the far legs, only at the joints
  { const L = LG('hf'); f.bone('leg_hf_2'); B.cords(f, [[[L(26, 54), L(18, 46), L(9, 37)], 5]], { col: '#8c8280' }); const M = LG('ff'); f.bone('leg_ff_2'); B.cords(f, [[[M(90, 52), M(91, 42), M(92.4, 33)], 5]], { col: '#8c8280' }); }

  // ---- the scut, held stiff
  f.bone('tail'); { const t = Q([[3, 91.4], [-1.4, 92], [-5.4, 88], [-7.4, 81], [-7, 74], [-4.4, 69, 1], [-2.6, 75], [0.4, 82]]); B.form(f, t, { fill: coat.c, shadow: coat.d, light: coat.l, shade: 0.2, maxShade: 8, inkW: 2, inkHeavy: 3.8, hatch: false }, () => { f.flat(Q([[-14, 78], [-6, 77], [0, 79], [-2, 66], [-14, 66]]), '#cfc3ad'); D.nap(t, () => 2.1, 40, { l: '#e6dcc6', dd: coat.d }, 0.8, 0.9); }); }

  // =========== the barrel
  D.body((Q, FL) => {
    
    f.stroke(Q([[4, 93], [20, 97], [42, 94], [60, 93], [84, 100]]), 13, coat.dd, { op: 0.45 });
    for (const [y0, x0, x1, d] of [[90.5, 12, 88, 5.6], [86, 14, 60, 6.4], [81.5, 12, 36, 6.2], [77, 16, 34, 7]]) for (let x = x0; x < x1; x += d) { if (x > 30 && x < 47 && y0 < 89) continue; const p = U(x + rnd(f, -1, 1), y0 + rnd(f, -0.9, 0.9) - (x > 30 && x < 66 ? 3 : 0)), r = rnd(f, 4.5, 8); f.flat(B.wob(f, ell(p, r * 1.15, r * 0.8, 0.3, 7), 3), '#c4b192', { op: 0.55 }); }   // the fallow deer's spots, what is left of them
    // bald and sore where the hide is dying
    for (const [x, y, a, b] of [[40, 73, 5, 4]]) { f.flat(B.wob(f, Q(ell([x, y], a, b, 0.2, 13)), 16), '#7d5650', { op: 0.55 }); f.flat(B.wob(f, Q(ell([x + 0.6, y + 0.5], a * 0.7, b * 0.62, 0.2, 11)), 12), '#97695f', { op: 0.5 }); for (let i = 0; i < 16; i++) { const p = U(x + rnd(f, -a, a), y + rnd(f, -b, b)); f.stroke([p, add(p, [-6, 3]), add(p, [-11, 7])], 2.2, i % 2 ? coat.dd : coat.l, { op: 0.7 }); } } });
  f.bone('spine_1'); D.locks([[24, 65.6], [36, 63.6], [50, 60]], 9, 2.5, 26, coat, { rev: true }); D.locks([[14, 97], [30, 98.4], [44, 94.8], [54, 93.8]], 13, 3.0, 20, coat, { w: 0.3 });
  f.bone('spine_2'); D.locks([[58, 57.6], [70, 55], [82, 54.6]], 10, 2.5, 30, coat, { rev: true }); D.locks([[60, 94.4], [72, 96.6], [86, 100]], 11, 2.95, 22, coat, { w: 0.3 }); D.locks([[88, 82], [90, 72], [92, 64]], 7, 2.1, 30, coat);
  // the hide has split over the last ribs. Shelves came out
  f.bone('spine_2');
  B.tear(f, Q([[62, 86], [66, 77], [66, 67], [61, 59]]), [3, 15, 17, 3], coat, R => { for (const [u, w] of [[0.2, 9], [0.42, 10], [0.64, 10], [0.84, 8]]) { const l = [R.on(u - 0.03, 1.2), R.on(u, 0), R.on(u + 0.02, -1.2)]; f.stroke(l, w + 4, INK); f.stroke(l, w, '#b8a98a'); f.line(l.map(z => add(z, [0, -w * 0.2])), 2, '#e9dfc4', { op: 0.85 }); f.line(l.map(z => add(z, [0, w * 0.3])), 2.4, '#6b5647', { op: 0.8 }); } });
  for (const [x, y, a, s, c] of [[66, 62, 1.35, 36, 'lilac'], [68.6, 70, 1.05, 48, 'pink'], [67.6, 78.6, 0.8, 40, 'yel'], [70, 64.6, 1.1, 30, 'yel']]) B.fan(f, U(x, y), a, s, 1, { c: FC[c], sq: 0.8 });
  f.bone('spine_1'); B.bloom(f, U(43, 71), 26, 18); for (const [x, y, a, s, c] of [[24, 97.5, -1.9, 30, 'pink'], [29, 98, -1.4, 24, 'yel'], [19, 96.6, -2.1, 21, 'lilac'], [46, 94.5, -1.7, 19, 'yel']]) B.fan(f, U(x, y), a, s, 1, { c: FC[c], sq: 0.8, th: 0.1 });
  // the cords: along the back from the neck to the hip
  f.bone('spine_1'); B.cords(f, [[Q([[57, 90], [44, 89], [30, 91], [18, 86]]), 7], [Q([[34, 90.6], [28, 82], [27, 74]]), 5]]);
  f.bone('spine_2'); B.cords(f, [[Q([[99, 97], [86, 94], [70, 91], [55, 90]]), 9], [Q([[80, 93], [76, 86], [77, 76]]), 5]]);

  // =========== neck
  D.neck((X, FL) => {
    f.stroke([X(0.04, 0.04), X(0.5, 0.05), X(1, 0.06)], 13, coat.dd, { op: 0.5 });
    for (let i = 0; i < 26; i++) { const t = rnd(f, 0.1, 0.95), p = X(t, rnd(f, 0.8, 1.0)); f.stroke([p, add(p, [-5, 13]), add(p, [-3, 26])], 4.6, i % 3 ? coat.dd : coat.l, { op: 0.75 }); } });
  D.locks([[103, 64], [109, 68.4], [116, 72.6], [124, 75.6]], 13, 1.75, 34, coat, { rev: true }); D.locks([[106, 74], [113, 78], [122, 81]], 9, 2.0, 30, coat); D.locks([[96, 99.6], [106, 101], [118, 99], [128, 95]], 15, 2.75, 26, coat, { w: 0.3 }); D.locks([[108, 93], [118, 90], [127, 86]], 7, 2.4, 28, coat);
  B.cords(f, [[[HF([[0.06, -0.14]])[0], ...Q([[126, 92], [112, 94], [98, 92]])], 10], [Q([[120, 93], [114, 84], [106, 78]]), 6]]);
  // the ribbon: wound twice, faded to a grey lilac, stiff with rot, its bell packed with mould
  { const rb = pal('#8a7c9c', { d: '#55496a', dd: '#28202f', l: '#beb2ca' }); for (const [a, b] of [[[121.4, 97.6], [116.4, 67.8]], [[118.4, 99.4], [114.4, 66.6]]]) { const p = U(...a), q = U(...b), m = add(lerp(p, q, 0.5), [15, 6]), R = W3.rib([p, m, q], [8, 9, 7.4], 8); B.form(f, R.band(0, 1, 1, -1, 16), B.CL(f, rb, { inkW: 1.7, inkHeavy: 3, maxShade: 4 }), () => { f.flat(R.band(0, 1, -0.2, -1.2), rb.d, { op: 0.7 }); f.flat(R.band(0.6, 1, 1.2, -1.2), rb.dd, { op: 0.55 }); for (let i = 0; i < 12; i++) f.line([R.on(i / 12, 1), R.on(i / 12 + 0.04, -1)], 1.3, i % 2 ? rb.dd : rb.l, { op: 0.5 }); }); }
    const b = U(115.4, 65.4), F = frame(b, -0.1, 1); B.form(f, F([[-9, -4], [9, -4], [16, 10], [19, 28], [0, 33], [-19, 28], [-16, 10]]), { fill: '#7d6a3c', shadow: '#40331f', light: '#b8a468', shade: 0.35, maxShade: 8, inkW: 1.9, inkHeavy: 3.8, hatch: false }, () => { f.flat(F([[-20, -4], [-4, -4], [-6, 34], [-24, 34]]), '#2a2017', { op: 0.6 }); f.stroke(F([[7, 2], [10, 14], [11, 26]]), 3.4, '#d9c88c', { op: 0.8 }); f.line(F([[-18, 20], [0, 24], [18, 20]]), 1.8, '#2a2017'); }); f.flat(F([[-5, 31], [5, 31], [6, 42], [-6, 42]]), '#4a4148', { stroke: INK, sw: 1.7 }); B.bloom(f, F([[0, 33]])[0], 15, 6, { n: 8, k: 0.9, cols: ['#8d80a3', '#c4bccb', '#c2b67c'] }); }

  D.hind('hn'); { const pale = pal('#c4b59c', { d: '#8d7c69', dd: '#574a43', l: '#e9dfc8' }); f.bone('leg_hn_1'); D.locks([[1, 86], [-0.4, 78], [0, 70], [2.6, 63]], 12, 1.75, 24, pale, { jx: 8 }); }
  { const L = LG('hn'); f.bone('leg_hn_1'); B.cords(f, [[[L(17, 85), L(24, 76), L(28, 66), L(27, 59)], 8]]); f.bone('leg_hn_2'); B.cords(f, [[[L(26, 57), L(18, 48), L(10, 40), L(5, 36)], 7], [[L(18, 48), L(10, 47)], 4]]); D.locks([[0, 42.5], [3.6, 47], [4, 55]], 6, 2.0, 24, coat); f.bone('leg_hn_3'); B.cords(f, [[[L(5.4, 33.6), L(7, 24), L(7.6, 15)], 5]]); }
  D.fore('fn');
  { const M = LG('fn'); f.bone('leg_fn_1'); B.cords(f, [[[M(100, 88), M(97, 78), M(92, 68), M(90, 59)], 9], [[M(96, 76), M(102, 70)], 5]]); f.bone('leg_fn_2'); B.cords(f, [[[M(90, 56), M(92, 46), M(91.6, 34)], 7]]); f.bone('leg_fn_3'); B.cords(f, [[[M(91.6, 30), M(92.4, 22), M(91.8, 14)], 5]]); f.bone('leg_fn_1'); B.bloom(f, M(101, 80), 13, 10, { n: 9 }); D.locks([[82, 58], [84, 53], [86.4, 47]], 6, 1.9, 26, coat); f.bone('leg_fn_3'); }
  // loam up to the fetlocks, splashed higher
  for (const k of ['hn', 'fn', 'hf', 'ff']) { const L = LG(k), x = k[0] === 'h' ? 7 : 91.4; f.bone(`leg_${k}_3`); for (let i = 0; i < 46; i++) { const t = Math.pow(f.r(), 1.7), p = L(x + rnd(f, -2.4, 2.4), 1 + t * 26), r = rnd(f, 1.4, 4.2) * (1 - t * 0.6); f.flat(B.wob(f, ell(p, r * 1.2, r, 0, 6), 2), ['#241b1c', '#3a2c2a', '#5b4840'][i % 3], { op: 0.85 }); } }

  // =========== the head
  f.bone('ear'); { const e2 = HF([[0.07, -0.13]])[0]; void e2; }
  D.head(HP, hA, HL, { jaw: 0.17, muzzle: '#33272a',
    inJaw: (T, k) => { for (let i = 0; i < 5; i++) { const x = 0.83 + i * 0.022; f.flat(T([[x, 0.108, 1], [x + 0.019, 0.108, 1], [x + 0.021, 0.078], [x + 0.003, 0.076]]), '#b5a47c', { stroke: INK, sw: 1.3 }); }
      // the tongue, grey, over the lip
      const t = T([[0.56, 0.1], [0.72, 0.085], [0.79, 0.1], [0.8, 0.15], [0.83, 0.2], [0.86, 0.255], [0.825, 0.28], [0.78, 0.255], [0.75, 0.2], [0.735, 0.15], [0.62, 0.13]]); f.flat(t, '#7d6472', { stroke: INK, sw: 2 }); f.stroke(T([[0.64, 0.105], [0.76, 0.12], [0.79, 0.2], [0.825, 0.26]]), 4 * k, '#4a3743', { op: 0.8 }); f.stroke(T([[0.74, 0.1], [0.79, 0.15], [0.81, 0.21]]), 3 * k, '#b59dab', { op: 0.8 });
      const d = T([[0.9, 0.17]])[0]; f.stroke([d, add(d, [2, 26]), add(d, [0, 58])], 3.4, '#cfc79c', { op: 0.75 }); f.flat(ell(add(d, [0, 63]), 3, 5, 0, 7), '#cfc79c', { stroke: INK, sw: 1 }); const e = T([[0.84, 0.27]])[0]; f.stroke([e, add(e, [1, 14]), add(e, [0, 30])], 2.6, '#cfc79c', { op: 0.7 }); },
    inFace: (HF, q) => { q([[0.16, -0.2], [0.3, -0.2], [0.44, -0.14], [0.6, -0.1], [0.56, -0.06], [0.4, -0.08], [0.22, -0.12]], coat.dd, 0.35); q([[0.7, 0.02], [0.84, -0.01], [0.9, 0.08], [0.76, 0.1], [0.64, 0.1]], '#b3a288', 0.45); q([[0.24, -0.15], [0.4, -0.12], [0.46, -0.02], [0.36, 0.03], [0.24, 0.0], [0.19, -0.08]], coat.dd, 0.7); },
    eye: (HF, q, k) => { const w = 1.05, ey = HF([[0.235, -0.05, 1], [0.27, -0.093], [0.325, -0.1], [0.385, -0.056, 1], [0.34, -0.026], [0.28, -0.022]]); f.flat(ey, '#a9a79f', { stroke: INK, sw: 2.6 * w }); clip(f, 'M' + ey.map(z => z.slice(0, 2).map(v => v.toFixed(1)).join(' ')).join('L') + 'Z', () => { f.flat(HF([[0.28, -0.12], [0.36, -0.11], [0.35, -0.04], [0.29, -0.036]]), '#c6c5b8', { op: 0.8 }); f.flat(HF(ell([0.315, -0.055], 0.022, 0.03, 0, 9)), '#5f666c', { op: 0.85 }); f.flat(HF([[0.22, -0.12], [0.4, -0.13], [0.39, -0.078], [0.22, -0.07]]), '#3c3032', { op: 0.75 }); });
      f.stroke(HF([[0.205, -0.05], [0.262, -0.108], [0.33, -0.118], [0.405, -0.06]]), 7 * k, INK); f.stroke(HF([[0.2, -0.09], [0.26, -0.138], [0.34, -0.148], [0.4, -0.11]]), 4 * k, coat.l, { op: 0.75 }); f.stroke(HF([[0.25, -0.01], [0.32, -0.006], [0.38, -0.035]]), 3.4 * k, INK, { op: 0.7 }); f.stroke(HF([[0.385, -0.05], [0.43, -0.01], [0.48, 0.03]]), 5 * k, INK, { op: 0.75 });
      // what the eye weeps: spore, a dry pale track down the cheek
      f.stroke(HF([[0.3, -0.02], [0.33, 0.04], [0.37, 0.12]]), 3.4 * k, '#cfc79c', { op: 0.7 }); } });
  // the fungus at the burrs has spread over the brow: cushions, and cords going down the face to the lips
  f.bone('head'); B.cords(f, [[HF([[0.2, -0.17], [0.36, -0.145], [0.52, -0.1], [0.68, -0.07]]), 6], [HF([[0.1, -0.12], [0.1, 0.0], [0.17, 0.12], [0.27, 0.2]]), 6]]);
  B.bloom(f, HF([[0.15, -0.17]])[0], 26, 12, { n: 16 }); B.fan(f, HF([[0.2, 0.12]])[0], 1.3, 25, 1, { c: FC.yel, sq: 0.8 }); B.fan(f, HF([[0.27, 0.15]])[0], 0.9, 19, 1, { c: FC.pink, sq: 0.8 });
  // the near ear, slack, torn at the tip, a gardener's notch cut in its edge
  f.bone('ear'); { const p = HF([[-0.01, -0.07]])[0]; D.ear(p, 2.72, 106, coat, { cup: true, hw: 0.23, cast: true }); const F = frame(p, 2.72, 106); B.hair(f, F([[0.02, 0.1], [0.06, -0.1], [0.12, 0.04], [0.18, 0.14]]), () => 2.7, () => 30, () => coat, { sw: 1.2 }); B.bloom(f, F([[0.62, -0.2]])[0], 12, 8, { n: 8 }); }

  // =========== the near antler: the great pink one
  antler('antler_n', Pn, 1.02, ['#b9848f', '#a97383', '#c99a9d', '#b68a9a'], 0, [
    [[[-6, -24], [-22, -80], [-26, -144], [0, -204], [20, -250]], [18, 21, 20, 17, 14], '#a27280', [[4, -1.35, 60, 14, 4], [3.2, -2.3, 58, 14, 3], [3.4, -0.5, 58, 13, 3], [2.2, -0.45, 60, 13, 3], [1.5, -2.7, 56, 13, 3]]],
    [[[-10, -50], [30, -78], [70, -88]], [14, 14, 12], '#a27280', [[2, -0.7, 50, 12, 3], [1, -1.4, 46, 11, 2]]],
    [[[-20, -96], [-70, -128], [-104, -176]], [16, 15, 13], '#a27280', [[2, -1.7, 56, 13, 3], [1.1, -2.7, 46, 11, 2], [1.2, -1.2, 52, 12, 3]]]]);
  // eyes that have opened in the thick of it, each in its own lids
  for (const [x, y, r, a, k] of [[-24, -118, 15, -1.3, 1], [-6, -186, 11, -1.0, 0.6], [-62, -124, 10, 0.5, 0.8]]) W3.wildEye(f, add(Pn, mul([x, y], 1.02)), r, a, { c: '#7d6a3a', k, lid: '#a06f7e', lidD: '#3f2834', lidL: '#dcb3b4' });
  // spore coming off it, falling back
  for (let i = 0; i < 60; i++) { const p = add(Pn, [rnd(f, -230, 170), rnd(f, -420, -40)]); f.flat(ell(p, rnd(f, 1.4, 3.2), rnd(f, 1.2, 2.6), 0, 6), i % 3 ? '#d2c693' : '#c29aa6', { op: 0.6 }); }

  f.bone('root'); B.loam(f, [440, GY - 3], 390, 15, { n: 22 });
  return W3.tidy(f);
}
module.exports = { build: sporeDeer, heroes: [{ key: 'spore_deer', name: 'Spore Deer', tier: 'large', w: W, h: H, flip: true, build: sporeDeer }] };
