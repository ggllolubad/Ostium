// World VIII, the Glacier Wolverine, redrawn (2026-12-22, night). "It went down the shaft for the dead and found them
// cooked. It keeps coming back." A scavenger built like a small bear on short bowed legs: high rounded loin, sloping
// back, the head slung low from a neck as thick as itself, snarling over what it brought up. It put its head and forelegs
// into the vent to feed: from the shoulders forward it is burnt to a crust. Behind the shoulders its coat is frozen
// stiff, the dark saddle grey with rime, the pale stripe along the flank frozen into tags with ice at their ends.
// Skeleton, facing right, near side = its right: withers over the elbow; elbow against the ribs; wrist low, the paw flat
// and turned in, five hooked claws; hip under the loin, stifle forward against the belly, hock low, the whole hind foot
// down. In the jaws: a miner's belt, buckle and all.
// Same bones as before.
'use strict';
const Q = require('./kit_rime2');
const { E, INK, P, SFig, furMass, charMass, coat, lock, glaze, split2, dense, clipDraw, split, side } = Q;
const { add, sub, mul, lerp, rot, mix, ell, norm, frame } = E;
const GY = 790;

function glacierWolverine() {
  const f = new SFig(Q.base(830, 820, { grimeY: 740, inkW: 1.7, inkHeavy: 3.6, wobble: 1.8, mud: '#3c4048' }), [400, GY], 1); Q.texturesB(f);
  const SAD = ['#a3afb9', '#6c7787', '#4d5768', '#333c4c', '#222936'], STR = ['#f2f6f6', '#d6dfe2', '#a9b6c1', '#6d7b8f', '#3e485a'], FAR = ['#98a4b0', '#74818f', '#566273', '#3a4455', '#262d3b'];
  const L = { fn: { H: [494, 588], K: [454, 672], A: [482, 740] }, ff: { H: [536, 586], K: [528, 668], A: [580, 730] }, hn: { H: [222, 566], K: [282, 660], A: [206, 730] }, hf: { H: [252, 566], K: [340, 652], A: [292, 726] } };
  const HF = frame([628, 604], 0.42, 1), JH = HF([[-26, 26]])[0];
  f.joint('spine_1', [226, 556]).joint('spine_2', [372, 556], 'spine_1').joint('neck', [520, 548], 'spine_2').joint('head', [582, 572], 'neck').joint('jaw', JH, 'head').joint('tail', [142, 540], 'spine_1');
  for (const [k, q] of Object.entries(L)) f.joint(`leg_${k}_1`, q.H, k[0] === 'f' ? 'spine_2' : 'spine_1').joint(`leg_${k}_2`, q.K, `leg_${k}_1`).joint(`leg_${k}_3`, q.A, `leg_${k}_2`);
  const cut3 = (k, r1, r2) => { const { H, K, A } = L[k], u = norm(sub(H, K)), v = norm(sub(A, K)); return [[`leg_${k}_1`, side(K, u, r1)], [`leg_${k}_2`, [side(K, v, r1), side(A, mul(v, -1), r2)]], [`leg_${k}_3`, side(A, v, r2)]]; };

  // toes and claws, set down flat: x0 where the first toe starts, n toes, s size; look: 'char' or a palette
  const toes = (x0, y0, s, look, far, broken) => {
    const ch = look === 'char', nail = far ? ['#5d564c', '#8d8272'] : ['#8d8272', '#e2d8c2'];
    for (let i = 4; i >= 0; i--) { const u = i / 4, x = x0 + [0, 0.17, 0.33, 0.47, 0.56][i] * s, y = GY - [0, 1, 2.5, 5, 8][i], h = s * [0.3, 0.34, 0.35, 0.33, 0.27][i], len = s * [0.34, 0.38, 0.4, 0.38, 0.32][i], cl = s * [0.34, 0.4, 0.42, 0.4, 0.34][i];
      // claw first: out of the top of the toe, arched, its point on the ice
      const t = [x + len * 0.86, y - h * 0.62], br = i === broken, C = br ? [add(t, [-3, -h * 0.2]), add(t, [cl * 0.3, -h * 0.2]), [...add(t, [cl * 0.46, h * 0.02]), 1], [...add(t, [cl * 0.3, h * 0.12]), 1], add(t, [0, h * 0.24])] : [add(t, [-3, -h * 0.2]), add(t, [cl * 0.36, -h * 0.26]), add(t, [cl * 0.8, h * 0.06]), [...add(t, [cl, h * 0.62]), 1], add(t, [cl * 0.6, h * 0.24]), add(t, [cl * 0.24, h * 0.14]), add(t, [-2, h * 0.28])];
      f.part(C, { fill: nail[0], shadow: '#241f1a', light: nail[1], shade: 0.42, inkW: 1.3, inkHeavy: 2, cast: false, hatch: false, maxShade: 4 }); if (!br) f.line([add(t, [2, -h * 0.1]), add(t, [cl * 0.4, -h * 0.13]), add(t, [cl * 0.76, h * 0.12])], 1.1, '#f6eedb', { op: far ? 0.3 : 0.7 });
      const T = [[x - s * 0.2, y - h * 0.7], [x + len * 0.3, y - h * 1.0], [x + len * 0.62, y - h * 0.98], [x + len * 0.96, y - h * 0.66], [x + len * 1.02, y - h * 0.24], [x + len * 0.86, y], [x - s * 0.1, y + 1], [x - s * 0.24, y - h * 0.3]];
      if (ch) charMass(f, T, { flow: () => [0.8, 0.5], edge: 0, len: 7, gap: 7, look: { fill: far ? '#2a2220' : '#3d322d', inkW: 1.3, inkHeavy: 2.4, maxShade: 6, cast: false }, lit: far ? [] : [[[x, y - h * 0.84], [x + len * 0.4, y - h * 0.94], [x + len * 0.84, y - h * 0.66], [x + len * 0.4, y - h * 0.66]]] });
      else furMass(f, T, { pal: look, flow: () => norm([1, 0.5]), lie: [1, 0.4], edge: p => p[1] > y - h * 0.4 || p[0] < x ? 0 : 3.5, edgeGap: 9, len: 12, w: 4.5, gap: 8, cap: 20, look: { inkW: 1.3, inkHeavy: 2.4, maxShade: 6, cast: false } }); }
  };

  // ---- the tail: a stiff brush, frozen, its underside hung with ice
  f.bone('tail');
  { const o = [[176, 508], [140, 512], [104, 534], [76, 574], [58, 622], [54, 664], [66, 690], [84, 668], [104, 640], [130, 612], [164, 590]];
    furMass(f, o, { pal: STR, palAt: p => (p[1] < 560 + (170 - p[0]) * 0.3 ? SAD : STR), flow: p => norm([-1, 0.35 + (170 - p[0]) * 0.016]), lie: [-0.6, 1], edge: p => p[0] < 140 ? 22 : 10, edgeGap: 15, len: 40, w: 11, gap: 14, cap: 60, quiet: 0.4, th: [0.22, 0.55, 0.8] });
    Q.icicles(f, [[78, 676], [106, 642], [136, 612]], 5, 12, 30); }

  // ---- far legs, in the body's shade
  split(f, () => furMass(f, [[222, 540], [300, 560], [352, 616], [366, 654], [340, 684], [318, 706], [312, 740], [326, 768], [330, 788], [270, 789], [262, 764], [268, 720], [286, 690], [262, 650], [226, 610]], { pal: FAR, flow: p => p[1] < 690 ? norm([-0.4, 1]) : [0.2, 1], lie: [-0.2, 1], edge: p => p[1] > 760 ? 0 : 10, len: 24, w: 9, gap: 14, cap: 70, quiet: 0.6, look: { shade: 0.45 } }), cut3('hf', 46, 16));
  f.bone('leg_hf_3'); toes(306, 0, 66, FAR, true, -1);
  split(f, () => charMass(f, [[500, 560], [560, 556], [582, 600], [572, 650], [586, 690], [606, 726], [622, 764], [618, 789], [566, 789], [560, 760], [546, 730], [520, 700], [500, 672], [492, 620]], { flow: p => [0.15, 1], len: 11, gap: 10, look: { fill: '#2b2320', light: '#4a3c34', shade: 0.42 }, after: () => { split2(f, [[566, 660], [562, 690], [580, 716], [588, 746]], 3.4, { glowOp: 0.25 }); } }), cut3('ff', 50, 15));
  f.bone('leg_ff_3'); toes(590, 0, 70, 'char', true, -1);

  // ---- one body: loin, ribs, withers, neck. Frozen behind, burnt before; the split rings the shoulders
  const body = [[148, 560], [156, 520], [186, 482], [232, 456], [290, 446], [350, 450], [408, 462], [452, 470], [500, 480], [548, 500], [590, 530], [606, 570], [604, 620], [580, 662], [540, 684], [500, 700], [450, 702], [400, 690], [340, 676], [290, 668], [240, 668], [186, 650], [152, 610]];
  const flowB = p => { const v = (p[1] - 452) / 230, r = Math.max(0, (260 - p[0]) / 110); return norm([-1 + r * 0.45, 0.12 + v * 0.85 + r * 0.7]); };
  const stripe = p => { const y = 520 + Math.sin((p[0] - 150) * 0.011) * -12 + (p[0] < 260 ? (260 - p[0]) * 0.16 : 0); return Math.abs(p[1] - y - 28) < 34 + 6 * Math.sin(p[0] * 0.07); };
  const crack = Q.jag(f, [[446, 436], [420, 494], [434, 546], [396, 600], [408, 646], [388, 690], [394, 740]], 9, 15), burnt = [...crack, [700, 760], [700, 420]].map(p => [p[0], p[1], 1]);
  const nB = (T, d, r) => side(T, d, r), dS = norm([1, 0.02]), dN = norm([1, 0.35]);
  split(f, () => furMass(f, body, { pal: SAD, palAt: p => (stripe(p) ? STR : p[1] > 610 ? FAR : SAD), flow: flowB, lie: [-1, 0.45], edge: p => p[1] > 640 && p[0] < 440 ? 34 : p[0] > 460 ? 5 : p[0] < 190 ? 20 : 12, edgeGap: 16, len: p => p[1] > 600 ? 48 : 42, w: 9.5, gap: 14.5, cap: 215, quiet: 0.42, th: [0.2, 0.5, 0.76], ink: 1.9, look: { maxShade: 34 }, after: () => {
    // rime lying on the loin and back: the tips of the guard hairs white, thickest on the crown of the arch
    for (let i = 0; i < 60; i++) { const x = 190 + f.r() * 250, top = 446 + Math.pow((x - 300) / 150, 2) * 28; const p = [x, top + 3 + Math.pow(f.r(), 1.8) * 46]; lock(f, p, rot(flowB(p), (f.r() - 0.5) * 0.4), 22 + f.r() * 18, 5, 4, f.r() < 0.5 ? '#eef4f5' : '#c3ced5', f.r() < 0.5 ? 1.3 : 0); }
    // ---- the burn
    clipDraw(f, burnt, () => {
      f.flat(burnt, '#3a2f2b'); f.flat([[448, 470], [520, 484], [590, 520], [600, 556], [548, 540], [500, 522], [462, 520]], '#6a5649'); f.flat([[480, 474], [540, 494], [592, 528], [560, 520], [516, 504]], '#8d7665', { op: 0.8 });
      f.flat([[600, 600], [560, 640], [500, 668], [440, 676], [410, 720], [640, 740], [640, 600]], '#1a1210', { op: 0.85 });
      // folds of the thick neck, thrown forward by the lowered head
      for (const q of [[[544, 498], [556, 556], [548, 620], [556, 660]], [[576, 520], [588, 570], [580, 632]], [[508, 484], [520, 540], [516, 580]]]) { f.stroke(q, 7, '#120c0b', { op: 0.85 }); f.stroke(q.map(p => add(p, [5, 0])), 2.6, '#8a7464', { op: 0.6 }); }
      for (let i = 0; i < 130; i++) { const p = [440 + f.r() * 170, 474 + f.r() * 220], d = rot(flowB(p), (f.r() - 0.5) * 0.7), dk = p[1] > 560 || f.r() < 0.4; f.stroke([p, add(p, mul(d, 7)), add(p, mul(d, 14 + f.r() * 8))], 2 + f.r() * 1.8, dk ? '#0e0908' : '#9a8371', { op: 0.75 }); }
      split2(f, [[498, 482], [488, 520], [506, 552], [494, 590]], 5, { glowOp: 0.3 }); split2(f, [[566, 512], [560, 548], [572, 588], [562, 626]], 4.4, { glowOp: 0.3 }); split2(f, [[506, 552], [532, 560], [548, 556]], 3, { glow: false });
    });
    glaze(f, [...crack.slice(0).map(p => [p[0] - 2, p[1], 1]), [430, 720, 1], [434, 690], [446, 650, 1], [436, 610], [462, 576, 1], [458, 540], [462, 502, 1], [482, 456]], { cell: 17, flow: () => [-0.9, 0.3], fringe: false, heat: p => 1.05 - Math.min(...crack.map(c => E.len(sub(c, p)))) / 42 });
    // the frozen coat breaks off at the crack: stiff locks standing over the glow
    crack.forEach((c, i) => { if (i % 1 === 0) for (const k of [0, 1]) { const p = add(c, [8 - k * 10, (f.r() - 0.5) * 10]); lock(f, p, norm([-1, 0.35 + (c[1] - 460) * 0.003]), 30, 11, 3, k ? STR[1] : '#5a5552', 1.9); } });
  } }), [['spine_1', side([372, 556], mul(dS, -1), 110)], ['spine_2', [side([372, 556], dS, 110), side([524, 556], mul(dN, -1), 80)]], ['neck', side([524, 556], dN, 80)]]);
  // the frozen tags of the flank stripe, ice at their ends
  f.bone('spine_1'); Q.icicles(f, [[250, 690], [300, 694], [352, 700]], 4, 16, 34); f.bone('spine_2'); Q.icicles(f, [[384, 706], [418, 712]], 2, 18, 30);

  // ---- near hind leg: the thigh rises out of the coat; stifle, a short shank, the hock low
  const HAM = STR.map((c, i) => mix(c, SAD[i], 0.42));   // the ham wears the same coat as the flank: no paler, its upper edge lost in the back's fur
  const FLH = p => p[1] < 700 ? norm([-0.55, 1]) : p[0] > 226 ? norm([0.5, 1]) : norm([-0.1, 1]);
  split(f, () => furMass(f, [[166, 590], [186, 540], [232, 520], [280, 552], [308, 612], [312, 656], [286, 690], [254, 712], [240, 738], [246, 764], [252, 789], [190, 789], [174, 766], [170, 730], [184, 700], [176, 660], [162, 628]], { pal: HAM, palAt: p => (p[1] > 640 + (p[0] - 220) * 0.2 + 16 * Math.sin(p[0] * 0.13) ? SAD : HAM), flow: FLH, lie: [-0.3, 1], edge: p => p[1] > 770 ? 0 : p[0] < 200 ? 20 : 11, edgeGap: 14, len: p => p[1] < 690 ? 38 : 22, w: 8.5, gap: 13, cap: 130, quiet: 0.45, th: [0.24, 0.55, 0.8], open: p => p[1] < 636, look: { maxShade: 22 }, after: () => { for (let i = 0; i < 9; i++) f.stroke([[196 + i * 5, 772 - i * 4], [200 + i * 5, 760 - i * 4], [210 + i * 5, 752 - i * 4]], 1.6, INK, { op: 0.6 }); } }), cut3('hn', 58, 18));
  f.bone('leg_hn_1'); { const A = []; for (let i = 0; i < 70; i++) { const t = i / 70, a = lerp(lerp([170, 584], [240, 512], Math.min(1, t * 2)), lerp([240, 512], [318, 636], Math.max(0, t * 2 - 1)), t < 0.5 ? 0 : 1); A.push(add(a, [(f.r() - 0.5) * 30, (f.r() - 0.5) * 30])); } A.sort((a, b) => b[1] - a[1]); for (const p of A) { const r = f.r(), lt = p[1] < 560 ? 1 : 2, c = (r < 0.3 ? STR : HAM)[Math.max(0, Math.min(3, lt + (r > 0.8 ? 1 : r < 0.2 ? -1 : 0)))]; Q.lock(f, p, norm([-0.75 + (p[1] - 510) / 220, 0.75 + f.r() * 0.3]), 30 + f.r() * 22, 8 + f.r() * 4, (f.r() - 0.5) * 9, c, r > 0.35 ? 1.4 : 0, { inkOp: 0.7 }); } }
  f.bone('leg_hn_1'); Q.icicles(f, [[176, 668], [186, 700]], 3, 12, 24);
  f.bone('leg_hn_3'); toes(228, 0, 72, SAD, false, 1);

  // ---- near foreleg: a slab of shoulder, the elbow bone, a bowed forearm as thick as the wrist will carry
  split(f, () => charMass(f, [[452, 560], [482, 520], [522, 520], [552, 556], [556, 606], [540, 650], [530, 700], [528, 736], [538, 764], [542, 789], [466, 789], [462, 762], [462, 738], [452, 708], [430, 684], [432, 660], [440, 612]], { flow: p => p[1] < 670 ? norm([-0.35, 1]) : [0, 1], len: 13, gap: 10, cap: 90, open: p => p[1] < 585,
    lit: [[[500, 530], [540, 556], [546, 604], [532, 640], [516, 600], [506, 566]], [[512, 672], [528, 684], [524, 740], [512, 736]], [[442, 664], [452, 668], [456, 690], [444, 684]]], hot: [[[524, 548], [542, 566], [544, 600], [532, 584]], [[520, 684], [527, 692], [523, 728]]], dark: [[[440, 600], [470, 596], [480, 640], [452, 656], [434, 660]], [[452, 700], [474, 690], [484, 740], [474, 789], [460, 789]]],
    after: () => { f.stroke([[498, 556], [488, 600], [468, 640], [444, 660]], 6, '#0e0908'); f.stroke([[502, 560], [493, 602], [474, 640]], 2.2, '#8a7464', { op: 0.6 });
      f.stroke([[540, 640], [510, 662], [474, 672]], 4.5, '#0e0908', { op: 0.9 }); f.stroke([[494, 676], [500, 710], [496, 748]], 3.4, '#0e0908', { op: 0.8 });
      split2(f, [[532, 560], [524, 596], [530, 628], [508, 660]], 5, { glowOp: 0.32 }); split2(f, [[486, 660], [478, 692], [492, 720], [488, 752]], 4.4, { glowOp: 0.3 }); split2(f, [[524, 596], [504, 610]], 2.8, { glow: false }); split2(f, [[492, 720], [512, 730], [516, 756]], 2.6, { glow: false }); split2(f, [[458, 612], [466, 632], [458, 650]], 2.6, { glow: false }); } }), cut3('fn', 62, 20));
  f.bone('leg_fn_3'); toes(508, 0, 78, 'char', false, 3);

  // ---- the lower jaw, dropped; only the room shows between the jaws
  f.bone('jaw');
  const jF = pts => HF(pts).map(q => { const r = add(JH, rot(sub(q, JH), 0.36)); return q[2] ? [...r, 1] : r; });
  { const inner = jF([[-20, 26], [14, 28], [44, 27], [70, 25], [74, 32], [40, 38], [0, 40]]);
    f.part(inner, { fill: '#5e2f2a', shadow: '#241010', light: '#8d5048', shade: 0.4, inkW: 1.2, cast: false, hatch: false });
    f.part(jF([[-8, 26], [18, 16], [44, 14], [62, 20], [66, 27], [40, 31], [6, 33]]), { fill: '#7a3f38', shadow: '#36161a', light: '#b8736a', shade: 0.45, maxShade: 6, inkW: 1.3, inkHeavy: 2, cast: false, hatch: false }); f.stroke(jF([[4, 25], [30, 20], [56, 23]]), 1.8, '#2c1214', { op: 0.8 });   // the tongue
    const jw = [[-34, 24], [-6, 34], [30, 35], [60, 31], [80, 26], [88, 34], [80, 50], [54, 58], [18, 62], [-18, 60], [-42, 48]];
    charMass(f, jF(jw), { flow: () => norm([-1, 0.4]), edge: 5, len: 9, gap: 8, cap: 34, look: { inkHeavy: 3 }, lit: [jF([[0, 36], [40, 37], [78, 32], [76, 40], [40, 44], [4, 44]])], after: () => split2(f, jF([[-20, 46], [4, 48], [26, 45], [48, 50]]), 3, { glowOp: 0.25 }) });
    const tooth = (x, y, h, w, lean) => { const q = jF([[x - w, y], [x + w, y - 1], [x + w * 0.5 + lean * 0.6, y - h * 0.6], [x + lean, y - h, 1], [x - w * 0.6 + lean * 0.4, y - h * 0.55]]); f.part(q, { fill: '#c9b98e', shadow: '#5a4426', light: '#efe6c8', shade: 0.45, inkW: 1.3, inkHeavy: 1.8, cast: false, hatch: false }); };
    for (const [x, h, w] of [[2, 11, 7], [16, 13, 7], [30, 12, 6.5], [43, 10, 5]]) tooth(x, 35, h, w, -1); tooth(66, 32, 31, 5.6, -5); tooth(76, 30, 9, 3, 0); tooth(82, 30, 8, 2.6, 1); }
  // ---- the head: a broad flat wedge, brow and cheekbone hard under the burnt skin, the lip dragged up off the teeth
  f.bone('head');
  const tooth = (x, y, h, w, lean) => { f.part(HF([[x - w, y - 2], [x + w, y - 3], [x + w * 0.55 + lean * 0.5, y + h * 0.55], [x + lean, y + h, 1], [x - w * 0.7 + lean * 0.4, y + h * 0.5]]), { fill: '#d6c79c', shadow: '#5a4426', light: '#f4ecd0', shade: 0.42, inkW: 1.3, inkHeavy: 1.9, cast: false, hatch: false }); f.line(HF([[x - w * 0.2, y + 2], [x + lean * 0.5, y + h * 0.55]]), 1, '#fff8e0', { op: 0.7 }); };
  // the palate and gum above the teeth
  f.part(HF([[-14, 16], [30, 8], [66, 0], [92, 2], [90, 14], [60, 18], [20, 26], [-10, 28]]), { fill: '#6b332c', shadow: '#280f0e', light: '#a0574c', shade: 0.4, inkW: 1.2, cast: false, hatch: false });
  for (const [x, y, h, w] of [[4, 24, 12, 8], [20, 21, 14, 8.5], [35, 18, 13, 7], [48, 15, 10, 5]]) tooth(x, y, h, w, -1);
  tooth(70, 13, 34, 6.4, -7); for (const [x, h] of [[82, 10], [88, 9], [93, 7]]) tooth(x, 12, h, 2.8, 0);
  const ear = (c, a, s, fl) => { const G = frame(c, a, s); charMass(f, G([[-0.5, 0.35], [-0.62, -0.2], [-0.3, -0.72], [0.16, -0.8], [0.5, -0.4], [0.5, 0.1], [0.3, 0.5]]), { flow: () => norm([-1, -0.4]), edge: 5, len: 8, gap: 7, look: { fill: fl ? '#2b2320' : '#40352f' } }); if (!fl) { f.flat(G([[-0.24, 0.24], [-0.32, -0.2], [-0.04, -0.52], [0.24, -0.36], [0.22, 0.06], [0.06, 0.34]]), '#120b0a'); f.stroke(G([[-0.24, 0.2], [-0.3, -0.18], [-0.04, -0.48]]), 2, '#8a7464', { op: 0.7 }); } };
  ear(HF([[-34, -46]])[0], 0.5, 27, true);
  const skull = [[-62, -14], [-52, -40], [-28, -54], [4, -56], [28, -50], [50, -40], [74, -32], [94, -28], [104, -18], [104, -4], [96, 6], [78, 10], [54, 8], [28, 14], [8, 26], [-14, 38], [-40, 38], [-60, 22]];
  charMass(f, HF(skull), { flow: p => norm([-1, -0.25]), edge: 0, len: 9, gap: 8, cap: 78, open: p => p[0] < HF([[-34, 0]])[0][0] + (p[1] - 560) * 0.3, look: { maxShade: 14, inkHeavy: 3.4 },
    lit: [HF([[-40, -44], [2, -54], [30, -48], [22, -34], [-8, -34], [-36, -32]]), HF([[36, -42], [74, -31], [98, -26], [84, -18], [54, -24]]), HF([[-8, -4], [22, -10], [36, -2], [18, 8], [-6, 10]])], hot: [HF([[-20, -50], [8, -54], [24, -48], [4, -42]]), HF([[50, -37], [80, -29], [68, -26]])], dark: [HF([[-60, 0], [-20, 12], [4, 20], [-14, 38], [-50, 36]]), HF([[24, -18], [50, -18], [60, -4], [40, 4], [28, -4]])],
    after: () => {
      // the snarl: folds packed up the muzzle behind the nose and round the lifted lip
      for (const q of [[[62, -26], [56, -12], [62, 2]], [[72, -24], [68, -11], [74, 2]], [[82, -22], [79, -10], [84, 1]], [[52, -26], [46, -14], [50, -1]]]) { f.stroke(HF(q), 3.6, '#0c0706', { op: 0.95 }); f.stroke(HF(q.map(p => [p[0] + 3.4, p[1]])), 1.8, '#947d6c', { op: 0.75 }); }
      f.stroke(HF([[96, 5], [78, 9], [54, 7], [28, 13], [8, 25], [-10, 34]]), 4.4, '#0b0605'); f.stroke(HF([[90, 1], [60, 2], [30, 8], [8, 19]]), 2, '#947d6c', { op: 0.7 });
      split2(f, HF([[-52, -26], [-28, -22], [-10, -30], [12, -26]]), 4.6, { glowOp: 0.3 }); split2(f, HF([[-28, -22], [-22, 0], [-34, 20]]), 4, { glowOp: 0.3 }); split2(f, HF([[30, -44], [44, -36], [60, -36]]), 2.8, { glow: false }); split2(f, HF([[-22, 0], [-2, 8], [8, 4]]), 2.8, { glow: false }); } });
  f.stroke(HF([[-62, 20], [-40, 38], [-14, 38], [8, 26]]), 3, INK);
  // eye: small, close, sunk under the brow, a live ember in it
  f.flat(HF([[24, -25], [36, -31], [50, -26], [54, -18], [40, -13], [28, -17]]), '#090504'); f.flat(HF([[34, -21], [41, -24], [48, -20.5], [41, -18]]), '#b8561c'); f.flat(HF([[38, -21.4], [42, -23.2], [46.4, -20.8], [42, -19]]), '#f3a54a'); f.flat(HF([[41, -23.6], [43.4, -23.4], [43, -18.4], [41.2, -18.4]]), '#140805');
  f.part(HF([[16, -30], [32, -41], [52, -35], [60, -23], [48, -27], [34, -29], [24, -23]]), Q.CHAR(f, { fill: '#4a3d35', inkW: 1.4, inkHeavy: 2.2, cast: false, hatch: false, maxShade: 5 })); f.stroke(HF([[22, -32], [36, -38], [50, -33]]), 1.8, '#a58f7d', { op: 0.8 });
  // nose
  f.part(HF([[90, -33], [104, -30], [111, -20], [108, -8], [98, -6], [90, -14]]), { fill: '#231b1c', shadow: '#080506', light: '#6d6266', shade: 0.4, inkW: 1.5, inkHeavy: 2.2, cast: false, hatch: false }); f.flat(HF([[99, -20], [106, -19], [105, -12], [100, -13]]), '#050303'); f.stroke(HF([[94, -29], [103, -26]]), 2, '#a9a0a2', { op: 0.8 });
  for (const [a, b] of [[[74, -4], [92, 24]], [[68, -2], [80, 26]], [[80, -5], [104, 16]]]) f.line(HF([a, lerp(a, b, 0.5), [b[0], b[1] - 4]]), 1.1, '#1a1210', { op: 0.9 });   // whiskers burnt short
  ear(HF([[-44, -36]])[0], 0.05, 32, false); f.stroke([add(HF([[-44, -36]])[0], [7, -24]), add(HF([[-44, -36]])[0], [2, -15]), add(HF([[-44, -36]])[0], [7, -10])], 3, '#0b0605');   // torn
  // ---- what it brought up: a miner's belt, scorched, the buckle swinging
  f.bone('jaw');
  { const a = jF([[58, 27]])[0], LE = o => Object.assign({ fill: '#5a4030', shadow: '#1e140e', light: '#94745a', shade: 0.42, inkW: 1.5, inkHeavy: 2.6, hatch: false, cast: false }, o);
    f.part([add(a, [-12, -10]), add(a, [6, -12]), add(a, [10, 14]), add(a, [2, 44]), [...add(a, [6, 74]), 1], [...add(a, [-1, 66]), 1], [...add(a, [-8, 78]), 1], add(a, [-14, 44]), add(a, [-8, 14])], LE()); f.line([add(a, [-6, -6]), add(a, [-2, 16]), add(a, [-9, 44]), add(a, [-7, 66])], 1.2, '#c2a684', { op: 0.6, dash: '4 3' });
    const b = add(a, [16, -8]); f.part([add(b, [-10, -4]), add(b, [6, -6]), add(b, [13, 12]), add(b, [9, 34]), add(b, [-5, 34]), add(b, [-3, 14])], LE({ fill: '#6a4c38' })); const c = add(b, [2, 42]); const R = [[-11, -10, 1], [11, -10, 1], [12, 11, 1], [-12, 11, 1]].map(p => [...add(c, p), 1]); f.line([...R, R[0]], 6.4, INK, { straight: true }); f.line([...R, R[0]], 3.4, '#8f8a80', { straight: true }); f.line([R[0], R[1]], 1.2, '#dcd8cc', { straight: true }); f.line([add(c, [0, -10]), add(c, [1, 13])], 4.4, INK); f.line([add(c, [0, -10]), add(c, [1, 12])], 2, '#8f8a80'); }
  { const a = jF([[72, 26]])[0]; f.stroke([add(a, [2, 8]), add(a, [3, 20]), add(a, [1, 34])], 2.4, '#5d1813', { op: 0.9 }); }
  Q.steam(f, HF([[84, 16]])[0], 70, 12, { op: 0.16, drift: 16, lineOp: 0.45 });
  f.bone('root'); f.flat([[90, 789], [240, 784], [480, 783], [700, 788], [640, 797], [400, 800], [150, 797]], '#161a24', { op: 0.42 });
  return f;
}

module.exports = { heroes: [{ key: 'glacier_wolverine', name: 'Glacier Wolverine', tier: 'small', w: 820, h: 820, flip: true, build: glacierWolverine }] };
