// World VII, the Powder Monkey, redrawn (2026-12-23, art/process/GRADING.md). "He was sent below for powder as the sea froze. He is still
// bringing it." A ship's boy of ten, stopped at a dead run: all his weight over the bent front leg, trunk pitched forward, the back leg
// just leaving the ice, and the cartridge case hugged to his chest because it is as long as his body. The near arm goes round it from
// above, hand spread on its staves; the far one holds it up from under. A man's jacket hangs on him, sleeves rolled four times.
//   Frozen: hair and jacket tails stand out behind him where the wind of running left them. Drowned: hands and face puffed, lips blue.
//   Facing right, chest turned a little to us. Drawn large and set down small (SFig), so the pen stays fine.
'use strict';
const Q = require('./kit_fleet2');
const { E, INK, T, SFig, sk5, dim, cap, egg, ridge, cut, bump, fold, folds, solid, share, half, limb, cuff, rind, rim, rimeOn, needles, icicle, icicles, clipDraw } = Q;
const { add, sub, mul, lerp, rot, mix, ell, norm, frame } = E;

function powderMonkey() {
  const f = new SFig(Q.base(5077, 820, { inkW: 1.8, inkHeavy: 4.2, wobble: 1.8 }), [300, 790], 0.62);
  const P = [262, 492], TT = [284, 462], N = [398, 338], SN = [352, 352], EN = [318, 470], WN = [418, 452], SF = [404, 366], EF = [372, 500], WF = [452, 536], HN = [246, 498], KN = [226, 646], AN = [92, 694], HF = [292, 506], KF = [424, 602], AF = [366, 742];
  Q.humanJoints(f, { P, T: TT, N, SN, EN, WN, SF, EF, WF, HN, KN, AN, HF, KF, AF }); f.joint('case', WN, 'hand_n').joint('hair', [386, 262], 'head').joint('whistle', [402, 372], 'torso');
  const JK = T.navy, JF = T.navyF, CV = T.canvas, SKN = T.skin, W0 = f.L;
  f.bone('root'); Q.footing(f, [330, 788], 190, { ry: 9, chips: 12, cs: 6 });

  // ---- far leg: the one that bears him. Bare foot flat, black with frostbite to the ankle; trousers cut off at the knee
  const bite2 = t => t.map((c, i) => mix(c, T.bite[i], 0.42)), bite = t => t.map((c, i) => mix(c, T.bite[i], 0.78));
  Q.bareShin(f, lerp(KF, AF, 0.1), AF, [342, 790], [436, 790], [470, 788], 58, bite2(dim(SKN, 0.16)), ['shin_f', 'foot_f'], { open: p => p[1] < 640, nail: '#4a4458', after: (at, ft) => { f.flat([at(0.62, 1), at(0.7, 0.2), at(0.64, -0.2), at(0.74, -1), ft(-0.3, -0.3), ft(1.4, -0.3), ft(1.4, 1)], '#4a4360', { op: 0.5 }); f.flat([ft(0.5, 0.5), ft(0.62, 0.1), ft(0.5, -0.2), ft(1.4, -0.3), ft(1.4, 0.6)], '#241f33', { op: 0.6 }); Q.crack(f, ft(0.4, 0.16), 0.2, 26, 2.2, '#5a1c22'); } });
  const legCloth = (H, K, A, b, t, far) => { const e = lerp(K, A, 0.22), L = limb(f, [H, K, e], [62, 50, 42, 42, 45], t, b, { cloth: 1.1, step: 3, pen: 1.1, tex: ['weave', 0.35], root: 1.3, lap: 24, within: [(x, y) => { const u = norm(sub(A, K)), d = (x - e[0]) * u[0] + (y - e[1]) * u[1], c = (x - e[0]) * -u[1] + (y - e[1]) * u[0]; return 12 + 7 * Math.sin(c * 0.33) + 5 * Math.sin(c * 0.77 + 1) - d; }] }); return L; };
  legCloth(HF, KF, AF, ['thigh_f', 'shin_f'], T.canvasF, true);
  f.bone('thigh_f'); { const p = [[404, 566], [436, 578], [442, 606], [420, 616], [396, 598]]; const d = f.part(p.map(q => [...q, 1]), { fill: '#59677a', shadow: '#27303f', light: '#8c9bab', shade: 0.3, maxShade: 7, inkW: 1.6, inkHeavy: 2.6, hatch: false, cast: false, tex: 'weave5077', texOp: 0.4 }); for (let i = 0; i < 5; i++) for (const t of [0.25, 0.7]) { const a = p[i], b = p[(i + 1) % 5], m = lerp(a, b, t), n = norm([-(b[1] - a[1]), b[0] - a[0]]); f.line([add(m, mul(n, -5)), add(m, mul(n, 4))], 2, '#d6cfb8'); } }

  // ---- near leg, trailing: thigh back, the shin flung out behind, foot limp with its sole to the wind
  Q.bareShin(f, lerp(KN, AN, 0.12), AN, [60, 710], [84, 780], [100, 804], 56, bite2(SKN), ['shin_n', 'foot_n'], { open: p => p[0] > 196, nail: '#4a4458', after: (at, ft) => { f.flat([at(0.6, 1), at(0.7, 0.1), at(0.62, -1), ft(-0.3, -0.4), ft(1.5, -0.4), ft(1.5, 1)], '#4a4360', { op: 0.5 }); f.flat([ft(0.45, 0.6), ft(0.56, 0.1), ft(0.46, -0.3), ft(1.5, -0.3), ft(1.5, 0.6)], '#241f33', { op: 0.6 }); } });

  // ---- far arm under the case
  limb(f, [SF, EF, WF], [38, 34, 30, 26, 22], JF, ['upperarm_f', 'forearm_f'], { cloth: 1, step: 3, tex: ['weave', 0.25] });

  f.bone('forearm_f'); cuff(f, [420, 522], norm(sub(WF, EF)), 32, 34, T.linen.map(c => mix(c, '#4a5568', 0.35)), {}); icicles(f, [[398, 548], [430, 562]], 3, 10, 30, 6);

  // ---- jacket: a man's, on a boy; tails and hem flung back stiff
  f.bone('pelvis');
  legCloth(HN, KN, AN, ['thigh_n', 'shin_n'], CV);
  f.bone('pelvis'); solid(f, [egg([264, 512], 62, 50, 0.3, 50), cap([HN, [240, 560]], [62, 54], 0.9)], CV, { step: 3, ink: false, tex: ['weave', 0.35] });
  const tr = [cap([[258, 480], [318, 408], [384, 352]], [66, 74, 50], 1), egg([336, 372], 66, 54, -0.6, 58), cap([[262, 496], [196, 528], [128, 540]], [54, 36, 16], 0.8), cap([[256, 520], [206, 566], [150, 590]], [46, 30, 13], 0.8), egg([386, 400], 50, 46, 0, 44),
    ...folds([[[[290, 384], [330, 430], [392, 448]], 11, 1], [[[262, 420], [300, 470], [346, 492]], 10, 1], [[[236, 452], [250, 500], [226, 552]], 10, 1], [[[214, 500], [196, 530], [160, 548]], 8, 0.9], [[[330, 340], [352, 384], [352, 420]], 9, 0.8], [[[250, 500], [212, 556], [170, 580]], 8, 0.9], [[[300, 356], [280, 400], [286, 440]], 8, 0.8]], W0)];
  const J = share(f, () => solid(f, tr, JK, { step: 3, soft: 26, pen: 1.1, tex: ['weave', 0.22], within: [[[90, 300], [460, 280], [460, 470], [400, 486], [340, 516], [300, 546], [262, 560], [226, 572], [190, 604], [168, 590], [146, 618], [128, 592], [104, 600], [116, 560], [92, 552], [104, 520], [90, 480]].map(p => [...p, 1])], after: () => {
    f.stroke([[262, 554], [300, 536], [346, 508], [400, 478]], 3, '#101623', { op: 0.6 }); f.stroke(Q.spline([[232, 404], [262, 446], [276, 498], [264, 552]], 4), 3.4, '#101623', { op: 0.8 }); f.stitches([[226, 408], [256, 450], [268, 500], [257, 552]], '#93a5bd', 1.4);     // the back seam
    for (const [x, y, l, a] of [[300, 346, 120, 2.5], [276, 366, 100, 2.45], [320, 356, 86, 2.4], [262, 396, 80, 2.3], [236, 440, 70, 2.5]]) { const e = add([x, y], rot([l, 0], a)); const q = [[x, y], add(lerp([x, y], e, 0.35), [4, 3]), add(lerp([x, y], e, 0.7), [-3, 2]), e]; f.stroke(q, 4.4, '#9db8c8', { op: 0.55, taper: 'start' }); f.stroke(q, 1.8, '#f6fbfd', { op: 0.8, taper: 'start' }); for (let k = 0; k < 5; k++) { const c = lerp([x, y], e, f.r()); f.flat(ell(add(c, [f.r() * 8 - 4, 0]), 2, 1.5, 0, 6), '#eaf3f7', { op: 0.85 }); } }   // spray that struck his back and froze as it ran
    f.flat([[118, 540], [150, 532], [150, 556], [116, 562]], '#0f1523', { op: 0.4 }); } }), [['torso', half(TT, norm([0.72, -0.7]), 60)], ['pelvis', half(TT, norm([-0.72, 0.7]), 60)]]);
  f.bone('torso'); rimeOn(f, J, [240, 412], [330, 318], 11); f.bone('pelvis'); rimeOn(f, J, [120, 526], [214, 470], 9); icicles(f, [[132, 596], [190, 600], [250, 560]], 5, 10, 34, 7); icicles(f, [[300, 540], [360, 504]], 3, 8, 22, 6);
  // the rope that keeps it shut, the priming wire through it, knot and tails blown back
  { const rp = [[214, 474], [262, 512], [318, 512], [372, 470], [402, 440]]; f.bone('pelvis'); const g = [[230, 460], [420, 430], [420, 470], [330, 540], [262, 545], [226, 500]]; Q.clipDraw(f, E.smooth(rp.concat(rp.slice().reverse().map(p => add(p, [6, 24])))), () => {}); Q.rope(f, [[232, 484], [262, 508], [308, 512], [358, 484], [392, 452]], 11, '#9a8d6d', { cast: false }); for (const q of [[[256, 508], [214, 520], [170, 506]], [[256, 510], [220, 536], [186, 534]]]) Q.rope(f, q, 7, '#9a8d6d', { cast: false, fray: true }); f.part([[244, 498], [262, 494], [272, 508], [264, 522], [246, 518]], { fill: '#877b60', shadow: '#3d3626', light: '#b9ad8a', shade: 0.45, maxShade: 6, inkW: 1.5, inkHeavy: 2.6, hatch: false }); for (const l of [[[244, 508], [256, 500], [266, 496]], [[250, 518], [262, 508], [272, 506]]]) f.stroke(l, 3, '#2d271b'); f.line([[276, 470], [300, 560]], 5.4, INK); f.line([[276, 470], [300, 560]], 2.8, '#a9b0b6'); f.line(ell([274, 464], 7, 7, 0, 10).concat([[281, 464]]), 5, INK); f.line(ell([274, 464], 7, 7, 0, 10).concat([[281, 464]]), 2.6, '#a9b0b6'); }

  // ---- collar and kerchief, whistle
  f.bone('torso'); solid(f, [cap([[352, 330], [382, 340], [410, 366]], [20, 22, 18], 0.8), cut([[352, 338], [384, 350], [408, 372]], [4, 5, 4], 1)], JK, { step: 2.4, pen: 0.9, soft: 8, tex: ['weave', 0.25] });

  // ---- head
  const HC = [456, 236], hA = 0.12, HH = 174, hF = pts => pts.map(p => add(HC, rot([p[0] * HH * 1.02, p[1] * HH * 0.86], hA))), h = p => hF([p])[0];   // a boy's face: short and round
  f.bone('head'); solid(f, [cap([[388, 342], [418, 286]], [33, 35])], dim(SKN, 0.3), { step: 3, open: p => p[1] > 330, soft: 6 });
  // hair first: torn back off his neck and temples, frozen in spikes the way the running left it
  f.bone('hair'); { const L = [[[-0.3, 0.0], [-0.6, -0.04], [-0.95, 0.06]], [[-0.3, 0.1], [-0.62, 0.12], [-0.86, 0.26]], [[-0.28, 0.2], [-0.52, 0.28], [-0.72, 0.42]], [[-0.34, -0.1], [-0.68, -0.18], [-0.98, -0.14]], [[-0.26, 0.28], [-0.42, 0.38], [-0.54, 0.54]]]; for (const [i, l] of L.entries()) { const p = hF(l), S = Q.tube(p, [30, 24, 3], { curve: true, steps: 6 }), d = f.part(S.poly, { fill: T.hair[2], shadow: T.hair[4], light: T.hair[1], shade: 0.4, maxShade: 6, inkW: 1.5, inkHeavy: 3, hatch: false, cast: false }); clipDraw(f, d, () => { for (const v of [-0.5, 0, 0.45]) f.stroke(S.run(0.05, 1.9, v), 2.6, v < 0 ? T.hair[0] : T.hair[4], { op: 0.75 }); }); needles(f, S.run(0.3, 1.9, l[2][1] < 0.1 ? 0.9 : 0.8).reverse(), 8, { dir: [-0.6, -0.8], gap: 3 }); } }
  f.bone('head');
  const C = sk5(SKN); C.lip = '#4e5a86';
  Q.head(f, hF, C, { relief: { step: 2.4, hatch: 13, hop: 0.28 }, open: 0.16, teeth: false, eye: 'open', white: '#cdd5d6', iris: '#7f96a3', gaunt: 0.12, brow: 0.25, browCol: '#54565c', wide: -1.1, nose: [-0.075, -0.012], age: 0, lk: 1.5, mouth: '#120b14', look: { inkW: 1.8, inkHeavy: 4 }, over: () => {
    f.flat(hF([[0.02, 0.04], [0.12, 0.02], [0.2, 0.08], [0.16, 0.19], [0.05, 0.2], [-0.02, 0.12]]), '#5b4f74', { op: 0.5 }); f.flat(hF([[0.05, 0.08], [0.12, 0.06], [0.16, 0.11], [0.1, 0.17]]), '#3f3a5c', { op: 0.45 });   // the bruise a gun-lip gave him
    f.flat(hF([[0.36, 0.1], [0.5, 0.08], [0.5, 0.18], [0.4, 0.17]]), '#8a5a6c', { op: 0.4 }); for (const [x, y] of [[-0.02, 0.24], [0.2, 0.36]]) Q.crack(f, h([x, y]), 1.2, 18, 1.8, '#4b4a66'); } });
  f.stroke(hF([[0.12, -0.02], [0.2, 0.012], [0.3, -0.004]]), 3.4, '#5a5674', { op: 0.6 });
  // ears of the cap: a knitted thing his mother made, pulled to the brows, snow on its crown
  { const K = T.wool.map(c => mix(c, '#5a6a80', 0.25)), M = [cap([h([-0.4, -0.1]), h([-0.24, -0.28]), h([0.08, -0.34]), h([0.28, -0.26])], [22, 42, 40, 20], 1), egg(h([-0.1, -0.34]), 66, 42, hA - 0.2, 44), egg(h([-0.4, -0.42]), 30, 22, 0.7, 22)];
    const I = solid(f, M, K, { step: 2.8, pen: 1.05, soft: 20, hatch: 0, within: [(x, y) => { const q = rot(sub([x, y], HC), -hA), u = q[0] / HH, v = q[1] / HH; return (-0.2 + (u < 0 ? -u * 0.3 : 0) - v) * HH; }], after: () => { for (let r = 0; r < 12; r++) for (let i = -9; i < 11; i++) { const u = i * 0.052 + (r % 2) * 0.026, v = -0.18 - r * 0.045 - 0.1 * (1 - (u * 1.6) ** 2) * 0.4 + (u < 0 ? -u * 0.3 : 0), p = hF([[u - 0.02, v - 0.014], [u, v + 0.01], [u + 0.02, v - 0.014]]); f.line(p, 2, '#23252e', { op: 0.55 }); } } });
    const B = hF([[-0.42, -0.06], [-0.24, -0.17], [0.0, -0.235], [0.2, -0.25], [0.37, -0.225]]); const S = Q.tube(B, [18, 24, 25, 23, 15], { curve: true, steps: 6 }), d = f.part(S.poly, { fill: K[1], shadow: K[3], light: K[0], shade: 0.35, maxShade: 9, inkW: 1.8, inkHeavy: 3.6, hatch: false }); clipDraw(f, d, () => { for (let t = 0.05; t < 4; t += 0.13) f.stroke([S.at(t, -1), S.at(t + 0.03, 0), S.at(t, 1)], 2.6, '#2b2d36', { op: 0.7 }); });
    rimeOn(f, I, h([-0.5, -0.45]), h([0.22, -0.52]), 14); needles(f, S.run(2.2, 4, 1), 8, { gap: 2.4 });  }
  for (const [x, y, l] of [[0.3, 0.52, 30], [0.24, 0.54, 18], [0.38, 0.5, 12]]) { const p = h(rot([x - 0.02, y + 0.13], 0)); icicle(f, p[0] - 6, p[1] - 12, l, 7); }

  // ---- kerchief round the neck, its ends blown back; the tin whistle
  f.bone('torso'); { const KT = T.linen.map(c => mix(c, '#7d5a58', 0.38)); for (const l of [[[372, 338], [326, 316], [276, 318]], [[372, 342], [332, 334], [292, 348]]]) { const S = Q.tube(l, [14, 30, 34], { curve: true, steps: 6 }), d = f.part(S.poly, { fill: KT[2], shadow: KT[4], light: KT[0], shade: 0.35, maxShade: 7, inkW: 1.6, inkHeavy: 3, hatch: false, tex: 'weave5077', texOp: 0.4 }); clipDraw(f, d, () => Q.F2.fold(f, S.run(0.2, 1.8, 0), 7, { c: KT[2], d: KT[3], l: KT[1], dd: KT[4] }, { grow: 0 })); }
    solid(f, [cap([[366, 330], [396, 352], [434, 356]], [15, 21, 13], 1), egg([374, 338], 17, 15, 0.4, 16), ...folds([[[[372, 326], [398, 344], [430, 350]], 4, 1], [[[376, 340], [402, 362], [430, 364]], 4, 1]], W0)], KT, { step: 2.4, pen: 0.95, soft: 6, tex: ['weave', 0.4] }); }

  // ---- the case: ash staves in iron hoops, a lid under a rope handle; hugged on the slant
  f.bone('case'); { const a = -0.98, c = [446, 446], R = 56, Lh = 112, F = frame(c, a, 1), S = Q.tube(F([[-Lh, 0], [0, 0], [Lh, 0]]), [R * 2 * 0.98, R * 2.06, R * 1.96]), OK = T.oak;
    const cp = (x, r = R) => F(Array.from({ length: 9 }, (_, i) => { const t = -Math.PI / 2 + Math.PI * i / 8; return [x + Math.cos(t) * 13, Math.sin(t) * r]; }));
    const out = [...F([[-Lh, -R]]), ...F([[Lh * 0.72, -R]]), ...cp(Lh * 0.72), ...F([[Lh * 0.72, R]]), ...F([[-Lh, R]]), ...cp(-Lh).reverse()];
    const M = [cap(F([[-Lh * 1.4, 0], [Lh * 1.2, 0]]), [R, R], 0.9)];
    solid(f, M, OK, { step: 3, pen: 1.15, within: [out.map(p => [...p, 1])], cast: true, tex: null, after: () => { for (let i = -4; i < 5; i++) { const y = R * Math.sin(i * 0.33), y2 = y; f.line(F([[-Lh * 1.2, y], [0, y2 * 1.02], [Lh, y]]), 2.6, INK, { op: 0.75 }); f.line(F([[-Lh * 1.2, y + 3], [0, y2 * 1.02 + 3], [Lh, y + 3]]), 1.4, OK[0], { op: 0.35 }); for (let k = 0; k < 3; k++) { const x = -Lh + f.r() * Lh * 1.6; f.stroke(F([[x, y + 7], [x + 20, y + 9], [x + 46, y + 7]]), 1.8, OK[4], { op: 0.6 }); } } } });
    const hoop = (x, w) => { const l = cp(x), l2 = cp(x + w); const d = f.part([...l, ...l2.slice().reverse()], { fill: T.iron[2], shadow: T.iron[4], light: T.iron[0], shade: 0.35, maxShade: 18, inkW: 1.8, inkHeavy: 3.2, hatch: false, cast: false }); f.line(l2.map(p => add(p, rot([-2.4, 0], a))), 1.6, T.iron[0], { op: 0.6 }); f.rivet(F([[x + w / 2 + 12, 6]])[0], 3, '#7a8087'); };
    hoop(-Lh + 8, 17); hoop(-16, 15); hoop(Lh * 0.52, 17);
    { const lid = [...cp(Lh * 0.72 - 13, R * 1.1).reverse(), ...F([[Lh + 6, -R * 1.02]]), ...cp(Lh + 2, R * 1.02), ...F([[Lh + 6, R * 1.02]])]; const L0 = [...F([[Lh * 0.72, -R * 1.1]]), ...cp(Lh * 0.72, R * 1.1), ...F([[Lh * 0.72, R * 1.1]]), ...F([[Lh, R * 1.06]]), ...cp(Lh, R * 1.06).reverse(), ...F([[Lh, -R * 1.06]])]; solid(f, [cap(F([[Lh * 0.4, 0], [Lh * 1.3, 0]]), [R * 1.12, R * 1.12], 0.8)], OK.map(c => mix(c, '#fff', 0.06)), { step: 3, within: [[...cp(Lh * 0.72 - 12, R * 1.12), ...cp(Lh * 0.98, R * 1.08).reverse()].map(p => [...p, 1])], after: () => { for (let i = -3; i < 4; i++) f.line(F([[Lh * 0.5, i * 15], [Lh * 1.2, i * 14.4]]), 2, INK, { op: 0.5 }); } });
      const top = f.part(F(ell([Lh * 0.98, 0], 14, R * 1.07, 0, 20)), { fill: OK[1], shadow: OK[3], light: OK[0], shade: 0.3, maxShade: 6, inkW: 1.8, inkHeavy: 3, hatch: false, cast: false }); Q.rope(f, F([[Lh * 0.98, -30], [Lh * 1.2, -20], [Lh * 1.24, 8], [Lh * 0.98, 26]]), 9, '#a59a7a', { cast: false }); }
    needles(f, F([[Lh * 0.9, R * 1.05], [Lh * 0.3, R], [-Lh * 0.6, R]]), 13, { gap: 2.6, sw: 3 }); needles(f, F([[Lh * 1.03, -R], [Lh * 1.1, 0], [Lh * 1.03, R]]), 11, { gap: 2.6, dir: [0.4, -1] }); }
  f.bone('whistle'); f.line(Q.spline([[416, 366], [404, 392], [392, 414]], 4), 3.6, INK); f.line(Q.spline([[416, 366], [404, 392], [392, 414]], 4), 1.8, '#b9b19a'); { const F = frame([388, 424], 1.9, 1); f.part(F([[-14, -6], [16, -5], [20, 0], [16, 6], [-14, 6]]), { fill: '#8f979e', shadow: '#363b42', light: '#e2e8ec', shade: 0.4, maxShade: 4, inkW: 1.6, inkHeavy: 2.6, hatch: false }); for (const x of [-4, 3, 9]) f.flat(ell(F([[x, 0]])[0], 1.7, 1.7, 0, 6), '#15161b'); }

  // ---- far hand under the case, fingers coming up round its foot
  f.bone('hand_f'); Q.hand(f, [434, 540], -0.32, 96, sk5(dim(SKN, 0.12)), { relief: {}, lk: 1.4, palm: false, sq: 0.8, curls: [0.5, 0.55, 0.6, 0.65], cdir: -1, spread: 0.07, thumb: [-0.9, 0.2], nails: '#4a4663' });

  // ---- near arm over the top of it: slack sleeve, four turns of cuff with the lining out, a boy's thin wrist
  limb(f, [SN, EN, lerp(EN, WN, 0.72)], [50, 45, 40, 36, 34], JK, ['upperarm_n', 'forearm_n'], { cloth: 1.25, step: 3, pen: 1.1, tex: ['weave', 0.22], root: 1.05, lap: 26, cast: true });
  f.bone('forearm_n'); { const d = norm(sub(WN, EN)); solid(f, [cap([lerp(EN, WN, 0.8), add(WN, mul(d, 14))], [20, 19])], SKN, { step: 2.4, open: p => p[0] > WN[0] + 4 || p[0] < 392 }); const LN = T.linen.map(c => mix(c, '#55627a', 0.2)); for (const [t, r, w] of [[0.72, 37, 42], [0.63, 41, 15]]) cuff(f, lerp(EN, WN, t), d, r, w, w > 20 ? LN : JF, { tex: ['weave', 0.4], soft: 3 }); for (const k of [-0.55, 0.05, 0.5]) f.stroke([add(lerp(EN, WN, 0.66), [0, k * 60]), add(lerp(EN, WN, 0.74), [2, k * 62 + 4]), add(lerp(EN, WN, 0.82), [0, k * 56])], 3, '#3a3f4d', { op: 0.7 }); }
  f.bone('hand_n'); Q.hand(f, add(WN, [2, 0]), -0.16, 104, sk5(SKN), { relief: {}, lk: 1.4, sq: 0.84, curls: [0.3, 0.4, 0.48, 0.6], cdir: 1, spread: 0.13, thumb: [-0.95, 0.35], nails: '#4a4663', over: (d, F, G) => { for (const g of G) f.flat(F(ell(g.b0, 0.06, 0.045, 0, 8)), '#6a5f84', { op: 0.5 }); f.flat(F([[0.44, -0.3], [0.5, 0], [0.44, 0.3], [0.7, 0.3], [0.7, -0.3]]), '#4a4360', { op: 0.35 }); } });
  f.bone('upperarm_n'); needles(f, [[330, 312], [364, 306], [394, 326]], 10, { gap: 2.4 }); f.bone('forearm_n'); icicle(f, EN[0] - 14, EN[1] + 36, 52, 12); icicle(f, EN[0] + 8, EN[1] + 40, 30, 9); icicle(f, EN[0] - 32, EN[1] + 24, 22, 7);
  // his breath, a thread of it, gone at once
  return f;
}
module.exports = { powderMonkey, heroes: [{ key: 'powder_monkey', name: 'Powder Monkey', tier: 'small', w: 600, h: 820, flip: true, build: powderMonkey }] };
