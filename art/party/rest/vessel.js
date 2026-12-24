// The Vessel at rest: knelt back on the heels, the spine as plumb as it stood, both inked hands laid open in the lap. The robe has sunk round the knees and lies on the ground; the scapular runs
// down the lap and over the edge of it, the gilt door on its foot. Head, nimbus, throat, cowl, trunk and girdle are the standing figure's own.
'use strict';
const E = require('../engine'), R = require('./kit_rest'), RA = require('./kit_restA'), V = require('../worlds/kit_vessel'), V2 = require('../worlds/kit_vessel2'), HV = require('../worlds/hero_vessel');
const { INK, GOLD, SKIN, clipDraw, bandedLimb, hand6, STACK, bandCol, rubric, KK } = V, { glow, side, split } = KK, { P, SKL } = HV, { add, sub, mul, lerp, rot, mix, ell, norm, lp, Fig } = E;
const own = () => HV.heroes.find(h => h.key === 'vessel').build();
const DY = 216;

function rest() {
  const f = new Fig(V.K.base(7100, { groundY: 790 })), T = n => n + 7100, wl = V2.dye(P.wool), wlD = V2.dye(mix(P.wool, P.woolD, 0.3)), sc = V2.dye('#7b6d57'), lining = V2.dye('#8b8069'), cd = '#a3936f';
  const X = -10, body = { at: [298, 456], to: [298 + X, 456 + DY], turn: 0 }, H = R.from(f, own, body), nk = H.P([298, 280]), head = { at: [298, 280], to: nk, turn: 21 }, S = (x, y) => [x + X, y + DY];
  const SN = S(238, 302), SF = S(358, 300), EN = [220, 652], EF = [364, 646], WN = [314, 700], WF = [388, 686], aN = 0.5, aF = 0.64;
  const HN = [288, 700], KN = [420, 750], AN = [284, 772], HF = [308, 694], KF = [440, 734], AF = [306, 766];   // under the robe, for the length check (check.js)
  f.joint('pelvis', [288, 690]).joint('torso', S(298, 460), 'pelvis').joint('head', nk, 'torso').joint('nimbus', R.where(head)([298, 212]), 'head').joint('skirt', [288, 690], 'pelvis').joint('hood', S(262, 280), 'torso').joint('badge', S(312, 332), 'torso').joint('cord_tails', S(262, 458), 'pelvis');
  f.joint('upperarm_n', SN, 'torso').joint('upperarm_f', SF, 'torso').joint('forearm_n', EN, 'pelvis').joint('forearm_f', EF, 'pelvis').joint('hand_n', WN, 'forearm_n').joint('hand_f', WF, 'forearm_f').joint('sleeve_n', SN, 'torso').joint('sleeve_f', SF, 'torso');
  f.joint('thigh_n', HN, 'pelvis').joint('shin_n', KN, 'thigh_n').joint('foot_n', AN, 'shin_n').joint('thigh_f', HF, 'pelvis').joint('shin_f', KF, 'thigh_f').joint('foot_f', AF, 'shin_f');
  R.onGround(f, [[204, 266], [266, 458]], 790);
  H.seat(head).put('nimbus', 0); H.seat(body).put('hood', 9);

  // the near foot under the haunch, its instep on the ground and the sole up: the heel beneath the seat, the long hollow of the arch, the ball, five toes laid out flat behind, the great toe farthest
  f.bone('root'); { const look = o => SKL(f, Object.assign({ fill: mix(SKIN, '#5a463e', 0.16), shade: 0.32, maxShade: 6, hatch: false, cast: false }, o)), c = k => mix(SKIN, '#5a463e', k), lt = mix(SKIN, '#fff3d8', 0.4);
    for (const [b, l, w, k] of [[[214, 774], 17, 10.4, 0.3], [[216, 778.4], 14, 8, 0.26], [[218, 781.6], 12.4, 7.6, 0.22], [[220.5, 784], 11, 7.2, 0.18], [[224, 786], 9.6, 7, 0.14]]) { const t = add(b, [-l, l * 0.16]); f.part(E.limb(b, t, w * 0.9, w, { steps: 6, capK: 0.95 }), look({ fill: c(k), inkW: 1.1, inkHeavy: 1.8 })); f.flat(ell(add(t, [0.4, -w * 0.16]), w * 0.36, w * 0.22, 0.1, 8), lt, { op: 0.45 }); f.line([add(t, [4.6, -w * 0.42]), add(t, [5.6, 0]), add(t, [4.8, w * 0.36])], 0.9, INK, { op: 0.5 }); }
    const d = f.part([[212, 774], [216, 767], [226, 763], [238, 764], [252, 763], [266, 756], [280, 744], [300, 738], [300, 791], [262, 791], [238, 790.5], [224, 789], [216, 784], [213, 779]], look({ inkW: 1.4, inkHeavy: 2.6 }));
    clipDraw(f, d, () => { glow(f, [226, 770], 11, 6, '#fff3d8', 0.34); glow(f, [276, 756], 14, 12, '#fff3d8', 0.22); f.flat([[232, 767], [248, 769], [264, 763], [270, 772], [252, 779], [236, 776]], '#6e4c40', { op: 0.32 }); f.stroke([[236, 768], [250, 771], [264, 765]], 2.6, INK, { op: 0.4 }); f.line([[219, 771], [224, 777], [222, 785]], 1, INK, { op: 0.4 }); f.line([[229, 768], [232, 776], [230, 786]], 0.9, INK, { op: 0.3 }); f.flat([[214, 786], [250, 784], [300, 782], [300, 796], [214, 796]], '#3a2420', { op: 0.4 }); glow(f, [292, 770], 26, 30, '#120a08', 0.8); }); }

  // the skirt over the folded legs
  f.bone('skirt');
  const G = [[224, 660], [212, 684], [204, 710], [203, 736], [212, 752], [230, 760], [250, 763], [266, 772], [264, 784], [272, 791], [300, 792], [340, 790], [380, 792], [416, 790], [440, 792], [457, 790], [467, 783], [468, 774], [463, 762], [458, 748], [456, 728], [436, 708], [404, 694], [376, 684], [360, 664]];
  const d = f.part(G, V2.wool(f, wl, { maxShade: 20, inkHeavy: 3.8 })), F = (p, w, q, c = wl) => V2.fold(f, p, w, c, q);
  clipDraw(f, d, () => {
    // the haunch round on the heels; the near thigh from the hip to the knee; the calf folded back under it; the far thigh behind
    V2.plane(f, [[218, 688], [244, 682], [256, 706], [246, 736], [222, 742], [210, 722]], wl, 0.3); V2.plane(f, [[270, 700], [320, 708], [380, 728], [420, 744], [424, 756], [376, 750], [318, 738], [270, 724]], wl, 0.3); V2.plane(f, [[384, 702], [424, 718], [446, 734], [440, 740], [404, 724], [380, 712]], wl, 0.24);
    glow(f, [290, 672], 80, 15, '#120c10', 0.6); f.flat([[336, 700], [384, 712], [424, 732], [448, 752], [444, 762], [420, 746], [380, 728], [334, 712]], wl.dd, { op: 0.4 });
    f.flat([[238, 744], [290, 752], [350, 762], [412, 772], [448, 766], [470, 796], [250, 798]], wl.d, { op: 0.4 }); f.flat([[202, 738], [232, 750], [258, 752], [262, 780], [200, 780]], wl.d, { op: 0.4 });
    f.stroke([[238, 742], [282, 750], [340, 762], [402, 772], [430, 768]], 7, '#120c10', { op: 0.6 });   // where the thigh presses on the calf
    F([[250, 692], [300, 706], [366, 734]], 10, { op: 0.6, grow: 0 }); F([[262, 716], [318, 728], [386, 752]], 9, { op: 0.55, grow: 0 }); F([[380, 698], [416, 712], [440, 728]], 8, { op: 0.55, grow: 0 }); F([[240, 676], [228, 704], [232, 736]], 11, { op: 0.6, grow: 0 }); F([[262, 686], [250, 712], [254, 742]], 10, { op: 0.55, grow: 0 });
    // drawn round the knee, then down and out along the ground
    F([[408, 742], [430, 752], [440, 768]], 10, { op: 0.7, grow: 0 }); F([[428, 758], [438, 772], [450, 786]], 11, { open: 1 }); F([[398, 762], [404, 778], [424, 790]], 11, { open: 1, op: 0.9 }); F([[352, 762], [350, 778], [364, 791]], 12, { open: 1, op: 0.85 }); F([[304, 756], [298, 774], [306, 791]], 12, { open: 1, op: 0.85 });
    V2.crease(f, [[262, 787], [300, 784], [346, 786]], 2.6, 0.6); V2.crease(f, [[372, 787], [408, 783], [440, 787]], 2.6, 0.6); V2.crease(f, [[450, 744], [454, 760], [450, 774]], 2.4, 0.6);
    f.flat(V2.band([[240, 793], [320, 794], [400, 794], [492, 792]], [14, 14, 14, 14]), '#4a3a28', { op: 0.24 });
  });
  f.line([[264, 786], [300, 787], [340, 785], [380, 787], [416, 785], [440, 787], [456, 784]], 1, wl.dd, { op: 0.6, dash: '4 3' });
  // the trunk to the girdle, as it stands
  H.put('torso', 12, 13);

  // the scapular below the girdle: into the lap, over the knees' edge, its foot spread on the ground
  H.put('torso', 15, 17);
  f.bone('skirt'); { const L = [[271, 658], [276, 690], [298, 706], [334, 726], [366, 746], [384, 764], [388, 786]], Rr = [[333, 656], [342, 680], [370, 696], [404, 714], [430, 732], [444, 754], [450, 778]], sh = [...Rr, [...Rr[6], 1], [420, 787], [...L[6], 1], ...L.slice().reverse(), [286, 664], [302, 667], [320, 664]];
    f.flat(sh.slice(1, 14).map(q => [q[0] + 6, q[1] + 5]), '#1a1210', { op: 0.32 }); const ds = V2.open(f, sh, V2.wool(f, sc, { maxShade: 12, cast: false, hi: 0.0001 }), [[L, 2.6], [Rr, 3.4], [[L[6], [420, 787], Rr[6]], 3.6]]);
    clipDraw(f, ds, () => { F([[276, 670], [302, 678], [330, 668]], 6, { op: 0.6, grow: 0, lit: 0 }, sc); V2.plane(f, [[300, 696], [350, 706], [404, 732], [396, 744], [340, 730], [304, 712]], sc, 0.26); glow(f, [304, 690], 40, 9, '#120c10', 0.28); f.flat([[372, 752], [404, 742], [440, 742], [460, 800], [372, 800]], sc.dd, { op: 0.3 });
      F([[300, 680], [324, 708], [372, 734], [394, 748]], 9, { op: 0.7 }, sc); F([[322, 676], [350, 702], [396, 728], [414, 746]], 9, { op: 0.7 }, sc); F([[400, 748], [406, 768], [404, 790]], 10, { open: 1, op: 0.8 }, sc); F([[422, 744], [432, 764], [432, 790]], 9, { open: 1, op: 0.8 }, sc);
      const e1 = L.map((q, i) => add(q, i ? [i > 4 ? 6 : 4, i > 4 ? 0 : -4] : [8, 0])), e2 = Rr.map((q, i) => add(q, i ? [i > 4 ? -6 : -5, i > 4 ? 0 : 3] : [-9, 0])), e3 = [[392, 779], [420, 779], [446, 771]];
      for (const e of [e1, e2, e3]) { f.line(e, 7, mix(sc.c, '#2a2018', 0.55), { op: 0.9 }); f.line(e, 4.4, '#c9bc9c', { dash: '4 4', op: 0.85 }); f.line(e.map(q => add(q, [0, 1.4])), 1, INK, { op: 0.45 }); }
      for (const [e, dx, dy] of [[e1, 5, -3.6], [e2, -5, 3.6], [e3, 0, -5.6]]) f.line(e.map((q, i) => add(q, e === e3 ? [0, dy] : i > 4 ? [Math.sign(dx) * 6, 0] : [dx * 0.6, dy])), 1.3, GOLD, { op: 0.95 });
      const c = [417, 761], A = [[-9, 8], [-9, -3], [-6, -8], [0, -10], [6, -8], [9, -4], [10, 7]].map(q => add(c, q)); f.line(A, 2.8, INK, { op: 0.7 }); f.line(A, 1.6, GOLD, { op: 0.95 }); f.line([add(c, [-11, 9]), add(c, [12, 8])], 1.6, GOLD); }); }
  // the arms: forearms on the thighs, the wide sleeves fallen beside them, the palms up
  const arm = (sfx, E0, W0, a, o) => {
    f.bone('sleeve' + sfx); const li = f.part(o.lin, V2.wool(f, lining, { shade: 0.5, maxShade: 20, inkW: 1.3, inkHeavy: 2 })); clipDraw(f, li, () => glow(f, o.dark, 22, 34, '#0e0808', 0.8));
    f.bone('forearm' + sfx); bandedLimb(f, [lerp(E0, W0, 0.1), W0], [30, 21], 5, [[13, 2], [33, 3], [56, 4]], SKL(f, { maxShade: 8 }), { scriptK: 0.7 });
    if (sfx === '_n') { const r0 = lerp(E0, W0, 0.84), fa = Math.atan2(W0[1] - E0[1], W0[0] - E0[0]), n = rot([0, 1], fa), rc = mix(rubric, '#9a8a78', 0.2); f.part([add(r0, mul(n, -11.5)), add(add(r0, mul(n, -11)), rot([7, 0], fa)), add(add(r0, mul(n, 11)), rot([7, 0], fa)), add(r0, mul(n, 11.5))], { fill: rc, shade: 0.4, inkW: 1.1, inkHeavy: 1.5, cast: false, tex: T('weave'), texOp: 0.4 }); const k = add(r0, mul(n, 10)); f.part([add(k, [-2, 0]), add(k, [-8, 10]), add(k, [-6, 19]), add(k, [-1, 13]), add(k, [3, 3])], { fill: rc, shade: 0.4, inkW: 1, inkHeavy: 1.2, cast: false }); }
    f.bone('hand' + sfx); const h = hand6(f, W0, a, o.L, Object.assign({ view: 'palm', sq: 0.66, curls: [0.24, 0.3, 0.36, 0.44], spread: 0.07, thumb: [-0.95, 0.3] }, o.hand));
    f.bone('sleeve' + sfx); const ds = V2.open(f, o.out, V2.wool(f, o.col, { shade: 0.28, maxShade: 18 }), o.edges); clipDraw(f, ds, () => { for (const [p, w, q] of o.folds) F(p, w, q, o.col); V2.plane(f, o.lit, o.col, 0.26); });
    f.line(o.seam, 1, o.col.dd, { op: 0.6, dash: '4 3' }); return h;
  };
  const palm = (W0, a, L, fl) => RA.handShade(f, W0, a, L, { fl, sq: 0.72, op: 0.62, d: [2, 6] });   // the hand's weight in the wool: its own shape, no edge
  f.bone('skirt'); R.clip(f, G, () => { palm(WF, aF, 72, 1); palm(WN, aN, 80, -1); });
  const st = {}, hf = arm('_f', EF, WF, aF, { L: 70, col: wlD, lin: [[378, 640], [392, 648], [400, 664], [402, 684], [396, 706], [382, 722], [366, 722], [366, 650]], dark: [384, 690], out: [[334, 520], [330, 570], [330, 614], [330, 650], [334, 680], [344, 706], [358, 720], [372, 724, 1], [380, 712], [384, 696], [385, 676], [383, 656], [384, 636], [382, 604], [382, 570], [376, 530], [356, 516]],
    edges: [[[[380, 540], [383, 576], [383, 610], [385, 636], [383, 656]], 4.2], [[[383, 654], [386, 676], [384, 696], [380, 712], [372, 724]], 3], [[[372, 724], [358, 720], [344, 706], [334, 680], [330, 650], [330, 600]], 3.2]], folds: [[[[368, 560], [358, 600], [344, 636]], 12, { op: 0.85 }], [[[344, 566], [340, 610], [342, 656], [354, 700]], 12, { op: 0.85 }], [[[380, 634], [362, 650], [340, 652]], 9, { op: 0.7, grow: 0 }], [[[366, 652], [370, 684], [364, 716]], 12, { open: 1 }]], lit: [[352, 590], [364, 598], [360, 626], [348, 622]], seam: [[379, 658], [381, 676], [379, 694], [375, 710], [369, 718], [356, 713]], hand: { cdir: -1, scarRing: 2 } });
  const hn = arm('_n', EN, WN, aN, { L: 80, col: wl, lin: [[288, 660], [306, 668], [318, 682], [320, 704], [314, 728], [300, 744], [284, 746], [282, 670]], dark: [302, 706], out: [[214, 514], [196, 536], [188, 574], [184, 612], [184, 642], [192, 664], [206, 682], [224, 698], [238, 716], [252, 736], [270, 748], [288, 750, 1], [298, 736], [302, 718], [302, 698], [296, 680], [288, 664], [268, 650], [254, 632], [250, 604], [254, 560], [246, 520]],
    edges: [[[[253, 566], [250, 604], [254, 632], [268, 650], [289, 665]], 3.2], [[[288, 663], [297, 680], [303, 698], [302, 718], [298, 736], [288, 750]], 3], [[[288, 750], [270, 748], [252, 736], [238, 716], [224, 698], [206, 682], [192, 664]], 4.4], [[[194, 666], [184, 642], [184, 612], [188, 574]], 3.2]],
    folds: [[[[238, 566], [222, 604], [200, 638]], 13, { op: 0.85 }], [[[208, 566], [200, 606], [194, 640]], 9, { op: 0.6 }], [[[252, 622], [232, 640], [204, 646]], 11, { op: 0.75, grow: 0 }], [[[262, 648], [240, 662], [214, 668]], 9, { op: 0.7, grow: 0 }], [[[226, 660], [246, 692], [262, 734]], 13, { open: 1, op: 0.9 }], [[[254, 662], [274, 692], [280, 740]], 14, { open: 1 }], [[[280, 670], [292, 698], [292, 738]], 9, { open: 1, op: 0.8 }]], lit: [[206, 572], [224, 580], [218, 608], [202, 622], [194, 602]], seam: [[291, 670], [297, 698], [296, 718], [292, 733], [285, 743], [271, 742], [256, 731]], hand: { flip: true, cdir: 1 } });
  // cowl, throat and head over the shoulders
  H.put('torso', 19); H.seat(head).put('head', 20); { const hh = E.frame([304, 216], -0.05, 96); f.bone('head'); R.lid(f, R.where(head), hh, [[0.056, -0.056], [0.11, -0.094], [0.172, -0.06], [0.112, -0.034]], 0.56, mix(SKIN, '#5a3a30', 0.3), 1.5); f.flat(hh(ell([0.294, -0.074], 0.024, 0.014, 0.2, 8)).map(R.where(head)), mix(SKIN, '#5a3a30', 0.42)); } H.seat(body).put('torso', 21, 22).put('badge', 23);
  Object.assign(st, { fire: hn.fire, frost: hn.frost, lightning: hn.lightning, water: lerp(EF, WF, 0.9) });
  const size = { fire: 5.4, frost: 5.4, lightning: 5.6, water: 4.6, toxin: 5 }, par = { fire: 'hand_n', frost: 'hand_n', lightning: 'hand_n', water: 'forearm_f', toxin: 'forearm_f' };
  for (const k of Object.keys(size)) if (st[k]) { const a = k === 'fire' ? -Math.PI / 2 : aN + Math.PI / 2; f.joint('stack_' + k, st[k], par[k]); f.bone('stack_' + k); if (k !== 'fire') { const e = ell(st[k], size[k] * 1.4, size[k] * 1.1, a, 18); f.line(e.concat([e[0]]), 0.8, GOLD, { op: 0.75 }); } STACK[k](f, st[k], size[k], a); }
  f.joint('stack_void', R.where(head)([285, 266]), 'head'); H.seat(head).put('stack_void', 33);
  return f;
}
const path = p => () => require('../worlds/hero_paths_B').heroes.find(h => h.key === 'vessel_' + p).build();
const hero = (k, name, build) => ({ key: 'vessel__' + k, name, w: 600, h: 820, build, standing: path(k) });
module.exports = { heroes: [{ key: 'vessel', name: 'The Vessel, resting', w: 600, h: 820, build: rest, standing: own }] };   // the paths: hero('hearth', 'The Hearth, resting', <builder>), ...
