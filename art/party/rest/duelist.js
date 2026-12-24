// The Duelist and his three paths at rest. Heads, trunks, legs, boots and weapons are the standing figures' own pieces, set down (kit_rest.from, kit_puppet); arms, hands, laps and hangings are drawn anew.
'use strict';
const E = require('../engine'), B = require('../body'), G = require('../gear'), T2 = require('../worlds/kit_touch2'), V2 = require('../worlds/kit_vessel2'), R = require('./kit_rest'), U = require('./kit_puppet'), { hand, held } = require('./kit_hands'), { split, side } = require('../dirAC');
const { add, sub, mul, lerp, rot, mix, ell, norm, lp, plate, Fig } = E, INK = R.INK;
const own = () => require('../dirAC').heroes.find(h => h.key === 'duelist').build(), path = k => () => require('../worlds/hero_paths_A').heroes.find(h => h.key === 'duelist_' + k).build();
const leath = '#3b302a', leathL = '#4d4038', boot = '#3a2a1f', red = '#8e1f17', skin = '#c79a78', glove = '#2f241d', shirt = '#b4ab97', shirtD = '#968c78', PALE = '#dcb396', smock = '#a08c70', smockD = '#7e6c54', apr = '#4e3420', aprD = '#36241a', hide = '#4e3828';
const base = seed => new Fig({ mode: 'ink', seed, ink: INK, shadowTint: '#2a1f2a', keyTint: '#fff3d8', rim: null, grimeY: 742, groundY: 790, mud: '#3a2a18', wobble: 1.8, inkW: 1.6, inkHeavy: 3.6 });
// the standing legs: near and far joints
const ST = { P: [282, 466], HN: [296, 469], KN: [372, 606], AN: [402, 742], HF: [264, 458], KF: [214, 602], AF: [156, 744] };
function joints(f, J) {
  f.joint('pelvis', J.P).joint('torso', J.W, 'pelvis').joint('head', J.neck, 'torso').joint('hair_queue', J.queue || J.neck, 'head');
  for (const s of ['n', 'f']) { const c = s.toUpperCase(); f.joint('upperarm_' + s, J['S' + c], 'torso').joint('forearm_' + s, J['E' + c], 'upperarm_' + s).joint('hand_' + s, J['W' + c], 'forearm_' + s).joint('thigh_' + s, J['H' + c], 'pelvis').joint('shin_' + s, J['K' + c], 'thigh_' + s).joint('foot_' + s, J['A' + c], 'shin_' + s); }
}
// a leg of the standing man: thigh, shin and foot runs t, s, o turned into place; ft: how far the foot is turned from flat
function leg(f, H, sfx, J, r, ft, o = {}) {
  const c = sfx.toUpperCase(), i0 = f.out.length, b = '_' + sfx, h = J['H' + c], k = J['K' + c], a = J['A' + c], shin = () => { U.limbTo(f, H, 'shin' + b, r.s, ST['K' + c], ST['A' + c], k, a, { k: o.kw || 1 }); }, foot = () => U.stamp(H, 'foot' + b, [r.o], ST['A' + c], a, ft), thigh = () => { U.limbTo(f, H, 'thigh' + b, [r.t], ST['H' + c], ST['K' + c], h, k, { k: o.kt || 1 }); if (sfx === 'f') T2.thighCloth(f, h, k, 54, 34, mix('#4a4038', '#000', 0.15), { seam: false }); };
  if (o.shinFirst) { shin(); if (!o.hideFoot) foot(); thigh(); } else { thigh(); if (o.under) o.under(); shin(); foot(); }
}
const shadeBones = (f, i0, op, col = '#120c12') => { for (let i = i0; i < f.out.length; i++) { const id = f.id('sd'); f.defs.push(`<filter id="${id}" x="-5%" y="-5%" width="110%" height="110%"><feFlood flood-color="${col}" flood-opacity="${op}" result="c"/><feComposite in="c" in2="SourceAlpha" operator="in" result="d"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="d"/></feMerge></filter>`); f.out[i] = `<g filter="url(#${id})">${f.out[i]}</g>`; } };
const cuff = (f, A, W, t0, t1, w0, w1, col) => { f.part(plate(A, W, t0, t1, w0, w1), { fill: col, shade: 0.4 }); f.line([lp(A, W, t0 + 0.05, w0 * 0.46), lp(A, W, t0 + 0.07, 0), lp(A, W, t0 + 0.05, -w0 * 0.46)], 1.1, mix(col, '#e8d0a8', 0.35), { op: 0.7 }); };

// nothing drawn since mark i0 shows below the ground line
const above = (f, i0, y = 789.5) => { const id = f.id('gl'); f.defs.push(`<clipPath id="${id}"><path d="M-100,0H800V${y}H-100Z"/></clipPath>`); for (let i = i0; i < f.out.length; i++) f.out[i] = `<g clip-path="url(#${id})">${f.out[i]}</g>`; };
// ---- THE DUELIST: down on the ground, leaning back on his left hand, near knee up, that forearm over it; the rapier hangs from his fingers with its point on the ground, and he rolls the pommel round and round
function duelist() {
  const f = base(112), T = n => n + 112, body = { at: ST.P, to: [246, 738], turn: -28 }, H = R.from(f, own, body), BP = R.where(body), nk = BP([277.7, 254.6]), head = { at: [277.7, 254.6], to: nk, turn: 8 };
  const J = { P: [246, 738], W: BP([285.9, 446]), neck: nk, SN: add(BP([295, 283]), [-1, 8]), SF: BP([247.5, 290]), HN: [262, 740], KN: [332, 606], AN: [366, 742], HF: [252, 742], KF: [382, 716], AF: [470, 752] };
  J.EN = [252, 602]; J.WN = [324, 580]; J.EF = [98, 692]; J.WF = [90, 768]; J.queue = R.where(head)([254, 202]);
  joints(f, J); f.joint('cape', BP([235.4, 281.3]), 'torso').joint('rapier', [488, 786], null).joint('dagger', [330, 782], null);
  R.onGround(f, [[34, 96], [190, 322], [346, 430], [470, 502]], 790, { reach: 40 });
  // the half cape has slid down behind him: from the far shoulder to the ground, and out along it
  f.bone('cape'); { const c = '#24201f', C = [BP([262, 268]), BP([228, 280]), [92, 632], [66, 680], [46, 728], [30, 768], [14, 786], [30, 791], [70, 789], [112, 792], [160, 789], [206, 791], [226, 770], [214, 700], [176, 640]];
    const d = f.part(C, { fill: c, tex: T('weave'), texOp: 0.4 }); R.clip(f, d, () => { for (const l of [[[118, 620], [84, 700], [52, 778]], [[138, 630], [112, 712], [96, 786]], [[158, 640], [150, 720], [148, 788]], [[182, 660], [182, 730], [190, 788]]]) T2.fold(f, l, 9, '#2c2726', { lit: 0.16, crease: false }); f.flat([[10, 782], [80, 780], [150, 784], [230, 780], [230, 800], [10, 800]], '#0a0708', { op: 0.35 }); });
    f.part([BP([232, 279]), [86, 634], [58, 684], [38, 730], [22, 766], [10, 785], [18, 791], [32, 788], [48, 752], [68, 700], [94, 650]], { fill: red, shade: 0.4, inkW: 1 }); }   // the red lining at its edge
  // the empty scabbard, on the ground behind him
  f.bone('pelvis'); { const a = [214, 764], b = [118, 783]; f.part([add(a, [0, -7]), add(b, [0, -3.6]), add(b, [-7, 0]), add(b, [0, 3.6]), add(a, [0, 7])], { fill: '#1d1612', shade: 0.35, inkW: 1.2 }); f.line([add(a, [-6, -4]), add(b, [4, -1.6])], 1, '#6a5a4a', { op: 0.6 }); }
  // the far arm is the prop, straight down behind the hip, the glove spread on the ground
  U.soft(f, [[36, 786], [92, 780], [104, 787], [60, 792]], 0.6, 2); hand(f, [J.WF[0] + 2, 752], { side: 'L', L: 72, dir: 153, back: -50, pitch: 16, flex: [[8, 6, 4], [10, 8, 4], [14, 8, 4], [18, 8, 4]], spread: 9, thumb: { a: 46, t: 12, b1: 6, b2: 4 }, glove: true, skin: '#40342c' });
  cuff(f, J.EF, J.WF, 0.55, 1.0, 34, 30, '#241c17');
  const farC = mix(leath, '#120c10', 0.12); T2.setSleeve(f, J.SF, J.EF, J.WF, [44, 40, 32, 33, 25], farC, ['upperarm_f', 'forearm_f'], split, side, { tex: 'mottle', full: 0.25 }); f.bone('forearm_f'); cuff(f, J.EF, J.WF, 0.6, 0.97, 34, 30, '#241c17');
  // far leg, out along the ground, the heel down and the toe up
  { const i0 = f.out.length; leg(f, H, 'f', J, { t: 7, s: [9], o: 10 }, -62); shadeBones(f, i0, 0.2); }
  // trunk, sash and belt; the sash's tails and the buckle's own things are redrawn lying
  H.seat(body).put('torso', 3, 11);
  f.bone('pelvis'); f.part([[204, 716], [240, 712], [282, 716], [300, 744], [292, 780], [262, 790], [220, 789], [200, 776], [194, 744]], { fill: '#4a4038', tex: T('weave'), texOp: 0.3, cast: false }); T2.fold(f, [[214, 730], [222, 756], [250, 778]], 5, '#4a4038'); T2.fold(f, [[236, 726], [252, 748], [282, 764]], 4.4, '#4a4038');   // the seat, pressed on the ground
  { const q = [[196, 408], [340, 408], [340, 486], [246, 486], [240, 462], [196, 462]].map(BP); R.clip(f, 'M' + q.map(p => p.join(',')).join('L') + 'Z', () => { H.seat(body).put('pelvis', 12); }); }
  { const a = BP([232, 440]); U.band(f, [a, [178, 744], [166, 768], [142, 782], [108, 787]], [15, 17, 17, 16, 15], mix(red, '#000', 0.15)); U.band(f, [add(a, [6, 2]), [192, 752], [186, 776], [170, 786], [150, 789]], [13, 16, 16, 15, 13], red); }
  // near leg: the knee up, the boot flat
  leg(f, H, 'n', J, { t: 13, s: [15], o: 16 }, 0);
  f.bone('shin_n');
  // the dagger, wiped and laid down
  f.bone('dagger'); U.soft(f, [[250, 786], [330, 783], [352, 788], [300, 793]], 0.5, 2); U.stamp(H, 'dagger', [5], [204, 204], [262, 784], 137, 0.94);
  // head
  H.seat(head).put('head', 18); U.stamp(H, 'hair_queue', [19], [258, 200], R.where(head)([258, 200]), -6); H.seat(head).put('head', 20);
  { const hf = E.frame([296, 210], -0.1, 96); f.bone('head'); R.lid(f, R.where(head), hf, [[0.055, -0.058], [0.11, -0.09], [0.172, -0.062], [0.112, -0.032]], 0.5, mix(skin, '#5a3a30', 0.35), 1.4); }
  // the rapier hangs from finger and thumb over the knee; its point is on the ground
  const HO = { side: 'R', L: 80, dir: 40, back: 112, pitch: 6, flex: [[22, 30, 16], [26, 34, 18], [38, 42, 24], [48, 48, 28]], spread: 4, thumb: { touch: 'index' }, anchor: 'wrist', glove: true, skin: '#40322a' }, at = add(J.WN, [6, 0]), gp = hand(f, at, Object.assign({ dry: true }, HO)) .pinch;
  const gA = Math.atan2(518 - 396, 588 - 446), tip = [gp[0] + Math.sqrt(219 * 219 - (786 - gp[1]) ** 2), 786], tA = Math.atan2(tip[1] - gp[1], tip[0] - gp[0]), rs = { at: [421, 376], to: gp, turn: (tA - gA) * 180 / Math.PI };
  U.soft(f, [[tip[0] - 34, 789], [tip[0] - 4, 785], [tip[0] + 2, 789], [tip[0] - 20, 792]], 0.6, 2);
  hand(f, at, Object.assign({ zThing: -0.07, thing: () => { H.seat(rs).put('rapier', 24, 26); f.bone('hand_n'); } }, HO));
  T2.setSleeve(f, J.SN, J.EN, J.WN, [50, 44, 34, 36, 25], leath, ['upperarm_n', 'forearm_n'], split, side, { tex: 'mottle', full: 0.3, after: ({ pu }) => { for (const x of [-10, -1, 8]) { const l = [pu(0.2, x), pu(0.38, x * 1.25), pu(0.58, x)]; f.stroke(l, 8, INK); f.stroke(l, 5, '#8d877b'); f.stroke(l.map(q => add(q, [1, 1.4])), 1.6, '#57524a'); } } });
  f.bone('forearm_n'); cuff(f, J.EN, J.WN, 0.64, 1.08, 33, 37, '#241c17');
  return f;
}

// the standing belt and sash without what hangs from them
const girdle = (f, H, body, run, box) => { f.bone('pelvis'); const q = (box || [[196, 408], [346, 408], [346, 500], [252, 500], [240, 462], [196, 462]]).map(R.where(body)); R.clip(f, 'M' + q.map(p => p.join(',')).join('L') + 'Z', () => { H.seat(body).put('pelvis', run); }); };
const lidDown = (f, head, k = 0.5) => { const hf = E.frame([296, 210], -0.1, 96); f.bone('head'); R.lid(f, R.where(head), hf, [[0.055, -0.058], [0.11, -0.09], [0.172, -0.062], [0.112, -0.032]], k, mix(skin, '#5a3a30', 0.35), 1.4); };

// ---- THE BLADEDANCER: sat back on the heels, back straight, the side-sword over the knees; the end of the long sash goes down the blade in the right hand. The other sword lies sheathed behind
function bladedancer() {
  const f = base(713), T = n => n + 713, st = path('bladedancer'), body = { at: ST.P, to: [228, 706], turn: 5 }, H = R.from(f, st, body), BP = R.where(body), nk = BP([277.7, 254.6]), head = { at: [277.7, 254.6], to: nk, turn: 17 };
  const J = { P: [228, 706], W: BP([285.9, 446]), neck: nk, SN: BP([295, 283]), SF: add(BP([247.5, 290]), [16, 2]), HN: [240, 708], KN: [376, 758], AN: [240, 774], HF: [246, 704], KF: [398, 757], AF: [266, 775] };
  J.EN = add(J.SN, [34, 84]); J.WN = [357, 671]; J.EF = [292, 612]; J.WF = [330, 674]; J.queue = R.where(head)([258, 200]);
  joints(f, J); f.joint('plume', R.where(head)([250, 170]), 'head').joint('rapier', [340, 686], null).joint('sash', [410, 692], 'hand_n');
  R.onGround(f, [[110, 178], [168, 412]], 790, { reach: 40 });
  H.seat(head).put('plume', 0);
  // the second sword, sheathed, on the ground behind; the thrown tail of the sash across it
  f.bone('pelvis'); { const a = [206, 776], b = [92, 786], d = norm(sub(b, a)), n = [-d[1], d[0]]; U.soft(f, [[70, 788], [140, 784], [210, 784], [210, 793], [80, 793]], 0.5, 2); f.part([add(a, mul(n, 6)), add(b, mul(n, 3.4)), add(b, mul(d, 5)), add(b, mul(n, -3.4)), add(a, mul(n, -6))], { fill: '#2a201a', shade: 0.35, inkW: 1.2, hatch: false }); f.part([add(add(b, mul(d, -12)), mul(n, 4.4)), add(b, mul(n, 4)), add(b, mul(d, 7)), add(b, mul(n, -4)), add(add(b, mul(d, -12)), mul(n, -4.4))], { fill: '#8a8680', shade: 0.35, inkW: 1, cast: false, hatch: false }); f.line([add(a, mul(n, 3)), add(b, mul(n, 1.6))], 1, '#6a5a4a', { op: 0.6 }); }
  { const a = BP([240, 432]); U.band(f, [a, [172, 706], [160, 748], [140, 776], [110, 781], [86, 786]], [14, 16, 17, 8, 15, 14], mix(red, '#000', 0.12), { tw: [0.52, 0.7], fringe: true }); }
  // far leg, then the seat, the trunk and the girdle
  { const i0 = f.out.length; leg(f, H, 'f', J, { t: 8, s: [10], o: 11 }, 150, { shinFirst: true, hideFoot: true }); shadeBones(f, i0, 0.16); f.bone('thigh_f'); f.stroke([[390, 741], [401, 743], [407, 751], [405, 761]], 3, '#b09c80', { op: 0.6 }); f.flat([[392, 745], [401, 746], [406, 755], [402, 764], [393, 762]], '#a08a6e', { op: 0.3 }); }
  T2.setSleeve(f, J.SF, J.EF, J.WF, [52, 50, 42, 42, 27], shirtD, ['upperarm_f', 'forearm_f'], split, side, { full: 0.85 });
  // sat back on the heels: the boot under the haunch, sole up, then the seat on it, then the thigh
  leg(f, H, 'n', J, { t: 14, s: [16], o: 17 }, 149, { shinFirst: true });
  { const c = '#5a5044'; f.bone('pelvis'); const d = f.part([[188, 676], [236, 670], [292, 676], [316, 700], [306, 726], [268, 740], [226, 748], [194, 742], [176, 722], [176, 698]], { fill: c, tex: T('weave'), texOp: 0.35, shade: 0.34, maxShade: 14, inkHeavy: 3 }); R.clip(f, d, () => { T2.fold(f, [[196, 700], [204, 726], [230, 742]], 6, c); T2.fold(f, [[222, 694], [240, 712], [274, 722]], 6, c); }); f.flat([[262, 684], [300, 690], [326, 712], [310, 736], [272, 742], [250, 720]], c, { op: 0.96 }); f.flat([[262, 684], [300, 690], [326, 712], [310, 736], [272, 742], [250, 720]], `url(#weave${f.o.seed})`, { op: 0.35 }); T2.fold(f, [[244, 706], [276, 708], [316, 720]], 6, c); T2.fold(f, [[250, 730], [284, 728], [322, 738]], 5, c); f.stroke([[288, 692], [326, 706], [356, 724]], 4, '#b0a48c', { op: 0.36 }); f.stroke([[196, 748], [240, 752], [290, 748], [330, 756]], 5, '#120c0a', { op: 0.55 }); }
  H.seat(body).put('torso', 12); f.bone('pelvis'); f.part([[184, 668], [212, 676], [214, 700], [198, 714], [180, 710], [172, 692]], { fill: shirtD, tex: T('weave'), texOp: 0.4, shade: 0.45 }); girdle(f, H, body, 13, [[232, 408], [346, 408], [346, 490], [268, 490], [262, 456], [246, 452], [232, 446]]);
  // the sash's long tail: from the knot over the lap and up to the hand
  { const a = BP([246, 438]); f.bone('pelvis'); U.soft(f, [[244, 706], [266, 724], [300, 730], [340, 720], [380, 712], [380, 722], [330, 732], [262, 732]], 0.4, 3); U.band(f, [a, [238, 698], [262, 716], [296, 722], [332, 712], [364, 706], [398, 692]], [12, 13, 15, 16, 10, 13, 15], mix(red, '#000', 0.06), { tw: [0.6, 0.74] }); }
  // the blade over both knees, its hilt in the left hand
  const HF = { side: 'L', L: 74, dir: 62, back: 168, bar: 0.05, glove: true, skin: leathL }, gf = [340, 694];
  U.soft(f, [[356, 712], [388, 716], [404, 728], [398, 738], [356, 724]], 0.45, 2.4);
  hand(f, gf, Object.assign({ thing: () => { U.limbTo(f, H, 'rapier', [25, 27], [423, 378], [588, 518], gf, [530, 702]); f.bone('hand_f'); } }, HF));
  f.bone('forearm_f'); cuff(f, J.EF, J.WF, 0.72, 1.0, 29, 30, '#6a604e');
  // the cloth folded over the blade, the hand closed on it
  f.bone('sash'); { const c = red, up = q => q.map(v => add(v, [-6, -8])); f.part(up([[394, 694], [412, 688], [436, 690], [444, 700], [440, 718], [444, 738], [432, 744], [424, 734], [414, 742], [404, 732], [398, 716]]), { fill: c, tex: T('weave'), texOp: 0.35, shade: 0.4, maxShade: 8, hatch: false }); for (const l of [[[408, 694], [406, 714], [412, 738]], [[424, 692], [426, 712], [432, 740]]]) T2.fold(f, up(l), 4.6, c); f.line(up([[396, 709], [420, 711], [441, 711]]), 1.6, '#3a0c08', { op: 0.8 }); }
  f.bone('hand_n'); hand(f, J.WN, { side: 'R', L: 76, dir: 24, back: 58, pitch: 6, flex: [[34, 46, 22], [38, 48, 24], [42, 50, 26], [48, 52, 28]], spread: 5, thumb: { a: 40, t: 40, b1: 10, b2: 10 }, glove: true, skin: '#40322a', on: [2, 4, 0.4] });
  H.seat(head).put('head', 19); U.stamp(H, 'hair_queue', [20], [258, 200], R.where(head)([258, 200]), 4); H.seat(head).put('head', 21); lidDown(f, head, 0.55);
  T2.setSleeve(f, J.SN, J.EN, J.WN, [58, 58, 46, 48, 30], shirt, ['upperarm_n', 'forearm_n'], split, side, { full: 0.9 });
  f.bone('forearm_n'); cuff(f, J.EN, J.WN, 0.78, 1.08, 34, 38, '#241c17');
  return f;
}

// ---- THE EXECUTIONER: on the right knee, bowed to the great sword that stands on its point under both hands; the hood rests against the grip
function executioner() {
  const f = base(714), T = n => n + 714, st = path('executioner'), body = { at: ST.P, to: [226, 640], turn: 24 }, H = R.from(f, st, body), BP = R.where(body), nk = BP([277.7, 254.6]), head = { at: [277.7, 254.6], to: nk, turn: 46 };
  const J = { P: [226, 640], W: BP([285.9, 446]), neck: nk, SN: BP([295, 283]), SF: add(BP([247.5, 290]), [26, 0]), HN: [234, 642], KN: [286, 772], AN: [150, 764], HF: [240, 636], KF: [388, 604], AF: [404, 742] };
  const GH = [430, 498], a0 = 0.86, a1 = Math.asin(288 / 291.5), sw = { at: [392, 402], to: GH, turn: (a1 - a0) * 180 / Math.PI }, sd = [Math.cos(a1), Math.sin(a1)], hn = sub(GH, mul(sd, 20)), hf = sub(GH, mul(sd, 56));
  J.EN = add(J.SN, [38, 78]); J.WN = add(hn, [-26, 14]); J.EF = add(J.SF, [70, 62]); J.WF = add(hf, [-20, 22]);
  joints(f, J); f.joint('rapier', add(GH, mul(sd, 288)), null).joint('noose', BP([345, 433]), 'torso');
  R.onGround(f, [[78, 170], [254, 318], [386, 466]], 790, { reach: 40 });
  H.put('torso', 0);
  { const i0 = f.out.length; leg(f, H, 'f', J, { t: 3, s: [5], o: 6 }, 0); shadeBones(f, i0, 0.16); }
  T2.bareArm(f, J.SF, J.EF, J.WF, [44, 36, 28, 30, 21], mix(PALE, '#3a2a38', 0.22), ['upperarm_f', 'forearm_f'], split, side);
  { const i0 = f.out.length; leg(f, H, 'n', J, { t: 9, s: [11], o: 12 }, 131, { shinFirst: true }); above(f, i0); }
  H.seat(body).put('torso', 7);
  { const a = BP([236, 440]); U.band(f, [a, [172, 640], [170, 690], [178, 742]], [15, 18, 18, 17], mix(red, '#000', 0.15)); U.band(f, [add(a, [8, 2]), [190, 644], [194, 700], [200, 764]], [14, 17, 17, 16], red); }
  girdle(f, H, body, 8);
  // the apron: from the strap over the raised thigh, breaking at the knee, and down the open side
  { f.bone('pelvis'); const wl = BP([284, 440]), wr = BP([346, 436]), A = [wl, wr, [342, 590], [376, 578], [402, 580], [414, 598], [416, 640], [412, 690], [408, 716], [380, 726], [348, 722], [318, 728], [288, 716], [262, 706], [246, 680], [244, 640]];
    const d = f.part(A, { fill: hide, shade: 0.4, maxShade: 14, tex: T('mottle'), texOp: 0.6, k: 0.8 }); R.clip(f, d, () => {
      f.flat([[262, 612], [320, 594], [380, 584], [406, 590], [404, 612], [360, 620], [300, 636], [262, 640]], '#8a6a4e', { op: 0.34 }); f.flat([[250, 672], [300, 656], [360, 640], [420, 630], [420, 740], [250, 730]], '#120c0c', { op: 0.3 });
      for (const [l, w] of [[[[396, 596], [402, 640], [396, 716]], 7], [[[368, 612], [370, 660], [360, 722]], 9], [[[332, 626], [330, 672], [322, 726]], 9], [[[294, 642], [290, 680], [286, 716]], 9], [[[262, 620], [292, 612], [336, 612]], 6]]) T2.fold(f, l, w, hide);
      f.flat([[344, 600], [362, 594], [372, 612], [366, 650], [370, 690], [360, 712], [352, 690], [350, 650], [340, 624]], '#3a0a06', { op: 0.55 }); f.spatter([366, 630], 26, 14, '#4a0c08'); f.flat([[300, 690], [318, 684], [316, 716], [302, 716]], '#3a0a06', { op: 0.5 });
      const hem = [[408, 716], [380, 726], [348, 722], [318, 728], [288, 716], [262, 706]]; f.line(hem.map(q => add(q, [0, -2])), 5, '#7a5a40', { op: 0.85 }); f.stitches(hem.map(q => add(q, [0, -9])), '#a08868', 0.9); });
    const s0 = [BP([282, 436]), BP([350, 432]), BP([350, 442]), BP([282, 447])]; f.part(s0.map(q => [...q, 1]), { fill: '#2a1c12', shade: 0.4, inkW: 1.1 }); const q = BP([306, 442]); U.band(f, [q, add(q, [2, 20]), add(q, [0, 40])], [5, 7, 6], red, { folds: [0.2] }); }
  // hood, its cape, the sling
  { const q = [[186, 240], [380, 230], [380, 420], [186, 420]].map(BP); f.bone('torso'); R.clip(f, 'M' + q.map(p => p.join(',')).join('L') + 'Z', () => { H.seat(body).put('torso', 15); }); }
  { const k = BP([345, 428]); f.bone('noose'); R.rope(f, [BP([336, 392]), BP([344, 412]), k], 4.6, '#8a7448'); for (let i = 0; i < 6; i++) R.rope(f, [add(k, [-6, 2 + i * 4]), add(k, [6, 1 + i * 4])], 4, i % 2 ? '#9a8458' : '#8a7448'); const h = add(k, [0, 24]); R.rope(f, [h, add(h, [-8, 9]), add(h, [-9, 27]), add(h, [-2, 41]), add(h, [7, 29]), add(h, [6, 9]), h], 4.2, '#8a7448', { cast: true }); }
  // the sword, and both hands closed on its grip over the cross
  const HD = { L: 78, bar: 0.066, glove: true };
  U.soft(f, [[GH[0] + 6, 788], [GH[0] + 40, 784], [GH[0] + 46, 789], [GH[0] + 20, 793]], 0.6, 2);
  hand(f, hf, Object.assign({ side: 'L', dir: a1 * 180 / Math.PI - 90 - 4, back: 172, skin: '#33271f', thing: () => { H.seat(sw).put('rapier', 22); f.bone('hand_f'); } }, HD));
  H.seat(head).put('head', 16, 17); { const hf = E.frame([296, 210], -0.1, 96); f.bone('head'); R.lid(f, R.where(head), hf, [[0.07, -0.076], [0.135, -0.104], [0.206, -0.076], [0.14, -0.05]], 0.72, mix(PALE, '#2a1a20', 0.45), 1.3); }
  T2.bareArm(f, J.SN, J.EN, J.WN, [56, 45, 31, 37, 23], PALE, ['upperarm_n', 'forearm_n'], split, side);
  H.seat(body).put('torso', 20);
  f.bone('hand_n'); hand(f, hn, Object.assign({ side: 'R', dir: a1 * 180 / Math.PI - 90 - 8, back: 6, skin: '#6b5038' }, HD));
  f.bone('forearm_n'); cuff(f, J.EN, J.WN, 0.7, 1.06, 30, 34, '#5c4430');
  return f;
}

// ---- THE BLOODLETTER: low on a small pack, elbows on the knees, the curved knife going up and down the free end of the belt, held taut; the bone saw leans on the pack
function bloodletter() {
  const f = base(715), T = n => n + 715, st = path('bloodletter'), body = { at: ST.P, to: [232, 650], turn: 27 }, H = R.from(f, st, body), BP = R.where(body), nk = BP([277.7, 254.6]), head = { at: [277.7, 254.6], to: nk, turn: 33 };
  const J = { P: [232, 650], W: BP([285.9, 446]), neck: nk, SN: BP([295, 283]), SF: add(BP([247.5, 290]), [30, 4]), HN: [246, 666], KN: [376, 604], AN: [372, 742], HF: [240, 660], KF: [388, 602], AF: [448, 742] };
  J.EN = [362, 574]; J.WN = [418, 546]; J.EF = [388, 546]; J.WF = [456, 562];
  joints(f, J); f.joint('rapier', [440, 546], 'hand_n').joint('strop', [476, 566], null).joint('saw', [190, 788], null);
  R.onGround(f, [[128, 318], [352, 432], [430, 508]], 790);
  { const i0 = f.out.length; leg(f, H, 'f', J, { t: 6, s: [8], o: 9 }, 0); shadeBones(f, i0, 0.2); }
  f.bone('root'); R.pack(f, [132, 690, 312, 791], { seat: [232, 66, 16], roll: 30, col: '#665844', hide: '#43301f', rollCol: '#5c5040', straps: [0.3, 0.8] });
  // the smock's back, sat on and hanging over the pack's edge
  f.bone('pelvis'); { const c = smockD, P = [BP([234, 438]), BP([256, 440]), [262, 636], [282, 668], [276, 700], [254, 712], [226, 716], [204, 730], [180, 742], [160, 736], [152, 712], [160, 676]]; const d = f.part(P, { fill: c, tex: T('weave'), texOp: 0.45, shade: 0.3, maxShade: 14, k: 0.8 }); R.clip(f, d, () => { for (const [l, w] of [[[[190, 640], [176, 684], [172, 738]], 9], [[[214, 650], [206, 690], [200, 730]], 9], [[[240, 664], [236, 694], [228, 716]], 8]]) T2.fold(f, l, w, c); f.flat([[150, 716], [200, 712], [280, 690], [280, 750], [150, 750]], '#120c0c', { op: 0.25 }); f.flat([[150, 726], [180, 732], [226, 710], [230, 722], [180, 748], [150, 744]], '#5a3a1e', { op: 0.5 }); }); }
  T2.bareArm(f, J.SF, J.EF, J.WF, [40, 34, 28, 31, 21], '#cfa27f', ['upperarm_f', 'forearm_f'], split, side); f.bone('upperarm_f'); T2.rolledSleeve(f, J.SF, J.EF, 46, 42, 0.74, mix(smock, '#120c10', 0.1));
  // the apron's skirt between the legs
  f.bone('pelvis'); { const P = [BP([300, 452]), BP([350, 448]), [352, 604], [392, 612], [408, 640], [410, 690], [404, 728], [386, 738], [366, 730], [348, 700], [320, 680]]; const d = f.part(P, { fill: mix(apr, '#120c0c', 0.12), tex: T('mottle'), texOp: 0.5, shade: 0.4, maxShade: 12, k: 0.8 }); R.clip(f, d, () => { for (const [l, w] of [[[[372, 612], [384, 670], [380, 734]], 8], [[[394, 620], [400, 670], [396, 730]], 6]]) T2.fold(f, l, w, apr); f.flat([[380, 640], [396, 648], [398, 690], [388, 716], [380, 690]], '#4a1208', { op: 0.6 }); }); }
  { const q = [[180, 220], [420, 220], [420, 452], [300, 446], [228, 422], [180, 404]].map(BP); R.clip(f, 'M' + q.map(p => p.join(',')).join('L') + 'Z', () => H.seat(body).put('torso', 10)); } girdle(f, H, body, 11, [[226, 404], [346, 404], [346, 454], [290, 452], [250, 444], [236, 434], [230, 424]]);
  leg(f, H, 'n', J, { t: 12, s: [14], o: 15 }, 0);
  // the smock's front over the near thigh, down the side of the pack, slit at the hip; the oiled apron over it to the knee
  f.bone('pelvis'); { const c = smock, P = [BP([240, 430]), BP([256, 432]), BP([286, 432]), BP([318, 428]), [308, 600], [326, 590], [352, 590], [372, 592], [380, 610], [372, 632], [360, 662], [344, 690], [322, 698], [300, 720], [276, 716], [256, 730], [234, 716], [222, 690], [218, 660]]; const d = f.part(P, { fill: c, tex: T('weave'), texOp: 0.5, shade: 0.3, maxShade: 14, k: 0.8 });
    R.clip(f, d, () => { f.flat([[234, 648], [290, 624], [350, 598], [374, 602], [366, 622], [300, 648], [240, 672]], '#e0d4b8', { op: 0.3 }); f.flat([[226, 694], [300, 672], [380, 628], [380, 740], [226, 740]], '#2a2018', { op: 0.32 });
      for (const [l, w] of [[[[350, 606], [350, 646], [336, 692]], 8], [[[318, 626], [318, 668], [302, 716]], 10], [[[284, 644], [282, 684], [276, 716]], 10], [[[250, 664], [252, 696], [256, 726]], 9]]) T2.fold(f, l, w, c); f.flat([[270, 690], [292, 680], [298, 704], [282, 720]], '#5a1810', { op: 0.5 }); f.spatter([300, 690], 22, 12, '#5a1810'); f.flat([[222, 704], [260, 716], [300, 706], [350, 676], [360, 690], [300, 730], [230, 740]], '#5a3a1e', { op: 0.45 }); });
    const Q = [[290, 634], [296, 610], [330, 592], [362, 586], [380, 592], [386, 612], [378, 636], [358, 650], [334, 654], [316, 664], [304, 640]], e = f.part(Q, { fill: apr, tex: T('mottle'), texOp: 0.5, shade: 0.35, maxShade: 12, k: 0.75 });
    R.clip(f, e, () => { f.flat([[312, 618], [350, 594], [378, 594], [376, 610], [340, 620], [314, 636]], '#a07a50', { op: 0.36 }); for (const [l, w] of [[[[362, 598], [366, 620], [358, 648]], 6], [[[334, 612], [336, 634], [330, 656]], 7]]) T2.fold(f, l, w, apr); f.flat([[326, 624], [344, 616], [350, 634], [338, 648], [328, 640]], '#4a1208', { op: 0.6 }); }); f.line([[380, 612], [373, 633], [356, 645], [334, 649], [317, 658]], 1.3, '#c8a070', { op: 0.6 }); }
  girdle(f, H, body, 11, [[226, 404], [346, 404], [346, 454], [290, 452], [250, 444], [236, 434], [230, 424]]); { const l = [BP([216, 446]), BP([250, 452]), BP([290, 450]), BP([326, 442])]; for (const [u, a, b] of [[0.12, 3, 22], [0.34, 2, 26], [0.58, 0, 24], [0.8, -2, 18]]) { const p = lerp(l[0], l[3], u); f.stroke([add(p, [0, 6]), add(p, [a * 0.5, b * 0.6]), add(p, [a, b])], 3, '#3a2a20', { op: 0.75 }); } }   // the sash holds the smock, which is gathered into it
  // the bone saw against the pack
  { const s = { at: [120, 120], to: [214, 742], turn: 0 }; void s; f.bone('saw'); U.stamp(H, 'saw', [4], [204, 204], [164, 756], 122, 0.92); }
  // the strop: the free end of the belt, taut from under the knee to the left hand
  f.bone('strop'); const sb = [486, 562], sl = [BP([336, 438]), [334, 602], [364, 589], sb]; f.line(sl, 11, INK, { straight: true }); f.line(sl, 8, '#4a3626', { straight: true }); f.line(sl.map(q => add(q, [0, -2.4])), 1.6, '#a08260', { op: 0.7, straight: true }); f.line([sb, add(sb, [3, 20]), add(sb, [0, 42])], 10, INK); f.line([sb, add(sb, [3, 20]), add(sb, [0, 42])], 7, '#4a3626');
  f.bone('hand_f'); hand(f, J.WF, { side: 'L', L: 72, dir: 8, back: 176, bar: 0.05, anchor: 'wrist', skin: '#cfa27f', shadow: '#a87656' });
  H.seat(head).put('head', 18); lidDown(f, head, 0.5);
  // the knife, its edge laid on the leather
  T2.bareArm(f, J.SN, J.EN, J.WN, [44, 40, 32, 37, 22], '#d6aa86', ['upperarm_n', 'forearm_n'], split, side); f.bone('forearm_n'); f.bone('upperarm_n'); T2.rolledSleeve(f, J.SN, J.EN, 52, 45, 0.8, smock);
  f.bone('hand_n'); held(f, J.WN, { side: 'R', L: 74, dir: 2, back: 22, bar: 0.06, skin: '#d6aa86', shadow: '#b07e5c' }, c => { U.stamp(H, 'rapier', [24], [428, 382], c, 26); f.bone('hand_n'); });
  return f;
}
module.exports = { heroes: [
  { key: 'duelist', name: 'The Duelist, resting', w: 600, h: 820, build: duelist, standing: own },
  { key: 'duelist__bladedancer', name: 'The Bladedancer, resting', w: 600, h: 820, build: bladedancer, standing: path('bladedancer') },
  { key: 'duelist__executioner', name: 'The Executioner, resting', w: 600, h: 820, build: executioner, standing: path('executioner') },
  { key: 'duelist__bloodletter', name: 'The Bloodletter, resting', w: 600, h: 820, build: bloodletter, standing: path('bloodletter') },
] };
