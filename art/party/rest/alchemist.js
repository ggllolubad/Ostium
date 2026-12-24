// The Alchemist and the three paths at rest. Heads, trunks, boots, stills, baskets and bottles are the standing figures' own pieces, set down (kit_rest.from, kit_puppet); arms, hands, laps and skirts are drawn anew.
'use strict';
const E = require('../engine'), T2 = require('../worlds/kit_touch2'), V2 = require('../worlds/kit_vessel2'), R = require('./kit_rest'), RA = require('./kit_restA'), U = require('./kit_puppet'), KR = require('../worlds/kit_robe2'), { hand, held } = require('./kit_hands'), { split, side } = require('../dirAC');
const { add, sub, mul, lerp, rot, mix, ell, norm, lp, plate, Fig } = E, INK = R.INK;
const own = () => require('../dirAC2').heroes.find(h => h.key === 'alchemist').build(), path = k => () => require('../worlds/hero_paths_B').heroes.find(h => h.key === 'alchemist_' + k).build();
const glove = '#4a3422', gloveD = '#3e2a1a', skin = '#c99a76', shirt = '#ada188', apron = '#57452c', breech = '#4a3f33', copper = '#74462a', brass = '#857446', iron = '#46484a';
const base = seed => new Fig({ mode: 'ink', seed, ink: INK, shadowTint: '#2a1f2a', keyTint: '#fff3d8', rim: null, grimeY: 742, groundY: 790, mud: '#3a2a18', wobble: 1.8, inkW: 1.6, inkHeavy: 3.6 });
const P0 = [290, 515], NK = [306, 296], HC = [316, 226];
function joints(f, J) {
  f.joint('pelvis', J.P).joint('torso', J.W, 'pelvis').joint('head', J.neck, 'torso');
  for (const s of ['n', 'f']) { const c = s.toUpperCase(); f.joint('upperarm_' + s, J['S' + c], 'torso').joint('forearm_' + s, J['E' + c], 'upperarm_' + s).joint('hand_' + s, J['W' + c], 'forearm_' + s).joint('thigh_' + s, J['H' + c], 'pelvis').joint('shin_' + s, J['K' + c], 'thigh_' + s).joint('foot_' + s, J['A' + c], 'shin_' + s); }
}
const poly = (P, q) => 'M' + q.map(p => P(p).join(',')).join('L') + 'Z';
const shade = (f, i0, op) => { for (let i = i0; i < f.out.length; i++) { const id = f.id('sd'); f.defs.push(`<filter id="${id}" x="-5%" y="-5%" width="110%" height="110%"><feFlood flood-color="#120c12" flood-opacity="${op}" result="c"/><feComposite in="c" in2="SourceAlpha" operator="in" result="d"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="d"/></feMerge></filter>`); f.out[i] = `<g filter="url(#${id})">${f.out[i]}</g>`; } };
const lidDown = (f, head, a, k, col) => { f.bone('head'); R.lid(f, R.where(head), E.frame(HC, a, 96), [[0.055, -0.058], [0.11, -0.092], [0.172, -0.062], [0.112, -0.034]], k, col, 1.4); };
// a leg of the standing man: thigh t, shin s, foot o laid from joint to joint; ft: how far the foot is turned
function leg(f, H, sfx, ST, J, r, ft = 0, o = {}) { const c = sfx.toUpperCase(), b = '_' + sfx;
  const sh = () => { U.limbTo(f, H, 'shin' + b, r.s, ST['K' + c], ST['A' + c], J['K' + c], J['A' + c], { k: o.ks || 1 }); U.stamp(H, 'foot' + b, r.o, ST['A' + c], J['A' + c], ft); }, th = () => U.limbTo(f, H, 'thigh' + b, r.t, ST['H' + c], ST['K' + c], J['H' + c], J['K' + c], { k: o.kt || 1 });
  if (o.thighFirst) { th(); sh(); } else { sh(); th(); } }
// the leather gauntlet over the forearm: from t0 to the wrist, its cuff standing a little off the arm
function gaunt(f, b, A, W, t0, w0, w1, col = glove, o = {}) { f.bone(b); const T = 'mottle' + f.o.seed, L = E.limb(lerp(A, W, t0), add(W, mul(norm(sub(W, A)), 4)), w0, w1, { steps: 8, capK: 0.55 }), d = f.part(L, { fill: col, tex: T, texOp: 0.5, shadow: '#140a06', shade: 0.4, maxShade: 9, inkHeavy: 2.8 });
  R.clip(f, d, () => { for (const [t, k] of [[0.35, 0.5], [0.62, -0.4], [0.84, 0.3]]) { const q = t0 + (1 - t0) * t; f.stroke([lp(A, W, q, -w0 * 0.5), lp(A, W, q + 0.05, w0 * 0.1 * k), lp(A, W, q + 0.02, w0 * 0.5)], 2.6, '#0e0705', { op: 0.6 }); f.line([lp(A, W, q + 0.07, -w0 * 0.3), lp(A, W, q + 0.1, w0 * 0.2)], 1.4, mix(col, '#f0d0a0', 0.4), { op: 0.5 }); } });
  const cw = o.cuff || w0 * 1.24, c = f.part(plate(A, W, t0 - 0.05, t0 + (o.cl || 0.14), cw, cw * 0.9), { fill: mix(col, '#000', 0.1), tex: T, texOp: 0.5, shade: 0.45, shadow: '#140a06', inkHeavy: 2.6 }); void c; f.line([lp(A, W, t0 + (o.cl || 0.14) - 0.035, -cw * 0.42), lp(A, W, t0 + (o.cl || 0.14) - 0.01, 0), lp(A, W, t0 + (o.cl || 0.14) - 0.035, cw * 0.42)], 1, '#a8845a', { op: 0.7, dash: '3 2' }); }

// ---- THE ALCHEMIST: down on the ground, knees up under the waxed apron, the copper still set down before him on its three folding legs. One hand steadies the pipe, the other is on the tap: drop by drop the flask fills
const ST0 = { HN: [254, 520], KN: [242, 628], AN: [226, 746], HF: [322, 524], KF: [338, 624], AF: [354, 746] };
function alchemist() {
  const f = base(151), T = n => n + 151, body = { at: P0, to: [142, 738], turn: 20 }, H = R.from(f, own, body), BP = R.where(body), nk = BP(NK), head = { at: NK, to: nk, turn: 35 };
  const sx = 228, sy = 284, tap = [382, 712], key = [381, 692];
  const HN = { side: 'R', L: 74, dir: 24, back: 108, pitch: 4, glove: true, skin: glove, flex: [[24, 30, 16], [26, 32, 18], [34, 38, 22], [44, 44, 26]], spread: 3, thumb: { touch: 'index' }, anchor: 'pinch' }, gn = hand(f, key, Object.assign({ dry: true }, HN));
  const J = { P: [142, 738], W: BP([300, 490]), neck: nk, SN: BP([252, 306]), SF: BP([346, 300]), HN: [170, 734], KN: [250, 658], AN: [270, 752], HF: [222, 712], KF: [316, 652], AF: [324, 749] };
  J.WN = gn.wrist; J.EN = [240, 604]; J.EF = [306, 640]; J.WF = [344, 604];
  joints(f, J); f.joint('still', [434, 789], null).joint('flask', [382, 789], null).joint('apron', J.W, 'pelvis');
  R.onGround(f, [[92, 250], [274, 372], [366, 398], [400, 414], [430, 440], [456, 472]], 790, { reach: 46 });
  // the still: its three iron legs let down, the tub, the pot, the pipe; the old outlet is cut away and the tap sits in the tub's wall
  f.bone('still'); for (const [a, b] of [[[436, 742], [436, 787]], [[412, 742], [405, 789]], [[458, 742], [466, 789]]]) { f.line([a, b], 9, INK, { straight: true }); f.line([a, b], 6, '#4e5052', { straight: true }); f.line([a, b].map(q => add(q, [-1.6, 0])), 1.3, '#9a9c9e', { straight: true, op: 0.7 }); f.line([add(b, [-6, 0]), add(b, [6, 0])], 5, INK); f.line([add(b, [-5, -0.4]), add(b, [5, -0.4])], 2.4, '#5e6062'); }
  f.part([[400, 741], [468, 741], [470, 749], [398, 749]], { fill: '#4a4c4e', sharp: true, inkW: 1.3, shade: 0.4, cast: false });
  R.clip(f, `M0,0H700V820H${168.5 + sx}V${446 + sy}H0Z`, () => H.seat({ at: [0, 0], to: [sx, sy], turn: 0 }).put('still', 0));
  { const c = '#8a5230', p = [[408, 712], [396, 711], [384, 712], [381, 718], [381, 726]]; f.part(ell([407, 712], 6, 11, 0, 14), { fill: '#5e6062', inkW: 1.3, shade: 0.4, cast: false }); f.line(p, 10, INK); f.line(p, 7, c); f.line(p.map(q => add(q, [-0.5, -2])), 1.6, '#e0a070', { op: 0.8 }); f.part([[375, 723], [387, 723], [388, 730], [374, 730]], { fill: brass, sharp: true, inkW: 1.1, shade: 0.4, cast: false }); f.line([[381, 712], [381, 700]], 4.6, INK); f.line([[381, 712], [381, 700]], 2.4, '#b8a874'); }
  // far leg, then the far arm: elbow over the knee, the fist round the pipe
  { const i0 = f.out.length; leg(f, H, 'f', ST0, J, { t: [2], s: [3, 4, 10], o: [5, 11] }); shade(f, i0, 0.34); }
  T2.bareArm(f, J.SF, J.EF, J.WF, [40, 36, 34, 34, 28], mix(skin, '#3a2a30', 0.12), ['upperarm_f', 'forearm_f'], split, side); f.bone('upperarm_f'); T2.rolledSleeve(f, J.SF, J.EF, 54, 48, 0.72, mix(shirt, '#2a1f2a', 0.14));
  gaunt(f, 'forearm_f', J.EF, J.WF, 0.42, 40, 29, gloveD);
  f.bone('hand_f'); held(f, J.WF, { side: 'L', L: 70, dir: -10, back: 176, bar: 0.055, glove: true, skin: gloveD }, (c, ax) => { f.bone('still'); const q = [add(c, [0, -34]), add(c, [0, 34])]; void ax; f.line(q, 7, INK, { straight: true }); f.line(q, 4, '#6a4026', { straight: true }); f.line(q.map(v => add(v, [-1, 0])), 1.2, '#e0a070', { op: 0.55, straight: true }); f.bone('hand_f'); });
  // seat: breeches and the tail of the shirt, sat on
  f.bone('pelvis'); f.part([[88, 706], [130, 690], [200, 700], [214, 760], [204, 788], [150, 791], [106, 790], [84, 768]], { fill: breech, tex: T('weave'), texOp: 0.4, maxShade: 14 });
  { const c = V2.dye(mix(shirt, '#2a1f2a', 0.12)), d = f.part([BP([240, 482]), BP([266, 488]), [130, 736], [138, 768], [124, 788], [104, 790], [84, 787], [72, 789], [66, 782], [80, 762], [92, 736]], V2.wool(f, c, { maxShade: 9 })); R.clip(f, d, () => { V2.fold(f, [[108, 716], [98, 752], [82, 786]], 9, c, { open: 1 }); V2.fold(f, [[122, 720], [116, 756], [108, 788]], 9, c, { open: 1 }); }); }
  H.seat(body).put('torso', 20, 23, 25);
  // the shirt bags over the apron's string at the back
  { const b = [BP([232, 476]), BP([242, 483]), BP([256, 487])]; f.line(b, 8.4, INK); f.line(b, 5.6, '#6a5436'); f.stitches(b, '#b0a078', 0.9); for (const [q, w] of [[[[232, 412], [233, 440], [240, 466]], 5], [[[246, 424], [245, 450], [252, 472]], 6]]) V2.fold(f, q.map(BP), w, V2.dye(shirt), {}); f.stroke([BP([224, 452]), BP([236, 468]), BP([254, 476])], 4, '#2a1f2a', { op: 0.6 }); }
  leg(f, H, 'n', ST0, J, { t: [6], s: [7, 8, 12], o: [9, 13] });
  // the waxed apron over the lap: up the thighs, over both knees, its hem hanging on the shins and lying at his side
  f.bone('apron'); { const c = V2.dye(apron, { d: '#1e140a', l: '#a08c64' }), Q = [BP([240, 480]), [150, 700], [176, 690], [200, 664], [226, 634], [250, 620], [272, 622], [286, 636], [300, 626], [322, 618], [342, 626], [352, 646], [350, 682], [340, 706], [326, 712], [310, 704], [294, 716], [278, 726], [264, 720], [252, 738], [240, 764], [226, 786], [196, 790], [160, 788], [134, 790], [112, 784], [100, 756], [96, 726]];
    const d = f.part(Q, V2.wool(f, c, { maxShade: 14, inkHeavy: 3.8, tex: T('mottle'), texOp: 0.55 }));
    R.clip(f, d, () => { V2.plane(f, [[160, 712], [204, 676], [236, 640], [262, 632], [268, 650], [230, 690], [176, 734]], c, 0.34); V2.plane(f, [[304, 640], [324, 630], [338, 640], [334, 664], [316, 668]], c, 0.3); f.flat([[276, 620], [290, 640], [304, 654], [306, 704], [286, 726], [270, 730], [276, 690], [272, 650]], c.dd, { op: 0.55 });
      V2.fold(f, [[262, 640], [268, 684], [258, 734]], 11, c, { open: 1 }); V2.fold(f, [[238, 658], [234, 712], [212, 786]], 15, c, { open: 1 }); V2.fold(f, [[200, 684], [190, 738], [164, 788]], 14, c, { open: 1 }); V2.fold(f, [[160, 712], [148, 752], [130, 788]], 12, c, { open: 1 }); V2.fold(f, [[326, 632], [334, 670], [330, 708]], 9, c, { open: 1 }); V2.crease(f, [[178, 694], [206, 692], [236, 676]], 3); V2.crease(f, [[252, 660], [264, 664], [276, 656]], 2.6);
      f.flat([[90, 770], [160, 772], [210, 768], [240, 734], [264, 708], [296, 698], [326, 692], [356, 686], [356, 720], [262, 744], [230, 794], [90, 796]], '#160e06', { op: 0.38 }); KR.spill(f, [208, 716], 9, '#56683a', 3);
      for (const [x, y, r] of [[246, 690, 5], [142, 742, 4], [330, 660, 4]]) { const o1 = [], o2 = []; for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, k = 0.6 + f.r() * 0.7; o1.push([...add([x, y], [Math.cos(a) * r * 1.6 * k, Math.sin(a) * r * 1.1 * k]), 1]); o2.push([...add([x, y], [Math.cos(a) * r * 0.9 * k, Math.sin(a) * r * 0.6 * k]), 1]); } f.flat(o1, '#2a1a0c', { op: 0.6 }); f.flat(o2, '#0a0604', { op: 0.9 }); } });
    f.stitches([[343, 698], [326, 704], [310, 696], [294, 708], [278, 718], [262, 712], [247, 732], [234, 758], [221, 778]], '#b0a078', 1); }
  { const i0 = f.out.length; R.clip(f, poly(BP, [[200, 440], [262, 440], [262, 520], [200, 520]]), () => H.seat(body).put('torso', 26)); void i0; } H.seat(body).put('torso', 30); H.seat({ at: [240, 486], to: BP([240, 486]), turn: 6 }).put('pelvis', 27);
  // the flask under it, a third full, its own small green light
  H.seat({ at: [500, 440], to: [381, 789], turn: 0 }).put('flask', 18);
  H.seat(head).put('head', 36); H.seat(body).put('torso', 37); H.seat(head).put('head', 38); lidDown(f, head, 0.03, 0.5, mix(skin, '#5a3a30', 0.35));
  T2.bareArm(f, J.SN, J.EN, J.WN, [44, 40, 38, 38, 30], skin, ['upperarm_n', 'forearm_n'], split, side); f.bone('upperarm_n'); T2.rolledSleeve(f, J.SN, J.EN, 62, 56, 0.72, shirt);
  gaunt(f, 'forearm_n', J.EN, J.WN, 0.42, 44, 28);
  f.bone('hand_n'); hand(f, key, Object.assign({}, HN, { zThing: -0.08, thing: () => { f.bone('still'); f.part([[370, 692], [392, 692], [393, 699], [369, 699]], { fill: brass, inkW: 1.2, shade: 0.35, cast: false, k: 0.6 }); f.bone('hand_n'); } }));
  return f;
}
// ---- THE APOTHECARY: down on the ground with the legs straight out in the waxed waders, the creel of simples leaning on his back, the staff laid down behind; he strips a stalk of meadowsweet into the little cooking pot
const ST1 = { HN: [254, 520], KN: [236, 630], AN: [224, 746], HF: [322, 524], KF: [362, 616], AF: [366, 744] };
// a small pointed leaf from its stem at p, out along angle a
const leaf = (f, p, a, l, col = '#5a7440') => { const F = E.frame(p, a, l), w = 0.24; f.part(F([[0, 0, 1], [0.3, -w], [0.68, -w * 0.8], [1, 0.02, 1], [0.66, w * 0.85], [0.28, w * 0.9]]), { fill: col, inkW: 1, inkHeavy: 1.6, shade: 0.35, cast: false, hatch: false, grime: false }); f.line(F([[0.05, 0], [0.5, 0.02], [0.9, 0.02]]), 0.8, mix(col, '#10180a', 0.6), { op: 0.8 }); };
function apothecary() {
  const f = base(752), T = n => n + 752, st = path('apothecary'), body = { at: P0, to: [168, 738], turn: 17 }, H = R.from(f, st, body), BP = R.where(body), nk = BP(NK), head = { at: NK, to: nk, turn: 27 };
  const pf = [399, 566], pn = [379, 664];
  const HF_ = { side: 'L', L: 70, dir: -34, back: 150, glove: true, skin: gloveD, flex: [[26, 36, 22], [38, 44, 26], [50, 52, 30], [60, 56, 34]], spread: 3, thumb: { touch: 'index' }, anchor: 'pinch' }, HN_ = { side: 'R', L: 74, dir: 4, back: 142, glove: true, skin: glove, flex: [[30, 40, 24], [40, 46, 28], [52, 52, 30], [62, 56, 34]], spread: 3, thumb: { touch: 'index' }, anchor: 'pinch' }, gf = hand(f, pf, Object.assign({ dry: true }, HF_)), gn = hand(f, pn, Object.assign({ dry: true }, HN_));
  const J = { P: [168, 738], W: BP([300, 490]), neck: nk, SN: BP([252, 306]), SF: BP([346, 300]), HN: [186, 742], KN: [294, 734], AN: [396, 756], HF: [206, 730], KF: [310, 706], AF: [406, 748] };
  J.WN = gn.wrist; J.EN = [234, 650]; J.EF = [340, 646]; J.WF = gf.wrist;
  joints(f, J); f.joint('still', [100, 789], null).joint('stalk', pf, 'hand_f').joint('herb_bag', [372, 789], null).joint('staff', [240, 784], null).joint('apron', J.W, 'pelvis');
  R.onGround(f, [[54, 140], [112, 260], [260, 430], [340, 404]], 790, { reach: 30 });
  // the staff, on the ground on the far side of him
  U.limbTo(f, H, 'staff', [43], [342, 316], [319, 792], [30, 781], [446, 783], { k: 0.94 });
  // the creel, stood on its foot, its shoulder against his back
  H.seat({ at: [187, 466], to: [102, 790], turn: -8 }).put('still', 0);
  U.soft(f, [[112, 640], [124, 610], [140, 650], [140, 740], [122, 770], [110, 720]], 0.5, 3);
  { const i0 = f.out.length; leg(f, H, 'f', ST1, J, { t: [2, 10], s: [3, 4, 11], o: [5, 13] }, -74); U.limbTo(f, H, 'thigh_f', [12], ST1.HF, ST1.KF, J.HF, J.KF);
    { const w = V2.dye('#4a4530', { d: '#1c190e', l: '#8a8260' }); f.bone('shin_f'); f.flat([[268, 696], [308, 686], [332, 694], [372, 719], [394, 736], [388, 756], [350, 744], [318, 730], [272, 728]], w.c, { op: 0.96 }); f.flat([[270, 716], [318, 716], [352, 730], [390, 748], [386, 758], [346, 746], [316, 732], [272, 730]], w.d, { op: 0.5 }); V2.fold(f, [[284, 700], [326, 706], [372, 730]], 7, w); V2.fold(f, [[300, 718], [338, 726], [380, 746]], 6, w); } shade(f, i0, 0.24); }
  // far arm: quilted sleeve, the laced bracer, the hand that holds the stalk's tip
  T2.setSleeve(f, J.SF, J.EF, lerp(J.EF, J.WF, 0.7), [44, 44, 38, 36, 32], '#554d38', ['upperarm_f', 'forearm_f'], split, side, { tex: 'quilt', texOp: 0.6, full: 0.35 }); gaunt(f, 'forearm_f', J.EF, J.WF, 0.5, 38, 27, gloveD); bracer(f, J.EF, J.WF, 0.26, 0.62, 42, 38);
  // seat
  f.bone('pelvis'); f.part([[112, 706], [160, 696], [226, 706], [240, 760], [226, 788], [170, 791], [126, 790], [106, 770]], { fill: '#3e3424', tex: T('mottle'), texOp: 0.5, maxShade: 14 });
  H.seat(body).put('torso', 24, 25, 26);
  leg(f, H, 'n', ST1, J, { t: [6, 14], s: [7, 8, 15], o: [9, 17] }, -80); U.limbTo(f, H, 'thigh_n', [16], ST1.HN, ST1.KN, J.HN, J.KN);
  f.bone('shin_n'); f.stroke([[322, 716], [350, 724], [384, 736]], 3.4, '#a89a70', { op: 0.6 }); f.stroke([[318, 758], [346, 764], [380, 772]], 5, '#0c0a06', { op: 0.5 }); f.stroke([[330, 726], [340, 742], [336, 758]], 2.6, '#14100a', { op: 0.7 });   // the shin, lit along its upper edge
  // the jerkin's skirts, run out over both thighs, cut to points, the side fallen to the ground
  f.bone('apron'); { const c = V2.dye('#5a4028', { d: '#1e140a', l: '#a07850' }), Q = [BP([224, 480]), [170, 708], [214, 706], [244, 694], [270, 688], [298, 690], [322, 700], [330, 712], [316, 722], [304, 738], [290, 744], [286, 760], [264, 764], [246, 768], [236, 784], [214, 780], [194, 790], [168, 784], [142, 790], [120, 784], [108, 762], [106, 734]];
    const d = f.part(Q, V2.wool(f, c, { maxShade: 12, inkHeavy: 3.6, tex: T('mottle'), texOp: 0.55 }));
    R.clip(f, d, () => { V2.plane(f, [[180, 724], [228, 706], [276, 694], [304, 700], [264, 724], [200, 746]], c, 0.34); f.flat([[222, 700], [262, 690], [278, 688], [270, 702], [236, 716], [204, 722]], c.dd, { op: 0.4 }); V2.fold(f, [[292, 696], [300, 716], [294, 742]], 9, c, { open: 1 });
      V2.fold(f, [[252, 712], [262, 736], [254, 766]], 10, c, { open: 1 }); V2.fold(f, [[214, 726], [220, 752], [208, 784]], 13, c, { open: 1 }); V2.fold(f, [[176, 732], [172, 758], [152, 788]], 13, c, { open: 1 }); V2.fold(f, [[140, 722], [134, 756], [124, 786]], 10, c, { open: 1 });
      f.flat([[100, 768], [170, 770], [230, 762], [270, 746], [300, 730], [300, 796], [100, 796]], '#160e06', { op: 0.36 }); });
    f.stitches([[322, 710], [309, 718], [297, 732], [284, 739], [279, 754], [248, 763], [230, 777], [214, 773], [194, 783], [168, 777], [142, 783], [124, 778]], '#a8906a', 1); }
  R.clip(f, poly(BP, [[200, 440], [330, 440], [330, 520], [200, 520]]), () => H.seat(body).put('torso', 30)); H.seat({ at: [240, 486], to: BP([240, 486]), turn: 6 }).put('pelvis', 31); H.seat({ at: [344, 486], to: [226, 711], turn: -50 }).put('pelvis', 32);
  H.seat(head).put('head', 35); H.seat(body).put('torso', 36, 37); H.seat(head).put('head', 38);
  // the pot, on the ground by his knee
  f.bone('herb_bag'); U.soft(f, [[338, 740], [346, 726], [352, 786], [334, 786]], 0.45, 3.4); f.bone('herb_bag'); pot(f, [373, 790]);
  // the stalk: still leafed below the lower hand, bare between, its white head above
  const stalk = () => { f.bone('stalk'); const p = [[406, 536], [400, 562], [391, 602], [384, 640], [377, 674], [373, 698]]; f.line(p, 4.4, INK); f.line(p, 2.4, '#7a8a4a'); f.line(p.map(q => add(q, [-0.6, 0])), 0.8, '#b8c47a', { op: 0.7 }); for (const [t, a] of [[0.25, 0.5], [0.5, 2.7], [0.72, 0.4]]) { const q = lerp(p[1], p[3], t); f.line([q, add(q, [Math.cos(a) * 4, -3])], 1.6, INK); }
    for (const [x, y, a, l] of [[377, 680, 2.5, 16], [377, 681, 0.6, 17], [375, 690, 2.2, 15], [375, 691, 0.95, 16], [373, 699, 1.7, 13]]) leaf(f, [x, y], a, l, x % 2 ? '#5a7440' : '#6a844a');
    for (let i = 0; i < 26; i++) { const a = f.r() * 6.28, r = Math.sqrt(f.r()), c = add([408, 526], [Math.cos(a) * 13 * r, Math.sin(a) * 10 * r]); f.flat(ell(c, 2.7, 2.3, 0, 7), '#2a2a1c'); f.flat(ell(add(c, [-0.3, -0.4]), 2, 1.7, 0, 7), i % 3 ? '#d8d4b8' : '#b8b48e'); } };
  f.bone('hand_f'); hand(f, pf, Object.assign({}, HF_, { zThing: -0.02, thing: () => { stalk(); f.bone('hand_f'); } }));
  T2.setSleeve(f, J.SN, J.EN, lerp(J.EN, J.WN, 0.7), [50, 52, 44, 42, 36], '#6a6046', ['upperarm_n', 'forearm_n'], split, side, { tex: 'quilt', texOp: 0.6, full: 0.35 }); gaunt(f, 'forearm_n', J.EN, J.WN, 0.5, 42, 28); bracer(f, J.EN, J.WN, 0.24, 0.62, 48, 42);
  H.seat(body); R.clip(f, poly(BP, [[150, 260], [292, 260], [292, 420], [150, 420]]), () => H.put('torso', 36));   // the cape hangs over the shoulder and the arm comes out from under it
  lidDown(f, head, 0.1, 0.5, '#6e4c40');
  f.bone('hand_n'); hand(f, pn, HN_);
  // two leaves on their way down
  f.bone('stalk'); leaf(f, [362, 712], 1.1, 12, '#6a844a');
  return f;
}
// the hardened leather bracer laced over the cuff
function bracer(f, A, W, t0, t1, w0, w1) { f.part(plate(A, W, t0, t1, w0, w1), { fill: '#4a3420', tex: 'mottle' + f.o.seed, texOp: 0.6, shade: 0.45, shadow: '#140c06' }); for (const k of [0.2, 0.42, 0.64, 0.84]) { const t = t0 + (t1 - t0) * k; f.line([lp(A, W, t, -w1 * 0.42), lp(A, W, t + 0.03, 0), lp(A, W, t + 0.045, w1 * 0.42)], 1.3, '#c8b48a', { op: 0.8 }); } }
// the little salve crock turned cooking pot: open, its cloth off, leaves floating in it. p: middle of its foot on the ground
function pot(f, p) { const X = (x, y) => [p[0] + x, p[1] + y], c = '#7a6a4e', T = 'mottle' + f.o.seed;
  f.part([X(-29, -58), X(29, -58), X(33, -44), X(33, -24), X(25, -5), X(14, 0), X(-14, 0), X(-25, -5), X(-33, -24), X(-33, -44)], { fill: c, tex: T, texOp: 0.6, shade: 0.4, maxShade: 16, inkHeavy: 3.4 }); f.flat([X(-26, -10), X(-10, -16), X(10, -12), X(28, -18), X(24, -4), X(12, 1), X(-14, 1), X(-25, -4)], '#0e0906', { op: 0.55 }); f.stroke([X(-24, -46), X(-27, -30), X(-20, -14)], 4, '#d8c8a0', { op: 0.4 }); f.line([X(-31, -44), X(0, -39), X(31, -44)], 1.2, INK, { op: 0.6 });
  f.part(ell(X(0, -60), 33, 8.4, 0, 22), { fill: '#8e7e60', shade: 0.25, inkW: 1.6, inkHeavy: 2.6, cast: false, tex: T, texOp: 0.4 }); f.part(ell(X(1, -59.4), 27, 5.6, 0, 20), { fill: '#33402a', shade: 0.2, inkW: 1.1, inkHeavy: 1.6, cast: false, hatch: false }); for (const [x, y, a] of [[-12, -60, 0.3], [6, -57.5, 2.9], [14, -61, 0.2]]) leaf(f, X(x, y), a, 11, '#6a844a');
  for (const s of [-1, 1]) f.part(ell(X(31 * s, -40), 5, 7, 0, 10), { fill: mix(c, '#000', 0.12), inkW: 1.3, shade: 0.4, cast: false }); }
// ---- THE PLAGUEWRIGHT: bolt upright on the pack, the black coat closed over it and down to the ground on both sides; the cane stands between the feet, one glove on its head and one round the shaft under it
function plaguewright() {
  const f = base(751), T = n => n + 751, st = path('plaguewright'), body = { at: P0, to: [205, 640], turn: 5 }, H = R.from(f, st, body), BP = R.where(body), nk = BP(NK), head = { at: NK, to: nk, turn: 17 };
  const cx = 390, top = 517, coat = '#26272a', cL = '#7a8088';
  const HF_ = { side: 'L', L: 72, dir: 14, back: 78, pitch: 6, glove: true, skin: gloveD, flex: [[46, 40, 18], [48, 42, 18], [50, 42, 20], [52, 44, 22]], spread: 4, thumb: { a: 30, t: 50, b1: 14, b2: 12 }, anchor: [0.4, 0, -0.1] }, HN_ = { side: 'R', L: 74, dir: -4, back: 18, glove: true, skin: glove, bar: 0.05, anchor: 'bar' }, gf = hand(f, [cx, top + 3], Object.assign({ dry: true }, HF_)), gn = hand(f, [cx, 566], Object.assign({ dry: true }, HN_));
  const J = { P: [205, 640], W: BP([300, 490]), neck: nk, SN: BP([252, 306]), SF: BP([346, 300]), HN: [216, 652], KN: [320, 646], AN: [322, 750], HF: [236, 646], KF: [336, 642], AF: [366, 746] };
  J.WN = gn.wrist; J.EN = [243, 520]; J.EF = [298, 536]; J.WF = gf.wrist;
  joints(f, J); f.joint('cane', [cx, 788], null).joint('skirt', J.W, 'pelvis').joint('pomander', BP([326, 492]), 'torso');
  R.onGround(f, [[66, 330], [306, 388], [352, 432], [cx - 5, cx + 5]], 790);
  f.bone('root'); R.pack(f, [82, 680, 290, 791], { seat: [200, 70, 14], roll: 34, col: '#5c5646', hide: '#3a2a1e', rollCol: '#544a3a', straps: [0.22, 0.8] });
  { const i0 = f.out.length; leg(f, H, 'f', ST0, J, { t: [0], s: [1, 2, 8], o: [3, 9] }); shade(f, i0, 0.24); }
  // the far skirt of the coat, behind the cane
  const c = V2.dye(coat, { d: '#0a0b0c', l: cL, dd: '#050607' });
  f.bone('skirt'); { const Q = [[290, 616], [340, 616], [366, 626], [378, 650], [384, 700], [392, 744], [402, 766], [384, 774], [362, 766], [340, 774], [320, 700]], d = f.part(Q, V2.wool(f, V2.dye('#1e1f22', { d: '#08090a', l: '#5a6068' }), { maxShade: 10, tex: T('mottle'), texOp: 0.5 })); R.clip(f, d, () => { V2.fold(f, [[364, 636], [370, 690], [378, 768]], 11, c, { open: 1 }); f.flat([[330, 740], [410, 732], [410, 780], [330, 780]], '#2a2014', { op: 0.5 }); }); }
  leg(f, H, 'n', ST0, J, { t: [4], s: [5, 6, 10], o: [7, 11] });
  // far sleeve and gauntlet, the glove over the head of the cane
  T2.setSleeve(f, J.SF, J.EF, lerp(J.EF, J.WF, 0.6), [44, 46, 40, 36, 32], '#1f2023', ['upperarm_f', 'forearm_f'], split, side, { tex: 'mottle', full: 0.4, seam: '#5a5a56' }); gaunt(f, 'forearm_f', J.EF, J.WF, 0.42, 38, 27, gloveD, { cuff: 54, cl: 0.22 });
  { const tb = [[300, 284], [326, 290], [352, 300], [370, 326], [380, 366], [388, 412], [387, 448], [377, 478], [386, 508], [360, 530], [300, 538], [244, 530], [232, 502], [240, 478], [228, 452], [218, 414], [217, 376], [226, 334], [244, 304], [272, 288]].map(q => { const m = [302, 410], d = sub(q, m), l = E.len(d); return BP(add(m, mul(d, (l + 2.4) / l))); }); R.clip(f, tb, () => H.seat(body).put('torso', 21)); }
  { const Q = [[256, 296], [240, 308], [226, 336], [218, 376], [219, 414], [228, 452], [238, 476], [268, 482], [290, 440], [288, 340]].map(BP), d = f.part(Q, V2.wool(f, c, { inkW: 0, inkHeavy: 0, cast: false, maxShade: 6, tex: T('mottle'), texOp: 0.5 })); f.stroke(R.spline([[244, 303], [226, 336], [218, 376], [219, 414], [228, 452], [238, 474]].map(BP), 4), 3.4, INK); f.stroke(R.spline([[240, 312], [231, 336], [223, 376], [224, 412]].map(BP), 4), 3, cL, { op: 0.4 }); R.clip(f, d, () => { V2.fold(f, [[244, 330], [238, 390], [246, 474]].map(BP), 8, c, { op: 0.8 }); V2.fold(f, [[262, 380], [258, 430], [264, 480]].map(BP), 7, c, { op: 0.8 }); }); }   // the coat's back, plain: one seam, two folds
  H.seat(body).put('torso', 23, 25); f.bone('torso'); { const q = [[268, 474], [276, 452], [300, 436], [326, 429], [345, 432], [347, 446], [322, 452], [298, 464], [282, 476]].map(BP); f.flat(q, coat, { op: 0.94 }); f.flat(q, `url(#mottle${f.o.seed})`, { op: 0.5 }); V2.fold(f, [[278, 468], [304, 446], [338, 440]].map(BP), 6, c, { op: 0.6, grow: 0 }); }   // a soft fold where the standing coat has a deep one
  { const b = R.spline([BP([228, 476]), BP([258, 488]), BP([300, 494]), BP([344, 488]), BP([376, 474])], 4); f.bone('torso'); f.line(b.map(q => add(q, [0, 4])), 12, '#050607', { op: 0.5 }); f.line(b, 13, INK); f.line(b, 10, '#3a2618'); f.line(b.map(q => add(q, [0, -3])), 1.4, '#7a5a3c', { op: 0.7 }); f.line(b.map(q => add(q, [0, 3])), 1, '#1a0e08', { op: 0.7 }); }
  // the coat: over the thighs to the knees, down before the shins, down over the pack behind, muddy to a hand above the hem
  f.bone('skirt'); { const Q = [BP([232, 484]), BP([262, 498]), BP([304, 504]), BP([346, 486]), BP([366, 464]), BP([384, 462]), [326, 604], [346, 612], [358, 630], [358, 668], [352, 712], [356, 748], [366, 770], [348, 778], [330, 768], [306, 778], [284, 788], [254, 780], [226, 790], [190, 782], [158, 791], [126, 784], [104, 790], [88, 786], [98, 748], [112, 700], [128, 654], [144, 618]];
    const d = f.part(Q, V2.wool(f, c, { maxShade: 18, inkHeavy: 4, tex: T('mottle'), texOp: 0.5 }));
    R.clip(f, d, () => { V2.plane(f, [[196, 640], [262, 622], [328, 614], [346, 626], [322, 640], [250, 656], [200, 670]], c, 0.3); V2.plane(f, [[128, 680], [150, 640], [164, 660], [150, 730], [124, 770], [112, 750]], c, 0.22); f.flat([[214, 676], [290, 662], [340, 650], [360, 660], [360, 700], [300, 700], [220, 712]], c.dd, { op: 0.3 });
      V2.fold(f, [[340, 628], [336, 690], [346, 768]], 13, c, { open: 1 }); V2.fold(f, [[318, 642], [308, 704], [302, 780]], 15, c, { open: 1 }); V2.fold(f, [[284, 654], [270, 716], [258, 784]], 16, c, { open: 1 }); V2.fold(f, [[244, 664], [232, 724], [212, 790]], 16, c, { open: 1 }); V2.fold(f, [[204, 668], [190, 730], [168, 788]], 16, c, { open: 1 }); V2.fold(f, [[164, 652], [148, 720], [126, 788]], 15, c, { open: 1 }); V2.fold(f, [[140, 650], [122, 710], [102, 788]], 10, c, { open: 1 });
      V2.crease(f, [[262, 614], [288, 630], [320, 634]], 3); V2.crease(f, [[298, 602], [312, 612], [330, 612]], 3); V2.crease(f, [[284, 612], [298, 622], [312, 624]], 2.4); V2.crease(f, [[176, 634], [204, 650], [246, 650]], 3); V2.crease(f, [[326, 652], [342, 658], [356, 650]], 2.6);
      f.flat([[80, 752], [130, 742], [180, 750], [240, 742], [300, 748], [340, 738], [380, 742], [380, 800], [80, 800]], '#2a2014', { op: 0.55 }); for (let i = 0; i < 26; i++) f.flat(ell([96 + f.r() * 266, 738 + f.r() * 44], 1 + f.r() * 2.2, 0.8 + f.r(), 0, 6), '#5a4830', { op: 0.55 });
      const pk = [[158, 712], [178, 708], [180, 732], [157, 736]]; f.part(pk, { fill: mix(coat, '#3a2a1a', 0.35), inkW: 1.1, sharp: true, cast: false, grime: false }); f.stitches([...pk, pk[0]], '#8a7a5a', 0.8); });
    // the buttons run on down the front edge
    for (const [x, y] of [[312, 616], [336, 624], [346, 650], [344, 684], [346, 718]]) f.part(ell([x, y], 2.8, 2.8, 0, 8), { fill: '#6a665c', inkW: 1, cast: false, shade: 0.4 }); }
  H.seat(body).put('torso', 30); H.seat({ at: [240, 486], to: BP([240, 486]), turn: 0 }).put('pelvis', 27); H.seat({ at: [326, 494], to: add(BP([322, 492]), [0, 2]), turn: -4 }).put('pomander', 28);
  H.seat(head).put('head', 38); H.seat(body).put('torso', 39); H.seat(head).put('head', 40);
  // the cane, and the two hands on it
  const cane = () => { f.bone('cane'); U.stamp(H, 'cane', [31], [293, 448], [cx, top], 43.2); };
  f.bone('hand_f'); hand(f, [cx, top + 3], Object.assign({}, HF_, { zThing: -0.05, thing: () => { cane(); f.bone('hand_f'); } }));
  T2.setSleeve(f, J.SN, J.EN, lerp(J.EN, J.WN, 0.6), [52, 54, 46, 42, 36], coat, ['upperarm_n', 'forearm_n'], split, side, { tex: 'mottle', full: 0.45, seam: '#6a6a66' }); gaunt(f, 'forearm_n', J.EN, J.WN, 0.42, 42, 28, glove, { cuff: 60, cl: 0.22 });
  f.bone('hand_n'); hand(f, [cx, 566], Object.assign({}, HN_, { thing: () => { f.bone('cane'); R.clip(f, `M${cx - 12},540H${cx + 12}V640H${cx - 12}Z`, () => U.stamp(H, 'cane', [31], [293, 448], [cx, top], 43.2)); f.bone('hand_n'); } }));
  return f;
}
// a strip of marten fur along pts: a soft body and long locks that break its edge, as on the standing gown
function fur(f, pts, w) {
  const hairs = (p, dir, l) => { const d = norm(dir), t = [-d[1], d[0]]; f.stroke([p, add(add(p, mul(d, l * 0.5)), mul(t, 1.2)), add(add(p, mul(d, l)), mul(t, (f.r() - 0.5) * 4))], 4.6, INK, { taper: 'start' }); for (const o of [-1.1, 0.3, 1.3]) f.stroke([add(p, mul(t, o)), add(add(p, mul(d, l * 0.5)), mul(t, o * 1.3 + 0.8)), add(add(p, mul(d, l * (0.8 + f.r() * 0.3))), mul(t, o * 2 + (f.r() - 0.5) * 3))], 2.2, ['#54402e', '#6e543c', '#3a281a', '#8a7054'][Math.floor(f.r() * 4)], { taper: 'start' }); };
  const S = R.spline(pts, 5), L = S.filter((_, i) => i % 2 === 0), P = [], Q = []; S.forEach((q, i) => { const d = norm(sub(S[Math.min(S.length - 1, i + 1)], S[Math.max(0, i - 1)])), n = [-d[1], d[0]]; P.push(add(q, mul(n, w * 0.4))); Q.push(add(q, mul(n, -w * 0.4))); });
  f.part([...P, ...Q.reverse()], { fill: '#4e3828', tex: 'hatch' + f.o.seed, texOp: 0.4, shadow: '#1a100a', light: '#7a6048', inkW: 1, inkHeavy: 1.6 });
  for (let i = 0; i < L.length - 1; i++) for (const g of [-1, 1]) { const d = norm(sub(L[i + 1], L[i])), n = [-d[1], d[0]]; for (let k = 0; k < 2; k++) hairs(add(lerp(L[i], L[i + 1], f.r()), mul(n, g * w * f.r() * 0.34)), add(mul(n, g * (0.35 + f.r() * 0.6)), mul(d, 0.7 + f.r() * 0.5)), 7 + f.r() * 7); }
  for (let i = 0; i < L.length; i += 2) f.line([L[i], add(L[i], [(f.r() - 0.5) * 8, 5 + f.r() * 4])], 0.9, '#b8a488', { op: 0.55 });
}
// ---- THE TRANSMUTER: at ease on one hip, the elbow on the low pack, the long gown fallen open over the legs; the crucible stands on the ground before the feet, and the alembic goes round in the raised hand against the light of the fire
const ST2 = { HN: [254, 520], KN: [232, 630], AN: [206, 746], HF: [322, 524], KF: [376, 612], AF: [372, 746] };
function transmuter() {
  const f = base(753), T = n => n + 753, st = path('transmuter'), body = { at: P0, to: [238, 746], turn: -40 }, H = R.from(f, st, body), BP = R.where(body), nk = BP(NK), head = { at: NK, to: nk, turn: 15 };
  const G = [318, 560];
  const HF_ = { side: 'L', L: 72, dir: -30, back: 160, glove: true, skin: gloveD, bar: 0.14, anchor: 'bar' }, gf = hand(f, G, Object.assign({ dry: true }, HF_));
  const J = { P: [238, 746], W: BP([300, 490]), neck: nk, SN: BP([252, 306]), SF: BP([346, 300]), HN: [252, 752], KN: [340, 688], AN: [366, 750], HF: [262, 738], KF: [352, 740], AF: [414, 757] };
  J.EN = [70, 722]; J.WN = [148, 738]; J.EF = [250, 626]; J.WF = gf.wrist;
  joints(f, J); f.joint('flask', G, 'hand_f').joint('crucible', [300, 789], null).joint('apron', J.W, 'pelvis').joint('casket', [150, 789], null);
  R.onGround(f, [[22, 150], [150, 390], [350, 430], [396, 440]], 790, { reach: 30 });
  f.bone('root'); R.pack(f, [14, 736, 158, 791], { seat: [70, 34, 8], roll: 0, col: '#5e5342', hide: '#46301f', straps: [0.2, 0.86] });
  U.soft(f, [[40, 740], [130, 742], [156, 752], [120, 760], [50, 752]], 0.5, 3);
  { const i0 = f.out.length; leg(f, H, 'f', ST2, J, { t: [2], s: [3, 4, 10, 12], o: [5, 11, 13] }, -76); shade(f, i0, 0.2); }
  // seat, trunk
  f.bone('pelvis'); f.part([[178, 720], [220, 700], [280, 700], [300, 744], [292, 784], [230, 791], [180, 788], [166, 760]], { fill: '#2c2420', tex: T('mottle'), texOp: 0.5, maxShade: 14 });
  // the raised arm: slashed puff, green sleeve, gauntlet
  U.limbTo(f, H, 'upperarm_f', [16], [346, 300], [407, 426], J.SF, J.EF); U.limbTo(f, H, 'forearm_f', [17], [407, 426], [481.8, 395.8], J.EF, J.WF); U.limbTo(f, H, 'upperarm_f', [18], [346, 300], [407, 426], J.SF, J.EF);
  gaunt(f, 'forearm_f', J.EF, J.WF, 0.5, 38, 27, gloveD);
  H.seat(body).put('torso', 22, 23);
  // the near knee drawn up, its boot planted; the far leg runs out behind it
  leg(f, H, 'n', ST2, J, { t: [6], s: [7, 8, 14], o: [9, 15] }, 0);
  // the gown
  const gc = V2.dye('#2c2420', { d: '#0e0a08', l: '#8a7866', dd: '#060403' });
  f.bone('apron'); { const Q = [BP([236, 478]), BP([300, 480]), BP([386, 470]), [304, 672], [322, 656], [344, 654], [361, 666], [364, 688], [350, 704], [340, 726], [338, 752], [344, 774], [336, 788], [318, 783], [298, 791], [268, 785], [240, 792], [212, 786], [184, 791], [162, 786], [152, 768], [166, 748]];
    const d = f.part(Q, V2.wool(f, gc, { maxShade: 14, inkHeavy: 3.8, tex: T('mottle'), texOp: 0.5 }));
    R.clip(f, d, () => { for (let i = 0; i < 7; i++) for (let j = 0; j < 4; j++) { if (f.r() < 0.2) continue; const q = [186 + i * 28 + (j % 2) * 14, 700 + j * 22]; f.line([add(q, [0, -6]), add(q, [4, -1]), add(q, [0, 5]), add(q, [-4, -1]), add(q, [0, -6])], 1, '#5e5244', { op: 0.55 }); }
      V2.plane(f, [[256, 712], [296, 682], [330, 662], [348, 668], [330, 696], [284, 728]], gc, 0.28); V2.plane(f, [[184, 744], [216, 722], [250, 728], [236, 756], [196, 768]], gc, 0.22);
      V2.fold(f, [[322, 664], [318, 716], [326, 780]], 14, gc, { open: 1 }); V2.fold(f, [[262, 690], [292, 734], [306, 788]], 16, gc, { open: 1 }); V2.fold(f, [[230, 712], [248, 748], [252, 790]], 15, gc, { open: 1 }); V2.fold(f, [[204, 736], [210, 762], [198, 790]], 13, gc, { open: 1 }); V2.fold(f, [[344, 664], [334, 700], [334, 744]], 10, gc, { open: 1 }); V2.crease(f, [[270, 700], [300, 704], [326, 722]], 3);
      // the velvet guard, with its braid
      const g = [[150, 764], [186, 772], [212, 766], [240, 773], [270, 765], [298, 772], [324, 763], [352, 766], [368, 758], [390, 742]]; f.flat([...g, [400, 800], [150, 800]], '#141013', { op: 0.9 }); f.line(g, 1.5, brass, { op: 0.9 }); f.line(g.map(q => add(q, [0, 5])), 1.1, brass, { op: 0.7, dash: '3 2' }); for (const x of [200, 256, 312, 356]) f.stroke([[x, 764], [x + 2, 778], [x - 2, 794]], 4, '#000'); for (const x of [180, 228, 284, 336]) f.flat([[x, 774], [x + 10, 772], [x + 8, 784], [x - 1, 785]], '#5a5056', { op: 0.5 });
      f.flat([[140, 776], [400, 776], [400, 800], [140, 800]], '#2a1e12', { op: 0.35 }); }); }
  fur(f, [BP([388, 470]), [306, 668], [328, 655], [350, 659], [361, 680], [349, 704], [340, 732], [341, 762], [340, 784]], 15);
  H.seat(body).put('torso', 27, 32); { const S = { at: [240, 486], to: BP([246, 486]), turn: -10 }; R.clip(f, poly(R.where(S), [[251, 470], [300, 470], [300, 560], [251, 560]]), () => H.seat(S).put('pelvis', 28)); } H.seat({ at: [300, 494], to: BP([302, 494]), turn: -10 }).put('pelvis', 29); H.seat({ at: [372, 498], to: BP([372, 494]), turn: -22 }).put('pelvis', 30);
  H.seat(head).put('head', 39); H.seat(body).put('torso', 40); H.seat(head).put('head', 41); lidDown(f, head, 0.03, 0.26, mix(skin, '#5a3a30', 0.3));
  // the casket set down by the pack; the crucible on the ground, its chains dropped over the rim
  U.soft(f, [[90, 786], [176, 784], [182, 792], [88, 793]], 0.6, 2.4); H.seat({ at: [206, 514], to: [132, 790], turn: 0 }).put('casket', 0);
  { const c = [300, 789]; U.soft(f, [[266, 784], [334, 783], [338, 792], [264, 793]], 0.6, 2.4); f.bone('crucible'); R.clip(f, `M${c[0] - 60},${c[1] - 64}H${c[0] + 70}V820H${c[0] - 60}Z`, () => H.seat({ at: [204, 617], to: c, turn: 0 }).put('crucible', 33)); RA.chain(f, [add(c, [-31, -52]), add(c, [-38, -34]), add(c, [-36, -14]), add(c, [-44, -3]), add(c, [-56, -1])], 4.4); { const e = ell(add(c, [-68, -2]), 13, 4.4, -0.06, 18); f.line([...e, e[0]], 5.4, INK); f.line([...e, e[0]], 3, '#5e6266'); f.line(e.slice(9, 15), 1.1, '#a8acb0', { op: 0.8 }); } }
  // the alembic, swirled in the raised glove
  f.bone('hand_f'); hand(f, G, Object.assign({}, HF_, { thing: () => { H.seat({ at: [496, 390], to: G, turn: 0 }).put('flask', 20); f.bone('hand_f'); } }));
  // the near arm: puff, elbow on the pack, the glove hanging over its edge
  U.limbTo(f, H, 'upperarm_n', [35], [252, 306], [186, 388], J.SN, J.EN); U.limbTo(f, H, 'forearm_n', [36], [186, 388], [206, 472], J.EN, J.WN); U.limbTo(f, H, 'upperarm_n', [34], [252, 306], [186, 388], J.SN, J.EN); gaunt(f, 'forearm_n', J.EN, J.WN, 0.42, 42, 28);
  U.soft(f, [[150, 744], [176, 748], [196, 770], [190, 784], [168, 776], [150, 758]], 0.5, 2.6); f.bone('hand_n'); hand(f, J.WN, { side: 'R', L: 74, dir: 34, back: 52, glove: true, skin: glove, flex: [[22, 26, 14], [28, 30, 16], [32, 32, 18], [36, 36, 20]], spread: 5, thumb: { a: 40, t: 30, b1: 10, b2: 10 } });
  return f;
}
module.exports = { heroes: [
  { key: 'alchemist', name: 'The Alchemist, resting', w: 600, h: 820, build: alchemist, standing: own },
  { key: 'alchemist__apothecary', name: 'The Apothecary, resting', w: 600, h: 820, build: apothecary, standing: path('apothecary') },
  { key: 'alchemist__plaguewright', name: 'The Plaguewright, resting', w: 600, h: 820, build: plaguewright, standing: path('plaguewright') },
  { key: 'alchemist__transmuter', name: 'The Transmuter, resting', w: 600, h: 820, build: transmuter, standing: path('transmuter') },
] };
