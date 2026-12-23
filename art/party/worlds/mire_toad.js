// World II, the Mire Toad, redrawn (2026-12-23). "Fat on the fen's poison." A toad as big as a mastiff that has eaten whatever the mire gave it and kept
// the poison: glands behind the eyes like fists, blisters along the spine with spawn settled in them, a throat blown out tight as a drum.
// It sits as toads sit, all belly, elbows out, thighs folded flat along the flank, long feet under it. The last thing it took has not gone
// down yet: a mallard's leg and wing-feathers between the lips, the tongue still round them.
// Built facing right, seen from its right and a little above. Head and trunk are one outline shared out at the neck; there is no neck.
// Layers: far hind leg, far fore leg, trunk and head, near hind leg (foot, shank, thigh), lower jaw, throat, tongue and prey, near fore leg.
'use strict';
const M = require('./kit_mire3');
const { C, G, W3, E, INK, F2, F3, V2, pal, clip, split, side, form, SK, rnd } = M;
const { add, sub, mul, lerp, rot, mix, lp, ell, frame, norm } = E;
const GY = 790;
function mireToad() { const f = M.fig(233, { groundY: GY, inkHeavy: 4 }); draw(f); return W3.tidy(f); }
function draw(f) {
  const FL = (p, c, op) => f.flat(p, c, { op }), fo = (l, w, c, o) => V2.fold(f, l, w, c, o);
  const H = pal('#6f5d3a', { d: '#433725', dd: '#1d1812', l: '#ab9560' }), HF = pal('#53462d', { d: '#33291c', dd: '#17120e', l: '#7f6d48' }), BY = pal('#a59768', { d: '#6b6040', dd: '#322c1e', l: '#d9cc97' });
  const NK = [382, 588], HG = [392, 606];
  const FN = [[402, 656], [352, 738], [414, 768]], FF = [[430, 660], [470, 734], [512, 766]], BN = [[134, 690], [280, 662], [132, 764]], BF = [[120, 680], [236, 664], [70, 764]];
  f.joint('body', [250, 690]).joint('head', NK, 'body').joint('jaw', HG, 'head').joint('throat', [470, 646], 'head').joint('tongue', [500, 618], 'jaw');
  for (const [n, L] of [['leg_ff', FF], ['leg_fn', FN], ['leg_bf', BF], ['leg_bn', BN]]) f.joint(n + '_1', L[0], 'body').joint(n + '_2', L[1], n + '_1').joint(n + '_3', L[2], n + '_2');
  f.bone('root'); M.ground(f, [300, GY - 2], 270, 11, { sedge: [[34, 40, 6]], n: 16 });

  // a wart: a horny bead with its own foot of shade and a worn, lit crown. Never a ring
  const wart = (p, r, P = H) => { const w = r * rnd(f, 0.95, 1.3), h = r * rnd(f, 0.72, 0.95); f.flat(ell(add(p, [-r * 0.3, r * 0.42]), w * 1.06, h, 0, 7), P.dd, { op: 0.6 }); f.flat(Array.from({ length: 7 }, (_, i) => { const a = i / 7 * 6.283; return [p[0] + Math.cos(a) * w * rnd(f, 0.88, 1.1), p[1] + Math.sin(a) * h * rnd(f, 0.88, 1.1)]; }), mix(P.c, P.l, rnd(f, 0.05, 0.35)), { stroke: P.dd, sw: Math.max(0.8, r * 0.14) }); if (r > 2.6) { f.flat([[p[0] - w, p[1] + h * 0.1], [p[0] - w * 0.1, p[1] + h * 0.34], [p[0] + w * 0.7, p[1] + h * 0.4], [p[0], p[1] + h], [p[0] - w * 0.7, p[1] + h * 0.7]], P.d, { op: 0.75 }); f.flat(ell(add(p, [w * 0.24, -h * 0.36]), w * 0.42, h * 0.24, 0.3, 7), P.l, { op: 0.85 }); } };
  const warts = (region, d, r0, r1, P, keep) => G.strew(f, region, d, null, keep).sort((a, b) => a[1] - b[1]).forEach(p => wart(p, rnd(f, r0, r1) * (f.r() < 0.12 ? 1.6 : 1), P));
  // a webbed foot flat on the mud. w: heel or wrist, dir +1 right, L its length, n toes, fan: how far they part up and down
  const paw = (w, L, P, o = {}) => { const n = o.n || 5, d = o.dir || 1, k = L / 130, pl = add(w, [d * L * 0.34, (GY - 8 - w[1]) * 0.75]), T = []; for (let i = 0; i < n; i++) { const u = i / (n - 1), y = GY - 13 + u * 14, l = L * [0.76, 0.96, 1.08, 0.92, 0.62][n === 5 ? i : i + 1]; T.push([add(pl, [0, (u - 0.5) * 9 * k]), [lerp(pl, [w[0] + d * l, y], 0.45)[0], y - 11 * k + u * 3], [w[0] + d * l * 0.84, y - 4 * k], [w[0] + d * l, y]]); }
    for (let i = 0; i < n - 1; i++) { const a = T[i], b = T[i + 1], m = add(lerp(lerp(a[1], a[2], 0.7), lerp(b[1], b[2], 0.7), 0.5), [d * 3, 1]); FL([a[0], a[1], lerp(a[2], a[3], 0.1), m, lerp(b[2], b[3], 0.1), b[1], b[0]], mix(P.d, '#4a4a22', 0.35), 1); f.line([lerp(a[2], a[3], 0.1), m, lerp(b[2], b[3], 0.1)], 1.6, INK, { op: 0.8 }); f.line([lerp(a[0], b[0], 0.5), m], 1.1, P.dd, { op: 0.7 }); }
    for (const q of T) { f.part(F3.tube(q, [17 * k, 14 * k, 10.5 * k, 8 * k], { bp: [[1, 0, 0.12, 0.2], [2, 0, 0.12, 0.16]], bq: [[1, 0, 0.12, 0.2], [2, 0, 0.12, 0.16]] }), SK(f, P, { inkW: 1.3, inkHeavy: 2.4, cast: false, shade: 0.36, maxShade: 5 })); for (const j of [1, 2]) f.flat(ell(add(q[j], [0, -1.6]), 4.6 * k, 2 * k, 0, 7), P.l, { op: 0.6 }); f.flat(ell(add(q[3], [d * 2, -0.6]), 5 * k, 3.4 * k, 0, 7), P.dd, { op: 0.45 }); }
    const b = [add(w, [-d * 9 * k, -11 * k]), add(w, [-d * 18 * k, 2 * k]), [w[0] - d * 15 * k, GY - 5], [w[0] - d * 4 * k, GY - 1], [w[0] + d * 20 * k, GY - 1], add(pl, [d * 12 * k, 9 * k]), add(pl, [d * 16 * k, 0]), add(pl, [d * 6 * k, -10 * k]), add(w, [d * 17 * k, -8 * k])]; form(f, b, SK(f, P, { inkW: 1.4, inkHeavy: 2.8, cast: false }), () => { FL([[b[0][0] - d * 6, b[0][1]], add(w, [0, 0]), add(pl, [d * 10, 4]), [pl[0], GY + 6], [b[1][0] - d * 10, GY + 6]], P.d, 0.7); for (const j of [1, 2, 3]) f.stroke([add(w, [d * 6, -4 + j * 3]), lerp(w, T[Math.min(j, n - 1)][0], 0.7), T[Math.min(j, n - 1)][0]], 2, P.dd, { op: 0.6 }); }); };

  // ================= far legs
  const shank = (b, A, B, w0, w1, P) => { f.bone(b); const T = F2.tube([A, lerp(A, B, 0.45), B], [w0, w0 * 0.92, w1], { curve: true }), dv = norm(sub(B, A)), q = [...T.poly.slice(0, T.S.length), add(T.at(2, 0.6), mul(dv, w1 * 0.3)), add(T.at(2, -0.6), mul(dv, w1 * 0.3)), ...T.poly.slice(T.S.length), add(T.at(0, -0.62), mul(dv, -w0 * 0.34)), add(T.at(0, 0.62), mul(dv, -w0 * 0.34))]; form(f, q, SK(f, P), () => { F2.shadeForm(f, T, T.normal(1)[0] * 0.6 - T.normal(1)[1] * 0.8 > 0 ? 1 : -1, P, { edge: 0.2, bounce: false }); for (let i = 0; i < 14; i++) wart(T.at(rnd(f, 0.1, 1.9), rnd(f, -0.7, 0.8)), rnd(f, 1.6, 3.4), P); }); return T; };
  f.bone('leg_bf_3'); paw(BF[2], 118, HF); shank('leg_bf_2', BF[1], BF[2], 54, 28, HF);
  f.bone('leg_bf_1'); form(f, [[70, 690], [110, 640], [180, 624], [240, 640], [252, 676], [220, 712], [150, 740], [90, 736]], SK(f, HF), () => FL([[60, 700], [160, 690], [250, 690], [220, 760], [60, 760]], HF.dd, 0.5));
  f.bone('leg_ff_3'); paw(FF[2], 74, HF, { n: 4 }); shank('leg_ff_2', FF[1], FF[2], 44, 30, HF); shank('leg_ff_1', FF[0], FF[1], 58, 46, HF);

  // ================= trunk and head
  const O = [[540, 598], [543, 580], [532, 562], [512, 546], [490, 522], [474, 498], [462, 480], [440, 470], [418, 476], [402, 492], [380, 494], [350, 484], [312, 478], [270, 466], [220, 470], [170, 494], [124, 534], [88, 590], [66, 654], [64, 712], [86, 758], [140, 782], [220, 790], [310, 789], [396, 780], [446, 750], [454, 700], [436, 656], [396, 622], [440, 622], [500, 617], [530, 611]];
  const near = [390, 612], cutD = norm([0.917, -0.4])   // from the nape down to the corner of the jaw: the breast stays with the trunk
   , cuts = [['body', side(near, mul(cutD, -1), 60)], ['head', side(near, cutD, 24)]];
  const back = [[392, 500], [350, 492], [300, 484], [240, 480], [180, 502], [132, 544], [100, 600]];
  split(f, () => { form(f, O, SK(f, H, { maxShade: 14, inkHeavy: 4.6, tex: 'mottle233', texOp: 0.28 }), () => {
    // the hanging mass: dark under the flank and behind, belly pale where it spreads on the mud
    FL([[40, 560], [104, 580], [150, 660], [230, 720], [330, 736], [420, 720], [470, 700], [480, 830], [40, 830]], H.d, 0.85); FL([[40, 640], [96, 680], [150, 740], [250, 764], [360, 760], [440, 740], [440, 830], [40, 830]], H.dd, 0.55);
    FL([[160, 830], [190, 772], [270, 760], [350, 766], [420, 748], [450, 756], [440, 830]], BY.d, 0.75); for (let i = 0; i < 16; i++) { const x = 190 + i * 15; f.stroke([[x, 764 + rnd(f, -3, 3)], [x + 5, 776], [x + 2, 792]], 2, BY.dd, { op: 0.6 }); }
    // light over head and back, broken by what grows there
    FL([[250, 474], [330, 482], [392, 496], [380, 520], [320, 518], [250, 512], [200, 520], [180, 506]], H.l, 0.42); FL([[474, 506], [500, 532], [536, 566], [538, 584], [510, 576], [486, 556], [462, 530]], H.l, 0.5); FL([[420, 540], [460, 556], [500, 584], [480, 600], [430, 586]], H.d, 0.5);
    // folds of slack skin: behind the jaw, over the shoulder, along the flank
    for (const [l, w] of [[[[366, 540], [354, 590], [372, 640]], 12], [[[342, 552], [326, 606], [338, 668]], 12], [[[310, 560], [292, 610], [300, 660]], 11], [[[410, 640], [392, 690], [404, 750]], 11], [[[326, 680], [318, 720], [332, 764]], 10]]) fo(l, w, H);
    // the dark bars toads have, breaking up over the back
    for (const l of [[[[240, 500], [262, 540], [250, 580]]], [[[182, 530], [206, 570], [196, 606]]], [[[300, 506], [318, 536], [306, 560]]]]) f.stroke(l[0], 22, H.dd, { op: 0.4 });
    warts([[96, 600], [140, 540], [220, 484], [300, 490], [384, 504], [380, 600], [330, 660], [200, 640], [110, 690], [74, 690]], 15, 2, 4.6, H, p => 0.85 - (p[1] - 480) / 420); warts([[404, 500], [470, 510], [530, 566], [530, 596], [420, 600], [396, 560]], 12, 1.3, 2.7, H, () => 0.6); });
    // the row of big ones along the backbone's far edge
    for (let i = 0; i < 15; i++) { const u = i / 14, k = u * (back.length - 1), j = Math.min(back.length - 2, Math.floor(k)), p = lerp(back[j], back[j + 1], k - j); wart(add(p, [rnd(f, -5, 5), rnd(f, -10, -2)]), rnd(f, 3.4, 7), H); }
  }, cuts);
  // the gland behind the eye, tight with milk; the pores it comes out of, and some that has
  f.bone('head'); M.sac(f, [368, 526], 46, 25, 0.24, { pal: pal('#878648', { d: '#53552c', dd: '#272a17', l: '#c6c385' }), spawn: 0, pen: 1.1 }); for (let i = 0; i < 17; i++) { const p = add([368, 528], rot([rnd(f, -36, 36), rnd(f, -13, 14)], 0.24)); f.flat(ell(p, 2.1, 1.5, 0.3, 6), '#22240f', { op: 0.85 }); }
  M.ooze(f, [[352, 545, 26, 4.4], [368, 550, 40, 5], [384, 549, 20, 3.8]], { c: '#d6d2ae', d: '#8f8d68', dd: '#5a5a3e', l: '#f4f2da', h: '#ffffff' });
  // blisters, moss and fungus on the back
  f.bone('body'); M.moss(f, [[134, 536], [170, 502], [212, 480]], 11, { hang: 22 }); M.caps(f, [[160, 506, -0.55, 0.6, -4], [190, 490, -0.2, 0.86, 4], [208, 482, 0.2, 0.5]], { c: 0 });
  M.sacs(f, [[262, 500, 12, 0.8], [292, 484, 17, 0.84], [236, 482, 9], [320, 500, 9, 0.8], [282, 520, 8]], {}); M.sacs(f, [[216, 552, 13, 0.8, 0.3], [238, 570, 20, 0.86], [264, 560, 9]], {}); M.sacs(f, [[122, 604, 11], [106, 628, 16, 0.9], [130, 632, 7]], {}); M.ooze(f, [[236, 584, 22, 3.6], [104, 640, 26, 4]]);
  // the eye: gold, slit level, the lid half down over it
  f.bone('head');
  { const e = [446, 508], q = frame(e, 0.14, 1); form(f, q([[-34, 10], [-30, -12], [-14, -30], [8, -34], [26, -22], [34, 0], [28, 14], [0, 22], [-24, 20]]), SK(f, H, { inkHeavy: 3.4, cast: false }), () => { FL(q([[-40, 0], [-20, -4], [-10, 14], [0, 30], [-40, 30]]), H.d, 0.8); FL(q([[-8, -32], [12, -34], [26, -20], [10, -20], [-6, -22]]), H.l, 0.6); for (let i = 0; i < 6; i++) wart(q([[rnd(f, -24, 14), rnd(f, -28, -18)]])[0], rnd(f, 1.6, 3)); });
    f.flat(q([[-20, 4], [-10, -8], [6, -11], [20, -5], [25, 5], [12, 13], [-6, 14]]), '#120e09', { stroke: INK, sw: 1.6 }); form(f, q([[-17, 4], [-8, -5], [6, -8], [18, -3], [22, 5], [11, 11], [-5, 12]]), { fill: '#a98b34', shadow: '#5a4618', light: '#e2c868', shade: 0.35, inkW: 0, inkHeavy: 0, cast: false, hatch: false }, () => { for (let i = 0; i < 20; i++) { const a = i / 20 * 6.283; f.line([add(e, [4 + Math.cos(a) * 6, 1 + Math.sin(a) * 3.4]), add(e, [4 + Math.cos(a) * 17, 1 + Math.sin(a) * 9])], 1, i % 2 ? '#5f4a18' : '#d9bc5c', { op: 0.6 }); } }); f.flat(q([[-7, 3], [0, -1.6], [10, -1.6], [16, 2.6], [9, 6], [0, 6.4]]), '#0c0a08'); f.flat(ell(add(e, [12, -3]), 2.8, 1.8, 0, 7), '#fbf4d8');
    form(f, q([[-26, 6], [-16, -13], [4, -20], [21, -13], [28, 2], [19, -4], [5, -8], [-9, -5], [-19, 5]]), SK(f, H, { inkW: 1.4, inkHeavy: 2.2, cast: false, shade: 0.3, maxShade: 4 }), () => FL(q([[-8, -15], [6, -18], [18, -11], [5, -12]]), H.l, 0.7)); f.stroke(q([[-21, 8], [-6, 16], [12, 15], [26, 7]]), 3.6, H.dd); f.stroke(q([[-20, 13], [-4, 21], [14, 20], [28, 11]]), 3, H.l, { op: 0.55 }); }
  f.stroke([[516, 560], [522, 556], [526, 562]], 5, '#120e0a'); f.stroke([[512, 556], [521, 551], [528, 556]], 2, H.l, { op: 0.7 });
  // the roof of the mouth, seen only when it opens
  form(f, [[398, 612], [450, 614], [528, 604], [522, 616], [450, 630], [404, 624]], { fill: '#7a4c44', shadow: '#3a2020', shade: 0.4, inkW: 1.2, inkHeavy: 2, cast: false, hatch: false }, null);

  // ================= near hind leg: foot, shank, then the thigh over both
  f.bone('leg_bn_3'); paw(BN[2], 158, H); shank('leg_bn_2', BN[1], BN[2], 66, 34, H);
  f.bone('leg_bn_1'); { const t = [[80, 720], [84, 672], [116, 636], [168, 618], [226, 604], [268, 598], [300, 612], [316, 638], [312, 664], [288, 684], [242, 700], [196, 722], [140, 750], [98, 752]]; form(f, t, SK(f, H, { maxShade: 13, inkHeavy: 4.4, tex: 'mottle233', texOp: 0.26 }), () => { FL([[60, 700], [130, 690], [210, 684], [310, 668], [300, 730], [120, 770], [60, 760]], H.d, 0.8); FL([[60, 730], [140, 722], [230, 700], [300, 684], [280, 740], [100, 780]], H.dd, 0.5); FL([[130, 636], [190, 620], [250, 622], [288, 642], [240, 648], [170, 652], [120, 664]], H.l, 0.45); f.stroke([[262, 606], [284, 626], [288, 654], [276, 676]], 5, H.dd, { op: 0.55 }); FL([[276, 606], [302, 618], [308, 640], [292, 636]], H.l, 0.5); fo([[120, 650], [150, 690], [200, 706]], 10, H); fo([[96, 680], [112, 712], [150, 730]], 9, H); for (const x of [150, 200, 250]) f.stroke([[x - 6, 610], [x + 8, 650], [x - 2, 690]], 19, H.dd, { op: 0.42 }); warts([[90, 680], [130, 640], [200, 622], [290, 640], [290, 680], [190, 710], [100, 740]], 15, 1.8, 4.2, H, () => 0.8); }); M.sacs(f, [[176, 644, 7], [190, 656, 11, 0.86], [206, 646, 6]], {}); }

  // ================= near fore leg, upper half: elbow out; the jaw and the throat hang in front of its shoulder
  { f.bone('leg_fn_1'); W3.fadeIn(f, [416, 616], [394, 668], () => shank('leg_fn_1', [408, 634], [354, 738], 92, 60, H)); fo([[384, 660], [372, 696], [352, 720]], 9, H); M.sacs(f, [[370, 672, 6.4], [382, 684, 9, 0.9]], {}); }

  // ================= the throat, blown; then the jaw that it hangs from
  f.bone('throat'); { const t = [[404, 640], [440, 652], [490, 650], [528, 640], [552, 668], [560, 704], [544, 744], [508, 768], [462, 770], [424, 748], [404, 708], [396, 668]], T = pal('#a3a262', { d: '#6a6c3c', dd: '#33371f', l: '#dcdba2' }); form(f, t, SK(f, T, { maxShade: 14, inkHeavy: 4.2, shade: 0.12 }), () => {
      FL([[380, 640], [440, 670], [446, 720], [490, 750], [560, 738], [540, 790], [380, 790]], T.d, 0.8); FL([[380, 680], [420, 720], [456, 756], [520, 764], [500, 790], [380, 790]], T.dd, 0.5); FL([[474, 668], [522, 664], [544, 694], [534, 724], [500, 704], [478, 690]], T.l, 0.5); FL([[506, 674], [528, 678], [538, 700], [524, 700]], '#f3f2d0', 0.75);
      for (const [p, a, l] of [[[412, 664], 0.6, 30], [[440, 656], 1.1, 32], [[410, 700], 0.2, 26], [[500, 652], 1.7, 24], [[430, 740], -0.5, 26], [[470, 764], -1.2, 26]]) F3.marbling(f, p, a, l, '#4a4a2a', 2.2); for (const l of [[[402, 648], [424, 672], [430, 700]], [[424, 652], [446, 678], [456, 700]], [[400, 672], [414, 700], [428, 720]], [[452, 654], [466, 672], [470, 690]], [[542, 650], [530, 664], [526, 680]], [[552, 690], [546, 714], [530, 730]]]) fo(l, 6, T); for (let i = 0; i < 22; i++) wart([rnd(f, 404, 548), rnd(f, 656, 758)], rnd(f, 1.2, 2.6), T); for (let i = 0; i < 24; i++) f.flat(ell([rnd(f, 430, 530), rnd(f, 710, 762)], rnd(f, 1.6, 4), rnd(f, 1.4, 3), 0, 6), T.dd, { op: 0.4 }); }); }
  f.bone('jaw'); { const j = [[388, 604], [440, 616], [500, 611], [536, 601], [545, 612], [536, 632], [504, 652], [456, 664], [412, 656], [388, 632]]; form(f, j, SK(f, BY, { maxShade: 9, inkHeavy: 3.8 }), () => { FL([[380, 600], [440, 614], [500, 610], [550, 598], [548, 616], [500, 627], [440, 632], [380, 622]], H.c, 1); FL([[384, 622], [440, 632], [500, 627], [546, 616], [544, 622], [500, 634], [440, 640], [384, 632]], H.dd, 0.4); FL([[380, 630], [440, 646], [500, 640], [540, 628], [520, 670], [380, 670]], BY.d, 0.55); for (let i = 0; i < 26; i++) { const p = [rnd(f, 396, 536), 0]; p[1] = 640 - Math.abs(p[0] - 440) * 0.08 + rnd(f, -4, 12); wart(p, rnd(f, 1.4, 2.6), BY); } FL([[470, 618], [520, 610], [540, 612], [520, 620], [474, 626]], H.l, 0.5); }); f.stroke([[386, 602], [404, 614], [450, 620], [504, 614], [540, 603]], 4.6, INK); f.stroke([[378, 596], [384, 610], [380, 626]], 5, INK); f.stroke([[372, 600], [376, 614], [372, 628]], 3, H.l, { op: 0.6 }); }

  // ================= what is not down yet
  f.bone('tongue');
  {
    const P = pal('#8e4b45', { d: '#552a2a', dd: '#2a1416', l: '#cf8a7c' }), t = [[448, 618], [456, 634], [470, 648], [490, 655], [508, 650], [520, 634], [527, 609], [500, 614], [474, 618]]; form(f, t, SK(f, P, { inkHeavy: 3.2, cast: false }), () => { FL([[440, 610], [530, 604], [526, 618], [490, 624], [450, 626]], P.dd, 0.7); FL([[446, 624], [466, 630], [474, 652], [490, 664], [446, 664]], P.d, 0.8); f.stroke([[486, 618], [488, 634], [490, 652]], 3.4, P.dd, { op: 0.8 }); FL([[498, 628], [516, 622], [510, 640], [498, 646]], P.l, 0.6); f.stroke([[504, 646], [514, 636], [519, 622]], 2.4, '#f3cfc0', { op: 0.9 }); }); M.ooze(f, [[482, 652, 34, 3.8], [500, 652, 18, 3.2]], { c: '#a9a878', d: '#6c6b48', dd: '#35351f', l: '#e6e4bc', h: '#ffffff' });
    // wing feathers, wet, then the leg with its webbed foot, 
    for (const [a, l, c] of [[1.0, 58, '#4a4c46'], [0.72, 70, '#5b5d54'], [0.46, 60, '#3d4a4a'], [1.3, 40, '#7b776a']]) { const p = [498, 614], F = frame(p, a, 1); form(f, F([[-4, -4], [l * 0.4, -7], [l * 0.85, -6], [l, 0, 1], [l * 0.9, 5], [l * 0.5, 7], [-4, 4]]), { fill: c, shadow: mix(c, '#0e0e10', 0.6), light: mix(c, '#fff', 0.35), shade: 0.35, inkW: 1.4, inkHeavy: 2.4, cast: false, hatch: false }, () => { for (let i = 0; i < 9; i++) f.line(F([[l * (0.14 + i * 0.09), 0], [l * (0.22 + i * 0.09), i % 2 ? 7 : -7]]), 1, INK, { op: 0.6 }); }); f.line(F([[0, 0], [l * 0.95, 0]]), 1.8, '#c9c0a0'); }
    const L = [[474, 614], [482, 650], [474, 684]]; f.line(L, 9, INK); f.line(L, 5.6, '#a9743a'); f.line(L.map(q => add(q, [1.3, 0])), 1.6, '#dda864', { op: 0.8 }); for (const t of [0.3, 0.55, 0.8]) { const p = lerp(L[1], L[2], t); f.line([add(p, [-3, -1]), add(p, [3, 0.6])], 1.2, INK, { op: 0.7 }); } const k = L[2]; form(f, [add(k, [-3, -3]), add(k, [4, -3]), add(k, [14, 14]), [...add(k, [22, 30]), 1], add(k, [10, 25]), [...add(k, [2, 36]), 1], add(k, [-6, 26]), [...add(k, [-17, 30]), 1], add(k, [-10, 12])], { fill: '#9a6a34', shadow: '#4e3219', light: '#d49c56', shade: 0.35, inkW: 1.5, inkHeavy: 2.6, cast: false, hatch: false }, () => { for (const e of [[21, 28], [2, 34], [-15, 28]]) f.line([k, add(k, mul(e, 0.55)), add(k, e)], 3, '#c08a48'); });
  }

  // ================= the near fore arm, turned in under the throat
  f.bone('leg_fn_3'); paw(FN[2], 88, H, { n: 4 }); shank('leg_fn_2', FN[1], FN[2], 60, 36, H);
}
module.exports = { mireToad, heroes: [{ key: 'mire_toad', name: 'Mire Toad', tier: 'small', w: 600, h: 820, flip: true, build: mireToad }] };
