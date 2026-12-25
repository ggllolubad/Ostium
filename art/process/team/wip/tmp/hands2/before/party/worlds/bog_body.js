// World II, the Bog Body, redrawn (2026-12-23). "Tanned by the bog. Leather now, and hungry." An offering, stripped to a wool cap, a skin cape
// and his good plaited belt, laid in the peat and pinned there with a hooked hazel stake, as such men really were. He has pulled up, and the stake
// has come with him, in at the back and out under the ribs. What the peat pressed flat has dried flat: the breast is a board, the belly is gone,
// the nose lies over. Eyes that were shut for him and never opened. His hair is the red the bog dyes everybody.
// (Cole, 2026-12-22: no rope at the neck, no dark-skinned bound figure. He is told by peat, roots, cap, belt and stake. The bone `noose` carries his plait.)
// Built facing right, his right side near: near arm hangs back and low, far arm reaches; weight coming on to the near leg, which will not quite bend.
// Layers: far arm, far leg, trunk, near leg, kilt and belt, stake, head, near arm, cape with the sod on it, plait.
'use strict';
const M = require('./kit_mire3');
const { C, G, W3, E, INK, F2, F3, V2, pal, clip, split, side, form, CL, LE, SK, rags, rnd, MOSS } = M;
const { add, sub, mul, lerp, rot, mix, lp, ell, frame, norm } = E;
const GY = 790;
function bogBody() { const f = M.fig(211, { groundY: GY }); draw(f); return W3.tidy(f); }
function draw(f) {
  const FL = (p, c, op) => f.flat(p, c, { op }), fo = (l, w, c, o) => V2.fold(f, l, w, c, o), H = C.hide, HF = C.hideF;
  const PV = [254, 508], TO = [262, 466], N = [350, 318], SN = [296, 346], EN = [214, 430], WN = [262, 536], SF = [354, 344], EF = [436, 414], WF = [514, 356];
  const HN = [262, 520], KN = [322, 628], AN = [308, 742], HF_ = [250, 516], KF = [234, 632], AF = [158, 728];
  f.joint('pelvis', PV).joint('torso', TO, 'pelvis').joint('head', N, 'torso').joint('upperarm_f', SF, 'torso').joint('forearm_f', EF, 'upperarm_f').joint('hand_f', WF, 'forearm_f').joint('upperarm_n', SN, 'torso').joint('forearm_n', EN, 'upperarm_n').joint('hand_n', WN, 'forearm_n');
  f.joint('thigh_f', HF_, 'pelvis').joint('shin_f', KF, 'thigh_f').joint('foot_f', AF, 'shin_f').joint('thigh_n', HN, 'pelvis').joint('shin_n', KN, 'thigh_n').joint('foot_n', AN, 'shin_n').joint('noose', [356, 300], 'head').joint('cape', [318, 316], 'torso').joint('loin', [262, 494], 'pelvis');
  f.bone('root'); M.ground(f, [250, GY - 3], 180, 10, { sedge: [[86, 40, 7], [420, 30, 5]] });

  // dried hide on a limb: sinews, creases gathering at the bends, a place where it has split
  const dry = (P, leg, sp) => ({ pu, pv, h }) => { for (const k of [-0.35, 0.1, 0.45]) f.stroke([pu(0.3, h[1] * k), pu(0.6, h[1] * k * 0.8), pu(0.96, h[2] * k * 0.7)], 2, P.dd, { op: 0.6 }); for (const k of [-0.3, 0.12, 0.5]) { f.stroke([pv(0.12, h[3] * k), pv(0.5, h[3] * k), pv(1.0, h[4] * k)], 2.2, P.dd, { op: 0.65 }); f.stroke([pv(0.2, h[3] * k + 2.6), pv(0.5, h[3] * k + 2.4), pv(0.9, h[4] * k + 2)], 1.3, P.l, { op: 0.6 }); }
    for (let i = 0; i < 11; i++) { const t = i / 11, a = rnd(f, -1, 0.1); f.stroke([pu(0.1 + t * 0.88, h[1] * a), pu(0.12 + t * 0.88, h[1] * (a + 0.4)), pu(0.1 + t * 0.88, h[1] * (a + 0.8))], 1.4, P.dd, { op: 0.6 }); f.stroke([pv(0.06 + t * 0.9, h[3] * a), pv(0.08 + t * 0.9, h[3] * (a + 0.4)), pv(0.06 + t * 0.9, h[3] * (a + 0.8))], 1.4, P.dd, { op: 0.6 }); }
    if (sp) { const s = [[-0.26, 0.1], [-0.12, 0.34], [0.0, 0.2], [0.1, 0.36], [0.3, 0.16], [0.16, 0.02], [0.04, 0.1], [-0.1, -0.04]].map(([a, b]) => [...pv(sp + a, h[3] * b), 1]); f.flat(s, '#15100d', { stroke: INK, sw: 1.2 }); for (const [a, b] of [[-0.12, 0.0], [0.06, 0.16]]) f.line([pv(sp + a, -h[3] * 0.02), pv(sp + a + 0.03, h[3] * 0.16), pv(sp + a + 0.02, h[3] * 0.36)], 1.8, P.l, { op: 0.9 }); f.stroke([pv(sp - 0.24, h[3] * 0.18), pv(sp - 0.1, h[3] * 0.42), pv(sp + 0.02, h[3] * 0.3), pv(sp + 0.28, h[3] * 0.26)], 1.5, P.l, { op: 0.8 }); } };
  const HB = pal('#5f5039', { d: '#372d21', dd: '#191511', l: '#94815b' }), HBF = pal('#4a3e2e', { d: '#2d251c', dd: '#151210', l: '#6f6148' });
  const root = (pts, w) => { f.stroke(pts, w + 2.6, INK, { taper: 'start' }); f.stroke(pts, w, '#6b5236', { taper: 'start' }); f.stroke(pts.map(q => add(q, [w * 0.2, -w * 0.16])), w * 0.36, '#a98a5c', { taper: 'start', op: 0.8 }); };

  // ================= far arm, reaching
  F3.limb2(f, SF, EF, WF, [48, 36, 27, 31, 20.5], HF, ['upperarm_f', 'forearm_f'], { after: dry(HF) });
  M.soak(f, 'forearm_f', lp(EF, WF, 0.42), lp(EF, WF, 1.0), 28, 20.5, HBF);
  f.bone('hand_f'); M.hand(f, WF, -0.42, 92, HBF, { view: 'back', fl: -1, curls: [0.5, 0.34, 0.42, 0.66], cdir: 1, spread: 0.24, sq: 0.8, nail: 0.13, nailC: '#a39469', thumb: [-0.95, -0.35], fat: 0.86 });
  f.bone('forearm_f'); root([lp(EF, WF, 0.2, 14), lp(EF, WF, 0.34, -8), lp(EF, WF, 0.52, -17), lp(EF, WF, 0.6, 4), lp(EF, WF, 0.74, 16), add(lp(EF, WF, 0.8, 18), [6, 30])], 5);
  // ================= far leg, behind, straight as a post
  F3.limb2(f, HF_, KF, AF, [62, 50, 36, 37, 20], HF, ['thigh_f', 'shin_f'], { leg: true, after: dry(HF, 1) }); M.soak(f, 'shin_f', lp(KF, AF, 0.5), AF, 30, 20, HBF); M.foot(f, 'foot_f', AF, 21, 92, HBF, GY - 2, { K: KF, inner: true, lift: 0.36, mud: 0.62 });

  // ================= the trunk, a flattened board of hide
  f.bone('torso');
  const T = [[336, 300], [300, 300], [270, 322], [252, 360], [246, 410], [244, 452], [230, 486], [222, 520], [250, 540], [292, 538], [312, 514], [308, 480], [318, 452], [346, 432], [370, 402], [382, 364], [376, 330], [362, 306]];
  split(f, () => form(f, T, SK(f, H, { maxShade: 9, inkHeavy: 3.8 }), () => {
    FL([[230, 290], [292, 300], [286, 350], [280, 420], [276, 470], [268, 550], [210, 550]], H.d, 0.8); FL([[230, 290], [268, 320], [262, 380], [256, 460], [244, 550], [210, 550]], H.dd, 0.5);
    // belly: hide stuck to the backbone, dragged into folds from the ribs to the hip bone
    FL([[352, 430], [318, 444], [290, 452], [284, 480], [300, 520], [330, 510], [330, 460]], H.dd, 0.62); for (const [a, b, c] of [[[336, 440], [304, 466], [300, 502]], [[318, 440], [288, 462], [280, 500]], [[298, 440], [274, 462], [262, 496]]]) fo([a, b, c], 6, H);
    // the hip bone, standing out
    FL([[262, 500], [284, 488], [302, 496], [300, 512], [278, 516]], H.l, 0.55); f.stroke([[258, 506], [280, 520], [304, 514]], 3, H.dd, { op: 0.8 });
    // ribs: hoops of bone under oilskin, pressed flat so they fan
    for (let i = 0; i < 7; i++) { const y = 350 + i * 13.5, r = [[372 - i * 3.4, y - 12], [344 - i * 3, y + 3], [314 - i * 2, y + 6], [284 - i, y - 4]]; f.stroke(r.map(q => add(q, [0, 5.4])), 7, H.dd, { op: 0.72 }); f.stroke(r, 5.2, H.l, { op: 0.62 }); f.stroke(r.map(q => add(q, [0, 7.4])), 1.6, INK, { op: 0.8 }); }
    f.stroke([[366, 322], [362, 364], [350, 410]], 6, H.l, { op: 0.45 }); f.stroke([[356, 326], [352, 366], [340, 414]], 3, H.dd, { op: 0.7 }); // the breastbone, pushed to one side
    f.stroke([[304, 324], [334, 332], [364, 320]], 7, H.l, { op: 0.6 }); f.stroke([[302, 331], [334, 340], [366, 328]], 4, H.dd, { op: 0.85 }); // the collar bone
    // one rib space rotted through: peat and moss inside
    f.flat([[318, 384], [338, 380], [350, 386], [344, 400], [326, 406], [314, 398]], '#130f0c', { stroke: INK, sw: 1.8 }); M.mossOn(f, [[320, 392], [340, 388], [344, 398], [326, 404]], { r: 4 }); f.stroke([[314, 384], [334, 377], [352, 384]], 2.4, H.l, { op: 0.8 });
    M.creased(f, (u, v) => [312 + v * 60 - u * 20, 320 + u * 190], 0.02, 0.98, 26, 1.6, H, { bow: 0.6 }); }), [['torso', side([262, 480], [0.1, -1], 90)], ['pelvis', side([262, 480], [-0.1, 1], 90)]]);

  // ================= near leg
  F3.limb2(f, HN, KN, AN, [72, 54, 40, 42, 23], H, ['thigh_n', 'shin_n'], { leg: true, after: dry(H, 1, 0.46) }); M.soak(f, 'shin_n', lp(KN, AN, 0.5), AN, 34, 23, HB); M.foot(f, 'foot_n', AN, 24, 100, HB, GY, { K: KN, mud: 0.6 });
  f.bone('shin_n'); { const q = (t, v) => lp(KN, AN, t, v); root([q(1.0, 13), q(0.84, 2), q(0.72, -16), q(0.6, -2), q(0.52, 19)], 5.4); root([q(0.96, -12), q(0.8, 6), q(0.68, 18)], 4); root([q(0.55, 18), q(0.44, 4), q(0.34, -20), q(0.24, -26)], 4.2); }

  // ================= the kilt: a wrap of brown twill, stuck to him; the plaited belt with its end looped through
  f.bone('loin');
  { const K = C.woolD, a = [[228, 484], [262, 498], [312, 488]], hem = rags(f, [[352, 584], [318, 598], [280, 588], [240, 600], [200, 588]], 24, [0.05, 1], 12), k = [...a, [324, 516], [342, 550], ...hem, [208, 548], [217, 512]];
    form(f, k, CL(f, K, { inkHeavy: 3.6, maxShade: 10, texOp: 0.16 }), () => { FL([[190, 480], [240, 486], [236, 540], [252, 620], [190, 620]], K.dd, 0.55); FL([[290, 510], [318, 520], [334, 560], [316, 580], [296, 550]], K.l, 0.4); for (const [l, w] of [[[[306, 500], [322, 544], [330, 600]], 9], [[[284, 502], [290, 550], [296, 606]], 11], [[[262, 502], [256, 550], [262, 606]], 11], [[[240, 498], [228, 546], [226, 604]], 9]]) fo(l, w, K, { open: 1 }); M.mudIn(f, [[196, 586], [240, 580], [300, 588], [350, 574]], 640, { op: 0.6 }); for (let i = 0; i < 26; i++) { const p = [rnd(f, 214, 332), rnd(f, 510, 590)]; f.line([p, add(p, [5, 5])], 1, K.l, { op: 0.4 }); } });
    // the belt: seven thongs plaited flat
    const bl = E.smooth && F2.spline([[229, 487], [244, 494], [264, 499], [290, 497], [310, 489]], 4); f.line(bl, 14.5, INK); f.line(bl, 11, C.leather.c); f.line(bl.map(q => add(q, [0, 3.4])), 3, C.leather.dd, { op: 0.6 }); for (let i = 1; i < bl.length - 1; i += 1) { const u = bl[i]; f.line([add(u, [-3.6, -4.6]), add(u, [0.4, 0]), add(u, [-3.6, 4.6])], 1.6, INK, { op: 0.8 }); f.line([add(u, [-1.2, -3.8]), add(u, [2.2, -0.6])], 1.4, C.leather.l, { op: 0.9 }); }
    const kn = [286, 499]; form(f, [[272, 490], [288, 486], [300, 494], [298, 508], [284, 512], [272, 504]], LE(f, C.leather, { inkW: 1.6, inkHeavy: 3, cast: false }), () => { f.stroke([[274, 502], [286, 494], [299, 500]], 2.4, C.leather.dd); f.stroke([[276, 494], [288, 490], [296, 494]], 1.8, C.leather.l); });
    for (const [x, l] of [[0, 62], [10, 40]]) { const q = [[kn[0] + x, 508], [kn[0] + x + 5, 508 + l * 0.5], [kn[0] + x + 2, 508 + l]]; f.line(q, 9, INK); f.line(q, 5.8, C.leather.c); for (let i = 1; i < 7; i++) { const u = lerp(q[0], q[2], i / 7); f.line([add(u, [-1, -2.4]), add(u, [3, 0]), add(u, [-1, 2.4])].map(z => add(z, [3 * Math.sin(i / 7 * 3.1), 0])), 1.2, INK, { op: 0.8 }); } } }

  // ================= the stake: hazel, bark on, its hook still at his back, its cut point out in front of him
  f.bone('torso'); const W = C.wood, stake = (a, b, w0, w1) => { const R = F2.tube([a, lerp(a, b, 0.5), b], [w0, (w0 + w1) / 2, w1], {}); return R; };
  { const a = [338, 424], b = [424, 484], R = stake(a, b, 15, 13), d = norm(sub(b, a)), n = [-d[1], d[0]], q = [...R.poly.slice(0, R.S.length), [...add(b, mul(d, 30)), 1], ...R.poly.slice(R.S.length)]; f.flat(ell(add(a, [3, 2]), 13, 9, 0.6, 9), '#120d0a'); form(f, q, { fill: W.c, shadow: W.d, light: W.l, shade: 0.3, inkW: 1.6, inkHeavy: 3.2, hatch: false }, () => { FL([add(b, mul(n, 12)), add(b, mul(n, -12)), add(b, mul(d, 40))], '#b79c6d'); FL([add(b, mul(n, 12)), add(b, mul(n, 1)), add(b, mul(d, 34))], '#7a6242'); f.line([add(b, mul(n, -9)), add(b, mul(d, 4)), add(b, mul(n, 9))], 1.4, INK); f.line([add(b, mul(n, 0.5)), add(b, mul(d, 30))], 1.2, INK, { op: 0.7 }); for (let i = 0; i < 9; i++) { const u = R.at(rnd(f, 0, 1.6), rnd(f, -0.8, 0.8)); f.stroke([u, add(u, mul(d, 8)), add(u, mul(d, 16))], 1.7, i % 2 ? W.dd : W.l, { op: 0.65 }); } for (const t of [0.5, 1.2]) f.line([R.at(t, -1), R.at(t + 0.03, 0), R.at(t, 1)], 1.5, W.dd, { op: 0.8 }); });
    f.stroke([[326, 420], [338, 410], [352, 414]], 3.4, H.l, { op: 0.8 }); f.stroke([[324, 424], [334, 438], [348, 438]], 3, INK); M.moss(f, [[366, 436], [384, 450], [398, 460]], 6, { hang: 14 }); }

  // ================= the head, neck first: two cords and a hollow
  f.bone('head');
  form(f, [[334, 292], [366, 276], [400, 300], [386, 332], [366, 344], [334, 330]], SK(f, HF, { cast: false, inkHeavy: 3 }), () => { FL([[330, 290], [352, 284], [356, 340], [330, 340]], HF.dd, 0.5); for (const l of [[[356, 284], [360, 312], [362, 340]], [[374, 290], [374, 316], [372, 340]], [[388, 300], [382, 320], [376, 338]]]) { f.stroke(l, 5, H.c, { op: 0.8 }); f.stroke(l.map(q => add(q, [-4, 0])), 3.4, HF.dd, { op: 0.8 }); } });
  const HC = [398, 262], S = 106, hA = 0.2, hF = frame(HC, hA, S), h1 = p => hF([p])[0];
  F2.head(f, hF, H, { gaunt: 1, old: 0.9, lid: 1, eye: '#5b4b36', ear: false, mouth: 'shut', browCol: '#6b3a22', browW: 3.2, lip: '#4a3a2b', out: { nas: [0.36, -0.05], bridge: [0.4, 0.03], tip: [0.46, 0.14], under: [0.44, 0.175], sept: [0.385, 0.185], chin: [0.385, 0.42], chin2: [0.33, 0.48], jaw: [0.18, 0.47], angle: [-0.03, 0.36] },
    under: (L, Q) => { Q([[0.02, 0.16], [0.16, 0.18], [0.25, 0.24], [0.22, 0.34], [0.1, 0.38], [0.02, 0.3]], H.dd, 0.28); Q([[-0.06, -0.26], [0.09, -0.22], [0.12, -0.06], [0.02, 0.0], [-0.08, -0.08]], H.dd, 0.45); Q([[0.36, 0.05], [0.42, 0.06], [0.47, 0.14], [0.4, 0.15]], H.l, 0.7);
      // stubble, kept; creases of the pressed cheek
      for (let i = 0; i < 90; i++) { const p = hF([[rnd(f, 0.02, 0.38), rnd(f, 0.3, 0.48)]])[0]; f.line([p, add(p, [1.4, 2.6])], 0.9, '#7a4128', { op: 0.75 }); } for (const k of [0, 1, 2, 3]) L([[0.02 + k * 0.045, 0.02 + k * 0.05], [0.12 + k * 0.03, 0.12 + k * 0.05], [0.16 + k * 0.03, 0.26 + k * 0.04]], 1.5, H.dd, 0.7); } });
  // the lids: shut, sunk, sewn tight by drying
  { FL(hF([[0.16, -0.08], [0.26, -0.11], [0.35, -0.07], [0.34, -0.015], [0.25, 0.01], [0.17, -0.02]]), H.dd, 0.55); form(f, hF([[0.18, -0.04], [0.25, -0.078], [0.33, -0.05], [0.335, -0.02], [0.26, -0.002], [0.19, -0.014]]), SK(f, HF, { inkW: 1, inkHeavy: 1.6, cast: false }), () => FL(hF([[0.2, -0.05], [0.26, -0.075], [0.32, -0.05], [0.26, -0.04]]), H.l, 0.6)); f.line(hF([[0.175, -0.018], [0.25, 0.002], [0.34, -0.022]]), 2.2, INK); for (let i = 0; i < 5; i++) f.line(hF([[0.2 + i * 0.028, -0.006], [0.2 + i * 0.03, 0.022]]), 1, INK, { op: 0.8 }); }
  // more teeth than lip
  f.flat(hF([[0.262, 0.312], [0.29, 0.275], [0.34, 0.25], [0.402, 0.25], [0.404, 0.285], [0.392, 0.325], [0.34, 0.335], [0.3, 0.335]]), '#0f0c0b', { stroke: INK, sw: 1.7 }); for (const [x, y, l] of [[0.304, 0.272, 0.022], [0.327, 0.258, 0.028], [0.351, 0.252, 0.031], [0.376, 0.251, 0.03]]) { f.flat(hF([[x - 0.0115, y], [x + 0.0115, y - 0.003], [x + 0.01, y + l], [x - 0.009, y + l]]), '#a08e62', { stroke: INK, sw: 0.8 }); if (x > 0.31) f.flat(hF([[x - 0.012, 0.328], [x + 0.01, 0.326], [x + 0.009, 0.303], [x - 0.009, 0.305]]), '#7f7150', { stroke: INK, sw: 0.8 }); }
  f.stroke(hF([[0.275, 0.325], [0.33, 0.348], [0.4, 0.332]]), 3, '#5b4430'); f.stroke(hF([[0.27, 0.285], [0.245, 0.325], [0.25, 0.37]]), 2, H.dd, { op: 0.8 });
  // hair: cropped long ago at the brow, long behind; red as rust
  const RED = pal('#6f3c24', { d: '#43261a', dd: '#1d1210', l: '#a9623a' });
  M.lank(f, [[[-0.42, -0.2], [-0.47, 0.04], [-0.46, 0.3]], [[-0.34, -0.2], [-0.37, 0.1], [-0.36, 0.42]], [[-0.24, -0.24], [-0.27, 0.1], [-0.27, 0.46]], [[-0.15, -0.26], [-0.17, 0.08], [-0.2, 0.4]], [[-0.06, -0.3], [-0.08, 0.0], [-0.12, 0.26]], [[0.02, -0.32], [0.02, -0.1], [-0.02, 0.12]], [[0.11, -0.34], [0.1, -0.2], [0.05, -0.04]]].map(r => hF(r)), 13, RED);
  { const e = hF([[-0.02, -0.06], [-0.06, -0.09], [-0.11, -0.05], [-0.11, 0.02], [-0.08, 0.08], [-0.05, 0.1], [-0.02, 0.05]]); form(f, e, SK(f, H, { inkW: 1.3, inkHeavy: 2, cast: false }), () => { f.stroke(hF([[-0.03, -0.045], [-0.085, -0.055], [-0.09, 0.02], [-0.06, 0.06]]), 2, H.dd, { op: 0.9 }); f.stroke(hF([[-0.045, 0.0], [-0.065, 0.02], [-0.05, 0.05]]), 1.8, INK, { op: 0.8 }); }); }
  // the cap: eight gores of sprang wool, felted by the bog; the knit goes round the skull
  { const cp = pal('#6d5236', { d: '#40301f', dd: '#1d1610', l: '#a5835a' }), c = hF([[0.27, -0.3], [0.33, -0.4], [0.26, -0.54], [0.06, -0.64], [-0.16, -0.66], [-0.38, -0.56], [-0.52, -0.36], [-0.54, -0.14], [-0.5, -0.05], [-0.3, -0.12], [-0.06, -0.2], [0.12, -0.26]]);
    form(f, c, CL(f, cp, { inkHeavy: 3.8, maxShade: 9, texOp: 0.14 }), () => { FL(hF([[-0.6, -0.7], [-0.3, -0.62], [-0.28, -0.3], [-0.36, 0], [-0.7, 0]]), cp.dd, 0.6); FL(hF([[-0.06, -0.62], [0.16, -0.6], [0.26, -0.46], [0.1, -0.42], [-0.08, -0.48]]), cp.l, 0.45);
      for (let r = 0; r < 7; r++) for (let i = 0; i < 17; i++) { const u = i / 16, x = -0.54 + 0.88 * u, y = -0.1 - 0.22 * u - r * 0.066 - 0.1 * Math.sin(u * 3.1) * r / 6; const p = h1([x, y]); f.line([add(p, [-3, -2.4]), add(p, [0, 1.6]), add(p, [3, -3])], 1.25, r % 3 === 2 ? cp.l : cp.dd, { op: 0.65 }); }
      fo(hF([[0.2, -0.56], [-0.1, -0.5], [-0.36, -0.38]]), 7, cp); });
    const rl = hF([[0.28, -0.325], [0.12, -0.27], [-0.08, -0.21], [-0.3, -0.13], [-0.49, -0.075]]); f.line(rl, 13, INK); f.line(rl, 9.6, cp.c); f.line(rl.map(q => add(q, [1, -2.6])), 2.4, cp.l, { op: 0.6 }); for (let i = 0; i < 20; i++) { const u = lerp(rl[Math.floor(i / 5)], rl[Math.floor(i / 5) + 1], (i % 5) / 5); f.line([add(u, [1, -4.4]), add(u, [-1, 4.4])], 1.5, cp.dd, { op: 0.75 }); }
    M.moss(f, hF([[-0.44, -0.44], [-0.3, -0.58], [-0.14, -0.64]]), 7, { hang: 9 }); }

  // ================= near arm
  F3.limb2(f, SN, EN, WN, [58, 42, 32, 36, 23], H, ['upperarm_n', 'forearm_n'], { after: dry(H, 0, 0.4) });
  M.soak(f, 'forearm_n', lp(EN, WN, 0.42), lp(EN, WN, 1.0), 33, 23, HB);
  f.bone('hand_n'); M.hand(f, WN, 1.14, 100, HB, { view: 'back', fl: 1, curls: [0.24, 0.34, 0.46, 0.6], cdir: 1, spread: 0.2, sq: 0.84, nail: 0.13, nailC: '#a89a70', thumb: [-0.7, 0.5], fat: 0.88 });
  f.bone('forearm_n'); root([lp(EN, WN, 0.94, -10), lp(EN, WN, 0.8, 4), lp(EN, WN, 0.66, 18), lp(EN, WN, 0.54, 2), lp(EN, WN, 0.44, -19)], 5);

  // ================= the cape: a sheep's skin, fleece in, pinned at the breast with a thorn; a slab of the bog still on his back
  f.bone('cape'); // the hook of the stake first, behind it
  { const st = F2.tube([[262, 372], [214, 326], [176, 290]], [17, 18, 19], {}), hk = F2.tube([[196, 308], [186, 268], [204, 244]], [15, 13, 9], { curve: true }); for (const R of [hk, st]) form(f, R.poly, { fill: W.c, shadow: W.d, light: W.l, shade: 0.35, inkW: 1.6, inkHeavy: 3.4, hatch: false, cast: false }, () => { for (let i = 0; i < 12; i++) { const t = rnd(f, 0, 1.7), v = rnd(f, -0.8, 0.8); f.stroke([R.at(t, v), R.at(t + 0.12, v), R.at(t + 0.25, v)], 1.8, i % 2 ? W.dd : W.l, { op: 0.65 }); } for (const t of [0.5, 1.1, 1.6]) f.line([R.at(t, -1), R.at(t + 0.04, 0), R.at(t, 1)], 1.6, W.dd, { op: 0.8 }); });
    f.flat(ell([174, 288], 6, 10.4, 0.76, 10), '#b79c6d', { stroke: INK, sw: 1.8 }); f.flat(ell([203, 243], 5.4, 3.6, 0.2, 9), '#b79c6d', { stroke: INK, sw: 1.5 }); }
  { const L = pal('#6f5b43', { d: '#42352a', dd: '#1e1915', l: '#a58c67' }), hem = rags(f, [[300, 420], [274, 436], [244, 440], [216, 452], [196, 440]], 26, [-0.1, 1], 14), c = [[352, 312], [366, 324], [352, 340], [334, 356], [322, 384], [310, 408], ...hem, [202, 408], [214, 372], [230, 336], [256, 306], [292, 292], [328, 292]];
    form(f, c, LE(f, L, { inkHeavy: 4, maxShade: 11 }), () => { FL([[190, 460], [190, 380], [230, 320], [262, 306], [252, 360], [240, 400], [246, 460]], L.dd, 0.5); FL([[296, 296], [340, 300], [348, 318], [318, 330], [286, 322]], L.l, 0.42);
      fo([[346, 322], [306, 346], [276, 400]], 11, L, { open: 1 }); fo([[330, 312], [282, 332], [246, 390]], 11, L, { open: 1 }); fo([[300, 304], [254, 336], [226, 400]], 10, L, { open: 1 }); fo([[352, 330], [324, 356], [304, 408]], 8, L);
      f.stitches([[262, 306], [264, 350], [256, 396], [252, 436]], '#b39a6c', 1.6); M.mudIn(f, [[190, 408], [240, 404], [300, 396], [330, 390]], 480, { op: 0.45 }); });
    // the fleece shows where the edge turns
    const e = F2.spline([[362, 330], [340, 354], [326, 384], [314, 410], ...hem.filter((_, i) => i % 3 === 0).map(q => q.slice(0, 2))], 3); G.coat(f, e.filter((_, i) => i % 2 === 0), p => (p[0] > 312 ? 0.7 : 1.75) + rnd(f, -0.4, 0.4), () => rnd(f, 8, 26), () => f.r() < 0.5 ? pal('#857a60', { d: '#4d4637', dd: '#29251d', l: '#b0a583' }) : pal('#6c624d', { d: '#40392d', dd: '#221f18', l: '#958a6b' }), { w: 0.42, sw: 1 }); }
  // the sod, moss, what has fruited there
  M.caps(f, [[262, 296, -0.25, 0.46, -3], [284, 288, 0.1, 0.62, 3]]); M.sod(f, [262, 318], -0.42, 84, 28, 26, { sd: -1, mr: 5, mh: 6, hang: 9 }); M.caps(f, [[232, 318, -0.5, 0.4]], { c: 1 }); M.shelf(f, [226, 366], 17, -1); M.shelf(f, [220, 382], 13, -1); 
  M.sacs(f, [[296, 366, 5], [288, 374, 7.4], [302, 377, 4]]);
  // the thorn that pins it
  f.line([[336, 338], [366, 330]], 5.6, INK); f.line([[336, 338], [366, 330]], 3, '#cdbf98'); f.flat(ell([334, 338.6], 4, 4, 0, 8), '#cdbf98', { stroke: INK, sw: 1.4 });
  // ================= his plait, over the shoulder
  f.bone('noose'); M.plait(f, [[352, 290], [334, 310], [316, 340], [308, 388], [304, 432]], 21, pal('#6f3c24', { d: '#43261a', dd: '#1d1210', l: '#a9623a' }));
}
module.exports = { bogBody, heroes: [{ key: 'bog_body', name: 'Bog Body', tier: 'human', w: 600, h: 820, flip: true, build: bogBody }] };
