// Vessel PATHS (Dec 16 2026, revision pass). The bible names the paths Hearth, Mouth and Whole (bible/hero_vessel.md;
// mechanics in docs/design/gate2/calling_vessel.md). Six concepts were shown (two per path, commit 10b8c75c); Cole picked
//   Hearth = the Mantle of Mercy ("needs more going on, more complexity, more detail; it needs to feel different"),
//   Mouth  = the Exsultet deacon ("needs some detail"),
//   Whole  = the Weigher ("love that design ... maybe make the robes a little bit different").
// Same person in all three: the face, the close crop, the hieratic orans stance (the base battle rig, unchanged), the six
// inks in bands up the skin with their course stacks, the broken six-part nimbus, the lead badge and the rubric strip.
// Cloth stays undyed (natural cream, oatmeal, brown and black-brown fleece, linen); patterns are woven in two natural
// wools; gold only as gilt metal. Each path changes at least two of headwear, body garment and back kit.
//   hearth  The Mantle of Mercy (the Schutzmantel saints and Virgins of Mercy, 14th-16th c.): a black-brown cope with its
//           hood up, held open on the forearms so its oatmeal lining faces us below the arms, tablet-woven orphreys,
//           ex-votos pinned to the lining, a gilt morse in the shape of the abbey door; a linen alb with apparels and
//           the stole's fringed ends. Head (hood), garment (cope and alb), back (the cope). Void seal at the throat's
//           parting.
//   mouth   The deacon who sings the Exsultet from a roll (southern Italy, 10th-13th c.): the amice's woven apparel as a
//           standing collar, a fringed dalmatic with woven clavi and wide sleeves, the maniple on the far (left)
//           forearm, the roll's bulk slung upright on the back and its sung length down the front, each panel opened by
//           a gilt initial in one course's ink. Head (collar), garment, back. Void seal hidden by the collar.
//   whole   The Weigher: an open gilt crown of six points with a course stone at each, a beam balance carried across the
//           shoulders like a yoke with three course stones in each level pan; dressed as an icon's saint: a pale tunic
//           with a woven clavus and narrow cuffed sleeves, under a brown mantle wrapped from the far shoulder across the
//           breast and round the hips, its end hanging down the back. Head, garment, back.
// Hood rule (Cole, Dec 16): hoods are allowed but never the default, and need real construction (rim, lining, gores, folds).
'use strict';
const V = require('./kit_vessel');
const { K, E, B, G, INK, rubric, KK, SKIN, GAP, GOLD, GOLDD, INK6, bandCol, clipDraw, bandedLimb, hand6, STACK } = V;
const HV = require('./hero_vessel');
const { P, WL, SKL, valley, thinEdge, nimbus, vesselHead, vesselNeck, sleeveBell, pool } = HV;
const { TIERS } = K;
const { add, sub, mul, lerp, rot, mix, limb, lp, ell, frame, Fig, norm } = E;
const { split, side, elb, glow } = KK;
const [W, H_] = TIERS.human;

// undyed fleeces and linen
const C = {
  brown: '#7c705e', brownD: '#5e5446', black: '#423a33', blackL: '#5a5046', oat: '#b6aa8e', alb: '#d2c9b2', albD: '#9c937c',
  lead: '#7a7d80', leadD: '#4a4c50', wood: '#7a5a3a', woodD: '#4e3824', brass: '#b08a42', brassD: '#6e5424', parch: '#d8c9a4', parchD: '#a8966e',
  furG: '#8e8a84', furGL: '#bab6ae', furT: '#9a8062', furD: '#4a4440',
};
const T = (f, n) => n + f.o.seed;
const cloth = (f, pts, fill, o = {}) => f.part(pts, WL(f, Object.assign({ fill, maxShade: 26 }, o)));
const metal = (fill, o = {}) => Object.assign({ fill, shade: 0.45, inkW: 1.1, inkHeavy: 1.5, cast: false, hatch: false, grime: false }, o);
const ringLine = (f, c, rx, ry, a, w, col, o = {}) => { const e = ell(c, rx, ry, a, 28); f.line(e.concat([e[0]]), w, col, o); };

// fur as locks: long tapered clumps flowing along `dir`, of varied size, graded from grizzled grey at the top to tawny
// at the bottom, guard hairs, lock tips breaking the lower outline. poly: the fur's area.
function fur(f, poly, dir = [0, 1], o = {}) {
  const d = f.part(poly, { fill: o.fill || C.furG, shadow: C.furD, shade: 0.45, inkW: 1.1, inkHeavy: 1.8, cast: true, tex: T(f, 'mottle'), texOp: 0.5, grime: false });
  const bb = E.bbox(poly), dn = norm(dir), nn = [-dn[1], dn[0]];
  const colAt = y => mix(o.top || C.furGL, o.bot || C.furT, Math.max(0, Math.min(1, (y - bb[1]) / Math.max(1, bb[3] - bb[1]))));
  clipDraw(f, d, () => {
    const n = o.n ?? Math.round((bb[2] - bb[0]) * (bb[3] - bb[1]) / 80);
    const seeds = []; for (let i = 0; i < n; i++) seeds.push([bb[0] + f.r() * (bb[2] - bb[0]), bb[1] - 8 + f.r() * (bb[3] - bb[1] + 8)]);
    seeds.sort((a, b) => a[1] - b[1]); // lower locks lie over the ones above
    for (const p of seeds) {
      const L = (o.len ?? 20) * (0.7 + f.r() * 0.8), w = 3.2 + f.r() * 3.2, cv = (f.r() - 0.5) * 0.4;
      const pts = [p, add(add(p, mul(dn, L * 0.5)), mul(nn, cv * L * 0.3)), add(add(p, mul(dn, L)), mul(nn, cv * L * 0.5))];
      const dark = f.r() < 0.16, c = colAt(p[1]);
      f.stroke(pts.map(q => add(q, mul(nn, -1.2))), w * 1.1, mix(c, C.furD, 0.5), { op: 0.35 }); // the lock's shaded side
      f.stroke(pts, w, dark ? mix(c, C.furD, 0.45) : c, { op: dark ? 0.6 : 0.85 });
      if (f.r() < 0.45) f.line(pts.slice(0, 2).concat([add(pts[2], mul(dn, 3))]).map(q => add(q, mul(nn, w * 0.25))), 0.6, mix(c, '#fff', 0.45), { op: 0.65 }); // guard hair
    }
    glow(f, [bb[0] + (bb[2] - bb[0]) * 0.3, bb[1] + (bb[3] - bb[1]) * 0.25], (bb[2] - bb[0]) * 0.4, (bb[3] - bb[1]) * 0.3, '#fff4dc', 0.18);
  });
  // lock tips over the lower edge
  if (o.edge) for (let i = 0; i < o.edge.length - 1; i++) {
    const a = o.edge[i], b = o.edge[i + 1], m = Math.max(1, Math.round(E.len(sub(b, a)) / 7));
    for (let k = 0; k < m; k++) { const p = lerp(a, b, (k + f.r() * 0.6) / m), L = 7 + f.r() * 9, q = add(p, mul(dn, L)), c = colAt(p[1] + 6);
      f.stroke([add(p, mul(dn, -6)), add(add(p, mul(dn, L * 0.4)), mul(nn, (f.r() - 0.5) * 3)), q], 4 + f.r() * 2.5, mix(c, C.furD, 0.2));
      f.line([add(p, mul(dn, -3)), q], 0.7, INK, { op: 0.45 }); }
  }
  return d;
}

// a soft pleat in linen: a fine valley line with its lit edge, no heavy hatch
function pleat(f, pts, col, o = {}) { f.line(pts, o.w ?? 1.2, mix(col, INK, 0.45), { op: o.op ?? 0.55 }); f.line(pts.map(q => add(q, [-2.2, 0])), 1, mix(col, '#fff', 0.5), { op: 0.5 }); }

// ------------------------------------------------------------------ the base battle figure, with hooks for each concept
function concept(c, seed) {
  const f = new Fig(K.base(seed, { groundY: H_ - 30 }));
  const H = 96;
  const N = [298, 284], Cc = [298, 380], P0 = [298, 474];
  const SN = [238, 302], SF = [358, 300];
  const HC = [304, 216], hA = -0.05;
  const HN = [282, 480], HF = [314, 478], KN = [282, 624], KF = [316, 622], AN = [280, 762], AF = [318, 760];
  const EN = [226, 438], WN = [172, 406], EF = [370, 436], WF = [426, 402], aN = -1.95, aF = -1.2;
  const WB = [298, 454], Nb = [298, 280], NIM = add(HC, rot([-6, -4], hA));
  const hd = frame(HC, hA, H); // head-local units -> canvas
  const X = { f, H, HC, hA, hd, SN, SF, EN, WN, EF, WF, WB, Nb, NIM };
  const D = DESIGNS[c];
  const stacks = {}, sAng = {};

  f.joint('pelvis', P0).joint('torso', [298, 460], 'pelvis').joint('head', Nb, 'torso').joint('nimbus', NIM, 'head').joint('skirt', WB, 'pelvis');
  f.joint('upperarm_n', SN, 'torso').joint('forearm_n', EN, 'upperarm_n').joint('hand_n', WN, 'forearm_n');
  f.joint('upperarm_f', SF, 'torso').joint('forearm_f', EF, 'upperarm_f').joint('hand_f', WF, 'forearm_f');
  f.joint('thigh_n', HN, 'pelvis').joint('shin_n', KN, 'thigh_n').joint('foot_n', AN, 'shin_n');
  f.joint('thigh_f', HF, 'pelvis').joint('shin_f', KF, 'thigh_f').joint('foot_f', AF, 'shin_f');
  f.joint('cord_tails', [262, 458], 'pelvis').joint('badge', [312, 332], 'torso').joint('rubric', lerp(EN, WN, 0.82), 'forearm_n').joint('hood', [262, 280], 'torso');
  if (D.joints) D.joints(X);

  f.bone('nimbus');
  nimbus(f, NIM, D.nimbusR || 76, { w: 4.5, op: 0.6 });
  if (D.back) D.back(X); // back kit, behind the whole body

  // legs (for the rig) and the bare feet
  for (const [sfx, Hp, Kn, A] of [['_f', HF, KF, AF], ['_n', HN, KN, AN]]) {
    f.bone('thigh' + sfx); f.part(limb(Hp, Kn, 46, 34, { steps: 8, q: [[0.3, 0.12, 0.2]] }), SKL(f));
    f.bone('shin' + sfx); f.part(limb(Kn, lerp(Kn, A, 0.8), 32, 24, { steps: 8, p: [[0.25, 0.15, 0.2]] }), SKL(f));
  }
  const ankleCut = A => side(A, [0.45, 0.89], 16), shinCut = A => side(A, [-0.45, -0.89], 16);
  const legLook = (o = {}) => SKL(f, Object.assign({ shadow: '#7a5a4c' }, o));
  split(f, () => K.bareLeg(f, lerp(KF, AF, 0.72), AF, 1, 44, 24, legLook({ fill: mix(SKIN, '#7a6a60', 0.1) })), [['shin_f', shinCut(AF)], ['foot_f', ankleCut(AF)]]);
  split(f, () => K.bareLeg(f, lerp(KN, AN, 0.72), AN, 1, 45, 25, legLook()), [['shin_n', shinCut(AN)], ['foot_n', ankleCut(AN)]]);

  if (D.hoodBack !== false) {
    f.bone('hood');
    f.part([[264, 266], [246, 260], [230, 274], [224, 300], [236, 318], [258, 306], [276, 288]], WL(f, { fill: P.woolD }));
    valley(f, [[244, 268], [236, 288], [240, 308]], 8, { op: 0.4 });
  }
  if (D.behindHead) D.behindHead(X);
  // far upper arm and its sleeve, behind the body
  f.bone('upperarm_f');
  bandedLimb(f, [add(SF, [0, -6]), EF], [36, 30], 5, [[E.len(sub(EF, SF)) - 40, 4]], SKL(f), { script: false });
  if (D.upperArm) D.upperArm(X, '_f', SF, EF); else f.part(K.chain([add(SF, [-6, -10]), lerp(SF, EF, 0.5), EF], [46, 58, 64]), WL(f, { fill: D.upperSleeve || P.woolD }));

  // the robe (or alb), cut at the cord
  const robeFill = D.robe || P.wool;
  const robe = [[262, 286], [240, 296], [226, 318], [222, 360], [228, 410], [236, 452], [230, 500], [222, 600], [214, 700], [206, 786, 1],
    [226, 790], [248, 786], [268, 788], [286, 772], [300, 762], [318, 765], [336, 757], [354, 761], [372, 772], [392, 788, 1],
    [388, 700], [382, 600], [374, 500], [362, 452], [368, 410], [376, 360], [374, 318], [360, 296], [336, 286]];
  split(f, () => f.part(robe, WL(f, { fill: robeFill, maxShade: 28 })), [['skirt', side([298, 420], [0, 1])], ['torso', side(WB, [0, -1])]]);
  f.bone('skirt');
  pool(f, [262, 600], 30, 150, '#fff4dc', 0.22); pool(f, [372, 620], 22, 150, '#120c10', 0.25);
  const vo = D.robe ? 0.7 : 1;
  for (const [x0, x1, w, op] of [[240, 228, 13, 0.44], [262, 256, 11, 0.36], [352, 360, 13, 0.46], [372, 382, 10, 0.4]]) valley(f, [[x0, 464], [x0 + (x1 - x0) * 0.4, 580], [x0 + (x1 - x0) * 0.75, 680], [x1, 780]], w, { op: op * vo, taper: 'down' });
  valley(f, [[280, 470], [278, 600], [276, 700], [280, 770]], 9, { op: 0.34 * vo, taper: 'down' });
  valley(f, [[248, 520], [242, 640], [236, 760]], 8, { op: 0.3 * vo, ridge: 1.4 });
  pool(f, [300, 560], 16, 160, '#fff4dc', 0.12);
  for (const [a, b, cc] of [[[214, 776], [228, 770], [242, 778]], [[250, 778], [262, 770], [272, 780]], [[358, 760], [370, 766], [380, 780]]]) f.stroke([a, b, cc], 1.3);
  thinEdge(f, [[210, 784], [248, 782], [286, 768], [318, 761], [354, 758], [388, 784]], 5);
  clipDraw(f, 'M206,764 L392,764 L392,792 L206,792 Z', () => {
    for (const [A, K0] of [[AN, KN], [AF, KF]]) K.bareLeg(f, lerp(K0, A, 0.72), A, 1, A === AN ? 45 : 44, 24, legLook({ opacity: 0.22, cast: false }));
  });
  f.bone('torso');
  pool(f, [252, 350], 26, 60, '#fff4dc', 0.25);
  valley(f, [[232, 330], [238, 390], [240, 446]], 9, { op: 0.38 * vo });
  valley(f, [[364, 326], [358, 390], [356, 446]], 10, { op: 0.42 * vo });
  for (const x of [256, 270]) valley(f, [[x, 410], [x - 1, 432], [x, 450]], 6, { op: 0.32 * vo, ridge: 1.2 });

  // the cord
  f.bone('torso');
  { const a = [234, 452], b = [362, 452], m = [298, 456];
    f.part([[a[0], a[1] - 3.5, 1], [m[0], m[1] - 3.5], [b[0], b[1] - 3.5, 1], [b[0], b[1] + 3.5, 1], [m[0], m[1] + 3.5], [a[0], a[1] + 3.5, 1]], { fill: P.cord, shade: 0.4, inkW: 1.1, inkHeavy: 1.6, cast: true, tex: T(f, 'hatch'), texOp: 0.35 });
    f.line([[a[0], a[1] - 1.5], m.map((v, i) => v - (i ? 1.5 : 0)), [b[0], b[1] - 1.5]], 0.8, mix(P.cord, '#fff', 0.35), { op: 0.6 });
    f.part(ell([262, 457], 6, 5, 0.3, 10), { fill: P.cord, shade: 0.45, inkW: 1.1, inkHeavy: 1.5, cast: false }); }
  if (D.cordTails !== false) {
    f.bone('cord_tails');
    for (const [dx, sw] of [[-2, -3], [4, 2]]) { const k0 = [262 + dx, 462], pts = [k0, add(k0, [sw * 0.4, 60]), add(k0, [sw, 130]), add(k0, [sw * 1.1, 176])]; f.stroke(pts, 6, mix(P.cord, '#000', dx < 0 ? 0.12 : 0.2)); f.line(pts.slice(0, 3).map(q => add(q, [-1.2, 0])), 0.8, mix(P.cord, '#fff', 0.3), { op: 0.5 }); const t = pts[3]; f.part(ell(add(t, [0, -2]), 3.6, 4.4, 0, 8), { fill: P.cord, shade: 0.4, inkW: 1, cast: false }); for (let j = -1; j <= 1; j++) f.line([add(t, [0, 2]), add(t, [j * 2, 9])], 0.8, mix(P.cord, '#000', 0.25), { op: 0.8 }); }
  }

  if (D.scapular !== false) {
    split(f, () => f.part([[288, 296], [336, 296], [339, 420], [342, 600], [346, 752], [316, 758], [290, 754], [288, 600], [286, 420]], WL(f, { fill: P.scap, texOp: 0.45 })), [['skirt', side([298, 420], [0, 1])], ['torso', side(WB, [0, -1])]]);
    f.bone('skirt');
    valley(f, [[306, 470], [306, 620], [306, 760]], 7, { op: 0.32, ridge: 1.3 }); valley(f, [[326, 480], [328, 620], [330, 756]], 6, { op: 0.28, ridge: 1.2 });
    f.stitches([[291, 470], [290, 750]], mix(P.scap, '#fff', 0.35), 0.8); f.stitches([[341, 470], [344, 748]], mix(P.scap, '#fff', 0.35), 0.8);
    thinEdge(f, [[290, 756], [316, 760], [345, 754]], 3);
    f.bone('torso');
    valley(f, [[312, 330], [313, 390], [313, 444]], 6, { op: 0.28, ridge: 1.2 });
    f.stitches([[290, 330], [288, 446]], mix(P.scap, '#fff', 0.35), 0.8); f.stitches([[336, 330], [339, 446]], mix(P.scap, '#fff', 0.35), 0.8);
  }
  if (D.body) D.body(X); // garments over the robe, under the cowl

  if (D.cowl !== false) {
    f.bone('torso');
    f.part([[218, 334], [222, 304], [246, 286], [268, 276], [298, 274], [330, 276], [358, 288], [378, 308], [380, 334], [362, 340], [342, 330], [320, 342], [300, 348], [278, 342], [256, 334], [236, 344]], WL(f, { fill: mix(P.wool, P.woolL, 0.25) }));
    valley(f, [[246, 300], [262, 320], [280, 334]], 8, { op: 0.4 }); valley(f, [[352, 300], [340, 320], [324, 334]], 8, { op: 0.42 });
    valley(f, [[230, 312], [232, 330]], 6, { op: 0.35, ridge: 1.2 }); valley(f, [[370, 312], [368, 330]], 6, { op: 0.35, ridge: 1.2 });
    thinEdge(f, [[236, 344], [256, 334], [278, 342], [300, 348], [320, 342], [342, 330], [362, 340]], 3);
  }
  if (D.linenThroat !== false) f.part([[270, 282], [286, 274], [312, 274], [328, 282], [318, 290], [298, 286], [280, 290]], { fill: P.linen, shadow: P.linenD, tex: T(f, 'weave'), texOp: 0.35, inkW: 1.1, grime: false });
  if (D.chest) D.chest(X);

  // head and throat
  f.bone('head');
  const nk = vesselNeck(f, Nb, HC, H, hA, D.voidAt ? { voidAt: D.voidAt } : {});
  if (D.voidSeal !== false) { stacks.void = nk.void; sAng.void = -0.3; }
  if (D.underHead) D.underHead(X);
  vesselHead(f, HC, H, hA, {});
  if (D.head) D.head(X);
  if (D.badge !== false) {
    f.bone('torso');
    const bt = D.badgeAt || [312, 332], cn = [282, 284], cf = [322, 282], kn = lerp(cn, bt, 0.5);
    f.line([cn, kn, add(bt, [-3, -1])], 1.3, '#2b2119'); f.line([cf, add(cf, [-2, 20]), add(bt, [2, -2])], 1.2, '#2b2119', { op: 0.9 });
    f.part(ell(kn, 2.6, 2.1, 0.5, 8), { fill: '#3a2c20', inkW: 0.9, inkHeavy: 0, cast: false, hatch: false });
    f.bone('badge'); G.badge(f, bt, 10, P.lead, 0.0);
  }
  if (D.afterHead) D.afterHead(X);

  // arms: pass 1 (upper arm, forearm, sleeve) for both, then garments over the arms, then the hands
  const sleeve = D.sleeve || 'bell';
  const armBody = (sfx, S0, E0, W0) => {
    f.bone('upperarm' + sfx);
    if (sfx === '_n') { bandedLimb(f, [add(S0, [0, -6]), E0], [36, 30], 5, [[E.len(sub(E0, S0)) - 40, 4]], SKL(f), { script: false }); if (D.upperArm) D.upperArm(X, '_n', S0, E0); else { f.part(K.chain([add(S0, [6, -10]), lerp(S0, E0, 0.5), E0], [46, 58, 64]), WL(f, { fill: D.upperSleeve || P.wool })); valley(f, [lp(S0, E0, 0.25, 6), lp(S0, E0, 0.6, 4), lp(S0, E0, 0.92, 10)], 8, { op: 0.36, ridge: 1.3 }); } }
    f.bone('forearm' + sfx);
    const L = E.len(sub(W0, E0));
    bandedLimb(f, [lerp(E0, W0, -0.1), W0], [30, 23], 4, [[14, 2], [30, 3]], SKL(f), { scriptK: 0.8 });
    const tM = 0.3; f.joint('sleeve' + sfx, lerp(E0, W0, tM), 'forearm' + sfx); f.bone('sleeve' + sfx);
    if (sleeve === 'bell') sleeveBell(f, E0, W0, tM, 150, { hw: 32, lean: sfx === '_n' ? 4 : -4, inward: sfx === '_n' ? 1 : -1, width: 38, fill: sfx === '_n' ? P.wool : mix(P.wool, P.woolD, 0.3) });
    else if (typeof sleeve === 'function') sleeve(X, sfx, S0, E0, W0);
    f.bone('forearm' + sfx);
    if (sfx === '_n') {
      if (D.cuff !== false) f.part(K.chain([lerp(E0, W0, tM - 0.04), lerp(E0, W0, tM + 0.08)], [44, 38]), { fill: P.linen, shadow: P.linenD, tex: T(f, 'weave'), texOp: 0.35, inkW: 1.1, grime: false });
      f.bone('rubric');
      const rc = mix(rubric, '#9a8a78', 0.2), r0 = lerp(E0, W0, 0.82), fa = Math.atan2(W0[1] - E0[1], W0[0] - E0[0]), nn = rot([0, 1], fa);
      f.part([add(r0, mul(nn, -12.5)), add(add(r0, mul(nn, -12)), rot([7, 0], fa)), add(add(r0, mul(nn, 12)), rot([7, 0], fa)), add(r0, mul(nn, 12.5))], { fill: rc, shade: 0.4, inkW: 1.1, inkHeavy: 1.5, cast: false, tex: T(f, 'weave'), texOp: 0.4 });
      let dn = nn[1] > 0 ? nn : mul(nn, -1); const kk = add(add(r0, mul(dn, 11)), rot([3, 0], fa));
      f.part(ell(kk, 3.6, 3, 0.3, 8), { fill: mix(rc, '#000', 0.15), inkW: 1, cast: false });
      f.part([add(kk, [-2, 2]), add(kk, [-4, 18]), add(kk, [-2, 26]), add(kk, [1, 23]), add(kk, [1, 4])], { fill: rc, shade: 0.4, inkW: 1, inkHeavy: 1.2, cast: false });
      f.part([add(kk, [1, 2]), add(kk, [4, 14]), add(kk, [7, 18]), add(kk, [5, 3])], { fill: mix(rc, '#000', 0.12), shade: 0.4, inkW: 1, inkHeavy: 1.2, cast: false });
    }
    if (sfx === '_f') { stacks.water = lp(E0, W0, 1 - 22 / L, 0); stacks.toxin = lp(E0, W0, 1 - 38 / L, 1); sAng.toxin = Math.atan2(W0[1] - E0[1], W0[0] - E0[0]); }
  };
  armBody('_f', SF, EF, WF);
  armBody('_n', SN, EN, WN);
  if (D.overArms) D.overArms(X);
  f.bone('hand_f');
  hand6(f, WF, aF, 82, { view: 'palm', sq: 0.88, curls: [0.02, 0.06, 0.1, 0.18], cdir: -1, spread: 0.11, thumb: [-0.85, 0.25], scarRing: 2 });
  f.bone('hand_n');
  const hn_ = hand6(f, WN, aN, 82, { view: 'palm', sq: 0.88, flip: true, curls: [0.02, 0.06, 0.1, 0.18], cdir: 1, spread: 0.11, thumb: [-0.85, 0.25] });
  stacks.fire = hn_.fire; stacks.frost = hn_.frost; stacks.lightning = hn_.lightning;
  sAng.fire = -Math.PI / 2; sAng.frost = aN + Math.PI / 2; sAng.lightning = aN + Math.PI / 2;
  if (D.front) D.front(X);

  const parents = { fire: 'hand_n', frost: 'hand_n', lightning: 'hand_n', water: 'forearm_f', toxin: 'forearm_f', void: 'head' };
  const size = { fire: 6, frost: 6.2, lightning: 6.5, water: 5, toxin: 5.6, void: 4.4 };
  for (const k of ['void', 'water', 'toxin', 'fire', 'frost', 'lightning']) if (stacks[k]) f.joint('stack_' + k, stacks[k], parents[k]);
  for (const k of ['void', 'water', 'toxin', 'fire', 'frost', 'lightning']) {
    if (!stacks[k]) continue;
    f.bone('stack_' + k);
    if (k !== 'fire' && k !== 'void') ringLine(f, stacks[k], size[k] * 1.5, size[k] * 1.3, sAng[k] || 0, 0.8, GOLD, { op: 0.75 });
    STACK[k](f, stacks[k], size[k], sAng[k] ?? 0);
  }
  if (D.last) D.last(X);
  return f;
}

// ================================================================== the designs
const DESIGNS = {};

// ================================================================== Cole's picks (Dec 16): Hearth = Mantle of Mercy,
// Mouth = Exsultet deacon, Whole = the Weigher. The other three concepts (winter canon, palmer, illuminator) are in git
// history (commit 10b8c75c).

// a tablet-woven band in two undyed wools: a pale ground with a chain of dark lozenges and a dark rule along each edge
function wovenBand(f, pts, w, o = {}) {
  const base = o.base || '#cdbf9e', pat = o.pat || '#4a3e32';
  const d = f.part(K.chain(pts, pts.map(() => w)), { fill: base, shadow: mix(base, '#2a2018', 0.4), shade: o.shade ?? 0.3, inkW: 1.1, inkHeavy: 1.4, cast: o.cast ?? false, tex: T(f, 'weave'), texOp: 0.35, grime: false, maxShade: 10 });
  const off = (k) => pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dd = norm(sub(b, a)); return add(p, mul([-dd[1], dd[0]], k)); });
  clipDraw(f, d, () => {
    const step = o.step ?? w * 0.95; let carry = 0;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], L = E.len(sub(b, a)), dd = norm(sub(b, a)), nn = [-dd[1], dd[0]];
      for (let s = carry; s < L; s += step) { const c = add(a, mul(dd, s)), hw = w * 0.3, hl = step * 0.44;
        if ((o.motif || 'lozenge') === 'lozenge') f.flat([add(c, mul(dd, -hl)), add(c, mul(nn, hw)), add(c, mul(dd, hl)), add(c, mul(nn, -hw))].map(q => [...q, 1]), pat, { op: 0.8 });
        else if (o.motif === 'chevron') f.line([add(add(c, mul(dd, -hl)), mul(nn, -hw)), add(c, mul(nn, hw)), add(add(c, mul(dd, hl)), mul(nn, -hw))], Math.max(1.4, w * 0.16), pat, { op: 0.85, straight: true });
        else if (o.motif === 'stripe') f.line([add(c, mul(dd, -step / 2)), add(c, mul(dd, step / 2))], Math.max(1.2, w * 0.16), pat, { op: 0.8, straight: true });
        else if (o.motif === 'bars') f.flat([add(add(c, mul(dd, -hl * 0.35)), mul(nn, -hw)), add(add(c, mul(dd, -hl * 0.35)), mul(nn, hw)), add(add(c, mul(dd, hl * 0.35)), mul(nn, hw)), add(add(c, mul(dd, hl * 0.35)), mul(nn, -hw))].map(q => [...q, 1]), pat, { op: 0.8 }); }
      carry = (carry - L) % step; if (carry < 0) carry += step;
    }
    f.line(off(w * 0.4), 1, pat, { op: 0.75 }); f.line(off(-w * 0.4), 1, pat, { op: 0.75 });
  });
  return d;
}
// a fringe hanging from a line of points
function fringe(f, pts, len, col, o = {}) {
  for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], n = Math.max(1, Math.round(E.len(sub(b, a)) / (o.gap ?? 3.2)));
    for (let k = 0; k < n; k++) { const p = lerp(a, b, k / n), l = len * (0.8 + f.r() * 0.35); f.line([p, add(p, [(f.r() - 0.5) * 2, l])], 1.2, col, { op: 0.9 }); } }
}
// a small ex-voto pinned to a lining: a wax or lead offering (heart, hand, leg, swaddled child) on a thread from a pin
function votive(f, c, kind, s = 1) {
  const wax = '#e6d8b8', waxD = '#a8966e', lead = '#9a9ea2', leadD = '#55595e', top = add(c, [0, -11 * s]);
  f.line([add(top, [-2, -2]), add(top, [2, 2])], 1.2, '#3a3430'); // the pin
  f.line([top, add(c, [0, -6 * s])], 0.8, '#3a3430', { op: 0.8 });
  const L = (pts, m) => f.part(pts.map(q => add(c, mul(q, s))), { fill: m ? lead : wax, shadow: m ? leadD : waxD, shade: 0.4, inkW: 0.9, inkHeavy: 1.1, cast: false, hatch: false, grime: false });
  if (kind === 'heart') L([[0, -2], [-3, -6], [-6, -5], [-6, 0], [0, 7, 1], [6, 0], [6, -5], [3, -6]], true);
  if (kind === 'hand') { L([[-4, -6], [4, -6], [5, 2], [3, 7], [-3, 7], [-5, 2]]); for (const x of [-3.5, -1.2, 1.2, 3.5]) L([[x - 1, -6], [x + 1, -6], [x + 0.9, -11 + Math.abs(x) * 0.6], [x - 0.9, -11 + Math.abs(x) * 0.6]]); }
  if (kind === 'leg') L([[-2.5, -7], [2.5, -7], [2, 4], [6, 6], [6, 8], [-3, 8], [-3, 3]]);
  if (kind === 'child') { L([[-3, -2.5], [3, -2.5], [3.4, 4], [1.6, 9], [-1.6, 9], [-3.4, 4]], true); L(ell([0, -6], 2.8, 2.8, 0, 10), true);
    for (const [a, b] of [[[-3, -1], [3, 3]], [[3, -1], [-3, 3]], [[-3, 3.5], [3, 7.5]], [[3, 3.5], [-3, 7.5]]]) f.line([add(c, mul(a, s)), add(c, mul(b, s))], 0.8 * s, leadD, { op: 0.9 }); }
}

// ---------------------------------------------------------------- HEARTH: the Mantle of Mercy
// 3D: a great cope of natural black-brown fleece hung from the shoulders, lined with oatmeal wool, its hood drawn up.
// Its front edges carry broad tablet-woven orphreys from the morse (at the breastbone) out along the upper arms to the
// forearms, which hold the cope open the way the Virgins and saints of Mercy spread their mantles; from each forearm
// the cope falls to the ground, so below the arms we look into it: the lining faces us, the orphrey runs down its outer
// edge, and the dark outside shows only where the cloth turns away at the silhouette. Pinned to the lining, small wax and
// lead ex-votos (a heart, a hand, a leg, a swaddled child), the offerings of those it shelters. The hood stands a finger
// off the skull, peaks at the back where its gores meet, its rim turned back to show the lining round the face; it
// spreads into a short shoulder cape over the cope, parted at the throat so the void seal shows. Under the cope, a linen
// alb with a woven apparel at its hem, the stole's two fringed ends hanging straight, held by the girdle.
const CP = '#54483c', CP_L = '#6e6050', CP_D = '#2e2620', LIN = '#b8ab8c', LIN_D = '#7e7258';
// the hood's outline from the brow over the crown, the gore point at the back of the crown, and down the back, its drag
// folds notching the outline (head-local units)
const HOOD_OUT = [[0.34, -0.62], [0.26, -0.68], [0.1, -0.71], [-0.1, -0.72], [-0.3, -0.71], [-0.48, -0.7, 1], [-0.57, -0.57], [-0.61, -0.38], [-0.59, -0.29], [-0.63, -0.19], [-0.63, 0.04], [-0.61, 0.13], [-0.65, 0.23], [-0.63, 0.4], [-0.6, 0.5]];
DESIGNS.hearth = {
  robe: C.alb, scapular: false, cowl: false, hoodBack: false, sleeve: 'none', voidSeal: false, badgeAt: [300, 398], nimbusR: 96,
  back({ f }) { // the cope's back, between the curtains at the hem
    f.bone('torso');
    f.part([[226, 330], [370, 330], [420, 600], [446, 792, 1], [150, 792, 1], [176, 600]], { fill: CP_D, shade: 0.2, inkW: 1.2, cast: false, tex: T(f, 'weave'), texOp: 0.4, grime: false });
  },
  body({ f }) { // the stole's two ends, held by the girdle; the alb's woven apparel at the hem
    f.bone('skirt');
    for (const x of [284, 314]) {
      const pts = [[x, 360], [x - 1, 460], [x - 2, 560], [x - 3, 650]];
      wovenBand(f, pts, 10, { base: '#6a5c4a', pat: '#cdbf9e', step: 9, motif: 'bars' });
      f.part([[x - 8, 648, 1], [x + 2, 648, 1], [x + 2.5, 656, 1], [x - 8.5, 656, 1]], { fill: '#4a3e32', inkW: 1, inkHeavy: 1.2, cast: false, hatch: false, grime: false });
      fringe(f, [[x - 8.5, 656], [x + 2.5, 656]], 12, '#5a4c3c', { gap: 2.4 });
    }
    f.bone('torso');
    { const a = [270, 452], b = [326, 452]; f.part([[a[0], a[1] - 3.5, 1], [b[0], b[1] - 3.5, 1], [b[0], b[1] + 3.5, 1], [a[0], a[1] + 3.5, 1]], { fill: P.cord, shade: 0.4, inkW: 1.1, inkHeavy: 1.4, cast: true, tex: T(f, 'hatch'), texOp: 0.35 }); } // the girdle over them
    f.bone('skirt');
  },
  // the hood, in two passes. Before the head: its whole outline in the outside cloth, the opening's shadowed inside, and
  // the far rim (seen past the face) rolled with lining. After the cope (over its shoulders): the near shell with the
  // peak where the gores meet, the seams and drag folds, the sagging nape and the shoulder cape, the near rim.
  // the hood, in two passes. Before the head: its whole outline in the outside cloth, the opening's shadowed inside, and
  // the far rim (seen past the face). After the cope (over its shoulders): the near shell, about a finger off the skull,
  // with the gore point at the back of the crown, the seam over the top, a slack fold over the brow, drag folds breaking
  // the back outline, the nape bunching into the shoulder cape, and the near rim turned back, its two edges overlapping
  // under the chin.
  underHead({ f, hd }) {
    f.bone('head');
    f.part(hd(HOOD_OUT.concat([[-0.7, 0.7], [-0.5, 0.96], [0.0, 1.0], [0.3, 0.9], [0.44, 0.72], [0.54, 0.46], [0.6, 0.14], [0.6, -0.2], [0.52, -0.5]])), { fill: CP, shadow: CP_D, shade: 0.4, inkW: 1.5, inkHeavy: 2.6, cast: true, tex: T(f, 'weave'), texOp: 0.45, grime: false, maxShade: 26 });
    f.part(hd([[0.32, -0.6], [0.47, -0.47], [0.53, -0.18], [0.52, 0.16], [0.45, 0.46], [0.34, 0.68], [0.18, 0.8], [0.04, 0.62], [-0.08, 0.2], [-0.1, -0.2], [0.02, -0.46], [0.18, -0.58]]), { fill: mix(LIN, '#1e1712', 0.72), shade: 0.2, inkW: 0, cast: false, tex: T(f, 'weave'), texOp: 0.3, grime: false });
    const far = hd([[0.33, -0.63], [0.5, -0.49], [0.575, -0.18], [0.565, 0.16], [0.5, 0.46], [0.39, 0.7]]);
    f.part(K.chain(far, [10, 9, 8, 7, 6, 6]), { fill: mix(LIN, '#3a3028', 0.35), shadow: LIN_D, shade: 0.35, inkW: 1.1, inkHeavy: 1.4, cast: false, tex: T(f, 'weave'), texOp: 0.3, grime: false });
    f.line(far.map(q => add(q, [-1.6, -1])), 1.1, mix(LIN, '#fff', 0.2), { op: 0.5 });
  },
  hood({ f, hd }) {
    f.bone('head');
    const rimIn = [[0.22, -0.6], [0.06, -0.5], [-0.05, -0.26], [-0.08, 0.06], [-0.03, 0.32], [0.06, 0.52], [0.2, 0.66], [0.38, 0.72]];
    const shell = [[0.34, -0.62], ...HOOD_OUT.slice(1), [-0.7, 0.66], [-0.86, 0.84], [-1.0, 1.02], [-1.08, 1.18], [-0.9, 1.22], [-0.7, 1.15], [-0.5, 1.26], [-0.28, 1.18], [-0.06, 1.25], [0.16, 1.18], [0.4, 1.24], [0.62, 1.16], [0.84, 1.14], [0.86, 1.0], [0.7, 0.86], [0.5, 0.76], ...rimIn.slice().reverse()];
    const d = f.part(hd(shell), { fill: CP, shadow: CP_D, shade: 0.42, inkW: 1.5, inkHeavy: 2.6, cast: true, tex: T(f, 'weave'), texOp: 0.45, grime: false, maxShade: 26 });
    clipDraw(f, d, () => {
      glow(f, hd([[-0.14, -0.6]])[0], 30, 12, '#fff4dc', 0.26); // the crown catching the light
      f.line(hd([[0.3, -0.64], [0.1, -0.68], [-0.12, -0.69], [-0.32, -0.68], [-0.48, -0.68]]), 1.3, CP_D, { op: 0.75 }); // the seam over the top
      f.line(hd([[-0.48, -0.68], [-0.56, -0.5], [-0.58, -0.2], [-0.58, 0.2], [-0.6, 0.46]]), 1.3, CP_D, { op: 0.75 }); // the back seam
      // soft planes: the slack over the brow lit, the hollow under it, the back of the hood turning away, the nape in shade
      f.flat(K.chain(hd([[0.24, -0.64], [0.06, -0.6], [-0.1, -0.52]]), [10, 12, 8]), CP_L, { op: 0.45 });
      f.flat(K.chain(hd([[0.22, -0.56], [0.06, -0.5], [-0.08, -0.42]]), [7, 9, 6]), CP_D, { op: 0.3 });
      f.flat(K.chain(hd([[-0.44, -0.56], [-0.5, -0.2], [-0.5, 0.2], [-0.52, 0.46]]), [10, 14, 14, 10]), CP_D, { op: 0.28 });
      f.flat(K.chain(hd([[-0.3, -0.5], [-0.34, -0.1], [-0.36, 0.3]]), [10, 14, 10]), CP_L, { op: 0.28 });
      glow(f, hd([[-0.6, 0.56]])[0], 16, 22, '#0e0a08', 0.45); // the nape
      // the cape: broad soft troughs where it breaks over the shoulder and the cope
      f.flat(K.chain(hd([[-0.66, 0.7], [-0.8, 0.9], [-0.92, 1.14]]), [8, 14, 16]), CP_D, { op: 0.35 });
      f.flat(K.chain(hd([[-0.38, 0.74], [-0.42, 0.96], [-0.48, 1.2]]), [6, 12, 14]), CP_D, { op: 0.3 });
      f.flat(K.chain(hd([[-0.54, 0.74], [-0.6, 0.96], [-0.68, 1.16]]), [6, 12, 14]), CP_L, { op: 0.3 });
      f.flat(K.chain(hd([[0.38, 0.86], [0.44, 1.04], [0.48, 1.2]]), [6, 10, 12]), CP_D, { op: 0.32 });
      glow(f, hd([[0.6, 1.0]])[0], 26, 16, '#0e0a08', 0.35);
    });
    // the rim turned back: a band of lining, broad at the brow and narrowing down the cheeks, its fleece edge dark, the near
    // edge crossing over the far one under the chin
    const rim = hd([[0.34, -0.62], ...rimIn]), ws = [17, 17, 14, 9, 6, 6, 6, 6, 6];
    f.flat(K.chain(rim.map(q => add(q, [3, 2])), ws), '#1a1210', { op: 0.2 });
    f.part(K.chain(rim, ws), { fill: LIN, shadow: LIN_D, shade: 0.35, inkW: 1.2, inkHeavy: 1.6, cast: false, tex: T(f, 'weave'), texOp: 0.3, grime: false });
    f.line(rim.map((q, k) => add(q, [-ws[k] * 0.32, -ws[k] * 0.2])), 1.4, '#efe6cc', { op: 0.55 });
    { const nrm = k => { const a = rim[Math.max(0, k - 1)], b = rim[Math.min(rim.length - 1, k + 1)], dd = norm(sub(b, a)); return [dd[1], -dd[0]]; };
      const out = rim.map((q, k) => add(q, mul(nrm(k), ws[k] / 2 + 0.6))); f.line(out, 2, CP_D, { op: 0.9 }); // the fleece edge
      for (let k = 0; k < out.length - 1; k++) for (const t of [0.3, 0.7]) { const p = lerp(out[k], out[k + 1], t), n = nrm(k); f.line([p, add(add(p, mul(n, 3.5)), [0, 1.5])], 1.6, CP_D, { op: 0.85 }); } // its locks
      // crimps: where the turned-back lining has to gather round the curve of the brow and the temple
      for (const k of [1, 2, 3]) { const p = lerp(rim[k], rim[k + 1], 0.5), n = nrm(k), w = (ws[k] + ws[k + 1]) / 2; f.line([add(p, mul(n, -w * 0.45)), add(add(p, mul(n, 0)), mul([n[1], -n[0]], 2.2)), add(p, mul(n, w * 0.45))], 1.2, LIN_D, { op: 0.85 }); f.line([add(add(p, mul(n, -w * 0.4)), [-1.2, -1]), add(add(p, mul(n, w * 0.3)), [-1.2, -1])], 0.8, '#efe6cc', { op: 0.6 }); } }
    thinEdge(f, hd([[-1.08, 1.18], [-0.9, 1.22], [-0.7, 1.15], [-0.5, 1.26], [-0.28, 1.18], [-0.06, 1.25], [0.16, 1.18], [0.4, 1.24], [0.62, 1.16], [0.84, 1.14]]), 3);
  },
  overArms({ f }) {
    f.bone('torso');
    const mir = pts => pts.map(q => q.length > 2 ? [596 - q[0], q[1], q[2]] : [596 - q[0], q[1]]);
    for (const far of [true, false]) {
      const M = p => far ? mir(p) : p, dk = far ? 0.32 : 0;
      // the whole curtain in the dark outside cloth: the turn at its outer edge, and the shoulder piece over the upper arm
      const curtain = [[200, 414], [188, 432], [176, 480], [158, 590], [134, 700], [112, 786, 1], [146, 794], [214, 790], [220, 700], [226, 600], [232, 500], [238, 456], [226, 450]];
      f.part(M(curtain), { fill: mix(CP, CP_D, dk), shadow: CP_D, shade: 0.35, inkW: 1.4, inkHeavy: 2.2, cast: true, tex: T(f, 'weave'), texOp: 0.45, grime: false, maxShade: 20 });
      // the lining, from the orphrey to where the cloth goes round behind the body; its folds fall from the forearm
      const lining = [[200, 446], [192, 484], [180, 590], [162, 700], [146, 786], [160, 792], [176, 784], [192, 793], [214, 788], [220, 700], [226, 600], [232, 500], [238, 458], [226, 452]];
      const dl = f.part(M(lining), { fill: mix(LIN, '#3a3028', dk), shadow: LIN_D, shade: 0.3, inkW: 1.1, inkHeavy: 1.4, cast: false, tex: T(f, 'weave'), texOp: 0.3, grime: false, maxShade: 14 });
      clipDraw(f, dl, () => {
        // drag folds pulled from where the forearm holds the cloth, fanning and widening toward the ground
        // folds fanning from the tented point under the wrist: diagonal at the top, opening out as they fall; each a soft
        // trough with its lit side, widening toward the hem
        const T0 = [202, 446];
        for (const [end, w, op] of [[[150, 786], 18, 0.42], [[178, 788], 20, 0.46], [[204, 790], 18, 0.4], [[222, 770], 14, 0.32]]) {
          const pts = M([T0, lerp(T0, end, 0.25).map((v, k) => k ? v : v + (end[0] - T0[0]) * 0.1), lerp(T0, end, 0.6), end]);
          f.flat(K.chain(pts, [2, w * 0.45, w * 0.8, w]), '#3a3028', { op: op * (far ? 1.4 : 1) });
          f.flat(K.chain(pts.map(q => add(q, [far ? 6 : -6, 0])), [1, w * 0.2, w * 0.35, w * 0.45]), '#d6cbb0', { op: far ? 0.12 : 0.35 }); }
        glow(f, M([[196, 520]])[0], 18, 60, '#fff4dc', far ? 0.06 : 0.2);
        glow(f, M([[224, 600]])[0], 14, 160, '#1a1410', 0.25); // where it turns round behind the body
      });
      // ex-votos pinned to the lining
      (far ? [[[388, 500], 'hand'], [[398, 596], 'heart']] : [[[218, 494], 'heart'], [[208, 566], 'child'], [[196, 650], 'leg']]).forEach(([c, k]) => votive(f, c, k, far ? 1.6 : 1.8));
      // the shoulder piece: outside cloth over the shoulder and upper arm, lying on the forearm
      // it lies over the forearm from the elbow to near the wrist, so the cloth, not the arm, shows there
      const shoulder = [[292, 300], [262, 296], [232, 306], [212, 334], [200, 372], [194, 402], [190, 422], [196, 440], [212, 448], [228, 454], [246, 438], [262, 404], [280, 372], [292, 352]];
      f.part(M(shoulder), { fill: mix(CP, CP_D, dk), shadow: CP_D, shade: 0.4, inkW: 1.4, inkHeavy: 2.2, cast: true, tex: T(f, 'weave'), texOp: 0.45, grime: false, maxShade: 24 });
      valley(f, M([[226, 322], [214, 360], [208, 402]]), 10, { op: 0.45, ridge: 1, ridgeCol: CP_L, ridgeOp: 0.8 });
      if (!far) glow(f, [222, 340], 16, 34, '#fff4dc', 0.16);
      // the orphrey: from the morse along the upper arm to the forearm, then down the outer edge to the hem
      wovenBand(f, M([[290, 354], [276, 372], [258, 400], [244, 428], [230, 448], [210, 446], [196, 450], [186, 480], [176, 560], [162, 660], [150, 740], [142, 784]]), 17, { base: far ? '#a89c80' : '#cdbf9e', pat: '#3e342a', step: 15, shade: 0.35 });
      // where the forearm carries it: the cloth pressed over the arm
      valley(f, M([[236, 432], [218, 424], [200, 418]]), 8, { op: 0.45, ridge: 1, ridgeCol: CP_L, ridgeOp: 0.8 }); // the fold where it lies over the forearm
      // (animation) the cloth lying on the forearm, with its orphrey, is drawn again on the forearm's bone, so it moves
      // with the arm; what stays on the torso is the drape hanging where the arm was
      f.bone(far ? 'forearm_f' : 'forearm_n');
      f.part(M([[238, 428], [214, 412], [196, 404], [188, 424], [194, 442], [212, 450], [230, 456], [244, 442]]), { fill: mix(CP, CP_D, dk), shadow: CP_D, shade: 0.4, inkW: 1.4, inkHeavy: 2.2, cast: true, tex: T(f, 'weave'), texOp: 0.45, grime: false, maxShade: 20 });
      valley(f, M([[236, 432], [218, 424], [200, 418]]), 8, { op: 0.45, ridge: 1, ridgeCol: CP_L, ridgeOp: 0.8 });
      wovenBand(f, M([[236, 450], [214, 448], [196, 450]]), 17, { base: far ? '#a89c80' : '#cdbf9e', pat: '#3e342a', step: 15, shade: 0.35 });
      f.bone('torso');
      if (false) { const t = M([[142, 788]])[0]; f.line([t, add(t, [0, 6])], 1.2, '#3e342a'); f.part([add(t, [-3, 5]), add(t, [3, 5]), add(t, [5, 16]), add(t, [-5, 16])], { fill: '#8a7c62', shade: 0.4, inkW: 0.9, inkHeavy: 1, cast: false, hatch: false, grime: false }); fringe(f, [add(t, [-5, 16]), add(t, [5, 16])], 5, '#5a4c3c', { gap: 1.6 }); }
    }
    // the alb's cuffs at the forearms, under the cope's edge, with their small woven apparels
    for (const [E0, W0, sh] of [[[226, 438], [172, 406], 0], [[370, 436], [426, 402], 0.3]]) {
      f.bone(E0[0] < 300 ? 'forearm_n' : 'forearm_f'); // (animation) the alb's sleeve moves with its forearm
      f.part(K.chain([lerp(E0, W0, 0.3), lerp(E0, W0, 0.45), lerp(E0, W0, 0.56)], [38, 34, 30]), { fill: mix(C.alb, C.albD, sh), shadow: C.albD, shade: 0.3, tex: T(f, 'weave'), texOp: 0.3, inkW: 1.2, inkHeavy: 1.8, cast: true, grime: false });
      f.line([lp(E0, W0, 0.4, -10), lp(E0, W0, 0.44, 4)], 1, INK, { op: 0.4 }); f.line([lp(E0, W0, 0.46, 8), lp(E0, W0, 0.5, -6)], 1, INK, { op: 0.35 }); // its folds
      wovenBand(f, [lerp(E0, W0, 0.52), lerp(E0, W0, 0.57)], 30, { base: '#cdbf9e', pat: '#4a3e32', step: 8, motif: 'bars' }); }
    f.bone('torso');
    // the morse: a gilt clasp in the shape of the abbey door, in a beaded arch, pinning the orphreys at the breastbone
    { const m = [298, 352], w = 17, h = 23, arch = (k) => [[m[0] - w * k, m[1] + h * k, 1], [m[0] - w * k, m[1] - h * 0.3 * k], [m[0] - w * 0.7 * k, m[1] - h * 0.82 * k], [m[0], m[1] - h * k], [m[0] + w * 0.7 * k, m[1] - h * 0.82 * k], [m[0] + w * k, m[1] - h * 0.3 * k], [m[0] + w * k, m[1] + h * k, 1]];
      f.part(arch(1), metal(GOLDD, { cast: true }));
      const ring = arch(0.88); for (let i = 0; i < ring.length - 1; i++) for (let t = 0; t < 1; t += 0.34) { const p = lerp(ring[i], ring[i + 1], t); f.part(ell(p, 2.2, 2.2, 0, 8), metal('#f2dc98', { inkW: 0.9, inkHeavy: 0 })); }
      const door = arch(0.66); f.part(door, metal('#a07a34', { shadow: '#5a421c' }));
      for (const x of [-6, 0, 6]) f.line([[m[0] + x, m[1] - h * 0.62 + Math.abs(x) * 0.6], [m[0] + x, m[1] + h * 0.7]], 0.9, GOLDD, { op: 0.9 });
      for (const y of [-6, 8]) { f.line([[m[0] - w * 0.68, m[1] + y], [m[0] + 3, m[1] + y]], 2.2, GOLDD); f.line([[m[0] - w * 0.68, m[1] + y - 1], [m[0] + 3, m[1] + y - 1]], 0.8, '#f2dc98', { op: 0.8 }); }
      f.line([[m[0] - w * 0.95, m[1] - h * 0.3], [m[0] - w * 0.6, m[1] - h * 0.82], [m[0], m[1] - h + 1.5]], 1.1, '#f6e4a8', { op: 0.85 }); }
    DESIGNS.hearth.hood(arguments[0]);
  },
};

// ---------------------------------------------------------------- MOUTH: the Exsultet deacon
// 3D: the amice is a linen square tied round the shoulders, its upper edge turned up round the neck and stiffened with a
// woven apparel that stands like a collar. The dalmatic is a wide tunic to the knee, slit at the sides and tied, with
// wide sleeves that end just past the elbow and hang open below the forearm, broad woven clavi from the shoulders to the
// hem, a woven hem band and a fringe. The maniple (the deacon's narrow band) hangs over the far (left) forearm. The roll's
// bulk is slung upright on the back on a sling that crosses the breast; the length being sung comes off its top, over the
// near shoulder, and down the front to the knee, where it curls on its weighted end. Each of its panels opens with a gilt
// initial in one course's ink, the lines of the chant ruled under it.
const DAL = '#c4b898', DAL_D = '#8e8268', CLAV = '#5e5446', CLAV_P = '#cdbf9e';
DESIGNS.mouth = {
  robe: C.alb, scapular: false, cowl: false, hoodBack: false, linenThroat: false, cuff: false, cordTails: false, voidSeal: false,
  back({ f }) { // the roll's bulk, slung upright on the back like a quiver, its top standing above the near shoulder
    f.bone('torso');
    const a = [214, 222], b = [300, 420], d = norm(sub(b, a)), nn = [-d[1], d[0]], r = 21, ang = Math.atan2(d[1], d[0]);
    f.part([[...add(a, mul(nn, r)), 1], [...add(b, mul(nn, r)), 1], [...add(b, mul(nn, -r)), 1], [...add(a, mul(nn, -r)), 1]], { fill: C.parch, shadow: C.parchD, shade: 0.4, inkW: 1.3, inkHeavy: 2, cast: true, tex: T(f, 'mottle'), texOp: 0.35, grime: false });
    f.line([add(add(a, mul(nn, -r * 0.45)), mul(d, 6)), add(add(a, mul(nn, -r * 0.45)), mul(d, 90))], 2, mix(C.parch, '#fff8e8', 0.5), { op: 0.6 });
    for (const t of [30, 70]) { const q = add(a, mul(d, t)); f.part([[...add(add(q, mul(nn, r + 1)), mul(d, -2)), 1], [...add(add(q, mul(nn, r + 1)), mul(d, 2)), 1], [...add(add(q, mul(nn, -r - 1)), mul(d, 2)), 1], [...add(add(q, mul(nn, -r - 1)), mul(d, -2)), 1]], { fill: '#5a4430', inkW: 0.8, inkHeavy: 0, cast: false, hatch: false }); }
    // the outer layer's edge, where the last turn ends: a ragged line along the roll
    f.line([0.08, 0.3, 0.5, 0.72, 0.92].map((t, k) => add(add(a, mul(d, 8 + t * 190)), mul(nn, r * (0.25 + 0.06 * Math.sin(k * 2.1))))), 1.1, C.parchD, { op: 0.85 });
    f.line([0.08, 0.3, 0.5, 0.72, 0.92].map((t, k) => add(add(a, mul(d, 8 + t * 190)), mul(nn, r * (0.25 + 0.06 * Math.sin(k * 2.1)) - 1.6))), 0.8, '#fff8e8', { op: 0.6 });
    // its end: the rolled layers as a spiral of fine lines, the centre light (no dark core)
    f.part(ell(a, r * 0.42, r, ang, 18), { fill: mix(C.parch, '#fff', 0.12), shadow: C.parchD, shade: 0.3, inkW: 1.1, inkHeavy: 1.2, cast: false, hatch: false });
    { const sp = []; for (let t = 0; t <= 1; t += 0.02) { const th = t * Math.PI * 2 * 3.2, rr = 1 - t * 0.85; sp.push(add(a, rot([Math.cos(th) * r * 0.42 * rr, Math.sin(th) * r * rr], ang))); } f.line(sp, 0.9, '#7a6646', { op: 0.85 }); }
    f.line([add(add(a, mul(d, 16)), mul(nn, -r)), add(add(a, mul(d, 22)), mul(nn, -r - 3)), add(add(a, mul(d, 30)), mul(nn, -r - 2))], 1.4, C.parchD, { op: 0.9 }); // the thin curled lip where the sheet leaves the roll
  },
  body({ f }) { // the dalmatic
    f.bone('torso');
    const dm = [[262, 288], [230, 298], [216, 322], [214, 380], [214, 460], [212, 560], [208, 642, 1], [250, 646], [298, 650], [346, 646], [388, 642, 1], [384, 560], [382, 460], [382, 380], [380, 322], [366, 298], [334, 288]];
    split(f, () => cloth(f, dm, DAL, { maxShade: 28 }), [['skirt', side([298, 470], [0, 1])], ['torso', side([298, 470], [0, -1])]]);
    f.bone('skirt');
    // the side slit, tied once with a cord, the robe showing below the tie
    f.flat([[210, 566], [218, 566], [220, 642], [208, 642]], P.wool); f.line([[214, 520], [216, 642]], 1.3, INK, { op: 0.7 });

    for (const [pts, w, op] of [[[[246, 470], [240, 560], [236, 640]], 11, 0.36], [[[300, 480], [300, 560], [300, 644]], 8, 0.24], [[[356, 470], [362, 560], [368, 640]], 12, 0.44], [[[372, 480], [378, 560], [380, 640]], 9, 0.38]]) valley(f, pts, w, { op, taper: 'down', ridge: 1.1 });
    for (const x of [258, 336]) wovenBand(f, [[x, 470], [x + (x < 300 ? -2 : 2), 560], [x + (x < 300 ? -3 : 3), 640]], 18, { base: CLAV, pat: CLAV_P, step: 16, motif: 'chevron' });
    wovenBand(f, [[222, 614], [260, 619], [298, 621], [340, 619], [380, 614]], 16, { base: CLAV, pat: CLAV_P, step: 15, motif: 'chevron' });
    fringe(f, [[210, 644], [250, 648], [298, 652], [346, 648], [388, 644]], 11, mix(CLAV, '#000', 0.15), { gap: 3 });
    wovenBand(f, [[210, 774], [228, 778], [248, 774], [268, 776], [286, 761], [300, 751], [318, 754], [336, 746], [354, 750], [372, 760], [390, 776]], 9, { base: '#8e8268', pat: '#3e342a', step: 9, motif: 'bars' }); // the alb's hem border
    f.bone('torso');
    pool(f, [250, 360], 26, 60, '#fff4dc', 0.2);
    valley(f, [[228, 330], [226, 400], [228, 456]], 9, { op: 0.36 }); valley(f, [[372, 330], [374, 400], [376, 456]], 10, { op: 0.42 });
    for (const x of [258, 336]) wovenBand(f, [[x, 298], [x, 380], [x, 470]], 18, { base: CLAV, pat: CLAV_P, step: 16, motif: 'chevron' });
    f.line([[230, 300], [262, 290], [298, 292], [334, 290], [366, 300]], 1.2, INK, { op: 0.5 }); // the shoulder seam under the collar
  },
  sleeve(X, sfx, S0, E0, W0) { // the dalmatic's wide sleeve: its opening round the forearm past the elbow, the slack of the
    // sleeve drooping below the arm from that opening, the woven band and fringe running along the opening's edge
    const f = X.f; f.bone('upperarm' + sfx);
    const mir = pts => sfx === '_n' ? pts : pts.map(q => q.length > 2 ? [596 - q[0], q[1], q[2]] : [596 - q[0], q[1]]);
    const shade = sfx === '_n' ? DAL : mix(DAL, DAL_D, 0.45);
    const sl = mir([[214, 302], [204, 348], [206, 392], [220, 416], [218, 440], [214, 470], [212, 500, 1], [232, 508], [250, 500, 1], [252, 458], [248, 410], [248, 360], [252, 320]]);
    cloth(f, sl, shade, { maxShade: 22 });
    valley(f, mir([[220, 330], [214, 376], [214, 408]]), 9, { op: 0.38, ridge: 1 });
    valley(f, mir([[234, 452], [230, 478], [226, 504]]), 9, { op: 0.45, ridge: 0.9 });
    valley(f, mir([[244, 456], [243, 480], [244, 500]]), 7, { op: 0.35, ridge: 0.9 });
    // the opening: the sleeve's shadowed inside between the forearm and the edge
    f.flat(mir([[220, 422], [226, 440], [224, 466], [220, 500], [216, 500], [218, 468], [220, 444]]), '#1e1a16', { op: 0.72 });
    // the edge itself, banded and fringed, from over the forearm down the drooping bell to its lowest point
    wovenBand(f, mir([[218, 414], [220, 438], [216, 466], [214, 500]]), 10, { base: CLAV, pat: CLAV_P, step: 8, motif: 'bars' });
    fringe(f, mir([[210, 504], [232, 510], [250, 503]]), 9, mix(CLAV, '#000', 0.15), { gap: 3 });
    f.bone('forearm' + sfx);
  },
  upperSleeve: DAL,
  chest({ f }) { // the amice: linen round the shoulders under the collar
    f.bone('torso');
    f.part([[250, 302], [258, 270], [284, 262], [312, 262], [338, 270], [348, 302], [326, 306], [298, 302], [272, 306]], { fill: C.alb, shadow: C.albD, shade: 0.4, inkW: 1.3, tex: T(f, 'weave'), texOp: 0.2, grime: false });
  },
  afterHead({ f }) {
    f.bone('torso');
    // the apparel standing round the throat: the back half seen over the nape, the front band woven
    wovenBand(f, [[262, 282], [284, 286], [306, 288], [328, 284], [344, 272]], 18, { base: CLAV, pat: CLAV_P, step: 12, cast: true, motif: 'chevron' });
    f.line([[264, 274], [300, 280], [342, 264]], 1.2, mix(CLAV, '#fff4dc', 0.4), { op: 0.6 });
    // its ties, knotted at the front under the collar
    f.line([[300, 296], [296, 312], [292, 326]], 1.4, '#e6dcc4'); f.line([[300, 296], [306, 314], [308, 330]], 1.4, '#e6dcc4');
    f.part(ell([300, 297], 3, 2.6, 0, 8), { fill: '#e6dcc4', inkW: 0.9, cast: false, hatch: false });
  },
  overArms({ f }) {
    f.bone('torso');
    // the roll's sling first, so the parchment lies over it: from the roll over the near shoulder, across the breast,
    // round the far hip to the roll's foot behind
    const sling = [[236, 296], [284, 350], [334, 408], [370, 456], [382, 472]];
    f.part(K.chain(sling, [7, 7, 7, 7, 6]), { fill: '#5a4430', shadow: '#2e2218', shade: 0.35, inkW: 1.1, inkHeavy: 1.6, cast: true, hatch: false, grime: false });
    f.line(sling.slice(0, 4).map(q => add(q, [-1.4, -2])), 0.9, '#9a7a58', { op: 0.55 });
    { const bc = [342, 418], ang = Math.atan2(48, 36); const B4 = [[-6, -6], [6, -6], [6, 6], [-6, 6]].map(q => add(bc, rot(q, ang))); f.line([...B4, B4[0]], 1.8, INK); f.line([...B4, B4[0]], 1.1, C.brass); f.line([add(bc, rot([0, -6], ang)), add(bc, rot([0, 6], ang))], 1.2, C.brassD); } // a brass buckle
    // the sung length: the roll's loose outer layer peeling off the bulk's side, arching over the near shoulder by the
    // neck (its back, unwritten, seen there), then down the middle of the breast between the clavi
    f.flat(K.chain([[240, 300], [256, 302], [268, 306]], [8, 10, 8]), '#120c08', { op: 0.4 }); // the shadow under the arch over the shoulder
    const path = [[236, 240], [242, 252], [250, 268], [258, 282], [266, 298], [274, 320], [280, 344], [286, 374], [290, 410], [294, 450], [296, 490], [298, 530], [298, 570], [298, 610], [298, 656]];
    const ws = [6, 14, 20, 25, 28, 30, 31, 30, 32, 31, 30, 32, 31, 30, 31];
    const cockle = path.map((q, k) => add(q, [Math.sin(k * 1.7) * 1.2, 0]));
    f.flat(K.chain(cockle.map(q => add(q, [6, 4])), ws), '#1a1210', { op: 0.28 });
    const d = f.part(K.chain(cockle, ws), { fill: C.parch, shadow: C.parchD, shade: 0.3, inkW: 1.2, inkHeavy: 1.6, cast: false, tex: T(f, 'mottle'), texOp: 0.3, grime: false, k: 0.8 });
    clipDraw(f, d, () => {
      // above the bend we see the sheet's unwritten back, darker; the bend itself rounds softly over the shoulder
      clipDraw(f, 'M200,200 L320,200 L320,288 L200,300 Z', () => f.flat(K.chain(cockle, ws), C.parchD, { op: 0.45 }));
      glow(f, [262, 296], 14, 8, '#fff8e8', 0.45);
      // the roll's own initials, painted large in the course inks on gilt grounds, their ends knotted into interlace: the
      // great E of Exsultet, V of Vere dignum, H of Haec nox est, S, I and F of the later verses; under each, the chant in
      // dark-brown script with its neumes above the words
      const glyph = {
        E: [[[10, 1], [4, 2], [1, 7], [4, 12], [10, 13]], [[2, 7], [8, 7]]],
        V: [[[1, 1], [5.5, 13], [10, 1]]],
        H: [[[2, 1], [2, 13]], [[9, 5], [9, 13]], [[2, 7], [9, 6]], [[2, 1], [6, 3]]],
        S: [[[9, 2], [4, 1.5], [2, 4.5], [6, 7], [9, 9.5], [7, 12.5], [2, 12]]],
        I: [[[5.5, 1], [5.5, 13]], [[3, 1], [8, 1]], [[3, 13], [8, 13]]],
        F: [[[3, 1], [3, 13]], [[3, 1.5], [10, 1.5]], [[3, 7], [8, 7]]],
      };
      const brown = '#4a3020';
      'EVHSIF'.split('').forEach((ch, i) => {
        const great = i === 0, y0 = 322 + i * 54, cx = path.reduce((acc, q) => Math.abs(q[1] - (y0 + 12)) < Math.abs(acc[1] - (y0 + 12)) ? q : acc)[0];
        const sc = great ? 1.95 : 1.2, fw = great ? 26 : 17, x0 = cx - fw / 2, at = q => [x0 + (fw - 11 * sc) / 2 + q[0] * sc, y0 + 2 + q[1] * sc - (great ? 3 : 0)];
        // the gilt field: a square of gold leaf behind the letter, the letter laid over it
        f.part([[x0, y0 - 1, 1], [x0 + fw, y0 - 1, 1], [x0 + fw, y0 + fw - 3, 1], [x0, y0 + fw - 3, 1]], metal(GOLD, { inkW: 0.7, inkHeavy: 0, shade: 0.2 }));
        for (const st of glyph[ch]) { f.line(st.map(at), great ? 5 : 3.6, INK, { op: 0.8 }); f.line(st.map(at), great ? 3.6 : 2.4, INK6[i]); f.line(st.map(q => add(at(q), [-0.8, -0.8])), 0.7, '#ffffff', { op: 0.35 }); }
        // interlace knots at the letter's first and last ends: a small looped stroke in the ink, white-edged
        if (great) for (const e of [glyph[ch][0][0], glyph[ch][0][glyph[ch][0].length - 1]]) { const p0 = at(e); f.line([p0, add(p0, [3, -2.5]), add(p0, [5, 0.5]), add(p0, [2, 3])], 1.2, INK6[i], { op: 0.9 }); }
        // the chant: four lines of script under the initial, each with its neumes above it
        for (let k = 0; k < 4; k++) { const yy = y0 + (great ? 31 : 22) + k * 6, xa = cx - 13, xb = cx + 13;
          for (let x = xa; x < xb; x += 1.9) { if ((x - xa) % 10 > 8) continue; f.line([[x, yy - 1.6], [x + 0.3, yy + 1.4]], 0.9, brown, { op: 0.95 }); }
          for (let x = xa + 2; x < xb - 2; x += 5 + (k % 2)) f.line([[x, yy - 3.8], [x + 1.6, yy - 4.8 + ((x * 7) % 3) * 0.5]], 0.9, brown, { op: 0.85 }); }
      });
      for (let k = 2; k < cockle.length - 1; k += 2) f.line([add(cockle[k], [-ws[k] / 2, 0]), add(cockle[k], [ws[k] / 2, 1.5])], 1.4, C.parchD, { op: 0.22 }); // cockling across the skin
      glow(f, [284, 390], 12, 90, '#fff4dc', 0.22);
      f.line([[300, 300], [306, 410], [312, 520], [312, 640]], 1.2, C.parchD, { op: 0.55 });
    });
    // its end wound round the weighted stick: a short roll of parchment on the rod, the rod's turned ends standing out
    for (const [x, sg] of [[278, -1], [318, 1]]) { f.part([[x, 664], [x + sg * 5, 663], [x + sg * 7, 660], [x + sg * 10, 664], [x + sg * 10, 670], [x + sg * 7, 674], [x + sg * 5, 671], [x, 670]], { fill: C.wood, shadow: C.woodD, shade: 0.4, inkW: 1, inkHeavy: 1.2, cast: true, grime: false }); } // the stick's turned finials
    // the sheet rolls straight on under itself into the curl round the stick: the same sheet, its back showing on the turn
    f.part([[283, 646], [313, 646], [315, 656], [318, 666], [316, 676], [298, 680], [282, 676], [280, 664], [281, 654]], { fill: mix(C.parch, C.parchD, 0.3), shadow: C.parchD, shade: 0.4, inkW: 1.2, inkHeavy: 1.6, cast: true, grime: false });
    f.line([[283, 652], [313, 652]], 1.2, C.parchD, { op: 0.9 });
    for (const y of [662, 670]) f.line([[282, y], [316, y + 0.5]], 0.7, C.parchD, { op: 0.75 });
    f.line([[284, 657], [312, 657]], 1, '#fff8e8', { op: 0.55 });
    // the maniple over the far (left) forearm, near the elbow: a narrow woven band hanging both sides, fringed
    f.bone('forearm_f');
    const mp = lerp([370, 436], [426, 402], 0.34);
    for (const [dx, len, col] of [[7, 70, mix(CLAV, '#000', 0.25)], [-6, 64, CLAV]]) { const top = add(mp, [dx, -6]), bot = add(top, [dx * 0.3, len]);
      wovenBand(f, [top, lerp(top, bot, 0.5), bot], 11, { base: col, pat: CLAV_P, step: 8, motif: 'bars' }); fringe(f, [add(bot, [-5.5, 0]), add(bot, [5.5, 0])], 8, mix(CLAV, '#000', 0.2), { gap: 2.2 }); }
    f.part(K.chain([add(mp, [-9, -4]), add(mp, [9, -8])], [12, 12]), { fill: CLAV, shadow: '#2e2820', shade: 0.35, inkW: 1, inkHeavy: 1.3, cast: true, tex: T(f, 'weave'), texOp: 0.4, grime: false }); // where it lies over the arm
  },
};

// ---------------------------------------------------------------- WHOLE: the Weigher
// 3D: the crown is a gilt band round the head just above the brow, its six points standing round it; the three facing
// us are drawn over the head, the three behind rise over the skull. The balance beam lies across the back of the
// shoulders behind the neck like a yoke, its ends past the shoulders; from each end three chains run down to a pan held
// level at hip height, outside the hands. Each pan holds three course stones.
// Dress after the painted saints of the icons (the Vessel as a living icon): a long tunic of pale undyed wool with a
// woven clavus from the near shoulder, narrow sleeves cuffed below the elbow so the inks show on the forearms; over it a
// great mantle of natural brown fleece wrapped the old way: its end over the far shoulder (hanging down the back), across
// the breast under the near arm in a rolled upper edge, round the hips to the shins, its hem running up from the near
// knee to the far side, woven-bordered. Its folds swag diagonally from the far shoulder, against the base's verticals.
const TUN = '#cfc4a6', TUN_D = '#9a8f74', MAN = '#857560', MAN_L = '#a08e74', MAN_D = '#4e4234';
DESIGNS.whole = {
  robe: TUN, scapular: false, cowl: false, hoodBack: false, cordTails: false, upperSleeve: TUN,
  back({ f }) {
    f.bone('torso');
    // the mantle's end, hung over the far shoulder down the back, seen past the far side of the body
    f.part([[372, 292], [398, 304], [414, 380], [424, 500], [430, 620], [426, 690], [416, 724, 1], [392, 730, 1], [394, 600], [390, 460], [384, 330]], { fill: mix(MAN, MAN_D, 0.45), shadow: MAN_D, shade: 0.35, inkW: 1.3, inkHeavy: 2, cast: true, tex: T(f, 'weave'), texOp: 0.45, grime: false, maxShade: 16 });
    valley(f, [[402, 360], [412, 500], [414, 660]], 12, { op: 0.45, ridge: 1.4, ridgeCol: MAN_L, ridgeOp: 0.6 }); valley(f, [[396, 420], [402, 560], [404, 700]], 9, { op: 0.4, ridge: 1.2, ridgeCol: MAN_L, ridgeOp: 0.5 });
    wovenBand(f, [[394, 726], [416, 722]], 9, { base: '#8a7a60', pat: '#2e261e', step: 9, motif: 'bars' });
    { const t = [416, 724]; f.line([t, add(t, [1, 7])], 1.4, '#2e261e'); // a tassel weighting the corner: a knotted head, a skirt of thread
      f.part(ell(add(t, [1, 9]), 3.4, 3, 0, 10), { fill: '#7a6a52', shadow: '#3e342a', shade: 0.4, inkW: 0.9, inkHeavy: 1, cast: false, hatch: false, grime: false });
      f.part([add(t, [-3, 11]), add(t, [5, 11]), add(t, [8, 28]), add(t, [-6, 28])], { fill: '#6e604c', shadow: '#3e342a', shade: 0.4, inkW: 1, inkHeavy: 1.2, cast: true, hatch: false, grime: false });
      for (let k = 0; k < 6; k++) f.line([add(t, [-2 + k * 1.4, 13]), add(t, [-5 + k * 2.4, 28])], 0.7, '#3e342a', { op: 0.7 });
      f.line([add(t, [-3, 13]), add(t, [5, 13])], 1.4, '#2e261e'); }
    const L = [104, 298], R = [494, 292];
    for (const [end, cx, stones] of [[L, 112, [0, 2, 4]], [R, 486, [1, 3, 5]]]) {
      const pc = [cx, 566], rx = 34, ry = 8;
      for (const dx of [-rx + 2, 0, rx - 2]) { const b = add(pc, [dx, dx === 0 ? -ry + 1 : 0]), n = 22, ang = Math.atan2(b[1] - end[1], b[0] - end[0]);
        f.line([end, b], 2.4, INK, { op: dx === 0 ? 0.5 : 0.85 });
        const nl = Math.round(E.len(sub(b, end)) / 4.6);
        for (let i = 0; i < nl; i++) { const p = lerp(end, b, (i + 0.5) / nl), op = dx === 0 ? 0.6 : 1; if (i % 2) { f.line([add(p, rot([-3, 0], ang)), add(p, rot([3, 0], ang))], 2.2, INK, { op }); f.line([add(p, rot([-2.6, 0], ang)), add(p, rot([2.6, 0], ang))], 1.2, '#e8cc80', { op }); } else { ringLine(f, p, 3.2, 2, ang, 1.8, INK, { op }); ringLine(f, p, 3.2, 2, ang, 1, C.brass, { op }); } } }
      // the pan: a shallow brass dish seen a little from above, its stones above the rim; no dark centre
      f.part([add(pc, [-rx, 0]), add(pc, [-rx * 0.8, 10]), add(pc, [0, 16]), add(pc, [rx * 0.8, 10]), add(pc, [rx, 0])], metal(C.brass, { cast: true, shadow: C.brassD }));
      f.part(ell(pc, rx, ry, 0, 24), metal(mix(C.brass, '#f0dca0', 0.25), { shade: 0.3 }));
      stones.forEach((ci, k) => { const s = add(pc, [(k - 1) * 15, -2 - (k === 1 ? 3 : 0)]); f.part([add(s, [-6, 2]), add(s, [-5, -4]), add(s, [0, -7]), add(s, [5, -4]), add(s, [6, 2]), add(s, [0, 4])], { fill: mix(INK6[ci], '#fff', 0.18), shadow: mix(INK6[ci], '#000', 0.4), shade: 0.45, inkW: 1, inkHeavy: 1.3, cast: false, hatch: false }); f.flat(ell(add(s, [-2, -3]), 1.8, 1.1, -0.5, 6), '#fff', { op: 0.5 }); });
      f.line(ell(pc, rx - 2, ry - 2, 0, 20).slice(11, 19), 1.2, '#f6e2a6', { op: 0.7 });
    }
    // the beam: square iron, thicker at the middle, finials at its ends; it passes behind the neck
    const nn = [0, 1];
    // the pivot block at the beam's middle, which lies behind the nape, and the tongue standing up from it behind the skull
    // the pivot block and tongue at the beam's true middle (x 299), behind the neck, where the neck and skull hide them
    f.part([[[296, 230], 1], [[302, 230], 1], [[302, 276], 1], [[296, 276], 1]].map(q => [...q[0], 1]), metal('#5a5d62', { shadow: '#2a2c30', inkW: 1.1 }));
    f.part([[[286, 272], 1], [[312, 272], 1], [[312, 300], 1], [[286, 300], 1]].map(q => [...q[0], 1]), metal('#5a5d62', { shadow: '#2a2c30', cast: true }));
    f.part([[...add(L, [-4, -5]), 1], [299, 283], [...add(R, [4, -7]), 1], [...add(R, [4, 5]), 1], [299, 302], [...add(L, [-4, 7]), 1]], metal('#5a5d62', { shadow: '#2a2c30', cast: true, inkW: 1.3, inkHeavy: 2 }));
    f.line([add(L, [-2, -3]), [299, 285], add(R, [2, -5])], 1.2, '#d8dce0', { op: 0.85 }); // one hard highlight along its lit edge
    for (const e of [L, R]) f.part([[...add(e, [-7, -8]), 1], [...add(e, [7, -8]), 1], [...add(e, [7, 8]), 1], [...add(e, [-7, 8]), 1]], metal(C.brass, { shadow: C.brassD })); // brass end caps
    for (const e of [L, R]) { f.part(ell(e, 6, 7, 0, 12), metal(C.brass)); f.line([add(e, [0, 6]), add(e, [0, 10])], 1.6, C.brassD); }
  },
  body({ f }) {
    // the tunic's clavus from the near shoulder, seen above the mantle at the breast and below it at the shins
    f.bone('torso');
    wovenBand(f, [[272, 294], [268, 380], [264, 460]], 11, { base: '#6a5c48', pat: '#d8cdb0', step: 11, motif: 'stripe' });
    f.bone('skirt');
    wovenBand(f, [[264, 460], [260, 620], [256, 768]], 11, { base: '#6a5c48', pat: '#d8cdb0', step: 11, motif: 'stripe' });
    // the mantle wrapped round the body
    f.bone('torso');
    const HEM = [[398, 612, 1], [388, 626], [374, 624], [358, 650, 1], [344, 640], [326, 646], [304, 652], [286, 664, 1], [268, 654], [250, 660], [232, 656], [212, 664, 1]];
    const man = [[352, 296], [372, 290], [388, 302], [394, 332], [390, 382], [388, 432], [394, 480], [398, 530], [398, 576], ...HEM, [212, 610], [214, 560], [220, 516], [228, 486], [234, 470], [262, 440], [296, 398], [326, 354]];
    const dm = split(f, () => f.part(man, { fill: MAN, shadow: MAN_D, shade: 0.38, inkW: 1.5, inkHeavy: 2.4, cast: true, tex: T(f, 'weave'), texOp: 0.45, grime: false, maxShade: 26 }), [['skirt', side([298, 470], [0, 1])], ['torso', side([298, 470], [0, -1])]]);
    f.bone('skirt');
    // bold icon folds: a few broad troughs with wide lit ridges, radiating from the far shoulder and from the gather at the
    // near hip; the lit planes painted as broad bands between them
    const ridge = (pts, w, op) => { f.flat(K.chain(pts, pts.map((_, k) => w * Math.sin(Math.PI * (0.15 + 0.7 * k / (pts.length - 1))))), MAN_L, { op }); };
    ridge([[360, 320], [330, 390], [292, 440], [250, 476]], 16, 0.5);
    ridge([[384, 420], [350, 486], [310, 530], [262, 556]], 18, 0.42);
    ridge([[240, 530], [250, 590], [262, 640]], 14, 0.45);
    for (const [pts, w, op] of [
      [[[380, 350], [350, 420], [306, 470], [256, 506], [234, 516]], 18, 0.55],
      [[[390, 470], [360, 530], [318, 574], [276, 600]], 18, 0.52],
      [[[232, 500], [244, 566], [262, 620], [270, 650]], 14, 0.5],
      [[[388, 540], [372, 590], [358, 646]], 12, 0.5]]) valley(f, pts, w, { op, ridge: 2.4, ridgeCol: MAN_L, ridgeOp: 0.9 });
    glow(f, [262, 470], 36, 26, '#fff4dc', 0.2); glow(f, [380, 560], 22, 80, '#120c10', 0.28);
    // where a fold turns at the hem, the border's reverse shows
    for (const q of [[358, 650], [286, 664]]) f.part([[q[0] - 9, q[1] - 6], [q[0] + 3, q[1] - 8], [q[0] + 1, q[1] + 1], [q[0] - 7, q[1] + 2]], { fill: '#6e604c', shade: 0.3, inkW: 0.9, inkHeavy: 1, cast: false, hatch: false, grime: false });
    // the woven border along the hem
    wovenBand(f, HEM.map(q => add([q[0], q[1]], [0, -5])), 9, { base: '#8a7a60', pat: '#2e261e', step: 10, motif: 'bars' });
    f.bone('torso');
    // the rolled upper edge from the far shoulder under the near arm: a thick twist of cloth, lit along its top
    const roll = [[372, 292], [352, 304], [326, 352], [296, 396], [262, 436], [232, 466]];
    f.flat(K.chain(roll.map(q => add(q, [4, 5])), [16, 16, 16, 16, 16, 14]), '#1a1210', { op: 0.28 });
    f.part(K.chain(roll, [16, 18, 18, 17, 16, 14]), { fill: MAN_L, shadow: MAN_D, shade: 0.35, inkW: 1.3, inkHeavy: 2, cast: false, tex: T(f, 'weave'), texOp: 0.4, grime: false });
    f.flat(K.chain(roll.map(q => add(q, [2, 3])), [7, 8, 8, 8, 7, 6]), MAN_D, { op: 0.45 }); // its lower half turning away
    for (let i = 1; i < roll.length - 1; i += 2) { const m = lerp(roll[i], roll[i + 1], 0.5), dd = norm(sub(roll[i + 1], roll[i])), nn = [-dd[1], dd[0]]; f.line([add(add(m, mul(nn, 8)), mul(dd, -3)), add(m, mul(nn, -8))], 1.2, MAN_D, { op: 0.55 }); } // a few soft twists
    f.line(roll.map(q => add(q, [-2.5, -3.5])), 2.6, '#d8c8a8', { op: 0.55 }); f.line(roll.map(q => add(q, [-3, -4.2])), 1, '#f0e4c8', { op: 0.6 }); // its round highlight
    // where the mantle crosses the far shoulder: its fold over the shoulder's top
    valley(f, [[368, 300], [382, 330], [388, 370]], 10, { op: 0.45, ridge: 1.2, ridgeCol: MAN_L, ridgeOp: 0.85 });
  },
  upperArm(X, sfx, S0, E0) {
    const f = X.f, mir = pts => sfx === '_n' ? pts : pts.map(q => q.length > 2 ? [596 - q[0], q[1], q[2]] : [596 - q[0], q[1]]);
    const fill = sfx === '_n' ? TUN : mix(TUN, TUN_D, 0.4);
    const sh = mir([[246, 290], [228, 294], [212, 306], [203, 326], [205, 346], [212, 358], [207, 372], [204, 392], [208, 418], [214, 442], [226, 452], [240, 444], [246, 420], [248, 392], [250, 360], [252, 326]]);
    const d = f.part(sh, { fill, shadow: TUN_D, shade: 0.15, inkW: 1.4, inkHeavy: 2.2, cast: true, tex: T(f, 'weave'), texOp: 0.4, grime: false });
    clipDraw(f, d, () => {
      glow(f, mir([[218, 326]])[0], 12, 18, '#fff4dc', 0.4); // the lit cap of the shoulder
      for (const [w, op] of [[30, 0.18], [22, 0.22], [14, 0.28]]) f.flat(K.chain(mir([[252, 300], [251, 360], [249, 420], [240, 452]]), [w, w, w * 0.9, w * 0.6]), mix(TUN_D, '#3a3024', 0.3), { op }); // the turned-away third, graded into shade
      f.line(mir([[211, 372], [218, 370], [224, 374]]), 1, INK, { op: 0.4 }); // the step where the deltoid inserts
      f.line(mir([[232, 426], [226, 436], [222, 446]]), 1.2, INK, { op: 0.55 }); f.line(mir([[238, 430], [232, 444]]), 1, INK, { op: 0.4 }); // the crook's folds
    });
  },
  sleeve(X, sfx, S0, E0, W0) { // the tunic's narrow sleeve, cuffed with a woven band below the elbow
    const f = X.f; f.bone('forearm' + sfx);
    const shade = sfx === '_n' ? TUN : mix(TUN, TUN_D, 0.4);
    f.part(K.chain([lerp(E0, W0, -0.16), lerp(E0, W0, 0.14), lerp(E0, W0, 0.36)], [40, 36, 32]), { fill: shade, shadow: TUN_D, shade: 0.35, inkW: 1.3, inkHeavy: 2, cast: true, tex: T(f, 'weave'), texOp: 0.4, grime: false });
    f.line([lp(E0, W0, -0.04, 10), lp(E0, W0, 0.04, 2), lp(E0, W0, 0.1, -8)], 1.2, INK, { op: 0.5 }); // the crook's fold
    wovenBand(f, [lerp(E0, W0, 0.3), lerp(E0, W0, 0.37)], 33, { base: '#6a5c48', pat: '#d8cdb0', step: 8 });
  },
  afterHead({ f, hd }) { // the open crown: a gilt band at the brow, six points, a course stone at each point's foot
    f.bone('head');
    const c0 = [-0.07, -0.33], rx = 0.47, ry = 0.1, pts = []; // round the head above the ears, on the brow
    for (let i = 0; i <= 24; i++) { const t = Math.PI * i / 24; pts.push([c0[0] + Math.cos(t) * rx, c0[1] + Math.sin(t) * ry]); } // the front half of the band
    const band = hd([...pts.map(q => add(q, [0, -0.06])), ...pts.slice().reverse().map(q => add(q, [0, 0.03]))]);
    // the far points first (behind the band's top edge), then the band, then the near points
    // each point a short gilt leaf ending in a trefoil of three small balls (a crown, not horns: kept low)
    const point = (t, near) => { const base = [c0[0] + Math.cos(t) * rx, c0[1] + Math.sin(t) * ry - 0.06], h = near ? 0.15 : 0.13;
      const P3 = hd([add(base, [-0.07, 0.02]), add(base, [-0.025, -h * 0.55]), add(base, [0, -h]), add(base, [0.025, -h * 0.55]), add(base, [0.07, 0.02])]);
      f.part([[...P3[0], 1], P3[1], [...P3[2], 1], P3[3], [...P3[4], 1]], metal(near ? GOLD : GOLDD, { inkW: 1 }));
      const tip = P3[2], r = near ? 2.1 : 1.7;
      for (const o of [[-r * 1.3, r * 0.4], [r * 1.3, r * 0.4], [0, -r * 0.9]]) f.part(ell(add(tip, o), r, r, 0, 8), metal(near ? '#f2dc98' : GOLD, { inkW: 0.8, inkHeavy: 0 }));
      return base; };
    for (const t of [-Math.PI * 0.2, -Math.PI * 0.5, -Math.PI * 0.8]) point(t, false);
    f.part(band, metal(GOLD, { cast: true }));
    f.line(hd(pts.map(q => add(q, [0, -0.05]))), 0.9, '#f6e4a8', { op: 0.8 });
    [0.22, 0.5, 0.82].forEach((tt, k) => { const b = point(Math.PI * tt, true); const s = hd([add(b, [0, 0.045])])[0]; f.part(ell(s, 3.2, 3.6, 0, 10), { fill: mix(INK6[[0, 2, 4][k]], '#fff', 0.15), shadow: mix(INK6[[0, 2, 4][k]], '#000', 0.4), shade: 0.4, inkW: 0.9, inkHeavy: 1, cast: false, hatch: false }); f.flat(ell(add(s, [-1, -1.2]), 1, 0.7, 0, 6), '#fff', { op: 0.6 }); });
  },
};

const ORDER = ['hearth', 'mouth', 'whole'];
module.exports = {
  heroes: ORDER.map((k, i) => ({ key: 'vx_' + k, name: 'Vessel path: ' + k, tier: 'human', w: W, h: H_, flip: false, build: () => concept(k, 7100 + i) })),
  concept,
};
