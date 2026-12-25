// World II, the Eel-Catcher, redrawn (2026-12-23). "Every eel in the Rotmire has bitten him once. He has kept the marks." A lean, long fenman in a
// waxed smock, knee deep in his trade: weight on the leading leg, the glaive's five sprung tines a hand above the mud, both eyes on it. The
// arms that did the catching have gone to twice their size, every old bite ripened to a blister. The willow trap rides on his back, and one
// of them is still in it. Built facing right, seen on his right side: near = his right arm, holding the pole's upper half; the pole runs
// inside that arm and under the armpit; far = his left, lower down, its fingers coming round toward us. Weight on the near (leading) foot.
// Layers: trap, far leg, far arm, near leg, smock, belt, head, glaive, far hand, near arm.
'use strict';
const B = require('./kit_mireB');
const { M, G, W3, E, INK, F2, F3, pal, clip, split, side, rnd, form, fo } = B;
const { add, sub, mul, lerp, rot, mix, lp, ell, frame, norm } = E;
const GY = 790;

function eelCatcher() {
  const f = B.fig(2121, { groundY: GY }), FL = (p, c, op) => f.flat(p, c, { op });
  const cv = M.canvas, sk = M.skin, wad = pal('#4f3a29', { d: '#2d211a', dd: '#15100e', l: '#86684a' }), wadF = pal('#3a2b20', { d: '#231a15', dd: '#110d0c', l: '#62503c' });
  const PV = [266, 498], TO = [264, 470], N = [304, 338], SN = [276, 352], EN = [212, 450], WN = [302, 496], SF = [338, 364], EF = [424, 446], WF = [464, 540];
  const HN = [278, 516], KN = [366, 612], AN = [340, 742], HF = [250, 512], KF = [206, 630], AF = [146, 742];
  f.joint('pelvis', PV).joint('torso', TO, 'pelvis').joint('head', N, 'torso').joint('upperarm_n', SN, 'torso').joint('forearm_n', EN, 'upperarm_n').joint('hand_n', WN, 'forearm_n').joint('upperarm_f', SF, 'torso').joint('forearm_f', EF, 'upperarm_f').joint('hand_f', WF, 'forearm_f');
  f.joint('thigh_n', HN, 'pelvis').joint('shin_n', KN, 'thigh_n').joint('foot_n', AN, 'shin_n').joint('thigh_f', HF, 'pelvis').joint('shin_f', KF, 'thigh_f').joint('foot_f', AF, 'shin_f').joint('glaive', WN, 'hand_n').joint('trap', [226, 352], 'torso').joint('skirt', PV, 'pelvis');
  // the pole's line: under the near armpit, through both fists
  const A0 = [176, 292], A1 = [536, 684], ax = Math.atan2(A1[1] - A0[1], A1[0] - A0[0]), on = d => add(A0, rot([d, 0], ax)), CN = on(248), CF = on(384);

  f.bone('root'); B.mud(f, [252, GY - 3], 210, 12); B.mud(f, [566, GY - 2], 62, 6, { n: 4, weed: 8 });

  // =========== the trap: long withies held by woven rings, a funnel mouth at his hip, the narrow end stopped with a rag
  f.bone('trap');
  { const T = W3.rib([[222, 150], [208, 250], [190, 370], [166, 548]], [9, 17, 27, 38], 10), b = T.band(0, 1, 1, -1, 26);
    { const tail = [[172, 540], [176, 590], [160, 628], [166, 662], [152, 690]]; B.eel(f, tail, 19); }
    form(f, b, { fill: '#2a2119', shadow: '#15100d', light: '#4d3f2b', shade: 0.2, maxShade: 6, inkW: 1.8, inkHeavy: 3.6, hatch: false }, () => {
      for (let i = -5; i <= 5; i++) { const v = Math.sin(i / 5.2 * 1.45), w = 5.6 * (0.55 + 0.45 * Math.cos(i / 5.2 * 1.3)), l = T.edge(0, 1, u => v + 0.02 * Math.sin(u * 19 + i), 16); f.line(l, w + 1.6, '#17110d'); f.line(l, w * 0.8, i % 3 ? M.willow.c : mix(M.willow.c, '#5d5030', 0.6)); f.line(l.map(q => add(q, [w * 0.18, 0])), w * 0.26, i > -2 ? M.willow.l : M.willow.d, { op: 0.8 }); }
      FL(T.band(0, 1, 0.15, 1.3), '#1d1610', 0.42); FL(T.band(0, 1, 0.55, 1.3), '#0f0b09', 0.45); });
    for (const u of [0.05, 0.24, 0.43, 0.62, 0.8, 0.96]) { const k = 5 + u * 5, n = Math.round(6 + u * 6); for (const du of [0, 0.017]) { const at = v => T.on(u + du + 0.012 * (1 - v * v), v); const l = [-1.08, -0.5, 0, 0.5, 1.08].map(at); f.line(l, k + 2.4, INK); f.line(l, k * 0.72, M.willow.c); for (let i = 0; i < n; i++) { const v = -1 + 2 * (i + 0.5) / n; f.stroke([add(at(v - 0.8 / n), [0, k * 0.24]), at(v), add(at(v + 0.8 / n), [0, -k * 0.24])], k * 0.4, v < -0.1 ? M.willow.l : v < 0.5 ? '#a48e56' : '#5c4c2f', { op: 0.95 }); } } }
    // the mouth: the rim, and the dark of the funnel under it
    const c = T.on(1, 0), F = frame(c, 0.12, 1); f.flat(F(ell([0, 3], 40, 10, 0, 18)), '#0f0b09', { stroke: INK, sw: 2 }); const r = F(ell([0, 2], 40, 10, 0, 18)); f.line([...r, r[0]], 7.6, INK); f.line([...r, r[0]], 4.6, M.willow.c); for (let i = 0; i < 18; i++) f.line([lerp(c, r[i], 0.94), lerp(c, r[i], 1.08)], 1.3, '#2b2015'); f.line(r.slice(10, 17), 1.5, M.willow.l, { op: 0.9 }); for (let i = 1; i < 8; i++) f.line([lerp(r[i], c, 0.1), lerp(r[i], c, 0.62)], 2, '#7d6a40', { op: 0.8 });
    { const p = T.on(0, 0); f.part([add(p, [-11, 6]), add(p, [-9, -10]), add(p, [-16, -26]), add(p, [-2, -20]), add(p, [6, -32]), add(p, [9, -14]), add(p, [12, 6])], B.CL(f, M.linen, { inkW: 1.6, inkHeavy: 2.6 })); B.cord(f, [add(p, [-13, 1]), add(p, [0, 5]), add(p, [13, 0])], 3.4); }
    B.moss(f, [T.on(0.52, 1), T.on(0.6, 1.02), T.on(0.68, 1)], 6, { hang: 0.4 }); for (const [u, v, a, s] of [[0.33, 1, 3.3, 15], [0.37, 1, 3.0, 11]]) B.bracket(f, T.on(u, v), a, s, { up: -1 }); }

  // =========== legs: thigh waders of greased hide, slack at the knee, the feet broad in the mud
  const leg = (s, H, K, A, P, near) => {
    f.bone('foot_' + s); G.boot(f, A, near ? 1.08 : 1.0, P, GY - (near ? 0 : 4), { h: near ? 62 : 58 });
    const T = G.leg(f, H, K, [A[0], A[1] + 2], near ? [86, 62, 45] : [76, 54, 41], P, ['thigh_' + s, 'shin_' + s], { tex: 'mottle', after: T => { for (let i = 0; i < 14; i++) { const t = 0.3 + f.r() * 1.6, v = rnd(f, -0.7, 0.8), p = T.at(t, v); f.line([p, add(p, [rnd(f, -3, 3), rnd(f, 5, 12)])], 1.2, P.l, { op: 0.5 }); } B.caked(f, K, A, near ? 26 : 23, 0.34, { n: near ? 60 : 40 }); if (near) { f.line([T.at(0.62, -0.2), T.at(0.72, 0.2), T.at(0.84, 0.1)], 1.6, INK, { op: 0.8 }); f.line([T.at(0.62, -0.2), T.at(0.72, 0.2), T.at(0.84, 0.1)].map(q => add(q, [1.6, 0])), 1, P.l); } } });
    f.bone('foot_' + s); B.caked(f, [A[0], A[1] - 30], [A[0] + 14, GY - 6], 34, 0.2, { n: near ? 44 : 30, k: 1.1, max: GY - 3 }); return T; };
  leg('f', HF, KF, AF, wadF, false);

  // =========== the far arm: sleeve shoved up, the forearm swollen
  F3.sleeve(f, SF, EF, lerp(EF, WF, 0.3), [60, 58, 56, 58, 54], pal('#5f5945', { d: '#3a362b', dd: '#1c1a17', l: '#8b8263' }), ['upperarm_f', 'forearm_f'], { full: 0.55 });
  const sore = (L, p) => L.forEach(([x, y, r, o]) => B.blister(f, [x, y], r, p, o));
  { f.bone('forearm_f'); const R = W3.rib([lerp(EF, WF, 0.08), lerp(EF, WF, 0.42), lerp(EF, WF, 0.76), lerp(EF, WF, 1.08)], [24, 31, 24, 15], 7), p = 0; B.flesh(f, R, M.skinF, () => { for (const v of [-0.4, 0.05]) f.stroke([R.on(0.3, v), R.on(0.65, v * 0.9), R.on(1, v * 0.8)], 3, M.skinF.dd, { op: 0.6 }); B.bites(f, [[...R.on(0.5, -0.2), 7, 0.5]], M.skinF); }); sore([[...R.on(0.4, -0.72), 6], [...R.on(0.62, 0.3), 5], [...R.on(0.72, -0.5), 4.4]], M.skinF);
    const c = R.band(-0.02, 0.2, 1.16, -1.16, 6); form(f, c, B.CL(f, M.wool, { inkHeavy: 3 }), () => { for (const u of [0.04, 0.11]) f.line([R.on(u, 1.2), R.on(u + 0.03, 0), R.on(u, -1.2)], 1.6, M.wool.dd); }); }

  leg('n', HN, KN, AN, wad, true);

  // =========== the smock: waxed canvas, one body from nape to hem, stiff where the wax is thick, rotted at the foot
  const hem = B.hem(f, [[356, 598], [310, 610], [256, 606], [212, 612], [180, 600]], 24, [-0.06, 1]);
  const g = [[334, 346], [316, 332], [286, 326], [254, 338], [228, 366], [216, 408], [218, 450], [212, 490], [196, 540], ...hem.slice().reverse(), [360, 540], [350, 494], [346, 462], [356, 420], [358, 384], [348, 358]];
  split(f, () => { form(f, g, B.CL(f, cv, { inkHeavy: 4, maxShade: 12 }), () => {
    FL([[180, 640], [196, 520], [214, 460], [208, 380], [252, 330], [262, 370], [250, 430], [252, 480], [240, 560], [236, 640]], cv.d, 0.75); FL([[180, 640], [190, 540], [212, 470], [206, 400], [226, 366], [232, 420], [230, 480], [214, 560], [210, 640]], cv.dd, 0.5);
    FL([[312, 372], [340, 374], [348, 400], [342, 446], [322, 440], [308, 404]], cv.l, 0.42); FL([[300, 510], [340, 506], [352, 560], [346, 600], [318, 600], [306, 560]], cv.l, 0.32);
    for (const [l, w] of [[[[276, 360], [260, 410], [264, 466]], 10], [[[318, 360], [300, 410], [296, 462]], 9], [[[350, 410], [326, 440], [300, 470]], 9], [[[236, 400], [250, 440], [276, 470]], 9]]) fo(f, l, w, cv); for (const [l, w] of [[[[256, 500], [244, 550], [234, 606]], 12], [[[292, 502], [286, 556], [276, 610]], 13], [[[326, 500], [336, 550], [336, 604]], 11], [[[226, 496], [212, 550], [200, 600]], 9]]) fo(f, l, w, cv, { open: 1, grow: 0.8 });
    // where the wax has cracked: short pale scores across the folds
    for (let i = 0; i < 26; i++) { const p = [rnd(f, 226, 350), rnd(f, 360, 580)]; f.line([p, add(p, rot([rnd(f, 5, 13), 0], rnd(f, -0.5, 0.6)))], 1.1, i % 3 ? cv.l : cv.dd, { op: 0.6 }); }
    B.rot_(f, 180, 360, 560, 622, { op: 0.62, spots: 40 }); });
    B.hole(f, 228, 588, 5.5); B.hole(f, 300, 584, 7.5);
    B.mould(f, [206, 588], 13, 9, { k: 0.72 }); B.mould(f, [330, 600], 12, 6, { k: 0.7 });
    B.patch(f, [214, 552], 0.12, 11, 14, M.wool);
  }, [['torso', side([270, 480], [0, -1], 120)], ['skirt', side([270, 480], [0, 1], 120)]]);
  // the wool shirt's neck standing out of it, and the trap's strap: over the far shoulder, across the breast, under the near arm
  f.bone('torso');
  B.band(f, [[352, 372], [320, 408], [272, 446], [222, 462]], 11, M.leather);
  B.band(f, [[208, 496], [246, 512], [300, 514], [350, 498]], 14, M.leather, { buckle: 0.82 });
  // ---- what hangs from the belt: gutting knife, gut line on its spool, salt in a rag, the waders' ties
  f.bone('pelvis');
  { const F = frame([244, 520], 0.1, 1); form(f, F([[-7, -2], [8, -2], [9, 40], [5, 78], [0, 86, 1], [-6, 74], [-8, 40]]), B.LE(f, M.leather, { inkHeavy: 3 }), () => { FL(F([[-10, -4], [-1, -4], [0, 90], [-10, 90]]), M.leather.dd, 0.5); }); f.stitches(F([[6, 6], [6, 40], [2, 74]]), '#b89f72', 1.2); form(f, F([[-6, -4], [-7, -22], [-3, -34], [5, -33], [7, -20], [6, -4]]), { fill: M.bone.c, shadow: M.bone.d, light: M.bone.l, shade: 0.4, maxShade: 4, inkW: 1.5, inkHeavy: 2.6, hatch: false }); f.line(F([[-7, -5], [7, -5]]), 3, INK); }
  { const c = [0, 0];f.raw('<g transform="translate(-2,26)">');  B.cord(f, [[291, 486], [292, 506]], 2.4); form(f, [[280, 504], [306, 504], [304, 511], [303, 526], [306, 534], [280, 534], [283, 526], [282, 511]].map(q => [...q, 1]), { fill: M.wood.c, shadow: M.wood.d, light: M.wood.l, shade: 0.35, maxShade: 5, inkW: 1.5, inkHeavy: 2.6, hatch: false }); f.flat([[282, 511], [304, 511], [303, 527], [283, 527]], '#c7bfa0', { stroke: INK, sw: 1.2 }); for (let i = 0; i < 6; i++) f.line([[282, 513 + i * 2.6], [304, 511.6 + i * 2.6]], 0.9, '#6d664f'); f.line([[303, 520], [312, 532], [308, 552], [314, 566]], 1.2, '#d2caaa'); f.raw('</g>'); }
  { f.raw('<g transform="translate(4,20)">'); B.cord(f, [[326, 484], [328, 500]], 2.6); form(f, [[318, 500], [328, 496], [338, 501], [344, 516], [338, 530], [324, 532], [314, 522], [312, 510]], B.CL(f, M.linen, { inkHeavy: 2.8, maxShade: 5 }), () => { fo(f, [[328, 500], [322, 512], [324, 528]], 5, M.linen); fo(f, [[330, 500], [337, 512], [334, 526]], 4, M.linen); }); f.part([[322, 498], [318, 488], [326, 492], [334, 486], [334, 498]], B.CL(f, M.linen, { cast: false, inkW: 1.3, inkHeavy: 2 })); f.raw('</g>'); }

  // =========== the head: long, hollow, a knitted cap dragged down over the brow, the near ear gone to a blister
  f.bone('head');
  { const nk = [[290, 350], [298, 314], [324, 294], [360, 322], [362, 346], [346, 366], [312, 364]]; form(f, nk, B.SK(f, sk), () => { FL([[280, 360], [288, 300], [316, 296], [320, 360]], sk.dd, 0.5); for (const l of [[[320, 306], [330, 332], [334, 358]], [[336, 316], [346, 338], [348, 358]]]) f.stroke(l, 4, sk.dd, { op: 0.65 }); }); }
  f.bone('torso'); { const cl = [[272, 338], [284, 318], [300, 322], [318, 340], [340, 352], [358, 350], [362, 366], [340, 378], [304, 368], [280, 354]]; form(f, cl, B.CL(f, M.wool, { inkHeavy: 3.6 }), () => { FL([[270, 330], [290, 330], [300, 370], [270, 370]], M.wool.dd, 0.5); fo(f, [[286, 328], [314, 350], [352, 364]], 8, M.wool); }); f.line([[290, 326], [316, 346], [354, 356]], 1.4, M.wool.l, { dash: '3 4', op: 0.8 }); }
  f.bone('head');
  const HC = [364, 276], HA = 0.36, H = 112, hF = frame(HC, HA, H);
  F2.head(f, hF, sk, { gaunt: 1, old: 0.8, lid: 0.75, eye: '#b9b294', pupil: '#1b1712', mouth: 'shut', ear: false, browCol: '#3a2b20', browW: 4.4, lip: '#7c5848', out: { bridge: [0.455, 0.02], tip: [0.515, 0.165], under: [0.475, 0.2], sept: [0.4, 0.2], ulip: [0.415, 0.25], mouth: [0.375, 0.285], llip: [0.4, 0.325], dip: [0.355, 0.375], chin: [0.41, 0.47], chin2: [0.35, 0.545], jaw: [0.19, 0.54], angle: [-0.06, 0.42] },
    under: (L, S) => { for (let i = 0; i < 90; i++) { const u = f.r(), x = -0.02 + u * 0.4, y = 0.24 + f.r() * 0.3 - (u < 0.4 ? 0.06 : 0); L([[x, y], [x + 0.008, y + 0.022]], 1.2, '#2b211b', 0.6); } S([[0.3, 0.33], [0.42, 0.33], [0.42, 0.58], [0.24, 0.58]], '#2b211b', 0.2); } });
  { const kn = pal('#5b5a48', { d: '#35352c', dd: '#1a1a17', l: '#8d8b70' }), c = [[0.46, -0.2], [0.4, -0.4], [0.24, -0.6], [-0.06, -0.72], [-0.36, -0.64], [-0.56, -0.38], [-0.58, -0.1], [-0.5, 0.06], [-0.3, 0.02], [0.0, -0.06], [0.26, -0.14]];
    form(f, hF(c), B.CL(f, kn, { inkHeavy: 4, maxShade: 9 }), () => { FL(hF([[-0.7, -0.6], [-0.3, -0.7], [-0.34, -0.3], [-0.28, 0.1], [-0.7, 0.1]]), kn.dd, 0.5); FL(hF([[0.02, -0.66], [0.26, -0.56], [0.36, -0.38], [0.1, -0.42]]), kn.l, 0.4); for (let i = 0; i < 12; i++) { const t = i / 11, a = hF([[-0.52 + t * 0.96, 0.02 - t * 0.2]])[0], b = hF([[-0.3 + t * 0.48, -0.68 + Math.abs(t - 0.4) * 0.12]])[0], m = add(lerp(a, b, 0.5), mul(sub(a, HC), 0.12)); f.line([a, m, b], 1.7, kn.dd, { op: 0.8 }); f.line([a, m, b].map(q => add(q, [2.4, 0.6])), 1.1, kn.l, { op: 0.5 }); } fo(f, hF([[-0.4, -0.5], [-0.1, -0.42], [0.2, -0.46]]), 9, kn); });
    const cf = [[0.49, -0.1], [0.5, -0.24], [0.2, -0.28], [-0.1, -0.2], [-0.4, -0.1], [-0.58, -0.08], [-0.56, 0.1], [-0.34, 0.08], [0.0, 0.0], [0.26, -0.08]]; form(f, hF(cf), B.CL(f, kn, { inkHeavy: 3.4, maxShade: 6 }), () => { FL(hF([[-0.7, -0.2], [-0.24, -0.2], [-0.2, 0.1], [-0.7, 0.2]]), kn.dd, 0.5); for (let i = 0; i < 22; i++) { const t = i / 21, x = -0.56 + t * 1.04, y0 = -0.09 - Math.sin(Math.min(1, t * 1.2) * 1.5) * 0.17, y1 = 0.1 - t * 0.19; f.line(hF([[x, y0], [x + 0.012, y1]]), 1.8, kn.dd, { op: 0.85 }); f.line(hF([[x + 0.02, y0 + 0.02], [x + 0.03, y1 - 0.02]]), 1.2, kn.l, { op: 0.6 }); } });
    // greying hair under it at the nape; the ear
    for (const [a, l] of [[[-0.42, 0.06], 24], [[-0.3, 0.08], 30], [[-0.2, 0.05], 22]]) { const p = hF([a])[0]; F3.lock(f, [p, add(p, [-3, l * 0.5]), add(p, [-7, l])], 8, { c: '#4b4136', d: '#2c2520', dd: '#171311', l: '#8a7b66' }, { inkW: 1.1 }); }
    const e = [[-0.02, -0.02], [-0.1, -0.05], [-0.19, 0.0], [-0.21, 0.12], [-0.16, 0.25], [-0.07, 0.29], [-0.02, 0.2], [0.0, 0.08]]; form(f, hF(e), B.SK(f, pal('#a07858', { d: '#664235', dd: '#2f1f1b', l: '#d6b48a' }), { inkHeavy: 2.8, cast: false }), () => { f.stroke(hF([[-0.05, 0.01], [-0.13, 0.03], [-0.15, 0.13], [-0.09, 0.2]]), 3, '#4a2a22', { op: 0.8 }); }); B.blister(f, hF([[-0.12, 0.23]])[0], 8.5, sk, { a: 0.4 }); B.blister(f, hF([[-0.17, 0.03]])[0], 4.4, sk); }

  // =========== the glaive: an ash pole worn bright where the hands go, a comb of five sprung tines, one bent long ago
  f.bone('glaive');
  { const R = W3.rib([A0, on(150), on(330), A1], [6.4, 7.2, 7.4, 7], 8), b = R.band(0, 1, 1, -1, 30); f.stroke([on(60), on(260), on(440)].map(q => add(q, [-4, 10])), 11, '#0d0a0a', { op: 0.35 });
    form(f, b, { fill: '#7d6847', shadow: '#433524', light: '#b99f6f', shade: 0.4, maxShade: 4, inkW: 1.8, inkHeavy: 3.2, hatch: false }, () => { for (let i = 0; i < 34; i++) { const u = f.r(), v = rnd(f, -0.8, 0.8); f.stroke([R.on(u, v), R.on(u + 0.03, v + 0.1), R.on(u + 0.07, v)], 1.5, i % 3 ? '#3a2d1f' : '#d3bb88', { op: 0.65 }); } for (const u of [0.3, 0.44, 0.58, 0.68]) f.stroke(R.edge(u, u + 0.08, 0.3, 4), 3.4, '#d3bb88', { op: 0.55 }); FL(R.band(0.8, 1, 1, -1), '#1d1712', 0.55); });
    B.cord(f, [on(6), on(2), add(on(-6), [-8, 8]), add(on(2), [-14, 22]), add(on(8), [-6, 10])], 2.6);
    // the head: socket and langets, the flat palm of iron, five tines with barbs on their inner edges
    const F = frame(on(518), ax, 1), I = M.iron, blade = (q, o = {}) => { form(f, F(q), { fill: I.c, shadow: I.d, light: I.l, shade: 0.35, maxShade: 4, inkW: 1.7, inkHeavy: 2.8, hatch: false, k: 0.8 }, () => { for (let i = 0; i < (o.rust ?? 5); i++) { const b2 = E.bbox(q), p = [rnd(f, b2[0], b2[2]), rnd(f, b2[1], b2[3])]; FL(F(ell(p, rnd(f, 3, 8), rnd(f, 1.5, 3), 0.1, 7)), i % 2 ? '#7a4c2c' : '#5a3520', 0.7); } }); };
    const tine = (y, L, by, bend = 0) => { const q = [[42, y * 0.8 - 5.6], [58, y + by * 0.2 - 4.6], [L * 0.62, y + by * 0.7 - 4.2 + bend * 0.4], [L - 14, y + by - 3 + bend * 0.9], [L, y + by + bend * 1.05, 1], [L - 12, y + by + 3.4 + bend * 0.9], [L * 0.62, y + by * 0.7 + 4.2 + bend * 0.4], [58, y + by * 0.2 + 4.8], [42, y * 0.8 + 5.6]]; blade(q); f.line(F([[60, y + by * 0.2 - 2.6], [L * 0.62, y + by * 0.7 - 2.4 + bend * 0.4], [L - 12, y + by - 1 + bend * 0.9]]), 1.3, I.h, { op: 0.75 }); for (const t of [0.7, 0.84]) { const x = L * t, yy = y + by * t * 0.95 + bend * t * 0.75, s = y > 0 ? -1 : 1; f.flat(F([[x - 5, yy + s * 3, 1], [x - 15, yy + s * 10, 1], [x + 4, yy + s * 3, 1]]), I.l, { stroke: INK, sw: 1.3 }); } };
    tine(-36, 128, -7); tine(36, 124, 8); tine(-18, 138, -3); tine(18, 134, 3, 0); tine(0, 142, 0, -9);
    blade([[-30, -9, 1], [4, -10], [22, -20], [40, -42], [52, -43, 1], [54, -20], [56, 0], [54, 20], [52, 43, 1], [40, 42], [22, 20], [4, 10], [-30, 9, 1]], { rust: 9 }); f.line(F([[-28, -5], [4, -6], [24, -16], [44, -36]]), 1.6, I.h, { op: 0.7 }); G.rivets(f, F([[-20, 0], [-4, 0], [30, 0]]), 2.7, I); for (const x of [-26, -12]) f.line(F([[x, -9], [x + 2, 0], [x, 9]]), 1.4, INK, { op: 0.6 });
    // slime and a strand of weed on the tines
    B.moss(f, F([[60, 37], [78, 40], [92, 42]]), 5, { hang: 0.8 }); { const p = F([[96, -4]])[0]; f.stroke([p, add(p, [3, 14]), add(p, [-1, 26])], 3, '#8d9648', { op: 0.8 }); } }

  // =========== the hands, each finger a sausage; first the far one, its fingers coming over the pole toward us
  const hk = (p, o) => Object.assign({ r: 7.4, fat: 1.16 }, o);
  f.bone('hand_f'); F3.fist(f, CF, ax, WF, 54, M.skinF, hk(0, { view: 'tips', thumbSide: -1, ww: 0.3, nailC: '#4b3526' })); 
  

  // =========== the near arm: from the shoulder back to the elbow and forward to the fist, the pole passing inside it
  F3.sleeve(f, SN, EN, lerp(EN, WN, 0.26), [76, 70, 64, 66, 62], cv, ['upperarm_n', 'forearm_n'], { full: 0.6, after: ({ pu }) => { for (let i = 0; i < 9; i++) { const p = pu(rnd(f, 0.1, 0.9), rnd(f, -26, 26)); f.line([p, add(p, rot([9, 0], rnd(f, -0.6, 0.5)))], 1.1, i % 2 ? cv.l : cv.dd, { op: 0.6 }); } } });
  { f.bone('forearm_n'); const R = W3.rib([lerp(EN, WN, 0.04), lerp(EN, WN, 0.36), lerp(EN, WN, 0.74), lerp(EN, WN, 1.16)], [28, 39, 31, 21], 8), p = 0; B.flesh(f, R, sk, () => { for (const v of [0.12, -0.3]) f.stroke([R.on(0.3, v), R.on(0.62, v * 0.8), R.on(1, v * 0.6)], 3, sk.dd, { op: 0.55 }); F3.marbling(f, R.on(0.3, 0.1), 0.3, 26, '#4d5a2c', 2); B.bites(f, [[...R.on(0.46, -0.1), 9, 0.3], [...R.on(0.8, -0.36), 7, 1.0]], sk); });
    const c = R.band(-0.04, 0.2, 1.12, -1.12, 6); form(f, c, B.CL(f, M.wool, { inkHeavy: 3.2 }), () => { for (const u of [0.02, 0.1]) { f.line([R.on(u, 1.2), R.on(u + 0.03, 0), R.on(u, -1.2)], 1.8, M.wool.dd); f.line([R.on(u + 0.015, 1.2), R.on(u + 0.045, 0), R.on(u + 0.015, -1.2)], 1.1, M.wool.l, { op: 0.6 }); } });
    sore([[...R.on(0.36, 0.72), 7.4], [...R.on(0.52, 0.32), 5.4], [...R.on(0.64, 0.82), 6], [...R.on(0.74, 0.1), 4.6], [...R.on(0.5, -0.62), 5.6, { burst: true }], [...R.on(0.86, 0.6), 4]], sk); }
  f.bone('hand_n'); B.grasp(f, CN, ax, WN, 64, sk, { ts: 1, wrist: 21 });
  // the rag on the thumb, the blister on the knuckle
  { const u = [Math.cos(ax), Math.sin(ax)]; B.blister(f, add(CN, [-20, -12]), 5, sk); }
  return W3.tidy(f);
}
module.exports = { build: eelCatcher, heroes: [{ key: 'eel_catcher', name: 'Eel-Catcher', tier: 'human', w: 600, h: 820, flip: true, build: eelCatcher }] };
