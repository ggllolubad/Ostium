// World IV, the Fuse Imp, redrawn 2026-12-23. "It carries a lit torch into a gas mine. On purpose." A spark that learned to walk: knee-high, all
// wire and elbows, black as the inside of a flue, and under the black it is still alight: the cracks show it, and so does the grin, whose
// teeth have fire behind them. Ears like two flames blown back. Its tail is its own fuse. It runs on one foot with a torch taller than it is
// held up in both fists, so everything that faces the torch is lit and the rest is a hole in the dark. A coil of miners' fuse it stole.
// Bones and parents as before (torch in the near hand).
'use strict';
const M = require('./kit_pits3');
const { N, G, F3, INK, T, HOT, pal, SUL, CHAR, clipDraw, form, split, side, add, sub, mul, lerp, rot, mix, ell, norm, smooth, R } = M;
const E = N.E, GY = 790;
function fuseImp() {
  const f = N.fig(437), C = pal('#43332e', { d: '#261b19', dd: '#0f0a0a', l: '#a2694a' }), CF = pal('#30241f', { d: '#1b1312', dd: '#0b0707', l: '#744a35' });
  const PV = [222, 686], NK = [262, 612], HC = [290, 562], H = 100, hA = 0.02;
  const WN = [338, 652], WF = [376, 578], SN = [246, 626], EN = [286, 690], SF = [272, 618], EF = [334, 632], HN = [232, 698], KN = [290, 712], AN = [262, 764], HF = [212, 696], KF = [192, 744], AF = [134, 730];
  const T1 = [206, 690], T2_ = [150, 706], T3 = [112, 662];
  f.joint('pelvis', PV).joint('torso', [228, 674], 'pelvis').joint('head', NK, 'torso').joint('upperarm_n', SN, 'torso').joint('forearm_n', EN, 'upperarm_n').joint('hand_n', WN, 'forearm_n').joint('upperarm_f', SF, 'torso').joint('forearm_f', EF, 'upperarm_f').joint('hand_f', WF, 'forearm_f');
  f.joint('thigh_n', HN, 'pelvis').joint('shin_n', KN, 'thigh_n').joint('foot_n', AN, 'shin_n').joint('thigh_f', HF, 'pelvis').joint('shin_f', KF, 'thigh_f').joint('foot_f', AF, 'shin_f');
  const hf = E.frame(HC, hA, H), h1 = p => hf([p])[0];
  f.joint('ear_n', h1([-0.26, -0.16]), 'head').joint('ear_f', h1([-0.02, -0.44]), 'head').joint('tail_1', T1, 'pelvis').joint('tail_2', T2_, 'tail_1').joint('tail_3', T3, 'tail_2').joint('torch', WN, 'hand_n');
  const FL = (p, c, op) => f.flat(p, c, { op }), glowOn = (p, op = 0.5) => FL(p, HOT.mid, op);
  f.bone('root'); N.shadow(f, 250, GY - 3, 104, 7); N.strew(f, 330, 380, GY - 2, 3);

  // ================= the tail: skin to the bend, then it is cord, lashed on, and the cord is burning
  { const cl = N.spline([[214, 688], [184, 706], [150, 708], [122, 690], [110, 660], [112, 628]], 8), n = cl.length - 1, w = i => 9.4 - 6 * i / n, up = [], dn = []; cl.forEach((p, i) => { const d = norm(sub(cl[Math.min(n, i + 1)], cl[Math.max(0, i - 1)])), q = [-d[1], d[0]]; up.push(add(p, mul(q, w(i)))); dn.push(add(p, mul(q, -w(i)))); });
    split(f, () => { form(f, [...up, ...dn.reverse()], C, { look: { shade: 0.4, maxShade: 5 } }, () => { for (let i = 3; i < n; i += 3) f.stroke([add(cl[i], [-7, 3]), cl[i], add(cl[i], [6, -4])], 2, C.dd, { op: 0.7 }); }); f.stroke(cl.slice(6, 16).map(q => add(q, [1, -4])), 2.4, C.l, { op: 0.6 }); G.burn(f, cl.slice(4, 12).map(q => add(q, [0, 2])), 1.7, 0.6); }, [['tail_1', side(T2_, [1, 0.1], 9)], ['tail_2', [side(T2_, [-1, -0.1], 9), side(T3, [0.3, 1], 8)]], ['tail_3', side(T3, [-0.3, -1], 8)]]);
    f.bone('tail_3'); const cd = [[112, 630], [118, 602], [136, 582], [152, 566], [150, 546]]; const l = N.spline(cd, 7); f.line(l, 8.6, INK); f.line(l, 5.4, '#a89468'); for (let i = 1; i < l.length; i += 1) { const d = norm(sub(l[i], l[i - 1])), q = [-d[1], d[0]]; f.line([add(l[i], add(mul(q, -2.6), mul(d, -1.6))), add(l[i], add(mul(q, 2.6), mul(d, 1.6)))], 1.1, '#4e3e24', { op: 0.9 }); } f.stroke(l.slice(-9), 6, '#1c1310', { op: 0.75 });
    for (const y of [640, 634, 628]) { f.line([[106, y + 1], [112, y + 2.4], [119, y - 1]], 3.6, INK); f.line([[106, y + 1], [112, y + 2.4], [119, y - 1]], 1.8, '#c8b48a'); }
    const e = [150, 544]; G.aura(f, e, 26, 0.5); G.sparks(f, e, -1.4, 5.2, 16, 5, 26, 0.8); f.flat(ell(e, 4.6, 4.6, 0, 8), HOT.hot); f.flat(ell(e, 2.4, 2.4, 0, 7), '#fffbe8'); }

  // ================= far leg, thrown back; far arm up to the torch
  const foot = (A, a, c, fl, bn) => { f.bone(bn); const X = (u, v) => add(A, rot([u, v * fl], a)); for (const [b, l] of [[-0.28, 0.9], [0.0, 1.06], [0.26, 0.94]]) { const q = [X(20, 11 + b * 8), X(32, 12 + b * 14), X(40 * l, 15 + b * 20), X(49 * l, 21 + b * 14)]; N.digit(f, q, 8.4, 5.4, c.c, {}); const e = q[3], p = X(56 * l, 26 + b * 12); f.flat([add(e, rot([-1, -3 * fl], a)), [...p, 1], add(e, rot([-2, 3 * fl], a))], '#b8a890', { stroke: INK, sw: 1 }); }
    form(f, [X(-6, -7), X(6, -7), X(9, 1), X(18, 8), X(29, 12), X(30, 17), X(18, 20), X(2, 19), X(-8, 21), X(-14, 16), X(-12, 8), X(-6, 2)], c, { look: { maxShade: 5, inkHeavy: 2.8 } }, () => { FL([X(3, -5), X(8, 3), X(24, 12), X(12, 13), X(2, 6)], c.l, 0.5); }); FL([X(-4.4, -10), X(4.4, -10), X(4.6, -4), X(-4.2, -4)], c.c); };
  F3.limb2(f, HF, KF, AF, [34, 28, 20, 22, 12], CF, ['thigh_f', 'shin_f'], { leg: true }); foot(AF, 1.9, CF, -1, 'foot_f');
  F3.limb2(f, SF, EF, WF, [24, 22, 16, 18, 11], CF, ['upperarm_f', 'forearm_f'], {});
  // the far hand comes from behind the haft: its back first, the fingers over the wood afterwards
  const td = norm(sub(WF, WN)), tn = [-td[1], td[0]], ta = Math.atan2(td[1], td[0]), HP = pal('#4c3a33', { d: '#2a1e1b', dd: '#0f0a0a', l: '#b4785a' });
  f.bone('hand_f'); F3.fist(f, WF, ta, add(WF, mul(norm(sub(EF, WF)), 15)), 25, CF, { view: 'tips', part: 'behind', r: 6 });

  f.bone('head'); form(f, [[240, 618], [246, 598], [258, 580], [292, 588], [290, 606], [284, 624], [262, 634]], CF, { look: { maxShade: 6, inkHeavy: 2.8 } }, () => { f.stroke([[280, 592], [276, 608], [270, 624]], 4, C.l, { op: 0.7 }); f.stroke([[266, 590], [262, 606], [256, 620]], 2, C.dd, { op: 0.9 }); });
  // ================= trunk: a bent wire back with the knobs showing, ribs, a tight round belly
  const TR = [[252, 598], [232, 604], [212, 624], [200, 652], [196, 682], [204, 704], [224, 714], [246, 712], [264, 698], [276, 680], [276, 660], [284, 640], [284, 618], [272, 602]];
  split(f, () => form(f, TR, C, { look: { shade: 0.24, maxShade: 13, inkHeavy: 3.8 } }, () => {
    FL([[190, 640], [226, 640], [232, 680], [250, 704], [250, 720], [190, 720]], C.d, 0.75); FL([[190, 660], [212, 660], [218, 700], [236, 716], [190, 720]], C.dd, 0.7);
    FL([[250, 606], [276, 608], [282, 636], [268, 640], [250, 626]], C.l, 0.6); glowOn([[272, 604], [288, 618], [286, 640], [278, 650], [276, 626]], 0.7); glowOn([[264, 664], [278, 662], [276, 682], [264, 698], [262, 680]], 0.55); FL([[244, 668], [264, 660], [270, 676], [254, 692], [240, 686]], C.l, 0.45);
    for (const [y, l] of [[628, 0], [640, 3], [652, 7]]) { f.stroke([[238, y], [258, y + 5], [280 - l, y - 1]], 3.4, C.dd, { op: 0.85 }); f.stroke([[244, y - 4], [260, y + 0.6], [280 - l, y - 5]], 2, C.l, { op: 0.75 }); }
    for (const [x, y] of [[238, 606], [222, 619], [211, 636], [204, 655], [201, 675]]) { f.flat(ell([x, y], 5, 4, -0.8, 8), C.c, { stroke: INK, sw: 1.1 }); f.flat(ell([x + 1.4, y - 1.4], 2, 1.4, -0.8, 6), C.l, { op: 0.8 }); } }), [['torso', side([228, 682], [0.1, -1])], ['pelvis', side([228, 682], [-0.1, 1])]]);
  f.bone('torso'); G.burnTree(f, [262, 676], 2.5, 30, 3); G.burnTree(f, [260, 678], 0.9, 20, 2.4); G.burn(f, [[250, 612], [258, 622], [254, 634]], 2, 0.8);
  // stolen fuse, coiled over one shoulder and under the other arm
  { const lp = [[256, 602], [240, 616], [222, 640], [214, 668], [222, 690]], g = o => N.spline(lp, 6).map(q => add(q, o)); for (const o of [[-5, -2], [1, 1], [7, 5]]) { const l = g(o); f.line(l, 7, INK); f.line(l, 4.4, '#b09c70'); for (let i = 1; i < l.length; i++) { const d = norm(sub(l[i], l[i - 1])), q = [-d[1], d[0]]; f.line([add(l[i], add(mul(q, -2.2), mul(d, -1.4))), add(l[i], add(mul(q, 2.2), mul(d, 1.4)))], 1, '#524026', { op: 0.9 }); } f.line(l.map(q => add(q, [1, -1])), 0.9, '#e6d6a8', { op: 0.6 }); } }
  // a rope belt with two paper charges in it and the rag it was wrapped in when they found it
  f.bone('pelvis'); form(f, [[206, 696], [236, 704], [262, 698], [266, 716], [258, 738, 1], [250, 722], [240, 742, 1], [230, 724], [216, 734, 1], [208, 718]].map(q => q), pal('#6a4a34', { d: '#3e2a1e', dd: '#1a100c', l: '#a87a54' }), { tex: 'weave', look: { maxShade: 6 } }, () => { for (const x of [218, 236, 252]) f.stroke([[x, 700], [x + 2, 716], [x, 736]], 3.4, '#1a100c', { op: 0.7 }); });
  { const l = [[202, 692], [222, 702], [248, 703], [268, 692]]; f.line(l, 6.4, INK); f.line(l, 3.8, '#8c7848'); for (let i = 0; i < 12; i++) { const p = N.at(l, i / 11); f.line([add(p, [-1.6, -1.8]), add(p, [1.6, 1.8])], 0.9, '#3c3018'); } for (const [x, y, a] of [[230, 712, 0.1], [240, 713, -0.12]]) { const X = (u, v, k) => [...add([x, y], rot([u, v], a)), k]; f.part([X(-4, -14, 1), X(4, -14, 1), X(4, 10, 1), X(-4, 10, 1)], { fill: '#b09a74', light: '#e2d0a4', shadow: '#5c4a34', shade: 0.4, maxShade: 3, inkW: 1.2, inkHeavy: 2, cast: false }); f.line([X(0, -14).slice(0, 2), X(2, -22).slice(0, 2)], 1.8, INK); } }

  // ================= near leg: the one it is on
  F3.limb2(f, HN, KN, AN, [38, 32, 22, 25, 13], C, ['thigh_n', 'shin_n'], { leg: true }); f.bone('thigh_n'); G.burnTree(f, [250, 700], 0.3, 24, 2.4); glowOn([[262, 692], [284, 698], [292, 708], [272, 704]], 0.5); f.bone('shin_n'); G.burn(f, [[284, 726], [276, 742], [270, 750]], 2, 0.7); foot(AN, 0.03, C, 1, 'foot_n');

  // ================= the torch: a pit prop's offcut, an iron basket at its end stuffed with pitch and rag
  f.joint('flame', add(WN, mul(td, 280)), 'torch'); f.bone('torch'); { const Z = (t, k) => add(add(WN, mul(td, t)), mul(tn, k)), WD = { c: '#6e5034', d: '#402c1d', dd: '#1b110b', l: '#b08254' };
    form(f, [Z(-76, -7), Z(-40, -7.6), Z(40, -6.4), Z(150, -8), Z(262, -10), Z(264, 10), Z(150, 8), Z(60, 7), Z(-30, 6.4), [...Z(-70, 8), 1], [...Z(-82, 1), 1]], WD, { look: { shade: 0.42, maxShade: 6, inkHeavy: 3.2 } }, () => { for (const k of [-4, -1, 2, 4.6]) f.line([Z(-76, k), Z(20, k + 0.8), Z(130, k - 0.6), Z(262, k * 1.3)], 1.1, k < 0 ? WD.dd : WD.l, { op: 0.6 }); for (const [t, k] of [[108, -2], [196, 2]]) f.stroke([Z(t - 9, k), Z(t, k + 3), Z(t + 9, k)], 4, WD.dd, { op: 0.8 }); FL([Z(180, -14), Z(280, -14), Z(280, 14), Z(200, 14), Z(210, 0)], '#120a08', 0.75); });
    // pitch running down the wood
    for (const [t, k, l] of [[244, 5, 46], [240, -4, 30], [246, 0, 62]]) f.stroke([Z(t, k), Z(t - l * 0.5, k + 0.6), Z(t - l, k)], 5, '#120b0a', { op: 0.9, taper: 'start' });
    const b = Z(268, 0), X = (u, v, k) => [...add(b, add(mul(td, u), mul(tn, v))), k], P2 = l => l.map(q => q.slice(0, 2));
    // the flame, blown back over it as it runs; three heats, each with its own tongues
    f.bone('flame'); G.aura(f, X(70, 0).slice(0, 2), 150, 0.34); const S = (k, o, c, op, w = 0) => { const c0 = [b[0] + 8, b[1] - 24]; f.flat([[-30, 16], [-46, -10], [-42, -40], [-54, -62], [-60, -92, 1], [-42, -74], [-34, -92], [-44, -126], [-62, -158, 1], [-30, -136], [-18, -150], [-22, -182], [-34, -218, 1], [-4, -184], [6, -150], [16, -138], [32, -164, 1], [30, -128], [38, -96], [46, -78], [62, -92, 1], [54, -58], [50, -20], [40, 8], [20, 26], [-6, 30]].map(([x, y, z], q) => [c0[0] + (x + w * Math.sin(q * 2.3)) * k + o[0], c0[1] + y * k + o[1], z]), c, { op }); };
    S(1.04, [0, 0], '#7a2a10', 0.9); S(0.93, [1, 1], '#b0480f', 0.95, 5); S(0.8, [2, 2], HOT.mid, 1, -6); S(0.62, [2, 4], '#ee9a34', 0.9, 7); S(0.46, [3, 5], HOT.hot, 0.95, -5); S(0.28, [2, 7], HOT.white, 1, 4);
    // currents in it: darker lanes between the tongues, bright threads up their edges, soot where it tears off
    for (const [q, w, c, op] of [[[[-16, -6], [-26, -44], [-20, -84], [-34, -126]], 7, '#b0480f', 0.55], [[[18, -10], [22, -54], [10, -96], [2, -140]], 8, '#b0480f', 0.5], [[[-2, -30], [-8, -70], [2, -108], [-10, -160]], 4, HOT.white, 0.65], [[[30, -20], [38, -52], [34, -86]], 4, HOT.hot, 0.7], [[[-34, -20], [-40, -54], [-48, -80]], 3.4, HOT.hot, 0.6]]) f.stroke(q.map(z => [b[0] + 8 + z[0], b[1] - 24 + z[1]]), w, c, { op, taper: 'both' }); for (const [x, y, r] of [[-52, -170, 5], [-24, -226, 4], [40, -172, 4]]) f.flat(ell([b[0] + 8 + x, b[1] - 24 + y], r, r * 1.6, 0.4, 7), '#2a120c', { op: 0.55 });
    for (const [x, y, s] of [[-70, -196, 1], [-52, -228, 0.8], [-14, -246, 0.7]]) { const p = [b[0] + x, b[1] + y]; f.flat([[p[0] - 4 * s, p[1] + 9 * s], [p[0] - 6 * s, p[1]], [p[0] - 9 * s, p[1] - 13 * s, 1], [p[0] + 3 * s, p[1] - 2 * s], [p[0] + 4 * s, p[1] + 7 * s]], HOT.mid); } G.sparks(f, [b[0] - 10, b[1] - 110], -1.9, 1.9, 18, 60, 150, 1.1);
    f.bone('torch');
    // the basket over its own fire
    form(f, [X(-10, -11), X(6, -17), X(22, -20), X(30, -9), X(27, 2), X(31, 12), X(21, 20), X(4, 17), X(-10, 11)], { c: '#2c2220', d: '#191312', dd: '#0a0707', l: '#6a4c3c' }, {}, () => { for (let i = 0; i < 6; i++) G.burn(f, P2([X(-4 + i * 5, -16 + i * 5), X(4 + i * 4, -8 + i * 5), X(12 + i * 3, -10 + i * 6)]), 2.4, 0.8); });
    for (const v of [-19, -7, 7, 19]) { const l = P2([X(-14, v * 0.5), X(4, v * 0.98), X(24, v * 1.12), X(40, v * 1.0)]); f.line(l, 6, INK); f.line(l, 3.2, G.P.iron.c); f.line(l.map(q => add(q, [1, -0.6])), 1, '#f0a860', { op: 0.9 }); } for (const [u, w] of [[-12, 11], [20, 22]]) { const l = P2([X(u, -w), X(u + 4, 0), X(u, w)]); f.line(l, 7, INK); f.line(l, 4, G.P.iron.c); f.line(l.map(q => add(q, mul(td, 1.2))), 1.2, '#f0a860', { op: 0.9 }); }
    for (const [v, l] of [[-12, 20], [9, 26]]) { const q = X(-8, v).slice(0, 2); f.stroke([q, add(q, [1, l * 0.5]), add(q, [-1, l])], 4, '#120b0a'); f.flat(ell(add(q, [-1, l + 2]), 2.2, 3.2, 0, 7), HOT.mid); } f.bone('flame'); N.smoke(f, [b[0] - 60, b[1] - 220], 90, 16, 2); }
  f.bone('hand_f'); F3.fist(f, WF, ta, add(WF, mul(norm(sub(EF, WF)), 15)), 25, HP, { view: 'tips', part: 'over', r: 6, nailC: '#b8a890' });

  // ================= the head
  f.bone('ear_f'); { const e = hf([[-0.06, -0.38], [-0.1, -0.62], [-0.24, -0.8], [-0.2, -0.94], [-0.44, -1.12, 1], [-0.1, -1.0], [0.04, -0.82], [0.12, -0.6], [0.14, -0.4]]); form(f, e, CF, { look: { maxShade: 6 } }, () => { FL(hf([[-0.02, -0.4], [0.0, -0.66], [-0.14, -0.9], [0.06, -0.76], [0.12, -0.5]]), HOT.deep, 0.8); }); }
  f.bone('head');
  const face = [[0.06, -0.52], [0.24, -0.44], [0.35, -0.3], [0.38, -0.19], [0.44, -0.1], [0.54, 0.02], [0.66, 0.13], [0.64, 0.2], [0.54, 0.17], [0.44, 0.15], [0.45, 0.2], [0.46, 0.32], [0.45, 0.42], [0.5, 0.52], [0.42, 0.58], [0.26, 0.52], [0.06, 0.44], [-0.14, 0.32], [-0.3, 0.16], [-0.4, -0.04], [-0.42, -0.24], [-0.34, -0.42], [-0.16, -0.52]];
  form(f, hf(face), C, { look: { shade: 0.16, maxShade: 10, inkHeavy: 3.6 } }, () => {
    FL(hf([[-0.5, -0.5], [-0.18, -0.4], [-0.16, -0.1], [-0.02, 0.1], [0.0, 0.3], [0.2, 0.5], [0.3, 0.7], [-0.5, 0.6]]), C.d, 0.8); FL(hf([[-0.5, -0.4], [-0.3, -0.3], [-0.26, 0.0], [-0.1, 0.24], [0.1, 0.44], [0.1, 0.6], [-0.5, 0.5]]), C.dd, 0.7);
    FL(hf([[0.06, -0.48], [0.22, -0.4], [0.32, -0.26], [0.2, -0.24], [0.06, -0.32]]), C.l, 0.8); FL(hf([[0.38, -0.14], [0.5, 0.0], [0.62, 0.14], [0.5, 0.12], [0.4, 0.02]]), C.l, 0.85); FL(hf([[0.0, -0.02], [0.16, -0.04], [0.28, 0.03], [0.16, 0.08], [0.02, 0.06]]), C.l, 0.75);
    glowOn(hf([[0.2, -0.46], [0.36, -0.28], [0.36, -0.2], [0.28, -0.28]]), 0.85); glowOn(hf([[0.44, -0.08], [0.56, 0.04], [0.66, 0.14], [0.58, 0.1], [0.46, 0.0]]), 0.85); glowOn(hf([[0.4, 0.44], [0.48, 0.5], [0.42, 0.56], [0.34, 0.5]]), 0.7);
    for (const y of [-0.38, -0.3]) f.stroke(hf([[-0.02, y], [0.14, y - 0.03], [0.28, y + 0.02]]), 1.8, C.dd, { op: 0.8 }); });
  // the grin, from the nose nearly to the ear: two rows of splinters and the fire behind them
  { const m = hf([[0.44, 0.2], [0.3, 0.2], [0.12, 0.15], [-0.04, 0.05], [-0.13, -0.05, 1], [-0.1, 0.1], [0.0, 0.24], [0.16, 0.37], [0.32, 0.42], [0.43, 0.4], [0.455, 0.3]]); f.flat(m, HOT.deep, { stroke: INK, sw: 2.4 }); clipDraw(f, smooth(m, true), () => { FL(hf([[0.1, 0.2], [0.42, 0.24], [0.44, 0.36], [0.26, 0.36], [0.06, 0.26]]), HOT.mid); FL(hf([[0.2, 0.25], [0.42, 0.27], [0.42, 0.33], [0.26, 0.33]]), HOT.hot);
      const up = N.spline(hf([[-0.12, -0.05], [-0.04, 0.05], [0.12, 0.15], [0.3, 0.2], [0.46, 0.2]]), 6), dn = N.spline(hf([[-0.1, 0.08], [0.0, 0.24], [0.16, 0.37], [0.32, 0.42], [0.46, 0.4]]), 6);
      for (const [l, s, n] of [[up, 1, 9], [dn, -1, 8]]) for (let i = 0; i < n; i++) { const t = 0.08 + i / n * 0.9, a = N.at(l, t), b = N.at(l, Math.min(1, t + 0.095)), q = lerp(a, b, 0.5), h = (6 + (i * 7 % 5)) * (0.55 + 0.6 * t); f.flat([[...add(a, [0, -s * 3]), 1], [...add(b, [0, -s * 3]), 1], [...b, 1], [...add(q, [R(f, -1, 1), s * h]), 1], [...a, 1]], '#d8c8a0', { stroke: INK, sw: 1 }); } }); f.stroke(hf([[-0.2, -0.1], [-0.13, -0.05], [-0.06, 0.04]]), 3, INK); f.stroke(hf([[-0.22, -0.02], [-0.16, 0.12], [-0.06, 0.24]]), 2, C.dd); }
  // eyes screwed up with joy: slits with fire in them, the lower lid pushed up by the cheek
  for (const [l, w] of [[[[0.02, -0.1], [0.08, -0.17], [0.17, -0.18], [0.25, -0.11], [0.17, -0.12], [0.08, -0.1]], 1], [[[0.31, -0.12], [0.35, -0.17], [0.385, -0.15], [0.39, -0.12], [0.35, -0.12]], 0.7]]) { const q = hf(l); f.flat(q.map(z => add(z, [0, 0])), '#0c0707', { stroke: '#0c0707', sw: 6 * w }); f.flat(q, HOT.mid); f.flat(q.map(z => add(E.lerp(q[2], z, 0.62), [-1, 1.6])), HOT.white); } f.stroke(hf([[-0.04, -0.17], [0.08, -0.25], [0.22, -0.2], [0.29, -0.1]]), 5, INK); f.stroke(hf([[-0.02, -0.19], [0.09, -0.27], [0.22, -0.23]]), 2.2, C.l, { op: 0.8 }); f.stroke(hf([[0.3, -0.13], [0.35, -0.2], [0.4, -0.17]]), 3.4, INK);
  f.flat(hf([[0.49, 0.135], [0.52, 0.115], [0.56, 0.135], [0.52, 0.15]]), '#0c0707'); f.stroke(hf([[0.44, 0.02], [0.41, 0.1], [0.45, 0.16]]), 2, INK, { op: 0.8 }); G.burnTree(f, h1([-0.02, -0.34]), 2.7, 24, 2.4); G.burn(f, hf([[0.02, 0.14], [-0.08, 0.2], [-0.12, 0.28]]), 1.8, 0.6);
  // singed bristles down the crown
  for (let i = 0; i < 11; i++) { const a = -1.5 - i * 0.16, p = h1([-0.06 + Math.cos(a) * 0.4, -0.08 + Math.sin(a) * 0.45]), d = rot([12 + f.r() * 13, 0], a - 0.5 + R(f, -0.2, 0.2)); f.stroke([p, add(p, mul(d, 0.55)), add(p, add(d, [-2, -2]))], 3.6, INK); if (i % 3 === 0) f.flat(ell(add(p, add(d, [-2, -2])), 1.8, 1.8, 0, 6), HOT.hot); }
  f.bone('ear_n'); { const e = hf([[-0.14, -0.2], [-0.3, -0.34], [-0.52, -0.4], [-0.6, -0.54], [-0.84, -0.58, 1], [-0.68, -0.42], [-0.92, -0.36, 1], [-0.7, -0.26], [-0.86, -0.12, 1], [-0.58, -0.1], [-0.38, 0.0], [-0.22, 0.04], [-0.14, -0.04]]); form(f, e, C, { look: { maxShade: 8, inkHeavy: 3.4 } }, () => { FL(hf([[-0.2, -0.16], [-0.36, -0.26], [-0.6, -0.36], [-0.8, -0.5], [-0.62, -0.3], [-0.8, -0.32], [-0.6, -0.2], [-0.38, -0.08], [-0.22, -0.04]]), '#7a2e14', 0.95); FL(hf([[-0.26, -0.16], [-0.44, -0.26], [-0.66, -0.34], [-0.46, -0.2], [-0.3, -0.1]]), HOT.mid, 0.7); f.stroke(hf([[-0.18, -0.2], [-0.34, -0.32], [-0.56, -0.4], [-0.74, -0.54]]), 3, C.l, { op: 0.9 }); f.stroke(hf([[-0.2, -0.08], [-0.4, -0.16], [-0.62, -0.26]]), 2, C.dd); }); }

  // ================= near arm, elbow down, the fist low on the haft
  F3.limb2(f, SN, EN, WN, [28, 25, 18, 20, 12], C, ['upperarm_n', 'forearm_n'], {}); f.bone('upperarm_n'); G.burnTree(f, [254, 636], 1.0, 24, 2.4); f.bone('forearm_n'); G.burn(f, [[300, 680], [312, 672], [322, 667]], 1.8, 0.7); glowOn([[288, 676], [318, 658], [334, 648], [320, 664]], 0.4);
  f.bone('hand_n'); F3.fist(f, WN, ta, add(WN, mul(norm(sub(EN, WN)), 15)), 27, HP, { view: 'back', r: 6, ww: 0.3 }); G.burn(f, [add(WN, [-12, 7]), add(WN, [-6, 2])], 1.6, 0.6);
  return f;
}
module.exports = { heroes: [{ key: 'fuse_imp', name: 'Fuse Imp', tier: 'small', w: 600, h: 820, flip: true, build: fuseImp }] };
