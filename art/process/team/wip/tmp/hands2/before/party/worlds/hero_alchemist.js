// The Alchemist ("the Brewer"), base and paths: the one builder for all four looks (Dec 16 2026 revision pass).
// Cole's picks from the concept rounds (the other concepts stay below as branches for comparison renders only):
//   base         idle1      LOW READY idle (Cole: no longer staring at the raised bottle): head level on the foe, the flask
//                           held by the neck out before him at belt height; felt cap and spectacles, linen shirt, long
//                           waxed apron, the copper pot still on his back
//   Transmuter   goldmaker  a court adept after the Paracelsus portraits (c.1530-40): black flat bonnet with a brass
//                           medallion, knee-length damask gown (Schaube) with a marten collar and facings and a velvet hem
//                           guard, puffed slashed upper sleeves over a green brass-buttoned doublet, a long sword with a
//                           hollow brass pommel (Paracelsus's "Azoth"), the crucible on its chains, the alembic in hand
//   Plaguewright plague     the beaked mask and broad hat, the black waxed coat as the whole garment (buttoned to the hem,
//                           topstitched, long flared gauntlets), the pointer cane, a smouldering brass pomander; no still
//   Apothecary   herbalist  the fen herbalist: green waxed hood and shoulder cape, quilted jack sleeves under a leather
//                           jerkin, laced leather bracers, thigh-high waxed waders strapped to the belt; a wicker creel of
//                           fen simples (meadowsweet, valerian, bogbean, sweet flag) with bundles drying off it; a salve
//                           crock and dropper at the hip, a root knife; a planted iron-shod spud staff in the near hand
// Every path changes headwear, body garment and back piece; the man, the bandolier of flasks and the flask stay.
// 3D layout (all looks): facing right, chest turned toward us, so we see his right side; the far (left) arm hangs on
// his far side behind the chest and only its forearm, fist and flask clear the chest's front edge (drawn before the
// torso); everything on the back lies behind the near shoulder; the near arm is in front.
// Concept branches kept for comparison only: idle2, founder, digger, infirmarian, digger2, dresser, leecher,
// mithridatist.
'use strict';
const K = require('../kit');
const { E, B, G, INK, base, ring, rubric, chain, ragLimb } = K;
const { add, sub, mul, lerp, rot, mix, limb, lp, plate, ell, frame, Fig } = E;
const { split, side } = require('../dirAC');
const KR = require('./kit_robe2');   // cloth over a body: set-in sleeves, folds, spills (2026-12-22)
const BRASS = '#857446', BRASS_D = '#4a3e22', BRASS_L = '#b8a874', VERD = '#5a7a64', COPPER = '#74462a', COPPER_L = '#c08a5a';
const IRON = '#46484a', IRON_D = '#26282a', BLOOD_T = '#6e1410';
function chainLinks(f, a, b, w = 4, col = IRON) {
  const L = E.len(sub(b, a)), n = Math.max(2, Math.round(L / (w * 1.5))), ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  for (let i = 0; i < n; i++) {
    const p = lerp(a, b, (i + 0.5) / n);
    if (i % 2) f.line([add(p, rot([-w * 0.95, 0], ang)), add(p, rot([w * 0.95, 0], ang))], w * 0.55, INK, { straight: true });
    else { const e = ell(p, w * 1.0, w * 0.62, ang, 10); f.line(e.concat([e[0]]), 2.2, INK); f.line(e.concat([e[0]]), 1.1, col); }
  }
}

// ================================================================== ALCHEMIST
// path: 'transmuter' | 'plaguewright' | 'apothecary'
function alchemist(path, seed) {
  const f = new Fig(base(seed));
  const S = seed, T = n => n + S;
  const c = path, FO = c === 'founder', GM = c === 'goldmaker', DG = c === 'digger', IN = c === 'infirmarian', IDLE2 = c === 'idle2';
  const D2 = c === 'digger2', DR = c === 'dresser', HB = c === 'herbalist', LE = c === 'leecher' || HB;
  const MI = c === 'mithridatist';
  const TR = FO || GM, PL = c === 'plague', AP = DG || IN || D2 || DR || LE;
  const H = 96;
  const apron = '#57452c', shirt = '#ada188', glove = '#3e2a1a', breech = '#4a3f33', copper = COPPER, skin = '#c99a76', skinS = '#7a4a3e';
  const coat = '#26272a', coatS = '#0a0b0c', coatL = '#7a8088', coatHi = '#4a4e54';
  const SKN = (o = {}) => Object.assign({ fill: skin, shadow: skinS, tex: T('mottle'), texOp: 0.4 }, o);
  const BASE = !TR && !PL && !AP && !MI;
  const WAD = '#3e3424';
  const sallow = '#bca07a', VEIN = '#3e3448', buff = '#a8885a';
  // the body garment by concept: smock (founder), gown (gold-maker), habit (infirmarian), coat (plague), shirt (others)
  const smock = '#3a352e', gown = '#2c2420', gownL = '#5a4c40', doublet = '#3e4a34', habit = '#7a6e5a', habitS = '#3a3226', linen = '#cdc4ae';
  const SHT = (o = {}) => PL ? Object.assign({ fill: coat, tex: T('mottle'), texOp: 0.5, shadow: coatS, light: coatHi }, o)
    : FO ? Object.assign({ fill: smock, tex: T('weave'), texOp: 0.55, shadow: '#141210' }, o)
    : GM ? Object.assign({ fill: gown, tex: T('mottle'), texOp: 0.5, shadow: '#0e0a08', light: gownL }, o)
    : IN ? Object.assign({ fill: habit, tex: T('weave'), texOp: 0.6, shadow: habitS }, o)
    : D2 ? Object.assign({ fill: '#9a8a60', tex: T('quilt'), texOp: 0.55, shadow: '#4a3e22' }, o)
    : DR ? Object.assign({ fill: '#5b5e62', tex: T('mail'), texOp: 0.85, shadow: '#1e2022' }, o)
    : MI ? Object.assign({ fill: sallow, shadow: skinS, tex: T('mottle'), texOp: 0.4 }, o)
    : HB ? Object.assign({ fill: '#6a6046', tex: T('quilt'), texOp: 0.6, shadow: '#26200e' }, o)
    : LE ? Object.assign({ fill: '#4e4838', tex: T('weave'), texOp: 0.55, shadow: '#1e1a12' }, o)
    : Object.assign({ fill: shirt, tex: T('weave'), texOp: 0.5 }, o);
  // the forearm: bare and rolled (base, founder, apothecaries), the doublet's sleeve (gold-maker), the coat (plague)
  const FARM = (o = {}) => MI ? Object.assign({ fill: sallow, shadow: skinS, tex: T('mottle'), texOp: 0.4 }, o) : GM ? Object.assign({ fill: doublet, tex: T('weave'), texOp: 0.5, shadow: '#141a10' }, o) : SKN(o);
  const SN = [252, 306];
  // near arm: base fist on the hip; transmuter lets it hang back with the crucible; plaguewright points the cane;
  // apothecary lets it fall relaxed and forward with a bandage roll
  // the herbalist holds his planted staff with the forearm level, square to the upright haft
  const EN = GM ? [186, 388] : TR ? [204, 402] : PL ? [222, 414] : HB ? [252, 412] : AP || MI ? [236, 410] : [206, 404];
  const WN = GM ? [206, 472] : TR ? [196, 490] : PL ? [312, 470] : HB ? [338, 402] : AP || MI ? [286, 478] : [254, 472];
  // far arm: raised flask (base, transmuter, plaguewright); apothecary holds it lower and out in front at eye level
  // far arm, the new idle (Cole: no longer staring at the raised bottle): LOW READY holds the flask out before him at belt
  // height, the upper arm swung forward so the elbow clears the chest; SHOULDER CARRY cocks it up by the shoulder
  const SF = [346, 300], EF = IDLE2 ? [402, 430] : [407, 426], GF = IDLE2 ? [452, 350] : [496, 390], WF = lerp(GF, EF, 0.16);
  const KN = HB ? [236, 630] : GM ? [232, 630] : [242, 628], AN = HB ? [224, 746] : GM ? [206, 746] : [226, 746], KF = HB ? [362, 616] : GM ? [376, 612] : [338, 624], AF = HB ? [366, 744] : GM ? [372, 746] : [354, 746];   // the herbalist's weight is on the near leg, the far knee eased forward
  const HNp = [254, 520], HFp = [322, 524];
  const knee = (H0, K0, A) => E.norm(add(E.norm(sub(K0, H0)), E.norm(sub(A, K0))));
  const ankle = (K0, A) => add(E.norm(sub(A, K0)), [0.6, 0]);
  const apC = [312, 488], apD = E.norm(rot([392 - 232, 476 - 488], Math.PI / 2));
  const hA = PL ? 0.0 : AP ? 0.1 : 0.03;

  f.joint('pelvis', [290, 515]).joint('torso', [300, 490], 'pelvis').joint('head', [306, 296], 'torso').joint('still', [240, 252], 'torso').joint('apron', apC, 'torso');
  f.joint('upperarm_n', SN, 'torso').joint('forearm_n', EN, 'upperarm_n').joint('hand_n', WN, 'forearm_n');
  f.joint('upperarm_f', SF, 'torso').joint('forearm_f', EF, 'upperarm_f').joint('hand_f', WF, 'forearm_f').joint('flask', GF, 'hand_f');
  f.joint('thigh_f', HFp, 'pelvis').joint('shin_f', KF, 'thigh_f').joint('foot_f', AF, 'shin_f');
  f.joint('thigh_n', HNp, 'pelvis').joint('shin_n', KN, 'thigh_n').joint('foot_n', AN, 'shin_n');
  if (TR) f.joint('crucible', WN, 'hand_n');
  if (MI) f.joint('viper', WN, 'hand_n');
  if (PL) f.joint('cane', WN, 'hand_n').joint('skirt', [300, 492], 'pelvis');
  if (AP) f.joint(HB ? 'staff' : 'bandage', WN, 'hand_n').joint('herb_bag', [222, 500], 'pelvis');

  if (BASE) {
  // ---- the pot still on his back
  const st = [204, 262];
  f.bone('still');
  // a round-bellied copper pot still: a narrow shoulder under the helm, the belly swelling low, a rounded foot
  f.part([[st[0] - 14, st[1] - 40], [st[0] + 18, st[1] - 40], [st[0] + 34, st[1] - 26], [st[0] + 46, st[1] + 6], [st[0] + 52, st[1] + 56], [st[0] + 50, st[1] + 100], [st[0] + 42, st[1] + 124], [st[0] + 30, st[1] + 130], [st[0] - 26, st[1] + 132], [st[0] - 40, st[1] + 124], [st[0] - 48, st[1] + 100], [st[0] - 48, st[1] + 54], [st[0] - 40, st[1] + 6], [st[0] - 28, st[1] - 26]], { fill: copper, tex: T('mottle'), texOp: 0.55, shadow: '#3a1a0c' });
  f.part([[st[0] - 34, st[1] + 128], [st[0] + 38, st[1] + 128], [st[0] + 40, st[1] + 140], [st[0] - 36, st[1] + 140]], { fill: mix(copper, '#000', 0.3), inkW: 1.2, cast: false, shade: 0.4, sharp: true }); // the foot ring it stands on
  f.line([[st[0] - 30, st[1] + 10], [st[0] - 36, st[1] + 70], [st[0] - 28, st[1] + 112]], 2, '#e0a070', { op: 0.45 }); // the belly's rounded turn in the light
  for (let i = 0; i < 3; i++) f.line([[st[0] - 36, st[1] + 30 + i * 40], [st[0] + 4, st[1] + 36 + i * 40], [st[0] + 43, st[1] + 30 + i * 40]], 1.4, INK, { op: 0.7 });
  for (let i = 0; i < 3; i++) for (let k = 0; k < 4; k++) f.rivet([st[0] - 28 + k * 22, st[1] + 34 + i * 40 + (k === 1 || k === 2 ? 4 : 0)], 1.8, COPPER_L);
  f.line([[st[0] - 26, st[1] - 14], [st[0] - 6, st[1] - 30], [st[0] + 22, st[1] - 26]], 2, '#e8b080', { op: 0.6 });
  { // beaten copper: hammer facets that catch the light on one side, one hard highlight down the belly, light thrown back up the
    // turned side, soot climbing from the foot, and verdigris weeping from the seams
    const sq = (x, y) => [st[0] + x, st[1] + y];
    for (let i = 0; i < 46; i++) { const y = -18 + f.r() * 136, hw = Math.min(44, 26 + (y + 20) * 0.32), x = 1 + (f.r() * 2 - 1) * hw, r = 3 + f.r() * 3; f.stroke([sq(x - r, y - r * 0.5), sq(x - r * 0.4, y + r * 0.5), sq(x + r * 0.7, y + r * 0.7)], 1.8, '#3a1a0c', { op: 0.36 }); if (i % 2) f.stroke([sq(x + r * 0.2, y - r * 0.6), sq(x + r, y + r * 0.1), sq(x + r * 1.2, y + r * 0.8)], 1.8, '#d89a6a', { op: x < 12 ? 0.42 : 0.18 }); }
    f.stroke([sq(-24, -12), sq(-34, 26), sq(-38, 70), sq(-33, 112)], 7, '#f0c498', { op: 0.5 }); f.stroke([sq(-27, 4), sq(-34, 44), sq(-35, 84)], 2.6, '#fff0d8', { op: 0.75 });
    f.stroke([sq(40, 24), sq(46, 64), sq(44, 108)], 5, '#b8764a', { op: 0.5 });
    f.flat([sq(-42, 120), sq(-24, 104), sq(-8, 112), sq(8, 100), sq(26, 110), sq(46, 98), sq(44, 122), sq(28, 129), sq(-26, 131)], '#120a06', { op: 0.5 });
    for (const [x, y] of [[-26, 35], [-6, 38], [18, 76], [30, 73], [-14, 117]]) for (let k = 0; k < 4; k++) { const l = 5 + f.r() * 11, X = x - 6 + k * 3.6; f.stroke([sq(X, y), sq(X + 0.5, y + l * 0.5), sq(X, y + l)], 2.4, k % 2 ? '#3e6e56' : '#5e9a7a', { op: 0.8, taper: 'start' }); }   // verdigris: fine weeping lines under the riveted seams, nowhere else
  }
  if (TR) {
    // more brass: two brass hoops round the boiler and a brass sight-glass gauge
    for (const y of [st[1] + 50, st[1] + 92]) { f.part([[st[0] - 38, y - 4], [st[0] + 4, y + 2], [st[0] + 44, y - 4], [st[0] + 44, y + 5], [st[0] + 4, y + 11], [st[0] - 38, y + 5]], { fill: BRASS, shade: 0.4, inkW: 1.2, cast: false, tex: T('mottle'), texOp: 0.4 }); f.line([[st[0] - 30, y - 2], [st[0] + 2, y + 3]], 1, BRASS_L, { op: 0.6 }); }
    const gg = [st[0] + 26, st[1] + 6];
    f.part(ell(gg, 11, 11, 0, 14), { fill: BRASS, shade: 0.45, inkW: 1.3, cast: false });
    f.part(ell(gg, 7, 7, 0, 12), { fill: '#c8c4b0', shade: 0.2, inkW: 1, cast: false, hatch: false });
    f.line([gg, add(gg, [4, -4])], 1.2, INK); f.flat(ell(add(gg, [-3, 3]), 2, 1.4, 0.5, 6), VERD, { op: 0.8 });
  }
  f.part(limb([st[0] - 4, st[1] - 36], [st[0] + 6, st[1] - 70], 16, 12, { steps: 4 }), { fill: copper, tex: T('mottle'), shadow: '#3a1a0c' });
  if (TR) { // brass valve wheel on the helm neck
    const vw = [st[0] + 16, st[1] - 54];
    f.line([add(vw, [-10, 2]), vw], 3, BRASS_D);
    ring(f, vw, 8, 3.4, 4.4, INK, { ang: -1.2 }); ring(f, vw, 8, 3.4, 2.4, BRASS, { ang: -1.2 });
    f.line([add(vw, [-1, -7]), add(vw, [1, 7])], 1.6, BRASS, { straight: true });
  }
  const lyne = [[st[0] + 6, st[1] - 70], [st[0] - 4, st[1] - 86], [st[0] - 30, st[1] - 84], [st[0] - 50, st[1] - 56], [st[0] - 56, st[1] + 20], [st[0] - 54, st[1] + 100], [st[0] - 34, st[1] + 134]];
  f.line(lyne, 7, INK); f.line(lyne, 4, '#6a4026'); f.line(lyne.slice(0, 4).map(q => add(q, [1, -1.5])), 1.2, '#e0a070', { op: 0.55 });
  for (const [c, a] of [[[st[0] - 41, st[1] - 72], 0.95], [[st[0] - 56, st[1] + 34], 1.6]]) { // soldered collars where the pipe's lengths join, green weeping from under them
    const F = frame(c, a, 1); f.part(F([[-6, -6], [6, -6], [7, 0], [6, 6], [-6, 6], [-7, 0]]), { fill: '#8a5230', shadow: '#3a1a0c', light: '#e0a070', maxShade: 3, inkW: 1.2, cast: false }); f.line(F([[-3, -5], [-3, 5]]), 1, '#3a1a0c'); f.line(F([[3, -5], [3, 5]]), 1, '#e8b080', { op: 0.7 });
    f.stroke(F([[7, 1], [13, 2], [20, 1]]), 2.4, '#3e6e56', { op: 0.85 }); }
  
  const cw = [st[0] + 2, st[1] + 160];
  f.part([[cw[0] - 30, cw[1] - 24], [cw[0] + 28, cw[1] - 24], [cw[0] + 30, cw[1] + 38], [cw[0] - 32, cw[1] + 38]], { fill: '#4e4a40', tex: T('mottle'), sharp: true });
  f.part(ell([cw[0] - 1, cw[1] - 24], 30, 6, 0, 14), { fill: '#5e5a50', inkW: 1.2, cast: false });
  for (let i = 0; i < 2; i++) f.line([[cw[0] - 30, cw[1] - 4 + i * 26], [cw[0] + 30, cw[1] - 4 + i * 26]], 2.4, TR ? BRASS : '#2a2620', { straight: true });
  for (let i = 0; i < 4; i++) { const c = add(cw, [0, -14 + i * 15]), e = ell(c, 36, 7, 0.08, 18); f.line(e.slice(9).concat([e[0]]), 5, INK); f.line(e.slice(9).concat([e[0]]), 3, mix(copper, '#000', 0.35)); }
  for (let i = 0; i < 4; i++) { const c = add(cw, [0, -14 + i * 15]), e = ell(c, 36, 7, 0.08, 18); f.line(e.slice(0, 10), 6.5, INK); f.line(e.slice(0, 10), 4, '#6e4228'); f.line(e.slice(1, 6), 1.2, '#e0a070', { op: 0.55 }); }
  f.line([add(cw, [-36, 30]), add(cw, [-42, 40]), add(cw, [-42, 52])], 6, INK); f.line([add(cw, [-36, 30]), add(cw, [-42, 40]), add(cw, [-42, 52])], 3.6, '#8a4e2a'); // the worm's outlet out of the tub
  f.part([add(cw, [-48, 50]), add(cw, [-36, 50]), add(cw, [-36, 58]), add(cw, [-48, 58])], { fill: BRASS, inkW: 1.1, cast: false, sharp: true, shade: 0.4 }); // a brass tap
  f.line([add(cw, [-42, 46]), add(cw, [-42, 40])], 2.4, BRASS_D); f.flat(ell(add(cw, [-42, 63]), 1.8, 2.6, 0, 6), '#c8ccc8'); // its key, and a drip
  f.bone('torso');
  f.line([[st[0] + 36, st[1] - 10], [272, 300], [300, 300]], 7, '#2e1e12'); f.line([[st[0] + 36, st[1] - 10], [272, 300], [300, 300]], 1, '#8a6a4a', { op: 0.6, dash: '3 3' });
  strapL([[st[0] + 40, st[1] + 120], [236, 452], [250, 470]], 5, '#2e1e12'); // the lower strap from the still's foot under the arm to the belt
  }
  backPiece();

  // ---- legs
  if (GM) swordBack();
  split(f, () => f.part(chain([HFp, KF, lerp(KF, AF, 0.3)], [64, 50, 44], { bq: [[0, 0.3, 0.12]] }), { fill: breech, tex: T('weave'), texOp: 0.4 }), [['thigh_f', side(KF, mul(knee(HFp, KF, AF), -1), 25)], ['shin_f', side(KF, knee(HFp, KF, AF), 25)]]);
  const castWas = f.o.cast; if (HB) f.o.cast = false;
  split(f, () => B.boot(f, AF, 1, 52, HB ? WAD : '#3a2a1c', HB ? { knee: lp(KF, AF, -0.02), kneeW: 54, tex: T('mottle') } : { knee: lp(KF, AF, 0.22), kneeW: 46, strap: true, tex: T('mottle') }), [['shin_f', side(AF, mul(ankle(KF, AF), -1), 18)], ['foot_f', side(AF, ankle(KF, AF), 18)]]);
  split(f, () => f.part(chain([HNp, KN, lerp(KN, AN, 0.3)], [68, 52, 46], { bp: [[0, 0.3, 0.12]] }), { fill: breech, tex: T('weave'), texOp: 0.4 }), [['thigh_n', side(KN, mul(knee(HNp, KN, AN), -1), 26)], ['shin_n', side(KN, knee(HNp, KN, AN), 26)]]);
  split(f, () => B.boot(f, AN, 1, 54, HB ? WAD : '#33251a', HB ? { knee: lp(KN, AN, -0.02), kneeW: 56, tex: T('mottle') } : { knee: lp(KN, AN, 0.22), kneeW: 48, strap: true, tex: T('mottle') }), [['shin_n', side(AN, mul(ankle(KN, AN), -1), 19)], ['foot_n', side(AN, ankle(KN, AN), 19)]]);
  f.o.cast = castWas;
  if (!HB) for (const [K0, A, sf] of [[KF, AF, '_f'], [KN, AN, '_n']]) { // boots that have been walked in: slack rings at the ankle, a creased vamp, scuffs, mud drying up the sides
    const q = (t, u) => lp(K0, A, t, -u), sh = '#0e0805', gy = f.o.groundY;
    f.bone('shin' + sf);
    for (const [t, a, b] of [[0.62, -13, 9], [0.74, -6, 14]]) { f.stroke([q(t, a), q(t + 0.022, (a + b) / 2), q(t - 0.01, b)], 2.6, sh, { op: 0.8 }); f.stroke([q(t + 0.05, a + 2), q(t + 0.07, (a + b) / 2), q(t + 0.04, b - 2)], 3, '#8a6a48', { op: 0.35 }); }
    f.stroke([q(0.3, -15), q(0.5, -15), q(0.72, -12)], 3, '#9a7a56', { op: 0.4 });
    f.bone('foot' + sf);
    for (const [x, h] of [[24, 20], [31, 16], [38, 13]]) { f.stroke([[A[0] + x - 5, gy - h - 6], [A[0] + x, gy - h], [A[0] + x + 1, gy - h + 7]], 2.2, sh, { op: 0.75 }); f.stroke([[A[0] + x - 1, gy - h - 7], [A[0] + x + 4, gy - h]], 2, '#8a6a48', { op: 0.45 }); }
    f.stroke([[A[0] + 44, gy - 17], [A[0] + 54, gy - 13], [A[0] + 61, gy - 8]], 2.6, '#9a7a56', { op: 0.5 });
    if (GM && sf === '_n') { // the back boot has had the worse road: a patch sewn over the split instep, the sole's stitching gone at the toe
      const x = A[0], y = gy; f.part([[x + 12, y - 30], [x + 28, y - 25], [x + 30, y - 12], [x + 13, y - 13]], { fill: '#6a4e34', shadow: '#2a1a0e', light: '#a8825a', maxShade: 3, inkW: 1.1, cast: false }); f.stitches([[x + 11, y - 31], [x + 29, y - 26], [x + 31, y - 11], [x + 12, y - 12], [x + 11, y - 31]], '#c8b08a', 1.2);
      f.flat([[x + 44, y - 7], [x + 66, y - 9], [x + 68, y - 4], [x + 48, y - 5]], '#050302'); for (const d of [50, 56, 62]) f.line([[x + d, y - 9], [x + d + 1, y - 4]], 1, '#b8a07a');
    }
    if (GM && sf === '_f') { // the front one new-soled and better kept: a turned cuff of pale calf, two straps
      f.bone('shin_f'); const c = f.part([q(0.42, -26), q(0.56, -25), q(0.58, 0), q(0.56, 24), q(0.42, 25), q(0.45, 0)], { fill: '#4a3626', shadow: '#1e1208', light: '#7a5c42', maxShade: 5, inkW: 1.3, cast: false }); f.stroke([q(0.56, -24), q(0.6, 0), q(0.56, 23)], 2.4, sh);
      const s = [q(0.8, -17), q(0.835, 0), q(0.8, 17)]; f.line(s, 6, INK); f.line(s, 3.8, '#2e2014'); const b = q(0.83, 6); f.part([add(b, [-4, -5]), add(b, [4, -5]), add(b, [4, 5]), add(b, [-4, 5])], { fill: BRASS, inkW: 1.1, cast: false, sharp: true }); f.bone('foot_f');
    }
    for (let i = 0; i < 9; i++) f.flat(ell([A[0] - 14 + f.r() * 62, gy - 6 - f.r() * 7], 1.4 + f.r() * 2.6, 1 + f.r() * 1.2, 0, 6), '#5a4830', { op: 0.65 });
  }

  // ---- plaguewright: the black waxed coat's long skirts, behind the apron and over the legs
  if (PL) {
    f.bone('skirt');
    const back = [[232, 482], [216, 520], [204, 590], [190, 670], [172, 760, 1], [196, 772], [214, 764, 1], [236, 774], [252, 766, 1], [250, 690], [246, 600], [246, 520]];
    f.part(back, { fill: coat, tex: T('mottle'), texOp: 0.5, shadow: coatS, light: coatHi, k: 0.85, maxShade: 9 });
    for (const q of [[[222, 540], [208, 640], [192, 750]], [[238, 560], [230, 660], [222, 760]], [[212, 600], [200, 680], [196, 740]]]) f.stroke(q, 2.2, '#000');
    f.part([[206, 640], [224, 638], [226, 664], [204, 666]], { fill: mix(coat, '#3a2a1a', 0.3), inkW: 1.1, sharp: true, cast: false }); f.stitches([[206, 640], [224, 638], [226, 664], [204, 666], [206, 640]], '#8a7a5a', 0.8); // patch
    f.line([[214, 560], [200, 660], [186, 740]], 1.3, coatL, { op: 0.6 }); // waxed sheen
    f.line([[244, 600], [240, 700]], 1.1, coatL, { op: 0.45 });
    KR.clip(f, E.smooth(back, true, 0.85), () => { // hung from the belt in deep waxed folds, muddy to the shin
      const F = (q, w, o = {}) => KR.fold(f, q, w, Object.assign({ shadow: '#050607', lit: coatL, op: 0.6, litOp: 0.5 }, o));
      F([[226, 500], [214, 580], [206, 670], [192, 772]], 18, { open: true }); F([[242, 500], [236, 600], [234, 690], [230, 776]], 16, { open: true }); F([[212, 610], [196, 690], [180, 764]], 9, { open: true });
      f.flat([[160, 736], [190, 722], [224, 732], [256, 722], [256, 780], [160, 780]], '#2a2014', { op: 0.5 });
    });
    const front = [[388, 486], [402, 540], [412, 620], [424, 700], [440, 768, 1], [418, 774], [404, 766, 1], [402, 680], [398, 590], [392, 520]];
    f.part(front, { fill: coat, tex: T('mottle'), texOp: 0.5, shadow: coatS, light: coatHi, k: 0.85 });
    f.line([[404, 560], [412, 650], [424, 740]], 1.2, coatL, { op: 0.55 });
  }

  legWraps();
  // the far arm lies behind the chest (it hangs on his far side): drawn before the torso, only its forearm and the flask
  // clear the chest's front edge
  farArm();
  // ---- torso
  f.bone('torso');
  const torso = [[300, 284], [326, 290], [352, 300], [372, 330], [380, 372], [388, 420], [392, 466], [384, 506], [360, 530], [300, 538], [244, 530], [222, 500], [214, 450], [216, 392], [224, 340], [244, 304], [272, 288]];
  if (BASE || PL) { // a barrel chest, cinched at the belt, the shirt blousing over it; folds run to the belt and the bib's strap
    const sh = PL ? '#050607' : '#4a4038', lit = PL ? '#8a929c' : '#e2d8c0';
    const tb = [[300, 284], [326, 290], [352, 300], [370, 326], [380, 366], [388, 412], [387, 448], [377, 478], [386, 508], [360, 530], [300, 538], [244, 530], [232, 502], [240, 478], [228, 452], [218, 414], [217, 376], [226, 334], [244, 304], [272, 288]];
    const d = f.part(tb, SHT({ maxShade: 14 }));
    KR.clip(f, d, () => {
      KR.glow(f, [246, 392], 26, 70, lit, 0.3);
      KR.shadeOn(f, [[214, 430], [232, 452], [262, 462], [300, 462], [300, 500], [214, 500]], sh, 0.34, 0.5);
      for (const [q, w] of [[[[262, 300], [252, 350], [256, 400]], 7], [[[226, 372], [240, 420], [250, 484]], 9], [[[270, 372], [262, 430], [264, 486]], 9], [[[222, 424], [230, 452], [242, 484]], 7], [[[290, 304], [282, 336], [288, 372]], 7]]) KR.fold(f, q, w, { shadow: sh, lit, op: 0.4 });
      f.stroke([[224, 462], [240, 474], [262, 472]], 2.2, sh); f.stroke([[264, 474], [284, 480], [300, 474]], 2, sh);
    });
  } else {
  f.part(torso, SHT());
  }
  if (!BASE && !PL) { f.stroke([[250, 340], [262, 380], [258, 420]], 2); f.stroke([[352, 330], [364, 370], [372, 410]], 2); }
  if (PL) { // coat buttoned up the front, waxed sheen, a standing collar
    for (let i = 0; i < 4; i++) f.part(ell([300 + i * 2, 318 + i * 26], 3, 3, 0, 8), { fill: '#3a3632', inkW: 1, cast: false });
    f.line([[236, 330], [228, 400], [226, 470]], 1.3, coatL, { op: 0.55 });
    for (const q of [[[232, 350], [244, 400], [238, 450]], [[256, 310], [268, 350], [262, 384]], [[226, 420], [236, 460], [232, 500]]]) f.stroke(q, 2.4, '#000');
    f.line([[246, 300], [236, 360], [230, 430], [228, 492]], 1.2, '#8a7a5a', { dash: '3 2.5', op: 0.6 }); // back seam
    f.part([[218, 452], [246, 456], [246, 472], [216, 468]], { fill: coat, inkW: 1.1, cast: false, sharp: true, shadow: coatS }); f.rivet([224, 462], 2, '#5a5a56'); // half-belt
    f.line([[224, 300], [218, 360]], 1.4, coatL, { op: 0.5 }); f.scratches([236, 400], 16, 4, '#8a8a7c', 0.8);
  }
  // ---- the skirt piece (the 'apron' bone): waxed apron (base), coat front (plague), smock skirt (founder), gown skirts
  // (gold-maker), short gathering apron (root-digger), linen apron over the habit (infirmarian)
  torsoOver();
  const ap = PL ? [[300, 330], [356, 324], [370, 370], [382, 430], [390, 480], [398, 540], [404, 620], [414, 700], [420, 766, 1], [380, 772], [330, 766, 1], [290, 774], [256, 766, 1], [250, 690], [246, 600], [240, 520], [244, 470], [264, 420], [286, 372]]
    : FO ? [[300, 470], [390, 464], [398, 520], [406, 580], [410, 612, 1], [380, 620], [350, 612, 1], [318, 622], [286, 614, 1], [254, 622], [230, 612, 1], [226, 560], [228, 500]]
    : GM ? [[232, 470], [392, 462], [402, 520], [420, 584], [427, 622], [421, 660, 1], [404, 672], [384, 678], [366, 662, 1], [344, 676], [324, 678], [308, 664, 1], [284, 680], [262, 680], [244, 666, 1], [226, 678], [206, 678], [190, 664, 1], [200, 600], [215, 520]]
    : DR ? [[232, 476], [392, 466], [400, 530], [406, 590], [408, 612, 1], [370, 618], [330, 612, 1], [290, 620], [250, 612, 1], [222, 616], [218, 560], [222, 500]]
    : LE ? [[232, 476], [392, 466], [402, 520], [410, 578, 1], [366, 586], [322, 580, 1], [280, 588], [236, 580, 1], [214, 584], [214, 540], [222, 500]]
    : MI ? [[232, 476], [392, 466], [400, 530], [404, 592, 1], [366, 600], [326, 594, 1], [286, 602], [246, 594, 1], [222, 598], [218, 550], [222, 500]]
    : DG || D2 ? [[312, 482], [392, 476], [398, 520], [402, 586, 1], [376, 594], [346, 588, 1], [318, 596], [304, 560], [304, 520]]
    : IN ? [[300, 330], [356, 324], [370, 370], [382, 430], [390, 480], [398, 540], [402, 610], [406, 690, 1], [372, 696], [340, 690, 1], [306, 698], [276, 690, 1], [262, 640], [262, 560], [264, 480], [276, 420], [290, 372]]
    : [[300, 330, 1], [330, 325], [356, 324, 1], [371, 362], [382, 412], [382, 450], [379, 480], [394, 512], [404, 562], [409, 616], [415, 662, 1], [398, 671], [378, 664, 1], [352, 676], [326, 667, 1], [296, 680], [268, 670, 1], [244, 677], [222, 664, 1], [222, 600], [229, 540], [241, 496], [247, 470], [262, 420], [284, 370]];
  const apLook = PL ? { fill: coat, tex: T('mottle'), texOp: 0.5, shadow: coatS, light: coatHi, k: 0.85 }
    : FO ? { fill: smock, tex: T('weave'), texOp: 0.55, shadow: '#141210', k: 0.85 }
    : GM ? { fill: gown, tex: T('mottle'), texOp: 0.5, shadow: '#0e0a08', light: gownL, k: 0.85 }
    : DR ? { fill: '#5b5e62', tex: T('mail'), texOp: 0.85, shadow: '#1e2022', k: 0.85 }
    : MI ? { fill: buff, tex: T('mottle'), texOp: 0.55, shadow: '#4a3418', k: 0.85 }
    : LE ? { fill: '#5a4028', tex: T('mottle'), texOp: 0.6, shadow: '#1e140a', k: 0.85 }
    : DG || IN || D2 ? { fill: linen, tex: T('weave'), texOp: 0.45, shadow: '#6a604c', k: 0.85 }
    : { fill: apron, tex: T('mottle'), texOp: 0.6, k: 0.85, shadow: '#1e140a', light: '#94805a', maxShade: 13 };
  if (BASE) { // the shirt's tail, hanging out behind the apron over the seat of his breeches
    f.bone('pelvis');
    const tl = f.part([[240, 484], [226, 506], [216, 540], [213, 578], [219, 588, 1], [228, 582], [240, 590, 1], [254, 584], [262, 560], [262, 488]], SHT({ fill: mix(shirt, '#2a1f2a', 0.12), maxShade: 6 }));
    KR.clip(f, tl, () => { for (const q of [[[238, 490], [226, 536], [224, 588]], [[248, 494], [242, 540], [240, 590]]]) KR.fold(f, q, 8, { shadow: '#4a4038', lit: '#e2d8c0', open: true, op: 0.45 }); KR.shadeOn(f, [[234, 480], [262, 480], [262, 592], [238, 592], [230, 540]], '#4a4038', 0.4, 0.5); });
  }
  if (GM || PL || HB) Object.assign(apLook, { maxShade: HB ? 12 : 15 });
  split(f, () => f.part(ap, apLook), [['apron', side(add(apC, mul(apD, -44)), apD)], ['torso', side(apC, mul(apD, -1))]]);
  f.bone('apron');
  skirtDetail();
  if (BASE) {
    // waxed canvas, stiff with use: it stands off the belt in a few broad planes and breaks over the thighs
    const ad = E.smooth(ap, true, 0.85), sh = '#140d06', lit = '#a08c64', F = (q, w, o = {}) => KR.fold(f, q, w, Object.assign({ shadow: sh, lit, op: 0.5 }, o));
    KR.clip(f, ad, () => {
      KR.glow(f, [262, 590], 30, 74, '#d8c090', 0.3); KR.glow(f, [338, 604], 22, 60, '#d8c090', 0.2);
      KR.shadeOn(f, [[360, 490], [392, 490], [420, 600], [420, 690], [372, 690], [380, 620], [376, 552]], sh, 0.55, 0.6);
      F([[256, 496], [246, 548], [250, 610], [238, 680]], 15, { open: true }); F([[298, 492], [304, 560], [296, 620], [298, 684]], 20, { open: true }); F([[350, 488], [366, 550], [364, 612], [352, 680]], 18, { open: true });
      F([[276, 540], [274, 600], [270, 650]], 6, { op: 0.35 }); F([[328, 530], [334, 590], [328, 640]], 6, { op: 0.35 });
      f.stroke([[232, 612], [252, 624], [276, 616]], 2.4, sh); f.stroke([[318, 620], [340, 630], [362, 620]], 2.4, sh);   // breaks at the knees
      for (const [x, y, r] of [[330, 648, 7], [276, 572, 5], [386, 566, 5], [312, 596, 4]]) { // spark burns: charred brown round a torn hole
        const o1 = [], o2 = []; for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, k = 0.6 + f.r() * 0.7; o1.push([...add([x, y], [Math.cos(a) * r * 1.6 * k, Math.sin(a) * r * 1.1 * k]), 1]); o2.push([...add([x, y], [Math.cos(a) * r * 0.9 * k, Math.sin(a) * r * 0.6 * k]), 1]); }
        f.flat(o1, '#2a1a0c', { op: 0.6 }); f.flat(o2, '#0a0604', { op: 0.9 }); }
      KR.spill(f, [262, 604], 9, '#56683a', 3);
      f.flat([[216, 652], [250, 640], [290, 650], [340, 640], [420, 648], [420, 690], [216, 690]], '#160e06', { op: 0.4 });  // wet and filth at the hem
    });
    f.stitches([[226, 654], [246, 666], [268, 660], [296, 669], [326, 657], [352, 665], [378, 654], [398, 661], [411, 654]], '#b0a078', 1);
    f.bone('torso');
    KR.clip(f, KR.side(apC, mul(apD, -1)), () => KR.clip(f, ad, () => {
      KR.glow(f, [320, 382], 28, 40, '#d8c090', 0.28); KR.shadeOn(f, [[362, 320], [398, 320], [398, 490], [352, 490], [368, 440], [368, 390]], sh, 0.55, 0.6);
      F([[340, 334], [348, 380], [344, 420]], 7); F([[330, 486], [326, 452], [336, 424]], 9); F([[290, 488], [292, 456], [282, 430]], 9); F([[262, 484], [264, 458], [268, 440]], 7);
      KR.spill(f, [350, 446], 7, '#4e3a4e', 2);
    }));
    f.stitches([[305, 336], [330, 331], [352, 330]], '#b0a078', 1); f.stitches([[290, 374], [270, 420], [255, 470]], '#b0a078', 1); f.stitches([[355, 332], [366, 364], [376, 412]], '#8a7a56', 1);
    for (const p of [[302, 334], [353, 329]]) f.rivet(p, 2.4, '#8a7a4a');
  }
  if (PL) { // the coat's front above the belt: the overlap edge down the breastbone, turned toward the chest's far side, bone buttons, the cloth pulled from them to armpit and hip
    f.bone('torso');
    KR.clip(f, KR.side(apC, mul(apD, -1)), () => KR.clip(f, E.smooth(ap, true, 0.85), () => {
      KR.shadeOn(f, [[354, 316], [400, 316], [400, 492], [364, 492], [366, 430], [360, 370]], '#050607', 0.55, 0.6);
      KR.fold(f, [[344, 388], [318, 372], [290, 352]], 13, { shadow: '#050607', lit: coatL, op: 0.7, litOp: 0.6 }); KR.fold(f, [[350, 440], [316, 446], [276, 474]], 13, { shadow: '#050607', lit: coatL, op: 0.7, litOp: 0.6 }); KR.fold(f, [[346, 412], [320, 414], [296, 408]], 7, { shadow: '#050607', lit: coatL, op: 0.5 });
      f.flat([[336, 316], [344, 360], [350, 420], [350, 492], [359, 492], [359, 420], [353, 360], [346, 316]].map(p => [...p, 1]), coatHi, { op: 0.9 });
      f.line([[337, 316], [345, 360], [351, 420], [351, 492]], 2.4, INK); f.stroke([[333, 330], [341, 372], [347, 430], [347, 488]], 3, coatL, { op: 0.4 }); f.line([[343, 318], [351, 362], [357, 420], [357, 490]], 1, '#9a9a88', { dash: '3 2.5', op: 0.75 });
      for (const [x, y] of [[343, 338], [348, 364], [351, 390], [353.5, 416], [354, 442], [354, 467]]) { f.part(ell([x + 1.5, y], 3.6, 4, 0, 9), { fill: '#a89a7c', shadow: '#3a3022', light: '#e0d4b4', maxShade: 2, inkW: 1.2, cast: false }); f.line([[x - 7, y + 0.5], [x - 2, y]], 1.6, '#050607'); }
    }));
  }
  if (BASE || IN) f.line([[300, 330], [304, 296], [326, 290]], 3.5, IN ? '#8a8270' : '#2a1c12');
  f.bone('torso');
  f.part([[232, 488], [392, 476], [394, 488], [232, 500]], { fill: '#2a1c12', sharp: true });
  f.bone('pelvis');
  f.stroke([[238, 494], [226, 520], [232, 552]], 3.2, '#2a1c12'); f.stroke([[240, 496], [248, 520], [244, 540]], 3, '#2a1c12');
  // belt hang: pestle, pouch, badge
  f.part(limb([236, 500], [226, 560], 12, 16, { steps: 4 }), { fill: '#b8b0a0', inkW: 1.2 });
  f.part([[262, 496], [296, 494], [298, 530], [264, 534]], { fill: '#4a301c', sharp: true, tex: T('mottle') });
  f.part([[260, 494], [298, 492], [296, 508], [278, 512], [262, 508]], { fill: '#3a2414', inkW: 1.2 });
  if (FO) { // a small copper retort tied at the belt beside the pouch
    const rt = [318, 512];
    f.line([[318, 486], rt], 1.2, '#2b2119');
    f.part([add(rt, [-3, 0]), add(rt, [3, 0]), add(rt, [4, 8]), add(rt, [12, 14]), add(rt, [12, 28]), add(rt, [0, 34]), add(rt, [-12, 28]), add(rt, [-12, 14]), add(rt, [-4, 8])], { fill: COPPER, tex: T('mottle'), shade: 0.4, inkW: 1.2, cast: false });
    f.line([add(rt, [-6, 16]), add(rt, [-7, 26])], 1, COPPER_L, { op: 0.6 }); f.flat(ell(add(rt, [6, 26]), 3, 2, 0, 6), VERD, { op: 0.8 });
  }
  if (AP) {
    // dried herb bundles hung head-down from the apron string: sage, tansy, lavender, yarrow
    const bundle = (top, l, col, col2, ang) => {
      const F = frame(top, ang, 1), Q = pts => F(pts);
      f.line(Q([[0, -4], [0, 6]]), 1.3, '#5a4a2a');
      for (let i = 0; i < 4; i++) f.line(Q([[-3 + i * 2, 4], [-4 + i * 2.6, 14]]), 1.2, '#7a6a3a'); // stems
      f.part(Q([[-5, 12], [5, 12], [9, l * 0.5], [10, l * 0.85], [4, l, 1], [0, l * 0.9], [-5, l * 0.98, 1], [-10, l * 0.8], [-8, l * 0.45]]), { fill: col, tex: T('hatch'), texOp: 0.45, inkW: 1.2, cast: false, k: 0.8 });
      for (let i = 0; i < 5; i++) f.line(Q([[-6 + i * 3, l * 0.35], [-7 + i * 3.4, l * 0.8]]), 0.9, mix(col, '#000', 0.4), { op: 0.7 });
      for (let i = 0; i < 4; i++) f.flat(ell(Q([[-6 + i * 4, l * (0.6 + (i % 2) * 0.2)]])[0], 2.2, 2.2, 0, 6), col2, { op: 0.9 });
      f.line(Q([[-6, 10], [6, 10]]), 2.4, '#8a7a4a', { straight: true }); // twine
    };
    f.bone('torso');
    if (IN) { bundle([284, 496], 46, '#6a7a52', '#8a9a6a', 0.06); bundle([330, 492], 52, '#8a7a4a', '#a8964e', -0.04); }
    else if (!LE) { bundle([224, 498], 40, '#5e5068', '#7a6a8a', 0.1); bundle([244, 500], 46, '#7a8458', '#c8c0a0', -0.04); }
  }
  beltExtras();
  f.bone('pelvis');
  f.line([[372, 488], [374, 504]], 1.2, '#2b2119');
  G.badge(f, [AP ? 376 : 374, 504], 10, '#74777b', -0.08);

  // ---- bandolier of flasks (the herbalist wears it over his cape, drawn after it)
  if (!HB) bandolier();

  // ---- near arm
  if (TR) {
    // hanging back, the crucible's iron bail through the fist, the crucible swinging below on two short chains
    f.bone('crucible');
    const R = [WN[0] - 2, WN[1] + (GM ? 92 : 84)], hk0 = add(WN, [-18, 1]), hk1 = add(WN, [17, -1]), rg = add(WN, [-2, GM ? 45 : 36]);
    const lugs = [add(R, [-30, -2]), add(R, [30, -2]), add(R, [2, -8])];
    if (!GM) chainLinks(f, add(WN, [-1, 12]), rg, 4); // short chain from the hook to the ring
    chainLinks(f, rg, lugs[2], 3.4); // back leg
    // the crucible: thick fireclay, wide open mouth tapering to a rounded foot, a pouring lip; charred low down
    f.raw(`<ellipse cx="${R[0]}" cy="${R[1] - 4}" rx="24" ry="12" fill="#d0762a" opacity="0.16" filter="url(#soft${S})"/>`);
    f.part([add(R, [-31, 0]), add(R, [31, 0]), add(R, [29, 14]), add(R, [22, 36]), add(R, [12, 50]), add(R, [0, 53]), add(R, [-12, 50]), add(R, [-22, 36]), add(R, [-29, 14])], { fill: '#5e4c40', tex: T('mottle'), texOp: 0.6, shadow: '#1e1612' });
    f.flat([add(R, [-24, 30]), add(R, [24, 30]), add(R, [12, 50]), add(R, [0, 53]), add(R, [-12, 50])], '#1e1612', { op: 0.55 }); // char
    f.part([add(R, [26, -4]), add(R, [42, -10]), add(R, [40, -3]), add(R, [30, 6])], { fill: '#6e5a4a', inkW: 1.2, cast: false, shade: 0.35 }); // pouring lip
    f.part(ell(R, 31, 8, 0, 20), { fill: '#7a6656', inkW: 1.3, cast: false, shade: 0.2, hatch: false, tex: T('mottle'), texOp: 0.4 }); // the thick rim
    f.part(ell(add(R, [1, 0.5]), 22, 5, 0, 18), { fill: '#b0561e', inkW: 0.9, cast: false, shade: 0.1, hatch: false }); // molten metal, at the mouth only
    f.flat(ell(add(R, [4, 0.5]), 12, 2.4, 0, 12), '#e09a40', { op: 0.9 });
    for (const [x, y] of [[-12, 1], [8, -1.5], [15, 1.5]]) f.flat(ell(add(R, [x, y]), 2.4, 1, 0, 6), '#3a2014', { op: 0.8 }); // crust on the melt
    f.flat([add(R, [32, -6]), add(R, [38, -8]), add(R, [34, 12]), add(R, [30, 22]), add(R, [28, 8])], '#6e7a5a', { op: 0.8 }); // slag run from the lip
    f.flat([add(R, [-29, 4]), add(R, [-24, 4]), add(R, [-22, 20]), add(R, [-26, 16])], '#8a7a6a', { op: 0.5 });
    f.line([add(R, [-12, 14]), add(R, [-8, 30])], 1, '#9a8a7a', { op: 0.5 }); f.line([add(R, [6, 18]), add(R, [12, 12]), add(R, [14, 22])], 1, INK, { op: 0.55 }); // crack
    for (const p of lugs.slice(0, 2)) f.part(ell(p, 4.4, 5, 0, 8), { fill: '#6e5a4a', inkW: 1, cast: false }); // clay ears
    chainLinks(f, rg, lugs[0], 3.4); chainLinks(f, rg, lugs[1], 3.4); // front legs
    ring(f, rg, 6, 6, 3, IRON);
    if (GM) { // a big carrying ring: its top runs through the closed fingers (drawn over it), the rest shows below them and takes the chains
      const c0 = add(WN, [-1, 20]), e = ell(c0, 17, 21, 0, 22); f.line(e.concat([e[0]]), 8, INK); f.line(e.concat([e[0]]), 4.8, IRON); f.line(e.slice(6, 13), 1.6, '#a8aaac', { op: 0.8 });
    } else {
    f.part(limb(hk0, hk1, 6, 6, { steps: 4 }), { fill: IRON, inkW: 1.1, shade: 0.4, cast: false }); // iron hook-bar through the fist
    f.line([add(WN, [-1, 2]), add(WN, [-1, 14]), add(WN, [3, 16])], 3, IRON); }
  }
  if (PL) {
    // pointer cane, held like a baton: it runs on from the forearm through the palm and points down at the patient
    const cd = E.norm(rot(E.norm(sub(WN, EN)), 0.26)), c0 = add(WN, mul(cd, -24)), c1 = add(WN, mul(cd, 236));
    f.bone('cane');
    f.part(limb(c0, c1, 7.5, 5, { steps: 8, capK: 1 }), { fill: '#3a2a1c', tex: T('wood'), texOp: 0.4, inkW: 1.3, inkHeavy: 2, shade: 0.4 });
    f.line([lp(c0, c1, 0.05, -1.6), lp(c0, c1, 0.95, -1.4)], 1, '#8a6a4a', { op: 0.6, straight: true });
    f.part(ell(add(c0, mul(cd, -3)), 6, 6, 0, 10), { fill: '#b8ad94', inkW: 1.1, cast: false, shade: 0.4 }); // bone knob
    f.part(limb(add(c1, mul(cd, -16)), add(c1, mul(cd, 4)), 6, 2, { steps: 4, capK: 1.6 }), { fill: IRON, inkW: 1, cast: false }); // iron ferrule
  }
  const armI = f.out.length;
  f.bone('upperarm_n');
  if (MI) viperCoils(false);
  // the sleeve is set into the shoulder and drawn over the bare elbow, so the arm comes out of the cloth
  const SH = { sh: PL ? '#050607' : GM ? '#0a0605' : HB ? '#1c1709' : '#4a4038', lit: PL ? '#8a929c' : GM ? '#7a6a5a' : HB ? '#a89a70' : '#e2d8c0' };
  if (PL || HB) KR.sleeve(f, SN, EN, 1, SHT(), SH.sh, SH.lit, { w: PL ? [60, 64, 52] : [58, 60, 50], to: 0.98 });
  else if (!GM) {
    split(f, () => f.part(chain([lerp(SN, EN, 0.8), EN, lerp(EN, WN, 0.5)], [42, 42, 38], { bp: [[1, 0, 0.1, 0.2]] }), FARM({ maxShade: 11 })), [['upperarm_n', side(EN, mul(knee(SN, EN, WN), -1), 21)], ['forearm_n', side(EN, knee(SN, EN, WN), 21)]]);
    f.bone('upperarm_n');
    if (MI) f.part(ragLimb(f, SN, lerp(SN, EN, 0.85), 50, 46, { p: [[0.4, 0.12, 0.2]], depth: 5, teeth: 4 }), SHT());
    else KR.sleeve(f, SN, EN, 1, SHT(), SH.sh, SH.lit, { w: [62, 66, 52], to: 0.84, roll: true });
  }
  if (GM) { // the gown's puffed upper sleeve, slashed to show the doublet's green, ending in a band above the elbow
    f.part(chain([lerp(SN, EN, 0.7), lerp(SN, EN, 0.95)], [44, 44]), FARM());   // the doublet's arm inside it
    puff(SN, EN, 1);
  }
  if (PL || HB) {
    if (!HB) split(f, () => f.part(chain([lerp(SN, EN, 0.8), EN, lerp(EN, WN, 0.55)], [46, 44, 38], { bq: [[1, 0.3, 0.1]] }), SHT()), [['upperarm_n', side(EN, mul(knee(SN, EN, WN), -1), 23)], ['forearm_n', side(EN, knee(SN, EN, WN), 23)]]);
    f.bone('forearm_n');
    f.stroke([lp(SN, EN, 0.95, -14), lp(EN, WN, 0.1, -4), lp(EN, WN, 0.2, 12)], 2, '#000');
    if (HB) { // quilt channels round the padded sleeve, bowing round the arm
      for (const t of [0.25, 0.45, 0.65]) f.line([lp(EN, WN, t, -20), lp(EN, WN, t + 0.03, 0), lp(EN, WN, t, 20)], 1.1, '#2a2410', { op: 0.7 });
      f.bone('upperarm_n'); for (const t of [0.2, 0.4, 0.6, 0.8]) f.line([lp(SN, EN, t, -24), lp(SN, EN, t + 0.03, 0), lp(SN, EN, t, 24)], 1.1, '#2a2410', { op: 0.7 }); f.bone('forearm_n');
    }
  } else if (GM) split(f, () => f.part(chain([lerp(SN, EN, 0.9), EN, lerp(EN, WN, 0.5)], [40, 42, 38]), FARM()), [['upperarm_n', side(EN, mul(knee(SN, EN, WN), -1), 21)], ['forearm_n', side(EN, knee(SN, EN, WN), 21)]]);
  f.bone('forearm_n');
  if (!PL && !GM && !HB) f.line([lp(EN, WN, 0.15, -6), lp(EN, WN, 0.4, -8)], 1, mix(skin, '#000', 0.4), { op: 0.5 });
  f.part(chain([lerp(EN, WN, 0.42), WN], [44, 40]), { fill: glove, tex: T('mottle'), shadow: '#140a06' });
  f.part(plate(EN, WN, 0.36, 0.52, 52, 48), { fill: mix(glove, '#000', 0.1), tex: T('mottle') });
  if (HB) { // a hardened-leather bracer laced over the glove's cuff: the staff's guard hand
    f.part(plate(EN, WN, 0.2, 0.5, 50, 46), { fill: '#4a3420', tex: T('mottle'), texOp: 0.6, shade: 0.45, shadow: '#140c06' });
    for (const t of [0.26, 0.34, 0.42]) f.line([lp(EN, WN, t, -20), lp(EN, WN, t + 0.03, 20)], 1.3, '#c8b48a', { op: 0.8 });
    f.line([lp(EN, WN, 0.22, -21), lp(EN, WN, 0.48, -19)], 1.1, '#8a6a4a', { op: 0.6 });
  }
  if (PL) { // the long gauntlet's flared waxed cuff
    f.part(plate(EN, WN, 0.12, 0.44, 62, 48), { fill: '#2a2220', tex: T('mottle'), texOp: 0.5, shade: 0.45, shadow: '#0a0808', light: '#5a5048' });
    f.line([lp(EN, WN, 0.14, -28), lp(EN, WN, 0.4, -22)], 1.2, '#7a7068', { op: 0.6 });
  }
  if (FO) { f.part(plate(EN, WN, 0.5, 0.78, 46, 44), { fill: COPPER, tex: T('mottle'), shade: 0.45 }); for (const t of [0.56, 0.72]) f.rivet(lp(EN, WN, t, 0), 1.8, COPPER_L); f.line([lp(EN, WN, 0.52, -18), lp(EN, WN, 0.76, -17)], 1.1, COPPER_L, { op: 0.6 }); }
  if (AP && !HB) {
    // a bandage roll in the loose fist, its tail unwinding and hanging plumb
    f.bone('bandage');
    const gB = B.gripAngle(WN, EN, 0.2, { quiet: true }), ax = [Math.cos(gB.axis), Math.sin(gB.axis)];
    const r0 = add(WN, mul(ax, -20)), r1 = add(WN, mul(ax, 22));
    f.part(limb(r0, r1, 26, 26, { steps: 4, capK: 0.35 }), { fill: '#e2d8c0', tex: T('weave'), texOp: 0.4, inkW: 1.2, shade: 0.35 });
    f.part(ell(r1, 5, 13, gB.axis, 10), { fill: '#ece4d0', inkW: 1, cast: false, hatch: false, shade: 0.2 });
    const tail = [add(r1, [0, 10]), add(r1, [5, 50]), add(r1, [-3, 92]), add(r1, [4, 124])];
    f.part(chain(tail, [15, 14, 13, 12]), { fill: '#e2d8c0', tex: T('weave'), texOp: 0.4, inkW: 1.1, shade: 0.35, cast: false });
    f.line([add(r1, [-4, 50]), add(r1, [-8, 92])], 0.9, '#9a8a6a', { op: 0.7 }); f.line([add(r1, [3, 30]), add(r1, [6, 60])], 0.9, '#9a8a6a', { op: 0.6 });
    f.flat(ell(add(r1, [2, 104]), 4, 3, 0, 6), '#8a6a4a', { op: 0.5 }); // an old stain
  }
  f.bone('hand_n');
  if (TR) B.grip(f, WN, EN, 0, 22, glove, { tex: T('mottle'), shadow: '#140a06', name: 'crucible bail' });
  else if (PL) B.grip(f, WN, EN, Math.atan2(WN[1] - EN[1], WN[0] - EN[0]) + 0.26, 22, glove, { tex: T('mottle'), shadow: '#140a06', inline: true, bend: 0.26 });
  else if (HB) B.grip(f, WN, EN, -Math.PI / 2, 22, glove, { tex: T('mottle'), shadow: '#140a06', name: 'spud staff' }); // under the staff's
  // redraw below: the staff stands in front of the cape and beside the face, so it and the fist over it come last
  else if (AP) B.grip(f, WN, EN, 0.2, 21, glove, { tex: T('mottle'), shadow: '#140a06', name: 'bandage roll' });
  else if (MI) { B.grip(f, WN, EN, 0.2, 21, glove, { tex: T('mottle'), shadow: '#140a06', name: 'viper' }); viperCoils(true); }
  else B.fist(f, WN, 1.15, 22, glove, { tex: T('mottle'), shadow: '#140a06' });

  if (HB) { // his near arm comes forward over the bandolier to the staff: only the part under the cape is drawn here (frontArm)
    f.out.length = armI; f.marks = f.marks.filter(m => m.i <= armI);
    f.bone('upperarm_n'); f.part(chain([SN, lerp(SN, EN, 0.5), EN], [54, 56, 48]), SHT({ maxShade: 9 }));
  }
  // the gown's puffed upper sleeve: gathered into the shoulder seam and into a band above the elbow, slashed lengthwise with
  // the green doublet pulled out through the cuts
  function puff(S0, E0, sg) {
    const cut = (q, u, k) => { const w = 5.5 * k;
      f.part([q(0.2, u), [...q(0.12, u * 0.86), 1], q(0.2, u - w * 0.4), q(0.42, u * 1.12 - w), q(0.62, u * 0.9 - w * 0.4), [...q(0.7, u * 0.8), 1], q(0.62, u * 0.95 + w * 0.5), q(0.42, u * 1.12 + w)], { fill: '#4e6040', inkW: 1.1, inkHeavy: 1.8, cast: false, maxShade: 4, tex: T('weave'), texOp: 0.4, light: '#9ab47a' });
      f.stroke([q(0.3, u * 1.02), q(0.42, u * 1.1 + 1), q(0.54, u)], 1.8, '#a8c088', { op: 0.7 }); f.stroke([q(0.26, u - 1), q(0.44, u * 1.1 - 3), q(0.6, u * 0.9)], 1.4, '#1a2412', { op: 0.8 }); };
    const q = KR.sleeve(f, S0, E0, sg, SHT(), '#0a0605', '#7a6a5a', { w: [76, 92, 54], to: 0.78, folds: false, over: q => { for (const u of [30, 12, -8, -26]) { KR.fold(f, [q(-0.12, u * 0.6), q(0.1, u * 1.1 + 6), q(0.24, u * 1.2 + 7)], 6, { shadow: '#0a0605', lit: '#7a6a5a' }); KR.fold(f, [q(0.8, u * 0.6), q(0.66, u * 0.95 + 5), q(0.52, u * 1.2 + 7)], 6, { shadow: '#0a0605', lit: '#7a6a5a' }); } for (const [u, k] of [[34, 0.8], [13, 1.1], [-10, 1], [-30, 0.7]]) cut(q, u, k); } });
    const bd = f.part([q(0.74, 27), q(0.8, 29), q(0.87, 26), q(0.9, 0), q(0.87, -26), q(0.8, -28), q(0.74, -26), q(0.78, 0)], { fill: '#4a3424', tex: T('hatch'), texOp: 0.4, inkW: 1.2, cast: false, maxShade: 6, light: '#8a6a4a' });
    f.line([q(0.79, 24), q(0.835, 0), q(0.79, -23)], 1, BRASS_L, { dash: '3 2.5', op: 0.8 });
  }
  // ---- far arm (the plaguewright's goes behind his beak: drawn before the head)
  function farArm() {
  f.bone('upperarm_f');
  const fs_ = PL ? '#050607' : GM ? '#0a0605' : HB ? '#1c1709' : '#4a4038', fl_ = PL ? '#8a929c' : GM ? '#7a6a5a' : HB ? '#a89a70' : '#d8ceb6';
  const farElbow = () => split(f, () => f.part(chain([lerp(SF, EF, 0.8), EF, lerp(EF, WF, 0.45)], [38, 40, 36]), FARM({ maxShade: 11 })), [['upperarm_f', side(EF, mul(knee(SF, EF, WF), -1), 20)], ['forearm_f', side(EF, knee(SF, EF, WF), 20)]]);
  if (PL || HB) KR.sleeve(f, SF, EF, -1, SHT(), fs_, fl_, { w: PL ? [56, 60, 50] : [54, 58, 50], to: 0.94, shadeOp: 0.35 });
  else { farElbow(); f.bone('upperarm_f'); if (GM) puff(SF, EF, -1); else KR.sleeve(f, SF, EF, -1, SHT({ fill: mix(shirt, '#2a1f2a', 0.1) }), fs_, fl_, { w: [56, 60, 48], to: 0.84, roll: true }); }
  if (PL || HB) split(f, () => f.part(chain([lerp(SF, EF, 0.8), EF, lerp(EF, WF, 0.5)], [48, 46, 40]), SHT()), [['upperarm_f', side(EF, mul(knee(SF, EF, WF), -1), 23)], ['forearm_f', side(EF, knee(SF, EF, WF), 23)]]);
  f.bone('forearm_f');
  if (PL) { f.stroke([lp(EF, WF, 0.05, 10), lp(EF, WF, 0.22, -2), lp(EF, WF, 0.36, 12)], 2, '#000'); f.bone('upperarm_f'); f.stroke([lp(SF, EF, 0.3, -14), lp(SF, EF, 0.5, 2), lp(SF, EF, 0.66, -12)], 2, '#000'); f.line([lp(SF, EF, 0.1, -18), lp(SF, EF, 0.8, -20)], 1.3, coatL, { op: 0.6 }); f.bone('forearm_f'); }
  else if (!GM) f.flat(ell(lp(EF, WF, 0.3, 4), 7, 4, -1.4, 8), mix(skin, '#e8c0a8', 0.5), { op: 0.85 });
  if (HB) for (const t of [0.15, 0.32]) f.line([lp(EF, WF, t, -20), lp(EF, WF, t + 0.03, 0), lp(EF, WF, t, 20)], 1.1, '#2a2410', { op: 0.7 });
  f.part(chain([lerp(EF, WF, 0.4), lerp(EF, WF, 0.55), WF], [52, 40, 34]), { fill: glove, tex: T('mottle'), shadow: '#140a06' });
  if (HB) { f.part(plate(EF, WF, 0.22, 0.48, 46, 40), { fill: '#4a3420', tex: T('mottle'), texOp: 0.6, shade: 0.45, shadow: '#140c06' }); for (const t of [0.28, 0.36, 0.44]) f.line([lp(EF, WF, t, -18), lp(EF, WF, t + 0.03, 18)], 1.3, '#c8b48a', { op: 0.8 }); }
  if (PL) { f.part(plate(EF, WF, 0.16, 0.46, 56, 44), { fill: '#2a2220', tex: T('mottle'), texOp: 0.5, shade: 0.45, shadow: '#0a0808', light: '#5a5048' }); }
  f.line([lp(EF, WF, 0.5, 20), lp(EF, WF, 0.5, -20)], 1.2, '#8a6a4a', { op: 0.5, dash: '3 2' });
  if (FO) { // riveted copper bracer over the gauntlet cuff
    f.part(plate(EF, WF, 0.16, 0.42, 44, 50), { fill: COPPER, tex: T('mottle'), shade: 0.45 });
    for (const t of [0.22, 0.36]) f.rivet(lp(EF, WF, t, -14), 1.8, COPPER_L);
    f.line([lp(EF, WF, 0.18, 16), lp(EF, WF, 0.4, 18)], 1.2, COPPER_L, { op: 0.6 });
    f.flat(ell(lp(EF, WF, 0.3, 8), 4, 2.6, 0.4, 6), VERD, { op: 0.8 });
  }
  // shoulder carry: the bottle held round its belly, continuing the forearm's line, neck up and back toward the throw
  const gF = IDLE2 ? B.gripAngle(GF, EF, -Math.PI, { inline: true, bend: 0.35 }) : B.gripAngle(GF, EF, -Math.PI / 2, { name: 'alchemist flask' });
  const FL = frame(GF, IDLE2 ? 0.12 : gF.axis + Math.PI / 2, 1), q = (x, y) => FL([[x + 4, y + 28]])[0], Q = pts => pts.map(([x, y]) => q(x, y)), fl = q(0, 0);
  f.bone('flask');
  if (TR) {
    // the alembic, held upright by its brass waist: the copper still-head and its beak above the fist (clear of the
    // forearm), the glass cucurbit of quicksilver below it
    const cuc = f.part(Q([[-6, -22], [6, -22], [7, 0], [12, 12], [22, 26], [25, 40], [18, 52], [0, 56], [-18, 52], [-25, 40], [-22, 26], [-12, 12], [-7, 0]]), { fill: '#a6b2ac', shade: 0.25, inkW: 1.4, k: 0.7, hatch: false, opacity: 0.92 }); // cucurbit
    { // quicksilver: filled below a level line inside the glass, its meniscus turned down at the walls
      const qid = f.id('qs'), lv = fl[1] + 30, E2 = (v) => v.toFixed(1);
      f.defs.push(`<clipPath id="${qid}"><path d="${cuc}"/></clipPath>`);
      f.raw(`<g clip-path="url(#${qid})"><rect x="${E2(fl[0] - 40)}" y="${E2(lv)}" width="80" height="40" fill="#8e9696" opacity="0.85"/><path d="M${E2(fl[0] - 30)},${E2(lv + 3)} Q${E2(fl[0] - 22)},${E2(lv - 1)} ${E2(fl[0])},${E2(lv - 1)} T${E2(fl[0] + 30)},${E2(lv + 3)}" fill="none" stroke="#e8ece8" stroke-width="1.8" opacity="0.85"/></g>`);
    }
    f.line(Q([[-14, 18], [-20, 38]]), 1.6, '#fff', { op: 0.6 }); f.line(Q([[-3, -18], [-4, 6]]), 1.1, '#fff', { op: 0.5 }); // highlights down the neck and belly
    f.flat(ell(q(8, 20), 2, 2, 0, 6), '#d0d6d0', { op: 0.8 }); f.flat(ell(q(-4, 12), 1.5, 1.5, 0, 6), '#d0d6d0', { op: 0.8 }); // condensate beads
    // copper still-head: a round helm with a thin tapering pipe off its lower rim, sloping forward over the forearm
    const pipe = KR.curve([q(16, -64), q(32, -60), q(44, -44), q(46, -20), q(42, 6), q(31, 20), q(21, 26)], 4);   // round outside the fist and back into the glass's shoulder: what rises runs home (a pelican)
    f.part(chain(pipe, pipe.map((_, i) => 9 - 3.4 * i / (pipe.length - 1)), { steps: 1 }), { fill: COPPER, tex: T('mottle'), shade: 0.4, inkW: 1.3, cast: false, shadow: '#3a1a0c' });
    f.line([q(18, -67), q(32, -63), q(43, -47), q(44.5, -20)], 1.6, COPPER_L, { op: 0.85 });
    f.part([q(15, 21), q(24, 17), q(30, 25), q(25, 33), q(17, 32)], { fill: '#8a7658', shadow: '#3a2c1c', light: '#c8b48c', maxShade: 3, inkW: 1.2, cast: false });   // clay luting where it enters the glass
    f.part(Q([[-3, -118], [3, -118], [10, -112], [17, -98], [22, -80], [22, -64], [17, -56], [-17, -56], [-22, -64], [-22, -80], [-17, -98], [-10, -112]]), { fill: COPPER, tex: T('mottle'), shade: 0.45, inkW: 1.4, shadow: '#3a1a0c' });
    f.line(Q([[-16, -84], [-10, -102], [0, -112]]), 1.4, COPPER_L, { op: 0.6 });
    for (const y of [-74, -92]) f.line(Q([[-21, y], [0, y + 3], [21, y]]), 1, INK, { op: 0.45 }); // hammered courses
    f.line(Q([[-21, -66], [0, -63], [21, -66]]), 1, INK, { op: 0.5 }); // raised seam
    f.part(Q([[-4, -126], [4, -126], [5, -117], [-5, -117]]), { fill: BRASS, inkW: 1.1, cast: false, sharp: true }); // finial
    f.part(Q([[-20, -60], [20, -60], [19, -54], [-19, -54]]), { fill: BRASS, shade: 0.4, inkW: 1.1, cast: false, sharp: true });
    for (const x of [-14, -5, 5, 14]) f.rivet(q(x, -57), 1.4, BRASS_L);
    f.flat(ell(q(-12, -86), 3, 4, 0.3, 6), VERD, { op: 0.85 });
    for (const [x, y] of [[13, 33], [11, 38]]) f.flat(ell(q(x, y - 6), 1.5, 2.3, 0, 6), '#e4eae6');   // the distillate running back down inside
    // brass waist joining head and cucurbit: the fist closes round it
    f.part(Q([[-11, -56], [11, -56], [12, -20], [-12, -20]]), { fill: BRASS, shade: 0.4, inkW: 1.2, cast: false, tex: T('mottle'), texOp: 0.4 });
    f.line(Q([[-11, -24], [11, -24]]), 1, BRASS_D, { straight: true });
  } else {
    f.raw(`<circle cx="${fl[0]}" cy="${fl[1]}" r="34" fill="#c8e06a" opacity="0.2" filter="url(#soft${S})"/>`);
    f.part(Q([[-4, -40], [4, -40], [5, -16], [18, 2], [16, 22], [-16, 22], [-18, 2], [-5, -16]]), { fill: '#8ab04a', shade: 0.25, inkW: 1.4, k: 0.7, hatch: false });
    f.flat([add(fl, [-17, 6]), add(fl, [17, 6]), add(fl, [15, 20]), add(fl, [-15, 20])], '#c8e070', { op: 0.75 });
    f.flat(ell(add(fl, [4, 12]), 2, 2, 0, 6), '#f0ffc0'); f.flat(ell(add(fl, [-6, 16]), 1.5, 1.5, 0, 6), '#f0ffc0');
    f.line(Q([[-9, -2], [-11, 14]]), 1.6, '#fff', { op: 0.65 });
    f.part(Q([[-5, -48], [5, -48], [5, -40], [-5, -40]]), { fill: '#8a6a4a', sharp: true, inkW: 1 });
  }
  f.bone('hand_f');
  B.fist(f, GF, gF.ang, 18, glove, { tex: T('mottle'), shadow: '#140a06', flip: gF.flip });

  }
  // ---- head
  const HC = [316, 226];
  f.bone('head');
  if (PL) f.part(limb([306, 296], add(HC, [-6, 32]), 46, 42), SHT()); // hood over the neck
  else f.part(limb([306, 296], add(HC, [-6, 32]), 44, 40), SKN());
  f.bone('torso');
  if (PL) { // standing coat collar
    f.part([[258, 298], [276, 270], [300, 268], [340, 280], [356, 300], [330, 318], [296, 320], [264, 314]], SHT({ k: 0.7 }));
    f.stroke([[272, 300], [300, 304], [334, 298]], 1.8, '#000');
  } else if (MI) { /* the jerkin's collar sits under the neck: nothing more */ }
  else if (FO || GM || IN || LE) collarPiece();
  else {
    // a linen neckcloth wound twice against the fumes, slack enough to pull up over the mouth, its ends tucked at the back
    const nc = f.part([[258, 304], [266, 288], [284, 280], [304, 284], [326, 280], [346, 287], [355, 300], [350, 313], [328, 323], [300, 327], [274, 321], [260, 314]], { fill: '#8a7c62', tex: T('weave'), texOp: 0.5, shadow: '#3c3226', light: '#c4b698', maxShade: 8 });
    KR.clip(f, nc, () => {
      KR.shadeOn(f, [[326, 276], [362, 280], [362, 324], [320, 330], [334, 306]], '#2c241a', 0.42, 0.5);
      f.stroke([[264, 296], [288, 303], [318, 302], [348, 292]], 5, '#2c241a', { op: 0.8 });
      for (const q of [[[262, 306], [286, 314], [316, 313], [346, 303]], [[272, 289], [292, 294], [318, 292]], [[280, 320], [304, 320], [332, 314]]]) { f.stroke(q, 2.4, '#3c3226', { op: 0.8 }); f.stroke(q.map(v => add(v, [0, 3.4])), 3, '#cabc9e', { op: 0.35 }); }
    });
    f.part([[266, 302], [258, 308], [250, 322], [246, 340, 1], [253, 338], [257, 345, 1], [264, 328], [272, 314]], { fill: '#84765c', tex: T('weave'), texOp: 0.5, shadow: '#3c3226', light: '#c4b698', maxShade: 5, inkW: 1.2, cast: false }); f.stroke([[266, 308], [258, 322], [254, 336]], 1.6, '#3c3226');
    f.part(ell([267, 307], 7, 6, 0.5, 9), { fill: '#8a7c62', shadow: '#3c3226', light: '#c4b698', inkW: 1.1, cast: false });
  }
  if (HB) { f.bone('torso'); bandolier(); }
  f.bone('head');
  let hf;
  if (PL) {
    hf = frame(HC, hA, H);
    // in profile: a cloth hood falling to the shoulders, a waxed leather mask strapped over the face, a long curved beak
    // pointed at the foe, a wide-brimmed hat over the hood
    const lea = '#6a5038', leaS = '#1e140c';
    f.part(hf([[-0.46, -0.42], [-0.2, -0.53], [0.06, -0.5], [0.2, -0.44], [0.12, 0.0], [0.2, 0.5], [0.42, 0.72], [0.18, 0.96], [-0.24, 1.0], [-0.64, 0.9], [-0.74, 0.66], [-0.5, 0.44], [-0.56, 0.16], [-0.58, -0.16]]), SHT({ k: 0.9 })); // hood: round over the skull, in at the nape, flaring onto the shoulders
    for (const q of [[[-0.46, 0.5], [-0.58, 0.68], [-0.6, 0.88]], [[-0.24, 0.5], [-0.3, 0.74], [-0.22, 0.96]], [[0.0, 0.56], [0.1, 0.76], [0.06, 0.94]], [[-0.4, -0.3], [-0.5, 0.0], [-0.44, 0.3]]]) f.stroke(hf(q), 2.2, '#000');
    f.line(hf([[-0.5, -0.3], [-0.54, 0.0], [-0.5, 0.3], [-0.62, 0.62]]), 1.2, coatL, { op: 0.6 });
    f.line(hf([[-0.1, -0.5], [-0.24, -0.2], [-0.2, 0.2], [-0.12, 0.5]]), 1, '#8a8a7a', { dash: '2.5 2', op: 0.6 }); // hood seam
    // the mask: the face plate of waxed leather, its stitched edge inside the hood's mouth
    const mask = [[0.0, -0.44], [0.24, -0.4], [0.38, -0.24], [0.42, 0.04], [0.42, 0.36], [0.26, 0.54], [0.06, 0.52], [0.02, 0.22], [-0.04, -0.1]];
    f.part(hf(mask), { fill: lea, tex: T('mottle'), texOp: 0.55, shadow: leaS });
    f.line(hf([[0.04, -0.4], [-0.0, -0.1], [0.06, 0.22], [0.08, 0.48]]), 1, '#c8b48a', { dash: '2.5 2', op: 0.8 }); // stitched edge
    // tie-straps round the back of the hood, buckled
    for (const [y0, y1] of [[-0.2, -0.14], [0.3, 0.28]]) {
      // the strap follows the hood round the back of the head and turns away out of sight at its outline
      f.part(hf([[0.04, y0 - 0.035], [-0.3, (y0 + y1) / 2 - 0.035], [-0.48, y1 - 0.01], [-0.5, y1 + 0.05], [-0.3, (y0 + y1) / 2 + 0.035], [0.04, y0 + 0.035]]), { fill: '#2a1c12', inkW: 1, cast: false, shade: 0.3 });
      f.part(hf([[-0.24, (y0 + y1) / 2 - 0.06], [-0.14, (y0 + y1) / 2 - 0.06], [-0.14, (y0 + y1) / 2 + 0.06], [-0.24, (y0 + y1) / 2 + 0.06]]), { fill: '#6a6a66', inkW: 1, cast: false, sharp: true }); // buckle on the side toward us
      f.line(hf([[-0.24, (y0 + y1) / 2 + 0.03], [-0.34, (y0 + y1) / 2 + 0.1], [-0.38, (y0 + y1) / 2 + 0.2]]), 2.2, '#2a1c12'); // loose tongue lying on the cloth
    }
    // the beak: two halves sewn along a seam, a long downward curve
    const beak = [[0.34, -0.2], [0.62, -0.12], [0.92, 0.0], [1.2, 0.18], [1.42, 0.4], [1.52, 0.56, 1], [1.36, 0.5], [1.1, 0.42], [0.82, 0.42], [0.56, 0.46], [0.38, 0.48]];
    f.part(hf(beak), { fill: '#9c8058', tex: T('mottle'), texOp: 0.5, shadow: leaS, k: 0.9 });
    f.flat(hf([[0.5, 0.3], [0.86, 0.3], [1.16, 0.36], [1.4, 0.46], [1.36, 0.5], [1.1, 0.42], [0.82, 0.42], [0.56, 0.46], [0.42, 0.46]]), leaS, { op: 0.45 }); // underside in shadow
    f.line(hf([[0.4, 0.16], [0.7, 0.18], [1.0, 0.24], [1.26, 0.36], [1.48, 0.52]]), 1.6, INK, { op: 0.85 }); // the seam
    f.line(hf([[0.42, 0.13], [0.72, 0.15], [1.02, 0.21], [1.26, 0.32]]), 1, '#d0bc90', { dash: '2 2', op: 0.85 });
    f.line(hf([[0.42, -0.15], [0.7, -0.06], [1.0, 0.06], [1.26, 0.22]]), 1.5, '#d8c49a', { op: 0.6 }); // waxed sheen along the top
    for (const q of [[1.2, 0.26], [1.28, 0.31]]) f.flat(hf(ell(q, 0.016, 0.011, 0.5, 6)), '#0a0606'); // breathing holes
    f.part(hf([[0.32, -0.22], [0.4, -0.22], [0.44, 0.5], [0.34, 0.5]]), { fill: '#2a2018', inkW: 1.1, cast: false, shade: 0.3 }); // band the beak is sewn to
    for (let i = 0; i < 4; i++) f.rivet(hf([[0.38, -0.12 + i * 0.17]])[0], 1.5, '#6a6a66');
    const sp = hf([[0.52, 0.48]])[0];
    f.line([sp, add(sp, [4, 10]), add(sp, [2, 18])], 1.2, '#5a6a3a'); f.flat(ell(add(sp, [5, 9]), 3, 1.6, 0.8, 6), '#6a7a4a'); f.flat(ell(add(sp, [-1, 15]), 3, 1.6, -0.6, 6), '#6a7a4a'); // herb sprig from the stuffing
    // the lens: smoked glass in an iron rim on the side of the mask, a cold streak and no pupil
    const lens = hf([[0.22, -0.1]])[0], lr = 0.11 * H;
    f.part(ell(lens, lr, lr * 1.05, hA, 16), { fill: IRON, shade: 0.4, inkW: 1.5, cast: false });
    f.part(ell(lens, lr * 0.74, lr * 0.78, hA, 16), { fill: '#46524c', shade: 0.25, inkW: 1, cast: false, hatch: false, tex: T('mottle'), texOp: 0.4 });
    f.line([add(lens, [-lr * 0.45, lr * 0.15]), add(lens, [-lr * 0.05, -lr * 0.45])], 2, '#b8c2ba', { op: 0.55 });
    f.flat(ell(add(lens, [lr * 0.22, lr * 0.25]), lr * 0.38, lr * 0.28, 0.6, 10), '#1e2622', { op: 0.5 });
    for (let i = 0; i < 6; i++) f.rivet(add(lens, rot([lr * 0.9, 0], i * 1.05)), 1.1, '#7a7a76');
    // wide-brimmed hat over the hood
    const hat = '#2e3034', hatHi = '#5a6068';
    f.part(ell(hf([[-0.02, -0.44]])[0], 1.02 * H, 0.15 * H, hA - 0.06, 28), { fill: hat, tex: T('mottle'), texOp: 0.5, shadow: '#0c0d10', light: hatHi });
    f.part(hf([[-0.44, -0.46], [-0.44, -0.76], [-0.22, -0.9], [0.18, -0.9], [0.38, -0.78], [0.4, -0.46]]), { fill: hat, tex: T('mottle'), texOp: 0.5, shadow: '#0c0d10', light: hatHi });
    f.part(hf([[-0.44, -0.58], [0.4, -0.58], [0.4, -0.48], [-0.44, -0.48]]), { fill: '#1a1a1c', inkW: 1.1, cast: false, shade: 0.3 }); // hat band
    f.part(hf([[-0.3, -0.6], [-0.18, -0.6], [-0.18, -0.46], [-0.3, -0.46]]), { fill: '#6a6a66', inkW: 1, cast: false, sharp: true }); // buckle
    const fb = ell(hf([[-0.02, -0.44]])[0], 1.02 * H, 0.15 * H, hA - 0.06, 28);
    f.line(fb.slice(2, 12), 1.4, hatHi, { op: 0.7 }); // the front edge of the brim, catching the light
    f.stroke(hf([[-0.3, -0.84], [-0.04, -0.8], [0.2, -0.86]]), 2, '#0c0d10'); // dent in the crown
    f.line(hf([[0.62, -0.44], [0.9, -0.42]]), 1, '#000', { op: 0.6 }); // brim wear
  } else {
    hf = B.head(f, HC, H, hA, {
      skin, jaw: 1.16, chin: 0.0, nose: 1.18, hook: 0.0, mouth: 'set', squint: AP ? 0.45 : 0.8, browDown: AP ? 0.0 : 0.06, age: true,
      hairCol: '#5a4030', beardCol: '#6a4a34',   // (the beard is grown on below, hair by hair)
      // the infirmarian's tonsure: a ring of cropped hair round a shaven crown; the gold-maker's hair grown to the collar
      hair: IN ? [[0.24, -0.4], [0.1, -0.33], [-0.12, -0.31], [-0.3, -0.26], [-0.4, -0.08], [-0.36, 0.14], [-0.27, 0.18], [-0.3, -0.04], [-0.22, -0.18], [-0.02, -0.21], [0.14, -0.25], [0.26, -0.34]]
        : GM ? [[-0.1, -0.36], [-0.38, -0.3], [-0.5, -0.02], [-0.46, 0.3], [-0.34, 0.46], [-0.24, 0.3], [-0.28, 0.12], [-0.22, -0.1], [-0.06, -0.2]]
        : MI ? [[0.22, -0.42], [0.06, -0.5], [-0.14, -0.52], [-0.32, -0.42], [-0.38, -0.2], [-0.36, 0.08], [-0.28, 0.12], [-0.27, -0.1], [-0.14, -0.3], [0.06, -0.38], [0.2, -0.37]]
        : D2 || DR || DG ? [[-0.18, -0.4], [-0.42, -0.36], [-0.48, -0.02], [-0.42, 0.3], [-0.32, 0.2], [-0.3, -0.12], [-0.16, -0.3]]
        : [[-0.4, 0.12], [-0.44, -0.1], [-0.3, -0.12], [-0.26, 0.12]],
      hairBack: LE ? [[0.28, -0.42], [0.04, -0.64], [-0.36, -0.64], [-0.64, -0.34], [-0.7, 0.06], [-0.62, 0.48], [-0.3, 0.74], [0.1, 0.76], [0.3, 0.62]] : FO ? [[0.26, -0.44], [0.0, -0.66], [-0.4, -0.62], [-0.64, -0.3], [-0.68, 0.1], [-0.6, 0.5], [-0.3, 0.74], [0.1, 0.76], [0.3, 0.62]] : IN ? [[0.1, -0.5], [-0.2, -0.55], [-0.4, -0.4], [-0.44, -0.1], [-0.3, 0.1]] : undefined,
      noEar: FO || LE,
    });
  }
  if (!PL) { // the beard: rooted at the sideburn in front of the ear, thin on the cheek, thick on the jaw and chin, its edge hair and not a line
    const st = (p, a, l, w, c) => { const q = [p[0] + Math.cos(a) * l * 0.5 - 0.004, p[1] + Math.sin(a) * l * 0.5], r = [p[0] + Math.cos(a + 0.25) * l, p[1] + Math.sin(a + 0.25) * l]; f.stroke(hf([p, q, r]), w, c, { taper: 'start' }); };
    const cols = ['#34231a', '#483427', '#5c4534', '#745a46', '#927660'];
    f.flat(hf([[-0.145, -0.03, 1], [-0.105, -0.01], [-0.09, 0.16], [0.02, 0.26], [0.12, 0.27], [0.17, 0.3], [0.22, 0.315], [0.32, 0.335], [0.345, 0.44], [0.29, 0.55], [0.16, 0.575], [0.0, 0.52], [-0.12, 0.42], [-0.185, 0.28], [-0.17, 0.12]]), '#3e2c20', { op: 1 });
    const edge = [[-0.12, 0.06], [-0.08, 0.17], [0.0, 0.235], [0.08, 0.26], [0.15, 0.285]];   // along the cheek: single hairs growing out over the skin
    for (let i = 0; i < 44; i++) { const k = f.r() * 3.99, j = k | 0, p = E.lerp(edge[j], edge[j + 1], k - j); st([p[0] + (f.r() - 0.5) * 0.03, p[1] - 0.03 + f.r() * 0.05], 1.25 - (p[0] + 0.12) * 1.1 + (f.r() - 0.5) * 0.4, 0.06 + f.r() * 0.05, 1.7, cols[f.r() * 3 | 0]); }
    for (let i = 0; i < 120; i++) { // the body of it, lying down the jaw and forward to the chin; lit where the jaw turns to the light
      const t = f.r(), x = -0.155 + t * 0.475, top = x < -0.08 ? -0.02 + (x + 0.18) * 1.8 : 0.17 + (x + 0.08) * 0.42, bot = 0.24 + Math.sin(Math.min(1, (x + 0.2) / 0.42) * 1.57) * 0.3, y = top + f.r() * Math.max(0.02, bot - top);
      st([x, y], 1.5 - t * 0.9 + (f.r() - 0.5) * 0.45, 0.07 + f.r() * 0.07, 1.6 + f.r() * 1.2, cols[Math.min(4, (f.r() * (x < 0.12 ? 5 : 3)) | 0)]); }
    const low = [[-0.2, 0.26], [-0.13, 0.41], [-0.02, 0.51], [0.12, 0.57], [0.24, 0.565], [0.32, 0.5]];                       // the hem: clumps coming to loose points
    for (let i = 0; i < 40; i++) { const k = f.r() * 4.99, j = k | 0, p = E.lerp(low[j], low[j + 1], k - j), a = 1.9 - (p[0] + 0.2) * 1.3 + (f.r() - 0.5) * 0.5, l = 0.035 + f.r() * 0.05; st([p[0] - 0.01, p[1] - 0.035], a, l + 0.02, 3.4, INK); st([p[0] - 0.01, p[1] - 0.04], a, l, 2, cols[f.r() * 4 | 0]); }
    for (const s of [0, 1]) for (let i = 0; i < 11; i++) st([0.2 + i * 0.013, 0.225 - Math.abs(i - 6) * 0.002 + s * 0.012], 2.5 - i * 0.2 + (f.r() - 0.5) * 0.3, 0.06 + f.r() * 0.03, s ? 1.8 : 3, s ? cols[1 + (f.r() * 3 | 0)] : '#2a1a10');                             // moustache, combed off the lip each way
  }
  if (!PL) headwear();
  if (MI) { mithridatistMarks(); mithridatistBelt(); }
  if (BASE) {
  f.part(hf([[-0.46, -0.16], [-0.4, -0.5], [-0.08, -0.66], [0.26, -0.58], [0.4, -0.36], [0.34, -0.28], [0.0, -0.32], [-0.3, -0.2]]), { fill: '#4a3a2a', tex: T('mottle') }); // felt cap
  f.part(hf([[-0.46, -0.24], [0.4, -0.34], [0.42, -0.26], [-0.46, -0.14]]), { fill: '#3a2a1c', k: 0.6 });
  f.flat(hf(ell([0.0, -0.5], 0.08, 0.05, 0, 8)), '#2a1a10', { op: 0.5 });
  }
  if (BASE) {
    const rim = TR ? BRASS : '#4a4038';
    for (const [c, r, nx] of [[[0.06, -0.42], 0.1, 0.95], [[0.27, -0.44], 0.08, 0.5]]) { const p = hf([c])[0]; f.part(ell(p, r * H * nx, r * H * 0.75, hA, 12), { fill: '#5a6a64', shade: 0.2, inkW: 0, cast: false, hatch: false, opacity: 0.8 }); ring(f, p, r * H * nx, r * H * 0.75, 3.2, '#2a2420', { ang: hA }); ring(f, p, r * H * nx, r * H * 0.75, 1.4, rim, { ang: hA }); f.line([add(p, [-r * H * nx * 0.4, -1]), add(p, [0, -r * H * 0.5])], 1, '#c8d4cc', { op: 0.7 }); } // the far lens foreshortened
    f.line(hf([[0.15, -0.44], [0.19, -0.46], [0.23, -0.45]]), 2.2, rim); // the bridge f.line(hf([[-0.03, -0.41], [-0.22, -0.36]]), 1.6, rim);
    if (!AP) f.line(hf([[0.1, -0.12], [0.22, -0.08]]), 1.1, INK, { op: 0.6 });
  }

  if (LE) {
    // at the back hip: a stoneware crock of rendered salve, its cloth lid tied down, and a brass-necked dropper bottle
    f.bone('herb_bag');
    const ck = [208, 540];
    f.line([[228, 494], add(ck, [6, -30])], 2.6, '#3a2a1a'); f.line([[240, 496], add(ck, [18, -28])], 2.6, '#3a2a1a');
    f.part([add(ck, [-22, -22]), add(ck, [22, -22]), add(ck, [26, 0]), add(ck, [22, 26]), add(ck, [10, 34]), add(ck, [-10, 34]), add(ck, [-22, 26]), add(ck, [-26, 0])], { fill: '#7a6448', tex: T('mottle'), texOp: 0.5, shade: 0.45, shadow: '#2a2014' });
    f.flat([add(ck, [-24, -4]), add(ck, [24, -4]), add(ck, [22, 26]), add(ck, [10, 34]), add(ck, [-10, 34]), add(ck, [-22, 26])], '#4a3a26', { op: 0.55 }); // the glaze stops short of the foot
    f.line([add(ck, [-14, -16]), add(ck, [-18, 10])], 1.3, '#c8b898', { op: 0.55 });
    f.part([add(ck, [-26, -30]), add(ck, [26, -30]), add(ck, [28, -20]), add(ck, [14, -16]), add(ck, [-14, -16]), add(ck, [-28, -20])], { fill: '#b8ae90', tex: T('weave'), texOp: 0.45, inkW: 1.2, cast: false }); // cloth lid
    f.line([add(ck, [-24, -20]), add(ck, [24, -20])], 2.2, '#5a4a2a');
    f.flat([add(ck, [6, -6]), add(ck, [16, -8]), add(ck, [14, 6]), add(ck, [8, 4])], '#c8c098', { op: 0.6 }); // salve run down the side
    const dp = [244, 552];
    f.line([[246, 498], add(dp, [0, -20])], 1.2, '#2b2119');
    f.part([add(dp, [-7, -6]), add(dp, [7, -6]), add(dp, [9, 12]), add(dp, [5, 20]), add(dp, [-5, 20]), add(dp, [-9, 12])], { fill: '#5a4a2a', shade: 0.25, inkW: 1.2, hatch: false, opacity: 0.92 });
    f.part([add(dp, [-3, -18]), add(dp, [3, -18]), add(dp, [4, -6]), add(dp, [-4, -6])], { fill: BRASS, inkW: 1, cast: false, sharp: true });
    f.line([add(dp, [-4, -2]), add(dp, [-5, 14])], 1.1, '#fff', { op: 0.5 });
  }
  // ---- apothecary: the herb bag slung at the back hip, sprigs poking from under the flap
  if (AP && !LE) {
    f.bone('herb_bag');
    const hb = [204, 548];
    f.line([[226, 494], add(hb, [8, -34])], 3, '#3a2a1a'); f.line([[240, 494], add(hb, [24, -30])], 3, '#3a2a1a');
    for (const [dx, col, l] of [[-12, '#6a7a52', 26], [-2, '#8a7a4a', 32], [8, '#5e5068', 22], [16, '#7a8458', 28]]) { const b0p = add(hb, [dx, -24]); f.line([b0p, add(b0p, [dx * 0.3 - 2, -l])], 1.4, '#6a5a32'); f.flat(ell(add(b0p, [dx * 0.3 - 2, -l]), 4, 6, dx * 0.04, 8), col, { op: 0.95 }); f.flat(ell(add(b0p, [dx * 0.2 - 4, -l * 0.6]), 3, 1.8, -0.6, 6), col); }
    f.part([add(hb, [-28, -26]), add(hb, [24, -30]), add(hb, [30, 0]), add(hb, [28, 30]), add(hb, [8, 38]), add(hb, [-22, 34]), add(hb, [-32, 6])], { fill: '#6a6248', tex: T('weave'), texOp: 0.55, shadow: '#2a2618' });
    f.part([add(hb, [-30, -28]), add(hb, [26, -32]), add(hb, [28, -6]), add(hb, [2, 4]), add(hb, [-26, -4])], { fill: '#5a523a', tex: T('weave'), texOp: 0.55, k: 0.8, shadow: '#2a2618' }); // flap
    f.part([add(hb, [-4, -2]), add(hb, [4, -2]), add(hb, [4, 10]), add(hb, [-4, 10])], { fill: '#8a7a5a', inkW: 1, cast: false, sharp: true }); // toggle
    f.stitches([add(hb, [-26, -2]), add(hb, [2, 6]), add(hb, [26, -4])], '#c8b890', 0.8);
    f.stroke([add(hb, [-16, 10]), add(hb, [-12, 24]), add(hb, [-16, 32])], 1.6, '#2a2618'); f.stroke([add(hb, [14, 10]), add(hb, [18, 22])], 1.6, '#2a2618');
    f.flat(ell(add(hb, [6, 22]), 6, 4, 0.3, 8), '#4a5a2a', { op: 0.45 }); // green stain where the herbs sweat through
  }

  if (HB) { frontArm(); drawStaff(); f.bone('hand_n'); B.grip(f, WN, EN, -Math.PI / 2, 22, glove, { tex: T('mottle'), shadow: '#140a06', name: 'spud staff' }); }
  // the herbalist's near arm from the cape's hem down: the padded elbow hanging at his side, the forearm level across his
  // belly in a laced bracer, the glove closed on the staff; it lies in front of the bandolier and its flasks
  function frontArm() {
    const q = (t, o) => lp(EN, WN, t, o), sh = '#1c1709', lit = '#b0a276', el = knee(SN, EN, WN);
    const under = 'M0,372L214,374L236,386L262,382L286,384L306,376L420,372L420,600L0,600Z';   // the cape's hem lies over the top of the sleeve
    split(f, () => KR.clip(f, under, () => {
      const d = f.part([[224, 352], [221, 384], [224, 412], [229, 432], [242, 443], [258, 443], [280, 438], q(0.5, 22), q(0.52, -19), q(0.36, -22), [276, 388], [279, 370], [278, 352]], SHT({ maxShade: 7, light: lit }));
      KR.clip(f, d, () => {
        KR.shadeOn(f, [[236, 426], [262, 424], [320, 408], [330, 450], [230, 454]], sh, 0.5, 0.6); KR.shadeOn(f, [[214, 360], [290, 360], [290, 390], [262, 392], [236, 396], [214, 388]], sh, 0.4, 0.5);
        f.flat([[227, 396], [236, 392], [238, 412], [246, 428], [234, 424]].map(p => [...p, 1]), lit, { op: 0.45 }); f.flat([q(0.16, -17), q(0.34, -19), q(0.5, -16), q(0.5, -9), q(0.3, -11)].map(p => [...p, 1]), lit, { op: 0.4 });
        for (const y of [398, 412]) f.stroke([[220, y - 4], [246, y + 3], [274, y - 6]], 2, sh, { op: 0.85 });                   // quilting, stitched round the arm
        for (const t of [0.2, 0.34]) f.stroke([q(t, -24), q(t + 0.05, 0), q(t, 24)], 2, sh, { op: 0.85 });
        for (const p of [[[280, 388], [264, 398], [250, 400]], [[282, 394], [266, 408], [254, 418]], [[230, 430], [244, 426], [254, 418]]]) KR.fold(f, p, 7, { shadow: sh, lit, op: 0.55 });   // crushed into the crook
      });
      f.part([[232, 420], [246, 418], [256, 428], [250, 440], [236, 438]], { fill: '#5a4028', tex: T('mottle'), texOp: 0.5, shadow: '#1e140a', light: '#9a7650', maxShade: 4, inkW: 1.2, cast: false }); f.stitches([[235, 423], [246, 421], [253, 429], [248, 437], [238, 435], [235, 423]], '#c0a878', 0.9);     // a hide elbow patch
    }), [['upperarm_n', side(EN, mul(el, -1), 23)], ['forearm_n', side(EN, el, 23)]]);
    f.bone('forearm_n');
    f.part([q(0.36, -19), q(0.6, -18), q(1.0, -13), q(1.0, 13), q(0.6, 19), q(0.36, 21)], { fill: glove, tex: T('mottle'), shadow: '#140a06', light: '#8a6a4a', maxShade: 7, cast: false });
    const bd = f.part([q(0.4, -23), q(0.44, -24), q(0.78, -18), q(0.8, -6), q(0.79, 18), q(0.44, 25), q(0.4, 24), q(0.42, 0)], { fill: '#5a3e26', tex: T('mottle'), texOp: 0.55, shadow: '#1a1008', light: '#a8825a', maxShade: 6, inkW: 1.4 });   // the bracer: boiled leather, laced down the outside
    KR.clip(f, bd, () => { KR.shadeOn(f, [q(0.3, 6), q(0.9, 4), q(0.9, 30), q(0.3, 34)], '#140c06', 0.5, 0.6); f.flat([q(0.44, -19), q(0.76, -14), q(0.76, -9), q(0.44, -12)].map(p => [...p, 1]), '#c09868', { op: 0.5 }); });
    for (const t of [0.47, 0.545, 0.62, 0.695]) { f.line([q(t, -7), q(t + 0.045, 5)], 3.4, INK); f.line([q(t, -7), q(t + 0.045, 5)], 1.8, '#d0bc90'); f.line([q(t + 0.045, -7), q(t, 5)], 1.8, '#b8a478'); }
    f.stroke([q(0.84, -12), q(0.87, 0), q(0.84, 12)], 2, '#140a06', { op: 0.8 });
  }
  function drawStaff() {
    // the spud: a stout ash staff, iron-shod with a narrow digging blade, planted at his side; it digs roots and it
    // breaks heads. Leather-bound where the hand rides it, a ferrule and a hanging thong at the top
    f.bone('staff');
    const s0 = [342, 330], s1 = [320, 760], d = E.norm(sub(s1, s0)), n = [-d[1], d[0]];
    f.part(limb(s0, s1, 22, 19, { steps: 10, capK: 0.7 }), { fill: '#7a5a38', tex: T('wood'), texOp: 0.55, inkW: 1.4, shadow: '#2e1e10' });
    f.line([lp(s0, s1, 0.03, -4), lp(s0, s1, 0.9, -4)], 1.2, '#b89a70', { op: 0.55 });
    for (let i = 0; i < 9; i++) f.line([lp(s0, s1, 0.16 + i * 0.02, -11), lp(s0, s1, 0.17 + i * 0.02, 11)], 1.3, '#3a2414'); // leather binding
    f.part(limb(add(s0, mul(d, -2)), add(s0, mul(d, 14)), 20, 20, { capK: 1 }), { fill: IRON, inkW: 1.2, shade: 0.4, cast: false }); // top ferrule
    f.line([lp(s0, s1, 0.06, 8), lp(s0, s1, 0.1, 18), lp(s0, s1, 0.17, 14)], 2.2, '#3a2414'); // thong
    // the spud's blade: a narrow flat iron spade seen nearly edge-on (its face turned across the line of sight), the
    // socket strapped up the haft, its bright worn edge planted in the ground in front of his near boot
    const P = (u, v) => add(add(s1, mul(n, u)), mul(d, v));
    f.part([P(-6, -26), P(6, -26), P(7, 0), P(-7, 0)], { fill: IRON, inkW: 1.2, shade: 0.4, cast: false, sharp: true }); // socket
    for (const v of [-20, -8]) f.rivet(P(0, v), 1.4, '#8a8c8e');
    f.part([P(-8, -2), P(7, -2), P(5, 26), P(1, 31), P(-3, 30), P(-8, 22)], { fill: IRON, inkW: 1.3, shade: 0.4, shadow: IRON_D, light: '#9a9ea2', sharp: true }); // the blade, a thin wedge
    f.line([P(5, 4), P(4, 26), P(1, 30)], 1.6, '#c8ccd0', { op: 0.85 }); // its worn edge in the light
    f.flat([P(-8, 14), P(6, 12), P(4, 27), P(-5, 28)], '#3a2a18', { op: 0.65 }); // fen mud
    f.flat([P(-16, 30), P(14, 30), P(10, 34), P(-12, 34)], '#000', { op: 0.25 }); // where it bites into the ground
  }

  // ---------------------------------------------------------------- the mithridatist
  // an adder wound round the near forearm, its head held behind the jaw in the gloved fist and turned out at the foe:
  // the theriac-maker's living ingredient. back=false draws the turns that pass behind the arm, true the front turns
  // and the head. Each turn is a band of the adder's dark zigzag on grey-brown, crowding where it turns away
  function viperCoils(front) {
    // a live adder carried the way the viper-catchers did: draped over his shoulders and behind his neck (the neck,
    // drawn later, hides that stretch), down the near arm, one turn round the forearm, its head pinned in his fist
    const body = '#5c5848', zig = '#0e0c08', dA = E.norm(sub(WN, EN)), nA = [-dA[1], dA[0]];
    const snake = (pts, w0, w1, col) => {
      f.part(chain(pts, pts.map((_, i) => w0 + (w1 - w0) * i / (pts.length - 1))), { fill: col, tex: T('mottle'), texOp: 0.35, inkW: 1.4, shade: 0.35, cast: false, k: 0.9 });
      const P = []; for (let s0 = 0; s0 < pts.length - 1; s0++) for (let i = 0; i < 4; i++) P.push(lerp(pts[s0], pts[s0 + 1], i / 4)); P.push(pts[pts.length - 1]);
      for (let i = 1; i < P.length - 1; i++) { const d2 = E.norm(sub(P[i + 1], P[i - 1])), n2 = [-d2[1], d2[0]], w = (w0 + (w1 - w0) * i / P.length) * 0.32; f.line([add(P[i], mul(n2, (i % 2 ? -1 : 1) * w)), add(P[i + 1], mul(n2, (i % 2 ? 1 : -1) * w))], 3, zig, { op: 0.9 }); }
    };
    f.bone('forearm_n');
    const ring = (fr) => { const pts = []; for (let i = 0; i <= 10; i++) { const u = i / 10, ang = Math.PI * (fr ? u : 1 + u); pts.push(add(lp(EN, WN, 0.35 + u * 0.28, 0), mul(nA, Math.cos(ang) * 30))); } return pts; };
    if (!front) { f.part(chain(ring(false), ring(false).map(() => 15)), { fill: mix(body, '#000', 0.45), inkW: 1.2, cast: false, shade: 0.2 }); return; }
    // the tail hanging down his chest from the far shoulder, then the body over the shoulders and down the near arm
    f.bone('torso');
    snake([[380, 456], [368, 400], [356, 344], [338, 304], [300, 288], [262, 296]], 4, 18, body);
    f.bone('upperarm_n');
    snake([[262, 296], [242, 316], [228, 354], [226, 392], lp(EN, WN, 0.3, -24)], 18, 18, body);
    f.bone('viper');
    snake(ring(true), 18, 17, body);
    snake([lp(EN, WN, 0.63, 24), lp(EN, WN, 0.85, 22), add(WN, mul(nA, 12))], 17, 15, body);
    // the head out of the fist, turned up at the foe, mouth shut, the dark V on the crown
    const hd = add(WN, add(mul(dA, 30), mul(nA, -4))), a = Math.atan2(dA[1], dA[0]) - 0.7, F = pts => frame(hd, a, 1.9)(pts);
    f.part(F([[-10, -6], [4, -8], [14, -6], [20, -1], [16, 5], [4, 6], [-10, 5]]), { fill: body, tex: T('mottle'), texOp: 0.35, inkW: 1.4, shade: 0.35, cast: false });
    f.line(F([[-6, -6], [2, -1], [10, -6]]), 2.6, zig);
    f.flat(F(ell([10, -2.5], 2, 1.3, 0, 6)), '#c8a040'); f.flat(F([[9.6, -3.6], [10.4, -3.6], [10.3, -1.4], [9.7, -1.4]]), '#0a0806');
    f.line(F([[20, 0], [25, -1.5], [28, 0]]), 1, '#4a2a3a'); f.line(F([[25, -1.5], [28, -3.5]]), 1, '#4a2a3a'); // the tongue
  }
  // the marks of a man who doses himself: a darkened mouth, dark veins running from it down the throat and up from the
  // wrists, old tasting-cuts on the forearm
  function mithridatistMarks() {
    f.bone('head');
    f.flat(hf([[0.2, 0.3], [0.33, 0.3], [0.34, 0.36], [0.22, 0.38]]), '#3a2434', { op: 0.55 });
    for (const q of [[[0.26, 0.38], [0.2, 0.52], [0.1, 0.62]], [[0.0, 0.5], [-0.06, 0.66], [-0.16, 0.8]], [[0.1, 0.56], [0.14, 0.72]]]) f.line(hf(q), 1.2, VEIN, { op: 0.7 });
    f.bone('forearm_f');
    for (const o of [-8, 6]) f.line([lp(EF, WF, 0.55, o), lp(EF, WF, 0.38, o + 4), lp(EF, WF, 0.2, o - 2)], 1.1, VEIN, { op: 0.7 });
    for (let i = 0; i < 3; i++) f.line([lp(EF, WF, 0.12 + i * 0.07, -10), lp(EF, WF, 0.14 + i * 0.07, 2)], 1, '#e0c8b0', { op: 0.7 }); // pale cut scars
  }
  function mithridatistBelt() {
    f.bone('pelvis');
    // a theriac jar: a waisted majolica albarello, tin-white with a blue band and a written label, its mouth tied over
    const j = [354, 520];
    f.line([[336, 490], add(j, [-16, -8])], 2.2, '#3a2a1a'); f.line([[374, 488], add(j, [16, -8])], 2.2, '#3a2a1a');
    f.part([add(j, [-20, 0]), add(j, [20, 0]), add(j, [17, 20]), add(j, [16, 40]), add(j, [20, 58]), add(j, [-20, 58]), add(j, [-16, 40]), add(j, [-17, 20])], { fill: '#d8d0bc', shade: 0.4, inkW: 1.4, hatch: false, tex: T('mottle'), texOp: 0.3 });
    f.part([add(j, [-17, 18]), add(j, [17, 18]), add(j, [16, 42]), add(j, [-16, 42])], { fill: '#3a5a8a', inkW: 1, cast: false, shade: 0.35 });
    f.part([add(j, [-12, 24]), add(j, [12, 24]), add(j, [12, 36]), add(j, [-12, 36])], { fill: '#e8e0c8', inkW: 0.8, cast: false, hatch: false, shade: 0.1 });
    f.line([add(j, [-9, 30]), add(j, [9, 30])], 1, '#3a2a2a', { dash: '2 1.4', op: 0.8 }); // THERIACA, written
    f.part([add(j, [-22, -10]), add(j, [22, -10]), add(j, [23, 2]), add(j, [-23, 2])], { fill: '#8a6a4a', tex: T('weave'), texOp: 0.4, inkW: 1.1, cast: false });
    f.line([add(j, [-20, -2]), add(j, [20, -2])], 2.2, '#3a2a1a');
    f.line([add(j, [-14, 6]), add(j, [-13, 52])], 1.4, '#fff', { op: 0.45 });
    // the tasting spoon on a thong: a pewter spoon, its bowl stained
    const sp = [318, 500];
    f.line([[318, 488], sp], 1.2, '#3a2a1a');
    f.part(limb(sp, add(sp, [-4, 40]), 4, 3), { fill: '#8a8c88', inkW: 1, cast: false, shade: 0.4 });
    f.part([add(sp, [-8, 40]), add(sp, [4, 40]), add(sp, [4, 56]), add(sp, [-2, 60]), add(sp, [-8, 56])], { fill: '#8a8c88', inkW: 1.1, cast: false, shade: 0.4 });
    f.flat([add(sp, [-6, 46]), add(sp, [2, 46]), add(sp, [2, 54]), add(sp, [-5, 55])], '#4a3a1a', { op: 0.7 });
  }
  function bandolier() {
  f.bone('torso');
  const b0 = [352, 312], b1 = [236, 482];
  f.part(limb(b0, b1, 20, 20, { steps: 8, capK: 0.3 }), { fill: '#3a2618', tex: T('mottle') });
  f.stitches([lp(b0, b1, 0.02, 7), lp(b1, b0, 0.02, -7)]);
  const glass = TR ? ['#b8862a', '#8a8e8c', '#7a2e3a', '#3a6a8a', '#9a9a8e', '#5a7a2a'] : ['#b8862a', '#4a8a4a', '#7a2e3a', '#3a6a8a', '#8a8a7a', '#5a7a2a'];
  for (let i = 0; i < 6; i++) {
    const c = lerp(b0, b1, 0.1 + i * 0.155), sh = i % 3;
    if (AP && (HB ? i === 4 : (i === 1 || i === 4))) { // linen bandage rolls in two of the loops
      const ax = E.norm(sub(b1, b0)), F = frame(c, Math.atan2(ax[1], ax[0]), 1);
      f.part(F([[-11, -9], [11, -9], [12, 9], [-11, 9]]), { fill: '#d8ccb0', tex: T('weave'), texOp: 0.4, inkW: 1.2, shade: 0.4, cast: false });
      f.part(F(ell([11.5, 0], 3.4, 9, 0, 10)), { fill: '#e0d6bc', inkW: 1, shade: 0.3, cast: false, hatch: false });
      f.line(F([[11.5, -6], [13.4, 0], [11.5, 5], [10, 1]]), 0.9, '#8a7a5a');
      f.line(F([[-6, -9], [-5, 9]]), 0.9, '#a89a7a', { op: 0.8 });
      f.line([add(c, [-11, -2]), add(c, [11, -4])], 2.2, '#2a1a10', { straight: true });
      continue;
    }
    const pts = sh === 0 ? [add(c, [-4, -8]), add(c, [4, -8]), add(c, [11, 4]), add(c, [9, 16]), add(c, [-9, 16]), add(c, [-11, 4])] : sh === 1 ? [add(c, [-7, -8]), add(c, [7, -8]), add(c, [8, 16]), add(c, [-8, 16])] : [add(c, [-4, -10]), add(c, [4, -10]), add(c, [6, -2]), add(c, [10, 14]), add(c, [-10, 14]), add(c, [-6, -2])];
    f.part(pts, { fill: glass[i], shade: 0.3, inkW: 1.2, k: 0.6, hatch: false });
    f.flat([add(c, [-7, 6]), add(c, [7, 6]), add(c, [7, 14]), add(c, [-7, 14])], mix(glass[i], '#fff', 0.25), { op: 0.6 });
    f.line([add(c, [-4, -4]), add(c, [-5, 10])], 1.3, '#fff', { op: 0.6 });
    f.part([add(c, [-4, -14]), add(c, [4, -14]), add(c, [4, -8]), add(c, [-4, -8])], { fill: '#8a6a4a', inkW: 1, sharp: true, cast: false });
    f.line([add(c, [-11, -2]), add(c, [11, -4])], 2.2, '#2a1a10', { straight: true });
  }
  if (TR) for (const t of [0.04, 0.5]) { const c = lerp(b0, b1, t); f.part([add(c, [-7, -6]), add(c, [7, -6]), add(c, [7, 6]), add(c, [-7, 6])], { fill: BRASS, sharp: true, inkW: 1.1, shade: 0.4, cast: false }); f.flat([add(c, [-3, -2]), add(c, [3, -2]), add(c, [3, 2]), add(c, [-3, 2])], '#2a1a10'); } // brass buckles
  { // the company's rubric strip, a square-cut band of red cloth knotted round the strap below the last flask
    const rc = lerp(b0, b1, 0.95), ax = E.norm(sub(b1, b0)), F = frame(rc, Math.atan2(ax[1], ax[0]), 1);
    f.part(F([[-6, -12], [6, -12], [7, 12], [-7, 12]]), { fill: rubric, inkW: 1.1, cast: false, sharp: true, shade: 0.35 });
    f.part([add(rc, [-2, 8]), add(rc, [6, 8]), add(rc, [8, 32]), add(rc, [1, 33])], { fill: rubric, inkW: 1.1, cast: false, sharp: true, shade: 0.4, tex: T('weave'), texOp: 0.4 }); // tail, square-cut
    f.part([add(rc, [-4, 10]), add(rc, [-10, 12]), add(rc, [-12, 30]), add(rc, [-6, 30])], { fill: mix(rubric, '#000', 0.2), inkW: 1.1, cast: false, sharp: true });
  }
  }
  // ================================================================ concept pieces
  function strapL(pts, w, col = '#3a2618') { f.line(pts, w + 2.4, INK); f.line(pts, w, col); f.line(pts, 1, mix(col, '#fff', 0.3), { op: 0.5, dash: '3 3' }); }
  function glow(q, r, col, op) { f.raw(`<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="${r}" fill="${col}" opacity="${op}" filter="url(#soft${S})"/>`); }
  function backPiece() {
    f.bone('still');
    if (FO) {
      // a portable athanor: a fireclay tower bound with three iron hoops on a carrying board, a short iron flue, a pair
      // of leather bellows strapped up its back with the nozzle into the firebox, embers through the arched fire door
      const cx = 184, top = 196, bot = 408, rx = 40;
      f.part([[cx - 46, bot + 4], [cx + 44, bot + 4], [cx + 44, bot + 16], [cx - 46, bot + 16]], { fill: '#5a4430', tex: T('wood'), texOp: 0.5, sharp: true }); // board
      const body = [[cx - rx, bot], [cx - rx - 2, top + 70], [cx - rx + 4, top + 22], [cx - 22, top + 4], [cx, top], [cx + 22, top + 4], [cx + rx - 4, top + 22], [cx + rx + 2, top + 70], [cx + rx, bot]];
      f.part(body, { fill: '#8a6c52', tex: T('mottle'), texOp: 0.6, shadow: '#3a2418', k: 0.9 });
      f.flat([[cx - rx + 2, top + 60], [cx - 20, top + 8], [cx + 20, top + 8], [cx + rx - 2, top + 60], [cx + rx, top + 110], [cx + 10, top + 70], [cx - rx, top + 100]], '#1e1612', { op: 0.55 }); // soot from the flue
      for (const y of [top + 40, top + 112, bot - 24]) { const e = ell([cx, y], rx + 2, 7, 0, 20); f.line(e.slice(0, 11), 7, INK); f.line(e.slice(0, 11), 4.4, IRON); f.line(e.slice(2, 7), 1.1, '#8a8e90', { op: 0.6 }); f.rivet([cx + 22, y + 6], 1.8, '#7a7a76'); }
      f.line([[cx - 30, top + 150], [cx - 18, top + 170], [cx - 22, top + 190]], 1.1, INK, { op: 0.6 }); // a crack in the clay, wired
      // the arched fire door, low on the side toward us, and the embers in it
      const dr = [[cx - 2, bot - 34], [cx - 2, bot - 62], [cx + 6, bot - 74], [cx + 16, bot - 76], [cx + 26, bot - 72], [cx + 32, bot - 60], [cx + 32, bot - 34]];
      glow([cx + 15, bot - 46], 26, '#ff8a3a', 0.35);
      f.part(dr, { fill: '#2a1006', inkW: 1.6, cast: false, hatch: false, shade: 0.1, sharp: false });
      f.flat([[cx + 2, bot - 36], [cx + 4, bot - 46], [cx + 12, bot - 50], [cx + 20, bot - 46], [cx + 28, bot - 50], [cx + 30, bot - 36]], '#c8501a', { op: 0.95 });
      f.flat([[cx + 6, bot - 38], [cx + 12, bot - 45], [cx + 18, bot - 41], [cx + 24, bot - 46], [cx + 27, bot - 38]], '#ffb050', { op: 0.95 });
      f.line(dr, 3, IRON); // iron door frame
      // the flue: an iron pipe off the dome, a hood at its mouth, a thread of smoke leaning back
      const fl = [[cx - 2, top + 2], [cx - 4, top - 30], [cx - 10, top - 56]];
      f.part(chain(fl, [16, 13, 12]), { fill: IRON, tex: T('mottle'), shade: 0.4, inkW: 1.3, shadow: IRON_D });
      f.part([[cx - 22, top - 58], [cx + 2, top - 62], [cx + 4, top - 52], [cx - 20, top - 48]], { fill: IRON_D, inkW: 1.2, cast: false });
      for (let i = 0; i < 3; i++) f.line([[cx - 10 - i * 4, top - 64], [cx - 22 - i * 6, top - 90 - i * 6], [cx - 14 - i * 10, top - 116 - i * 10], [cx - 30 - i * 8, top - 140 - i * 8]], 3 - i * 0.6, '#8a8478', { op: 0.35 - i * 0.08 });
      // the bellows up its back: two pear-shaped boards, the pleated leather between, a brass nozzle into the firebox
      const bt = [cx - 56, top + 52], bb = [cx - 46, bot - 30];
      f.part([add(bt, [-16, -6]), add(bt, [10, -10]), add(bt, [22, 40]), add(bb, [10, -24]), add(bb, [4, 0]), add(bb, [-6, 0]), add(bb, [-16, -30]), add(bt, [-24, 50])], { fill: '#6a4a2e', tex: T('mottle'), texOp: 0.55, shadow: '#2a1a10' });
      for (let i = 0; i < 6; i++) { const y = bt[1] + 6 + i * 22; f.line([[bt[0] - 20 + i * 1.6, y], [bt[0] - 14 + i * 1.6, y + 11], [bt[0] - 20 + i * 1.6, y + 22]], 1.3, INK, { op: 0.7 }); }
      f.part([add(bt, [-4, -14]), add(bt, [12, -16]), add(bt, [24, 44]), add(bb, [12, -20]), add(bb, [4, -12]), add(bt, [6, 40])], { fill: '#7a5a38', tex: T('wood'), texOp: 0.5, inkW: 1.3, shadow: '#3a2414' }); // board toward us
      f.part([add(bt, [-2, -28]), add(bt, [8, -28]), add(bt, [9, -12]), add(bt, [-1, -12])], { fill: '#5a4430', inkW: 1.1, cast: false, sharp: true }); // handle
      f.part(limb(add(bb, [2, -4]), [cx - rx + 4, bot - 10], 7, 5, { steps: 4 }), { fill: BRASS, shade: 0.4, inkW: 1.1, cast: false });
      for (const y of [top + 70, bot - 70]) strapL([[cx - 66, y], [cx - rx, y + 2]], 3, '#2e1e12');
      // carrying straps from the board over his shoulder to the chest
      f.bone('torso');
      strapL([[cx + 38, top + 30], [262, 300], [304, 304]], 6, '#2e1e12');
      strapL([[cx + 40, bot - 6], [236, 452], [250, 470]], 5, '#2e1e12');
    } else if (GM) {
      // an iron-bound oak coffer of ingots and touchstones hung at the small of the back from the belt
      f.bone('pelvis');
      const c0 = [176, 470];
      f.part([c0, add(c0, [58, -4]), add(c0, [60, 40]), add(c0, [2, 44])], { fill: '#4e3824', tex: T('wood'), texOp: 0.55, sharp: true, shadow: '#1e140c' });
      f.part([add(c0, [-2, -8]), add(c0, [60, -12]), add(c0, [62, 2]), add(c0, [-2, 6])], { fill: '#5a4430', tex: T('wood'), texOp: 0.5, inkW: 1.2, sharp: true }); // lid
      for (const x of [6, 30, 52]) f.part([add(c0, [x - 3, -10]), add(c0, [x + 3, -10]), add(c0, [x + 3, 42]), add(c0, [x - 3, 42])], { fill: IRON, inkW: 1, cast: false, sharp: true, shade: 0.4 });
      for (const x of [6, 30, 52]) for (const y of [0, 18, 34]) f.rivet(add(c0, [x, y]), 1.3, '#7a7a76');
      f.part([add(c0, [24, 8]), add(c0, [36, 8]), add(c0, [36, 22]), add(c0, [24, 22])], { fill: BRASS, inkW: 1, cast: false, sharp: true }); // hasp and padlock
      f.flat([add(c0, [29, 13]), add(c0, [31, 13]), add(c0, [31, 18]), add(c0, [29, 18])], INK);
      strapL([add(c0, [48, -10]), [240, 480]], 3.4);
    }
    if (DG) {
      // a tall tapered wicker back-basket (a Kiepe) heaped with the day's roots and plants, a digging mattock lashed on
      const t0 = [122, 196], t1 = [234, 204], b0 = [160, 446], b1 = [218, 448];
      // the load above the rim, behind it: plants, roots, a fern
      const plant = (q, l, ang, col) => { const d = [Math.cos(ang), Math.sin(ang)]; f.line([q, add(q, mul(d, l))], 1.6, '#5a6a32'); for (let i = 1; i <= 4; i++) { const p = add(q, mul(d, l * i / 4.4)), n = [d[1], -d[0]]; f.part([p, add(p, add(mul(n, 9), mul(d, 6))), add(p, mul(d, 12)), add(p, add(mul(n, -9), mul(d, 6)))], { fill: col, inkW: 1, cast: false, shade: 0.35, tex: T('hatch'), texOp: 0.3 }); } };
      plant([150, 200], 60, -1.9, '#5e7a3a'); plant([176, 200], 74, -1.5, '#6a8044'); plant([206, 204], 52, -1.2, '#56703a');
      for (const [q, col] of [[[196, 150], '#c8a83a'], [[208, 158], '#d0b040'], [[160, 146], '#7a5a8a']]) f.flat(ell(q, 6, 5, 0, 8), col, { op: 0.95 });
      f.part([[132, 204], [124, 180], [142, 168], [160, 184], [168, 200]], { fill: '#b8a27a', tex: T('mottle'), texOp: 0.5, inkW: 1.2, cast: false }); // a pale root
      for (const q of [[[124, 182], [110, 172]], [[132, 172], [126, 156]]]) f.line(q, 1.4, '#9a8460');
      // the mattock: ash haft lashed diagonally across the basket, iron head up and back
      const m0 = [104, 186], m1 = [214, 430];
      f.part(limb(m0, m1, 9, 9, { steps: 6 }), { fill: '#7a5a38', tex: T('wood'), texOp: 0.5, inkW: 1.3 });
      f.part([add(m0, [-26, 14]), add(m0, [-8, -6]), add(m0, [14, -14]), add(m0, [30, -12]), add(m0, [12, -2]), add(m0, [-6, 18])], { fill: IRON, shade: 0.4, inkW: 1.3, shadow: IRON_D });
      // the basket: stakes running down, weavers bowing round it, a thick rim
      const bas = [t0, t1, b1, b0];
      f.part(bas, { fill: '#9a7a4a', tex: T('hatch'), texOp: 0.4, shadow: '#3a2814', k: 0.95 });
      for (let i = 1; i < 9; i++) f.line([lerp(t0, t1, i / 9), lerp(b0, b1, i / 9)], 1.3, '#4a3418', { op: 0.8 });
      for (let j = 1; j < 16; j++) { const a = lerp(t0, b0, j / 16), b = lerp(t1, b1, j / 16), m = add(lerp(a, b, 0.5), [0, 4]); f.line([a, m, b], 1.1, '#3a2814', { op: 0.6 }); f.line([add(a, [2, -3]), add(m, [0, -3]), add(b, [-2, -3])], 1, '#d0b080', { op: 0.35 }); }
      f.part(limb(add(t0, [-4, 0]), add(t1, [4, 0]), 12, 12, { steps: 6 }), { fill: '#8a6a3a', tex: T('hatch'), texOp: 0.45, inkW: 1.4 });
      f.part(limb(m0, lerp(m0, m1, 0.12), 9, 9), { fill: '#7a5a38', tex: T('wood'), texOp: 0.5, inkW: 1.3 }); // haft over the rim
      for (const t of [0.35, 0.8]) { const q = lerp(m0, m1, t); f.line([add(q, [-10, -2]), add(q, [10, 4])], 4.4, INK); f.line([add(q, [-10, -2]), add(q, [10, 4])], 2.4, '#8a7a4a'); }
      f.bone('torso');
      strapL([[228, 220], [262, 300], [304, 304]], 6, '#5a4a2a');
      strapL([[216, 430], [236, 456], [250, 470]], 5, '#5a4a2a');
    } else if (D2) {
      // a wicker pannier of real size, shoulder blade to waist, heaped with roots and plants, tied with withies
      const t0 = [142, 268], t1 = [232, 262], b0 = [164, 452], b1 = [222, 456];
      const plant = (q, l, ang, col) => { const d = [Math.cos(ang), Math.sin(ang)]; f.line([q, add(q, mul(d, l))], 1.6, '#5a6a32'); for (let i = 1; i <= 4; i++) { const p = add(q, mul(d, l * i / 4.4)), n = [d[1], -d[0]]; f.part([p, add(p, add(mul(n, 8), mul(d, 5))), add(p, mul(d, 11)), add(p, add(mul(n, -8), mul(d, 5)))], { fill: col, inkW: 1, cast: false, shade: 0.35, tex: T('hatch'), texOp: 0.3 }); } };
      plant([160, 268], 46, -2.0, '#5e7a3a'); plant([184, 266], 56, -1.6, '#6a8044'); plant([210, 266], 40, -1.25, '#56703a');
      for (const [q, col] of [[[196, 222], '#c8a83a'], [[150, 232], '#7a5a8a']]) f.flat(ell(q, 5, 4, 0, 8), col, { op: 0.95 });
      f.part([[150, 272], [140, 250], [158, 238], [176, 252], [182, 268]], { fill: '#b8a27a', tex: T('mottle'), texOp: 0.5, inkW: 1.2, cast: false }); // roots
      f.line([[142, 252], [128, 240]], 1.4, '#9a8460'); f.line([[150, 242], [146, 226]], 1.4, '#9a8460');
      f.part([t0, t1, b1, b0], { fill: '#9a7a4a', tex: T('hatch'), texOp: 0.4, shadow: '#3a2814', k: 0.95 });
      for (let i = 1; i < 7; i++) f.line([lerp(t0, t1, i / 7), lerp(b0, b1, i / 7)], 1.3, '#4a3418', { op: 0.8 });
      for (let j = 1; j < 12; j++) { const a = lerp(t0, b0, j / 12), b = lerp(t1, b1, j / 12), m = add(lerp(a, b, 0.5), [0, 4]); f.line([a, m, b], 1.1, '#3a2814', { op: 0.6 }); f.line([add(a, [2, -3]), add(m, [0, -3]), add(b, [-2, -3])], 1, '#d0b080', { op: 0.35 }); }
      f.part(limb(add(t0, [-4, 0]), add(t1, [4, 0]), 12, 12, { steps: 6 }), { fill: '#8a6a3a', tex: T('hatch'), texOp: 0.45, inkW: 1.4 });
      f.bone('torso');
      strapL([[228, 274], [262, 300], [304, 304]], 6, '#5a4a2a');
      strapL([[218, 444], [236, 460], [250, 470]], 5, '#5a4a2a');
    } else if (LE) {
      // the fen gaff slung across his back: an ash pole, iron-shod, with a hook at its head; a bundle of cut reeds tied on
      const g0 = [104, 214], g1 = [196, 600];
      if (!HB) {
      f.part(limb(g0, g1, 15, 13, { steps: 8 }), { fill: '#6a5034', tex: T('wood'), texOp: 0.5, inkW: 1.4 });
      f.part(limb(lerp(g0, g1, 0.92), g1, 10, 8, { capK: 1 }), { fill: IRON, inkW: 1.1, cast: false, shade: 0.4 }); // shoe
      const hk = g0, d = E.norm(sub(g0, g1));
      f.part([add(hk, mul(d, -6)), add(hk, mul(d, 22)), add(add(hk, mul(d, 30)), [-12, 4]), add(add(hk, mul(d, 22)), [-20, 16]), add(add(hk, mul(d, 12)), [-12, 18]), add(add(hk, mul(d, 18)), [-8, 8]), add(hk, mul(d, 8))], { fill: IRON, inkW: 1.3, shade: 0.45, shadow: IRON_D }); // the hook
      }
      // a wicker creel of the day's fen simples, its lid thrown back: sweet-flag blades, meadowsweet's cream froth,
      // valerian's pale umbels, bogbean; bundles hung head-down from its side to dry on the march
      const t0 = [146, 286], t1 = [230, 280], b0 = [154, 446], b1 = [224, 450];
      for (const [q, l, a] of [[[170, 288], 78, -1.75], [[184, 286], 92, -1.62], [[200, 286], 70, -1.45], [[214, 284], 58, -1.3]]) { // sweet flag
        const d = [Math.cos(a), Math.sin(a)], n = [d[1], -d[0]], tip = add(q, mul(d, l));
        f.part([add(q, mul(n, 7)), add(lerp(q, tip, 0.6), mul(n, 6)), tip, add(lerp(q, tip, 0.6), mul(n, -5)), add(q, mul(n, -6))], { fill: '#7a9450', inkW: 1, inkHeavy: 1.4, cast: false, shade: 0.3, hatch: false });
        f.line([q, lerp(q, tip, 0.85)], 0.9, '#4a5a2a', { op: 0.7 }); // midrib
      }
      const froth = (c, r, col, colD) => { // an umbel: rays from one point, a cloud of tiny florets on their ends, dark between them
        for (let i = 0; i < 9; i++) { const a = -Math.PI * (0.08 + 0.84 * i / 8), m = r * (0.8 + f.r() * 0.3), e = add(c, [Math.cos(a) * m, Math.sin(a) * m * 0.75]); f.line([add(c, [0, r * 0.5]), e], 1, '#4a5a2a'); f.flat(ell(add(e, [1, 1.5]), r * 0.36, r * 0.27, 0, 8), '#3a3420', { op: 0.75 });
          for (let k = 0; k < 9; k++) f.flat(ell(add(e, [(f.r() - 0.5) * r * 0.72, (f.r() - 0.5) * r * 0.5]), 1.1 + f.r() * 0.9, 1 + f.r() * 0.7, 0, 6), f.r() < 0.35 ? colD : f.r() < 0.3 ? '#fbf6e2' : col); } };
      for (const [c, top] of [[[158, 286], [150, 246]], [[176, 288], [178, 236]]]) { f.line([c, top], 1.4, '#5a6a32'); froth(top, 14, '#e4dcbc', '#b8ae88'); } // meadowsweet
      f.line([[222, 284], [234, 248]], 1.3, '#5a6a32'); froth([234, 244], 8, '#e0c8cc', '#b09aa0'); // valerian
      f.line([[208, 286], [204, 258]], 1.3, '#5a6a32'); for (let i = 0; i < 4; i++) { const c = [200 + i * 3, 254 - i * 6]; for (let k = 0; k < 5; k++) { const a = k * 1.257 + i, e = add(c, [Math.cos(a) * 3.4, Math.sin(a) * 2.8]); f.line([c, e], 2.2, '#ece6da'); f.line([c, e], 0.7, '#b89aa0'); } f.flat(ell(c, 1, 1, 0, 6), '#6a3a3a'); } // bogbean
      f.part([[t0[0] - 10, t0[1] - 6], [t0[0] + 6, t0[1] - 40], [t0[0] + 18, t0[1] - 36], [t0[0] + 10, t0[1] - 2]], { fill: '#8a6a3a', tex: T('hatch'), texOp: 0.45, inkW: 1.3, cast: false }); // lid thrown back
      f.part([t0, t1, b1, b0], { fill: '#8a6c3e', tex: T('hatch'), texOp: 0.4, shadow: '#2e2010', k: 0.95, cast: false }); // no soft cast: it hazed the creel's foot
      for (let i = 1; i < 7; i++) f.line([lerp(t0, t1, i / 7), lerp(b0, b1, i / 7)], 1.3, '#3a2810', { op: 0.8 });
      for (let j = 1; j < 12; j++) { const a = lerp(t0, b0, j / 12), b = lerp(t1, b1, j / 12), m = add(lerp(a, b, 0.5), [0, 3]); f.line([a, m, b], 1.1, '#2e2010', { op: 0.6 }); f.line([add(a, [2, -3]), add(m, [0, -3]), add(b, [-2, -3])], 1, '#c8a878', { op: 0.35 }); }
      f.part(limb(add(t0, [-4, 0]), add(t1, [4, 0]), 11, 11, { steps: 6 }), { fill: '#7a5a30', tex: T('hatch'), texOp: 0.45, inkW: 1.4 });
      KR.clip(f, E.smooth([t0, t1, b1, b0], true, 0.95), () => f.flat([[130, 424], [170, 414], [240, 420], [240, 480], [130, 480]], '#2a2414', { op: 0.4 })); // fen mud on its foot
      f.part([[140, 306], [150, 304], [150, 312], [140, 314]], { fill: '#5a4026', inkW: 1, cast: false, sharp: true }); // a peg through the wicker
      for (const [x, l, col, colD] of [[124, 58, '#8a8468', '#4e4a36'], [134, 50, '#a0947a', '#5e5440'], [143, 44, '#7e7462', '#463e30']]) { // drying bundles head-down, faded to greys and browns
        f.line([[144, 310], [x, 322]], 1.3, '#5a4a2a');
        f.line([[x - 2, 318], [x, 324]], 2.6, '#6a5a32'); // stems bound together
        for (let i = 0; i < 4; i++) f.line([[x - 2 + i * 1.4, 324], [x - 4 + i * 2.6, 324 + l * 0.35]], 1, '#5a4a2a'); // the bound stems
        for (let i = 0; i < 9; i++) { // dried leaves hanging loose off the stems: curled, ragged strokes
          const q = [x - 5 + (i % 3) * 5, 330 + i * l * 0.08], a = Math.PI / 2 + (f.r() - 0.5) * 1.2, d = [Math.cos(a), Math.sin(a)], nn = [-d[1], d[0]], ll = 10 + f.r() * 10;
          f.stroke([q, add(add(q, mul(d, ll * 0.4)), mul(nn, 2 + f.r() * 2)), add(add(q, mul(d, ll)), mul(nn, -1))], 4.6, INK); f.stroke([q, add(add(q, mul(d, ll * 0.4)), mul(nn, 2 + f.r() * 2)), add(add(q, mul(d, ll)), mul(nn, -1))], 3, i % 2 ? col : colD);
        }
        f.line([[x - 6, 328], [x + 6, 328]], 2.2, '#8a7a4a', { straight: true }); // twine
      }
      strapL([[t0[0], 330], [t1[0], 326]], 3, '#3a2a1a'); strapL([[t0[0] + 2, 410], [t1[0] - 2, 414]], 3, '#3a2a1a');
      f.bone('torso');
      strapL([[226, 290], [262, 300], [304, 304]], 6, '#3a2a1a');
      // (the lower strap is drawn with the jerkin, which it lies over)
    }
    if (MI) {
      // a slatted oak box of live adders on shoulder straps (vipers' flesh went into theriac): coils between the slats
      const x0 = 146, x1 = 228, y0 = 268, y1 = 408;
      f.part([[x0, y0], [x1, y0 - 4], [x1, y1], [x0, y1 + 4]], { fill: '#1a1410', sharp: true, inkW: 1.4, cast: true });
      for (let k = 0; k < 4; k++) { const y = y0 + 22 + k * 30; f.part(chain([[x0 + 8, y + 6], [x0 + 30, y - 4], [x0 + 56, y + 8], [x1 - 6, y - 2]], [11, 11, 11, 11]), { fill: '#6a6250', tex: T('mottle'), texOp: 0.4, inkW: 1, cast: false, shade: 0.3 }); f.line([[x0 + 10, y + 4], [x0 + 30, y - 6], [x0 + 56, y + 6], [x1 - 8, y - 4]], 2, '#1e1812', { op: 0.85, dash: '4 3' }); }
      for (let i = 0; i < 6; i++) { const x = x0 + 4 + i * 15; f.part([[x, y0 - 2], [x + 8, y0 - 2], [x + 8, y1 + 2], [x, y1 + 2]], { fill: '#6a4e30', tex: T('wood'), texOp: 0.55, sharp: true, inkW: 1.1, cast: false, shade: 0.35 }); }
      for (const y of [y0 - 6, y1 - 4]) f.part([[x0 - 4, y], [x1 + 4, y - 4], [x1 + 4, y + 10], [x0 - 4, y + 14]], { fill: '#5a4026', tex: T('wood'), texOp: 0.5, sharp: true, inkW: 1.3 });
      for (const [x, y] of [[x0, y0 - 2], [x1 - 4, y0 - 6], [x0, y1 + 2], [x1 - 4, y1 - 2]]) f.rivet([x + 2, y + 4], 1.6, '#7a7a76');
      f.part([[x0 + 30, y0 - 18], [x0 + 52, y0 - 20], [x0 + 52, y0 - 8], [x0 + 30, y0 - 6]], { fill: IRON, inkW: 1.1, cast: false, sharp: true }); // hasp
      f.bone('torso');
      strapL([[x1, y0 + 8], [262, 300], [304, 304]], 6, '#3a2a1a');
      strapL([[x1, y1 - 8], [236, 456], [250, 470]], 5, '#3a2a1a');
    }
    if (IN) {
      // a travelling medicine chest of small drawers on shoulder straps; the drawers pull out to his right side (toward
      // us), brass pulls and written labels; a bronze mortar and its pestle hung on a cord at the back
      const x0 = 140, x1 = 226, y0 = 236, y1 = 404;
      f.part([[x0 - 20, y0 + 2], [x0, y0 - 6], [x1, y0 - 6], [x1, y1], [x0, y1], [x0 - 20, y1 - 6]], { fill: '#4a3624', tex: T('wood'), texOp: 0.5, sharp: true, shadow: '#1a120a' }); // carcase, its back edge
      f.part([[x0, y0 - 6], [x1, y0 - 6], [x1, y1], [x0, y1]], { fill: '#6a4e34', tex: T('wood'), texOp: 0.55, sharp: true, shadow: '#2a1a10' }); // the drawer side
      f.part([[x0 - 22, y0 - 4], [x0 - 2, y0 - 14], [x1 + 2, y0 - 14], [x1 + 2, y0 - 4]], { fill: '#5a4430', inkW: 1.2, sharp: true, cast: false }); // lid
      const cols = 2, rows = 5, w = (x1 - x0 - 12) / cols, h = (y1 - y0 - 6) / rows;
      for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
        const a = [x0 + 6 + i * w + 2, y0 + j * h + 2], q = [[a[0], a[1]], [a[0] + w - 4, a[1]], [a[0] + w - 4, a[1] + h - 4], [a[0], a[1] + h - 4]];
        f.part(q, { fill: '#7a5c3e', tex: T('wood'), texOp: 0.4, sharp: true, inkW: 1.1, cast: false, shade: 0.3 });
        f.part([add(a, [6, 4]), add(a, [w - 16, 4]), add(a, [w - 16, 12]), add(a, [6, 12])], { fill: '#c8bc98', inkW: 0.8, sharp: true, cast: false, hatch: false, shade: 0.15 }); // label
        f.line([add(a, [8, 8]), add(a, [w - 18, 8])], 0.8, '#5a3a2a', { op: 0.7, dash: '2 1.5' });
        f.line([add(a, [w / 2 - 6, h - 12]), add(a, [w / 2 - 3, h - 9]), add(a, [w / 2 + 1, h - 9]), add(a, [w / 2 + 4, h - 12])], 2.2, BRASS); // drop pull
      }
      f.part([[x0 + 6 + w + 2, y0 + 2 * h + 2], [x0 + 6 + 2 * w + 8, y0 + 2 * h + 6], [x0 + 6 + 2 * w + 8, y0 + 3 * h - 2], [x0 + 6 + w + 2, y0 + 3 * h - 2]], { fill: '#8a6a48', tex: T('wood'), texOp: 0.4, sharp: true, inkW: 1.2, cast: false }); // one drawer standing open
      for (const [x, y] of [[x0 - 18, y0 + 20], [x0 - 18, y1 - 20]]) f.part([[x, y], [x + 18, y], [x + 18, y + 8], [x, y + 8]], { fill: IRON, inkW: 1, sharp: true, cast: false }); // corner irons
      // mortar and pestle on a cord at the back
      const mo = [x0 - 30, y1 - 70];
      f.line([[x0 - 18, y0 + 40], add(mo, [0, -24])], 1.4, '#3a2a1a');
      f.part([add(mo, [-16, -16]), add(mo, [16, -16]), add(mo, [12, 8]), add(mo, [8, 18]), add(mo, [-8, 18]), add(mo, [-12, 8])], { fill: '#7a6038', tex: T('mottle'), texOp: 0.5, shade: 0.4, inkW: 1.3, shadow: '#2a1e10' });
      f.part(ell(add(mo, [0, -16]), 16, 4, 0, 14), { fill: '#4a3a22', inkW: 1.1, cast: false, hatch: false });
      f.part(limb(add(mo, [-6, -36]), add(mo, [6, -14]), 6, 9), { fill: '#b8ac90', inkW: 1.1, cast: false });
      f.line([add(mo, [-12, 0]), add(mo, [12, 0])], 1.4, BRASS_L, { op: 0.5 });
      f.bone('torso');
      strapL([[x1, y0 + 4], [262, 300], [304, 304]], 6, '#3a2a1a');
      strapL([[x1, y1 - 6], [236, 452], [250, 470]], 5, '#3a2a1a');
    }
    f.bone('torso');
  }
  function swordBack() {
    // the gold-maker's long sword hangs from his far hip: its scabbard runs back and down behind both legs
    f.bone('pelvis');
    const s0 = [232, 560], s1 = [150, 700];
    f.part(limb(s0, s1, 14, 11, { steps: 6, capK: 0.6 }), { fill: '#2a1e16', tex: T('mottle'), texOp: 0.5, inkW: 1.3 });
    f.part(limb(lerp(s0, s1, 0.88), s1, 13, 10, { steps: 4, capK: 1 }), { fill: BRASS, shade: 0.4, inkW: 1.1, cast: false }); // chape
    f.line([lp(s0, s1, 0.05, -4), lp(s0, s1, 0.85, -3)], 1, '#6a5a4a', { op: 0.6 });
  }
  function legWraps() {
    if (FO) { // linen leg wraps bound with thongs over the breeches
      for (const [K0, A0, s0] of [[KF, AF, 1], [KN, AN, 1]]) {
        f.bone(K0 === KF ? 'shin_f' : 'shin_n');
        f.part(chain([lerp(K0, A0, 0.08), lerp(K0, A0, 0.62)], [46, 40]), { fill: '#a89a7e', tex: T('weave'), texOp: 0.5, shade: 0.4 });
        for (let i = 0; i < 5; i++) { const a = lp(K0, A0, 0.12 + i * 0.1, -22), b = lp(K0, A0, 0.18 + i * 0.1, 20); f.line([a, b], 1.6, '#3a2a1a'); }
        f.line([lp(K0, A0, 0.08, -24), lp(K0, A0, 0.08, 24)], 1.3, INK, { op: 0.7 });
      }
    }
    if (D2 || LE) { // D2: buckled leather gaiters over the hose; LE: thigh-high waxed waders strapped to the belt
      for (const [H0, K0, A0, nm] of [[HFp, KF, AF, 'f'], [HNp, KN, AN, 'n']]) {
        if (HB) {
          // thigh-high waxed waders: one leather leg from the foot (the boot, drawn with the legs) up over the knee to
          // mid-thigh, the top folded down once to show the rough flesh side, a strap from it up to the belt
          // one hide leg, hip to ankle, over a real knee and calf; it is too big for him, so it stands in rolls behind the
          // knee and sinks in rings on the instep
          const near = nm === 'n', sh = '#0c0903', lit = '#a89a72', fw = 1, u = (t, o) => lp(H0, K0, t, -o), v = (t, o) => lp(K0, A0, t, -o);   // + is toward his toes
          const kd = knee(H0, K0, A0);
          split(f, () => {
            const d = f.part([u(0.3, 31), u(0.66, 29), u(0.9, 29), add(K0, [30, 4]), v(0.1, 25), v(0.26, 21), v(0.5, 20), v(0.74, 17), v(0.93, 17), v(1.0, 21), v(1.02, -19), v(0.9, -17), v(0.76, -19), v(0.56, -27), v(0.36, -32), v(0.18, -28), v(0.05, -23), u(0.92, -25), u(0.66, -31), u(0.3, -33)], { fill: near ? WAD : mix(WAD, '#1a1420', 0.16), tex: T('mottle'), texOp: 0.55, shadow: '#14100a', light: '#7a6e4e', maxShade: 7, cast: false, hatch: false });
            KR.clip(f, d, () => {
              KR.shadeOn(f, [u(0.3, 6), u(0.8, 10), v(0, 14), v(0.4, 7), v(0.9, 5), v(1.1, 30), v(0.3, 44), u(0.3, 44)], sh, 0.42, 0.6);
              f.flat([u(0.84, -6), u(0.9, 12), add(K0, [16, -2]), v(0.08, 12), v(0.14, 0), v(0.04, -8)].map(p => [...p, 1]), lit, { op: 0.4 }); f.stroke([v(0.12, 16), v(0.17, 4), v(0.12, -8)], 2.6, sh, { op: 0.85 });      // the kneecap's plane, and the hollow under it
              f.flat([v(0.2, -24), v(0.34, -28), v(0.54, -22), v(0.7, -14), v(0.5, -13), v(0.32, -16)].map(p => [...p, 1]), lit, { op: 0.34 });          // the calf
              const F = (p, w, o = {}) => KR.fold(f, p, w, Object.assign({ shadow: sh, lit, op: 0.55, litOp: 0.6 }, o));
              F([u(0.9, -28), u(0.96, -12), v(0.0, 2)], 8); F([v(0.1, -28), v(0.06, -12), v(0.09, 0)], 8); F([v(0.22, -30), v(0.17, -16), v(0.2, -4)], 6);
              for (const [t, a] of [[0.74, 1], [0.84, -1], [0.93, 1]]) F([v(t, -20 * a), v(t + 0.045, 0), v(t - 0.01, 18 * a)], 7);
              F([v(0.3, 14), v(0.46, 10), v(0.62, 13)], 5, { op: 0.4 });
              const mt = []; for (let x = -34; x <= 34; x += 8) mt.push(v(0.6 + f.r() * 0.08, x)); f.flat([...mt, v(1.2, 40), v(1.2, -40)], '#2a2414', { op: 0.5 });
            });
          }, [['thigh_' + nm, side(K0, mul(kd, -1), 25)], ['shin_' + nm, side(K0, kd, 25)]]);
          f.bone('thigh_' + nm);
          const sx = near ? -14 : 14;
          f.line([u(0.62, sx), u(0.2, sx * 1.3), add(H0, [sx, -30])], 5, INK); f.line([u(0.62, sx), u(0.2, sx * 1.3), add(H0, [sx, -30])], 3, '#4a3020');   // strap up under the hem to the belt
          { const cf = f.part([u(0.5, -35), u(0.62, -37), u(0.7, -33), u(0.74, 0), u(0.7, 33), u(0.61, 35), u(0.5, 33), u(0.54, 0)], { fill: '#7a6448', tex: T('mottle'), texOp: 0.6, shadow: '#2a1e12', light: '#b09a70', maxShade: 7, inkW: 1.3, cast: false });   // the top turned down once, flesh side out
            KR.clip(f, cf, () => { KR.shadeOn(f, [u(0.4, 8), u(0.8, 12), u(0.8, 50), u(0.4, 50)], '#2a1e12', 0.45, 0.6); for (const x of [-24, -6, 10, 24]) f.stroke([u(0.5, x), u(0.62, x + 2), u(0.73, x - 1)], 2.2, '#2a1e12', { op: 0.75 }); }); }
          f.part([u(0.55, sx - 7), u(0.55, sx + 7), u(0.66, sx + 7), u(0.66, sx - 7)], { fill: '#7a7a76', inkW: 1.1, cast: false, sharp: true }); f.flat([u(0.58, sx - 3), u(0.58, sx + 3), u(0.63, sx + 3), u(0.63, sx - 3)], '#2a2420');
          f.bone('foot_' + nm);
          { const gy = f.o.groundY, ax = A0[0], ay = A0[1]; // the wader's foot: a blunt toe, creased where it bends, a welt and a heel, caked
            KR.shadeOn(f, [[ax + 18, gy - 8], [ax + 40, gy - 14], [ax + 64, gy - 10], [ax + 66, gy - 6], [ax + 16, gy - 6]], sh, 0.5, 0.6);
            for (const [x, h] of [[22, 25], [30, 20], [38, 16]]) { f.stroke([[ax + x - 7, gy - h - 4], [ax + x, gy - h + 3], [ax + x + 1, gy - h + 11]], 2.6, sh, { op: 0.85 }); f.stroke([[ax + x - 3, gy - h - 5], [ax + x + 5, gy - h + 2]], 2.2, lit, { op: 0.4 }); }
            f.flat([[ax + 42, gy - 20], [ax + 54, gy - 17], [ax + 62, gy - 11], [ax + 50, gy - 13]].map(p => [...p, 1]), lit, { op: 0.45 });
            f.line([[ax - 18, gy - 7], [ax + 20, gy - 7], [ax + 62, gy - 7]], 1.1, '#9a8a62', { dash: '3 2.5', op: 0.7 });
            for (let i = 0; i < 10; i++) f.flat(ell([ax - 14 + f.r() * 70, gy - 5 - f.r() * 9], 1.6 + f.r() * 3, 1.2 + f.r() * 1.6, 0, 6), '#5a4a2c', { stroke: '#2a2010', sw: 0.7 }); }
        } else if (LE) {
          // the leech-gatherer's trade: he wades bare-legged and lets them fasten; the waders are rolled down to the
          // calf, the shins bare, a few fat leeches still feeding with a thread of blood below each
          f.bone('shin_' + nm);
          f.part(chain([lerp(K0, A0, 0.06), lerp(K0, A0, 0.7)], [46, 36], { bq: [[0, 0.3, 0.12]] }), SKN());
          f.line([lp(K0, A0, 0.2, 10), lp(K0, A0, 0.52, 8)], 1, mix(skin, '#fff', 0.3), { op: 0.5 }); // shin edge
          f.part(chain([lerp(K0, A0, 0.66), lerp(K0, A0, 0.79)], [58, 56]), { fill: '#3a3020', tex: T('mottle'), texOp: 0.55, shadow: '#120e08', light: '#6a6048' }); // the rolled wader top
          for (const t of [0.69, 0.75]) f.line([lp(K0, A0, t, -28), lp(K0, A0, t, 28)], 1.2, INK, { op: 0.6 });
          const spots = nm === 'n' ? [[0.2, -8, 0.9], [0.36, 10, -0.5], [0.52, -4, 0.3]] : [[0.24, 6, -0.7], [0.46, -10, 0.6]];
          for (const [t, o, a] of spots) {
            const c = lp(K0, A0, t, o), F = frame(c, a + Math.PI / 2, 1);
            f.flat(F([[0, 6], [1, 14], [0, 24]]), BLOOD_T, { op: 0.8 }); // the trickle below it
            f.part(F([[-3, -11], [3, -12], [6, -4], [6, 6], [3, 12], [-3, 13], [-6, 6], [-6, -4]]), { fill: '#241a14', inkW: 1.2, cast: false, shade: 0.3, hatch: false });
            f.line(F([[0, -9], [0, 10]]), 1.4, '#6a6a3a', { op: 0.7 }); // its olive stripe
            f.line(F([[-3, -7], [-4, 4]]), 1, '#8a8a7a', { op: 0.6 }); // wet sheen
          }
        } else {
          f.bone('shin_' + nm);
          f.part(chain([lerp(K0, A0, 0.1), lerp(K0, A0, 0.62)], [48, 42]), { fill: '#5a3e24', tex: T('mottle'), texOp: 0.55, shadow: '#1e120a' });
          for (const t of [0.2, 0.36, 0.52]) { f.line([lp(K0, A0, t, -24), lp(K0, A0, t + 0.02, 22)], 2.6, '#2a1c12'); f.part([lp(K0, A0, t - 0.02, 12), lp(K0, A0, t - 0.02, 20), lp(K0, A0, t + 0.04, 20), lp(K0, A0, t + 0.04, 12)], { fill: '#6a6a66', inkW: 0.9, cast: false, sharp: true }); }
        }
      }
    }
    if (IN) { // the habit's skirt to mid-calf, over the legs, hitched up at the belt
      f.bone('apron');
      const hb = [[226, 492], [392, 480], [404, 560], [414, 640], [422, 704, 1], [380, 710], [340, 702, 1], [300, 712], [256, 704, 1], [214, 712], [204, 700, 1], [210, 620], [218, 540]];
      f.part(hb, { fill: habit, tex: T('weave'), texOp: 0.6, shadow: habitS, k: 0.85 });
      for (const q of [[[244, 520], [232, 610], [226, 700]], [[300, 520], [296, 620], [300, 706]], [[360, 516], [374, 610], [384, 700]]]) f.stroke(q, 2.2, '#2a2218');
      f.flat([[206, 680], [420, 680], [422, 712], [204, 712]], '#3a2a18', { op: 0.3 }); // mud at the hem
    }
    f.bone('pelvis');
  }
  function torsoOver() {
    if (DR) { // a dark wool tabard over the mail: open at the sides, the company's door badge on the breast
      f.bone('torso');
      f.part([[268, 294], [300, 288], [336, 294], [360, 326], [374, 380], [384, 440], [390, 496], [300, 506], [244, 500], [240, 440], [244, 360], [252, 314]], { fill: '#2e2a30', tex: T('weave'), texOp: 0.55, shadow: '#0e0c10', k: 0.85 });
      const dc = [360, 410], door = [[-14, 24], [-14, -6], [-10, -16], [0, -22], [10, -16], [14, -6], [14, 24]].map(q => add(dc, q));
      f.part(door, { fill: '#b8ae94', tex: T('weave'), texOp: 0.4, inkW: 1.3, cast: false, shade: 0.3 }); // the abbey door, stitched in pale wool
      f.line([add(dc, [0, -20]), add(dc, [0, 24])], 1.4, '#5a5048'); f.line([add(dc, [-12, 4]), add(dc, [12, 4])], 1.2, '#5a5048', { op: 0.8 });
      f.stitches(door.concat([door[0]]), '#e0d6bc', 0.7);
      for (const q of [[[262, 320], [256, 400], [254, 480]], [[344, 330], [360, 420], [370, 490]]]) f.stroke(q, 2.2, '#000');
    }
    if (MI) { // a sleeveless buff-leather jerkin, thick enough to turn a blade, laced at the front; his arms bare
      f.bone('torso');
      f.part([[262, 298], [300, 292], [340, 300], [362, 330], [374, 380], [384, 440], [390, 500], [384, 520], [300, 530], [236, 524], [222, 490], [218, 430], [224, 360], [240, 316]], { fill: buff, tex: T('mottle'), texOp: 0.55, shadow: '#4a3418', k: 0.85 });
      for (let i = 0; i < 7; i++) { const y = 330 + i * 26; f.line([[350 + i * 4, y], [370 + i * 2.6, y + 12]], 1.4, '#3a2410', { op: 0.85 }); }
      f.line([[350, 324], [372, 420], [382, 510]], 1.3, INK, { op: 0.6 });
      f.stitches([[232, 330], [224, 420], [228, 510]], '#6a5030', 0.8);
      for (const [x, y] of [[300, 380], [270, 450], [330, 470]]) f.flat([[x, y], [x + 14, y - 3], [x + 12, y + 10], [x + 2, y + 12]], '#5a5a30', { op: 0.3 }); // spilt tinctures
      f.scratches([290, 420], 16, 4, '#d8c49a', 0.8);
    }
    if (LE || D2) { // a leather jerkin: LE over a dark wool shirt; D2 sleeveless over the quilted jack
      f.bone('torso');
      f.part([[262, 298], [300, 292], [340, 300], [362, 330], [376, 380], [378, 430], [384, 470], [394, 506], [388, 524], [300, 532], [232, 526], [216, 496], [222, 444], [222, 400], [226, 356], [240, 316]], { fill: LE ? '#5a4028' : '#6a4a2c', tex: T('mottle'), texOp: 0.6, shadow: '#2a1a0c', k: 0.85 });
      for (let i = 0; i < 6; i++) { const y = 340 + i * 28; f.line([[352 + i * 4, y], [372 + i * 2.4, y + 14]], 1.4, '#c8b48a', { op: 0.8 }); }
      f.line([[350, 330], [372, 420], [382, 510]], 1.3, INK, { op: 0.6 });
      f.stitches([[230, 340], [224, 420], [228, 510]], '#a8906a', 0.8);
    }
    if (HB) { f.bone('torso'); strapL([[214, 446], [232, 462], [250, 474]], 5, '#3a2a1a'); } // the creel's lower strap, under the arm
    if (DG) { // a sleeveless leather jerkin over the shirt, laced at the front, the shirt's sleeves rolled
      f.bone('torso');
      f.part([[262, 298], [300, 292], [340, 300], [362, 330], [374, 380], [384, 440], [390, 500], [384, 520], [300, 530], [236, 524], [222, 490], [218, 430], [224, 360], [240, 316]], { fill: '#6a4a2c', tex: T('mottle'), texOp: 0.6, shadow: '#2a1a0c', k: 0.85 });
      for (let i = 0; i < 6; i++) { const y = 340 + i * 28; f.line([[352 + i * 4, y], [372 + i * 2.4, y + 14]], 1.4, '#c8b48a', { op: 0.8 }); }
      f.line([[350, 330], [372, 420], [382, 510]], 1.3, INK, { op: 0.6 });
      f.stitches([[230, 340], [224, 420], [228, 510]], '#a8906a', 0.8);
      f.flat([[300, 380], [320, 376], [324, 400], [304, 404]], '#2a1a0c', { op: 0.35 });
    }
    if (GM) { // the gown hangs open: the doublet shows down the chest's front edge, brass-buttoned; the gown's fur facing
      f.bone('torso');
      f.part([[332, 300], [352, 300], [372, 330], [380, 372], [388, 420], [392, 466], [388, 500], [360, 500], [350, 440], [344, 380], [336, 330]], { fill: doublet, tex: T('weave'), texOp: 0.5, shadow: '#141a10' });
      for (let i = 0; i < 7; i++) f.rivet([354 + i * 4.6, 320 + i * 26], 2.2, BRASS_L);
      for (let i = 0; i < 6; i++) f.line([[350 + i * 4.6, 334 + i * 26], [364 + i * 4.4, 332 + i * 26]], 1, '#1a2414', { op: 0.6 }); // the doublet's pinked cuts
      damask([[226, 330], [330, 310], [336, 480], [230, 480]]);
      fur([[332, 300], [338, 340], [346, 390], [352, 440], [356, 490]], 16);
    }
    if (IN) { // a cord belt: the habit hitched through it
      f.bone('torso');
    }
  }
  function damask(box) {
    // a woven damask: small pomegranate figures in a lattice, a shade lighter than the cloth, worn away in places
    const [a, b, c2, d] = box;
    for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) {
      if (f.r() < 0.25) continue;
      const u = (i + (j % 2) * 0.5 + 0.3) / 6, v = (j + 0.4) / 6, q = lerp(lerp(a, b, u), lerp(d, c2, u), v);
      f.line([add(q, [0, -6]), add(q, [4, -1]), add(q, [0, 5]), add(q, [-4, -1]), add(q, [0, -6])], 1, '#4e4236', { op: 0.55 });
      f.line([add(q, [0, 5]), add(q, [0, 9])], 0.9, '#4e4236', { op: 0.5 });
    }
  }
  // one lock of fur: a few tapering hairs from one root, no outline, so an edge of them breaks up softly
  function hairs(p, dir, l) {
    const d = E.norm(dir), t = [-d[1], d[0]];
    f.stroke([p, add(add(p, mul(d, l * 0.5)), mul(t, 1.2)), add(add(p, mul(d, l)), mul(t, (f.r() - 0.5) * 4))], 4.6, INK, { taper: 'start' });
    for (const o of [-1.1, 0.3, 1.3]) f.stroke([add(p, mul(t, o)), add(add(p, mul(d, l * 0.5)), mul(t, o * 1.3 + 0.8)), add(add(p, mul(d, l * (0.8 + f.r() * 0.3))), mul(t, o * 2 + (f.r() - 0.5) * 3))], 2.2, ['#54402e', '#6e543c', '#3a281a', '#8a7054'][Math.floor(f.r() * 4)], { taper: 'start' });
  }
  function fur(pts, w) {
    // a strip of dark marten fur: a soft body, then long overlapping locks along both edges that break its outline, and
    // a few pale guard hairs; graded darker on the shadow side
    const L = []; for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < 5; k++) L.push(lerp(pts[i], pts[i + 1], k / 5)); L.push(pts[pts.length - 1]);
    f.part(chain(pts, pts.map(() => w * 0.8)), { fill: '#4e3828', tex: T('hatch'), texOp: 0.4, shadow: '#1a100a', light: '#7a6048', inkW: 1 });
    for (let i = 0; i < L.length - 1; i++) for (const sg of [-1, 1]) {
      const d = E.norm(sub(L[i + 1], L[i])), n = [-d[1], d[0]];
      for (let k = 0; k < 3; k++) hairs(add(lerp(L[i], L[i + 1], f.r()), mul(n, sg * w * f.r() * 0.34)), add(mul(n, sg * (0.35 + f.r() * 0.7)), mul(d, 0.7 + f.r() * 0.5)), 8 + f.r() * 9);
    }
    for (let i = 0; i < L.length; i += 2) { const q = L[i]; f.line([q, add(q, [(f.r() - 0.5) * 8, 6 + f.r() * 5])], 0.9, '#b8a488', { op: 0.55 }); }
  }
  function skirtDetail() {
    if (PL) {
      for (const q of [[[300, 480], [300, 620], [310, 760]], [[356, 480], [372, 620], [396, 756]], [[262, 520], [258, 640], [264, 760]]]) f.stroke(q, 2.2, '#000');
      for (const q of [[[316, 480], [320, 640], [332, 750]], [[380, 520], [392, 640]]]) f.line(q, 1.2, coatL, { op: 0.5 });
      KR.clip(f, E.smooth(ap, true, 0.85), () => {
        const F = (q, w, o = {}) => KR.fold(f, q, w, Object.assign({ shadow: '#050607', lit: coatL, op: 0.6, litOp: 0.5 }, o));
        KR.glow(f, [286, 610], 24, 110, coatL, 0.22);
        KR.shadeOn(f, [[366, 484], [396, 484], [420, 640], [430, 780], [378, 780], [382, 680], [380, 580]], '#050607', 0.55, 0.6);
        F([[262, 496], [254, 580], [260, 680], [266, 776]], 18, { open: true }); F([[312, 494], [316, 590], [310, 690], [314, 778]], 26, { open: true }); F([[362, 490], [366, 600], [372, 690], [378, 776]], 20, { open: true });
        F([[290, 520], [288, 600], [292, 690]], 7, { op: 0.4 }); F([[338, 520], [344, 620], [342, 700]], 7, { op: 0.4 });
        const md = []; for (let x = 246; x <= 430; x += 14) md.push([x, 728 + (f.r() - 0.5) * 16]); f.flat([...md, [434, 784], [240, 784]], '#2a2014', { op: 0.5 });
      });
      for (const q of [[[292, 486], [292, 620], [300, 760]], [[372, 480], [386, 620], [408, 756]]]) f.line(q, 1, '#8a8a7a', { dash: '3 2.5', op: 0.55 }); // topstitched seams
      for (let i = 0; i < 6; i++) f.part(ell([382 + i * 4.4, 512 + i * 40], 3.2, 3.2, 0, 8), { fill: '#3a3632', inkW: 1, cast: false }); // buttons to the hem
      for (const q of [[[270, 540], [268, 640]], [[334, 520], [340, 660]], [[396, 560], [404, 640]]]) f.line(q, 1.6, coatL, { op: 0.4 }); // waxed sheen
      f.scratches([320, 600], 20, 5, '#8a8a7c', 0.8); f.scratches([280, 700], 14, 4, '#8a8a7c', 0.8);
    }
    if (FO) {
      for (const q of [[[300, 486], [296, 560], [296, 614]], [[352, 482], [362, 560], [368, 610]], [[262, 500], [254, 560], [254, 616]]]) f.stroke(q, 2.2, '#0e0c0a');
      f.flat([[230, 590], [410, 590], [410, 620], [230, 620]], '#0e0a08', { op: 0.35 }); // scorched hem
      for (const [x, y] of [[322, 560], [380, 590], [266, 590]]) f.flat([[x, y], [x + 7, y - 2], [x + 6, y + 5], [x - 1, y + 6]], '#c87830', { op: 0.6 }); // spark burns
      // the miner's leather seat-apron, worn over the smock at his back
      f.bone('pelvis');
      f.part([[234, 488], [222, 520], [208, 580], [206, 620, 1], [230, 628], [252, 616], [254, 560], [252, 500]], { fill: '#5a3a22', tex: T('mottle'), texOp: 0.6, shadow: '#1e120a' });
      f.line([[214, 600], [244, 604]], 1.2, '#8a6a4a', { op: 0.5 }); f.stitches([[222, 520], [212, 580], [214, 616]], '#a8906a', 0.8);
    }
    if (GM) {
      // (the pleats are drawn with the damask below)
      damask([[214, 500], [404, 500], [412, 650], [204, 650]]);
      KR.clip(f, E.smooth(ap, true, 0.85), () => { // cartridge pleats: a full skirt of heavy damask standing out from the belt
        const F = (q, w, o = {}) => KR.fold(f, q, w, Object.assign({ shadow: '#0a0605', lit: '#8a7866', op: 0.6, litOp: 0.55 }, o));
        KR.glow(f, [250, 590], 28, 80, '#a08c78', 0.22);
        KR.shadeOn(f, [[368, 484], [400, 484], [420, 690], [372, 690], [378, 600]], '#0a0605', 0.5, 0.6);
        F([[250, 500], [244, 570], [245, 650]], 19, { open: true }); F([[300, 498], [304, 580], [308, 650]], 21, { open: true }); F([[346, 492], [356, 560], [366, 646]], 17, { open: true }); F([[226, 520], [216, 590], [210, 650]], 9);
        for (const x of [236, 252, 270, 292, 310, 336, 348, 372]) f.stroke([[x, 500], [x - 1, 512], [x, 528]], 2.4, '#0a0605');
      });
      // a broad velvet guard round the hem, edged with brass braid
      // it turns in and out with the pleats: a hollow at each fold, a bellied lobe between, never one padded roll
      const gt = [[193, 638], [208, 648], [228, 647], [245, 636, 1], [263, 649], [285, 649], [308, 634, 1], [325, 648], [345, 646], [366, 632, 1], [385, 648], [406, 642], [425, 630]], gb = [[421, 660, 1], [404, 672], [384, 678], [366, 662, 1], [344, 676], [324, 678], [308, 664, 1], [284, 680], [262, 680], [244, 666, 1], [226, 678], [206, 678], [190, 664, 1]];
      const gd = f.part([...gt, ...gb], { fill: '#1c1719', tex: T('mottle'), texOp: 0.4, shadow: '#050405', light: '#5a5056', maxShade: 7, inkW: 1.2 });
      KR.clip(f, gd, () => { for (const x of [245, 308, 366]) { KR.shadeOn(f, [[x - 3, 628], [x + 5, 628], [x + 17, 684], [x - 1, 684]], '#020102', 0.8, 0.5); f.stroke([[x, 630], [x - 1, 648], [x - 1, 668]], 3.4, '#000'); } for (const x of [216, 276, 336, 392]) f.flat([[x - 9, 650], [x + 1, 652], [x + 2, 672], [x - 8, 670]].map(p => [...p, 1]), '#6a5e64', { op: 0.5 }); });
      for (const [a, b] of [[0, 3], [3, 6], [6, 9], [9, 12]]) { const s = gt.slice(a, b + 1).map(p => [p[0], p[1]]); f.line(s.map(p => add(p, [0, 5])), 1.4, BRASS, { op: 0.85 }); f.line(s.map(p => add(p, [0, 11])), 1.1, BRASS, { op: 0.75, dash: '3 2' }); }
      KR.clip(f, E.smooth(ap, true, 0.85), () => { // the bent knee under the damask: a flat of light on it, folds thrown off it to the hem and back to the belt
        f.flat([[384, 572], [400, 578], [408, 600], [402, 622], [388, 616], [382, 594]].map(p => [...p, 1]), '#a08c78', { op: 0.42 });
        for (const [q, w] of [[[[376, 560], [366, 590], [350, 604]], 9], [[[404, 624], [392, 640], [386, 660]], 9], [[[380, 618], [360, 634], [334, 636]], 9]]) KR.fold(f, q, w, { shadow: '#0a0605', lit: '#8a7866', op: 0.65 });
      });
      fur([[392, 470], [406, 540], [420, 604], [418, 660]], 20);
      f.flat([[402, 560], [414, 562], [422, 656], [411, 662]], '#0a0604', { op: 0.45 }); // the lower facing turns in, into shadow
    }
    if (DR) { // the tabard's skirt over the mail, split at the side
      f.part([[300, 486], [390, 478], [398, 540], [402, 590, 1], [350, 596], [302, 592, 1]], { fill: '#2e2a30', tex: T('weave'), texOp: 0.55, shadow: '#0e0c10', k: 0.85 });
      f.part([[230, 490], [284, 490], [286, 586, 1], [252, 592], [226, 586, 1]], { fill: '#2e2a30', tex: T('weave'), texOp: 0.55, shadow: '#0e0c10', k: 0.85 });
      f.stroke([[340, 500], [346, 560], [350, 590]], 2, '#000');
    }
    if (HB) KR.clip(f, E.smooth(ap, true, 0.85), () => { // the jerkin's skirt: thick hide cut in flaps, bowed over the hips
      const F = (q, w, o = {}) => KR.fold(f, q, w, Object.assign({ shadow: '#120a04', lit: '#a8825a', op: 0.55, litOp: 0.5 }, o));
      KR.glow(f, [250, 530], 24, 40, '#c89a68', 0.28); KR.shadeOn(f, [[372, 470], [400, 470], [420, 592], [376, 592], [382, 530]], '#120a04', 0.5, 0.6);
      F([[242, 506], [234, 545], [232, 590]], 12, { open: true }); F([[312, 504], [308, 545], [304, 590]], 13, { open: true }); F([[366, 502], [372, 545], [370, 590]], 12, { open: true });
      f.flat([[210, 566], [260, 556], [320, 566], [380, 554], [414, 562], [414, 592], [210, 592]], '#120a04', { op: 0.4 });
    });
    if (LE) for (let i = 0; i < 9; i++) f.line([[236 + i * 19, 574 + (i % 2) * 6], [234 + i * 19, 590 + (i % 3) * 4]], 2.4, '#3a2818'); // cut fringe
    if (DG || D2) {
      f.part([[318, 520], [376, 514], [380, 568], [322, 574]], { fill: mix(linen, '#000', 0.08), tex: T('weave'), texOp: 0.45, inkW: 1.2, shade: 0.4, cast: false }); // the gathering pocket
      for (const [x, col] of [[330, '#5e7a3a'], [346, '#7a8a4a'], [362, '#6a8044']]) { f.part([[x - 6, 522], [x, 500], [x + 6, 522]], { fill: col, inkW: 1, cast: false, shade: 0.3 }); }
      f.part([[340, 520], [344, 498], [352, 492], [350, 520]], { fill: '#b8a27a', inkW: 1, cast: false }); // a root
      f.stroke([[330, 560], [350, 566], [372, 558]], 1.6, '#6a604c');
      f.flat([[306, 570], [318, 568], [322, 594], [310, 594]], '#5a6a3a', { op: 0.35 }); f.flat([[380, 540], [392, 538], [396, 570], [384, 574]], '#3a2a18', { op: 0.35 }); // green and earth
    }
    if (IN) {
      for (const q of [[[300, 480], [298, 600], [300, 692]], [[352, 470], [362, 580], [370, 690]]]) f.stroke(q, 2, '#6a604c');
      f.flat([[330, 520], [346, 516], [350, 540], [334, 546]], '#7a5a3a', { op: 0.4 }); f.flat([[290, 600], [300, 598], [302, 616], [292, 618]], '#6e2a1e', { op: 0.35 }); // salve and old blood
    }
  }
  function beltExtras() {
    if (GM) { // a leather purse on a brass frame at the belt, its clasp a pair of knobs
      f.bone('pelvis');
      const pu = [300, 500];
      f.part([add(pu, [-16, 4]), add(pu, [16, 4]), add(pu, [20, 26]), add(pu, [12, 40]), add(pu, [-12, 40]), add(pu, [-20, 26])], { fill: '#3e2a1c', tex: T('mottle'), texOp: 0.55, inkW: 1.2, shadow: '#140c06' });
      f.part(limb(add(pu, [-18, 4]), add(pu, [18, 4]), 6, 6, { capK: 0.8 }), { fill: BRASS, inkW: 1.1, cast: false, shade: 0.4 });
      f.flat(ell(add(pu, [-3, -2]), 2.4, 2.4, 0, 6), BRASS_L); f.flat(ell(add(pu, [3, -2]), 2.4, 2.4, 0, 6), BRASS_L);
      f.line([add(pu, [-10, 16]), add(pu, [10, 16])], 0.9, '#7a5a3a', { op: 0.6, dash: '2 1.5' });
    }
    if (GM) { // the long sword's hilt at the front of the belt: leather grip, straight iron cross, the hollow brass pommel
      f.bone('pelvis');
      const g0 = [372, 498], g1 = [434, 448];
      f.part(limb(add(g0, [-20, 16]), g0, 16, 14), { fill: '#2a1e16', inkW: 1.2 }); // scabbard throat
      f.part(limb(lp(g0, g1, -0.1, 0), lp(g0, g1, 0.06, 0), 8, 8), { fill: IRON, shade: 0.4, inkW: 1.1 });
      f.part(limb(lp(g0, g1, 0.0, -26), lp(g0, g1, 0.0, 26), 7, 7, { capK: 0.8 }), { fill: IRON, shade: 0.4, inkW: 1.2 }); // cross
      f.part(limb(lp(g0, g1, 0.04, 0), lp(g0, g1, 0.8, 0), 12, 11), { fill: '#3a2618', tex: T('mottle'), inkW: 1.2 });
      for (let i = 0; i < 6; i++) f.line([lp(g0, g1, 0.1 + i * 0.11, -6), lp(g0, g1, 0.16 + i * 0.11, 6)], 1, '#7a5a3a', { op: 0.8 });
      const pm = lerp(g0, g1, 0.9), a = Math.atan2(g1[1] - g0[1], g1[0] - g0[0]);
      f.part([add(pm, rot([-6, -9], a)), add(pm, rot([8, -11], a)), add(pm, rot([18, -7], a)), add(pm, rot([22, 0], a)), add(pm, rot([18, 7], a)), add(pm, rot([8, 11], a)), add(pm, rot([-6, 9], a))], { fill: BRASS, shade: 0.45, inkW: 1.3, cast: false, tex: T('mottle'), texOp: 0.35 });
      f.line([add(pm, rot([4, -6], a)), add(pm, rot([16, -4], a))], 1, BRASS_L, { op: 0.7 }); f.line([add(pm, rot([2, 3], a)), add(pm, rot([16, 3], a))], 0.9, BRASS_D, { op: 0.8, dash: '2 1.6' }); // AZOTH, engraved
    }
    if (BASE) { // a scorched wiping rag tucked through the belt, and a bundle of spare corks on a string
      f.bone('pelvis');
      f.part([[384, 486], [398, 484], [402, 520], [396, 548, 1], [390, 536], [386, 552, 1], [380, 530]], { fill: '#b8ac90', tex: T('weave'), texOp: 0.5, inkW: 1.2, shade: 0.4, cast: false });
      f.flat([[386, 520], [398, 518], [398, 540], [388, 544]], '#2a1e14', { op: 0.45 }); f.flat([[388, 496], [396, 494], [396, 504], [390, 506]], '#5a8a3a', { op: 0.35 });
      const ck = [318, 504]; f.line([[318, 488], ck], 1.2, '#3a2a1a');
      for (const [dx, dy] of [[-5, 2], [4, 0], [0, 9], [-6, 13], [5, 12]]) f.part([add(ck, [dx - 4, dy]), add(ck, [dx + 4, dy - 1]), add(ck, [dx + 3, dy + 7]), add(ck, [dx - 3, dy + 8])], { fill: '#a8804a', inkW: 1, cast: false, shade: 0.35, tex: T('mottle'), texOp: 0.4 });
    }
    if (HB) { // a broad sheath knife for cutting roots, hung at the front of the belt
      f.bone('pelvis');
      const k0 = [344, 500], k1 = [352, 566];
      f.part(limb(k0, k1, 15, 9, { capK: 1 }), { fill: '#3a2618', tex: T('mottle'), texOp: 0.55, inkW: 1.3 });
      f.stitches([lp(k0, k1, 0.1, 5), lp(k0, k1, 0.85, 3)], '#a8906a', 0.7);
      f.part(limb(add(k0, [-1, -30]), add(k0, [0, -2]), 11, 12, { capK: 0.8 }), { fill: '#6a4a2c', tex: T('wood'), texOp: 0.5, inkW: 1.2 });
      f.part(limb(add(k0, [-9, -2]), add(k0, [9, -2]), 5, 5, { capK: 1 }), { fill: IRON, inkW: 1, cast: false, shade: 0.4 });
      f.line([[340, 488], add(k0, [-4, 4])], 2.2, '#3a2a1a');
    }
    if (D2) { // the root-hoe at the near hip: a short ash haft through a belt loop, the heavy hooked iron head up
      f.bone('pelvis');
      const h0 = [192, 452], h1 = [174, 640];
      f.part(limb(h0, h1, 11, 10, { steps: 5, capK: 0.8 }), { fill: '#7a5a38', tex: T('wood'), texOp: 0.5, inkW: 1.3 });
      f.part([add(h0, [-40, 18]), add(h0, [-30, -2]), add(h0, [-10, -12]), add(h0, [10, -14]), add(h0, [26, -6]), add(h0, [34, 10]), add(h0, [22, 4]), add(h0, [6, 0]), add(h0, [-16, 6])], { fill: IRON, shade: 0.45, inkW: 1.4, shadow: IRON_D }); // the broad hoe blade and its pick
      f.line([add(h0, [-30, 4]), add(h0, [20, -8])], 1.2, '#9a9c9e', { op: 0.6 });
      f.line([add(h0, [-14, -6]), add(h0, [24, -6])], 1, '#9a9c9e', { op: 0.6 });
      f.line([[186, 500], [226, 496]], 4, '#3a2618'); // its sling to the belt
    }
    if (DR) { // a falchion at the near hip, its scabbard hanging back; a leather dressing case at the front
      f.bone('pelvis');
      const s0 = [244, 500], s1 = [170, 640];
      f.part(limb(s0, s1, 16, 18, { steps: 6, capK: 0.6 }), { fill: '#2a1e16', tex: T('mottle'), texOp: 0.5, inkW: 1.3 });
      f.part(limb(lerp(s0, s1, 0.86), s1, 18, 14, { capK: 1 }), { fill: IRON, inkW: 1.1, cast: false, shade: 0.4 });
      const g0 = s0, g1 = add(s0, mul(E.norm(sub(s0, s1)), 44));
      f.part(limb(lp(g0, g1, 0, -18), lp(g0, g1, 0, 18), 6, 6, { capK: 0.8 }), { fill: IRON, inkW: 1.2, shade: 0.4 });
      f.part(limb(g0, g1, 10, 10), { fill: '#3a2618', inkW: 1.2, tex: T('mottle') });
      f.part(limb(g1, add(g1, mul(E.norm(sub(g1, g0)), 10)), 12, 12, { capK: 1 }), { fill: IRON, inkW: 1.2, shade: 0.4 });
      const dc = [330, 506];
      f.part([dc, add(dc, [40, -2]), add(dc, [42, 34]), add(dc, [2, 36])], { fill: '#5a3a22', tex: T('mottle'), texOp: 0.55, inkW: 1.3, sharp: true, shadow: '#1e120a' });
      f.part([add(dc, [-2, -4]), add(dc, [42, -6]), add(dc, [42, 10]), add(dc, [-2, 12])], { fill: '#4a2e1a', inkW: 1.2, sharp: true, cast: false }); // flap
      f.part([add(dc, [16, 6]), add(dc, [26, 6]), add(dc, [26, 16]), add(dc, [16, 16])], { fill: BRASS, inkW: 1, cast: false, sharp: true });
      for (const x of [8, 20, 32]) f.line([add(dc, [x, -4]), add(dc, [x + 1, -16])], 2, '#8a8a86'); // instrument ends
    }
    if (LE && !HB) { // the leech jar: a big glass jar of fen water slung on a cord at the front of his belt, fat leeches
      // pressed to the glass, its mouth tied over with cloth
      f.bone('pelvis');
      const j = [356, 516], W = 26, Hh = 70;
      f.line([[334, 488], add(j, [-18, -6])], 2.2, '#3a2a1a'); f.line([[378, 486], add(j, [18, -6])], 2.2, '#3a2a1a');
      f.part([add(j, [-W + 4, 0]), add(j, [W - 4, 0]), add(j, [W, 10]), add(j, [W + 2, Hh - 8]), add(j, [W - 4, Hh]), add(j, [-W + 4, Hh]), add(j, [-W - 2, Hh - 8]), add(j, [-W, 10])], { fill: '#7a8a78', shade: 0.22, inkW: 1.5, hatch: false, opacity: 0.94 });
      f.flat([add(j, [-W + 1, 22]), add(j, [W - 1, 20]), add(j, [W, Hh - 8]), add(j, [W - 5, Hh - 1]), add(j, [-W + 5, Hh - 1]), add(j, [-W, Hh - 8])], '#3e4a36', { op: 0.85 }); // fen water
      f.line([add(j, [-W + 2, 22]), add(j, [0, 19]), add(j, [W - 2, 21])], 1.2, '#b8c4b0', { op: 0.7 }); // the water line
      for (const [x, y, a, l] of [[-12, 34, 0.3, 22], [6, 30, -0.4, 26], [12, 50, 0.9, 20], [-6, 54, -0.2, 24], [-16, 14, 1.3, 16]]) { // leeches on the glass
        const F = frame(add(j, [x, y]), a, 1);
        f.part(F([[-l / 2, -2], [-l / 4, -5], [l / 4, -5], [l / 2, -1], [l / 2 - 2, 4], [-l / 2 + 2, 4]]), { fill: '#1e1610', inkW: 1, cast: false, shade: 0.25, hatch: false });
        f.line(F([[-l / 2 + 3, 0], [l / 2 - 3, -1]]), 1.2, '#6a6a3a', { op: 0.8 });
      }
      f.line([add(j, [-W + 6, 12]), add(j, [-W + 5, Hh - 12])], 2, '#e8f0e4', { op: 0.55 }); // highlight down the glass
      f.part([add(j, [-W + 2, -12]), add(j, [W - 2, -12]), add(j, [W + 2, 2]), add(j, [-W - 2, 2])], { fill: '#b8ae90', tex: T('weave'), texOp: 0.45, inkW: 1.2, cast: false }); // cloth tied over the mouth
      f.line([add(j, [-W, -2]), add(j, [W, -2])], 2.4, '#5a4a2a');
    }
    if (PL) { // a smouldering pomander of herbs in a slotted brass cage, at the belt
      f.bone('pelvis');
      // hung on a short chain from the belt, clear of the cane: a pierced brass ball-cage of smouldering herbs, a few
      // ember glints through the piercing, a thread of smoke
      const pq = [326, 540];
      f.line([[326, 494], add(pq, [0, -18])], 4, INK); chainLinks(f, [326, 494], add(pq, [0, -18]), 3.2, '#8a7a4a');
      f.part(limb(add(pq, [-4, -20]), add(pq, [4, -20]), 5, 5, { capK: 1 }), { fill: BRASS, inkW: 1, cast: false, shade: 0.4 }); // top ring-boss
      f.part([add(pq, [-13, -10]), add(pq, [-6, -17]), add(pq, [6, -17]), add(pq, [13, -10]), add(pq, [15, 2]), add(pq, [10, 13]), add(pq, [0, 17]), add(pq, [-10, 13]), add(pq, [-15, 2])], { fill: BRASS, shade: 0.45, inkW: 1.3, cast: false, tex: T('mottle'), texOp: 0.4 });
      for (const [x, y] of [[-6, -8], [4, -9], [-9, 3], [1, 1], [9, 3], [-4, 10], [5, 10]]) { const c = add(pq, [x, y]); f.line([add(c, [-2, 0]), add(c, [2, 0])], 1.3, '#2a1208'); f.line([add(c, [0, -2]), add(c, [0, 2])], 1.3, '#2a1208'); } // cross piercings
      for (const [x, y] of [[1, 1], [-4, 10]]) f.flat(ell(add(pq, [x, y]), 1.6, 1.6, 0, 6), '#f0903a'); // ember glints
      f.line([add(pq, [-10, -4]), add(pq, [-6, -13])], 1.3, BRASS_L, { op: 0.7 });
      for (let i = 0; i < 2; i++) f.line([add(pq, [i * 3, -20]), add(pq, [-6 + i * 4, -36]), add(pq, [4 + i * 2, -52]), add(pq, [-4, -70 - i * 8])], 2.2 - i * 0.6, '#9a948a', { op: 0.35 - i * 0.08 }); // smoke rising
    }
  }
  function collarPiece() {
    if (FO) { // the miner's hood: its shoulder cape over the smock, a ragged scorched hem
      f.part([[214, 334], [226, 304], [254, 288], [290, 280], [330, 286], [356, 300], [372, 332], [366, 356, 1], [340, 362], [320, 356, 1], [292, 370], [262, 364, 1], [240, 376], [222, 362, 1]], { fill: '#cfc6b0', tex: T('weave'), texOp: 0.45, shadow: '#7a7060', k: 0.85 });
      for (const q of [[[262, 300], [254, 334], [250, 362]], [[316, 296], [320, 330], [322, 356]]]) f.stroke(q, 2, '#5a5244');
      f.flat([[222, 350], [372, 346], [366, 362], [240, 378]], '#2a2420', { op: 0.35 }); // soot at the hem
      f.flat([[300, 300], [330, 296], [336, 312], [304, 318]], '#2a2420', { op: 0.2 });
    }
    if (GM) { // the gown's broad marten collar lying over the shoulders and down the back
      // a broad shawl collar of marten lying flat over the shoulders and down the back, its edge in long locks
      const col = [[224, 344], [230, 314], [248, 294], [276, 280], [306, 276], [334, 284], [350, 300], [346, 330], [336, 316], [318, 306], [292, 304], [268, 314], [252, 332], [244, 360], [232, 372]];
      f.part(col, { fill: '#4e3828', tex: T('hatch'), texOp: 0.45, shadow: '#1a100a', light: '#7a6048', k: 0.85 });
      const c0 = [292, 316];
      for (let i = 0; i < col.length - 1; i++) for (let k = 0; k < 5; k++) { const e = lerp(col[i], col[i + 1], (k + f.r()) / 5), d = E.norm(sub(e, c0)), m = f.r() * 14; hairs(add(e, mul(d, -m)), add(d, [(f.r() - 0.5) * 0.7, 0.75]), 8 + f.r() * 6); } // hairs over the collar and breaking its edge, lying down its fall
      for (let i = 0; i < 14; i++) { const q = [240 + f.r() * 92, 290 + f.r() * 30], a = 1.2 + (f.r() - 0.5) * 0.8; f.line([q, add(q, [Math.cos(a) * 6, Math.sin(a) * 5]), add(q, [Math.cos(a) * 10, Math.sin(a) * 10])], 2, f.r() < 0.5 ? '#5e4836' : '#2e2016', { op: 0.6 }); } // lie of the locks over the collar
      for (let i = 0; i < 10; i++) { const q = [240 + f.r() * 90, 292 + f.r() * 26]; f.line([q, add(q, [(f.r() - 0.5) * 6, 8 + f.r() * 4])], 0.9, '#b8a488', { op: 0.5 }); } // guard hairs
    }
    if (LE) { // an oilskin shoulder cape, its hood up: dark green, waxed, a sheen on the shoulder
      f.part([[212, 344], [222, 306], [254, 286], [296, 278], [336, 286], [364, 304], [378, 340], [374, 372, 1], [344, 378], [316, 372, 1], [286, 386], [254, 380, 1], [230, 392], [214, 378, 1]], { fill: '#3a4232', tex: T('mottle'), texOp: 0.55, shadow: '#10140c', light: '#6a7a5a', k: 0.85, maxShade: HB ? 15 : 70 });
      if (HB) { KR.glow(f, [248, 334], 26, 26, '#9ab080', 0.26); for (const [q, w] of [[[[276, 296], [262, 336], [262, 380]], 12], [[[304, 296], [306, 336], [302, 380]], 12], [[[344, 300], [352, 336], [350, 374]], 10], [[[238, 306], [226, 344], [226, 386]], 8]]) KR.fold(f, q, w, { shadow: '#0a0c08', lit: '#8a9a7a', open: true, op: 0.5 }); }
      else for (const q of [[[256, 300], [248, 340], [244, 378]], [[320, 292], [326, 336], [330, 370]]]) f.stroke(q, 2.2, '#0a0c08');
      f.line([[230, 320], [262, 296], [300, 290]], 1.6, '#9aa88a', { op: 0.6 });
      f.part([[306, 296], [318, 296], [318, 306], [306, 306]], { fill: IRON, inkW: 1, cast: false, sharp: true }); // hook clasp
    }
    if (IN) { // the habit's cowl lying back on the shoulders
      f.part([[222, 336], [232, 306], [262, 288], [300, 282], [338, 290], [352, 304], [330, 320], [298, 318], [268, 326], [244, 346], [232, 372], [218, 364]], { fill: habit, tex: T('weave'), texOp: 0.6, shadow: habitS, k: 0.85 });
      f.stroke([[246, 314], [240, 340], [230, 360]], 2.2, '#2a2218'); f.stroke([[272, 300], [300, 304], [330, 300]], 1.8, '#2a2218');
    }
  }
  function headwear() {
    if (BASE) {
      f.part(hf([[-0.46, -0.16], [-0.4, -0.5], [-0.08, -0.66], [0.26, -0.58], [0.4, -0.36], [0.34, -0.28], [0.0, -0.32], [-0.3, -0.2]]), { fill: '#4a3a2a', tex: T('mottle') }); // felt cap
      f.part(hf([[-0.46, -0.24], [0.4, -0.34], [0.42, -0.26], [-0.46, -0.14]]), { fill: '#3a2a1c', k: 0.6 });
      f.flat(hf(ell([0.0, -0.5], 0.08, 0.05, 0, 8)), '#2a1a10', { op: 0.5 });
    }
    if (FO) { // the hood over the skull and ear, its face opening round brow, cheek and beard; the tail down his back
      const hood = '#cfc6b0';
      f.part(hf([[0.3, -0.36], [0.16, -0.56], [-0.12, -0.66], [-0.44, -0.58], [-0.66, -0.3], [-0.7, 0.06], [-0.62, 0.44], [-0.4, 0.7], [-0.06, 0.78], [0.18, 0.7], [0.1, 0.56], [0.0, 0.3], [-0.02, 0.0], [0.08, -0.22], [0.22, -0.32]]), { fill: hood, tex: T('weave'), texOp: 0.45, shadow: '#7a7060', k: 0.9 });
      f.line(hf([[0.28, -0.36], [0.08, -0.2], [-0.0, 0.0], [0.02, 0.3], [0.12, 0.56], [0.16, 0.68]]), 2, '#8a8070'); // the opening's rolled edge
      for (const q of [[[-0.3, -0.5], [-0.5, -0.2], [-0.52, 0.2]], [[-0.2, 0.3], [-0.36, 0.56]]]) f.stroke(hf(q), 2, '#6a6252');
      f.flat(hf([[-0.1, -0.64], [0.2, -0.5], [0.0, -0.44], [-0.3, -0.5]]), '#2a2420', { op: 0.25 }); // soot
      // the hood's short point, slack, falling onto the cape behind the shoulder
      const h0 = hf([[-0.56, -0.44]])[0], h1 = hf([[-0.7, 0.1]])[0];
      f.part([h0, add(h0, [-14, 10]), add(h1, [-20, 30]), add(h1, [-22, 58]), add(h1, [-12, 76], 1), add(h1, [-6, 54]), add(h1, [0, 20]), h1], { fill: hood, tex: T('weave'), texOp: 0.45, shadow: '#7a7060', k: 0.9 });
      f.stroke([add(h1, [-10, 10]), add(h1, [-14, 40]), add(h1, [-12, 66])], 1.8, '#6a6252');
    }
    if (GM) { // a soft flat bonnet of dark brown velvet: a full crown pulled to the side, the brim drooping over the brow and
      // turned up behind, where a brass hat-medallion pins it
      const KRs = '#1a0e0a'; { // the shade it throws on brow, temple and hair, tight under the edge
        f.flat(hf([[-0.48, -0.36], [-0.3, -0.3], [0.0, -0.27], [0.24, -0.2], [0.33, -0.17], [0.32, -0.32], [0.1, -0.44], [-0.4, -0.46]]), KRs, { op: 0.55 }); f.flat(hf([[-0.48, -0.36], [-0.3, -0.3], [0.0, -0.27], [0.24, -0.2], [0.33, -0.17], [0.32, -0.32], [0.1, -0.44], [-0.4, -0.46]]), `url(#hatch${S})`, { op: 0.6 }); }
      const bnI = f.out.length;
      const bon = '#2e221c', bonL = '#6a5448', bonS = '#0c0806';
      f.part(hf([[0.5, -0.4], [0.62, -0.32], [0.58, -0.24], [0.3, -0.3], [0.0, -0.36], [-0.3, -0.36]]).concat(hf([[-0.5, -0.4], [-0.66, -0.56], [-0.7, -0.8], [-0.56, -0.84], [-0.4, -0.62], [-0.2, -0.56], [0.2, -0.56]])), { fill: bon, tex: T('mottle'), texOp: 0.45, shadow: bonS, light: bonL, k: 0.9 }); // brim, drooping in front, up behind
      f.part(hf([[-0.46, -0.54], [-0.5, -0.76], [-0.3, -0.94], [0.04, -0.98], [0.34, -0.86], [0.46, -0.66], [0.4, -0.52]]), { fill: bon, tex: T('mottle'), texOp: 0.45, shadow: bonS, light: bonL, k: 0.9 }); // the soft crown
      for (const q of [[[-0.3, -0.9], [-0.18, -0.7], [-0.22, -0.56]], [[0.06, -0.96], [0.1, -0.76], [0.04, -0.58]], [[0.32, -0.84], [0.28, -0.66]]]) f.stroke(hf(q), 2, bonS); // gathers in the velvet
      f.line(hf([[-0.24, -0.88], [0.02, -0.94], [0.26, -0.86]]), 1.3, bonL, { op: 0.6 });
      f.line(hf([[0.58, -0.3], [0.3, -0.33], [0.0, -0.39]]), 1.4, bonL, { op: 0.6 }); // the drooping front edge in the light
      for (const q of [[0.42, -0.34], [0.14, -0.38]]) f.line(hf([q, [q[0] - 0.02, q[1] - 0.06]]), 1.3, '#000'); // nicks
      const md = hf([[-0.58, -0.7]])[0];
      f.part([add(md, [-6, -8]), add(md, [6, -8]), add(md, [8, 6]), add(md, [-6, 8])], { fill: BRASS, shade: 0.4, inkW: 1.1, cast: false });
      f.line([add(md, [-2, -4]), add(md, [0, 4]), add(md, [2, -4])], 1, BRASS_D); f.line([add(md, [-4, -6]), add(md, [4, -6])], 0.9, BRASS_L, { op: 0.7 }); // a struck figure
      { const b = f.out.splice(bnI).join('\n'); f.raw(`<g transform="translate(-1,10)">${b}</g>`); }   // pulled down onto the skull
    }
    if (LE) { // the cape's hood up over the skull and ear, the same waxed green, its edge framing the face
      const ho = '#3a4232';
      f.part(hf([[0.32, -0.36], [0.16, -0.58], [-0.12, -0.68], [-0.46, -0.58], [-0.68, -0.28], [-0.72, 0.08], [-0.62, 0.46], [-0.4, 0.72], [-0.06, 0.8], [0.18, 0.72], [0.1, 0.56], [0.0, 0.3], [-0.02, 0.0], [0.1, -0.22], [0.24, -0.32]]), { fill: ho, tex: T('mottle'), texOp: 0.55, shadow: '#10140c', light: '#6a7a5a', k: 0.9, maxShade: HB ? 12 : 70 });
      f.line(hf([[0.3, -0.36], [0.1, -0.2], [0.0, 0.0], [0.02, 0.3], [0.12, 0.56], [0.16, 0.7]]), 2.2, '#1a2014');
      f.line(hf([[-0.1, -0.62], [-0.44, -0.5], [-0.62, -0.2]]), 1.6, '#9aa88a', { op: 0.55 });
      f.stroke(hf([[-0.3, -0.4], [-0.5, -0.1], [-0.52, 0.3]]), 2, '#0a0c08');
      f.line(hf([[0.2, -0.5], [-0.1, -0.66], [-0.44, -0.56], [-0.64, -0.26]]), 1, '#8a9a7a', { dash: '2.5 2', op: 0.6 }); // the hood's crown seam
      f.line(hf([[-0.62, 0.1], [-0.56, 0.46], [-0.38, 0.68]]), 1.4, '#8a9a7a', { op: 0.45 }); // wax sheen down the back
      if (HB) { // the hood's peak, and the fold where it meets the cape
        f.stroke(hf([[-0.2, -0.62], [-0.46, -0.6], [-0.62, -0.46]]), 2.2, '#0a0c08'); // the sewn ridge down the crown, inside the outline
        KR.glow(f, hf([[-0.44, -0.24]])[0], 20, 34, '#9ab080', 0.26);
        const rim = KR.curve(hf([[0.29, -0.38], [0.12, -0.24], [0.02, 0.0], [0.03, 0.3], [0.12, 0.56], [0.17, 0.72]]));
        f.part(chain(rim, rim.map((_, i) => 6 + 4 * Math.sin(Math.PI * i / (rim.length - 1))), { steps: 2 }), { fill: '#4e5a40', tex: T('mottle'), texOp: 0.5, shadow: '#10140c', light: '#9aa88a', maxShade: 3, inkW: 1.2, inkHeavy: 1.8, cast: false }); // the rim, turned back on itself and sewn
        f.line(rim.map(q => add(q, [-7, 0])), 0.9, '#a8b490', { dash: '3 2.5', op: 0.7 });
        for (const [q, w] of [[[[-0.66, 0.16], [-0.44, 0.08], [-0.24, -0.12], [-0.06, -0.3]], 9], [[[-0.62, 0.44], [-0.4, 0.4], [-0.2, 0.24], [-0.08, 0.06]], 9], [[[-0.42, 0.68], [-0.26, 0.56], [-0.1, 0.42]], 7]]) KR.fold(f, hf(q), w, { shadow: '#0a0c08', lit: '#8a9a7a', op: 0.5 });   // drag from the nape to the rim
        f.stroke(hf([[-0.5, 0.62], [-0.2, 0.8], [0.1, 0.78], [0.2, 0.7]]), 2.4, '#0a0c08');
      }
    }
    if (DR) { // a cabasset: a tall almond skull with a small stalk at the peak and a narrow brim, a riveted lining band
      const st0 = '#7a7e82', stD = '#2e3134', stL = '#c8ccd0';
      const br = ell(hf([[-0.04, -0.4]])[0], 0.66 * H, 0.1 * H, hA - 0.05, 26);
      f.part(br, { fill: st0, shade: 0.45, inkW: 1.4, shadow: stD, light: stL });
      f.part(hf([[-0.48, -0.42], [-0.46, -0.66], [-0.3, -0.86], [-0.08, -0.98], [0.12, -0.92], [0.3, -0.74], [0.4, -0.5], [0.38, -0.42]]), { fill: st0, shade: 0.45, inkW: 1.5, shadow: stD, light: stL });
      f.part(hf([[-0.1, -0.98], [-0.06, -1.08], [0.0, -1.1], [0.02, -1.0]]), { fill: st0, inkW: 1.1, cast: false, shade: 0.4 }); // the stalk
      f.line(hf([[-0.3, -0.8], [-0.12, -0.92], [0.06, -0.92]]), 1.6, stL, { op: 0.7 });
      for (let i = 0; i < 6; i++) f.rivet(hf([[-0.42 + i * 0.15, -0.46 - (i === 0 || i === 5 ? 0 : 0.01)]])[0], 1.4, '#c0b080');
      f.line(br.slice(2, 12), 1.4, stL, { op: 0.7 });
      f.line(hf([[0.34, -0.44], [0.3, 0.1]]), 2.4, '#3a2618'); // chin strap
    }
    if (D2) { // a wide straw hat, smaller in the brim, a twine band with sprigs
      const straw = '#b8a266', strawD = '#6a5a30';
      const bc = hf([[-0.04, -0.42]])[0], brim = ell(bc, 0.92 * H, 0.17 * H, hA - 0.08, 30);
      f.part(brim, { fill: straw, tex: T('hatch'), texOp: 0.4, shadow: strawD, k: 0.95 });
      for (let i = 0; i < 16; i++) { const q = brim[(i * 30 / 16) | 0]; f.line([lerp(bc, q, 0.45), lerp(q, bc, 0.03)], 0.9, strawD, { op: 0.6 }); }
      f.part(hf([[-0.5, -0.44], [-0.46, -0.7], [-0.2, -0.86], [0.14, -0.84], [0.38, -0.66], [0.42, -0.44]]), { fill: straw, tex: T('hatch'), texOp: 0.45, shadow: strawD });
      for (let i = 1; i < 5; i++) f.line(hf([[-0.48 + i * 0.01, -0.44 - i * 0.085], [0.0, -0.46 - i * 0.09], [0.4 - i * 0.02, -0.44 - i * 0.08]]), 0.9, strawD, { op: 0.55 });
      f.part(hf([[-0.5, -0.54], [0.42, -0.54], [0.42, -0.46], [-0.5, -0.46]]), { fill: '#7a6a42', inkW: 1, cast: false, shade: 0.3 });
      for (const [x, col] of [[-0.34, '#5e7a3a'], [-0.24, '#c8a83a']]) { const q = hf([[x, -0.52]])[0]; f.line([q, add(q, [-8, -20])], 1.4, '#5a6a32'); f.flat(ell(add(q, [-8, -22]), 4, 5, 0, 8), col); }
      f.line(brim.slice(3, 13), 1.4, '#e0d098', { op: 0.6 });
    }
    if (DG) { // a wide straw hat, the crown low and round, a twine band with sprigs of the day's gathering in it
      const straw = '#b8a266', strawD = '#6a5a30';
      const bc = hf([[-0.04, -0.42]])[0], brim = ell(bc, 1.1 * H, 0.2 * H, hA - 0.08, 30);
      f.part(brim, { fill: straw, tex: T('hatch'), texOp: 0.4, shadow: strawD, k: 0.95 });
      for (let i = 0; i < 18; i++) { const q = brim[(i * 30 / 18) | 0]; f.line([lerp(bc, q, 0.45), lerp(q, bc, 0.03)], 0.9, strawD, { op: 0.6 }); }
      f.part(hf([[-0.5, -0.44], [-0.46, -0.7], [-0.2, -0.86], [0.14, -0.84], [0.38, -0.66], [0.42, -0.44]]), { fill: straw, tex: T('hatch'), texOp: 0.45, shadow: strawD });
      for (let i = 1; i < 5; i++) f.line(hf([[-0.48 + i * 0.01, -0.44 - i * 0.085], [0.0, -0.46 - i * 0.09], [0.4 - i * 0.02, -0.44 - i * 0.08]]), 0.9, strawD, { op: 0.55 });
      f.part(hf([[-0.5, -0.54], [0.42, -0.54], [0.42, -0.46], [-0.5, -0.46]]), { fill: '#7a6a42', inkW: 1, cast: false, shade: 0.3 }); // twine band
      for (const [x, col] of [[-0.34, '#5e7a3a'], [-0.26, '#c8a83a'], [-0.18, '#7a5a8a']]) { const q = hf([[x, -0.52]])[0]; f.line([q, add(q, [-8, -22])], 1.4, '#5a6a32'); f.flat(ell(add(q, [-8, -24]), 4, 5, 0, 8), col); }
      f.line(brim.slice(3, 13), 1.4, '#e0d098', { op: 0.6 }); // the near edge of the brim in the light
      f.flat(brim.slice(14, 26).concat([bc]), '#000', { op: 0.12 });
    }
  }
  return f;
}

const PICK = { base: 'idle1', transmuter: 'goldmaker', plaguewright: 'plague', apothecary: 'herbalist' };
const CONCEPTS = [['mithridatist', 7221], ['herbalist', 7220], ['idle1', 7210], ['idle2', 7211], ['founder', 7212], ['goldmaker', 7213], ['digger', 7214], ['infirmarian', 7215], ['plague', 7216], ['digger2', 7217], ['dresser', 7218], ['leecher', 7219]];
module.exports = {
  alchemist, PICK,
  heroes: CONCEPTS.map(([c, seed]) => ({ key: `al_${c}`, name: c, tier: 'human', w: 600, h: 820, flip: false, build: () => alchemist(c, seed) })),
};
