// World VII, the Walrus Brute, redrawn (2026-12-23, art/process/GRADING.md). "It hauled out on the ice beside the ships and never left."
// A bull walrus two and a half metres high as he sits: he has heaved his forequarters up on his flippers and the rest of him lies where it
// fell, a slack bag of blubber on the ice. Skeleton: hips low at the back, hind flippers folded forward under him; ribs as wide as a
// boat; shoulder blades under the hump; the near upper arm lies inside the body, so only forearm and wrist show, the elbow turned back,
// the wrist bent square and the hand spread flat with his weight on it. The neck is thicker than the head and hangs in folds.
//   His own: the lumps old bulls grow on neck and chest, tusk scars, whisker pads. The fleet's: a harpoon in the haunch with its line
//   frozen to the ice, a cutlass driven up into the socket where his near tusk broke. Facing right, seen from his right side.
'use strict';
const Q = require('./kit_fleet2');
const { E, INK, T, cap, egg, ridge, cut, bump, fold, solid, share, rind, rim, rimeOn, needles, icicle, icicles, floe, footing, crack, clipDraw } = Q;
const { add, sub, mul, lerp, rot, mix, ell, norm, frame, Fig } = E;
const HIDE = ['#cbb8a4', '#a08a79', '#735f55', '#4a3d3f', '#29222b'], HF = HIDE.map(c => mix(c, '#1d2030', 0.34)), GY = 1070;

function walrus() {
  const f = new Fig(Q.base(5071, 1100, { inkW: 2, inkHeavy: 4.6 }));
  f.joint('body', [300, 930]).joint('chest', [540, 740], 'body').joint('neck', [760, 520], 'chest').joint('head', [872, 372], 'neck').joint('tusk_cutlass', [1012, 420], 'head');
  f.joint('flipper_fn', [735, 830], 'chest').joint('flipper_fn_2', [800, 990], 'flipper_fn').joint('flipper_ff', [880, 860], 'chest').joint('tail', [190, 1010], 'body').joint('harpoon', [330, 760], 'body');
  f.bone('root'); footing(f, [560, 1066], 520, { ry: 13, chips: 20, cs: 8 });

  // ---- hind flippers, folded forward: the far one behind, the near one laid out to the back with its five rays
  f.bone('tail');
  const fan = (A, tips, t, o = {}) => { const M = [...tips.flatMap(p => [cap([A, lerp(A, p, 0.55), p], [o.r || 30, (o.r || 30) * 0.66, 15], 0.8)])]; solid(f, M, t, { soft: 26, step: 4, iw: 1.5, ih: 3.4, open: o.open, after: () => tips.slice(1).forEach((p, i) => { const q = lerp(p, tips[i], 0.5); f.stroke([lerp(A, q, 0.4), lerp(A, q, 0.75), q], 5, t[4], { op: 0.7 }); }) }); for (const p of tips) { const d = norm(sub(p, A)); f.flat([add(p, [-4, -3]), add(p, mul(d, 15)), add(p, [3, 5])], '#38313a', { stroke: INK, sw: 1.4 }); } };
  fan([170, 985], [[40, 1010], [34, 1030], [48, 1046], [74, 1056]], HF, { open: p => p[0] > 150 });
  fan([215, 1010], [[92, 1052], [118, 1062], [150, 1064], [186, 1064]], HIDE, { r: 34, open: p => p[0] > 190 && p[1] < 1040 });

  // ---- far foreflipper: braced ahead, half in the shade of the chest
  f.bone('flipper_ff');
  solid(f, [cap([[850, 800], [920, 900], [934, 985]], [90, 62, 44]), cap([[930, 985], [990, 1030], [1070, 1050]], [44, 32, 12]), cap([[930, 990], [980, 1044], [1040, 1060]], [40, 24, 10]), cap([[920, 1000], [960, 1050], [1000, 1062]], [36, 20, 9]), cut([[880, 960], [925, 975], [975, 962]], [6, 9, 6], 1)], HF, { step: 4, soft: 20, open: p => p[1] < 760, iw: 1.7, ih: 4, after: () => { for (const l of [[[950, 1010], [1000, 1040], [1060, 1056]], [[942, 1024], [980, 1050], [1026, 1062]]]) f.stroke(l, 5, HF[4], { op: 0.8 }); } });
  for (const p of [[1076, 1052], [1044, 1062], [1004, 1064]]) f.flat([add(p, [-10, -7]), add(p, [9, 1]), add(p, [-8, 5])], '#38313a', { stroke: INK, sw: 1.4 });
  rind(f, [[905, 850], [950, 900], [972, 960]], 9, { side: 1 });

  // ---- the bulk: haunch, belly, ribs, hump, neck, one skin
  const M = [
    egg([250, 930], 190, 118, 0.12, 105), egg([420, 880], 250, 186, -0.16, 165), egg([590, 790], 236, 232, -0.3, 190), egg([700, 670], 214, 224, -0.5, 185), egg([500, 940], 262, 118, 0.0, 120),
    cap([[720, 640], [800, 500], [856, 390]], [196, 158, 118], 0.95), egg([800, 760], 120, 170, 0.2, 110), egg([866, 470], 100, 120, 0.3, 80),
    bump([610, 610], 150, 96, -0.75, 34), bump([720, 830], 130, 110, -0.2, 40), bump([330, 860], 170, 90, 0.3, 28)];   // shoulder blade; the arm under the skin; haunch
  const FO = [   // the skin hangs from the neck in rolls, each a crease with the next roll standing over it
    [[742, 372], [790, 452], [864, 492], [944, 470]], [[690, 420], [748, 528], [850, 578], [948, 556]], [[640, 486], [704, 604], [820, 668], [934, 640]], [[800, 742], [864, 752], [920, 724]], [[590, 540], [640, 650], [712, 712]],
    [[610, 900], [660, 962], [740, 1000]], [[330, 1010], [470, 1036], [600, 1022]], [[200, 860], [262, 900], [340, 906]], [[180, 900], [230, 950], [320, 966]], [[420, 740], [470, 790], [560, 806]]];
  FO.forEach((p, i) => M.push(...fold(p, i < 3 ? 15 : 11, 1, { L: f.L })));
  const lumps = []; for (let i = 0; i < 70; i++) { const a = f.r(), b = f.r(), c = lerp(lerp([700, 560], [830, 390], a), lerp([900, 760], [960, 500], a), b), s = 5 + f.r() * f.r() * 15; if (lumps.some(q => E.len(sub(q[0], c)) < q[1] + s + 2)) continue; lumps.push([c, s]); M.push(bump(c, s * 1.3, s, -0.6, s * 0.95)); }
  const draw = () => solid(f, M, HIDE, { step: 4, soft: 40, th: [0.955, 0.77, 0.45, 0.14], hatch: 12, iw: 1.6, ih: 4.2, ro: { hl: 26, hw: 2.1 }, open: p => (p[0] > 790 && p[1] < 440) || (p[0] > 860 && p[1] < 540 && p[0] < 925), after: ({ lam }) => {
    // creases inked where the skin is tightest shut
    for (const p of FO) { f.stroke(Q.spline(p, 5), 5.5, '#1c1720', { op: 0.85 }); }
    for (const [c, s] of lumps) { f.stroke([add(c, [-s, s * 0.5]), add(c, [-s * 0.1, s * 1.05]), add(c, [s * 0.9, s * 0.7])], 2.6, '#241d26', { op: 0.75 }); f.flat(ell(add(c, [s * 0.25, -s * 0.35]), s * 0.4, s * 0.26, 0.5, 7), '#dccab6', { op: 0.75 }); }
    // hide wrinkled fine across the turn, in runs, not everywhere
    for (let i = 0; i < 120; i++) { const p = [170 + f.r() * 640, 580 + f.r() * 470], v = lam(p[0], p[1]); if (v < 0.2 || v > 0.86) continue; const a = -0.9 + (p[0] - 200) / 900 + (f.r() - 0.5) * 0.5, l = 14 + f.r() * 26; f.stroke([p, add(p, rot([l * 0.5, 3], a)), add(p, rot([l, 0], a))], 2.2, v > 0.6 ? '#5d4b48' : '#1f1a22', { op: 0.55 }); }
    // tusk scars: long pale pairs raked by other bulls, healed proud
    for (const [p, l, a] of [[[560, 640], 92, 0.9], [[588, 628], 84, 0.86], [[470, 800], 70, 0.4], [[656, 760], 78, 1.2], [[676, 748], 60, 1.16], [[352, 830], 54, 0.2]]) { const q = [p, add(p, rot([l * 0.5, -5], a)), add(p, rot([l, 0], a))]; f.stroke(q.map(v => add(v, [-1.5, 3.4])), 9, '#33272c', { op: 0.6 }); f.stroke(q, 7, '#dcc9bb', { op: 0.92 }); for (let k = 1; k < 5; k++) { const c = lerp(q[0], q[2], k / 5); f.line([add(c, [-3, -2]), add(c, [2, 4])], 1.2, '#6d5550', { op: 0.6 }); } }
    // where he sat in the sea ice it has skinned him raw and grown back grey: a waterline of rime low on the belly
    needles(f, [[210, 1034], [360, 1052], [520, 1054], [660, 1040]], 16, { dir: [0.3, -1], gap: 3.4, sw: 3.4 });
  } });
  const cA = [560, 735], dA = norm([0.86, -0.5]), cB = [778, 520], dB = norm([0.55, -0.83]);
  const SK = share(f, draw, [['body', Q.half(cA, mul(dA, -1), 40)], ['chest', [Q.half(cA, dA, 40), Q.half(cB, mul(dB, -1), 36)]], ['neck', Q.half(cB, dB, 36)]]);

  // ---- frost where the wind and the snow reach him: the spine from the neck down, the lee of the hump
  f.bone('body'); rimeOn(f, SK, [150, 850], [450, 650], 18); rimeOn(f, SK, [480, 640], [530, 590], 12);
  f.bone('chest'); rimeOn(f, SK, [560, 560], [660, 440], 17); f.bone('neck'); rimeOn(f, SK, [690, 400], [752, 330], 14);

  // ---- the harpoon: lance iron in to the socket, the ash shaft snapped, its line stiff to the ice
  f.bone('harpoon');
  { const h = [330, 762], F = frame(h, -1.98, 1); const line = Q.spline([[318, 700], [262, 760], [206, 880], [168, 1000], [150, 1060]], 6); Q.rope(f, line, 8, '#8f9488', { cast: false }); needles(f, line.slice(3, -2), 9, { gap: 3 }); for (const i of [6, 12, 17]) icicle(f, line[i][0], line[i][1] + 3, 20 + f.r() * 18, 6); floe(f, [146, 1052], 40, 40);
    f.flat(F([[-16, -20], [4, -26], [16, -6], [10, 16], [-12, 20], [-22, 4]]), '#2a1418', { op: 0.85 }); for (const l of [[[-10, -14], [-40, -6], [-86, -16]], [[-8, 10], [-46, 14], [-70, 6]]]) f.stroke(F(l), 9, '#4a1a1e', { op: 0.7 });
    f.line(F([[0, 0], [44, 0]]), 13, INK); f.line(F([[0, 0], [44, 0]]), 8.6, T.iron[2]); f.line(F([[2, 2.4], [44, 2.4]]), 2.4, T.iron[0]);
    const d = f.part(F([[38, -10], [130, -12, 1], [156, -9, 1], [140, -2, 1], [170, 3, 1], [138, 7, 1], [150, 13, 1], [38, 11]]), { fill: T.oak[2], shadow: T.oak[4], light: T.oak[0], shade: 0.4, maxShade: 7, inkW: 2, inkHeavy: 3.6, hatch: false }); clipDraw(f, d, () => { for (const y of [-6, -1, 5]) f.line(F([[40, y], [90, y + 1.5], [160, y - 1]]), 1.6, T.oak[3], { op: 0.9 }); f.stroke(F([[44, 6], [90, 7], [140, 5]]), 3.4, T.oak[0], { op: 0.7 }); });
    for (const x of [44, 52, 60, 68]) { f.line(F([[x, -13], [x + 4, 0], [x + 1, 13]]), 7.5, INK); f.line(F([[x, -12], [x + 4, 0], [x + 1, 12]]), 4.4, '#9a9786'); } rind(f, F([[74, 13], [110, 12], [140, 11]]), 7, { side: -1 }); }

  // ---- near foreflipper, taking his weight: forearm out of the body, the wrist bent square, the hand flat and turned out
  { const el = [716, 836], wr = [800, 992]; const F1 = [cap([el, [752, 910], wr], [112, 74, 54]), cap([wr, [872, 1028], [964, 1050]], [56, 34, 13]), cap([wr, [862, 1040], [934, 1060]], [52, 28, 11]), cap([[796, 1000], [842, 1048], [892, 1064]], [50, 23, 10]), cap([[780, 1000], [810, 1050], [846, 1065]], [44, 20, 9]), cap([[764, 1000], [776, 1048], [800, 1064]], [36, 18, 9]),
      bump([796, 968], 40, 30, 0.5, 18), ...fold([[742, 968], [790, 990], [850, 968]], 9, 1, { L: f.L }), ...fold([[730, 938], [780, 958], [836, 936]], 8, 1, { L: f.L }), cut([[676, 900], [712, 934], [736, 990]], [10, 13, 6], 1)];
    share(f, () => Q.fade(f, [744, 800], [764, 900], () => solid(f, F1, HIDE, { step: 4, soft: 24, iw: 2, ih: 5.2, ro: { hl: 24, hw: 2 }, open: p => p[1] < 800, after: () => { for (const l of [[[838, 1010], [890, 1040], [950, 1054]], [[828, 1026], [870, 1050], [912, 1063]], [[812, 1034], [838, 1056], [868, 1066]], [[790, 1030], [806, 1056], [822, 1066]]]) { f.stroke(l, 7, HIDE[4], { op: 0.85 }); f.stroke(l.map(q => add(q, [5, -6])), 3, HIDE[1], { op: 0.7 }); } for (let i = 0; i < 16; i++) { const p = [730 + f.r() * 90, 880 + f.r() * 100]; f.stroke([p, add(p, [16, 5]), add(p, [32, 2])], 2, '#241d26', { op: 0.5 }); } } })), [['flipper_fn', Q.half(wr, norm([-0.3, -1]), 24)], ['flipper_fn_2', Q.half(wr, norm([0.3, 1]), 24)]]);
    f.bone('flipper_fn_2'); for (const [x, y] of [[972, 1052], [940, 1061], [898, 1066], [852, 1067], [806, 1066]]) f.flat([[x - 12, y - 8], [x - 2, y - 7], [x + 11, y + 1], [x - 10, y + 5]], '#3b343c', { stroke: INK, sw: 1.6 });
    f.bone('flipper_fn'); rind(f, [[838, 850], [848, 902], [852, 950]], 10); }

  // ---- the head: small for him, blunt; two whisker pads like fists over the tusks, a wet nose slit, piggish eye under a fold
  f.bone('head');
  { const far = [cap([[1034, 408], [1064, 520], [1062, 640], [1044, 726]], [25, 21, 15, 4], 1)]; // the far tusk, whole: yellow at the root, cracked lengthwise, worn blunt then sharp
    solid(f, far, T.ivory.map(c => mix(c, '#2c3040', 0.22)), { step: 3.4, soft: 8, open: p => p[1] < 430, after: () => { f.stroke([[1036, 440], [1056, 540], [1052, 660]], 3.4, '#5b4d42', { op: 0.8 }); f.stroke([[1046, 440], [1070, 540], [1066, 640]], 2.6, '#fff6de', { op: 0.6 }); for (const y of [470, 500, 548]) f.stroke([[1030, y], [1050, y + 7], [1080, y - 2]], 2.4, '#6d5c4c', { op: 0.55 }); } }); icicle(f, 1046, 716, 34, 8);
    const jaw = [cap([[880, 440], [960, 466], [1018, 456]], [58, 40, 30], 1), bump([1000, 470], 26, 18, 0, 10)]; solid(f, jaw, HIDE.map(c => mix(c, '#1d2030', 0.2)), { step: 4, soft: 18, open: p => p[0] < 900 }); // under-jaw, shut behind the tusks
    f.flat([[930, 418], [990, 420], [1046, 414], [1040, 446], [980, 456], [936, 446]], '#17101a');
    const Mh = [egg([900, 330], 118, 108, 0.25, 100), egg([838, 380], 96, 104, 0.3, 74), cap([[930, 320], [1010, 330]], [84, 62], 1), egg([1024, 372], 66, 56, 0.1, 56), egg([966, 392], 74, 56, 0.12, 60), bump([936, 268], 54, 26, 0.35, 20), bump([1062, 330], 22, 18, 0.4, 10), ...fold([[806, 300], [842, 372], [842, 462]], 12, 1, { L: f.L }), ...fold([[866, 262], [884, 330], [872, 396]], 8, 0.7, { L: f.L }), cut([[994, 336], [1000, 372], [994, 416]], [7, 11, 8], 1), cut([[916, 340], [950, 344], [986, 330]], [5, 8, 5], 0.9), ridge([[908, 296], [946, 288], [976, 300]], [8, 11, 7], 1)];
    const HI = solid(f, Mh, HIDE, { step: 3.6, soft: 26, th: [0.945, 0.77, 0.45, 0.14], hatch: 10, iw: 2, ih: 5, ro: { hl: 22, hw: 1.9 }, open: p => p[0] < 880 && p[1] > 300 || p[0] < 800, after: () => {
      f.stroke([[806, 296], [844, 372], [842, 466]], 6, '#1c1720', { op: 0.8 }); f.stroke([[1000, 346], [1003, 380], [994, 424]], 5, '#17111a', { op: 0.9 });
      f.stroke([[912, 344], [950, 350], [990, 334]], 3.4, '#241b22', { op: 0.7 }); for (const l of [[[862, 280], [884, 330], [874, 394]], [[882, 258], [902, 300], [898, 340]]]) f.stroke(l, 3.2, '#241b22', { op: 0.65 });
      // whisker rows: pits, dark, in lines that follow the pad
      for (const [cx, cy, n] of [[966, 392, 4], [1026, 374, 4]]) for (let r = 0; r < 4; r++) for (let i = 0; i < n + 1; i++) { const p = [cx - 34 + i * 16 + r * 2, cy - 22 + r * 14 - i * 1.5 + (f.r() - 0.5) * 3]; f.flat(ell(p, 3, 2.3, 0.2, 6), '#1f171f', { op: 0.85 }); }
      // raw gum where the near tusk was
      f.flat([[978, 422], [1002, 412], [1030, 420], [1026, 440], [984, 442]], '#5b2f38'); needles(f, [[820, 244], [880, 224], [940, 232]], 9, { gap: 3 }); } });
    // nostrils: two slits, pinched
    f.stroke([[1052, 318], [1068, 322], [1076, 336]], 7, '#120d14'); f.stroke([[1030, 310], [1040, 316], [1042, 326]], 5, '#120d14'); f.stroke([[1056, 312], [1072, 316], [1082, 330]], 2.4, '#dccab6', { op: 0.7 });
    // the eye: small, bloodshot, sunk, half shut under the brow's fold
    f.flat([[934, 307], [946, 300], [960, 301], [969, 309], [956, 314], [942, 314]], '#8d4a48', { stroke: INK, sw: 2.2 }); f.flat([[944, 303], [961, 302], [963, 311], [946, 313]], '#17111a'); f.flat(ell([957, 304], 2.2, 1.6, 0, 6), '#f4f8fa'); f.stroke([[922, 310], [946, 296], [978, 307]], 7.5, INK); f.stroke([[928, 288], [950, 280], [976, 290]], 3, '#dccab6', { op: 0.75 }); f.stroke([[934, 322], [952, 326], [974, 316]], 3, '#1f171f', { op: 0.8 });
    // the whiskers themselves: stiff quills, bent down by the ice on them
    const Qs = []; for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) Qs.push([1000 + i * 13 - r * 3, 372 + r * 14 + (i - 3) * -1.6]); for (let i = 0; i < 8; i++) Qs.push([938 + i * 9, 396 + (i % 3) * 13]);
    Qs.forEach(([x, y], i) => { const l = 26 + f.r() * 26, b = 0.15 + f.r() * 0.35 + (x < 1000 ? 0.5 : 0), e = [x + l * Math.cos(b + 0.5), y + l * Math.sin(b + 0.7)], m = [x + l * 0.6 * Math.cos(b), y + l * 0.45 * Math.sin(b)]; f.stroke([[x, y], m, e], 5, INK); f.stroke([[x, y], m, e], 2.8, '#d9d0bd'); if (f.r() < 0.4) icicle(f, e[0], e[1] - 2, 9 + f.r() * 13, 5); });
    rimeOn(f, HI, [800, 270], [962, 238], 16); rimeOn(f, HI, [1000, 268], [1040, 274], 9); }

  // ---- the cutlass: driven up through the gum to the hilt's shell, blade down like the tusk it replaced, rusted where it bites
  f.bone('tusk_cutlass');
  { const F = frame([1004, 436], 1.72, 1); const bl = F([[14, -14, 1], [120, -17], [220, -13], [292, 2, 1], [230, 11], [120, 13], [14, 14, 1]]), d = f.part(bl, { fill: T.steel[2], shade: 0.1, inkW: 2.2, inkHeavy: 4.6, hatch: false, k: 0.8, castOp: 0.5 });
    clipDraw(f, d, () => { f.flat(F([[10, -20], [120, -23], [230, -18], [300, 0], [220, -3], [120, -4], [10, -3]]), T.steel[1]); f.flat(F([[10, -10], [120, -13], [230, -8], [280, 1], [120, -7], [10, -5]]), T.steel[0]); f.flat(F([[10, 2], [120, 3], [230, 3], [230, 16], [10, 18]]), T.steel[3], { op: 0.8 }); f.line(F([[16, 0], [120, -0.5], [240, 1]]), 2, INK, { op: 0.7 }); for (let i = 0; i < 9; i++) { const p = [22 + f.r() * 90, -12 + f.r() * 24]; f.flat(F([[p[0] - 7, p[1]], [p[0], p[1] - 4], [p[0] + 9, p[1] - 1], [p[0] + 2, p[1] + 4]]), i % 2 ? '#6b3f2c' : '#3c2620', { op: 0.75 }); } for (const x of [142, 170, 208]) f.flat(F([[x - 5, 16], [x, 7], [x + 6, 16]]), '#1a1c22'); for (const l of [[[18, -8], [60, -10], [108, -4]], [[16, 6], [50, 8], [92, 4]]]) f.stroke(F(l), 5, '#4a1a1e', { op: 0.75 }); });
    const g = f.part(F([[-4, -25], [5, -29], [12, -21], [10, -8], [14, 4], [9, 19], [0, 23], [-8, 14], [-8, -6]].map(p => [...p, 1])), { fill: '#54403a', shadow: '#1d1517', light: '#8d6a58', shade: 0.4, maxShade: 9, inkW: 2.2, inkHeavy: 4.4, hatch: false }); clipDraw(f, g, () => { f.stroke(F([[6, -24], [9, -4], [6, 16]]), 3, '#b08a70', { op: 0.6 }); for (let i = 0; i < 7; i++) f.flat(F(ell([-4 + f.r() * 14, -24 + f.r() * 44], 3.4, 2.6, 0, 6)), i % 2 ? '#2a1a18' : '#8a4e34', { op: 0.7 }); });
    f.part([[972, 416], [988, 408], [1020, 408], [1036, 417], [1033, 432], [1022, 439], [1012, 431], [1002, 437], [990, 442], [979, 433]], { fill: '#604a50', shadow: '#2a1c24', light: '#8d7478', shade: 0.4, maxShade: 7, inkW: 1.8, inkHeavy: 3.4, hatch: false, cast: false });
    rind(f, F([[60, -17], [130, -19], [210, -15]]), 7, { side: 1 }); }
  return f;
}
module.exports = { walrus, heroes: [{ key: 'walrus_brute', name: 'Walrus Brute', tier: 'large', w: 1200, h: 1100, flip: true, build: walrus }] };
