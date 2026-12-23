// World VI, the Wrecker, redrawn (2026-12-23, art/process/GRADING.md). "It lights a lamp on the cliff and waits for the ships to come in."
// Creeping down the cliff path: front knee deep over its boot, back leg long behind, back bowed, the lamp put out ahead of him at the
// height of his eyes and the club laid back over the far shoulder, ready. He is lit by his own false light, from in front.
// Sides (facing right, back half turned to us): near arm carries the lamp, its sleeve shoved up; a strike came down the lamp's iron
// and up that arm, and its fern is burnt into him from wrist to elbow. The far arm is swung out and back: of it we see the forearm
// and the fist beyond his nape. Club: a stolen capstan bar, sawn off, ship's nails driven through its head.
// Dress: a fisherman's gansey (cables on breast and upper sleeve, ribbed hem), darned; sea boots with the tops turned down; a rope for a
// belt; and what he has had off the drowned: a captain's glass, one silver-buckled shoe that did not fit.
'use strict';
const A = require('./kit_coastA');
const { E, INK, C, T, sk5, dim, tint, cap, egg, folds, solid, clipDraw, sailor, knitcap, beard, fern, spark, lantern, half, share } = A;
const { add, sub, mul, lerp, rot, mix, ell, norm, frame, Fig } = E;
function wrecker() {
  const f = new Fig(A.base(604, 820, { inkW: 1.8, inkHeavy: 4.2, shadowTint: '#222833', mud: '#2a2c2a' }));
  const J = { P: [226, 560], TT: [244, 524], N: [348, 398], SN: [304, 410], SF: [382, 416], EN: [392, 492], WN: [484, 408], EF: [338, 398], WF: [262, 316], HN: [232, 566], KN: [356, 620], AN: [322, 748], HF: [252, 568], KF: [286, 690], AF: [176, 710] };
  f.joint('lantern', J.WN, 'hand_n').joint('cudgel', J.WF, 'hand_f'); f.bone('root'); A.footing(f, [236, 784], 170, { ry: 8, chips: 0 });
  const grip = add(J.WN, [20, 6]), cA = -2.66, cF = frame(add(J.WF, [-3, -17]), cA, 1);
  const club = () => { f.bone('cudgel');
    solid(f, [cap(cF([[-46, 0], [40, 1], [130, 3], [212, 2]]), [11, 13, 19, 23], 1), egg(cF([[204, 3]])[0], 22, 24, 0, 21), ...folds([[cF([[20, 5], [90, 8], [190, 14]]), 2.4, 0.9], [cF([[60, -5], [120, -7], [205, -9]]), 2.2, 0.9], [cF([[120, 3], [160, 0], [214, 4]]), 2.4, 0.9]], f.L)], T.oak.map(c => mix(c, '#4a2f1e', 0.25)), { step: 2.6, pen: 1.1, soft: 8, hatch: 9, after: () => {
      for (let i = 0; i < 26; i++) { const x = -40 + f.r() * 250, y = (f.r() - 0.5) * 30; f.stroke(cF([[x, y], [x + 24, y + 2], [x + 56, y]]), 1.6, i % 3 ? C.oak[4] : C.oak[0], { op: 0.5 }); }
      f.flat(cF([[150, -30], [176, -12], [196, -14], [212, 4], [232, 6], [230, -34]]), '#3a1213', { op: 0.75 }); f.flat(cF([[176, 10], [190, 4], [206, 16], [204, 30], [180, 30]]), '#4d1816', { op: 0.6 }); } });
    // the nails: driven right through, points out on every side; some bent
    for (const [x, y, l, b] of [[118, -19, 17, 0], [140, 21, 19, 3], [158, -21, 22, -4], [172, 25, 20, 0], [188, -24, 20, 5], [206, 24, 17, -3], [221, -12, 22, 2], [226, 9, 20, 0]]) { const s = Math.sign(y), p = cF([[x, y * 0.82], [x + b * 0.4 + (x > 215 ? l * 0.7 : 0), y + s * l * (x > 215 ? 0.3 : 0.6)], [x + b + (x > 215 ? l * 1.3 : 0), y + s * l * (x > 215 ? 0.5 : 1)]]); f.stroke(p, 8.4, INK, { taper: 'start' }); f.stroke(p, 5, T.iron[2], { taper: 'start' }); f.line([lerp(p[0], p[1], 0.2), lerp(p[1], p[2], 0.7)].map(q => add(q, [0.8, -0.8])), 1.3, T.iron[0], { op: 0.9 }); }
    for (const [x, y] of [[130, 4], [150, -6], [168, 7], [186, -5], [198, 9]]) { const c = cF([[x, y]])[0]; f.flat(ell(c, 5.4, 4.6, 0.3, 7), T.iron[2], { stroke: INK, sw: 1.8 }); f.flat(ell(add(c, [1.2, -1.3]), 2, 1.5, 0.3, 6), T.iron[0]); f.stroke([add(c, [-2, 4]), add(c, [-3, 12]), add(c, [-2, 18])], 2.6, C.rust[1], { op: 0.7 }); }
    for (let x = -40; x < -8; x += 5.4) f.line(cF([[x, -13], [x + 3, 0], [x, 13]]), 5, INK), f.line(cF([[x, -12], [x + 3, 0], [x, 12]]), 3.2, '#8c7a58'); A.rope(f, [cF([[-40, 0]])[0], add(cF([[-46, 0]])[0], [2, 20]), add(cF([[-30, 0]])[0], [14, 30])], 5, '#8c7a58', { cast: false, fray: true }); };
  // a cable: two strands crossing over each other all the way down, each lobe a small swell with its own shade under it, in a purled channel
  const cable = (p, q, w) => { const d = norm(sub(q, p)), n = [-d[1], d[0]], L = E.len(sub(q, p)), pt = (s, v) => add(add(p, mul(d, s)), mul(n, v * w)); for (const v of [-1.5, 1.5]) f.line([pt(0, v), pt(L / 2, v * 1.04), pt(L, v)], 1.7, C.wool[4], { op: 0.6 }); let i = 0; for (let s = 2; s < L - 8; s += w * 1.05, i++) { const l = [pt(s, -1), pt(s + w * 0.1, -0.3), pt(s + w * 0.8, 0.75), pt(s + w * 1.5, 1), pt(s + w * 1.45, 0.3), pt(s + w * 0.8, -0.65)]; f.flat(l, C.wool[2], { stroke: C.wool[4], sw: 1.5, op: 0.8 }); f.flat([pt(s + w * 0.15, -0.8), pt(s + w * 0.75, -0.45), pt(s + w * 1.35, 0.35), pt(s + w * 0.8, 0.1)], C.wool[1], { op: 0.55 }); } };
  // the wool's own surface: rows of small V stitches following the length of the body or arm
  const knit = (f_, a, b, r) => { const d = norm(sub(b, a)), n = [-d[1], d[0]], L = E.len(sub(b, a)); for (let s = -r * 0.4; s < L + r * 0.5; s += 7.4) for (let v = -r; v < r; v += 6.6) { const p = add(add(a, mul(d, s + 6 * (1 - (v / r) ** 2))), mul(n, v)); f.line([add(p, add(mul(n, -2.5), mul(d, -2))), p, add(p, add(mul(n, 2.5), mul(d, -2)))], 1.15, C.wool[4], { op: 0.42 }); } };
  const R = sailor(f, '', J, { k: 1.12, skin: C.skin, top: C.wool, tr: C.slop, bite: 0, roll: 0.12, hem: 0.2, hemY: -0.1, pat: knit, HC: [404, 356], hA: 0.16, HH: 92, boots: true, elbowIce: false, hemIce: false, weave: 0.16, skipLeg: 'f',
    pre: () => { club(); const t = dim(C.tar, 0.24), sl = dim(C.slop, 0.24); A.bootToe(f, lerp(J.KF, J.AF, 0.2), J.AF, [140, 738], [190, 780], [232, 782], 37, t, ['shin_f', 'foot_f']);
      A.limb(f, [J.HF, J.KF, lerp(J.KF, J.AF, 0.24)], [54, 48, 40, 39, 38], sl, ['thigh_f', 'shin_f'], { cloth: 1.2, step: 3.3, pen: 1.25, root: 1.25, lap: 22 }); top('f'); },
    face: { open: 0, eye: 'narrow', white: '#cfc3a6', iris: '#6c7a7c', gaunt: 0.55, wide: 1.2, brow: 1.7, browCol: '#54463a', nose: [0.01, 0.03], age: 1, relief: { step: 2, hatch: 6 }, over: () => {} },
    hat: [(f_, hF) => { f.flat(hF([[0.42, 0.232], [0.34, 0.236], [0.27, 0.262], [0.4, 0.262]]), '#7d4a42'); f.flat(hF([[0.36, -0.15], [0.35, -0.08], [0.4, 0.0], [0.46, 0.09], [0.475, 0.12], [0.45, 0.1], [0.4, 0.03], [0.345, -0.06]]), A.LAMP.core, { op: 0.4 }); f.flat(hF([[0.3, 0.05], [0.22, 0.08], [0.16, 0.05], [0.24, 0.025]]), A.LAMP.mid, { op: 0.34 }); }, beard(C.hairB, { long: 0.02, ice: false }), knitcap(C.cap, { snow: false, tip: [-0.36, -0.46] })],
    after_torso: U => { cable(U(38, 0.92), U(44, 0.02), 9); cable(U(6, 0.94), U(4, 0.02), 9); cable(U(-28, 0.86), U(-34, 0.02), 9);
      const hem = [U(-70, 0.0), U(-20, -0.03), U(30, -0.03), U(70, 0.0)]; f.stroke(hem, 3, C.wool[4], { op: 0.7 }); for (let x = -64; x < 66; x += 7) f.line([U(x, -0.015), U(x * 0.98, -0.12)], 2.2, C.wool[4], { op: 0.55 });
      const dn = frame(U(-14, 0.36), 0.7, 1), dp = dn([[-19, -14], [2, -18], [20, -11], [18, 12], [-4, 17], [-20, 10]]); f.part(dp, { fill: '#5d5146', shadow: '#2f2a2a', light: '#8d7c66', shade: 0.25, inkW: 1.4, inkHeavy: 2.2, hatch: false, cast: false }); clipDraw(f, dp, () => { for (let i = -20; i < 22; i += 5) { f.line(dn([[i, -20], [i + 1, 20]]), 1.6, '#a08b6c', { op: 0.6 }); f.line(dn([[-22, i], [22, i + 1]]), 1.6, '#2f2a2a', { op: 0.6 }); } }); for (let i = 0; i < 11; i++) { const p = dp[i % 6], q = dp[(i + 1) % 6], m = lerp(p, q, i > 5 ? 0.7 : 0.25), c = dn([[0, 0]])[0], o = norm(sub(m, c)); f.line([add(m, mul(o, -3)), add(m, mul(o, 5))], 2, '#c9b894'); }
      f.flat([U(-90, 0.14), U(-40, 0.08), U(10, 0.12), U(60, 0.06), U(90, 0.1), U(90, -0.3), U(-90, -0.3)], '#1a1f26', { op: 0.34 }); },
    belt: (U) => { f.bone('pelvis'); // the glass, thrust through behind the hip
      { const g = frame(U(-40, 0.02), 1.0, 1); f.part(g([[-52, -9], [-20, -10], [-20, 10], [-52, 9]]), { fill: C.brass[2], shadow: C.brass[4], light: C.brass[0], shade: 0.4, maxShade: 6, inkW: 1.7, inkHeavy: 3.2, hatch: false }); f.part(g([[-20, -12], [40, -13], [40, 13], [-20, 12]]), { fill: C.leather[2], shadow: C.leather[4], light: C.leather[0], shade: 0.4, maxShade: 7, inkW: 1.8, inkHeavy: 3.6, hatch: false }); for (const x of [-52, -22, 36]) { f.line(g([[x, -13], [x + 2, 0], [x, 13]]), 9, INK); f.line(g([[x, -12], [x + 2, 0], [x, 12]]), 5.4, C.brass[1]); f.line(g([[x + 0.5, -9], [x + 1.6, -3]]), 1.8, C.brass[0]); } }
      A.rope(f, [U(-62, 0.0), U(-20, -0.035), U(30, -0.03), U(66, 0.02)], 10, '#8c7a58'); const k = U(18, -0.03); A.rope(f, [add(k, [-8, -4]), add(k, [0, 3]), add(k, [9, 0])], 12, '#8c7a58', { cast: false }); A.rope(f, [add(k, [2, 4]), add(k, [6, 26]), add(k, [0, 52])], 7, '#8c7a58', { fray: true }); A.rope(f, [add(k, [-3, 4]), add(k, [-8, 22]), add(k, [-6, 36])], 7, '#8c7a58', { fray: true });
      // a dead man's shoe, hung by its strap for the buckle's sake
      { const p = add(U(-22, -0.05), [0, 6]), s = add(p, [-4, 34]); f.line([p, lerp(p, s, 0.5), s], 4.4, INK); f.line([p, lerp(p, s, 0.5), s], 2.4, C.leather[1]); const g = frame(s, 1.25, 1); f.part(g([[-6, -12], [4, -13], [10, -8], [26, -10], [46, -11], [58, -4], [57, 5], [40, 8], [6, 9], [-8, 7]]), { fill: C.tar[2], shadow: C.tar[4], light: C.tar[0], shade: 0.4, maxShade: 6, inkW: 1.7, inkHeavy: 3.4, hatch: false }); f.line(g([[-8, 8], [20, 10], [56, 6]]), 3, INK); f.line([...g([[17, -13], [27, -14], [28, -4], [18, -3]]), g([[17, -13]])[0]].map(q => [...q, 1]), 5.4, INK, { straight: true }); f.line([...g([[17, -13], [27, -14], [28, -4], [18, -3]]), g([[17, -13]])[0]].map(q => [...q, 1]), 2.8, '#d6dbdc', { straight: true }); } },
    collar: U => { solid(f, [cap([U(-26, 1.0), U(8, 0.98), U(38, 1.02)], [15, 18, 14], 1)], C.wool, { step: 2.6, pen: 1.1, soft: 8, after: () => { for (let x = -40; x < 52; x += 6) f.line([U(x, 0.86), U(x * 0.95, 1.14)], 2, C.wool[4], { op: 0.5 }); } }); },
    after_leg: s => top(s),
  });
  function top(s) { // the boot tops turned down: a loose collar of leather with its paler lining, sagging to the outside
      const Kk = J['K' + s.toUpperCase()], A2 = J['A' + s.toUpperCase()], d = norm(sub(A2, Kk)), n = [-d[1], d[0]], c = lerp(Kk, A2, 0.26), t = s === 'f' ? dim(C.tar, 0.24) : C.tar, L = tint(s === 'f' ? dim(C.leather, 0.3) : C.leather, '#7d7264', 0.35), q = (x, y) => add(c, add(mul(n, x), mul(d, y))); f.bone('shin_' + s);
      const top = [q(-36, -16), q(-16, -8), q(8, -7), q(36, -20)], bot = [q(42, 14), q(24, 22), q(2, 27), q(-22, 25), q(-41, 17)];
      solid(f, [cap([q(0, -26), q(0, 40)], [38, 46], 0.55), ...folds([[[q(-26, -20), q(-20, 6), q(-28, 30)], 4, 1], [[q(8, -14), q(13, 8), q(5, 34)], 4.4, 1], [[q(28, -20), q(26, 6), q(33, 26)], 3.4, 1]], f.L)], L, { step: 2.6, pen: 1.1, soft: 8, hatch: 8, within: [[...top, ...bot].map(p => [...p, 1])] }); f.stitches([q(-38, 11), q(-20, 19), q(2, 21), q(22, 16), q(39, 8)], L[0], 1.3); f.flat([q(-36, -16), q(-16, -8), q(8, -7), q(36, -20), q(14, -13), q(-14, -14)], '#0d0c10');
  }
  // the lamp hangs plumb from his fist, drawn over the leg it swings before
  f.bone('lantern'); lantern(f, add(grip, [0, 2]), 172, { w: 32, go: 0.42, gr: 1.05 });
  // the arm that carries it: burnt
  f.bone('forearm_n'); const u = Math.atan2(J.EN[1] - J.WN[1], J.EN[0] - J.WN[0]);
  { const n = [Math.sin(u), -Math.cos(u)], w = (t, k) => add(lerp(J.WN, J.EN, t), mul(n, k)), reg = [w(-0.05, -17), w(0.4, -24), w(0.72, -24), w(0.72, 24), w(0.4, 24), w(-0.05, 17)].map(p => [...p, 1]); clipDraw(f, reg, () => { fern(f, w(0.08, 2), u, 92, 2.7, { depth: 2, lop: 0.4 }); fern(f, w(0.0, -6), u + 0.24, 46, 2, { depth: 1, lop: 0.4 }); fern(f, w(0.02, 8), u - 0.2, 52, 2, { depth: 1, lop: 0.4 }); f.flat([w(-0.1, -30), w(0.3, -30), w(0.66, -30), w(0.6, -17), w(0.3, -14), w(-0.1, -8)], A.LAMP.mid, { op: 0.4 }); }); }
  f.bone('hand_n'); A.fist(f, J.WN, grip, 0.1, 47, sk5(C.skin), { lk: 1.12, thumb: false });
  f.bone('hand_f'); A.fist(f, J.WF, add(J.WF, [-3, -17]), cA + Math.PI, 45, sk5(dim(C.skin, 0.16)), { lk: 1.08, thumb: false });
  return A.tidy(f);
}
module.exports = { build: wrecker, heroes: [{ key: 'wrecker', name: 'Wrecker', tier: 'human', w: 720, h: 820, flip: true, build: wrecker }] };
