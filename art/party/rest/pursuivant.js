// The Pursuivant and his three paths at rest. Heads, trunks, legs, boots, pack-boards, belts and the crossbow are the standing figure's own pieces, set down (kit_restA.from, kit_puppet); sleeves, hands and
// the coats as they lie are drawn anew.
'use strict';
const E = require('../engine'), KB = require('../kit'), T2 = require('../worlds/kit_touch2'), R = require('./kit_rest'), A = require('./kit_restA'), U = require('./kit_puppet'), S = require('./kit_soldier'), { hand } = require('./kit_hands'), { split, side } = require('../dirAC');
const { add, sub, mul, lerp, rot, mix, ell, norm, lp, limb, Fig } = E, INK = R.INK, h = 101.3, W = x => x * h, D = Math.PI / 180;
const std = k => () => require('../worlds/hero_pursuivant').heroes.find(q => q.key === k).build();
const COAT = '#43362b', COATD = '#271f1a', COATL = '#7c6852', GAMB = '#5a554d', ROBE = '#322b28', LEATHER = '#4a3424', LEATHERL = '#6e5138', HOSE = '#4c4844', GOLD = '#8d7843', GOLDD = '#5d5230', STRING = '#cbbd98', GLOVE = '#5a4230';
const ST = { P: [318, 486], neck: [339, 277.8], SN: [293.8, 297], SF: [369.8, 293], HN: [298, 486], KN: [248.9, 635.1], AN: [176.1, 762.7], HF: [338, 484], KF: [408.8, 624.1], AF: [360.1, 762.7], HC: [349.8, 204.5], W: [318.8, 466.3] };
// the crossbow: a point x heads along its tiller, from the butt (0) over the nut (2.65) and the bow (3.4) to the stirrup (4.1)
const CB = [Math.cos(-26 * D), Math.sin(-26 * D)], BT = add(add(ST.P, [W(0.42), -W(0.18)]), mul(CB, -0.8 * h * 0.847)), tl = x => add(BT, mul(CB, x * h * 0.847));
const RUN = {
  pursuivant: { board: 0, back: 1, tf: 4, sf: 5, bf: 6, of: 7, cf: 8, tn: 9, sn: 10, bn: 11, on: 12, trunk: 13, cn: 14, belt: 15, strap: 16, neck: 17, bow: 18, prod: 20, cape: 24, head: 25 },
  pursuivant_inquisitor: { back: 0, tf: 3, sf: 4, bf: 5, of: 6, cf: 7, tn: 8, sn: 9, bn: 10, on: 11, trunk: 12, cn: 13, belt: 14, book: 15, bow: 16, prod: 18, cape: 22, head: 23 },
  pursuivant_pyrewarden: { board: 0, back: 1, tf: 4, sf: 5, bf: 6, of: 7, cf: 8, tn: 9, sn: 10, bn: 11, on: 12, trunk: 13, cn: 14, apron: 15, belt: 16, pot: 17, strap: 18, tail: 19, bow: 20, prod: 22, match: 25, cape: 27, head: 28 } };
RUN.pursuivant_arbalester = RUN.pursuivant;
const poly = q => 'M' + q.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join('L') + 'Z';
const cut = (f, H, bone, run, q, s) => { f.bone(bone); R.clip(f, poly(q.map(R.where(s))), () => H.seat(s).put(bone, run)); };
function joints(f, J) { f.joint('pelvis', J.P).joint('torso', J.W, 'pelvis').joint('head', J.neck, 'torso'); for (const s of ['n', 'f']) { const c = s.toUpperCase(); f.joint('upperarm_' + s, J['S' + c], 'torso').joint('forearm_' + s, J['E' + c], 'upperarm_' + s).joint('hand_' + s, J['W' + c], 'forearm_' + s).joint('thigh_' + s, J['H' + c], 'pelvis').joint('shin_' + s, J['K' + c], 'thigh_' + s).joint('foot_' + s, J['A' + c], 'shin_' + s); } }
function leg(f, H, x, J, r, ft, o = {}) {
  const c = x.toUpperCase(), i0 = f.out.length, b = '_' + x, H1 = J['H' + c], K = J['K' + c], An = J['A' + c], thigh = () => { U.limbTo(f, H, 'thigh' + b, [r['t' + x]], ST['H' + c], ST['K' + c], H1, K, { k: o.kt || 1 }); f.bone('thigh' + b); if (!o.plain) T2.thighCloth(f, H1, K, W(0.6), W(0.42), x === 'f' ? mix(HOSE, '#000', 0.18) : HOSE, { seam: false }); }, shin = () => { U.limbTo(f, H, 'shin' + b, [r['s' + x], r['b' + x]], ST['K' + c], ST['A' + c], K, An, { k: o.kw || 1 }); U.stamp(H, 'foot' + b, [r['o' + x]], ST['A' + c], An, ft); };
  if (o.shinFirst) { shin(); thigh(); } else { thigh(); shin(); } if (o.dark) S.shade(f, i0, o.dark);
}
function sleeve(f, J, x, col, o = {}) {
  const c = x.toUpperCase(), Sx = J['S' + c], Ex = J['E' + c], Wx = J['W' + c], i0 = f.out.length; T2.setSleeve(f, Sx, Ex, Wx, o.w || [W(0.5), W(0.46), W(0.38), W(0.4), W(0.29)], col, ['upperarm_' + x, 'forearm_' + x], split, side, { tex: o.tex || 'mottle', full: o.full ?? 0.3 }); S.softElbow(f, i0, Sx, Ex, Wx, W(0.38)); f.bone('forearm_' + x);
  const b0 = lerp(Ex, Wx, 0.36), b1 = lerp(Ex, Wx, 1.03); f.part(limb(b0, b1, W(0.385), W(0.3), { steps: 4, capA: false, capB: false }), { fill: x === 'f' ? mix(LEATHERL, '#000', 0.16) : LEATHERL, shade: 0.45, tex: 'mottle' + f.o.seed, texOp: 0.5, inkW: 1.3, inkHeavy: 2.6 });
  f.line([lp(b0, b1, 0.04, W(0.04)), lp(b0, b1, 0.96, W(0.04))], 1, INK, { op: 0.6, straight: true }); for (let i = 0; i < 3; i++) f.line([lp(b0, b1, 0.2 + i * 0.28, -W(0.02)), lp(b0, b1, 0.3 + i * 0.28, W(0.1))], 1.2, '#1a120d', { op: 0.9 }); for (const t of [0.03, 0.97]) f.line([lp(b0, b1, t, -W(0.17)), lp(b0, b1, t + 0.02, 0), lp(b0, b1, t, W(0.17))], 1.1, mix(LEATHERL, '#e8c89c', 0.4), { op: 0.6 });
}
const glove = (f, at, o) => S.glove(f, at, Object.assign({ L: 72, skin: GLOVE, plate: false }, o));
// the coat as it lies: leather, wool or felt; folds as in S.sheet
const cloth = (f, top, hem, col, o = {}) => S.sheet(f, top, hem, col, Object.assign({ tex: 'mottle', texOp: 0.45, channels: false, mud: 0.14, spots: 12 }, o, { after: q => { f.line([0, 0.2, 0.4, 0.6, 0.8, 1].map(u => q(u, 0.965)), 1.3, mix(col, '#e8d0a8', 0.4), { op: 0.55 }); if (o.after) o.after(q); } }));
const lidDown = (f, head, k) => { const hf = E.frame(ST.HC, 0.05, 96); f.bone('head'); R.lid(f, R.where(head), hf, [[0.052, -0.052], [0.11, -0.086], [0.174, -0.056], [0.112, -0.026]], k, '#7d5a48', 1.3); };
// the crossbow set down: butt at a, stirrup toward b; the near limb of the bow with it
function crossbow(f, H, r, a, b, bone = 'crossbow') { U.limbTo(f, H, bone, [r.bow], tl(0), tl(4.1), a, b); return () => U.limbTo(f, H, bone, [r.prod], tl(0), tl(4.1), a, b); }

// burnt edges: black in tongues toward the hem, brown where it stops; no two tongues alike
const char = (f, q) => { const n = 17, u = Array.from({ length: n }, (_, i) => i / (n - 1) + (i && i < n - 1 ? (f.r() - 0.5) * 0.04 : 0)); for (const [a, b, c, op] of [[0.7, 0.13, '#4a2f1c', 0.34], [0.8, 0.12, '#140e0b', 0.55], [0.9, 0.07, '#070504', 0.75]]) f.flat([...u.map((t, i) => [...q(t, a - (i % 2 ? b * (0.25 + f.r() * 1.1) : -b * 0.4 * f.r())), i % 2]), ...u.slice().reverse().map(t => add(q(t, 1), [0, 10]))], c, { op }); };
// a burnt hem between the points of l: uneven notches and tongues
const burnt = (f, l) => { const o = [l[0]]; for (let i = 0; i < l.length - 1; i++) { let t = 0; while (t < 1) { t += 0.12 + f.r() * 0.3; if (t >= 0.94) break; const r = f.r(); o.push(r < 0.34 ? [...add(lerp(l[i], l[i + 1], t), [f.r() * 4 - 2, -6 - f.r() * 15]), 1] : add(lerp(l[i], l[i + 1], t), [f.r() * 4 - 2, -f.r() * 5])); } o.push(l[i + 1]); } return o; };
// where a point of the standing crossbow has gone, when its butt lies at a and its stirrup at b
const onBow = (a, b) => p => { const u = sub(tl(4.1), tl(0)), v = sub(b, a), t0 = Math.atan2(u[1], u[0]), t1 = Math.atan2(v[1], v[0]), q = rot(sub(p, tl(0)), -t0); return add(a, rot([q[0] * E.len(v) / E.len(u), q[1]], t1)); };
// the belt, and what hangs from it, each on its own: the quiver with the spanning tool at the right hip, the seals in front. tq, tp: how far they are turned as they lie
const QUIV = [[205, 420], [306, 420], [306, 482], [280, 500], [262, 632], [205, 632]], QUIVA = [[215, 398], [312, 398], [312, 452], [292, 480], [320, 560], [320, 604], [282, 652], [215, 652]], BELT = [[266, 448], [378, 448], [378, 482], [266, 484]], SEAL = [[361, 446], [400, 446], [400, 594], [354, 594], [361, 482]];
function belt(f, H, body, r, o = {}) { const P = R.where(body), q = [278, 462], z = [376, 464]; if (o.lie) { const [a0, b0, a, b] = [[264, 412], [264, 645], ...o.lie], u = sub(b0, a0), v = sub(b, a), t0 = Math.atan2(u[1], u[0]), t1 = Math.atan2(v[1], v[0]), m = p => { const w = rot(sub(p, a0), -t0); return add(a, rot([w[0] * E.len(v) / E.len(u), w[1]], t1)); }; f.bone('pelvis'); R.clip(f, poly((o.arb ? QUIVA : QUIV).map(m)), () => U.limbTo(f, H, 'pelvis', [r.belt], a0, b0, a, b)); } else if (o.back !== false) cut(f, H, 'pelvis', r.belt, o.arb ? QUIVA : QUIV, { at: q, to: add(P(q), o.dq || [0, 0]), turn: o.tq }); return () => { cut(f, H, 'pelvis', r.belt, BELT, body); if (o.tp != null) cut(f, H, 'pelvis', r.belt, SEAL, { at: z, to: P(z), turn: o.tp }); }; }
const hoodBack = (f, H, head, r) => H.seat({ at: ST.neck, to: head.to, turn: head.turn * 0.75 }).put('head', r.neck);

// ---- THE PURSUIVANT: on the ground, his back against the pack-board that he has not unstrapped, ankles crossed, arms folded over the crossbow in his lap, the hat down over his eyes
function pursuivant() {
  const f = new Fig(KB.base(1311)), r = RUN.pursuivant, body = { at: ST.P, to: [236, 738], turn: -9 }, H = A.from(f, std('pursuivant'), body), BP = R.where(body), nk = BP(ST.neck), head = { at: ST.neck, to: add(nk, [-2, 8]), turn: 24 };
  const J = { P: [236, 738], W: BP(ST.W), neck: nk, SN: BP(ST.SN), SF: BP(ST.SF), HN: [224, 744], HF: [250, 740], KN: [354, 662], KF: [386, 688], AN: [482, 738], AF: [466, 762] };
  J.EN = [200, 668]; J.WN = [296, 634]; J.EF = [318, 638]; J.WF = [240, 626];
  joints(f, J); f.joint('crossbow', [268, 690], null);
  R.onGround(f, [[92, 206], [176, 330], [448, 492]], 790, { reach: 46 });
  H.seat({ at: [262, 574], to: [150, 787], turn: -5 }).put('torso', r.board);
  leg(f, H, 'f', J, r, -52, { dark: 0.2 });
  f.bone('pelvis'); cloth(f, [[214, 712], [280, 700], [330, 676]], [[250, 790], [330, 786], [410, 712]], COATD, { folds: [[0.4, 0.5, 0.2, 0.9, 7], [0.7, 0.8, 0.2, 0.9, 7]] });
  leg(f, H, 'n', J, r, -58);
  H.seat(body).put('torso', r.trunk);
  const bl = belt(f, H, body, r, { lie: [[198, 676], [112, 790]], tp: -44 });
  f.bone('thigh_n'); cloth(f, [[176, 690], [214, 692], [258, 690], [296, 680]], [[160, 780], [204, 791], [262, 789], [318, 790], [356, 760], [386, 700], [376, 640]], COAT, { right: [[322, 656], [352, 636]], folds: [[0.16, 0.13, 0.15, 0.92, 9], [0.36, 0.34, 0.2, 0.95, 10], [0.56, 0.58, 0.2, 0.92, 10], [0.76, 0.78, 0.22, 0.9, 9], [0.93, 0.93, 0.3, 0.85, 7]], after: q => { f.flat([q(0.8, 0.25), q(0.95, 0.4), q(0.98, 0.9), q(0.86, 0.75), q(0.76, 0.5)], '#a08868', { op: 0.3 }); T2.fold(f, [[178, 726], [240, 728], [320, 694], [364, 664]], 11, COAT, { lit: 0.4 }); T2.fold(f, [[184, 752], [226, 760], [276, 750]], 8, COAT, { lit: 0.3 }); } });
  bl(); H.seat(body).put('torso', r.strap);
  U.soft(f, [[216, 706], [300, 672], [370, 634], [380, 646], [300, 690], [222, 720]], 0.45, 4);
  const near = crossbow(f, H, r, [206, 690], [486, 566]); near();
  sleeve(f, J, 'n', mix(COAT, '#c8a880', 0.1)); f.bone('forearm_n'); U.soft(f, [[210, 634], [256, 630], [322, 640], [330, 664], [300, 668], [250, 652], [212, 654]], 0.75, 4);   // a dark step between the two forearms
  sleeve(f, J, 'f', mix(COAT, '#000', 0.12));
  f.bone('hand_f'); glove(f, J.WF, { side: 'L', dir: 176, pitch: 12, back: 40, flex: [[12, 18, 12], [14, 20, 12], [18, 24, 14], [24, 28, 16]], spread: 6, thumb: { a: 40, t: 24, b1: 10, b2: 10 }, on: [1, 5, 0.5] });
  f.bone('hand_n'); glove(f, J.WN, { side: 'R', dir: -18, pitch: 10, back: 30, flex: [[20, 30, 18], [22, 32, 18], [26, 34, 20], [32, 38, 22]], spread: 5, thumb: { a: 36, t: 30, b1: 10, b2: 12 }, on: [0, 7, 0.75] });
  hoodBack(f, H, head, r); H.seat(body).put('torso', r.cape); H.seat(head).put('head', r.head); lidDown(f, head, 0.95);
  return f;
}

// ---- THE ARBALESTER: on his great pack-board laid flat, knees drawn up, the crossbow over them; finger and thumb go along the string, feeling for a frayed strand
function arbalester() {
  const f = new Fig(KB.base(1312)), r = RUN.pursuivant_arbalester, body = { at: ST.P, to: [206, 726], turn: 12 }, H = A.from(f, std('pursuivant_arbalester'), body), BP = R.where(body), nk = BP(ST.neck), head = { at: ST.neck, to: add(nk, [-2, 6]), turn: 34 };
  const J = { P: [206, 726], W: BP(ST.W), neck: nk, SN: BP(ST.SN), SF: BP(ST.SF), HN: [198, 730], HF: [222, 726], KN: [318, 632], KF: [356, 646], AN: [348, 760], AF: [412, 763] };
  J.EN = [246, 640]; J.WN = [334, 582]; J.EF = [338, 640]; J.WF = [416, 622];
  const a = [206, 652], b = [510, 578], PN = onBow(a, b)([456, 406]), HN_ = { side: 'R', dir: 12, pitch: 0, back: 36, flex: [[34, 44, 22], [48, 50, 26], [54, 54, 28], [58, 56, 30]], spread: 4, thumb: { touch: 'index' }, anchor: 'pinch' };
  J.WN = glove(f, PN, Object.assign({ dry: true }, HN_)).wrist;
  joints(f, J); f.joint('crossbow', [330, 610], null);
  R.onGround(f, [[38, 350], [328, 408], [392, 474]], 790, { reach: 40 });
  // the board: its inner side up, seen aslant
  f.bone('root'); { const p = [[60, 784], [84, 766], [446, 766], [424, 784]]; f.part([[37, 782, 1], [349, 782, 1], [382, 757, 1], [382, 764, 1], [350, 791, 1], [37, 791, 1]], { fill: '#2a201a', shade: 0.4 }); H.lay('root', r.board, [0.2, -0.155, -0.77, 0, 36 + 0.77 * 608 - 0.2 * 171, 785 + 0.155 * 171], 0); void p; }
  leg(f, H, 'f', J, r, 0, { dark: 0.2 });
  f.bone('thigh_f'); cloth(f, [[226, 700], [262, 690], [290, 672]], [[270, 770], [320, 740], [352, 672]], mix(GAMB, '#000', 0.25), { tex: 'quilt', channels: true, n: 5 });
  leg(f, H, 'n', J, r, 0);
  H.seat(body).put('torso', r.trunk);   cut(f, H, 'torso', r.strap, [[286, 330], [300, 330], [420, 270], [420, 480], [250, 480], [250, 420]], body);   // the bolts across his chest; the board's own strap has gone with the board
  const bl = belt(f, H, body, r, { arb: true, lie: [[176, 694], [48, 770]], tp: -58 });
  f.bone('thigh_n'); S.sheet(f, [[156, 676], [196, 684], [236, 684], [272, 676]], [[140, 762], [178, 774], [226, 772], [270, 752], [312, 706], [326, 648]], GAMB, { n: 10, right: [[290, 640], [316, 616]], folds: [[0.24, 0.2, 0.2, 0.92, 7], [0.55, 0.54, 0.2, 0.9, 8], [0.82, 0.84, 0.25, 0.9, 7]], mud: 0.16, after: () => { for (const [l, w] of [[[[156, 706], [214, 712], [284, 682], [322, 640]], 11], [[[158, 734], [204, 746], [254, 734]], 8]]) T2.fold(f, l, w, mix(GAMB, '#2a2420', 0.2), { lit: 0.4 }); } });
  bl();
  sleeve(f, J, 'f', mix(GAMB, '#000', 0.2), { tex: 'quilt' });
  U.soft(f, [[290, 624], [340, 610], [380, 612], [360, 630], [300, 640]], 0.5, 4); const near = crossbow(f, H, r, a, b);
  { const c = onBow(a, b)(tl(2.55)); f.bone('hand_f'); glove(f, J.WF, { side: 'L', dir: -48, pitch: 24, back: 172, flex: [[40, 60, 30], [42, 62, 32], [46, 62, 34], [52, 60, 36]], spread: 4, thumb: { a: 50, t: 30, b1: 10, b2: 10 }, zThing: -0.02, thing: () => crossbow(f, H, r, a, b, 'hand_f') }); void c; }
  near();
  sleeve(f, J, 'n', GAMB, { tex: 'quilt' });
  f.bone('hand_n'); glove(f, PN, HN_);
  hoodBack(f, H, head, r); H.seat(body).put('torso', r.cape); H.seat(head).put('head', r.head); lidDown(f, head, 0.5);
  return f;
}

// ---- THE INQUISITOR: bolt upright on a black pack, knees together, the robe closed over them to the shoes; he reads in the small book from his belt, its leather tail still knotted there
function inquisitor() {
  const f = new Fig(KB.base(1313)), r = RUN.pursuivant_inquisitor, body = { at: ST.P, to: [238, 648], turn: 0 }, H = A.from(f, std('pursuivant_inquisitor'), body), BP = R.where(body), nk = BP(ST.neck), head = { at: ST.neck, to: add(nk, [0, 2]), turn: 17 };
  const J = { P: [238, 648], W: BP(ST.W), neck: nk, SN: BP(ST.SN), SF: BP(ST.SF), HN: [224, 652], HF: [252, 660], KN: [376, 636], KF: [390, 644], AN: [376, 763], AF: [404, 760] };
  J.EN = [262, 556]; J.WN = [340, 520]; J.EF = [316, 568]; J.WF = [398, 562];
  const CF = E.frame([398, 520], 0.42, 1)([[30, 10]])[0], HF_ = Object.assign({ side: 'L', L: 68, bar: 0.03, thumb: { a: 60, t: 6, b1: 4, b2: 4 } }, S.grip('L', 2, -66, { back: 180, max: 40 })); J.WF = glove(f, CF, Object.assign({ dry: true }, HF_)).wrist; J.EF = [318, 566];
  const PL = E.frame([398, 520], 0.42, 1)([[-37, -52]])[0], HN_ = { side: 'R', dir: -20, pitch: 6, back: 30, flex: [[34, 40, 20], [44, 46, 24], [50, 50, 26], [54, 52, 28]], spread: 4, thumb: { touch: 'index' }, anchor: 'pinch' }; J.WN = glove(f, PL, Object.assign({ dry: true }, HN_)).wrist;
  joints(f, J); f.joint('crossbow', [112, 786], null);
  R.onGround(f, [[102, 122], [130, 322], [346, 470]], 790, { reach: 44 });
  crossbow(f, H, r, [112, 787], [176, 448])();
  leg(f, H, 'f', J, r, 0, { dark: 0.2, plain: true }); leg(f, H, 'n', J, r, 0, { plain: true });
  f.bone('root'); R.pack(f, [134, 674, 318, 791], { seat: [226, 66, 10], roll: 30, col: '#3a3430', hide: '#241c18', rollCol: '#35302c', straps: [0.26, 0.76] });
  H.seat(body).put('torso', r.trunk); const bl = belt(f, H, body, r, { tq: 30, tp: -58 });
  f.bone('pelvis'); cloth(f, [[178, 620], [216, 626], [262, 622], [304, 608]], [[142, 712], [178, 730], [222, 738], [262, 762], [306, 784], [350, 776], [394, 784], [430, 774], [424, 710], [429, 664]], ROBE, { right: [[346, 601], [378, 602], [404, 612], [421, 634]], left: [[150, 676]], mud: 0.1, folds: [[0.1, 0.08, 0.25, 0.92, 9], [0.22, 0.2, 0.3, 0.95, 10]], after: () => { f.flat([[268, 636], [300, 618], [350, 608], [396, 610], [410, 622], [402, 640], [350, 634], [300, 648], [272, 660]], '#7a6a5e', { op: 0.45 }); f.flat([[398, 640], [412, 624], [430, 640], [432, 780], [404, 784], [398, 710]], '#0c0908', { op: 0.34 }); for (const [l, w] of [[[[396, 642], [386, 690], [392, 780]], 11], [[[380, 640], [356, 700], [352, 776]], 10], [[[352, 640], [326, 706], [314, 780]], 11], [[[318, 648], [290, 706], [272, 762]], 11], [[[284, 660], [258, 706], [236, 738]], 10], [[[414, 640], [416, 700], [412, 774]], 7]]) T2.fold(f, l, w, ROBE); f.flat([[150, 690], [220, 716], [300, 756], [300, 800], [130, 760]], '#0c0908', { op: 0.2 }); } });
  bl();
  sleeve(f, J, 'f', mix(ROBE, '#000', 0.2)); 
  const drawBook = () => {
  // the book, open, its covers to us: board, spine, board, the leaves above them; the left hand holds it from below by the spine, the right turns the leaf
  { const F = E.frame([398, 520], 0.42, 1), black = '#1d1815', pg = '#cfc3a2', brass = '#8d7843';
    const tail = [BP([286, 470]), [250, 640], [300, 628], [352, 596], F([[0, 36]])[0]]; f.line(R.spline(tail, 6), 8, INK); f.line(R.spline(tail, 6), 5.4, '#5a4636'); f.line(R.spline(tail, 6).map(q => add(q, [-0.6, -1.6])), 1.3, '#8a6e54', { op: 0.7 });
    f.part(F([[-46, -34], [-30, -46], [-12, -45], [0, -36], [10, -45], [24, -46], [34, -36], [30, 0], [0, 6], [-44, 4]]), { fill: pg, shade: 0.35, inkW: 1.4, inkHeavy: 2.4, hatch: false }); for (let i = 0; i < 4; i++) { f.line(F([[-43 + i * 2, -36 - i * 2], [-28, -43 + i * 2.4 - 4], [-12, -42 + i * 2.2], [-1, -33]]), 0.9, '#6a5c44', { op: 0.75 }); f.line(F([[1, -33], [11, -42 + i * 2.2], [23, -43 + i * 2.2], [31, -34 + i]]), 0.9, '#6a5c44', { op: 0.75 }); }
    f.part(F([[0, -33], [-6, -52], [-20, -66], [-34, -70, 1], [-37, -44, 1], [-22, -42], [-8, -36]]), { fill: mix(pg, '#fff3d8', 0.15), shade: 0.3, inkW: 1.3, inkHeavy: 2, hatch: false });   // the leaf that is turning
    f.part(F([[-48, -34, 1], [-4, -33, 1], [-4, 37, 1], [-46, 34, 1]]), { fill: black, tex: 'mottle' + f.o.seed, texOp: 0.6, shade: 0.35, inkHeavy: 3 }); f.part(F([[4, -33, 1], [36, -36, 1], [33, 32, 1], [4, 37, 1]]), { fill: mix(black, '#000', 0.25), tex: 'mottle' + f.o.seed, texOp: 0.6, shade: 0.4, inkHeavy: 3 }); f.part(F([[-5, -35], [5, -35], [5.4, 0], [5, 39], [-5, 39], [-5.4, 0]]), { fill: '#3a2e26', shade: 0.4, inkW: 1.4 }); for (const y of [-22, -4, 14, 30]) f.line(F([[-5, y], [0, y + 1.4], [5, y]]), 1.8, INK, { op: 0.8 });
    for (const [x, y, sx, sy] of [[-48, -34, 1, 1], [-46, 34, 1, -1], [36, -36, -1, 1], [33, 32, -1, -1]]) f.part(F([[x, y, 1], [x + sx * 13, y, 1], [x + sx * 9, y + sy * 9], [x, y + sy * 13, 1]]), { fill: brass, shade: 0.35, inkW: 1.1, inkHeavy: 1.8, cast: false }); f.line(F([[-41, -26], [-10, -26], [-10, 28], [-39, 26], [-41, -26]]), 1.2, brass, { op: 0.65, straight: true }); }
  };
  f.bone('hand_f'); glove(f, CF, Object.assign({ thing: drawBook }, HF_));
  sleeve(f, J, 'n', mix(ROBE, '#6a5a50', 0.12)); H.seat(body).put('torso', r.cape); H.seat(head).put('head', r.head); lidDown(f, head, 0.6); f.flat(E.frame(ST.HC, 0.05, 96)(ell([0.134, -0.036], 0.017, 0.013, 0.2, 9)).map(R.where(head)), '#140e0c');
  f.bone('hand_n'); glove(f, PL, HN_);
  return f;
}

// ---- THE PYREWARDEN: on his right knee close to the fire, the scorched board on his back; he blows on the lit match in his cupped gloves. The fire pot stands before him
function pyrewarden() {
  const f = new Fig(KB.base(1314)), r = RUN.pursuivant_pyrewarden, body = { at: ST.P, to: [226, 612], turn: 14 }, H = A.from(f, std('pursuivant_pyrewarden'), body), BP = R.where(body), nk = BP(ST.neck), head = { at: ST.neck, to: add(nk, [0, 6]), turn: 26 };
  const J = { P: [226, 612], W: BP(ST.W), neck: nk, SN: BP(ST.SN), SF: BP(ST.SF), HN: [208, 612], HF: [248, 610], KN: [232, 766], KF: [396, 618], AN: [100, 738], AF: [402, 763] };
  J.EN = [318, 532]; J.WN = [386, 452]; J.EF = [408, 532]; J.WF = [438, 450];
  joints(f, J); f.joint('crossbow', [260, 786], null).joint('pot', [500, 760], null);
  R.onGround(f, [[66, 130], [200, 262], [380, 460], [482, 520]], 790, { reach: 40 });
  H.seat(body).put('torso', r.board);
  // the crossbow, laid down on his other side
  U.soft(f, [[90, 786], [260, 782], [440, 784], [440, 792], [90, 793]], 0.5, 3); R.clip(f, 'M60,600L600,600L600,787L60,787Z', () => crossbow(f, H, r, [96, 764], [440, 761])());
  leg(f, H, 'f', J, r, 0, { dark: 0.16, plain: true });
  // the coat's far skirt over the raised thigh, burnt off at the knee
  f.bone('thigh_f'); cloth(f, [[222, 590], [262, 586], [330, 582], [392, 590]], burnt(f, [[250, 742], [290, 728], [330, 710], [370, 682], [404, 642]]), COATD, { right: [[408, 612]], mud: false, folds: [[0.3, 0.24, 0.2, 0.9, 8], [0.62, 0.56, 0.2, 0.9, 8]], after: q => char(f, q) });
  leg(f, H, 'n', J, r, 114, { shinFirst: true });
  H.seat(body).put('torso', r.trunk); const bl = belt(f, H, body, r, { tq: -6, tp: -40 });
  f.bone('thigh_n'); cloth(f, [[166, 588], [200, 596], [240, 598], [278, 590]], burnt(f, [[96, 776], [140, 787], [190, 790], [244, 789], [288, 762]]), COAT, { left: [[118, 730], [148, 660]], mud: false, folds: [[0.16, 0.1, 0.2, 0.92, 9], [0.36, 0.3, 0.2, 0.94, 10], [0.56, 0.54, 0.2, 0.94, 10], [0.78, 0.8, 0.2, 0.9, 9]], after: q => char(f, q) });
  // the scorched apron: its bib as in the fight, its skirt over the thigh and down between the legs
  cut(f, H, 'torso', r.apron, [[270, 250], [430, 250], [430, 470], [300, 476], [300, 380]], body);
  f.bone('pelvis'); cloth(f, [[252, 588], [282, 584], [316, 578]], burnt(f, [[234, 750], [268, 748], [304, 736], [336, 706], [366, 672], [388, 606]]), '#5a3e2a', { right: [[344, 578], [372, 582]], mud: false, folds: [[0.24, 0.2, 0.15, 0.9, 8], [0.5, 0.48, 0.2, 0.9, 9], [0.78, 0.76, 0.3, 0.9, 7]], after: q => char(f, q) });
  bl(); H.seat(body).put('torso', r.strap);
  { const z = [380, 470], P0 = BP(z); cut(f, H, 'pelvis', r.pot, [[356, 462], [406, 462], [406, 572], [356, 572]], { at: z, to: P0, turn: -30 }); }
  // the fire pot, set down before him with its cords slack
  f.bone('pot'); { const c = [498, 789], t = add(c, [0, -92]); U.soft(f, ell([498, 788], 34, 5, 0, 14), 0.6, 2.5); cut(f, H, 'pot', r.pot, [[256, 528], [292, 528], [302, 550], [304, 580], [297, 608], [290, 622], [290, 634], [258, 634], [258, 622], [251, 608], [244, 580], [246, 550]], { at: [274, 610], to: c, turn: 0 }); void t; for (const l of [[[-10, -62], [-24, -52], [-33, -26], [-36, -5], [-46, 0], [-62, -1]], [[10, -62], [24, -52], [32, -24], [36, -4], [48, 0], [58, -2]]]) { const q = l.map(v => add(c, v)); f.line(q, 3.4, INK); f.line(q, 1.8, '#8a7a5c'); } }
  sleeve(f, J, 'f', mix(COAT, '#000', 0.2));
  H.seat(head).put('head', r.tail); H.seat(body).put('torso', r.cape); H.seat(head).put('head', r.head); lidDown(f, head, 0.45);
  // the cupped hands: the far palm, the ember before it, the near hand over them
  f.bone('hand_f'); glove(f, J.WF, { side: 'L', L: 70, dir: -104, pitch: 6, back: 150, flex: [[24, 34, 20], [26, 36, 20], [30, 38, 22], [34, 40, 24]], spread: 3, thumb: { a: 34, t: 20, b1: 14, b2: 14 } });
  { const e = [420, 406]; f.line([add(e, [-8, 40]), add(e, [-3, 20]), e], 6.4, INK); f.line([add(e, [-8, 40]), add(e, [-3, 20]), add(e, [0, 3])], 4, '#a8946a'); U.soft(f, ell(e, 13, 14, 0, 14), 0.55, 6, '#ff8a2a'); U.soft(f, ell(e, 6, 7, 0, 12), 0.7, 2.5, '#ffa040'); f.flat(ell(e, 3.6, 4.2, 0, 10), '#ffb050'); f.flat(ell(add(e, [0, -1]), 1.8, 2.2, 0, 8), '#ffe9b0'); f.line([add(e, [2, -8]), add(e, [12, -20]), add(e, [10, -34]), add(e, [22, -52])], 2, '#b8b0a4', { op: 0.4 }); }
  sleeve(f, J, 'n', COAT); H.seat(body).put('torso', r.cape); H.seat(head).put('head', r.head); lidDown(f, head, 0.45);
  f.bone('hand_n'); glove(f, J.WN, { side: 'R', L: 70, dir: -56, pitch: 10, back: 26, flex: [[26, 40, 24], [30, 42, 24], [34, 44, 26], [40, 46, 28]], spread: 3, thumb: { a: 30, t: 34, b1: 14, b2: 16 } });
  return f;
}
module.exports = { heroes: [
  { key: 'pursuivant', name: 'Pursuivant at rest', w: 600, h: 820, build: pursuivant, standing: std('pursuivant') },
  { key: 'pursuivant__arbalester', name: 'Arbalester at rest', w: 600, h: 820, build: arbalester, standing: std('pursuivant_arbalester') },
  { key: 'pursuivant__inquisitor', name: 'Inquisitor at rest', w: 600, h: 820, build: inquisitor, standing: std('pursuivant_inquisitor') },
  { key: 'pursuivant__pyrewarden', name: 'Pyrewarden at rest', w: 600, h: 820, build: pyrewarden, standing: std('pursuivant_pyrewarden') },
] };
