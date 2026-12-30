// The Billman and his three paths at rest. Heads, trunks, legs, boots and arms are the standing figure's own pieces, set down (kit_restA.from, kit_puppet); sleeves, hands, laps and linen are drawn anew.
'use strict';
const E = require('../engine'), KB = require('../kit'), T2 = require('../worlds/kit_touch2'), R = require('./kit_rest'), A = require('./kit_restA'), U = require('./kit_puppet'), S = require('./kit_soldier'), { split, side } = require('../dirAC');
const { add, sub, mul, lerp, rot, mix, ell, norm, lp, Fig } = E, INK = R.INK, h = 101.3, W = x => x * h;
const std = k => () => require('../worlds/hero_billman').heroes.find(q => q.key === k).build();
const JACK = '#97703c', JACKD = '#6f4f28', LINEN = '#b9ab8c', MAIL = '#5b5e62', STEEL = '#7d838a', STEELD = '#5a5f66', HOSE = '#5c4a38', LEATHER = '#3d2a1c', ASH = '#5e4429', FAR = mix(JACKD, '#000', 0.12);
// the standing figure's joints
const ST = { P: [286, 528], neck: [327, 333.8], SN: [276.5, 351.5], SF: [360.5, 347.5], HN: [263, 528], KN: [199.8, 660.6], AN: [108.9, 762.7], HF: [309, 526], KF: [416.2, 626.4], AF: [404.6, 762.7], HC: [338.5, 262] };
// the bill: a point on its haft s units above the butt, and the angle of the standing haft
const BUTT = [221.4, 620.9], BDIR = [Math.cos(50 * Math.PI / 180), -Math.sin(50 * Math.PI / 180)], onBill = s => add(BUTT, mul(BDIR, s));
// run numbers of each path's standing figure
const RUN = {
  billman: { back: 0, tf: 4, sf: 5, bf: 6, of: 7, gf: 8, pf: 9, tn: 10, sn: 11, bn: 12, on: 13, gn: 14, pn: 15, trunk: 16, neck: 17, collar: 18, belt: 19, head: 20, bill: 21, spaulder: 26 },
  billman_breaker: { hammer: 0, back: 1, tf: 5, sf: 6, bf: 7, of: 8, gf: 9, pf: 10, tn: 11, sn: 12, bn: 13, on: 14, gn: 15, pn: 16, trunk: 17, neck: 18, collar: 19, belt: 20, head: 21, bill: 22, spaulder: 27 },
  billman_hookman: { back: 0, tf: 3, sf: 4, bf: 5, of: 6, gf: 7, pf: 8, tn: 9, sn: 10, bn: 11, on: 12, gn: 13, pn: 14, trunk: 15, neck: 16, collar: 17, belt: 18, rope: 19, grapnel: 20, head: 21, bill: 22 },
  billman_shieldmate: { back: 0, tf: 4, sf: 5, bf: 6, of: 7, gf: 8, pf: 9, tn: 10, sn: 11, bn: 12, on: 13, gn: 14, pn: 15, trunk: 16, neck: 17, collar: 18, belt: 19, buckler: 20, head: 21, bill: 22, spaulder: 27 } };
function joints(f, J, root = {}) {
  f.joint('pelvis', J.P).joint('torso', J.W, 'pelvis').joint('head', J.neck, 'torso');
  for (const s of ['n', 'f']) { const c = s.toUpperCase(); f.joint('upperarm_' + s, J['S' + c], 'torso').joint('forearm_' + s, J['E' + c], 'upperarm_' + s).joint('hand_' + s, J['W' + c], 'forearm_' + s).joint('thigh_' + s, J['H' + c], 'pelvis').joint('shin_' + s, J['K' + c], 'thigh_' + s).joint('foot_' + s, J['A' + c], 'shin_' + s); }
}
// one leg: the standing thigh, shin, boot, set on new joints; ft: how far the foot is turned from flat; kt, kw: thickness
function leg(f, H, x, J, r, ft, o = {}) {
  const c = x.toUpperCase(), i0 = f.out.length, b = '_' + x, H1 = J['H' + c], K = J['K' + c], An = J['A' + c], thigh = () => { U.limbTo(f, H, 'thigh' + b, [r['t' + x]], ST['H' + c], ST['K' + c], H1, K, { k: o.kt || 1 }); f.bone('thigh' + b); T2.thighCloth(f, H1, K, W(0.69), W(0.47), x === 'f' ? mix(HOSE, '#000', 0.15) : HOSE, { seam: false }); }, shin = () => { U.limbTo(f, H, 'shin' + b, [r['s' + x]], ST['K' + c], ST['A' + c], K, An, { k: o.kw || 1 }); };
  const foot = () => { const s = norm(sub(An, K)); U.stamp(H, 'foot' + b, [r['o' + x]], ST['A' + c], An, ft); U.stamp(H, 'shin' + b, [r['b' + x]], ST['A' + c], An, o.shaft ?? ft); void s; };
  if (o.shinFirst) { shin(); foot(); thigh(); } else { thigh(); shin(); foot(); }
  if (o.dark) S.shade(f, i0, o.dark);
  if (o.cop) { f.bone('shin' + b); S.cop(f, H1, K, An, x === 'f' ? STEELD : STEEL, 1.18, x === 'n'); }
}
// the quilted sleeve: stuffed channels running down the arm and round the elbow
const quilt = ({ pu, pv, h: hw, dk, lt }) => { for (const x of [-0.62, -0.18, 0.28, 0.72]) for (const [g, a, b, m, n2] of [[pu, 0.0, 0.94, hw[0], hw[2]], [pv, 0.08, 1.0, hw[3], hw[4]]]) { const a2 = g === pv && x < 0 ? 0.32 : a, b2 = g === pu && x < 0 ? 0.68 : b, l = [0, 0.33, 0.66, 1].map(k => g(a2 + (b2 - a2) * k, x * (m + (n2 - m) * k))); f_.line(l, 2.2, dk, { op: 0.7 }); f_.line(l.map(q => add(q, [-2.6, 0])), 2.4, lt, { op: 0.3 }); } };
let f_ = null;
function sleeve(f, J, x, col, o = {}) { const c = x.toUpperCase(), i0 = f.out.length; f_ = f; T2.setSleeve(f, J['S' + c], J['E' + c], J['W' + c], o.w || [W(0.54), W(0.5), W(0.41), W(0.43), W(0.31)], col, ['upperarm_' + x, 'forearm_' + x], split, side, { tex: 'quilt', full: 0.35, after: quilt }); S.softElbow(f, i0, J['S' + c], J['E' + c], J['W' + c], W(0.41)); f.bone('forearm_' + x); S.cuffOn(f, J['E' + c], J['W' + c], o.cw || 35); if (o.cop) S.cop(f, J['S' + c], J['E' + c], J['W' + c], x === 'f' ? mix(STEELD, '#000', 0.1) : STEEL, 0.98, x === 'n'); }
// the trunk's own frame, as in the standing figure: u across in heads, v from the shoulder line (0) to the hips (1)
const BY = require('../body'), NK = [286 + Math.sin(10 * Math.PI / 180) * 1.85 * h, 528 - Math.cos(10 * Math.PI / 180) * 1.85 * h], SP = BY.spine(NK, add(lerp(NK, ST.P, 0.5), [-5, 0]), ST.P, h), V = (u, v) => SP.at(u, v);
const JP = [[-0.1, 0.37, 0.28], [0.03, 0.84, 0.72], [0.18, 0.8, 0.82], [0.3, 0.74, 0.83], [0.44, 0.6, 0.7], [0.58, 0.52, 0.59], [0.72, 0.51, 0.57], [0.88, 0.6, 0.64], [1.0, 0.66, 0.68]], TRUNK = (() => { const q = JP.map(([v, b, g]) => [v, b + 0.035, g + 0.035]); return [...q.map(([v, b]) => V(-b, v)), ...q.slice().reverse().map(([v, , g]) => V(g, v))]; })();
const poly = q => 'M' + q.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join('L') + 'Z';
function trunk(f, H, body, r) { H.seat(body); const BP = R.where(body); f.bone('torso'); R.clip(f, poly(TRUNK.map(BP)), () => H.put('torso', r.trunk)); }
// a part of one of the standing figure's runs, cut out along q (standing units), set down by seat s
function cut(f, H, bone, run, q, s) { f.bone(bone); R.clip(f, poly(q.map(R.where(s))), () => H.seat(s).put(bone, run)); }
const BELT = [V(-0.585, 0.735), V(-0.4, 0.7), V(0.68, 0.7), V(0.68, 0.845), V(0.735, 0.88), V(0.745, 1.02), V(0.6, 1.095), V(0.49, 1.04), V(0.45, 1.0), V(0.35, 1.0), V(0.325, 0.86), V(-0.42, 0.855), V(-0.6, 0.85)], DAG = (() => { const a = V(-0.52, 0.8), b = add(a, [-34, 0.95 * h]), d = norm(sub(b, a)), n = [-d[1], d[0]], p = (t, w) => add(add(a, mul(d, t)), mul(n, w)); return { at: a, q: [p(-44, 9), p(-8, 12), p(2, 12), p(6, 8.6), p(60, 8), p(104, 7), p(104, -7), p(60, -8), p(6, -8.6), p(2, -12), p(-8, -12), p(-44, -9)] }; })();
// where the wrist lies when a fist holds the bar at C
const wristOf = (f, C, o) => S.glove(f, C, Object.assign({ dry: true }, o)).wrist;
// a hand on the bill: the haft's piece inside it is drawn again between the far and the near side of the hand
function onHaft(f, C, o, seg) { S.glove(f, C, Object.assign({ bar: 0.085, thing: seg }, o)); }

// that piece of the haft: 34 units up and down from C, as wide as the wood and no wider (its cast shadow must not show a cut edge)
const haft = (f, H, bill, r, C, l = 34) => () => { const t = (bill.turn - 50) * Math.PI / 180, u = [Math.cos(t), Math.sin(t)], n = [-u[1] * 8.4, u[0] * 8.4], q = [add(add(C, mul(u, -l)), n), add(add(C, mul(u, l)), n), sub(add(C, mul(u, l)), n), sub(add(C, mul(u, -l)), n)]; R.clip(f, poly(q), () => { const b = f.marks[f.marks.length - 1].bone; H.seat(bill).put(b, r.bill); }); };
// both eyes' lids let down: k how far
function lidDown(f, head, k = 0.55) { const hf = E.frame(ST.HC, 0.04, 96); f.bone('head'); R.lid(f, R.where(head), hf, [[0.052, -0.052], [0.11, -0.086], [0.174, -0.056], [0.112, -0.026]], k, '#8a5a48', 1.3); }

// the skirt's back, cut to its own outline: in the standing figure its mud runs out past the edge, hidden there by the legs
const backPanel = (f, H, body, r) => { const q = [[251, 536], [321, 534], [380, 598], [297, 647], [278, 654], [259, 644], [225, 624]].map(R.where(body)); f.bone('pelvis'); R.clip(f, q, () => H.seat(body).put('pelvis', r.back)); };
// ---- THE BILLMAN: on his feet, as a sentry rests: weight on the near leg, the other foot crossed behind on its toe, both hands folded round the haft, the chin sunk on them
function billman() {
  const f = new Fig(KB.base(1211)), r = RUN.billman, body = { at: ST.P, to: [250, 492], turn: 6 }, H = A.from(f, std('billman'), body), BP = R.where(body), nk = BP(ST.neck), head = { at: ST.neck, to: add(nk, [-43, 15]), turn: 14 };
  const J = { P: [250, 492], W: BP([288.4, 509.5]), neck: nk, SN: BP(ST.SN), SF: BP(ST.SF), HN: BP(ST.HN), HF: BP(ST.HF), KN: [252, 632], AN: [266, 763], KF: [292, 634], AF: [198, 720] };
  const foot = [414, 777], a = 91, up = [Math.cos(a * Math.PI / 180), -Math.sin(a * Math.PI / 180)], B = y => add(foot, mul(up, (foot[1] - y) / -up[1])), bill = { at: onBill(0), to: foot, turn: 50 - a };
  const CF = B(336), CN = B(402), gF = Object.assign({ side: 'L' }, S.grip('L', -82, -a, { back: 180 })), gN = Object.assign({ side: 'R' }, S.grip('R', -20, -a, { back: 0 }));
  J.WF = wristOf(f, CF, Object.assign({ bar: 0.085 }, gF)); J.WN = wristOf(f, CN, Object.assign({ bar: 0.085 }, gN)); J.EF = [394, 446]; J.EN = [272, 424];
  joints(f, J); f.joint('bill', foot, null);
  R.onGround(f, [[212, 232], [246, 326], [406, 422]], 790, { reach: 60 });
  backPanel(f, H, body, r);
  sleeve(f, J, 'f', FAR, { cop: true });
  leg(f, H, 'f', J, r, 40, { dark: 0.22, cop: true }); U.limbTo(f, H, 'thigh_f', [r.pf], ST.HF, ST.KF, J.HF, J.KF);
  leg(f, H, 'n', J, r, 0, { cop: true }); U.limbTo(f, H, 'thigh_n', [r.pn], ST.HN, ST.KN, J.HN, J.KN);
  trunk(f, H, body, r); H.seat({ at: ST.neck, to: add(nk, [-34, 10]), turn: 10 }).put('head', r.neck); H.seat(body).put('torso', r.collar).put('pelvis', r.belt);
  H.seat(bill).put('bill', r.bill);
  const seg = c => haft(f, H, bill, r, c);
  f.bone('hand_f'); onHaft(f, CF, gF, seg(CF));
  H.seat(body).put('torso', r.spaulder);   // its tie lies on the mail, under his chin
  H.seat(head).put('head', r.head); lidDown(f, head, 0.6);
  sleeve(f, J, 'n', JACK, { cop: true }); cut(f, H, 'torso', r.spaulder, COP.map(([x, y]) => [Math.min(x, ST.SN[0] + 38), y]), body);
  f.bone('hand_n'); onHaft(f, CN, gN, seg(CN));
  return f;
}
// the breaker's shoulder plate, and the free run of the hammer's sling before it
const COP = [[-20, -34], [40, -40], [56, -20], [58, 34], [40, 52], [30, 100], [-64, 100], [-57, 10], [-43, -14]].map(q => add(ST.SN, q)), SLING = [[30, -12], [150, -12], [150, 150], [50, 150], [30, 60]].map(q => add(ST.SN, q));
// ---- THE BREAKER: down on the ground, his back against his pack, the bill buckled upright to it. The hammer lies over his knee with its head in his left hand; the thumb goes along its broken teeth
function breaker() {
  const f = new Fig(KB.base(1212)), r = RUN.billman_breaker, body = { at: ST.P, to: [236, 738], turn: -4 }, H = A.from(f, std('billman_breaker'), body), BP = R.where(body), nk = BP(ST.neck), head = { at: ST.neck, to: add(nk, [-4, 12]), turn: 30 };
  const J = { P: [236, 738], W: BP([288.4, 509.5]), neck: nk, SN: BP(ST.SN), SF: BP(ST.SF), HN: [222, 742], HF: [250, 740], KN: [332, 646], AN: [368, 763], KF: [378, 668], AF: [442, 763] };
  J.EN = [214, 660]; J.WN = [286, 627]; J.EF = [352, 634]; J.WF = [424, 604];
  joints(f, J); f.joint('hammer', [424, 586], 'hand_f').joint('bill', [148, 777], null);
  R.onGround(f, [[66, 300], [346, 432], [424, 504]], 790, { reach: 40 });
  // the pack, and the bill standing at its side, held by two straps
  f.bone('root'); R.pack(f, [70, 634, 190, 791], { seat: [150, 60, 4], roll: 34, col: '#66583f', hide: '#46301f', straps: [0.2], rollCol: '#5a4c36' });
  const bill = { at: onBill(0), to: [148, 777], turn: 50 - 98 }; H.seat(bill).put('bill', r.bill); f.bone('root');
  for (const y of [672, 738]) { const x = 148 - (777 - y) * 0.14; f.stroke([[x - 14, y + 5], [x, y + 8], [x + 16, y + 6]], 6, '#0e0a0e', { op: 0.4 }); T2.hideBand(f, [[x - 26, y - 1], [x - 9, y - 3], [x, y - 4], [x + 9, y - 2], [x + 28, y + 1]], 9); f.part([[x + 12, y - 7, 1], [x + 23, y - 6, 1], [x + 23, y + 7, 1], [x + 12, y + 6, 1]], { fill: '#8d8468', shade: 0.45, inkW: 1.3, inkHeavy: 2, cast: false }); f.flat([[x + 15, y - 3.6, 1], [x + 20, y - 3.2, 1], [x + 20, y + 3.8, 1], [x + 15, y + 3.4, 1]], '#24160e'); }
  // far leg, far arm behind the knee
  leg(f, H, 'f', J, r, 0, { dark: 0.2, cop: true }); U.limbTo(f, H, 'thigh_f', [r.pf], ST.HF, ST.KF, J.HF, J.KF);
  sleeve(f, J, 'f', FAR, { cop: false });
  trunk(f, H, body, r); H.seat(body).put('head', r.neck).put('torso', r.collar);
  leg(f, H, 'n', J, r, 0, { cop: true });
  // the linen skirt sat on, fanned round the hip, and the mail over it
  { const d = [DAG.q[0], DAG.q[11]], a0 = lerp(d[0], d[1], 0.5), b0 = lerp(DAG.q[5], DAG.q[6], 0.5), a = [204, 672], b = [152, 782], t = (Math.atan2(b[1] - a[1], b[0] - a[0]) - Math.atan2(b0[1] - a0[1], b0[0] - a0[0])), k = E.len(sub(b, a)) / E.len(sub(b0, a0)), ph = Math.atan2(b0[1] - a0[1], b0[0] - a0[0]), m = p => { const q = rot(sub(p, a0), -ph); return add(a, rot([q[0] * k, q[1]], ph + t)); }; f.bone('pelvis'); R.clip(f, poly(DAG.q.map(m)), () => U.limbTo(f, H, 'pelvis', [r.belt], a0, b0, a, b)); }
  f.bone('pelvis'); S.sheet(f, [[176, 706], [210, 704], [252, 700], [280, 694]], [[164, 780], [196, 790], [246, 790], [286, 768], [312, 716], [316, 654]], LINEN, { n: 9, right: [[292, 668], [304, 652]], folds: [[0.2, 0.16, 0.2, 0.9, 7], [0.5, 0.46, 0.2, 0.85, 8], [0.74, 0.76, 0.25, 0.9, 7]], fray: 14 });
  S.sheet(f, [[178, 690], [214, 692], [252, 690], [290, 684]], [[170, 738], [190, 746], [214, 740], [236, 746], [262, 732], [284, 722], [302, 700]], MAIL, { tex: 'mail', texOp: 0.85, channels: false, mud: false, folds: [[0.35, 0.3, 0.1, 0.9, 5], [0.7, 0.72, 0.1, 0.9, 5]] });
  cut(f, H, 'pelvis', r.belt, BELT, body);
  // the hammer: turned over on its haft (its face toward him), over the near knee, its head in the open left hand
  const MB = [356.9, 578.7], MH = [203.6, 245.1], b1 = [150, 712], h1 = [438, 584], t0 = Math.atan2(MH[1] - MB[1], MH[0] - MB[0]), t1 = Math.atan2(h1[1] - b1[1], h1[0] - b1[0]), k = E.len(sub(h1, b1)) / E.len(sub(MH, MB)), kk = 0.94;
  const mir = p => { const q = rot(sub(p, MH), -t0); return add(h1, rot([q[0] * k, -q[1] * kk], t1)); }, o0 = mir([0, 0]), ex = sub(mir([1, 0]), o0), ey = sub(mir([0, 1]), o0), hammer = b => H.lay(b, r.hammer, [ex[0], ex[1], ey[0], ey[1], o0[0], o0[1]], -((t0 + t1) * 180 / Math.PI) - 253.8);
  f.bone('hand_f'); S.glove(f, J.WF, { side: 'L', dir: -34, pitch: 10, back: 172, flex: [[30, 44, 26], [33, 46, 26], [38, 48, 28], [44, 50, 30]], spread: 4, thumb: { a: 66, t: 36, b1: 14, b2: 16 }, zThing: 0.075, thing: () => { hammer('hand_f'); } });
  cut(f, H, 'torso', r.spaulder, SLING, body);
  H.seat(head).put('head', r.head); lidDown(f, head, 0.5);
  sleeve(f, J, 'n', JACK, { cop: true }); cut(f, H, 'torso', r.spaulder, COP, body);
  f.bone('hand_n'); S.glove(f, J.WN, { side: 'R', dir: 8, pitch: 6, back: 40, flex: [[30, 34, 20], [34, 38, 20], [40, 40, 22], [46, 42, 24]], spread: 5, thumb: { a: 30, t: 40, b1: 14, b2: 14 }, on: [2, 5, 0.5] });
  return f;
}

// ---- THE HOOKMAN: on his heels, the bill in the crook of his arm; the rope is off his shoulder and goes from hand to hand, the grapnel hanging at its end
function hookman() {
  const f = new Fig(KB.base(1213)), r = RUN.billman_hookman, body = { at: ST.P, to: [232, 676], turn: 20 }, H = A.from(f, std('billman_hookman'), body), BP = R.where(body), nk = BP(ST.neck), head = { at: ST.neck, to: add(nk, [-6, 10]), turn: 34 };
  const J = { P: [232, 676], W: BP([288.4, 509.5]), neck: nk, SN: BP(ST.SN), SF: BP(ST.SF), HN: [226, 680], HF: [252, 676], KN: [370, 656], AN: [288, 763], KF: [396, 646], AF: [334, 763] };
  J.EN = [350, 600]; J.EF = [430, 616];
  const CN = [434, 572], CF = [486, 552];
  const HN_ = { side: 'R', dir: 2, pitch: 4, back: 34, flex: [[34, 44, 22], [48, 50, 26], [54, 54, 28], [58, 56, 30]], spread: 4, thumb: { touch: 'index' }, anchor: 'pinch' }, gF = Object.assign({ side: 'L', bar: 0.045 }, S.grip('L', -50, -88, { back: 180 }));
  J.WN = wristOf(f, CN, HN_); J.WF = wristOf(f, CF, gF);
  joints(f, J); f.joint('bill', [268, 777], null).joint('grapnel', [424, 580], 'hand_n');
  R.onGround(f, [[262, 350], [318, 396], [408, 512]], 790, { reach: 70 });
  leg(f, H, 'f', J, r, 0, { dark: 0.2 }); U.limbTo(f, H, 'thigh_f', [r.pf], ST.HF, ST.KF, J.HF, J.KF);
  // the coil, laid down
  f.bone('root'); { const C = [462, 778]; for (let i = 5; i >= 0; i--) { const rx = 44 - (i % 3) * 5, ry = 9.4, c = [C[0] + (i % 2 ? 3 : -2), C[1] - i * 4.2 + 4], l = ell(c, rx, ry, (i % 2 ? 0.03 : -0.04), 22); R.rope(f, [...l, l[0], l[1]], 6.4, i % 2 ? '#b79f70' : '#c4ad7e'); } }
  sleeve(f, J, 'f', mix(JACKD, '#000', 0.2));
  trunk(f, H, body, r); H.seat(body).put('head', r.neck).put('torso', r.collar);
  leg(f, H, 'n', J, r, 0);
  f.bone('pelvis'); S.sheet(f, [[188, 622], [216, 634], [250, 640], [290, 640]], [[172, 700], [190, 738], [222, 753], [264, 742], [304, 724], [338, 684]], LINEN, { n: 9, right: [[316, 636], [336, 646]], folds: [[0.24, 0.2, 0.2, 0.9, 7], [0.5, 0.48, 0.2, 0.9, 8], [0.76, 0.78, 0.3, 0.92, 7]], fray: 14, after: () => { for (const [l, w] of [[[[186, 726], [232, 716], [302, 682]], 9], [[[204, 744], [262, 730], [326, 694]], 9]]) T2.fold(f, l, w, mix(LINEN, '#4a3828', 0.25), { lit: 0.4 }); } });   // drawn toward the knees
  S.sheet(f, [[190, 612], [222, 626], [256, 632], [296, 630]], [[172, 676], [192, 690], [220, 688], [248, 690], [276, 676], [302, 664]], mix(JACK, '#000', 0.22), { n: 7, mud: false, stitch: false });
  cut(f, H, 'pelvis', r.belt, BELT, body); cut(f, H, 'pelvis', r.belt, DAG.q, { at: DAG.at, to: BP(DAG.at), turn: 18 });
  const bill = { at: onBill(0), to: [268, 777], turn: 50 - 88 }; H.seat(bill).put('bill', r.bill);
  H.seat(head).put('head', r.head); lidDown(f, head, 0.5);
  // the rope: from the coil to the left hand, over to the right, and down to the grapnel
  const ropeCol = '#c4ad7e', over = [[485, 576], [486, 552], [487, 530], [478, 517], [464, 524], [448, 552], [434, 572]];
  f.bone('hand_f'); R.rope(f, [[486, 548], [487, 590], [500, 640], [502, 694], [494, 748], [476, 762]], 5.6, ropeCol);
  S.glove(f, CF, Object.assign({ thing: () => R.rope(f, over, 5.6, ropeCol) }, gF));
  f.bone('grapnel'); { const top = [420, 578]; R.rope(f, [[434, 572], [425, 582], [421, 604], [420, 634]], 5.6, ropeCol); const g = V(-0.8, 0.82); cut(f, H, 'grapnel', r.grapnel, [add(g, [-46, 10]), add(g, [46, 10]), add(g, [46, 130]), add(g, [-46, 130])], { at: add(g, [0, 24]), to: [420, 640], turn: 0 }); void top; }
  sleeve(f, J, 'n', mix(JACK, '#000', 0.16));
  for (const [b, a0, a1] of [['upperarm_n', J.SN, J.EN], ['forearm_n', J.EN, lerp(J.EN, J.WN, 0.78)]]) { f.bone(b); const n = Math.round(E.len(sub(a1, a0)) / 7), d = norm(sub(a1, a0)); for (let i = 0; i < n; i++) f.part(ell(add(lerp(a0, a1, (i + 0.5) / n), mul([-d[1], d[0]], 2)), 4.2, 2.6, Math.atan2(d[1], d[0]), 6), { fill: i % 2 ? '#7d838a' : '#5b5e62', shade: 0.4, inkW: 0.8, cast: false }); }   // the chain sewn down the sleeve
  f.bone('hand_n'); S.glove(f, CN, HN_);
  return f;
}

// ---- THE SHIELDMATE: on his right knee, one hand high on the grounded bill; the buckler lies on the raised knee and the sleeve goes round and round on it
function shieldmate() {
  const f = new Fig(KB.base(1214)), r = RUN.billman_shieldmate, body = { at: ST.P, to: [240, 618], turn: 8 }, H = A.from(f, std('billman_shieldmate'), body), BP = R.where(body), nk = BP(ST.neck), head = { at: ST.neck, to: add(nk, [-6, 12]), turn: 30 };
  const J = { P: [240, 618], W: BP([288.4, 509.5]), neck: nk, SN: BP(ST.SN), SF: BP(ST.SF), HN: [218, 620], HF: [262, 616], KN: [248, 764], AN: [122, 730], KF: [402, 628], AF: [404, 763] };
  const bill = { at: onBill(0), to: [486, 777], turn: 50 - 92 }, CF = [486 - (777 - 462) * 0.035, 462], gF = Object.assign({ side: 'L' }, S.grip('L', -48, -92, { back: 180 }));
  J.EF = [404, 548]; J.WF = wristOf(f, CF, Object.assign({ bar: 0.085 }, gF)); J.EN = [288, 552]; J.WN = [382, 566];
  joints(f, J); f.joint('bill', [486, 777], null).joint('buckler', [404, 604], null);
  R.onGround(f, [[80, 160], [216, 284], [384, 468], [478, 494]], 790, { reach: 50 });
  backPanel(f, H, body, r);
  sleeve(f, J, 'f', FAR, { cop: true });
  leg(f, H, 'f', J, r, 0, { dark: 0.16, cop: true }); U.limbTo(f, H, 'thigh_f', [r.pf], ST.HF, ST.KF, J.HF, J.KF);
  leg(f, H, 'n', J, r, 112, { shinFirst: true, cop: true }); U.limbTo(f, H, 'thigh_n', [r.pn], ST.HN, ST.KN, J.HN, J.KN);
  trunk(f, H, body, r); H.seat(body).put('head', r.neck).put('torso', r.collar).put('pelvis', r.belt);
  H.seat(bill).put('bill', r.bill); f.bone('hand_f'); onHaft(f, CF, gF, haft(f, H, bill, r, CF));
  // the buckler, on the knee, its face to him and to us
  f.bone('buckler'); { const c = [404, 594], a = -0.3, rx = 60, ry = 42; U.soft(f, ell([400, 612], 52, 24, a, 16), 0.5, 4); f.part(ell(add(c, [3, 6]), rx, ry, a, 26), { fill: '#3c4046', shade: 0.5 }); f.part(ell(c, rx, ry, a, 26), { fill: STEELD, shade: 0.5, k: 0.9, cast: false }); f.part(ell(add(c, [1, 0]), rx * 0.88, ry * 0.86, a, 24), { fill: STEEL, shade: 0.4, k: 0.9, cast: false }); const bo = ell(add(c, [2, -5]), 19, 14, a, 16); f.part(bo, { fill: STEEL, shade: 0.55, k: 0.9 }); f.line(bo.slice(1, 7), 3, '#2b2e33', { op: 0.5 }); f.line(bo.slice(8, 13), 2, '#eef1f2', { op: 0.9 }); f.line(ell(c, rx, ry, a, 26).slice(14, 23), 1.6, '#a9afb5', { op: 0.85 }); for (let i = 0; i < 7; i++) { const g = -0.4 + i * 0.9; f.rivet(add(c, rot([Math.cos(g) * rx * 0.94, Math.sin(g) * ry * 0.93], a)), 1.8, '#a88a4c'); } f.scratches(add(c, [22, 12]), 16, 5); f.scratches(add(c, [-26, 10]), 12, 3); }
  H.seat(head).put('head', r.head); lidDown(f, head, 0.5);
  sleeve(f, J, 'n', JACK, { cop: true }); H.seat(body).put('torso', r.spaulder);
  f.bone('hand_n'); S.glove(f, J.WN, { side: 'R', dir: 20, pitch: -4, back: 22, flex: [[16, 16, 10], [18, 18, 10], [22, 20, 12], [26, 24, 14]], spread: 6, thumb: { a: 40, t: 30, b1: 10, b2: 10 }, on: [3, 6, 0.55] });
  return f;
}
module.exports = { heroes: [
  { key: 'billman', name: 'Billman at rest', w: 600, h: 820, build: billman, standing: std('billman') },
  { key: 'billman__breaker', name: 'Breaker at rest', w: 600, h: 820, build: breaker, standing: std('billman_breaker') },
  { key: 'billman__hookman', name: 'Hookman at rest', w: 600, h: 820, build: hookman, standing: std('billman_hookman') },
  { key: 'billman__shieldmate', name: 'Shieldmate at rest', w: 600, h: 820, build: shieldmate, standing: std('billman_shieldmate') },
] };
