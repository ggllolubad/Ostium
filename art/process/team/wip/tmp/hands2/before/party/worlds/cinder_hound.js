// World XIII, the Cinder Hound, redrawn (2026-12-23). "It runs on ash and smells the dying." A tracking hound, lean as a rake, following a
// trail with its nose an inch from the floor. It burnt long ago: what walks is grey cinder in the shape of a dog, and the black fire
// inside is what holds the pieces to each other. Its flank has fallen in; the ribs stand before a dark that is moving.
// Built facing right, near side to us. Skeleton: withers over the elbow, deep breast, loin tucked high, croup falling away; stifle
// forward, hock back and high; the far fore just set down, the far hind coming through. Neck reaching forward and down from the withers,
// head hung on it, its lips burnt away from the teeth. Ash lies along the back, soot has climbed the legs. Bones as before.
'use strict';
const A = require('./kit_pyreA');
const { Q, G, E, INK, F3, C, pal, clip, split, side, rnd, vfire, flakes, vcrack, vtree, burnt, ashOn, bristle, hideLeg, houndFoot, COLD } = A;
const { add, sub, mul, lerp, rot, mix, ell, frame, Fig, norm } = E;
const GY = 1070;
function cinderHound() {
  const f = G.big(new Fig(Q.foe(1305, { groundY: GY, inkW: 2, inkHeavy: 4.2 })), 1.2), FL = (p, c, op) => f.flat(p, c, { op });
  const cd = pal('#6b6568', { d: '#3d3740', dd: '#1a171e', l: '#a59c9b' }), cf = pal('#423e45', { d: '#28242b', dd: '#131016', l: '#625b62' });
  const J = { hn: [[262, 700], [336, 826], [222, 936]], hf: [[290, 696], [416, 820], [330, 934]], fn: [[616, 742], [556, 838], [584, 966]], ff: [[640, 730], [636, 832], [716, 936]] };
  f.joint('spine_1', [280, 690]).joint('spine_2', [440, 680], 'spine_1').joint('neck', [590, 660], 'spine_2').joint('head', [724, 822], 'neck').joint('jaw', [748, 900], 'head').joint('tail_1', [222, 652], 'spine_1').joint('tail_2', [112, 772], 'tail_1');
  for (const k of ['hf', 'ff', 'hn', 'fn']) { const p = k[0] === 'h' ? 'spine_1' : 'spine_2'; f.joint(`leg_${k}_1`, J[k][0], p).joint(`leg_${k}_2`, J[k][1], `leg_${k}_1`).joint(`leg_${k}_3`, J[k][2], `leg_${k}_2`); }
  // r1: the round head of the lower bone, as wide as the limb there. Narrower, a flat corner of it stood out behind the thigh as a loose chip when the knee bent (2026-12-23)
  const cuts = (k, r1, r2) => { const [H, K, B] = J[k], u = norm(sub(H, K)), v = norm(sub(B, K)); return [[`leg_${k}_1`, side(K, norm(sub(u, v)), r1)], [`leg_${k}_2`, [side(K, norm(sub(v, u)), r1), side(B, mul(v, -1), r2)]], [`leg_${k}_3`, side(B, v, r2)]]; };
  const st = pal('#403b40', { d: '#262228', dd: '#100e12', l: '#7d7577' }), stF = pal('#2c282d', { d: '#1c191e', dd: '#0c0a0e', l: '#555055' }); const fr2 = ['#17141a', '#39333a', '#6f686b'];

  f.bone('root'); Q.floor(f, [450, GY - 3], 350, 12, { drifts: 4, bits: 14 });
  for (const [x, s] of [[80, 0.8], [160, 0.9]]) for (const [a, b, r] of [[0, 0, 9], [14, -4, 4], [18, 1, 4], [15, 6, 4]]) FL(ell([x + a * s, GY + 4 + b * 0.5], r * s, r * s * 0.4, 0, 8), '#8f878a', 0.8);

  // ---- the far legs
  hideLeg(f, [[356, 700], [420, 768], [446, 818], [424, 858], [374, 904], [352, 938], [358, 990], [374, 1034]], [[262, 730], [310, 786], [346, 846], [334, 880], [318, 922], [334, 986], [348, 1036]], [[290, 660]], cf, true, cuts('hf', 80, 24), { soot: 0.5, craze: 3, lines: [[[[330, 760], [380, 820], [360, 870]], 7]] });
  f.bone('leg_hf_3'); houndFoot(f, 360, GY - 7, 0.94, stF, { far: true });
  hideLeg(f, [[696, 750], [690, 800], [688, 850], [726, 926], [734, 960], [732, 1000], [740, 1034]], [[600, 740], [606, 810], [628, 850], [674, 902], [702, 946], [708, 996], [712, 1036]], [[640, 680]], cf, true, cuts('ff', 60, 16), { soot: 0.5, craze: 3 });
  f.bone('leg_ff_3'); houndFoot(f, 724, GY - 7, 0.92, stF, { far: true });

  // ---- the tail: carried low, bone and scorched hair, burning at its end
  { const T = [[270, 676], [214, 654], [160, 676], [124, 732], [104, 800], [100, 858], [116, 906]], R = G.tube(T, [46, 40, 24, 19, 14, 11, 5], { curve: true }), dr = norm(sub(T[4], T[3])), cut = [['tail_1', side([112, 772], mul(dr, -1), 14)], ['tail_2', side([112, 772], dr, 14)]];
    split(f, () => { const d = f.part(R.poly, F3.flesh(f, cd, { inkW: 1.6, inkHeavy: 3.6, hatch: false, shade: 0.4, maxShade: 9 })); clip(f, d, () => { for (let i = 0; i < 20; i++) { const t = 0.4 + i * 0.27; f.stroke([R.at(t, 0.9), R.at(t + 0.08, 0.2), R.at(t + 0.02, -0.5)], 4, cd.dd, { op: 0.7 }); } });
      const L = []; for (let i = 0; i < 120; i++) { const t = 0.7 + 5.2 * (i / 120), v = [0.8, 0.2, -0.8, -0.3][i % 4]; L.push([...R.at(t, v), t, v]); }
      bristle(f, L, p => { const q = R.at(p[2], 0), z = R.at(Math.min(6, p[2] + 0.12), 0), s = sub(z, q); return Math.atan2(s[1], s[0]) - p[3] * 0.5; }, p => 26 + 14 * Math.sin(Math.PI * p[2] / 6), fr2, { w: 4.4 }); }, cut);
    f.bone('tail_2'); vfire(f, [[98, 868], [104, 892], [116, 908]], 92, { n: 4, w: 9, lean: -22, ash: 5, s: 1.2 }); }

  // ---- the trunk
  const top = [[664, 668], [630, 618], [590, 592], [540, 590], [470, 606], [400, 600], [330, 602], [268, 624], [226, 662]], rump = [[208, 706], [222, 760], [262, 790]], belly = [[330, 748], [386, 742], [446, 776], [520, 834], [584, 850], [640, 822], [674, 768], [680, 716]], body = [...top, ...rump, ...belly];
  const hole = [[392, 654], [430, 640], [462, 650], [500, 636], [532, 656], [548, 700], [536, 742], [540, 784], [506, 806], [474, 784], [450, 766], [424, 748], [408, 712], [382, 690]];
  split(f, () => {
    const d = f.part(body, F3.flesh(f, cd, { inkW: 0, inkHeavy: 0, shade: 0, hatch: false, hi: 0 }));
    clip(f, d, () => {
      FL([[200, 740], [260, 726], [350, 690], [420, 700], [520, 770], [600, 790], [700, 730], [700, 880], [200, 880]], cd.d, 0.85); FL([[200, 750], [330, 722], [400, 730], [500, 806], [590, 822], [660, 796], [660, 880], [200, 880]], cd.dd, 0.65);
      FL([[590, 620], [640, 660], [656, 720], [630, 760], [596, 700], [580, 650]], cd.l, 0.4); FL([[240, 660], [300, 640], [356, 640], [340, 672], [280, 690]], cd.l, 0.35);
      f.stroke([[556, 600], [566, 680], [606, 742], [650, 770]], 11, cd.dd, { op: 0.75 }); f.stroke([[600, 610], [600, 680], [622, 740]], 7, cd.dd, { op: 0.45 }); f.stroke([[356, 612], [336, 670], [352, 740]], 13, cd.dd, { op: 0.65 }); f.stroke([[374, 640], [362, 690], [376, 730]], 6, cd.l, { op: 0.3 });
      for (let g = 0; g < 9; g++) { const x = rnd(f, 230, 640), y = rnd(f, 690, 780); for (let i = 0; i < 5; i++) f.stroke([[x + i * 6, y], [x + i * 6 - 4, y + 12], [x + i * 6 - 12, y + 24]], 1.8, INK, { op: 0.45 }); }
      // the flank fallen in: black, something moving in it; the ribs of the far side dim, those of this side standing in front
      f.flat(hole, COLD.black);
      clip(f, hole, () => { for (let i = 0; i < 5; i++) f.stroke([[420 + i * 28, 620], [404 + i * 28, 690], [424 + i * 28, 790]], 9, '#26212a'); vfire(f, [[392, 760], [450, 800], [540, 812]], 150, { n: 7, w: 15, lean: 14, licks: 2, ash: 0, base: false, s: 1.1 }); });
      clip(f, hole.map(p => add([470, 716], mul(sub(p, [470, 716]), 1.1))), () => { for (let i = 0; i < 5; i++) { const x = 416 + i * 30, l = [[x + 10, 612], [x - 8 + i, 668], [x - 8 + i * 4, 738 + i * 8], [x + 24 + i * 3, 800 + i * 8]], w = 14.5 - i * 0.6, brk = i === 2; const m = brk ? [l[0], l[1], lerp(l[1], l[2], 0.6)] : l, T = G.tube(m, m.map((_, k) => w * [0.8, 1.1, 1, 0.7][k]), { curve: true, steps: 6 }), rib = (T, n) => { f.flat(T.poly, '#8a807a', { stroke: INK, sw: 2.6 }); clip(f, T.poly, () => { f.flat(T.band(0, n, -1.2, -0.05), '#3f383e', { op: 0.95 }); f.flat(T.band(0.1, n - 0.2, 0.3, 0.72), '#c4b8ac', { op: 0.8 }); for (let k = 0; k < 3; k++) { const t = rnd(f, 0.3, n - 0.2); f.line([T.at(t, 0.9), T.at(t + 0.05, 0), T.at(t - 0.02, -0.9)], 1.4, INK, { op: 0.8 }); } }); }; rib(T, m.length - 1); if (brk) { const T2 = G.tube([add(l[2], [6, 20]), l[3]], [w * 0.9, w * 0.7]); rib(T2, 1); } } });
      // the hide round it, burnt back in tongues that curl over the ribs' ends
      const n = hole.length, c0 = [470, 716], In = [], Out = []; for (let i = 0; i < n * 3; i++) { const p = lerp(hole[Math.floor(i / 3)], hole[(Math.floor(i / 3) + 1) % n], (i % 3) / 3), dr = norm(sub(p, c0)); In.push([...add(p, mul(dr, i % 2 ? -rnd(f, 2, 12) * (i % 7 === 3 ? 1.9 : 1) : rnd(f, 0, 4))), i % 2 ? 1 : 0]); Out.push(add(p, mul(dr, rnd(f, 9, 30)))); }
      const ring = (a, b) => 'M' + a.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') + 'ZM' + b.slice().reverse().map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') + 'Z'; f.raw(`<path d="${ring(Out, In)}" fill="#2a252c" fill-rule="evenodd"/>`); f.raw(`<path d="${ring(In.map(p => add(p, mul(norm(sub(p, c0)), 9))), In)}" fill="#141117" fill-rule="evenodd"/>`);
      f.line([...In, In[0]].map(p => p.slice(0, 2)), 2.4, INK, { straight: true }); In.forEach((p, i) => { const q = In[(i + 1) % In.length]; if (i % 7 < 2) f.line([p, q].map(z => add(z.slice(0, 2), mul(norm(sub(z, c0)), 1.5))), 1.5, COLD.edge, { straight: true, op: 0.9 }); if (i % 4 === 1) vtree(f, Out[i], Math.atan2(p[1] - c0[1], p[0] - c0[0]), rnd(f, 18, 34), 3, 1); });
      burnt(f, [[232, 650], [300, 634], [340, 664], [306, 706], [250, 706], [226, 682]], [[[260, 660], [316, 680]]], { crust: { size: 15 } });
    });
    f.line(top, 2.4, INK); f.line([...top.slice(-1), ...rump, ...belly], 4.4, INK);
    vtree(f, [606, 636], 1.1, 62, 5, 2); vtree(f, [366, 640], 1.9, 44, 4, 1);
  }, [['spine_1', side([430, 690], [-1, 0.05], 0)], ['spine_2', side([430, 690], [1, -0.05], 26)]]);

  // ---- hackles down the back: singed bristle, the fire low among it, ash lying on it
  const ridge = [[604, 604], [540, 596], [470, 611], [400, 605], [330, 608], [262, 632]];
  for (const [b, a, z] of [['spine_1', 0.55, 1], ['spine_2', 0, 0.6]]) { f.bone(b); const P = G.alongLine(ridge, 70, a, z), n = b === 'spine_1' ? 5 : 6; vfire(f, G.alongLine(ridge, 6, a + 0.03, z - 0.05).map(p => add(p, [0, 8])), b === 'spine_1' ? 74 : 92, { n, w: 10, lean: -30, licks: 2, ash: 5, s: 1.1, prof: t => 0.6 + 0.4 * Math.sin(t * 9) }); for (const [dy, l, da] of [[2, 34, 0.5], [9, 30, 0.25], [17, 26, 0.05]]) bristle(f, P.map(p => add(p, [rnd(f, -4, 4), dy + rnd(f, -3, 3)])), () => Math.PI + da, () => l, fr2, { w: 4.6 }); }

  // ---- near hind leg
  hideLeg(f, [[334, 676], [362, 760], [372, 818], [350, 858], [298, 904], [256, 940], [252, 990], [264, 1034]], [[204, 700], [216, 770], [258, 840], [250, 884], [214, 926], [228, 984], [240, 1036]], [[222, 654], [276, 640]], cd, false, cuts('hn', 84, 26), { soot: 0.6, craze: 6, lit: [[[[262, 664], [316, 690], [338, 752], [306, 776], [268, 736]]], [[[330, 800], [358, 816], [338, 850], [312, 840]]]], lines: [[[[236, 690], [256, 760], [312, 822]], 10], [[[282, 668], [296, 730], [330, 796]], 9], [[[320, 690], [346, 750], [356, 800]], 5], [[[312, 832], [286, 868], [238, 914]], 7], [[[300, 776], [330, 808], [354, 816]], 6]],
    after: q => { burnt(f, [[226, 716], [268, 712], [292, 748], [276, 790], [240, 776]], [[[240, 740], [286, 768]]], { crust: { size: 13 } }); } });
  f.bone('leg_hn_1'); bristle(f, Array.from({ length: 26 }, (_, i) => add(lerp([210, 706], [246, 826], i / 25), [rnd(f, 2, 9), 0])), () => 2.1, () => 24, fr2); f.bone('leg_hn_2'); bristle(f, Array.from({ length: 14 }, (_, i) => add(lerp([252, 850], [218, 922], i / 13), [rnd(f, 2, 7), 0])), () => 2.5, () => 19, fr2);
  f.bone('leg_hn_3'); houndFoot(f, 250, GY, 1.03, st);

  // ---- near fore
  hideLeg(f, [[664, 728], [642, 794], [616, 848], [602, 910], [600, 962], [598, 1000], [608, 1034]], [[566, 740], [544, 796], [534, 842], [560, 896], [572, 960], [576, 1000], [582, 1036]], [[582, 690], [632, 680]], cd, false, cuts('fn', 68, 16), { soot: 0.52, craze: 5, lit: [[[[604, 716], [646, 726], [634, 772], [606, 778]]]], lines: [[[[600, 700], [590, 770], [562, 830]], 9], [[[606, 850], [588, 900], [586, 950]], 5], [[[540, 836], [560, 848], [580, 838]], 5]] });
  f.bone('leg_fn_2'); bristle(f, Array.from({ length: 14 }, (_, i) => add(lerp([540, 838], [566, 920], i / 13), [rnd(f, 2, 6), 0])), () => 2.0, () => 19, fr2); f.bone('leg_fn_3'); houndFoot(f, 594, GY, 1.03, st);

  // ---- the neck: reaching down and forward, sinews showing, a ruff of scorched hair at crest and throat
  f.bone('neck');
  { const crest = [[576, 602], [640, 630], [694, 688], [742, 764], [768, 812]], thr = [[704, 876], [668, 838], [646, 800], [624, 764]], n = [...crest, [748, 856], ...thr, [580, 700]], d = f.part(n, F3.flesh(f, cd, { inkW: 0, inkHeavy: 0, shade: 0, hatch: false, cast: false })); clip(f, d, () => { FL([[560, 690], [640, 716], [690, 780], [730, 850], [700, 900], [560, 800]], cd.d, 0.85); FL([[580, 740], [650, 770], [690, 830], [710, 890], [560, 880]], cd.dd, 0.65); FL([[610, 632], [660, 660], [710, 726], [744, 792], [716, 780], [670, 712], [610, 660]], cd.l, 0.4); for (const l of [[[590, 650], [664, 730], [716, 822]], [[604, 684], [660, 758], [700, 842]], [[620, 730], [656, 786], [690, 856]]]) { f.stroke(l, 9, cd.dd, { op: 0.65 }); f.stroke(l.map(p => add(p, [5, -5])), 4, cd.l, { op: 0.35 }); } vtree(f, [676, 716], 2.1, 46, 4.4, 2); });
    f.line(crest, 2.4, INK); f.line(thr, 4.2, INK);
    const T = G.alongLine(crest, 44, 0.02, 0.9); vfire(f, G.alongLine(crest, 6, 0.1, 0.8).map(p => add(p, [-4, 6])), 74, { n: 6, w: 9, lean: -26, licks: 1, ash: 4, s: 1.1, prof: t => 0.9 - 0.5 * t }); for (const [o, l] of [[2, 32], [10, 28], [18, 24]]) bristle(f, T.map(p => add(p, [-o * 0.7 + rnd(f, -3, 3), o + rnd(f, -3, 3)])), p => -2.75 + (p[1] - 600) * 0.0012 - o * 0.02, () => l, fr2, { w: 4.4 }); bristle(f, G.alongLine(thr, 24, 0, 1).map(p => add(p, [rnd(f, 0, 6), -2])), () => 1.9, () => 24, fr2); }

  // ---- the head: long, dry, the hide drawn to the bone; the lips are gone and the whole tooth row shows back to the hinge
  const HA = 0.84, HL = 214, H = frame([722, 806], HA, HL), HP = (p, c, op) => FL(H(p), c, op);
  f.bone('jaw');
  { f.flat(H([[0.22, 0.13], [0.6, 0.06], [0.92, 0.03], [0.92, 0.1], [0.5, 0.2], [0.24, 0.2]]), '#0a070b'); const j = H([[0.1, 0.15], [0.2, 0.265], [0.36, 0.285], [0.56, 0.245], [0.74, 0.2], [0.87, 0.175], [0.9, 0.135], [0.87, 0.11], [0.7, 0.15], [0.5, 0.18], [0.32, 0.17]]), d = f.part(j, F3.flesh(f, cd, { inkW: 1.8, inkHeavy: 3.6, hatch: false, shade: 0.3, maxShade: 9 })); clip(f, d, () => { HP([[0.1, 0.23], [0.4, 0.24], [0.6, 0.205], [0.94, 0.15], [0.94, 0.3], [0.1, 0.34]], cd.dd, 0.7); HP([[0.3, 0.18], [0.56, 0.195], [0.86, 0.13], [0.86, 0.15], [0.56, 0.22], [0.3, 0.22]], '#8d8078', 0.6); });
    for (const [x, h, w] of [[0.85, 0.082, 0.017], [0.795, 0.024, 0.011], [0.75, 0.026, 0.012], [0.69, 0.036, 0.016], [0.63, 0.04, 0.017], [0.56, 0.036, 0.018], [0.48, 0.052, 0.026], [0.41, 0.034, 0.02], [0.35, 0.028, 0.018]]) { const y = x > 0.7 ? 0.15 - (x - 0.7) * 0.22 : 0.15 + (0.7 - x) * 0.13; f.flat(H([[x - w, y, 1], [x - w * 0.4, y - h * 0.7], [x - w * 0.1, y - h, 1], [x + w * 0.6, y - h * 0.5], [x + w, y - 0.004, 1]]), '#b9ac92', { stroke: INK, sw: 1.5 }); f.line(H([[x - w * 0.6, y - 0.006], [x - w * 0.2, y - h * 0.7]]), 1.4, '#5d5048', { op: 0.8 }); } }
  f.bone('head');
  { const h = [[-0.06, -0.08], [0.04, -0.165], [0.17, -0.19], [0.29, -0.172], [0.37, -0.12], [0.46, -0.083], [0.62, -0.082], [0.8, -0.094], [0.93, -0.105], [0.995, -0.07], [1.005, -0.01], [0.97, 0.03], [0.9, 0.045], [0.82, 0.062], [0.7, 0.07], [0.58, 0.076], [0.47, 0.085], [0.38, 0.1], [0.3, 0.13], [0.22, 0.2], [0.1, 0.225], [-0.03, 0.17]], d = f.part(H(h), F3.flesh(f, cd, { inkW: 2, inkHeavy: 4, hatch: false, shade: 0.06, maxShade: 6 }));
    clip(f, d, () => { HP([[-0.1, 0.02], [0.14, 0.02], [0.3, 0.03], [0.46, 0.0], [0.7, 0.0], [0.96, -0.02], [1.0, 0.3], [-0.1, 0.3]], cd.d, 0.85); HP([[-0.1, 0.12], [0.16, 0.12], [0.3, 0.07], [0.5, 0.045], [0.8, 0.035], [0.96, 0.02], [1, 0.3], [-0.1, 0.3]], cd.dd, 0.65); HP([[0.04, -0.15], [0.17, -0.175], [0.27, -0.155], [0.22, -0.115], [0.1, -0.11]], cd.l, 0.5); HP([[0.42, -0.085], [0.62, -0.066], [0.9, -0.09], [0.88, -0.055], [0.62, -0.036], [0.44, -0.05]], cd.l, 0.45);
      // the cheekbone, a bare bar of bone with the hollow under it
      HP([[0.12, 0.05], [0.24, 0.045], [0.36, 0.02], [0.46, 0.05], [0.36, 0.085], [0.22, 0.13], [0.12, 0.12]], '#0f0c11', 0.75); HP([[0.1, 0.03], [0.22, 0.015], [0.34, -0.012], [0.45, 0.012], [0.45, 0.032], [0.34, 0.016], [0.22, 0.045], [0.1, 0.056]], '#9c918a', 0.9); f.line(H([[0.1, 0.058], [0.22, 0.047], [0.34, 0.018], [0.45, 0.034]]), 2, INK, { op: 0.8 });
      for (const [l, w] of [[[[0.3, -0.13], [0.41, -0.06], [0.46, 0.0]], 6], [[[0.5, 0.01], [0.66, -0.01], [0.84, -0.02]], 5]]) f.stroke(H(l), w, cd.dd, { op: 0.7 }); for (const x of [0.56, 0.62, 0.68, 0.74, 0.8]) f.stroke(H([[x - 0.01, -0.02], [x + 0.014, 0.02], [x - 0.004, 0.06]]), 3.2, cd.dd, { op: 0.75 });
      burnt(f, H([[0.5, -0.1], [0.68, -0.1], [0.74, -0.04], [0.62, 0.0], [0.5, -0.02]]), [H([[0.54, -0.06], [0.72, -0.05]])], { crust: { size: 10 }, step: 7 }); vtree(f, H([[0.12, -0.16]])[0], HA + 1.3, 40, 3.4, 1); vtree(f, H([[0.86, -0.08]])[0], HA + 2.0, 26, 3, 1); });
    // the burnt edge of the lip, the gum, the teeth of the upper row
    f.flat(H([[0.92, 0.036], [0.82, 0.058], [0.7, 0.068], [0.58, 0.074], [0.47, 0.082], [0.38, 0.096], [0.38, 0.108], [0.48, 0.1], [0.6, 0.092], [0.72, 0.086], [0.84, 0.076], [0.93, 0.054]]), '#2b1d24', { stroke: INK, sw: 1.4 });
    for (const [x, l, w] of [[0.885, 0.1, 0.02], [0.83, 0.03, 0.011], [0.785, 0.028, 0.012], [0.73, 0.034, 0.015], [0.67, 0.04, 0.017], [0.605, 0.046, 0.02], [0.53, 0.066, 0.03], [0.45, 0.04, 0.022], [0.395, 0.03, 0.017]]) { const y = 0.1 - (x - 0.4) * 0.085; f.flat(H([[x - w, y - 0.008, 1], [x + w, y - 0.012, 1], [x + w * 0.5, y + l * 0.55], [x - w * 0.1, y + l, 1], [x - w * 0.7, y + l * 0.5]]), '#cdc0a4', { stroke: INK, sw: 1.5 }); f.line(H([[x - w * 0.5, y], [x - w * 0.3, y + l * 0.6]]), 1.6, '#6b5d52', { op: 0.8 }); }
    // nose: dry black leather, split; the ash it draws in
    f.part(H([[0.895, -0.112], [0.965, -0.1], [1.012, -0.055], [1.01, 0.008], [0.965, 0.03], [0.93, 0.005], [0.912, -0.05]]), F3.flesh(f, pal('#262128', { d: '#141117', dd: '#09070b', l: '#5b545f' }), { inkW: 1.8, inkHeavy: 3, hatch: false })); f.flat(H([[0.95, -0.03], [0.982, -0.03], [0.994, -0.006], [0.97, 0.006], [0.953, -0.006]]), '#050406'); f.stroke(H([[0.93, -0.09], [0.97, -0.08], [0.99, -0.055]]), 3, '#8f8794', { op: 0.9 });
    // the eye: sunk; one cold ember in the socket's dark
    f.flat(H([[0.265, -0.1], [0.33, -0.118], [0.41, -0.085], [0.425, -0.045], [0.35, -0.022], [0.28, -0.04]]), '#0b090d'); f.flat(H([[0.315, -0.066, 1], [0.35, -0.08], [0.392, -0.062, 1], [0.352, -0.05]]), '#8f86c6'); f.flat(H([[0.34, -0.067], [0.358, -0.074], [0.374, -0.064], [0.356, -0.057]]), '#efeaff'); f.part(H([[0.24, -0.09], [0.3, -0.135], [0.38, -0.115], [0.44, -0.06], [0.4, -0.075], [0.34, -0.092], [0.28, -0.075]]), F3.flesh(f, cd, { inkW: 1.4, inkHeavy: 2, hatch: false, cast: false, shade: 0.2 }));
    // the ear, burnt to a rag, laid back along the neck
    const e = H([[0.05, -0.13], [0.12, -0.12], [0.15, -0.06], [0.12, 0.02], [0.08, 0.1, 1], [0.05, 0.075], [0.01, 0.17, 1], [-0.02, 0.1], [-0.08, 0.16, 1], [-0.09, 0.05], [-0.06, -0.04]]), ed = f.part(e, F3.flesh(f, pal('#3f3940', { d: '#262128', dd: '#110e13', l: '#746b70' }), { inkW: 1.8, inkHeavy: 3.6, hatch: false, maxShade: 9 })); clip(f, ed, () => { HP([[0.08, -0.08], [0.1, 0.0], [0.04, 0.1], [-0.02, 0.06], [0.02, -0.04]], '#120f14', 0.85); f.stroke(H([[0.13, -0.1], [0.13, -0.03], [0.09, 0.06]]), 4, '#8d848a', { op: 0.5 }); }); f.line(H([[0.08, 0.1], [0.05, 0.078], [0.01, 0.17], [-0.02, 0.1], [-0.08, 0.16]]).map(q => add(q, [0, -1.5])), 1.5, COLD.edge, { straight: true });
    bristle(f, H([[-0.05, -0.05], [-0.07, 0.0], [-0.06, 0.05], [-0.05, 0.1], [-0.02, 0.15], [-0.03, -0.09], [0.0, -0.12], [-0.02, 0.19]]).flatMap(p => [p, add(p, [4, 5]), add(p, [-3, -4])]), () => 2.75, () => 28, fr2, { w: 4.6 });
    flakes(f, [880, 1052], 40, 36, 8, 1.3); }
  f.bone('spine_1'); flakes(f, [380, 540], 150, 90, 8, 1.4);
  return Q.F4.tidy(f);
}
module.exports = { cinderHound, heroes: [{ key: 'cinder_hound', name: 'Cinder Hound', tier: 'large', w: 900, h: 1100, flip: true, build: cinderHound }] };
