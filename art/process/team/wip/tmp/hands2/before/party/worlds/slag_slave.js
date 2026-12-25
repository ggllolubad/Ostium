// World V, the foundry thrall (id slag_slave), redrawn (2026-12-23) on Cole's ruling: the picture is of this furnace world and of
// nothing else. A big raw-boned slag-raker of the anvil line. Every tap of the furnace has spattered him and none of it was ever
// knocked off, so the slag has grown into a hump across his back and shoulders, still hot in its seams, dripping like tallow. His
// "cage" is what the guild gives a raker: a sheet-iron hood with a fire-grate for a face, its hinge long since fused shut. The
// chain is the tap-hole chain, hooked to a harness ring at the breast; he drags the pig of iron it was cast into and swings it.
// Built facing right, chest turned to us: near = his right side. Layers: chain on the floor, far arm, far leg, trunk, near leg,
// apron, head, hood, breast chain, far fist, near chain, near arm. Bones and parents as before.
'use strict';
const G = require('./kit_forge2');
const { E, INK, F2, F3, P, HOT, pal, clip } = G;
const { add, sub, mul, lerp, rot, mix, lp, ell, frame, Fig, norm } = E;
const GY = 788;
// a shin wound in whatever there was: turns of different width and slant, one crossing back over the others, one slipped, an end hanging, skin in the gap where they part
function rags(f, a, b, wa, wb, c, skin, o = {}) { const w = t => (wa + (wb - wa) * t) / 2, gap = o.gap ?? 0.56; f.flat([lp(a, b, gap - 0.05, w(gap)), lp(a, b, gap + 0.08, w(gap)), lp(a, b, gap + 0.08, -w(gap)), lp(a, b, gap - 0.05, -w(gap))], skin.c); f.stroke([lp(a, b, gap - 0.04, w(gap)), lp(a, b, gap + 0.09, w(gap))], 2.4, INK); f.stroke([lp(a, b, gap - 0.04, -w(gap)), lp(a, b, gap + 0.09, -w(gap))], 2.4, INK); f.flat([lp(a, b, gap - 0.05, w(gap)), lp(a, b, gap + 0.01, 0), lp(a, b, gap - 0.05, -w(gap))], skin.dd, { op: 0.6 });
  const turn = (t0, t1, sl, k, bow = 0.03) => { const q = [lp(a, b, t0 - sl, w(t0) * k), lp(a, b, t0 + bow, w(t0) * 0.35), lp(a, b, t0 + bow + sl * 0.3, -w(t0) * 0.4), lp(a, b, t0 + sl, -w(t0) * k), lp(a, b, t1 + sl * 0.8, -w(t1) * k), lp(a, b, t1 + bow + sl * 0.3, -w(t1) * 0.4), lp(a, b, t1 + bow, w(t1) * 0.35), lp(a, b, t1 - sl * 0.8, w(t1) * k)]; f.part(q, F3.cloth(f, c, { fill: f.r() < 0.4 ? mix(c.c, c.d, 0.4) : c.c, shade: 0.4, maxShade: 7, inkW: 1.3, inkHeavy: 2.6, cast: false, hatch: false })); f.line([lp(a, b, t1 - 0.03 - sl * 0.7, w(t1) * 0.8), lp(a, b, t1 - 0.025 + bow, 0), lp(a, b, t1 - 0.03 + sl * 0.7, -w(t1) * 0.8)], 1, c.l, { op: 0.55 }); if (f.r() < 0.6) f.line([lp(a, b, t0 + 0.04, w(t0) * 0.5), lp(a, b, (t0 + t1) / 2 + 0.03, -w(t0) * 0.1)], 1.4, c.dd, { op: 0.6 }); };
  turn(0.84, 1.03, 0.02, 1.02); turn(0.66, 0.87, 0.06, 1.05); turn(gap - 0.18, gap - 0.02, -0.02, 1.0); turn(0.2, gap - 0.14, 0.05, 1.08); turn(0.0, 0.23, 0.015, 1.12, 0.05); turn(gap - 0.24, gap + 0.0, o.x ?? -0.17, 1.03);
  { const p = 0, s = o.side ?? -1, q = lp(a, b, 0.62, s * w(0.62) * 0.96); f.part([q, add(q, [5, 0]), add(q, [8, 10]), add(q, [5, 21]), [...add(q, [2, 17]), 1], add(q, [-1, 23]), add(q, [-2, 9])], F3.cloth(f, c, { shade: 0.3, inkW: 1.1, inkHeavy: 2, cast: false, hatch: false })); void p; } }

function slagSlave() {
  const f = new Fig(G.foeBase(503, { shadowTint: '#1c1618', mud: '#1a1412', grimeY: 700 }));
  const skin = pal('#b39a86', { d: '#6b5450', dd: '#36262a', l: '#e0cab0' }), raw = pal('#a2604a', { d: '#5c2f2a', dd: '#2e1618', l: '#cf8f70' });
  const cloth = pal('#5b5247', { d: '#312b28', dd: '#191516', l: '#8d8270' }), rag = pal('#8d8069', { d: '#4c433a', dd: '#282220', l: '#b9ab8c' }), hide = P.hide, wood = pal('#7b6242', { d: '#42321f', dd: '#1d1510', l: '#ab8b5e' });

  const PV = [250, 520], N = [346, 356], HC = [402, 334], H = 92, hF = frame(HC, 0.2, H);
  const SN = [292, 378], EN = [268, 486], WN = [336, 536], CN = [356, 541];
  const SF = [366, 396], EF = [404, 482], WF = [450, 442], CF = [464, 428];
  const HN = [240, 532], KN = [262, 650], AN = [206, 748], HF = [282, 532], KF = [346, 640], AF = [344, 750];
  f.joint('pelvis', PV).joint('torso', [254, 500], 'pelvis').joint('head', N, 'torso').joint('cage', HC, 'head');
  f.joint('upperarm_n', SN, 'torso').joint('forearm_n', EN, 'upperarm_n').joint('hand_n', WN, 'forearm_n').joint('chain', CN, 'hand_n');
  f.joint('upperarm_f', SF, 'torso').joint('forearm_f', EF, 'upperarm_f').joint('hand_f', WF, 'forearm_f').joint('chain_up', CF, 'hand_f');
  f.joint('thigh_n', HN, 'pelvis').joint('shin_n', KN, 'thigh_n').joint('foot_n', AN, 'shin_n').joint('thigh_f', HF, 'pelvis').joint('shin_f', KF, 'thigh_f').joint('foot_f', AF, 'shin_f');

  // ---- the chain on the floor and the pig of iron at its end
  f.bone('root');   // it lies where it lies: only the hanging length swings with his fist
  G.floor(f, [264, GY - 3], 178, 11, { bits: 12 });
  const fl = [[366, 762], [356, 780], [322, 782], [262, 776], [206, 784], [150, 779], [112, 776]];
  G.links(f, fl, 8.6, P.iron, { rust: true }); G.links(f, [[352, 784], [372, 778], [392, 780], [396, 787], [376, 791], [350, 789]], 8.6, P.iron, { rust: true });
  { const pig = [[36, 782], [28, 764], [38, 742], [62, 730], [92, 734], [116, 750], [122, 770], [112, 784], [74, 788]];
    G.crust(f, pig, { size: 17, col: P.slag, heat: p => Math.max(0, 1 - G.dline(p, [[44, 772], [66, 756], [84, 762], [108, 752]]) / 9), gapHot: 4.4, edgeW: 2.6 });
    f.line([[92, 736], [86, 752], [90, 770], [86, 786]], 9.5, INK); G.links(f, [[92, 734], [86, 752], [90, 770], [86, 787]], 8.6, P.iron); }

  // ---- far arm: in his own shade, the forearm bound in a scorched rag
  F3.limb2(f, SF, EF, WF, [44, 38, 27, 31, 17], pal('#8a7468', { d: '#523f40', dd: '#2a1d22', l: '#b39c88' }), ['upperarm_f', 'forearm_f'], {});
  f.bone('forearm_f'); G.windings(f, lp(EF, WF, 0.5), lp(EF, WF, 0.96), 27, 20, 4, rag);

  // ---- far leg: breeches burst at the knee, the shin wound in rag, a clog
  const far = pal('#443c36', { d: '#262020', dd: '#141012', l: '#6c6255' });
  f.bone('foot_f'); G.clog(f, AF, 84, GY - 2, pal('#604c34', { d: '#33271a', dd: '#17110c', l: '#8a704c' }));
  G.leg(f, HF, KF, AF, [70, 44, 28], far, ['thigh_f', 'shin_f'], { slump: false });
  f.bone('shin_f'); rags(f, lp(KF, AF, 0.34), lp(KF, AF, 1.02), 41, 31, pal('#6e6454', { d: '#3b342d', dd: '#1f1a19', l: '#97896f' }), { c: '#6b5046', dd: '#241816' }, { gap: 0.6, x: 0.16, side: 1 });

  // ---- the trunk, bent under the hump: one outline from seat to throat
  f.bone('torso');
  const back = [[212, 530], [198, 486], [192, 440], [198, 394], [222, 350], [262, 322], [306, 314], [342, 326]], front = [[372, 372], [386, 406], [388, 436], [376, 464], [356, 488], [344, 512], [340, 536]], tr = [...back, ...front];
  const td = f.part(tr, F3.flesh(f, skin, { shade: 0.1, maxShade: 6, inkW: 2, inkHeavy: 3.2, hatch: false }));
  clip(f, td, () => {
    G.cel(f, [[180, 300], [250, 330], [262, 390], [258, 440], [274, 486], [262, 540], [190, 540]], [[180, 330], [224, 370], [226, 440], [236, 490], [228, 540], [180, 540]], [[352, 372], [374, 380], [382, 412], [376, 444], [350, 452], [338, 420]], skin);
    // ribs under a starved flank: each a hollow and a lit bone, wrapping toward the breast
    for (let k = 0; k < 6; k++) { const y = 412 + k * 14, a = [[266 - k * 1.5, y + 14], [300, y + 9], [332 - k, y - 1], [356 - k * 3, y - 12]]; f.stroke(a, 6.5, skin.d, { op: 0.85 }); f.stroke(a.map(q => add(q, [1, 2.4])), 2.2, skin.dd, { op: 0.75 }); f.stroke(a.slice(1).map(q => add(q, [1, -4.4])), 3.6, skin.l, { op: 0.55 }); }
    f.flat([[300, 494], [334, 484], [346, 500], [336, 534], [290, 538]], skin.d, { op: 0.7 });
    // old burns: raw where the skin came away, no two alike
    for (const [q, r] of [[[[296, 452], [312, 446], [322, 456], [314, 470], [298, 468]], 1], [[[352, 408], [366, 404], [370, 418], [358, 424]], 1]]) { f.flat(q, raw.c, { op: 0.85 }); f.flat(q.map(z => lerp(q[0], z, 0.6)), raw.d, { op: 0.6 }); }
    f.flat([[250, 392], [318, 384], [322, 430], [312, 470], [330, 500], [300, 540], [220, 540]], skin.dd, { op: 0.6 });   // the near arm's shadow on him
    G.hatch(f, [[262, 336], [264, 420], [272, 500]], [[232, 344], [226, 430], [236, 510]], 16, { op: 0.4 });
  });

  // ---- near leg
  f.bone('pelvis'); f.part([[203, 506], [262, 500], [338, 508], [346, 548], [318, 584], [262, 590], [198, 562]], F3.cloth(f, cloth, { inkW: 1.6, inkHeavy: 3 }));
  f.bone('foot_n'); G.clog(f, AN, 90, GY, wood);
  G.leg(f, HN, KN, AN, [76, 50, 32], cloth, ['thigh_n', 'shin_n'], { slump: false });
  f.bone('shin_n'); rags(f, lp(KN, AN, 0.3), lp(KN, AN, 1.02), 47, 35, rag, { c: '#8d6a5a', dd: '#2e1c1a' }); 
  // a raker's knee-leather, buckled on over the breeches: he kneels at the tap-hole
  { const u = norm(sub(AN, KN)), F = q => q.map(([x, y, k]) => { const m = add(add(KN, mul(u, y)), [x, 0]); return [...m, k || 0]; }); for (const y of [-19, 20]) { const l = F([[-24, y + 3], [0, y + 5], [24, y - 1]]); f.line(l, 8.6, INK); f.line(l, 5.6, '#3a281b'); f.line(l.map(q => add(q, [0, -1.6])), 1.2, '#8a6848', { op: 0.8 }); }
    const q = F([[-4, -30], [16, -30], [29, -12], [31, 8], [22, 28], [4, 33], [-9, 18], [-12, -8]]), d = f.part(q, F3.leather(f, hide, { inkW: 1.8, inkHeavy: 3.2, hatch: false, maxShade: 7 })); clip(f, d, () => { G.cel(f, F([[-16, -34], [2, -30], [0, 6], [8, 36], [-16, 36]]), null, F([[12, -22], [24, -10], [26, 6], [15, 4]]), hide); for (const y of [-8, 8]) f.stroke(F([[-10, y + 4], [8, y], [28, y - 5]]), 3.4, hide.dd, { op: 0.7 }); }); f.stitches(F([[0, -24], [15, -24], [24, -10], [25, 8], [17, 23], [5, 27]]), '#c4a478', 1.1); G.blobs(f, [[...F([[14, 20]])[0], 4]]); }

  // ---- the apron: a scorched hide, hung from the harness and tied at the waist, its foot burnt away
  f.bone('pelvis');
  { const a = [[258, 510], [300, 516], [342, 512], [364, 548], [386, 600], [398, 652], [396, 690, 1], [384, 676], [374, 700, 1], [358, 682], [346, 694, 1], [330, 672], [318, 690, 1], [302, 668], [290, 676, 1], [278, 640], [264, 590], [254, 548]], d = f.part(a, F3.leather(f, hide, { inkW: 1.8, inkHeavy: 3.4, hatch: false, shade: 0.12, maxShade: 6 }));
    clip(f, d, () => { G.cel(f, [[250, 510], [286, 516], [292, 580], [310, 640], [316, 710], [250, 700]], [[250, 540], [268, 560], [286, 640], [290, 700], [250, 700]], [[338, 520], [352, 540], [376, 598], [384, 640], [364, 640], [346, 580]], hide);
      for (const l of [[[306, 516], [316, 580], [338, 660]], [[332, 514], [346, 574], [366, 660]], [[280, 516], [290, 576], [306, 650]]]) G.fold(f, l, 9, hide);
      f.flat([[260, 640], [300, 652], [340, 660], [380, 656], [404, 650], [404, 710], [250, 710]], '#14100e', { op: 0.62 }); f.line([[272, 634], [300, 652], [336, 656], [372, 660], [398, 654]], 2.2, HOT.deep, { op: 0.9, dash: '9 7 3 6' }); f.line([[300, 652], [336, 656], [372, 660]], 1, HOT.hot, { op: 0.8, dash: '3 13' });
      for (const q of [[[324, 582], [330, 570], [336, 588], [333, 612], [328, 600]], [[352, 618], [356, 604], [361, 622], [357, 640]], [[304, 610], [309, 600], [312, 622]]]) { const z = q.map(v => [...v, 1]); f.flat(z, '#120c0a'); f.line([z[0], z[1]], 1.1, hide.l, { op: 0.7, straight: true }); } });
    G.blobs(f, [[346, 548, 5, 0.4], [356, 556, 3.4]]);
    // the belt, dipping across him; a tin cup and a heel of bread, baked black, tied on
    F3.K; const bl = [[207, 507], [250, 518], [300, 522], [342, 515]]; f.line(bl, 14, INK); f.line(bl, 10.5, '#3c2a1c'); f.line(bl.map(q => add(q, [0, -3])), 2, '#7c5a3a', { op: 0.8 }); f.part([[286, 512], [304, 513], [304, 531], [286, 530]], { fill: P.iron.c, light: P.iron.l, shade: 0.3, inkW: 1.6, inkHeavy: 2.4, sharp: true, cast: false }); f.flat([[290, 516], [299, 517], [299, 526], [290, 525]], '#20160f'); f.line([[288, 521], [303, 522]], 2.2, P.iron.l, { straight: true });
    f.line([[226, 514], [222, 530], [224, 540]], 2.6, INK); f.line([[226, 514], [222, 530], [224, 540]], 1.2, '#a08c66'); f.part([[210, 540], [236, 540], [233, 566], [213, 566]], { fill: '#6c6a66', shadow: '#33312f', light: '#aaa69c', shade: 0.4, maxShade: 8, inkW: 1.6, inkHeavy: 2.8, hatch: false }); f.flat(ell([223, 540], 13, 3.6, 0, 12), '#191614', { stroke: INK, sw: 1.4 }); f.line([[211, 546], [202, 549], [203, 558], [212, 561]], 3.4, INK); f.line([[211, 546], [202, 549], [203, 558], [212, 561]], 1.4, '#8c8880'); }
  // the bib and its harness: two straps over the shoulders, meeting at an iron ring on the breastbone
  f.bone('torso');
  { const b = [[322, 422], [348, 412], [380, 410], [386, 440], [372, 468], [352, 494], [344, 518], [288, 522], [292, 480], [306, 446]], d = f.part(b, F3.leather(f, hide, { inkW: 1.7, inkHeavy: 3, hatch: false, shade: 0.1, maxShade: 5 }));
    clip(f, d, () => { G.cel(f, [[280, 520], [292, 480], [318, 424], [334, 424], [322, 470], [318, 524]], null, [[352, 418], [376, 416], [380, 438], [360, 462], [346, 456]], hide); for (const l of [[[352, 420], [340, 456], [330, 512]], [[376, 440], [356, 466], [340, 500]]]) G.fold(f, l, 7, hide); }); f.stitches([[326, 426], [350, 417], [376, 415]], '#b59a70', 1.1);
    for (const s of [[[366, 416], [330, 398], [300, 356], [288, 324]], [[370, 412], [364, 386], [350, 350], [336, 330]]]) { f.line(s, 14, INK); f.line(s, 10.4, '#4b3524'); f.line(s.map(q => add(q, [3, -1])), 1.8, '#94704c', { op: 0.7 }); }
    const rg = ell([368, 416], 11, 12, 0, 14); f.line([...rg, rg[0], rg[1]], 7.4, INK); f.line([...rg, rg[0], rg[1]], 4, P.iron.c); f.line(rg.slice(9, 14), 1.8, P.iron.h, { op: 0.9 }); }

  // ---- the slag: a mantle of it over back and shoulders, plate on plate, hot in the seams that move when he does
  const heatL = [[[214, 452], [232, 404], [262, 372], [300, 346], [330, 332]], [[262, 372], [276, 410], [270, 446]], [[232, 404], [206, 384]]], ht = p => Math.max(0, 1 - Math.min(...heatL.map(l => G.dline(p, l))) / 12);
  const hump = [[184, 474], [176, 446], [184, 420], [178, 392], [194, 372], [196, 346], [220, 336], [230, 312], [256, 310], [272, 292], [298, 298], [318, 288], [342, 304], [352, 324], [338, 344], [318, 352], [312, 380], [294, 398], [292, 428], [274, 444], [262, 470], [240, 466], [226, 486], [204, 482]];
  G.drips(f, [[196, 478, 30, 6], [216, 482, 46, 7, 1], [236, 474, 22, 5], [256, 468, 34, 6], [186, 462, 20, 4], [278, 446, 24, 5]]);
  G.crust(f, hump, { size: 20, heat: ht, gapHot: 5, edgeW: 2.8 });
  G.blobs(f, [[238, 316, 7], [282, 296, 6], [190, 384, 7], [186, 440, 6], [288, 430, 5], [262, 466, 5, 0.7]]);

  // ---- head: a man's face in the shade of the hood, soot-black but for where the sweat has run
  f.bone('head');
  { const n = [[322, 326], [350, 312], [376, 330], [384, 366], [374, 384], [348, 382], [328, 362]]; f.part(n, F3.flesh(f, skin, { shade: 0.3, maxShade: 12, inkW: 1.6, inkHeavy: 2.6 })); f.stroke([[352, 344], [364, 362], [368, 380]], 3, skin.dd, { op: 0.7 }); f.stroke([[372, 342], [378, 360], [378, 374]], 2.4, skin.d, { op: 0.8 });
    F2.head(f, hF, { c: '#8f7868', d: '#4e3c3a', dd: '#22181a', l: '#c5ab92' }, { gaunt: 0.9, old: 0.7, lid: 0.5, eye: '#e6dcc0', pupil: '#1b1412', mouth: 'slack', gape: 0.06, brow: 'grief', brow_: 0 });
    const hd = q => f.flat(hF(q), HOT.deep, { op: 0.42 }); hd([[0.3, 0.34], [0.42, 0.3], [0.4, 0.44], [0.3, 0.49]]); hd([[0.4, 0.12], [0.5, 0.12], [0.47, 0.17]]); for (const l of [[[0.24, 0.02], [0.22, 0.16], [0.25, 0.34]], [[0.33, 0.02], [0.33, 0.14]]]) f.stroke(hF(l), 2.6, '#c9b098', { op: 0.55 }); }

  // ---- the hood: sheet iron, a brow band, a side plate over ear and nape, a fire-grate for a face, all one with the slag on it
  f.bone('cage');
  { const I = P.iron, sh = [[-0.6, 0.02], [-0.6, -0.3], [-0.44, -0.58], [-0.12, -0.74], [0.2, -0.72], [0.44, -0.56], [0.54, -0.34], [0.3, -0.29], [0.1, -0.26], [0.08, 0.0], [0.04, 0.28], [-0.02, 0.5], [-0.28, 0.6], [-0.6, 0.66], [-0.7, 0.5]];
    G.bronze(f, hF(sh), { col: I, facet: 13, rim: 3, shade: 0.3, maxShade: 14, after: () => { f.flat(hF([[-0.7, -0.4], [-0.3, -0.3], [-0.22, 0.1], [-0.3, 0.7], [-0.8, 0.7]]), I.dd, { op: 0.5 }); f.flat(hF([[-0.1, -0.68], [0.18, -0.66], [0.38, -0.52], [0.2, -0.46], [-0.06, -0.52]]), I.l, { op: 0.55 }); for (const l of [[[-0.2, -0.3], [-0.24, -0.1], [-0.2, 0.1]], [[0.0, -0.1], [-0.04, 0.12], [-0.02, 0.3]]]) f.stroke(hF(l), 5, '#7a4526', { op: 0.6 }); } });
    // crown strap, brow band and the band at the jaw, each turned round the hood and riveted
    for (const [l, w] of [[[[-0.46, -0.5], [-0.34, -0.2], [-0.36, 0.2], [-0.46, 0.62]], 8], [[[-0.62, -0.2], [-0.3, -0.23], [0.1, -0.29], [0.56, -0.38]], 10], [[[-0.68, 0.46], [-0.4, 0.42], [-0.02, 0.38]], 8]]) { const q = hF(l); f.line(q, w + 3, INK); f.line(q, w, I.c); f.line(q.map(z => add(z, [0.6, -w * 0.26])), w * 0.24, I.h, { op: 0.6 }); f.line(q.map(z => add(z, [-0.4, w * 0.3])), w * 0.3, I.dd, { op: 0.6 }); G.rivets(f, G.alongLine(q, 5, 0.06, 0.94), 2.6, I); }
    // the grate: bars bowed out before the face, run into an upright at the front and an upright at the hinge
    const bars = [-0.18, 0.0, 0.17, 0.34, 0.5], fx = y => 0.7 - 0.5 * (y - 0.12) ** 2 * 1.6;
    for (const y of bars) { const l = hF([[0.06, y * 0.96], [0.3, y + 0.03], [0.52, y + 0.03], [fx(y), y - 0.01]]); f.line(l, 7.4, INK); f.line(l, 4.6, I.c); f.line(l.map(q => add(q, [0.4, -1.1])), 1.4, I.h, { op: 0.75 }); if (y > 0.3) f.line(l.slice(1).map(q => add(q, [0, 1.3])), 1.3, HOT.mid, { op: 0.8 }); }
    const up = hF([[0.54, -0.36], [fx(-0.1) + 0.005, -0.12], [fx(0.15), 0.15], [fx(0.4), 0.4], [0.56, 0.58]]); f.line(up, 9.6, INK); f.line(up, 6.4, I.c); f.line(up.map(q => add(q, [1.4, -0.4])), 1.8, I.h, { op: 0.8 }); const hg = hF([[0.1, -0.28], [0.08, 0.04], [0.04, 0.34], [-0.0, 0.52]]); f.line(hg, 9, INK); f.line(hg, 6, I.c); f.line(hg.map(q => add(q, [1.2, -0.4])), 1.5, I.h, { op: 0.7 });
    const ch = hF([[-0.02, 0.53], [0.26, 0.62], [0.57, 0.57]]); f.line(ch, 9, INK); f.line(ch, 6, I.c); f.line(ch.map(q => add(q, [0, 1.6])), 1.6, HOT.mid, { op: 0.7 }); f.line(ch.map(q => add(q, [0, -1.8])), 1.4, I.h, { op: 0.6 });
    G.rivets(f, [...bars.map(y => hF([[0.07, y * 0.96]])[0]), ...bars.slice(0, 4).map(y => hF([[fx(y), y - 0.01]])[0])], 2.8, I);
    // slag that ran down the crown and froze over the hinge
    G.crust(f, hF([[-0.66, -0.12], [-0.64, -0.36], [-0.5, -0.6], [-0.3, -0.72], [-0.06, -0.8], [0.12, -0.74], [0.06, -0.62], [0.12, -0.44], [0.0, -0.54], [-0.08, -0.34], [-0.18, -0.52], [-0.28, -0.3], [-0.38, -0.44], [-0.44, -0.12], [-0.54, -0.28]]), { size: 11, heat: p => Math.max(0, 1 - G.dline(p, hF([[-0.5, -0.36], [-0.24, -0.62]])) / 7), gapHot: 2.6, edgeW: 2 });
    G.drips(f, [[...hF([[0.12, -0.46]])[0], 22, 4.2], [...hF([[-0.08, -0.38]])[0], 17, 4]]); G.blobs(f, hF([[0.06, -0.12], [0.1, 0.1], [0.5, -0.4], [-0.5, 0.1]]).slice(2).map((q, i) => [...q, 4])); }

  // ---- the chain from his breast to the far fist, and its tail
  f.bone('chain_up');
  G.links(f, [[374, 426], [392, 452], [424, 458], [448, 444], [462, 430]], 8, P.iron, { rust: true });
  G.links(f, [[466, 438], [472, 470], [466, 506]], 8, P.iron); f.line([[466, 504], [474, 516], [470, 530], [456, 530], [452, 520]], 8, INK); f.line([[466, 504], [474, 516], [470, 530], [456, 530], [452, 520]], 4.6, P.iron.c); f.line([[469, 508], [475, 517], [471, 527]], 1.6, P.iron.h);
  f.bone('hand_f'); F2.grip(f, CF, -1.5, WF, 25, F3.flesh(f, pal('#94796a', { d: '#55403e', dd: '#2a1d20', l: '#c4a890' })), { nails: true, wrist: 9 }); 

  // ---- the chain he swings, plumb from the near fist
  f.bone('chain'); G.links(f, [[360, 556], [368, 620], [371, 690], [368, 750], [360, 776]], 8.8, P.iron, { rust: true });

  // ---- near arm: a raker's arm, all cord; slag has made a guard of itself from shoulder to elbow and down the outer forearm
  const A = F3.limb2(f, SN, EN, WN, [62, 50, 35, 42, 23], skin, ['upperarm_n', 'forearm_n'], { after: ({ pu, pv, h }) => {
    for (const q of [[pv(0.5, -h[3] * 0.5), pv(0.62, -h[3] * 0.1), pv(0.8, -h[4] * 0.4), pv(0.66, -h[3] * 0.8)]]) { f.flat(q, raw.c, { op: 0.85 }); f.flat(q.map(z => lerp(q[0], z, 0.55)), raw.d, { op: 0.6 }); }
    for (const k of [-0.1, 0.25]) f.stroke([pv(0.3, h[3] * k), pv(0.6, h[3] * (k + 0.1)), pv(0.96, h[4] * k)], 2, skin.d, { op: 0.8 }); } });
  const dir = (a, b) => (p, w) => p.map(([t, x]) => lp(a, b, t, x * w)), U = dir(SN, EN), V = dir(EN, WN);
  f.bone('upperarm_n');
  { const r = U([[-0.3, 0.5], [-0.32, -0.2], [-0.2, -0.8], [0.06, -1.12], [0.26, -0.84], [0.36, -0.42], [0.52, -0.5], [0.6, -0.02], [0.5, 0.3], [0.62, 0.72], [0.8, 1.06], [0.56, 1.14], [0.3, 1.2], [0.04, 1.22], [-0.18, 1.0]], 29); G.drips(f, [[...lp(SN, EN, 0.76, 24), 26, 5, 1], [...lp(SN, EN, 0.54, -12), 18, 4.4], [...lp(SN, EN, 0.58, 14), 26, 5]]); G.crust(f, r, { size: 15, heat: p => Math.max(0, 1 - G.dline(p, [lp(SN, EN, -0.1, -14), lp(SN, EN, 0.16, 6), lp(SN, EN, 0.5, 22)]) / 9), gapHot: 4.2, edgeW: 2.6 }); G.blobs(f, [[...lp(SN, EN, -0.2, 6), 6], [...lp(SN, EN, 0.02, -26), 5, 0.6]]); }
  f.bone('forearm_n');
  { const r = V([[-0.12, 0.6], [-0.06, 1.2], [0.2, 1.22], [0.5, 1.06], [0.76, 0.86], [0.8, 0.5], [0.6, 0.36], [0.5, 0.0], [0.34, 0.24], [0.2, -0.1], [0.06, 0.2]], 22); G.crust(f, r, { size: 12, heat: p => Math.max(0, 1 - G.dline(p, [lp(EN, WN, 0.0, 16), lp(EN, WN, 0.36, 16), lp(EN, WN, 0.7, 14)]) / 7), gapHot: 3.2, edgeW: 2.2 }); G.drips(f, [[...lp(EN, WN, 0.12, 24), 22, 4.6], [...lp(EN, WN, 0.4, 24), 15, 4, 1]]); }
  f.bone('hand_n'); F2.grip(f, CN, -1.62, WN, 29, F3.flesh(f, skin), { back: true, wrist: 12 }); 
  return f;
}
module.exports = { slagSlave, heroes: [{ key: 'slag_slave', name: 'Slag-Raker', tier: 'human', w: 600, h: 820, flip: true, build: slagSlave }] };
