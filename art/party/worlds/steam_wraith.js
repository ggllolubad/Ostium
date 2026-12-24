// World VIII, the Steam Wraith, redrawn (2026-12-22, night). "What rises when fire meets ice. It remembers being a man."
// A miner caught in the burst. What stands over the crack is the steam that cooked him, and it has kept his shape as far
// down as the ribs: a scalded face with the lids sealed, the mouth open on the last breath, both hands held out to be
// pulled up. Hair, back and hips have gone to vapour: ropes of it twist up out of the fissure, wind round one another for
// a waist, open into his chest and stream away behind. The heat of the deep shows between the ribs. Water runs off him.
// Facing right, chest turned to us: his right arm near, low, palm up; his left beyond, higher.
// Same bones as before: column (root) > pelvis > torso > head, arms, three wisps.
'use strict';
const Q = require('./kit_rime2');
const { E, INK, P, SFig, veil, relief, hand, head, split2, dense, clipDraw, split, side, edges } = Q;
const { add, sub, mul, lerp, rot, mix, ell, norm, frame } = E;
const GY = 790;

function steamWraith() {
  const f = new SFig(Q.base(806, 820, { grimeY: 900, inkW: 1.5, inkHeavy: 3, wobble: 1.8 }), [280, GY], 1); Q.texturesB(f);
  const C = { b: '#bcc8cc', l: '#dde5e6', h: '#f8fbfa', s: '#76858f', d: '#3b4754' }, CF = { b: '#94a3ab', l: '#b4c1c6', h: '#cfdadc', s: '#5a6975', d: '#333f4b' };
  const T1 = { b: '#dfe7e8', l: '#fbfdfc', s: '#a9b8c0', d: '#6f8290' }, T2 = { b: '#b9c6cc', l: '#dde6e8', s: '#8596a2', d: '#54667a' }, T3 = { b: '#8c9ca8', l: '#b3c0c8', s: '#637484', d: '#435364' };
  const HC = [344, 196], hA = 0.1, HF = frame(HC, hA, 98);
  const SN = [246, 312], EN = [312, 388], WN = [398, 372], SF = [330, 292], EF = [398, 316], WF = [452, 244];
  f.joint('column', [282, GY - 6]).joint('pelvis', [268, 520], 'column').joint('torso', [264, 440], 'pelvis').joint('head', [306, 262], 'torso');
  f.joint('upperarm_n', SN, 'torso').joint('forearm_n', EN, 'upperarm_n').joint('hand_n', WN, 'forearm_n').joint('upperarm_f', SF, 'torso').joint('forearm_f', EF, 'upperarm_f').joint('hand_f', WF, 'forearm_f');
  f.joint('wisp_1', [214, 330], 'torso').joint('wisp_2', [208, 392], 'torso').joint('wisp_3', [222, 450], 'torso');
  const drop = (p, s = 1) => { f.flat([add(p, [0, -7 * s]), add(p, [2.6 * s, 0]), add(p, [0, 3.4 * s]), add(p, [-2.6 * s, 0])], '#33475a'); f.flat([add(p, [0, -5.4 * s]), add(p, [1.7 * s, 0]), add(p, [0, 2.4 * s]), add(p, [-1.7 * s, 0])], '#dcebf0'); };
  const run = (p, l, w = 3) => { f.stroke([p, add(p, [1, l * 0.5]), add(p, [0, l])], w + 1.6, '#4a5e70', { op: 0.8 }); f.stroke([p, add(p, [1, l * 0.5]), add(p, [0, l - 1])], w, '#eef7f8'); drop(add(p, [0, l + 11 + f.r() * 8]), 0.7 + f.r() * 0.4); };

  // ---- what streams off his back, thinning as it climbs
  f.bone('wisp_3'); veil(f, [[[214, 500], [168, 440], [120, 380], [118, 300], [84, 230], [96, 170]], [[250, 470], [204, 424], [168, 360], [166, 290], [128, 220], [140, 160]]], T3, { n: 26, w: 11, wave: 13, op: 0.8, fade: [0.2, 0.6], lit: -1 });
  f.bone('wisp_2'); veil(f, [[[216, 440], [182, 386], [146, 330], [156, 260], [130, 190], [146, 120]], [[262, 400], [226, 352], [196, 300], [206, 236], [176, 170], [194, 96]]], T2, { n: 30, w: 11, wave: 12, op: 0.85, fade: [0.2, 0.6] });
  f.bone('wisp_1'); veil(f, [[[226, 372], [196, 330], [184, 280], [200, 220], [186, 160], [206, 100]], [[276, 330], [248, 300], [226, 262], [238, 206], [226, 150], [250, 84]]], T2, { n: 28, w: 10, wave: 10, op: 0.9, fade: [0.2, 0.6] });

  // ---- the crack it stands on, and the steam that rises from it, turning on itself like wrung cloth
  f.bone('column');
  { const Z = q => q.map(p => [p[0], p[1], 1]), floor = Z([[128, 792], [158, 784], [176, 786], [204, 776], [240, 779], [262, 772], [306, 775], [330, 770], [366, 778], [398, 777], [424, 786], [452, 791], [420, 797], [388, 796], [352, 803], [300, 800], [262, 805], [214, 799], [176, 801]]);
    f.part(floor, { fill: '#a9bac3', shadow: '#4b5c6e', light: '#e6eff1', shade: 0.4, maxShade: 6, inkW: 1.4, inkHeavy: 2.6, hatch: false, cast: false });
    for (const q of [[[204, 777], [212, 785]], [[262, 773], [258, 781]], [[366, 779], [354, 786]], [[398, 778], [404, 788]], [[176, 787], [188, 791]]]) f.line(Z(q), 1.4, '#53677a', { straight: true });
    f.part(Z([[172, 790], [204, 785], [220, 788], [250, 780], [284, 784], [318, 778], [342, 785], [396, 787], [362, 791], [330, 795], [288, 793], [250, 797], [222, 793]]), { fill: '#160b08', shade: 0.2, inkW: 1.6, inkHeavy: 2.6, cast: false, hatch: false }); Q.glow(f, [284, 784], 74, 16, P.lamp, 0.5); f.flat(Z([[204, 789], [250, 785], [290, 787], [338, 783], [370, 788], [326, 791], [282, 790], [240, 793]]), '#c4561b'); f.flat(Z([[236, 789], [282, 787], [334, 786], [290, 789]]), '#ffc874');
    for (const q of [[[172, 790], [150, 786], [140, 789]], [[396, 787], [416, 784], [430, 788]]]) f.line(Z(q), 1.8, INK, { straight: true }); }
  // the column: narrow where it leaves the ice, wrung once on itself, opening toward the ribs
  const TW = { b: '#cdd8dc', l: '#eef4f4', s: '#9fb0ba', d: '#6b7f90' };
  veil(f, [[[292, 790], [316, 752], [352, 716], [350, 668], [306, 632], [256, 590], [226, 540], [214, 480]], [[312, 788], [344, 752], [386, 712], [384, 660], [340, 616], [296, 574], [268, 530], [256, 470]]], T3, { n: 34, w: 10, wave: 6, fine: 0.7, hot: 0.07, fade: [0.05, 0.3] });
  veil(f, [[[266, 790], [246, 752], [206, 718], [196, 668], [222, 620], [276, 584], [306, 536], [318, 470]], [[288, 790], [276, 752], [246, 718], [240, 674], [270, 634], [322, 598], [352, 546], [350, 470]]], TW, { n: 46, w: 11, wave: 6, fine: 0.7, hot: 0.08, fade: [0.05, 0.3] });
  veil(f, [[[276, 790], [286, 756], [278, 724], [240, 686], [206, 640], [196, 590], [200, 530], [212, 466]], [[298, 790], [318, 754], [322, 716], [292, 672], [262, 630], [258, 584], [262, 530], [280, 466]]], T1, { n: 54, w: 11, wave: 6, fine: 0.7, hot: 0.07, fade: [0.05, 0.3] });
  veil(f, [[[318, 640], [316, 600], [296, 560], [284, 520], [290, 466]], [[356, 640], [372, 596], [364, 548], [344, 510], [340, 456]]], T2, { n: 26, w: 10, wave: 6, fine: 0.7, fade: [0.4, 0.3] });
  // billows rolling off the turn of it
  const roll = (c, r, a0, dir, T, n = 13) => { const g = k => Array.from({ length: 7 }, (_, i) => { const a = a0 + dir * i * 0.62, q = r * k * (1 - i * 0.085); return add(c, [Math.cos(a) * q, Math.sin(a) * q * 0.86]); }); veil(f, [g(1), g(0.52)], T, { n, w: 8, wave: 3, fine: 0.8, fade: [0.25, 0.35], lit: -1 }); };
  roll([362, 664], 40, 2.0, -1, T2); roll([208, 706], 36, 1.2, 1, T3); roll([206, 588], 46, 1.0, 1, TW, 15);
  roll([346, 744], 24, 2.0, -1, T1, 9); roll([230, 752], 20, 1.2, 1, T2, 8);
  f.bone('pelvis');
  veil(f, [[[208, 600], [196, 550], [206, 510], [228, 480], [240, 450]], [[270, 620], [262, 560], [262, 520], [272, 480], [280, 446]], [[344, 600], [348, 550], [336, 510], [326, 478], [326, 440]]], T1, { n: 40, w: 11, wave: 9, fine: 0.6, fade: [0.5, 0.45] });

  // ---- the far arm
  const armC = (S, El, W, ws, K, bones, r, after) => { const u = norm(sub(S, El)), v = norm(sub(W, El)); split(f, () => {
    const pts = Q.K.chain([S, lerp(S, El, 0.92), lerp(El, W, 0.1), W], [ws[0], ws[1], ws[1] * 1.02, ws[2]], { steps: 8, bp: [[0, 0.4, 0.12, 0.2], [2, 0.22, 0.3, 0.2]], bq: [[0, 0.45, 0.16, 0.2], [2, 0.25, 0.14, 0.2], [1, 0.4, 0.12, 0.4]] }), d = f.part(pts, { fill: K.b, shadow: K.s, light: K.l, shade: 0.4, maxShade: 11, hatch: false, inkW: 0, cast: false, gritOp: 0.3 });
    const n1 = [-u[1], u[0]], n2 = [-v[1], v[0]], s1 = n1[1] < 0 ? 1 : -1, s2 = n2[1] < 0 ? 1 : -1, a = (t, k) => add(lerp(S, El, t), mul(n1, s1 * k * ws[0] / 2)), b = (t, k) => add(lerp(El, W, t), mul(n2, s2 * k * ws[1] / 2)), T5 = [K.h, K.l, K.b, K.s, K.d];
    relief(f, d, E.bbox(pts), [{ p: [S, lerp(S, El, 0.5), El], r: [ws[0] * 0.56, ws[0] * 0.5, ws[1] * 0.52], h: 1 }, { p: [El, lerp(El, W, 0.3), W], r: [ws[1] * 0.52, ws[1] * 0.62, ws[2] * 0.52], h: 1 }, { c: a(0.5, 0.35), rx: ws[0] * 0.85, ry: ws[0] * 0.26, a: Math.atan2(u[1], u[0]), h: ws[0] * 0.2, add: true }, { p: [a(0.18, -0.12), a(0.55, -0.2), a(0.86, -0.02)], r: [5, 6, 4], h: 0.9, add: true, k: -1 }, { p: [b(0.0, -0.05), b(0.36, 0.0), b(0.86, 0.06)], r: [4, 5, 4], h: 0.9, add: true, k: -1 }, { p: [b(0.1, -0.62), b(0.5, -0.5), b(0.96, -0.2)], r: [4, 4.4, 4], h: 0.9, add: true }, { c: add(El, mul(norm(add(u, v)), -ws[1] * 0.3)), rx: ws[1] * 0.26, ry: ws[1] * 0.26, h: ws[1] * 0.18, add: true }, { p: [b(0.6, 0.3), b(0.78, 0.36), b(0.97, 0.3)], r: [2.6, 3, 3], h: 1, add: true }], T5, { step: 2, soft: 8, th: [0.92, 0.72, 0.42, 0.16], hatch: 6, hw: 1.6, hl: 15, noise: 0.03 }); if (after) clipDraw(f, d, () => after(a, b));
    edges(f, pts, p => E.len(sub(p, S)) < r || E.len(sub(p, W)) < 7, 1.5, 3); }, [[bones[0], side(El, u, ws[1] * 0.6)], [bones[1], side(El, v, ws[1] * 0.6)]]); };
  armC(SF, EF, WF, [44, 30, 19], CF, ['upperarm_f', 'forearm_f'], 20);
  f.bone('hand_f'); require('./kit_fist').openBack(f, WF, -0.95, 80, CF, { fade: 0.07, relief: {}, palm: false, flip: true, spread: 0.22, curls: [0.08, 0.14, 0.2, 0.3], cdir: 1, thumb: [-0.95, 0.1], sq: 0.84 });
  for (const [t, l] of [[0.35, 26], [0.7, 18]]) { f.bone('forearm_f'); run(add(lerp(EF, WF, t), [6, 9]), l, 2.4); }

  // ---- the trunk: a starved chest, turned to us; behind and below it gives way to steam
  f.bone('torso');
  const tr = [[258, 288], [292, 270], [322, 272], [346, 292], [354, 330], [348, 372], [330, 412], [318, 452], [300, 486], [262, 494], [226, 478], [214, 430], [206, 380], [212, 332], [230, 302]];
  { const d = f.part(tr, { fill: C.b, shadow: C.s, light: C.l, shade: 0.28, maxShade: 20, hatch: false, inkW: 0, cast: false, gritOp: 0.3 });
    const ribP = i => { const y = 344 + i * 18; return [[222 - i * 1.5, y - 30 + i * 2], [262, y - 13], [296, y - 3], [322, y - 7], [346 - i * 4, y - 23]]; };
    relief(f, d, E.bbox(tr), [{ c: [276, 372], rx: 86, ry: 118, h: 80, a: 0.06 }, { c: [304, 318], rx: 48, ry: 36, h: 24, add: true, a: 0.1 }, { c: [334, 318], rx: 26, ry: 32, h: 12, add: true }, ...[0, 1, 2, 3, 4].map(i => ({ p: ribP(i), r: [6, 6.6, 6.6, 6, 4], h: 0.9, add: true })), { p: [[326, 300], [324, 360], [314, 404]], r: [6, 6, 5], h: 0.8, add: true, k: -1 }, { c: [288, 452], rx: 46, ry: 44, h: 22, add: true, k: -1 }, { p: [[262, 300], [292, 292], [322, 286]], r: [6, 6.4, 6], h: 1.1, add: true }, { p: [[264, 311], [296, 304], [322, 298]], r: [7, 8, 7], h: 0.9, add: true, k: -1 }, { p: [[334, 288], [350, 298]], r: [5, 5], h: 1.1, add: true }], [C.h, C.l, C.b, C.s, C.d], { step: 2.4, soft: 12, th: [0.92, 0.72, 0.42, 0.14], hatch: 7, hw: 1.7, hl: 17, noise: 0.03 });
    clipDraw(f, d, () => {
      // the deep's heat between the ribs: the far cage in front, the near one curving back out of sight
      const rib = i => { const y = 344 + i * 18; return [[238 - i * 1.5, y - 22 + i * 2], [262, y - 4], [296, y + 6], [322, y + 2], [346 - i * 4, y - 14]]; };
      for (let i = 0; i < 5; i++) { const r = rib(i), up = r.map(p => add(p, [0, -5.4])), lo = r.map((p, k) => add(p, [0, k === 0 || k === 4 ? -3 : 3.4])); f.flat([...up.map(p => add(p, [0, 2.4])), ...lo.slice().reverse()], '#2a1512'); if (i < 4) { Q.glowLine(f, r.slice(1, 4), 11, P.lamp, 0.3); f.stroke(r.slice(1).map(p => add(p, [0, -1])), 5, '#b84d17'); f.stroke([r[1], r[2], r[3]].map(p => add(p, [6, -1])), 2.6, '#ffc36a'); } }
      f.stroke([[266, 311], [296, 303], [324, 297]], 2.6, INK, { op: 0.7 }); f.stroke([[272, 336], [298, 345], [324, 339]], 2.2, INK, { op: 0.6 });
    });
    edges(f, dense(tr, 6), p => p[1] > 440 || p[0] < 236 || (p[1] < 290 && p[0] > 270 && p[0] < 336), 1.6, 3.2); }
  // the belly already steam: strands climbing over the lowest ribs
  veil(f, [[[206, 500], [212, 460], [222, 430], [226, 390], [214, 350]], [[262, 510], [264, 474], [270, 446], [268, 420], [262, 396]], [[326, 500], [322, 470], [326, 440], [334, 416], [336, 396]]], T1, { n: 34, w: 9, wave: 9, fine: 0.6, fade: [0.3, 0.6] });
  run([336, 384], 24); run([300, 446], 20, 2.6);

  // ---- the near arm: the shoulder rising out of vapour
  armC(SN, EN, WN, [54, 36, 22], C, ['upperarm_n', 'forearm_n'], 30, (a, b) => { split2(f, [a(0.62, 0.2), a(0.84, 0.1), b(0.06, 0.3), b(0.3, 0.2)], 3, { glowOp: 0.2, lipCol: '#ffffff' }); });
  f.bone('upperarm_n'); veil(f, [[[286, 316], [262, 296], [236, 296], [212, 280], [196, 246], [204, 210]], [[256, 356], [234, 338], [212, 332], [190, 304], [174, 262], [180, 220]]], T1, { n: 26, w: 8, wave: 6, fade: [0.35, 0.5] });
  f.bone('forearm_n'); run(add(lerp(EN, WN, 0.12), [2, 18]), 30, 3.2); run(add(lerp(EN, WN, 0.55), [0, 14]), 20, 2.6);
  f.bone('hand_n'); require('./kit_fist').openPalm(f, add(WN, [3, 0]), -0.2, 88, C, { was: [WN, -0.2, 88, C, { relief: {}, palm: true, flip: false, spread: 0.2, curls: [0.34, 0.3, 0.26, 0.3], cdir: -1, thumb: [-0.9, 0.3], sq: 0.72 }], fade: 0.07, relief: {}, flip: true, spread: 0.2, curls: [0.34, 0.3, 0.26, 0.3], cdir: -1, thumb: [-0.9, 0.3], sq: 0.84 }); run([434, 384], 26, 2.8); run([472, 366], 18, 2.2);

  // ---- the head: neck strained, face scalded, lids sealed, hair gone up in steam
  f.bone('head');
  { const n = HF([[-0.26, 0.2], [-0.3, 0.5], [-0.5, 0.82], [-0.2, 0.98], [0.1, 0.92], [0.12, 0.7], [0.1, 0.5], [0.16, 0.4]]), d = f.part(n, { fill: C.b, shadow: C.s, light: C.l, shade: 0.2, maxShade: 3, hatch: false, inkW: 0, cast: false }); relief(f, d, E.bbox(n), [{ p: HF([[-0.12, 0.3], [-0.12, 0.6], [-0.2, 0.95]]), r: [21, 22, 36], h: 1 }, { p: HF([[-0.12, 0.34], [-0.02, 0.6], [0.04, 0.92]]), r: [5, 6, 5], h: 1, add: true }, { p: HF([[0.02, 0.5], [0.04, 0.7]]), r: [5, 6], h: 0.8, add: true, k: -1 }], [C.h, C.l, C.b, C.s, C.d], { step: 2, soft: 8, th: [0.92, 0.7, 0.42, 0.16], hatch: 6, hw: 1.5, hl: 14, noise: 0.03 });
    edges(f, dense(n, 6), p => p[1] > HF([[0, 0.82]])[0][1] || p[1] < HF([[0, 0.38]])[0][1], 1.5, 3); }
  const hd = head(f, HF, C, { open: 0.75, relief: {}, eye: 'shut', gaunt: 0.9, brow: 0.7, browCol: '#8fa0aa', nose: [0.0, 0.01], mouth: '#1c0d0b', over: () => {
    for (const [c, r, a] of [[[-0.02, 0.06], 0.07, 0.3], [[0.1, -0.3], 0.06, 0.6], [[-0.2, -0.12], 0.09, 1], [[0.2, 0.42], 0.05, 0.2]]) { const q = ell(c, r * 1.3, r * 0.8, a, 9).map((p, i) => [p[0] + (i % 2 ? 0.012 : -0.01), p[1] + (i % 3 ? 0.008 : -0.012)]); f.flat(HF(q), '#8f6f6c', { op: 0.55 }); f.line(HF(q.slice(0, 6)), 1.2, '#4e3a3e', { op: 0.7 }); }   // scalds, the skin loose at their edges
    split2(f, HF([[0.08, -0.5], [0.12, -0.34], [0.06, -0.2], [0.1, -0.12]]), 2.8, { glowOp: 0.2, lipCol: '#fff' }); } });
  f.stroke(HF([[0.24, 0.27], [0.3, 0.3], [0.34, 0.29]].map(hd.J)), 3, '#c4561b', { op: 0.9 });
  // breath out of the open mouth, rising: it does not stop
  veil(f, [HF([[0.38, 0.33], [0.5, 0.33], [0.6, 0.24], [0.62, 0.06], [0.54, -0.12], [0.6, -0.34]]), HF([[0.37, 0.37], [0.54, 0.39], [0.7, 0.28], [0.75, 0.08], [0.68, -0.1], [0.76, -0.3]])], T1, { n: 9, w: 5, wave: 4, op: 0.75, fine: 0.8, fade: [0.15, 0.6] });
  veil(f, [HF([[0.26, -0.44], [0.1, -0.56], [-0.02, -0.72], [-0.02, -0.92], [-0.12, -1.12]]), HF([[-0.04, -0.4], [-0.2, -0.54], [-0.3, -0.74], [-0.28, -0.94], [-0.4, -1.16]]), HF([[-0.24, -0.16], [-0.44, -0.32], [-0.56, -0.56], [-0.54, -0.8], [-0.68, -1.02]]), HF([[-0.28, 0.18], [-0.5, 0.06], [-0.66, -0.16], [-0.68, -0.42], [-0.86, -0.7]])], T1, { n: 62, w: 7.5, wave: 6, fade: [0.12, 0.6] });
  run(hd.one(hd.J([0.34, 0.5])), 22, 2.8); run(hd.one([0.49, 0.15]), 12, 2); f.stroke(HF([[0.2, -0.03], [0.21, 0.06], [0.19, 0.16]]), 2.6, '#f4fbfb'); f.stroke(HF([[0.215, -0.03], [0.226, 0.06], [0.205, 0.16]]), 1.2, C.d, { op: 0.8 });
  return f;
}

module.exports = { heroes: [{ key: 'steam_wraith', name: 'Steam Wraith', tier: 'human', w: 600, h: 820, flip: true, build: steamWraith }] };
