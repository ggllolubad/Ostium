// Hexweaver PATH LOOKS (revision pass, Dec 16 2026). Cole: the old paths were "maybe the worst for minimal difference";
// from six concepts he picked the cut-wife, the keener and the glass-witch. hexweaver(path) below builds the paths
// (hero_paths_B.js delegates here); concept(c) keeps the other three concepts renderable for reference.
// Same woman in all: face, wiry crouched body and the stance rig, the black tallow candles on the wax shoulder plate,
// the poppets at the belt, the knotted cord. Each path changes headwear, body garment and back kit.
// 3D layout: she faces screen-right with her chest turned toward us, so we see her RIGHT side: the near (right) shoulder
// sits toward her back (SN), the far (left) arm is the raised one. Layer order, back to front: back kit, hair, staff,
// far arm and its prop, legs, skirt and body garment, belt, headwear, candle plate (after the huke's near fall on the
// keener), near arm and its prop.
//   PACTBOUND = the cut-wife, the blood-bargainer: head bound in a blood-spotted linen kerchief (turned hem over the brow,
//             knotted at the nape, tails); a sleeveless front-laced leather bodice over a pale shift, the green-black
//             kirtle kilted up into the cord belt; sleeves rolled to show rows of healed tally cuts (one per bargain);
//             a forked hazel stick lashed upright on her back hung with bloodied pact poppets. Bone knife, the
//             always-fresh bandaged forearm.
//   DOOMSAYER = the keener, the hired mourner: the black Flemish huke (a wide sleeveless mantle thrown over a small flat
//             cap carrying a great tassel; Vecellio's Habiti, Rijksmuseum BI-1938-0066): flat top with corners, the
//             front edge stiff past the brow, pleats from the rim, falling to the ground behind her; dark gown; bell
//             staff and handbell. Owner: the huke must NOT read as one round arc.
//   MIRRORHEX = the buckler, the turner of blows (Silvered Room, Thorns, Taunt, Cutpurse): hair dragged up into a
//             cloth-bound knot through one iron pin; a pale quilted jack studded with square iron nails driven out
//             through it, laced up the front; a long green-black kirtle; on the near fist a steel buckler polished to
//             a mirror, its rim set with broken glass, cut purses hung from it as trophies; the hand mirror raised on
//             its wrist cord. Owner: nothing glass worn on the body.
// Concepts not picked: bride, pedlar, shardcoat, pilgrim, thief, panels (Mirrorhex panels and glass-witch were
// earlier tries), sexton.
'use strict';
const K = require('../kit');
const { E, B, G, INK, base, ring, rubric, chain, ragLimb, bareLeg } = K;
const { add, sub, mul, lerp, rot, mix, limb, lp, plate, ell, frame, Fig } = E;
const { split, side } = require('../dirAC');
const { smallPoppet, VERD, IRON, IRON_D, BLOOD, BLOOD_F } = require('./hero_paths_B');
function chainLinks(f, a, b, w = 4, col = IRON) {
  const L = E.len(sub(b, a)), n = Math.max(2, Math.round(L / (w * 1.5))), ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  for (let i = 0; i < n; i++) {
    const p = lerp(a, b, (i + 0.5) / n);
    if (i % 2) f.line([add(p, rot([-w * 0.95, 0], ang)), add(p, rot([w * 0.95, 0], ang))], w * 0.55, INK, { straight: true });
    else { const e = ell(p, w * 1.0, w * 0.62, ang, 10); f.line(e.concat([e[0]]), 2.2, INK); f.line(e.concat([e[0]]), 1.1, col); }
  }
}

function concept(c, seed) {
  const f = new Fig(base(seed));
  const S = seed, T = n => n + S;
  const PB = c === 'cutwife' || c === 'bride', DS = c === 'sexton' || c === 'keener', MH = c === 'pedlar' || c === 'shardcoat' || c === 'pilgrim' || c === 'thief' || c === 'buckler' || c === 'panels';
  const CW = c === 'cutwife', BR = c === 'bride', SX = c === 'sexton', KE = c === 'keener', PD = c === 'pedlar', SC = c === 'shardcoat', PG = c === 'pilgrim', TF = c === 'thief', BK = c === 'buckler', PN = c === 'panels';
  const H = 94;
  const rag = '#2a3226', ragL = '#3c4636', ragM = '#33302a', bone = '#cbbf9f', skin = '#c4a88a', skinS = '#6e5048', hair = '#2c2622', wax = '#2a2622';
  const SKN = (o = {}) => Object.assign({ fill: skin, shadow: skinS, tex: T('mottle'), texOp: 0.45 }, o);
  const RG = (fill, o = {}) => Object.assign({ fill, tex: T('weave'), texOp: 0.5, shadow: '#10140e' }, o);
  const HC = [370, 350], hA = DS ? 0.62 : 0.55;
  const SN = [280, 410];
  // near arm: base holds the poppet out; the doomsayer lifts the handbell higher to ring it under her bowed face
  const EN = DS ? [330, 470] : [300, 496], WN = DS ? [440, 404] : [422, 484];
  const SF = [348, 404], EF = [391, 272], WF = [466, 300];
  const HFp = [326, 568], KF = [406, 618], AF = [382, 744];
  const HNp = [252, 572], KN = [226, 672], AN = [198, 748];
  const elb = (S0, E0, W0) => E.norm(add(E.norm(sub(E0, S0)), E.norm(sub(W0, E0))));
  const ankle = (K0, A) => add(E.norm(sub(A, K0)), [0.6, 0]);
  const WB = [290, 542];

  f.joint('pelvis', [290, 566]).joint('torso', WB, 'pelvis').joint('head', [318, 400], 'torso').joint('skirt', WB, 'pelvis');
  f.joint('upperarm_f', SF, 'torso').joint('forearm_f', EF, 'upperarm_f').joint('hand_f', WF, 'forearm_f').joint('pin', WF, 'hand_f');
  f.joint('upperarm_n', SN, 'torso').joint('forearm_n', EN, 'upperarm_n').joint('hand_n', WN, 'forearm_n').joint('poppet', add(WN, [2, -4]), 'hand_n');
  f.joint('thigh_f', HFp, 'pelvis').joint('shin_f', KF, 'thigh_f').joint('foot_f', AF, 'shin_f');
  f.joint('thigh_n', HNp, 'pelvis').joint('shin_n', KN, 'thigh_n').joint('foot_n', AN, 'shin_n');
  if (DS) f.joint('staff', WF, 'hand_f').joint('handbell', WN, 'hand_n');
  if (MH) f.joint('mirror', WF, 'hand_f');
  const strips = (a, b, n, len, fill, o = {}) => { for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, c = lerp(a, b, t), l = len * (0.55 + f.r() * 0.7), w = len * 0.22 + f.r() * 6, sw = (f.r() - 0.5) * 8; f.part([add(c, [-w / 2, -4]), add(c, [w / 2, -4]), add(c, [w / 2 + sw * 0.5, l * 0.7]), [...add(c, [w * 0.2 + sw, l]), 1], add(c, [-w * 0.1 + sw, l * 0.82]), [...add(c, [-w / 2 + sw * 0.6, l * 0.92]), 1]], RG(fill, Object.assign({ inkW: 1.2, inkHeavy: 2, cast: false }, o))); } };

  const HOOD = false; // no path keeps the old rag hood
  const linen = '#b2a88e', linenS = '#4a4232', moss = '#3c4834', dark = '#262622', leath = '#3e2c1e';
  const sleeve = CW ? linen : BR ? moss : SX || KE ? dark : SC ? '#4a4232' : PG ? '#2c3428' : TF ? '#2a2826' : BK ? '#3a3428' : PN ? '#2a2826' : ragL;
  const capeCol = SX ? '#1e1e1c' : '#4a3c2c';
  const GL = '#7c888e', GLL = '#c8d0d4', GLD = '#2a3034';
  // a mirror shard sewn on: an angular sliver of cold glass, a dim sheen on one edge, the dark it reflects, cross-stitches
  const shard = (c0, a, r, st = true) => {
    const P = frame(c0, a, r), pts = P([[-1, -0.4], [0.2, -1], [1, -0.2], [0.4, 0.8], [-0.6, 0.6]]);
    f.part(pts, { fill: GL, shade: 0.35, inkW: 1, inkHeavy: 1.3, cast: false, hatch: false, sharp: true });
    f.line(P([[-0.6, -0.3], [0.2, -0.8]]), 1, GLL, { op: 0.5 });
    f.flat(P([[0.2, -0.2], [1, -0.2], [0.4, 0.8]]), GLD, { op: 0.5 });
    if (st) for (const q of [[-1, -0.4], [1, -0.2], [0.4, 0.8]]) { const p0 = P([q])[0]; f.line([add(p0, [-1.8, -1.8]), add(p0, [1.8, 1.8])], 0.8, '#6e624a'); f.line([add(p0, [-1.8, 1.8]), add(p0, [1.8, -1.8])], 0.8, '#6e624a'); }
  };
  const token = (q, k, sc = 1) => {
    if (k === 0) { f.part([add(q, [-6 * sc, -7 * sc]), add(q, [6 * sc, -7 * sc]), add(q, [6 * sc, 7 * sc]), add(q, [-6 * sc, 7 * sc])].map(v => [...v, 1]), { fill: '#6a6c6e', inkW: 1, cast: false, shade: 0.35 });
      f.part([add(q, [-3.6 * sc, -4.6 * sc]), add(q, [3.6 * sc, -4.6 * sc]), add(q, [3.6 * sc, 4.6 * sc]), add(q, [-3.6 * sc, 4.6 * sc])].map(v => [...v, 1]), { fill: '#a8b4b8', inkW: 0.8, cast: false, hatch: false });
      f.flat([add(q, [-3.4 * sc, -4.4 * sc]), add(q, [0, -4.4 * sc]), add(q, [-3.4 * sc, 0])], '#e8f0f2', { op: 0.7 }); }
    else if (k === 1) f.part([add(q, [-2 * sc, -7 * sc]), add(q, [2 * sc, -7 * sc]), add(q, [2 * sc, -3 * sc]), add(q, [5 * sc, 0]), add(q, [5 * sc, 5 * sc]), add(q, [0, 8 * sc, 1]), add(q, [-5 * sc, 5 * sc]), add(q, [-5 * sc, 0]), add(q, [-2 * sc, -3 * sc])], { fill: '#7a7c7a', inkW: 1, cast: false, shade: 0.4 });
    else { f.part([add(q, [0, 7 * sc]), add(q, [-7 * sc, -1 * sc]), add(q, [-5 * sc, -6 * sc]), add(q, [0, -7 * sc]), add(q, [5 * sc, -6 * sc]), add(q, [7 * sc, -1 * sc])], { fill: '#7a7c7a', inkW: 1, cast: false, shade: 0.4 }); for (let i = -2; i <= 2; i++) f.line([add(q, [0, 6 * sc]), add(q, [i * 2.6 * sc, -5.5 * sc])], 0.7, '#3a3c3a', { op: 0.7 }); }
  };
  const spike = (q, a, L) => { const d = [Math.cos(a), Math.sin(a)], n = [-d[1], d[0]], t1 = add(q, mul(d, L - 5)), tip = add(q, mul(d, L));
    f.part([add(add(q, mul(n, 3.6)), mul(d, -1.5)), add(add(q, mul(n, 3.6)), mul(d, 2)), add(add(q, mul(n, -3.6)), mul(d, 2)), add(add(q, mul(n, -3.6)), mul(d, -1.5))].map(v => [...v, 1]), { fill: '#2a2c2e', inkW: 1, cast: false, maxShade: 3 });
    f.part([add(q, mul(n, 2.2)), add(t1, mul(n, 1.1)), tip, add(t1, mul(n, -1.1)), add(q, mul(n, -2.2))].map(v => [...v, 1]), { fill: '#3a3e40', inkW: 1, cast: false, maxShade: 3 });
    f.line([add(add(q, mul(n, 1.1)), mul(d, 2)), add(t1, mul(n, 0.5)), add(tip, mul(d, -1))], 1, '#c8d0d4', { op: 0.9 }); };
  const poppetBlood = (top, s0, v = 0) => { const c = add(top, [0, 18 * s0]), Q = pts => pts.map(q => add(c, mul(q, s0)));
    const soak = [[[-4, -16], [1, -18], [5, -15], [4, -10], [6, -6], [2, -7], [-1, -11], [-4, -11]], [[-3, 2], [2, 0], [6, 3], [4, 8], [6, 12], [1, 11], [-2, 9], [-4, 6]], [[2, -3], [5, -2], [6, 3], [5, 9], [6, 14], [3, 13], [3, 6], [1, 1]], [[-6, -3], [-2, -4], [-1, 0], [-3, 5], [-7, 9], [-9, 6], [-8, 1]]][v];
    f.flat(Q(soak), BLOOD, { op: 0.6 }); f.line(Q(soak.slice(2, 7)), 0.9, '#3a0a06', { op: 0.7 });
    const dq = [[5, -6], [5, 11], [5, 14], [-8, 8]][v]; f.flat(Q([dq, [dq[0] + 1.2, dq[1]], [dq[0] + 0.9, dq[1] + 9], [dq[0] + 0.3, dq[1] + 9]]), BLOOD, { op: 0.7 });
    if (v === 2) f.flat(ell(add(c, mul([3.5, -2.5], s0)), 1.6 * s0, 1.6 * s0, 0, 6), '#3e0c08'); };
  const cord = (pts, w = 2.2, col = '#8a7a5a') => { f.line(pts, w + 1.8, INK); f.line(pts, w, col); f.line(pts, 0.8, mix(col, '#fff', 0.3), { op: 0.5, dash: '2 3' }); };
  // a skirt from the waist to hem height hy: tented over the far knee, falling between the legs, a worn uneven hem
  let lastHem = [];
  const skirtPoly = (hy, kilt) => {
    const front = KE ? [[370, 534], [386, 566], [414, 604], [438, 628, 1], [441, 652], [440, hy - 34], [438, hy - 26]] : BK ? [[372, 532], [390, 566], [416, 602], [430, 628, 1], [430, 652], [436, hy - 38], [440, hy - 30]] : [[372, 532], [390, 566], [416, 602], [430, 628, 1], [426, 652], [434, hy - 20], [440, hy - 6]], hemP = [];
    for (let i = 1; i < 10; i++) { const t = i / 10, jit = CW ? 0.25 : 1; hemP.push(CW ? [440 - t * 262 + (f.r() - 0.5) * 4, hy + t * 4 + (f.r() - 0.5) * 4] : [440 - t * 262 + (f.r() - 0.5) * 8 * jit, hy + Math.sin(t * Math.PI) * 5 + (i % 2 ? 3 : -2) + t * 6 - (BK || KE ? Math.max(0, 1 - t * 2.4) * (BK ? 38 : 26) : 0) + (BK ? Math.max(0, t - 0.6) * 22 : 0)]); }
    const bk = KE ? 24 : 0;
    lastHem = [[440, BK ? hy - 30 : KE ? hy - 26 : hy - 6], ...hemP, [174 + bk, hy + 4]];
    return [...front, ...hemP, [174 + bk, hy + 4, 1], [182 + bk, hy - 50], [196 + bk * 0.4, 604], [KE ? 214 : 206, 566], [KE ? 214 : 210, 532]];
  };
  const skirtFolds = (hy, col) => {
    for (const [x0, x1, w] of [[252, 226, 2.4], [300, 300, 2], [344, 372, 2.2], [398, 420, 1.8]]) f.stroke([[x0, 556], [lerp([x0], [x1], 0.5)[0] + 4, (556 + hy) / 2], [x1, hy - 4]], w, col);
    f.flat([[318, 600], [340, 610], [356, hy], [306, hy + 2], [300, 640]], '#000', { op: 0.22 }); // the fall between the knees
  };

  // ---- BACK KIT (behind the body)
  const hF = frame(HC, hA, H), hG = frame(HC, 0.2, H);
  if (KE) {
    // the huke: a black wool mantle hung from a stiff cap on the crown, falling over the back to the ground behind her heels
    f.bone('torso');
    f.part([[348, 276], [300, 266], [288, 292], [266, 322], [240, 350], [220, 380], [208, 416], [202, 460], [200, 540], [198, 620], [194, 690], [184, 736], [164, 762], [150, 772], [160, 784], [172, 776], [186, 784], [200, 776], [206, 770], [222, 780], [238, 772], [254, 770], [262, 700], [258, 560], [300, 430]], RG('#1a1c1a', { shadow: '#060706', texOp: 0.22, cast: false }));

  }
  if (SX) {
    // the grave-digger's spade, lashed across the back: an ash shaft with a T grip, a wooden blade with an iron shoe
    // (period spades were wood with an iron-shod cutting edge); about 95 cm long
    f.bone('torso');
    const s0 = [226, 318], s1 = [212, 598], d = E.norm(sub(s1, s0)), n = [-d[1], d[0]], ang = Math.atan2(-d[1], -d[0]);
    f.part(limb(s0, s1, 13, 12, { steps: 10, capK: 0.4 }), { fill: '#5e4a32', tex: T('wood'), texOp: 0.5, shade: 0.4, inkW: 1.4 });
    f.part(limb(add(s1, mul(n, -20)), add(s1, mul(n, 20)), 12, 12, { steps: 6, capK: 0.8 }), { fill: '#5e4a32', tex: T('wood'), texOp: 0.5, shade: 0.4, inkW: 1.4 });
    const Fb = frame(s0, ang, 1);
    f.part(Fb([[-4, -10], [8, -15], [10, -17], [96, -15], [104, -8], [106, 0, 1], [104, 8], [96, 15], [10, 17], [8, 15], [-4, 10]]), { fill: '#6a5236', tex: T('wood'), texOp: 0.45, shade: 0.45, inkW: 1.5 });
    f.part(Fb([[74, -16], [97, -15], [105, -8], [107, 0, 1], [105, 8], [97, 15], [74, 16], [74, 11], [94, 10], [99, 0], [94, -10], [74, -11]]), { fill: IRON, tex: T('mottle'), texOp: 0.5, shade: 0.45, inkW: 1.3, cast: false });
    f.flat(Fb([[98, -8], [104, -2], [103, 6], [97, 2]]), '#4a3a22', { op: 0.6 }); f.flat(Fb([[40, -12], [70, -10], [66, 4], [44, 8]]), '#3a2a18', { op: 0.35 }); // grave dirt
    for (const q of [[80, -13], [80, 13], [100, -5]]) f.rivet(Fb([q])[0], 1.8, '#6a6c6e');
    f.part(Fb([[-8, -8], [12, -8], [12, 8], [-8, 8]]), { fill: IRON_D, inkW: 1.1, cast: false, shade: 0.4 });
    f.line(Fb([[30, -6], [70, -8]]), 1, '#3e2e1e', { op: 0.6 });
  }
  if (CW) {
    f.bone('torso');
    const p0 = [196, 604], p1 = [258, 300], tA = [226, 236], tB = [298, 236];
    const wood = { fill: '#4e4030', tex: T('wood'), texOp: 0.5, shade: 0.4, inkW: 1.4 };
    f.part(limb(p0, p1, 15, 13, { steps: 10, capK: 0.5, p: [[0.4, 0.1, 0.03]] }), wood);
    f.part(limb(p1, tA, 13, 9, { steps: 6, capK: 0.8 }), wood); f.part(limb(p1, tB, 13, 9, { steps: 6, capK: 0.8 }), wood);
    f.flat(ell(lerp(p0, p1, 0.6), 3, 4, 0, 6), '#1e160e', { op: 0.8 }); f.line([lerp(p0, p1, 0.05), lerp(p0, p1, 0.95)], 1, '#7a6a52', { op: 0.45 });
    f.part([add(p0, [-7, -2]), add(p0, [7, -1]), add(p0, [5, 4, 1]), add(p0, [-6, 3, 1])], { fill: '#8a7456', inkW: 1.1, cast: false }); // the cut foot, pale wood
    for (const [q, sz, fl, dy] of [[lerp(p1, tA, 0.9), 1.0, '#a68e4e', 7], [lerp(p1, tB, 0.88), 0.9, '#a08a4a', 14], [lerp(p1, tB, 0.5), 0.85, '#968048', 4]]) { cord([q, add(q, [0, dy])], 1, '#6a5a40'); smallPoppet(f, add(q, [0, dy]), sz, S, { fill: fl, pin: sz < 0.9 }); poppetBlood(add(q, [0, dy]), sz, dy === 7 ? 0 : dy === 14 ? 1 : 2); }
  }
  if (PN) {
    // the Silvered Room she carries: two leaves of polished steel in oak frames, hinged at the spine and strapped on her
    // back, standing half open behind her shoulders like a screen; she spreads them to turn a blow
    f.bone('torso');
    const hg0 = [224, 560], hg1 = [236, 250];
    const far = [hg1, [276, 236], [268, 548], hg0], nearL = [hg1, [150, 276], [138, 582], hg0];
    f.part(far.map(v => [...v, 1]), { fill: '#4a3626', tex: T('wood'), texOp: 0.4, shade: 0.45, inkW: 1.4 });
    f.part([lerp(far[0], far[1], 0.2), lerp(far[0], far[1], 0.8), lerp(far[3], far[2], 0.8), lerp(far[3], far[2], 0.2)].map(v => [...v, 1]), { fill: '#5e686c', inkW: 1, cast: false, maxShade: 10 });
    f.part(nearL.map(v => [...v, 1]), { fill: '#4a3626', tex: T('wood'), texOp: 0.4, shade: 0.45, inkW: 1.6 });
    const g = [lerp(lerp(hg1, [150, 276], 0.12), lerp(hg0, [138, 582], 0.12), 0.04), lerp(lerp(hg1, [150, 276], 0.88), lerp(hg0, [138, 582], 0.88), 0.04), lerp(lerp(hg1, [150, 276], 0.88), lerp(hg0, [138, 582], 0.88), 0.96), lerp(lerp(hg1, [150, 276], 0.12), lerp(hg0, [138, 582], 0.12), 0.96)];
    f.part(g.map(v => [...v, 1]), { fill: '#6e787c', inkW: 1.2, cast: false, maxShade: 10 });
    f.flat([g[0], lerp(g[0], g[1], 0.6), lerp(g[3], g[2], 0.15), lerp(g[0], g[3], 0.45)], '#b8c2c6', { op: 0.45 }); f.flat([lerp(g[0], g[3], 0.6), lerp(g[1], g[2], 0.3), lerp(g[1], g[2], 0.42), lerp(g[0], g[3], 0.72)], '#a8b2b6', { op: 0.3 });
    f.flat([lerp(g[3], g[2], 0.1), lerp(g[3], g[2], 0.9), lerp(g[1], g[2], 0.75), lerp(g[0], g[3], 0.85)], '#1e2224', { op: 0.35 });
    for (const t of [0.15, 0.5, 0.85]) f.part(ell(lerp(hg1, hg0, t), 4, 7, 0, 8), { fill: IRON, inkW: 1, cast: false });
    for (const v of [hg1, [150, 276], [138, 582], hg0]) f.part(ell(v, 3.2, 3.2, 0, 6), { fill: IRON_D, inkW: 0.8, cast: false });
  }
  if (TF) {
    // her great glass: a scrying mirror (polished black, about 30 x 40 cm) shut in a lidded oak case, slung on her back
    // by a strap over the far shoulder; seen nearly edge-on, its lid toward us, an iron hasp and hinge
    f.bone('torso');
    const c0 = [150, 438], c1 = [196, 410], c2 = [234, 572], c3 = [186, 598], th = [12, 6];
    f.part([c0, c1, add(c1, th), add(c2, th), c2, c3].map(v => [...v, 1]), { fill: '#3a2a1c', tex: T('wood'), texOp: 0.4, shade: 0.45, inkW: 1.4 }); // the case's thickness
    f.part([c0, c1, c2, c3].map(v => [...v, 1]), { fill: '#5a4430', tex: T('wood'), texOp: 0.45, shade: 0.45, inkW: 1.5 }); // the lid
    f.line([lerp(c0, c1, 0.1), lerp(c3, c2, 0.1)], 1, '#2a1c10', { op: 0.6 }); f.line([lerp(c0, c1, 0.9), lerp(c3, c2, 0.9)], 1, '#2a1c10', { op: 0.6 }); // the lid's frame
    for (const t of [0.2, 0.8]) f.part([lerp(lerp(c0, c3, t), lerp(c1, c2, t), -0.02), lerp(lerp(c0, c3, t), lerp(c1, c2, t), 0.3), add(lerp(lerp(c0, c3, t), lerp(c1, c2, t), 0.3), [0, 6]), add(lerp(lerp(c0, c3, t), lerp(c1, c2, t), -0.02), [0, 6])], { fill: IRON, inkW: 1, cast: false, shade: 0.4, sharp: true }); // strap hinges
    const hs = lerp(lerp(c0, c3, 0.5), lerp(c1, c2, 0.5), 0.86); f.part([add(hs, [-4, -8]), add(hs, [5, -8]), add(hs, [5, 8]), add(hs, [-4, 8])], { fill: IRON, inkW: 1.1, cast: false, sharp: true }); f.part(ell(add(hs, [0, 2]), 2, 3.4, 0, 6), { fill: IRON_D, inkW: 0.8, cast: false }); // hasp and staple
  }
  if (PD) {
    // the pedlar's rack: an ash pole lashed upright on her back, a crossbar above her head; small mirrors and glass charms
    // hang from it on cords and turn as she moves, so some face us, some show the edge, one its wooden back
    f.bone('torso');
    const p0 = [208, 566], p1 = [190, 196], c0 = [104, 224], c1 = [290, 212];
    f.part(limb(p0, p1, 11, 10, { steps: 10, capK: 0.5 }), { fill: '#5a4630', tex: T('wood'), texOp: 0.5, shade: 0.4, inkW: 1.3 });
    f.part(limb(c0, c1, 10, 10, { steps: 10, capK: 0.6 }), { fill: '#5e4a32', tex: T('wood'), texOp: 0.5, shade: 0.4, inkW: 1.3 });
    for (let i = 0; i < 4; i++) { f.line([[178, 208 + i * 4], [202, 226 + i * 4]], 1.8, INK); f.line([[178, 208 + i * 4], [202, 226 + i * 4]], 1.1, '#8a7a5a'); f.line([[202, 208 + i * 4], [178, 226 + i * 4]], 1.1, '#8a7a5a'); } // lashing
    const hang = (x, L) => { const top = [x, lerp(c0, c1, (x - c0[0]) / (c1[0] - c0[0]))[1] + 4], b2 = [x + 1, top[1] + L]; f.line([top, b2], 1.1, '#3a2a1a'); f.part(ell(add(top, [0, -2]), 3, 4, 0, 6), { fill: '#7a6c50', inkW: 0.8, cast: false }); return b2; };
    // 1: a square mirror facing us, oak frame
    let q = hang(122, 34), F2 = frame(add(q, [0, 18]), 0.06, 1);
    f.part(F2([[-15, -18, 1], [15, -18, 1], [15, 18, 1], [-15, 18, 1]]), { fill: '#4a3624', tex: T('wood'), texOp: 0.4, shade: 0.4, inkW: 1.3, cast: false });
    f.part(F2([[-10, -13, 1], [10, -13, 1], [10, 13, 1], [-10, 13, 1]]), { fill: GL, shade: 0.3, inkW: 1, cast: false, hatch: false });
    f.flat(F2([[-9, -12], [-2, -12], [-9, -1]]), GLL, { op: 0.45 }); f.line(F2([[-6, 12], [2, 2], [8, -10]]), 1, INK, { op: 0.8 });
    // 2: a lozenge mirror turned almost edge-on
    q = hang(160, 56); f.part([add(q, [0, 0]), add(q, [5, 20]), add(q, [0, 42]), add(q, [-4, 20])], { fill: '#3e2c1e', shade: 0.4, inkW: 1.2, cast: false }); f.line([add(q, [2, 4]), add(q, [5, 20]), add(q, [2, 38])], 1.2, GLL, { op: 0.6 });
    // 3: a green glass drop on a twisted wire
    q = hang(222, 26); f.part([add(q, [0, 0]), add(q, [7, 12]), add(q, [6, 22]), add(q, [0, 27, 1]), add(q, [-6, 22]), add(q, [-7, 12])], { fill: '#3a5a44', shade: 0.4, inkW: 1.1, cast: false, hatch: false }); f.line([add(q, [-3, 10]), add(q, [-3, 20])], 1.2, '#a8c8b0', { op: 0.6 });
    // 4: a small mirror showing its carved wooden back
    q = hang(252, 48); F2 = frame(add(q, [0, 15]), -0.1, 1);
    f.part(F2([[-11, -15, 1], [11, -15, 1], [12, 15, 1], [-12, 15, 1]]), { fill: '#5a4430', tex: T('wood'), texOp: 0.45, shade: 0.4, inkW: 1.2, cast: false });
    f.line(F2([[-6, -8], [6, 8]]), 1, '#2e2016', { op: 0.6 }); f.line(F2([[6, -8], [-6, 8]]), 1, '#2e2016', { op: 0.6 });
    // 5: a cracked oblong glass, a corner gone
    q = hang(282, 18); F2 = frame(add(q, [0, 13]), 0.2, 1);
    f.part(F2([[-9, -13, 1], [9, -13, 1], [9, 6], [3, 13, 1], [-9, 13, 1]]), { fill: GL, shade: 0.3, inkW: 1.2, cast: false, hatch: false });
    f.line(F2([[-7, -11], [-1, -11], [-7, -2]]), 1.2, GLL, { op: 0.5 }); f.line(F2([[-8, 6], [0, -2], [8, -8]]), 1, INK, { op: 0.8 });
  }
  f.bone('head');
  if (!CW && !KE && !BK) f.part(hG([[-0.2, -0.5], [-0.56, -0.36], [-0.74, 0.0], [-0.8, 0.5], [-0.9, 0.9], [-0.7, 1.0], [-0.66, 0.74], [-0.52, 0.96], [-0.4, 0.7], [-0.3, 0.3]]), { fill: hair, tex: T('hatch'), texOp: 0.35 });
  if (HOOD) { // the hood's back, behind the head
    f.part(hF([[-0.66, 0.46], [-0.82, 0.0], [-0.7, -0.46], [-0.32, -0.7], [0.1, -0.7], [0.38, -0.54], [0.44, -0.3], [0.0, 0.0], [-0.3, 0.5]]), RG('#1e241c'));
  }
  if (BR) {
    // the bride's veil: torn linen from the crown down the back to the knees, a bloody handprint where she wiped her palm
    f.bone('torso');
    const veil = [...hF([[0.0, -0.6], [-0.5, -0.62], [-0.84, -0.3]]), [282, 396], [236, 426], [198, 480], [172, 548], [158, 610], [150, 668], [164, 690, 1], [176, 672], [190, 698, 1], [204, 678], [216, 692, 1], [226, 660], [232, 560], [270, 450]];
    f.part(veil, { fill: '#b8ae96', tex: T('weave'), texOp: 0.35, shade: 0.45, shadow: '#4a4232', inkW: 1.3 });
    for (const [a, b2] of [[[226, 440], [176, 684]], [[248, 452], [206, 684]], [[206, 470], [160, 640]]]) f.stroke([a, lerp(a, b2, 0.55), b2], 1.8, '#6a604c');
    const hp = [184, 586];
    f.flat([add(hp, [-9, -8]), add(hp, [8, -10]), add(hp, [11, 6]), add(hp, [2, 13]), add(hp, [-8, 8])], BLOOD, { op: 0.7 });
    for (let i = 0; i < 4; i++) f.flat([add(hp, [-8 + i * 5, -8]), add(hp, [-6 + i * 5, -25 + Math.abs(i - 1.5) * 3]), add(hp, [-3 + i * 5, -24 + Math.abs(i - 1.5) * 3]), add(hp, [-4 + i * 5, -8])], BLOOD, { op: 0.65 });
    f.flat([add(hp, [8, -6]), add(hp, [18, -12]), add(hp, [19, -8]), add(hp, [10, 0])], BLOOD, { op: 0.6 }); // the thumb
    f.flat([add(hp, [2, 12]), add(hp, [4, 12]), add(hp, [3.5, 30]), add(hp, [2.6, 30])], BLOOD, { op: 0.55 });
    f.bone('head');
  }
  if (DS) {
    // the long staff topped with a small iron bell, planted ahead of her front foot; behind the raised arm
    f.bone('staff');
    const s0 = [474, 788], s1 = [462, 104];
    f.part(limb(s0, s1, 13, 11, { steps: 12, capK: 0.5, p: [[0.3, 0.12, 0.03], [0.62, 0.1, 0.03]], q: [[0.45, 0.1, 0.03]] }), { fill: '#3e3226', tex: T('wood'), texOp: 0.5, shade: 0.4, inkW: 1.4 });
    f.line([lp(s0, s1, 0.03, -3), lp(s0, s1, 0.97, -3)], 1, '#7a6a52', { op: 0.55, straight: true });
    for (const t of [0.3, 0.62]) f.flat(ell(lp(s0, s1, t, 0), 4, 3, 0, 8), '#1e160e', { op: 0.8 }); // knots in the wood
    for (const t of [0.12, 0.84]) for (let i = 0; i < 4; i++) f.line([lp(s0, s1, t + i * 0.008, -7), lp(s0, s1, t + i * 0.008 + 0.004, 7)], 1.8, '#8a7a5a', { straight: true }); // cord bindings
    // the crook: the top bent forward into a hook, the bell hung from it on a short chain
    const ck = [[462, 108], [464, 86], [476, 74], [492, 76], [500, 90]];
    f.line(ck, 13, INK); f.line(ck, 9.5, '#3e3226'); f.line(ck.slice(0, 3).map(q => add(q, [-2, -1])), 1.2, '#7a6a52', { op: 0.6 });
    for (let i = 0; i < 5; i++) f.line([add(ck[0], [-7, 6 + i * 2.4]), add(ck[0], [7, 4 + i * 2.4])], 1.6, '#7a6a52', { straight: true });
    chainLinks(f, [500, 92], [500, 112], 3, IRON);
    const bl = [500, 114];
    f.part([add(bl, [-5, 0]), add(bl, [5, 0]), add(bl, [9, 6]), add(bl, [11, 18]), add(bl, [16, 28]), add(bl, [17, 32, 1]), add(bl, [-17, 32, 1]), add(bl, [-16, 28]), add(bl, [-11, 18]), add(bl, [-9, 6])], { fill: IRON, tex: T('mottle'), texOp: 0.5, shade: 0.45, inkW: 1.4 });
    f.part(ell(add(bl, [0, 32]), 17, 4, 0, 14), { fill: '#141210', inkW: 1.1, cast: false, hatch: false }); f.line(ell(add(bl, [0, 32]), 17, 4, 0, 14).slice(0, 8), 3, '#4a4c4e'); f.line(ell(add(bl, [0, 31]), 17, 4, 0, 14).slice(1, 7), 1, '#8a8c8e', { op: 0.7 }); // a clean thick iron lip
    f.part(ell(add(bl, [2, 34]), 3.4, 3.4, 0, 8), { fill: IRON_D, inkW: 0.9, cast: false }); // clapper
    f.line([add(bl, [-8, 8]), add(bl, [-12, 26])], 1.2, '#8a8c8e', { op: 0.55 });
    for (const [q, r] of [[[8, 16], 2.6], [[11, 21], 1.8], [[6, 24], 1.4], [[13, 26], 1.2]]) f.flat([add(bl, [q[0] - r, q[1] - r * 0.4]), add(bl, [q[0] + r * 0.6, q[1] - r]), add(bl, [q[0] + r, q[1] + r * 0.3]), add(bl, [q[0] - r * 0.2, q[1] + r])], '#5a3a22', { op: 0.7 }); // rust in flecks
    // rag strips knotted under the crook, hanging plumb
    for (const [dx, l, col] of (KE ? [[-4, 28, '#161616'], [2, 36, '#1e1e1c'], [7, 22, '#141414']] : [[-4, 40, ragL], [2, 54, '#4a4436'], [7, 34, ragM]])) { const t0 = add(ck[0], [dx, 18]); f.part([add(t0, [-3, 0]), add(t0, [3, 0]), add(t0, [4, l * 0.6]), [...add(t0, [2, l]), 1], add(t0, [-1, l * 0.8]), [...add(t0, [-3, l * 0.9]), 1]], RG(col, { inkW: 1.1, cast: false })); }
    f.part(ell(add(ck[0], [0, 20]), 6, 4, 0, 8), RG(KE ? '#1e1e1c' : ragL, { inkW: 1, cast: false }));
    if (KE) { const pc = lp(s0, s1, 0.785, 0); candles(pc, 0, true); for (let i = 0; i < 3; i++) f.line([add(pc, [-8, 12 + i * 3.2]), add(pc, [8, 10 + i * 3.2])], 1.8, '#8a7a5a', { straight: true }); f.line([add(pc, [-8, 10]), add(pc, [-2, 22]), add(pc, [8, 9])], 1.3, '#6a5a40', { op: 0.8 }); } // the mourner's candles: the wax plate lashed to the staff below the crook, carried before the dead
  }
  // ---- far arm raised high in front
  f.bone('upperarm_f');
  f.part(ragLimb(f, SF, lerp(SF, EF, CW ? 0.5 : 0.95), 38, 40, { depth: 6, teeth: 4 }), RG(sleeve, CW ? { shadow: linenS, texOp: 0.35 } : {}));
  split(f, () => f.part(chain([lerp(SF, EF, CW ? 0.45 : 0.85), EF, WF], [32, 34, 28], { bq: [[1, 0.3, 0.12]] }), SKN()), [['upperarm_f', side(EF, mul(elb(SF, EF, WF), -1), 17)], ['forearm_f', side(EF, elb(SF, EF, WF), 17)]]);
  if (CW) f.part(ell(EF, 18, 16, 0.4, 12), SKN({ inkW: 1.2, cast: false })); // the elbow, rounded
  f.bone('forearm_f');
  if (CW) { const scar = mix(skin, '#f4e8d8', 0.32); for (const [t, o, l] of [[0.14, -7, 7], [0.22, -8, 6], [0.3, -7, 7], [0.38, -8, 5], [0.46, -7, 6], [0.18, 3, 6], [0.26, 4, 7], [0.34, 3, 5], [0.42, 4, 6], [0.5, 3, 6], [0.56, -7, 5]]) { const c0 = lp(EF, WF, t, o), a = lp(EF, WF, t - 0.012, o - l / 2), m = lp(EF, WF, t + 0.004, o), b2 = lp(EF, WF, t + 0.022, o + l / 2); f.line([a, m, b2].map(v => add(v, [0.5, 1.1])), 0.9, '#7a5444', { op: 0.5 }); f.line([a, m, b2], 1.4, scar, { op: 0.95 }); } const s0 = lp(EF, WF, 0.64, -9), s1 = lp(EF, WF, 0.65, -3), s2 = lp(EF, WF, 0.665, 2), s3 = lp(EF, WF, 0.675, 8); f.line([s0, s1, s2, s3], 1.3, '#5a0e08'); f.line([s1, s2], 0.6, '#e8a898', { op: 0.6 }); f.flat(ell(add(s3, [0.5, 2.5]), 1.8, 2.3, 0, 8), BLOOD_F); } // tally cuts, one per bargain: short healed nicks a shade paler than the skin in two offset rows bowing round the forearm; the newest a ragged slit with a bead of blood
  if (!CW) for (let i = 0; i < 4; i++) { const t = 0.16 + i * 0.13, pts = [lp(EF, WF, t, -15), lp(EF, WF, t + 0.045, 0), lp(EF, WF, t + 0.075, 15)]; f.line(pts, 3.6, INK); f.line(pts, 2.2, '#8a7a5a'); }
  if (KE) { f.part(limb(lerp(EF, WF, -0.08), lp(EF, WF, 0.24, 0), 17, 15, { steps: 6, capK: 0.6, p: [[0.4, 0.2, 0.08]], q: [[0.6, 0.2, 0.08]] }), { fill: '#2c2519', maxShade: 5, inkW: 1.3, cast: false }); for (const t of [0.04, 0.11, 0.18]) f.line([lp(EF, WF, t, -14), lp(EF, WF, t + 0.03, 0), lp(EF, WF, t, 13)], 1.2, '#0c0a08', { op: 0.75 }); f.line([lp(EF, WF, 0.0, -14), lp(EF, WF, 0.2, -13)], 1, '#5e5242', { op: 0.6 }); } // the gown's black sleeve shoved up into a bunched cuff below the elbow
  if (!CW) f.part(ell(lp(EF, WF, 0.3, 14), 4, 4, 0, 8), { fill: '#8a7a5a', inkW: 1, cast: false });
  const pp = [WN[0] + 4, WN[1] - 40];
  const pa = Math.atan2(pp[1] - 34 - WF[1], pp[0] - WF[0]);
  if (PB) {
    // the bone knife: a long blade ground from a rib, nicked, bloodied at the edge and point; cord-bound grip, knucklebone pommel
    f.bone('pin');
    const d = [Math.cos(pa), Math.sin(pa)], n = [-d[1], d[0]], K = (x, y) => add(add(WF, mul(d, x)), mul(n, y));
    f.part([K(-30, -6), K(-14, -8), K(-14, 8), K(-30, 6)], { fill: '#4a3a28', inkW: 1.2, cast: false, shade: 0.4 });
    f.part(ell(K(-33, 0), 7, 6, pa, 10), { fill: '#d6ccb0', inkW: 1.1, cast: false, shade: 0.4 }); // knucklebone pommel
    f.part([K(10, -7), K(34, -9.5), K(58, -9), K(76, -5), K(88, 1, 1), K(70, 3.5), K(46, 5), K(22, 6), K(10, 7)], { fill: '#e8dfc6', tex: T('hatch'), texOp: 0.15, shade: 0.3, maxShade: 5, inkW: 1.4 }); f.line([K(12, -6), K(34, -8.4), K(58, -8), K(76, -4.2)], 1.3, '#fffaee');
    f.line([K(14, -1), K(50, -3), K(80, -1)], 1.1, '#a89a76', { op: 0.7 }); f.line([K(14, 6), K(46, 4.6), K(70, 3.2), K(86, 1.4)], 1.4, '#6a5a38', { op: 0.8 }); // the bone's groove; the edge, darker where it was ground
    for (const x of [30, 44, 62]) f.flat([K(x, 6.5), K(x + 3, 3.5), K(x + 6, 6)], '#2a2016'); // nicks in the edge
    f.flat([K(54, 4), K(76, 0), K(88, 2), K(70, 4.6), K(56, 6.2)], BLOOD, { op: 0.85 }); f.flat([K(80, 1), K(88, 2), K(82, 3)], BLOOD_F);
    f.flat([K(64, 6), K(66, 6), K(65.5, 14), K(64.4, 14)], BLOOD, { op: 0.8 }); // a drop hanging from the edge
    f.part([K(-14, -8), K(10, -9), K(12, 9), K(-14, 8)], { fill: '#3a2a1c', inkW: 1.2, cast: false, shade: 0.4 }); // grip
    for (let i = 0; i < 5; i++) f.line([K(-12 + i * 5, -8), K(-9 + i * 5, 8)], 1.6, '#8a7a5a', { straight: true });
  } else if (MH) {
    // the cracked hand mirror, held up and turned on the foe, its cord looped round the wrist
    f.bone('mirror');
    const gM = B.gripAngle(WF, EF, -Math.PI / 2, { name: 'mirror handle' }), ax = [Math.cos(gM.axis), Math.sin(gM.axis)];
    const h0 = add(WF, mul(ax, -26)), h1 = add(WF, mul(ax, 34)), mc = add(WF, mul(ax, 72)), ma = gM.axis + Math.PI / 2;
    f.part(limb(h0, h1, 10, 12, { steps: 6, capK: 0.6 }), { fill: '#3a2c20', tex: T('wood'), texOp: 0.4, shade: 0.4, inkW: 1.3 });
    f.part(ell(h0, 6, 5, ma, 10), { fill: '#5a5c58', inkW: 1, cast: false });
    // its cord: from the handle's end to a closed loop round the wrist
    const wl = lp(EF, WF, 0.74, 0), wa = Math.atan2(WF[1] - EF[1], WF[0] - EF[0]);
    f.line(ell(wl, 5, 15, wa, 12).concat([ell(wl, 5, 15, wa, 12)[0]]), 2.6, INK); f.line(ell(wl, 5, 15, wa, 12).concat([ell(wl, 5, 15, wa, 12)[0]]), 1.4, '#8a7a5a');
    f.line([h0, add(h0, [-4, 12]), add(h0, [-12, 18]), add(lp(EF, WF, 0.74, 14), [0, 2])], 1.6, '#8a7a5a');
    // turned on the foe, so we see it nearly edge-on: the dark horn back and a sliver of cold glass on its far face
    const mA = ma - Math.PI / 2 + 0.12, nrm = [Math.cos(mA + Math.PI / 2), Math.sin(mA + Math.PI / 2)];
    f.part(ell(add(mc, rot([40, 0], mA)), 4.5, 4.5, 0, 8), { fill: '#4a3424', inkW: 1.1, cast: false }); f.part(ell(mc, 38, 13, mA, 24), { fill: '#4a3424', tex: T('mottle'), texOp: 0.5, shade: 0.45, inkW: 1.5 }); // horn back
    f.line(ell(mc, 38, 13, mA, 24).slice(1, 12), 2.4, '#c8a272', { op: 0.95 }); f.line(ell(mc, 30, 8, mA, 18).slice(1, 9), 1.2, '#1e140c', { op: 0.7 }); // the turned rim catching the light; a turning ring on the back
    const gc = add(mc, mul(nrm, 7)), gl = ell(gc, 31, 8, mA, 20);
    f.part(gl, { fill: '#7e8a90', inkW: 1.1, cast: false, hatch: false, maxShade: 10 }); // the glass, a sliver
    f.line([add(gc, rot([-22, -1], mA)), add(gc, rot([6, -2.5], mA))], 1.4, '#d0d8dc', { op: 0.7 }); { const ck = [[-12, -6], [-6, -1], [-1, -4], [5, 2], [10, -1], [16, 5]].map(q => add(gc, rot(q, mA))); f.line(ck, 1.3, '#1a2024'); f.line(ck.map(q => add(q, [0.8, -0.8])), 0.7, '#f0f6f8', { op: 0.8 }); } // a jagged crack across the glass, lit along one edge
    f.flat([add(gc, rot([-24, -2], mA)), add(gc, rot([-4, -3], mA)), add(gc, rot([-6, 1], mA)), add(gc, rot([-22, 2], mA))], '#e4eef0', { op: 0.75 }); // the sliver of glass catching the light
    f.line([add(gc, rot([6, -4.2], mA)), add(gc, rot([9, 0], mA)), add(gc, rot([7, 4.2], mA))], 1.3, '#ffffff', { op: 0.9 }); f.line([add(gc, rot([7, -4.2], mA)), add(gc, rot([10, 0], mA))], 0.7, INK); // the crack, bright
    f.part(ell(add(mc, rot([-34, 0], mA)), 4, 4, 0, 8), { fill: '#5a5c58', inkW: 1, cast: false }); // pewter knob
  } else if (!DS) {
    const pin0 = add(WF, rot([-12, 0], pa)), pin1 = add(WF, rot([74, 0], pa));
    f.bone('pin');
    f.part(limb(pin0, pin1, 6, 1.5, { steps: 6, capK: 2 }), { fill: '#5e6266', inkW: 1.1, inkHeavy: 1.6, cast: false });
    f.line([add(pin0, rot([10, -1], pa)), add(pin0, rot([76, -0.5], pa))], 0.8, '#c8ccd0', { op: 0.7 });
    f.part(ell(pin0, 5, 5, 0, 8), { fill: '#3a3a3a', inkW: 1, cast: false });
  }
  f.bone('hand_f');
  if (DS) B.grip(f, WF, EF, -Math.PI / 2, 19, skin, { shadow: skinS, tex: T('mottle'), name: 'bell staff' });
  else if (MH) B.grip(f, WF, EF, -Math.PI / 2, 19, skin, { shadow: skinS, tex: T('mottle'), name: 'mirror handle' });
  else B.grip(f, WF, EF, pa + Math.PI, 19, skin, { shadow: skinS, tex: T('mottle'), name: 'hexweaver pin' });
  // ---- legs
  const shin = (K0, A, wt, tint, sfx) => {
    const top = lerp(K0, A, 0.12);
    split(f, () => bareLeg(f, top, A, 1, 44, wt, SKN({ fill: mix(skin, '#4a3a2a', tint) })), [['shin' + sfx, side(A, mul(ankle(K0, A), -1), 17)], ['foot' + sfx, side(A, ankle(K0, A), 17)]]);
    f.bone('shin' + sfx);
    f.part([lp(top, A, 0.0, -wt * 0.56), lp(top, A, 0.0, wt * 0.56), lp(top, A, 0.62, wt * 0.5), lp(top, A, 0.7, -wt * 0.58)], RG('#5a5040', { inkW: 1.3, cast: false, k: 0.4 }));
    for (let i = 0; i < 4; i++) f.line([lp(top, A, 0.06 + i * 0.15 + f.r() * 0.03, -wt * 0.56), lp(top, A, 0.16 + i * 0.15, wt * 0.5)], 1.3, INK, { op: 0.6 });
    f.line([lp(top, A, 0.3, -wt * 0.2), lp(top, A, 0.4, wt * 0.1)], 1, '#8a7c60', { op: 0.6 });
    f.stroke([lp(top, A, 0.66, -10), lp(top, A, 0.76, -16), lp(top, A, 0.86, -10)], 2.4, '#5a5040');
  };
  shin(KF, AF, 40, 0.3, '_f');
  split(f, () => f.part(chain([HFp, KF, lerp(KF, AF, 0.14)], [56, 46, 40], { bq: [[0, 0.5, 0.14]] }), RG(rag)), [['thigh_f', side(KF, mul(elb(HFp, KF, AF), -1), 23)], ['shin_f', side(KF, elb(HFp, KF, AF), 23)]]);
  shin(KN, AN, 42, 0.2, '_n');
  split(f, () => f.part(chain([HNp, KN, lerp(KN, AN, 0.14)], [60, 48, 42], { bp: [[0, 0.5, 0.14]] }), RG(rag)), [['thigh_n', side(KN, mul(elb(HNp, KN, AN), -1), 24)], ['shin_n', side(KN, elb(HNp, KN, AN), 24)]]);
  // ---- skirt and torso
  const torso = [[352, 398], [376, 426], [380, 476], [372, 522], [360, 560], [316, 586], [256, 588], [216, 574], [206, 534], [212, 488], [228, 446], [252, 414], [290, 396], [326, 390]];
  if (PD) {
    // pedlar: the rag kirtle stays, under a short belted leather jerkin
    f.bone('skirt');
    strips([214, 574], [306, 588], 5, 92, ragM);
    strips([304, 584], [408, 612], 4, 66, ragM);
    f.bone('torso');
    f.part(torso, { fill: '#4a3626', tex: T('mottle'), texOp: 0.45, shade: 0.42, shadow: '#140e08' });
    f.bone('skirt');
    f.part([[372, 534], [384, 560], [392, 600, 1], [360, 604], [330, 598, 1], [300, 606], [262, 600, 1], [230, 604], [204, 590, 1], [208, 534]], { fill: '#4a3626', tex: T('mottle'), texOp: 0.45, shade: 0.42, shadow: '#140e08' }); // the jerkin's skirts
    f.stroke([[300, 548], [298, 604]], 1.6, '#1e140c'); f.stroke([[350, 548], [360, 600]], 1.6, '#1e140c');
    f.bone('torso');
    f.stroke([[244, 446], [254, 486], [250, 524]], 2, '#140e08');
    f.line([[370, 420], [376, 470], [368, 530]], 2, INK); // the front opening
    for (let i = 0; i < 6; i++) f.part(ell([370 + (i < 2 ? 2 : 3), 428 + i * 18], 3.2, 3.2, 0, 8), { fill: '#6a5a40', inkW: 0.9, cast: false }); // horn buttons
    f.part([[300, 394], [340, 388], [364, 400], [360, 414], [330, 406], [298, 410]], { fill: '#3e2c1e', shade: 0.4, inkW: 1.2, cast: false }); // standing collar
    f.stitches([[214, 500], [226, 452], [250, 420]], '#8a7a5a');
  } else if (CW) {
    // the cut-wife: pale shift, a sleeveless front-laced leather bodice, a green-black kirtle kilted up into the belt
    f.bone('torso');
    f.part(torso, { fill: linen, tex: T('weave'), texOp: 0.3, shade: 0.42, shadow: linenS });
    f.bone('skirt');
    f.part(skirtPoly(664), { fill: '#b2a88e', maxShade: 10 });
    f.stroke([[400, 600], [410, 640], [408, 664]], 1.4, '#7a7058'); f.flat([[372, 650], [392, 646], [396, 660], [376, 662]], '#6a5a3a', { op: 0.35 }); // a fold and a stain on the shift
    for (let k = 0; k + 1 < lastHem.length; k++) { const q0 = lastHem[k], q1 = lastHem[k + 1], h0 = 2 + f.r() * 4, h1 = 2 + f.r() * 4; f.flat([add(q0, [0, -1]), add(q1, [0, -1]), add(q1, [0, -h1]), add(lerp(q0, q1, 0.5), [0, -1.5 - f.r() * 5]), add(q0, [0, -h0])], '#4a3a24', { op: 0.5 }); f.flat([add(lerp(q0, q1, 0.4), [0, -0.5]), add(lerp(q0, q1, 0.5), [0, 2.5]), add(lerp(q0, q1, 0.6), [0, -0.5])], '#000', { op: 0.35 }); } // mud splashed up the hem, a torn nick or two
    f.stroke([[392, 572], [420, 620], [430, 656]], 1.6, '#7a7058'); f.stroke([[360, 580], [376, 630], [380, 664]], 1.6, '#7a7058');
    const kirtle = [[336, 538], [360, 556], [392, 584], [420, 610], [434, 634], [420, 646, 1], [380, 650], [356, 652], [326, 656], [296, 652, 1], [262, 656], [236, 646, 1], [208, 634], [190, 612], [192, 580], [206, 540]];
    f.part(kirtle, RG('#26302a', { maxShade: 10 }));
    f.flat([[206, 540], [250, 548], [244, 652], [208, 634], [190, 612], [192, 580]], '#000', { op: 0.28 });
    f.stroke([[336, 544], [340, 590], [350, 640]], 1.8, '#141a14'); f.stroke([[326, 548], [296, 604], [288, 646]], 1.4, '#141a14'); for (const e of [[222, 638], [250, 650], [268, 652]]) f.stroke([[206, 594], lerp([214, 594], e, 0.5).map((v, i) => v + (i ? 0 : 6)), e], 1.6, '#141a14'); // folds pulled up to the tuck
    f.part([[192, 536], [212, 532], [224, 540], [222, 562], [212, 586], [202, 612, 1], [192, 594], [182, 578], [178, 558], [182, 544]], RG('#2e382f', { maxShade: 10, inkW: 1.4, cast: false })); f.line([[188, 542], [204, 536], [218, 542]], 2, '#5a6a54', { op: 0.75 }); for (const e of [[182, 572], [194, 596], [212, 584]]) f.stroke([e, lerp(e, [206, 540], 0.5), [206, 542]], 1.2, '#141a14'); f.line([[180, 566], [190, 590], [202, 610], [212, 586], [222, 560]], 2.2, '#4a5a46'); f.line([[181, 570], [191, 594], [202, 614]], 1, '#0c100a', { op: 0.7 }); f.line([[222, 560], [224, 546]], 2.2, '#4a5a46'); // the kirtle's swag hitched over the belt, a point hanging below the tuck, its hem running up into the belt
    for (const [e, w] of [[[432, 634], 1.8], [[396, 648], 1.2], [[356, 652], 1.5]]) f.stroke([[338, 542], lerp([338, 542], e, 0.5).map((v, i) => v + (i ? 0 : 4)), e], w, '#141a14'); f.line([[360, 556], [392, 584], [420, 610], [434, 634]], 7, '#1c241e'); f.line([[360, 552], [392, 580], [420, 606], [432, 628]], 1.4, '#5a6a54', { op: 0.7 }); f.part([[326, 546], [362, 546], [368, 556], [356, 566], [344, 562], [332, 566], [322, 556]], RG('#33402f', { maxShade: 4, inkW: 1.2, cast: false })); f.line([[326, 548], [346, 550], [364, 548]], 1.2, '#6a7a64', { op: 0.7 }); for (const [e, m2] of [[[420, 646], [392, 600]], [[392, 650], [372, 600]], [[364, 652], [352, 602]]]) { f.stroke([e, m2, [348, 564]], 2.2, '#0c100a'); f.line([add(e, [-3, -2]), add(m2, [-3, 0]), [345, 566]], 1, '#5a6a54', { op: 0.6 }); } for (let x = 352; x < 436; x += 8) f.line([[x, 652], [x - 1, 664]], 1, '#7a7058', { op: 0.7 }); // drag folds from the tuck; the lifted edge; the shift's gathers below
    if (false) for (const [q, w] of [[[336, 548], 14], [[352, 552], 12], [[322, 552], 12]]) f.part([add(q, [-w / 2, -6]), add(q, [w / 2, -6]), add(q, [w / 2 + 2, 6]), [...add(q, [0, 10]), 1], add(q, [-w / 2 - 2, 6])], RG('#2e382f', { inkW: 1.1, cast: false })); // the bunch tucked under the belt
    f.line([[198, 652], [228, 650], [262, 656], [296, 648], [326, 652], [356, 646], [378, 630]], 4, '#3a2a18', { op: 0.35 }); // mud on the hem
    f.bone('torso');
    const bod = [[362, 436], [378, 454], [382, 478], [374, 502], [360, 518, 1], [364, 532], [368, 542], [214, 542], [210, 526], [214, 506], [212, 480], [216, 458, 1], [234, 436], [266, 424], [300, 428], [334, 438]];
    f.part(bod, { fill: leath, maxShade: 10 });
    f.line([[330, 438], [344, 480], [336, 540]], 1.2, '#1a120a'); f.stitches([[334, 440], [348, 480], [340, 538]], '#8a7a5a'); f.line([[218, 458], [234, 438]], 1.2, '#6a5038', { op: 0.6 }); f.line([[362, 520], [372, 506]], 1.2, '#1a120a', { op: 0.7 }); f.line([[362, 437], [334, 438], [300, 428], [266, 424], [240, 434]], 3, '#2a1c12'); f.flat([[344, 440], [356, 440], [360, 536], [344, 536]], '#000', { op: 0.25 }); for (const [a, b2] of [[[268, 470], [282, 466]], [[318, 500], [330, 504]], [[236, 510], [246, 506]]]) f.line([a, b2], 1, '#6a5038', { op: 0.6 }); // a panel seam, the edge binding, staining at the lacing, scuffs
    f.flat([[212, 542], [208, 500], [220, 460], [240, 434], [262, 426], [254, 470], [250, 542]], '#000', { op: 0.3 }); f.line([[256, 428], [246, 470], [240, 510], [242, 540]], 1.3, '#1a120a'); f.stitches([[259, 430], [249, 470], [243, 510], [245, 538]], '#8a7a5a', 0.7); for (const [a, b2] of [[[226, 456], [238, 452]], [[218, 476], [232, 474]], [[222, 496], [234, 498]], [[262, 450], [276, 446]], [[270, 486], [284, 490]]]) f.line([a, b2], 1.1, '#1a120a', { op: 0.6 }); f.flat([[231, 469], [235, 467], [238, 470], [241, 469], [239, 474], [236, 477], [233, 474]], '#8a6a4a', { op: 0.45 }); // a back panel seam; creases where the hunch stretches the leather; a scuff f.flat([[366, 450], [378, 470], [372, 520], [362, 520], [360, 470]], '#fff', { op: 0.07 }); // shade at the back, light on the chest
    f.part([[300, 428], [312, 428], [318, 398], [306, 396]], { fill: leath, inkW: 1.1, cast: false, shade: 0.4 }); // shoulder strap
    f.stitches([[216, 500], [226, 462], [244, 438], [266, 428]], '#8a7a5a');
    f.line([[248, 456], [300, 470], [350, 474]], 1.2, '#1e140c', { op: 0.6 }); f.line([[242, 500], [296, 504], [352, 500]], 1.2, '#1e140c', { op: 0.55 }); // strain creases toward the lacing
    const LC = t => lerp([356, 442], [358, 534], t);
    for (let i = 0; i < 6; i++) { const a = add(LC(i / 6), [-6, 0]), b2 = add(LC((i + 1) / 6), [5, 0]), c2 = add(LC((i + 1) / 6), [-6, 0]), d2 = add(LC(i / 6), [5, 0]); f.line([a, b2], 1.4, '#c8b890'); f.line([d2, c2], 1.4, '#a89870'); f.flat(ell(a, 1.4, 1.4, 0, 6), INK); f.flat(ell(d2, 1.4, 1.4, 0, 6), INK); }
    f.flat([[356, 400], [372, 420], [360, 436], [330, 436], [310, 426], [322, 404]], '#7a7058', { op: 0.25 }); // shade in the shift's neck
    f.stroke([[352, 412], [340, 420], [326, 424], [314, 432]], 3, BLOOD, { op: 0.45 }); f.stroke([[350, 420], [336, 428], [326, 434]], 2, BLOOD, { op: 0.4 }); // wiped off the knife hand
  } else if (BR || SX || KE || SC || PG || TF || BK || PN) {
    // a fitted gown over a pale smock: the bride's faded moss to the shins; the sexton's and keener's dark wool;
    // the glass-witch's dull kirtle under a long sideless overgown
    const gcol = BR ? moss : SX ? dark : KE ? '#3a3024' : PG ? '#2c3428' : TF ? '#2a2826' : BK ? '#262c22' : PN ? '#2a2826' : '#4a4232', hy = SX ? 652 : BK ? 728 : PG || TF ? 704 : 716;
    f.bone('torso');
    if (!BK) f.part(torso, RG(gcol, { texOp: 0.4, cast: !KE }));
    if (!BK) f.stroke([[244, 446], [254, 486], [250, 524]], 2, '#10140e');
    f.bone('skirt');
    const sk = skirtPoly(hy);
    f.part(sk, RG(SC ? '#22281f' : gcol, { texOp: 0.4, maxShade: 10, cast: !KE && !BK }));
    if (!KE && !BK) f.flat([[210, 540], [252, 556], [240, 640], [226, hy + 2], [178, hy + 4], [182, hy - 50], [196, 604], [206, 566]], '#000', { op: 0.3 }); // the back of the skirt, away from the light
    for (const [a, b2, c2] of [[[426, 630], [404, hy - 6], [392, hy - 6]], [[424, 634], [368, hy - 5], [350, hy - 5]], [[340, 604], [330, hy - 4], [312, hy - 4]]]) { if (!KE && !BK) f.flat([a, b2, c2], '#000', { op: 0.42 }); }
    if (KE) { for (const [a, e, w] of [[[296, 556], [304, 646], 7], [[330, 558], [358, 644], 6], [[354, 560], [406, 630], 7]]) { f.flat([a, add(lerp(a, e, 0.5), [w * 0.5, 0]), e, add(lerp(a, e, 0.5), [-w * 0.5, 0])], '#000', { op: 0.26 }); f.line([a, lerp(a, e, 0.14)], 1.4, '#0c0a08', { op: 0.85 }); f.line([add(a, [-4, 1]), add(lerp(a, e, 0.35), [-5, 0])], 1, '#6e604a', { op: 0.45 }); } f.flat([[380, 596], [418, 610], [438, 642], [432, 676], [404, 660], [384, 624]], '#fff', { op: 0.05 }); f.flat([[392, 610], [420, 622], [432, 648], [426, 668], [404, 650]], '#fff', { op: 0.04 }); f.flat([[214, 566], [262, 580], [258, 708], [198, 712], [206, 620]], '#000', { op: 0.26 }); } // folds gathered at the belt, fading as soft wedges; the lit swell over the knee, the back in shade
    if (!BK && !KE) for (const pts of [[[396, 570], [404, 600], [400, 640]], [[384, 572], [388, 610]], [[410, 660], [414, 700]]]) f.stroke(pts, 1.6, '#0c0e0a'); // fold breaks on the front panel // wedge folds fanning from the knees, one hard edge each
    if (BK) { for (const [dx, op] of [[0, 0.1], [14, 0.1], [28, 0.08], [42, 0.06]]) f.flat([[208, 556], [222 + dx, 576], [234 + dx * 0.9, 650], [222 + dx * 0.8, 730], [182, 732], [184, 660], [196, 600]], '#000', { op }); f.stroke([[300, 560], [356, 592], [404, 616]], 5, '#000', { op: 0.3 }); f.flat([[306, 556, 1], [360, 586], [406, 608], [420, 628, 1], [372, 604], [318, 572]], '#c8d4b0', { op: 0.1 }); for (const [w, op] of [[44, 0.12], [28, 0.12], [14, 0.12]]) f.flat([[322 - w * 0.3, 640], [322 + w * 0.3, 640], [326 + w * 0.5, 726], [316 - w * 0.5, 726]], '#000', { op }); f.flat([[392, 612], [412, 622], [422, 648], [420, 690], [404, 680], [396, 646]], '#3e4a36', { op: 0.5 }); for (const [e, w] of [[[334, 668], 6], [[346, 694], 5]]) { f.stroke([[410, 642], lerp([410, 642], e, 0.5).map((v, i) => v + (i ? 5 : 0)), e], w, '#000', { op: 0.22 }); f.line([[408, 637], lerp([408, 637], e, 0.5).map((v, i) => v + (i ? 2 : 0)), add(e, [6, -6])], 1.2, '#3e4a36', { op: 0.5 }); } for (const [q, rx, ry, c2, op] of [[[228, 668], 14, 9, '#000', 0.12], [[262, 700], 18, 7, '#4a5a3e', 0.14], [[214, 706], 9, 12, '#3a2a18', 0.18], [[286, 652], 10, 6, '#4a5a3e', 0.1]]) f.flat(ell(q, rx, ry, 0.3, 10), c2, { op }); f.flat([[410, 622], [432, 640], [430, 660], [414, 650]], '#fff', { op: 0.07 }); } // drag folds pulled to the forward knee, a soft lit plane above; a deep fold hanging between the knees to mid-shin; the back half in shadow

    if (!KE && !BK) for (const pts of [[[258, 556], [250, 600], [236, 650], [232, hy]], [[300, 556], [306, 600], [312, 640], [312, hy + 4]], [[426, 630], [404, hy]], [[424, 634], [368, hy + 2]]]) f.stroke(pts, 2, '#0c0e0a');

    f.line(lastHem.slice(1, -1).map(q => add(q, [0, -6])), 5, '#3a2a18', { op: 0.3 }); // mud on the hem, inside the cloth
    f.bone('torso');
    if (BR) {
      f.part([[352, 398], [368, 414], [344, 432], [310, 430], [292, 416], [300, 400], [326, 392]], { fill: linen, tex: T('weave'), texOp: 0.3, shade: 0.4, inkW: 1.2, cast: false }); // the smock in the square neck
      f.line([[296, 416], [312, 432], [346, 434], [368, 414]], 2.4, '#5a6a4e'); // the neckline's guard
      f.stitches([[364, 440], [372, 490], [366, 532]], '#8a8a6a');
      for (const [q, w] of [[[250, 500], 14], [[330, 620], 18]]) { f.part([add(q, [-w / 2, -w / 2]), add(q, [w / 2, -w / 2 - 2]), add(q, [w / 2 + 1, w / 2]), add(q, [-w / 2, w / 2 + 1])], RG('#4a5640', { inkW: 1, cast: false, sharp: true })); f.stitches([add(q, [-w / 2, -w / 2]), add(q, [w / 2, -w / 2 - 2]), add(q, [w / 2 + 1, w / 2]), add(q, [-w / 2, w / 2 + 1]), add(q, [-w / 2, -w / 2])], '#9a9070', 0.8); } // patches
    }
    if (SX || PG) {
      f.stroke([[346, 430], [360, 470], [356, 510]], 2, '#0c0e0a');
      f.part([[352, 396], [380, 426], [392, 462], [378, 478, 1], [362, 466], [346, 486, 1], [330, 470], [300, 462], [270, 472], [240, 466], [222, 482, 1], [214, 456], [230, 424], [256, 404], [292, 392], [326, 386]], RG(capeCol, { shadow: '#060606', texOp: 0.4 }));
      f.stroke([[368, 430], [374, 470]], 1.8, '#060606'); f.stroke([[340, 420], [340, 476]], 1.8, '#060606');
      cord([[346, 398], [356, 410], [350, 420]], 1.6, '#6a5a40'); f.part(ell([352, 410], 3.6, 3, 0, 8), { fill: '#6a5a40', inkW: 1, cast: false }); // the cape's throat tie
      if (PG) for (const [q, k] of [[[372, 446], 0], [[356, 456], 1], [[364, 432], 2]]) token(q, k);
    }
    if (TF) {
      // the thief-finder's leather apron, tied at the waist, over the long kirtle
      f.bone('skirt');
      f.part([[300, 540], [372, 536], [392, 566], [418, 604], [428, 632], [426, 688, 1], [396, 694], [360, 690], [330, 696, 1], [300, 680], [296, 600]], { fill: '#4a3424', tex: T('mottle'), texOp: 0.45, shade: 0.45, shadow: '#140c06' });
      f.stroke([[330, 548], [336, 620], [340, 690]], 1.8, '#1e140c'); f.stroke([[374, 548], [392, 620], [398, 690]], 1.8, '#1e140c');
      f.flat([[330, 640], [360, 630], [372, 660], [340, 672]], '#2a1c10', { op: 0.35 }); // old stains
      f.bone('torso');
    }
    if (BK) {
      // a quilted jack (the common folk's armour of the period): linen padding stitched in vertical channels, to the hip,
      // buttoned up the front, standing collar; she means to stand in front and take the blow
      const jack = [[352, 398], [378, 422], [384, 450], [380, 476], [366, 518], [356, 534], [378, 568], [390, 608, 1], [364, 610], [356, 584], [342, 608], [304, 610], [300, 600, 1], [296, 612], [288, 616], [280, 613], [272, 617], [264, 614], [256, 618], [248, 615], [240, 619], [232, 616], [224, 620], [216, 617], [208, 620], [201, 615], [199, 604], [203, 594], [199, 584], [204, 574], [208, 564], [214, 556], [222, 542], [228, 528], [225, 517], [228, 506], [224, 494], [227, 483], [221, 472], [224, 460], [221, 448], [229, 438], [232, 430], [248, 424, 1], [252, 414], [290, 396], [326, 390]];
      f.part(jack, { fill: '#948a70', maxShade: 12, inkW: 1.6, cast: false }); f.flat([[318, 432], [352, 430], [362, 470], [348, 492], [322, 478]], '#3a3020', { op: 0.22 }); f.flat([[214, 514, 1], [368, 508, 1], [370, 538, 1], [214, 544, 1]], '#3a3020', { op: 0.2 }); // greased dark at the armpit and above the belt
      f.flat([[356, 580], [364, 606], [342, 606]], '#14160f', { op: 0.9 }); f.line([[364, 522], [354, 532], [344, 524]], 1.2, '#0c0e0a'); for (const y of [520, 556]) f.stroke([[234, y], [296, y + (y < 540 ? 4 : -4)], [352, y]], 1.4, '#3e3426', { op: 0.4 }); f.line([[366, 552], [356, 544], [346, 552]], 1.2, '#0c0e0a'); f.line([[230, 524], [240, 534], [252, 526]], 1.2, '#0c0e0a'); f.line([[232, 554], [242, 546], [254, 554]], 1.2, '#0c0e0a'); f.line([[300, 550], [301, 600]], 1.4, '#14160f'); f.flat([[300, 552], [306, 556], [306, 608], [300, 600]], '#000', { op: 0.2 }); f.line([[204, 618], [258, 611], [296, 609]], 1.4, '#d8ccb0', { op: 0.6 }); f.line([[304, 607], [342, 605]], 1.4, '#d8ccb0', { op: 0.6 }); // a vent at the hip so the skirt splays; the hem's turned edge // the split open at the front; drag folds into the belt
      f.flat([[228, 530], [224, 488], [224, 450], [252, 414], [264, 420], [256, 480], [254, 560], [258, 610], [204, 618]], '#000', { op: 0.48 }); f.flat([[352, 404], [374, 428], [378, 476], [366, 470], [360, 430]], '#fff', { op: 0.08 });
      for (let i = 0; i < 10; i++) { const u = i / 9, x = 220 + 142 * (1 - Math.pow(1 - u, 1.7)), top = 432 - u * 26 + (u > 0.6 ? (u - 0.6) * 40 : 0), bow = (0.5 - Math.abs(u - 0.45)) * 14 - (u < 0.3 ? 6 : 0), waist = 290 + (x - 290) * 0.86; const cp = [[x + 6, top], [x - bow, 470], [waist, 532], [x - 2 + (x > 330 ? (x - 330) * 0.2 : 0), 598]]; f.line(cp.map(q => add(q, [-3.5, 0])), 5, '#3e3426', { op: 0.22 }); if (i < 9) f.line(cp.map(q => add(q, [4.5, 2])), 4, '#c8bca0', { op: 0.26 }); f.line(cp, 1.3, '#3e3426', { dash: '3 2' }); } // the quilting channels, bowing round the ribs and the hunch, drawn in at the waist
      for (let k = 0; k < 5; k++) { const y = 430 + k * 20, xa = 362, xb = 374; f.line([[xa, y], [xb, y + 20]], 2.6, '#1e140c'); f.line([[xb, y], [xa, y + 20]], 2.6, '#1e140c'); f.line([[xa + 1, y + 1], [xb - 2, y + 18]], 0.8, '#7a5a3e', { op: 0.7 }); } for (let k = 0; k < 6; k++) { const y = 430 + k * 20; f.part([[359, y - 1.8], [366, y - 1.8], [366, y + 1.8], [359, y + 1.8]], { fill: '#6a5a40', inkW: 0.8, cast: false, sharp: true }); } f.line([[374, 428], [376, 476], [369, 520], [362, 536]], 2, INK); // laced up the front with a dark leather thong through small pegs

      f.part([[300, 394], [340, 386], [366, 398], [362, 414], [330, 404], [298, 410]], { fill: '#8a7e64', inkW: 1.2, cast: false, maxShade: 10 }); f.line([[300, 395], [340, 387], [366, 399]], 2.6, '#cfc4a8'); // the standing collar, a linen edge showing
      for (const [q, w, h, col] of [[[236, 474], 15, 12, '#5e6650'], [[318, 566], 20, 18, '#6a4a30']]) { const pt = [add(q, [0, 0]), add(q, [w, -3]), add(q, [w + 2, h]), add(q, [-1, h + 2])]; f.part(pt.map(v => [...v, 1]), { fill: col, maxShade: 10, inkW: 1, cast: false }); f.stitches(pt.concat([pt[0]]), '#9a8a6a', 0.8); } // patches
      const nails = [[[250, 412], -2.2], [[238, 428], -2.5], [[226, 446], -2.7], [[218, 466], -2.85], [[212, 488], -3.0], [[270, 402], -1.9], [[292, 396], -1.65], [[312, 392], -1.6], [[332, 390], -1.5]];
      const nail = spike;
      nails.forEach(([q, a], k) => { if (k === 6 || k === 8) return; nail(add(q, k >= 1 && k <= 4 ? [[0, 0], [-2, 0], [2, 0], [8, 0], [10, 0]][k] : [0, 0]), a + [0.1, -0.12, 0.06, -0.05, 0.14, 0.08, -0.1, 0.12, -0.06][k], [14, 10, 18, 12, 16, 11, 19, 13, 15][k]); }); { const q = [244, 418], a = -2.4, d = [Math.cos(a), Math.sin(a)], k0 = add(q, mul(d, 9)), d2 = rot(d, 0.7), t = add(k0, mul(d2, 7)); f.line([q, k0, t], 4.4, INK); f.line([q, k0, t], 2.6, '#3a3e40'); f.line([q, k0], 1, '#c8d0d4', { op: 0.8 }); } // one bent over // square iron nails driven out through the jack, a lit tip, puckered where each exits
    }
    if (PN) f.stroke([[346, 430], [360, 470], [356, 510]], 2, '#0c0e0a');
    if (KE) { f.flat([[216, 548, 1], [370, 540, 1], [374, 582, 1], [216, 590, 1]], '#000', { op: 0.28 }); for (const x of [256, 266, 281, 290, 306, 322, 330, 349, 362]) f.line([[x, 552], [x + 2, 574]], 1.2, '#0c0e0a', { op: 0.7 }); for (const x of [250, 302, 350]) f.flat([[x - 5, 718], [x, 706], [x + 5, 718]], '#000', { op: 0.5 }); f.line(lastHem.slice(1, -1).map(q => add(q, [0, -10])), 7, '#1e1c16', { op: 0.55 }); f.line(lastHem.slice(1, -1).map(q => add(q, [0, -15])), 1.2, '#4a4a40', { op: 0.5 }); } // gathers from the belt; a damp, muddied hem
    if (BK) { f.line(lastHem.slice(1, -1).map(q => add(q, [0, -6])), 6, '#2e241a', { op: 0.8 }); f.line(lastHem.slice(1, -1).map(q => add(q, [0, -10])), 1, '#7a6648', { op: 0.6 }); } // a turned hem band
    if (SC) {
      // the char-aina ("four mirrors"): iron-framed plates strapped over a quilted coat, as on Persian and Ottoman mirror
      // armour of the 15th-17th c.; hers are set with cracked looking-glass, to throw a curse back at its caster.
      // Seen from here: the breast plate on the real breastbone, near the chest's turning edge and narrowed by the turn;
      // the side plate on her near flank, facing us more squarely; the back and far plates out of sight.
      f.part(torso, { fill: '#2e2a24', tex: T('weave'), texOp: 0.4, shade: 0.45, shadow: '#0c0a08' }); // quilted coat
      for (let i = 0; i < 6; i++) f.line([[226 + i * 24, 430 + Math.abs(i - 2.5) * 4], [222 + i * 25, 578]], 1.2, '#14120e', { op: 0.6 }); // quilting
      const plate4 = (q, inset, crackAt, gone) => {
        const [a, b2, c2, d2] = q, I = (p0, k) => lerp(p0, lerp(lerp(a, b2, 0.5), lerp(c2, d2, 0.5), 0.5), k);
        f.part([[...a, 1], [...b2, 1], [...c2, 1], [...d2, 1]], { fill: IRON, tex: T('mottle'), texOp: 0.5, shade: 0.45, inkW: 1.5, inkHeavy: 2.6, sharp: true });
        const g = [I(a, inset), I(b2, inset), I(c2, inset), I(d2, inset)];
        f.part(g.map(p0 => [...p0, 1]), { fill: '#46525a', shade: 0.25, inkW: 1.2, cast: false, hatch: false, sharp: true });
        f.flat([g[0], lerp(g[0], g[1], 0.4), lerp(g[0], g[3], 0.35)], '#b8c4c8', { op: 0.5 }); f.flat([lerp(g[0], g[3], 0.55), lerp(g[0], g[1], 0.75), lerp(g[0], g[1], 0.9), lerp(g[0], g[3], 0.72)], '#8a969c', { op: 0.35 }); // a cold sheen in the top corner
        f.line([lerp(g[0], g[3], 0.75), lerp(g[0], g[1], 0.85)], 1.6, '#c4ccd0', { op: 0.35 });
        const ck = lerp(lerp(g[0], g[2], crackAt[0]), lerp(g[1], g[3], crackAt[1]), 0.5);
        for (const e of [lerp(g[0], g[1], 0.3), lerp(g[1], g[2], 0.6), lerp(g[2], g[3], 0.4), lerp(g[3], g[0], 0.7), g[2]]) { const m = add(lerp(ck, e, 0.5), [(f.r() - 0.5) * 6, (f.r() - 0.5) * 6]); f.line([ck, m, e], 1.2, INK, { op: 0.85 }); f.line([ck, m, e].map(v => add(v, [0.8, 0.8])), 0.6, '#d0d8dc', { op: 0.45 }); }
        if (gone) f.flat([ck, lerp(g[1], g[2], 0.6), lerp(ck, lerp(g[1], g[2], 0.6), 0.5).map((v, k) => v + (k ? 8 : 6)), lerp(g[2], g[3], 0.4)], '#2a2c2e', { op: 0.9 }); // a piece gone, the iron back showing
        for (const k of [0.15, 0.5, 0.85]) for (const [p0, p1] of [[a, b2], [d2, c2]]) f.rivet(I(lerp(p0, p1, k), inset * 0.5), 2, '#8a8c8e');
      };
      // side plate on the near flank (drawn first: the breast plate's edge overlaps it at the chest's turn)
      const SP = [[244, 446], [306, 440], [314, 532], [238, 536]], BP = [[322, 420], [374, 432], [382, 510], [320, 506]];
      plate4(SP, 0.18, [0.45, 0.55], true);
      plate4(BP, 0.2, [0.6, 0.4], false);
      // straps: breast plate to side plate under the arm; over the shoulder; round the waist; buckles
      const strapI = (pts, w = 7) => { f.line(pts, w + 2.4, INK); f.line(pts, w, '#4a3020'); f.line(pts, 1, '#7a5a3a', { op: 0.5, dash: '3 3' }); };
      strapI([[326, 424], [318, 408], [300, 398], [276, 404]]); // over the near shoulder to the back plate
      strapI([[322, 470], [312, 472]]); strapI([[320, 500], [314, 502]]);
      strapI([[238, 530], [214, 532]]); strapI([[382, 506], [388, 520]], 6);
      for (const q of [[318, 410], [316, 471], [316, 501]]) f.part([add(q, [-4, -5]), add(q, [4, -5]), add(q, [4, 5]), add(q, [-4, 5])], { fill: '#6a6c6e', inkW: 1, cast: false, sharp: true });
    }
  }
  // knotted cord belt hung with charms
  f.part([[210, 528], [288, 540], [370, 536], [372, 546], [288, 550], [208, 538]], { fill: '#7a6c50', tex: T('hatch'), texOp: 0.5, k: 0.6, cast: false });
  for (let i = 0; i < 7; i++) f.part(ell([220 + i * 24, 534 + (i < 3 ? i * 3 : 7)], 4.6, 4.6, 0, 8), { fill: '#6a5c40', inkW: 1, cast: false });
  f.line([[230, 538], [226, 556]], 1.2, '#3a2a1a');
  if (false) { // (moved to the forked stick)
    f.line([[226, 556], [226, 566]], 1.4, '#3a2a1a');
    smallPoppet(f, [216, 562], 0.9, S, { blood: true, fill: '#9a8450' }); smallPoppet(f, [236, 560], 0.95, S, { blood: true }); smallPoppet(f, [226, 566], 1.0, S, { blood: true, fill: '#a08a4a' });
  } else if (BK) { // cut purses taken from the foes she has turned, hung by their cut strings; her cutpurse's knife
    for (const [x, y, w, h, col, coin] of [[206, 560, 16, 20, '#5a3a22', 0], [227, 566, 14, 24, '#4a4a3a', 1], [246, 556, 12, 16, '#6a4a2a', 0]]) { const cx = x + w / 2; f.line([[cx - 3, y], [cx - 4, 544], [cx + 2, 538], [cx + 4, 548], [cx + 2, y]], 1.2, '#5a3a20'); f.part([[x + 3, y], [x + w - 3, y], [x + w, y + h * 0.6], [x + w * 0.7, y + h, 1], [x + w * 0.3, y + h, 1], [x, y + h * 0.6]], { fill: col, tex: T('mottle'), texOp: 0.4, inkW: 1.1, cast: false, shade: 0.4 }); f.line([[x + 2, y + 3], [x + w - 2, y + 3]], 1.4, '#2a1a0e'); for (let m = 0; m < 3; m++) f.line([[cx + 1, y + 1], [cx + 1 + (m - 1) * 2, y + 9 + m]], 0.8, '#7a5a3a'); if (coin) { f.line([[cx - 1, y + 7], [cx + 4, y + 3]], 2.4, '#2a2a26'); f.line([[cx - 0.6, y + 6.4], [cx + 3.6, y + 2.8]], 1.1, '#c8c8be'); } } // cut purses, each hung by its own cut string looped over the belt, the frayed ends hanging; a coin showing at one mouth

  } else if (PG) { // the pilgrim's scrip, a leather bag on a strap, a lead scallop on its flap; a dried gourd bottle
    f.part([[204, 552], [250, 548], [256, 600], [232, 612], [206, 604]], { fill: '#4a3424', tex: T('mottle'), texOp: 0.45, shade: 0.45, inkW: 1.3 });
    f.part([[202, 548], [252, 544], [254, 572], [228, 580], [204, 574]], { fill: '#5a4030', tex: T('mottle'), texOp: 0.4, shade: 0.4, inkW: 1.2, cast: false }); token([228, 564], 2, 0.9);
    f.part([[250, 556], [262, 554], [268, 566], [270, 590], [258, 600], [246, 590], [246, 568]], { fill: '#8a6a3a', shade: 0.45, inkW: 1.2, cast: false }); f.line([[254, 550], [256, 556]], 2, '#3a2a1a');
  } else if (TF) { // sieve and shears: the thief-finder's other method (the sieve turns at the thief's name)
    f.line([[226, 540], [228, 556]], 1.2, '#3a2a1a');
    f.part(ell([230, 580], 9, 26, 0.18, 16), { fill: '#7a6040', tex: T('wood'), texOp: 0.4, shade: 0.45, inkW: 1.3 }); // the sieve's rim, nearly edge-on
    f.part(ell([233, 580], 4, 22, 0.18, 12), { fill: '#3a2a1a', inkW: 0.9, cast: false, hatch: false }); f.line([[228, 560], [238, 600]], 0.7, '#8a7a5a', { op: 0.5 });
    const sh0 = [250, 556]; f.line([sh0, add(sh0, [-6, 14]), add(sh0, [-2, 22]), add(sh0, [6, 14]), sh0], 3, IRON); // the spring bow of the shears
    f.part([add(sh0, [-4, 20]), add(sh0, [0, 20]), add(sh0, [-2, 52, 1])], { fill: '#8a8c8e', inkW: 1, cast: false }); f.part([add(sh0, [0, 20]), add(sh0, [5, 20]), add(sh0, [3, 50, 1])], { fill: '#6a6c6e', inkW: 1, cast: false });
  } else if (SX) { // a horn-paned hand lantern for crying the dead by night
    f.line([[226, 540], [226, 556]], 1.4, IRON_D);
    f.part([[214, 556], [238, 556], [240, 566], [212, 566]], { fill: IRON, inkW: 1.1, cast: false, shade: 0.4 });
    f.part([[214, 566], [238, 566], [238, 598], [214, 598]], { fill: '#8a6a3a', inkW: 1.2, cast: false, shade: 0.35, sharp: true }); f.flat([[218, 570], [234, 570], [234, 594], [218, 594]], '#c89a4a', { op: 0.35 });
    for (const x of [214, 226, 238]) f.line([[x, 566], [x, 598]], 2, IRON_D);
    f.part([[212, 598], [240, 598], [236, 606], [216, 606]], { fill: IRON, inkW: 1.1, cast: false });
  } else if (BR) { // her bridal posy, long dried: rosemary, rue and a twist of ribbon
    f.line([[226, 540], [226, 552]], 1.2, '#3a2a1a');
    for (let i = 0; i < 7; i++) { const a = -1.9 + i * 0.12, q = [226, 556]; f.line([q, add(q, [Math.cos(a) * -30, Math.sin(a) * -26 + 40])], 1.4, i % 2 ? '#4a5a36' : '#6a5a3a'); }
    f.part([[220, 552], [232, 552], [234, 566], [218, 566]], { fill: '#4a5640', inkW: 1, cast: false, shade: 0.4 });
    for (const q of [[214, 594], [232, 600], [222, 590]]) f.part(ell(q, 4, 3.4, 0.3, 8), { fill: '#6a4a3a', inkW: 0.9, cast: false, shade: 0.4 }); // dead flower heads
  } else if (PD) { // a small pedlar's box of wares, iron-cornered
    f.line([[226, 540], [226, 552]], 1.2, '#3a2a1a');
    f.part([[212, 552], [242, 552, 1], [242, 584, 1], [212, 584, 1]], { fill: '#5a4430', tex: T('wood'), texOp: 0.4, inkW: 1.2, cast: false, shade: 0.4 });
    for (const q of [[212, 552], [242, 552], [242, 584], [212, 584]]) f.part(ell(q, 3, 3, 0, 6), { fill: IRON, inkW: 0.8, cast: false });
    f.line([[212, 562], [242, 562]], 1, INK, { op: 0.6 }); f.part(ell([227, 568], 2.6, 3, 0, 6), { fill: IRON_D, inkW: 0.8, cast: false });
  } else if (!KE) { f.part([[218, 554], [234, 554], [238, 600], [228, 608], [216, 600]], { fill: '#5a6a3a', tex: T('hatch'), inkW: 1.2 }); f.line([[214, 562], [240, 562]], 2, '#6a5428'); }
  f.line([[262, 544], [262, 560]], 1.2, '#3a2a1a');
  f.part([[252, 560], [272, 558], [276, 572], [266, 582], [256, 576]], { fill: bone, inkW: 1.2, cast: false }); f.flat(ell([262, 568], 3, 3, 0, 6), '#1a1410'); f.part([[270, 572], [284, 582], [270, 578]], { fill: bone, inkW: 1, cast: false });
  if (BK) { smallPoppet(f, [372, 542], 1.05, S, { fill: '#a68e4e' }); f.part([[292, 539], [302, 539], [301, 578], [297, 586], [293, 578]], { fill: '#3a2a1c', inkW: 1.1, cast: false, shade: 0.4 }); f.part([[294, 525], [300, 525], [301, 536], [293, 536]], { fill: '#cbbd98', inkW: 1, cast: false, maxShade: 2 }); f.line([[295, 528], [299, 528]], 0.8, '#7a6a4a'); f.line([[295, 532], [299, 532]], 0.8, '#7a6a4a'); f.line([[290, 538], [304, 538]], 2.6, INK); f.line([[290.6, 537.5], [303.4, 537.5]], 1.4, '#5a5e60'); f.part([[286, 539], [308, 540], [308, 549], [286, 548]], { fill: '#7a6c50', tex: T('hatch'), texOp: 0.5, inkW: 1, cast: false, maxShade: 2 }); f.line([[287, 541], [307, 542]], 0.8, '#a8987a', { op: 0.7 }); } // the poppet, at the belt now that the hand holds the buckler
  if (PB || DS) {
    // straw poppets hung from the belt (the pactbound's smeared with her blood)
    smallPoppet(f, [296, 548], 1.15, S, { pin: DS }); if (PB) poppetBlood([296, 548], 1.15, 3);
    smallPoppet(f, [372, 542], 1.0, S, { fill: '#968048' }); if (PB) poppetBlood([372, 542], 1.0, 1);
  } else if (!BK) {
    f.line([[296, 548], [296, 562]], 1.2, '#3a2a1a');
    f.part([[290, 562], [302, 562], [306, 590], [286, 590]], { fill: '#3a5a4a', shade: 0.3, inkW: 1.2, hatch: false }); f.part([[292, 556], [300, 556], [300, 563], [292, 563]], { fill: '#8a6a4a', sharp: true, inkW: 1, cast: false });
  }
  f.part([[328, 548], [356, 546], [358, 580], [330, 582]], { fill: '#3a2a1c', tex: T('mottle'), k: 0.6 }); f.flat(ell([344, 582], 9, 3, 0, 8), '#2a1a10', { op: 0.6 });
  f.line([[316, 546], [318, 562]], 1.2, '#2b2119');
  G.badge(f, [318, 562], 9, '#74777b', 0);
  // ---- bone-white shawl (base only; no concept keeps it)
  if (false) {
  f.part([[256, 408], [298, 392], [346, 396], [374, 420], [372, 450], [354, 464, 1], [336, 450], [318, 480, 1], [300, 458], [278, 484, 1], [260, 462], [236, 474, 1], [232, 436]], RG(bone, { texOp: 0.45, shadow: '#5a5040' }));
  for (let i = 0; i < 6; i++) f.line([[240 + i * 20, 468 + (i % 2) * 8], [238 + i * 20, 482 + (i % 2) * 8]], 1.2, '#7a6a4a');
  f.flat([[280, 426], [310, 420], [312, 436], [282, 442]], '#5a4a2a', { op: 0.25 });
  f.part(ell([362, 440], 9, 8, 0.3, 10), RG(mix(bone, '#000', 0.12), { inkW: 1.2 }));
  f.stroke([[360, 446], [368, 472], [362, 496]], 5, mix(bone, '#000', 0.1));
  }
  // ---- lashings that hold the back kit on
  if (SX) { cord([[212, 452], [262, 470], [318, 492], [368, 504]], 2.4); }
  if (PD) { cord([[214, 458], [270, 472], [330, 490], [374, 500]], 2.2); }
  if (CW) { const X = y => 196 + (604 - y) / 304 * 62; for (const y of [430, 522]) { const x = X(y); cord([[x - 8, y - 4], [x + 8, y + 2]], 1.8, '#7a6a4a'); cord([[x - 8, y + 4], [x + 8, y - 2]], 1.8, '#7a6a4a'); } cord([[X(430) + 6, 432], [262, 440], [300, 452], [340, 466], [354, 470]], 2, '#7a6a4a'); cord([[X(522) + 6, 524], [226, 530]], 2, '#7a6a4a'); const bx = X(534); f.part([[bx - 9, 528], [bx + 9, 528], [bx + 9, 546], [bx - 9, 546]].map(v => [...v, 1]), { fill: '#4a3424', inkW: 1.2, cast: false, maxShade: 10 }); f.line([[bx - 7, 531], [bx + 7, 531]], 1, '#7a5a3a', { dash: '2 2' }); } // lashed at the back, the cord running round the bodice to the lacing; the foot seated in a leather loop at the belt
  if (TF) { cord([[220, 428], [280, 420], [340, 432], [378, 470], [372, 520]], 3, '#4a3020'); }
  if (PN) { cord([[226, 430], [290, 446], [350, 464], [378, 470]], 3.4, '#4a3020'); cord([[222, 520], [300, 530]], 3.4, '#4a3020'); } // the carrying straps
  // ---- head
  f.bone('head');
  f.part(limb([318, 400], add(HC, [-18, 24]), 32, 28), SKN());
  const hf = B.head(f, HC, H, hA, {
    skin, jaw: 0.96, chin: 0.04, nose: 1.24, hook: 0.9, mouth: 'smirk', squint: 0.6, browDown: 0.07, age: true, gaunt: true, glint: true, iris: '#3a4a2a',
    hairCol: hair, noEar: true,
    hair: BK ? [[-0.36, 0.26], [-0.47, 0.04], [-0.47, -0.26], [-0.32, -0.48], [-0.04, -0.56], [0.16, -0.48], [0.22, -0.38], [0.06, -0.4], [-0.08, -0.36], [-0.2, -0.24], [-0.28, -0.04], [-0.3, 0.22]] : [[-0.52, 0.42], [-0.62, 0.06], [-0.54, -0.28], [-0.32, -0.5], [-0.04, -0.58], [0.2, -0.5], [0.34, -0.36], [0.24, -0.3], [0.2, -0.2], [0.08, -0.3], [-0.04, -0.22], [-0.16, -0.32], [-0.24, -0.08], [-0.3, 0.2], [-0.38, 0.5]],
    hairLines: BK ? [[[0.18, -0.44], [-0.14, -0.52], [-0.44, -0.46]], [[0.1, -0.38], [-0.2, -0.44], [-0.46, -0.42]], [[-0.3, 0.2], [-0.42, -0.06], [-0.48, -0.36]], [[-0.22, 0.12], [-0.36, -0.1], [-0.44, -0.36]], [[-0.1, -0.22], [-0.32, -0.32], [-0.46, -0.4]]] : [[[-0.46, -0.1], [-0.3, -0.34], [-0.06, -0.46]], [[-0.52, 0.2], [-0.44, -0.02], [-0.3, -0.22]], [[-0.4, 0.4], [-0.34, 0.1]]],
  });
  f.flat(hf([[0.2, 0.265], [0.33, 0.215], [0.34, 0.25], [0.24, 0.29]]), '#2a0e0a');
  f.flat(hf([[0.25, 0.257], [0.27, 0.25], [0.275, 0.27], [0.255, 0.275]]), '#d8ccb0'); f.flat(hf([[0.3, 0.236], [0.32, 0.228], [0.325, 0.248], [0.305, 0.255]]), '#c8bc98');
  f.line(hf([[0.33, 0.2], [0.36, 0.17]]), 1.1, INK, { op: 0.7 });
  f.flat(hf(ell([0.25, 0.08], 0.02, 0.02, 0, 6)), '#4a3020');
  if (HOOD) {
    // a ragged rag hood, slumped forward at the peak; mirror shards stitched on, catching a dim cold light
    const hood = [[0.5, -0.28, 1], [0.5, -0.46], [0.3, -0.66], [-0.06, -0.78], [-0.46, -0.68], [-0.74, -0.32], [-0.84, 0.16], [-0.76, 0.56], [-0.66, 0.84, 1], [-0.6, 0.62], [-0.5, 0.86, 1], [-0.44, 0.6], [-0.34, 0.74, 1], [-0.3, 0.44], [-0.26, 0.1], [-0.26, -0.24], [-0.1, -0.44], [0.16, -0.5], [0.34, -0.4]];
    f.part(hF(hood), RG('#262e22', { shadow: '#0c100a' }));
    f.stroke(hF([[-0.58, -0.4], [-0.64, 0.0], [-0.6, 0.4]]), 2.4, '#0a0c08'); f.stroke(hF([[-0.2, -0.64], [0.1, -0.6], [0.36, -0.46]]), 2, '#0a0c08'); f.stroke(hF([[-0.42, -0.2], [-0.46, 0.2], [-0.42, 0.56]]), 1.8, '#0a0c08');
    f.part(hF([[0.3, -0.42], [0.48, -0.42], [0.56, -0.3], [0.52, -0.2], [0.42, -0.28], [0.3, -0.34]]), RG('#2e3628', { inkW: 1.1, cast: false })); // the slumped peak's fold
    f.part(hF([[-0.5, -0.16], [-0.38, -0.2], [-0.36, 0.02], [-0.52, 0.04]]), RG('#3a3428', { inkW: 1, cast: false, sharp: true })); f.stitches(hF([[-0.5, -0.16], [-0.38, -0.2], [-0.36, 0.02], [-0.52, 0.04], [-0.5, -0.16]]), '#8a7a5a', 0.8); // a patch
    const shards = [[[-0.62, -0.18], 0.4, 0.1], [[-0.36, -0.52], -0.3, 0.09], [[-0.08, -0.62], 0.2, 0.08], [[0.2, -0.56], -0.5, 0.075], [[-0.6, 0.26], 0.9, 0.085], [[-0.44, 0.46], -0.2, 0.07], [[-0.7, 0.58], 0.3, 0.06], [[-0.22, -0.34], 0.6, 0.06]];
    for (const [c, a, r] of shards) {
      const P = frame(hF([c])[0], a + hA, r * H), pts = P([[-1, -0.4], [0.2, -1], [1, -0.2], [0.4, 0.8], [-0.6, 0.6]]);
      f.part(pts, { fill: '#7c888e', shade: 0.35, inkW: 1.2, inkHeavy: 1.6, cast: false, hatch: false, sharp: true });
      f.line(P([[-0.6, -0.3], [0.2, -0.8]]), 1.2, '#c8d0d4', { op: 0.45 }); // a dim sheen on the edge
      f.flat(P([[0.2, -0.2], [1, -0.2], [0.4, 0.8]]), '#2a3034', { op: 0.5 }); // the dark it reflects
      for (const q of [[-1, -0.4], [1, -0.2], [0.4, 0.8]]) { const p0 = P([q])[0]; f.line([add(p0, [-2.2, -2.2]), add(p0, [2.2, 2.2])], 0.8, '#6e624a'); f.line([add(p0, [-2.2, 2.2]), add(p0, [2.2, -2.2])], 0.8, '#6e624a'); } // cross-stitches holding it
    }
  }
  for (const [p0, l, sw2, w] of [[[0.12, -0.42], 0.34, 0.06, 6], [[-0.1, -0.5], 0.5, 0.0, 7], [[-0.34, -0.36], 0.9, -0.06, 8], [[-0.46, -0.1], 0.86, -0.04, 9]]) { if (CW || KE || BK) break; if (HOOD && p0[1] < -0.45) continue; const r0 = hf([HOOD ? [p0[0] + 0.08, p0[1] + 0.1] : p0])[0]; f.stroke([r0, add(r0, [sw2 * H, l * 0.5 * H]), add(r0, [sw2 * 0.4 * H, l * H])], w, hair); }
  if (HOOD) {
    f.part(hF([[-0.62, -0.06], [-0.1, -0.74], [-0.06, -0.7], [-0.58, -0.02]]), { fill: bone, inkW: 1 }); f.part(hF(ell([-0.08, -0.74], 0.035, 0.035, 0, 8)), { fill: bone, inkW: 1 }); // bone pin through the hood
    f.part(hF([[-0.74, 0.1], [-0.86, 0.14], [-0.94, 0.44], [-0.84, 0.48], [-0.8, 0.26], [-0.72, 0.22]]), { fill: rubric, inkW: 1.1, cast: false }); // rubric rag tied on the hood
  } else if (BR || SC || SX) {
    f.part(hf([[-0.3, -0.3], [0.1, -0.7], [0.13, -0.66], [-0.27, -0.26]]), { fill: bone, inkW: 1 });
    f.part(hf(ell([0.12, -0.7], 0.035, 0.035, 0, 8)), { fill: bone, inkW: 1 });
    f.part(hf([[-0.5, -0.14], [-0.6, -0.1], [-0.72, 0.18], [-0.64, 0.22], [-0.58, 0.02], [-0.48, -0.04]]), { fill: rubric, inkW: 1.1, cast: false });
  }
  // ---- HEADWEAR
  if (CW) {
    // linen kerchief bound over the hair, knotted at the nape, two tails; spotted with her blood; a few strands escape
    const kch = [[0.36, -0.28, 1], [0.34, -0.42, 1], [0.2, -0.52, 1], [0.06, -0.57], [-0.03, -0.72, 1], [-0.14, -0.59], [-0.36, -0.55, 1], [-0.56, -0.46], [-0.72, -0.38], [-0.84, -0.3, 1], [-0.76, -0.2], [-0.74, -0.06], [-0.72, 0.22], [-0.56, 0.42], [-0.38, 0.32], [-0.24, 0.14], [-0.1, -0.06], [0.06, -0.22, 1], [0.22, -0.26]];
    f.part(hf(kch), { fill: '#b8ae96', maxShade: 10, inkW: 1.4 });
    f.flat(hf([[-0.06, -0.28], [-0.3, -0.36], [-0.54, -0.3], [-0.72, -0.1], [-0.72, 0.22], [-0.56, 0.42], [-0.38, 0.32], [-0.24, 0.14], [-0.1, -0.06]]), '#5a5040', { op: 0.35 }); // the shaded back of the head
    f.flat(hf([[0.27, -0.46], [0.12, -0.56], [-0.08, -0.6], [-0.2, -0.55], [0.04, -0.48], [0.2, -0.42]]), '#e8e0cc', { op: 0.35 }); // light on the crown
    f.line(hf([[0.33, -0.33], [0.18, -0.3], [0.04, -0.24], [-0.1, -0.08]]), 4.4, INK); f.line(hf([[0.33, -0.33], [0.18, -0.3], [0.04, -0.24], [-0.1, -0.08]]), 2.6, '#d0c6ae'); // the rolled hem along the brow
    for (const q of [[[0.16, -0.46], [-0.2, -0.46], [-0.5, 0.3]], [[0.0, -0.36], [-0.3, -0.3], [-0.52, 0.28]], [[-0.36, -0.52], [-0.52, -0.2], [-0.56, 0.3]], [[-0.12, -0.18], [-0.34, -0.02], [-0.52, 0.32]]]) f.line(hf(q), 1.3, '#4a4232', { op: 0.85 }); for (const q of [[[0.1, -0.56], [-0.26, -0.52], [-0.56, 0.26]], [[-0.04, -0.66], [-0.42, -0.46], [-0.62, 0.24]]]) f.line(hf(q), 1.4, '#5a5040', { op: 0.8 }); f.flat(hf([[-0.04, -0.66], [-0.42, -0.46], [-0.62, 0.24], [-0.5, -0.2], [-0.2, -0.5]]), '#5a5040', { op: 0.18 }); // drag creases pulled to the knot, over the crown too
    f.part(hf([[-0.68, 0.3], [-0.62, 0.22], [-0.5, 0.24], [-0.44, 0.32], [-0.48, 0.44], [-0.6, 0.46], [-0.7, 0.4]]), { maxShade: 10, fill: '#aaa088', inkW: 1.2, cast: false, shade: 0.4 }); // knot
    { const k0 = hf([[-0.6, 0.42]])[0]; for (const [dx, l, w, tw] of [[-6, 24, 8, 4], [3, 13, 6, -2]]) { const a0 = add(k0, [dx, 2]); f.part([add(a0, [-w / 2, 0]), add(a0, [w / 2, 0]), add(a0, [w / 2 + tw * 0.5, l * 0.5]), add(a0, [w * 0.3 + tw, l * 0.85]), [...add(a0, [tw, l]), 1], add(a0, [-w * 0.3 + tw, l * 0.9]), add(a0, [-w / 2 + tw * 0.4, l * 0.5])], { fill: '#b4aa92', maxShade: 10, inkW: 1.1, cast: false }); f.line([add(a0, [w * 0.1, 3]), add(a0, [tw * 0.6, l * 0.55]), add(a0, [tw, l - 4])], 1, '#5a5040', { op: 0.7 }); } } // the knot's two flat tails, tapering and a little twisted, one longer, lying plumb on the bodice

    f.flat(hf([[0.3, -0.38], [0.26, -0.44], [0.18, -0.46], [0.1, -0.42], [0.14, -0.4], [0.22, -0.39]]), BLOOD, { op: 0.55 }); f.flat(hf([[0.24, -0.42], [0.18, -0.44], [0.14, -0.42], [0.2, -0.41]]), '#3e0c08', { op: 0.4 }); for (const [q, r] of [[[0.04, -0.5], 1.3], [[0.0, -0.46], 0.9]]) f.flat(ell(hf([q])[0], r, r * 0.8, 0, 6), BLOOD, { op: 0.5 }); // one smear where she pushed it back with the knife hand, two flecks
    f.stroke(hf([[0.22, -0.34], [0.28, -0.22], [0.26, -0.12]]), 3.4, hair); f.stroke(hf([[-0.14, -0.08], [-0.12, 0.1], [-0.18, 0.26]]), 3, hair);
  }
  if (BR) {
    // the veil over the back of the head, then the plaited straw crown: wheat ears standing up, bone charms, ribbon ends
    f.part(hf([[0.08, -0.56], [-0.3, -0.64], [-0.62, -0.46], [-0.78, -0.1], [-0.76, 0.3], [-0.6, 0.52], [-0.5, 0.3], [-0.44, 0.0], [-0.3, -0.3], [-0.04, -0.46]]), { fill: '#bcb29a', tex: T('weave'), texOp: 0.3, shade: 0.45, shadow: '#4a4232', inkW: 1.3 });
    f.stroke(hf([[-0.3, -0.5], [-0.6, -0.2], [-0.66, 0.24]]), 1.4, '#6a604c');
    const front = hf([[0.26, -0.38], [0.12, -0.5], [-0.1, -0.58], [-0.34, -0.56], [-0.54, -0.44], [-0.64, -0.3]]);
    for (let i = 0; i < 6; i++) { const q = hf([[0.18 - i * 0.15, -0.5 - Math.sin((i + 0.5) / 6 * Math.PI) * 0.08]])[0]; const ang = -1.45 + (i - 2.5) * 0.16 + hA * 0.6; const l = 30 + (i % 3) * 9;
      const t = add(q, [Math.cos(ang) * l, Math.sin(ang) * l]); f.line([q, t], 1.6, INK); f.line([q, t], 1, '#8a7a4a');
      const Fe = frame(t, ang, 1); f.part(Fe([[-2, -3.5], [6, -4.5], [12, -3], [16, 0, 1], [12, 3], [6, 4.5], [-2, 3.5]]), { fill: '#8e7a46', tex: T('hatch'), texOp: 0.4, inkW: 1, cast: false, shade: 0.35 });
      for (let k = 0; k < 4; k++) f.line(Fe([[k * 4, -3], [k * 4 + 7, -9]]), 0.8, '#5a4a24'); } // wheat ears with their awns
    f.line(front, 10, INK); f.line(front, 7.5, '#7e6a3a');
    for (let i = 0; i < 14; i++) { const t = i / 14, k = Math.min(front.length - 2, Math.floor(t * (front.length - 1))), u = t * (front.length - 1) - k, q = lerp(front[k], front[k + 1], u), d = E.norm(sub(front[k + 1], front[k])); f.line([add(q, rot([-3, -3], Math.atan2(d[1], d[0]))), add(q, rot([3, 3], Math.atan2(d[1], d[0])))], 1.4, '#3e3018'); } // the plait
    f.line(front.map(q => add(q, [0, -2.5])), 1.2, '#b0a070', { op: 0.6 });
    for (const [q, l] of [[[-0.6, -0.36], 70], [[-0.54, -0.4], 92]]) { const a = hf([q])[0]; f.part([add(a, [-4, 0]), add(a, [3, 0]), add(a, [-4, l * 0.6]), [...add(a, [-10, l]), 1], add(a, [-12, l * 0.9]), add(a, [-9, l * 0.5])], { fill: '#4a5640', tex: T('weave'), texOp: 0.3, inkW: 1, cast: false, shade: 0.4 }); } // faded ribbon ends
    for (const q of [[0.1, -0.46], [-0.18, -0.5]]) { const a = hf([q])[0]; f.line([a, add(a, [0, 12])], 1, '#3a2a1a'); f.part([add(a, [-3, 12]), add(a, [3, 12]), add(a, [2.4, 22]), add(a, [0, 25, 1]), add(a, [-2.4, 22])], { fill: bone, inkW: 1, cast: false }); } // knucklebone charms
  }
  if (SX) {
    // broad soft felt hat, brim drooping, tied under the chin; a rosemary sprig in the band
    f.part(hf([[0.24, -0.44], [0.2, -0.7], [0.0, -0.86], [-0.3, -0.88], [-0.56, -0.74], [-0.66, -0.5], [-0.6, -0.4]]), { fill: '#24221e', tex: T('mottle'), texOp: 0.45, shade: 0.45, inkW: 1.5 });
    f.part(hf([[0.24, -0.48], [-0.62, -0.44], [-0.62, -0.52], [0.22, -0.56]]), { fill: '#3a3226', inkW: 1.1, cast: false, shade: 0.4 }); // band
    const brim = [[0.92, -0.16], [0.66, -0.4], [0.2, -0.54], [-0.3, -0.58], [-0.84, -0.5], [-1.14, -0.3], [-1.2, -0.08], [-1.08, 0.02], [-0.9, -0.12], [-0.6, -0.26], [-0.2, -0.32], [0.2, -0.28], [0.56, -0.14], [0.8, 0.02], [0.96, 0.0]];
    f.part(hf(brim), { fill: '#2a2824', tex: T('mottle'), texOp: 0.4, shade: 0.45, inkW: 1.6 });
    f.line(hf([[0.84, -0.2], [0.5, -0.36], [0.0, -0.46], [-0.6, -0.44], [-1.04, -0.28]]), 1.2, '#5a564c', { op: 0.6 }); // lit upper edge
    f.flat(hf([[0.3, -0.3], [0.56, -0.2], [0.42, -0.1], [0.2, -0.14], [0.06, -0.2]]), '#000', { op: 0.3 }); // the brim's shadow on the brow
    for (let i = 0; i < 4; i++) { const a = hf([[-0.5 + i * 0.02, -0.52]])[0], ang = -2.2 + i * 0.25; f.line([a, add(a, [Math.cos(ang) * 30, Math.sin(ang) * 30])], 1.4, '#3a4a2a');
      for (let k = 1; k < 6; k++) { const b2 = add(a, [Math.cos(ang) * k * 5.5, Math.sin(ang) * k * 5.5]); f.line([b2, add(b2, [Math.cos(ang - 0.9) * 6, Math.sin(ang - 0.9) * 6])], 1.2, '#4a5e3a'); f.line([b2, add(b2, [Math.cos(ang + 0.9) * 6, Math.sin(ang + 0.9) * 6])], 1.2, '#4a5e3a'); } } // rosemary
    cord(hf([[-0.12, -0.32], [-0.06, 0.06], [0.04, 0.4], [0.16, 0.54]]), 1.4, '#3a3026'); // chin tie
  }
  if (KE) {
    // the huke's head, from the period form (a wide sleeveless mantle thrown over a small flat cap that carries a great
    // tassel): a flat top with two corners, the front edge standing out stiff past the brow like a beak, the back
    // dropping straight from its corner; pleats run down from the cap's rim, so the head never reads as one round arc
  }
  if (PD) {
    // a knitted round cap with a rolled brim, mirror shards stitched round the roll
    f.part(hf([[0.26, -0.36], [0.2, -0.58], [-0.02, -0.72], [-0.34, -0.72], [-0.6, -0.54], [-0.68, -0.28], [-0.6, -0.2], [0.0, -0.3]]), { fill: '#3a4236', tex: T('weave'), texOp: 0.55, shade: 0.45, inkW: 1.4 });
    for (let i = 0; i < 5; i++) f.line(hf([[0.18 - i * 0.16, -0.34], [0.12 - i * 0.16, -0.6 + Math.abs(i - 2) * 0.03]]), 1, '#1e241c', { op: 0.6 }); // knit ribs
    f.part(hf([[0.3, -0.3], [0.28, -0.42], [-0.04, -0.46], [-0.4, -0.42], [-0.66, -0.3], [-0.68, -0.16], [-0.4, -0.24], [-0.04, -0.28]]), { fill: '#454e40', tex: T('weave'), texOp: 0.5, shade: 0.45, inkW: 1.3 });
    for (const [q, a] of [[[0.2, -0.36], 0.3], [[0.0, -0.37], -0.4], [[-0.22, -0.35], 0.6], [[-0.44, -0.3], -0.2]]) shard(hf([q])[0], a + hA, 7.5);
  }
  if (PG) {
    // the pilgrim's hat: a low crown, the back brim broad and drooping, the front brim turned up and pinned to the crown
    // (as on pilgrims of the 1400s-1500s), the upturned brim studded with her pilgrim mirrors and lead tokens; tied under
    // the chin. The mirrors are why she has them: pilgrims at the Aachen relic showings held small mirrors up to catch
    // the relics' power, then wore them on the hat.
    // built level with the ground (the brim hangs by gravity, not with the bowed head): back brim, crown, upturned front
    const L = frame(hf([[-0.16, -0.5]])[0], 0.1, H), felt = '#5a4a36', feltD = '#3e3226';
    f.part(L([[-0.3, -0.04], [-0.8, -0.04], [-1.08, 0.02], [-1.12, 0.1, 1], [-0.86, 0.14], [-0.5, 0.12], [-0.26, 0.08]]), { fill: feltD, tex: T('mottle'), texOp: 0.4, shade: 0.45, inkW: 1.5 }); // back brim
    f.line(L([[-0.3, -0.04], [-0.8, -0.04], [-1.08, 0.02]]), 1.3, '#8a7a62', { op: 0.55 });
    f.part(L([[0.34, 0.04], [0.3, -0.28], [0.08, -0.46], [-0.22, -0.46], [-0.4, -0.26], [-0.4, 0.06]]), { fill: felt, tex: T('mottle'), texOp: 0.45, shade: 0.45, inkW: 1.5 }); // crown
    f.part(L([[0.36, -0.02], [0.36, 0.06], [-0.4, 0.08], [-0.4, 0.0]]), { fill: '#2e261c', inkW: 1.1, cast: false }); // band
    const fb = [[0.3, 0.1], [0.52, -0.06], [0.64, -0.36], [0.56, -0.64], [0.32, -0.8], [0.04, -0.78], [-0.08, -0.66], [0.1, -0.58], [0.26, -0.44], [0.36, -0.2], [0.26, 0.06]];
    f.part(L(fb), { fill: '#66543e', tex: T('mottle'), texOp: 0.4, shade: 0.4, inkW: 1.7 }); // the upturned front brim
    f.line(L([[0.52, -0.08], [0.64, -0.36], [0.56, -0.64], [0.32, -0.8], [0.04, -0.78]]), 1.4, '#a08a6a', { op: 0.6 }); // its lit edge
    f.stroke(L([[0.3, 0.08], [0.32, -0.16]]), 2.4, '#14120e'); // pinned to the crown
    for (const [q, k, sc] of [[[0.42, -0.3], 0, 1.25], [[0.26, -0.6], 0, 1.1], [[0.5, -0.56], 2, 1.0], [[0.1, -0.68], 1, 1.0], [[0.46, -0.06], 0, 1.0], [[0.24, -0.34], 1, 0.9]]) token(L([q])[0], k, sc);
    cord(hf([[-0.14, -0.4], [-0.1, 0.06], [0.02, 0.42], [0.16, 0.54]]), 1.3, '#3a3026'); // chin tie
  }
  if (TF) {
    // a close linen coif framing the face, and over it a black linen veil laid flat on the crown: a folded front edge
    // with square corners, falling straight down behind to the shoulder blades
    f.part(hf([[0.28, -0.36], [0.24, -0.52], [0.02, -0.62], [-0.3, -0.6], [-0.5, -0.4], [-0.5, 0.0], [-0.3, 0.3], [-0.16, 0.12], [-0.1, -0.12], [0.06, -0.28]]), { fill: '#bab09a', tex: T('weave'), texOp: 0.15, shade: 0.4, shadow: linenS, inkW: 1.3 });
    f.stroke(hf([[0.26, -0.38], [0.06, -0.3], [-0.1, -0.14], [-0.16, 0.12], [-0.28, 0.28]]), 1.6, '#6a604c'); // the coif's turned edge
    const vl = [[0.3, -0.5, 1], [0.24, -0.66, 1], [-0.62, -0.72, 1], [-0.86, -0.52, 1], [-0.9, 0.3], [-0.84, 0.9], [-0.78, 1.36, 1], [-0.5, 1.3], [-0.42, 0.8], [-0.4, 0.2], [-0.36, -0.3], [-0.1, -0.5], [0.14, -0.52]];
    f.part(hf(vl), RG('#1c1c1a', { shadow: '#060606', texOp: 0.35 }));
    f.line(hf([[0.3, -0.52], [0.24, -0.68], [-0.62, -0.74]]), 1.6, '#4a4a44', { op: 0.65 }); // the folded front edge, lit
    for (const x of [-0.56, -0.7]) f.stroke(hf([[x, -0.6], [x - 0.08, 0.4], [x - 0.04, 1.2]]), 1.8, '#060606');
  }
  if (SC || BK || PN) {
    // the hair dragged up into a knot at the crown, bound in dark cloth, stuck through with long glass pins ground from
    // broken mirror: a crown of splinters that catches the light; two loose locks down the back
    if (!BK) { f.stroke(hf([[-0.5, 0.4], [-0.6, 0.9], [-0.56, 1.3]]), 9, hair); f.stroke(hf([[-0.36, 0.44], [-0.4, 0.9], [-0.3, 1.24]]), 7, hair); }
    const kn = hf([SC ? [-0.34, -0.62] : [-0.52, -0.46]])[0];
    if (!SC) { const pa2 = -2.75 + hA * 0.3, d2 = [Math.cos(pa2), Math.sin(pa2)], p0 = add(kn, mul(d2, -34)), p1 = add(kn, mul(d2, 38)); f.part(limb(p0, p1, 3.6, 2, { steps: 6, capK: 1 }), { fill: '#8e969a', inkW: 1.1, cast: false, maxShade: 10 }); f.line([add(p0, [0, -1.2]), add(p1, [0, -1.2])], 1.1, '#eef4f6', { op: 0.9 }); f.part([add(p0, [-6, -3]), add(p0, [2, -5]), add(p0, [5, 1]), add(p0, [-2, 5]), add(p0, [-7, 2])], { fill: '#4a4e50', inkW: 1, cast: false, maxShade: 10 }); } // one long iron pin, its shank silvered
    for (const [a, l] of (!SC ? [] : SC ? [[-2.6, 62], [-2.15, 74], [-1.75, 66], [-1.3, 54], [-3.0, 46]] : [[-2.55, 52], [-2.3, 60], [-2.05, 44], [-2.75, 38]])) { const ang = a + hA * 0.4, d = [Math.cos(ang), Math.sin(ang)], n = [-d[1], d[0]], b0 = add(kn, mul(d, -6)), t = add(kn, mul(d, l));
      f.part([add(b0, mul(n, 3.5)), add(lerp(b0, t, 0.5), mul(n, 4.5)), [...t, 1], add(lerp(b0, t, 0.55), mul(n, -2.5)), add(b0, mul(n, -3))], { fill: GL, shade: 0.3, inkW: 1.1, inkHeavy: 1.4, cast: false, hatch: false, sharp: true });
      f.line([add(lerp(b0, t, 0.2), mul(n, 2)), add(lerp(b0, t, 0.8), mul(n, 1.5))], 1, GLL, { op: 0.6 }); }
    const pinAgain = () => { if (SC) return; const pa2 = -2.75 + hA * 0.3, d2 = [Math.cos(pa2), Math.sin(pa2)], q0 = add(kn, mul(d2, 10)), q1 = add(kn, mul(d2, 38)); f.part(limb(q0, q1, 3.2, 2, { steps: 4, capK: 1 }), { fill: '#8e969a', inkW: 1.1, cast: false, maxShade: 10 }); f.line([add(q0, [0, -1.2]), add(q1, [0, -1.2])], 1.1, '#eef4f6', { op: 0.9 }); };
    if (SC) f.part(ell(kn, 22, 18, hA - 0.6, 14), { fill: '#2a2620', tex: T('weave'), texOp: 0.5, shade: 0.45, inkW: 1.4 });
    else { const Fk = frame(kn, hA - 0.5, 1); f.part(Fk([[-28, 8], [-24, -6], [-16, -14], [-6, -12], [0, -20], [12, -18], [22, -10], [28, 2], [20, 10], [24, 16], [8, 18], [-6, 14], [-18, 18]]), { fill: '#1e1914', maxShade: 6, inkW: 1.5 }); for (const q of [[[-24, 4], [-12, -8], [6, -14], [20, -6]], [[-20, 12], [-2, 6], [18, 10]], [[-14, -10], [2, -4], [14, 6]]]) f.line(Fk(q), 1.2, '#4a3e30', { op: 0.8 }); f.part(Fk([[-26, 0], [-12, -7], [6, -8], [24, -2], [23, 5], [6, -1], [-12, 0], [-25, 7]]), { fill: '#4a3e2e', maxShade: 3, inkW: 1.1, cast: false }); f.line(Fk([[-24, 2], [-10, -4], [8, -5], [22, 0]]), 1, '#7a6a52', { op: 0.7 }); f.part(Fk([[18, 2], [24, 4], [28, 14], [24, 26], [21, 30, 1], [20, 22], [21, 12], [16, 6]]), { fill: '#4a3e2e', maxShade: 3, inkW: 1, cast: false }); } // the hair wound into a knot, a narrow strip of dark cloth bound round it, its end hanging
    if (!BK) for (let i = 0; i < 3; i++) f.line([add(kn, rot([-18, -8 + i * 8], hA - 0.6)), add(kn, rot([18, -4 + i * 8], hA - 0.6))], 1.2, '#0c0a08', { op: 0.7 });
    if (BK) { for (const [a2, b3] of [[[-0.36, 0.2], [-0.44, 0.42]], [[-0.3, 0.26], [-0.32, 0.46]], [[-0.4, 0.1], [-0.52, 0.3]]]) f.stroke(hf([a2, lerp(a2, b3, 0.5).map((v, i) => v + (i ? 0 : -0.03)), b3]), 1.2, hair); } // taut strands dragged up into the knot; loose hairs at the nape
    pinAgain();
    f.stroke(hf([[0.16, -0.46], [-0.1, -0.6], [-0.3, -0.62]]), 2, '#14100c'); f.stroke(hf([[-0.5, -0.3], [-0.46, -0.5], [-0.38, -0.6]]), 2, '#14100c'); // hair drawn up into it
  }
  // ---- wax shoulder plate with three black tallow candles
  function candles(sc = [268, 402], ang = -0.28, onStaff = false) {
  if (!onStaff) f.bone('torso');
  if (onStaff) { f.part([[-26, 2], [-23, -5], [-12, -8], [-2, -6], [9, -9], [21, -6], [27, 0], [25, 7], [14, 10], [4, 9], [-8, 11], [-21, 9]].map(q => add(sc, q)), { fill: '#c4ac7c', tex: T('mottle'), texOp: 0.4, maxShade: 4, inkW: 1.2 }); f.line([[-22, -4], [-8, -7], [8, -8], [22, -5]].map(q => add(sc, q)), 1.2, '#e8d8b0', { op: 0.8 }); for (const [x, l] of [[-18, 9], [-6, 14], [6, 8], [17, 12]]) { f.flat([[x - 2, 8], [x + 2, 8], [x + 1.6, 8 + l], [x - 1.6, 8 + l]].map(q => add(sc, q)), '#c4ac7c'); f.flat(ell(add(sc, [x, 8 + l]), 2, 2.2, 0, 6), '#c4ac7c'); f.line([add(sc, [x - 1.8, 9]), add(sc, [x - 1.4, 8 + l])], 0.8, '#6a5a3a', { op: 0.6 }); } }
  else f.part(G.lame(sc, 62, 22, ang, 10), { fill: wax, tex: T('mottle') });
  if (!onStaff) { f.line([add(sc, [-26, 14]), add(sc, [-6, 30]), add(sc, [14, 40]), [312, 440], [346, 434], [362, 436], BK ? [381, 442] : [372, 439]], 4.6, INK); f.line([add(sc, [-26, 14]), add(sc, [-6, 30]), add(sc, [14, 40]), [312, 440], [346, 434], [362, 436], BK ? [381, 442] : [372, 439]], 3, '#3a2618'); f.part([[318, 434], [328, 433], [329, 445], [319, 446]], { fill: '#2a2018', inkW: 1.2, cast: false, sharp: true }); f.line([[320, 436], [327, 435], [327, 443], [320, 444], [320, 436]], 1.2, '#8a8a84'); f.line([[322, 440], [328, 439]], 1, '#8a8a84'); } // the plate's strap round under the arm to a buckle at the chest
  for (let i = 0; i < 3; i++) {
    const c = add(sc, rot([(-20 + i * 18) * (onStaff ? 0.8 : 1), -4 - (i === 1 ? 6 : 0)], ang)), h = [30, 44, 22][i];
    f.part([add(c, [-5, 0]), add(c, [5, 0]), add(c, [4, -h]), add(c, [-4, -h])], { fill: '#1e1a18', inkW: 1.2, sharp: true });
    f.flat([add(c, [-5, -h + 4]), add(c, [-7, -h + 16]), add(c, [-5, -h + 22])], '#3a3632');
    const fl = add(c, [0, -h - 2]);
    f.raw(`<circle cx="${fl[0]}" cy="${fl[1] - 6}" r="16" fill="#ffb84a" opacity="0.22" filter="url(#soft${S})"/>`);
    f.flat([add(fl, [-4, 0]), add(fl, [0, -15]), add(fl, [4, 0]), add(fl, [0, 3])], '#f0a03a');
    f.flat([add(fl, [-2, 0]), add(fl, [0, -7]), add(fl, [2, 0])], '#ffe8a0');
    f.line([add(fl, [0, -15]), add(fl, [3, -24]), add(fl, [-1, -32])], 1, '#2a2622', { op: 0.5 });
  }
  if (!onStaff) for (let i = 0; i < 5; i++) f.flat([add(sc, [(onStaff ? -22 : -30) + i * 12, 10]), add(sc, [-26 + i * 12, 10]), add(sc, [-27 + i * 12, 22 + (i % 2) * 12]), add(sc, [-29 + i * 12, 22 + (i % 2) * 12])], '#2e2a26');
  };
  if (!SX && !KE && !PG) candles();
  // ---- near arm
  f.bone('upperarm_n');
  if (CW) { f.part([[262, 420], [264, 406], [272, 398], [280, 395], [287, 397], [293, 394], [300, 399], [305, 404], [309, 414], [305, 424], [307, 434], [303, 446], [289, 449], [276, 450], [266, 440], [261, 430]], { fill: '#a0967c', maxShade: 10, inkW: 1.4 }); for (const [a, b2] of [[[286, 398], [290, 410]], [[296, 400], [298, 412]], [[280, 398], [283, 408]]]) f.line([a, b2], 1.2, '#5a5040', { op: 0.8 }); f.flat([[262, 420], [265, 404], [272, 398], [271, 428], [278, 449], [266, 440]], '#5a5040', { op: 0.32 }); f.flat([[268, 438], [304, 436], [304, 448], [276, 450]], '#5a5040', { op: 0.3 }); for (const [a, b2] of [[[278, 397], [281, 418]], [[290, 396], [292, 416]], [[300, 402], [301, 420]]]) f.line([a, b2], 1.1, '#6a604c', { op: 0.7 }); f.line([[304, 421], [310, 418]], 1.2, '#6a604c'); f.part([[266, 442], [306, 440], [308, 450], [268, 454]], { fill: '#a89e86', maxShade: 10, inkW: 1.2, cast: false }); f.line([[268, 444], [304, 442]], 1, '#d8ceb6', { op: 0.7 }); f.part([[236, 402], [262, 396], [264, 410], [252, 414], [240, 416]], { fill: wax, maxShade: 4, inkW: 1.1, cast: false }); for (const [x, l] of [[242, 10], [250, 16], [258, 8]]) f.flat([[x - 1.6, 412], [x + 1.6, 412], [x + 1, 412 + l], [x - 1, 412 + l]], wax); f.line([[302, 432], [300, 412], [292, 398], [276, 398], [266, 408]], 7.4, INK); f.line([[302, 432], [300, 412], [292, 398], [276, 398], [266, 408]], 5, leath); f.stitches([[301, 430], [299, 412], [291, 399], [276, 399]], '#8a7a5a', 0.7); for (const [a2, m2, b3] of [[[280, 402], [284, 410], [282, 420]], [[290, 402], [293, 412], [291, 424]], [[298, 406], [300, 414], [298, 426]]]) f.line([a2, m2, b3], 1.1, '#5a5040', { op: 0.75 }); f.flat([[278, 416], [296, 414], [300, 428], [280, 430]], '#5a5040', { op: 0.18 }); } // the shift sleeve, rolled; the bodice strap over the shoulder
  else if (BK) {
    f.flat([[312, 412, 1], [336, 418], [342, 488], [300, 490, 1]], '#3a3424', { op: 0.72 }); // the arm's cast shade on the trunk, hard against the sleeve, so the arm hangs beside it
    const sl = [[266, 420], [268, 410], [282, 406], [300, 406], [311, 410], [313, 424], [312, 438], [307, 446, 1], [305, 462], [300, 478], [292, 487, 1], [282, 483], [276, 470], [270, 452], [266, 436]]; f.part(sl, { fill: '#948a70', maxShade: 10, inkW: 0, cast: false }); f.line([[313, 424], [312, 438], [307, 446], [305, 462], [300, 478], [292, 487], [282, 483], [276, 470], [270, 452], [266, 436], [266, 420]], 1.6, INK); f.line([[269, 418], [272, 446], [277, 470], [283, 482]], 3.5, '#c8bca0', { op: 0.7 }); f.flat([[300, 414], [310, 414], [308, 446], [302, 470], [294, 484], [296, 452]], '#000', { op: 0.22 }); f.flat([[272, 452], [306, 452], [300, 478], [292, 487], [282, 483]], '#000', { op: 0.16 }); f.line([[264, 414], [284, 406], [302, 406], [314, 412]], 3.2, '#6a5e46'); f.line([[264, 414], [284, 406], [302, 406], [314, 412]], 1.2, '#3a3020'); f.stitches([[266, 417], [284, 410], [302, 410], [312, 415]], '#5a4e3a', 0.7); f.line([[282, 483], [292, 489], [306, 492], [320, 491]], 1.6, INK); // the welted armhole seam on the shoulder line; one outline round the elbow into the forearm
    f.line([[307, 446], [298, 447]], 1.2, '#14160f', { op: 0.8 }); f.line([[313, 412], [313, 424], [312, 438], [307, 446], [305, 462], [300, 478], [292, 487]], 2.6, INK); f.flat([[270, 413], [284, 409], [300, 409], [303, 413], [286, 416], [273, 419]], '#e0d4b8', { op: 0.55 }); // the step where the deltoid inserts; the arm's front edge; light on the deltoid

    for (const [x0, x1, b] of [[274, 284, -2], [286, 290, 0], [298, 294, 2], [307, 299, 3]]) f.line([[x0, 410], [lerp([x0], [x1], 0.5)[0] + b, 446], [x1, 476]], 1.3, '#5a4e3a'); // the quilting channels running down the arm
    f.line([[280, 468], [292, 478], [303, 476]], 4.4, INK); f.line([[281, 469], [292, 477], [302, 476]], 2.8, '#8a7a5a'); // a cord tied round the arm above the elbow
    for (const [q, a, L2] of [[[268, 432], -2.9, 13], [[270, 448], -2.95, 15], [[273, 464], -3.05, 11]]) spike(q, a, L2);
    for (const q of [[280, 410], [298, 408], [290, 428], [252, 438], [240, 452]]) { f.part([add(q, [-3, -2.4]), add(q, [3, -2.6]), add(q, [3.2, 2.4]), add(q, [-2.8, 2.6])].map(v => [...v, 1]), { fill: '#2a2c2e', inkW: 0.9, cast: false, maxShade: 2 }); f.part([add(q, [-1.4, -1]), add(q, [1.4, -1.2]), [...add(q, [-3, -5]), 1]], { fill: '#3a3e40', inkW: 0.8, cast: false, maxShade: 2 }); f.line([add(q, [0.6, -1.2]), add(q, [-2.4, -4.6])], 0.8, '#c8d0d4', { op: 0.8 }); } } // more points coming through toward us, foreshortened to stubs where the back turns away
  else f.part(ragLimb(f, SN, lerp(SN, EN, CW ? 0.45 : 0.95), 40, 40, { depth: 6, teeth: 4 }), RG(sleeve, CW ? { shadow: linenS, texOp: 0.35 } : {}));
  if (SX || PG) {
    // the shoulder cape lies over the near shoulder and the top of the arm; ragged hem
    f.bone('torso');
    f.part([[300, 392], [326, 402], [344, 436], [350, 470], [334, 482, 1], [318, 470], [302, 488, 1], [286, 474], [266, 486, 1], [248, 472], [234, 444], [244, 412], [270, 396]], RG(capeCol, { shadow: '#060606', texOp: 0.4 }));
    if (PG) { token([296, 440], 1); token([268, 432], 0); }
    f.stroke([[300, 410], [304, 450], [300, 478]], 1.8, '#060606'); f.stroke([[270, 414], [262, 450], [266, 480]], 1.8, '#060606');
    candles(); f.bone('upperarm_n');
  }
  if (KE) {
    // the huke's near side falls over the shoulder and arm and swings back behind the near leg to the ground
    f.bone('torso');
    const huke = [[300, 266, 1], [352, 268], [398, 270, 1], [410, 290], [420, 312, 1], [422, 320], [404, 323], [366, 320, 1], [358, 350], [352, 392], [334, 420], [320, 446], [334, 478, 1], [304, 500], [266, 520], [236, 548], [218, 600], [208, 650], [200, 720], [190, 766, 1], [170, 776], [158, 768], [184, 736], [194, 690], [196, 640], [205, 628, 1], [198, 612], [200, 540], [200, 478], [209, 466, 1], [204, 452], [208, 416], [220, 380], [240, 350], [266, 322], [288, 292]];
    f.part(huke, RG('#151715', { shadow: '#060706', texOp: 0.22, maxShade: 10, cast: false }));
    f.flat([[300, 268], [348, 276], [330, 300], [292, 330], [256, 366], [232, 400], [218, 430], [208, 416], [220, 380], [240, 350], [266, 322], [288, 292]], '#4c524a', { op: 0.42 }); // the upper back slope, lit from above-left
    f.line([[302, 270], [291, 294], [269, 324], [243, 352], [224, 382], [212, 418], [208, 452], [205, 476], [204, 540], [203, 610], [200, 650], [198, 690], [189, 734]], 1.6, '#687068', { op: 0.75 }); // a cool edge along the outline
    f.flat([[302, 270, 1], [291, 294], [269, 324], [243, 352], [224, 382], [212, 418], [208, 452], [205, 476], [204, 540], [203, 610], [200, 650], [198, 690], [189, 734, 1], [196, 690], [208, 560], [226, 440], [252, 372], [284, 322]], '#000', { op: 0.3 }); // the side turned from the light
    for (const [a, b2] of [[[160, 770], [172, 784]], [[176, 770], [184, 784]]]) f.line([a, b2], 1.4, '#060706'); // the pooled hem folding on the ground
    f.part([[364, 272], [374, 268], [384, 264], [392, 265], [398, 268], [402, 274]], RG('#151715', { shadow: '#060706', texOp: 0.22, maxShade: 4, cast: false })); f.line([[384, 266], [382, 274]], 1.1, '#060706', { op: 0.7 }); f.flat([[400, 274, 1], [416, 280, 1], [412, 292, 1], [402, 288, 1]], '#000', { op: 0.35 }); f.part([[218, 538], [250, 544], [250, 554], [218, 548]], { fill: '#7a6c50', tex: T('hatch'), texOp: 0.5, k: 0.6, cast: false }); // the far side tented up over the raised elbow; the forearm's shadow on the brim; the cord belt carried to the huke's edge
    // pleats: radiating from the cap's rim, widening as they fall, carried unbroken to the hem
    const PL = [[[310, 272], [254, 400], [224, 520], [216, 640], [206, 732], 10], [[314, 273], [268, 398], [234, 492], 3], [[319, 274], [284, 402], [246, 522], [222, 640], [210, 716], 9], [[324, 275], [298, 400], [264, 500], 4], [[330, 276], [314, 404], [292, 478], 6], [[337, 276], [326, 400], [302, 462], 3]].map(q => ({ pts: q.slice(0, -1), w: q[q.length - 1] }));
    for (const { pts: pl, w } of PL) { f.flat([...pl, ...pl.slice().reverse().map((v, k) => add(v, [-w * (0.5 + (pl.length - 1 - k) / pl.length * 0.6), 1]))], '#4a4c46', { op: 0.22 }); f.flat([...pl, ...pl.slice().reverse().map((v, k) => add(v, [w * (0.4 + (pl.length - 1 - k) / pl.length * 0.8), 2]))], '#000', { op: 0.38 }); f.line(pl, 1.6, '#030403', { op: 0.9 }); } // each pleat: a lit face, then a shadowed groove
    for (const [x, y, l, dx] of [[248, 354, 16, 5], [263, 330, 12, 4], [282, 352, 18, 6]]) f.flat([[x - 2.5, y], [x + dx * 0.4, y - l * 0.5], [x + dx, y - l], [x + dx + 1.5, y - l + 2], [x + 2.5, y]], '#2a1a10', { op: 0.6 }); // the wool singed in streaks up from each flame
    f.line([[386, 274], [360, 276], [332, 278]], 1.4, '#060706', { op: 0.8 }); f.line([[384, 271], [366, 271]], 1.2, '#5a5a52', { op: 0.6 }); // the cloth tented over the raised arm, dragging toward the cap
    f.line([[300, 424], [318, 436], [330, 452]], 2, '#4e4e48', { op: 0.75 }); f.line([[296, 430], [316, 444]], 1.2, '#060706', { op: 0.6 }); f.line([[205, 628], [214, 636], [222, 634]], 1.4, '#060706', { op: 0.8 }); f.line([[209, 466], [218, 472], [226, 470]], 1.4, '#060706', { op: 0.8 }); // a soft ridge where the cloth rides over the near shoulder
    f.line([[366, 321], [358, 350], [352, 392], [334, 420], [320, 446], [334, 478], [304, 500], [266, 520], [236, 548], [218, 600], [208, 650], [200, 720], [190, 766]], 1.8, '#6a6a62', { op: 0.8 }); // the turned front edge, lit against the gown
    // the brim: stiffened cloth standing out over the brow, sagging a little at its tip, its thickness showing
    f.line([[350, 277], [384, 297], [418, 315]], 1.6, '#5a5a54', { op: 0.7 }); f.flat([[366, 320], [404, 323], [422, 320], [404, 318]], '#000', { op: 0.35 });
    // the small flat cap the huke is thrown over, a narrow disc at the crown, and its tassel
    f.part([[298, 262, 1], [350, 270, 1], [352, 278, 1], [300, 272, 1]], { fill: '#262826', inkW: 1.3, cast: false, maxShade: 10 }); f.line([[300, 263], [349, 271]], 1.4, '#6a6a62', { op: 0.7 });
    // the great tassel: a knob on the cap, then a tall tuft of black wool cords splaying at the end
    // the great tassel: a short bound neck sitting on the cap, a wide, short mop of black wool whose fibres hang plumb over the cap's back edge
    f.part([[338, 270], [354, 271], [353, 262], [339, 261]], { fill: '#2a2c2a', inkW: 1.1, cast: false, maxShade: 10 }); f.line([[339, 265], [353, 266]], 1.6, '#5a5a54');

    f.part([[341, 263], [351, 263], [350, 252], [342, 252]], { fill: '#1e201e', inkW: 1.1, cast: false, maxShade: 4 }); f.line([[341, 257], [351, 257]], 1.6, '#6a6a62'); for (let k = 0; k < 11; k++) { const u = k / 10 - 0.5, h = 30 + ((k * 7) % 5) * 2.2, b0 = [346 + u * 7, 252], m = [346 + u * 11, 252 - h * 0.55], e = [346 + u * 20 + (k % 2 ? 2 : -1), 252 - h]; f.line([b0, m, e], 4.2, INK); f.line([b0, m, e], 2.6, k % 3 === 0 ? '#3e403c' : k % 3 === 1 ? '#2a2c2a' : '#1e201e'); f.line([lerp(m, e, 0.4), e], 1.2, '#8a8a82', { op: 0.75 }); } // the great tassel: a tall upright tuft of black wool from the centre of the cap, bound at the neck, its tips lit


    f.bone('upperarm_n');
  }
  split(f, () => f.part(chain([lerp(SN, EN, CW ? 0.4 : 0.85), EN, WN], BK || CW ? [32, 33, 22] : [32, 34, 28], CW ? { bp: [[0, 0.35, 0.16], [1, 0.3, 0.12]], bq: [[0, 0.45, 0.1]] } : { bp: [[1, 0.3, 0.12]] }), SKN()), [['upperarm_n', side(EN, mul(elb(SN, EN, WN), -1), 17)], ['forearm_n', side(EN, elb(SN, EN, WN), 17)]]);
  if (BK) { f.part([[274, 472], [298, 470], [300, 480], [292, 488], [279, 484]], { fill: '#887e66', maxShade: 3, inkW: 1.3, cast: false }); f.line([[276, 474], [297, 472]], 1, '#c8bca0', { op: 0.6 }); } // the sleeve's turned hem at the elbow, the forearm coming out of it
  f.bone('forearm_n');
  if (KE) { f.part(chain([lerp(SN, EN, 0.45), EN, lerp(EN, WN, 0.8)], [18, 30, 18], { bp: [[1, 0.3, 0.24]], bq: [[1, 0.3, 0.14]] }), { fill: '#2c2519', maxShade: 5, inkW: 1.4 }); f.flat(chain([add(lerp(SN, EN, 0.6), [0, 8]), add(EN, [0, 9]), add(lerp(EN, WN, 0.8), [0, 5])], [12, 12, 6]), '#000', { op: 0.3 }); f.line([add(EN, [-6, -16]), add(EN, [2, -10]), add(EN, [12, -12])], 1.3, '#0c0a08', { op: 0.85 }); f.line([add(EN, [4, -6]), add(EN, [16, -8])], 1, '#0c0a08', { op: 0.6 }); f.part([lp(EN, WN, 0.76, -12), lp(EN, WN, 0.88, -17), lp(EN, WN, 0.88, 17), lp(EN, WN, 0.76, 12)], { fill: '#3a3024', maxShade: 6, inkW: 1.2, cast: false }); f.line([lp(EN, WN, 0.77, -12), lp(EN, WN, 0.77, 12)], 1, '#6a5a44', { op: 0.6 }); } // the gown's black wool sleeve, swelling below the elbow, tapering to a turned cuff at the wrist // the gown's black wool sleeve, to a turned cuff at the wrist
  if (PB) {
    // the bandaged forearm, always freshly cut: linen turns soaked through, a new cut open at the wrist, blood running
    const turnE = t => [lp(EN, WN, t, -15), lp(EN, WN, t + 0.06, -5), lp(EN, WN, t + 0.11, 5), lp(EN, WN, t + 0.16, 14)]; // one turn's edge: slanted, bowing round the arm, hugging it
    for (let k = 0; k < 7; k++) {
      const t0 = [0.08, 0.17, 0.25, 0.36, 0.44, 0.55, 0.64][k], a = turnE(t0), b2 = turnE(t0 + [0.1, 0.09, 0.12, 0.09, 0.12, 0.1, 0.11][k]), band = [...a, ...b2.slice().reverse()];
      f.part(band, { fill: k % 2 ? '#b4a88c' : '#bcb094', maxShade: 10, inkW: 0.9, inkHeavy: 1.1, cast: false });
      f.flat([b2[0], b2[1], b2[2], b2[3], lerp(a[3], b2[3], 0.7), lerp(a[2], b2[2], 0.7), lerp(a[1], b2[1], 0.7), lerp(a[0], b2[0], 0.7)], '#5a5040', { op: 0.3 }); f.line(a.slice(1), 0.9, '#e2d8c0', { op: 0.6 }); // shadow only on the lower edge, the lit upper edge
      if (k >= 4) f.flat([lerp(a[0], b2[0], 0.3), lerp(a[1], b2[1], 0.15), lerp(a[2], b2[2], 0.1), lerp(a[3], b2[3], 0.2), lerp(a[3], b2[3], 0.75), lerp(a[2], b2[2], 0.85 - (k - 4) * 0.15), lerp(a[1], b2[1], 0.6)], k === 6 ? '#7a1c12' : '#6a2418', { op: 0.45 + (k - 4) * 0.12 }); // soaked through, worst at the wrist
    }
    f.part([lp(EN, WN, 0.36, -15), lp(EN, WN, 0.5, 14), lp(EN, WN, 0.56, 14), lp(EN, WN, 0.42, -15)], { fill: '#c2b69a', maxShade: 10, inkW: 0.9, cast: false }); // one turn crossed back over the others
    f.part([lp(EN, WN, 0.12, 14), lp(EN, WN, 0.18, 14), lp(EN, WN, 0.16, 24), lp(EN, WN, 0.11, 22)], { fill: '#b4a88c', maxShade: 10, inkW: 0.9, cast: false }); // the tail, tucked under

    f.flat([lp(EN, WN, 0.3, 6), lp(EN, WN, 0.36, 2), lp(EN, WN, 0.4, 8), lp(EN, WN, 0.34, 12)], '#5a3a26', { op: 0.4 }); // an old brown stain
    f.stroke([lp(EN, WN, 0.76, -8), lp(EN, WN, 0.8, 0), lp(EN, WN, 0.84, 10)], 2.6, BLOOD_F); // the fresh cut
    f.line([lp(EN, WN, 0.76, -8), lp(EN, WN, 0.84, 10)], 0.8, '#e8c0a8', { op: 0.6 });
    const under = lp(EN, WN, 0.82, 15);
    f.flat([add(under, [-3, -4]), add(under, [3, -4]), add(under, [2.5, 10]), add(under, [0, 16]), add(under, [-2.5, 10])], BLOOD_F, { op: 0.9 }); // running and dripping
    f.flat(ell(add(under, [0, 30]), 2.2, 3.4, 0, 8), BLOOD_F, { op: 0.85 });

  } else for (let i = 0; i < 3; i++) { const t = 0.18 + i * 0.16, w0 = BK ? 15 - i * 2 : KE ? [17, 15, 12][i] : 14, sk2 = KE ? 1.8 : 1, pts = KE ? [lp(EN, WN, t, -w0), lp(EN, WN, t + 0.1, 0), lp(EN, WN, t + 0.12, w0)] : [lp(EN, WN, t, -w0), lp(EN, WN, t + 0.045, 3), lp(EN, WN, t + 0.08, w0)]; f.line(pts, 3.4, INK); f.line(pts, 2, KE ? '#5a4a36' : '#8a7a5a'); } // cord wraps, diagonal, bowing round the forearm
  if (BR) { // the handfasting cord: a blood-soaked plait wound three times round the cut wrist, its ends hanging
    for (let i = 0; i < 3; i++) { const t = 0.56 + i * 0.06; cord([lp(EN, WN, t, -17), lp(EN, WN, t + 0.03, 0), lp(EN, WN, t + 0.05, 17)], 2.4, '#6a2a1e'); }
    const e0 = lp(EN, WN, 0.66, 17); cord([e0, add(e0, [-2, 22]), add(e0, [4, 44])], 2.2, '#6a2a1e'); cord([e0, add(e0, [6, 18]), add(e0, [10, 34])], 2.2, '#5a2418');
  }
  if (DS) {
    // the handbell: a turned wooden handle up through the fist, a dark bronze bell below, its clapper hanging still
    f.bone('handbell');
    const gB = B.gripAngle(WN, EN, -Math.PI / 2, { name: 'handbell' }), ax = [Math.cos(gB.axis), Math.sin(gB.axis)];
    const t0 = add(WN, mul(ax, 26)), t1 = add(WN, mul(ax, -16)), bt = add(WN, mul(ax, -16));
    f.part(limb(t1, t0, 11, 9, { steps: 6, capK: 0.9, p: [[0.75, 0.25, 0.06]], q: [[0.75, 0.25, 0.06]] }), { fill: '#4a3624', tex: T('wood'), texOp: 0.4, shade: 0.4, inkW: 1.2 });
    const F = frame(bt, gB.axis + Math.PI / 2, 1);
    f.part(F([[-6, 0], [6, 0], [11, 6], [13, 18], [17, 30], [21, 36, 1], [-21, 36, 1], [-17, 30], [-13, 18], [-11, 6]]), { fill: '#5e5238', tex: T('mottle'), texOp: 0.5, shade: 0.45, inkW: 1.4 });
    f.part(F(ell([0, 36], 21, 5, 0, 14)), { fill: '#120e0a', inkW: 1.1, cast: false, hatch: false }); f.line(F(ell([0, 36], 21, 5, 0, 14).slice(0, 8)), 3, '#6e6040'); f.line(F(ell([0, 35], 21, 5, 0, 14).slice(1, 7)), 1, '#b0a070', { op: 0.7 }); // a clean thick bronze lip
    f.part(F(ell([3, 40], 4, 4, 0, 8)), { fill: IRON_D, inkW: 0.9, cast: false });
    f.line(F([[-9, 8], [-14, 30]]), 1.4, '#9a8e6a', { op: 0.55 }); f.line(F([[-16, 30], [16, 30]]), 1, INK, { op: 0.5 });
    f.line(F([[4, 10], [8, 24]]), 1, INK, { op: 0.6 }); // a crack
  }
  if (!DS && !BK) {
    f.bone('poppet');
    f.part([add(pp, [-9, -22]), add(pp, [9, -22]), add(pp, [11, -10]), add(pp, [24, -4]), add(pp, [22, 4]), add(pp, [10, 2]), add(pp, [13, 32]), add(pp, [3, 34]), add(pp, [0, 14]), add(pp, [-3, 34]), add(pp, [-13, 32]), add(pp, [-10, 2]), add(pp, [-22, 4]), add(pp, [-24, -4]), add(pp, [-11, -10])], { fill: '#b89a52', tex: T('hatch'), texOp: 0.55, inkW: 1.4 });
    for (let i = 0; i < 4; i++) f.line([add(pp, [-8 + i * 5, -8]), add(pp, [-6 + i * 5, 12])], 0.9, '#6a5428', { op: 0.8 });
    f.part([add(pp, [-11, -6]), add(pp, [11, -6]), add(pp, [12, 12]), add(pp, [-12, 12])], { fill: '#5a4a3a', tex: T('weave'), inkW: 1.1, cast: false });
    f.part(ell(add(pp, [0, -30]), 11, 12, 0, 12), { fill: '#d8c8a0', tex: T('weave'), inkW: 1.3 });
    f.line([add(pp, [-12, -8]), add(pp, [12, -8])], 2.4, '#6a5428', { straight: true }); f.line([add(pp, [-12, 14]), add(pp, [12, 14])], 2, '#6a5428', { straight: true });
    f.flat(ell(add(pp, [-4, -31]), 2.2, 2.2, 0, 6), INK); f.flat(ell(add(pp, [4, -31]), 2.2, 2.2, 0, 6), INK);
    f.line([add(pp, [-4, -24]), add(pp, [4, -24])], 1, INK, { dash: '1.5 1.5' });
    f.line([add(pp, [-6, -41]), add(pp, [-10, -48])], 1, '#2a2018'); f.line([add(pp, [2, -42]), add(pp, [4, -50])], 1, '#2a2018');
    if (PB) { // smeared with her blood: a hand-wipe across the body, a red thumbprint on the face, a run down one leg
      const soak = [[1, -8], [5, -10], [9, -7], [8, -3], [12, 1], [10, 5], [13, 10], [10, 14], [11, 20], [8, 24], [9, 30], [6, 31], [5, 26], [3, 22], [4, 16], [1, 12], [3, 7], [-2, 4], [0, 0], [-3, -4]].map(q => add(pp, q)); f.flat(soak, BLOOD, { op: 0.55 }); f.line(soak.concat([soak[0]]), 1.2, '#3a0a06', { op: 0.6 }); f.flat(ell(add(pp, [4, -4]), 2.6, 2.6, 0, 8), '#3e0c08'); for (const [a, b2] of [[[9, -2], [13, -3]], [[11, 8], [14, 6]], [[2, 14], [-1, 17]]]) f.line([add(pp, a), add(pp, b2)], 1, BLOOD, { op: 0.6 }); f.flat([[7.4, 30], [8.6, 30], [8.4, 40], [7.6, 40]].map(q => add(pp, q)), BLOOD, { op: 0.8 }); f.flat(ell(add(pp, [8, 43]), 1.6, 2.4, 0, 6), BLOOD_F); f.line([add(pp, [4, -4]), add(pp, [15, -15])], 1.3, '#9aa0a2'); f.flat(ell(add(pp, [16, -16]), 1.8, 1.8, 0, 6), '#2a2c2e'); // the pin through its chest; the blood soaked out ragged from the wound and wicking along the straw, dark where dried; a drip
      f.flat([add(pp, [12, -5]), add(pp, [20, -6]), add(pp, [25, -2]), add(pp, [19, 2]), add(pp, [13, 1])], BLOOD, { op: 0.6 }); f.flat([add(pp, [-13, -3]), add(pp, [-18, -5]), add(pp, [-17, 1])], BLOOD, { op: 0.45 }); // the arms
      f.flat([add(pp, [2, 8]), add(pp, [4, 8]), add(pp, [3.4, 22]), add(pp, [2.4, 22])], BLOOD, { op: 0.75 }); f.flat(ell(add(pp, [3, 26]), 1.8, 2.6, 0, 6), BLOOD_F, { op: 0.8 }); // a drip
    }
  }
  f.bone('hand_n');
  if (DS) B.grip(f, WN, EN, -Math.PI / 2, 19, skin, { shadow: skinS, tex: T('mottle'), name: 'handbell' });
  else B.fist(f, add(WN, [2, -4]), -0.15, 19, skin, { shadow: skinS, tex: T('mottle') });
  if (PB) { f.flat([add(WN, [-14, 2]), add(WN, [-2, 4]), add(WN, [-4, 12]), add(WN, [-12, 10])], BLOOD, { op: 0.6 }); }
  if (BK) {
    // the silvered buckler: a steel buckler (about 25 cm, the commoner's shield of the period) polished to a mirror, its
    // rim set with broken glass so whatever strikes it is cut; held out on the near fist by the grip behind the boss,
    // its face turned to the foe, so we see it nearly edge-on; a short spike for a boss
    f.joint('buckler', WN, 'hand_n'); f.bone('buckler');
    const bc = [440, 478], bA = 0.12, P = q => add(bc, rot([q[0] * 0.72, q[1]], bA));

    // trophies hung from the rim on cords, taken from foes it turned (Cutpurse, Silver Lie): a cut purse-string, a knucklebone, a lead token
    for (const [rq, L, k] of [[[-14, 46], 16, 0], [[2, 52], 34, 1], [[16, 38], 24, 2]]) { const a0 = P(rq), e = add(a0, [0, L]); f.line([a0, e], 1.1, '#3a2a1a');
      if (k === 0) { f.part([add(e, [-2, 0]), add(e, [2, 0]), add(e, [3.4, 28]), add(e, [-0.6, 28])].map(v => [...v, 1]), { fill: '#5e4226', inkW: 1, cast: false, maxShade: 2 }); f.part([add(e, [-3.4, 4]), add(e, [3, 3.4]), add(e, [3.6, 8]), add(e, [-2.6, 8.6])], { fill: '#6a4a2a', inkW: 1, cast: false, maxShade: 2 }); f.line([add(e, [0.4, 10]), add(e, [1.4, 26])], 0.7, '#3a2814', { op: 0.6 }); for (const dx of [0, 2.4]) f.line([add(e, [dx - 0.4, 28]), add(e, [dx + 0.4, 32])], 0.8, '#7a5a3a'); } // a cut purse-string: a flat strap end knotted near the top, cut square, two threads frayed
      else if (k === 1) { f.part([add(e, [-4, 0]), add(e, [1, -1]), add(e, [5, 1]), add(e, [4, 4]), add(e, [6, 7]), add(e, [3, 10]), add(e, [-2, 10]), add(e, [-5, 8]), add(e, [-3, 5]), add(e, [-6, 3])], { fill: '#cfc2a0', maxShade: 3, inkW: 1, cast: false }); f.line([add(e, [-3, 5]), add(e, [3, 4])], 0.9, '#7a6a4a', { op: 0.8 }); f.flat(ell(add(e, [1, 7.5]), 1.4, 1, 0, 6), '#8a7a5a', { op: 0.7 }); } // a sheep's knucklebone, lumpy and waisted
      else { f.part(ell(add(e, [0, 4]), 7, 3, 0.25, 12), { fill: '#6a6e70', maxShade: 4, inkW: 1, cast: false }); f.line(ell(add(e, [0, 4]), 7, 3, 0.25, 12).slice(6, 12), 1.6, '#2a2c2e'); f.flat(ell(add(e, [-4, 2.4]), 1.2, 0.8, 0.25, 6), '#141414'); } } // a flat lead token, nearly edge-on, holed
    f.part(ell(add(bc, [-10, 1]), 16, 52, bA, 28), { fill: '#1c1a18', inkW: 1.4, cast: false, maxShade: 10 }); f.flat([P([-21, -40]), P([-21, 40]), P([-34, 38]), P([-34, -38])], '#1c1a18'); f.line(ell(add(bc, [-5, 0]), 16, 52, bA, 28).slice(8, 21), 1.2, '#a8b0b4', { op: 0.7 }); // the rim's thickness: its leather-bound edge on the near side
    f.part(ell(bc, 15, 51, bA, 28), { fill: '#3a4248', inkW: 1.6, maxShade: 10 });
    { const rim = ell(bc, 14.4, 50, bA, 28), rim2 = ell(bc, 12.6, 47, bA, 28); f.line(rim.concat([rim[0]]), 6.4, INK); f.line(rim.concat([rim[0]]), 4.6, '#2e1e12'); f.line(rim.slice(16, 26), 1.2, '#7a5a3a', { op: 0.8 }); f.line(rim2.concat([rim2[0]]), 1.1, '#9aa6ac', { op: 0.6 }); for (let k = 0; k < 28; k += 2) f.line([lerp(rim[k], bc, -0.07), lerp(rim[k], bc, 0.07)], 1, '#140c06', { op: 0.8 }); } // a thin leather binding, whip-stitched over the rolled steel edge
    f.flat([P([-12, -42]), P([4, -48]), P([12, -32]), P([4, -26]), P([-8, -30])], '#a8b4ba', { op: 0.45 });
    f.flat([P([-18, 10]), P([4, 6]), P([14, 30]), P([2, 48]), P([-14, 38])], '#2a3034', { op: 0.5 });
    f.line([P([-15, -34]), P([-6, -40]), P([6, -40]), P([14, -30])], 2, '#c8d2d6', { op: 0.6 }); f.flat([P([-16, -14]), P([15, -34]), P([15, -26]), P([-16, -6])], '#1a2024', { op: 0.55 }); f.line([P([-15, -17]), P([14, -37])], 2.6, '#ffffff'); f.line([P([-15, -24]), P([14, -44])], 3, '#a8b6bc', { op: 0.5 }); // the silvered dish: one hard bright reflection across it, a dark reflection beside it // one hard curved highlight on the dished face
    f.part(ell(P([10, 0]), 4, 12, bA, 16), { fill: '#4e5658', inkW: 1.2, cast: false, maxShade: 4 }); f.line(ell(P([10, 0]), 4, 12, bA, 16).slice(10, 16), 1.1, '#b8c2c6', { op: 0.8 }); // the faceted base of the boss
    f.part([P([12, -10]), [...P([38, 0]), 1], P([12, 10])], { fill: '#c4ccd0', inkW: 1.2, cast: false, maxShade: 6 }); f.flat([P([12, 0]), P([38, 0]), P([12, 10])], '#4a5256', { op: 0.75 }); f.line([P([13, -7]), P([32, -1])], 1.6, '#ffffff'); f.flat(ell(P([7, -9]), 2.2, 2.2, 0, 6), '#ffffff'); // the spike boss, lit above
    for (const [t, l, w, sk] of [[-1.75, 20, 9, 0.5], [-1.35, 13, 6, -0.4], [-0.75, 11, 7, 0.3], [0.3, 8, 8, -0.5], [1.3, 15, 7, 0.6], [1.75, 11, 6, -0.3], [2.4, 11, 8, 0.4], [3.3, 7, 6, -0.6]]) {
      const r0 = [Math.cos(t) * 21, Math.sin(t) * 51], dl = [Math.cos(t) * 15 / 51, Math.sin(t)], b0 = P(r0), dd = rot(E.norm(dl), bA), sd = rot(mul(E.norm([-dl[1], dl[0]]), w / 2), bA);
      const pane = [add(b0, sd), add(add(b0, mul(dd, l * 0.55)), mul(sd, 1 + sk * 0.6)), [...add(add(b0, mul(dd, l)), mul(sd, sk)), 1], add(add(b0, mul(dd, l * 0.7)), mul(sd, -0.9 + sk * 0.3)), add(b0, mul(sd, -1))].map(v => v.length === 3 ? v : [...v, 1]);
      f.part(pane, { fill: '#2e3e3a', inkW: 1.2, cast: false, maxShade: 3, hatch: false }); f.line(pane.slice(0, 3), 1.2, '#d8ece2'); // a flat broken pane: dark where you see through it, pale at its edges, one hard glint
      for (const k of [-0.6, 0.6]) f.line([add(b0, mul(sd, k * 1.8)), add(add(b0, mul(dd, 4)), mul(sd, -k * 1.8))], 1.4, '#a8acae'); } // bound to the rim with a twist of wire
    f.line([P([-19, -14]), P([-12, -8])], 1, INK, { op: 0.6 }); f.line([P([-6, 30]), P([2, 26])], 1, INK, { op: 0.5 });
    for (const [dx, j] of [[-6, 0.6], [-1.5, -0.5]]) { const V = q => P([dx + q[0] * 0.4, q[1]]); f.line([V([-2.8, 17.5]), V([j * 0.4, 26.4]), V([2.4, 18.6])], 1.1, '#6a7a82'); f.line([V([-2.2, 18.6 + j]), V([0.6, 25.6]), V([3, 17.4])], 0.7, '#5a6870'); f.line([V([2.4, 18.6]), V([3.4, 16.2])], 0.7, '#6a7a82'); } // the VV scratched in with a knife point, uneven, overcut f.line(ell(bc, 13, 48, bA, 28).slice(16, 24), 1.4, '#8a98a0', { op: 0.6 }); // the VV witch-mark, scored into the steel
  }
  return f;
}

function hexweaver(path, seed) { return concept({ pactbound: 'cutwife', doomsayer: 'keener', mirrorhex: 'buckler' }[path], seed); }
const CONCEPTS = [['buckler', 7348], ['panels', 7358], ['pilgrim', 7328], ['thief', 7338], ['cutwife', 7306], ['bride', 7316], ['sexton', 7307], ['keener', 7317], ['pedlar', 7308], ['shardcoat', 7318]];
module.exports = {
  hexweaver,
  heroes: CONCEPTS.map(([c, seed]) => ({ key: `hx_${c}`, name: c, tier: 'human', w: 600, h: 820, flip: false, build: () => concept(c, seed) })),
};
