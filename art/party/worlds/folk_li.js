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
// redrawn 2026-12-23 (worlds/folk_new.js); the two below it were never redrawn: nothing in the yard uses them now
const N = require('./folk_new').heroes;
module.exports = { heroes: [ ...N, L('digger', 'Gravedigger', digger), L('wounded', 'Wounded man', wounded) ] };
