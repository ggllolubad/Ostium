// The Vessel at rest: knelt back on the heels, the spine as plumb as it stood, both inked hands laid open in the lap. The robe has sunk round the knees and lies on the ground; the scapular runs
// down the lap and over the edge of it, the gilt door on its foot. Head, nimbus, throat, cowl, trunk and girdle are the standing figure's own.
'use strict';
const E = require('../engine'), R = require('./kit_rest'), V = require('../worlds/kit_vessel'), V2 = require('../worlds/kit_vessel2'), HV = require('../worlds/hero_vessel');
const { INK, GOLD, SKIN, clipDraw, bandedLimb, hand6, STACK, bandCol, rubric, KK } = V, { glow, side, split } = KK, { P, SKL } = HV, { add, sub, mul, lerp, rot, mix, ell, norm, lp, Fig } = E;
const own = () => HV.heroes.find(h => h.key === 'vessel').build();
const DY = 216;

function rest() {
  const f = new Fig(V.K.base(7100, { groundY: 790 })), T = n => n + 7100, wl = V2.dye(P.wool), wlD = V2.dye(mix(P.wool, P.woolD, 0.3)), sc = V2.dye('#7b6d57'), lining = V2.dye('#8b8069'), cd = '#a3936f';
  const X = -10, body = { at: [298, 456], to: [298 + X, 456 + DY], turn: 0 }, H = R.from(f, own, body), nk = H.P([298, 280]), head = { at: [298, 280], to: nk, turn: 9 }, S = (x, y) => [x + X, y + DY];
  const SN = S(238, 302), SF = S(358, 300), EN = S(226, 440), EF = S(370, 438), WN = [312, 716], WF = [414, 692], aN = 0.42, aF = 0.3;
  f.joint('pelvis', [288, 690]).joint('torso', S(298, 460), 'pelvis').joint('head', nk, 'torso').joint('nimbus', R.where(head)([298, 212]), 'head').joint('skirt', [288, 690], 'pelvis').joint('hood', S(262, 280), 'torso').joint('badge', S(312, 332), 'torso').joint('cord_tails', S(262, 458), 'pelvis');
  f.joint('upperarm_n', SN, 'torso').joint('upperarm_f', SF, 'torso').joint('forearm_n', EN, 'pelvis').joint('forearm_f', EF, 'pelvis').joint('hand_n', WN, 'forearm_n').joint('hand_f', WF, 'forearm_f').joint('sleeve_n', SN, 'torso').joint('sleeve_f', SF, 'torso');
  R.onGround(f, 132, 494, 790, 8);
  H.seat(head).put('nimbus', 0); H.seat(body).put('hood', 9);

  // the near foot under them, sole up, its toes on the ground
  f.bone('root'); { const ft = [[206, 752], [182, 752], [160, 758], [144, 768], [134, 780], [136, 789], [150, 791], [176, 786], [206, 790]], look = o => SKL(f, Object.assign({ fill: mix(SKIN, '#5a463e', 0.14), shade: 0.3, maxShade: 9, hatch: false }, o)), d = f.part(ft, look()); clipDraw(f, d, () => { glow(f, [200, 772], 24, 30, '#120a08', 0.8); f.line([[196, 766], [172, 768], [152, 776]], 1.2, INK, { op: 0.5 }); glow(f, [164, 764], 16, 6, '#fff3d8', 0.4); }); for (const [x, y, r] of [[139, 784, 6.4], [147, 788, 5], [155, 789, 4.4]]) f.part(ell([x, y], r, r * 0.8, 0.2, 9), look({ inkW: 1.1, inkHeavy: 1.8, cast: false })); }

  // the skirt over the folded legs
  f.bone('skirt');
  const G = [[222, 664], [206, 692], [190, 716], [178, 742], [172, 766], [168, 784, 1], [184, 789], [204, 784], [226, 793], [252, 786], [282, 794], [314, 787], [346, 794], [376, 788], [406, 794], [436, 786], [462, 791], [486, 788, 1], [494, 780], [484, 766], [476, 744], [462, 724], [436, 708], [404, 698], [376, 686], [360, 664]];
  const d = f.part(G, V2.wool(f, wl, { maxShade: 22, inkHeavy: 3.8 })), F = (p, w, q, c = wl) => V2.fold(f, p, w, c, q);
  clipDraw(f, d, () => {
    // masses: the near thigh running down to its knee, the far one behind it, the trough between, the haunch sunk on the heels
    V2.plane(f, [[262, 700], [310, 704], [364, 724], [398, 748], [388, 762], [346, 752], [296, 736], [262, 722]], wl, 0.3); V2.plane(f, [[380, 700], [426, 712], [456, 732], [448, 742], [412, 728], [380, 714]], wl, 0.24);
    glow(f, [288, 676], 80, 16, '#120c10', 0.6); f.flat([[330, 706], [380, 722], [424, 746], [436, 772], [420, 776], [400, 750], [362, 728], [326, 716]], wl.dd, { op: 0.42 });
    f.flat([[392, 770], [410, 752], [436, 764], [470, 752], [492, 778], [480, 796], [388, 796]], wl.d, { op: 0.35 }); f.flat([[224, 744], [290, 750], [350, 768], [390, 772], [386, 798], [200, 798]], wl.d, { op: 0.34 });
    // pulled from the hip along each thigh to the knee
    F([[250, 700], [300, 716], [352, 744]], 11, { op: 0.6, grow: 0 }); F([[270, 690], [322, 706], [378, 736]], 9, { op: 0.55, grow: 0 }); F([[372, 696], [414, 712], [452, 736]], 9, { op: 0.55, grow: 0 });
    // falling from the thigh and the knee, and lying out on the ground
    F([[396, 750], [392, 768], [380, 790]], 13, { open: 1 }); F([[372, 748], [360, 768], [344, 792]], 15, { open: 1 }); F([[334, 738], [318, 764], [298, 792]], 17, { open: 1 }); F([[292, 728], [272, 758], [248, 790]], 17, { open: 1 }); F([[250, 712], [230, 748], [208, 786]], 17, { open: 1 }); F([[222, 696], [202, 736], [186, 786]], 13, { open: 1, op: 0.9 });
    F([[458, 736], [468, 758], [466, 788]], 12, { open: 1 }); F([[436, 746], [436, 766], [426, 790]], 13, { open: 1 }); F([[410, 748], [414, 768], [404, 792]], 9, { open: 1, op: 0.8 });
    V2.crease(f, [[402, 740], [408, 752], [400, 764]], 2.8); V2.crease(f, [[178, 776], [196, 772], [214, 778]], 2.4, 0.7); V2.crease(f, [[256, 780], [276, 784], [294, 778]], 2.4, 0.7); V2.crease(f, [[476, 772], [464, 778], [450, 776]], 2.4, 0.7);
    f.flat(V2.band([[160, 792], [260, 794], [360, 794], [500, 790]], [18, 18, 18, 18]), '#4a3a28', { op: 0.22 });
  });
  f.line([[176, 781], [204, 777], [226, 786], [252, 779], [282, 787], [314, 780], [346, 787], [376, 781], [406, 787], [436, 779], [462, 784], [484, 781]], 1, wl.dd, { op: 0.6, dash: '4 3' });
  // the trunk to the girdle, as it stands
  H.put('torso', 12, 13);

  // the scapular below the girdle: into the lap, over the knees' edge, its foot spread on the ground
  H.put('torso', 15, 17);
  f.bone('skirt'); { const L = [[271, 658], [276, 690], [296, 716], [330, 738], [360, 754], [374, 770], [376, 788]], Rr = [[333, 656], [340, 686], [366, 704], [402, 722], [426, 740], [438, 760], [444, 780]], sh = [...Rr, [...Rr[6], 1], [414, 788], [...L[6], 1], ...L.slice().reverse(), [286, 664], [302, 667], [320, 664]];
    f.flat(sh.slice(1, 14).map(q => [q[0] + 6, q[1] + 5]), '#1a1210', { op: 0.32 }); const ds = V2.open(f, sh, V2.wool(f, sc, { maxShade: 12, cast: false, hi: 0.0001 }), [[L, 2.6], [Rr, 3.4], [[L[6], [414, 788], Rr[6]], 3.6]]);
    clipDraw(f, ds, () => { F([[276, 670], [302, 678], [330, 668]], 6, { op: 0.6, grow: 0, lit: 0 }, sc); V2.plane(f, [[300, 696], [350, 706], [404, 732], [396, 744], [340, 730], [304, 712]], sc, 0.26); glow(f, [304, 690], 40, 9, '#120c10', 0.28); f.flat([[366, 758], [398, 748], [436, 748], [452, 800], [366, 800]], sc.dd, { op: 0.3 });
      F([[300, 680], [324, 708], [372, 734], [394, 748]], 9, { op: 0.7 }, sc); F([[322, 676], [350, 702], [396, 728], [414, 746]], 9, { op: 0.7 }, sc); F([[392, 752], [396, 770], [394, 790]], 10, { open: 1, op: 0.8 }, sc); F([[416, 750], [424, 768], [424, 790]], 9, { open: 1, op: 0.8 }, sc);
      const e1 = L.map((q, i) => add(q, i ? [i > 4 ? 6 : 4, i > 4 ? 0 : -4] : [8, 0])), e2 = Rr.map((q, i) => add(q, i ? [i > 4 ? -6 : -5, i > 4 ? 0 : 3] : [-9, 0])), e3 = [[380, 780], [412, 780], [440, 773]];
      for (const e of [e1, e2, e3]) { f.line(e, 7, mix(sc.c, '#2a2018', 0.55), { op: 0.9 }); f.line(e, 4.4, '#c9bc9c', { dash: '4 4', op: 0.85 }); f.line(e.map(q => add(q, [0, 1.4])), 1, INK, { op: 0.45 }); }
      for (const [e, dx, dy] of [[e1, 5, -3.6], [e2, -5, 3.6], [e3, 0, -5.6]]) f.line(e.map((q, i) => add(q, e === e3 ? [0, dy] : i > 4 ? [Math.sign(dx) * 6, 0] : [dx * 0.6, dy])), 1.3, GOLD, { op: 0.95 });
      const c = [408, 764], A = [[-9, 8], [-9, -3], [-6, -8], [0, -10], [6, -8], [9, -4], [10, 7]].map(q => add(c, q)); f.line(A, 2.8, INK, { op: 0.7 }); f.line(A, 1.6, GOLD, { op: 0.95 }); f.line([add(c, [-11, 9]), add(c, [12, 8])], 1.6, GOLD); }); }
  // the girdle's tails, slid down over the near thigh
  f.bone('cord_tails'); for (const p of [[[258, 686], [250, 706], [256, 732], [250, 758], [258, 780]], [[262, 686], [268, 710], [276, 738], [274, 766], [288, 786]]]) { R.rope(f, p, 4.6, cd, { cast: true }); const t = p[4]; f.part([add(t, [-4, -5]), add(t, [4, -5]), add(t, [4.4, 5]), add(t, [-4.4, 5])], { fill: mix(cd, '#6e4a26', 0.35), shade: 0.4, inkW: 1.1, inkHeavy: 1.6, cast: false, hatch: false, grime: false }); for (let j = -2; j <= 2; j++) f.line([add(t, [j * 1.6, 5]), add(t, [j * 2.8, 11 + (j % 2) * 2])], 1.3, mix(cd, '#2c2126', 0.5)); }

  // the arms: forearms on the thighs, the wide sleeves fallen beside them, the palms up
  const arm = (sfx, E0, W0, a, o) => {
    f.bone('sleeve' + sfx); const li = f.part(o.lin, V2.wool(f, lining, { shade: 0.5, maxShade: 20, inkW: 1.3, inkHeavy: 2 })); clipDraw(f, li, () => glow(f, o.dark, 22, 34, '#0e0808', 0.8));
    f.bone('forearm' + sfx); bandedLimb(f, [lerp(E0, W0, 0.1), W0], [30, 21], 5, [[13, 2], [33, 3], [56, 4]], SKL(f, { maxShade: 8 }), { scriptK: 0.7 });
    if (sfx === '_n') { const r0 = lerp(E0, W0, 0.84), fa = Math.atan2(W0[1] - E0[1], W0[0] - E0[0]), n = rot([0, 1], fa), rc = mix(rubric, '#9a8a78', 0.2); f.part([add(r0, mul(n, -11.5)), add(add(r0, mul(n, -11)), rot([7, 0], fa)), add(add(r0, mul(n, 11)), rot([7, 0], fa)), add(r0, mul(n, 11.5))], { fill: rc, shade: 0.4, inkW: 1.1, inkHeavy: 1.5, cast: false, tex: T('weave'), texOp: 0.4 }); const k = add(r0, mul(n, 10)); f.part([add(k, [-2, 0]), add(k, [-8, 10]), add(k, [-6, 19]), add(k, [-1, 13]), add(k, [3, 3])], { fill: rc, shade: 0.4, inkW: 1, inkHeavy: 1.2, cast: false }); }
    f.bone('hand' + sfx); const h = hand6(f, W0, a, o.L, Object.assign({ view: 'palm', sq: 0.66, curls: [0.24, 0.3, 0.36, 0.44], spread: 0.07, thumb: [-0.95, 0.3] }, o.hand));
    f.bone('sleeve' + sfx); const ds = V2.open(f, o.out, V2.wool(f, o.col, { shade: 0.28, maxShade: 18 }), o.edges); clipDraw(f, ds, () => { for (const [p, w, q] of o.folds) F(p, w, q, o.col); V2.plane(f, o.lit, o.col, 0.26); });
    f.line(o.seam, 1, o.col.dd, { op: 0.6, dash: '4 3' }); return h;
  };
  const st = {}, hf = arm('_f', EF, WF, aF, { L: 78, col: wlD, lin: [[372, 676], [398, 672], [408, 684], [408, 704], [394, 716], [374, 712]], dark: [394, 694], out: [[334, 520], [330, 570], [332, 620], [336, 664], [344, 704], [364, 716], [384, 724, 1], [393, 706], [398, 690], [396, 672], [387, 650], [382, 616], [384, 574], [376, 530], [356, 516]],
    edges: [[[[380, 540], [384, 576], [382, 616], [387, 650], [397, 674]], 4.2], [[[397, 673], [399, 690], [393, 706], [384, 724], [364, 716], [344, 704]], 4], [[[344, 704], [336, 664], [332, 620], [331, 572]], 2.8]], folds: [[[[368, 560], [360, 604], [350, 644]], 12, { op: 0.85 }], [[[344, 566], [344, 610], [350, 664], [354, 708]], 12, { open: 1, op: 0.85 }], [[[366, 640], [376, 676], [370, 716]], 13, { open: 1 }], [[[382, 636], [364, 648], [346, 646]], 9, { op: 0.6, grow: 0 }], [[[386, 660], [391, 684], [386, 712]], 8, { open: 1, op: 0.8 }]], lit: [[352, 600], [364, 606], [362, 634], [350, 630]], seam: [[393, 676], [394, 690], [387, 705], [381, 716], [364, 711]], hand: { cdir: -1, scarRing: 2 } });
  const hn = arm('_n', EN, WN, aN, { L: 82, col: wl, lin: [[266, 686], [294, 690], [304, 704], [302, 728], [290, 746], [270, 740]], dark: [290, 716], out: [[214, 514], [196, 536], [188, 574], [184, 616], [184, 650], [188, 690], [192, 726], [190, 764], [198, 792, 1], [222, 785], [246, 790], [268, 784, 1], [276, 760], [286, 736], [294, 712], [292, 694], [270, 668], [256, 640], [250, 606], [254, 560], [246, 520]],
    edges: [[[[253, 566], [250, 606], [256, 640], [270, 668], [293, 695]], 3.4], [[[292, 693], [295, 712], [286, 736], [276, 760], [268, 785]], 3.2], [[[268, 784], [246, 790], [222, 785], [198, 792]], 4.4], [[[198, 792], [190, 764], [192, 726], [188, 690], [184, 650], [184, 616], [188, 574]], 3]],
    folds: [[[[238, 566], [224, 606], [204, 648]], 13, { op: 0.85 }], [[[208, 566], [200, 610], [196, 650]], 9, { op: 0.6 }], [[[248, 620], [232, 640], [210, 652]], 10, { op: 0.7, grow: 0 }], [[[208, 652], [206, 690], [204, 740], [206, 788]], 14, { open: 1 }], [[[230, 652], [230, 700], [226, 744], [224, 786]], 15, { open: 1 }], [[[252, 672], [256, 710], [250, 750], [244, 788]], 15, { open: 1 }], [[[276, 690], [276, 716], [268, 748], [262, 782]], 11, { open: 1, op: 0.85 }]], lit: [[206, 572], [224, 580], [218, 610], [202, 626], [194, 604]], seam: [[287, 697], [289, 712], [280, 735], [270, 758], [263, 778], [246, 784], [222, 779], [203, 785]], hand: { flip: true, cdir: 1 } });
  // cowl, throat and head over the shoulders
  H.put('torso', 19); H.seat(head).put('head', 20); H.seat(body).put('torso', 21, 22).put('badge', 23);
  Object.assign(st, { fire: hn.fire, frost: hn.frost, lightning: hn.lightning, water: lerp(EF, WF, 0.82), toxin: lerp(EF, WF, 0.6) });
  const size = { fire: 5.4, frost: 5.4, lightning: 5.6, water: 4.6, toxin: 5 }, par = { fire: 'hand_n', frost: 'hand_n', lightning: 'hand_n', water: 'forearm_f', toxin: 'forearm_f' };
  for (const k of Object.keys(size)) if (st[k]) { const a = k === 'fire' ? -Math.PI / 2 : aN + Math.PI / 2; f.joint('stack_' + k, st[k], par[k]); f.bone('stack_' + k); if (k !== 'fire') { const e = ell(st[k], size[k] * 1.4, size[k] * 1.1, a, 18); f.line(e.concat([e[0]]), 0.8, GOLD, { op: 0.75 }); } STACK[k](f, st[k], size[k], a); }
  f.joint('stack_void', R.where(head)([285, 266]), 'head'); H.seat(head).put('stack_void', 33);
  return f;
}
module.exports = { heroes: [{ key: 'vessel', name: 'The Vessel, resting', w: 600, h: 820, build: rest }] };
