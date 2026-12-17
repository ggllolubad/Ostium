// Vessel path CONCEPTS (Dec 16 2026, revision pass). The Vessel had no path figures; the bible names the paths Hearth,
// Mouth and Whole (bible/hero_vessel.md, mechanics in docs/design/gate2/calling_vessel.md). Two role ideas per path,
// side by side, so Cole can pick; the picks get polished through review.
// Same person in all six: the face, the close crop, the hieratic orans stance (the base battle rig, unchanged), the six
// inks in bands up the skin with their course stacks, the broken six-part nimbus, the lead badge and the rubric strip.
// Cloth stays undyed (cream, oatmeal, natural brown and black fleece, linen); gold only as gilt metal. Each concept
// changes at least two of headwear, body garment and back kit, and takes one role idea from history (about 1450-1550).
//   cope      Hearth as the Mantle of Mercy (the Schutzmantel saints and Virgins of Mercy, 14th-16th c.): a great undyed
//             cope with its hood drawn up, carried out over the open forearms so it hangs from them in two curtains, the
//             way the Mercy figures spread their mantles over the people beneath; fastened at the breast by a gilt morse
//             in the shape of the abbey door (the company's emblem); a pale linen alb beneath. Head, garment, back.
//   canon     Hearth as a canon in winter choir: the fur almuce (worn on the shoulders by canons for warmth, 13th-16th c.,
//             its front lappets and its edge of little tails), a soft square cap (the early biretta), a knee-length pleated
//             linen surplice with wide sleeves over the robe, and the altar hand-warmer (a pierced brass ball holding
//             coals, used by priests at Mass in cold churches) hung on a chain from the wrist. Head, garment, kit.
//   palmer    Mouth as a palmer of the shrines: the wide pilgrim hat with its front brim turned up and pinned with lead
//             badges, a short shoulder cape, six lead ampullae (the flasks of holy water and oil sold at shrines) strung
//             on a cord across the breast, each sealed with wax of one course, and the pilgrim's staff with its gourd
//             slung on the back. It drinks the courses as a pilgrim drinks from the ampulla. Head, garment, back.
//   deacon    Mouth as the deacon who sings the Exsultet from a roll (southern Italy, 10th-13th c.; the rite kept long
//             after): the linen amice turned up round the neck in a stiff apparelled collar, a fringed dalmatic with wide
//             short sleeves and dark clavi over the robe (the forearms bare, every ink band showing), and the long roll:
//             the rolled bulk slung on the back, the sung length over the shoulder and down the front, its panels in the
//             six inks. Garment, back (and the collar).
//   weigher   Whole as the Weigher: an open gilt crown of six points, each set with a stone of one course, and a beam
//             balance carried across the shoulders like a yoke, its two pans hung level, three course stones in each
//             (the Weighing: all six held even). The robe, scapular and cowl as the base. Head, back.
//   orrery    Whole as the doctor of the spheres: the round doctor's bonnet, a dark open scholar's gown with pendant
//             sleeves (the forearms through the slits, bare and inked), and an armillary sphere on a staff strapped to the
//             back above the far shoulder (the Orrery). The Prismatic was a scholar of the Six Courses. Head, garment, back.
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
  nimbus(f, NIM, 76, { w: 4.5, op: 0.6 });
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
  f.part(K.chain([add(SF, [-6, -10]), lerp(SF, EF, 0.5), EF], [46, 58, 64]), WL(f, { fill: D.upperSleeve || P.woolD }));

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
  const nk = vesselNeck(f, Nb, HC, H, hA, {});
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
    if (sfx === '_n') { bandedLimb(f, [add(S0, [0, -6]), E0], [36, 30], 5, [[E.len(sub(E0, S0)) - 40, 4]], SKL(f), { script: false }); f.part(K.chain([add(S0, [6, -10]), lerp(S0, E0, 0.5), E0], [46, 58, 64]), WL(f, { fill: D.upperSleeve || P.wool })); valley(f, [lp(S0, E0, 0.25, 6), lp(S0, E0, 0.6, 4), lp(S0, E0, 0.92, 10)], 8, { op: 0.36, ridge: 1.3 }); }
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

// ================================================================== the six designs
const DESIGNS = {};

// ---------------------------------------------------------------- HEARTH: the Mantle of Mercy
// 3D: the cope is a half-circle of heavy undyed wool hung from the shoulders, its hood drawn up over the head. The orans
// forearms (out to the sides at waist height, palms up and out) carry its two front edges out with them, so from each
// forearm the cope falls straight to the ground in a curtain, its lining turning toward us along the front edge; the alb
// shows between. The morse pins the two edges at the breast. The void seal is under the hood's throat and not seen.
const COPE = '#8a7e6a', COPE_L = '#6a604f', COPE_IN = '#5a5042';
DESIGNS.cope = {
  robe: C.alb, scapular: false, cowl: false, hoodBack: false, linenThroat: false, sleeve: 'none', voidSeal: false, cordTails: false,
  back({ f }) { // the cope's back, seen at the hem behind the alb between the two curtains
    f.bone('torso');
    cloth(f, [[226, 330], [370, 330], [420, 600], [446, 792, 1], [150, 792, 1], [176, 600]], COPE_IN, { maxShade: 18 });
  },
  underHead({ f, hd }) { // the hood's far wall and its shadowed lining, behind the face
    f.bone('head');
    f.part(hd([[0.24, -0.62], [0.46, -0.5], [0.56, -0.18], [0.54, 0.16], [0.46, 0.48], [0.28, 0.68], [0.1, 0.62], [0.16, 0.2], [0.14, -0.3]]), WL(f, { fill: COPE_IN, maxShade: 10 }));
    f.flat(hd([[0.2, -0.56], [0.4, -0.46], [0.46, -0.1], [0.42, 0.3], [0.3, 0.56], [0.12, 0.56], [0.1, 0]]), '#1e1612', { op: 0.55 });
  },
  afterHead({ f, hd }) { // the hood drawn up: a deep wool hood standing a finger's width off the skull, its rim rolled
    f.bone('head');
    const shell = [[0.3, -0.6], [0.12, -0.72], [-0.18, -0.76], [-0.46, -0.64], [-0.64, -0.36], [-0.7, 0.0], [-0.66, 0.36], [-0.6, 0.62], [-0.44, 0.8], [-0.1, 0.86], [0.12, 0.7], [0.04, 0.46], [-0.06, 0.22], [-0.09, -0.04], [-0.03, -0.3], [0.12, -0.5]];
    const d = f.part(hd(shell), WL(f, { fill: COPE, maxShade: 22 }));
    clipDraw(f, d, () => {
      glow(f, hd([[-0.3, -0.5]])[0], 40, 26, '#fff4dc', 0.25);
      valley(f, hd([[-0.48, -0.5], [-0.56, -0.1], [-0.54, 0.3], [-0.46, 0.66]]), 10, { op: 0.4 });
      valley(f, hd([[-0.2, -0.66], [-0.32, -0.3], [-0.3, 0.1], [-0.24, 0.5]]), 8, { op: 0.3, ridge: 1.3 });
    });
    // the rolled rim round the face, lit on top, its shadow on the cheek and brow
    const rim = hd([[0.32, -0.6], [0.12, -0.52], [-0.03, -0.3], [-0.09, -0.04], [-0.06, 0.22], [0.04, 0.46], [0.14, 0.68]]);
    f.flat(K.chain(rim.map(q => add(q, [4, 2])), [8, 8, 8, 8, 8, 8, 8]), '#1a1210', { op: 0.16 });
    f.part(K.chain(rim, [9, 10, 10, 10, 10, 10, 9]), WL(f, { fill: mix(COPE, '#fff', 0.12), maxShade: 8 }));
    f.line(rim.map(q => add(q, [-2, -2])), 1.6, mix(COPE, '#fff4dc', 0.5), { op: 0.55 });
  },
  overArms({ f }) {
    f.bone('torso');
    // near curtain: from the hood over the shoulder and upper arm, carried out on the forearm, falling to the ground
    const nearC = [[296, 296], [262, 292], [232, 304], [210, 336], [200, 380], [204, 420, 1], [190, 432], [170, 520], [152, 650], [140, 788, 1], [168, 792], [194, 786], [204, 700], [210, 600], [216, 520], [224, 452], [240, 430], [268, 396], [292, 360]];
    cloth(f, nearC, COPE, { maxShade: 30 });
    valley(f, [[176, 440], [170, 560], [160, 700], [156, 780]], 14, { op: 0.45, taper: 'down' });
    valley(f, [[200, 470], [194, 600], [186, 760]], 10, { op: 0.35, taper: 'down' });
    valley(f, [[222, 320], [212, 360], [206, 404]], 9, { op: 0.36 });
    // its lining turning toward us along the front edge, and the plain band (orphrey) of darker fleece on the edge
    f.part([[292, 360], [268, 396], [240, 430], [224, 452], [216, 520], [210, 600], [204, 700], [194, 786], [204, 788], [214, 700], [220, 600], [228, 520], [234, 458], [250, 438], [276, 404], [298, 368]], WL(f, { fill: COPE_L, maxShade: 8 }));
    f.stitches([[294, 366], [272, 400], [244, 434], [229, 456], [221, 520], [215, 600], [209, 700], [200, 784]], mix(COPE_L, '#fff', 0.35), 0.8);
    thinEdge(f, [[140, 788], [168, 792], [194, 786]], 4);
    // far curtain: the same on the far forearm, the cloth turning away into shade
    const farC = [[302, 296], [334, 292], [364, 302], [388, 330], [398, 380], [394, 418, 1], [408, 430], [426, 520], [442, 650], [456, 788, 1], [428, 792], [400, 786], [392, 700], [386, 600], [380, 520], [372, 452], [356, 430], [326, 396], [304, 360]];
    cloth(f, farC, mix(COPE, '#3a302a', 0.18), { maxShade: 30 });
    valley(f, [[420, 440], [426, 560], [436, 700], [440, 780]], 14, { op: 0.5, taper: 'down' });
    valley(f, [[396, 470], [402, 600], [410, 760]], 10, { op: 0.4, taper: 'down' });
    valley(f, [[376, 320], [388, 360], [394, 404]], 9, { op: 0.4 });
    f.part([[304, 360], [326, 396], [356, 430], [372, 452], [380, 520], [386, 600], [392, 700], [400, 786], [390, 788], [382, 700], [376, 600], [370, 520], [362, 458], [348, 438], [320, 404], [298, 368]], WL(f, { fill: COPE_L, maxShade: 8 }));
    f.stitches([[302, 366], [324, 400], [352, 434], [367, 456], [375, 520], [381, 600], [387, 700], [396, 784]], mix(COPE_L, '#fff', 0.35), 0.8);
    thinEdge(f, [[400, 786], [428, 792], [456, 788]], 4);
    // where the forearms carry it: the cloth gathered over each forearm in a soft roll
    for (const [a, b] of [[[226, 432], [204, 420]], [[370, 430], [394, 418]]]) { f.line([a, lerp(a, b, 0.5), b], 2, INK, { op: 0.6 }); f.line([add(a, [0, -3]), add(lerp(a, b, 0.5), [0, -4]), add(b, [0, -3])], 1.6, mix(COPE, '#fff4dc', 0.45), { op: 0.6 }); }
    // the alb's narrow cuffs at the wrists, under the curtain's edge
    for (const [E0, W0] of [[[226, 438], [172, 406]], [[370, 436], [426, 402]]]) f.part(K.chain([lerp(E0, W0, 0.34), lerp(E0, W0, 0.44)], [32, 30]), { fill: C.alb, shadow: C.albD, tex: T(f, 'weave'), texOp: 0.3, inkW: 1.1, grime: false });
    // the morse: a gilt clasp in the shape of the abbey door, pinning the two edges at the breast
    { const m = [298, 352], w = 15, h = 20, door = [[m[0] - w, m[1] + h, 1], [m[0] - w, m[1] - h * 0.3], [m[0] - w * 0.7, m[1] - h * 0.8], [m[0], m[1] - h], [m[0] + w * 0.7, m[1] - h * 0.8], [m[0] + w, m[1] - h * 0.3], [m[0] + w, m[1] + h, 1]];
      f.part([...door, [m[0] + w + 3, m[1] + h + 3, 1], [m[0] - w - 3, m[1] + h + 3, 1]], metal(GOLDD, { cast: true }));
      f.part(door, metal(GOLD));
      for (const x of [-7, 0, 7]) f.line([[m[0] + x, m[1] - h * 0.85 + Math.abs(x) * 0.5], [m[0] + x, m[1] + h - 1]], 0.9, GOLDD, { op: 0.9 });
      for (const y of [-4, 9]) { f.line([[m[0] - w + 2, m[1] + y], [m[0] + 4, m[1] + y]], 2.2, GOLDD); f.line([[m[0] - w + 2, m[1] + y - 1], [m[0] + 4, m[1] + y - 1]], 0.8, '#f2dc98', { op: 0.8 }); }
      f.line([[m[0] - w + 3, m[1] - h * 0.3], [m[0] - w * 0.6, m[1] - h * 0.78], [m[0], m[1] - h + 1.5]], 1, '#f6e4a8', { op: 0.85 }); }
  },
};

// ---------------------------------------------------------------- HEARTH: the canon in winter choir
// 3D: the almuce is a short fur cape round the shoulders, open at the breast, with two long lappets hanging down the
// front and a fringe of little tails on its edge; the soft square cap sits on the crown; the surplice is a full pleated
// linen overgarment to the knee with wide sleeves, over the robe; the hand-warmer hangs on a short chain looped over the
// far wrist, below the open hand.
const SURP = '#dcd4c0', SURP_D = '#a8a08a';
DESIGNS.canon = {
  scapular: false, cowl: false, hoodBack: false, cordTails: false,
  body({ f }) { // the surplice, knee length, fuller than the robe, fine vertical pleats
    f.bone('torso');
    const s = [[262, 288], [232, 300], [214, 330], [208, 400], [206, 470], [198, 560], [190, 630, 1], [222, 640], [260, 634], [298, 642], [336, 634], [372, 640], [408, 630, 1], [398, 560], [390, 470], [388, 400], [384, 330], [366, 300], [334, 288]];
    split(f, () => f.part(s, { fill: SURP, shadow: SURP_D, shade: 0.36, inkW: 1.4, tex: T(f, 'weave'), texOp: 0.18, grime: false, maxShade: 22 }), [['skirt', side([298, 470], [0, 1])], ['torso', side([298, 470], [0, -1])]]);
    f.bone('skirt');
    for (let i = 0; i < 11; i++) { const x0 = 222 + i * 15, x1 = 200 + i * 20; pleat(f, [[x0, 470], [lerp([x0, 470], [x1, 632], 0.5)[0] + (i % 2 ? 1.5 : -1.5), 552], [x1, 630]], SURP, { op: i > 7 ? 0.65 : 0.45 }); }
    pool(f, [372, 560], 24, 80, '#2a2018', 0.12);
    for (let i = 0; i < 12; i++) { const x = 194 + i * 18, y = 634 + (i % 2 ? 4 : -2); f.line([[x, y], [x + 9, y + 3], [x + 18, y + (i % 2 ? -2 : 4)]], 1, INK, { op: 0.6 }); } // the hem's soft breaks
    f.bone('torso');
    for (let i = 0; i < 7; i++) pleat(f, [[262 + i * 12, 300], [258 + i * 13, 380], [250 + i * 15, 470]], SURP, { op: 0.4 });
    // the yoke where the pleats are gathered under the almuce
    f.line([[236, 304], [298, 300], [360, 304]], 1, INK, { op: 0.5 });
  },
  sleeve(X, sfx, S0, E0, W0) { // the surplice's wide pleated sleeve: a linen bell, shorter and lighter than the robe's
    const f = X.f, M = sleeveBell(f, E0, W0, 0.3, 112, { hw: 30, lean: sfx === '_n' ? 4 : -4, inward: sfx === '_n' ? 1 : -1, width: 40, fill: sfx === '_n' ? SURP : mix(SURP, SURP_D, 0.35) });
    const inw = sfx === '_n' ? 1 : -1;
    for (let i = 0; i < 4; i++) pleat(f, [add(M, [inw * (4 + i * 9), 18]), add(M, [inw * (2 + i * 10), 70]), add(M, [inw * (i * 11), 104])], SURP, { op: 0.4, w: 1 });
  },
  upperSleeve: SURP,
  cuff: false,
  afterHead({ f, hd }) { // the soft square cap: four low ridges rising from a band that sits on the crown
    f.bone('head');
    const cap = [[0.24, -0.46], [0.2, -0.6], [0.08, -0.7], [-0.04, -0.84], [-0.14, -0.72], [-0.3, -0.78], [-0.4, -0.64], [-0.5, -0.58], [-0.5, -0.4], [-0.42, -0.34], [-0.1, -0.36]];
    const d = f.part(hd(cap.map((q, i) => i === 3 || i === 5 ? [...q, 1] : q)), { fill: C.black, shadow: '#1e1a16', shade: 0.4, inkW: 1.3, inkHeavy: 2.2, cast: true, tex: T(f, 'weave'), texOp: 0.35, grime: false });
    clipDraw(f, d, () => {
      f.line(hd([[-0.04, -0.84], [-0.06, -0.6], [-0.1, -0.4]]), 1.4, INK, { op: 0.7 }); // a ridge seam
      f.line(hd([[-0.14, -0.72], [-0.28, -0.56], [-0.36, -0.4]]), 1.2, INK, { op: 0.55 });
      f.line(hd([[-0.02, -0.82], [-0.03, -0.6], [-0.06, -0.42]]), 1.2, C.blackL, { op: 0.8 });
      f.line(hd([[0.2, -0.58], [0.0, -0.5], [-0.3, -0.5], [-0.46, -0.48]]), 2.4, '#14110e', { op: 0.5 });
    });
    f.part(hd([[-0.04, -0.86], [0.0, -0.94], [-0.07, -0.95], [-0.1, -0.86]]), { fill: C.black, inkW: 1, inkHeavy: 1.2, cast: false, hatch: false }); // the small tuft
    f.line(hd([[0.24, -0.46], [0.0, -0.37], [-0.42, -0.34]]), 1.6, '#14110e', { op: 0.8 });
    glow(f, hd([[0.18, -0.38]])[0], 22, 6, '#1a1210', 0.28); // its shadow on the brow
  },
  overArms({ f }) { // the almuce: a fur cape round the shoulders, open at the breast, its two long lappets down the front
    f.bone('torso');
    const capeN = [[290, 290], [262, 284], [232, 296], [210, 324], [202, 362], [204, 392], [228, 396], [254, 388], [276, 376], [286, 340]];
    const capeF = [[306, 290], [334, 284], [364, 296], [386, 324], [394, 362], [392, 392], [368, 396], [344, 388], [322, 376], [312, 340]];
    const back = [[262, 284], [298, 274], [334, 284], [330, 300], [298, 296], [266, 300]];
    fur(f, back, [0, 1], { n: 20, len: 10 });
    fur(f, capeF, [0.15, 1], { edge: [[392, 392], [368, 396], [344, 388], [322, 376]], fill: mix(C.furG, C.furD, 0.25) });
    fur(f, capeN, [-0.15, 1], { edge: [[204, 392], [228, 396], [254, 388], [276, 376]] });
    // the lappets: two long bands of fur hanging from the breast, ending in rounded tips
    fur(f, [[278, 344], [294, 340], [296, 420], [298, 520], [292, 548], [282, 552], [276, 520], [276, 420]], [0, 1], { n: 30, len: 14, edge: [[292, 548], [282, 552]] });
    fur(f, [[304, 340], [320, 344], [320, 420], [320, 520], [316, 552], [306, 548], [302, 520], [302, 420]], [0, 1], { n: 30, len: 14, edge: [[316, 552], [306, 548]], fill: mix(C.furG, C.furD, 0.2) });
    // the little tails hung along the cape's edge (the almuce's fringe): dark-tipped, each hung from a loop
    for (const p of [[214, 398], [236, 400], [258, 392], [338, 392], [360, 400], [384, 398]]) {
      f.line([p, add(p, [0, 4])], 1, INK, { op: 0.7 });
      f.part([add(p, [-2.6, 3]), add(p, [2.6, 3]), add(p, [2.2, 14]), add(p, [0, 24]), add(p, [-2.2, 14])], { fill: C.furT, shadow: C.furD, shade: 0.4, inkW: 0.9, inkHeavy: 1.2, cast: false, hatch: false });
      f.part([add(p, [-1.6, 16]), add(p, [1.6, 16]), add(p, [0, 25])], { fill: '#2a2420', inkW: 0, cast: false, hatch: false });
    }
  },
  front({ f, WF }) { // the altar hand-warmer: a pierced brass ball with a hinged bail, hung on a short chain from the far wrist
    f.bone('hand_f');
    const top = add(WF, [-4, 10]), c = [WF[0] + 6, WF[1] + 82], r = 13;
    // the chain looped round the wrist: over the wrist and round it, out of sight behind
    f.line([add(WF, [-12, 4]), add(WF, [-4, 14]), add(WF, [8, 12])], 1.6, C.brassD, { op: 0.9 });
    for (let i = 0; i < 9; i++) { const p = lerp(top, add(c, [0, -r - 6]), (i + 0.5) / 9); ringLine(f, p, 2.2, 3.4, 0.1 * (i % 2 ? 1 : -1), 1.1, i % 2 ? C.brassD : C.brass); }
    f.line([add(c, [-r * 0.7, -r * 0.6]), add(c, [0, -r - 8]), add(c, [r * 0.7, -r * 0.6])], 1.6, C.brassD); // the bail
    glow(f, c, r * 2, r * 2, '#e07a30', 0.12);
    f.part(ell(c, r, r, 0, 20), metal(C.brass, { cast: true }));
    f.line(ell(c, r, r * 0.3, 0, 18).slice(9, 19), 1.2, C.brassD); // the hinge line round its middle
    // piercings: small round holes in rows, warm from the coals inside
    for (const [u, v] of [[-0.5, -0.5], [0, -0.62], [0.45, -0.45], [-0.62, 0.05], [-0.15, 0.12], [0.3, 0.1], [0.66, 0.12], [-0.38, 0.55], [0.1, 0.6], [0.5, 0.5]]) f.flat(ell(add(c, [u * r, v * r]), 1.3, 1.3, 0, 6), '#e8904a', { op: 0.95 });
    f.line(ell(c, r * 0.8, r * 0.8, 0, 16).slice(9, 13), 1.4, '#f6e2a6', { op: 0.8 });
  },
};

// ---------------------------------------------------------------- MOUTH: the palmer of the shrines
// 3D: the hat sits square on the head, its brim at the brow, the front of the brim turned up against the crown and
// pinned; seen a little from below (the head is above the camera), so the brim's underside shows and shades the brow.
// The shoulder cape covers the shoulders to the elbows, closed at the throat. The ampulla cord goes over the near shoulder,
// across the breast to the far hip and round the back. The staff is slung on the back on a strap, top above the far
// shoulder, foot below the near hip; the gourd hangs from it on a thong.
const FELT = '#6e6250', FELT_D = '#4a4034', CAPE = '#8a7c66';
DESIGNS.palmer = {
  scapular: false, cowl: false,
  back({ f }) {
    f.bone('torso');
    const top = [408, 132], bot = [192, 636], d = norm(sub(bot, top)), nn = [-d[1], d[0]];
    f.part([[...add(top, mul(nn, 5)), 1], [...add(bot, mul(nn, 5.5)), 1], [...add(bot, mul(nn, -5.5)), 1], [...add(top, mul(nn, -5)), 1]], { fill: C.wood, shadow: C.woodD, shade: 0.45, inkW: 1.2, inkHeavy: 1.8, tex: T(f, 'wood'), texOp: 0.4, cast: true, grime: false });
    f.line([add(top, mul(nn, -2)), add(lerp(top, bot, 0.3), mul(nn, -2.5))], 1.2, mix(C.wood, '#fff', 0.4), { op: 0.6 });
    f.part(ell(add(top, mul(d, -6)), 9, 10, 0, 14), { fill: C.wood, shadow: C.woodD, shade: 0.45, inkW: 1.2, inkHeavy: 1.6, cast: false }); // the knob
    f.part([add(lerp(top, bot, 0.08), mul(nn, -5)), add(add(lerp(top, bot, 0.08), mul(nn, -16)), [0, 4]), add(add(lerp(top, bot, 0.12), mul(nn, -18)), [0, 0]), add(lerp(top, bot, 0.12), mul(nn, -5))], metal(C.lead)); // the hook
    // the gourd on its thong
    const t0 = add(lerp(top, bot, 0.1), mul(nn, 5)), g = add(t0, [16, 34]);
    f.line([t0, lerp(t0, g, 0.6), add(g, [0, -16])], 1.4, '#3a2c20');
    f.part([add(g, [-4, -20]), add(g, [4, -20]), add(g, [6, -10]), add(g, [12, 2]), add(g, [10, 14]), add(g, [0, 18]), add(g, [-10, 14]), add(g, [-12, 2]), add(g, [-6, -10])], { fill: '#b08a52', shadow: '#6a4e2a', shade: 0.45, inkW: 1.2, inkHeavy: 1.8, cast: true, tex: T(f, 'mottle'), texOp: 0.4, grime: false });
    f.line([add(g, [-6, -10]), add(g, [6, -10])], 1.6, '#3a2c20'); // its waist tied
    f.flat(ell(add(g, [-4, 2]), 3, 6, 0.3, 8), '#f0dcb0', { op: 0.45 });
    // the foot of the staff: an iron ferrule
    f.part([[...add(bot, mul(nn, 6)), 1], [...add(add(bot, mul(d, 16)), mul(nn, 5)), 1], [...add(add(bot, mul(d, 20)), mul(nn, 3)), 1], [...add(add(bot, mul(d, 20)), mul(nn, -3)), 1], [...add(add(bot, mul(d, 16)), mul(nn, -5)), 1], [...add(bot, mul(nn, -6)), 1]], metal(C.leadD));
  },
  afterHead({ f, hd }) {
    f.bone('head');
    // the brim's underside and the crown behind; then the turned-up front, pinned with badges
    const B0 = hd([[0.0, -0.4]])[0], rx = 80, ry = 15, a = -0.05;
    glow(f, hd([[0.16, -0.26]])[0], 36, 10, '#140e0a', 0.45); // the brim's shadow over the brow
    const crown = hd([[-0.42, -0.46], [-0.46, -0.66], [-0.36, -0.86], [-0.1, -0.94], [0.16, -0.88], [0.3, -0.7], [0.32, -0.48]]);
    f.part(crown, { fill: FELT, shadow: FELT_D, shade: 0.42, inkW: 1.3, inkHeavy: 2.2, cast: true, tex: T(f, 'mottle'), texOp: 0.55, grime: false });
    f.line(hd([[-0.42, -0.52], [-0.06, -0.48], [0.3, -0.52]]), 3, '#3a2c20', { op: 0.8 }); // the hat band, a plain cord
    const brim = ell(add(B0, [-10, 0]), rx, ry, a, 36);
    f.part(brim, { fill: mix(FELT, '#000', 0.12), shadow: FELT_D, shade: 0.5, inkW: 1.3, inkHeavy: 2.2, cast: true, tex: T(f, 'mottle'), texOp: 0.55, grime: false });
    f.flat(ell(add(B0, [-10, 3]), rx - 8, ry - 6, a, 30), '#1c1610', { op: 0.45 }); // the underside in shade
    // a lead scallop badge pinned to the front of the crown, a small door badge beside it
    { const sc = hd([[0.18, -0.66]])[0]; f.part([add(sc, [-8, 6]), add(sc, [-10, -2]), add(sc, [-6, -9]), add(sc, [0, -11]), add(sc, [6, -9]), add(sc, [10, -2]), add(sc, [8, 6]), add(sc, [3, 9]), add(sc, [-3, 9])], metal('#a4a8aa', { shadow: C.leadD, cast: true })); for (const x of [-6, -3, 0, 3, 6]) f.line([add(sc, [x * 0.4, 8]), add(sc, [x * 1.35, -8])], 0.8, C.leadD); f.part([add(sc, [-3, 8]), add(sc, [3, 8]), add(sc, [4, 12]), add(sc, [-4, 12])], metal('#a4a8aa')); }
    { const s2 = hd([[-0.06, -0.62]])[0]; f.part([[...add(s2, [-4, 6]), 1], add(s2, [-4, -2]), add(s2, [0, -6]), add(s2, [4, -2]), [...add(s2, [4, 6]), 1]], metal('#a4a8aa', { shadow: C.leadD })); f.line([add(s2, [0, -4]), add(s2, [0, 6])], 0.7, C.leadD); }
    // the chin cords from the brim down to a knot under the jaw
    const kn = hd([[0.06, 0.62]])[0];
    f.line([add(B0, [-46, 6]), lerp(add(B0, [-46, 6]), kn, 0.5), kn], 1.3, '#3a2c20');
    f.line([add(B0, [30, 8]), add(kn, [6, -12]), kn], 1.1, '#3a2c20', { op: 0.8 });
    f.part(ell(kn, 2.6, 2.2, 0, 8), { fill: '#3a2c20', inkW: 0.8, cast: false, hatch: false });
  },
  badgeAt: [312, 300],
  overArms({ f }) { // the shoulder cape, closed at the throat, to the elbows
    f.bone('torso');
    const cape = [[272, 282], [300, 278], [326, 282], [362, 294], [390, 320], [404, 372], [408, 446], [380, 456], [344, 462], [300, 466], [256, 462], [220, 456], [192, 446], [194, 372], [206, 322], [236, 294]];
    cloth(f, cape, CAPE, { maxShade: 30 });
    valley(f, [[226, 330], [212, 390], [206, 440]], 12, { op: 0.4 });
    valley(f, [[258, 360], [250, 410], [248, 452]], 9, { op: 0.32, ridge: 1.3 });
    valley(f, [[344, 352], [354, 410], [358, 456]], 10, { op: 0.4 });
    valley(f, [[378, 330], [392, 390], [396, 440]], 12, { op: 0.46 });
    pool(f, [240, 340], 28, 40, '#fff4dc', 0.2);
    f.line([[300, 280], [302, 330], [300, 380], [300, 462]], 1.6, INK, { op: 0.6 }); // where its front edges meet
    for (const y of [296, 326]) { f.part(ell([302, y], 3.4, 3, 0, 8), metal(C.lead)); }
    thinEdge(f, [[192, 446], [220, 456], [256, 462], [300, 466], [344, 462], [380, 456], [408, 446]], 3);
    if (false) // (the shell moved to the hat)
    { const s = [256, 330]; f.part([add(s, [-9, 6]), add(s, [-11, -3]), add(s, [-6, -10]), add(s, [0, -12]), add(s, [6, -10]), add(s, [11, -3]), add(s, [9, 6]), add(s, [3, 9]), add(s, [-3, 9])], metal('#d8ccb0', { shadow: '#8e8268' })); for (const x of [-6, -3, 0, 3, 6]) f.line([add(s, [x * 0.4, 8]), add(s, [x * 1.4, -9])], 0.8, '#7a6e58'); }
  },
  front({ f }) { // the ampulla cord: over the near shoulder (from behind), across the breast, to the far hip
    f.bone('torso');
    const cord = [[236, 300], [262, 346], [292, 392], [322, 434], [352, 470], [372, 488]];
    f.line(cord, 2.6, '#3a2c20'); f.line(cord.map(q => add(q, [-1, -1])), 0.9, '#8a7058', { op: 0.6 });
    f.line([[372, 488], [380, 494], [384, 486]], 2.4, '#3a2c20'); // round the hip, out of sight behind
    const fills = INK6;
    for (let i = 0; i < 6; i++) {
      const p = lerp(cord[0], cord[5], 0.12 + i * 0.15), q = add(p, [0, 8]), c = add(q, [0, 13]);
      f.line([p, q], 1.1, '#3a2c20');
      // a flat lead flask: a round body with a short neck and two small handles, sealed with coloured wax
      f.part([add(c, [-3, -11]), add(c, [3, -11]), add(c, [4, -6]), add(c, [9, -2]), add(c, [10, 4]), add(c, [7, 10]), add(c, [0, 12]), add(c, [-7, 10]), add(c, [-10, 4]), add(c, [-9, -2]), add(c, [-4, -6])], metal('#a2a6a8', { cast: true, shadow: '#5e6266' }));
      f.line([add(c, [-4, -6]), add(c, [-8, -9]), add(c, [-9, -4])], 1, C.leadD); f.line([add(c, [4, -6]), add(c, [8, -9]), add(c, [9, -4])], 1, C.leadD);
      f.part([add(c, [-3.2, -10]), add(c, [3.2, -10]), add(c, [3, -14]), add(c, [-3, -14])], { fill: mix(fills[i], '#000', 0.1), shade: 0.35, inkW: 0.9, inkHeavy: 1, cast: false, hatch: false }); // the wax seal
      f.line([add(c, [-5, 2]), add(c, [0, -2]), add(c, [5, 2])], 0.9, C.leadD, { op: 0.7 }); // a stamped shell, faint
      f.line([add(c, [-6, -1]), add(c, [-6, 6])], 1.2, '#e8eaec', { op: 0.6 });
    }
  },
};

// ---------------------------------------------------------------- MOUTH: the Exsultet deacon
// 3D: the amice is a linen square tied round the shoulders, its upper edge folded up round the neck, stiffened with a
// band of darker cloth (the apparel) that stands like a collar. The dalmatic is a wide tunic to the knee, slit at the
// sides, with wide sleeves ending at the elbow and two dark bands (clavi) from the shoulders to the hem, fringed. The roll's
// bulk is slung diagonally on the back on a strap; the length being sung comes off it over the near shoulder and hangs
// down the front to the knee, weighted with a turned stick.
const DAL = '#c4b898', DAL_D = '#8e8268', CLAV = '#5e5446';
DESIGNS.deacon = {
  scapular: false, cowl: false, hoodBack: false, linenThroat: false, sleeve: 'none', cuff: false, cordTails: false, voidSeal: false,
  back({ f }) { // the roll's bulk, slung upright on the back like a quiver, its top standing above the near shoulder
    f.bone('torso');
    const a = [214, 222], b = [300, 420], d = norm(sub(b, a)), nn = [-d[1], d[0]], r = 21, ang = Math.atan2(d[1], d[0]);
    // a plain cylinder of parchment: straight sides, square to its axis
    f.part([[...add(a, mul(nn, r)), 1], [...add(b, mul(nn, r)), 1], [...add(b, mul(nn, -r)), 1], [...add(a, mul(nn, -r)), 1]], { fill: C.parch, shadow: C.parchD, shade: 0.4, inkW: 1.3, inkHeavy: 2, cast: true, tex: T(f, 'mottle'), texOp: 0.35, grime: false });
    f.line([add(add(a, mul(nn, -r * 0.45)), mul(d, 6)), add(add(a, mul(nn, -r * 0.45)), mul(d, 90))], 2, mix(C.parch, '#fff8e8', 0.5), { op: 0.6 }); // the lit side of the roll
    for (const t of [30, 70]) { const q = add(a, mul(d, t)); f.part([[...add(add(q, mul(nn, r + 1)), mul(d, -2)), 1], [...add(add(q, mul(nn, r + 1)), mul(d, 2)), 1], [...add(add(q, mul(nn, -r - 1)), mul(d, 2)), 1], [...add(add(q, mul(nn, -r - 1)), mul(d, -2)), 1]], { fill: '#5a4430', inkW: 0.8, inkHeavy: 0, cast: false, hatch: false }); } // twine bindings
    // its top end: the cut face of the roll, the layers of parchment as a few open arcs (no centre spot, so no eye)
    f.part(ell(a, r * 0.42, r, ang, 18), { fill: mix(C.parch, '#fff', 0.12), shadow: C.parchD, shade: 0.3, inkW: 1.1, inkHeavy: 1.2, cast: false, hatch: false });
    for (const k of [0.75, 0.5]) f.line(ell(a, r * 0.42 * k, r * k, ang, 18).slice(3, 12), 0.7, C.parchD, { op: 0.7 });
  },
  body({ f }) { // the dalmatic: wide, square, to the knee, slit at the sides, fringed, two dark clavi
    f.bone('torso');
    const dm = [[262, 288], [230, 298], [214, 320], [212, 380], [212, 460], [210, 560], [208, 642, 1], [250, 646], [298, 648], [346, 646], [388, 642, 1], [386, 560], [384, 460], [384, 380], [382, 320], [366, 298], [334, 288]];
    split(f, () => cloth(f, dm, DAL, { maxShade: 28 }), [['skirt', side([298, 470], [0, 1])], ['torso', side([298, 470], [0, -1])]]);
    f.bone('skirt');
    // the side slit, the robe showing through it, and its folds
    f.flat([[210, 560], [216, 560], [218, 642], [208, 642]], P.wool); f.line([[214, 556], [216, 642]], 1.3, INK, { op: 0.7 });
    valley(f, [[252, 470], [246, 560], [244, 640]], 10, { op: 0.34, taper: 'down' }); valley(f, [[360, 470], [366, 560], [370, 640]], 12, { op: 0.42, taper: 'down' });
    for (const x of [262, 334]) { f.part([[x - 7, 300, 1], [x + 7, 300, 1], [x + 8, 640, 1], [x - 8, 640, 1]], { fill: CLAV, shadow: '#3a322a', shade: 0.35, inkW: 1, inkHeavy: 1.2, tex: T(f, 'weave'), texOp: 0.4, cast: false, grime: false }); f.stitches([[x - 4, 310], [x - 4, 636]], mix(CLAV, '#fff', 0.3), 0.7); }
    f.part([[210, 610, 1], [388, 610, 1], [388, 622, 1], [210, 622, 1]], { fill: CLAV, shadow: '#3a322a', shade: 0.3, inkW: 1, inkHeavy: 1.2, tex: T(f, 'weave'), texOp: 0.4, cast: false, grime: false }); // the hem band
    for (let x = 212; x < 388; x += 5) f.line([[x, 644], [x + 0.5, 654 + (x % 3)]], 1.3, mix(CLAV, '#000', 0.2), { op: 0.85 }); // the fringe
    f.bone('torso');
    pool(f, [250, 360], 26, 60, '#fff4dc', 0.2);
    valley(f, [[228, 330], [226, 400], [228, 456]], 9, { op: 0.36 }); valley(f, [[372, 330], [374, 400], [376, 456]], 10, { op: 0.42 });
    for (const x of [262, 334]) f.part([[x - 7, 296, 1], [x + 7, 296, 1], [x + 7, 470, 1], [x - 7, 470, 1]], { fill: CLAV, shadow: '#3a322a', shade: 0.35, inkW: 1, inkHeavy: 1.2, tex: T(f, 'weave'), texOp: 0.4, cast: false, grime: false });
  },
  sleeve(X, sfx, S0, E0, W0) { // the dalmatic's wide short sleeve: a wide tube over the upper arm ending below the elbow
    const f = X.f; f.bone('upperarm' + sfx);
    const ext = lerp(E0, W0, 0.08), d = norm(sub(E0, S0)), nn = [-d[1], d[0]];
    f.part([add(add(S0, [0, -8]), mul(nn, 30)), add(E0, mul(nn, 38)), add(ext, mul(nn, 40)), add(ext, mul(nn, -36)), add(E0, mul(nn, -34)), add(S0, mul(nn, -26))], WL(f, { fill: sfx === '_n' ? DAL : mix(DAL, DAL_D, 0.4), maxShade: 24 }));
    f.flat(ell(ext, 9, 38, Math.atan2(d[1], d[0]), 14), '#1e1a16', { op: 0.7 });
    thinEdge(f, [add(ext, mul(nn, 40)), ext, add(ext, mul(nn, -36))], 3);
    f.bone('forearm' + sfx);
  },
  upperSleeve: DAL,
  chest({ f }) { // the amice turned up into a standing collar round the neck, its apparel stiff and dark
    f.bone('torso');
    f.part([[252, 300], [260, 270], [284, 262], [312, 262], [338, 270], [346, 300], [326, 304], [298, 300], [272, 304]], { fill: C.alb, shadow: C.albD, shade: 0.4, inkW: 1.3, tex: T(f, 'weave'), texOp: 0.2, grime: false });
  },
  afterHead({ f }) {
    f.bone('torso');
    // the apparel: a stiff band standing round the throat, its front seen, its back seen over the nape
    f.part([[252, 286], [256, 258], [270, 248], [262, 266], [266, 288]], { fill: CLAV, shadow: '#2e2820', shade: 0.4, inkW: 1.2, inkHeavy: 1.8, tex: T(f, 'weave'), texOp: 0.4, cast: false, grime: false });
    f.part([[266, 290], [264, 270], [284, 274], [306, 276], [330, 272], [342, 260], [346, 286], [330, 296], [300, 298]], { fill: CLAV, shadow: '#2e2820', shade: 0.4, inkW: 1.3, inkHeavy: 2, tex: T(f, 'weave'), texOp: 0.4, cast: true, grime: false });
    f.stitches([[268, 284], [300, 290], [340, 282]], mix(CLAV, '#fff', 0.35), 0.8);
    f.line([[268, 274], [300, 280], [342, 266]], 1.2, mix(CLAV, '#fff4dc', 0.4), { op: 0.6 });
  },
  overArms({ f }) { // the sung length of the roll: over the near shoulder, down the front, panels in the six inks
    f.bone('torso');
    // it comes up the back from the roll, over the near shoulder (lying on its top), and down the front
    f.part([[224, 244], [236, 252], [244, 272], [256, 292], [258, 304], [244, 300], [232, 282], [222, 262]], { fill: mix(C.parch, '#000', 0.15), shadow: C.parchD, shade: 0.4, inkW: 1.1, inkHeavy: 1.4, cast: false, grime: false });
    const path = [[242, 296], [250, 330], [256, 380], [262, 440], [264, 520], [262, 600], [258, 660]], w = 30;
    const sh = K.chain(path, path.map(() => w));
    f.flat(K.chain(path.map(q => add(q, [6, 4])), path.map(() => w)), '#1a1210', { op: 0.28 });
    const d = f.part(sh, { fill: C.parch, shadow: C.parchD, shade: 0.35, inkW: 1.2, inkHeavy: 1.6, cast: false, tex: T(f, 'mottle'), texOp: 0.35, grime: false });
    clipDraw(f, d, () => {
      // six panels down the length, each a pale wash of one ink with a picture-box of script, ruled in gold
      for (let i = 0; i < 6; i++) {
        const y0 = 326 + i * 52, y1 = y0 + 40, x0 = 240 + (y0 - 300) * 0.06, x1 = x0 + 32;
        f.flat([[x0 + 4, y0], [x1 - 4, y0], [x1 - 4, y1], [x0 + 4, y1]], INK6[i], { op: 0.32 });
        f.line([[x0 + 4, y0], [x1 - 4, y0]], 0.8, GOLD, { op: 0.9 }); f.line([[x0 + 4, y1], [x1 - 4, y1]], 0.8, GOLD, { op: 0.9 });
        for (let k = 0; k < 3; k++) f.line([[x0 + 7, y1 + 3 + k * 3], [x1 - 7, y1 + 3 + k * 3]], 0.6, INK, { op: 0.35, dash: '2 1.5' });
      }
      glow(f, [250, 380], 12, 90, '#fff4dc', 0.25);
      f.line([[262, 300], [270, 400], [274, 520], [272, 640]], 1.2, C.parchD, { op: 0.6 }); // the roll's edge curling
    });
    // the turned stick that weights its end
    f.part([[238, 658], [282, 664], [282, 672], [238, 666]], { fill: C.wood, shadow: C.woodD, shade: 0.4, inkW: 1.1, inkHeavy: 1.4, cast: true, grime: false });
    for (const x of [234, 286]) f.part(ell([x, 665], 4, 5, 0, 10), { fill: C.wood, shadow: C.woodD, shade: 0.4, inkW: 1, cast: false });
    // the strap slinging the roll: from the near shoulder across the breast to the far hip, round the back
    // the roll's sling: from its top over the near shoulder, across the breast, round the far hip to its foot behind
    f.line([[230, 296], [284, 350], [334, 408], [370, 456], [380, 470]], 4, '#4a3828'); f.line([[230, 294], [284, 348], [334, 406]], 1, '#8a7058', { op: 0.5 });
    f.part([[[326, 396], 1], [[338, 404], 1], [[332, 416], 1], [[320, 408], 1]].map(q => [...q[0], 1]), metal(C.leadD)); // its buckle
  },
};

// ---------------------------------------------------------------- WHOLE: the Weigher
// 3D: the crown is a gilt band round the head just above the brow, its six points standing round it; the three facing
// us are drawn over the head, the three behind rise over the skull. The balance beam lies across the back of the
// shoulders behind the neck like a yoke, its ends past the shoulders; from each end three chains run down to a pan held
// level at hip height, outside the hands. Each pan holds three course stones.
DESIGNS.weigher = {
  back({ f }) {
    f.bone('torso');
    const L = [104, 298], R = [494, 292];
    for (const [end, cx, stones] of [[L, 112, [0, 2, 4]], [R, 486, [1, 3, 5]]]) {
      const pc = [cx, 566], rx = 34, ry = 8;
      for (const dx of [-rx + 2, 0, rx - 2]) { const b = add(pc, [dx, dx === 0 ? -ry + 1 : 0]), n = 22, ang = Math.atan2(b[1] - end[1], b[0] - end[0]);
        f.line([end, b], 2.4, INK, { op: dx === 0 ? 0.5 : 0.85 });
        for (let i = 0; i < n; i++) { const p = lerp(end, b, (i + 0.5) / n); if (i % 2) f.line([add(p, rot([-2.6, 0], ang)), add(p, rot([2.6, 0], ang))], 1.6, C.brassD, { op: dx === 0 ? 0.6 : 1 }); else ringLine(f, p, 3, 1.9, ang, 1.2, C.brass, { op: dx === 0 ? 0.6 : 1 }); } }
      // the pan: a shallow brass dish seen a little from above, its stones above the rim; no dark centre
      f.part([add(pc, [-rx, 0]), add(pc, [-rx * 0.8, 10]), add(pc, [0, 16]), add(pc, [rx * 0.8, 10]), add(pc, [rx, 0])], metal(C.brass, { cast: true, shadow: C.brassD }));
      f.part(ell(pc, rx, ry, 0, 24), metal(mix(C.brass, '#f0dca0', 0.25), { shade: 0.3 }));
      stones.forEach((ci, k) => { const s = add(pc, [(k - 1) * 15, -2 - (k === 1 ? 3 : 0)]); f.part([add(s, [-6, 2]), add(s, [-5, -4]), add(s, [0, -7]), add(s, [5, -4]), add(s, [6, 2]), add(s, [0, 4])], { fill: mix(INK6[ci], '#fff', 0.18), shadow: mix(INK6[ci], '#000', 0.4), shade: 0.45, inkW: 1, inkHeavy: 1.3, cast: false, hatch: false }); f.flat(ell(add(s, [-2, -3]), 1.8, 1.1, -0.5, 6), '#fff', { op: 0.5 }); });
      f.line(ell(pc, rx - 2, ry - 2, 0, 20).slice(11, 19), 1.2, '#f6e2a6', { op: 0.7 });
    }
    // the beam: square iron, thicker at the middle, finials at its ends; it passes behind the neck
    const nn = [0, 1];
    f.part([[...add(L, [-4, -5]), 1], [298, 283], [...add(R, [4, -7]), 1], [...add(R, [4, 5]), 1], [298, 303], [...add(L, [-4, 7]), 1]], { fill: C.wood, shadow: C.woodD, shade: 0.45, inkW: 1.3, inkHeavy: 2, tex: T(f, 'wood'), texOp: 0.4, cast: true, grime: false });
    f.line([add(L, [-2, -3]), [298, 285], add(R, [2, -5])], 1.4, mix(C.wood, '#fff4dc', 0.45), { op: 0.6 });
    for (const e of [L, R]) f.part([[...add(e, [-7, -8]), 1], [...add(e, [7, -8]), 1], [...add(e, [7, 8]), 1], [...add(e, [-7, 8]), 1]], metal(C.brass, { shadow: C.brassD })); // brass end caps
    for (const e of [L, R]) { f.part(ell(e, 6, 7, 0, 12), metal(C.brass)); f.line([add(e, [0, 6]), add(e, [0, 10])], 1.6, C.brassD); }
  },
  afterHead({ f, hd }) { // the open crown: a gilt band at the brow, six points, a course stone at each point's foot
    f.bone('head');
    const c0 = [-0.06, -0.47], rx = 0.47, ry = 0.11, pts = [];
    for (let i = 0; i <= 24; i++) { const t = Math.PI * i / 24; pts.push([c0[0] + Math.cos(t) * rx, c0[1] + Math.sin(t) * ry]); } // the front half of the band
    const band = hd([...pts.map(q => add(q, [0, -0.06])), ...pts.slice().reverse().map(q => add(q, [0, 0.03]))]);
    // the far points first (behind the band's top edge), then the band, then the near points
    const point = (t, near) => { const base = [c0[0] + Math.cos(t) * rx, c0[1] + Math.sin(t) * ry - 0.06], h = near ? 0.2 : 0.16;
      const P3 = hd([add(base, [-0.06, 0]), add(base, [0, -h]), add(base, [0.06, 0])]);
      f.part([[...P3[0], 1], [...P3[1], 1], [...P3[2], 1]], metal(near ? GOLD : GOLDD, { inkW: 1 }));
      f.part(ell(P3[1], 2.2, 2.2, 0, 8), metal(near ? '#f2dc98' : GOLD, { inkW: 0.8, inkHeavy: 0 })); // a gilt ball on the tip
      return base; };
    for (const t of [-Math.PI * 0.2, -Math.PI * 0.5, -Math.PI * 0.8]) point(t, false);
    f.part(band, metal(GOLD, { cast: true }));
    f.line(hd(pts.map(q => add(q, [0, -0.05]))), 0.9, '#f6e4a8', { op: 0.8 });
    [0.22, 0.5, 0.82].forEach((tt, k) => { const b = point(Math.PI * tt, true); const s = hd([add(b, [0, 0.045])])[0]; f.part(ell(s, 3.2, 3.6, 0, 10), { fill: mix(INK6[[0, 2, 4][k]], '#fff', 0.15), shadow: mix(INK6[[0, 2, 4][k]], '#000', 0.4), shade: 0.4, inkW: 0.9, inkHeavy: 1, cast: false, hatch: false }); f.flat(ell(add(s, [-1, -1.2]), 1, 0.7, 0, 6), '#fff', { op: 0.6 }); });
  },
};

// ---------------------------------------------------------------- WHOLE: the doctor of the spheres
// 3D: the bonnet is a soft round flat cap on the crown, its brim turned close; the gown is an open, ankle-length scholar's
// gown of dark undyed wool hung from the shoulders, its fronts faced with a lighter band, its long pendant sleeves hanging
// from the upper arms with the forearms put out through slits at the elbow. The armillary stands on a staff strapped to the
// back, its sphere above the far shoulder; the strap comes over the far shoulder and across the breast.
const GOWN = '#4c4339', GOWN_F = '#6e6352';
DESIGNS.orrery = {
  scapular: false, cowl: false, hoodBack: false, sleeve: 'none',
  back({ f }) {
    f.bone('torso');
    const top = [414, 150], bot = [366, 520];
    f.part([add(top, [-4, 0]), add(top, [4, 0]), add(bot, [5, 0]), add(bot, [-5, 0])], { fill: C.wood, shadow: C.woodD, shade: 0.45, inkW: 1.2, inkHeavy: 1.6, tex: T(f, 'wood'), texOp: 0.4, cast: true, grime: false });
    // the armillary: brass rings round one centre at different tilts, a small gilt earth at the middle
    const c = [418, 104], R = 40;
    const rings = [[R, R * 0.28, 0.12], [R * 0.3, R, 0.25], [R, R * 0.5, -0.42], [R * 0.92, R * 0.5, 1.15]]; // horizon, meridian, ecliptic, a colure (no ring is square to us, so none reads as an eye)
    // back halves first
    for (const [rx, ry, a] of rings) { const e = ell(c, rx, ry, a, 40); f.line(e.slice(0, 21), 4.2, INK); f.line(e.slice(0, 21), 2.4, C.brassD); }
    f.line([[c[0] - 8, c[1] + R + 10], [c[0] + 8, c[1] - R - 10]], 1.6, C.brassD); // the axis
    f.part(ell(c, 6, 6, 0, 14), metal(GOLD)); f.flat(ell(add(c, [-2, -2]), 2, 1.5, 0, 6), '#fff', { op: 0.6 });
    for (const [rx, ry, a] of rings) { const e = ell(c, rx, ry, a, 40); f.line(e.slice(20, 41), 4.6, INK); f.line(e.slice(20, 41), 2.8, C.brass); f.line(e.slice(22, 30), 1, '#f6e2a6', { op: 0.8 }); }
    // the zodiac band on the ecliptic: a wider strip with six marks in the inks
    { const e = ell(c, R, R * 0.5, -0.42, 40); for (let i = 0; i < 6; i++) { const p = e[22 + i * 3]; f.flat(ell(p, 2.2, 2.2, 0, 6), INK6[i]); } }
    f.part([add(c, [-4, R + 8]), add(c, [4, R + 8]), [top[0] + 4, top[1] + 4], [top[0] - 4, top[1] + 4]], metal(C.brassD)); // the socket
  },
  body({ f }) { // the open gown, dark undyed wool, ankle length, faced fronts
    f.bone('torso');
    const gN = [[268, 286], [240, 294], [222, 318], [218, 380], [222, 460], [214, 560], [206, 680], [198, 780, 1], [226, 784], [250, 778], [262, 700], [266, 600], [270, 500], [272, 420], [276, 340], [282, 296]];
    const gF = [[318, 292], [328, 340], [330, 420], [332, 500], [336, 600], [342, 700], [352, 776], [378, 784], [398, 780, 1], [392, 680], [384, 560], [378, 460], [380, 380], [376, 318], [360, 294], [330, 286]];
    for (const [g, fill] of [[gF, mix(GOWN, '#000', 0.15)], [gN, GOWN]]) split(f, () => cloth(f, g, fill, { maxShade: 30 }), [['skirt', side([298, 470], [0, 1])], ['torso', side([298, 470], [0, -1])]]);
    f.bone('skirt');
    valley(f, [[236, 480], [230, 620], [222, 760]], 12, { op: 0.45, taper: 'down' }); valley(f, [[360, 480], [366, 620], [372, 760]], 12, { op: 0.5, taper: 'down' });
    // the facings down the front edges, lighter, stitched
    for (const [xs, sg] of [[[272, 270, 266, 262, 252], 1], [[328, 330, 336, 342, 352], -1]]) {
      const ys = [300, 420, 560, 700, 778], e = xs.map((x, i) => [x, ys[i]]);
      f.part([...e, ...e.slice().reverse().map(q => add(q, [-sg * 12, 0]))], { fill: GOWN_F, shadow: GOWN, shade: 0.35, inkW: 1, inkHeavy: 1.4, tex: T(f, 'weave'), texOp: 0.4, cast: false, grime: false });
      f.stitches(e.map(q => add(q, [-sg * 10, 0])), mix(GOWN_F, '#fff', 0.3), 0.7);
    }
    f.bone('torso');
    pool(f, [246, 360], 22, 50, '#fff4dc', 0.18);
    // the strap from the far shoulder across the breast to the near hip, round the back
    f.line([[360, 300], [326, 350], [290, 404], [254, 452], [238, 470]], 4, '#3a2c20'); f.line([[360, 298], [326, 348], [290, 402]], 1, '#8a7058', { op: 0.5 });
    f.part([[294, 396], [304, 404], [298, 414], [288, 406]], metal(C.leadD));
  },
  upperSleeve: GOWN,
  sleeve(X, sfx, S0, E0, W0) { // the pendant sleeve: the gown's long closed sleeve hanging from the upper arm; the forearm
    // comes out through a slit at the elbow; a narrow robe cuff round the forearm
    const f = X.f; f.bone('upperarm' + sfx);
    const inw = sfx === '_n' ? 1 : -1, top = add(E0, [-inw * 18, -30]), sl = [add(top, [-inw * 10, 0]), add(E0, [-inw * 26, 10]), add(E0, [-inw * 24, 120]), add(E0, [-inw * 14, 230]), [...add(E0, [inw * 4, 250]), 1], add(E0, [inw * 18, 236]), add(E0, [inw * 22, 120]), add(E0, [inw * 20, 20]), add(top, [inw * 16, 0])];
    cloth(f, sl, sfx === '_n' ? GOWN : mix(GOWN, '#000', 0.2), { maxShade: 22 });
    valley(f, [add(E0, [-inw * 4, 30]), add(E0, [-inw * 6, 130]), add(E0, [-inw * 2, 230])], 10, { op: 0.45 });
    f.flat(ell(add(E0, [0, -2]), 8, 16, 0.6 * inw, 12), '#14100c', { op: 0.75 }); // the slit
    f.bone('forearm' + sfx);
    f.part(K.chain([lerp(E0, W0, 0.04), lerp(E0, W0, 0.18)], [34, 30]), WL(f, { fill: P.wool }));
  },
  afterHead({ f, hd }) { // the doctor's round bonnet
    f.bone('head');
    const d = f.part(hd([[0.22, -0.44], [0.3, -0.58], [0.2, -0.76], [-0.08, -0.86], [-0.42, -0.8], [-0.62, -0.62], [-0.58, -0.44], [-0.36, -0.36], [-0.06, -0.36]]), { fill: GOWN, shadow: '#1e1a16', shade: 0.42, inkW: 1.3, inkHeavy: 2.2, cast: true, tex: T(f, 'mottle'), texOp: 0.5, grime: false });
    clipDraw(f, d, () => { valley(f, hd([[-0.48, -0.66], [-0.22, -0.56], [0.1, -0.56]]), 8, { op: 0.4 }); glow(f, hd([[-0.2, -0.76]])[0], 22, 8, '#fff4dc', 0.22); });
    f.line(hd([[0.22, -0.44], [-0.06, -0.36], [-0.36, -0.36], [-0.58, -0.44]]), 3.2, '#1e1a16', { op: 0.7 }); // the turned brim
    f.part(hd([[-0.14, -0.86], [-0.1, -0.94], [-0.2, -0.95], [-0.22, -0.86]]), { fill: GOWN, inkW: 1, cast: false, hatch: false }); // the button
    glow(f, hd([[0.18, -0.34]])[0], 22, 6, '#1a1210', 0.3);
  },
};

const ORDER = ['cope', 'canon', 'palmer', 'deacon', 'weigher', 'orrery'];
module.exports = {
  heroes: ORDER.map((k, i) => ({ key: 'vx_' + k, name: 'Vessel concept: ' + k, tier: 'human', w: W, h: H_, flip: false, build: () => concept(k, 7100 + i) })),
};
