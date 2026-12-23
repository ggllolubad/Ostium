// The garth's townsfolk in the Living Ink manner (2026-12-02 grit pass): the poor who shelter inside the abbey walls,
// built like the keepers (keepers.js, Hild in dirAC2.js) so they stand beside the company without looking like
// cut-outs. Human tier 600 x 820, ground 790, 6.4 heads; drawn facing right and mirrored (flip) to face left as the
// garth expects, with the key light forced to stay upper left. Seeds 1701 to 1709.
// Everyone shares the keepers' skeleton (the Hosteller's joints) so the game can walk, sweep and dig them with bone
// angles; what changes is dress, body, face and the thing in their hands. The kneeling woman and the man on the
// pallet have their own bodies.
'use strict';
require('../engine').Fig.forceLight = [0.6, -0.8];
const KK = require('./kit_keepers');
const { K, E, B, INK, P, KB, T, SKN, elb, split, side, restHand, prayerHands, bootRig, waistSplit, folds, hemWear, patch, ropeBelt } = KK;
const { TIERS, chain } = K;
const { add, sub, mul, lerp, mix, limb, lp, ell, Fig } = E;
const W = TIERS.human[0], H_ = TIERS.human[1];

// ------------------------------------------------------------------ the shared standing body
const S0 = { pel: [300, 452], WB: [302, 432], N: [312, 262], HC: [334, 202], SN: [282, 290], SF: [350, 284],
  HF: [322, 462], HN: [276, 462], KF: [330, 606], KN: [266, 608], AF: [330, 756], AN: [262, 760] };

function skeleton(f, s, o) {
  f.joint('pelvis', s.pel).joint('torso', s.WB, 'pelvis').joint('head', s.N, 'torso').joint('skirt', s.WB, 'pelvis');
  f.joint('upperarm_f', s.SF, 'torso').joint('forearm_f', o.EF, 'upperarm_f').joint('hand_f', o.WF, o.handFParent || 'forearm_f');
  f.joint('upperarm_n', s.SN, 'torso').joint('forearm_n', o.EN, 'upperarm_n').joint('hand_n', o.WN, 'forearm_n');
  f.joint('thigh_f', s.HF, 'pelvis').joint('shin_f', s.KF, 'thigh_f').joint('foot_f', s.AF, 'shin_f');
  f.joint('thigh_n', s.HN, 'pelvis').joint('shin_n', s.KN, 'thigh_n').joint('foot_n', s.AN, 'shin_n');
  for (const [n, p, par] of o.extra || []) f.joint(n, p, par);
}

// legs to the ankle in hose, wrappings or bare shins, then the feet: shoes, boots or rag-wrapped
function legs(f, s, o) {
  const col = o.hose || '#4e4842';
  for (const [sfx, Hp, Kn, A] of [['_f', s.HF, s.KF, s.AF], ['_n', s.HN, s.KN, s.AN]]) {
    const c = sfx === '_n' ? mix(col, '#000', 0.12) : col;
    f.bone('thigh' + sfx); f.part(limb(Hp, Kn, 48, 38, { steps: 8 }), { fill: c, tex: T(f, 'weave') });
    f.bone('shin' + sfx); f.part(chain([Kn, lerp(Kn, A, 0.4), add(A, [0, 6])], [38, 40, 28], { bq: [[0, 0.5, 0.12]] }), { fill: c, tex: T(f, 'weave') });
    if (o.wraps) for (let k = 0; k < 6; k++) { const t = 0.35 + k * 0.11; f.line([lp(Kn, A, t, -19), lp(Kn, A, t + 0.06, 19)], 1.6, mix(o.wraps, '#000', 0.3), { op: 0.8 }); f.line([lp(Kn, A, t + 0.02, -18), lp(Kn, A, t + 0.08, 18)], 1, o.wraps, { op: 0.7 }); }
    f.line([lp(Kn, A, 0.2, 8), lp(Kn, A, 0.85, 6)], 1, mix(c, '#fff', 0.25), { op: 0.4 });
    // mud to the shin as splash and caked clots, thickest low and at the back (review: a soft band read as a halo)
    for (let k = 0; k < 14; k++) { const t = 0.5 + Math.pow(f.r(), 0.6) * 0.5, sd = (f.r() - 0.4) * 34, q = lp(Kn, A, t, sd), r0 = 1.2 + f.r() * 3.2 * t; f.flat(ell(q, r0, r0 * (0.6 + f.r() * 0.5), f.r() * 3, 6), f.r() < 0.3 ? '#4a3a26' : '#2a1e12', { op: 0.55 + f.r() * 0.35 }); }
    f.flat([lp(Kn, A, 0.88, -18), lp(Kn, A, 0.84, -4), lp(Kn, A, 0.9, 10), lp(Kn, A, 0.86, 19), lp(Kn, A, 1.0, 18), lp(Kn, A, 1.0, -17)], '#2a1e12', { op: 0.6 }); // caked at the ankle
  }
  const shoe = o.shoe || '#2e2620';
  if (o.feet === 'bare') {
    for (const [sfx, A] of [['_f', s.AF], ['_n', s.AN]]) { f.bone('foot' + sfx); B.bareFoot(f, A, 1, 44, o.skin, { tex: T(f, 'mottle') }); f.flat([add(A, [-16, 14]), add(A, [40, 18]), add(A, [42, 30]), add(A, [-18, 30])], '#2a1e12', { op: 0.45 }); }
  } else {
    bootRig(f, s.AF, '_f', 46, shoe, { style: o.boots ? 'boot' : 'shoe', shaft: o.boots ? 0.9 : 0.3, strap: !o.boots });
    bootRig(f, s.AN, '_n', 46, mix(shoe, '#000', 0.1), { style: o.boots ? 'boot' : 'shoe', shaft: o.boots ? 0.9 : 0.3, strap: !o.boots });
  }
}

// the main garment, cut at the belt: tunic to the knee or gown to the ankle; folds, mud at the hem, patches, a belt
function garment(f, s, o) {
  const hem = o.hem || 628, k = (hem - 520) / 108, fl = o.flare || 0;
  const y = v => (v <= 520 ? v : 520 + (v - 520) * k);
  const raw = [[310, 260], [334, 266], [356, 280], [366, 310], [364, 360], [356, 410], [354, 440], [362 + fl * 0.3, 520], [370 + fl * 0.7, 590], [374 + fl, 630, 1],
    [348 + fl * 0.5, 636], [322, 628, 1], [296, 637], [270 - fl * 0.3, 628, 1], [246 - fl * 0.6, 634], [232 - fl, 628, 1], [236 - fl * 0.6, 570], [244 - fl * 0.2, 500], [250, 446], [248, 410], [242, 360], [244, 306], [260, 278], [286, 264]];
  const pts = raw.map(q => (q[2] ? [q[0], y(q[1]), 1] : [q[0], y(q[1])]));
  if (o.rag) for (let i = 9; i <= 15; i++) if (pts[i][1] > hem - 20) pts[i] = [pts[i][0], pts[i][1] + (i % 2 ? 14 : -6), 1]; // a torn, uneven hem
  waistSplit(f, () => f.part(pts, { fill: o.col, shadow: o.colD, tex: T(f, 'weave'), texOp: 0.55 }), s.WB);
  f.bone('skirt');
  folds(f, [[[254, 480], [248, y(560)], [246, y(626)]], [[300, 470], [302, y(560)], [298, y(630)]], [[356, 500], [366, y(570)], [370 + fl * 0.8, y(626)]]], 1.8, o.colD);
  mudHem(f, 236 - fl, 372 + fl, hem, o.mudH || 70);
  for (const p of o.patches || []) patch(f, p.pts, p.col);
  f.bone('torso');
  folds(f, [[[256, 320], [252, 370], [254, 420]], [[340, 300], [348, 350], [344, 410]]], 1.6, o.colD);
  f.scratches([300, 360], 30, 5, mix(o.col, '#fff', 0.3), 0.8, 1.4);
  if (o.belt === 'rope') ropeBelt(f, [246, 434], [358, 440], 7, { knot: 0.7 });
  else if (o.belt !== false) {
    f.part([[246, 426, 1], [356, 432, 1], [356, 446, 1], [246, 440, 1]], { fill: o.belt || '#3a2e24', tex: T(f, 'mottle'), inkW: 1.2 });
    f.part([[334, 428, 1], [346, 428, 1], [346, 448, 1], [334, 448, 1]], { fill: '#5a5652', shade: 0.3, inkW: 1, cast: false }); f.line([[340, 430], [340, 446]], 1.4, '#2e2c2a');
  }
}

// mud at a hem: splashes and clots thickening to the edge, frayed threads, never a soft band (art review 2026-12-02)
function mudHem(f, x0, x1, y, h) {
  for (let k = 0; k < 34; k++) { const x = x0 + f.r() * (x1 - x0), t = Math.pow(f.r(), 0.5), yy = y - h * (1 - t), r0 = 1 + f.r() * 3.4 * t; f.flat(ell([x, yy], r0, r0 * (0.5 + f.r() * 0.6), f.r() * 3, 6), f.r() < 0.3 ? '#4a3a26' : '#241a10', { op: 0.45 + 0.45 * t }); }
  const pts = []; for (let x = x0 + 6; x < x1; x += 9) pts.push([x, y - 3 + f.r() * 6]); f.line(pts, 2.2, '#241a10', { op: 0.55 });
  for (let k = 0; k < 6; k++) { const x = x0 + f.r() * (x1 - x0); f.line([[x, y], [x + (f.r() - 0.5) * 4, y + 5 + f.r() * 6]], 0.9, '#cfc0a0', { op: 0.45 }); }
}

// an arm in its sleeve, split at the elbow (the keepers' construction); returns nothing, the hand is drawn by the caller
function sleeve(f, sfx, S, E0, W0, col, w = [26, 44, 40, 32]) {
  split(f, () => f.part(chain([add(S, [4, -10]), lerp(S, E0, 0.45), E0, W0], w), { fill: col, tex: T(f, 'weave'), texOp: 0.5 }),
    [['upperarm' + sfx, side(E0, mul(elb(S, E0, W0), -1), 22)], ['forearm' + sfx, side(E0, elb(S, E0, W0), 22)]]);
  f.bone('upperarm' + sfx); folds(f, [[lp(S, E0, 0.2, 10), lp(S, E0, 0.55, 4), lp(S, E0, 0.85, 12)]], 1.4, mix(col, '#000', 0.3));
  f.bone('forearm' + sfx); f.line([lp(E0, W0, 0.88, -15), lp(E0, W0, 0.88, 15)], 1.2, mix(col, '#000', 0.4), { op: 0.7 }); // the cuff
}

// a work-worn hand: knuckles, a callus, dirt in the creases
function wear(f, F, skin, skinS) {
  for (const yy of [-0.34, -0.12, 0.1, 0.3]) f.flat(F(ell([0.86, yy], 0.09, 0.07, 0, 8)), mix(skin, '#fff', 0.3), { op: 0.5 });
  f.flat(F([[0.7, -0.42], [0.86, -0.46], [0.88, 0.36], [0.72, 0.34]]), mix(skin, '#e8d29a', 0.5), { op: 0.4 });
  f.line(F([[0.2, -0.2], [0.5, 0.1]]), 0.8, '#3a2618', { op: 0.5 });
}

// neck, head (B.head), then hair, hood, shawl, hat or cap over it
function headOf(f, s, o) {
  f.bone('head');
  f.part(limb(s.N, add(s.HC, [-4, 30]), 38, 34), SKN(f, o.skin, { shadow: o.skinS }));
  const hf = B.head(f, s.HC, o.H || 98, o.hA || 0, Object.assign({ skin: o.skin, faceShade: 0.78, jawShade: 0.4, faceHatch: false }, o.face));
  if (o.stubble) for (let i = 0; i < 26; i++) { const q = hf([[0.0 + f.r() * 0.3, 0.2 + f.r() * 0.3]])[0]; f.flat(ell(q, 0.9, 0.9, 0, 4), '#3a2a20', { op: 0.5 }); }
  if (o.lines) { f.line(hf([[0.2, 0.18], [0.24, 0.3], [0.2, 0.4]]), 0.9, mix(o.skin, '#000', 0.5), { op: 0.6 }); f.line(hf([[0.05, -0.2], [0.2, -0.22]]), 0.8, mix(o.skin, '#000', 0.5), { op: 0.5 }); f.line(hf([[0.0, 0.0], [-0.04, 0.08]]), 0.8, mix(o.skin, '#000', 0.5), { op: 0.5 }); }
  if (o.bandage) { f.part(hf([[-0.42, -0.36], [0.28, -0.5], [0.34, -0.34], [-0.4, -0.2]]), { fill: '#d8d0bc', shadow: '#9a927e', tex: T(f, 'weave'), inkW: 1.1 }); f.flat(hf(ell([0.1, -0.4], 0.07, 0.05, 0, 8)), '#7a1e14', { op: 0.85 }); }
  if (o.hood) {
    const c = o.hood, cD = mix(c, '#000', 0.35);
    f.part(hf([[0.32, -0.42], [0.12, -0.66], [-0.24, -0.66], [-0.54, -0.4], [-0.64, 0.04], [-0.58, 0.44], [-0.4, 0.7], [-0.1, 0.78], [0.08, 0.66], [-0.08, 0.48], [-0.18, 0.12], [-0.14, -0.24], [0.06, -0.44], [0.3, -0.36]]),
      { fill: c, shadow: cD, tex: T(f, 'weave'), texOp: 0.55 });
    f.stroke(hf([[0.3, -0.4], [0.06, -0.48], [-0.16, -0.26], [-0.2, 0.14], [-0.06, 0.5]]), 3, cD); // the hood's lip
    folds(f, [hf([[-0.3, -0.5], [-0.46, -0.1], [-0.44, 0.4]]), hf([[-0.1, -0.56], [-0.3, -0.2]])], 1.4, cD);
  }
  if (o.shawl) {
    const c = o.shawl, cD = mix(c, '#000', 0.35);
    f.part(hf([[0.3, -0.44], [0.08, -0.62], [-0.3, -0.6], [-0.58, -0.3], [-0.66, 0.2], [-0.6, 0.7], [-0.3, 0.98], [0.1, 1.0], [0.22, 0.86], [0.06, 0.6], [-0.1, 0.3], [-0.12, -0.12], [0.06, -0.42]]),
      { fill: c, shadow: cD, tex: T(f, 'weave'), texOp: 0.6 });
    for (let i = 0; i < 9; i++) { const q = hf([[-0.5 + i * 0.08, 0.92 + Math.sin(i) * 0.04]])[0]; f.line([q, add(q, [f.r() * 3 - 1, 9 + f.r() * 6])], 1.1, cD); } // fringe
    f.line(hf([[-0.5, -0.2], [-0.3, -0.4], [0.0, -0.5]]), 1, mix(c, '#fff', 0.3), { op: 0.5, dash: '2 3' }); // darned
  }
  if (o.hat) { // a pilgrim's wide hat with the brim turned up at the front, a lead badge pinned to it
    const c = o.hat, cD = mix(c, '#000', 0.35);
    f.part(hf([[-0.36, -0.42], [-0.3, -0.72], [0.0, -0.84], [0.28, -0.72], [0.34, -0.44]]), { fill: c, shadow: cD, tex: T(f, 'mottle'), texOp: 0.5 });
    f.part(hf([[-0.82, -0.34], [-0.4, -0.5], [0.2, -0.52], [0.62, -0.6], [0.72, -0.5], [0.4, -0.38], [-0.1, -0.34], [-0.6, -0.26]]), { fill: mix(c, '#fff', 0.08), shadow: cD, tex: T(f, 'mottle'), texOp: 0.5 });
    f.line(hf([[-0.34, -0.48], [0.0, -0.52], [0.32, -0.5]]), 3, '#3a2a1c');
    KK.badgeOn(f, hf([[0.3, -0.58]])[0], hf([[0.34, -0.66]])[0], 9);
  }
  if (o.cap) { const c = o.cap; f.part(hf([[-0.4, -0.3], [-0.34, -0.58], [-0.04, -0.66], [0.26, -0.56], [0.3, -0.4], [0.0, -0.46], [-0.24, -0.38]]), { fill: c, shadow: mix(c, '#000', 0.35), tex: T(f, 'mottle'), texOp: 0.5 }); f.stitches(hf([[-0.36, -0.36], [-0.04, -0.5], [0.26, -0.44]]), '#8a7a5a', 0.8); }
  return hf;
}

// ------------------------------------------------------------------ 1. the sweeper: a lay brother with a birch broom
function sweeper() {
  const f = new Fig(KB(1701, { grimeY: 700 })), s = S0;
  const skin = '#d0a88a', skinS = '#7a4e3e', tunic = '#5a4e3c', tunicD = '#3c3428';
  const EN = [292, 380], WN = [354, 438], EF = [384, 356], WF = [404, 372];
  const top = [430, 318], bot = [250, 770]; // the broom's handle, down and behind to the twigs on the flags
  skeleton(f, s, { EN, WN, EF, WF, handFParent: 'broom', extra: [['broom', WN, 'hand_n']] });
  f.bone('upperarm_f'); f.part(chain([add(s.SF, [-4, -8]), lerp(s.SF, EF, 0.4), EF], [26, 42, 40]), { fill: tunicD, tex: T(f, 'weave'), texOp: 0.5 });
  f.bone('forearm_f'); f.part(chain([lerp(s.SF, EF, 0.6), EF, WF], [40, 38, 30]), { fill: tunicD, tex: T(f, 'weave'), texOp: 0.5 });
  legs(f, s, { hose: '#4a4038', shoe: '#2a2018' });
  garment(f, s, { col: tunic, colD: tunicD, hem: 640, belt: 'rope', patches: [{ pts: [[262, 560], [292, 556], [294, 590], [264, 594]], col: '#5a4a36' }] });
  // the broom: an ash handle, twigs bound with withy, worn to a slant from sweeping one way
  f.bone('broom');
  f.part(limb(top, lerp(top, bot, 0.82), 9, 10, { steps: 6 }), { fill: '#8a6a44', shadow: '#4a3420', tex: T(f, 'wood'), inkW: 1.2 });
  f.line([lp(top, bot, 0.05, -2), lp(top, bot, 0.78, -2)], 1, '#c8a878', { op: 0.6 });
  const bb = lerp(top, bot, 0.8);
  f.part([add(bb, [-8, -6]), add(bb, [10, -2]), add(bot, [36, 16]), add(bot, [6, 24]), add(bot, [-36, 16]), add(bot, [-40, 4])], { fill: '#6a5232', shadow: '#3a2a18', tex: T(f, 'mottle'), texOp: 0.6 });
  for (let i = 0; i < 16; i++) { const t = i / 15; f.line([lerp(add(bb, [-6, -2]), add(bb, [8, 0]), t), lerp(add(bot, [-40, 10]), add(bot, [36, 18]), t + (f.r() - 0.5) * 0.08)], 1, i % 3 ? '#2a1e12' : '#a8885a', { op: 0.7 }); }
  for (const t of [0.1, 0.35]) f.part([lp(bb, bot, t, -16), lp(bb, bot, t, 16), lp(bb, bot, t + 0.06, 18), lp(bb, bot, t + 0.06, -18)].map(q => [q[0], q[1], 1]), { fill: '#4a3a22', inkW: 1, cast: false }); // withy bands
  f.flat([add(bot, [-50, 22]), add(bot, [50, 22]), add(bot, [40, 30]), add(bot, [-44, 30])], '#2a1e12', { op: 0.35 }); // dust swept up
  // the far hand round the handle above (it rides the broom)
  f.bone('hand_f');
  const gF = B.grip(f, WF, EF, -2.2, 22, mix(skin, '#000', 0.1), { shadow: skinS, tex: T(f, 'mottle'), texOp: 0.5 }); wear(f, gF.F, skin, skinS);
  sleeve(f, '_n', s.SN, EN, WN, tunic);
  f.bone('hand_n');
  const gN = B.grip(f, WN, EN, -2.2, 24, skin, { shadow: skinS, tex: T(f, 'mottle'), texOp: 0.5 }); wear(f, gN.F, skin, skinS);
  headOf(f, s, { skin, skinS, H: 98, hA: 0.12, stubble: true, lines: true, hood: tunicD, face: { jaw: 0.95, nose: 0.85, hook: 0.0, chin: -0.04, mouth: 'flat', squint: 0.4, browDown: 0.0, hairCol: '#8a8478', beard: 'short', beardCol: '#a8a298' } });
  return f;
}

// ------------------------------------------------------------------ 2. the novice with the yoke: two pails of well water
function novice() {
  const f = new Fig(KB(1702, { grimeY: 700 })), s = S0;
  const skin = '#d4ac8c', skinS = '#8a5e4a', habit = '#8a8478', habitD = '#605a50';
  const EN = [262, 330], WN = [262, 268], EF = [372, 320], WF = [376, 268];
  const Y = [300, 262]; // the yoke rests across the shoulders behind the neck
  skeleton(f, s, { EN, WN, EF, WF, extra: [['yoke', Y, 'torso'], ['pail_n', [170, 300], 'yoke'], ['pail_f', [440, 296], 'yoke']] });
  // far pail and its rope, behind everything
  const pail = (c, top, w, h) => {
    f.line([add(c, [0, 0]), add(top, [-w * 0.45, 0])], 1.8, '#5a4a30'); f.line([add(c, [0, 0]), add(top, [w * 0.45, 0])], 1.8, '#5a4a30');
    f.part([add(top, [-w / 2, 0]), add(top, [w / 2, 0]), add(top, [w * 0.42, h]), add(top, [-w * 0.42, h])], { fill: '#6a5034', shadow: '#3a2a18', tex: T(f, 'wood'), texOp: 0.6 });
    for (const t of [0.2, 0.75]) f.part([add(top, [-w * (0.5 - t * 0.08), h * t - 3]), add(top, [w * (0.5 - t * 0.08), h * t - 3]), add(top, [w * (0.5 - t * 0.08), h * t + 3]), add(top, [-w * (0.5 - t * 0.08), h * t + 3])].map(q => [q[0], q[1], 1]), { fill: '#3a3a3a', inkW: 0.9, cast: false });
    f.flat(ell(add(top, [0, 3]), w * 0.44, 5, 0, 12), '#3a4a52', { op: 0.9 }); f.line([add(top, [-w * 0.3, 2]), add(top, [w * 0.1, 3])], 1, '#a8c0c8', { op: 0.7 });
    f.flat([add(top, [w * 0.3, h * 0.3]), add(top, [w * 0.34, h * 0.32]), add(top, [w * 0.3, h * 0.5])], '#5a7a88', { op: 0.6 }); // a slop down the side
  };
  f.bone('pail_f'); pail([440, 296], [440, 520], 74, 84);
  f.bone('upperarm_f'); f.part(chain([add(s.SF, [-4, -8]), lerp(s.SF, EF, 0.4), EF], [26, 42, 40]), { fill: habitD, tex: T(f, 'weave'), texOp: 0.5 });
  f.bone('forearm_f'); f.part(chain([lerp(s.SF, EF, 0.6), EF, WF], [40, 36, 28]), { fill: habitD, tex: T(f, 'weave'), texOp: 0.5 });
  f.bone('hand_f'); B.grip(f, WF, EF, -1.57, 22, mix(skin, '#000', 0.1), { shadow: skinS, tex: T(f, 'mottle'), texOp: 0.5 });
  legs(f, s, { hose: '#5a5650', shoe: '#2e2620' });
  garment(f, s, { col: habit, colD: habitD, hem: 720, flare: 10, belt: 'rope', mudH: 90 });
  // the yoke: a shaped beam of ash over the shoulders, ropes down to the pails
  f.bone('yoke');
  f.part([[150, 280], [230, 262], [300, 256], [370, 262], [450, 276], [452, 288], [370, 276], [300, 270], [230, 276], [150, 292]], { fill: '#8a6a44', shadow: '#4a3420', tex: T(f, 'wood'), texOp: 0.6, inkW: 1.4 });
  f.line([[160, 284], [300, 262], [440, 280]], 1, '#c8a878', { op: 0.5 });
  for (const x of [170, 440]) { f.part(ell([x, 290], 6, 6, 0, 8), { fill: '#3a3a3a', inkW: 1, cast: false }); }
  f.line([[440, 290], [440, 520]], 2.2, '#5a4a30'); // the far rope
  f.bone('pail_n'); f.line([[170, 296], [170, 528]], 2.2, '#5a4a30'); pail([170, 300], [170, 528], 78, 88);
  sleeve(f, '_n', s.SN, EN, WN, habit);
  f.bone('hand_n'); B.grip(f, WN, EN, -1.57, 24, skin, { shadow: skinS, tex: T(f, 'mottle'), texOp: 0.5 }); // steadying the rope at the beam
  headOf(f, s, { skin, skinS, H: 96, hA: -0.04, face: { jaw: 0.9, chin: -0.02, nose: 0.9, mouth: 'flat', squint: 0.25, browDown: 0.0, glint: true, hairCol: '#6a4a2a',
    hairBack: [[-0.3, -0.42], [-0.46, -0.2], [-0.48, 0.08], [-0.42, 0.22], [-0.3, 0.16]],
    hair: [[-0.44, 0.12], [-0.48, -0.14], [-0.42, -0.42], [-0.16, -0.58], [0.14, -0.56], [0.3, -0.44], [0.24, -0.4], [0.04, -0.44], [-0.12, -0.4], [-0.24, -0.26], [-0.28, -0.04], [-0.32, 0.14]] } }); // cropped short, as novices are
  return f;
}

// ------------------------------------------------------------------ 3. the pilgrim: hat, staff and gourd, a scrip
function pilgrim() {
  const f = new Fig(KB(1703, { grimeY: 680 })), s = S0;
  const skin = '#b8886a', skinS = '#6a4434', cloak = '#5a5046', cloakD = '#3a342c', tunic = '#7a6a50';
  const EN = [314, 374], WN = [378, 352], EF = [366, 362], WF = [380, 440];
  const st0 = [392, 140], st1 = [362, 788]; // the staff, planted ahead
  skeleton(f, s, { EN, WN, EF, WF, extra: [['staff', WN, 'hand_n'], ['scrip', [258, 440], 'pelvis'], ['cloak', [300, 270], 'torso']] });
  f.bone('cloak'); // the cloak's back, behind the body
  f.part([[262, 266], [226, 330], [206, 470], [196, 600], [204, 690, 1], [240, 700], [276, 690, 1], [262, 560], [262, 400], [286, 280]], { fill: cloakD, shadow: '#26221c', tex: T(f, 'weave'), texOp: 0.6 });
  folds(f, [[[230, 340], [214, 500], [208, 660]], [[252, 380], [244, 540], [246, 680]]], 1.8, '#26221c');
  f.bone('upperarm_f'); f.part(chain([add(s.SF, [-4, -8]), lerp(s.SF, EF, 0.4), EF], [26, 42, 40]), { fill: mix(tunic, '#000', 0.25), tex: T(f, 'weave') });
  f.bone('forearm_f'); f.part(chain([lerp(s.SF, EF, 0.6), EF, WF], [40, 36, 28]), { fill: mix(tunic, '#000', 0.25), tex: T(f, 'weave') });
  f.bone('hand_f'); { const gF = B.grip(f, add(WF, [0, 8]), EF, 1.6, 22, mix(skin, '#000', 0.1), { shadow: skinS, tex: T(f, 'mottle'), texOp: 0.5 }); wear(f, gF.F, skin, skinS); } // a loose fist at his side
  legs(f, s, { hose: '#4a4238', boots: true, shoe: '#3a2a1c', wraps: '#8a7a5a' });
  garment(f, s, { col: tunic, colD: mix(tunic, '#000', 0.3), hem: 610, belt: '#3a2a1a' });
  // the scrip: a leather satchel on a strap across the body, a scallop shell sewn to its flap
  f.bone('scrip');
  f.part([[232, 436], [292, 440], [296, 500], [288, 512], [236, 508], [228, 496]], { fill: '#5a4030', shadow: '#2e2018', tex: T(f, 'mottle'), texOp: 0.6 });
  f.part([[230, 438], [294, 442], [292, 470], [262, 478], [232, 468]], { fill: '#4a3424', tex: T(f, 'mottle'), inkW: 1.1 });
  f.part([[256, 452], [270, 448], [280, 458], [276, 470], [262, 474], [252, 466]], { fill: '#d8ccb0', shadow: '#9a8a6a', inkW: 1, cast: false });
  for (let i = 0; i < 5; i++) f.line([[266, 472], [254 + i * 6, 452 + Math.abs(i - 2) * 2]], 0.7, '#8a7a5a');
  f.stitches([[234, 500], [290, 504]], '#a8987a', 0.8);
  f.bone('torso'); f.stroke([[350, 286], [320, 340], [288, 400], [262, 440]], 6, '#3a2a1c'); f.line([[350, 288], [264, 438]], 1, '#6a5038', { op: 0.6 }); // the strap
  // the staff: knotted oak, a gourd tied below the head, an iron ferrule
  f.bone('staff');
  f.part(limb(st0, st1, 12, 11, { steps: 10, p: [[0.3, 0.04, 0.2], [0.62, -0.05, 0.25]] }), { fill: '#6a5034', shadow: '#3a2a18', tex: T(f, 'wood'), texOp: 0.6 });
  for (const t of [0.18, 0.44, 0.71]) f.flat(ell(lerp(st0, st1, t), 5, 3, 0.2, 8), '#3a2a18', { op: 0.8 }); // knots
  f.part([add(st1, [-6, -26]), add(st1, [6, -26]), add(st1, [5, 0]), add(st1, [-5, 0])], { fill: '#3a3a3a', inkW: 1, cast: false });
  const gd = add(lerp(st0, st1, 0.12), [16, 10]);
  f.line([lerp(st0, st1, 0.08), add(gd, [-2, -22])], 1.6, '#5a4a30');
  f.part([add(gd, [-6, -22]), add(gd, [6, -22]), add(gd, [8, -10]), add(gd, [16, 6]), add(gd, [12, 24]), add(gd, [0, 30]), add(gd, [-12, 24]), add(gd, [-16, 6]), add(gd, [-8, -10])], { fill: '#b8904a', shadow: '#6a4a22', tex: T(f, 'mottle'), texOp: 0.5 });
  f.part(ell(add(gd, [0, -24]), 4, 3, 0, 8), { fill: '#5a3a1a', inkW: 0.9, cast: false });
  // cloak front over the shoulders, open; the near arm out of it to the staff
  f.bone('torso');
  f.part([[262, 264], [318, 252], [350, 270], [360, 300], [340, 330], [300, 336], [270, 330], [250, 300]], { fill: cloak, shadow: cloakD, tex: T(f, 'weave'), texOp: 0.55 }); // a shoulder cape
  for (let i = 0; i < 7; i++) f.line([[262 + i * 14, 328 + Math.sin(i) * 3], [264 + i * 14, 336 + Math.sin(i * 2) * 3]], 1, cloakD);
  sleeve(f, '_n', s.SN, EN, WN, mix(tunic, '#000', 0.08));
  f.bone('hand_n');
  const gN = B.grip(f, WN, EN, -1.62, 25, skin, { shadow: skinS, tex: T(f, 'mottle'), texOp: 0.5 }); wear(f, gN.F, skin, skinS);
  headOf(f, s, { skin, skinS, H: 98, hA: 0.06, stubble: true, lines: true, hat: '#5a4a38', face: { jaw: 1.1, nose: 1.1, hook: 0.3, mouth: 'flat', squint: 0.6, browDown: 0.05, hairCol: '#5a5048',
    hairBack: [[-0.3, -0.42], [-0.5, -0.1], [-0.52, 0.3], [-0.4, 0.42], [-0.3, 0.2]],
    beard: 'short' } });
  return f;
}

// ------------------------------------------------------------------ 4. the porter: a grain sack on the near shoulder
function porter() {
  const f = new Fig(KB(1704, { grimeY: 700 })), s = S0;
  const skin = '#a87a5a', skinS = '#5e3a2c', tunic = '#6e5a3e', tunicD = '#4a3c2a';
  const EN = [258, 236], WN = [298, 206], EF = [380, 370], WF = [362, 440];
  const SK = [276, 210]; // the sack's middle, on the shoulder behind the neck
  skeleton(f, s, { EN, WN, EF, WF, extra: [['sack', SK, 'torso']] });
  f.bone('upperarm_f'); f.part(chain([add(s.SF, [-4, -8]), lerp(s.SF, EF, 0.4), EF], [28, 44, 42]), { fill: tunicD, tex: T(f, 'weave') });
  f.bone('forearm_f'); f.part(chain([lerp(s.SF, EF, 0.6), EF, WF], [42, 38, 30]), { fill: skin, shadow: skinS, tex: T(f, 'mottle'), texOp: 0.45 }); // sleeve rolled, bare forearm
  f.bone('hand_f'); restHand(f, WF, 1.75, 28, mix(skin, '#000', 0.1), { shadow: skinS, tex: T(f, 'mottle'), texOp: 0.5, sq: 0.7, curls: [0.5, 0.6, 0.6, 0.7] });
  legs(f, s, { hose: '#5a4c3c', shoe: '#2a2018', wraps: '#7a6a4a' });
  garment(f, s, { col: tunic, colD: tunicD, hem: 600, belt: '#2e2218', patches: [{ pts: [[330, 520], [358, 516], [362, 548], [332, 552]], col: '#6a5a3e' }] });
  // the sack: coarse hemp, lumpy with grain, the mouth twisted and tied, a stencilled abbey cross
  f.bone('sack');
  const sk = [[170, 214], [200, 178], [262, 160], [330, 168], [372, 186], [390, 214], [384, 246], [352, 262], [300, 268], [240, 262], [196, 250]];
  f.part(sk, { fill: '#b8a47c', shadow: '#7a6a48', tex: T(f, 'weave'), texOp: 0.7 });
  folds(f, [[[220, 196], [250, 224], [244, 254]], [[300, 176], [312, 214], [300, 262]], [[352, 188], [360, 226]]], 1.6, '#7a6a48');
  f.part([[160, 206], [174, 196], [184, 214], [174, 232], [158, 228]], { fill: '#a8946c', tex: T(f, 'weave'), inkW: 1.1 }); // the tied mouth
  f.stroke([[184, 204], [186, 228]], 3, '#5a4a30');
  f.line([[318, 196], [318, 236]], 3, '#7a2a1a', { op: 0.6 }); f.line([[300, 214], [336, 216]], 3, '#7a2a1a', { op: 0.6 });
  for (let i = 0; i < 10; i++) f.flat(ell([200 + f.r() * 170, 180 + f.r() * 70], 1.4, 1.4, 0, 5), '#e8dcb8', { op: 0.6 }); // chaff
  sleeve(f, '_n', s.SN, EN, WN, tunic, [28, 42, 38, 30]);
  f.bone('hand_n');
  const hN = restHand(f, WN, -0.4, 28, skin, { shadow: skinS, tex: T(f, 'mottle'), texOp: 0.5, sq: 0.74, curl: 0.5, flip: true }); // fingers dug into the sack
  headOf(f, s, { skin, skinS, H: 98, hA: 0.18, stubble: true, cap: '#4a3a2a', face: { jaw: 1.15, nose: 0.9, hook: 0.0, chin: 0.04, mouth: 'grim', squint: 0.65, browDown: 0.08, hairCol: '#2e2218', beard: 'full', beardCol: '#3a2a1c' } });
  return f;
}

// ------------------------------------------------------------------ 5. the old woman: shawl, gown, a crooked stick
function crone() {
  const f = new Fig(KB(1705, { grimeY: 700 })), s = S0;
  const skin = '#c8a088', skinS = '#7a5444', gown = '#5a4a44', gownD = '#3a302c';
  const EN = [302, 392], WN = [368, 420], EF = [370, 360], WF = [346, 410];
  const st0 = [372, 404], st1 = [404, 788];
  skeleton(f, s, { EN, WN, EF, WF, extra: [['stick', WN, 'hand_n']] });
  f.bone('upperarm_f'); f.part(chain([add(s.SF, [-4, -8]), lerp(s.SF, EF, 0.4), EF], [26, 40, 38]), { fill: gownD, tex: T(f, 'weave') });
  f.bone('forearm_f'); f.part(chain([lerp(s.SF, EF, 0.6), EF, WF], [38, 34, 26]), { fill: gownD, tex: T(f, 'weave') });
  f.bone('hand_f'); restHand(f, WF, 2.1, 24, mix(skin, '#000', 0.1), { shadow: skinS, tex: T(f, 'mottle'), sq: 0.7, curls: [0.6, 0.6, 0.6, 0.7] }); // pressed to her chest
  legs(f, s, { hose: '#3a3430', shoe: '#2a221c' });
  garment(f, s, { col: gown, colD: gownD, hem: 762, flare: 14, belt: 'rope', rag: true, mudH: 110, patches: [{ pts: [[250, 640], [286, 634], [290, 676], [254, 682]], col: '#6a5a48' }, { pts: [[336, 560], [360, 558], [362, 590], [338, 592]], col: '#4a3e36' }] });
  f.bone('skirt'); f.part([[264, 446], [286, 452], [306, 448], [328, 454], [348, 450], [352, 530], [358, 610], [350, 646, 1], [334, 638], [316, 652, 1], [298, 640], [278, 650, 1], [262, 636], [256, 560]], { fill: '#7a6e5a', shadow: '#4a4236', tex: T(f, 'weave'), texOp: 0.5 }); // a stained apron, gathered at the waist, its hem worn ragged
  folds(f, [[[284, 456], [280, 540], [284, 640]], [[310, 452], [314, 560], [318, 646]], [[334, 458], [342, 560], [344, 636]]], 1.5, '#4a4236');
  for (const [x, y] of [[290, 540], [320, 600], [300, 470]]) f.flat(ell([x, y], 10, 7, 0.3, 8), '#3a2a1c', { op: 0.35 });
  f.bone('stick');
  f.part(limb(st0, st1, 10, 9, { steps: 10, p: [[0.25, 0.06, 0.2], [0.55, -0.04, 0.3], [0.8, 0.05, 0.2]] }), { fill: '#5a4430', shadow: '#2e2016', tex: T(f, 'wood'), texOp: 0.6 });
  f.part([add(st0, [-14, -6]), add(st0, [8, -12]), add(st0, [12, 2]), add(st0, [-10, 6])], { fill: '#5a4430', tex: T(f, 'wood'), inkW: 1.1 }); // the crook
  sleeve(f, '_n', s.SN, EN, WN, gown, [26, 40, 36, 28]);
  f.bone('hand_n');
  const gN = B.grip(f, WN, EN, -1.45, 23, skin, { shadow: skinS, tex: T(f, 'mottle'), texOp: 0.5 });
  for (const yy of [-0.3, 0.0, 0.3]) f.flat(gN.F(ell([0.3, yy], 0.12, 0.1, 0, 8)), mix(skin, '#fff', 0.35), { op: 0.6 }); // swollen knuckles
  f.line(gN.F([[-0.4, -0.2], [0.1, 0.1]]), 1, '#5a6a8a', { op: 0.5 }); // a vein
  headOf(f, s, { skin, skinS, H: 94, hA: 0.22, lines: true, shawl: '#6a5e50', face: { jaw: 0.9, chin: 0.06, nose: 1.15, hook: 0.45, mouth: 'flat', squint: 0.7, browDown: 0.0, hairCol: '#b8b0a4', browCol: '#a8a090',
    hairBack: [[-0.3, -0.42], [-0.46, -0.2], [-0.48, 0.08], [-0.42, 0.22], [-0.3, 0.16]], hair: [[-0.2, -0.46], [0.1, -0.5], [0.2, -0.44], [0.0, -0.42], [-0.18, -0.38]] } });
  return f;
}

// ------------------------------------------------------------------ 6. the beggar: rags, bare feet, a wooden bowl held out
function beggar() {
  const f = new Fig(KB(1706, { grimeY: 640 })), s = S0;
  const skin = '#b48a72', skinS = '#6a4436', rag = '#6a5a46', ragD = '#463a2c';
  const EN = [332, 380], WN = [404, 382], EF = [372, 352], WF = [350, 404];
  skeleton(f, s, { EN, WN, EF, WF, extra: [['bowl', WN, 'hand_n']] });
  f.bone('upperarm_f'); f.part(chain([add(s.SF, [-4, -8]), lerp(s.SF, EF, 0.4), EF], [24, 38, 36]), { fill: ragD, tex: T(f, 'weave') });
  f.bone('forearm_f'); f.part(K.ragLimb(f, lerp(s.SF, EF, 0.6), WF, 36, 30, { teeth: 4 }), { fill: ragD, tex: T(f, 'weave') });
  f.bone('hand_f'); restHand(f, WF, 2.0, 24, mix(skin, '#000', 0.12), { shadow: skinS, tex: T(f, 'mottle'), sq: 0.7, curls: [0.5, 0.5, 0.6, 0.6] });
  legs(f, s, { hose: mix(skin, '#000', 0.08), feet: 'bare', skin, wraps: '#7a6a50' });
  garment(f, s, { col: rag, colD: ragD, hem: 640, rag: true, belt: 'rope', mudH: 100,
    patches: [{ pts: [[246, 520], [276, 512], [282, 552], [250, 560]], col: '#5a4e3c' }, { pts: [[326, 340], [350, 336], [352, 366], [328, 370]], col: '#7a6a52' }, { pts: [[290, 590], [320, 586], [318, 620], [292, 622]], col: '#4a4034' }] });
  f.bone('torso'); for (let i = 0; i < 4; i++) f.line([[262 + i * 18, 300 + i * 30], [270 + i * 18, 314 + i * 30]], 1.2, '#2a1e14', { op: 0.6 }); // tears
  sleeve(f, '_n', s.SN, EN, WN, mix(rag, '#fff', 0.06), [24, 38, 34, 26]);
  f.bone('forearm_n'); f.part([lp(EN, WN, 0.55, -14), lp(EN, WN, 0.55, 14), lp(EN, WN, 1.0, 12), lp(EN, WN, 1.0, -12)], { fill: skin, shadow: skinS, tex: T(f, 'mottle'), texOp: 0.5, inkW: 1.1 }); // a thin bare wrist
  // the bowl, held out: turned wood, cracked, a copper or two in it
  f.bone('bowl');
  const bc = add(WN, [26, -8]);
  f.part([add(bc, [-32, -4]), add(bc, [32, -4]), add(bc, [26, 12]), add(bc, [12, 20]), add(bc, [-12, 20]), add(bc, [-26, 12])], { fill: '#7a5a38', shadow: '#3a2a18', tex: T(f, 'wood'), texOp: 0.6 });
  f.part(ell(add(bc, [0, -4]), 32, 7, 0, 16), { fill: '#3a2a1a', inkW: 1.2, cast: false });
  f.flat(ell(add(bc, [6, -3]), 5, 2.4, 0, 8), '#a8743a'); f.flat(ell(add(bc, [-8, -4]), 4, 2, 0, 8), '#7a6a5a');
  f.line([add(bc, [10, -2]), add(bc, [14, 8]), add(bc, [12, 18])], 1, '#1a120a');
  f.bone('hand_n');
  restHand(f, WN, 0.1, 26, skin, { shadow: skinS, tex: T(f, 'mottle'), texOp: 0.5, sq: 0.7, curl: 0.6 }); // cupped under the bowl
  headOf(f, s, { skin, skinS, H: 96, hA: 0.3, lines: true, hood: '#4a4034', face: { jaw: 0.85, chin: -0.05, nose: 1.1, hook: 0.1, mouth: 'open', squint: 0.5, browDown: -0.04, hairCol: '#3a3028', beard: 'full', beardCol: '#5a5048' } });
  return f;
}

// ------------------------------------------------------------------ 7. the gravedigger: leather cap, boots, a spade
function digger() {
  const f = new Fig(KB(1707, { grimeY: 560 })), s = S0;
  const skin = '#9a7256', skinS = '#563628', jerkin = '#3e3a34', jerkinD = '#26241f', shirt = '#7a8278';
  const EN = [318, 388], WN = [398, 430], EF = [362, 366], WF = [406, 352];
  const top = [402, 322], blade = [430, 728]; // the spade: T-grip at the top, blade on the clods
  skeleton(f, s, { EN, WN, EF, WF, extra: [['spade', WN, 'hand_n']] });
  // the spade behind the near arm, in front of the body
  f.bone('upperarm_f'); f.part(chain([add(s.SF, [-4, -8]), lerp(s.SF, EF, 0.4), EF], [28, 42, 40]), { fill: mix(shirt, '#000', 0.25), tex: T(f, 'weave') });
  f.bone('forearm_f'); f.part(chain([lerp(s.SF, EF, 0.6), EF, WF], [40, 36, 30]), { fill: mix(shirt, '#000', 0.25), tex: T(f, 'weave') });
  legs(f, s, { hose: '#4a3e32', boots: true, shoe: '#2a2018' });
  garment(f, s, { col: jerkin, colD: jerkinD, hem: 590, belt: '#2a1e14', mudH: 50 });
  f.bone('skirt'); for (let i = 0; i < 8; i++) f.flat(ell([250 + f.r() * 120, 540 + f.r() * 46], 6 + f.r() * 8, 3 + f.r() * 4, f.r(), 8), '#2a1e12', { op: 0.45 }); // grave dirt
  f.bone('spade');
  f.part(limb(top, lerp(top, blade, 0.86), 9, 10, { steps: 8 }), { fill: '#7a5a38', shadow: '#3a2a18', tex: T(f, 'wood'), inkW: 1.2 });
  f.part([add(top, [-18, -6]), add(top, [18, -6]), add(top, [18, 4]), add(top, [-18, 4])].map(q => [q[0], q[1], 1]), { fill: '#6a4a2e', tex: T(f, 'wood'), inkW: 1.2 }); // the T-grip
  const b0 = lerp(top, blade, 0.84);
  f.part([add(b0, [-16, 0]), add(b0, [16, 0]), add(blade, [18, 0]), add(blade, [12, 24]), add(blade, [-12, 26]), add(blade, [-18, 0])], { fill: '#6a6864', light: '#a8a49c', shade: 0.4, tex: T(f, 'mottle'), texOp: 0.5 });
  f.line([add(b0, [-12, 4]), add(blade, [-14, 2])], 1.4, '#c8c4b8', { op: 0.6 }); f.line([add(b0, [0, 2]), add(blade, [0, 10])], 1.2, '#2e2c2a', { op: 0.6 }); // the blade's dished face, its lit edge
  f.flat([add(blade, [-17, 12]), add(blade, [-6, 8]), add(blade, [6, 14]), add(blade, [17, 10]), add(blade, [12, 24]), add(blade, [-12, 26])], '#3a2a1a', { op: 0.8 }); // wet earth on the blade's lip
  f.line([add(blade, [-14, 22]), add(blade, [10, 22])], 1.2, '#a8a49a', { op: 0.6 }); // the worn bright edge
  f.part([[360, 780], [440, 772], [470, 790, 1], [344, 790, 1]], { fill: '#3a2a1a', tex: T(f, 'mottle'), texOp: 0.6, inkW: 1.1 }); // the clods it stands in
  f.bone('hand_f'); const gF = B.grip(f, WF, EF, -1.4, 24, mix(skin, '#000', 0.1), { shadow: skinS, tex: T(f, 'mottle'), texOp: 0.5 }); wear(f, gF.F, skin, skinS);
  f.bone('torso');
  f.part([[296, 262], [336, 262], [350, 290], [320, 300], [300, 290]], { fill: shirt, shadow: mix(shirt, '#000', 0.3), tex: T(f, 'weave'), inkW: 1.1 }); // shirt at the neck
  for (const y of [320, 360, 400]) { f.part(ell([346, y], 3, 3, 0, 6), { fill: '#2e2a26', inkW: 0.8, cast: false }); } // jerkin laces
  f.line([[346, 318], [342, 340], [348, 360], [342, 380], [348, 400]], 1.2, '#2a1e14');
  sleeve(f, '_n', s.SN, EN, WN, shirt, [28, 42, 38, 30]);
  f.bone('hand_n'); const gN = B.grip(f, WN, EN, -1.4, 25, skin, { shadow: skinS, tex: T(f, 'mottle'), texOp: 0.5 }); wear(f, gN.F, skin, skinS);
  headOf(f, s, { skin, skinS, H: 98, hA: 0.2, stubble: true, lines: true, cap: '#3a2c20', face: { jaw: 1.2, nose: 1.2, hook: 0.5, mouth: 'grim', squint: 0.7, browDown: 0.1, hairCol: '#3a3028', moustache: true, beard: 'stubble' } });
  return f;
}

// ------------------------------------------------------------------ 8. the kneeling woman, at prayer by the monument
function kneeler() {
  const f = new Fig(KB(1708, { grimeY: 700 }));
  const skin = '#c89c80', skinS = '#7a5040', gown = '#4e4652', gownD = '#322c36', veil = '#8a8078';
  // a lower body that kneels: knee on the flags ahead, shin back along the ground, the body upright over it
  const s = Object.assign({}, S0, { pel: [300, 592], WB: [302, 572], N: [318, 402], HC: [348, 348], SN: [288, 430], SF: [356, 424],
    HF: [318, 600], HN: [280, 600], KF: [404, 742], KN: [372, 750], AF: [214, 766], AN: [204, 772] });
  const EN = [318, 512], WN = [384, 470], EF = [384, 500], WF = [384, 470];
  skeleton(f, s, { EN, WN, EF, WF });
  f.bone('upperarm_f'); f.part(chain([add(s.SF, [-4, -8]), lerp(s.SF, EF, 0.4), EF], [24, 38, 36]), { fill: gownD, tex: T(f, 'weave') });
  f.bone('forearm_f'); f.part(chain([lerp(s.SF, EF, 0.6), EF, WF], [36, 32, 26]), { fill: gownD, tex: T(f, 'weave') });
  // legs folded under: thigh forward to the knee, shin back along the ground; soles of worn shoes behind
  for (const [sfx, Hp, Kn, A] of [['_f', s.HF, s.KF, s.AF], ['_n', s.HN, s.KN, s.AN]]) {
    f.bone('thigh' + sfx); f.part(limb(Hp, Kn, 50, 40, { steps: 8 }), { fill: gownD, tex: T(f, 'weave') });
    f.bone('shin' + sfx); f.part(limb(Kn, A, 38, 30, { steps: 8 }), { fill: '#3a3430', tex: T(f, 'weave') });
    f.bone('foot' + sfx); f.part([add(A, [-34, -14]), add(A, [6, -18]), add(A, [10, 8]), add(A, [-30, 14])], { fill: '#2a2018', shadow: '#140e0a', tex: T(f, 'mottle'), inkW: 1.2 });
  }
  // the gown over the folded legs: a mound of cloth from the waist to the knee, pooled behind on the flags
  const gpts = [[318, 400], [344, 406], [366, 422], [372, 450], [368, 500], [358, 560], [378, 612], [404, 668], [426, 712], [438, 736], [440, 756], [432, 770, 1], [380, 788, 1], [300, 790, 1], [200, 790, 1], [170, 782, 1], [196, 740], [236, 690], [254, 620], [250, 570], [248, 520], [252, 460], [270, 418], [296, 404]];
  waistSplit(f, () => f.part(gpts, { fill: gown, shadow: gownD, tex: T(f, 'weave'), texOp: 0.55 }), s.WB);
  f.bone('skirt');
  folds(f, [[[268, 600], [240, 700], [200, 770]], [[330, 610], [380, 690], [414, 750]], [[300, 640], [300, 720], [290, 786]], [[340, 600], [396, 660], [424, 716]]], 1.8, gownD);
  f.flat(ell([416, 728], 18, 12, 0.6, 10), mix(gown, '#fff', 0.12), { op: 0.5 }); // the knee pressing through the cloth, catching the light
  mudHem(f, 180, 428, 786, 40);
  patch(f, [[226, 720], [258, 714], [262, 748], [230, 752]], '#5a5060');
  f.bone('torso'); folds(f, [[[270, 450], [262, 520], [266, 560]], [[350, 450], [356, 520]]], 1.6, gownD); ropeBelt(f, [252, 566], [360, 572], 6, { knot: 0.7 });
  // beads hanging from her joined hands
  sleeve(f, '_n', s.SN, EN, WN, gown, [24, 38, 34, 28]);
  f.bone('hand_n');
  prayerHands(f, WN, -1.25, 34, skin, { shadow: skinS, tex: T(f, 'mottle'), texOp: 0.5 });
  for (let i = 0; i < 12; i++) { const q = add(WN, [6 + Math.sin(i * 0.5) * 6, 16 + i * 6]); f.part(ell(q, 2.6, 2.6, 0, 6), { fill: '#4a3a2a', inkW: 0.7, cast: false }); }
  f.line([add(WN, [8, 88]), add(WN, [8, 100])], 2, '#3a3a3a'); f.line([add(WN, [3, 94]), add(WN, [13, 94])], 2, '#3a3a3a'); // a little iron cross
  headOf(f, s, { skin, skinS, H: 94, hA: 0.42, lines: true, shawl: veil, face: { jaw: 0.9, nose: 0.95, hook: 0.1, mouth: 'flat', squint: 0.95, browDown: 0.06, hairCol: '#5a4a3a' } });
  return f;
}

// ------------------------------------------------------------------ 9. the wounded man, on a straw pallet under a blanket
function wounded() {
  const f = new Fig(KB(1709, { grimeY: 600 }));
  const skin = '#bca08c', skinS = '#6a5046', blanket = '#6a5a44', blanketD = '#463a2c';
  const HC = [174, 690], N = [214, 712];
  f.joint('pelvis', [360, 742], null).joint('chest', [262, 722], 'pelvis').joint('head', N, 'chest');
  // the pallet: a sack of straw on the flags, stalks poking out
  f.bone('pelvis');
  f.part([[70, 760], [120, 740], [300, 736], [500, 740], [540, 758], [536, 790, 1], [74, 790, 1]], { fill: '#a89060', shadow: '#6a5a38', tex: T(f, 'weave'), texOp: 0.7 });
  for (let i = 0; i < 40; i++) { const x = 80 + f.r() * 450, y = 744 + f.r() * 40; f.line([[x, y], [x + (f.r() - 0.5) * 30, y - 6 - f.r() * 10]], 0.9, f.r() > 0.5 ? '#d8c088' : '#7a6a40', { op: 0.85 }); }
  // the body under the blanket: legs, a hip, the feet tenting it at the end
  f.part([[240, 730], [300, 706], [380, 704], [450, 714], [500, 704], [520, 716], [524, 744], [500, 756], [300, 760], [240, 756]], { fill: blanket, shadow: blanketD, tex: T(f, 'weave'), texOp: 0.6 });
  folds(f, [[[300, 712], [330, 736], [320, 756]], [[400, 712], [420, 740]], [[470, 714], [486, 742]]], 1.8, blanketD);
  for (const [x, y] of [[360, 740], [440, 730]]) f.flat(ell([x, y], 12, 6, 0.2, 8), '#3a1a10', { op: 0.35 }); // old blood through the wool
  hemWear(f, 250, 520, 756, { h: 18, op: 0.25 });
  f.bone('chest'); // the chest rises and falls: shirt, a bandage wound round it, an arm across it
  f.part([[200, 714], [230, 694], [282, 690], [318, 700], [322, 730], [300, 752], [232, 754], [206, 740]], { fill: '#8a8070', shadow: '#5a5246', tex: T(f, 'weave'), texOp: 0.6 });
  f.part([[240, 700], [276, 696], [282, 748], [246, 752]], { fill: '#d8d0bc', shadow: '#9a927e', tex: T(f, 'weave'), inkW: 1.1 });
  f.flat(ell([262, 724], 9, 12, 0, 10), '#7a1e14', { op: 0.75 }); f.flat(ell([262, 722], 5, 7, 0, 8), '#4a0e0a', { op: 0.8 });
  f.part(chain([[296, 700], [270, 722], [236, 726]], [26, 22, 20]), { fill: '#8a8070', tex: T(f, 'weave') });
  restHand(f, [236, 726], 3.0, 22, skin, { shadow: skinS, tex: T(f, 'mottle'), sq: 0.7, curls: [0.4, 0.4, 0.5, 0.5] });
  f.bone('head');
  f.part(limb(N, add(HC, [10, 14]), 34, 30), SKN(f, skin, { shadow: skinS }));
  const hf = B.head(f, HC, 90, -1.45, { skin, faceShade: 0.8, jawShade: 0.45, faceHatch: false, jaw: 1.0, nose: 1.0, mouth: 'open', squint: 1.0, browDown: 0.08, hairCol: '#3a2e24', blind: true,
    hairBack: [[-0.3, -0.42], [-0.5, -0.1], [-0.5, 0.2], [-0.36, 0.3]] });
  f.part(hf([[-0.44, -0.36], [0.28, -0.52], [0.34, -0.36], [-0.42, -0.2]]), { fill: '#d8d0bc', shadow: '#9a927e', tex: T(f, 'weave'), inkW: 1.1 }); // bandaged brow
  f.flat(hf(ell([0.0, -0.36], 0.08, 0.05, 0, 8)), '#7a1e14', { op: 0.8 });
  f.line(hf([[0.05, -0.06], [0.16, -0.06]]), 1.4, INK); f.line(hf([[0.26, -0.065], [0.31, -0.065]]), 1.2, INK); // eyes shut
  for (let i = 0; i < 20; i++) { const q = hf([[0.0 + f.r() * 0.3, 0.2 + f.r() * 0.3]])[0]; f.flat(ell(q, 0.9, 0.9, 0, 4), '#3a2a20', { op: 0.5 }); }
  // a rolled cloak for a pillow
  f.bone('pelvis'); f.part([[96, 712], [150, 700], [170, 730], [150, 760], [96, 760], [84, 736]], { fill: '#4a4238', shadow: '#2a241e', tex: T(f, 'weave'), inkW: 1.2 });
  return f;
}

const L = (key, name, build) => ({ key, name, tier: 'human', w: W, h: H_, flip: true, build });
module.exports = { heroes: [
  L('sweeper', 'Lay brother with a broom', sweeper), L('novice', 'Novice with the yoke', novice), L('pilgrim', 'Pilgrim', pilgrim),
  L('porter', 'Porter', porter), L('crone', 'Old woman', crone), L('beggar', 'Beggar', beggar), L('digger', 'Gravedigger', digger),
  L('kneeler', 'Kneeling woman', kneeler), L('wounded', 'Wounded man', wounded),
] };
