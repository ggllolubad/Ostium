// World I, the Anchor Brute, redrawn (2026-12-22, to art/process/GRADING.md). "The anchor chain runs through his arm. He has
// stopped noticing." A dock porter, bent for good under the loads he carried: the back is one slope of muscle from the rope at
// his hips to the pad on his shoulders, the head hangs in front of it, the arms hang to the ground. The dead blood has sunk
// where it would: hands, forearms and shins are dark with it, the back is drained white.
//   Sides: facing screen-right, bent forward from the hips, seen from his right, so the near arm hangs across his ribs and the
//   far arm (the chain arm) reaches ahead. The chain goes in under the skin at the wrist, shows through one long tear, comes
//   out at the elbow, goes up behind the far shoulder, over the pad and down his back. The anchor drags on its lower fluke;
//   its stock is square to the arms, as on a real one, so it points at us. Built facing right; same bones as before.
'use strict';
const H5 = require('./kit_hand5');
const K = require('../kit');
const Q = require('./kit_foe2');
const { E, INK, foeBase } = K;
const { add, sub, mul, lerp, rot, mix, ell, frame, Fig, norm } = E;
const { clip, tube, shadeForm, tone, reef, scatter, scab, worm, musselClump, weed, stain, hangFist, grip, head, chain, fold, split, side, unmade } = Q;
const GY = 1070;

// the trunk was plotted on a lower back: U lifts it to his full height (the canvas gives a 1.6 man about 1000 px)
const U = p => { const q = [250 + (p[0] - 250) * 1.1, 716 - (716 - p[1]) * 1.2]; return p[2] ? [...q, p[2]] : q; }, UU = l => l.map(U);
function anchorBrute() {
  const f = new Fig(foeBase(114, { shadowTint: '#2a2a38', mud: '#1e2a24', groundY: GY, grimeY: 960 }));
  const SK = tone('#989c8e', { d: '#575a66', l: '#cfd0bd', dd: '#2b2c3c' }), FR = tone('#7e827c', { d: '#454856', l: '#adb0a2', dd: '#1f2030' }), LV = '#5a4560', HD = tone('#74727c', { d: '#433f55', l: '#a5a3a8', dd: '#201c30' });
  const look = (c, o = {}) => Object.assign({ fill: c.c, shadow: c.d, light: c.l, shade: 0.12, maxShade: 16, hatch: false, inkW: 1.6, inkHeavy: 3.6, tex: 'mottle114', texOp: 0.18 }, o);
  const iron = '#443b38', rust = '#8a5030';

  const P = [214, 650], T = [226, 610], NK = U([414, 384]), SN = U([318, 424]), EN = [256, 636], WN = [362, 952], SF = U([442, 456]), EF = [522, 592], WF = [558, 800];
  const HN = [192, 706], KN = [206, 862], AN = [140, 1012], HF = [290, 706], KF = [366, 852], AF = [340, 1012], RG = [622, 926];
  f.joint('pelvis', P).joint('torso', T, 'pelvis').joint('head', NK, 'torso');
  f.joint('upperarm_n', SN, 'torso').joint('forearm_n', EN, 'upperarm_n').joint('hand_n', WN, 'forearm_n');
  f.joint('upperarm_f', SF, 'torso').joint('forearm_f', EF, 'upperarm_f').joint('hand_f', WF, 'forearm_f');
  f.joint('chain', WF, 'forearm_f').joint('anchor', RG, 'chain').joint('chain_tail', EF, 'forearm_f').joint('chain_back', U([96, 512]), 'torso');
  f.joint('thigh_n', HN, 'pelvis').joint('shin_n', KN, 'thigh_n').joint('foot_n', AN, 'shin_n');
  f.joint('thigh_f', HF, 'pelvis').joint('shin_f', KF, 'thigh_f').joint('foot_f', AF, 'shin_f');
  const vein = (p, w = 4) => { f.stroke(p.map(q => add(q, [1.4, 1.6])), w, '#3c3f62', { op: 0.5 }); f.stroke(p, w * 0.7, '#6d7498', { op: 0.65 }); };

  f.flat(ell([330, 1066], 300, 23, 0, 26), '#24343a', { op: 0.5 }); f.line(ell([330, 1066], 230, 14, 0, 20).slice(11, 18), 1.4, '#7c9aa4', { op: 0.4 });

  f.flat([[600, 1064], [700, 1056], [800, 1060], [880, 1066], [800, 1074], [640, 1072]], '#10151a', { op: 0.55 }); f.flat(ell([380, 1066], 66, 9, 0, 14), '#0c1216', { op: 0.6 });      // on the ground, not on what is over it
  // ---- the chain where it lies down his back, then the length from the elbow up behind the shoulder
  // the run over the back lies on him and goes with him; only the free end hangs from where it leaves his hip
  f.bone('chain_back'); chain(f, [U([98, 506]), [80, 600], [73, 660], [72, 720], [66, 800]], 15, iron);
  f.bone('torso'); chain(f, UU([[404, 372], [366, 320], [286, 291], [194, 330], [124, 420], [94, 524]]), 15, iron);
  f.bone('upperarm_f'); chain(f, [[506, 566], [484, 500], [458, 420], [430, 350]], 15, iron);

  // ---- legs: canvas breeches rolled under the knee, shins dark with sunk blood, broad bare feet
  const canvas = Q.dye('#5f594a', { d: '#2a281f', l: '#968d72', dd: '#141310' });
  const leg = (H, Kp, A, s, c) => {
    const far = s === 'f', cv = far ? Q.dye('#4a463b', { d: '#201f19', l: '#736c58', dd: '#0f0e0c' }) : canvas;
    const T1 = tube([lerp(H, Kp, 0.9), lerp(Kp, A, 0.3), lerp(Kp, A, 0.66), A], [80, 84, 74, 50], { bp: [[1, 0.5, 0.34, 0.45]] }), cut = norm(sub(A, Kp));
    f.bone('foot_' + s);
    { const X = (u, v) => [A[0] + u, A[1] + v]; // far toes, then the foot: heel, arch, the ball spread by a life of loads
      for (const [u, w, l] of [[70, 24, 40], [58, 24, 48]]) f.part([X(u, 30), X(u + l * 0.7, 30), X(u + l, 40), X(u + l - 2, 56), X(u, 57)], look(c, { fill: c.d, cast: false, inkHeavy: 2 }));
      const d = f.part([X(-6, -14), X(-31, 7), X(-46, 36), X(-42, 56), [...X(-24, 58), 1], X(16, 52), X(52, 58), X(92, 58), [...X(116, 57), 1], X(121, 45), X(108, 34), X(84, 26), X(54, 12), X(34, -6), X(30, -22)], look(c));
      clip(f, d, () => { f.flat([X(-60, -30), X(-12, -30), X(-18, 14), X(-6, 40), X(30, 62), X(-60, 62)], c.d, { op: 0.75 }); f.flat([X(-50, 38), X(10, 48), X(60, 50), X(126, 50), X(126, 64), X(-50, 64)], c.dd, { op: 0.55 }); f.flat([X(14, -20), X(26, 0), X(48, 18), X(76, 30), X(56, 34), X(24, 18), X(4, -8)], c.l, { op: far ? 0.25 : 0.5 }); f.flat([X(-40, -30), X(40, -30), X(60, 24), X(0, 30), X(-40, 20)], LV, { op: 0.3 });
        for (const k of [0, 1, 2]) f.stroke([X(18 + k * 6, -4 + k * 4), X(48 + k * 6, 20 + k * 6), X(82 + k * 4, 38 + k * 5)], 3, c.d, { op: 0.6 }); });
      f.part([X(84, 30), X(108, 33), X(122, 44), X(120, 57), X(94, 58), X(84, 46)], look(c, { cast: false, inkHeavy: 2.2 })); f.flat([X(108, 38), X(119, 43), X(120, 50), X(110, 48)], '#7d7466', { stroke: INK, sw: 1 }); f.line([X(66, 57), X(78, 44), X(84, 34)], 1.6, INK, { op: 0.7 });
    }
    split(f, () => { const d = f.part(T1.poly, look(c)); clip(f, d, () => { shadeForm(f, T1, -1, c, { t0: 0, lOp: far ? 0.25 : 0.5 }); f.flat(T1.band(1.4, 3, -1.2, 1.2), LV, { op: 0.3 }); vein([T1.at(1.1, -0.2), T1.at(1.7, -0.4), T1.at(2.3, -0.1), T1.at(2.8, -0.3)], 4); f.line(T1.run(1.0, 2.9, 0.36 - 0.9), 1.6, c.l, { op: 0.4 }); }); }, [['shin_' + s, side(A, mul(cut, -1), 26)], ['foot_' + s, side(A, cut, 26)]]);
    { const X = (u, v) => [A[0] + u, A[1] + v], e = [T1.at(2.45, 1), T1.at(2.45, -1)].sort((p, q) => p[0] - q[0]), lt = T1.at(2.5, ((v) => v[0] * f.L[0] + v[1] * f.L[1] > 0 ? 1 : -1)(T1.normal(2.5)));
      f.bone('foot_' + s); Q.join(f, [e[0], lerp(e[0], X(-31, 0), 0.6), X(-32, 4), X(-45, 32)], [e[1], lerp(e[1], X(31, -8), 0.6), X(33, -6), X(60, 15)], c, look(c), { lit: Math.abs(lt[0] - e[0][0]) < Math.abs(lt[0] - e[1][0]) ? -1 : 1, bump: [...X(3, 4), 11], tint: LV, lOp: far ? 0.2 : 0.4 }); }
    // the breeches: one leg of canvas over the bent knee, bagged above the roll
    const B = tube([H, Kp, lerp(Kp, A, 0.32)], [156, 112, 92], { bp: [[0, 0.35, 0.12, 0.25], [1, 0.4, 0.1, 0.3]], bq: [[0, 0.94, 0.12, 0.12], [0, 0.4, 0.06, 0.2]] }), kn = norm(sub(A, H));
    split(f, () => { const d = f.part(B.poly, { fill: cv.c, shadow: cv.d, light: cv.l, shade: 0.2, maxShade: 22, tex: 'weave114', texOp: 0.45, inkHeavy: 4, hatch: false });
      clip(f, d, () => { f.flat(B.band(0, 2, 0.3, 1.2), cv.d, { op: 0.6 }); f.flat(B.band(0, 2, 0.7, 1.2), cv.dd, { op: 0.5 }); f.flat(B.band(0.3, 1.1, -0.35, -0.8), cv.l, { op: 0.35 });
        for (const [a, b, m, w] of [[[0.06, 0.5], [0.42, 0.1], [0.8, -0.5], 18], [[0.02, -0.2], [0.3, -0.3], [0.62, -0.7], 14], [[0.94, 0.9], [0.98, 0.1], [0.9, -0.7], 14], [[1.12, 0.9], [1.12, 0], [1.02, -0.9], 13], [[1.2, 0.5], [1.5, 0.3], [1.86, 0.5], 14], [[1.26, -0.3], [1.55, -0.4], [1.9, -0.2], 13]]) fold(f, [B.at(...a), B.at(...b), B.at(...m)], w, cv, { grow: 0.1 }); }); }, [['thigh_' + s, side(Kp, mul(kn, -1), 46)], ['shin_' + s, side(Kp, kn, 46)]]);
    f.bone('shin_' + s); { const R1 = B.run(1.98, 1.98, 0, 1)[0], n = B.normal(1.98), u = [n[1], -n[0]], pt = (x, y) => add(add(R1, mul(n, x)), mul(u, y)); const d = f.part([pt(50, -8), pt(26, -15), pt(0, -12), pt(-28, -16), pt(-50, -10), pt(-53, 7), pt(-30, 15), pt(-6, 12), pt(22, 17), pt(49, 12), pt(54, 2)], { fill: mix(cv.c, '#fff', 0.06), shadow: cv.d, light: cv.l, shade: 0.4, maxShade: 9, tex: 'weave114', texOp: 0.45, inkHeavy: 3, hatch: false }); clip(f, d, () => { for (const x of [-42, -18, 8, 34]) f.stroke([pt(x, -16), pt(x + 6, 0), pt(x - 2, 18)], 4, cv.dd, { op: 0.7 }); }); }
    return B;
  };
  leg(HF, KF, AF, 'f', FR);

  // ---- an arm in one outline: deltoid, biceps over triceps, blunt elbow, the forearm fullest just below it
  const arm = (S, El, W, ws, bones, c, after) => {
    const A = tube([S, El, W], ws, { bp: [[0, 0.16, 0.2, 0.14], [0, 0.62, 0.22, 0.14], [1, 0.0, 0.14, 0.05], [1, 0.24, 0.34, 0.16]], bq: [[0, 0.14, 0.14, 0.14], [0, 0.56, 0.24, 0.15], [1, 0.22, 0.42, 0.15]], steps: 14 });
    { const n = A.S.length, w = ws[0] / 2, d = norm(sub(S, El)), m = A.N[0], cap = []; for (let i = 1; i < 8; i++) { const a = Math.PI * i / 8; cap.push(add(S, add(mul(m, -Math.cos(a) * w), mul(d, Math.sin(a) * w * 0.62)))); } A.poly.push(...cap); }
    const u = norm(sub(W, S));
    split(f, () => { const d = f.part(A.poly, look(c, { inkHeavy: 4 })); clip(f, d, () => {
      shadeForm(f, A, -1, c, { edge: 0.22, lOp: 0.42 }); f.flat(A.band(1.35, 2.05, -1.2, 1.2), LV, { op: 0.26 }); f.flat(A.band(1.7, 2.05, -1.2, 1.2), LV, { op: 0.26 });
      const g = (p, w, op = 0.7) => { f.stroke(p.map(q => A.at(...q)), w, c.d, { op }); f.stroke(p.map(q => A.at(q[0], q[1] - 0.12)), w * 0.5, c.l, { op: op * 0.6 }); };
      f.flat([A.at(0.06, -0.8), A.at(0.0, -0.3), A.at(0.1, 0.24), A.at(0.3, 0.14), A.at(0.4, -0.3), A.at(0.28, -0.72)], c.l, { op: 0.42 });        // the deltoid's face
      g([[0.12, 0.62], [0.34, 0.42], [0.5, 0.02], [0.4, -0.42], [0.24, -0.82]], 9, 0.75);                                                        // and its lower edge, cut in under it
      g([[0.52, 0.06], [0.72, 0.16], [0.92, 0.05]], 8); f.flat([A.at(0.5, -0.24), A.at(0.6, -0.72), A.at(0.8, -0.74), A.at(0.92, -0.4), A.at(0.74, -0.14)], c.l, { op: 0.4 });
      f.stroke([A.at(0.86, 0.5), A.at(0.95, 0.24), A.at(1.03, 0.22), A.at(1.1, 0.5)], 6, c.dd, { op: 0.6 }); f.flat([A.at(0.93, 0.92), A.at(0.95, 0.56), A.at(1.01, 0.46), A.at(1.05, 0.66), A.at(1.04, 0.94)], mix(c.d, c.l, 0.3), { op: 0.75 }); // the elbow's point, a knob of bone at the back
      g([[1.0, -0.16], [1.2, -0.05], [1.5, 0.04], [1.8, -0.06]], 8); g([[1.08, 0.5], [1.3, 0.5], [1.6, 0.34], [1.85, 0.3]], 6, 0.6); f.flat([A.at(1.08, -0.3), A.at(1.22, -0.78), A.at(1.44, -0.74), A.at(1.66, -0.44), A.at(1.4, -0.26)], c.l, { op: 0.42 });
      for (const v of [-0.5, -0.2, 0.12]) f.line([A.at(1.66, v * 0.9), A.at(1.84, v), A.at(2, v * 0.9)], 1.8, c.d, { op: 0.7 });
      f.line([A.at(0.95, -0.95), A.at(1.0, -0.5), A.at(0.98, -0.2)], 2, INK, { op: 0.6 }); f.line([A.at(1.02, -0.9), A.at(1.05, -0.55)], 1.6, INK, { op: 0.5 });
      if (after) after(A, g);
    }); }, [[bones[0], side(El, mul(u, -1), ws[1] * 0.62)], [bones[1], side(El, u, ws[1] * 0.62)]]);
    return A;
  };

  // ---- far arm: the chain arm
  const AFm = arm(SF, EF, WF, [132, 74, 50], ['upperarm_f', 'forearm_f'], FR, A => { vein([A.at(0.5, -0.4), A.at(0.8, -0.3), A.at(1.02, -0.44)], 5); });
  f.bone('forearm_f');
  { const A = AFm; // links lifting the skin on their way through, then the tear where three of them lie bare
    for (const t of [1.1, 1.2, 1.78, 1.88]) { const p = A.at(t, 0), n = A.normal(t); f.flat(ell(add(p, [2, 3]), 17, 13, 1.3, 10), FR.d, { op: 0.75 }); f.flat(ell(p, 14, 10, 1.3, 10), mix(FR.c, '#a86e58', 0.2), { op: 0.9 }); f.flat(ell(add(p, [3, -3]), 7, 4.5, 1.3, 8), FR.l, { op: 0.6 }); }
    const tear = [A.at(1.26, 0.06), A.at(1.32, 0.34), A.at(1.46, 0.42), A.at(1.6, 0.36), [...A.at(1.76, 0.1), 1], A.at(1.62, -0.24), A.at(1.48, -0.32), A.at(1.34, -0.26)];
    f.flat(tear.map(q => { const c = A.at(1.5, 0.04); return add(c, mul(sub(q, c), 1.2)); }), '#5c3a48', { op: 0.75 }); const d = f.part(tear, { fill: '#56242a', shadow: '#1c0a10', light: '#8c4a48', shade: 0.4, maxShade: 9, inkW: 1.8, inkHeavy: 2.6, cast: false, hatch: false });
    clip(f, d, () => { for (const v of [-0.2, 0.0, 0.22]) f.line(A.run(1.28, 1.72, v), 2, '#8a4a48', { op: 0.6 }); chain(f, A.run(1.2, 1.84, 0.03), 12.5, iron); });
    for (const [t, v, s] of [[1.32, 0.36, 1], [1.46, 0.44, 1], [1.6, 0.38, 1], [1.36, -0.3, -1], [1.5, -0.34, -1], [1.64, -0.24, -1]]) f.part([A.at(t - 0.035, v), A.at(t, v - s * 0.13), A.at(t + 0.035, v), A.at(t + 0.01, v + s * 0.1)], look(FR, { cast: false, inkW: 1, inkHeavy: 1.6, shade: 0.4 }));
    stain(f, A.at(1.7, 0.12), 46, '#4a1c22', 7, 6); stain(f, A.at(1.5, 0.44), 40, rust, 5, 2);
    // out at the elbow: the skin has healed round it in a thick lip, and two links stand clear before they go up behind the arm
    const e = A.at(1.05, 0.3), e2 = add(EF, [-6, -52]); f.stroke([add(e, [-20, 8]), add(e, [0, 15]), add(e, [20, 6])], 11, FR.d, { op: 0.8 }); chain(f, [add(e, [4, 14]), add(e, [-2, -14]), add(e, [-10, -44]), add(e, [-22, -74])], 14, iron); f.part([add(e, [-19, 2]), add(e, [-8, 9]), add(e, [8, 9]), add(e, [20, 0]), add(e, [17, 13]), add(e, [0, 20]), add(e, [-17, 14])], look(FR, { fill: '#8d7674', shadow: '#4a3040', cast: false, inkHeavy: 2.4, shade: 0.35 })); for (const x of [-10, 0, 10]) f.line([add(e, [x, 9]), add(e, [x * 1.2, 17])], 1.4, INK, { op: 0.6 }); stain(f, add(e, [-6, 18]), 34, rust, 5, -2); }

  // ---- the trunk
  // (chain, anchor and the hand on it come before the trunk: when he draws the arm in they pass behind his chest, they do not float over it)
  // ---- the anchor, dragged along on its lower fluke
  f.bone('anchor');
  { const D = norm([215, 58]), N = [-D[1], D[0]], A = (u, v) => add(add(RG, mul(D, u)), mul(N, v)), IR = (o = {}) => Object.assign({ fill: iron, shadow: '#17120f', light: '#8b7a6c', shade: 0.28, maxShade: 12, inkW: 1.8, inkHeavy: 4, hatch: false, tex: 'mottle114', texOp: 0.4 }, o);
    // stock, its far half: oak, square to the arms, running away from us
    f.part([A(20, -8), A(38, -8), A(52, -66), [...A(48, -74), 1], [...A(36, -73), 1]], { fill: '#4a3826', shadow: '#1a120c', light: '#86683f', shade: 0.35, maxShade: 6, inkHeavy: 3, hatch: false });
    // arms: one bar bent round the crown, thinning toward the bills, a palm riveted on each
    const armOf = s => tube([A(226, 0), A(214, s * 34), A(190, s * 66), A(158, s * 90), A(138, s * 100)], [44, 38, 30, 22, 8], { curve: true, steps: 6 });
    for (const s of [-1, 1]) { const T1 = armOf(s), d = f.part(T1.poly, IR()); clip(f, d, () => { f.flat(T1.band(0, 4, s > 0 ? -0.1 : 0.1, s > 0 ? -1.2 : 1.2), '#1c1613', { op: 0.55 }); f.flat(T1.band(0.3, 3.6, s > 0 ? 0.3 : -0.3, s > 0 ? 0.75 : -0.75), '#a08f7e', { op: s > 0 ? 0.3 : 0.45 }); for (let i = 0; i < 14; i++) f.flat(ell(T1.at(f.r() * 4, f.r() * 1.8 - 0.9), 2 + f.r() * 5, 1.6 + f.r() * 3, f.r() * 3, 7), i % 2 ? rust : '#120d0b', { op: 0.55 }); });
      const b = A(138, s * 100), pm = [A(196, s * 52), A(172, s * 44), A(140, s * 58), A(124, s * 84), [...A(122, s * 110), 1], A(150, s * 100), A(180, s * 82), A(200, s * 66)], pd = f.part(pm, IR({ fill: '#4e443f' })); clip(f, pd, () => { f.flat([A(200, s * 50), A(170, s * 40), A(130, s * 60), A(130, s * 86), A(160, s * 74), A(196, s * 60)], s > 0 ? '#1c1613' : '#8d7c6e', { op: 0.5 }); f.line([A(192, s * 60), A(156, s * 80), A(126, s * 106)], 2.4, INK, { op: 0.7 }); for (let i = 0; i < 9; i++) f.flat(ell(A(130 + f.r() * 60, s * (50 + f.r() * 50)), 3 + f.r() * 4, 2 + f.r() * 3, f.r() * 3, 7), rust, { op: 0.5 }); }); for (const [u, v] of [[178, 56], [158, 66], [142, 78]]) f.rivet(A(u, s * v), 3, '#6a5c52'); }
    // shank
    const S1 = tube([A(-4, 0), A(120, 0), A(236, 0)], [30, 34, 50]); const sd = f.part([...S1.poly.slice(0, 21), A(246, 16), A(250, 0), A(246, -16), ...S1.poly.slice(21)], IR()); clip(f, sd, () => { f.flat(S1.band(0, 2, 0.2, 1.2), '#1c1613', { op: 0.6 }); f.flat(S1.band(0, 2, -0.35, -0.8), '#a3927f', { op: 0.42 }); f.line(S1.run(0, 2, -0.28), 2, INK, { op: 0.45 }); f.line(S1.run(0, 2, 0.22), 1.8, INK, { op: 0.5 }); for (let i = 0; i < 26; i++) f.flat(ell(S1.at(f.r() * 2, f.r() * 1.8 - 0.9), 2 + f.r() * 6, 1.4 + f.r() * 3, f.r() * 3, 7), ['#7a4428', '#120d0b', '#96603a'][i % 3], { op: 0.5 }); });
    for (const [u, l] of [[70, 22], [130, 24], [176, 22]]) stain(f, A(u, -9), l, rust, 5, -1);
    { const c = [A(206, -20), A(232, -28), A(252, -14), A(254, 12), A(238, 26), A(214, 20)]; scab(f, c, '#7c7668', { amp: 7 }); reef(f, scatter(f, c, 16, 14), 12, p => Math.atan2(p[1] - 960, p[0] - 800)); musselClump(f, A(188, 22), 5, 20, 7, 1.2); }
    weed(f, A(150, -78), 66, 14, -4); weed(f, A(92, 16), 58, 14, 3);
    // stock, near half, coming toward us: iron hoops driven on hot, the end split
    const st = f.part([A(16, -14), A(42, -14), A(30, 74), [...A(26, 88), 1], [...A(-8, 86), 1], A(-6, 70)], { fill: '#58432c', shadow: '#1e150e', light: '#96744a', shade: 0.3, maxShade: 9, inkHeavy: 3.8, hatch: false }); clip(f, st, () => { for (const x of [4, 14, 24, 32]) f.line([A(x + 10, -14), A(x * 0.9, 90)], 1.6, INK, { op: 0.5 }); f.flat([A(30, -14), A(44, -14), A(34, 90), A(18, 90)], '#1e150e', { op: 0.5 }); f.flat([A(18, -14), A(26, -14), A(10, 84), A(-4, 84)], '#a98656', { op: 0.35 }); }); f.flat([A(-8, 85), A(9, 80), A(26, 87), A(10, 93)], '#7f6440', { stroke: INK, sw: 2 }); f.line([A(4, 86), A(12, 70), A(10, 50)], 2.6, INK);
    for (const v of [22, 58]) { const k = v / 88, x0 = 16 - 22 * k, x1 = 42 - 14 * k; f.line([A(x0 - 3, v), A((x0 + x1) / 2, v + 5), A(x1 + 3, v)], 11, INK); f.line([A(x0 - 3, v), A((x0 + x1) / 2, v + 5), A(x1 + 3, v)], 7, '#4e443f'); f.line([A(x0, v - 1), A((x0 + x1) / 2, v + 3)], 1.8, '#a3927f', { op: 0.7 }); }
    { const c = [A(-6, 60), A(10, 66), A(12, 84), A(-6, 84)]; reef(f, scatter(f, c, 6, 11), 10, -2); }
    // ring through the eye of the shank
    const r = ell(A(-14, -2), 28, 21, 0.75, 22), q = r.concat([r[0]]); f.line(q, 14, INK); f.line(q, 9.5, '#4a403b'); f.line(ell(add(A(-14, -2), [1.6, -2]), 28, 21, 0.75, 22).slice(12, 21), 2.4, '#ab9a88', { op: 0.75 }); f.flat([A(-4, -13), A(12, -12), A(12, 12), A(-4, 13), A(-10, 0)], iron, { stroke: INK, sw: 2 }); f.line([A(-2, -8), A(9, -8)], 2.2, '#a3927f', { op: 0.7 });
    f.bone('root'); // what it has ploughed up
    for (const [x, y, s] of [[676, 1064, 8], [694, 1060, 11], [716, 1066, 9], [740, 1064, 7], [650, 1068, 5], [772, 1068, 6]]) f.part([[x - s, y + s * 0.5], [x - s * 0.6, y - s * 0.7], [x + s * 0.4, y - s * 0.9], [x + s, y], [x + s * 0.6, y + s * 0.6]], { fill: '#4c514e', shadow: '#1c2022', light: '#7f8680', shade: 0.4, inkW: 1.3, inkHeavy: 2, cast: false, sharp: true, hatch: false }); }

  // ---- the chain from the wound at his wrist, through the fist, down to the ring
  f.bone('chain'); chain(f, [[564, 812], [580, 866], [596, 900], [608, 924]], 14, iron);
  f.bone('hand_f');
  {
    H5.re(f, () => {
    const g = grip(f, [580, 866], Math.atan2(-60, -20), [555, 790], 72, look(HD, { inkHeavy: 3 }), { back: false, tone: HD, wrist: 29, nail: '#8d8a84', bar: () => chain(f, [[566, 822], [580, 866], [598, 906]], 14, iron) });
    // the wrist: the forearm's skin runs on into the heel of the hand
    const W = [555, 790], v = g.v, u = norm(sub([580, 866], W)), side2 = k => { const a = AFm.at(1.72, k), b = AFm.at(1.72, -k), w = sub(a, b), t = add(W, mul(norm([-u[1], u[0]]), ((-u[1]) * w[0] + u[0] * w[1] > 0 ? 1 : -1) * 28)); return [a, lerp(a, t, 0.6), t, add(t, mul(u, 26))]; };
    const L1 = side2(1), L2 = side2(-1), [bk, fr] = L1[0][0] < L2[0][0] ? [L1, L2] : [L2, L1]; Q.join(f, bk, fr, HD, look(FR, { fill: mix(FR.c, HD.c, 0.6) }), { lit: 1, in: 0.36, out: 0.7, tint: LV, lOp: 0.3 });     }, () => {
    // the wrist: the forearm's skin runs on into the heel of the hand
    const W = [555, 790], u = norm(sub([580, 866], W)), side2 = k => { const a = AFm.at(1.72, k), b = AFm.at(1.72, -k), w = sub(a, b), t = add(W, mul(norm([-u[1], u[0]]), ((-u[1]) * w[0] + u[0] * w[1] > 0 ? 1 : -1) * 28)); return [a, lerp(a, t, 0.6), t, add(t, mul(u, 26))]; };
    const L1 = side2(1), L2 = side2(-1), [bk, fr] = L1[0][0] < L2[0][0] ? [L1, L2] : [L2, L1]; Q.join(f, bk, fr, HD, look(FR, { fill: mix(FR.c, HD.c, 0.6) }), { lit: 1, in: 0.36, out: 0.7, tint: LV, lOp: 0.3 }); 
      // the arm hangs: the four fingers are hooked under the chain's last link, knuckles across the forearm, and the load pulls at them
      const o = { side: 'f', view: 'palm', E: EF, nail: '#8d8a84', wrist: 25, tip: -0.04, reach: 0.9 }, C = [580, 874];
      H5.close(f, C, 0.22, [555, 790], 72, HD, { ...o, part: 'behind' }); chain(f, [[572, 838], [580, 872], [598, 912]], 14, iron); H5.close(f, C, 0.22, [555, 790], 72, HD, { ...o, part: 'over' });
    });
  }

  f.bone('torso');
  const trunk = [[104, 690], [92, 620], [100, 540], [128, 456], [172, 384], [226, 332], [288, 306], [350, 308], [404, 334], [446, 372], [468, 418], [472, 470], [462, 520], [436, 566], [410, 606], [396, 650], [382, 690], [340, 716], [250, 724], [160, 716]];
  { const d = f.part(UU(trunk), look(SK, { shade: 0.1, maxShade: 26, inkHeavy: 4.4 }));
    clip(f, d, () => {
      const c = SK, G = (p, w, op = 0.75) => { p = UU(p); f.stroke(p, w, c.d, { op }); f.stroke(p.map(q => add(q, [w * 0.45, -w * 0.62])), w * 0.6, c.l, { op: op * 0.6 }); };
      // where the round of him turns under: belly, flank, the edge of the back
      f.flat(UU([[86, 640], [104, 560], [132, 520], [150, 590], [176, 640], [230, 668], [300, 664], [350, 620], [386, 566], [424, 520], [452, 470], [500, 460], [480, 560], [400, 740], [90, 740]]), c.d, { op: 0.72 }); f.flat(UU([[86, 690], [150, 664], [240, 696], [320, 690], [376, 640], [420, 580], [480, 540], [410, 740], [90, 740]]), c.dd, { op: 0.5 });
      f.flat(UU([[84, 640], [92, 540], [120, 452], [166, 380], [178, 396], [142, 462], [120, 548], [116, 640]]), c.d, { op: 0.6 });
      // the great muscles of a carrying back: trapezius, the blade sliding under it, the long sheet running down to the hip
      f.flat(UU([[206, 372], [256, 334], [322, 322], [382, 338], [420, 370], [372, 372], [318, 382], [262, 410], [224, 420]]), c.l, { op: 0.42 });
      f.flat(UU([[158, 474], [190, 420], [226, 432], [244, 474], [226, 520], [184, 540], [156, 520]]), c.l, { op: 0.4 });
      f.flat(UU([[142, 566], [184, 566], [232, 548], [258, 566], [240, 612], [196, 640], [150, 622]]), c.l, { op: 0.26 });
      G([[186, 402], [236, 424], [290, 416], [344, 386], [404, 376]], 13); G([[236, 426], [256, 470], [244, 524], [204, 552], [160, 548]], 13); G([[152, 440], [138, 500], [128, 570], [124, 650]], 12, 0.6);
      G([[262, 560], [240, 612], [200, 652], [150, 676]], 12, 0.6);
      for (const [x, y] of [[366, 548], [346, 574], [326, 602]]) G([[x - 34, y - 14], [x, y], [x + 40, y - 22]], 11, 0.65);                       // ribs under the arm
      G([[424, 440], [408, 484], [424, 520]], 12, 0.6); G([[120, 560], [168, 590], [214, 600]], 10, 0.5); G([[112, 612], [160, 632], [200, 634]], 10, 0.5); G([[210, 532], [222, 566], [206, 604]], 9, 0.5); G([[250, 690], [310, 676], [370, 640]], 12, 0.55); G([[200, 700], [280, 700], [360, 676]], 9, 0.5);    // breast; the fold of belly over the rope
      // knuckles of the spine, standing up along the crest
      for (let i = 0; i < 8; i++) { const t = i / 7, p = [[120, 566], [124, 528], [134, 490], [148, 452], [168, 418], [192, 386], [220, 360], [252, 340]].map(U)[i]; f.flat(ell(add(p, [3, 5]), 11, 8, -1.1 + t * 0.6, 9), c.d, { op: 0.75 }); f.flat(ell(add(p, [2, -1]), 8, 5.5, -1.1 + t * 0.6, 9), c.l, { op: 0.75 }); }
      f.flat(UU([[250, 640], [330, 610], [400, 540], [470, 470], [480, 560], [380, 740], [230, 740]]), LV, { op: 0.22 });
      vein(UU([[286, 640], [322, 606], [334, 566], [368, 530]]), 5); vein(UU([[322, 606], [350, 600], [378, 574]]), 4); vein(UU([[176, 596], [214, 584], [232, 552]]), 4);
      // the galls where forty years of ropes ran: hard pale welts across the back
      for (const p of [[[196, 440], [236, 452], [286, 440], [330, 412]], [[204, 460], [244, 470], [292, 458]], [[178, 494], [222, 500], [262, 492]]].map(UU)) { f.stroke(p.map(q => add(q, [0, 3])), 8, c.d, { op: 0.5 }); f.stroke(p, 6, '#c9b7a6', { op: 0.75 }); for (let i = 0; i < 6; i++) { const q = lerp(p[0], p[p.length - 1], (i + 0.5) / 6); f.line([add(q, [-2, -1]), add(q, [2, 6])], 1.1, INK, { op: 0.3 }); } }
      // stretched skin over the belly
      for (let i = 0; i < 9; i++) f.line(UU([[262 + i * 13, 640 - i * 4], [258 + i * 14, 656 - i * 4], [262 + i * 14, 674 - i * 5]]), 1.3, '#dcdccc', { op: 0.35 });
    }); }
  // breeches' seat and the rope that holds them, wound twice; the porter's hook through it, a tally of knots
  f.bone('pelvis');
  { const st = [[92, 676], [150, 694], [240, 704], [330, 700], [390, 680], [392, 730], [372, 790], [330, 812], [288, 792], [250, 776], [214, 800], [160, 806], [112, 780], [94, 730]]; const d = f.part(st, { fill: canvas.c, shadow: canvas.d, light: canvas.l, shade: 0.2, maxShade: 24, tex: 'weave114', texOp: 0.45, inkHeavy: 3.6, hatch: false });
    clip(f, d, () => { f.flat([[84, 670], [136, 690], [130, 760], [160, 820], [84, 820]], canvas.dd, { op: 0.45 }); f.flat([[230, 760], [270, 740], [330, 760], [400, 700], [400, 830], [230, 830]], canvas.d, { op: 0.5 }); for (const [a, b, m, w] of [[[150, 696], [168, 740], [158, 806], 16], [[214, 704], [226, 744], [250, 780], 16], [[290, 706], [276, 744], [254, 778], 16], [[350, 700], [340, 744], [320, 800], 15], [[118, 690], [124, 730], [116, 780], 12]]) fold(f, [a, b, m], w, canvas, { grow: 0.3 }); });
    const rope = (p, w) => { const C = Q.spline(p, 5); f.line(C, w + 4, INK); f.line(C, w, '#85754f'); f.line(C.map(q => add(q, [0.8, -w * 0.28])), w * 0.26, '#c3b07c', { op: 0.75 }); f.line(C.map(q => add(q, [0, w * 0.34])), w * 0.3, '#3a301e', { op: 0.7 }); for (let i = 0; i < C.length - 1; i += 1.6) { const j = Math.floor(i), n = norm(sub(C[j + 1], C[j])), m = [-n[1], n[0]]; f.line([add(add(C[j], mul(m, -w * 0.46)), mul(n, -2)), add(add(C[j], mul(m, w * 0.46)), mul(n, 3))], 1.6, '#2c2418', { op: 0.8 }); } };
    rope([[88, 684], [150, 704], [240, 714], [330, 708], [396, 684]], 15); rope([[90, 700], [152, 720], [240, 730], [330, 724], [394, 700]], 15);
    rope([[300, 716], [306, 742], [298, 772], [304, 800]], 10); rope([[312, 718], [326, 740], [322, 764]], 10); f.part([[288, 706], [306, 698], [324, 706], [326, 726], [308, 736], [290, 728]], { fill: '#85754f', shadow: '#2c2418', light: '#c3b07c', shade: 0.4, maxShade: 8, inkW: 1.6, inkHeavy: 2.8, hatch: false }); f.line([[292, 726], [306, 712], [322, 704]], 2.2, INK, { op: 0.7 }); for (const y of [786, 798]) f.flat(ell([301, y], 7, 5, 0, 8), '#85754f', { stroke: INK, sw: 1.4 });
    // the hook: turned ash, iron tang
    const h = [150, 700]; f.line([add(h, [6, 40]), add(h, [8, 60]), add(h, [22, 78]), add(h, [42, 70]), add(h, [44, 48])], 11, INK); f.line([add(h, [6, 40]), add(h, [8, 60]), add(h, [22, 78]), add(h, [42, 70]), add(h, [44, 48])], 6.6, '#57504c'); f.line([add(h, [8, 60]), add(h, [22, 76]), add(h, [40, 68])], 1.8, '#b5aba0', { op: 0.7 });
    f.part([add(h, [-9, -8]), add(h, [12, -10]), add(h, [15, 12]), add(h, [12, 42]), add(h, [-2, 43]), add(h, [-9, 14])], { fill: '#6b4e34', shadow: '#22160f', light: '#a88458', shade: 0.35, maxShade: 6, inkW: 1.6, inkHeavy: 2.8, hatch: false, tex: 'wood114', texOp: 0.5 }); }
  const BN = leg(HN, KN, AN, 'n', SK);
  f.bone('thigh_n'); { const F = frame(BN.at(0.62, -0.1), 0.16, 1), q = [[-26, -26, 1], [24, -28, 1], [28, 24, 1], [-24, 27, 1]]; const d = f.part(F(q), { fill: '#54606a', shadow: '#20262e', light: '#8896a0', shade: 0.3, maxShade: 8, tex: 'weave114', texOp: 0.5, inkW: 1.4, inkHeavy: 2.2, hatch: false, cast: false }); for (const [x, y, a, b] of [[-20, -27, 0, -8], [-6, -28, 1, -8], [9, -28, 0, -8], [26, -16, 8, 0], [27, 0, 8, 1], [28, 14, 8, 0], [16, 25, 0, 8], [2, 26, 0, 8], [-13, 27, 1, 8], [-25, 14, -8, 0], [-25, 0, -8, 1], [-26, -14, -8, 0]]) f.line(F([[x - a * 0.5, y - b * 0.5], [x + a * 0.6, y + b * 0.6]]), 2, '#b8ab84'); }

  // ---- the head, hung forward and low: a broken-nosed porter, a sacking cap pulled down over it, water in his mouth
  f.bone('head');
  { const nk = UU([[372, 334], [420, 334], [470, 364], [494, 404], [486, 452], [456, 486], [420, 480], [392, 440]]); const d = f.part(nk, look(SK, { inkW: 1.4, inkHeavy: 3 })); clip(f, d, () => { f.flat(UU([[380, 420], [440, 440], [500, 430], [480, 500], [390, 500]]), SK.d, { op: 0.8 }); f.flat(UU([[410, 456], [500, 440], [480, 510], [400, 510]]), SK.dd, { op: 0.55 }); for (const p of [[[392, 356], [430, 384], [456, 430]], [[402, 420], [432, 442], [470, 444]], [[414, 446], [440, 462], [470, 464]]].map(UU)) { f.stroke(p, 9, SK.d, { op: 0.8 }); f.stroke(p.map(q => add(q, [4, -5])), 5, SK.l, { op: 0.5 }); } }); }
  const hF = frame(add(U([490, 424]), [0, 8]), 0.22, 152);
  head(f, hF, SK, { eye: '#d5d8ca', lid: 0.6, mouth: 'slack', gape: 0.045, gaunt: 0.7, old: 0.9, browW: 6, browCol: '#3b3a38', out: { nas: [0.37, -0.06], bridge: [0.46, 0.0], tip: [0.49, 0.12], under: [0.45, 0.17], brow: [0.44, -0.13], chin: [0.41, 0.44], chin2: [0.34, 0.53], jaw: [0.16, 0.56], angle: [-0.12, 0.47], angle2: [-0.2, 0.34], nape: [-0.3, 0.34], dip: [0.385, 0.36], fore: [0.26, -0.42] }, under: (L, S) => { S([[-0.1, 0.36], [0.1, 0.34], [0.24, 0.42], [0.16, 0.56], [-0.1, 0.5]], SK.d, 0.5); L([[-0.02, 0.26], [0.04, 0.38], [0.16, 0.48]], 3, SK.dd, 0.6); L([[0.4, -0.02], [0.43, 0.03], [0.41, 0.07]], 2.2, INK, 0.7); for (let i = 0; i < 90; i++) { const x = -0.12 + f.r() * 0.5, y = 0.3 + f.r() * 0.24; if (y > 0.36 || x < 0.2) f.line(hF([[x, y], [x + 0.008, y + 0.016]]), 1, '#33343c', { op: 0.55 }); } } });
  // the ear, a lump of old gristle
  f.part(hF([[-0.03, -0.1], [-0.1, -0.12], [-0.17, -0.06], [-0.15, 0.0], [-0.18, 0.06], [-0.12, 0.13], [-0.05, 0.12], [-0.03, 0.02]]), look(SK, { fill: '#8e8e92', cast: false, inkW: 1.4, inkHeavy: 2.4, shade: 0.4, maxShade: 6 })); f.line(hF([[-0.06, -0.06], [-0.12, -0.05], [-0.1, 0.0], [-0.13, 0.05], [-0.08, 0.08]]), 2.4, SK.dd, { op: 0.8 });
  { // a strip of sacking bound three times round the skull and knotted at the nape, his cropped crown bare above it
    const wl = Q.dye('#7d7358', { d: '#39332a', l: '#b7ab86', dd: '#1b1714' });
    for (let i = 0; i < 90; i++) { const a = -1.2 - f.r() * 1.9, r = 0.36 + f.r() * 0.13, q = [Math.cos(a) * r - 0.04, Math.sin(a) * r * 1.02 + 0.0]; if (q[1] < -0.3) f.line(hF([q, [q[0] - 0.02, q[1] + 0.012]]), 1.4, i % 3 ? '#33323a' : '#7d7d78', { op: 0.6 }); }
    const tail = (p, l) => { const T1 = tube(p, l, { curve: true, steps: 5 }), d = f.part(T1.poly, { fill: wl.c, shadow: wl.d, light: wl.l, shade: 0.4, maxShade: 6, tex: 'weave114', texOp: 0.5, inkHeavy: 2.8, hatch: false }); clip(f, d, () => fold(f, T1.run(0.1, p.length - 1.1, 0.1), 6, wl, { grow: 0 })); };
    tail(hF([[-0.44, 0.02], [-0.56, 0.12], [-0.6, 0.3], [-0.55, 0.5]]), [16, 22, 20, 12]); tail(hF([[-0.44, 0.0], [-0.5, 0.18], [-0.47, 0.36]]), [14, 20, 12]);
    const B3 = [[[0.4, -0.2], [0.2, -0.27], [-0.08, -0.25], [-0.32, -0.12], [-0.48, 0.05]], [[0.35, -0.3], [0.14, -0.35], [-0.14, -0.32], [-0.36, -0.2], [-0.5, -0.04]], [[0.39, -0.24], [0.16, -0.22], [-0.1, -0.31], [-0.34, -0.3], [-0.5, -0.13]]];
    B3.forEach((p, i) => { const T1 = tube(hF(p), [22, 27, 28, 26, 20].map(v => v * (i === 2 ? 0.8 : 1)), { curve: true, steps: 5 }), d = f.part(T1.poly, { fill: mix(wl.c, '#000', i === 1 ? 0.12 : 0), shadow: wl.d, light: wl.l, shade: 0.34, maxShade: 7, tex: 'weave114', texOp: 0.5, inkHeavy: 2.8, hatch: false }); clip(f, d, () => { fold(f, T1.run(0.2, 2.4, 0.3), 6, wl, { grow: 0 }); fold(f, T1.run(1.8, 3.9, -0.2), 7, wl, { grow: 0 }); f.flat(T1.band(2.6, 4, -1.2, 1.2), wl.d, { op: 0.5 }); }); });
    f.part(hF([[-0.54, -0.1], [-0.44, -0.12], [-0.38, -0.02], [-0.42, 0.08], [-0.53, 0.08], [-0.58, 0.0]]), { fill: wl.c, shadow: wl.d, light: wl.l, shade: 0.4, maxShade: 6, inkHeavy: 2.8, hatch: false }); f.line(hF([[-0.52, 0.04], [-0.47, -0.02], [-0.42, -0.08]]), 2.4, INK, { op: 0.7 }); f.flat(hF([[0.3, -0.33], [0.36, -0.3], [0.37, -0.2], [0.31, -0.2]]), '#4c2a26', { op: 0.5 }); }
  { const m = hF([[0.36, 0.34]])[0]; f.stroke([m, add(m, [3, 20]), add(m, [-1, 44])], 4, '#8fb0bc', { op: 0.6 }); f.flat(ell(add(m, [-1, 54]), 2.4, 4.6, 0, 8), '#a9c8d6', { op: 0.85 }); weed(f, hF([[-0.4, 0.02]])[0], 74, 13, -5); }

  // ---- the pad: bull hide stuffed with straw, laced on over the shoulder, black with use
  f.bone('torso');
  { const hd = Q.dye('#4a3527', { d: '#20150f', l: '#866243', dd: '#0f0908' }), p = UU([[214, 372], [232, 330], [282, 300], [346, 296], [398, 322], [424, 362], [416, 390], [376, 396], [324, 398], [272, 420], [236, 428], [216, 404]]); const d = f.part(p, { fill: hd.c, shadow: hd.d, light: hd.l, shade: 0.22, maxShade: 20, inkHeavy: 4.2, castOp: 0.6 });
    clip(f, d, () => { f.flat(UU([[200, 360], [246, 372], [300, 372], [360, 366], [430, 372], [430, 440], [200, 440]]), hd.d, { op: 0.6 }); f.flat(UU([[252, 330], [296, 312], [350, 310], [388, 330], [340, 340], [284, 350]]), hd.l, { op: 0.45 }); for (const q of [[[262, 312], [272, 352], [262, 412]], [[306, 300], [320, 344], [314, 396]], [[356, 300], [372, 340], [372, 394]]].map(UU)) { f.stroke(q, 12, hd.d, { op: 0.8 }); f.line(q, 2, INK, { op: 0.8 }); f.stroke(q.map(v => add(v, [8, 0])), 6, hd.l, { op: 0.4 }); for (let k = 0; k < 6; k++) { const v = k < 3 ? lerp(q[0], q[1], k / 3) : lerp(q[1], q[2], (k - 3) / 3); f.line([add(v, [-6, 3]), add(v, [6, 7])], 2.2, '#a08c5e', { op: 0.9 }); } } for (let i = 0; i < 26; i++) { const q = U([224 + f.r() * 190, 306 + f.r() * 100]); f.line([q, add(q, [6 + f.r() * 12, (f.r() - 0.5) * 8])], 1.2, i % 2 ? hd.dd : hd.l, { op: 0.5 }); } });
    // straw working out of a burst seam
    for (let i = 0; i < 11; i++) { const a = U([236 + i * 2.4, 416 - i * 0.6]), e = add(a, rot([14 + f.r() * 16, 0], 1.5 + (f.r() - 0.5) * 1.2)); f.line([a, e], 3.2, INK); f.line([a, e], 1.8, i % 2 ? '#b39c5e' : '#8c7a48'); }
    // the lashing: down over the front of the shoulder and away under the arm, dragging the skin with it
    { const l = UU([[404, 366], [410, 410], [398, 460], [366, 506]]); f.stroke(l.map(q => add(q, [9, 4])), 16, SK.d, { op: 0.7 }); f.line(l, 19, INK); f.line(l, 14, hd.c); f.line(l.map(q => add(q, [3.5, -1])), 3, hd.l, { op: 0.7 }); f.line(l.map(q => add(q, [-4, 1])), 4, hd.dd, { op: 0.6 }); } }
  { const c = UU([[108, 480], [140, 414], [174, 376], [206, 380], [214, 420], [186, 446], [170, 486], [144, 520], [112, 520]]); scab(f, c, '#85806f', { amp: 10 }); reef(f, scatter(f, c, 34, 17), 14, p => Math.atan2(p[1] - 520, p[0] - 260)); musselClump(f, U([140, 530]), 6, 18, 12, 1.3); weed(f, U([134, 540]), 74, 15, -5); }
  unmade(f, U([196, 604]), 19, 11, -0.5);

  // ---- near arm, its weight on the knuckles
  f.bone('torso'); f.flat([[262, 400], [360, 380], [330, 480], [306, 560], [296, 640], [330, 700], [250, 712], [180, 660], [176, 600], [214, 520]].map(q => add(q, [-10, 6])), SK.dd, { op: 0.4 });
  const ANm = arm(SN, EN, WN, [166, 86, 62], ['upperarm_n', 'forearm_n'], SK, A => { vein([A.at(0.44, -0.5), A.at(0.7, -0.44), A.at(0.94, -0.56), A.at(1.1, -0.4), A.at(1.4, -0.12), A.at(1.7, -0.3)], 6); vein([A.at(1.1, -0.4), A.at(1.3, -0.56), A.at(1.6, -0.5)], 5);
    // a gaff once went in here: puckered, sewn with twine
    const s = [A.at(0.56, -0.62), A.at(0.62, -0.2), A.at(0.6, 0.22)]; f.stroke(s.map(q => add(q, [0, 4])), 9, SK.d, { op: 0.7 }); f.stroke(s, 6, '#c4aca0', { op: 0.9 }); f.line(s, 1.8, '#4a2428'); for (let i = 0; i < 7; i++) { const q = i < 3 ? lerp(s[0], s[1], (i + 0.5) / 3.5) : lerp(s[1], s[2], (i - 3 + 0.5) / 3.5); f.line([add(q, [-3, -8]), add(q, [2, 8])], 2.2, '#2a2420', { op: 0.85 }); } });
  f.bone('hand_n'); hangFist(f, WN, 1.42, 80, tone('#80828e', { d: '#4a4862', l: '#b7bac0', dd: '#222038' }), { nail: '#8d8a84' });
  for (const [x, y] of [[352, 1046], [374, 1052], [398, 1046]]) f.stroke([[x - 6, y], [x, y + 2], [x + 6, y - 1]], 3.4, '#5a1f24', { op: 0.8 });
  f.bone('forearm_n'); { // tarred cord wound at the wrist against the strain, its end hanging
    for (let i = 0; i < 5; i++) { const t = 1.8 + i * 0.034, b = [1.04, 0.5, 0, -0.5, -1.04].map(v => add(ANm.at(t + 0.012 * (1 - v * v), v), [0, 3 * (1 - v * v)])); f.line(b, 10, INK); f.line(b, 6.6, '#5b4c36'); f.line(b.slice(1).map(q => add(q, [0.6, -1.8])), 1.6, '#a08a5e', { op: 0.65 }); } const e = ANm.at(1.92, 0.5); f.line([e, add(e, [-8, 22]), add(e, [-4, 46])], 6, INK); f.line([e, add(e, [-8, 22]), add(e, [-4, 45])], 3.4, '#5b4c36'); }
  f.bone('upperarm_n'); { const c = [ANm.at(-0.02, 0.9), ANm.at(0.02, 0.2), ANm.at(0.1, 0.0), ANm.at(0.2, 0.3), ANm.at(0.32, 0.7), ANm.at(0.36, 1.08), ANm.at(0.1, 1.1)]; scab(f, c, '#85806f', { amp: 8 }); reef(f, scatter(f, c, 18, 15), 13, p => Math.atan2(p[1] - 470, p[0] - 340)); musselClump(f, ANm.at(0.38, 0.8), 5, 14, 8, 1.2); }
  return f;
}
module.exports = { anchorBrute, heroes: [{ key: 'anchor_brute', name: 'Anchor Brute', tier: 'large', w: K.TIERS.large[0], h: K.TIERS.large[1], flip: true, build: anchorBrute }] };
