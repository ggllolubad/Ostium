// World III, the Lapdog, redrawn (2026-12-23, art/process/GRADING.md). "It came in with a countess. It bites everyone but her."
// A pug-faced lady's dog boiled hairless and swollen with the water: one barrel of wrinkled scalded skin on four short bowed legs, the
// coat it was dressed in burst down the flank, the bow still in what is left of its topknot. Braced and barking: weight back on the
// haunches, forelegs stiff, head low. Small eyes shut to slits in the folds; no toy eye anywhere.
// Sides: faces right, its right side to us. Behind to front: far legs, lead, tail, body and coat, near legs, far ear, neck and collar, head,
// jaw, near ear. Bones, names and parents as before; the tail and rump ride on the body.
'use strict';
const D = require('./kit_flesh_dA');
const { K, KI, E, INK, pal, clip, plane, seeded, heavy, hatch, open, flesh, cloth, leather, tube, limb2, torn, face, marbling, runlet, threads, split, side } = D;
const { add, sub, mul, lerp, rot, mix, lp, ell, norm, Fig } = E;
const V = require('./kit_vessel2');
const SCALD = { c: '#c99f94', o: { d: '#8c5560', dd: '#4a2430', l: '#f3dcc8' } };
// a scalded place: raw flesh in the middle, the dead skin round it lifted in a curled lip. pts: its outline, down: which way the flap hangs
function scald(f, pts, sk, o = {}) { const m = pts.reduce((a, q) => add(a, mul(q, 1 / pts.length)), [0, 0]), e = pts.map((q, i) => [...lerp(m, q, 0.86 + f.r() * 0.3), i % 3 === 0 ? 1 : 0]); f.flat(e.map(q => lerp(m, q, 1.16)), sk.d, { op: 0.45 }); f.part(e, { fill: '#a4443e', shadow: '#5e1f28', light: '#d27a66', shade: 0.35, maxShade: 6, inkW: 0.9, inkHeavy: 1.6, cast: false, hatch: false });
  clip(f, e, () => { for (let i = 0; i < 4; i++) { const p = lerp(m, e[(i * 3 + 1) % e.length], 0.5); f.flat(ell(p, 3 + f.r() * 3, 2 + f.r() * 2, f.r() * 3, 7), i % 2 ? '#c86a58' : '#7a2a30', { op: 0.7 }); } f.stroke([e[0], lerp(m, e[1], 0.6), e[2 % e.length]], 1.6, '#f6d8c8', { op: 0.75 }); });
  const n = e.length, a = e[Math.floor(n * 0.45)], b = e[Math.floor(n * 0.75)]; if (o.flap !== 0) f.part([a, lerp(a, b, 0.5), b, add(b, [1, 5]), [...add(lerp(a, b, 0.6), [2, o.flap || 11]), 1], add(a, [2, 6])], flesh(f, sk, { fill: sk.l, inkW: 0.9, inkHeavy: 1.6, cast: false, hatch: false })); }
// steam: a rope of vapour drawn as a wisp with an edge, thinning as it climbs, never a blur
function wisp(f, pts, w, op = 0.5) { const C = KI.spline(pts, 6), n = C.length; f.stroke(C, w, '#efe6e2', { op: op * 0.55 }); f.stroke(C.map((q, i) => add(q, [Math.sin(i * 0.5) * w * 0.14, 0])), w * 0.45, '#fffaf6', { op: op * 0.8 }); f.line(C.slice(2, Math.floor(n * 0.8)).map((q, i) => add(q, [w * 0.36 * Math.sin(Math.PI * i / n), 0])), 1, '#8a7a82', { op: op * 0.7 }); }

function lapdog() {
  const f = new Fig(K.foeBase(328, { shadowTint: '#3a2030', mud: '#2a221e', grimeY: 740 }));
  const GY = 790, sk = pal(SCALD.c, SCALD.o), far = pal('#a57d78', { d: '#6a3e4c', dd: '#381c28', l: '#cfae9f' }), vel = pal('#5c2f44', { d: '#2f1524', dd: '#170a12', l: '#9a6078' }), hair = pal('#7a5f4c', { d: '#443328', dd: '#221814', l: '#b89a80' }), hide = pal('#5a3a28', { d: '#2e1c14', dd: '#150c08', l: '#9a704e' });
  const NK = [376, 640], HC = [436, 634], hA = 0.2, H = 118, F0 = E.frame(HC, hA, H), h1 = q => F0([q])[0];
  const L = { fn: [[352, 694], [338, 736], [362, 768]], ff: [[374, 688], [384, 734], [402, 766]], hn: [[222, 694], [250, 738], [216, 764]], hf: [[246, 690], [280, 732], [250, 762]] };
  f.joint('body', [280, 690]).joint('neck', NK, 'body').joint('head', add(NK, [30, 2]), 'neck').joint('jaw', h1([-0.02, 0.18]), 'head').joint('ear_n', h1([-0.2, -0.3]), 'head').joint('ear_f', h1([0.08, -0.42]), 'head').joint('tail', [204, 640], 'body').joint('lead', [388, 684], 'body');
  for (const [k, q] of Object.entries(L)) f.joint(`leg_${k}_1`, q[0], 'body').joint(`leg_${k}_2`, q[1], `leg_${k}_1`).joint(`leg_${k}_3`, q[2], `leg_${k}_2`);
  f.bone('root'); f.flat(ell([292, 788], 190, 13, 0, 22), '#2b2a2e', { op: 0.42 });
  const paw = (w, p, wd) => { const [x, y] = w, t = [[x - wd * 0.55, y - 10], [x - wd * 0.62, y + 6], [x - wd * 0.6, 784], [x - wd * 0.45, 790], [x + wd * 0.9, 790], [x + wd * 1.2, 785], [x + wd * 1.12, 776], [x + wd * 0.8, 771], [x + wd * 0.56, y + 2], [x + wd * 0.5, y - 10]];
    open(f, t, flesh(f, p, { maxShade: 7 }), [[t.slice(0, 5), 2.4], [t.slice(5), 1.6]]);
    for (let i = 0; i < 3; i++) { const u = x + wd * (0.1 + i * 0.34), q = [[u, 777 - i * 0.8], [u + wd * 0.22, 775], [u + wd * 0.34, 783]]; f.part(tube(q, [wd * 0.44, wd * 0.48, wd * 0.38]), flesh(f, p, { inkW: 1, inkHeavy: 1.8, cast: false, hatch: false, maxShade: 4 })); f.part([[u + wd * 0.36, 780], [u + wd * 0.56, 781], [u + wd * 0.76, 789, 1], [u + wd * 0.5, 787], [u + wd * 0.34, 787]], { fill: '#4a4038', shadow: '#1c1614', light: '#a09282', inkW: 0.9, inkHeavy: 1.4, cast: false, hatch: false }); } };
  const leg = (k, p, ws) => { const [A, J, W] = L[k]; f.bone(`leg_${k}_3`); paw(W, p, ws[4]); limb2(f, A, J, W, ws, p, [`leg_${k}_1`, `leg_${k}_2`], { leg: k[0] === 'h', after: ({ pu, pv, h }) => { for (const t of [0.55, 0.8]) f.stroke([pv(t, -h[3]), pv(t + 0.08, 0), pv(t, h[3])], 2, p.dd, { op: 0.6 }); f.stroke([pu(0.7, -h[1]), pu(0.8, 0), pu(0.74, h[1])], 2, p.dd, { op: 0.5 }); } }); };
  leg('hf', far, [62, 56, 34, 34, 25]); leg('ff', far, [50, 44, 32, 32, 25]);

  f.bone('lead'); { const C = KI.spline([[388, 684], [392, 740], [352, 776], [270, 784], [196, 778], [128, 787]], 8); f.line(C, 8, INK); f.line(C, 5, hide.c); f.line(C.map(q => add(q, [0, -1.4])), 1.3, hide.l, { op: 0.8 }); for (const a of [-0.5, 0, 0.4]) f.line([C[C.length - 1], add(C[C.length - 1], rot([-15, 0], a))], 1.6, hide.l); }
  f.bone('tail'); f.part(tube([[214, 648], [192, 628], [184, 602], [200, 584], [216, 592]], [28, 22, 17, 13, 9]), flesh(f, sk, { maxShade: 6 })); for (const t of [[190, 632], [182, 612]]) f.stroke([add(t, [-9, 2]), add(t, [2, 5]), add(t, [12, 1])], 2, sk.dd, { op: 0.6 }); D.lock(f, [[208, 588], [222, 584], [232, 594], [230, 610]], 11, hair); D.lock(f, [[204, 586], [214, 572], [228, 572]], 8, hair);

  // ================================================================ one barrel of swollen skin
  f.bone('body');
  const bd = [[214, 630], [252, 614], [298, 606], [340, 596], [376, 596], [402, 616], [410, 652], [402, 696], [380, 736], [342, 764], [292, 775], [242, 766], [204, 738], [184, 698], [186, 656], [198, 638]];
  f.part(bd, flesh(f, sk, { shade: 0, hi: 0, hatch: false, inkW: 0, inkHeavy: 0 }));
  clip(f, bd, () => { const e = [[180, 668], [230, 690], [290, 706], [350, 700], [390, 676], [420, 650]]; plane(f, [...e, [420, 800], [170, 800]], sk.d, 0.8); plane(f, [[180, 700], [230, 730], [290, 744], [350, 736], [400, 706], [420, 800], [170, 800]], sk.dd, 0.42); hatch(f, e, [[196, 724], [240, 760], [292, 772], [346, 760], [390, 720], [412, 680]], 34, { op: 0.36, bow: -5 });
    plane(f, [[222, 634], [256, 622], [300, 616], [330, 612], [320, 628], [270, 636], [232, 648]], sk.l, 0.6); plane(f, [[356, 604], [380, 606], [398, 628], [396, 650], [376, 640], [360, 622]], sk.l, 0.6);
    for (const q of [[[348, 600], [340, 640], [350, 690], [372, 736]], [[366, 600], [362, 644], [376, 690], [394, 712]], [[218, 636], [210, 676], [222, 726]]]) { f.stroke(q, 4.6, sk.dd, { op: 0.5 }); f.line(q, 1.6, INK, { op: 0.6 }); f.stroke(q.map(z => add(z, [5, 0])), 3, sk.l, { op: 0.5 }); }
    for (const [x, y, r] of [[206, 664, 9], [218, 652, 5.5], [202, 684, 5], [384, 664, 6.5]]) { f.part([[x - r, y + r * 0.4], [x - r * 0.6, y - r * 0.6], [x + r * 0.3, y - r * 0.8], [x + r, y], [x + r * 0.4, y + r * 0.7]], { fill: '#dcb8a0', shadow: '#8c5560', light: '#fff2e2', shade: 0.35, inkW: 1, inkHeavy: 1.7, cast: false, hatch: false }); } });
  f.line(bd.slice(0, 7), 1.9, INK); f.line([...bd.slice(6), bd[0]], 3, INK);
  scald(f, [[216, 700], [232, 692], [242, 704], [238, 720], [222, 726], [210, 714]], sk);
  // the coat: lilac velvet, quilted, buttoned under; burst down the flank
  { const ct = [[250, 612], [300, 603], [342, 594], [356, 640], [366, 694], [372, 742], [340, 768], [292, 779], [246, 770], [238, 720], [238, 660]]; f.part(ct, cloth(f, vel, { maxShade: 22, tex: null }));
    clip(f, ct, () => { plane(f, [[256, 620], [300, 611], [340, 604], [346, 626], [300, 634], [252, 646]], vel.l, 0.5); for (const q of [[[262, 612], [252, 690], [262, 776]], [[352, 610], [358, 690], [356, 764]]]) V.fold(f, q, 8, vel); for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) { const x = 250 + i * 18 + (j % 2) * 9, y = 622 + j * 20 + (x - 300) * (x - 300) * 0.0009; f.flat([[x, y - 3.4], [x + 3, y], [x, y + 3.4], [x - 3, y]], '#b98a5c', { op: 0.55 }); }
      const u = [[334, 596], [346, 640], [355, 694], [360, 750]]; f.line(u, 4, '#8f744a'); f.line(u, 1.4, '#d8bd84', { op: 0.8 }); });
    const a = [[288, 616], [283, 640], [286, 662], [276, 690], [284, 722], [296, 748]], b = [[293, 614], [303, 640], [300, 664], [315, 694], [308, 728], [300, 748]], g = [...a, ...b.slice().reverse()]; f.part(g, flesh(f, sk, { inkW: 1.6, inkHeavy: 2.8, cast: false, maxShade: 12, shade: 0.4 })); clip(f, g, () => { plane(f, [[292, 626], [302, 650], [307, 686], [296, 690], [289, 654]], sk.l, 0.6); }); threads(f, a, b, 8, '#c9b48c');
    for (const y of [640, 700]) f.rivet([364 + (y - 640) * 0.1, y], 4, '#a08850'); }
  leg('hn', sk, [74, 66, 40, 40, 28]); leg('fn', sk, [60, 52, 38, 37, 28]);

  // ================================================================ neck in rolls, the collar sunk in one of them
  f.bone('ear_f'); f.part([h1([0.0, -0.42]), h1([0.1, -0.5]), h1([0.24, -0.4]), h1([0.32, -0.22]), h1([0.24, -0.16]), h1([0.12, -0.3])], flesh(f, far, { maxShade: 6 }));
  f.bone('neck'); { const n = [[362, 596], [396, 586], [432, 598], [446, 640], [440, 688], [414, 712], [382, 708], [362, 676], [354, 634]]; f.part(n, flesh(f, sk, { shade: 0.3, maxShade: 16, inkW: 1.6, inkHeavy: 2.8 })); clip(f, n, () => { for (const x of [0, 18]) { const q = [[372 + x, 590], [366 + x, 636], [374 + x, 680], [392 + x, 712]]; f.stroke(q, 5, sk.dd, { op: 0.55 }); f.line(q, 1.8, INK, { op: 0.7 }); f.stroke(q.map(z => add(z, [5, 0])), 3.4, sk.l, { op: 0.55 }); } });
    const c = [[384, 590], [376, 640], [384, 686], [404, 714]]; f.line(c, 15, INK); f.line(c, 11, vel.d); f.line(c.map(q => add(q, [2.4, 0])), 2.4, vel.l, { op: 0.8 }); f.part([[398, 712], [408, 708], [417, 714], [420, 727], [410, 734], [398, 729]], { fill: '#9c9a92', shadow: '#46464c', light: '#ecebe2', shade: 0.4, inkW: 1.3, inkHeavy: 2.2, hatch: false }); f.line([[401, 726], [410, 728], [418, 724]], 1.6, INK); f.part([[383, 700], [392, 698], [397, 706], [392, 715], [383, 713]], { fill: '#93793f', shadow: '#483818', light: '#dcc27c', shade: 0.4, inkW: 1.1, inkHeavy: 1.8, hatch: false }); }

  // ================================================================ head: a pug's, folded in on itself
  f.bone('head');
  const T = face(f, HC, hA, H, 1.15), { hf, P: FP, FL, LN, ST, clip: FC } = T;
  const hd = [[-0.38, 0.22], [-0.46, 0.0], [-0.42, -0.26], [-0.24, -0.45], [0.02, -0.5], [0.2, -0.42], [0.29, -0.28], [0.33, -0.2], [0.42, -0.17], [0.5, -0.1], [0.51, -0.01], [0.48, 0.05], [0.52, 0.12], [0.5, 0.22], [0.4, 0.29], [0.28, 0.25], [0.18, 0.18], [0.06, 0.2], [-0.06, 0.3], [-0.22, 0.34]];
  FP(hd, { fill: sk.c, shade: 0, hi: 0, inkW: 0, inkHeavy: 0, cast: true });
  FC(hd, () => { const e = [[-0.5, -0.1], [-0.24, -0.04], [-0.06, 0.02], [0.08, 0.1], [0.2, 0.14], [0.34, 0.2]]; FL([...e, [0.4, 0.5], [-0.6, 0.5]], sk.d, 0.8); FL([[-0.5, 0.08], [-0.2, 0.14], [0.02, 0.2], [0.2, 0.24], [0.3, 0.5], [-0.6, 0.5]], sk.dd, 0.4); T.wrap(e, [[-0.44, 0.2], [-0.2, 0.32], [0.02, 0.3], [0.2, 0.24], [0.4, 0.28]], 16, 0.4); FL([[-0.22, -0.42], [0.0, -0.46], [0.16, -0.39], [0.1, -0.33], [-0.1, -0.34]], sk.l, 0.65); FL([[0.38, 0.06], [0.48, 0.08], [0.48, 0.18], [0.4, 0.22], [0.35, 0.14]], sk.l, 0.55);
    // the folds of the face: over the nose, round the eye, down the cheek
    for (const [q, w] of [[[[0.34, -0.2], [0.26, -0.26], [0.12, -0.31], [-0.04, -0.29]], 4.6], [[[0.36, -0.12], [0.29, -0.2], [0.24, -0.23]], 4], [[[0.3, -0.06], [0.22, 0.02], [0.08, 0.02], [-0.04, -0.06], [-0.05, -0.18]], 4.4], [[[0.34, 0.04], [0.26, 0.1], [0.24, 0.2]], 4], [[[-0.08, 0.0], [-0.12, 0.12], [-0.06, 0.24]], 4], [[[-0.02, -0.4], [-0.14, -0.3], [-0.16, -0.14]], 3.6]]) { ST(q, w * 1.5, sk.dd, 0.55); LN(q, 1.7, INK, 0.85); ST(q.map(z => [z[0] + 0.01, z[1] - 0.035]), w, sk.l, 0.55); } });
  // eye: small, wet, sunk between two folds, hating
  FL([[0.02, -0.12], [0.08, -0.2], [0.18, -0.2], [0.25, -0.12], [0.2, -0.05], [0.09, -0.04]], '#4a2430', 0.85); FL([[0.08, -0.098], [0.13, -0.12], [0.2, -0.108], [0.215, -0.092], [0.15, -0.076]], '#b59c8c'); FL(ell([0.165, -0.108], 0.026, 0.028, 0, 10), '#1c1210'); FL(ell([0.174, -0.118], 0.007, 0.007, 0, 6), '#fff'); LN([[0.075, -0.09], [0.1, -0.085]], 1, '#9a3a38'); FL([[0.05, -0.105], [0.1, -0.17], [0.19, -0.165], [0.24, -0.1], [0.2, -0.112], [0.13, -0.124]], mix(sk.c, sk.d, 0.45)); ST([[0.05, -0.098], [0.12, -0.128], [0.2, -0.112], [0.232, -0.088]], 4.2); LN([[0.07, -0.09], [0.15, -0.062], [0.22, -0.085]], 1.6); T.LN([[0.17, -0.06], [0.18, 0.0], [0.17, 0.06]], 2, '#d6e4ea', 0.6);
  // nose, split and dry
  FP([[0.42, -0.15], [0.5, -0.13], [0.54, -0.06], [0.52, 0.01], [0.45, 0.02], [0.4, -0.04]], { fill: '#4b3038', shadow: '#1c1016', light: '#a48088', shade: 0.4, maxShade: 4, inkW: 1.4, inkHeavy: 2.2 }); FL([[0.46, -0.06], [0.5, -0.07], [0.5, -0.03], [0.47, -0.02]], '#0c0608'); LN([[0.49, 0.02], [0.485, 0.09]], 1.6);
  // lip drawn up off crooked little teeth, one gone
  FP([[0.2, 0.19], [0.3, 0.22], [0.42, 0.25], [0.5, 0.2], [0.49, 0.26], [0.4, 0.31], [0.28, 0.285], [0.19, 0.23]], { fill: '#7a3a44', shadow: '#3e1822', light: '#b87078', shade: 0.35, inkW: 1, inkHeavy: 1.6, maxShade: 3 });
  for (const [x, y, l, k] of [[0.23, 0.245, 0.04, 0], [0.275, 0.262, 0.05, 0.01], [0.32, 0.275, 0.036, -0.01], [0.42, 0.28, 0.085, 0.012], [0.462, 0.262, 0.032, 0]]) { FL([[x - 0.013, y], [x + 0.013, y], [x + k, y + l, 1]], '#d8cfae'); LN([[x + 0.013, y], [x + k, y + l], [x - 0.013, y]], 1.1); }
  LN(hd.slice(1, 9), 1.8); LN(hd.slice(10, 16), 1.8); LN([[-0.46, 0.0], [-0.38, 0.22], [-0.22, 0.34], [-0.06, 0.3]], 2.4);
  // topknot: four wet strings and the bow
  for (const [q, w] of [[[[-0.02, -0.48], [0.06, -0.62], [0.2, -0.6], [0.26, -0.46]], 9], [[[-0.06, -0.48], [-0.08, -0.62], [-0.22, -0.62]], 8], [[[0.0, -0.48], [0.1, -0.56], [0.14, -0.42]], 7]]) D.lock(f, hf(q), w, hair);
  { const b = h1([-0.04, -0.52]), z = q => q.map(p => add(b, p)); f.part(z([[0, 0], [-14, -14], [-30, -10], [-32, 4], [-16, 8]]), cloth(f, vel, { fill: '#7c4a5e', inkW: 1.4, inkHeavy: 2.4 })); f.part(z([[2, 0], [16, -12], [30, -4], [28, 9], [14, 8]]), cloth(f, vel, { fill: '#7c4a5e', inkW: 1.4, inkHeavy: 2.4 })); f.part(z([[-2, 3], [-12, 18], [-8, 32, 1], [-2, 24], [2, 34, 1], [6, 16]]), cloth(f, vel, { fill: '#6a3c50', inkW: 1.3, inkHeavy: 2.2 })); f.part(z([[-6, -5], [5, -6], [7, 5], [-5, 6]]), cloth(f, vel, { fill: '#7c4a5e', inkW: 1.3, inkHeavy: 2 })); }
  // ================================================================ jaw, thrust out past the nose
  f.bone('jaw');
  { const o = h1([-0.02, 0.18]), J = q => hf(q).map((z, i) => { const v = add(o, rot(sub(z, o), 0.2)); return q[i][2] ? [...v, 1] : v; }), jw = [[-0.12, 0.2], [0.06, 0.23], [0.22, 0.26], [0.4, 0.25], [0.54, 0.2], [0.59, 0.25], [0.55, 0.34], [0.42, 0.42], [0.22, 0.44], [0.02, 0.42], [-0.14, 0.34]];
    f.part(J([[0.0, 0.2], [0.2, 0.18], [0.4, 0.17], [0.5, 0.2], [0.44, 0.27], [0.2, 0.29], [0.02, 0.27]]), { fill: '#8a4450', shadow: '#481c28', light: '#c88088', shade: 0.4, maxShade: 4, inkW: 1.2, inkHeavy: 2, cast: false, hatch: false });
    f.part(J(jw), flesh(f, sk, { maxShade: 9, inkW: 1.5, inkHeavy: 2.4 })); for (const q of [[[0.1, 0.3], [0.2, 0.36], [0.34, 0.36]], [[0.4, 0.29], [0.48, 0.31], [0.52, 0.28]]]) f.stroke(J(q), 2.6, sk.dd, { op: 0.6 }); f.stroke(J([[0.24, 0.29], [0.38, 0.285], [0.5, 0.25]]), 3, '#7a3a44');
    for (const [x, y, l, k] of [[0.5, 0.215, 0.1, -0.012], [0.46, 0.235, 0.04, 0], [0.42, 0.245, 0.034, 0.01], [0.34, 0.258, 0.045, 0], [0.28, 0.262, 0.034, 0], [0.22, 0.262, 0.04, -0.01]]) { const q = J([[x - 0.013, y], [x + 0.014, y], [x + k, y - l, 1]]); f.flat(q, '#d8cfae'); f.line([q[1], q[2], q[0]], 1.2, INK); }
    runlet(f, [J([[0.5, 0.36]])[0], add(J([[0.5, 0.36]])[0], [1, 14]), add(J([[0.5, 0.36]])[0], [-1, 26])], 2, 0.6); }
  // near ear: a scalded flap, its fringe in strings
  f.bone('ear_n'); { const e = hf([[-0.26, -0.36], [-0.12, -0.4], [-0.04, -0.3], [-0.02, -0.1], [-0.08, 0.12], [-0.18, 0.2], [-0.28, 0.1], [-0.32, -0.12]]); for (const [a, l] of [[[-0.24, 0.12], 26], [[-0.18, 0.18], 32], [[-0.12, 0.16], 28], [[-0.07, 0.08], 20]]) { const q = h1(a); D.lock(f, [q, add(q, [-3, l * 0.5]), add(q, [2, l])], 8, hair); } f.part(e, flesh(f, sk, { maxShade: 10, inkW: 1.7, inkHeavy: 2.8 })); clip(f, e, () => { f.stroke(hf([[-0.18, -0.34], [-0.14, -0.14], [-0.2, 0.08]]), 4, sk.dd, { op: 0.5 }); plane(f, hf([[-0.12, -0.34], [-0.06, -0.24], [-0.05, -0.08], [-0.1, -0.06], [-0.13, -0.2]]), sk.l, 0.6); }); scald(f, hf([[-0.24, -0.06], [-0.16, -0.08], [-0.13, 0.0], [-0.19, 0.06], [-0.26, 0.02]]), sk, { flap: 8 }); }
  f.bone('body'); wisp(f, [[270, 606], [258, 574], [276, 546], [262, 512]], 15); wisp(f, [[232, 616], [240, 590], [226, 566]], 11);
  return f;
}
module.exports = { lapdog, scald, wisp, SCALD, heroes: [{ key: 'lapdog', name: 'Lapdog', tier: 'small', w: 600, h: 820, flip: true, build: lapdog }] };
