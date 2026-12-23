// World IV, the Gallery Rats, redrawn 2026-12-23. "They ate the miners' bread, then the miners' candles. What they ate burns." A swarm over an
// upturned food tin with a lit lamp under it. The rat itself is the crypt's (crypt_rats.js, drawn from its spine), but no two here are the
// same: six ways to stand, each bent, sized, coated and hurt differently, some turned round, some half hidden. What marks them as the
// pits': tallow burning in the gut. Flanks split and glowing, bellies blown up tight and yellow, tails burnt down to a live stub.
// Bones as before: heap, and rat_1 .. rat_14 on it, one layer each.
'use strict';
const N = require('./kit_pits2');
const { rat, COATS } = require('./crypt_rats');
const { G, E, INK, T, V2, HOT, SUL, cloth, clipDraw, add, sub, mul, lerp, rot, mix, ell, norm, smooth } = N;
const GY = 790;
// poses in units of the rat's own size, feet at the origin, facing right
const u = (o, s, k) => { const q = p => [(p[0] - o[0]) / s, (p[1] - o[1]) / s], r = {}; for (const [a, v] of Object.entries(k)) r[a] = a === 'w' ? v.map(x => x / s) : a === 'head' ? Object.assign({}, v, { at: q(v.at) }) : a === 'hw' ? v / s : Array.isArray(v) ? v.map(q) : v; return r; };
const POSE = {
  eat: u([172, 787], 90, { sp: [[124, 752], [130, 706], [162, 680], [196, 690], [212, 702]], w: [84, 102, 88, 66, 56], head: { at: [226, 720], a: 0.72, ear: -0.35 }, tail: [[110, 772], [84, 782], [60, 776]], hind: [[126, 748], [172, 756], [138, 778], [182, 787]], hw: 84, fore: [[190, 730], [206, 756], [226, 770], [242, 782]], foreF: [[204, 724], [226, 748], [246, 766], [260, 778]] }),
  lunge: u([400, 785], 108, { sp: [[298, 744], [330, 704], [382, 690], [432, 704], [458, 716]], w: [88, 108, 98, 76, 66], head: { at: [484, 724], a: 0.06, open: 0.62, ear: -1.0 }, tail: [[280, 758], [246, 768], [214, 752]], hind: [[316, 742], [368, 752], [330, 776], [380, 785]], hw: 92, fore: [[424, 736], [448, 762], [470, 776], [494, 784]], foreF: [[440, 730], [482, 750], [512, 768], [536, 774]] }),
  rim: u([210, 592], 96, { sp: [[132, 558], [152, 512], [196, 492], [236, 508], [256, 524]], w: [84, 108, 100, 74, 60], head: { at: [284, 538], a: 0.42, open: 0.4, ear: -0.95 }, tail: [[116, 566], [90, 580], [74, 606]], hind: [[150, 534], [194, 560], [162, 580], [204, 590]], hw: 88, fore: [[236, 546], [248, 580], [262, 594], [280, 598]], foreF: [[252, 540], [286, 570], [300, 588], [318, 592]] }),
  up: u([286, 594], 92, { sp: [[262, 560], [252, 508], [272, 454], [306, 420], [328, 410]], w: [92, 104, 86, 66, 58], head: { at: [350, 398], a: -0.28, ear: -0.5, open: 0.3 }, tail: [[252, 588], [220, 590], [192, 574]], hind: [[258, 540], [306, 556], [282, 590], [316, 594]], hw: 84, hindF: [[290, 548], [334, 566], [318, 592], [346, 594]], fore: [[312, 446], [340, 470], [364, 446], [378, 434]], foreF: [[322, 440], [352, 460], [378, 440], [392, 430]] }),
  run: u([200, 784], 94, { sp: [[96, 730], [136, 700], [186, 694], [234, 708], [258, 716]], w: [76, 92, 86, 68, 58], head: { at: [284, 722], a: 0.12, ear: -0.7, open: 0.1 }, tail: [[78, 738], [48, 728], [26, 742]], hind: [[112, 732], [150, 752], [98, 770], [76, 784]], hw: 80, fore: [[230, 732], [262, 752], [286, 766], [310, 776]], foreF: [[216, 736], [214, 764], [196, 778], [214, 786]] }),
  climb: u([180, 720], 90, { sp: [[150, 716], [150, 664], [170, 616], [196, 582], [210, 566]], w: [80, 98, 86, 66, 56], head: { at: [226, 548], a: -0.72, ear: -0.5, open: 0.12 }, tail: [[144, 740], [126, 764], [132, 786]], hind: [[150, 696], [196, 700], [172, 730], [206, 726]], hw: 80, fore: [[200, 610], [232, 616], [248, 594], [260, 580]], foreF: [[206, 596], [238, 594], [252, 574], [262, 562]] }),
};
// where each has split: shifted along the back and drawn long, short, high or low
const SEAR = [[0.1, 0, 0.8, 1], [-0.16, 0.1, 0.62, 1.25], [0, -0.04, 1, 1], [0.24, -0.02, 0.7, 0.8], [0, 0, 1, 1], [-0.1, -0.08, 1.35, 0.7], [0, 0, 1, 1]];
function galleryRats() {
  const f = N.fig(427), L0 = f.L.slice(), lo = f.o.light.slice(), jit = () => (f.r() - 0.5) * 0.09;
  f.joint('heap', [300, 750]);
  const TIN = N.pal('#6a6660', { d: '#3a3836', dd: '#171514', l: '#a8a49a' });
  // put one down: k its bone, pose, feet, size, o: mir, tilt, c coat, sear, gut, stub (the tail's live end), fire
  const put = (k, pose, x, y, s, o = {}) => {
    const B = 'rat_' + k, P = POSE[pose], q = ([a, b]) => add([x, y], rot([(a + jit()) * s, (b + jit() * 0.6) * s], o.tilt || 0)), K = { c: o.c || COATS.black, bone: B, w: P.w.map(w => w * s * (0.94 + f.r() * 0.12) * (o.fat || 1)), head: { at: q(P.head.at), a: P.head.a + (o.tilt || 0) + (o.nod || 0), s: s * (0.95 + f.r() * 0.1), ear: P.head.ear + (f.r() - 0.5) * 0.4, open: o.open ?? P.head.open, scar: o.scar }, hw: P.hw * s, glint: '#ffa24a', hackle: o.hackle, mange: o.mange };
    for (const n of ['sp', 'tail', 'hind', 'hindF', 'fore', 'foreF']) if (P[n]) K[n] = P[n].map(q).map(z => n === 'tail' ? [z[0], Math.min(z[1], GY - 3)] : z);
    f.joint(B, [o.mir ? 2 * x - K.sp[1][0] : K.sp[1][0], K.sp[1][1]], 'heap'); f.bone(B);
    if (o.mir) { f.raw(`<g transform="translate(${(2 * x).toFixed(1)} 0) scale(-1 1)">`); f.L = [-L0[0], L0[1]]; f.o.light = [-lo[0], lo[1]]; }
    // (a small rat keeps fewer hairs: at its size they would close up into a grey, and fourteen full coats are more than the renderer can hold)
    const st = f.stroke, keep = Math.min(0.5, (s / 72) ** 1.5 * 0.5); f.stroke = function (p, w, c, x) { return w < 2.7 && x && (x.op === 0.55 || x.op === 0.5) && f.r() > keep ? null : st.call(this, p, w, c, x); };
    const F = rat(f, k, K); delete f.stroke; f.bone(B);
    const m = lerp(K.sp[1], K.sp[2], 0.6), a = Math.atan2(K.sp[3][1] - K.sp[1][1], K.sp[3][0] - K.sp[1][0]), X = (p, r) => add(m, rot([p * s, r * s], a));
    if (o.gut) { // blown up with gas: the skin of the belly drawn tight, thin and yellow, the fur parted off it
      const g = [X(-0.36, 0.16), X(-0.1, 0.02), X(0.24, 0.06), X(0.5, 0.24), X(0.42, 0.5), X(0.1, 0.62), X(-0.24, 0.54), X(-0.42, 0.36)], d = f.part(g, { fill: '#a88a48', light: '#dcc27c', shadow: '#5e3e24', shade: 0.36, maxShade: 6, inkW: 1.3, inkHeavy: 2.4, cast: false, hatch: false }); clipDraw(f, d, () => { f.flat([X(-0.1, 0.1), X(0.2, 0.12), X(0.34, 0.24), X(0.12, 0.24)], '#f2e0a0', { op: 0.7 }); f.stroke([X(-0.3, 0.3), X(0.0, 0.36), X(0.3, 0.52)], 1.6, '#7a4424', { op: 0.8 }); f.stroke([X(0.0, 0.36), X(0.14, 0.2)], 1.2, '#7a4424', { op: 0.7 }); }); for (let i = 0; i < 14; i++) { const p = X(-0.42 + i * 0.07, 0.1 + 0.05 * Math.sin(i * 2)); f.stroke([p, add(p, rot([-s * 0.03, s * 0.12], a))], 1.7, i % 2 ? K.c.dd : K.c.l, { op: 0.9 }); } }
    if (o.sear) { const [cx, cy, lx, ly] = SEAR[k % SEAR.length], g = [X(-0.5, -0.24), X(-0.2, -0.36), X(0.1, -0.34), X(0.42, -0.28), X(0.5, -0.08), X(0.3, 0.06), X(0.12, 0.0), X(-0.06, 0.14), X(-0.26, 0.04), X(-0.46, 0.06)].map(p => { const v = rot(sub(p, m), -a); return X((v[0] / s * lx + cx) + (f.r() - 0.5) * 0.16, (v[1] / s * ly + cy) + (f.r() - 0.5) * 0.14); }).map((p, i) => i % 3 === 1 ? [...p, 1] : p); f.flat(g.map(p => lerp(m, p.slice(0, 2), 1.12)), '#170d0a', { op: 0.75 }); N.sear(f, g, [X(-0.4 * lx + cx, -0.12 * ly + cy), X(-0.1 * lx + cx, -0.18 * ly + cy), X(0.36 * lx + cx, -0.12 * ly + cy)], { size: s * 0.17, reach: s * 0.19 }); }
    if (o.stub) { const e = K.tail[2], p = K.tail[1], d = norm(sub(e, p)); f.line([add(e, mul(d, -7)), e], 5, '#1a0f0b'); f.flat(ell(add(e, mul(d, 1)), 3.4, 3.4, 0, 7), HOT.mid); f.flat(ell(add(e, mul(d, 1.4)), 1.8, 1.8, 0, 6), HOT.white); f.stroke([add(e, mul(d, 3)), add(e, add(mul(d, 7), [2, -12])), add(e, add(mul(d, 5), [-1, -26]))], 4, '#8a7450', { op: 0.4, taper: 'end' }); }
    if (o.snout) for (const [a2, b2, r] of [[0.62, 0.06, 1.6], [0.56, 0.1, 2], [0.66, -0.01, 1.3]]) N.lump(f, ...F([[a2, b2]])[0], r * s / 60, 0, SUL);
    if (o.fire) for (const [p, r, h] of [[-0.3, -0.36, 0.5], [0.0, -0.42, 0.72], [0.26, -0.34, 0.46]]) flame(X(p, r), h * s);
    if (o.mir) { f.raw('</g>'); f.L = L0; f.o.light = lo; } return F;
  };
  const flame = (p, h) => { const X = (a, b, c) => [p[0] + a * h, p[1] + b * h, c]; f.flat([X(-0.24, 0.1), X(-0.3, -0.16), X(-0.12, -0.5), X(-0.04, -0.34), X(0.06, -1, 1), X(0.2, -0.44), X(0.3, -0.56, 1), X(0.3, -0.1), X(0.18, 0.12)], HOT.mid); f.flat([X(-0.14, 0.08), X(-0.16, -0.14), X(0.04, -0.62, 1), X(0.16, -0.2), X(0.12, 0.08)], HOT.hot); f.flat([X(-0.07, 0.06), X(-0.06, -0.1), X(0.04, -0.34, 1), X(0.08, -0.08), X(0.06, 0.06)], HOT.white); };

  f.bone('heap'); N.shadow(f, 300, GY - 5, 262, 11);
  // ---- behind the tin: two coming up over the back of it
  put(12, 'climb', 236, 716, 56, { c: COATS.sable, tilt: 0.3 }); put(6, 'rim', 368, 634, 52, { c: COATS.grey, mir: true });

  // ---- the tin, bottom up: a riveted box the size of a man's arm, its wire handle down one side, light in every seam of it
  f.bone('heap'); { const A = [[186, 652, 1], [408, 640, 1], [430, 778, 1], [168, 784, 1]], tp = [[186, 652, 1], [214, 630, 1], [420, 620, 1], [408, 640, 1]], sd = [[408, 640, 1], [420, 620, 1], [446, 754, 1], [430, 778, 1]];
    f.part(sd, { fill: TIN.d, light: TIN.c, shade: 0.4, maxShade: 8, inkW: 1.6, inkHeavy: 3.2, tex: T(f, 'mottle'), texOp: 0.4 }); f.part(tp, { fill: TIN.l, light: '#d8d4c8', shade: 0.16, inkW: 1.6, inkHeavy: 3, tex: T(f, 'mottle'), texOp: 0.4, cast: false });
    const d = f.part(A, { fill: TIN.c, light: TIN.l, shadow: TIN.d, shade: 0.2, maxShade: 24, inkW: 1.8, inkHeavy: 4, tex: T(f, 'mottle'), texOp: 0.5 });
    clipDraw(f, d, () => { f.flat([[160, 730], [300, 716], [440, 720], [440, 800], [160, 800]], TIN.dd, { op: 0.55 }); f.flat([[196, 656], [300, 650], [320, 700], [210, 712]], TIN.l, { op: 0.35 }); f.flat([[312, 690], [344, 676], [366, 694], [352, 722], [322, 724]], TIN.dd, { op: 0.5 }); f.line([[316, 692], [344, 680], [362, 694]], 2, '#d8d4c8', { op: 0.6 });   // a boot has been at it
      for (const [x, y, w, h] of [[232, 700, 22, 9], [388, 716, 26, 12], [216, 752, 30, 10], [300, 674, 18, 7]]) f.flat(ell([x, y], w, h, 0.2, 9).map(q => add(q, [(f.r() - 0.5) * 8, (f.r() - 0.5) * 5])), '#7a4422', { op: 0.6 });
      f.line([[180, 672], [410, 660]], 2, TIN.dd); f.line([[180, 675], [410, 663]], 1.2, TIN.l, { op: 0.6 }); f.line([[170, 764], [430, 757]], 2, TIN.dd); });
    // it has rusted through low down, and the lamp is behind the hole
    f.flat([[252, 748], [268, 738], [284, 744], [300, 736], [312, 750], [306, 766], [288, 772], [270, 766], [256, 770]].map(q => [...q, 1]), '#160c08', { stroke: INK, sw: 2 }); f.flat([[262, 752], [280, 748], [300, 746], [304, 760], [286, 766], [268, 762]], HOT.deep); f.flat([[272, 756], [286, 750], [298, 754], [290, 763]], HOT.hot); G.aura(f, [284, 756], 46, 0.4);
    G.rivets(f, [[198, 662], [240, 660], [284, 657], [328, 655], [372, 652], [400, 650]], 2.6, G.P.iron); for (const x of [186, 190]) G.rivets(f, [[x, x === 186 ? 706 : 690]], 2.4, G.P.iron); f.line([[406, 662], [446, 676], [462, 716], [452, 752], [428, 760]], 6, INK); f.line([[406, 662], [446, 676], [462, 716], [452, 752], [428, 760]], 3, TIN.c); }

  // ---- on the tin
  put(8, 'eat', 232, 650, 60, { c: COATS.brown, gut: true, fat: 1.12, mir: true, snout: true }); put(9, 'rim', 352, 642, 66, { c: COATS.black, hackle: true, sear: true, stub: true, open: 0.55 }); put(11, 'up', 288, 604, 62, { c: COATS.sable, sear: true, stub: true, tilt: 0.05, scar: true });
  put(10, 'run', 306, 640, 42, { c: COATS.grey, stub: true });
  // ---- up its sides
  put(1, 'climb', 178, 772, 62, { c: COATS.black, sear: true, tilt: 0.12 }); put(2, 'climb', 440, 762, 54, { c: COATS.brown, mir: true, gut: true, fat: 1.1 });

  // ---- what they came for: bread, tallow, wick, somebody's cap
  f.bone('heap'); { const lc = V2.dye('#523a28', { d: '#2e2018', dd: '#150d0a', l: '#8c6a48' }); cloth(f, [[34, 784, 1], [36, 766], [48, 748], [72, 740], [96, 746], [112, 762], [120, 776], [138, 782], [134, 789, 1], [40, 790, 1]], lc, { look: { tex: T(f, 'mottle'), texOp: 0.5, maxShade: 9 } }, h => { h.F([[72, 742], [66, 760], [70, 786]], 7); h.F([[96, 748], [98, 764], [110, 780]], 7); h.hem([[42, 780], [80, 782], [118, 780]], 0.9); }); f.part([[86, 742], [100, 740], [104, 752], [90, 756]], { fill: G.P.iron.c, light: G.P.iron.l, shade: 0.4, inkW: 1.3, inkHeavy: 2.2, cast: false }); }
  { const c = [326, 778], d = f.part([[-32, 10], [-26, -8], [-8, -16], [16, -14], [32, -4], [34, 10]].map(v => add(c, v)), { fill: '#a47c48', shadow: '#4a3018', light: '#dcb880', shade: 0.35, maxShade: 7, inkW: 1.5, inkHeavy: 2.8, hatch: false }); clipDraw(f, d, () => { f.flat([[-12, -14], [10, -15], [18, -4], [-2, 0]].map(v => add(c, v)), '#d9c08c', { op: 0.9 }); for (let i = 0; i < 18; i++) f.flat(ell(add(c, [-26 + f.r() * 54, -10 + f.r() * 20]), 1.4 + f.r() * 1.8, 1.2, 0, 6), i % 2 ? '#5e4022' : '#ecd6a4', { op: 0.8 }); }); }
  for (const [x, y, a, l] of [[214, 782, 0.1, 30], [572, 780, -0.4, 20]]) { const X = (p, q, k) => [...add([x, y], rot([p, q], a)), k]; f.part([X(-l / 2, -6), X(l / 2 - 4, -6.4), X(l / 2, -2, 1), X(l / 2 - 5, 0), X(l / 2 - 1, 5, 1), X(-l / 2, 6)], { fill: '#cbb98c', light: '#f4e8c4', shadow: '#7a6846', shade: 0.4, maxShade: 4, inkW: 1.4, inkHeavy: 2.4, cast: false }); f.line([X(l / 2 - 3, 0), X(l / 2 + 6, -2), X(l / 2 + 10, 2)].map(q => q.slice(0, 2)), 1.8, INK); }
  // the lamp: an open iron dish with a spout, on its side in its own oil, and the oil alight
  { f.flat([[498, 784], [530, 776], [570, 778], [592, 785], [570, 790], [510, 790]], '#1a1210', { op: 0.9 }); f.flat([[520, 784], [548, 780], [576, 783], [560, 788], [530, 788]], HOT.deep, { op: 0.9 }); f.part([[548, 780], [546, 762], [556, 750], [572, 750], [580, 760], [594, 762, 1], [590, 770], [582, 776], [572, 784]], { fill: G.P.iron.c, light: G.P.iron.l, shadow: G.P.iron.dd, shade: 0.4, maxShade: 6, inkW: 1.5, inkHeavy: 3 }); f.line([[552, 756], [540, 744], [544, 730]], 5.4, INK); f.line([[552, 756], [540, 744], [544, 730]], 2.6, G.P.iron.c); flame([536, 784], 40); flame([556, 786], 26); flame([516, 787], 20); G.aura(f, [538, 768], 52, 0.4); }

  // ---- on the floor, coming
  put(3, 'eat', 96, 772, 46, { c: COATS.grey, stub: true, sear: true }); put(4, 'run', 262, 789, 44, { c: COATS.sable, snout: true, mir: true });
  put(13, 'run', 482, 786, 50, { c: COATS.black, sear: true, fire: true, stub: true, nod: 0.05 }); put(14, 'eat', 372, 788, 40, { c: COATS.brown, gut: true, fat: 1.2, stub: true });
  put(7, 'lunge', 188, 789, 58, { c: COATS.brown, mir: true, mange: [[1.6, 0.25, 8]], snout: true }); put(5, 'lunge', 420, 789, 72, { c: COATS.black, hackle: true, sear: true, stub: true, scar: true, snout: true });
  f.bone('root'); for (let i = 0; i < 12; i++) f.flat(ell([50 + i * 44 + f.r() * 16, 786 + (i % 3) * 2], 2.2 + f.r() * 1.8, 1.5, f.r(), 6), i % 3 ? '#140d08' : i % 2 ? '#a47c48' : SUL.c, { op: 0.9 });
  // each rat asks for its bone several times over; without this a mirrored one's group opened in one layer and closed in another (broken SVG)
  return require('./kit_foe3').tidy(f);
}
module.exports = { heroes: [{ key: 'gallery_rats', name: 'Gallery Rats', tier: 'small', w: 600, h: 820, flip: true, build: galleryRats }] };
