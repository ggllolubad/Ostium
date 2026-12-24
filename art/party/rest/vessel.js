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
// ---------------------------------------------------------------- the paths. The same body, knelt the same way under other cloth
// foot, shins and thighs under the gown: the base's own, in the path's cloth
function knelt(f, wl) {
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
}
const jointsP = (f, J) => { f.joint('pelvis', [288, 690]).joint('torso', J.T, 'pelvis').joint('head', J.NK, 'torso').joint('nimbus', J.NB, 'head').joint('skirt', [288, 690], 'pelvis'); for (const x of ['_f', '_n']) { const X = x[1].toUpperCase(); f.joint('thigh' + x, J['H' + X], 'pelvis').joint('shin' + x, J['K' + X], 'thigh' + x).joint('foot' + x, J['A' + X], 'shin' + x).joint('upperarm' + x, J['S' + X], 'torso').joint('forearm' + x, J['E' + X], 'upperarm' + x).joint('hand' + x, J['W' + X], 'forearm' + x); } };
const LEGS = { HN: [288, 700], KN: [420, 750], AN: [284, 772], HF: [308, 694], KF: [440, 734], AF: [306, 766] };
const SEALS = { fire: 5.4, frost: 5.4, lightning: 5.6, water: 4.6, toxin: 5 };
const seals = (f, st, par) => { for (const k of Object.keys(st)) { f.joint('stack_' + k, st[k], par[k]); f.bone('stack_' + k); if (k !== 'fire') { const e = ell(st[k], SEALS[k] * 1.4, SEALS[k] * 1.1, 0.5, 18); f.line(e.concat([e[0]]), 0.8, GOLD, { op: 0.75 }); } STACK[k](f, st[k], SEALS[k], k === 'fire' ? -Math.PI / 2 : 1); } };
const lookDown = (f, head) => { const hh = E.frame([304, 216], -0.05, 96); f.bone('head'); R.lid(f, R.where(head), hh, [[0.056, -0.056], [0.11, -0.094], [0.172, -0.06], [0.112, -0.034]], 0.56, mix(SKIN, '#5a3a30', 0.3), 1.5); };
// a woven border: dark band, pale lozenges, along a free edge
const orphrey = (f, q, w, c = '#4a4038', l = '#c9bc9c') => { f.line(q, w + 2.4, INK); f.line(q, w, l); f.line(q, w * 0.62, c, { dash: `${w * 0.9} ${w * 0.55}` }); };

// THE HEARTH: knelt, one arm raised with the mantle's edge in the hand: a tent of cloth, open to the warmth, with room for somebody under it
function hearth() {
  const f = new Fig(V.K.base(7304, { groundY: 790 })), wl = V2.dye('#d2c9b2'), br = V2.dye('#54483d'), oat = V2.dye('#b6aa8e'), body = { at: [298, 456], to: [276, 672], turn: 0 }, H = RA.from(f, path('hearth'), body), nk = H.P([298, 280]), head = { at: [298, 280], to: nk, turn: 17 };
  const J = Object.assign({ T: [276, 676], NK: nk, NB: R.where(head)([298, 212]), SN: H.P([238, 302]), SF: H.P([358, 300]), EN: [214, 646], WN: [316, 706], EF: [392, 588], WF: [452, 520] }, LEGS); jointsP(f, J); f.joint('mantle', J.WF, 'hand_f').joint('badge', H.P([312, 332]), 'torso');
  R.onGround(f, [[120, 262], [266, 458], [470, 520]], 790);
  H.seat(head).put('nimbus', 0); H.seat(body);
  // the lining of the raised side, from the shoulder to the hand and from there to the ground
  f.bone('mantle'); const tent = [[330, 512], [380, 520], [426, 516], [456, 508], [470, 516], [478, 560], [488, 620], [500, 690], [514, 760], [518, 784], [506, 790], [470, 788], [430, 791], [390, 789], [350, 786], [330, 700]], dt = f.part(tent, V2.wool(f, oat, { maxShade: 22, inkHeavy: 4 }));
  clipDraw(f, dt, () => { f.flat([[330, 520], [380, 530], [400, 600], [404, 700], [410, 792], [330, 792]], oat.dd, { op: 0.4 }); for (const [p, w] of [[[[452, 524], [424, 600], [404, 700], [396, 786]], 15], [[[456, 526], [444, 610], [436, 700], [432, 788]], 15], [[[460, 526], [464, 620], [468, 710], [472, 786]], 14], [[[440, 520], [400, 548], [360, 552]], 10]]) V2.fold(f, p, w, oat, { open: 1 }); });
  orphrey(f, [[470, 520], [480, 566], [490, 624], [502, 692], [514, 760], [516, 782]], 8);
  knelt(f, wl); H.seat(body).put('torso', 12, 13, 15);
  // the offerings pinned to the lining, and the stole's two ends in the lap
  for (const [a, to, b] of [[[387, 497], [440, 622], 'M433 616L436 606L447 606L451 616L449 638L434 638Z'], [[400, 606], [470, 690], 'M456 688L465 676L473 674L482 684L484 690L477 703L463 703Z']]) { f.bone('mantle'); H.seat({ at: a, to, turn: 0 }); R.clip(f, b, () => H.put('mantle', a[0] > 300 ? 27 : 29)); } H.seat(body);
  f.bone('skirt'); for (const q of [[[300, 676], [322, 692], [352, 706], [386, 724], [402, 744]], [[328, 672], [352, 686], [386, 702], [416, 720], [430, 742]]]) { f.line(q.map(v => add(v, [2, 5])), 11, '#1a1210', { op: 0.35 }); orphrey(f, q, 9, '#6a5c4a', '#cdbf9e'); const e = q[4]; for (const x of [-4, -1.5, 1, 3.5]) f.line([add(e, [x, 0]), add(e, [x + 1.4, 9])], 1.2, '#5a4c3c'); }
  // the raised forearm in its tight cuff, the hand closed on the mantle's edge
  f.bone('upperarm_f'); { const d = f.part([[334, 508], [366, 510], [392, 544], [414, 582], [402, 606], [378, 604], [352, 572], [334, 546]], V2.wool(f, br, { maxShade: 16 })); clipDraw(f, d, () => { V2.fold(f, [[352, 520], [372, 558], [396, 594]], 11, br); V2.fold(f, [[340, 530], [360, 570], [384, 600]], 9, br); }); }
  f.bone('forearm_f'); bandedLimb(f, [lerp(J.EF, J.WF, 0.05), J.WF], [28, 20], 5, [[13, 2], [33, 3], [56, 4]], SKL(f, { maxShade: 8 }), { scriptK: 0.7 });
  { const a = [398, 581], d = norm(sub(J.WF, J.EF)), n = [-d[1], d[0]]; f.part([add(a, mul(n, -19)), add(add(a, mul(d, 22)), mul(n, -17)), add(add(a, mul(d, 24)), mul(n, 17)), add(a, mul(n, 19))], V2.wool(f, wl, { maxShade: 6, inkW: 1.3, inkHeavy: 2.2 })); }
  // the mantle over the back and the near shoulder, down to the ground and out on it
  f.bone('mantle'); const ml = [[262, 508], [232, 514], [208, 536], [192, 580], [180, 640], [164, 700], [142, 752], [114, 780], [122, 790], [180, 791], [232, 790], [262, 789], [270, 776], [262, 740], [262, 704], [272, 676], [284, 640], [286, 590], [284, 540]], dm = f.part(ml, V2.wool(f, br, { maxShade: 24, inkHeavy: 4.2 }));
  clipDraw(f, dm, () => { V2.plane(f, [[214, 550], [240, 540], [246, 620], [226, 690], [204, 640]], br, 0.3); for (const [p, w, q] of [[[[226, 534], [204, 610], [184, 690], [150, 778]], 14], [[[244, 540], [230, 640], [212, 710], [196, 786]], 15], [[[262, 560], [254, 650], [240, 720], [234, 786]], 14], [[[276, 580], [270, 650], [256, 700]], 10]]) V2.fold(f, p, w, br, Object.assign({ open: 1 }, q)); f.flat([[110, 776], [270, 774], [270, 796], [110, 796]], '#2a1e16', { op: 0.4 }); });
  orphrey(f, [[283, 546], [285, 592], [282, 640], [271, 676], [262, 704], [262, 740], [268, 776]], 8);
  // the far front of it, from the throat out over the raised arm to the hand
  { const d = f.part([[318, 500], [350, 502], [384, 520], [420, 520], [450, 508], [462, 516], [456, 530], [424, 546], [388, 552], [352, 546], [326, 548]], V2.wool(f, br, { maxShade: 14, inkHeavy: 3.4 })); clipDraw(f, d, () => { V2.fold(f, [[332, 512], [380, 536], [440, 524]], 10, br); V2.fold(f, [[330, 530], [380, 546], [430, 536]], 7, br); }); orphrey(f, [[328, 548], [354, 546], [390, 551], [424, 545], [454, 530]], 6); }
  H.seat(head).put('head', 19, 20); lookDown(f, head); H.put('head', 34); H.seat(body).put('torso', 33);
  // the hand closed on the hem
  f.bone('hand_f'); const hF = hand6(f, add(J.WF, [-4, 4]), -0.5, 62, { flip: true, view: 'back', cdir: 1, curls: [0.95, 1.0, 1.05, 1.1], spread: 0.03, thumb: [-1.05, 0.7], sq: 0.9 });
  // the near hand comes out from under it and lies on the thigh
  f.bone('forearm_n'); bandedLimb(f, [[262, 684], J.WN], [30, 21], 5, [[13, 2], [33, 3], [56, 4]], SKL(f, { maxShade: 8 }), { scriptK: 0.7 }); f.part([[268, 668], [284, 672], [292, 684], [286, 702], [272, 706], [262, 690]], V2.wool(f, V2.dye('#2a221c'), { inkW: 1.2 })); f.part([[246, 660], [266, 664], [282, 672], [284, 682], [277, 702], [262, 704], [246, 690]], V2.wool(f, br, { maxShade: 8, inkW: 1.4, inkHeavy: 2.6 })); orphrey(f, [[281, 671], [285, 682], [278, 703]], 4.5);
  f.bone('skirt'); RA.handShade(f, J.WN, 0.42, 74, { sq: 0.7, op: 0.6 }); f.bone('hand_n'); const hN = hand6(f, J.WN, 0.42, 76, { view: 'back', cdir: 1, curls: [0.14, 0.18, 0.24, 0.34], spread: 0.07, thumb: [-0.6, 0.3], sq: 0.74 });
  seals(f, { fire: hN.fire, frost: hN.frost, lightning: hN.lightning, water: lerp(J.EF, J.WF, 0.72) }, { fire: 'hand_n', frost: 'hand_n', lightning: 'hand_n', water: 'forearm_f' });
  return f;
}
// THE WHOLE: knelt upright, not on the heels. The beam lies on the ground; one pan is held up by its chains, the open palm under it feels the weight
const chainOf = (f, a, b) => { const n = Math.max(3, Math.round(E.len(sub(b, a)) / 5)); f.line([a, b], 3.2, INK, { straight: true }); f.line([a, b], 1.7, '#8a6e34', { straight: true }); f.line([a, b], 1.7, '#d8b868', { straight: true, dash: '2 3' }); };
const panOf = (f, c, w, stones) => { f.part([[c[0] - w, c[1], 1], [c[0] - w * 0.6, c[1] + w * 0.34], [c[0], c[1] + w * 0.44], [c[0] + w * 0.6, c[1] + w * 0.34], [c[0] + w, c[1], 1], [c[0], c[1] + w * 0.12]], { fill: '#a07a38', shade: 0.45, inkW: 1.4, inkHeavy: 2.4, cast: false }); f.part(ell(c, w, w * 0.2, 0, 20), { fill: '#6e5424', shade: 0.4, inkW: 1.3, cast: false }); stones.forEach((q, i) => { const p = [c[0] + (i - 1) * w * 0.5, c[1] - 2 + (i % 2)]; f.part(ell(p, 6.4, 4.8, 0, 12), { fill: q, shade: 0.4, inkW: 1.1, cast: false, hatch: false }); f.flat(ell(add(p, [-2, -1.6]), 1.8, 1.1, 0, 6), '#fff6e0', { op: 0.8 }); }); f.line(ell(c, w, w * 0.2, 0, 20).slice(1, 10), 1.6, '#d8b868', { op: 0.9 }); };
function whole() {
  const f = new Fig(V.K.base(7306, { groundY: 790 })), wl = V2.dye('#cfc6ae'), br = V2.dye('#7c705e'), body = { at: [298, 456], to: [244, 624], turn: 0 }, H = RA.from(f, path('whole'), body), nk = H.P([298, 280]), head = { at: [298, 280], to: nk, turn: 19 };
  const J = { T: [244, 628], NK: nk, NB: R.where(head)([298, 212]), SN: H.P([238, 302]), SF: H.P([358, 300]), EN: [200, 606], WN: [306, 630], EF: [366, 580], WF: [364, 516], HN: [232, 644], KN: [262, 780], AN: [134, 776], HF: [256, 642], KF: [292, 776], AF: [160, 772] };
  jointsP(f, J); f.joint('pan', J.WF, 'hand_f').joint('beam', [420, 780], null).joint('badge', H.P([312, 332]), 'torso');
  R.onGround(f, [[100, 178], [172, 340], [352, 520]], 790);
  // the beam on the ground, its other pan beside it
  f.bone('beam'); { const a = [326, 776], b = [522, 768]; f.part(E.limb(a, b, 11, 10, { steps: 6 }), { fill: '#565a66', shade: 0.45, inkW: 1.5, inkHeavy: 2.8 }); f.line([lp(a, b, 0.04, -3), lp(a, b, 0.96, -3)], 1.2, '#a8aebc', { op: 0.7 }); f.part(ell(b, 8, 8, 0, 12), { fill: '#a07a38', shade: 0.45, inkW: 1.4 }); for (const e of [[462, 781], [474, 786], [486, 781]]) { chainOf(f, b, [510, 784]); chainOf(f, [510, 784], e); } panOf(f, [456, 782], 26, ['#3a5a86', '#8a8f9c', '#5a4a6e']); }
  RA.soleFoot(f, [126, 776], SKIN, { k: 1.05, shadow: '#6a4a40' });
  H.seat(head).put('nimbus', 0); H.seat(body);
  // the tunic under the mantle, let down to the ground round the knees and back over the shins
  f.bone('skirt'); { const g = [[196, 700], [184, 742], [164, 760], [158, 776], [168, 789], [220, 791], [280, 790], [324, 791], [342, 786], [340, 772], [330, 740], [326, 700]], d = f.part(g, V2.wool(f, wl, { maxShade: 18, inkHeavy: 3.8 })); clipDraw(f, d, () => { f.flat([[160, 700], [340, 700], [340, 744], [260, 756], [170, 750]], wl.dd, { op: 0.4 }); for (const [p, w] of [[[[222, 740], [206, 766], [186, 786]], 12], [[[252, 742], [246, 768], [236, 789]], 12], [[[286, 742], [288, 768], [282, 789]], 12], [[[314, 738], [322, 764], [328, 786]], 11]]) V2.fold(f, p, w, wl, { open: 1 }); }); orphrey(f, [[164, 786], [220, 788], [280, 787], [326, 788], [340, 783]], 6); }
  H.lay('skirt', 17, [1, 0, 0, 0.75, 244 - 298, 624 - 456 * 0.75]); H.seat(body);
  H.put('torso', 12, 13, 14, 15, 18, 19, 20); H.seat(head).put('head', 21); lookDown(f, head); H.put('head', 25); H.seat(body).put('torso', 22, 24).put('badge', 23);
  // far arm: out from under the mantle, the ring of the pan's chains hung on the bent fingers
  H.limb('upperarm_f', 10, [358, 300], [370, 438], J.SF, J.EF); H.limb('upperarm_f', 30, [358, 300], [370, 438], J.SF, J.EF);
  f.bone('forearm_f'); bandedLimb(f, [lerp(J.EF, J.WF, 0.05), J.WF], [28, 20], 5, [[13, 2], [33, 3], [56, 4]], SKL(f, { maxShade: 8 }), { scriptK: 0.7 }); f.part([[346, 566], [366, 556], [386, 562], [392, 584], [380, 600], [356, 600], [344, 586]], V2.wool(f, wl, { maxShade: 8, inkHeavy: 3 })); V2.fold(f, [[352, 574], [368, 580], [384, 574]], 7, wl);
  const ring = [403, 510], pc = [376, 611]; f.bone('pan'); for (const x of [-30, 0, 30]) chainOf(f, ring, [pc[0] + x, pc[1] + (x ? 0 : 5)]);
  f.bone('hand_f'); const hF = hand6(f, add(J.WF, [-2, 2]), -0.42, 62, { view: 'back', flip: true, cdir: 1, curls: [0.8, 0.9, 1.0, 1.1], spread: 0.03, thumb: [-0.7, 0.5], sq: 0.86 });
  // near arm: the sleeve, the banded wrist, the open palm
  H.limb('upperarm_n', 27, [238, 302], [226, 440], J.SN, J.EN); f.bone('forearm_n'); bandedLimb(f, [lerp(J.EN, J.WN, 0.05), J.WN], [31, 21], 5, [[13, 2], [33, 3], [56, 4]], SKL(f, { maxShade: 8 }), { scriptK: 0.7 }); { const d = norm(sub(J.WN, J.EN)), n = [-d[1], d[0]], q = (t, v) => add(add(J.EN, mul(d, t)), mul(n, v)); f.part([q(-14, -8), q(-6, -22), q(20, -24), q(44, -17), q(46, 17), q(20, 25), q(-4, 22), q(-16, 8)], V2.wool(f, wl, { maxShade: 10, inkHeavy: 3 })); V2.fold(f, [q(4, -14), q(14, 2), q(36, 10)], 8, wl); }
  f.bone('hand_n'); const hN = hand6(f, J.WN, -0.06, 78, { view: 'palm', flip: true, cdir: -1, curls: [0.2, 0.24, 0.3, 0.36], spread: 0.08, thumb: [-0.9, 0.3], sq: 0.62 });
  f.bone('pan'); RA.soft(f, ell([366, 625], 24, 5, 0, 14), 0.5, 2.2); panOf(f, pc, 31, ['#9a3a28', '#c8a040', '#4a7a4a']);
  seals(f, { water: lerp(J.EF, J.WF, 0.8), lightning: hN.lightning }, { water: 'forearm_f', lightning: 'hand_n' });
  return f;
}
// THE MOUTH: cross-legged, the roll let out over the knees and on along the ground; one finger follows the line that is sung next
function mouth() {
  const f = new Fig(V.K.base(7305, { groundY: 790 })), wl = V2.dye('#d2c9b2'), dl = V2.dye('#bdb294'), parch = V2.dye('#d8c9a4'), body = { at: [298, 456], to: [234, 706], turn: 0 }, H = RA.from(f, path('mouth'), body), nk = H.P([298, 280]), head = { at: [298, 280], to: nk, turn: 23 };
  const J = { T: [234, 710], NK: nk, NB: R.where(head)([298, 212]), SN: H.P([238, 302]), SF: H.P([358, 300]), EN: [186, 688], WN: [288, 716], EF: [342, 662], WF: [374, 698], HN: [222, 742], KN: [352, 752], AN: [236, 776], HF: [250, 738], KF: [384, 736], AF: [262, 772] };
  jointsP(f, J); f.joint('scroll', [300, 730], 'pelvis').joint('badge', H.P([318, 318]), 'torso');
  R.onGround(f, [[128, 408], [400, 520]], 790);
  H.seat(head).put('nimbus', 0); H.seat(body).put('torso', 1);
  // the alb over two crossed legs, the knees wide, the hem run out on the ground over the feet
  const zig = (q, w = 11) => { const C = RA.along(q, 6); f.line(q, w + 2.6, INK); f.line(q, w, '#4a4038'); f.line(C.map((v, k) => add(v.p, mul([-v.d[1], v.d[0]], (k % 2 ? 1 : -1) * w * 0.26))), 1.7, '#d8ccac', { straight: true }); };
  f.bone('skirt'); { const g = [[172, 700], [226, 694], [292, 700], [342, 706], [386, 716], [412, 734], [420, 756], [410, 776], [396, 788], [340, 791], [270, 790], [200, 791], [150, 790], [132, 780], [138, 758], [154, 730]], d = f.part(g, V2.wool(f, wl, { maxShade: 18, inkHeavy: 4 }));
    clipDraw(f, d, () => { V2.plane(f, [[230, 706], [320, 712], [390, 728], [404, 746], [330, 742], [240, 730]], wl, 0.3); f.flat([[150, 752], [250, 752], [340, 762], [416, 762], [410, 796], [130, 796]], wl.dd, { op: 0.34 }); for (const [p, w, q] of [[[[250, 712], [310, 724], [380, 740]], 11, { grow: 0 }], [[[210, 724], [184, 752], [156, 782]], 13, { open: 1 }], [[[236, 734], [222, 762], [206, 788]], 13, { open: 1 }], [[[278, 744], [274, 768], [262, 789]], 12, { open: 1 }], [[[330, 748], [330, 770], [322, 789]], 12, { open: 1 }], [[[380, 744], [388, 766], [384, 786]], 11, { open: 1 }]]) V2.fold(f, p, w, wl, q); }); }
  // the dalmatic to the lap, over both thighs, its woven clavi running down it
  H.put('torso', 12, 13, 14, 16);
  f.bone('skirt'); { const g = [[176, 704], [232, 700], [290, 702], [334, 710], [364, 724], [370, 742], [358, 756], [322, 758], [276, 754], [226, 760], [182, 758], [164, 744], [164, 722]], d = f.part(g, V2.wool(f, dl, { maxShade: 14, inkHeavy: 3.6 })); clipDraw(f, d, () => { V2.plane(f, [[220, 706], [310, 712], [350, 726], [300, 732], [226, 726]], dl, 0.3); for (const [p, w] of [[[[210, 708], [198, 732], [190, 756]], 11], [[[300, 710], [312, 732], [308, 756]], 10], [[[338, 716], [350, 734], [346, 754]], 9]]) V2.fold(f, p, w, dl); }); zig([[214, 702], [204, 728], [202, 752]], 9); zig([[268, 702], [288, 722], [296, 748]], 9); zig([[168, 748], [226, 753], [278, 748], [324, 752], [360, 749]], 9); }
  H.seat(body).put('torso', 18); H.seat(head).put('head', 19); lookDown(f, head); H.seat(body).put('torso', 20).put('badge', 21).put('torso', 22);
  // the roll: down the breast as in the fight, then over the lap and out along the ground, its lines and gilt initials slanting away; the rod at its end
  f.bone('torso'); R.clip(f, 'M200 440H330V704H200Z', () => H.put('torso', 31));
  f.bone('scroll'); { const mid = [[250, 696], [268, 712], [306, 722], [352, 730], [392, 746], [416, 768], [450, 779], [496, 781]], hw = [15, 17, 18, 18, 17, 14, 10, 9], S = R.spline(mid, 6), W = i => { const t = i / (S.length - 1) * (hw.length - 1), k = Math.min(hw.length - 2, Math.floor(t)); return hw[k] + (hw[k + 1] - hw[k]) * (t - k); };
    const sk = [0.45, 1], e1 = S.map((q, i) => add(q, mul([sk[0] * 0.6, -1], W(i) * 0.9))), e2 = S.map((q, i) => add(q, mul([sk[0] * 0.6, -1], -W(i) * 0.9))), poly = [...e1, ...e2.slice().reverse()]; RA.soft(f, poly.map(q => add(q, [3, 6])), 0.45, 3); const d = f.part(poly, V2.wool(f, parch, { maxShade: 8, inkHeavy: 3, tex: 'mottle7305', texOp: 0.4, cast: false }));
    clipDraw(f, d, () => { const at = (i, v) => add(S[i], mul([sk[0] * 0.6, -1], W(i) * v)), ink6 = ['#9a2a1e', '#3a5a86', '#b08a2a', '#4a7a4a', '#5a4a6e']; for (let i = 4; i < S.length - 3; i += 1) { const pn = Math.floor(i / 8), w8 = i % 8; if (w8 < 2) { if (!w8) { const q = [at(i, 0.62), at(i + 2, 0.62), at(i + 2, -0.5), at(i, -0.5)]; f.flat(q.map(v => [...v, 1]), '#c8a24a', { op: 0.85 }); f.line([at(i + 1, 0.42), at(i + 0, 0.05), at(i + 1, -0.3)], 2.4, ink6[pn % 5]); } continue; } for (const v of [0.6, 0.3, 0, -0.3, -0.6]) if (f.r() < 0.86) f.line([at(i, v), lerp(at(i, v), at(i + 1, v), 0.7)], 1.1, '#4a3626', { op: 0.75, straight: true }); }
      f.flat([[386, 740], [420, 764], [430, 790], [400, 790], [380, 756]], '#2a1c10', { op: 0.25 }); });
    const t = [500, 780]; f.part(E.limb(add(t, [-3, -14]), add(t, [3, 9]), 17, 17, { steps: 4 }), V2.wool(f, parch, { inkW: 1.4, inkHeavy: 2.4 })); for (const q of [add(t, [-5, -21]), add(t, [4, 13])]) f.part(ell(q, 5, 4.6, 0, 10), { fill: '#7a4a2a', shade: 0.4, inkW: 1.2, cast: false }); f.line([add(t, [-7, -8]), add(t, [0, -12]), add(t, [6, -6])], 1, '#6a5436'); }
  // arms in the wide sleeves: the near hand's first finger on the line, the far one keeps the roll from sliding
  const sl = (x, E0, W0, L, o) => { f.bone('sleeve' + x); f.part(o.lin, V2.wool(f, V2.dye('#5a5040'), { shade: 0.5, inkW: 1.2 })); f.bone('forearm' + x); bandedLimb(f, [lerp(E0, W0, 0.1), W0], [30, 21], 5, [[13, 2], [33, 3], [56, 4]], SKL(f, { maxShade: 8 }), { scriptK: 0.7 }); f.bone('skirt'); RA.handShade(f, W0, o.a, L, { sq: 0.7, op: 0.5, fl: o.fl }); f.bone('hand' + x); const h = hand6(f, W0, o.a, L, Object.assign({ view: 'back', cdir: 1, sq: 0.74, spread: 0.06, thumb: [-0.6, 0.3] }, o.hand)); f.bone('sleeve' + x); const d = f.part(o.out, V2.wool(f, wl, { shade: 0.28, maxShade: 18, inkHeavy: 4 })); clipDraw(f, d, () => { for (const [p, w, q] of o.folds) V2.fold(f, p, w, wl, q); }); zig(o.hem, 8); return h; };
  sl('_f', J.EF, J.WF, 60, { a: 0.92, fl: -1, lin: [[356, 640], [376, 652], [388, 680], [384, 706], [366, 712], [352, 690]], out: [[270, 548], [296, 546], [314, 566], [328, 606], [348, 636], [372, 652], [368, 676], [360, 700], [346, 712], [328, 700], [306, 668], [288, 620]], hem: [[372, 654], [368, 678], [360, 700], [347, 711]], folds: [[[[300, 570], [312, 620], [340, 660]], 11], [[[290, 590], [306, 650], [336, 694]], 11]], hand: { flip: true, curls: [0.16, 0.2, 0.26, 0.34] } });
  const hN = sl('_n', J.EN, J.WN, 74, { a: 0.22, lin: [[262, 668], [284, 684], [294, 708], [288, 738], [272, 748], [256, 716]], out: [[188, 544], [166, 556], [152, 600], [146, 650], [150, 690], [170, 716], [200, 734], [232, 750], [262, 758], [280, 746], [284, 722], [282, 698], [270, 676], [240, 664], [216, 640], [212, 600], [214, 560]], hem: [[272, 678], [283, 698], [285, 722], [280, 744], [264, 757]], folds: [[[[196, 580], [180, 630], [160, 670]], 12], [[[212, 640], [196, 668], [168, 680]], 10, { grow: 0 }], [[[206, 690], [230, 716], [256, 746]], 12, { open: 1 }], [[[240, 676], [262, 700], [270, 744]], 12, { open: 1 }]], hand: { curls: [0.06, 0.75, 0.95, 1.1], thumb: [-0.45, 0.5] } });
  seals(f, { fire: hN.fire, lightning: hN.lightning, water: lerp(J.EF, J.WF, 0.9) }, { fire: 'hand_n', lightning: 'hand_n', water: 'forearm_f' });
  return f;
}
module.exports = { heroes: [{ key: 'vessel', name: 'The Vessel, resting', w: 600, h: 820, build: rest, standing: own }, hero('hearth', 'The Hearth, resting', hearth), hero('mouth', 'The Mouth, resting', mouth), hero('whole', 'The Whole, resting', whole)] };
