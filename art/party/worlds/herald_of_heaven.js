// World XV, the Herald of Heaven, redrawn (2026-12-23). "It was sent to sound the end of the world. It is still sounding it. This is how long that
// takes." Young, slight, all breath: chest lifted, weight on the back foot, one long straight trumpet levelled at whoever comes. The strike ran
// the mouthpiece into the lips and it cannot stop. The near hand carries the tube from below; the far one still has the next proclamation.
// 3D: faces right, chest a third to us. The herald's tabard is two boards of black cloth joined at the shoulder and open at the side; in the
// opening one sees the ribs and the crack across them. Both wings half up, thrown back by the note.
'use strict';
const Q = require('./kit_skyB');
const { E, INK, H, sky, head, hand, fist, dense, clipDraw, split, side, GOLD, GOLDF, STONE, ROBE, MARB, PLUM, LEA, VIO, dk, skinOf, T, Z } = Q;
const { add, sub, mul, lerp, rot, mix, ell, norm, frame } = E;
function herald() {
  const K = sky(1532, 820, [500, 790], 1, 1), { f, solid, gild, cyl, plate, wire } = K, GY = 790;
  const SKIN = skinOf(MARB, '#8f6474'), MF = dk(MARB, 0.3), HT = 104, HC = [444, 188], hA = -0.1, HF = frame(HC, hA, HT), h1 = p => HF([p])[0];
  const Pv = [470, 470], SN = [404, 292], EN = [520, 340], WN = [596, 232], SF = [470, 284], EF = [534, 386], WF = [606, 452], HN = [452, 476], KN = [432, 620], AN = [398, 750], HF_ = [492, 470], KF = [552, 610], AF = [606, 748];
  Q.humanJoints(f, { P: Pv, T: [464, 440], N: [420, 262], SN, EN, WN, SF, EF, WF, HN, KN, AN, HF: HF_, KF, AF });
  const tm = h1([0.42, 0.275]), ta = -0.055, tF = frame(tm, ta, 1), t1 = p => tF([p])[0], gp = t1([128, 0]);
  f.joint('trumpet', WN, 'hand_n').joint('banner', t1([300, 4]), 'trumpet').joint('skirt', [462, 436], 'pelvis').joint('satchel', [430, 446], 'pelvis').joint('halo', [424, 112], 'head');
  const wn = { S: [384, 304], E: [300, 236], W: [246, 104], T: [44, 196] }, wf = { S: [418, 280], E: [366, 196], W: [352, 84], T: [196, 40] };
  f.joint('wing_n_1', wn.S, 'torso').joint('wing_n_2', wn.E, 'wing_n_1').joint('wing_n_3', wn.W, 'wing_n_2').joint('wing_f_1', wf.S, 'torso').joint('wing_f_2', wf.E, 'wing_f_1').joint('wing_f_3', wf.W, 'wing_f_2');

  // ================= wings: the far one up, the near one half open behind him, both singed at the ends
  K.openWing(wf, 112, -1, ['wing_f_1', 'wing_f_2', 'wing_f_3'], { t: dk(PLUM, 0.42), lack: [3], back: 2.5 });
  K.openWing(wn, 150, -1, ['wing_n_1', 'wing_n_2', 'wing_n_3'], { lack: [5], back: 2.05 });
  f.bone('wing_n_2'); K.burn([272, 176], 2.2, 130, 4, { in: null, dep: 2 });

  // ================= halo, behind the hair
  f.bone('halo'); K.halo([416, 108], 78, 24, -0.36, 11, [[2.5, 3.9, [-8, 0]], [4.15, 5.75, [2, -8]], [0.1, 1.2, [10, 6]]]);

  // ================= legs: long, bare, the weight on the one behind
  K.leg(HF_, KF, AF, 54, MF, '_f', [588, GY - 2], [648, GY], [680, GY], { nail: MF[2] }); K.leg(HN, KN, AN, 58, MARB, '_n', [378, GY - 2], [440, GY], [472, GY], { nail: MARB[2] });
  K.burn([436, 660], 1.7, 90, 4, { bone: 'shin_n', dep: 3 });

  // ================= what he wears below the girdle: a grey under-tunic, the tabard's back board behind, the front board over all
  f.bone('skirt');
  { const o = [[414, 440], [460, 450], [516, 436], [534, 500], [556, 580], [566, 634, 1], [540, 628], [524, 646, 1], [496, 632], [476, 652, 1], [450, 634], [428, 648, 1], [402, 628], [380, 634, 1], [396, 560], [408, 496]];
    K.cloth(o, [{ p: [[466, 440], [470, 640]], r: [54, 92], h: 0.86 }], [[[[424, 452], [410, 540], [396, 632]], 11], [[[446, 456], [444, 540], [436, 640]], 12], [[[470, 456], [482, 540], [486, 640]], 11, -1], [[[506, 446], [530, 540], [546, 630]], 12, -1]], ['#aaa4b2', '#77717f', '#514c5a', '#332f3c', '#1b1822'], { dust: [[360, 660], [380, 618], [480, 632], [580, 620], [580, 660]], open: p => p[1] < 448 }); }

  // ================= the trunk: lifted, ribs standing, the crack across them
  f.bone('torso');
  const TR = [[404, 262], [446, 258], [482, 274], [500, 304], [508, 348], [504, 396], [512, 446], [464, 456], [416, 446], [404, 400], [386, 350], [378, 306], [386, 278]];
  solid(TR, [{ p: [[438, 300], [446, 372], [464, 450]], r: [66, 58, 50], h: 0.84 }, { c: [470, 318], rx: 40, ry: 32, h: 12, add: true }, { p: [[402, 288], [424, 276], [470, 274]], r: [8, 7, 7], h: 1, add: true }, ...[0, 1, 2, 3, 4].flatMap(i => [{ p: [[392 + i * 3, 330 + i * 17], [430 + i * 2, 346 + i * 16], [478, 342 + i * 12]], r: [5, 6, 4], h: 0.95, add: true }, { p: [[392 + i * 3, 339 + i * 17], [430 + i * 2, 355 + i * 16], [478, 351 + i * 12]], r: [4, 5, 3], h: 1.05, add: true, k: -1 }]), { c: [470, 420], rx: 34, ry: 26, h: 9, add: true, k: -1 }, { p: [[410, 440], [430, 448]], r: [10, 10], h: 0.7, add: true }], MARB, { open: p => p[1] > 446 || p[1] < 266, after: () => { K.burn([468, 280], 1.9, 150, 4.6, { in: null, dep: 3 }); } });
  K.rift([[392, 372], [414, 366], [436, 378], [462, 370], [486, 380]], 15, { t: MARB }); K.crack([414, 366], -1.7, 44, 4, { t: MARB }); K.crack([440, 380], 1.4, 50, 4, { t: MARB });
  // the back board of the tabard, seen edge-on down his spine
  { const o = [[396, 258], [380, 274], [370, 312], [374, 360], [390, 410], [402, 446], [414, 446, 1], [408, 404], [396, 352], [392, 310], [402, 282], [414, 264]]; K.cloth(o, [{ p: [[388, 270], [382, 340], [406, 446]], r: [16, 15, 12], h: 0.8 }], [], ROBE, {}); K.hemGilt([[406, 276], [395, 310], [399, 352], [411, 404], [417, 444]], 5.4); }
  f.bone('skirt'); { const o = [[400, 446], [416, 450], [412, 520], [402, 600], [388, 676, 1], [366, 662], [346, 672, 1], [362, 600], [384, 510]]; K.cloth(o, [{ p: [[406, 446], [374, 670]], r: [16, 30], h: 0.7 }], [[[[404, 456], [390, 560], [366, 660]], 8]], ROBE, { dust: [[340, 690], [346, 650], [394, 650], [394, 690]] }); K.hemGilt([[415, 456], [410, 520], [399, 600], [385, 668]], 5.4); }

  // ================= the far arm: comes round the front board, hand at the hip on a sealed roll
  K.bare([SF, EF, WF], [24, 20, 16, 16.5, 9.2], MF, ['upperarm_f', 'forearm_f'], { in: 1 }); K.burn([530, 392], 0.75, 70, 3.4, { bone: 'forearm_f', dep: 2 });
  f.bone('hand_f'); { const c = [622, 462], a = -1.15, R = frame(c, a, 1); gild([...R([[-64, -11], [58, -11]]).map(p => [...p, 1]), ...R([[58, 11], [-64, 11]]).map(p => [...p, 1])], [{ p: R([[-80, 0], [80, 0]]), r: [12, 12], h: 1 }], ['#f4ead0', '#cdbf9f', '#a0917a', '#665a56', '#332c33'], { wear: 0, fine: 2, laps: 0.4 }); { const e = R(ell([58, 0], 4.4, 11, 0, 14)); f.flat(e, '#e8dcc0', { stroke: INK, sw: 1.7 }); f.line(R([[58, -7], [60.5, -2], [58, 3], [56.4, 0], [58, -2.4]]), 1.3, '#5a4d4a'); }
    for (const x of [-46, 30]) f.line(R([[x, -11.5], [x + 3, 0], [x, 11.5]]), 4, '#8e241b'); const s0 = R([[-46, 8]])[0]; f.line([s0, add(s0, [3, 16]), add(s0, [0, 30])], 3.6, '#8e241b'); f.part(ell(add(s0, [0, 36]), 10, 9.4, 0, 9).map((p, i) => add(p, [(i % 3) - 1, (i % 2) * 1.6])), { fill: '#8e241b', shadow: '#3d0e10', light: '#d0614c', shade: 0.4, maxShade: 4, inkW: 1.4, inkHeavy: 2.6, hatch: false, cast: false }); f.line([add(s0, [-4, 36]), add(s0, [0, 31]), add(s0, [4, 37]), add(s0, [0, 40])], 1.4, '#3d0e10'); require('./kit_fist').regrasp(f, [WF, c, a, 38], WF, c, a, 37, skinOf(MF), { side: 'r', view: 'palm', el: EF, name: 'herald f' }); }

  // ================= the front board: hangs from the shoulder over the lifted breast, belted, falls straight past the thigh
  f.bone('torso');
  { const o = [[420, 262], [448, 264], [482, 270], [506, 294], [520, 340], [522, 390], [526, 446], [460, 452, 1], [456, 400], [454, 350], [448, 310], [432, 282]]; K.cloth(o, [{ p: [[472, 290], [490, 350], [494, 450]], r: [36, 38, 36], h: 0.85 }, { c: [492, 322], rx: 28, ry: 40, h: 11, add: true }], [[[[470, 286], [474, 360], [480, 446]], 7], [[[500, 330], [500, 390], [504, 446]], 7, -1]], ROBE, { open: p => p[1] > 444 }); K.hemGilt([[430, 280], [446, 310], [452, 350], [454, 400], [458, 450]], 6.4); K.hemGilt([[436, 262], [458, 270], [480, 270]], 7); K.burn([486, 276], 1.7, 120, 4, { dep: 3 }); }
  f.bone('skirt');
  { const o = [[456, 446], [526, 440], [540, 520], [556, 610], [566, 694, 1], [546, 688], [530, 706, 1], [508, 692], [490, 704, 1], [470, 690], [452, 696, 1], [450, 610], [452, 520]]; f.bone('skirt'); K.cloth(o, [{ p: [[492, 440], [508, 700]], r: [42, 64], h: 0.8 }], [[[[470, 454], [470, 570], [468, 690]], 10], [[[494, 454], [506, 570], [508, 696]], 11, -1, 0.8], [[[518, 450], [532, 570], [548, 690]], 10, -1]], ROBE, { dust: [[440, 720], [444, 672], [510, 682], [574, 672], [580, 720]], after: () => {
      const c = [502, 604]; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 - 1.57, p = add(c, [Math.cos(a) * 24, Math.sin(a) * 32]); f.line([c, p], 4.6, '#0c0a11'); f.line([c, p], 3, GOLD[2], { dash: '4 1.4' }); f.flat(ell(p, 5, 5.6, 0, 7), GOLD[1], { stroke: '#0c0a11', sw: 1.4 }); } K.burn([538, 470], 1.5, 150, 4.4, { in: null, dep: 3 }); } }); K.hemGilt([[458, 456], [455, 530], [454, 610], [457, 684], [470, 680], [490, 693], [508, 681], [530, 694], [545, 677], [558, 682], [549, 610], [534, 520], [522, 452]], 6.6); }
  // the girdle: a plaited cord, its ends at the near hip
  f.bone('pelvis'); { const g = [[408, 440], [432, 448], [464, 450], [500, 446], [522, 438]]; Q.H.F3.rope(f, g, 9, { col: '#a08a5a' }); }
  // baldric over the far shoulder to the near hip, and the satchel of proclamations on it
  f.bone('torso'); K.strap([[486, 266], [462, 320], [434, 384], [414, 442]], 13, LEA, { in: K.region('torso'), buckle: 0.4, metal: GOLD });
  f.bone('satchel');
  { for (const [x, y, a, l, w] of [[400, 446, -1.9, 44, 8], [416, 444, -1.62, 52, 9], [434, 446, -1.42, 42, 8], [450, 450, -1.2, 40, 7.4]]) { const b = [x, y + 14], e = add([x, y], rot([l * 0.6, 0], a)); cyl(b, e, w, w, ['#f0e5ca', '#cabb9a', '#9c8d76', '#625650', '#322b30']); f.flat(ell(e, w * 0.98, w * 0.42, a + 1.571, 12), '#dccfb0', { stroke: INK, sw: 1.5 }); f.line([add(e, [-w * 0.4, 0]), add(e, [0, -1.4]), add(e, [w * 0.35, 0.6])], 1.2, '#5a4d4a'); }
    const o = [[388, 454], [420, 462], [462, 458], [470, 500], [460, 532], [424, 542], [392, 530], [382, 494]]; solid(o, [{ c: [426, 500], rx: 58, ry: 52, h: 26 }], LEA, {}); const fl = [[384, 452], [424, 462], [466, 456], [470, 488], [446, 508], [422, 516], [398, 506], [380, 484]]; solid(fl, [{ c: [424, 482], rx: 58, ry: 44, h: 24 }], LEA, { after: () => { f.line([[388, 482], [402, 499], [423, 508], [444, 501], [462, 484]], 1.4, LEA[0], { dash: '4 3' }); K.burn([396, 462], 0.9, 60, 3, { in: null, dep: 2 }); } }); gild([[414, 502], [434, 502], [436, 518], [424, 526], [412, 518]], [{ c: [424, 512], rx: 15, ry: 15, h: 8 }], GOLD, { wear: 1, fine: 0 }); const s = [448, 512]; f.line([s, add(s, [2, 16]), add(s, [-1, 30])], 3.4, '#8e241b'); f.part(ell(add(s, [-1, 36]), 8.4, 8, 0, 8), { fill: '#8e241b', shadow: '#3d0e10', light: '#d0614c', shade: 0.4, maxShade: 4, inkW: 1.3, inkHeavy: 2.4, hatch: false, cast: false }); }

  // ================= neck and head: the note comes from here
  f.bone('head');
  K.neck([[386, 288], [394, 252], [404, 214], [452, 224], [470, 246], [474, 272], [462, 296], [424, 304]], [430, 280], [434, 214], 27, 24, MARB, { jaw: 0.45, open: undefined, after: () => { K.burn([462, 236], 1.8, 80, 4.6, { in: null, dep: 3 }); } });
  f.bone('torso'); K.hemGilt([[404, 268], [420, 282], [444, 288], [468, 280], [482, 270]], 6.4); f.bone('head');
  const HR = ['#e9dcc0', '#b9a583', '#857058', '#514244', '#2a2230'];
  H.mane(f, [[-0.42, 0.06, 2.9, 0.42], [-0.45, -0.1, 3.2, 0.5], [-0.42, -0.24, 3.5, 0.56], [-0.34, -0.38, 3.85, 0.6], [-0.22, -0.48, 4.2, 0.62], [-0.08, -0.53, 4.5, 0.6], [0.06, -0.52, 4.75, 0.54], [0.18, -0.48, 5.0, 0.42]].map(([x, y, a, l], i) => { const p = h1([x * 0.8, y * 0.8]), a2 = a + hA, L = l * HT; return [[p, add(p, rot([L * 0.35, i % 2 ? 5 : -5], a2)), add(p, rot([L * 0.7, i % 2 ? -5 : 5], a2 - 0.1)), add(p, rot([L, i % 2 ? 3 : -4], a2 - 0.16))], 17, i % 3 === 1 ? 2 : 3]; }), HR, { sw: 1.7 });
  head(f, HF, SKIN, { relief: { step: 1.6, noise: 0.03 }, eye: 'shut', gaunt: 0, wide: -0.3, brow: 0.5, browCol: '#8a7458', age: 0, nose: [-0.035, -0.02], over: () => {
    // the cheek held full of breath, tight and shining, with the burn running back over it from the lip
    f.flat(HF([[0.05, 0.12], [0.18, 0.08], [0.3, 0.16], [0.33, 0.27], [0.24, 0.36], [0.1, 0.34], [0.03, 0.24]]), MARB[1], { op: 0.85 }); f.flat(HF([[0.12, 0.13], [0.22, 0.12], [0.28, 0.2], [0.2, 0.24], [0.12, 0.2]]), MARB[0], { op: 0.9 }); f.stroke(HF([[0.0, 0.26], [0.08, 0.39], [0.22, 0.41], [0.32, 0.35]]), 3, MARB[3], { op: 0.8 }); f.stroke(HF([[0.02, 0.08], [0.0, 0.2], [0.03, 0.3]]), 2.2, MARB[3], { op: 0.6 });
    K.burn(h1([0.4, 0.27]), 2.7, 74, 4.6, { in: null, dep: 3 }); K.burn(h1([0.36, 0.3]), 1.9, 50, 3.6, { in: null, dep: 2 }); K.crack(h1([-0.02, -0.5]), 1.7, 44, 5, { in: null, t: MARB, dep: 1 }); } });
  H.mane(f, [[0.24, -0.42, -1.25, 0.34], [0.1, -0.46, -1.6, 0.46], [-0.06, -0.44, -1.95, 0.52], [-0.2, -0.36, -2.3, 0.5], [-0.3, -0.22, -2.65, 0.46], [-0.35, -0.04, -2.95, 0.4], [-0.33, 0.12, -3.2, 0.34], [0.02, -0.38, -1.8, 0.4], [-0.16, -0.28, -2.4, 0.42], [-0.24, -0.1, -2.8, 0.36]].map(([x, y, a, l], i) => { const p = h1([x, y]), a2 = a + hA, L = l * HT; return [[add(p, rot([-6, 0], a2)), add(p, rot([L * 0.35, i % 2 ? -6 : 5], a2)), add(p, rot([L * 0.7, i % 2 ? 5 : -6], a2 - 0.12)), add(p, rot([L, i % 2 ? -4 : 3], a2 - 0.2))], 15, 1 + i % 2]; }), HR, { sw: 1.6 });

  // ================= the trumpet: four lengths and their knops, gold over black; the mouthpiece has run
  f.bone('trumpet');
  { const tub = (x0, x1, r0, r1, wv) => gild([...tF([[x0, -r0], [x1, -r1]]).map(p => [...p, 1]), ...tF([[x1, r1], [x0, r0]]).map(p => [...p, 1])], [{ p: tF([[x0 - 20, 0], [x1 + 20, 0]]), r: [r0 + 1, r1 + 1], h: 1 }], GOLD, { wear: wv ?? 5, fine: 4, wk: 0.8, o: { step: 1.6, soft: 3, hatch: 5, hl: 7 } }), knop = (x, r, w) => gild(tF([[x - w, -r * 0.55], [x - w * 0.5, -r], [x + w * 0.5, -r], [x + w, -r * 0.55], [x + w, r * 0.55], [x + w * 0.5, r], [x - w * 0.5, r], [x - w, r * 0.55]]), [{ c: t1([x, 0]), rx: w * 1.5, ry: r * 1.08, a: ta, h: r }], GOLD, { wear: 1, fine: 1, wk: 0.6, o: { step: 1.5, soft: 3, hatch: 5, hl: 6 } });
    tub(18, 120, 7, 7.6); tub(116, 262, 7.6, 8.4, 7); tub(258, 398, 8.4, 9.4, 7);
    // the bell: flares, split from the lip back, the metal curled at the split; its mouth seen a little from the side
    const bo = tF([[392, -9.6], [424, -13], [450, -22], [470, -37], [482, -55, 1], [490, -30], [493, 0], [490, 32], [480, 57, 1], [468, 38], [448, 23], [424, 13.4], [392, 9.6]]); f.flat(tF([[482, -55, 1], [496, -30], [499, 0], [494, 34], [480, 57, 1], [476, 30], [474, 0], [476, -30]]), '#0b070e', { stroke: INK, sw: 2 });
    gild(bo, [{ p: tF([[380, 0], [424, 0], [452, 0], [474, 0], [500, 0]]), r: [10, 14, 24, 42, 62], h: 0.9 }], GOLD, { wear: 5, fine: 5, ih: 3.8, burns: [[t1([478, 40]), 3.5, 120, 4, 3]], after: () => { for (const x of [424, 446]) f.line(tF([[x, -30], [x + 4, 0], [x, 30]]), 2.2, GOLD[4], { op: 0.8 }); } });
    { const sp = tF([[491, 6, 1], [470, 3, 1], [452, -3, 1], [438, -1, 1], [452, 4, 1], [468, 12, 1], [489, 20, 1]]); f.flat(sp, '#0b070e', { stroke: INK, sw: 1.6 }); f.part(tF([[489, 20, 1], [470, 12, 1], [476, 22], [492, 34]]), { fill: GOLD[1], shadow: GOLD[3], light: GOLD[0], shade: 0.4, maxShade: 4, inkW: 1.4, inkHeavy: 2.4, hatch: false, cast: false }); f.line(tF([[491, 6], [470, 3], [452, -3]]).map(p => [...p, 1]), 1.6, GOLD[0]); }
    f.line(tF([[482, -55], [490, -30], [493, 0]]), 4.6, INK); f.line(tF([[482, -54], [490, -30], [493, 0]]), 2.4, GOLD[0]);
    knop(118, 14, 9); knop(260, 15, 10); knop(394, 16, 10); knop(24, 11, 7);
    // where it has melted to the mouth
    { const o = tF([[24, -9], [12, -10], [2, -12], [-7, -7], [-5, 0], [-9, 8], [-3, 15], [2, 28, 1], [6, 14], [12, 10], [16, 20, 1], [19, 9], [24, 9]]); gild(o, [{ p: tF([[-8, 1], [28, 0]]), r: [12, 10], h: 0.9 }], GOLD, { wear: 1, fine: 1, wk: 0.5 }); }
    // the cord wound round it, tasselled
    for (let i = 0; i < 9; i++) { const x = 164 + i * 7.6; f.line(tF([[x - 3, -10], [x + 3, 0], [x + 1, 10]]), 6.6, INK); f.line(tF([[x - 3, -9], [x + 3, 0], [x + 1, 9]]), 3.8, i % 3 ? '#7c2a26' : '#a24a3c'); } { const p = t1([232, 9]), q = add(p, [4, 40]); f.line([p, add(p, [6, 18]), q], 5, INK); f.line([p, add(p, [6, 18]), q], 2.6, '#7c2a26'); f.part([add(q, [-6, -2]), add(q, [6, -2]), add(q, [9, 12]), add(q, [11, 34]), add(q, [4, 30]), add(q, [0, 37]), add(q, [-5, 31]), add(q, [-11, 33]), add(q, [-8, 12])], { fill: '#7c2a26', shadow: '#34100f', light: '#c06c54', shade: 0.4, maxShade: 6, inkW: 1.4, inkHeavy: 2.6, hatch: false, cast: false }); f.line([add(q, [-7, 5]), add(q, [7, 5])], 3, GOLD[1]); for (let i = -2; i < 3; i++) f.line([add(q, [i * 2, 9]), add(q, [i * 3.4, 29])], 1, '#34100f', { op: 0.8 }); } }

  // ================= the banner: hangs plumb from three rings, square, scorched; the six courses on it in gold thread
  f.bone('banner');
  { const A = t1([282, 11]), B = t1([386, 11]), l = A[0] - 6, r = B[0] + 26, y0 = A[1] + 8, y1 = y0 + 216, o = [[l, y0, 1], [(l + r) / 2, y0 + 3], [r, y0 - 5, 1], [r + 4, y0 + 70], [r - 2, y0 + 140], [r + 5, y1 - 14, 1], [r - 14, y1 - 30, 1], [r - 24, y1 - 2, 1], [r - 42, y1 - 20], [r - 54, y1 + 6, 1], [l + 72, y1 - 12], [l + 58, y1 + 4, 1], [l + 40, y1 - 34, 1], [l + 28, y1 - 4, 1], [l + 6, y1 + 2, 1], [l - 3, y0 + 140], [l + 3, y0 + 70]];
    K.cloth(o, [{ p: [[(l + r) / 2, y0 - 60], [(l + r) / 2, y1 + 60]], r: [150, 150], h: 0.35 }], [[[[l + 18, y0 + 6], [l + 24, y0 + 100], [l + 18, y1]], 11], [[[l + 56, y0 + 6], [l + 50, y0 + 110], [l + 58, y1]], 12, 1, 0.8], [[[l + 96, y0 + 4], [l + 104, y0 + 100], [l + 96, y1]], 12, -1, 0.8], [[[r - 14, y0], [r - 10, y0 + 100], [r - 14, y1 - 20]], 10, -1]], ROBE, { ih: 3.8, after: () => {
      const c = [(l + r) / 2 + 1, y0 + 100], P = (a, d) => add(c, [Math.cos(a) * d, Math.sin(a) * d * 1.12]), G = (q, w) => { f.line(q, w + 2.2, '#0c0a11'); f.line(q, w, GOLD[2], { dash: '5 1.4' }); f.line(q.map(p => add(p, [w * 0.25, -w * 0.3])), 1.1, GOLD[0], { op: 0.8 }); };
      for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 - 1.571, e = P(a, 48); if (i !== 2) { G([P(a, 11), P(a + 0.03, 28), P(a, 40)], 4.4); const q = [P(a - 0.16, 49), P(a, 41), P(a + 0.16, 49), P(a, 60)]; f.flat(q, GOLD[1], { stroke: '#0c0a11', sw: 1.8 }); f.flat([q[1], q[2], q[3]], GOLD[2]); } else { G([P(a, 11), P(a, 22)], 4.4); f.line([P(a, 22), P(a + 0.1, 30), P(a - 0.02, 36)], 1.4, GOLD[2]); } const m = a + Math.PI / 6; G([P(m, 15), P(m, 24)], 2.6); void e; } f.flat([0, 1, 2, 3, 4, 5].map(i => [...P(i * Math.PI / 3 - 1.05, 13), 1]), GOLD[1], { stroke: '#0c0a11', sw: 1.8 }); f.flat([P(-1.05, 12), P(0, 12), P(1.05, 12), c].map(p => [...p, 1]), GOLD[2]);
      K.burn([l + 8, y1 - 60], -1.1, 170, 4.6, { in: null, dep: 3 }); f.flat([[l - 10, y1 + 10], [l - 6, y1 - 34], [l + 30, y1 - 26], [l + 44, y1 - 54], [l + 66, y1 - 26], [r - 40, y1 - 40], [r - 16, y1 - 58], [r + 10, y1 - 34], [r + 10, y1 + 10]], '#0b070c', { op: 0.72 }); } });
    K.hemGilt([[l + 5, y0 + 6], [l + 4, y0 + 70], [l + 2, y0 + 140], [l + 6, y1 - 40]], 6.4); K.hemGilt([[r - 5, y0 + 4], [r - 1, y0 + 70], [r - 6, y0 + 140], [r - 4, y1 - 62]], 6.4); K.hemGilt([[l + 2, y0 + 6], [(l + r) / 2, y0 + 9], [r - 3, y0 + 1]], 7);
    for (const x of [290, 334, 380]) { const p = t1([x, 0]), e = ell(add(p, [0, 4]), 6, 16, 0.08, 16); f.line(e.slice(1, 9), 5.4, INK); f.line(e.slice(1, 9), 2.8, GOLD[1]); } }

  // ================= the near arm, bare from the tabard's cap: upper arm down, forearm up to the tube
  K.bare([SN, EN, WN], [30, 24, 18.5, 19, 9.6], MARB, ['upperarm_n', 'forearm_n'], { ih: 3.4 }); K.burn([536, 330], -0.95, 90, 4.4, { bone: 'forearm_n', dep: 3 });
  f.bone('upperarm_n'); { const o = [[372, 300], [380, 272], [400, 258], [424, 262], [444, 282], [458, 312], [462, 336, 1], [444, 338], [428, 350, 1], [410, 340], [390, 346, 1], [376, 326]]; K.cloth(o, [{ p: [[404, 288], [424, 338]], r: [36, 36], h: 0.95 }], [[[[400, 272], [410, 300], [414, 338]], 6], [[[424, 276], [438, 304], [442, 334]], 6, -1]], ROBE, { ih: 3.6, open: p => p[1] < 284 && p[0] > 396 }); K.hemGilt([[377, 322], [391, 339], [410, 333], [428, 342], [444, 331], [459, 330]], 6.4); }
  f.bone('hand_n'); require('./kit_fist').regrasp(f, [WN, gp, ta + Math.PI, 40], WN, gp, ta + Math.PI, 40, SKIN, { side: 'l', el: EN, name: 'herald n' });

  f.bone('root'); f.flat([[330, 792], [420, 785], [600, 785], [700, 792], [600, 801], [420, 801]], '#0f0c18', { op: 0.42 });
  return H.tidy(f);
}
module.exports = { build: herald, heroes: [{ key: 'herald_of_heaven', name: 'Herald of Heaven', tier: 'human', w: 1000, h: 820, flip: true, build: herald }] };
