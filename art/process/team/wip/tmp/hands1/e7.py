from ed import *
ed('kit_fist',("module.exports = { grasp,","""// an open hand seen from the palm: hand() of kit_rime2 (palm: true) with a thumb that grows out of its ball instead of a tube laid on the wrist. Same options.
function openPalm(f, W, ang, L, C, o = {}) { return aside(f, () => {
  const part = f.part; let n = 0, cut = -1, H; f.part = function (...a) { if (++n === 6) cut = f.out.length; return part.apply(this, a); }; try { H = Q.hand(f, W, ang, L, C, Object.assign({}, o, { palm: true })); } finally { f.part = part; } if (cut >= 0) f.out.length = cut;
  const sq = Math.abs(o.sq ?? 0.86), [ta, tb] = o.thumb || [-0.75, 0.25], go = (p, l, a) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], t0 = [0.07, -0.045], t1 = go([0.06, -0.08], 0.2, ta), t2 = go(t1, 0.17, ta + tb), t3 = go(t2, 0.12, ta + tb * 2), A = H.F([t0, t1, t2, t3]), k = o.lk || L / 60, sk = Math.sqrt(k), r = [0.112, 0.098, 0.072, 0.054].map(x => x * L * Math.sqrt(sq / 0.86)), q = limb(A, r);
  const d = f.part(q, { fill: C.b, shadow: C.s, light: C.l, shade: 0.2, maxShade: 4 * k, hatch: false, cast: false, inkW: 0, inkHeavy: 0, gritOp: 0.2, k: 0.9 }); relief(f, d, E.bbox(q), [{ p: A, r, h: 1 }, { c: A[2], rx: r[2] * 0.9, ry: r[2] * 0.9, h: r[2] * 0.3, add: true }], [C.h, C.l, C.b, C.s, C.d], { step: Math.max(1.4, L / 100), soft: 4, th: [0.92, 0.73, 0.43, 0.17], hatch: Math.max(5, L / 26), hw: 1.3 * sk, hl: L / 14, noise: 0.03 });
  edges(f, dense(q, 4), p => E.len(sub(p, A[0])) < r[0] * 1.25, 1.2 * sk, 2.4 * sk); const e = norm(sub(A[3], A[2])), m = [-e[1], e[0]]; for (const z of [0, 0.25]) f.line([add(add(A[2], mul(e, z * r[2])), mul(m, -r[2] * 0.7)), add(add(A[2], mul(e, z * r[2] + r[2] * 0.12)), [0, 0]), add(add(A[2], mul(e, z * r[2])), mul(m, r[2] * 0.7))], 0.9 * sk, INK, { op: 0.55 });
  return H; }, () => Q.hand(f, W, ang, L, C, o), Math.round(W[0] * 3 + W[1])); }

module.exports = { openPalm, grasp,"""))
KF="require('./kit_fist')"
s=open(W+'frozen_whaler.js').read()
def openp(k,old,args): ed(k,(old,"(f_, W, t) => "+KF+".openPalm(f, W, "+args+")"))
i=s.index("hand_f: open("); o=s[i+8:s.index(", late",i)]; print(o)
openp('frozen_whaler',o,"-0.24, 92, sk5(t), { relief: {}, lk: 92 / 72, sq: 0.8, curls: [0.1, 0.16, 0.24, 0.36], cdir: 1, spread: 0.12, thumb: [-0.7, 0.25] }")
s=open(W+'deck_hand.js').read(); i=s.index("hand_f: open("); o=s[i+8:s.index(", late",i)]; print(o)
openp('deck_hand',o,"-0.42, 92, sk5(t), { relief: {}, lk: 92 / 72, sq: 0.84, curls: [0.16, 0.2, 0.26, 0.4], cdir: 1, spread: 0.17, thumb: [-0.75, 0.3] }")
ed('ships_surgeon',("M.hand(f, W, 0.16, 170, sk5(t), { relief: {}, palm: true,",KF+".openPalm(f, W, 0.16, 170, sk5(t), { relief: {},"),("for (const g of G) f.flat(F(ell(g.b0, 0.055, 0.045, 0, 8)), '#6a5f84', { op: 0.5 }); ",""))
ed('steam_wraith',("hand(f, WN, -0.2, 88, C, { relief: {}, palm: true, flip: false,",KF+".openPalm(f, WN, -0.2, 88, C, { relief: {}, flip: true,"))
ed('snow_house_builder',("const F = q => q.map(p => add(cN, rot(p, BA))), low","const F = q => q.map(p => add(cN, rot([-p[0], p[1]], BA))), low"))
ed('gravedigger',("require('./kit_poseA').clasp(f, CF, sa + Math.PI, WF, 48, 8, skF, { view: 'tips', part: 'under', wrist: 14 });",KF+".aside(f, () => 0, () => require('./kit_poseA').clasp(f, CF, sa + Math.PI, WF, 48, 8, skF, { view: 'tips', part: 'under', wrist: 14 }));"),
 ("require('./kit_poseA').clasp(f, CF, sa + Math.PI, WF, 48, 8, skF, { view: 'tips', part: 'over' });",KF+".aside(f, () => "+KF+".grasp(f, WF, CF, sa, 45, { h: '#c6cabb', l: skF.l, b: skF.c, s: skF.d, d: skF.dd }, { side: 'r', view: 'palm', el: EF, name: 'digger f' }), () => require('./kit_poseA').clasp(f, CF, sa + Math.PI, WF, 48, 8, skF, { view: 'tips', part: 'over' }));"),
 ("require('./kit_poseA').clasp(f, CN, sa + Math.PI, WN, 54, 8, sk, { wrist: 17 });",KF+".aside(f, () => "+KF+".grasp(f, WN, CN, sa, 49, { h: '#ecedde', l: sk.l, b: sk.c, s: sk.d, d: sk.dd }, { side: 'l', el: EN, wr: 0.31, name: 'digger n' }), () => require('./kit_poseA').clasp(f, CN, sa + Math.PI, WN, 54, 8, sk, { wrist: 17 }));"))
ed('the_swollen',("CF = [452, 534];","CF = [448, 536];"),
 ("F2.grip(f, CF, 1.17 + Math.PI, WF, 34, B.SK(f, skF), { wrist: 14, nail: '#565f4a' });",KF+".aside(f, () => "+KF+".grasp(f, WF, CF, 1.17, 38, { h: '#c4cab2', l: skF.l, b: skF.c, s: skF.d, d: skF.dd }, { side: 'r', view: 'palm', el: EF, lo: 0.15, near: 0.45, wr: 0.34, nails: '#565f4a', name: 'swollen f' }), () => F2.grip(f, CF, 1.17 + Math.PI, WF, 34, B.SK(f, skF), { wrist: 14, nail: '#565f4a' }));"),
 ("F3.hand(f, WN, a, 98, sk, { view: 'back', fl: 1, spread: 0.2, curls: [0.3, 0.34, 0.38, 0.46], cdir: -1, fat: 1.12, sq: 0.95, thumb: [-0.7, 0.3], nailC: '#59624c' });",KF+".aside(f, () => require('./kit_rime2').hand(f, WN, a, 98, { h: '#eef0dc', l: sk.l, b: sk.c, s: sk.d, d: sk.dd }, { relief: {}, lk: 1.2, spread: 0.14, curls: [0.3, 0.34, 0.38, 0.46], cdir: 1, sq: 1.02, thumb: [-0.62, 0.3], nails: '#59624c' }), () => F3.hand(f, WN, a, 98, sk, { view: 'back', fl: 1, spread: 0.2, curls: [0.3, 0.34, 0.38, 0.46], cdir: -1, fat: 1.12, sq: 0.95, thumb: [-0.7, 0.3], nailC: '#59624c' }));"))
ed('ephemeris_clerk',("const a = [408, 388], b = [470, 246],","const a = [434, 380], b = [496, 238],"),
 ("fist(f, WN, [414, 356], -0.35, 33, SK, {",KF+".aside(f, () => penHand(f, SK), () => fist(f, WN, [414, 356], -0.35, 33, SK, {"),
 ("[-0.5, 0.12]]), '#1a1a24', { op: 0.55 }); } });","[-0.5, 0.12]]), '#1a1a24', { op: 0.55 }); } }));"))
s=open(W+'ephemeris_clerk.js').read()
s=s.replace("module.exports = {","""// his near hand with the quill, seen from the little finger's side: the heel on the slope, two fingers curled under, middle and forefinger down to the pen, the thumb behind it (2026-12-24)
function penHand(f, C) {
  const V2 = require('./kit_rime2'), KF = require('./kit_fist'), T5 = [C.h, C.l, C.b, C.s, C.d], lk = x => Object.assign({ fill: C.b, shadow: C.s, light: C.l, shade: 0.2, maxShade: 4, hatch: false, cast: false, inkW: 1.2, inkHeavy: 2.4, gritOp: 0.2, k: 0.9 }, x), rl = (d, q, m) => V2.relief(f, d, V2.E.bbox(q), m, T5, { step: 1.3, soft: 2, th: [0.92, 0.73, 0.43, 0.17], hatch: 5, hw: 1.1, hl: 6, noise: 0.03 });
  const fin = (A, r, nail) => { const q = KF.limb(A, r), d = f.part(q, lk()); rl(d, q, [{ p: A, r, h: 1 }, { c: A[1], rx: r[1] * 0.8, ry: r[1] * 0.8, h: 1.6, add: true }]); if (nail) f.part(nail, lk({ fill: '#d9d6c8', inkW: 0.7, inkHeavy: 1, maxShade: 1 })); };
  fin([[418, 366], [428, 372], [437, 373]], [5.4, 4.8, 3.6]);   // the thumb's end, past the pen
  { const a = [438, 372], b = [446, 353]; f.line([a, b], 3, INK); f.line([a, b], 1.5, '#d8ceb0'); }
  fin([[424, 347], [444, 351], [440, 371]], [5.4, 5, 3.7]); fin([[421, 350], [438, 356], [433, 375]], [5.6, 5.2, 3.8]); fin([[416, 355], [431, 363], [422, 376]], [5.4, 5, 4]); fin([[410, 361], [423, 370], [412, 380]], [5, 4.6, 3.8]);
  const W = [398, 372], q = [[389, 364], [396, 358], [408, 347], [418, 341], [426, 340], [430, 346], [428, 352], [425, 356], [422, 360], [418, 364], [416, 369], [411, 377], [404, 383], [396, 382]], d = f.part(q, lk({ inkW: 0, inkHeavy: 0 })); rl(d, q, [{ p: [W, [408, 362], [420, 352]], r: [10, 13, 9], h: 0.7 }, ...[[426, 346], [422, 351], [418, 357], [412, 364]].map(c => ({ c, rx: 4.6, ry: 4.4, h: 4, add: true })), ...[[[402, 364], [424, 347]], [[402, 368], [419, 353]], [[402, 372], [413, 361]]].map(p => ({ p, r: [1.3, 1.5], h: 0.8, add: true }))]);
  f.flat([[412, 350], [420, 345], [424, 350], [416, 356]], '#1a1a24', { op: 0.4 }); V2.edges(f, V2.dense(q, 4), p => p[0] < 399, 1.2, 2.4);
}
module.exports = {""",1); open(W+'ephemeris_clerk.js','w').write(s)
