// World II, the Frog-Catcher, redrawn (2026-12-23). "He caught frogs for his mother's pot. When the pot ran out he ate them as they came." A boy of the
// stilt village, nine or so, in his father's shirt: a round belly on two reeds, knees knocking, heels dug in against the pull of a wet sack nearly
// as big as he is. It moves. His throat has gone the way of theirs: a pale bag from ear to breastbone that fills when he breathes. Built facing
// right, seen on his right side: near = his right arm, folded back, the fist at the shoulder on the sack's twisted neck; far = his left, out in
// front with the spear. Weight on the heels. Layers: sack, far leg, spear and far arm, shirt, near leg, cage, throat, head, near arm.
'use strict';
const B = require('./kit_mireB');
const { M, G, W3, E, INK, F2, F3, pal, clip, split, side, rnd, form, fo } = B;
const { add, sub, mul, lerp, rot, mix, lp, ell, frame, norm } = E;
const GY = 790;

function frogCatcher() {
  const f = B.fig(2424, { groundY: GY }), FL = (p, c, op) => f.flat(p, c, { op });
  const sk = pal('#a58a68', { d: '#66503f', dd: '#2f2420', l: '#dcc298' }), skF = pal('#7f6a52', { d: '#4e3f35', dd: '#26201c', l: '#ab9574' }), sh = pal('#6b6553', { d: '#403d33', dd: '#1f1d1a', l: '#a09879' }), shF = pal('#4e4a3d', { d: '#302d27', dd: '#171613', l: '#777159' }), hes = pal('#8d7b55', { d: '#524630', dd: '#251f18', l: '#c3b081' }), fr = pal('#6f7440', { d: '#3f4528', dd: '#1d2115', l: '#b0b272' }), th = pal('#b3aa80', { d: '#7a774f', dd: '#43432c', l: '#e6e0b8' });
  const PV = [288, 612], TO = [288, 594], N = [312, 498], SN = [280, 518], EN = [330, 580], WN = [308, 534], SF = [334, 520], EF = [352, 584], WF = [402, 590];
  const HN = [300, 624], KN = [318, 702], AN = [334, 764], HF = [276, 620], KF = [294, 700], AF = [246, 762];
  f.joint('pelvis', PV).joint('torso', TO, 'pelvis').joint('head', N, 'torso').joint('upperarm_n', SN, 'torso').joint('forearm_n', EN, 'upperarm_n').joint('hand_n', WN, 'forearm_n').joint('upperarm_f', SF, 'torso').joint('forearm_f', EF, 'upperarm_f').joint('hand_f', WF, 'forearm_f');
  f.joint('thigh_n', HN, 'pelvis').joint('shin_n', KN, 'thigh_n').joint('foot_n', AN, 'shin_n').joint('thigh_f', HF, 'pelvis').joint('shin_f', KF, 'thigh_f').joint('foot_f', AF, 'shin_f');
  const CN = [284, 492], CF = [440, 586], S0 = [450, GY - 2], S1 = [424, 352], sa = Math.atan2(S1[1] - S0[1], S1[0] - S0[0]);
  f.joint('sack', CN, 'hand_n').joint('spear', CF, 'hand_f').joint('pouch', [340, 486], 'head').joint('cage', [272, 616], 'pelvis');

  f.bone('root'); B.mud(f, [286, GY - 3], 168, 12, { n: 14 }); B.mud(f, [448, GY - 3], 34, 6, { n: 3, weed: 8 });

  // a frog, sitting, facing +x. F: its frame, one unit about its height
  const frog = (c, a, s, m = 1, P = fr) => { const F = q => frame(c, a, s)(q.map(z => [z[0] * m, z[1], z[2] || 0])), L = o => Object.assign({ fill: P.c, shadow: P.d, light: P.l, shade: 0.35, maxShade: s * 0.2, inkW: 1.5, inkHeavy: 2.6, cast: false, hatch: false }, o);
    f.part(F([[-0.7, 0.42], [-0.86, 0.0], [-0.5, -0.4], [0.1, -0.74], [0.52, -0.78], [0.94, -0.5], [1.06, -0.24], [0.8, -0.02], [0.5, 0.2], [0.3, 0.46], [-0.2, 0.5]]), L()); FL(F([[0.98, -0.2], [0.7, -0.06], [0.42, 0.14], [0.26, 0.44], [0.5, 0.3], [0.8, 0.02]]), '#c9c08e', 0.85);
    f.line(F([[1.03, -0.28], [0.76, -0.24], [0.48, -0.32]]), 1.4, INK); f.part(F([[0.3, -0.7], [0.4, -0.94], [0.6, -0.94], [0.68, -0.72], [0.5, -0.64]]), L({ inkHeavy: 2 })); f.flat(F(ell([0.52, -0.8], 0.09, 0.09, 0, 8)), '#c9a043', { stroke: INK, sw: 1 }); f.flat(F(ell([0.53, -0.8], 0.06, 0.028, 0, 6)), '#120f0c');
    f.part(F([[-0.3, 0.1], [-0.76, -0.1], [-1.02, 0.2], [-0.8, 0.5], [-0.2, 0.56], [0.16, 0.5], [0.0, 0.3]]), L()); f.stroke(F([[-0.9, 0.2], [-0.6, 0.0], [-0.24, 0.16]]), s * 0.08, P.l, { op: 0.6 }); for (const [x, y] of [[0.16, 0.56], [0.3, 0.5], [0.42, 0.54]]) f.line(F([[-0.1, 0.5], [x, y]]), 2, P.d); f.line(F([[0.36, 0.1], [0.44, 0.36], [0.62, 0.5]]), 5, INK); f.line(F([[0.36, 0.1], [0.44, 0.36], [0.62, 0.5]]), 2.8, P.c); for (const x of [-0.4, -0.1, 0.2]) FL(F(ell([x, -0.36 - x * 0.2], 0.08, 0.06, 0, 6)), P.dd, 0.6); };

  // =========== the sack: hessian, wet through, twisted at the neck, and what is in it shoving to get out
  f.bone('sack');
  { const g = [[296, 480], [284, 480], [262, 488], [238, 506], [208, 534], [174, 566], [144, 612], [128, 662], [134, 706], [158, 738], [200, 752], [244, 746], [276, 722], [292, 680], [296, 620], [296, 560], [300, 506]];
    form(f, g, B.CL(f, hes, { inkHeavy: 4.8, maxShade: 18, tex: 'weave2424', texOp: 0.85 }), () => {
      FL([[116, 640], [150, 600], [180, 640], [176, 700], [220, 730], [300, 700], [310, 780], [110, 780]], hes.d, 0.75); FL([[110, 690], [150, 690], [190, 728], [250, 736], [300, 700], [310, 780], [110, 780]], hes.dd, 0.6);
      // folds run from the neck; round each body they part and close again
      for (const [l, w] of [[[[276, 494], [226, 548], [186, 610], [166, 680]], 13], [[[280, 498], [246, 560], [226, 640], [222, 720]], 12], [[[284, 500], [264, 580], [264, 660], [258, 726]], 12], [[[268, 494], [206, 550], [158, 612], [140, 660]], 10]]) fo(f, l, w, hes);
      const lump = (x, y, rx, ry, a) => { const F = frame([x, y], a, 1), q = v => F(v.map(z => [z[0] * rx, z[1] * ry])); FL(q([[-1.1, 0.2], [-0.8, -0.5], [-0.1, -0.8], [0.5, -1.2], [1.1, -0.7], [0.9, -0.1], [1.2, 0.4], [0.7, 0.9], [0.2, 0.7], [-0.5, 1.0]]), hes.c, 0.9); FL(q([[-1.1, 0.2], [-0.5, 0.3], [0.3, 0.5], [1.1, 0.2], [0.7, 1.0], [-0.4, 1.1]]), hes.dd, 0.6); FL(q([[-0.6, -0.4], [0.0, -0.7], [0.5, -1.06], [0.9, -0.7], [0.4, -0.4], [-0.3, -0.1]]), hes.l, 0.6); f.stroke(q([[-1.12, 0.3], [-0.5, 1.0], [0.2, 0.74], [0.7, 0.94], [1.2, 0.4]]), 3.4, INK, { op: 0.7 }); f.stroke(q([[0.7, -0.2], [0.3, 0.1], [0.3, 0.6]]), 2.6, hes.dd, { op: 0.75 }); f.stroke(q([[-1.15, -0.1], [-0.7, -0.84], [0.1, -1.1]]), 2.2, hes.dd, { op: 0.7 }); };
      lump(178, 632, 26, 20, -0.6); lump(246, 670, 27, 21, 0.3); lump(172, 702, 22, 17, 0.5); lump(228, 594, 20, 15, -0.7);
      FL([[110, 676], [150, 660], [200, 684], [250, 676], [300, 660], [310, 780], [110, 780]], '#1a1a12', 0.42); for (let i = 0; i < 40; i++) FL(ell([rnd(f, 130, 290), rnd(f, 660, 750)], rnd(f, 1.4, 4), rnd(f, 1, 2.6), 0, 6), i % 3 ? '#6d7840' : '#34301f', 0.6); });
    // a hole, and the one that has nearly made it
    B.hole(f, 146, 690, 15, hes.l); { const w = [[148, 690], [132, 684], [120, 696], [116, 716]]; f.line(w, 12, INK); f.line(w, 8, fr.c); f.line(w.map(q => add(q, [1.6, -1.6])), 2.6, fr.l, { op: 0.8 }); for (const [x, y] of [[104, 732], [115, 737], [126, 731]]) { f.line([[116, 714], [x, y]], 6, INK); f.line([[116, 714], [x, y]], 3.4, fr.c); f.flat(ell([x, y], 3, 2.6, 0, 7), fr.l, { stroke: INK, sw: 1.2 }); } FL([[116, 716], [106, 729], [115, 731]], fr.d, 0.9); FL([[116, 716], [116, 731], [124, 729]], fr.d, 0.9); }
    for (const [x, y, l] of [[176, 748, 20], [206, 754, 27], [240, 748, 16]]) { f.stroke([[x, y], [x + 0.6, y + l * 0.5], [x, y + l]], 3.4, '#8c9a68', { op: 0.9 }); f.flat(ell([x, y + l + 4], 1.9, 3, 0, 7), '#b9c28e', { op: 0.95 }); }
    B.patch(f, [232, 536], -0.7, 12, 12, M.wool);
  }

  // =========== a leg: bare, a reed with a knot in it, mud to the knee
  const leg = (s, H, K, A, p, near, turn) => { const R = W3.rib([H, lerp(H, K, 0.4), lerp(H, K, 0.8), K, lerp(K, A, 0.28), lerp(K, A, 0.7), lerp(K, A, 1.06)], near ? [22, 20, 15, 17.5, 17, 12, 10.5] : [20, 18, 14, 16, 15.5, 11, 10], 8), u = R.near(K), q = R.at(u);
    f.bone('foot_' + s); { const F = v => v.map(z => [A[0] + z[0] * turn, GY + z[1], z[2]]), ft = F([[-11, -36], [12, -36], [19, -24], [36, -13], [50, -8], [55, -2], [50, 1], [-12, 1], [-17, -7], [-14, -18]]); form(f, ft, B.SK(f, p, { inkHeavy: 3.4 }), () => { FL(F([[-20, -40], [-3, -38], [2, -16], [28, -4], [56, -1], [56, 6], [-20, 6]]), p.d, 0.75); FL(F([[8, -34], [16, -26], [34, -12], [20, -12], [8, -22]]), p.l, 0.5); for (const v of [[[10, -26], [26, -14], [40, -8]], [[4, -22], [20, -11], [34, -5]]]) f.stroke(F(v), 2, p.dd, { op: 0.6 }); });
      for (const [x, r] of [[51, 5.6], [43, 5.8], [35, 5.6]]) { f.part(F(ell([x, -3], r, r * 0.76, 0.2, 9)), B.SK(f, p, { cast: false, inkW: 1.2, inkHeavy: 2 })); f.flat(F(ell([x + 3, -3], 2, 1.7, 0, 6)), '#3b2b20'); } if (near) { for (const d of [0, 7, 14]) { const l = F([[-15 - d * 0.1, -14 - d * 0.6], [2 + d * 0.6, -7 - d], [22 - d * 0.1, -21 + d * 0.5 - (d > 7 ? 6 : 0)]]); f.line(l, 9.4, INK); f.line(l, 6.4, M.linen.c); f.line(l.map(z => add(z, [0, 2])), 2, M.linen.d, { op: 0.9 }); } B.knot(f, F([[8, -20]])[0], 5, M.linen.c); FL(F([[-10, -10], [2, -14], [6, -6], [-4, -3]]), '#5a2a20', 0.75); } B.caked(f, [A[0], GY - 32], [A[0] + 12 * turn, GY - 2], 26, 0.2, { n: 30, k: 0.85, max: GY - 2 }); }
    split(f, () => B.flesh(f, R, p, () => { const k = add(q.p, [3 * turn, -2]); f.flat([add(k, [-8, -8]), add(k, [1, -13]), add(k, [9, -7]), add(k, [9, 5]), add(k, [2, 10]), add(k, [-7, 6])], p.l, { op: 0.5 }); f.stroke([add(k, [-11, -7]), add(k, [0, -15]), add(k, [11, -8])], 2.6, p.dd, { op: 0.7 }); f.stroke([add(k, [-10, 7]), add(k, [2, 14]), add(k, [11, 6])], 3, p.dd, { op: 0.75 }); f.stroke([R.on(0.62, -0.1), R.on(0.8, -0.05), R.on(0.96, -0.1)], 2.6, p.l, { op: 0.6 }); B.caked(f, K, A, 17, 0.12, { n: 70, k: 0.9 }); FL([R.on(0.72, 1.2), R.on(0.7, 0.2), R.on(0.76, -0.4), R.on(0.72, -1.2), R.on(1.05, -1.3), R.on(1.05, 1.3)], '#33271e', 0.6); }), [['thigh_' + s, side(q.p, mul(q.d, -1), q.w * 1.05)], ['shin_' + s, side(q.p, q.d, q.w * 1.05)]]); };
  leg('f', HF, KF, AF, skF, false, 1);

  // =========== the spear: a fen reed as long as a man, a barbed bone point lashed in the split end
  f.bone('spear');
  { const R = W3.rib([S0, lerp(S0, S1, 0.5), S1], [6.6, 6.2, 5.2], 10), b = R.band(0, 1, 1, -1, 30); form(f, b, { fill: '#9a8a54', shadow: '#54492d', light: '#d2c288', shade: 0.4, maxShade: 4, inkW: 1.8, inkHeavy: 3.2, hatch: false }, () => { for (let i = 0; i < 26; i++) { const u = f.r(), v = rnd(f, -0.7, 0.7); f.stroke([R.on(u, v), R.on(u + 0.04, v), R.on(u + 0.09, v)], 1.4, i % 3 ? '#5c5030' : '#e2d5a0', { op: 0.7 }); } FL(R.band(0, 0.12, 1.3, -1.3), '#2a2119', 0.7); FL(R.band(0.1, 0.34, 1.3, -1.3), '#5a5a30', 0.35); }); for (const u of [0.16, 0.33, 0.49, 0.68, 0.84]) { const l = [R.on(u, 1.25), R.on(u + 0.004, 0), R.on(u, -1.25)]; f.line(l, 6, INK); f.line(l, 3.4, '#b5a566'); f.line(l.map(q => add(q, [0, -3.4])), 1.2, '#5c5030', { op: 0.8 }); }
    { const p = R.on(0.33, -1), e = add(p, [26, -46]); f.flat([p, add(p, [6, -20]), [...e, 1], add(p, [14, -18])], '#7f8246', { stroke: INK, sw: 1.5 }); f.line([p, add(p, [10, -20]), e], 1, '#c3c284'); }
    const F = frame(S1, sa, 1); form(f, F([[-16, -4], [6, -8], [22, -9], [20, -17, 1], [36, -9], [48, -8], [46, -15, 1], [60, -6], [82, 0, 1], [60, 5], [34, 7], [6, 7], [-16, 4]]), { fill: M.bone.c, shadow: M.bone.d, light: M.bone.l, shade: 0.35, maxShade: 4, inkW: 1.7, inkHeavy: 3, hatch: false, k: 0.7 }, () => { f.line(F([[0, 1], [40, 0], [76, 0]]), 1.4, M.bone.d); FL(F([[56, -10], [86, -10], [86, 10], [62, 8]]), '#5a3524', 0.55); }); for (const x of [-10, -3, 4]) B.F2.rope(f, F([[x, -9], [x + 1, 0], [x, 9]]), 5, '#9c875a'); f.line([F([[-6, 8]])[0], F([[-22, 16]])[0], F([[-40, 13]])[0]], 2, '#9c875a'); }
  // far arm, thin as the pole, sleeve rolled to the elbow
  { f.bone('forearm_f'); const R = W3.rib([lerp(EF, WF, -0.05), lerp(EF, WF, 0.36), lerp(EF, WF, 0.7), lerp(EF, WF, 1.2)], [13, 15, 11.5, 10], 7); B.flesh(f, R, skF); B.blister(f, R.on(0.5, 0.3), 3.6, skF);
    F3.sleeve(f, SF, EF, lerp(EF, WF, 0.24), [54, 50, 46, 44, 42], shF, ['upperarm_f', 'forearm_f'], { full: 0.6 }); f.bone('forearm_f'); const C = W3.rib([lerp(EF, WF, 0.08), lerp(EF, WF, 0.36)], [22, 21], 5); form(f, C.band(0, 1, 1, -1, 5), B.CL(f, shF, { inkHeavy: 3 }), () => f.line([C.on(0.5, 1.1), C.on(0.56, 0), C.on(0.5, -1.1)], 1.6, shF.dd)); }
  f.bone('hand_f'); B.grasp(f, CF, sa, WF, 30, skF, { ts: 1 });

  leg('n', HN, KN, AN, sk, true, 1);

  // =========== the shirt: a grown man's, hanging off both shoulders, drum-tight over the belly, tied under it
  const hm = B.hem(f, [[366, 674], [330, 688], [286, 692], [240, 678]], 19, [0, 1]);
  const g = [[338, 500], [316, 490], [286, 492], [262, 504], [250, 528], [250, 566], [248, 604], [242, 640], ...hm.slice().reverse(), [374, 640], [362, 610], [374, 590], [372, 560], [360, 530], [350, 510]];
  split(f, () => form(f, g, B.CL(f, sh, { inkHeavy: 4.2, maxShade: 12 }), () => {
    FL([[230, 700], [244, 620], [252, 560], [250, 520], [274, 498], [276, 550], [280, 600], [276, 650], [280, 700]], sh.d, 0.75); FL([[230, 700], [240, 640], [250, 590], [262, 600], [258, 660], [256, 700]], sh.dd, 0.5); FL([[322, 548], [350, 548], [366, 572], [352, 596], [328, 594], [314, 572]], sh.l, 0.42); FL([[330, 626], [356, 624], [364, 660], [346, 680], [332, 660]], sh.l, 0.32);
    for (const [l, w] of [[[[288, 510], [300, 550], [292, 604]], 9], [[[366, 602], [330, 612], [286, 606]], 8], [[[352, 522], [330, 536], [306, 530]], 8]]) fo(f, l, w, sh); for (const [l, w] of [[[[272, 622], [266, 650], [262, 682]], 10], [[[302, 624], [304, 656], [302, 690]], 11], [[[332, 624], [334, 654], [330, 688]], 10], [[[356, 620], [362, 646], [358, 676]], 8]]) fo(f, l, w, sh, { open: 1 });
    B.rot_(f, 230, 376, 654, 698, { op: 0.6, spots: 30 }); }), [['torso', side([300, 610], [0, -1], 110)], ['pelvis', side([300, 610], [0, 1], 110)]]);
  f.bone('pelvis'); { const l = [[248, 606], [282, 620], [326, 620], [364, 606]]; f.stroke(l.map(q => add(q, [0, 7])), 9, '#0d0a0a', { op: 0.45 }); B.F2.rope(f, l, 8, '#9c875a'); B.knot(f, [336, 620], 6.4, '#9c875a'); B.hole(f, 318, 668, 6); B.mould(f, [262, 672], 11, 7, { k: 0.72 }); B.patch(f, [350, 648], -0.1, 9, 11, M.rust); }

  // =========== the cage on his hip: split willow, and four of them in it
  f.bone('cage');
  { const c = [276, 662], F = frame(c, 0.06, 1); B.cord(f, [[266, 616], [264, 628], F([[-10, -30]])[0]], 3); B.cord(f, [[290, 620], [292, 630], F([[12, -30]])[0]], 3); const o = F([[-24, -26], [0, -33], [24, -26], [31, 0], [28, 26], [0, 33], [-28, 26], [-31, 0]]); FL(o.map(q => add(q, [-3, 5])), '#0d0a0a', 0.45); f.flat(o, '#1b1712', { stroke: INK, sw: 2.4 }); clip(f, o, () => { frog(F([[-9, 14]])[0], 0.1, 15, 1); frog(F([[12, 18]])[0], -0.2, 13, -1, pal('#85784a', { d: '#4e462c', dd: '#241f16', l: '#c0b27a' })); frog(F([[4, -10]])[0], 0.5, 13, 1, pal('#5d6a44', { d: '#37402b', dd: '#1a1f15', l: '#98a670' })); });
    for (let i = -3; i <= 3; i++) { const t = i / 3, l = F([[t * 20, -31 + Math.abs(t) * 5], [t * 32, 0], [t * 24, 31 - Math.abs(t) * 4]]); f.line(l, 5, INK); f.line(l, 2.8, i > -1 ? M.willow.l : M.willow.c); } for (const [y, w] of [[-28, 23], [-10, 31], [9, 32], [28, 26]]) { const l = F([[-w, y - 2], [-w * 0.4, y + 3], [w * 0.4, y + 3], [w, y - 2]]); f.line(l, 6.4, INK); f.line(l, 4, M.willow.c); for (let i = 0; i < 7; i++) { const x = -w + (i + 0.5) * w * 2 / 7; f.line(F([[x - 2, y + 3.6], [x + 2, y - 0.4]]), 1.4, i % 2 ? M.willow.d : M.willow.l); } } { const z = F([[31, 14], [42, 18], [46, 28]]); f.line(z, 5.6, INK); f.line(z, 3.2, fr.c); for (const [x, y] of [[41, 37], [48, 38], [53, 33]]) f.line(F([[46, 28], [x, y]]), 2.6, fr.c); } }

  // =========== the throat: from the ear to the breastbone, tight, pale, lit through; the shirt's neck pushed down by it
  f.bone('pouch');
  { const q = [[322, 478], [312, 498], [308, 524], [318, 554], [342, 572], [370, 572], [392, 554], [400, 526], [394, 498], [380, 480], [372, 470], [346, 474]]; f.flat(q.map(p => add(p, [-5, 8])), '#0d0a0a', { op: 0.42 });
    form(f, q, { fill: th.c, shadow: th.d, light: th.l, shade: 0.12, maxShade: 8, inkW: 1.9, inkHeavy: 3.8, hatch: false, tex: 'mottle2424', texOp: 0.2 }, () => {
      FL([[300, 480], [328, 480], [324, 520], [340, 552], [376, 562], [400, 546], [396, 584], [320, 584], [300, 540]], th.d, 0.75); FL([[300, 500], [314, 500], [314, 534], [332, 560], [366, 570], [396, 556], [390, 590], [310, 590]], th.dd, 0.5); FL([[352, 490], [380, 494], [390, 516], [384, 538], [366, 536], [354, 514]], th.l, 0.6); FL([[366, 500], [380, 503], [385, 516], [374, 516]], '#fbf8e0', 0.9);
      FL([[318, 466], [350, 478], [384, 474], [386, 486], [350, 492], [316, 486]], '#4d3c2a', 0.6);
      for (const [p, a, l] of [[[318, 520], -0.1, 26], [[332, 556], -0.7, 28], [[362, 570], -1.4, 26], [[396, 540], 3.4, 20], [[330, 490], 1.0, 24]]) F3.marbling(f, p, a, l, '#5d6a34', 2.2); for (const v of [[[322, 492], [338, 502], [356, 498]], [[316, 506], [332, 518], [350, 518]]]) f.stroke(v, 3, th.d, { op: 0.8 }); for (let i = 0; i < 16; i++) FL(ell([rnd(f, 314, 394), rnd(f, 492, 566)], rnd(f, 1.4, 3.4), rnd(f, 1, 2.4), 0, 6), i % 3 ? '#7d7a48' : '#5a4a30', 0.6); });
    B.blister(f, [328, 546], 5, th); B.blister(f, [380, 556], 4, th); }

  // =========== the head: pinched, hungry, the mouth dragged wide by the throat; hair cropped with a knife, wet
  f.bone('head');
  const HC = [342, 440], HA = 0.06, H = 98, hF = frame(HC, HA, H);
  F2.head(f, hF, sk, { gaunt: 0.75, old: 0, lid: 0.25, eye: '#d5cfae', pupil: '#1a1510', mouth: 'shut', ear: true, browCol: '#4a3a2a', browW: 3, brow: 'grief', lip: '#8a6150', out: { crown: [0.04, -0.53], fore: [0.29, -0.46], fore2: [0.39, -0.3], brow: [0.405, -0.13], nas: [0.375, -0.05], bridge: [0.42, 0.03], tip: [0.48, 0.1], under: [0.44, 0.145], sept: [0.39, 0.16], ulip: [0.43, 0.23], mouth: [0.4, 0.262], llip: [0.415, 0.3], dip: [0.36, 0.34], chin: [0.35, 0.39], chin2: [0.28, 0.44], jaw: [0.12, 0.45], angle: [-0.1, 0.38], angle2: [-0.16, 0.28] },
    under: (L, S) => { S([[0.05, 0.1], [0.2, 0.12], [0.26, 0.22], [0.12, 0.26]], '#8d5440', 0.28); } });
  // the wide mouth, back to the hinge
  f.stroke(hF([[0.41, 0.258], [0.3, 0.262], [0.18, 0.268], [0.04, 0.3]]), 3.4, INK); f.stroke(hF([[0.4, 0.288], [0.28, 0.298], [0.14, 0.312]]), 3.2, '#8a6150', { op: 0.85 }); f.stroke(hF([[0.05, 0.24], [0.02, 0.3], [0.05, 0.35]]), 2.4, sk.dd, { op: 0.8 });
  for (const [x, y, r] of [[0.17, 0.12, 4.4], [0.09, 0.05, 3], [0.24, 0.17, 2.8], [-0.02, 0.2, 4], [0.3, -0.24, 3]]) B.blister(f, hF([[x, y]])[0], r, sk);
  { const hr = { c: '#54432f', d: '#2f261c', dd: '#17120f', l: '#957d58' }, c = [[0.34, -0.36], [0.24, -0.5], [0.04, -0.59], [-0.2, -0.56], [-0.42, -0.42], [-0.53, -0.16], [-0.5, 0.08], [-0.36, 0.22], [-0.24, 0.2], [-0.2, 0.04], [-0.12, -0.12], [-0.02, -0.18], [0.1, -0.3], [0.22, -0.34]];
    const cr = hF([[-0.12, -0.36]])[0]; B.crop(f, hF, c, hr, 9, p => { const v = sub(p, cr); return [v[0] * 0.8 + 2, v[1] * 0.6 + 16]; }, { dark: hF([[-0.7, -0.6], [-0.34, -0.5], [-0.28, 0.3], [-0.7, 0.4]]) });
    { const p = hF([[-0.3, -0.5]])[0]; f.flat([p, add(p, [-10, -5]), add(p, [-22, 0]), add(p, [-12, 5])], '#7d8246', { stroke: INK, sw: 1.3 }); } f.stroke([hF([[0.34, -0.26]])[0], hF([[0.35, -0.2]])[0], hF([[0.345, -0.16]])[0]], 2.4, '#e4e0c4', { op: 0.8 }); }

  // =========== the near arm: sleeve rolled into a thick cuff, forearm folded back up, both hands' worth of grip in one
  { f.bone('forearm_n'); const R = W3.rib([lerp(EN, WN, -0.1), lerp(EN, WN, 0.4), lerp(EN, WN, 0.76), lerp(EN, WN, 1.22)], [15, 17, 13, 11.5], 7); B.flesh(f, R, sk, () => { for (const v of [-0.3, 0.3]) f.stroke([R.on(0.4, v), R.on(0.7, v), R.on(1, v * 0.8)], 2.2, sk.dd, { op: 0.55 }); }); { const l = [R.on(0.92, 1.12), R.on(0.96, 0), R.on(0.92, -1.12)]; B.cord(f, l, 3, '#a8966c'); f.flat(ell(add(R.on(0.95, 0.4), [0, 5]), 3.4, 4.6, 0, 7), M.bone.c, { stroke: INK, sw: 1.3 }); }
    F3.sleeve(f, SN, EN, lerp(EN, WN, 0.3), [66, 62, 56, 50, 48], sh, ['upperarm_n', 'forearm_n'], { full: 0.7 });
    f.bone('forearm_n'); const C = W3.rib([lerp(EN, WN, 0.1), lerp(EN, WN, 0.52)], [25, 24], 5); form(f, C.band(0, 1, 1, -1, 6), B.CL(f, sh, { inkHeavy: 3.4 }), () => { for (const u of [0.36, 0.72]) { f.line([C.on(u, 1.1), C.on(u + 0.08, 0), C.on(u, -1.1)], 1.8, sh.dd); f.line([C.on(u + 0.12, 1.1), C.on(u + 0.2, 0), C.on(u + 0.12, -1.1)], 1.6, sh.l, { op: 0.6 }); } }); }
  // the sack's neck, twisted hard, over the shoulder and through the fist, its loose mouth standing out in front
  f.bone('sack'); { const g = [[250, 518], [246, 498], [264, 486], [284, 480], [298, 473], [306, 458], [315, 465], [326, 460], [323, 472], [331, 483], [316, 484], [310, 488], [292, 499], [270, 514]]; form(f, g, B.CL(f, hes, { inkHeavy: 3.8, maxShade: 7 }), () => { for (const v of [[[250, 504], [276, 492], [304, 484]], [[258, 514], [286, 502], [310, 486]], [[262, 490], [286, 484], [300, 474]], [[300, 480], [312, 472], [322, 464]], [[302, 484], [314, 480], [328, 480]]]) fo(f, v, 7, hes); FL([[240, 520], [262, 500], [280, 510], [262, 530]], hes.dd, 0.45); }); }
  f.bone('hand_n'); F2.grip(f, CN, Math.PI - 0.5 + Math.PI, WN, 30, F3.flesh(f, sk, { inkW: 1.6 }), { back: true, tone: sk, wrist: 11 }); B.blister(f, add(CN, [10, 18]), 3.4, sk);
  f.bone('upperarm_n'); B.patch(f, lp(SN, EN, 0.2, 14), 0.9, 9, 10, M.linen);
  return W3.tidy(f);
}
module.exports = { build: frogCatcher, heroes: [{ key: 'frog_catcher', name: 'Frog-Catcher', tier: 'small', w: 600, h: 820, flip: true, build: frogCatcher }] };
