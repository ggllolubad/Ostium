// World XIII, the Ash Pardoner, redrawn (2026-12-23). "A pinch of saint's ash, sealed in lead, for every sin. He has sold her many times over."
// He comes at you bent at the hips and looking up, one hand already out with the pinch in it: whatever you did, he has the thing for it. The wares
// hang over his customer's head: a pole with a crosspiece, lead flasks and sealed pardons on cords of every length, each hanging plumb. The ash has been at
// his fingers for nine hundred years, and has gone through his cheek.
// Sides: faces right, his right side to us. Near = right arm, palm up. Far = left arm, on the pole, which stands on the floor in front of him on the far side.
// Weight over the bent near leg; the far heel is up. Behind to front: hat at his back, far leg, far arm, pole, hand; near leg, coat, trunk, tray, head, near arm.
// Bones, parents as before; amulet_1 .. amulet_7 (children of the pole) are the wares, so they hang when the pole swings.
'use strict';
const K = require('./kit_pyreB');
const { B, Y, Q, T, VH, G, W3, F2, F3, E, INK, pal, clip, split, side, rnd, form, fo } = K;
const { add, sub, mul, lerp, rot, mix, lp, ell, frame, norm } = E;
const GY = 970;
function ashPardoner() {
  const f = K.fig(1329, GY), FL = K.FLof(f), wl = T.wool, wf = T.woolF, sk = T.skin;
  const PV = [196, 664], TO = [206, 632], N = [292, 484], HC = [350, 424], H = 100, HA = -0.1;
  const SN = [244, 518], EN = [272, 650], WN = [368, 646], SF = [304, 512], EF = [378, 584], WF = [444, 496];
  const HN = [212, 676], KN = [294, 806], AN = [282, 926], HF = [180, 668], KF = [180, 812], AF = [112, 914];
  const P0 = [516, GY - 2], P1 = [420, 96], pa = Math.atan2(P1[1] - P0[1], P1[0] - P0[0]), at = y => lerp(P0, P1, (P0[1] - y) / (P0[1] - P1[1]));
  f.joint('pelvis', PV).joint('torso', TO, 'pelvis').joint('head', N, 'torso').joint('upperarm_n', SN, 'torso').joint('forearm_n', EN, 'upperarm_n').joint('hand_n', WN, 'forearm_n').joint('upperarm_f', SF, 'torso').joint('forearm_f', EF, 'upperarm_f').joint('hand_f', WF, 'forearm_f');
  f.joint('thigh_n', HN, 'pelvis').joint('shin_n', KN, 'thigh_n').joint('foot_n', AN, 'shin_n').joint('thigh_f', HF, 'pelvis').joint('shin_f', KF, 'thigh_f').joint('foot_f', AF, 'shin_f').joint('pole', at(482), 'hand_f').joint('tray', [316, 560], 'torso').joint('skirt', TO, 'pelvis').joint('hat', [226, 500], 'torso');

  f.bone('root'); Y.floor(f, [246, GY - 3], 200, 11, { drifts: 3, bits: 10 });

  // ================= the pilgrim's hat, slung down his back: brim nearly edge on, crown out behind
  f.bone('hat'); { const c = [146, 574], F = frame(c, 1.12, 1), ft = pal('#54463f', { d: '#30282a', dd: '#171317', l: '#84725f' });
    form(f, F([[-58, 4], [-44, 34], [-12, 50], [22, 46], [44, 28], [54, 2]]), B.CL(f, ft, { inkHeavy: 4 }), () => { FL(F([[-60, 0], [60, 0], [54, 20], [-56, 22]]), ft.dd, 0.55); FL(F([[-40, 34], [-10, 44], [24, 40], [10, 28], [-26, 26]]), ft.l, 0.35); fo(f, F([[-10, 46], [-6, 26], [-16, 6]]), 8, ft); });
    form(f, F([[-92, -4], [-66, -20], [-20, -25], [34, -22], [82, -6], [86, 6], [44, 15], [-10, 17], [-66, 14], [-94, 4]]), B.CL(f, ft, { inkHeavy: 4 }), () => { FL(F([[-92, 0], [-40, 5], [40, 4], [90, 0], [80, 20], [-80, 20]]), ft.d, 0.7); f.line(F([[-88, 2], [-50, 11], [0, 13], [50, 10], [84, 3]]), 1.4, ft.l, { op: 0.7 }); for (const v of [[[-70, -14], [-62, -2], [-66, 12]], [[52, -16], [48, -2], [54, 12]]]) fo(f, F(v), 7, ft); });
    const s = F([[-24, 30]])[0]; form(f, B.wob(f, ell(s, 8, 9, 0.5, 9), 1), { fill: T.lead.c, shadow: T.lead.d, light: T.lead.l, shade: 0.4, inkW: 1.3, inkHeavy: 2.4, hatch: false }, () => { for (const x of [-4, 0, 4]) f.line([add(s, [x * 0.3, 7]), add(s, [x, -7])], 1.1, T.lead.dd); }); }
  f.bone('torso'); K.cord(f, [[232, 500], [204, 512], [178, 540]], 2.6);

  // ================= legs: grey hose and strips of sacking, worn-out shoes; the far heel off the floor
  const leg = (H_, K_, A, sfx, near) => { const c = near ? pal('#56514f', { d: '#333036', dd: '#19171c', l: '#837a74' }) : pal('#3d393b', { d: '#252328', dd: '#121115', l: '#5e5757' });
    f.bone('foot' + sfx); K.shoe(f, near ? A[0] : A[0] + 16, near ? GY - 3 : GY - 3, near ? 1.02 : 0.98, near ? T.hide : T.hideF, near ? {} : { lift: 0.5 });
    K.wrapLeg(f, H_, K_, A, near ? [84, 56, 34] : [76, 50, 31], c, near ? T.sack : T.sackF, sfx, { n: 5, t0: 0.3 }); };
  leg(HF, KF, AF, '_f', false);

  // ================= the pole and its wares, and the far arm that holds it up
  F3.sleeve(f, SF, EF, lerp(EF, WF, 0.7), [66, 62, 54, 48, 42], wf, ['upperarm_f', 'forearm_f'], { full: 0.8 });
  f.bone('forearm_f'); B.flesh(f, W3.rib([lerp(EF, WF, 0.5), lerp(EF, WF, 0.8), lerp(EF, WF, 1.12)], [15, 13, 11.5], 6), T.skinF, () => {});
  K.cuff(f, W3.rib([lerp(EF, WF, 0.5), lerp(EF, WF, 0.74)], [23, 25], 5), wf);
  f.bone('pole');
  { const cy = 176, c = at(cy), ca = -0.07, X = u => add(c, rot([u, 0], ca)), ends = [-134, 138];
    const hang = [[-122, 58, 'a', 19, 0], [-92, 118, 'r', 20, 1], [-60, 40, 'a', 16, 1], [-34, 82, 'a', 20, 2], [32, 60, 'r', 17, 0], [64, 122, 'a', 21, 0], [96, 44, 'a', 17, 2], [120, 88, 'r', 22, 1]];
    hang.forEach(([u, l, k, s, m], i) => { const p = X(u); f.joint('amulet_' + (i + 1), p, 'pole'); f.bone('amulet_' + (i + 1)); const e = add(p, [rnd(f, -2, 2), l]); K.cord(f, [p, lerp(p, e, 0.5), e], 1.9, i % 3 ? '#77664e' : '#5b4c40'); if (k === 'a') { if (i % 2) B.knot(f, lerp(p, e, 0.6), 2.6, '#77664e', 0); K.amp(f, add(e, [0, -s * 0.4]), s, { mark: m, a: rnd(f, -0.05, 0.05), w: 0.9 + 0.2 * f.r() }); } else K.roll(f, e, s * 2.5, s, rnd(f, -0.05, 0.05), { p: i % 2 ? T.parch : pal('#94836a', { d: '#544739', dd: '#28201d', l: '#c6b48c' }) }); });
    f.bone('pole');
    K.rod(f, [P0, at(700), at(400), P1], [8.6, 8.8, 7.8, 7.2], T.ash, { n: 40, after: R => { FL(R.band(0, 0.09, 1.2, -1.2), '#17131a', 0.8); FL(R.band(0.09, 0.2, 1.2, -1.2), '#241d20', 0.45); f.flat(R.band(0.53, 0.6, 1.2, -1.2), T.ash.dd, { op: 0.35 }); } });
    { const q = at(GY - 34), n = [Math.cos(pa), Math.sin(pa)], m = [-n[1], n[0]]; form(f, [add(q, mul(m, -11)), add(q, mul(m, 11)), add(add(q, mul(n, -30)), mul(m, 7)), add(q, mul(n, -34)), add(add(q, mul(n, -30)), mul(m, -7))].map(z => [...z, 1]), { fill: T.iron.c, shadow: T.iron.dd, light: T.iron.l, shade: 0.4, maxShade: 6, inkW: 1.6, inkHeavy: 3, hatch: false }); }
    K.rod(f, [X(ends[0]), X(-40), X(50), X(ends[1])], [6.4, 7, 7, 5.6], T.ash, { n: 26, after: R => { for (const [u] of hang) { const t = (u - ends[0]) / (ends[1] - ends[0]); FL(R.band(t - 0.014, t + 0.014, 1.2, -1.2, 3), T.ash.dd, 0.7); } } });
    for (const [u] of hang) { const p = X(u); f.line([add(p, [-1, -7]), add(p, [2.6, 0]), add(p, [0, 8])], 4.4, INK); f.line([add(p, [-1, -7]), add(p, [2.6, 0]), add(p, [0, 8])], 2, '#8a775a'); }
    Y.creep(f, [X(ends[1] - 22), X(ends[1] - 6), add(X(ends[1]), [2, 4])], 17, 5, {});
    for (const [a, b] of [[[-13, -12], [12, 12]], [[12, -13], [-12, 11]], [[-14, -6], [12, 17]], [[13, -7], [-13, 16]]]) B.F2.rope(f, [add(c, a), add(c, [0, 1]), add(c, b)], 4.6, '#8d7a5c');
    // its head: a lead saint in a pointed frame, worn smooth
    { const h = add(P1, [-1, -4]), F = frame(h, pa + Math.PI / 2, 1); form(f, F([[-9, 14, 1], [-13, -2], [-13, -22], [0, -46, 1], [13, -22], [13, -2], [9, 14, 1]]), { fill: T.lead.c, shadow: T.lead.d, light: T.lead.l, shade: 0.4, maxShade: 7, inkW: 1.7, inkHeavy: 3.2, hatch: false }, () => { FL(F([[-8, 6], [-8, -18], [0, -34], [8, -18], [8, 6]]), T.lead.dd, 0.8); FL(F([[-4, 7], [-5, -6], [-2, -12], [-3, -20], [0, -25], [3, -20], [2, -12], [5, -6], [4, 7]]), T.lead.l, 0.9); f.line(F([[3, 6], [4, -6], [1.6, -12]]), 1.4, T.lead.h); }); } }
  f.bone('hand_f'); { const C = at(482); F2.grip(f, C, pa, WF, 40, B.SK(f, T.skinF, { inkW: 1.5 }), { tone: T.skinF, wrist: 11, bar: () => { const R = W3.rib([add(C, rot([-26, 0], pa)), add(C, rot([26, 0], pa))], [8.2, 8], 4); f.flat(R.band(0, 1, 1, -1, 4), T.ash.c); f.flat(R.band(0, 1, -0.1, 1, 4), T.ash.d, { op: 0.6 }); for (const v of [1, -1]) f.line(R.edge(0, 1, v, 4), 1.9, INK); for (const v of [-0.5, 0.1, 0.5]) f.stroke(R.edge(0.05, 0.95, v, 4), 1.4, T.ash.dd, { op: 0.6 }); } }); }

  leg(HN, KN, AN, '_n', true);

  // ================= the coat's skirts: a long grey coat, cut for a fatter man, drawn over the bent knee, dragging behind
  f.bone('skirt');
  { const hm = B.hem(f, [[352, 838], [318, 858], [262, 852], [206, 868], [150, 862], [104, 874]], 17, [-0.05, 1]), g = [[268, 634], [220, 640], [160, 636], [140, 690], [124, 760], ...hm.slice().reverse(), [350, 806], [336, 764], [306, 706]];
    form(f, g, B.CL(f, wl, { inkHeavy: 4.4, maxShade: 14 }), () => {
      FL([[80, 900], [120, 780], [140, 680], [160, 630], [196, 634], [180, 720], [160, 800], [156, 900]], wl.dd, 0.55); FL([[156, 900], [160, 800], [180, 720], [200, 640], [226, 640], [214, 740], [206, 900]], wl.d, 0.6); FL([[250, 690], [290, 722], [324, 776], [330, 806], [300, 800], [268, 750]], wl.l, 0.42); FL([[226, 660], [246, 670], [250, 780], [240, 860], [222, 860], [228, 760]], wl.l, 0.22);
      for (const [l, w] of [[[[176, 646], [156, 750], [134, 868]], 15], [[[196, 650], [184, 760], [176, 864]], 16], [[[218, 650], [216, 760], [216, 862]], 15], [[[270, 800], [268, 830], [262, 856]], 13], [[[312, 818], [310, 840], [304, 862]], 11]]) fo(f, l, w, wl, { open: 1, grow: 0.8 }); for (const [l, w] of [[[[222, 650], [262, 690], [318, 748]], 12], [[[230, 690], [270, 730], [320, 776]], 11], [[[196, 662], [236, 740], [300, 800]], 10]]) fo(f, l, w, wl);
      // the front edge, lapped over, with two buttons gone and one left
      f.stroke([[258, 640], [296, 712], [322, 786], [326, 850]], 3, INK, { op: 0.85 }); f.stroke([[263, 640], [301, 710], [327, 784], [331, 850]], 2.2, wl.l, { op: 0.45 }); f.flat(ell([286, 716], 4.4, 4.8, 0.3, 9), T.lead.c, { stroke: INK, sw: 1.4 }); f.line([[285, 713], [288, 714]], 1.4, T.lead.h); for (const p of [[272, 690], [305, 760]]) f.line([p, add(p, [2, 6]), add(p, [-1, 10])], 1.1, '#cfc6b4');
      for (let i = 0; i < 60; i++) { const y = 860 - Math.pow(f.r(), 1.7) * 200; FL(ell([rnd(f, 110, 346), y], rnd(f, 1, 4), rnd(f, 0.8, 2.4), 0, 6), i % 3 ? '#1b171c' : '#a19997', 0.4); } });
    K.scorch(f, g, hm, 20, { hot: 0.5 }); B.patch(f, [182, 786], 0.08, 19, 22, pal('#8a7c66', { d: '#4f463e', dd: '#28221f', l: '#b8a988' })); B.patch(f, [240, 832], -0.1, 13, 13, T.woolF, '#a89f90'); B.hole(f, 142, 826, 7, '#8a8380'); B.hole(f, 296, 836, 6, '#8a8380'); Y.creep(f, [[330, 846], [346, 836], [352, 822]], 15, 5, {}); Y.creep(f, [[108, 866], [124, 868], [140, 860]], 13, 4, {}); }

  // ================= the trunk: back rounded like a cat's, the hood pushed down off his head in a heap
  f.bone('torso');
  { const g = [[286, 490], [252, 480], [214, 490], [182, 522], [160, 566], [150, 612], [154, 650], [206, 660], [264, 652], [284, 622], [304, 580], [318, 540], [318, 508]];
    form(f, g, B.CL(f, wl, { inkHeavy: 4.4, maxShade: 14 }), () => { FL([[140, 660], [150, 580], [186, 510], [220, 488], [214, 540], [196, 600], [196, 670]], wl.dd, 0.55); FL([[214, 488], [240, 486], [236, 560], [222, 610], [222, 670], [196, 670], [196, 600]], wl.d, 0.5); FL([[276, 508], [312, 512], [310, 548], [292, 592], [274, 570]], wl.l, 0.4); for (const [l, w] of [[[[206, 520], [190, 580], [196, 640]], 12], [[[236, 560], [226, 604], [236, 646]], 11], [[[306, 556], [278, 604], [246, 642]], 12], [[[290, 540], [270, 600], [262, 648]], 9]]) fo(f, l, w, wl); });
    B.band(f, [[152, 638], [200, 654], [246, 652], [272, 640]], 13, T.hide, { buckle: 0.82 }); K.ashOn(f, [[176, 528], [208, 494], [242, 482]], 5); }
  // the purse, fuller than he is; the bull he forged, on a cord with its lead seal
  f.bone('pelvis'); { const h = T.hide; for (const x of [184, 200]) { f.line([[x, 644], [x + 2, 660], [192, 676]], 6, INK); f.line([[x, 644], [x + 2, 660], [192, 676]], 3.4, h.c); } form(f, [[176, 676], [192, 670], [208, 677], [206, 688], [220, 706], [224, 730], [210, 748], [186, 750], [166, 740], [162, 716], [174, 694]], B.LE(f, h, { inkHeavy: 3.8, maxShade: 12 }), () => { FL([[150, 760], [160, 690], [184, 680], [180, 720], [196, 742], [226, 740], [220, 770]], h.d, 0.75); FL([[196, 696], [210, 708], [214, 724], [200, 722]], h.l, 0.55); for (const l of [[[182, 684], [174, 706], [176, 734]], [[194, 682], [194, 706], [200, 736]], [[204, 684], [212, 704], [214, 726]]]) fo(f, l, 7, h); for (const [x, y] of [[182, 722], [200, 714], [192, 736]]) f.stroke([[x - 5, y + 2], [x, y - 4], [x + 6, y]], 2, h.l, { op: 0.6 }); }); const t = [[174, 686], [192, 691], [208, 686]]; f.line(t, 5.4, INK); f.line(t, 2.8, '#97805c'); B.cord(f, [[200, 690], [206, 702], [204, 718]], 2, '#97805c'); }
  { const b = [250, 654], e = [254, 690]; K.cord(f, [b, [250, 672], e], 2, '#7e2a22'); const F = frame(e, 0.06, 1); form(f, F([[-21, 0, 1], [20, -3, 1], [22, 30], [19, 44, 1], [-22, 46, 1], [-20, 20]]), { fill: T.parch.c, shadow: T.parch.d, light: T.parch.l, shade: 0.24, maxShade: 6, inkW: 1.5, inkHeavy: 2.8, hatch: false }, () => { FL(F([[-24, 30], [24, 26], [24, 50], [-24, 50]]), T.parch.d, 0.6); K.script(f, q => F(q.map(([x, y]) => [x * 40, 20 + y * 38])), 5, { w: 1.3, col: '#352420', st: 0.05 }); f.line(F([[-21, 10], [21, 7]]), 1.2, T.parch.dd, { op: 0.6 }); FL(F([[10, 46], [24, 30], [26, 48]]), '#17131a', 0.9); }); const s = F([[-2, 56]])[0]; f.line([F([[-6, 44]])[0], s], 1.8, '#7e2a22'); f.line([F([[2, 44]])[0], s], 1.8, '#7e2a22'); f.flat(B.wob(f, ell(s, 8.5, 8, 0, 10), 1), T.lead.c, { stroke: INK, sw: 1.5 }); FL(ell(add(s, [-1.6, 1.8]), 6, 5, 0, 9), T.lead.d, 0.8); f.line([add(s, [0, -4]), add(s, [1, 4])], 1.3, T.lead.h, { op: 0.8 }); f.line([add(s, [-3, -1]), add(s, [4, -1])], 1.3, T.lead.h, { op: 0.8 }); }

  // ================= the tray: a hawker's board slung from his neck, seen a little from above
  f.bone('tray');
  { const F = frame([352, 588], -0.05, 1), wd = T.oak; f.line([[388, 578], [352, 540], [316, 504]], 8, INK); f.line([[388, 578], [352, 540], [316, 504]], 5, T.hideF.c);
    form(f, F([[-46, -18, 1], [42, -20, 1], [54, 2, 1], [-52, 4, 1]]), { fill: wd.c, shadow: wd.d, light: wd.l, shade: 0.2, maxShade: 4, inkW: 1.6, inkHeavy: 2.6, hatch: false }, () => { FL(F([[-50, -20], [44, -22], [46, -14], [-50, -11]]), wd.dd, 0.8); });
    // in it: flasks lying and standing, a horn scoop in a heap of ash, a little box with a finger in it that was never hers
    for (const [x, y, s, a, m] of [[-32, -36, 13, 0.08, 1], [-18, -38, 14, -0.06, 0], [-3, -35, 12.5, 0.1, 2]]) K.amp(f, F([[x, y]])[0], s, { a, mark: m });
    form(f, F([[6, -4, 1], [12, -15], [22, -20], [32, -14], [38, -4, 1]]), { fill: '#8d8685', shadow: '#4a454c', light: '#c6beba', shade: 0.3, maxShade: 5, inkW: 1.3, inkHeavy: 2.2, hatch: false }); f.line(F([[18, -14], [36, -28], [50, -34]]), 6.4, INK); f.line(F([[18, -14], [36, -28], [50, -34]]), 4, '#a88f64'); f.line(F([[24, -20], [38, -30], [48, -34]]), 1.2, '#e2cfa0'); FL(F([[14, -16], [26, -22], [28, -14], [18, -10]]), '#c9b184', 0.95);
    form(f, F([[-53, 2, 1], [54, 0, 1], [53, 16, 1], [-51, 18, 1]]), { fill: wd.c, shadow: wd.d, light: wd.l, shade: 0.3, maxShade: 5, inkW: 1.8, inkHeavy: 3.4, hatch: false }, () => { B.grain(f, F([[-52, 10]])[0], F([[54, 9]])[0], 15, wd, 18, 1.5); f.line(F([[-52, 4.6], [54, 2.6]]), 1.8, wd.l, { op: 0.8 }); Y.seam(f, F([[8, 2], [14, 9], [10, 16]]), 2.4); }); G.rivets(f, F([[-46, 10], [48, 8]]), 2, T.iron);
    f.line([F([[-50, 8]])[0], [280, 560], [262, 512], [270, 490]], 9.4, INK); f.line([F([[-50, 8]])[0], [280, 560], [262, 512], [270, 490]], 6.2, T.hide.c); f.line([F([[-50, 6]])[0], [283, 560], [265, 512], [272, 492]], 1.5, T.hide.l, { op: 0.8 }); }

  // ================= the hood in its folds round his neck; the head, lifted out of it on a long neck
  f.bone('torso'); form(f, [[256, 470], [226, 468], [200, 486], [196, 512], [230, 522], [290, 520], [316, 506], [300, 492], [276, 476]], B.CL(f, wf, { inkHeavy: 3.6 }), () => FL([[250, 474], [280, 480], [312, 506], [250, 516], [226, 500]], '#120f14', 0.8));
  f.bone('head');
  const { hf, h, v, k } = K.face(f, [288, 494], 38, HC, H, HA, { lid: 0.3, gaunt: 0.9, age: 0.85, brow: 0.0, chin: -0.02, chinL: -0.03, jaw: -0.02, nose: { l: 0.045, h: 0.004, b: -0.012, d: -0.006 }, noMouth: true, browCol: '#3a3234', browW: 0.8, browLift: 2.4, look: [1, -0.7], iris: '#8f8a70' });
  K.grin(f, hf, k, v);
  FL(hf([[-0.12, 0.1], [0.0, 0.2], [0.06, 0.36], [-0.04, 0.38], [-0.14, 0.26]]), '#2a2028', 0.28);
  // the hole: straight through the cheek to the back teeth
  { const c = [0.045, 0.245], q = [[-0.012, 0.198], [0.048, 0.176], [0.108, 0.202], [0.12, 0.256], [0.086, 0.312], [0.018, 0.314], [-0.026, 0.258]]; f.flat(hf(q.map(p => add(c, mul(sub(p, c), 1.34)))), '#2a1e28', { op: 0.6 }); f.flat(hf(q), '#0a070c', { stroke: INK, sw: 2 }); clip(f, hf(q), () => { for (const [x, u, d] of [[-0.006, 0.236, 0.27], [0.026, 0.232, 0.274], [0.059, 0.23, 0.272], [0.09, 0.235, 0.266], [0.116, 0.24, 0.262]]) { f.flat(hf([[x - 0.014, u - 0.05], [x + 0.014, u - 0.05], [x + 0.012, u + 0.008], [x - 0.012, u + 0.01]]).map(z => [...z, 1]), '#a8977a', { stroke: INK, sw: 1 }); f.flat(hf([[x - 0.013, d], [x + 0.011, d - 0.003], [x + 0.013, d + 0.06], [x - 0.013, d + 0.06]]).map(z => [...z, 1]), '#7f7060', { stroke: INK, sw: 1 }); } }); f.stroke(hf([[0.122, 0.25], [0.088, 0.318], [0.016, 0.32]]), 2.2, v.light, { op: 0.75 }); K.crack(f, h([-0.005, 0.22]), -2.3, 24, 1.5); K.crack(f, h([0.05, 0.3]), 1.6, 18, 1.3, 0); K.crack(f, h([0.09, 0.19]), -1.0, 12, 1.2, 0); }
  // lank hair, thin on top, combed behind the ear; a tuft of beard he cannot grow
  Q.locks(f, hf, [[0.1, -0.44], [-0.06, -0.5], [-0.26, -0.46], [-0.4, -0.3], [-0.45, -0.08]], [[-0.1, -0.24], [-0.22, -0.12], [-0.3, 0.12], [-0.42, 0.3], [-0.54, 0.34]], 26, '#4c4345', { k, w: 0.05, jit: 0.35 }); Q.locks(f, hf, [[-0.3, -0.08], [-0.36, 0.0], [-0.42, 0.06]], [[-0.24, 0.42], [-0.36, 0.5], [-0.5, 0.44]], 11, '#4c4345', { k, w: 0.05, jit: 0.3, curl: 0.08 }); Q.ear(f, hf, v, k); Q.stubble(f, hf, '#3a3234', { k, n: 90, op: 0.55 });
  for (const [a, b] of [[[0.265, 0.42], [0.3, 0.55]], [[0.235, 0.43], [0.25, 0.58]], [[0.2, 0.44], [0.2, 0.54]]]) f.stroke(hf([a, lerp(a, b, 0.5), b]), 3, '#3a3234'); B.blister(f, h([0.12, 0.05]), 3.2, sk, { c: { c: '#8d6f6a', d: '#5a4048', l: '#c9aaa0' } });

  // ================= the near arm: sleeve worn through at the elbow, the hand out, palm up, with the pinch in it
  { f.bone('forearm_n'); B.flesh(f, W3.rib([lerp(EN, WN, 0.4), lerp(EN, WN, 0.78), lerp(EN, WN, 1.1)], [17, 14, 12.6], 7), sk, () => { for (const x of [-0.3, 0.3]) f.stroke([lp(EN, WN, 0.7, x * 14), lp(EN, WN, 1.06, x * 12)], 2.4, sk.dd, { op: 0.6 }); });
    f.bone('hand_n'); { const r = F3.hand(f, add(WN, [-3, 1]), -0.2, 92, sk, { view: 'palm', fl: -1, sq: 0.84, curls: [0.14, 0.2, 0.3, 0.42], cdir: -1, spread: 0.2, thumb: [-0.62, 0.5] }); for (const i of [3, 2, 1, 0]) { const j = r.J[i], a = r.S(j.k2), b = r.S(j.k3); K.tipBurn(f, b, Math.atan2(b[1] - a[1], b[0] - a[0]), 4.2, { h: 7, lick: i !== 1 }); } K.tipBurn(f, r.tt, -0.2, 4.4, { h: 6, lick: false });
      K.crack(f, r.S([0.08, 0.05]), 0.1, 26, 1.6); const c = r.S([0.4, -0.02]); form(f, [add(c, [-14, 5]), add(c, [-7, -3]), add(c, [2, -9]), add(c, [9, -3]), add(c, [15, 4]), add(c, [2, 7])], { fill: '#9a9290', shadow: '#4a454c', light: '#d6cec9', shade: 0.34, maxShade: 5, inkW: 1.3, inkHeavy: 2.2, hatch: false }); Y.ash(f, add(c, [2, -10]), 14, 34, 9, 0.8); }
    F3.sleeve(f, SN, EN, lerp(EN, WN, 0.6), [78, 70, 62, 56, 50], wl, ['upperarm_n', 'forearm_n'], { full: 0.8 });
    f.bone('forearm_n'); K.cuff(f, W3.rib([lerp(EN, WN, 0.42), lerp(EN, WN, 0.68)], [27, 30], 5), wl, { rag: true, burn: 7 });
    f.bone('upperarm_n'); B.patch(f, [252, 612], 0.2, 13, 15, pal('#8a7c66', { d: '#4f463e', dd: '#28221f', l: '#b8a988' })); }
  // the hood's own cloth, heaped round the neck and hanging in a bag behind: it covers the shoulder the arm comes out of
  f.bone('torso'); { const g = [[250, 466], [258, 486], [280, 502], [306, 505], [324, 498], [333, 513], [321, 533], [290, 543], [260, 536], [246, 556], [216, 572], [184, 562], [168, 534], [180, 502], [206, 480], [232, 467]]; form(f, g, B.CL(f, wl, { inkHeavy: 4.2, maxShade: 9 }), () => { FL([[160, 580], [164, 520], [184, 500], [196, 536], [220, 552], [262, 530], [300, 532], [340, 512], [330, 550], [230, 590]], wl.d, 0.7); FL([[160, 580], [164, 520], [176, 512], [184, 546], [214, 566], [240, 562], [220, 590]], wl.dd, 0.5); FL([[214, 484], [240, 474], [254, 492], [280, 512], [262, 518], [234, 504]], wl.l, 0.42); for (const [l, w] of [[[[240, 472], [246, 498], [280, 518], [316, 516]], 9], [[[220, 480], [220, 510], [246, 528]], 10], [[[200, 490], [194, 522], [212, 548]], 10], [[[296, 512], [294, 526], [288, 540]], 7]]) fo(f, l, w, wl); }); K.ashOn(f, [[176, 508], [206, 482], [240, 470]], 6); K.ashOn(f, [[262, 494], [286, 508], [312, 508]], 4); Y.creep(f, [[204, 570], [220, 568], [234, 562]], 13, 4, {}); }
  return W3.tidy(f);
}
module.exports = { build: ashPardoner, heroes: [{ key: 'ash_pardoner', name: 'Ash Pardoner', tier: 'human', w: 600, h: 1000, flip: true, build: ashPardoner }] };
